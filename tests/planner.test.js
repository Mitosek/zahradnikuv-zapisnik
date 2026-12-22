import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTLINY, R, vztah, ZDROJE, CELEDI } from '../js/plants.js';
import { kresba } from '../js/art.js';
import { navrhy, plochy, kontrola, pocty, CILE, volneMisto, vhodnost } from '../js/planner.js';

const zahon = o => ({ typ: 'zahon', w: 300, h: 120, slunce: 3, sever: 'nahore', vyska: 300, ...o });
const v = (...ids) => ids.map(i => Array.isArray(i) ? { id: i[0], ks: i[1] } : { id: i, ks: null });

test('100 bylin, 100 keřů a 100 stromů, každý jednou a s kresbou', () => {
  for (const k of ['bylina', 'ker', 'strom']) assert.equal(ROSTLINY.filter(p => p.kat === k).length, 100, k);
  assert.equal(new Set(ROSTLINY.map(p => p.id)).size, 300); assert.equal(new Set(ROSTLINY.map(p => p.n)).size, 300);
  for (const p of ROSTLINY) { const s = kresba(p.id); assert.ok(s.length > 200 && !/undefined|NaN/.test(s), p.id); }
});
test('data jsou úplná', () => {
  for (const p of ROSTLINY) {
    assert.ok(p.r > 0 && p.b > 0 && p.v > 0 && p.l > 0 && p.hl > 0, p.id);
    assert.ok(p.sazba || p.ven, p.id); assert.ok((p.obecne || p.zdroje.length) && p.zdroje.every(z => ZDROJE[z]), p.id); assert.ok(p.pece && p.vysad && (!p.sklizen || p.sber) && CELEDI[p.celed], p.id);
    assert.ok(!p.doma || p.sazba, p.id);
    for (const k of ['doma', 'ven', 'sazba', 'podzim', 'sklizen', 'kvet', 'rez']) if (p[k]) assert.ok(p[k][0] < p[k][1], p.id + k);
  }
  assert.equal(vztah('rajce', 'brambory').body, -3); assert.equal(vztah('brambory', 'rajce').body, -3);
});

test('vysoké rostliny jdou na sever při každém natočení', () => {
  for (const [sever, f] of Object.entries({ nahore: r => r.y, dole: r => -r.y, vlevo: r => r.x, vpravo: r => -r.x })) {
    const [p] = navrhy(zahon({ w: 200, h: 200, pesinky: false, sever }), v(['rajce', 3], ['paprika', 4]), 'prace', 2027);
    const pr = id => { const x = p.rostliny.filter(r => r.id === id).map(f); return x.reduce((a, b) => a + b) / x.length; };
    assert.ok(pr('rajce') < pr('paprika'), sever);
  }
});

test('rajčata a brambory se vedle sebe nehlásí jako dobrá dvojice a kontrola varuje', () => {
  const m = zahon({}), plan = { rok: 2027, rostliny: [{ id: 'rajce', x: 30, y: 40, w: 50, h: 70 }, { id: 'brambory', x: 75, y: 40, w: 30, h: 60 }] };
  assert.ok(kontrola(m, plan).some(k => k.druh === 'soused' && k.vaha === 3));
});

test('střídání: plán se vyhne místu, kde loni rostla stejná čeleď', () => {
  const m = zahon({ w: 300, h: 100, historie: [{ rok: 2026, rostliny: [{ id: 'rajce', x: 50, y: 50, w: 90, h: 90 }] }] });
  const [p] = navrhy(m, v(['rajce', 2], ['mrkev', 40], ['salat', 6]), 'sousede', 2027);
  assert.deepEqual(kontrola(m, p).filter(k => k.druh === 'stridani'), []);
  const spatne = { rok: 2027, rostliny: [{ id: 'paprika', x: 50, y: 50, w: 45, h: 50 }] };
  assert.equal(kontrola(m, spatne).filter(k => k.druh === 'stridani').length, 1);
  assert.equal(kontrola(m, { ...spatne, rok: 2031 }).filter(k => k.druh === 'stridani').length, 0);
});

test('nádoby: objem sedí a máta je sama', () => {
  const m = { typ: 'nadoby', slunce: 3, sever: 'nahore', vyska: 300, nadoby: [{ tvar: 'kulaty', prumer: 40, hloubka: 35, pocet: 3 }, { tvar: 'truhlik', delka: 80, sirka: 20, hloubka: 20, pocet: 2 }] };
  for (const cil of Object.keys(CILE)) for (const p of navrhy(m, v('rajce', 'mata', 'bazalka', 'salat', ['pazitka', 1]), cil, 2027)) {
    assert.ok(p.rostliny.length);
    assert.deepEqual(kontrola(m, p).filter(k => ['blizko', 'mimo', 'soused'].includes(k.druh)), []);
  }
  assert.equal(vhodnost(R.boruvka, m).stupen, 0);
});

test('velký záhon se spočítá rychle a volné místo se najde', () => {
  const m = zahon({ w: 1000, h: 600 }), t = Date.now();
  const n = navrhy(m, v('redkvicka', 'mrkev', 'salat', 'rajce', 'cibule', 'spenat'), 'uroda', 2027);
  console.log('políček', n.map(x => x.rostliny.length), Date.now() - t, 'ms');
  assert.ok(Date.now() - t < 6000);
  for (const p of n) {
    const pl = p.rostliny.reduce((s, r) => s + r.w * r.h, 0) / plochy(m).zony.reduce((s, z) => s + z.w * z.h, 0);
    assert.ok(pl > 0.6, 'využito jen ' + pl);
  }
  const x = volneMisto(zahon({}), { rostliny: [] }, 'rajce'); assert.ok(!x.plno);
});
