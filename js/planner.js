// Výpočet plánku. Bez DOM, dá se testovat v Node.
// Souřadnice plánku: cm, x doprava, y dolů. Při skládání se plocha otočí tak,
// aby sever byl nahoře: u = napříč, v = od severu k jihu.
import { R, vztah, CELEDI, PREDPLODINY, NASLEDNE, doSadu, male } from './plants.js';

import { useky, uvnitr, obsahObrysu, sDirami } from './tvar.js';

export const CILE = {
  uroda: { n: 'Největší úroda', p: 'Využije každé volné místo a po sklizni přidá další plodinu.' },
  prace: { n: 'Nejmíň práce', p: 'Větší rozestupy, méně rostlin a přednost nenáročným druhům.' },
  pestrost: { n: 'Co nejpestřejší', p: 'Od všeho trochu a sklizeň rozložená přes celou sezónu.' },
  sousede: { n: 'Nejlepší sousedé', p: 'Vedle sebe dá hlavně to, co se tradičně snáší.' },
};
export const TYPY = { zahon: 'Záhon', vyvyseny: 'Vyvýšený záhon', sklenik: 'Skleník', nadoby: 'Květináče a truhlíky', sad: 'Sad a okrasná zahrada' };

// Rozestupy a výška na daném místě: stromy v sadu jsou zákrsky, nebo větší tvary.
export const mira = (p, m) => p.velky && m.vzrust === 'velky' ? p.velky : p;

const VARIANTY = {
  uroda: [
    { n: 'Plný záhon', styl: 'svetlo', podil: 'uroda', hustota: 1, dopln: true, naslednost: true },
    { n: 'Úroda s víc druhy', styl: 'sousede', podil: 'smes', hustota: 1, dopln: true, naslednost: true },
  ],
  prace: [
    { n: 'Volně a přehledně', styl: 'svetlo', podil: 'rovne', hustota: 1.2 },
    { n: 'Jen to nejsnazší', styl: 'svetlo', podil: 'snadne', hustota: 1.1, bezNarocnych: true },
  ],
  pestrost: [
    { n: 'Od všeho stejně', styl: 'svetlo', podil: 'rovne', hustota: 1, dopln: true },
    { n: 'Sklizeň celou sezónu', styl: 'celedi', podil: 'sezona', hustota: 1, dopln: true, naslednost: true },
  ],
  sousede: [
    { n: 'Nejlepší dvojice', styl: 'sousede', podil: 'rovne', hustota: 1 },
    { n: 'Dvojice a střídání čeledí', styl: 'celedi', podil: 'rovne', hustota: 1.1 },
  ],
};

const PESINA = 40, DOSAH = 120;

function nahoda(seed) { // mulberry32, aby stejný vstup dal stejný plán
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- nádoby a plochy ----------
export const objem = n => n.tvar === 'truhlik'
  ? n.delka * n.sirka * n.hloubka / 1000
  : Math.PI * (n.prumer / 2) ** 2 * n.hloubka / 1000 * 0.85; // květináč se dolů zužuje

// Vrátí osázitelné obdélníky v souřadnicích plánku a rozměr celého plánku.
export function plochy(m) {
  if (m.typ === 'nadoby') {
    const z = []; let x = 0, y = 0, rada = 0, W = 0;
    const sirka = Math.max(240, ...m.nadoby.map(n => n.tvar === 'truhlik' ? n.delka : n.prumer));
    m.nadoby.forEach((n, typ) => {
      for (let i = 0; i < n.pocet; i++) {
        const w = n.tvar === 'truhlik' ? n.delka : n.prumer, h = n.tvar === 'truhlik' ? n.sirka : n.prumer;
        if (x > 0 && x + w > sirka) { x = 0; y += rada + 50; rada = 0; }
        z.push({ x, y, w, h, tvar: n.tvar, typ, l: objem(n), hl: n.hloubka });
        x += w + 24; rada = Math.max(rada, h); W = Math.max(W, x - 24);
      }
    });
    return { W, H: y + rada, zony: z };
  }
  const W = m.w, H = m.h;
  // vlastní tvar platí pro sad a záhon v zemi; W a H jsou pak jeho krajní rozměry
  const obrys = (m.typ === 'sad' || m.typ === 'zahon') && m.obrys ? sDirami(m.obrys, m.diry) : undefined;
  const ch = chodniky(m), sloupce = useky1(W, ch.filter(c => c.smer === 'svisle')), radky = useky1(H, ch.filter(c => c.smer !== 'svisle')), zony = [];
  const cesty = ch.map(c => c.smer === 'svisle' ? { x: c.od, y: 0, w: c.sirka, h: H } : { x: 0, y: c.od, w: W, h: c.sirka });
  // pěšinky vedou podél delší strany, pokud si člověk nevybere jinak
  const svisle = m.smer ? m.smer === 'svisle' : W <= H; let pesiny;
  for (const [y, h] of radky) for (const [x, w] of sloupce) {
    const kratsi = svisle ? w : h; let n = 1, p = PESINA;
    if (m.typ === 'sad') { zony.push({ x, y, w, h }); continue; }
    if (m.typ === 'sklenik') { if (kratsi >= 150) n = 2; p = kratsi >= 220 ? 60 : 50; if (kratsi > 2 * DOSAH + 60) n = Math.ceil((kratsi + p) / (DOSAH + p)); }
    else if (m.pesinky !== false && kratsi > 150) n = Math.ceil((kratsi + p) / (DOSAH + p));
    const s = (kratsi - p * (n - 1)) / n; if (n > 1) pesiny ||= { svisle, x, y, w, h, pruh: s, sirka: p };
    for (let i = 0; i < n; i++) { const o = i * (s + p); zony.push(svisle ? { x: x + o, y, w: s, h } : { x, y: y + o, w, h: s }); }
  }
  return { W, H, obrys, zony, cesty, pesiny };
}
// Chodníky s dopočítanou polohou. Dokud ji člověk nezadá, rozdělí plochu na stejné díly.
export function chodniky(m) {
  if (m.typ === 'nadoby') return [];
  const poradi = {}, vse = m.chodniky || [];
  return vse.map(c => {
    const L = c.smer === 'svisle' ? m.w : m.h, stejne = vse.filter(q => q.smer === c.smer), i = poradi[c.smer] = (poradi[c.smer] || 0) + 1, sirka = Math.min(c.sirka, L * .6);
    const dil = (L - stejne.reduce((a, q) => a + Math.min(q.sirka, L * .6), 0)) / (stejne.length + 1), od = c.od ?? Math.max(0, i * dil + stejne.slice(0, i - 1).reduce((a, q) => a + q.sirka, 0));
    return { smer: c.smer, sirka, od: Math.round(Math.min(L - sirka, Math.max(0, od))) };
  });
}
// co z délky L zbude mezi chodníky
function useky1(L, ch) {
  const out = []; let a = 0;
  for (const c of [...ch].sort((p, q) => p.od - q.od)) { if (c.od - a >= 10) out.push([a, c.od - a]); a = Math.max(a, c.od + c.sirka); }
  if (L - a >= 10) out.push([a, L - a]);
  return out.length ? out : [[0, L]];
}

// obdélník plánku <-> obdélník se severem nahoře
function doSeveru(o, W, H, sever) {
  const { x, y, w, h } = o;
  if (sever === 'dole') return { u: W - x - w, v: H - y - h, du: w, dv: h };
  if (sever === 'vlevo') return { u: H - y - h, v: x, du: h, dv: w };
  if (sever === 'vpravo') return { u: y, v: W - x - w, du: h, dv: w };
  return { u: x, v: y, du: w, dv: h };
}
function zeSeveru(o, W, H, sever) {
  const { u, v, du, dv } = o;
  if (sever === 'dole') return { x: W - u - du, y: H - v - dv, w: du, h: dv };
  if (sever === 'vlevo') return { x: v, y: H - u - du, w: dv, h: du };
  if (sever === 'vpravo') return { x: W - v - dv, y: u, w: dv, h: du };
  return { x: u, y: v, w: du, h: dv };
}

// ---------- jak se rostlina hodí na místo ----------
export function vhodnost(p, m) {
  const proti = [], pozor = [], { r, b } = mira(p, m);
  if (m.typ === 'sad' && !doSadu(p)) proti.push('patří na záhon, ne do sadu');
  if (m.typ !== 'sad' && p.druh === 'strom') proti.push('patří do sadu, založ si ho jako nové místo');
  if (m.typ === 'sklenik') {
    if (p.sklenik === 0) proti.push('do skleníku se nehodí, líp jí bude venku');
  } else if (p.id === 'okurka') pozor.push('nejlíp se jí daří ve skleníku');
  if (m.slunce < p.slunce) (p.slunce - m.slunce > 1 ? proti : pozor).push(p.slunce === 3 ? 'chce plné slunce' : 'chce víc světla');
  if (m.typ === 'nadoby') {
    const z = plochy(m).zony;
    if (!z.some(n => n.l >= p.l * 0.95 && n.hl >= p.hl)) proti.push(`potřebuje nádobu aspoň ${cislo(p.l)} l a ${p.hl} cm hlubokou`);
  } else {
    if (p.samotna) proti.push('v záhonu se nekontrolovaně rozroste, dej ji do květináče');
    if (p.kysela) (p.obecne ? pozor : proti).push(p.obecne ? 'chce kyselou půdu, přidej rašelinový substrát' : 'potřebuje kyselou půdu, jistější je velká nádoba');
    if (m.typ === 'vyvyseny' && m.hloubka < p.hl) pozor.push(`chce aspoň ${p.hl} cm zeminy`);
    if (!plochy(m).zony.some(z => (z.w >= r * 0.8 && z.h >= b * 0.55) || (z.h >= r * 0.8 && z.w >= b * 0.55))) proti.push('na tohle místo je moc velká');
  }
  return { stupen: proti.length ? 0 : pozor.length ? 1 : 2, duvody: [...proti, ...pozor] };
}
const cislo = x => String(Math.round(x * 10) / 10).replace('.', ',');

// ---------- skládání do řad ----------
// Prvek pořadí: { id, n (počet políček), du, dv }
function slozit(poradi, zony, volno = 30) {
  // první výška, kde se do obrysu vejde řada pro danou rostlinu
  const misto = (z, od, e) => {
    if (!z.obrys) return z.dv - od < e.dv - 0.01 || z.du < e.du - 0.01 ? null : { v: od, us: [[z.u, z.u + z.du]] };
    for (let v = od; v <= z.dv - e.dv + 0.01; v += Math.max(5, e.dv / 12)) {
      const k = `${Math.round(z.v + v)}|${Math.round(e.dv)}|${z.u}`; let us = z.pamet.get(k);
      if (!us) z.pamet.set(k, us = useky(z.obrys, z.v + v, z.v + v + e.dv, z.u, z.u + z.du));
      us = us.filter(([a, b]) => b - a >= e.du - 0.01); if (us.length) return { v, us };
    }
    return null;
  };
  const police = [], bloky = []; const pouzito = zony.map(() => 0); const zbylo = {};
  for (const e of poradi) {
    let n = e.n;
    const dej = pol => {
      const rad = Math.floor((pol.dv + 0.01) / e.dv), volno = pol.du - pol.u;
      const sl = Math.min(Math.floor((volno + 0.01) / e.du), Math.ceil(n / rad));
      if (rad < 1 || sl < 1) return;
      const k = Math.min(n, sl * rad);
      bloky.push({ id: e.id, z: pol.z, pol, u: pol.u, sl, rad, n: k, du: e.du, dv: e.dv });
      pol.u += sl * e.du; n -= k;
    };
    for (const pol of police) if (n > 0 && e.dv <= pol.dv + 0.01) dej(pol);
    while (n > 0) {
      let nej = -1, kde = null;
      zony.forEach((z, i) => { const k = misto(z, pouzito[i], e); if (k && (nej < 0 || z.v + k.v < zony[nej].v + kde.v)) { nej = i; kde = k; } });
      if (nej < 0) break;
      pouzito[nej] = kde.v + e.dv;
      for (const [a, b] of kde.us) { const pol = { z: nej, v: kde.v, dv: e.dv, u: 0, u0: a, du: b - a }; police.push(pol); if (n > 0) dej(pol); }
    }
    if (n > 0) zbylo[e.id] = n;
  }
  // zbylé místo rozdělit mezi řady a rostliny, ať to není nalepené v rohu
  zony.forEach((z, i) => {
    const mp = police.filter(p => p.z === i);
    const mezera = mp.length && !z.obrys ? Math.min((z.dv - pouzito[i]) / mp.length, volno) : 0;
    mp.forEach((p, k) => {
      p.v += mezera * (k + 0.5);
      const b = bloky.filter(x => x.pol === p), sl = b.reduce((s, x) => s + x.sl, 0);
      const g = sl ? (p.du - p.u) / sl : 0; let u = 0;
      for (const x of b) {
        const gu = Math.min(g, x.du * 0.5);
        Object.assign(x, { gu, u, v: p.v, U: x.sl * (x.du + gu), V: p.dv }); u += x.U;
      }
      const posun = (p.du - u) / 2;
      for (const x of b) x.u += posun + p.u0;
      p.v += z.v; for (const x of b) x.v = p.v;
    });
  });
  return { bloky, zbylo, vse: !Object.keys(zbylo).length };
}

// východ a západ prohodit: na světle nic nemění, ale pomůže vyhnout se loňskému místu
const zrcadlo = (s, zony) => ({ ...s, bloky: s.bloky.map(b => ({ ...b, u: 2 * zony[b.z].u + zony[b.z].du - b.u - b.U })) });

const mezera = (a, b) => Math.hypot(
  Math.max(0, a.u - (b.u + b.U), b.u - (a.u + a.U)), Math.max(0, a.v - (b.v + b.V), b.v - (a.v + a.V)));
const prekryv = (a, b) => Math.max(0, Math.min(a.u + a.U, b.u + b.U) - Math.max(a.u, b.u)) * Math.max(0, Math.min(a.v + a.V, b.v + b.V) - Math.max(a.v, b.v));

const STYLY = {
  svetlo: { stin: 3, soused: 1, celed: 0 },
  sousede: { stin: 1.2, soused: 3, celed: 0 },
  celedi: { stin: 1.5, soused: 2, celed: 1 },
};
function body(s, styl, hist) {
  const v = STYLY[styl]; let b = 0; const B = s.bloky;
  const videno = new Set();
  for (let i = 0; i < B.length; i++) {
    const a = B[i], pa = R[a.id];
    for (let j = i + 1; j < B.length; j++) {
      const c = B[j], pc = R[c.id]; if (a.id === c.id) continue;
      const g = mezera(a, c);
      if (g < 25) {
        const k = a.id < c.id ? a.id + c.id : c.id + a.id, vz = vztah(a.id, c.id);
        if (vz && !videno.has(k)) { b += vz.body * v.soused * (vz.body < 0 && styl !== 'svetlo' ? 2 : 1); videno.add(k); }
        if (v.celed && pa.celed === pc.celed) b -= v.celed;
      }
      const [j2, s2] = a.v > c.v ? [a, c] : [c, a]; // j2 je jižněji
      const rozdil = R[j2.id].v - R[s2.id].v;
      if (rozdil > 40 && g < R[j2.id].v * 0.7 && Math.min(a.u + a.U, c.u + c.U) > Math.max(a.u, c.u) && j2.v > s2.v + 1) b -= v.stin * rozdil / 100;
    }
    for (const h of hist) if (h.celed === pa.celed && h.pred < pa.odstup) b -= (h.cely ? 1 : 3) * Math.min(3, prekryv(a, h) / (a.du * a.dv));
  }
  return b;
}

// ---------- množství ----------
const policek = (p, ks) => Math.max(1, Math.round(ks / p.per));
const okno = p => p.sklizen || p.kvet || ['05-01', '06-30'];
const delkaSklizne = p => (den(okno(p)[1]) - den(okno(p)[0]));
const den = s => { const [m, d] = s.split('-').map(Number); return (m - 1) * 30.4 + d; };
const VAHA = {
  uroda: p => p.uroda ** 1.6,
  smes: p => p.uroda,
  rovne: () => 1,
  snadne: p => (4 - p.prace) ** 1.5,
  sezona: p => 0.6 + delkaSklizne(p) / 90,
};

function polozky(vyber, zony, V, m, A) {
  const e = vyber.map(({ id, ks }) => {
    const p = R[id], h = V.hustota, x = mira(p, m), ker = m.typ === 'sad' && p.druh !== 'strom';
    let du = x.r * p.per * h, dv = x.b * h;
    // velká rostlina na úzkém záhonu smí přesahovat přes kraj
    const nejsirsi = Math.max(...zony.map(z => z.du)), nejdelsi = Math.max(...zony.map(z => z.dv));
    if (du > nejsirsi) du = nejsirsi; if (dv > nejdelsi) dv = nejdelsi;
    return { id, p, ks, du, dv, vaha: VAHA[V.podil](p) * (p.druh === 'bylinka' || p.druh === 'kvetina' || p.id === 'redkvicka' || ker ? 0.35 : 1), n: 1, cil: ks ? policek(p, ks) : 1, strop: ks ? policek(p, ks) : (p.max || (ker ? 10 : 9999)) };
  });
  const pevne = e.filter(x => x.ks).reduce((s, x) => s + x.cil * x.du * x.dv, 0);
  const volne = e.filter(x => !x.ks), sv = volne.reduce((s, x) => s + x.vaha, 0);
  const zbyva = Math.max(0, A * 0.95 - pevne);
  for (const x of volne) x.cil = Math.min(x.strop, Math.max(x.p.opyl ? 2 : 1, Math.floor(zbyva * x.vaha / sv / (x.du * x.dv))));
  return e;
}

// Co zbude, když na místě už rostou trvalky, které se nepřesazují.
export function volnePlochy(zony, pevne) {
  let out = zony.map(z => ({ x: z.x, y: z.y, w: z.w, h: z.h }));
  for (const p of pevne) {
    const a = p.x - p.w / 2, b = p.y - p.h / 2, c = a + p.w, d = b + p.h;
    out = out.flatMap(z => {
      const X = z.x + z.w, Y = z.y + z.h; if (a >= X - 1 || c <= z.x + 1 || b >= Y - 1 || d <= z.y + 1) return [z];
      const h0 = Math.max(z.y, b), h1 = Math.min(Y, d);
      return [{ x: z.x, y: z.y, w: z.w, h: b - z.y }, { x: z.x, y: d, w: z.w, h: Y - d }, { x: z.x, y: h0, w: a - z.x, h: h1 - h0 }, { x: c, y: h0, w: X - c, h: h1 - h0 }].filter(q => q.w >= 10 && q.h >= 10);
    });
  }
  return out;
}

const otoc = z => ({ ...z, u: z.v, v: z.u, du: z.dv, dv: z.du, U: z.V, V: z.U });
function navrhPlochy(m, vyber, V, hist, rnd) {
  const { W, H, obrys, zony: Z0 } = plochy(m), pevne = m.pevne || [], Z = pevne.length ? volnePlochy(Z0, pevne) : Z0, vse = vyber;
  // řádky vedou tam, kam si člověk řekl; skládá se v otočené ploše a světlo se počítá ve skutečné
  const svisle = m.smer === 'svisle', bokem = m.sever === 'vlevo' || m.sever === 'vpravo', tr = !!m.smer && svisle !== bokem;
  if (pevne.length) vyber = vyber.filter(({ id }) => { const x = mira(R[id], m); return Z.some(z => Math.max(z.w, z.h) >= Math.max(x.r * R[id].per, x.b) * V.hustota && Math.min(z.w, z.h) >= Math.min(x.r * R[id].per, x.b) * V.hustota); });
  if (!vyber.length) return { rostliny: [], chybi: chybejici(vse, []) };
  const zony = Z.map(z => doSeveru(z, W, H, m.sever)).map(z => tr ? { u: z.v, v: z.u, du: z.dv, dv: z.du } : z);
  if (obrys) {
    const o = obrys.map(([x, y]) => { const q = doSeveru({ x, y, w: 0, h: 0 }, W, H, m.sever); return tr ? [q.v, q.u] : [q.u, q.v]; }), pamet = new Map();
    for (const z of zony) { z.obrys = o; z.pamet = pamet; }
  }
  const ohodnot = t => body(tr ? { bloky: t.bloky.map(b => ({ ...otoc(b), du: b.du, dv: b.dv })) } : t, V.styl, h);
  const h = hist.map(x => { const o = doSeveru(x, W, H, m.sever); return { u: o.u, v: o.v, U: o.du, V: o.dv, celed: x.celed, pred: x.pred, cely: x.cely }; });
  const A = zony.reduce((t, z) => t + z.du * z.dv, 0) * (obrys ? obsahObrysu(obrys) / (W * H) : 1), zaklad = polozky(vyber, zony, V, m, A);
  const nove = f => {
    let t = slozit(f, zony, m.typ === 'sad' ? 150 : 30);
    if ((h.length || tr) && !obrys) { const z = zrcadlo(t, zony); if (ohodnot(z) > ohodnot(t)) t = z; }
    t.chybi = Object.keys(t.zbylo).length; t.b = ohodnot(t) - 8 * t.chybi;
    return t;
  };
  const vyplneno = f => f.reduce((t, x) => t + x.n * x.du * x.dv, 0) / A;
  let nej = null;
  // Několik startů: od každého druhu jedno políčko, najít dobré pořadí a pak přidávat, dokud je kam.
  for (let start = 0; start < 14; start++) {
    let e = zaklad.map(x => ({ ...x, n: 1 }));
    if (start % 3 === 0) e.sort((a, b) => b.p.v - a.p.v || b.dv - a.dv);
    else if (start % 3 === 1) e.sort((a, b) => b.dv - a.dv);
    else for (let i = e.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [e[i], e[j]] = [e[j], e[i]]; }
    if (start > 3 && (!m.smer || pevne.length)) for (const x of e) if (x.p.per === 1 && rnd() < 0.5) [x.du, x.dv] = [x.dv, x.du];
    let s = nove(e);
    const prehazet = kolik => {
      for (let i = 0; i < kolik && e.length > 1; i++) {
        const a = Math.floor(rnd() * e.length), b = Math.floor(rnd() * e.length); if (a === b) continue;
        const f = e.slice(); if (rnd() < 0.5) [f[a], f[b]] = [f[b], f[a]]; else f.splice(b, 0, f.splice(a, 1)[0]);
        const t = nove(f); if (t.chybi <= s.chybi && t.b >= s.b) { e = f; s = t; }
      }
    };
    const ztrata = STYLY[V.styl].soused + 0.3; // kvůli jedné ztracené dvojici nenechat půl záhonu prázdného
    const pridavat = dal => {
      const stop = new Set();
      for (let i = 0; i < 700; i++) {
        const x = e.filter(x => !stop.has(x) && !s.zbylo[x.id] && x.n < (dal && !x.ks ? Math.min(x.strop, Math.ceil(x.cil * 1.8)) : x.cil))
          .sort((a, b) => !!b.ks - !!a.ks || a.n * a.du * a.dv / a.vaha - b.n * b.du * b.dv / b.vaha)[0];
        if (!x) break;
        const puv = x.n; x.n = Math.min(dal && !x.ks ? Math.min(x.strop, Math.ceil(x.cil * 1.8)) : x.cil, x.n + Math.max(1, Math.floor(x.cil * 0.08)));
        let t = nove(e);
        if ((t.chybi > s.chybi || t.b < s.b - ztrata) && x.n > puv + 1) { x.n = puv + 1; t = nove(e); }
        if (t.chybi > s.chybi || t.b < s.b - ztrata) { x.n = puv; stop.add(x); } else s = t;
      }
    };
    prehazet(40); pridavat(false); prehazet(30); pridavat(false);
    if (V.dopln) { pridavat(true); prehazet(20); pridavat(true); }
    const splneno = e.reduce((t, x) => t + x.vaha * Math.min(1, x.n / x.cil), 0) / e.reduce((t, x) => t + x.vaha, 0);
    const cena = s.b + 30 * splneno + (V.dopln ? 10 * vyplneno(e) : 0);
    if (!nej || cena > nej.cena) nej = { s, cena };
  }
  const s = nej.s;
  const rostliny = [];
  for (const b of s.bloky) for (let k = 0; k < b.n; k++) {
    const sl = Math.floor(k / b.rad), rd = k % b.rad;
    const du = b.du, dv = b.dv, svisla = (b.V - b.rad * dv) / b.rad;
    let q = { u: b.u + sl * (du + b.gu) + b.gu / 2, v: b.v + rd * (dv + svisla) + svisla / 2, du, dv }; if (tr) q = { u: q.v, v: q.u, du: dv, dv: du };
    const o = zeSeveru(q, W, H, m.sever);
    rostliny.push({ id: b.id, x: o.x + o.w / 2, y: o.y + o.h / 2, w: o.w, h: o.h, popis: k === 0 || undefined });
  }
  return { rostliny, chybi: chybejici(vse, rostliny) };
}

function chybejici(vyber, rostliny) {
  const ks = {}; for (const r of rostliny) ks[r.id] = (ks[r.id] || 0) + R[r.id].per;
  return vyber.filter(v => !ks[v.id] || (v.ks && ks[v.id] < v.ks - R[v.id].per / 2)).map(v => ({ id: v.id, chtel: v.ks || null, je: ks[v.id] || 0 }));
}

function navrhNadob(m, vyber, V, hist, michat) {
  const { zony } = plochy(m), rostliny = [];
  const obsazeno = z => (m.pevne || []).some(r => r.x >= z.x && r.x <= z.x + z.w && r.y >= z.y && r.y <= z.y + z.h);
  const stav = zony.filter(z => !obsazeno(z)).map(z => ({ z, volno: z.l, pol: [] }));
  const chci = vyber.map(({ id, ks }) => ({ id, p: R[id], ks, zbyva: ks ? policek(R[id], ks) : (R[id].max || 9999), dano: 0, vaha: VAHA[V.podil](R[id]) }));
  const vejde = (s, p) => {
    if (s.z.hl < p.hl || s.volno < p.l * V.hustota * 0.95) return 0;
    if (s.pol.some(q => R[q].samotna || R[q].kysela !== p.kysela || (vztah(q, p.id)?.body < 0))) return 0;
    if (s.pol.length && p.samotna) return 0;
    if (hist.some(h => h.celed === p.celed && h.pred < 1 && h.x === s.z.x && h.y === s.z.y)) return 0;
    const mista = Math.max(1, Math.floor(s.z.w * s.z.h / (p.r * p.per * p.b * 0.5)));
    return Math.min(Math.floor(s.volno / (p.l * V.hustota * 0.95)), mista);
  };
  // největší rostliny do největších nádob; bez zadaného počtu jde každý druh do další nádoby v pořadí
  const fronta = chci.slice().sort((a, b) => b.p.l - a.p.l);
  const poradiN = stav.slice().sort((a, b) => a.volno - b.volno);
  const vloz = (c, s, n) => { for (let i = 0; i < n; i++) s.pol.push(c.id); s.volno -= n * c.p.l * V.hustota * 0.95; c.zbyva -= n; c.dano += n; };
  for (const c of fronta) { // každý druh aspoň jednou, do nejmenší nádoby, která stačí
    const s = poradiN.find(s => !s.pol.length && vejde(s, c.p)) || (michat || c.ks ? poradiN.find(s => vejde(s, c.p)) : null);
    if (s) vloz(c, s, Math.min(c.zbyva, vejde(s, c.p)) - (michat && vejde(s, c.p) > 1 && !c.ks ? 1 : 0) || 1);
  }
  for (let i = 0; i < 500; i++) { // zbylé nádoby
    const k = chci.filter(c => c.zbyva > 0).sort((a, b) => (a.ks ? -1 : 0) - (b.ks ? -1 : 0) || a.dano * a.p.l / a.vaha - b.dano * b.p.l / b.vaha);
    let ok = false;
    for (const c of k) {
      const s = poradiN.find(s => !s.pol.length && vejde(s, c.p)) || poradiN.find(s => (michat || c.ks || s.pol[0] === c.id) && s.pol.length && vejde(s, c.p));
      if (s) { vloz(c, s, Math.min(c.zbyva, s.pol.length ? 1 : vejde(s, c.p))); ok = true; break; }
    }
    if (!ok) break;
  }
  for (const s of stav) {
    const n = s.pol.length, { x, y, w, h } = s.z, obsah = s.pol.slice().sort((a, b) => R[b].v - R[a].v);
    const kulaty = s.z.tvar !== 'truhlik';
    obsah.forEach((id, i) => {
      let px = x + w / 2, py = y + h / 2, vel;
      if (kulaty && n > 1) {
        const stred = n > 3 ? 1 : 0, k = i - stred;
        if (!(stred && i === 0)) { const a = -Math.PI / 2 + 2 * Math.PI * k / (n - stred); px += Math.cos(a) * w * 0.27; py += Math.sin(a) * h * 0.27; }
        vel = w * (n > 3 ? 0.3 : 0.4);
      } else if (kulaty) vel = w * 0.8;
      else {
        const rad = n > Math.floor(w / 14) ? 2 : 1, sl = Math.ceil(n / rad);
        px = x + w * ((Math.floor(i / rad) + 0.5) / sl); if (rad === 2) py = y + h * (i % 2 ? 0.74 : 0.26);
        vel = Math.min(w / sl, h / rad) * 0.9;
      }
      rostliny.push({ id, x: px, y: py, w: vel, h: vel, popis: (n === 1 || obsah.indexOf(id) === i) || undefined });
    });
  }
  return { rostliny, chybi: chybejici(vyber, rostliny) };
}

// ---------- co před a po ----------
export function naslednost(rostliny, vyber, m) {
  const mam = new Set(vyber.map(v => v.id)), out = [];
  for (const id of new Set(rostliny.map(r => r.id))) {
    const p = R[id]; if (p.trvalka) continue;
    const zacatek = (p.sazba || p.ven)[0], konec = okno(p)[1];
    const vyberZ = (sez, ok) => sez.filter(ok).sort((a, b) => mam.has(b) - mam.has(a))[0];
    if (zacatek >= '05-10' && m.slunce > 1) {
      const q = vyberZ(PREDPLODINY, q => R[q].celed !== p.celed && !(vztah(q, id)?.body < 0));
      if (q) out.push({ kdy: 'pred', hlavni: id, id: q, vysev: ['03-15', '04-05'], sklizen: ['04-25', '05-15'] });
    }
    if (konec <= '08-01') {
      const moznosti = NASLEDNE.filter(n => n[2] >= konec && R[n[0]].celed !== p.celed);
      const q = vyberZ(moznosti.map(n => n[0]), q => q !== id), n = NASLEDNE.find(n => n[0] === q);
      if (n) out.push({ kdy: 'po', hlavni: id, id: q, vysev: [n[1] < konec ? konec : n[1], n[2]], sklizen: [n[3], n[4]] });
    }
  }
  return out;
}

// historie -> obdélníky s čeledí a stářím (0 = loni)
export function historieObdelniky(m, rok) {
  const out = [], { W, H } = plochy(m);
  for (const h of m.historie || []) {
    const pred = rok - h.rok - 1; if (pred < 0) continue;
    if (h.rostliny) for (const r of h.rostliny) out.push({ x: r.x - r.w / 2, y: r.y - r.h / 2, w: r.w, h: r.h, celed: R[r.id]?.celed, pred });
    for (const c of h.celedi || []) out.push({ x: 0, y: 0, w: W, h: H, celed: c, pred, cely: true });
  }
  return out;
}

// ---------- hlavní vstup ----------
export function navrhy(m, vyber, cil, rok) {
  const hist = historieObdelniky(m, rok);
  const out = VARIANTY[cil].map((V, i) => {
    let v = vyber.slice(), vynechano = [];
    if (V.bezNarocnych) {
      const lehke = v.filter(x => R[x.id].prace < 3);
      if (lehke.length && lehke.length < v.length) { vynechano = v.filter(x => R[x.id].prace === 3).map(x => x.id); v = lehke; }
    }
    const rnd = nahoda(1234 + i * 77);
    let x;
    if (m.typ === 'nadoby') {
      const hh = hist.map(h => { const z = plochy(m).zony.find(z => h.x + h.w / 2 >= z.x && h.x + h.w / 2 <= z.x + z.w && h.y + h.h / 2 >= z.y && h.y + h.h / 2 <= z.y + z.h); return z && !h.cely ? { ...h, x: z.x, y: z.y } : { ...h, x: -1 }; });
      x = navrhNadob(m, v, V, hh, i === 1);
    } else x = navrhPlochy(m, v, V, hist, rnd);
    x.rostliny = [...(m.pevne || []), ...x.rostliny];
    const nazev = m.typ === 'sad' ? V.n.replace('záhon', 'sad') : m.typ === 'nadoby' ? (i ? 'Víc druhů pohromadě' : 'Každý druh zvlášť') : V.n;
    const plan = { nazev, cil, rok, rostliny: x.rostliny, naslednost: V.naslednost && m.typ !== 'nadoby' ? naslednost(x.rostliny, v, m) : [] };
    return { ...plan, chybi: x.chybi, vynechano, proc: proc(m, plan, V, x, vynechano) };
  });
  if (podpis(out[0]) === podpis(out[1])) out[1].stejny = true;
  return out;
}
const podpis = p => p.rostliny.map(r => `${r.id}${Math.round(r.x)},${Math.round(r.y)}`).sort().join(';');

export function pocty(rostliny) {
  const k = {}; for (const r of rostliny) k[r.id] = (k[r.id] || 0) + R[r.id].per; return k;
}

function proc(m, plan, V, x, vynechano) {
  const t = [], ids = Object.keys(pocty(plan.rostliny));
  const vys = ids.filter(i => R[i].v >= 120).map(i => male(R[i].n));
  if (m.typ !== 'nadoby') {
    const chyby = kontrola(m, plan).filter(k => k.druh === 'stin').length;
    if (vys.length && ids.length > vys.length && !chyby) t.push(`Vysoké rostliny (${vys.join(', ')}) nikomu nestíní, stojí na severní straně nebo dost daleko.`);
    if (V.hustota > 1) t.push(`Rozestupy jsou o ${Math.round(V.hustota * 100 - 100)} % větší, takže se líp pleje a méně zalévá.`);
    if (V.podil === 'uroda') t.push('Nejvíc místa mají druhy, které toho hodně urodí.');
    if (V.podil === 'sezona') t.push('Víc místa mají druhy s dlouhou sklizní.');
  } else t.push(V === VARIANTY[plan.cil][0] ? 'Každý druh má vlastní nádobu, zálivka se hlídá snadno.' : 'Do větších nádob se vejde víc druhů, které se spolu snesou.');
  const dobre = new Set(kontrola(m, plan, true).filter(k => k.druh === 'dobry').map(k => k.text));
  if (dobre.size) t.push(`Dobré dvojice vedle sebe: ${[...dobre].slice(0, 3).join(', ')}.`);
  if (vynechano.length) t.push(`Vynechává náročnější druhy: ${vynechano.map(i => male(R[i].n)).join(', ')}.`);
  if (plan.naslednost.length) t.push('Prázdné místo na jaře nebo po sklizni využije další plodina.');
  return t;
}

// ---------- kontrola hotového plánu (i po ručních úpravách) ----------
export function kontrola(m, plan, iDobre = false) {
  const out = [], { W, H, zony, obrys } = plochy(m), rs = plan.rostliny, nadoby = m.typ === 'nadoby';
  const pridej = (druh, vaha, text, idx) => {
    const s = out.find(o => o.druh === druh && o.text === text);
    if (s) s.idx = [...new Set([...s.idx, ...idx])]; else out.push({ druh, vaha, text, idx });
  };
  const n = i => R[rs[i].id].n, mala = s => s.toLowerCase();
  const zonaPro = r => zony.findIndex(z => r.x >= z.x - 1 && r.x <= z.x + z.w + 1 && r.y >= z.y - 1 && r.y <= z.y + z.h + 1);
  const kde = rs.map(r => obrys && !uvnitr(obrys, r.x, r.y) ? -1 : zonaPro(r));
  const s = rs.map(r => doSeveru({ x: r.x - r.w / 2, y: r.y - r.h / 2, w: r.w, h: r.h }, W, H, m.sever));
  rs.forEach((r, i) => { if (kde[i] < 0) pridej('mimo', 3, `${n(i)}: roste v pěšině nebo mimo osázenou plochu.`, [i]); });
  for (const id of new Set(rs.map(r => r.id))) {
    const idx = rs.flatMap((r, i) => r.id === id ? [i] : []), v = vhodnost(R[id], m);
    for (const d of v.duvody) if (!d.startsWith('na tohle')) pridej('misto', v.stupen ? 1 : 2, `${R[id].n}: ${d}.`, idx);
  }
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j], dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
    if (dx > 260 + (a.w + b.w) / 2 || dy > 260 + (a.h + b.h) / 2) continue;
    const pa = R[a.id], pb = R[b.id];
    if (!nadoby && dx < (a.w + b.w) / 2 * 0.85 && dy < (a.h + b.h) / 2 * 0.85) pridej('blizko', 2, a.id === b.id ? `${pa.n}: rostliny jsou moc blízko u sebe.` : `${pa.n} a ${mala(pb.n)} jsou moc blízko u sebe.`, [i, j]);
    if (a.id === b.id) continue;
    const g = Math.hypot(Math.max(0, dx - (a.w + b.w) / 2), Math.max(0, dy - (a.h + b.h) / 2));
    if (nadoby ? kde[i] === kde[j] : g < 25) {
      const vz = vztah(a.id, b.id);
      if (vz?.body < 0) pridej('soused', vz.body < -1 ? 3 : 1, `${pa.n} a ${mala(pb.n)} vedle sebe: ${vz.duvod}.`, [i, j]);
      else if (vz && iDobre) { const [x, y] = [mala(pa.n), mala(pb.n)].sort(); pridej('dobry', 0, `${x} a ${y}`, [i, j]); }
    }
    if (!nadoby) {
      const [ji, se] = s[i].v > s[j].v ? [i, j] : [j, i], pj = R[rs[ji].id], ps = R[rs[se].id];
      const du = Math.min(s[i].u + s[i].du, s[j].u + s[j].du) - Math.max(s[i].u, s[j].u);
      const dv = s[ji].v - (s[se].v + s[se].dv);
      const vj = mira(pj, m).v, vs = mira(ps, m).v;
      if (vj - vs > (m.typ === 'sad' ? 150 : 60) && ps.slunce === 3 && du > 5 && dv > -5 && dv < vj * 0.5) pridej('stin', 1, `${pj.n} bude stínit nižšímu druhu: ${mala(ps.n)}. Prohoď je, vyšší rostliny patří na sever.`, [ji, se]);
    }
  }
  for (const id of new Set(rs.map(r => r.id))) {
    const p = R[id], idx = rs.flatMap((r, i) => r.id === id ? [i] : []);
    if (p.opyl && idx.length === 1) pridej('opyleni', 1, `${p.n}: k opylení potřebuje v okolí druhou odrůdu. Zasaď dvě různé, nebo se podívej, jestli nějaká neroste u sousedů.`, idx);
    const stare = p.trvalka && p.druh !== 'strom' ? idx.filter(i => plan.rok - (rs[i].rok ?? plan.rok) >= p.trvalka) : [];
    if (stare.length) pridej('stari', 1, `${p.n}: rostou tu už dlouho a úroda slábne. Založ nové na jiném místě.`, stare);
  }
  if (nadoby) zony.forEach((z, k) => {
    const idx = rs.flatMap((_, i) => kde[i] === k ? [i] : []), l = idx.reduce((a, i) => a + R[rs[i].id].l, 0);
    if (l > z.l * 1.1) pridej('blizko', 2, `Nádoba ${k + 1} má ${cislo(z.l)} l, ale rostliny v ní chtějí ${cislo(l)} l.`, idx);
    if (idx.length > 1 && idx.some(i => R[rs[i].id].samotna) && new Set(idx.map(i => rs[i].id)).size > 1) pridej('soused', 2, `Nádoba ${k + 1}: máta potřebuje květináč sama pro sebe.`, idx);
  });
  for (const h of historieObdelniky(m, plan.rok)) rs.forEach((r, i) => {
    const p = R[r.id]; if (h.celed !== p.celed || h.pred >= p.odstup || p.trvalka) return;
    if (Math.abs(r.x - (h.x + h.w / 2)) < (r.w + h.w) / 2 - 3 && Math.abs(r.y - (h.y + h.h / 2)) < (r.h + h.h) / 2 - 3)
      pridej('stridani', 2, `${p.n}: ${CELEDI[p.celed]} tu rostly v roce ${plan.rok - h.pred - 1}. Vrátit by se měly nejdřív po ${p.odstup} letech.`, [i]);
  });
  return out.sort((a, b) => b.vaha - a.vaha);
}

// první volné místo pro ručně přidanou rostlinu
export const metry = d => String((d / 100).toFixed(1)).replace('.', ',').replace(/,0$/, '');
// Vzdálenosti od kmene ke kmeni mezi sousedy: dvojice, mezi kterými nestojí nic dalšího.
// Bez vybrané rostliny jen stromy, s vybranou i keře kolem ní.
export function rozestupy(rostliny, jen = null) {
  const B = rostliny.flatMap((r, i) => R[r.id].kat === 'strom' || jen != null && R[r.id].kat === 'ker' ? [{ i, x: r.x, y: r.y }] : []), out = [];
  for (let a = 0; a < B.length; a++) for (let b = a + 1; b < B.length; b++) {
    const p = B[a], q = B[b]; if (jen != null && p.i !== jen && q.i !== jen) continue;
    const d = Math.hypot(p.x - q.x, p.y - q.y), sx = (p.x + q.x) / 2, sy = (p.y + q.y) / 2; if (d < 1) continue;
    if (!B.some(c => c !== p && c !== q && Math.hypot(c.x - sx, c.y - sy) <= d / 2 + 1)) out.push({ i: p.i, j: q.i, x1: p.x, y1: p.y, x2: q.x, y2: q.y, d });
  }
  return out.sort((a, b) => a.d - b.d);
}
export function volneMisto(m, plan, id) {
  const p = R[id], { zony, obrys } = plochy(m);
  const uvn = (x, y, w, h) => !obrys || useky(obrys, y - h / 2, y + h / 2, x - w / 2, x + w / 2).some(([a, b]) => b - a >= w - 0.1);
  const x = mira(p, m); let w = x.r * p.per, h = x.b;
  if (m.smer ? m.smer === 'svisle' : m.sever === 'vlevo' || m.sever === 'vpravo') [w, h] = [h, w];
  if (m.typ === 'nadoby') {
    const z = zony.map(z => ({ z, l: z.l - plan.rostliny.filter(r => r.x >= z.x && r.x <= z.x + z.w && r.y >= z.y && r.y <= z.y + z.h).reduce((s, r) => s + R[r.id].l, 0) })).sort((a, b) => b.l - a.l)[0].z;
    const v = Math.min(z.w, z.h) * 0.4; return { id, x: z.x + z.w / 2, y: z.y + z.h / 2, w: v, h: v, popis: true };
  }
  const krok = m.typ === 'sad' ? 25 : 5;
  for (const z of zony) {
    const ww = Math.min(w, z.w), hh = Math.min(h, z.h);
    for (let y = z.y + hh / 2; y <= z.y + z.h - hh / 2 + 0.1; y += krok) for (let x = z.x + ww / 2; x <= z.x + z.w - ww / 2 + 0.1; x += krok)
      if (uvn(x, y, ww, hh) && !plan.rostliny.some(r => Math.abs(r.x - x) < (r.w + ww) / 2 * 0.95 && Math.abs(r.y - y) < (r.h + hh) / 2 * 0.95)) return { id, x, y, w: ww, h: hh, popis: true };
  }
  const z = zony[0]; return { id, x: z.x + z.w / 2, y: z.y + z.h / 2, w: Math.min(w, z.w), h: Math.min(h, z.h), popis: true, plno: true };
}
