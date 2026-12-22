import test from 'node:test';
import assert from 'node:assert/strict';
import { ucty } from '../js/cloud.js';
import { rada, stupenMrazu } from '../js/weather.js';
import { platny, prazdny, obsah } from '../js/store.js';

function server() { // malá napodobenina Firebase: účty, obnova přihlášení a jeden dokument
  let dok = null, v = 0, cas = 1e6; const uloz = {}, log = [];
  const f = async (url, o = {}) => {
    const u = new URL(url), b = o.body && JSON.parse(o.body); log.push([o.method || 'GET', u.host + u.pathname + u.search]);
    const re = (d, s = 200) => ({ ok: s < 400, status: s, text: async () => JSON.stringify(d) }), chyba = (s, message, status) => re({ error: { code: s, message, status } }, s);
    if (u.host.startsWith('securetoken')) return re({ id_token: 'T' + ++v, refresh_token: 'R', expires_in: '3600', user_id: 'u1' });
    if (u.pathname.endsWith(':signInWithPassword') && b.password !== 'spravneheslo') return chyba(400, 'INVALID_LOGIN_CREDENTIALS');
    if (u.pathname.endsWith(':signUp') && b.email === 'mam@b.cz') return chyba(400, 'EMAIL_EXISTS');
    if (u.host.startsWith('identitytoolkit')) return re({ idToken: 'T' + ++v, refreshToken: 'R', expiresIn: '3600', localId: 'u1', email: b.email });
    if (!o.headers.Authorization) return chyba(403, 'Missing permissions.', 'PERMISSION_DENIED');
    if (!o.method) return dok ? re(dok) : chyba(404, 'Document not found.', 'NOT_FOUND');
    const cas_ = u.searchParams.get('currentDocument.updateTime');
    if (u.searchParams.get('currentDocument.exists') === 'false' && dok) return chyba(409, 'Document already exists', 'ALREADY_EXISTS');
    if (cas_ && cas_ !== dok?.updateTime) return chyba(400, 'stale', 'FAILED_PRECONDITION');
    dok = { fields: b.fields, updateTime: 'v' + ++v }; return re(dok);
  };
  return { f, log, mezitim: () => { dok = { ...dok, updateTime: 'v' + ++v }; }, posun: ms => { cas += ms; }, ted: () => cas, ulozna: { getItem: k => uloz[k] ?? null, setItem: (k, x) => { uloz[k] = x; }, removeItem: k => { delete uloz[k]; } } };
}
const P = { projekt: 'zapisnik', klic: 'k' };
test('přihlášení, špatné heslo, obnova přihlášení', async () => {
  const s = server(), u = ucty(P, s); assert.equal(u.zapojeno, true);
  await assert.rejects(u.prihlas('a@b.cz', 'x'), /nesedí/); assert.equal(u.kdo, null); await assert.rejects(u.registruj('mam@b.cz', 'spravneheslo'), /už účet má/);
  await u.registruj('a@b.cz', 'spravneheslo'); assert.equal(u.kdo.email, 'a@b.cz'); await u.odhlas(); assert.equal(u.kdo, null);
  await u.prihlas('a@b.cz', 'spravneheslo'); s.posun(3600e3); await u.synchronizuj({ a: 1 }, true, null);
  assert.ok(s.log.some(([, x]) => x.startsWith('securetoken'))); assert.deepEqual(u.kdo, { email: 'a@b.cz', uid: 'u1' });
  assert.equal(ucty(P, s).kdo.uid, 'u1'); assert.equal(ucty({}, s).zapojeno, false);
});
test('zápis, který mezitím předběhlo jiné zařízení, nic nepřepíše', async () => {
  const s = server(), u = ucty(P, s); await u.prihlas('a@b.cz', 'spravneheslo'); const a = await u.synchronizuj({ n: 1 }, true, null);
  let jednou = true; const w = ucty(P, { ...s, f: async (url, o = {}) => { if (o.method === 'PATCH' && jednou) { jednou = false; s.mezitim(); } return s.f(url, o); } });
  assert.equal((await w.synchronizuj({ n: 2 }, true, a.videno)).stav, 'stret');
});
test('dvě zařízení: stažení, odeslání a střet se nepřepíše potichu', async () => {
  const s = server(), u = ucty(P, s); await u.prihlas('a@b.cz', 'spravneheslo');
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
