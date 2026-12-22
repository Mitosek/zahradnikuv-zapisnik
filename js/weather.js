// Počasí: Open-Meteo, bez klíče. Posílají se jen zaokrouhlené souřadnice a nadmořská výška.
const cekej = ms => AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;
export async function predpoved({ lat, lon, vyska }) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}${vyska ? `&elevation=${Math.round(vyska)}` : ''}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,wind_gusts_10m_max&timezone=Europe%2FPrague&forecast_days=7`, { signal: cekej(8000) });
  if (!r.ok) throw new Error('pocasi');
  const d = (await r.json()).daily;
  return d.time.map((den, i) => ({ den, min: d.temperature_2m_min[i], max: d.temperature_2m_max[i], srazky: d.precipitation_sum[i] ?? 0, vitr: d.wind_gusts_10m_max?.[i] ?? 0 })).filter(x => x.min != null);
}
// Předpověď platí pro 2 m nad zemí, u země bývá za jasné noci o pár stupňů méně.
export const stupenMrazu = min => min <= 0 ? 2 : min <= 3 ? 1 : 0;
// ohrozene: choulostivé rostliny, které jsou venku; sazet: co se má teprve sázet; vysoke: co může polámat vítr
export function rada(dny, ohrozene, { sazet = [], vysoke = [], sklenik = false } = {}) {
  const v = [], pridej = (druh, d, text) => v.push({ druh, dny: d.map(x => x.den), text });
  const mraz = dny.filter(d => stupenMrazu(d.min) === 2), zem = dny.filter(d => stupenMrazu(d.min) === 1), chran = ` Přikryj nebo schovej: ${ohrozene.join(', ')}.`;
  if (ohrozene.length && mraz.length) pridej('mraz', mraz, `Hlásí mráz.${chran}`);
  else if (ohrozene.length && zem.length) pridej('zem', zem, `U země může přimrznout.${chran}`);
  if (sazet.length && (mraz.length || zem.length)) pridej('mraz', [...mraz, ...zem].sort((a, b) => a.den.localeCompare(b.den)), `S výsadbou ven ještě počkej: ${sazet.join(', ')}.`);
  const vitr = dny.filter(d => d.vitr >= 60), lijak = dny.filter(d => d.srazky >= 25), horko = dny.filter(d => d.max >= 30);
  if (vitr.length && (vysoke.length || vitr.some(d => d.vitr >= 75))) pridej('vitr', vitr, `Silný vítr, nárazy až ${Math.round(Math.max(...vitr.map(d => d.vitr)))} km/h.${vysoke.length ? ` Přivaž k opoře: ${vysoke.join(', ')}.` : ' Ukliď nebo upevni, co může odletět.'}`);
  if (lijak.length) pridej('dest', lijak, 'Má hodně pršet. Nesázej ani nehnoj, voda by to vyplavila.');
  if (horko.length && sklenik) pridej('horko', horko, 'Horko. Skleník větrej od rána a přistiň ho.');
  const tri = dny.slice(0, 3), dest = tri.reduce((s, d) => s + d.srazky, 0), teplo = Math.max(...tri.map(d => d.max));
  if (teplo >= 15) v.push({ druh: 'voda', text: dest >= 10 ? 'V příštích třech dnech má dost pršet, venku zalévat nemusíš.' : teplo >= 28 ? 'Bude horko a sucho. Zalévej ráno a vydatně, nádoby klidně každý den.' : 'Moc pršet nemá. Zkontroluj půdu prstem, a když je suchá, zalij.' });
  return v;
}
