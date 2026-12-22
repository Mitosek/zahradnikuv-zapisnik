import test from 'node:test';
import assert from 'node:assert/strict';
import { najdiObec, jedinaObec } from '../js/obce.js';
import { rada } from '../js/weather.js';
test('obce: výška, části, háčky a stejné názvy', async () => {
  const blizko = (a, b) => assert.ok(Math.abs(a - b) <= 15, `${a} ${b}`);
  blizko((await najdiObec('brno'))[0].vyska, 226); blizko((await najdiObec('Kvilda'))[0].vyska, 1065); blizko((await najdiObec('zlin'))[0].vyska, 229);
  const r = (await najdiObec('Raková, Zádveřice'))[0]; assert.equal(r.cast, 'Zádveřice-Raková'); assert.equal((await jedinaObec('kvilda')).obec, 'Kvilda');
  assert.equal(await jedinaObec('Lhota'), null); assert.deepEqual(await najdiObec('xyzq'), []); assert.equal((await najdiObec('Lhota')).length, 8);
  const vse = await najdiObec('ov', 1e5); assert.ok(vse.every(o => o.lat > 48.5 && o.lat < 51.1 && o.lon > 12 && o.lon < 18.9 && o.vyska > 100 && o.vyska < 1200 && !/undefined/.test(o.okres)));
});
test('výstrahy: výsadba, vítr, liják a skleník', () => {
  const d = (min, max = 18, srazky = 0, vitr = 0, i = 1) => ({ den: `2027-05-0${i}`, min, max, srazky, vitr }), t = (...a) => rada(...a).map(v => v.druh + ' ' + v.text).join('\n');
  assert.match(t([d(2)], [], { sazet: ['rajče'] }), /výsadbou ven ještě počkej: rajče/); assert.doesNotMatch(t([d(9)], [], { sazet: ['rajče'] }), /počkej/);
  assert.match(t([d(9, 18, 0, 65)], ['rajče'], { vysoke: ['rajče'] }), /65 km\/h. Přivaž/); assert.doesNotMatch(t([d(9, 18, 0, 65)], []), /vítr/); assert.match(t([d(9, 18, 0, 90)], []), /odletět/);
  assert.match(t([d(9, 18, 30)], []), /Nesázej/); assert.match(t([d(15, 33)], [], { sklenik: true }), /větrej/); assert.doesNotMatch(t([d(15, 33)], []), /Skleník/);
});
