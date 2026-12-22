import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTLINY } from '../js/plants.js';
import { terminy, posun, ukoly, tyden, postup, sezona, vOhrozeni, plusDny } from '../js/calendar.js';

const m = o => ({ typ: 'zahon', vyska: 300, ...o });
test('posun podle výšky', () => { assert.equal(posun(300), 0); assert.equal(posun(500), 10); assert.equal(posun(700), 20); });
test('okna jsou platná a navazují ve všech polohách', () => {
  for (const p of ROSTLINY) for (const typ of ['zahon', 'sklenik', 'nadoby']) for (const vyska of [150, 300, 500, 800]) {
    const t = terminy(p.id, m({ typ, vyska }), 2027, '2026-12-22');
    for (const k of ['doma', 'ven', 'sazba', 'sklizen', 'kvet', 'rez']) if (t[k]) assert.ok(t[k][0] < t[k][1], p.id + k);
    if (t.doma) assert.ok(t.doma[0] < t.sazba[0], p.id);
    if (t.sklizen) assert.ok((t.sazba || t.ven)[0] < t.sklizen[0], p.id + vyska);
    if (!p.trvalka && t.kvet) assert.ok((t.sazba || t.ven)[0] < t.kvet[0], p.id + vyska);
    assert.doesNotThrow(() => ukoly(m({ typ, vyska, plan: { rok: 2027, zalozeno: '2026-12-22', rostliny: [{ id: p.id, x: 1, y: 1, w: 9, h: 9 }] } })), p.id);
    if (p.choulostive && p.sazba && !p.hlizy && typ === 'zahon' && vyska >= 300) assert.ok(t.sazba[0] >= '2027-05-10', p.id);
    assert.ok(postup(p.id, m({ typ, vyska }), 2027, '2026-12-22').length >= (p.kat === 'bylina' ? 4 : 3));
  }
});
test('česnek: v říjnu na podzim, v prosinci už na jaře', () => {
  assert.ok(terminy('cesnek', m(), 2027, '2026-10-01').sazba[0].startsWith('2026-10'));
  assert.ok(terminy('cesnek', m(), 2027, '2026-12-22').sazba[0].startsWith('2027-03'));
});
test('sezóna a úkoly', () => {
  assert.equal(sezona(new Date(2026, 11, 22)), 2027); assert.equal(sezona(new Date(2027, 4, 1)), 2027);
  const x = m({ plan: { rok: 2027, zalozeno: '2026-12-22', rostliny: [{ id: 'rajce' }, { id: 'hrach' }], naslednost: [{ kdy: 'po', hlavni: 'hrach', id: 'spenat', vysev: ['08-15', '09-15'], sklizen: ['10-05', '11-10'] }] } });
  const u = ukoly(x); assert.equal(new Set(u.map(a => a.klic)).size, u.length);
  assert.ok(tyden(x, '2027-03-15').jednou.some(a => a.typ === 'doma'));
  assert.deepEqual(vOhrozeni(x, '2027-05-25'), ['rajce']); assert.deepEqual(vOhrozeni(x, '2027-04-25'), []);
  assert.equal(plusDny('2027-03-27', 3), '2027-03-30');
});
test('cibule se po zmeškaném podzimu sází až další podzim a kvetou za rok', () => {
  const pozde = terminy('tulipan', m(), 2027, '2026-12-22'), vcas = terminy('tulipan', m(), 2027, '2026-10-01');
  assert.ok(pozde.sazba[0].startsWith('2027-1') || pozde.sazba[0].startsWith('2027-09')); assert.equal(pozde.prvni, 2028);
  assert.ok(vcas.sazba[0].startsWith('2026')); assert.equal(vcas.prvni, undefined);
});
