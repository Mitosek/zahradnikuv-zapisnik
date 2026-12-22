import test from 'node:test';
import assert from 'node:assert/strict';
import { navrhy, kontrola, plochy, chodniky, volneMisto } from '../js/planner.js';
import { kroky } from '../js/navod.js';
import { platny } from '../js/store.js';
import { preved, prepni, pridejStejny, pohledRoku, planRoku } from '../js/roky.js';
const M = o => ({ id: 'a', nazev: 'A', typ: 'zahon', w: 600, h: 400, hloubka: 40, slunce: 3, sever: 'nahore', vyska: 300, pesinky: true, smer: '', vzrust: 'maly', ...o });
const sv = (sirka = 60, od = null) => ({ smer: 'svisle', sirka, od }), vo = (sirka = 60, od = null) => ({ smer: 'vodorovne', sirka, od });
test('chodníky dělí plochu na stejné díly, ručně zadané stojí, kde mají', () => {
  assert.deepEqual(chodniky(M({ chodniky: [sv(), sv()] })).map(c => c.od), [160, 380]);
  assert.equal(chodniky(M({ chodniky: [vo(80, 9999)] }))[0].od, 320);
  const p = plochy(M({ pesinky: false, chodniky: [sv(), vo()] })); assert.equal(p.zony.length, 4); assert.equal(p.zony.reduce((a, z) => a + z.w * z.h, 0), 540 * 340);
  assert.ok(plochy(M({ chodniky: [sv(200, 0), sv(200, 200), sv(200, 400)] })).zony.length > 0);
  assert.deepEqual(plochy(M({ chodniky: [] })).zony, plochy(M()).zony);
});
test('návrh nechá chodníky volné ve všech typech míst i u vlastního tvaru', () => {
  const obrys = [[0, 0], [600, 0], [600, 300], [400, 400], [0, 400]];
  for (const [typ, ids, o] of [['zahon', ['rajce', 'mrkev', 'salat']], ['zahon', ['rajce', 'mrkev'], { obrys }], ['vyvyseny', ['salat', 'cibule']], ['sklenik', ['rajce', 'okurka']], ['sad', ['jablon', 'rybiz'], { w: 2000, h: 1500 }]])
    for (const ch of [[sv()], [vo()], [sv(80, 100), vo(100)], [sv(), sv(), vo()]]) for (const smer of ['', 'svisle']) {
      const m = M({ typ, chodniky: ch, smer, ...o }), { cesty } = plochy(m);
      for (const p of navrhy(m, ids.map(id => ({ id, ks: null })), 'uroda', 2027)) {
        assert.ok(p.rostliny.length, typ); for (const r of p.rostliny) for (const c of cesty) assert.ok(Math.abs(r.x - c.x - c.w / 2) >= (r.w + c.w) / 2 - 1 || Math.abs(r.y - c.y - c.h / 2) >= (r.h + c.h) / 2 - 1, `${typ} ${r.id}`);
        assert.ok(!kontrola(m, p).some(k => k.druh === 'mimo')); const K = kroky(m, p); assert.equal(K[0].nazev, 'Vytyč chodníky'); assert.equal(K[0].udaje.length, ch.length); assert.ok(!/undefined|NaN/.test(JSON.stringify(K)));
      }
    }
  const m = M({ chodniky: [sv(60, 100)] }); assert.ok(kontrola(m, { rok: 2027, rostliny: [{ id: 'salat', x: 130, y: 50, w: 25, h: 25 }] }).some(k => k.druh === 'mimo'));
  const r = volneMisto(m, { rostliny: [] }, 'rajce'); assert.ok(r.x + r.w / 2 <= 100 || r.x - r.w / 2 >= 160);
});
test('každý rok má vlastní chodníky, nový rok je převezme', () => {
  const m = preved(M({ chodniky: [sv()], plan: { nazev: 'x', cil: 'uroda', rok: 2027, naslednost: [], rostliny: [{ id: 'salat', x: 50, y: 50, w: 25, h: 25 }] } }), new Date(2026, 11, 22));
  pridejStejny(m, 2028); assert.equal(pohledRoku(m, 2028).chodniky.length, 1); prepni(m, 2028); m.chodniky.push(vo()); assert.equal(pohledRoku(m, 2027).chodniky.length, 1); prepni(m, 2027); assert.equal(m.chodniky.length, 1); assert.equal(planRoku(m, 2028).chodniky.length, 2);
  assert.ok(platny({ verze: 1, mista: [m], denik: [] })); assert.ok(!platny({ verze: 1, mista: [{ ...m, chodniky: [{ smer: 'x', sirka: 1 }] }], denik: [] }));
});
