// Telefon ve tablet kontrolleri: solda yürüme çubuğu, sağda sürükleyerek bakma, sağ altta düğmeler.
export function dokunmatik({ bak, bas, birak, ates, oyVer, yanki, durdur, yaz }) {
  const $ = s => document.querySelector(s), yon = { f: 0, s: 0, kos: false }, d = document.createElement('div'); d.id = 'dk';
  d.innerHTML = '<div id="cb"><i></i></div>'; $('#hud').prepend(d);
  const p = document.createElement('div'); p.id = 'dd'; p.innerHTML = '<button type="button" id="dE" hidden></button><button type="button" id="dA" hidden>Ateş</button><button type="button" id="dR" hidden>Doldur</button><button type="button" id="dQ">Flaş</button><button type="button" id="dF">Fener</button><button type="button" id="dY">Yaz</button><button type="button" id="dP">Duraklat</button>'; $('#hud').append(p);
  let acik = false; const ac = v => { if (v === acik) return; acik = v; document.documentElement.classList.toggle('dokun', v); if (!v) birakHepsi(); dispatchEvent(new Event('resize')); };
  const cb = $('#cb'), ic = cb.firstChild, R = 56; let sol = null; const parmak = new Map();
  const cek = (dx, dy) => { const u = Math.hypot(dx, dy), k = u > R ? R / u : 1; ic.style.transform = `translate(${dx * k}px,${dy * k}px)`; if (u < 9) return yon.f = yon.s = 0, yon.kos = false; const g = Math.min(1, u / R); yon.f = -dy / u * g; yon.s = dx / u * g; yon.kos = u > R * 1.35 && yon.f > .6; cb.classList.toggle('k', yon.kos); };
  const solBirak = () => { sol = null; yon.f = yon.s = 0; yon.kos = false; ic.style.transform = ''; cb.style.left = cb.style.top = ''; cb.classList.remove('k', 'a'); };
  const birakHepsi = () => { solBirak(); parmak.clear(); birak('KeyE'); };
  const bakis = e => { const o = parmak.get(e.pointerId); if (!o) return; bak((e.clientX - o[0]) * 2.6, (e.clientY - o[1]) * 2.3); o[0] = e.clientX; o[1] = e.clientY; };
  d.addEventListener('pointerdown', e => { e.preventDefault(); try { d.setPointerCapture(e.pointerId); } catch {}
    if (sol === null && e.clientX < innerWidth * .42) { sol = { id: e.pointerId, x: Math.max(R + 14, e.clientX), y: Math.min(innerHeight - R - 14, e.clientY) }; cb.style.left = sol.x + 'px'; cb.style.top = sol.y + 'px'; cb.classList.add('a'); cek(e.clientX - sol.x, e.clientY - sol.y); } else parmak.set(e.pointerId, [e.clientX, e.clientY]); });
  d.addEventListener('pointermove', e => { if (sol?.id === e.pointerId) cek(e.clientX - sol.x, e.clientY - sol.y); else bakis(e); });
  const bitir = e => { if (sol?.id === e.pointerId) solBirak(); parmak.delete(e.pointerId); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(t, bitir);
  // Düğmeye basılıyken parmak kaydırılırsa bakış da döner; ateş ederken nişan alınabilsin diye.
  const dugme = (s, bs, br) => { const b = $(s); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} parmak.set(e.pointerId, [e.clientX, e.clientY]); b.classList.add('b'); bs(); }); b.addEventListener('pointermove', bakis); const son = e => { if (!parmak.delete(e.pointerId)) return; b.classList.remove('b'); br?.(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, son); b.addEventListener('click', e => { if (!e.detail) { bs(); br?.(); } }); };
  dugme('#dE', () => bas('KeyE'), () => birak('KeyE')); dugme('#dA', ates); dugme('#dR', () => bas('KeyR')); dugme('#dQ', () => bas('KeyQ')); dugme('#dF', () => bas('KeyF')); $('#dY').onclick = yaz; $('#dP').onclick = durdur;
  $('#oy').addEventListener('click', e => { const s = e.target.closest('#oy span'); if (s) oyVer([...s.parentElement.children].indexOf(s)); });
  $('#yan').addEventListener('click', e => { const l = e.target.closest('#yan li'); if (l) yanki([...l.parentElement.children].indexOf(l)); });
  addEventListener('pointerdown', e => ac(e.pointerType !== 'mouse'), true); // dokunmatik ekranlı bilgisayarda son kullanılan kazanır
  addEventListener('contextmenu', e => acik && e.preventDefault());
  for (const t of ['blur', 'visibilitychange']) (t === 'blur' ? window : document).addEventListener(t, () => { birakHepsi(); if (document.hidden && acik) durdur(); });
  if (matchMedia('(pointer: coarse)').matches) ac(true);
  const goster = (s, v) => { const b = $(s); if (b.hidden === v) b.hidden = !v; };
  return {
    yon, get acik() { return acik; },
    /** Her karede: hangi düğmeler işe yarıyor. */
    guncel({ et, basBas, silah, flas, fener, oynanir }) { if (!acik) return; goster('#dE', !!et); if (et) { const y = basBas ? 'Hızlı bas' : 'Basılı tut', b = $('#dE'); if (b.textContent !== y) b.textContent = y; } goster('#dA', silah); goster('#dR', silah); goster('#dQ', oynanir); goster('#dF', oynanir); $('#dQ').disabled = !flas; $('#dF').classList.toggle('y', fener); },
    tamEkran() { if (!acik) return; const e = document.documentElement; Promise.resolve(e.requestFullscreen?.({ navigationUI: 'hide' })).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); },
  };
}
