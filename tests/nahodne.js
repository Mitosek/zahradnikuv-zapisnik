import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTLINY, R } from '../js/plants.js';
import { navrhy, plochy, kontrola, pocty, CILE, vhodnost } from '../js/planner.js';

const zahon = o => ({ typ: 'zahon', w: 300, h: 120, slunce: 3, sever: 'nahore', vyska: 300, ...o });
export function nahodne(sd) {
  const rnd = n => (sd = (sd * 48271) % 2147483647) % n;
test('náhodné záhony: nic se nepřekrývá, nic není mimo, dva návrhy', () => {
  const cas = Date.now(); let stejne = 0, celkem = 0, st4 = 0;
  for (let i = 0; i < 50; i++) {
    const m = zahon({ typ: ['zahon', 'vyvyseny', 'sklenik'][rnd(3)], w: 60 + rnd(500), h: 60 + rnd(400), hloubka: 40, sever: ['nahore', 'dole', 'vlevo', 'vpravo'][rnd(4)] });
    const ids = [...new Set(Array.from({ length: 1 + rnd(9) }, () => ROSTLINY[rnd(ROSTLINY.length)].id))].filter(x => vhodnost(R[x], m).stupen);
    if (!ids.length) continue;
    const vyber = ids.map(id => ({ id, ks: rnd(3) ? null : R[id].per * (1 + rnd(5)) }));
    for (const cil of Object.keys(CILE)) {
      const n = navrhy(m, vyber, cil, 2027); assert.equal(n.length, 2); celkem++; stejne += !!n[1].stejny; st4 += !!n[1].stejny && ids.length >= 4;
      for (const p of n) {
        assert.ok(p.rostliny.length, 'prázdný plán');
        const k = kontrola(m, p).filter(x => ['blizko', 'mimo'].includes(x.druh));
        assert.deepEqual(k, [], JSON.stringify([m, cil, k]));
        const { zony } = plochy(m);
        for (const r of p.rostliny) assert.ok(zony.some(z => r.x - r.w / 2 >= z.x - .5 && r.x + r.w / 2 <= z.x + z.w + .5 && r.y - r.h / 2 >= z.y - .5 && r.y + r.h / 2 <= z.y + z.h + .5), 'přes okraj ' + r.id);
        const ks = pocty(p.rostliny);
        for (const x of vyber) if (x.ks && ks[x.id]) assert.ok(ks[x.id] <= x.ks + R[x.id].per / 2, 'víc než chtěl');
        for (const x of vyber) if (!ks[x.id] && !p.vynechano.includes(x.id)) assert.ok(p.chybi.some(c => c.id === x.id), 'nenahlásil chybějící');
      }
    }
  }
  console.log('stejné dvojice', stejne, 'z', celkem, 'z toho 4+ druhy', st4, 'čas', Date.now() - cas, 'ms');
});
}
