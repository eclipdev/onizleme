// Oyunun tek yetkili hâli. Taşıma katmanından bağımsızdır: Node'da da Durable Object'te de çalışır.
// İstemci yalnız niyet bildirir; konum, mesafe, mermi, görev ve hikâye burada doğrulanır.
import { STATIONS, walkable, slide, roomAt, yol, clear, ROOMS } from './layout.js';
import { CREW, ROLES } from './crew.js';
import { LINES, TAPE, MIMIC, SECRETS, TASKS, TAKVIM } from './story.js';

const SPAWN = {
  kalkis: { cdr: [-1.2, -18], plt: [1.2, -18], fe: [-1.7, -16.4], so: [1.7, -16.4], ms: [1.2, -14.7] },
  aksam: { cdr: [-3.0, 1.6], plt: [-0.6, 5], fe: [-0.6, -8], so: [2.6, 1.8], ms: [0.5, 12.5] },
  europa: { cdr: [0, 24.6], plt: [-1.1, 25.2], fe: [-0.4, 26], so: [0.7, 25.8], ms: [-1.2, 24] },
  sizinti: { cdr: [0, 12], plt: [-0.4, 10.6], fe: [0.4, 9.4], so: [-0.4, 8], ms: [0, 13] },
};
const POST = { // boş rollerin (yapay mürettebat) bölümlere göre durduğu yer
  aksam: { plt: [-2.7, -1.6], fe: [-2.9, 0.9], so: [-5.6, 0.7], ms: [-5.5, -1.9], cdr: [-3, 1.6] },
  europa: { plt: [7.4, 49], fe: [13.5, 70], so: [-12.4, 57], ms: [-4, 80], cdr: [2, 44] },
  sizinti: { plt: [1.2, -18], fe: [-3, 7.2], so: [2.8, 1.2], ms: [-1, 15.6], cdr: [0, -5] },
};
const SAKLI = [[4.2, 15.2], [-2.4, 21.6], [0.6, 22.3], [-5.6, 11.2], [5.8, 2.2], [-5.6, 2.2], [-4.6, -11.2]];
const DOGUS = [[0, 21.8], [-3.6, 15], [4.2, 15.4], [-5.7, 11], [-5.6, 2.3], [-3, -11.4]];
const V = { yuru: 2.7, kos: 4.6, kies: 3.1, kopya: 2.3 };
const HIT = 0.55, SARJOR = 8;
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const pick = a => a[Math.floor(Math.random() * a.length)];

export class Room {
  constructor(kod, send, opt = {}) {
    this.kod = kod; this.send = send; this.hiz = opt.hiz || 1; this.test = !!opt.test;
    this.P = new Map(); this.kies = []; this.t = 0; this.nid = 1; this.host = null; this.bos = 0;
    this.sifirla();
  }
  sifirla() {
    this.faz = 'lobi'; this.ft = 0; this.q = []; this.tasks = []; this.oy = null; this.disAcik = false;
    this.kies = []; this.crew = {}; this.bayrak = {}; this.olay = []; this.silah = null; this.tapeI = 0;
  }
  // ---- bağlantı ----
  join(id, m) {
    const ad = String(m.ad || '').replace(/[<>\n]/g, '').trim().slice(0, 16) || 'Oyuncu';
    let p = [...this.P.values()].find(x => m.jeton && x.jeton === m.jeton && !x.bagli);
    if (p) { this.P.delete(p.id); p.id = id; p.bagli = true; this.P.set(id, p); }
    else {
      if (this.faz !== 'lobi') return 'Oyun başladı. Bitince yeniden katılabilirsin.';
      if ([...this.P.values()].length >= 5) return 'Oda dolu. Odyssey 9 beş kişilik.';
      p = { id, ad, jeton: m.jeton || String(Math.random()), bagli: true, rol: null, hazir: false };
      const bosRol = ROLES.find(r => ![...this.P.values()].some(x => x.rol === r)); p.rol = bosRol;
      this.P.set(id, p);
    }
    if (!this.host || !this.P.get(this.host)?.bagli) this.host = id;
    this.send(id, { t: 'ben', id, kod: this.kod, rol: p.rol });
    if (this.faz !== 'lobi') { this.send(id, this.fazMsg()); this.gorevYay(id); if (this.oy) this.send(id, this.oyMsg()); this.esitle(id, p.rol); }
    this.lobiYay(); return null;
  }
  esitle(id, rol) { // oyunun ortasında dönen oyuncuya bir kerelik gönderilmiş durumları yeniden yollar
    const c = this.crew[rol], s = this.silah; if (s?.var) this.send(id, { t: 'silah', m: s.m, yedek: s.yedek, geri: 1 });
    if (this.faz === 'kacis' && !this.crew.cdr.kapsulde) this.send(id, { t: 'cekim', kalan: this.cekim - this.t });
    if (this.crew.cdr?.kapsulde) this.send(id, { t: 'kapsulde' });
    if (this.faz === 'europa' && !this.disAcik) this.send(id, { t: 'kapi', acik: false });
    if (c) { this.send(id, { t: 'duzelt', x: c.x, z: c.z }); if (c.tut) this.send(id, { t: 'tuttu', rol, yalniz: this.yalniz(c) }); }
  }
  leave(id) {
    const p = this.P.get(id); if (!p) return;
    p.bagli = false; if (this.faz === 'lobi') this.P.delete(id);
    const c = this.crew[p.rol]; if (c) { c.kul = null; c.vx = c.vz = 0; }
    if (this.host === id) this.host = [...this.P.values()].find(x => x.bagli)?.id || null;
    this.lobiYay();
  }
  get canli() { return [...this.P.values()].filter(p => p.bagli); }
  all(m) { for (const p of this.P.values()) if (p.bagli) this.send(p.id, m); }
  oyuncu(rol) { return [...this.P.values()].find(p => p.rol === rol && p.bagli); }
  lobiYay() {
    this.all({ t: 'lobi', faz: this.faz, host: this.host, kod: this.kod, P: [...this.P.values()].map(p => ({ id: p.id, ad: p.ad, rol: p.rol, hazir: p.hazir, bagli: p.bagli })) });
  }
  // ---- mesajlar ----
  msg(id, m) {
    const p = this.P.get(id); if (!p || !m || typeof m !== 'object') return;
    const c = this.crew[p.rol];
    if (m.t === 'rol' && this.faz === 'lobi' && ROLES.includes(m.rol)) {
      const o = [...this.P.values()].find(x => x.rol === m.rol);
      if (o && o !== p) { if (o.hazir) return; o.rol = p.rol; } // seçili rolü takas et
      p.rol = m.rol; this.lobiYay();
    } else if (m.t === 'hazir' && this.faz === 'lobi') { p.hazir = !!m.v; this.lobiYay(); }
    else if (m.t === 'basla' && id === this.host && this.faz === 'lobi') this.basla();
    else if (m.t === 'yeniden' && id === this.host && this.faz === 'son') { this.sifirla(); for (const x of this.P.values()) x.hazir = false; for (const [k, x] of this.P) if (!x.bagli) this.P.delete(k); this.lobiYay(); }
    else if (m.t === 'yaz') {
      const s = String(m.s || '').replace(/[<>]/g, '').trim().slice(0, 120); const n = this.t;
      if (!s || n - (p.sonYazi || -9) < 0.6) return; p.sonYazi = n;
      if (c?.kopya) return; this.all({ t: 'yazi', kim: p.rol, ad: p.ad, s });
    } else if (m.t === 'oy' && this.oy && (m.v === 0 || m.v === 1)) {
      if (this.oy.yalniz && p.rol !== this.oy.yalniz) return; if (c?.kopya) return;
      this.oy.v[p.rol] = m.v; this.all(this.oyMsg());
    } else if (!c) return;
    else if (m.t === 'atla' && this.test && ['aksam', 'europa', 'sizinti', 'kayit', 'kacis', 'kapsul', 'kapi'].includes(m.faz)) this[m.faz](); // yalnız TEST=1 sunucusunda
    else if (m.t === 'yer') this.yer(p, c, m);
    else if (m.t === 'kul') c.kul = typeof m.id === 'string' ? m.id : null;
    else if (m.t === 'ates') this.ates(c, m);
    else if (m.t === 'doldur') this.doldur(c);
    else if (m.t === 'flas') this.flas(c, m);
    else if (m.t === 'debelen') this.debelen(p, c);
    else if (m.t === 'yanki' && c.kopya) this.yanki(c, m);
  }
  yer(p, c, m) {
    if (![m.x, m.z, m.y, m.e].every(Number.isFinite)) return;
    c.yaw = m.y; c.egim = Math.max(-1.5, Math.min(1.5, m.e)); c.fener = !!m.f;
    if (c.kopya || c.tut || c.kapsulde) return;
    const now = this.t, dt = Math.min(0.5, Math.max(0.02, now - (c.son ?? now - 0.07))); c.son = now;
    const d = Math.hypot(m.x - c.x, m.z - c.z), izin = V.kos * dt * 1.35 + 0.35;
    if (d < 0.001) return;
    if (d <= izin && walkable(m.x, m.z, this.disAcik, 0.28) && (d < 0.5 || clear(c.x, c.z, m.x, m.z, this.disAcik))) { c.x = m.x; c.z = m.z; }
    else { this.red = (this.red || 0) + 1; this.send(p.id, { t: 'duzelt', x: c.x, z: c.z }); }
  }
  // ---- anlatı ----
  soyle(kim, s, sure = 4, o = {}) { this.all({ t: 'soz', kim, s, sure, ...o }); }
  kuyruk(lines, sonra) {
    let t = this.q.length ? this.q[this.q.length - 1].t : this.t;
    for (const [k, s, d] of lines) { this.q.push({ t, f: () => this.soyle(k, s, d) }); t += d / this.hiz; }
    this.q.push({ t, f: sonra || (() => {}) });
  }
  sonra(dt, f) { this.q.push({ t: this.t + dt / this.hiz, f }); this.q.sort((a, b) => a.t - b.t); }
  kaydet(k, v = true) { this.bayrak[k] = v; }
  fazMsg() { return { t: 'faz', faz: this.faz, takvim: TAKVIM[this.faz], dis: this.disAcik, crew: Object.fromEntries(ROLES.map(r => [r, this.crew[r] && { x: this.crew[r].x, z: this.crew[r].z, yaw: this.crew[r].yaw, kopya: this.crew[r].kopya }])) }; }
  gec(faz) {
    this.faz = faz; this.ft = 0; this.q = []; this.oy = null; this.kies = faz === 'kacis' ? this.kies : [];
    this.disAcik = faz === 'europa';
    this.tasks = (TASKS[faz] || []).map(t => ({ ...t, p: 0, bitti: false }));
    if (SPAWN[faz]) for (const r of ROLES) { const c = this.crew[r], s = SPAWN[faz][r]; Object.assign(c, { x: s[0], z: s[1], yaw: faz === 'europa' ? Math.PI : 0, tut: null, kul: null, hedef: POST[faz]?.[r] || null }); }
    this.all(this.fazMsg()); this.gorevYay();
    for (const r of ROLES) { const s = SECRETS[r]?.[faz], p = this.oyuncu(r); if (s && p) this.sonra(9, () => this.send(p.id, { t: 'gizli', s })); }
  }
  gorevYay(id) {
    const m = { t: 'gorev', L: this.tasks.filter(t => this.acikMi(t) || t.bitti).map(t => ({ id: t.id, st: t.st, ad: t.ad, rol: t.rol, bitti: t.bitti, iki: !!t.iki && this.canli.length > 1, hepsi: !!t.hepsi })) };
    id ? this.send(id, m) : this.all(m);
  }
  acikMi(t) { return !t.bitti && !t.kilit && (t.sonra || []).every(k => this.tasks.find(x => x.id === k)?.bitti); }
  basla() {
    if (![...this.P.values()].some(p => p.rol === 'cdr')) { const h = this.P.get(this.host); h.rol = 'cdr'; }
    this.crew = {};
    for (const r of ROLES) this.crew[r] = { rol: r, x: 0, z: 0, yaw: 0, egim: 0, fener: false, kopya: false, tut: null, kul: null, flasT: -99, npc: !this.oyuncu(r) };
    this.silah = { var: false, m: SARJOR, yedek: 40, dolT: 0, son: -9 };
    this.bayrak = {}; this.denge = null; this.basT = this.t; this.lobiYay();
    this.gec('kalkis'); this.kuyruk(LINES.kalkis);
    // yapay mürettebat kendi konsolunu hallediyor
    this.tasks.forEach((t, i) => { if (this.crew[t.rol].npc) this.sonra(5 + i * 2.2, () => this.bitir(t)); });
  }
  bitir(t) {
    if (t.bitti) return; t.bitti = true; t.p = 1; this.gorevYay(); this.all({ t: 'ses', ad: 'onay', st: t.st });
    const hepsi = this.tasks.every(x => x.bitti), f = this.faz;
    if (f === 'kalkis' && hepsi) { this.all({ t: 'ses', ad: 'motor' }); this.kuyruk(LINES.dolap, () => this.sonra(3, () => this.aksam())); }
    if (f === 'aksam' && t.id === 't_sof') this.kuyruk(LINES.sofra, () => this.sonra(2, () => this.europa()));
    if (f === 'europa') {
      const L = { t_gub: 'gub', t_buz: 'buz', t_iz: 'iz' }[t.id]; if (L) this.kuyruk(LINES[L]);
      if (t.id === 't_alg') this.kuyruk([...LINES.algo, ...LINES.donus], () => { for (const r of ROLES) this.crew[r].hedef = [SPAWN.europa[r][0], SPAWN.europa[r][1]]; });
      if (t.id === 't_don') this.kapi();
    }
    if (f === 'sizinti' && hepsi) this.sonra(2.5, () => this.kayit());
    if (f === 'kacis' && this.tasks.filter(x => x.st !== 'kapsul').every(x => x.bitti) && !this.bayrak.kapsulHazir) {
      this.kaydet('kapsulHazir'); this.kuyruk(LINES.kapsulHazir);
      this.tasks.push({ id: 't_kap', st: 'kapsul', ad: 'Barker kapsüle binsin', sure: 2, yalniz: 'cdr', p: 0, bitti: false }); this.gorevYay();
    }
    if (t.id === 't_kap') this.kapsul();
  }
  aksam() { this.gec('aksam'); this.kuyruk(LINES.aksam); }
  europa() { this.gec('europa'); this.kuyruk(LINES.europa); }
  kapi() {
    this.disAcik = false; this.all({ t: 'kapi', acik: false }); this.all({ t: 'ses', ad: 'kapi' });
    for (const r of ROLES) { const c = this.crew[r]; if (c.z > 26.6) { c.z = 25.6; c.x = Math.max(-1.2, Math.min(1.2, c.x)); const p = this.oyuncu(r); if (p) this.send(p.id, { t: 'duzelt', x: c.x, z: c.z }); } }
    this.sonra(3.5, () => { this.all({ t: 'ses', ad: 'vurus' }); this.soyle('so', 'Açın. Dışarıda kaldım.', 5, { telsiz: 1 }); });
    this.sonra(6, () => this.oyla('kapi', "Dışarıdan Bartoli'nin sesi geliyor. Kapıyı açıyor musunuz?", ['Aç', 'Açma'], 25, v => {
      this.kaydet('kapi', v === 0 ? 'actilar' : 'actirmadilar');
      this.kuyruk(v === 0 ? LINES.kapiAcik : LINES.kapiKapali, () => this.sonra(1.5, () => this.sizinti()));
    }));
  }
  oyla(id, s, opt, sure, f, yalniz) { this.oy = { id, s, opt, son: this.t + sure, v: {}, f, yalniz }; this.all(this.oyMsg()); }
  oyMsg() { const o = this.oy; return { t: 'oylama', id: o.id, s: o.s, opt: o.opt, kalan: Math.max(0, o.son - this.t), v: o.v, yalniz: o.yalniz }; }
  oyBit() {
    const o = this.oy, a = Object.values(o.v), n1 = a.filter(x => x === 1).length, n0 = a.length - n1;
    const v = n0 === n1 ? (o.v.cdr ?? 1) : n0 > n1 ? 0 : 1; // eşitlikte komutanın dediği olur
    this.oy = null; this.all({ t: 'oySon', id: o.id, v, s: o.opt[v] }); o.f(v);
  }
  sizinti() {
    this.gec('sizinti'); this.kuyruk(LINES.sizinti);
    const n = 3; const yer = [...SAKLI].sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) this.dogur(yer[i], 'sakli');
    this.taklitT = this.t + 24 / this.hiz;
  }
  kayit() {
    this.gec('kayit'); this.tapeI = 0; this.kayitT = this.t + 1.5;
    const cikis = this.bayrak.kapi === 'actilar' ? [[0, 21.6], [-1.5, 22.4], [1.6, 21.6]] : [[0, 15.2], [-3, -11.3], [-5.6, 2.3]];
    cikis.forEach(p => this.dogur(p, 'av'));
    this.all({ t: 'ses', ad: 'alarm' });
  }
  kacis() {
    this.gec('kacis'); this.kuyruk(LINES.kayitSonrasi);
    const insan = this.canli.filter(p => !this.crew[p.rol].kopya).length;
    const L = [['s_mot', 'Motor bölümü'], ['s_lab', 'Laboratuvar'], ['s_kok', 'Kokpit']].slice(0, insan > 1 ? 3 : 2);
    this.tasks = L.map(([st, ad], i) => ({ id: 't_s' + i, st, ad: `Kilit şalteri: ${ad}`, sure: 3.2, rol: 'fe', p: 0, bitti: false }));
    this.gorevYay(); this.cekim = this.t + (190 - insan * 8) / this.hiz; this.dogT = this.t + 6;
    for (const r of ROLES) if (!this.silah.var && r === 'cdr') this.kaydet('silahsiz');
    this.denge = { crew: Object.fromEntries(ROLES.map(r => [r, { kopya: this.crew[r].kopya }])), silah: { ...this.silah, m: SARJOR, yedek: Math.max(24, this.silah.yedek) } };
    this.all({ t: 'cekim', kalan: this.cekim - this.t });
  }
  basarisiz(neden) {
    if (this.bayrak.bekle) return; this.kaydet('bekle'); this.kaydet('deneme', (this.bayrak.deneme || 1) + 1);
    this.all({ t: 'kopus', s: neden });
    this.sonra(6, () => {
      const b = this.bayrak; delete b.bekle; delete b.kapsulHazir; this.kies = []; const sp = { cdr: [0, -9.7], plt: [0.5, -12.4], fe: [-0.5, -11.2], so: [0.4, -8], ms: [0, -13] };
      for (const r of ROLES) { const c = this.crew[r]; Object.assign(c, { x: sp[r][0], z: sp[r][1], yaw: Math.PI, tut: null, debN: 0, kul: null, kapsulde: false }); c.kopya = this.denge ? this.denge.crew[r].kopya : false; }
      if (this.denge) this.silah = { ...this.denge.silah };
      b.kayip = ROLES.filter(r => this.crew[r].kopya); if (this.denge) this.kacis(); else this.kayit();
    });
  }
  kapsul() {
    const c = this.crew.cdr; c.kapsulde = true; c.x = 4.7; c.z = 9; this.all({ t: 'ses', ad: 'kapi' }); this.all({ t: 'kapsulde' });
    const kalan = ROLES.filter(r => r !== 'cdr' && !this.crew[r].kopya && !this.crew[r].npc);
    this.kaydet('sonaKalan', kalan);
    this.sonra(2, () => { this.all({ t: 'ses', ad: 'vurus' }); this.soyle('fe', 'Barker. Benim. Aç.', 4, { telsiz: 1 }); });
    this.sonra(4, () => this.oyla('cam', "Kapsülün camına vuruluyor. Wilkins'in sesi.", ['Kapağı aç', 'Fırlat'], 12, v => {
      this.kaydet('cam', v === 0 ? 'acti' : 'acmadi');
      if (v === 0) this.soyle('fe', 'Sağ ol kaptan. Yer açsana.', 3.5);
      this.sonra(v === 0 ? 4.5 : 1.5, () => { this.all({ t: 'firlat' }); this.sonra(7, () => this.son()); });
    }, 'cdr'));
  }
  son() {
    this.faz = 'son'; this.kies = []; const b = this.bayrak;
    this.all({ t: 'son', b: { kapi: b.kapi, cam: b.cam, deneme: b.deneme || 1, vurulan: b.vurulan || 0, kurtarma: b.kurtarma || 0, sonaKalan: b.sonaKalan || [], kayip: b.kayip || [] }, sure: Math.round(this.t - this.basT), P: [...this.P.values()].map(p => ({ ad: p.ad, rol: p.rol })) });
    this.lobiYay();
  }
  // ---- KIES ----
  dogur(p, hal, rol) { const k = { id: this.nid++, x: p[0], z: p[1], yaw: 0, hal, can: rol ? 3 : 2, rol: rol || null, sers: 0, st: 0 }; this.kies.push(k); return k; }
  hedefler() { return ROLES.map(r => this.crew[r]).filter(c => c && !c.kopya && !c.kapsulde && !(c.npc && this.faz === 'kacis')); }
  kiesTick(k, dt) {
    if (k.hal === 'olu') { k.st -= dt; return k.st > 0; }
    if (k.hal === 'sakli') {
      for (const c of this.hedefler()) {
        const d = d2(c, k); if (d > 9 || !clear(c.x, c.z, k.x, k.z, false)) continue;
        const a = Math.atan2(-(k.x - c.x), -(k.z - c.z)), f = Math.abs(Math.atan2(Math.sin(a - c.yaw), Math.cos(a - c.yaw)));
        k.yaw = Math.atan2(c.x - k.x, c.z - k.z);
        if ((f < 0.5 || d < 2.5) && (k.st += dt) > 0.55) { // görülünce kayboluyor
          this.all({ t: 'ses', ad: 'kacti', x: k.x, z: k.z }); const o = SAKLI.filter(s => this.hedefler().every(h => Math.hypot(h.x - s[0], h.z - s[1]) > 7)); const s = pick(o.length ? o : SAKLI); k.x = s[0]; k.z = s[1]; k.st = 0;
          if (!c.npc) this.kaydet('gorulme', (this.bayrak.gorulme || 0) + 1);
        }
      }
      return true;
    }
    if (k.sers > 0) { k.sers -= dt; k.hal = 'sersem'; if (k.sers <= 0) k.hal = 'av'; return true; }
    if (k.hal === 'tut') { if (!k.av?.tut) { k.hal = 'av'; k.av = null; k.sers = 1.2; } return true; }
    let en = null, bd = 1e9;
    for (const c of this.hedefler()) { if (c.tut) continue; let d = d2(c, k); if (this.faz === 'kayit' && c.rol === 'ms') d *= 0.4; if (c === k.son) d *= 0.8; if (d < bd) { bd = d; en = c; } }
    if (!en) return true; k.son = en;
    const [hx, hz] = this.yon(k, en.x, en.z, false);
    const a = Math.atan2(hx - k.x, hz - k.z); k.yaw = a;
    const hiz = (k.rol ? V.kopya : V.kies) * (this.faz === 'kayit' ? 0.85 : 1) * (this.canli.length < 2 ? 0.85 : 1);
    const ox = k.x, oz = k.z; slide(k, Math.sin(a) * hiz * dt, Math.cos(a) * hiz * dt, false, 0.24);
    if (Math.hypot(k.x - ox, k.z - oz) < hiz * dt * 0.3) { k.tak = (k.tak || 0) + dt; const b = a + (k.id % 2 ? 1.4 : -1.4); slide(k, Math.sin(b) * hiz * dt, Math.cos(b) * hiz * dt, false, 0.24); } else k.tak = 0;
    if (d2(k, en) < 0.95 && clear(k.x, k.z, en.x, en.z, false) && this.t - (en.kurtT || -9) > 2.5) {
      k.hal = 'tut'; k.av = en; en.tut = { k, t: 0 }; en.kul = null; this.all({ t: 'tuttu', rol: en.rol, yalniz: this.yalniz(en) }); this.all({ t: 'ses', ad: 'ciglik', x: en.x, z: en.z });
    }
    return true;
  }
  yalniz(c) { return !this.canli.some(p => this.crew[p.rol] !== c && !this.crew[p.rol].kopya); }
  debelen(p, c) { // yetişecek kimse yoksa oyuncu kendi kurtulur; her seferinde zorlaşır
    if (!c.tut || !this.yalniz(c) || this.t - (c.debT || -9) < 0.12) return; c.debT = this.t; const g = c.tut.g = (c.tut.g || 0) + 1, n = 12 + 5 * (c.debN || 0);
    this.send(p.id, { t: 'debelen', p: Math.min(1, g / n) }); if (g < n) return; c.debN = (c.debN || 0) + 1; const k = c.tut.k; this.birak(c); k.sers = 3; this.kaydet('debelenme', (this.bayrak.debelenme || 0) + 1); this.all({ t: 'kurtuldu', rol: c.rol });
  }
  birak(c, kurtaran) {
    if (!c.tut) return; const k = c.tut.k; c.tut = null; c.kurtT = this.t; if (k.hal === 'tut') { k.hal = 'av'; k.sers = 2; k.av = null; }
    if (kurtaran) { this.kaydet('kurtarma', (this.bayrak.kurtarma || 0) + 1); this.all({ t: 'kurtuldu', rol: c.rol, kim: kurtaran }); }
  }
  kopyala(c) {
    const k = c.tut?.k; c.tut = null;
    if (c.rol === 'cdr') { if (k) { k.hal = 'av'; k.av = null; } return this.basarisiz('Kayıt böyle bitmiyor. Barker hayatta kalıyor.'); }
    c.kopya = true; c.kul = null; (this.bayrak.kayip ||= []).push(c.rol);
    if (k) { k.hal = 'olu'; k.st = 0.4; } this.dogur([c.x, c.z], 'av', c.rol).sers = 2.5;
    this.all({ t: 'kopya', rol: c.rol });
  }
  ates(c, m) {
    const s = this.silah; if (c.rol !== 'cdr' || !s.var || c.kopya || c.tut || c.kapsulde || s.dolT > 0 || this.t - s.son < 0.22 || ![m.y, m.e].every(Number.isFinite)) return;
    if (s.m <= 0) return this.doldur(c);
    s.m--; s.son = this.t; let en = null, bd = 30; const dx = -Math.sin(m.y) * Math.cos(m.e), dz = -Math.cos(m.y) * Math.cos(m.e), dy = Math.sin(m.e), L = Math.hypot(dx, dz) || 1e-6;
    for (const k of this.kies) {
      if (k.hal === 'olu') continue; const rx = k.x - c.x, rz = k.z - c.z, u = (rx * dx + rz * dz) / (L * L); if (u <= 0 || u > bd) continue;
      const yan = Math.abs(rx * dz - rz * dx) / L, y = 1.62 + dy * u; if (yan < HIT && y > 0 && y < 2.5 && clear(c.x, c.z, k.x, k.z, false)) { bd = u; en = k; }
    }
    this.all({ t: 'atis', rol: c.rol, x: c.x, z: c.z, vur: en ? en.id : 0, m: s.m, yedek: s.yedek });
    if (en) {
      if (en.hal === 'sakli') en.hal = 'av'; en.sers = Math.max(en.sers, 0.35);
      if (--en.can <= 0) { if (en.av?.tut) { const a = en.av; en.hal = 'av'; this.birak(a, 'cdr'); } en.hal = 'olu'; en.sers = 0; en.st = 2.6; this.kaydet('vurulan', (this.bayrak.vurulan || 0) + 1); if (en.rol) this.all({ t: 'kopyaVur', rol: en.rol }); }
    }
  }
  doldur(c) { const s = this.silah; if (c.rol !== 'cdr' || !s?.var || s.dolT > 0 || s.m >= SARJOR || s.yedek <= 0) return; s.dolT = 1.7; this.all({ t: 'dolduruyor' }); if (this.faz === 'kacis') this.soyle('cdr', 'Dolduruyorum!', 1.6); }
  flas(c, m) {
    if (c.kopya || c.tut || c.kapsulde || this.t - c.flasT < 12 || !Number.isFinite(m.y)) return; c.flasT = this.t; let n = 0;
    for (const k of this.kies) {
      const d = d2(c, k); if (d > 6.5 || k.hal === 'olu' || !clear(c.x, c.z, k.x, k.z, false)) continue; const a = Math.atan2(-(k.x - c.x), -(k.z - c.z));
      if (d > 1.3 && Math.abs(Math.atan2(Math.sin(a - m.y), Math.cos(a - m.y))) > 0.75) continue;
      if (k.hal === 'tut' && k.av) this.birak(k.av, c.rol); if (k.hal !== 'sakli') { k.sers = 3.4; n++; }
    }
    this.all({ t: 'flas', rol: c.rol, x: c.x, z: c.z, y: m.y, n });
  }
  yanki(c, m) {
    if (this.t - (c.yankiT || -99) < 11 || !['kayit', 'kacis'].includes(this.faz)) return; const s = MIMIC[m.i | 0]; const kim = ROLES.includes(m.kim) ? m.kim : c.rol; if (!s) return;
    c.yankiT = this.t; this.soyle(kim, s, 4, { telsiz: 1 });
  }
  // ---- zaman ----
  tick(dt) {
    dt = Math.min(dt, 0.12); this.t += dt; this.ft += dt;
    if (!this.canli.length) { this.bos += dt; return; } this.bos = 0;
    if (this.faz === 'lobi' || this.faz === 'son') return;
    while (this.q.length && this.q[0].t <= this.t) this.q.shift().f();
    if (this.oy) { const o = this.oy, sec = this.canli.filter(p => (!o.yalniz || p.rol === o.yalniz) && !this.crew[p.rol].kopya).map(p => p.rol); if (this.t > o.son || (sec.length && sec.every(r => r in o.v))) this.oyBit(); }
    for (const r of ROLES) { const c = this.crew[r]; if (c.npc || !this.oyuncu(r)) this.npcTick(c, dt); }
    this.gorevTick(dt);
    const s = this.silah; if (s.dolT > 0 && (s.dolT -= dt) <= 0) { const n = Math.min(SARJOR - s.m, s.yedek); s.m += n; s.yedek -= n; this.all({ t: 'mermi', m: s.m, yedek: s.yedek }); }
    this.kies = this.kies.filter(k => this.kiesTick(k, dt));
    for (const r of ROLES) {
      const c = this.crew[r]; if (!c.tut) continue; c.tut.t += dt;
      const y = Object.values(this.crew).find(o => o !== c && !o.kopya && !o.tut && o.kul === 'kurtar:' + r && d2(o, c) < 2.2); c.kurt = y ? (c.kurt || 0) + dt : 0;
      if (c.kurt > 1.4) this.birak(c, y.rol); else if (c.tut.t > (c.npc ? 3.5 : r === 'cdr' ? 10 : 7)) this.kopyala(c);
    }
    if (this.faz === 'sizinti' && this.t > this.taklitT) { this.taklitT = this.t + (15 + Math.random() * 9) / this.hiz; const r = pick(ROLES.filter(x => x !== 'cdr')); this.soyle(r, pick(MIMIC), 4.5, { telsiz: 1 }); if (this.ft > 170 / this.hiz) this.tasks.filter(t => !t.bitti).forEach(t => this.bitir(t)); }
    if (this.faz === 'kayit' && !this.bayrak.bekle) {
      const T = (this.t - this.kayitT) * this.hiz;
      while (this.tapeI < TAPE.length && TAPE[this.tapeI][0] <= T) { const [, k, l] = TAPE[this.tapeI++]; this.soyle(k, l, 3, { kayit: 1 }); if (k === 'kies') this.all({ t: 'ses', ad: 'koro' });
        if (k === 'sistem') { for (const r of ROLES) { const c = this.crew[r]; if (c.npc && !c.kopya && r !== 'cdr') this.kopyala(c); } return this.kacis(); } }
    }
    if (this.faz === 'kacis' && !this.bayrak.bekle && !this.crew.cdr.kapsulde) {
      if (this.t > this.cekim) return this.basarisiz('Gemi ezildi. Kayıt böyle bitmiyor.');
      const sinir = Math.min(6, 1 + this.canli.length + (this.canli.length > 1 ? 1 : 0)), n = this.kies.filter(k => k.hal !== 'olu').length;
      if (this.t > this.dogT && n < sinir) { this.dogT = this.t + 8 / this.hiz; const u = DOGUS.filter(s => this.hedefler().every(h => Math.hypot(h.x - s[0], h.z - s[1]) > 8)); if (u.length) this.dogur(pick(u), 'av'); }
    }
  }
  yon(o, x, z, dis) { const y = o.yn; if (y && this.t < y.t && Math.hypot(y.p[0] - o.x, y.p[1] - o.z) > 0.12) return y.p; const p = yol(o.x, o.z, x, z, dis) || [x, z]; o.yn = { p, t: this.t + 0.18 }; return p; }
  npcTick(c, dt) {
    if (c.kopya || c.tut || c.kapsulde) return; let h = c.hedef;
    if (this.faz === 'kayit') { // yapay mürettebat kaçmaya çalışır
      const k = this.kies.filter(k => k.hal === 'av').sort((a, b) => d2(a, c) - d2(b, c))[0]; if (k && d2(k, c) < 6) h = [c.x + (c.x - k.x), c.z + (c.z - k.z)]; else return;
    }
    if (!h) { const o = this.canli.map(p => this.crew[p.rol]).filter(x => x && !x.kopya)[0]; if (o && d2(o, c) < 5) c.yaw = Math.atan2(-(o.x - c.x), -(o.z - c.z)); return; }
    const [hx, hz] = this.yon(c, h[0], h[1], this.disAcik);
    const d = Math.hypot(hx - c.x, hz - c.z); if (Math.hypot(h[0] - c.x, h[1] - c.z) < 0.25 || d < 0.02) { c.hedef = null; return; }
    const v = this.faz === 'kayit' ? 3 : this.faz === 'europa' ? 3 : 2; c.yaw = Math.atan2(-(hx - c.x), -(hz - c.z));
    const ox = c.x, oz = c.z; slide(c, (hx - c.x) / d * Math.min(d, v * dt), (hz - c.z) / d * Math.min(d, v * dt), this.disAcik);
    if (Math.hypot(c.x - ox, c.z - oz) < v * dt * 0.2) { c.tak = (c.tak || 0) + dt; const q = c.yaw + 1.5; slide(c, -Math.sin(q) * v * dt, -Math.cos(q) * v * dt, this.disAcik); if (c.tak > 6) { c.tak = 0; if (c.hedef) { c.x = c.hedef[0]; c.z = c.hedef[1]; } } }
  }
  gorevTick(dt) {
    if (this.bayrak.bekle) return;
    const c0 = this.crew.cdr; // silah dolabı yalnız Barker'a açılır
    if (['kayit', 'kacis', 'sizinti'].includes(this.faz) && c0.kul === 'silah' && !this.silah.var && Math.hypot(c0.x - STATIONS.silah.p[0], c0.z - STATIONS.silah.p[1]) < 1.9) { this.silah.var = true; c0.kul = null; this.all({ t: 'silah', m: this.silah.m, yedek: this.silah.yedek }); this.all({ t: 'ses', ad: 'sarjor' }); }
    let deg = false;
    for (const t of this.tasks) {
      if (!this.acikMi(t)) continue; const S = STATIONS[t.st], r = t.r || S.r || 1.7;
      const yak = c => Math.hypot(c.x - S.p[0], c.z - S.p[1]) < r + 0.2;
      const eli = ROLES.map(k => this.crew[k]).filter(c => !c.kopya && !c.tut && c.kul === t.id && yak(c) && (!t.yalniz || c.rol === t.yalniz));
      let hiz = 0;
      if (t.hepsi) { const hep = this.canli.map(p => this.crew[p.rol]).filter(c => !c.kopya); if (hep.length && hep.every(yak)) hiz = 1; }
      else if (eli.length && (!t.iki || eli.length > 1 || this.canli.length < 2)) hiz = eli.some(c => c.rol === t.rol) ? 2 : 1;
      if (hiz) { t.p = Math.min(1, t.p + dt * hiz * this.hiz / t.sure); deg = true; if (t.p >= 1) this.bitir(t); }
      else if (t.p > 0) { t.p = Math.max(0, t.p - dt * 0.25); deg = true; }
    }
    this.pDeg = deg;
  }
  anlik() {
    if (this.faz === 'lobi' || this.faz === 'son') return null; const f = n => Math.round(n * 100) / 100;
    return { t: 'an', s: f(this.t), c: ROLES.map(r => { const c = this.crew[r]; return [f(c.x), f(c.z), f(c.yaw), f(c.egim || 0), (c.fener ? 1 : 0) | (c.tut ? 2 : 0) | (c.kopya ? 4 : 0) | (c.kapsulde ? 8 : 0) | (c.npc || !this.oyuncu(r) ? 16 : 0) | (r === 'cdr' && this.silah.var ? 32 : 0) | (c.kul ? 64 : 0), c.tut ? f(c.tut.t) : 0]; }),
      k: this.kies.map(k => [k.id, f(k.x), f(k.z), f(k.yaw), ['sakli', 'av', 'sersem', 'tut', 'olu'].indexOf(k.hal), k.rol ? ROLES.indexOf(k.rol) + 1 : 0]), g: this.tasks.filter(t => t.p > 0 && !t.bitti).map(t => [t.id, f(t.p)]) };
  }
}
export { CREW, ROLES };
