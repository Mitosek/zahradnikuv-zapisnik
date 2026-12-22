// Uložení zápisníku v zařízení.
const KLIC = 'zahradnikuv-zapisnik.v1';
export const prazdny = () => ({ verze: 1, mista: [], aktivni: null, denik: [], neulozeno: false, sync: null });
let drzak = null;

export function nacti() {
  try {
    const s = JSON.parse(localStorage.getItem(KLIC));
    if (platny(s)) return { ...prazdny(), ...s };
  } catch { /* poškozené nebo nedostupné úložiště */ }
  return drzak || prazdny();
}
export function uloz(s) {
  drzak = s;
  try { localStorage.setItem(KLIC, JSON.stringify(s)); return true; } catch { return false; }
}
const TYPY = ['zahon', 'vyvyseny', 'sklenik', 'nadoby', 'sad'];
const cislo = x => typeof x === 'number' && isFinite(x);
const dobreChodniky = x => !x || (Array.isArray(x) && x.every(c => c && ['svisle', 'vodorovne'].includes(c.smer) && cislo(c.sirka) && (c.od == null || cislo(c.od))));
const dobryPlan = p => dobreChodniky(p.chodniky) && Array.isArray(p.rostliny) && cislo(p.rok) && p.rostliny.every(r => r && typeof r.id === 'string' && [r.x, r.y, r.w, r.h].every(cislo));
const dobryNakup = n => !n || [n.mam, n.sazenice].every(x => !x || (typeof x === 'object' && Object.values(x).every(cislo)));
// Hlídá i zálohu vloženou ručně: špatná data nesmí rozbít celý zápisník.
export function platny(s) {
  return !!s && s.verze === 1 && dobryNakup(s.nakup) && Array.isArray(s.mista) && Array.isArray(s.denik) && s.mista.every(m =>
    m && typeof m.id === 'string' && typeof m.nazev === 'string' && TYPY.includes(m.typ)
    && (m.typ === 'nadoby' ? Array.isArray(m.nadoby) && m.nadoby.length && m.nadoby.every(n => cislo(n.hloubka) && cislo(n.pocet) && (n.tvar === 'truhlik' ? cislo(n.delka) && cislo(n.sirka) : cislo(n.prumer))) : cislo(m.w) && cislo(m.h))
    && (!m.obrys || (Array.isArray(m.obrys) && m.obrys.length > 2 && [...m.obrys, ...(m.rohy || []), ...(m.diry || []).flat()].every(p => Array.isArray(p) && cislo(p[0]) && cislo(p[1]))))
    && (!m.severUhel || cislo(m.severUhel))
    && dobreChodniky(m.chodniky) && (!m.plan || dobryPlan(m.plan)) && (!m.plany || (typeof m.plany === 'object' && Object.entries(m.plany).every(([rok, p]) => p && dobryPlan(p) && p.rok === +rok))));
}
// Co se posílá do účtu a do zálohy: bez ukázky a bez údajů o zařízení
export const obsah = s => ({ verze: 1, mista: s.mista.filter(m => !m.ukazka), aktivni: s.aktivni, denik: s.denik, ...(s.nakup ? { nakup: s.nakup } : {}) });
// Databáze pořadí klíčů nezachovává, proto se porovnává seřazené.
const serad = x => Array.isArray(x) ? x.map(serad) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, serad(x[k])])) : x;
const stejne = (a, b) => JSON.stringify(serad(a)) === JSON.stringify(serad(b));
// Spojí zápisník z tohoto zařízení se zápisníkem z účtu. Místo, které je v obou a liší se, zůstane dvakrát.
export function spoj(tady, ucet) {
  const mista = [...tady.mista], znam = new Map(tady.mista.map(m => [m.id, m]));
  for (const m of ucet.mista) {
    const moje = znam.get(m.id);
    if (!moje) mista.push(m); else if (!stejne(moje, m)) mista.push({ ...m, id: noveId(), nazev: `${m.nazev} (z účtu)` });
  }
  const zapisy = new Set(tady.denik.map(z => z.id)), a = tady.nakup, b = ucet.nakup;
  return { ...tady, mista, denik: [...tady.denik, ...ucet.denik.filter(z => !zapisy.has(z.id))], ...(a || b ? { nakup: { mam: { ...b?.mam, ...a?.mam }, sazenice: { ...b?.sazenice, ...a?.sazenice } } } : {}) };
}
export const noveId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
