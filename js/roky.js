// Plány jednoho místa po letech.
// m.plan je rok, který je právě otevřený, m.plany drží ostatní roky ({ 2028: plán, … }).
// Trvalky se dědí z roku na rok: u = stálé označení rostliny, z = zděděná z dřívějška,
// presazeno = v tomhle roce ji někdo přesunul, plán.vykopane = co v tomhle roce zmizelo.
import { R } from './plants.js';
import { navrhy, kontrola, pocty, plochy, CILE } from './planner.js';
import { iso, sezona } from './calendar.js';
import { noveId } from './store.js';

const kopie = x => JSON.parse(JSON.stringify(x));
const trvalka = r => !!R[r.id]?.trvalka;
export const planRoku = (m, rok) => m.plan?.rok === rok ? m.plan : m.plany?.[rok];
export const rokyMista = m => [...Object.keys(m.plany || {}).map(Number), ...(m.plan ? [m.plan.rok] : [])].sort((a, b) => a - b);
export const jednolete = p => p.rostliny.filter(r => !trvalka(r));
// U minulých let se počítá i s tím, co se sázelo už na podzim předtím.
export const zalozeno = (rok, dnes = iso(new Date())) => rok < +dnes.slice(0, 4) ? `${rok - 1}-01-01` : dnes;
const pred = (m, rok) => planRoku(m, rokyMista(m).filter(r => r < rok).at(-1));
const po = (m, rok) => planRoku(m, rokyMista(m).find(r => r > rok));
export const zdroj = (m, rok) => pred(m, rok) || po(m, rok); // rok, ze kterého se vychází
export const pohledRoku = (m, rok) => { const p = planRoku(m, rok); return p === m.plan ? m : { ...m, plan: p, smer: p.smer ?? m.smer, chodniky: p.chodniky ?? [] }; };

// Co na místě rostlo podle uložených let, plus roky označené jen zhruba.
export function historie(m) {
  const out = rokyMista(m).map(rok => ({ rok, rostliny: jednolete(planRoku(m, rok)).map(({ id, x, y, w, h }) => ({ id, x, y, w, h })) })).filter(h => h.rostliny.length), mam = new Set(out.map(h => h.rok));
  return [...out, ...Object.entries(m.rucne || {}).filter(([rok, x]) => x.length && !mam.has(+rok)).map(([rok, celedi]) => ({ rok: +rok, celedi, rucne: true }))];
}

// Po každé změně: trvalky dopsat do pozdějších let a obnovit historii.
export function srovnej(m) {
  m.plany ||= {};
  let drive = null;
  for (const rok of rokyMista(m)) {
    const p = planRoku(m, rok);
    for (const r of p.rostliny) if (trvalka(r)) r.u ||= noveId();
    if (drive) {
      const pryc = new Set(p.vykopane), stare = drive.rostliny.filter(r => trvalka(r) && !pryc.has(r.u)), znam = new Set(drive.rostliny.filter(trvalka).map(r => r.u)), moje = new Map(p.rostliny.filter(r => r.u).map(r => [r.u, r]));
      p.rostliny = [...stare.map(r => { const q = moje.get(r.u); if (q?.presazeno) return { ...q, z: true, rok: r.rok ?? drive.rok }; const { presazeno, ...x } = r; return { ...x, z: true, rok: r.rok ?? drive.rok }; }),
        ...p.rostliny.filter(r => !trvalka(r) || !r.z && !znam.has(r.u))];
    } else for (const r of p.rostliny) delete r.z;
    drive = p;
  }
  m.historie = historie(m);
  return m;
}
// Ruční změna zděděné trvalky platí od tohoto roku dál, dřívější roky zůstanou.
export function oznac(stary, novy) {
  for (const s of stary.rostliny) if (s.z) {
    const n = novy.rostliny.find(r => r.u === s.u);
    if (!n) novy.vykopane = [...new Set([...(novy.vykopane || []), s.u])];
    else if (n.x !== s.x || n.y !== s.y || n.w !== s.w || n.h !== s.h) n.presazeno = true;
  }
}

export function prepni(m, rok) {
  const p = m.plany?.[rok]; if (!p) return m;
  if (m.plan) m.plany[m.plan.rok] = { ...m.plan, smer: m.smer || '', chodniky: m.chodniky || [], vyber: m.vyber || [] };
  delete m.plany[rok];
  const { smer, vyber, chodniky, ...plan } = p;
  m.plan = plan; m.smer = smer ?? m.smer; m.chodniky = chodniky ?? []; m.vyber = vyber ?? [];
  return m;
}

// Nový rok jen s trvalkami, které tu tou dobou rostou. Do místa se zatím nezapisuje.
export function novyRok(m, rok, dnes = iso(new Date())) {
  const a = pred(m, rok), b = po(m, rok);
  const rostliny = a ? a.rostliny.filter(trvalka).map(({ presazeno, ...r }) => ({ ...r, z: true, rok: r.rok ?? a.rok }))
    : b ? b.rostliny.filter(r => trvalka(r) && (r.rok ?? b.rok) <= rok).map(({ z, presazeno, ...r }) => r) : [];
  return { nazev: 'vlastní plán', cil: (a || b)?.cil || m.cil || 'pestrost', rok, rostliny: kopie(rostliny), naslednost: [], zalozeno: zalozeno(rok, dnes) };
}
const vloz = (m, plan, vyber) => { const s = zdroj(m, plan.rok); (m.plany ||= {})[plan.rok] = { ...plan, smer: (s === m.plan ? m.smer : s?.smer) || '', chodniky: kopie((s === m.plan ? m.chodniky : s?.chodniky) || []), vyber: kopie(vyber ?? (s === m.plan ? m.vyber : s?.vyber) ?? []) }; return srovnej(m); };

export const pridejPrazdny = (m, rok) => vloz(m, novyRok(m, rok), []);
export function pridejStejny(m, rok) {
  const s = zdroj(m, rok), n = novyRok(m, rok);
  n.rostliny.push(...kopie(jednolete(s))); n.naslednost = kopie(s.naslednost || []); n.nazev = `stejně jako ${s.rok}`;
  return vloz(m, n);
}
// Možnosti, jak v každé části záhonu rozříznout výsadbu v mezeře a obě půlky prohodit, zrcadlit, nebo přestěhovat do stejně velké části vedle.
function prohozene(m, rs) {
  const { zony } = plochy(m), out = [], kde = rs.map(r => zony.findIndex(z => r.x >= z.x && r.x <= z.x + z.w && r.y >= z.y && r.y <= z.y + z.h));
  const rez = (i, os, sir, f) => { // mezera nejblíž požadovanému místu
    const z = zony[i], a = z[os], d = z[sir], p = rs.filter((_, k) => kde[k] === i).map(r => [r[os] - r[sir] / 2, r[os] + r[sir] / 2]);
    const c = p.flat().filter(q => q > a + 1 && q < a + d - 1 && !p.some(([k, l]) => q > k + .5 && q < l - .5));
    return c.length ? c.reduce((n, q) => Math.abs(q - a - d * f) < Math.abs(n - a - d * f) ? q : n) : null;
  };
  const stejne = zony.map(z => zony.map((q, i) => i).filter(i => Math.abs(zony[i].w - z.w) < 1 && Math.abs(zony[i].h - z.h) < 1)), jinam = Math.min(4, Math.max(1, ...stejne.map(s => s.length)));
  for (const [os, sir] of [['x', 'w'], ['y', 'h']]) for (const f of os === 'x' ? [0, .25, .4, .5, .6, .75] : [.25, .5, .75]) {
    const rezy = zony.map((_, i) => f ? rez(i, os, sir, f) : null); if (f && rezy.every(c => c == null)) continue;
    for (let q = 0; q < jinam; q++) for (const [zx, zy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) out.push(rs.map((r, k) => {
      const i = kde[k]; if (i < 0) return { ...r };
      const z = zony[i], n = { ...r }, c = rezy[i], S = stejne[i], cil = zony[S[(S.indexOf(i) + q) % S.length]];
      if (c != null) n[os] += r[os] < c ? z[os] + z[sir] - c : z[os] - c;
      if (zx) n.x = 2 * z.x + z.w - n.x; if (zy) n.y = 2 * z.y + z.h - n.y;
      n.x += cil.x - z.x; n.y += cil.y - z.y; return n;
    }));
  }
  return out;
}
// Stejné rostliny i počty, ale na jiných místech. Ze všech způsobů skládání se vybere ten s nejmíň střety.
export function pridejVystridany(m, rok) {
  const s = zdroj(m, rok), n = novyRok(m, rok), pevne = n.rostliny, misto = { ...m, smer: (s === m.plan ? m.smer : s.smer) || '', chodniky: (s === m.plan ? m.chodniky : s.chodniky) || [], pevne, historie: historie(m) };
  const vyber = Object.entries(pocty(jednolete(s))).map(([id, ks]) => ({ id, ks }));
  let nej = null;
  // Kromě nových návrhů i loňský plán s prohozenými částmi: v něm se vejde vždycky všechno.
  const posunute = prohozene(misto, jednolete(s)).map(x => ({ cil: s.cil, rok, naslednost: s.naslednost || [], rostliny: [...pevne, ...x] }));
  for (const x of [...posunute, ...Object.keys(CILE).flatMap(cil => navrhy(misto, vyber, cil, rok))]) {
    const k = kontrola(misto, x), chybi = vyber.reduce((a, v) => a + Math.max(0, v.ks - (pocty(x.rostliny.slice(pevne.length))[v.id] || 0)) / v.ks, 0);
    const cena = chybi * 150 + k.reduce((a, q) => a + (q.vaha > 0 ? ({ stridani: 60, stin: 30, blizko: 300, mimo: 300 }[q.druh] ?? 15) * Math.max(1, q.idx?.length || 1) / x.rostliny.length : 0), 0);
    if (!nej || cena < nej.cena) nej = { cena, x };
  }
  n.rostliny = kopie(nej.x.rostliny); n.naslednost = kopie(s.naslednost?.length ? nej.x.naslednost : []); n.nazev = `vystřídané po roce ${s.rok}`;
  return vloz(m, n);
}

export function smazRok(m, rok) {
  const roky = rokyMista(m); if (roky.length < 2 || !roky.includes(rok)) return m;
  const p = planRoku(m, rok), a = pred(m, rok), b = po(m, rok);
  if (b) { // co se stalo ve smazaném roce, převezme ten další
    const znam = new Set(a?.rostliny.map(r => r.u)), mazany = new Map(p.rostliny.map(r => [r.u, r]));
    for (const r of b.rostliny) if (r.z) { if (!znam.has(r.u)) r.z = false; else if (mazany.get(r.u)?.presazeno) r.presazeno = true; }
    if (p.vykopane?.length) b.vykopane = [...new Set([...(b.vykopane || []), ...p.vykopane])];
  }
  if (m.plan === p) prepni(m, (a || b).rok);
  delete m.plany[rok];
  return srovnej(m);
}

// Starší zápisníky měly jeden plán a uzavřené sezóny v historii.
export function preved(m, dnes = new Date()) {
  if (!m.plany) {
    m.plany = {};
    for (const r of m.plan?.rostliny || []) if (trvalka(r)) r.u ||= noveId();
    for (const h of m.historie || []) if (!h.rucne && h.rostliny && h.rok !== m.plan?.rok) {
      const p = m.plany[h.rok] ||= { nazev: 'uložená sezóna', cil: m.cil || 'pestrost', rok: h.rok, rostliny: kopie((m.plan?.rostliny || []).filter(r => trvalka(r) && (r.rok ?? m.plan.rok) <= h.rok)), naslednost: [], zalozeno: `${h.rok - 1}-01-01`, smer: m.smer || '', vyber: [] };
      p.rostliny.push(...kopie(h.rostliny.filter(r => R[r.id])));
    }
  }
  if (!m.plan) { const s = Math.max(sezona(dnes), ...rokyMista(m).map(r => r + 1)), n = novyRok(m, s, iso(dnes)); m.plan = n; }
  return srovnej(m);
}
// Jednou denně: trvalky pokračují do nové sezóny a otevře se ta, která právě běží.
export function novyDen(m, dnes = new Date()) {
  const s = sezona(dnes), rok = dnes.getFullYear();
  while (rokyMista(m).at(-1) < s && planRoku(m, rokyMista(m).at(-1)).rostliny.some(trvalka)) { const r = rokyMista(m).at(-1) + 1; vloz(m, { ...novyRok(m, r, iso(dnes)), nazev: 'pokračování' }, []); }
  if (![rok, s].includes(m.plan.rok)) { const cil = [s, rok].find(r => planRoku(m, r)?.rostliny.length) ?? [s, rok].find(r => planRoku(m, r)); if (cil) prepni(m, cil); }
  return m;
}
