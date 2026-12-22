// Geometrie vlastních tvarů. Body [x, y] v cm, y dolů. Bez DOM.
export function obsahObrysu(o) {
  let s = 0; for (let i = 0; i < o.length; i++) { const [a, b] = o[i], [c, d] = o[(i + 1) % o.length]; s += a * d - c * b; } return Math.abs(s) / 2;
}
export function uvnitr(o, x, y) {
  let r = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const [a, b] = o[i], [c, d] = o[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; }
  return r;
}
// Části pruhu y0–y1 (v mezích x0–x1), které leží celou výškou uvnitř obrysu.
export function useky(o, y0, y1, x0, x1) {
  const a = y0 + .01, b = y1 - .01, blok = [];
  for (let i = 0; i < o.length; i++) {
    let [px, py] = o[i], [qx, qy] = o[(i + 1) % o.length];
    if (Math.max(py, qy) <= a || Math.min(py, qy) >= b) continue;
    if (py > qy) [px, py, qx, qy] = [qx, qy, px, py];
    const v = y => qy === py ? px : px + (qx - px) * (y - py) / (qy - py), xs = qy === py ? [px, qx] : [v(Math.max(a, py)), v(Math.min(b, qy))];
    blok.push([Math.min(...xs), Math.max(...xs)]);
  }
  blok.sort((p, q) => p[0] - q[0]);
  const out = []; let od = x0; const str = (a + b) / 2;
  const pridej = (p, q) => { p = Math.max(p, x0); q = Math.min(q, x1); if (q - p > 1 && uvnitr(o, (p + q) / 2, str)) out.push([p, q]); };
  for (const [p, q] of blok) { if (p > od) pridej(od, p); od = Math.max(od, q); }
  pridej(od, x1); return out;
}
// Oříznutí obrysu obdélníkem, jen pro kreslení
export function orez(o, z) {
  const rez = (b, dovn, prus) => b.flatMap((p, i) => { const q = b[(i + 1) % b.length], x = dovn(p), y = dovn(q); return x ? y ? [q] : [prus(p, q)] : y ? [prus(p, q), q] : []; });
  const naX = X => (p, q) => [X, p[1] + (q[1] - p[1]) * (X - p[0]) / (q[0] - p[0])], naY = Y => (p, q) => [p[0] + (q[0] - p[0]) * (Y - p[1]) / (q[1] - p[1]), Y];
  let b = o; const X = z.x + z.w, Y = z.y + z.h;
  b = rez(b, p => p[0] >= z.x, naX(z.x)); b = rez(b, p => p[0] <= X, naX(X)); b = rez(b, p => p[1] >= z.y, naY(z.y)); return rez(b, p => p[1] <= Y, naY(Y));
}
// Rohy [x, y, zaoblit] -> obrys. Oblý roh je křivka mezi středy sousedních stran.
export function zaobli(rohy) {
  const n = rohy.length, out = [], stred = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  rohy.forEach((p, i) => {
    if (!p[2]) { out.push([p[0], p[1]]); return; }
    const a = stred(rohy[(i + n - 1) % n], p), b = stred(p, rohy[(i + 1) % n]);
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([0, 1].map(j => u * u * a[j] + 2 * u * t * p[j] + t * t * b[j])); }
  });
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .5; });
}
// Posune tvar do levého horního rohu a vrátí i rozměry.
export function normuj(rohy) {
  const o = zaobli(rohy), x = Math.min(...o.map(p => p[0])), y = Math.min(...o.map(p => p[1])), r = v => Math.round(v * 10) / 10;
  return { posun: [x, y], rohy: rohy.map(p => [r(p[0] - x), r(p[1] - y), p[2] ? 1 : 0]), obrys: o.map(p => [r(p[0] - x), r(p[1] - y)]), w: Math.round(Math.max(...o.map(p => p[0])) - x), h: Math.round(Math.max(...o.map(p => p[1])) - y) };
}
// Vyříznuté části (dům na parcele) připojí k obrysu tenkým řezem, výpočty pak stačí dělat s jedním obrysem.
export function sDirami(o, diry) {
  const smer = k => Math.sign(k.reduce((s, [a, b], i) => { const [c, d] = k[(i + 1) % k.length]; return s + a * d - c * b; }, 0));
  let out = o;
  for (const d0 of diry || []) {
    const d = smer(d0) === smer(o) ? d0.slice().reverse() : d0; let nej = [Infinity, 0, 0];
    out.forEach((p, i) => d.forEach((q, j) => { const v = Math.hypot(p[0] - q[0], p[1] - q[1]); if (v < nej[0]) nej = [v, i, j]; }));
    const [, i, j] = nej; out = [...out.slice(0, i + 1), ...d.slice(j), ...d.slice(0, j + 1), ...out.slice(i)];
  }
  return out;
}
export function krizi(rohy) {
  const n = rohy.length, o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [a, b, c, d] = [rohy[i], rohy[i + 1], rohy[j], rohy[(j + 1) % n]];
    if (o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b)) return true;
  }
  return false;
}
// Přesná délka strany: zbytek obrysu se posune s ní, dorovná se jen poslední strana.
export function delkaStrany(rohy, i, cm) {
  const n = rohy.length, a = rohy[i], b = rohy[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) * (cm / d - 1), dy = (b[1] - a[1]) * (cm / d - 1);
  return rohy.map((p, k) => (i === n - 1 ? k === 0 : k > i) ? [p[0] + dx, p[1] + dy, p[2]] : p);
}
function zjednodus(b, tol) { // Douglas–Peucker
  if (b.length < 3) return b;
  const [a, z] = [b[0], b.at(-1)], d = Math.hypot(z[0] - a[0], z[1] - a[1]); let max = 0, k = 0;
  for (let i = 1; i < b.length - 1; i++) { const v = d ? Math.abs((z[0] - a[0]) * (a[1] - b[i][1]) - (a[0] - b[i][0]) * (z[1] - a[1])) / d : Math.hypot(b[i][0] - a[0], b[i][1] - a[1]); if (v > max) { max = v; k = i; } }
  return max <= tol ? [a, z] : [...zjednodus(b.slice(0, k + 1), tol).slice(0, -1), ...zjednodus(b.slice(k), tol)];
}
// Zeměpisné souřadnice [lon, lat] -> rohy v cm. Parcela se natočí nejdelším směrem podle osy,
// aby řádky vedly podél ní; uhel říká, kam se tím otočil sever (stupně po směru hodin).
export function zMapy(kruh, diry = []) {
  const la = kruh.reduce((s, p) => s + p[1], 0) / kruh.length, lo = kruh[0][0], f = la * Math.PI / 180;
  const mLat = 111132.92 - 559.82 * Math.cos(2 * f) + 1.175 * Math.cos(4 * f), mLon = 111412.84 * Math.cos(f) - 93.5 * Math.cos(3 * f);
  const doCm = k => k.map(([x, y]) => [(x - lo) * mLon * 100, -(y - la) * mLat * 100]);
  let b = doCm(kruh);
  if (Math.hypot(b[0][0] - b.at(-1)[0], b[0][1] - b.at(-1)[1]) < 1) b.pop();
  let k = 0; b.forEach((p, i) => { if (Math.hypot(p[0] - b[0][0], p[1] - b[0][1]) > Math.hypot(b[k][0] - b[0][0], b[k][1] - b[0][1])) k = i; });
  const plne = b;
  for (const tol of [25, 8, 0]) { b = tol ? [...zjednodus(plne.slice(0, k + 1), tol).slice(0, -1), ...zjednodus([...plne.slice(k), plne[0]], tol).slice(0, -1)] : plne; if (b.length > 2 && !krizi(b)) break; }
  const toc = (u, co = b) => co.map(([x, y]) => [x * Math.cos(u) - y * Math.sin(u), x * Math.sin(u) + y * Math.cos(u)]);
  let nej = null;
  for (let i = 0; i < b.length; i++) {
    const p = b[i], q = b[(i + 1) % b.length]; let u = -Math.atan2(q[1] - p[1], q[0] - p[0]); u -= Math.round(u / (Math.PI / 2)) * Math.PI / 2;
    const t = toc(u), S = [0, 1].map(j => Math.max(...t.map(p => p[j])) - Math.min(...t.map(p => p[j]))).reduce((a, b) => a * b);
    if (!nej || S < nej.S * .999) nej = { S, u, t };
  }
  return { rohy: nej.t.map(p => [...p, 0]), diry: diry.map(d => toc(nej.u, doCm(d).slice(0, -1))), uhel: Math.round(nej.u * 180 / Math.PI) };
}
