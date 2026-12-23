// Geminin ve Europa yüzeyinin ortak planı. Sunucu çarpışma için, istemci çizim için,
// tools/gemi.py ise Blender'da modeli kurmak için aynı veriyi kullanır. Birim metre, pruva -z.
export const ROOMS = {
  kokpit:    { ad: 'Kokpit',         x: [-3, 3],      z: [-20, -14] },
  koridor:   { ad: 'Ana koridor',    x: [-1.2, 1.2],  z: [-13.7, 14] },
  kamera:    { ad: 'Kamera odası',   x: [-6.2, -1.5], z: [-12, -7.5] },
  cephane:   { ad: 'Cephanelik',     x: [1.5, 6.2],   z: [-12, -7.5] },
  yasam:     { ad: 'Yaşam modülü',   x: [-7, -1.5],   z: [-4, 3] },
  lab:       { ad: 'Laboratuvar',    x: [1.5, 7],     z: [-4, 3] },
  motor:     { ad: 'Motor bölümü',   x: [-7, -1.5],   z: [6, 12] },
  kapsul:    { ad: 'Kapsül bölmesi', x: [1.5, 6.5],   z: [6, 12] },
  kargo:     { ad: 'Kargo',          x: [-5, 5],      z: [14.3, 23] },
  hava:      { ad: 'Hava kilidi',    x: [-2, 2],      z: [23.3, 27] },
  yuzey:     { ad: 'Europa',         x: [-40, 40],    z: [32, 86], dis: true },
};
// a-b odalarını bağlayan geçitler. eksen: geçişin yönü
export const DOORS = [
  { id: 'd_kok', a: 'kokpit',  b: 'koridor', p: [0, -13.85],    eksen: 'z', w: 1.3 },
  { id: 'd_kam', a: 'kamera',  b: 'koridor', p: [-1.35, -9.75], eksen: 'x', w: 1.3 },
  { id: 'd_cep', a: 'cephane', b: 'koridor', p: [1.35, -9.75],  eksen: 'x', w: 1.3 },
  { id: 'd_yas', a: 'yasam',   b: 'koridor', p: [-1.35, -0.5],  eksen: 'x', w: 1.3 },
  { id: 'd_lab', a: 'lab',     b: 'koridor', p: [1.35, -0.5],   eksen: 'x', w: 1.3 },
  { id: 'd_mot', a: 'motor',   b: 'koridor', p: [-1.35, 9],     eksen: 'x', w: 1.3 },
  { id: 'd_kap', a: 'kapsul',  b: 'koridor', p: [1.35, 9],      eksen: 'x', w: 1.3 },
  { id: 'd_kar', a: 'koridor', b: 'kargo',   p: [0, 14.15],     eksen: 'z', w: 1.5 },
  { id: 'd_ic',  a: 'kargo',   b: 'hava',    p: [0, 23.15],     eksen: 'z', w: 1.8 },
  { id: 'd_dis', a: 'hava',    b: 'yuzey',   p: [0, 29.5],      eksen: 'z', w: 2.6, uzun: 5.2, kapi: true },
];
// Eşya kutuları: x0,x1,z0,z1,yükseklik,tür
export const PROPS = [
  [-2.8, 2.8, -20, -19, 1.0, 'onkonsol'],
  [-3, -2.45, -17.8, -15.2, 1.1, 'konsol'], [2.45, 3, -17.8, -15.2, 1.1, 'konsol'],
  [-6.2, -5.3, -11.6, -7.9, 0.85, 'monitor'],
  [5.6, 6.2, -11.6, -7.9, 2.0, 'silahlik'], [2.2, 3.5, -12, -11.2, 0.9, 'sandik'],
  [-5.1, -3.5, -1.5, 0.5, 0.78, 'masa'], [-7, -6.05, -3.9, 2.9, 2.0, 'ranza'],
  [3.5, 5.1, -1.5, 0.5, 0.92, 'labmasa'], [6.35, 7, -3.9, 1.6, 0.92, 'tezgah'],
  [-5.4, -3.6, 8.1, 9.9, 2.6, 'reaktor'], [-7, -6.5, 6.4, 11.6, 1.6, 'boru'],
  [5.0, 6.5, 7.7, 10.3, 2.2, 'kapsul'],
  [-5, -4.45, 15.2, 18, 2.0, 'dolap'], [2.7, 4.8, 16.8, 19.4, 1.5, 'sandik'],
  [-4.7, -3.0, 20.2, 22.4, 1.2, 'sandik'], [3.4, 4.9, 21, 22.7, 1.0, 'sandik'],
];
// Etkileşim noktaları
export const STATIONS = {
  k_cdr:  { p: [-1.2, -18.7], y: 1.05, ad: 'Komutan konsolu' },
  k_plt:  { p: [1.2, -18.7],  y: 1.05, ad: 'Pilot konsolu' },
  k_fe:   { p: [-2.3, -16.5], y: 1.15, ad: 'Mühendis konsolu' },
  k_so:   { p: [2.3, -16.5],  y: 1.15, ad: 'Bilim konsolu' },
  k_ms:   { p: [2.2, -14.5],  y: 1.3,  ad: 'Yük paneli' },
  kamera: { p: [-5.1, -9.75], y: 1.3,  ad: 'Güvenlik kameraları' },
  silah:  { p: [5.4, -9.75],  y: 1.3,  ad: 'Silah dolabı' },
  sofra:  { p: [-4.3, -0.5],  y: 0.9,  ad: 'Yemek masası', r: 2.7 },
  labist: { p: [4.3, 0.75],   y: 1.0,  ad: 'Numune kabini' },
  alici:  { p: [-2.0, 11.6],  y: 1.3,  ad: 'Alıcı paneli' },
  reaktor:{ p: [-3.4, 9],     y: 1.2,  ad: 'Reaktör' },
  kapsul: { p: [4.8, 9],      y: 1.2,  ad: 'Kaçış kapsülü' },
  dolap:  { p: [-4.3, 16.6],  y: 1.2,  ad: "O. Algo'nun dolabı" },
  hava:   { p: [1.7, 25.2],   y: 1.3,  ad: 'Hava kilidi paneli' },
  gub:    { p: [9, 50],       y: 0.8,  ad: 'G.U.B.7 işaretçisi', r: 2.4 },
  buz:    { p: [-14, 57],     y: 0.4,  ad: 'Buz numunesi', r: 2.4 },
  iz:     { p: [15, 71],      y: 0.4,  ad: 'Buzdaki izler', r: 2.6 },
  algo:   { p: [-5, 82],      y: 0.6,  ad: 'Yarık', r: 3 },
  s_kok:  { p: [-2.2, -14.5], y: 1.3,  ad: 'Kilit şalteri A' },
  s_lab:  { p: [6.0, 2.5],    y: 1.3,  ad: 'Kilit şalteri B' },
  s_mot:  { p: [-6.0, 6.5],   y: 1.3,  ad: 'Kilit şalteri C' },
};
export const EYE = 1.62, RADIUS = 0.32, RAMP = [27.3, 33], SURF_Y = -1.7;

export function groundY(x, z) {
  if (z <= RAMP[0]) return 0;
  if (z < RAMP[1]) return SURF_Y * (z - RAMP[0]) / (RAMP[1] - RAMP[0]);
  const k = Math.min(1, (z - RAMP[1]) / 14);
  return SURF_Y + k * (0.42 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.2 * Math.sin(x * 0.53 - z * 0.41) + 0.1 * Math.sin(z * 0.9 + x * 0.7));
}
const inR = (x, z, x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
export function doorRect(d, r = 0) {
  const L = (d.uzun || 0.3) / 2 + r + 0.05, W = d.w / 2 - r;
  return d.eksen === 'z' ? [d.p[0] - W, d.p[0] + W, d.p[1] - L, d.p[1] + L] : [d.p[0] - L, d.p[0] + L, d.p[1] - W, d.p[1] + W];
}
/** r yarıçaplı daire (x,z)'de durabilir mi? */
export function walkable(x, z, disAcik, r = RADIUS) {
  let ok = false;
  for (const k in ROOMS) {
    const R = ROOMS[k];
    if (R.dis && !disAcik) continue;
    if (inR(x, z, R.x[0] + r, R.x[1] - r, R.z[0] + r, R.z[1] - r)) { ok = true; break; }
  }
  if (!ok) for (const d of DOORS) {
    if (d.kapi && !disAcik) continue;
    if (inR(x, z, ...doorRect(d, r))) { ok = true; break; }
  }
  if (!ok) return false;
  for (const p of PROPS) if (inR(x, z, p[0] - r, p[1] + r, p[2] - r, p[3] + r)) return false;
  return true;
}
/** Duvara takılınca eksen eksen kayarak ilerler. */
export function slide(p, dx, dz, disAcik, r = RADIUS) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
  let moved = false;
  for (let i = 0; i < n; i++) {
    if (walkable(p.x + dx / n, p.z, disAcik, r)) { p.x += dx / n; moved = true; }
    if (walkable(p.x, p.z + dz / n, disAcik, r)) { p.z += dz / n; moved = true; }
  }
  return moved;
}
export function roomAt(x, z) {
  for (const k in ROOMS) { const R = ROOMS[k]; if (x >= R.x[0] && x <= R.x[1] && z >= R.z[0] && z <= R.z[1]) return k; }
  let best = 'koridor', bd = 1e9;
  for (const d of DOORS) { const q = Math.hypot(d.p[0] - x, d.p[1] - z); if (q < bd) { bd = q; best = d.b; } }
  return best;
}
/** Oda grafiğinde en kısa yol: sıradaki geçit noktaları. */
export function route(from, to, disAcik) {
  if (from === to) return [];
  const q = [from], prev = { [from]: null };
  while (q.length) {
    const c = q.shift(); if (c === to) break;
    for (const d of DOORS) {
      if (d.kapi && !disAcik) continue;
      const o = d.a === c ? d.b : d.b === c ? d.a : null;
      if (o && !(o in prev)) { prev[o] = [c, d]; q.push(o); }
    }
  }
  if (!(to in prev)) return null;
  const path = []; let c = to;
  while (prev[c]) { path.unshift({ door: prev[c][1], oda: c }); c = prev[c][0]; }
  return path;
}
/** İki nokta arası duvarsız mı? (eşyalar alçak olduğu için görüşü kesmez) */
export function clear(ax, az, bx, bz, disAcik) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25);
  for (let i = 1; i < n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; let ok = false;
    for (const k in ROOMS) { const R = ROOMS[k]; if ((!R.dis || disAcik) && x >= R.x[0] && x <= R.x[1] && z >= R.z[0] && z <= R.z[1]) { ok = true; break; } }
    if (!ok) for (const d of DOORS) if ((!d.kapi || disAcik) && inR(x, z, ...doorRect(d))) { ok = true; break; }
    if (!ok) return false;
  }
  return true;
}

// ---- yürüyüş ızgarası ----
const HC = 0.25, IC = [-10, -23, 80, 206], DISC = [-42, -23, 336, 444], izgara = {}, alan = new Map();
/** İki nokta arasında gövde genişliğiyle düz yürünebilir mi? */
export function yurunur(ax, az, bx, bz, dis, r = 0.24) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.12); for (let i = 1; i <= n; i++) if (!walkable(ax + (bx - ax) * i / n, az + (bz - az) * i / n, dis, r)) return false; return true; }
function hucre(x, z, dis) { const [x0, z0, w, h] = dis ? DISC : IC, G = izgara[+dis] ||= Uint8Array.from({ length: w * h }, (_, i) => +walkable(x0 + (i % w + 0.5) * HC, z0 + ((i / w | 0) + 0.5) * HC, dis, RADIUS + 0.03)); const cx = Math.floor((x - x0) / HC), cz = Math.floor((z - z0) / HC); for (let r = 0; r < 9; r++) { let en = -1, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = cx + i, b = cz + j; if (a < 0 || b < 0 || a >= w || b >= h || !G[b * w + a]) continue; const d = i * i + j * j; if (d < bd) { bd = d; en = b * w + a; } } if (en >= 0) return en; } return -1; }
/** Hedefe giderken sıradaki nokta; duvar ve eşya köşelerine takılmaz. Yol yoksa null. */
export function yol(x, z, tx, tz, dis = false) {
  if (yurunur(x, z, tx, tz, dis, RADIUS + 0.02)) return [tx, tz];
  const [x0, z0, w, h] = dis ? DISC : IC, hed = hucre(tx, tz, dis), bas = hucre(x, z, dis); if (hed < 0 || bas < 0) return null; const G = izgara[+dis], ad = +dis + ':' + hed; let D = alan.get(ad);
  if (!D) { D = new Uint16Array(w * h); const q = new Int32Array(w * h); let a = 0, b = 0; q[b++] = hed; D[hed] = 1; while (a < b) { const c = q[a++], cx = c % w; for (const k of [cx > 0 ? c - 1 : -1, cx < w - 1 ? c + 1 : -1, c - w, c + w]) if (k >= 0 && k < w * h && G[k] && !D[k]) { D[k] = D[c] + 1; q[b++] = k; } } if (alan.size > 48) alan.delete(alan.keys().next().value); alan.set(ad, D); }
  if (!D[bas]) return null; const nok = c => [x0 + (c % w + 0.5) * HC, z0 + ((c / w | 0) + 0.5) * HC]; let c = bas, en = nok(bas), kac = 0;
  for (let i = 0; i < 48 && D[c] > 1; i++) { let y = c; for (const k of [c - 1, c + 1, c - w, c + w]) if (D[k] && D[k] < D[y]) y = k; if (y === c) break; c = y; const n = nok(c); if (i > 2 && i % 2 && D[c] > 1) continue; if (yurunur(x, z, n[0], n[1], dis, RADIUS + 0.02)) { en = n; kac = 0; } else if (++kac > 4) break; }
  return D[bas] < 7 && yurunur(x, z, tx, tz, dis, RADIUS) ? [tx, tz] : en;
}
