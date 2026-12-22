// Přihlášení e-mailem a heslem přes Supabase, bez knihovny. Každý vidí jen svůj řádek (hlídá databáze, viz docs/supabase.sql).
const SEZENI = 'zahradnikuv-zapisnik.sezeni';
const HLASKY = [
  [/invalid login credentials/i, 'E-mail nebo heslo nesedí.'],
  [/email not confirmed/i, 'Nejdřív potvrď odkaz, který ti přišel do e-mailu.'],
  [/already registered|already exists/i, 'Tenhle e-mail už účet má. Zkus se přihlásit.'],
  [/password should be|weak/i, 'Heslo je moc krátké nebo jednoduché. Dej aspoň 8 znaků.'],
  [/rate limit|too many|security purposes/i, 'Moc pokusů za sebou. Zkus to za chvíli.'],
];
const preloz = t => HLASKY.find(([r]) => r.test(t))?.[1] || 'Nepovedlo se to. Zkus to prosím znovu.';

// prohlížeč může úložiště úplně zakázat
function uloziste() { try { return globalThis.localStorage; } catch { return undefined; } }
export function ucty({ url, klic }, { ulozna = uloziste(), f = (...a) => fetch(...a), ted = () => Date.now() } = {}) {
  url = (url || '').replace(/\/$/, '');
  let s = null; try { s = JSON.parse(ulozna.getItem(SEZENI)); } catch { /* nic */ }
  const drz = x => { s = x; try { x ? ulozna.setItem(SEZENI, JSON.stringify(x)) : ulozna.removeItem(SEZENI); } catch { /* jen v paměti */ } };
  async function volej(cesta, o = {}, token) {
    let r;
    try { r = await f(url + cesta, { ...o, headers: { apikey: klic, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...o.headers }, body: o.body && JSON.stringify(o.body) }); }
    catch { throw Object.assign(new Error('Nejde se připojit k internetu.'), { sit: true }); }
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* není JSON */ }
    if (!r.ok) throw Object.assign(new Error(preloz(d?.msg || d?.error_description || d?.message || '')), { stav: r.status });
    return d;
  }
  const sezeni = d => ({ token: d.access_token, obnova: d.refresh_token, do: ted() + (d.expires_in || 3600) * 1000, email: d.user?.email || s?.email, uid: d.user?.id || s?.uid });
  let obnovuje = null;
  async function token() {
    if (!s) throw new Error('Nejsi přihlášený.');
    if (s.do - ted() > 60000) return s.token;
    obnovuje ||= volej('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.obnova } })
      .then(d => drz(sezeni(d)), e => { if (!e.sit && e.stav < 500) { drz(null); throw new Error('Přihlášení vypršelo, přihlas se znovu.'); } throw e; })
      .finally(() => { obnovuje = null; });
    await obnovuje; return s.token;
  }
  return {
    zapojeno: !!(url && klic),
    get kdo() { return s && { email: s.email, uid: s.uid }; },
    async registruj(email, heslo, zpet) {
      const d = await volej('/auth/v1/signup' + (zpet ? `?redirect_to=${encodeURIComponent(zpet)}` : ''), { method: 'POST', body: { email, password: heslo } });
      if (d.access_token) { drz(sezeni(d)); return 'prihlasen'; }
      return 'potvrdit';
    },
    async prihlas(email, heslo) { drz(sezeni(await volej('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: heslo } }))); },
    zapomenute: (email, zpet) => volej('/auth/v1/recover' + (zpet ? `?redirect_to=${encodeURIComponent(zpet)}` : ''), { method: 'POST', body: { email } }),
    // Odkaz z e-mailu vrací přihlášení v adrese za #. Vrátí 'recovery' u zapomenutého hesla.
    async zOdkazu(hash) {
      const q = new URLSearchParams(hash.replace(/^#/, '')); if (!q.get('access_token')) return null;
      const u = await volej('/auth/v1/user', {}, q.get('access_token'));
      drz(sezeni({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_in: +q.get('expires_in') || 3600, user: u }));
      return q.get('type') || 'signup';
    },
    noveHeslo: async heslo => volej('/auth/v1/user', { method: 'PUT', body: { password: heslo } }, await token()),
    async odhlas() { try { await volej('/auth/v1/logout', { method: 'POST' }, await token()); } catch { /* odhlásit aspoň tady */ } drz(null); },
    // Synchronizace. videno = značka verze, kterou zařízení naposled vidělo.
    // Vrací {stav:'odeslano'|'stazeno'|'stejne'|'stret', data?, videno?}
    async synchronizuj(data, zmeneno, videno, silou = false) {
      const t = await token(), uid = s.uid, R = '/rest/v1/zapisniky';
      const [ze] = await volej(`${R}?user_id=eq.${uid}&select=data,upraveno`, {}, t);
      const h = { Prefer: 'return=representation' };
      if (!ze) { const [r] = await volej(R, { method: 'POST', headers: h, body: { user_id: uid, data } }, t); return { stav: 'odeslano', videno: r.upraveno }; }
      if (!silou && ze.upraveno !== videno) return zmeneno ? { stav: 'stret', data: ze.data, videno: ze.upraveno } : { stav: 'stazeno', data: ze.data, videno: ze.upraveno };
      if (!zmeneno && !silou) return { stav: 'stejne', videno };
      const r = await volej(`${R}?user_id=eq.${uid}&upraveno=eq.${encodeURIComponent(ze.upraveno)}`, { method: 'PATCH', headers: h, body: { data } }, t);
      return r.length ? { stav: 'odeslano', videno: r[0].upraveno } : this.synchronizuj(data, true, videno, false);
    },
  };
}
