import test from 'node:test';
import assert from 'node:assert/strict';
import { nakup, rokyNakupu, semen } from '../js/nakup.js';
import { R } from '../js/plants.js';
import { obsah, platny } from '../js/store.js';
const D = '2026-12-22', r = (id, n, x = {}) => Array.from({ length: n }, () => ({ id, x: 50, y: 50, w: 20, h: 20, ...x }));
const misto = (nazev, rostliny, x = {}) => ({ id: nazev, nazev, typ: 'zahon', w: 300, h: 120, vyska: 300, plan: { rok: 2027, zalozeno: D, rostliny, naslednost: [] }, ...x });
const kup = (m, id, ...a) => nakup(m, 2027, ...a).polozky.find(x => x.id === id);
test('počty, součet míst a druh zboží', () => {
  const A = misto('A', [...r('paprika', 10), ...r('mrkev', 4), ...r('brambory', 6), ...r('jablon', 2), ...r('jahody', 5)]), B = misto('B', r('paprika', 5));
  const p = kup([A, B], 'paprika', {}, D); assert.deepEqual([p.typ, p.ks, p.kde, p.volba], ['semena', 15, ['A', 'B'], true]); assert.equal(p.kup, 20);
  assert.equal(kup([A], 'mrkev', {}, D).kup, 60); assert.equal(kup([A], 'mrkev', {}, D).ks, 20); assert.equal(kup([A], 'brambory', {}, D).typ, 'hlizy');
  assert.deepEqual([kup([A], 'jablon', {}, D).typ, kup([A], 'jablon', {}, D).kup, kup([A], 'jahody', {}, D).typ], ['dreviny', 2, 'sazenice']);
  const s = kup([A, B], 'paprika', { '2027:paprika': 1 }, D); assert.deepEqual([s.typ, s.kup], ['sazenice', 15]);
});
test('co roste, je hotové nebo prošlo, se nekupuje', () => {
  assert.equal(kup([misto('A', r('jablon', 2, { rok: 2020 }))], 'jablon', {}, D), undefined);
  assert.equal(kup([misto('A', [...r('jablon', 2, { rok: 2020 }), ...r('jablon', 1)])], 'jablon', {}, D).kup, 1);
  assert.equal(kup([misto('A', r('paprika', 3), { hotovo: { '2027:doma:paprika': D } })], 'paprika', {}, D), undefined);
  assert.equal(kup([misto('A', r('paprika', 3))], 'paprika', {}, '2027-05-10').typ, 'sazenice'); // na výsev už je pozdě
  assert.deepEqual(nakup([misto('A', r('paprika', 3))], 2027, {}, '2027-09-20').prosle, ['paprika']);
  assert.deepEqual(rokyNakupu([misto('A', []), misto('U', [], { ukazka: true, plan: { rok: 2028, rostliny: [] } })], D), [2027]); assert.equal(nakup([misto('A', r('paprika', 3), { ukazka: true })], 2027, {}, D).polozky.length, 0);
});
test('každý druh má na začátku roku co koupit a záloha seznam nese', () => {
  for (const id of Object.keys(R)) { const n = nakup([misto('A', r(id, 1))], 2027, {}, '2026-08-01'); assert.ok(n.polozky.length === 1 && n.polozky[0].kup >= 1, id); }
  assert.ok(semen('paprika', 1, true) >= 2); const s = { verze: 1, mista: [], denik: [], aktivni: null, nakup: { mam: { a: 3 } } };
  assert.deepEqual(obsah(s).nakup, s.nakup); assert.ok(platny(s)); assert.ok(!platny({ ...s, nakup: { mam: { a: '<b>' } } })); assert.ok(!('nakup' in obsah({ mista: [], denik: [] })));
});
