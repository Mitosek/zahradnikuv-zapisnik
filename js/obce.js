// Hledání obce a její nadmořské výšky ve vlastním seznamu, funguje i bez internetu.
// Seznam se načte, až když ho někdo potřebuje.
const bezHacku = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let seznam = null;
async function nacti() {
  if (seznam) return seznam;
  const { OBCE, OKRESY } = await import('./obce-data.js'), bod = p => ({ lat: 48 + p[0] / 1000, lon: 12 + p[1] / 1000, vyska: +p[2] });
  return seznam = OBCE.split('\n').flatMap(r => {
    const [obec, ok, hlavni, ...casti] = r.split('|'), okres = ok ? `okres ${OKRESY[ok]}` : 'hlavní město';
    return [{ obec, okres, hledat: bezHacku(obec), ...bod(hlavni.split(',')) }, ...casti.map(c => { const [n, ...b] = c.split(','); return { obec: n, cast: obec, okres, hledat: bezHacku(n), ...bod(b) }; })];
  });
}
// Přesná shoda první, obce před svými částmi, kratší názvy dřív.
export async function najdiObec(dotaz, kolik = 8) {
  const [q, zbytek] = bezHacku(dotaz).split(/[,(]/).map(x => x.replace(/\)/g, '').replace(/^\s*(okres|obec)\s+/, '').trim()); if (q.length < 2) return [];
  const body = o => o.hledat === q ? 0 : o.hledat.startsWith(q) ? 2 : o.hledat.includes(' ' + q) || o.hledat.includes('-' + q) ? 4 : 9;
  return (await nacti()).map(o => ({ o, b: body(o) + (o.cast ? 1 : 0) })).filter(x => x.b < 9 && (!zbytek || bezHacku(`${x.o.cast || ''} ${x.o.okres}`).includes(zbytek)))
    .sort((a, b) => a.b - b.b || a.o.obec.length - b.o.obec.length || a.o.obec.localeCompare(b.o.obec, 'cs') || a.o.okres.localeCompare(b.o.okres, 'cs')).slice(0, kolik).map(x => x.o);
}
// Jediné místo toho jména v celé republice, jinak nic: u stejných názvů musí vybrat člověk.
export async function jedinaObec(dotaz) {
  const q = bezHacku(dotaz).trim(), presne = (await najdiObec(dotaz, 60)).filter(o => o.hledat === q);
  return presne.length === 1 ? presne[0] : null;
}
