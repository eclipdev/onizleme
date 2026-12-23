// Karakterlerin ve KIES'in hareketi. Klip yok: her poz model uzayında açılarla kurulur ve harmanlanır.
import * as THREE from 'three';
const E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// Beden dili: rolün kişiliğinden gelir (STORY_BIBLE.md, Karakterler)
export const TAVIR = {
  cdr: { adim: .92, sal: .55, one: .03, kol: .16, bas: 0, kipir: .5 }, plt: { adim: 1, sal: .35, one: -.03, kol: .05, bas: -.04, kipir: .3 },
  ms: { adim: 1.12, sal: .5, one: .16, kol: .02, bas: .14, kipir: .8 }, so: { adim: 1, sal: .7, one: .07, kol: .08, bas: .1, kipir: .7 }, fe: { adim: 1.15, sal: 1.15, one: .05, kol: .12, bas: 0, kipir: 1.6 },
};
export class Insan {
  constructor(kok, rol) {
    this.kok = kok; this.T = TAVIR[rol]; this.b = {}; this.faz = Math.random() * 6; this.h = 0; this.w = { tut: 0, el: 0, sil: 0, fen: 0, otur: 0 }; this.t = Math.random() * 50;
    kok.updateMatrixWorld(true); const ters = new THREE.Quaternion(); kok.getWorldQuaternion(ters).invert();
    kok.traverse(o => { if (!o.isBone) return; const p = new THREE.Quaternion(); o.parent.getWorldQuaternion(p).premultiply(ters); this.b[o.name] = { o, p, pi: p.clone().invert(), r: o.quaternion.clone(), y: o.position.clone(), x: 0, yy: 0, z: 0 }; });
  }
  k(ad, x, y = 0, z = 0) { const b = this.b[ad]; b.x += x; b.yy += y; b.z += z; }
  guncel(dt, s) { // s: hiz, egim, tut, el, silah, fener, kopya
    const T = this.T; let d = dt; if (s.kopya) { this.bir = (this.bir || 0) + dt; if (this.bir < .11) return; d = this.bir; this.bir = 0; } // kopya kare atlayarak oynar
    this.t += d; this.h += (s.hiz - this.h) * Math.min(1, d * 9); const h = this.h, kos = Math.min(1, Math.max(0, (h - 2.6) / 1.8)), y = Math.min(1, h / 1.6);
    this.faz += d * (h * 2.25 / T.adim + .0001) * (kos ? .86 : 1); const f = this.faz, t = this.t, w = this.w;
    const yak = (k, v, hz = 7) => w[k] += (v - w[k]) * Math.min(1, d * hz); yak('tut', s.tut ? 1 : 0); yak('el', s.el ? 1 : 0); yak('sil', s.silah ? 1 : 0); yak('fen', s.fener ? 1 : 0);
    for (const n in this.b) { const b = this.b[n]; b.x = b.yy = b.z = 0; }
    const A = (.42 + .32 * kos) * y, nef = Math.sin(t * 1.7) * .018;
    for (const [K, i, sg] of [['L', 0, 1], ['R', Math.PI, -1]]) {
      const c = Math.sin(f + i), c2 = Math.cos(f + i); this.k('but' + K, -c * A - .1 * kos * y, 0, sg * .015); this.k('baldir' + K, Math.max(0, c2) * (.85 + .75 * kos) * y + .06); this.k('ayak' + K, (c * .28 - Math.max(0, c2) * .1) * y);
      const kol = 1 - Math.max(w.sil, K === 'R' ? Math.max(w.el, w.fen) : w.sil); this.k('ustkol' + K, (c * A * .72 * T.sal + .05) * kol, 0, sg * (T.kol + .03 + nef * .4)); this.k('onkol' + K, (-.22 - (.25 + .95 * kos) * y) * kol); this.k('el' + K, -.1, 0, -sg * .08);
    }
    this.k('kalca', 0, Math.sin(f) * .07 * y, 0); this.k('bel', T.one * .6 + .1 * kos * y + nef * .3, -Math.sin(f) * .06 * y, Math.sin(t * .6) * .012 * T.kipir); this.k('gogus', T.one * .6 + nef, -Math.sin(f) * .05 * y);
    const bak = (1 - y) * T.kipir; this.k('bas', (s.egim ? -s.egim * .7 : 0) + T.bas - T.one, (Math.sin(t * .43) * .22 + Math.sin(t * 1.13) * .1) * bak * .7, Math.sin(t * .31) * .05 * T.kipir);
    if (w.fen > .01) { this.k('ustkolR', -.55 * w.fen, 0, 0); this.k('onkolR', -.85 * w.fen); }
    if (w.el > .01) { this.k('ustkolR', (-1.05 + Math.sin(t * 5) * .05) * w.el, .1); this.k('onkolR', (-.5 + Math.sin(t * 7.3) * .08) * w.el); this.k('bas', .15 * w.el); }
    if (w.sil > .01) { const e = -(s.egim || 0) * .8; this.k('ustkolR', (-1.22 + e) * w.sil, .28 * w.sil); this.k('onkolR', -.38 * w.sil); this.k('ustkolL', (-1.12 + e) * w.sil, -.5 * w.sil); this.k('onkolL', -.62 * w.sil); }
    if (w.tut > .01) { const q = Math.sin(t * 31) * .09; this.k('ustkolL', (-1.9 + q) * w.tut, 0, .7 * w.tut); this.k('ustkolR', (-1.7 - q) * w.tut, 0, -.8 * w.tut); this.k('onkolL', (-.9 + q) * w.tut); this.k('onkolR', (-1.1 - q) * w.tut); this.k('bas', -.5 * w.tut, q * 2); this.k('butL', (-.5 + q) * w.tut); this.k('baldirL', .9 * w.tut); this.k('butR', (.15 - q) * w.tut); this.k('baldirR', .6 * w.tut); this.k('bel', -.25 * w.tut); }
    if (s.kopya) { this.k('bas', 0, 0, .55); this.k('gogus', .12, 0, -.12); this.k('ustkolL', .15, 0, -.1); this.k('ustkolR', -.3, 0, .1); }
    for (const n in this.b) { const b = this.b[n]; if (!b.x && !b.yy && !b.z) { b.o.quaternion.copy(b.r); continue; } Q.setFromEuler(E.set(b.x, b.yy, b.z, 'YXZ')); b.o.quaternion.copy(b.pi).multiply(Q).multiply(b.p).multiply(b.r); }
    this.kok.children[0] && (this.kok.position.y = (this.kok.userData.y0 || 0) + Math.abs(Math.cos(f)) * -.035 * y + w.tut * .28);
  }
}
/** Sekiz bacaklı KIES. Her ayak yerde kendi noktasını tutar, uzaklaşınca adım atar. */
export class Kies {
  constructor(parca, yer) {
    this.g = new THREE.Group(); this.yer = yer; this.govde = parca.govde.clone(); this.b = new THREE.Group(); this.b.add(this.govde); this.g.add(this.b); this.t = Math.random() * 40; this.bac = []; this.boy = 1; this.sers = 0; this.ilk = true;
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1, k = i >> 1, u = parca.bacakUst.clone(), a = parca.bacakAlt.clone(); this.g.add(u, a);
      this.bac.push({ s, k, u, a, hip: new THREE.Vector3(s * .09, 1.36 - k * .09, -.03), ev: new THREE.Vector3(s * (.78 - .08 * Math.abs(k - 1.5)), 0, .72 - k * .48), p: new THREE.Vector3(), o: new THREE.Vector3(), n: new THREE.Vector3(), a01: 1 });
    }
  }
  guncel(dt, x, z, yaw, hal, hedefY) {
    this.t += dt; const t = this.t, g = this.g, vx = x - g.position.x, vz = z - g.position.z, hiz = Math.hypot(vx, vz) / Math.max(dt, .001); g.position.set(x, this.yer(x, z), z); g.rotation.y = yaw;
    this.sers += ((hal === 2 ? 1 : 0) - this.sers) * Math.min(1, dt * 8); const olu = hal === 4 ? Math.min(1, (this.ol = (this.ol || 0) + dt * 2.4)) : 0, sakli = hal === 0;
    const seg = Math.sin(t * 23) * Math.sin(t * 3.1) > .82 ? 1 : 0; // ani seğirme
    this.b.position.y = -.10 + Math.sin(t * 2.1) * .03 - olu * 1.12 - this.sers * .3 - (hal === 3 ? .1 : 0); this.b.rotation.set((sakli ? .05 : .2) + this.sers * .5 + olu * 1.2 + (hal === 3 ? .35 : 0), Math.sin(t * .9) * .1 + seg * .22, Math.sin(t * 1.3) * .06 + seg * .16 + olu * .7);
    g.updateMatrixWorld(); this.b.updateMatrix(); const esik = sakli ? .5 : .34, sure = hiz > 1.5 ? .1 : .18;
    for (const [i, L] of this.bac.entries()) {
      V.copy(L.ev); if (sakli) V.multiplyScalar(.62); V.z += Math.min(.4, hiz * .1); V.applyMatrix4(g.matrixWorld); V.y = this.yer(V.x, V.z);
      if (this.ilk) { L.p.copy(V); L.n.copy(V); L.o.copy(V); }
      if (L.a01 >= 1 && L.p.distanceTo(V) > esik + (i % 3) * .05) { L.o.copy(L.p); L.n.copy(V); L.a01 = 0; }
      if (L.p.distanceTo(V) > 2) { L.p.copy(V); L.a01 = 1; }
      if (L.a01 < 1) { L.a01 = Math.min(1, L.a01 + dt / sure); L.p.lerpVectors(L.o, L.n, L.a01); L.p.y += Math.sin(L.a01 * Math.PI) * .3; }
      const ayak = V2.copy(L.p); g.worldToLocal(ayak); if (olu) { ayak.x *= 1 - .45 * olu; ayak.y += .5 * olu * (1 + Math.sin(i * 3)); } if (this.sers > .05) { ayak.x += Math.sin(t * 40 + i) * .05 * this.sers; }
      if (hal === 3 && L.k === 0) ayak.set(L.s * .22, 1.35 + Math.sin(t * 9 + i) * .1, .72); // öndeki kollar avı tutar
      const hip = V3.copy(L.hip).applyMatrix4(this.b.matrix), d = ayak.clone().sub(hip), D = Math.min(1.44, d.length()), l1 = .62, l2 = .86, ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), ac = Math.acos(Math.max(-1, Math.min(1, ca)));
      const yon = d.normalize(), kut = UP.clone().addScaledVector(yon, -yon.y).normalize(), diz = hip.clone().addScaledVector(yon, Math.cos(ac) * l1).addScaledVector(kut, Math.sin(ac) * l1);
      L.u.position.copy(hip); L.u.quaternion.setFromUnitVectors(UP, diz.clone().sub(hip).normalize()); L.a.position.copy(diz); const r = ayak.sub(diz); L.a.scale.y = Math.max(.7, Math.min(1.4, r.length() / l2)); L.a.quaternion.setFromUnitVectors(UP, r.normalize());
    }
    this.ilk = false;
  }
}
