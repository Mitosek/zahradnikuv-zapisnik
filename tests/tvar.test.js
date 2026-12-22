import test from 'node:test';
import assert from 'node:assert/strict';
import { obsahObrysu, sDirami, uvnitr, useky, normuj, krizi, delkaStrany, zMapy, orez } from '../js/tvar.js';
import { navrhy, kontrola, volneMisto } from '../js/planner.js';
import { kroky } from '../js/navod.js';
import { platny } from '../js/store.js';

const ell = normuj([[0, 0], [1500, 0], [1500, 600], [700, 600], [700, 1400], [0, 1400]]), oval = normuj([[0, 0, 1], [1600, 0, 1], [1600, 1200, 1], [0, 1200, 1]]);
const troj = normuj([[0, 0], [1800, 300], [400, 1500]]);
const misto = (o, x = {}) => ({ id: 'a', nazev: 'a', typ: 'sad', slunce: 3, sever: 'nahore', vyska: 300, w: o.w, h: o.h, obrys: o.obrys, ...x });

test('geometrie', () => {
  assert.equal(obsahObrysu(ell.obrys), 1500 * 600 + 700 * 800); assert.ok(uvnitr(ell.obrys, 100, 1300)); assert.ok(!uvnitr(ell.obrys, 1000, 1000));
  assert.deepEqual(useky(ell.obrys, 100, 300, 0, 1500), [[0, 1500]]); assert.deepEqual(useky(ell.obrys, 500, 700, 0, 1500).map(u => u.map(Math.round)), [[0, 700]]);
  assert.equal(krizi([[0, 0], [10, 10], [10, 0], [0, 10]]), true); assert.equal(krizi([[0, 0], [10, 0], [10, 10], [0, 10]]), false);
  const d = delkaStrany([[0, 0], [100, 0], [100, 100], [0, 100]], 0, 150); assert.deepEqual(d.map(p => p.slice(0, 2)), [[0, 0], [150, 0], [150, 100], [50, 100]]);
  assert.equal(obsahObrysu(orez(ell.obrys, { x: 0, y: 600, w: 1500, h: 800 })), 700 * 800);
});
test('parcela z mapy: plocha sedí a otočí se podle nejdelší strany', () => {
  const la = 49.35, lo = 16.42, mLa = 111210, mLo = 72660, u = .5; // 60 × 20 m, natočeno
  const k = [[0, 0], [60, 0], [60, 20], [0, 20], [0, 0]].map(([x, y]) => [lo + (x * Math.cos(u) - y * Math.sin(u)) / mLo, la + (x * Math.sin(u) + y * Math.cos(u)) / mLa]);
  const z = zMapy(k), n = normuj(z.rohy); assert.equal(n.rohy.length, 4); assert.ok(Math.abs(n.w - 6000) < 40 && Math.abs(n.h - 2000) < 40, [n.w, n.h].join()); assert.ok(Math.abs(Math.abs(z.uhel) - 29) < 2, z.uhel);
});
const mensi = o => normuj(o.rohy.map(([x, y, z]) => [x / 3, y / 3, z]));
for (const [jmeno, velky] of Object.entries({ ell, oval, troj })) test(`tvar ${jmeno}: každá rostlina je celá uvnitř`, () => {
  for (const sever of ['nahore', 'vpravo', 'dole']) for (const smer of ['', 'svisle', 'vodorovne']) for (const [typ, ids] of [['sad', ['jablon', 'svestka', 'rybiz']], ['zahon', ['rajce', 'mrkev', 'salat']]]) {
    const o = typ === 'sad' ? velky : mensi(velky), m = misto(o, { typ, smer, sever }), n = navrhy(m, ids.map(id => ({ id, ks: null })), 'pestrost', 2027);
    for (const p of n) {
      assert.ok(p.rostliny.length >= 5, p.rostliny.length); assert.deepEqual(kontrola(m, p).filter(k => ['mimo', 'blizko'].includes(k.druh)), []);
      for (const r of p.rostliny) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) assert.ok(uvnitr(o.obrys.map(([x, y]) => [x, y]), r.x + a * (r.w / 2 - 1), r.y + b * (r.h / 2 - 1)), [typ, smer, sever, r.id].join());
    }
  }
});
test('volné místo a kontrola uložených dat', () => {
  const m = misto(ell); assert.ok(!volneMisto(m, { rostliny: [] }, 'jablon').plno); assert.ok(platny({ verze: 1, denik: [], mista: [m] })); assert.ok(!platny({ verze: 1, denik: [], mista: [{ ...m, obrys: [[1, 'x'], [2, 3], [4, 5]] }] }));
});
test('návod: pořadí podle termínu, všechny rostliny právě jednou, rozestupy sedí', () => {
  const m = misto({ w: 400, h: 400 }, { typ: 'zahon' }), p = navrhy(m, ['rajce', 'mrkev', 'cibule', 'salat'].map(id => ({ id, ks: null })), 'uroda', 2027)[0], k = kroky(m, { ...p, zalozeno: '2026-12-22' });
  assert.equal(k[0].id, null); const od = k.slice(1).map(x => x.od); assert.deepEqual(od, od.slice().sort());
  assert.deepEqual(k.flatMap(x => x.idx).sort((a, b) => a - b), p.rostliny.map((_, i) => i));
  assert.match(k.find(x => x.id === 'rajce').udaje.find(u => u[0] === 'V řádku')[1], /^(5|6|7)\d cm$/); assert.equal(k.at(-1).id, 'rajce');
  for (const s of k) for (const q of s.koty) assert.ok([q.x1, q.y1, q.x2, q.y2].every(isFinite), s.nazev);
  const s = misto(oval), ps = navrhy(s, [{ id: 'jablon', ks: 6 }], 'pestrost', 2027)[0]; ps.rostliny[0].rok = 2015; assert.equal(kroky(s, ps)[0].idx.length, ps.rostliny.length - 1);
  const nd = { ...misto({ w: 1, h: 1 }), typ: 'nadoby', nadoby: [{ tvar: 'kulaty', prumer: 35, hloubka: 32, pocet: 2 }] }, pn = navrhy(nd, [{ id: 'salat', ks: null }], 'pestrost', 2027)[0]; assert.ok(kroky(nd, pn)[0].udaje.some(u => /Nádob/.test(u[0])));
});
test('dům vyříznutý z parcely zůstane bez rostlin', () => {
  const dum = [[600, 500], [1000, 500], [1000, 900], [600, 900]], o = [[0, 0], [1800, 0], [1800, 1500], [0, 1500]];
  for (const d of [dum, dum.slice().reverse()]) {
    const s = sDirami(o, [d]); assert.equal(Math.round(obsahObrysu(s)), 1800 * 1500 - 160000); assert.ok(!uvnitr(s, 800, 700)); assert.ok(uvnitr(s, 300, 700));
    const m = misto({ w: 1800, h: 1500, obrys: o }, { diry: [d] }), p = navrhy(m, ['jablon', 'rybiz', 'svestka'].map(id => ({ id, ks: null })), 'uroda', 2027)[0]; assert.ok(p.rostliny.length > 8);
    for (const r of p.rostliny) assert.ok(r.x + r.w / 2 <= 601 || r.x - r.w / 2 >= 999 || r.y + r.h / 2 <= 501 || r.y - r.h / 2 >= 899, `${r.id} ${r.x} ${r.y}`);
  }
});
