import test from 'node:test';
import assert from 'node:assert/strict';
import { ucty } from '../js/cloud.js';
import { rada, stupenMrazu } from '../js/weather.js';
import { platny, prazdny, obsah } from '../js/store.js';

function server() { // malá napodobenina Supabase
  let radek = null, v = 0, cas = 1e6; const uloz = {}; const log = [];
  const f = async (url, o = {}) => {
    const u = new URL(url), b = o.body && JSON.parse(o.body); log.push([o.method || 'GET', u.pathname + u.search]);
    const re = (d, s = 200) => ({ ok: s < 400, status: s, text: async () => d === undefined ? '' : JSON.stringify(d) });
    if (u.pathname.endsWith('/token')) {
      if (u.searchParams.get('grant_type') === 'password' && b.password !== 'spravneheslo') return re({ msg: 'Invalid login credentials' }, 400);
      return re({ access_token: 'T' + ++v, refresh_token: 'R', expires_in: 3600, user: { id: 'u1', email: 'a@b.cz' } });
    }
    if (u.pathname.endsWith('/signup')) return re({ id: 'u1' });
    if (!o.headers.Authorization) return re({ message: 'no' }, 401);
    if (!o.method) return re(radek ? [radek] : []);
    if (o.method === 'POST') { radek = { data: b.data, upraveno: 'v' + ++v }; return re([radek]); }
    if (u.searchParams.get('upraveno') !== 'eq.' + radek.upraveno) return re([]);
    radek = { data: b.data, upraveno: 'v' + ++v }; return re([radek]);
  };
  return { f, log, posun: ms => { cas += ms; }, ted: () => cas, ulozna: { getItem: k => uloz[k] ?? null, setItem: (k, x) => { uloz[k] = x; }, removeItem: k => { delete uloz[k]; } } };
}
test('přihlášení, špatné heslo, obnova přihlášení', async () => {
  const s = server(), u = ucty({ url: 'https://x.supabase.co/', klic: 'k' }, s);
  assert.equal(u.zapojeno, true); assert.equal(await u.registruj('a@b.cz', 'spravneheslo'), 'potvrdit');
  await assert.rejects(u.prihlas('a@b.cz', 'x'), /nesedí/); assert.equal(u.kdo, null);
  await u.prihlas('a@b.cz', 'spravneheslo'); assert.equal(u.kdo.email, 'a@b.cz');
  s.posun(3600e3); await u.synchronizuj({ a: 1 }, true, null);
  assert.ok(s.log.some(([, x]) => x.includes('refresh_token')));
  assert.equal(ucty({ url: 'https://x', klic: 'k' }, s).kdo.uid, 'u1'); assert.equal(ucty({}, s).zapojeno, false);
});
test('dvě zařízení: stažení, odeslání a střet se nepřepíše potichu', async () => {
  const s = server(), u = ucty({ url: 'https://x', klic: 'k' }, s); await u.prihlas('a@b.cz', 'spravneheslo');
  const a = await u.synchronizuj({ n: 1 }, true, null); assert.equal(a.stav, 'odeslano');
  const b = await u.synchronizuj({}, false, null); assert.equal(b.stav, 'stazeno'); assert.deepEqual(b.data, { n: 1 });
  const b2 = await u.synchronizuj({ n: 2 }, true, b.videno); assert.equal(b2.stav, 'odeslano');
  const a2 = await u.synchronizuj({ n: 3 }, true, a.videno); assert.equal(a2.stav, 'stret'); assert.deepEqual(a2.data, { n: 2 });
  assert.equal((await u.synchronizuj({ n: 3 }, true, a.videno, true)).stav, 'odeslano');
});
test('počasí a záloha', () => {
  assert.equal(stupenMrazu(-1), 2); assert.equal(stupenMrazu(2), 1); assert.equal(stupenMrazu(8), 0);
  const d = (min, max = 18, srazky = 0) => ({ den: '2027-05-20', min, max, srazky });
  assert.equal(rada([d(-2), d(5), d(6)], ['paprika'])[0].druh, 'mraz'); assert.ok(!rada([d(-2, 5)], []).length);
  assert.match(rada([d(9, 20, 6), d(9, 20, 6), d(9)], [])[0].text, /pršet/);
  assert.ok(platny(prazdny())); assert.ok(!platny({ verze: 1, mista: [{}], denik: [] })); assert.ok(!platny(null));
  assert.equal(obsah({ ...prazdny(), mista: [{ ukazka: true }, { id: 'a' }] }).mista.length, 1);
});
test('spojení dvou zápisníků nic neztratí a stejné místo nezdvojí', async () => {
  const { spoj } = await import('../js/store.js'), m = (id, w) => ({ id, nazev: id, typ: 'zahon', w, h: 100 }), prehaz = x => Object.fromEntries(Object.entries(x).reverse());
  const s = spoj({ mista: [m('a', 1), m('b', 2)], denik: [{ id: '1' }], nakup: { mam: { x: 5 } } }, { mista: [prehaz(m('a', 1)), m('b', 9), m('c', 3)], denik: [{ id: '1' }, { id: '2' }], nakup: { mam: { x: 1, y: 2 } } });
  assert.deepEqual(s.mista.map(x => x.nazev), ['a', 'b', 'b (z účtu)', 'c']); assert.equal(new Set(s.mista.map(x => x.id)).size, 4); assert.equal(s.denik.length, 2); assert.deepEqual(s.nakup.mam, { x: 5, y: 2 });
});
