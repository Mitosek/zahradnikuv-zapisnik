import test from 'node:test';
import assert from 'node:assert/strict';
import { navrhy, kontrola, pocty } from '../js/planner.js';
import { ukoly, tyden, vOhrozeni } from '../js/calendar.js';
import { platny } from '../js/store.js';
import { preved, prepni, pridejPrazdny, pridejStejny, pridejVystridany, smazRok, srovnej, oznac, rokyMista, planRoku, historie, novyDen, jednolete, pohledRoku } from '../js/roky.js';

const kop = x => JSON.parse(JSON.stringify(x));
const zaklad = o => ({ id: 'a', nazev: 'A', typ: 'zahon', w: 400, h: 250, slunce: 3, sever: 'nahore', vyska: 300, pesinky: true, historie: [], hotovo: {}, ...o });
const misto = (ids = [['rajce', 4], ['mrkev', null], ['cibule', null], ['zeli', 6], ['hrach', null]]) => {
  const m = zaklad(), vyber = ids.map(([id, ks]) => ({ id, ks })), { nazev, cil, rok, rostliny, naslednost } = navrhy(m, vyber, 'pestrost', 2027)[0];
  return preved(kop({ ...m, vyber, cil, plan: { nazev, cil, rok, rostliny, naslednost, zalozeno: '2026-12-22' } }), new Date(2026, 11, 22));
};
const strom = { id: 'jablon', x: 50, y: 50, w: 80, h: 80 }, trv = (m, r) => planRoku(m, r).rostliny.filter(x => x.id === 'jablon');

test('přepínání let nic neztratí ani nezmění', () => {
  const m = misto(); pridejStejny(m, 2028); pridejPrazdny(m, 2026); const pred = kop(m);
  assert.deepEqual(rokyMista(m), [2026, 2027, 2028]);
  for (const r of [2028, 2026, 2027]) { prepni(m, r); assert.equal(m.plan.rok, r); assert.deepEqual(rokyMista(m), [2026, 2027, 2028]); }
  assert.deepEqual(m.plan, pred.plan); assert.deepEqual(planRoku(m, 2028).rostliny, pred.plany[2028].rostliny);
  assert.ok(platny({ verze: 1, mista: [m], denik: [] })); assert.deepEqual(kop(m), m);
});
test('kopie je stejná, vystřídaná má stejné počty a míň střetů', () => {
  const a = misto(), b = misto(); pridejStejny(a, 2028); pridejVystridany(b, 2028);
  assert.deepEqual(planRoku(a, 2028).rostliny, a.plan.rostliny);
  assert.deepEqual(pocty(planRoku(b, 2028).rostliny), pocty(b.plan.rostliny));
  const st = (m, r) => kontrola(pohledRoku(m, r), planRoku(m, r)).filter(k => k.druh === 'stridani').reduce((s, k) => s + k.idx.length, 0);
  console.log('střetů: kopie', st(a, 2028), 'vystřídané', st(b, 2028)); assert.ok(st(b, 2028) < st(a, 2028));
  assert.equal(kontrola(pohledRoku(b, 2028), planRoku(b, 2028)).filter(k => ['blizko', 'mimo'].includes(k.druh)).length, 0);
  pridejVystridany(b, 2029); pridejVystridany(b, 2030); assert.deepEqual(pocty(planRoku(b, 2030).rostliny), pocty(b.plan.rostliny));
});
test('strom přidaný dřív se objeví i v dalších letech, vykopaný zmizí jen odtud dál', () => {
  const m = misto(); pridejStejny(m, 2028); pridejStejny(m, 2029);
  m.plan.rostliny.push({ ...strom }); srovnej(m);
  assert.deepEqual([2027, 2028, 2029].map(r => trv(m, r).length), [1, 1, 1]); assert.equal(trv(m, 2029)[0].rok, 2027);
  prepni(m, 2028); let s = kop(m.plan); trv(m, 2028)[0].x = 90; oznac(s, m.plan); srovnej(m);
  assert.deepEqual([2027, 2028, 2029].map(r => trv(m, r)[0].x), [50, 90, 90]);
  s = kop(m.plan); m.plan.rostliny = m.plan.rostliny.filter(r => r.id !== 'jablon'); oznac(s, m.plan); srovnej(m);
  assert.deepEqual([2027, 2028, 2029].map(r => trv(m, r).length), [1, 0, 0]);
  m.plan = s; srovnej(m); assert.deepEqual([2027, 2028, 2029].map(r => trv(m, r).length), [1, 1, 1]); // zpět
  prepni(m, 2027); m.plan.rostliny = m.plan.rostliny.filter(r => r.id !== 'jablon'); srovnej(m);
  assert.deepEqual([2027, 2028, 2029].map(r => trv(m, r).length), [0, 0, 0]);
});
test('smazaný rok nevezme stromy zasazené v něm', () => {
  const m = misto(); pridejPrazdny(m, 2028); prepni(m, 2028); m.plan.rostliny.push({ ...strom }); srovnej(m); pridejPrazdny(m, 2029);
  smazRok(m, 2028); assert.deepEqual(rokyMista(m), [2027, 2029]); assert.equal(m.plan.rok, 2027); assert.equal(trv(m, 2029).length, 1); assert.equal(trv(m, 2027).length, 0);
  smazRok(m, 2027); smazRok(m, 2029); assert.deepEqual(rokyMista(m), [2029]);
});
test('dřívější rok zná stromy, které tehdy rostly, a hlídá střídání', () => {
  const m = misto(); m.plan.rostliny.push({ ...strom, rok: 2020 }, { ...strom, x: 200 }); srovnej(m); pridejPrazdny(m, 2026);
  assert.equal(trv(m, 2026).length, 1); assert.equal(trv(m, 2027).length, 2); assert.equal(trv(m, 2027).filter(r => r.z).length, 1);
  planRoku(m, 2026).rostliny.push({ ...m.plan.rostliny.find(r => r.id === 'rajce') }); srovnej(m);
  assert.ok(kontrola(m, m.plan).some(k => k.druh === 'stridani' && /2026/.test(k.text)));
  assert.ok(historie(m).every(h => !h.rostliny?.some(r => r.id === 'jablon')));
});
test('starý zápisník se převede bez ztráty', () => {
  const h = [{ rok: 2025, rostliny: [{ id: 'rajce', x: 30, y: 30, w: 50, h: 70 }] }, { rok: 2026, rostliny: [{ id: 'mrkev', x: 30, y: 30, w: 5, h: 25 }] }, { rok: 2024, celedi: ['lilkovite'], rucne: true }];
  const m = preved(zaklad({ historie: kop(h), rucne: { 2024: ['lilkovite'] }, plan: { nazev: 'x', cil: 'uroda', rok: 2027, naslednost: [], rostliny: [{ ...strom, rok: 2025 }] } }));
  assert.deepEqual(rokyMista(m), [2025, 2026, 2027]); assert.equal(trv(m, 2025).length, 1); assert.deepEqual(m.historie.map(x => x.rok).sort(), [2024, 2025, 2026]);
  const bez = preved(zaklad({ historie: kop(h), plan: null }), new Date(2026, 11, 22)); assert.equal(bez.plan.rok, 2027); assert.deepEqual(bez.plan.rostliny, []);
  const znovu = kop(m); preved(znovu); assert.deepEqual(znovu, kop(m));
});
test('úkoly se berou ze všech let a nová sezóna se otevře sama', () => {
  const m = misto([['rajce', 4]]); pridejPrazdny(m, 2028); planRoku(m, 2028).rostliny.push({ id: 'cesnek', x: 30, y: 30, w: 24, h: 30 }); srovnej(m);
  const t = tyden(m, '2027-10-20'); assert.ok(t.jednou.some(u => u.id === 'cesnek' && u.typ === 'sazba'));
  assert.ok(tyden(m, '2027-05-18').jednou.some(u => u.id === 'rajce')); assert.ok(vOhrozeni(m, '2027-06-20').includes('rajce'));
  prepni(m, 2028); assert.ok(vOhrozeni(m, '2027-06-20').includes('rajce')); assert.ok(tyden(m, '2027-05-18').jednou.some(u => u.id === 'rajce'));
  prepni(m, 2027); novyDen(m, new Date(2027, 10, 1)); assert.equal(m.plan.rok, 2027); novyDen(m, new Date(2028, 0, 5)); assert.equal(m.plan.rok, 2028);
  const s = misto([['rajce', 1]]); s.plan.rostliny = [{ ...strom }]; srovnej(s); novyDen(s, new Date(2029, 3, 1)); assert.equal(s.plan.rok, 2029); assert.ok(ukoly(s).some(u => u.typ === 'rez'));
});
