// Počasí a hledání obce: Open-Meteo, bez klíče. Posílají se jen souřadnice nebo hledaný název.
const cekej = ms => AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;
export async function najdiObec(q) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=cs`, { signal: cekej(8000) });
  if (!r.ok) throw new Error('obec');
  return ((await r.json()).results || []).filter(x => ['CZ', 'SK'].includes(x.country_code)).slice(0, 6)
    .map(x => ({ obec: x.name, kraj: [x.admin2, x.admin1].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude, vyska: Math.round(x.elevation ?? 300) }));
}
export async function predpoved({ lat, lon }) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=Europe%2FPrague&forecast_days=7`, { signal: cekej(8000) });
  if (!r.ok) throw new Error('pocasi');
  const d = (await r.json()).daily;
  return d.time.map((den, i) => ({ den, min: d.temperature_2m_min[i], max: d.temperature_2m_max[i], srazky: d.precipitation_sum[i] ?? 0 })).filter(x => x.min != null);
}
// Předpověď platí pro 2 m nad zemí, u země bývá za jasné noci o pár stupňů méně.
export const stupenMrazu = min => min <= 0 ? 2 : min <= 3 ? 1 : 0;
export function rada(dny, ohrozene) {
  const v = [], n = ohrozene.length ? ` Přikryj nebo schovej: ${ohrozene.join(', ')}.` : '';
  const mraz = dny.filter(d => stupenMrazu(d.min) === 2), zem = dny.filter(d => stupenMrazu(d.min) === 1);
  if (ohrozene.length && mraz.length) v.push({ druh: 'mraz', dny: mraz.map(d => d.den), text: `Hlásí mráz.${n}` });
  else if (ohrozene.length && zem.length) v.push({ druh: 'zem', dny: zem.map(d => d.den), text: `U země může přimrznout.${n}` });
  const tri = dny.slice(0, 3), dest = tri.reduce((s, d) => s + d.srazky, 0), teplo = Math.max(...tri.map(d => d.max));
  if (teplo >= 15) v.push({ druh: 'voda', text: dest >= 10 ? 'V příštích třech dnech má dost pršet, venku zalévat nemusíš.' : teplo >= 28 ? 'Bude horko a sucho. Zalévej ráno a vydatně, nádoby klidně každý den.' : 'Moc pršet nemá. Zkontroluj půdu prstem, a když je suchá, zalij.' });
  return v;
}
