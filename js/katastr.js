// Hranice parcely z veřejné služby ČÚZK nad daty RÚIAN, bez klíče. Posílá se jen název území a číslo parcely.
const URL_ = 'https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/Vyhledavaci_sluzba_nad_daty_RUIAN/MapServer/';
const dotaz = async (vrstva, p) => {
  const r = await fetch(`${URL_}${vrstva}/query?${new URLSearchParams({ f: 'json', ...p })}`, { signal: AbortSignal.timeout?.(15000) });
  if (!r.ok) throw new Error('katastr'); const d = await r.json(); if (d.error) throw new Error('katastr'); return d.features || [];
};
export async function najdiUzemi(q) {
  // číslo může být kód území i kód celé obce
  const f = await dotaz(7, { where: /^\s*\d+\s*$/.test(q) ? `kod=${+q} OR obec=${+q}` : `UPPER(nazev) LIKE '${q.trim().toUpperCase().replace(/'/g, "''").replace(/[%_]/g, '')}%'`, outFields: 'kod,nazev', returnGeometry: 'false', orderByFields: 'nazev', resultRecordCount: '12' });
  return f.map(x => ({ kod: x.attributes.kod, nazev: x.attributes.nazev }));
}
export function cisloParcely(t) {
  const m = String(t).trim().match(/^(st\.?\s*)?(\d{1,5})(?:\s*\/\s*(\d{1,3}))?$/i); return m && { stavebni: !!m[1], kmen: +m[2], pod: m[3] ? +m[3] : null };
}
export async function najdiParcelu(uzemi, cislo) {
  const f = await dotaz(5, { where: `katastralniuzemi=${+uzemi} AND kmenovecislo=${cislo.kmen} AND poddelenicisla ${cislo.pod ? '=' + cislo.pod : 'IS NULL'}`, outFields: '*', returnGeometry: 'true', outSR: '4326' });
  const k = f.filter(x => x.geometry?.rings?.length); const x = k.find(x => (x.attributes.druhcislovanikod === 1) === cislo.stavebni) || k[0];
  if (!x) return null; const kruh = x.geometry.rings.reduce((a, b) => plocha(b) > plocha(a) ? b : a);
  return { kruh, diry: x.geometry.rings.filter(r => r !== kruh), vymera: x.attributes.vymeraparcely };
}
const plocha = o => Math.abs(o.reduce((s, [a, b], i) => { const [c, d] = o[(i + 1) % o.length]; return s + a * d - c * b; }, 0));
