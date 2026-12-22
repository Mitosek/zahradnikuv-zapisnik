import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTLINY, R } from '../js/plants.js';
import { navrhy, plochy, kontrola, pocty, volneMisto, vhodnost, volnePlochy } from '../js/planner.js';
import { terminy, ukoly, postup } from '../js/calendar.js';

const zahon = o => ({ typ: 'zahon', w: 300, h: 120, slunce: 3, sever: 'nahore', vyska: 300, ...o });
const sad = o => zahon({ typ: 'sad', w: 1500, h: 1200, ...o });
const cisty = (m, p) => assert.deepEqual(kontrola(m, p).filter(k => ['blizko', 'mimo'].includes(k.druh)), []);

test('cesty vedou zvoleným směrem', () => {
  const s = plochy(zahon({ w: 400, h: 400, smer: 'svisle' })).zony, v = plochy(zahon({ w: 400, h: 400, smer: 'vodorovne' })).zony;
  assert.ok(s.length > 1 && s.every(z => z.h === 400)); assert.ok(v.length > 1 && v.every(z => z.w === 400));
  assert.equal(plochy(zahon({ smer: 'svisle' })).zony.length, 3); assert.equal(plochy(zahon({ smer: 'vodorovne' })).zony.length, 1);
});
test('řádky vedou zvoleným směrem při každém severu a nic se nepřekrývá', () => {
  for (const typ of ['zahon', 'sklenik', 'vyvyseny']) for (const smer of ['svisle', 'vodorovne']) for (const sever of ['nahore', 'dole', 'vlevo', 'vpravo']) {
    const m = zahon({ typ, smer, sever, w: 380, h: 300, hloubka: 40 });
    for (const p of navrhy(m, [{ id: 'mrkev', ks: null }, { id: 'rajce', ks: 3 }, { id: 'cibule', ks: null }], 'pestrost', 2027)) {
      cisty(m, p); const r = p.rostliny.find(r => r.id === 'rajce'); // rajče 50 × 70: v řádku je blíž než mezi řádky
      assert.equal(smer === 'svisle', r.w > r.h, [typ, smer, sever].join());
    }
  }
});
test('vysoké rostliny jdou na sever i se svislými řádky', () => {
  const m = zahon({ w: 140, h: 400, smer: 'svisle' }), [p] = navrhy(m, [{ id: 'rajce', ks: 3 }, { id: 'paprika', ks: 4 }], 'prace', 2027);
  assert.equal(kontrola(m, p).filter(k => k.druh === 'stin').length, 0);
});
test('sad: návrhy pro všechny cíle, obě velikosti i velký pozemek', () => {
  const ids = ['jablon', 'hrusen', 'tresen', 'svestka', 'rybiz'];
  for (const vzrust of ['maly', 'velky']) for (const [w, h] of [[1500, 1200], [600, 900], [5000, 4000]]) for (const cil of ['uroda', 'prace', 'pestrost', 'sousede']) {
    const m = sad({ vzrust, w, h }), n = navrhy(m, ids.map(id => ({ id, ks: null })), cil, 2027); assert.equal(n.length, 2);
    for (const p of n) { assert.ok(p.rostliny.length); cisty(m, p); }
  }
  assert.equal(vhodnost(R.jablon, zahon()).stupen, 0); assert.equal(vhodnost(R.mrkev, sad()).stupen, 0);
  assert.ok(kontrola(sad(), { rok: 2027, rostliny: [{ id: 'jablon', x: 300, y: 300, w: 300, h: 350 }] }).some(k => k.druh === 'opyleni'));
  assert.ok(!volneMisto(sad(), { rostliny: [] }, 'jablon').plno);
});
test('trvalky zůstanou na místě a nové se jim vyhnou', () => {
  const pevne = [{ id: 'jahody', x: 30, y: 30, w: 35, h: 58, rok: 2026 }, { id: 'jahody', x: 30, y: 90, w: 35, h: 58, rok: 2026 }];
  for (const smer of [undefined, 'svisle', 'vodorovne']) {
    const m = zahon({ pevne, smer }); for (const p of navrhy(m, [{ id: 'mrkev', ks: null }, { id: 'salat', ks: null }], 'uroda', 2027)) { assert.deepEqual(p.rostliny.slice(0, 2), pevne); assert.ok(p.rostliny.length > 6); cisty(m, p); }
  }
  const f = volnePlochy([{ x: 0, y: 0, w: 100, h: 100 }], [{ x: 50, y: 50, w: 20, h: 20 }]); assert.equal(f.reduce((s, z) => s + z.w * z.h, 0), 9600);
  const plny = zahon({ pevne: [{ id: 'jahody', x: 150, y: 60, w: 300, h: 120, rok: 2026 }] }); assert.equal(navrhy(plny, [{ id: 'salat', ks: null }], 'uroda', 2027)[0].chybi.length, 1);
});
test('strom: první roky bez sklizně, vysazený už se nesází a řeže se', () => {
  const s = rok => sad({ plan: { rok: 2027, zalozeno: '2026-12-22', rostliny: [{ id: 'jablon', x: 1, y: 1, w: 300, h: 350, rok }] } }), typy = m => ukoly(m).map(u => u.typ);
  assert.deepEqual([typy(s()).includes('sazba'), typy(s()).includes('sklizen'), typy(s()).includes('rez')], [true, false, false]);
  assert.deepEqual([typy(s(2025)).includes('sazba'), typy(s(2025)).includes('sklizen'), typy(s(2025)).includes('rez')], [false, false, true]);
  assert.ok(typy(s(2017)).includes('sklizen')); assert.equal(terminy('jablon', s(), 2027).prvni, 2030);
  for (const p of ROSTLINY.filter(p => p.druh === 'strom' && p.rez)) assert.ok(postup(p.id, sad(), 2027, '2026-12-22').some(k => k[0] === 'Řez'), p.id);
});
test('vzdálenosti: jen sousední stromy, od kmene ke kmeni', async () => {
  const { rozestupy } = await import('../js/planner.js'), s = (x, y, id = 'jablon') => ({ id, x, y, w: 300, h: 300 });
  const mriz = [0, 350, 700].flatMap(x => [0, 400].map(y => s(x, y))), d = rozestupy(mriz);
  assert.equal(d.length, 7); assert.deepEqual([...new Set(d.map(k => k.d))], [350, 400]);
  assert.equal(rozestupy(mriz, 2).length, 3); assert.equal(rozestupy([...mriz, s(100, 0, 'rybiz')]).length, 7); assert.equal(rozestupy([s(0, 0), s(200, 0, 'rybiz')], 1)[0].d, 200);
});
