// Přihlášení e-mailem a heslem přes Firebase, bez knihovny. Každý vidí jen svůj dokument (hlídá databáze, viz docs/firestore.rules).
const SEZENI = 'zahradnikuv-zapisnik.sezeni';
const HLASKY = [
  [/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/, 'E-mail nebo heslo nesedí.'],
  [/EMAIL_EXISTS/, 'Tenhle e-mail už účet má. Zkus se přihlásit.'],
  [/INVALID_EMAIL|MISSING_EMAIL/, 'Tohle nevypadá jako e-mail. Zkontroluj ho prosím.'],
  [/WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET/, 'Heslo je moc krátké nebo jednoduché. Dej aspoň 8 znaků.'],
  [/TOO_MANY_ATTEMPTS|RESOURCE_EXHAUSTED|QUOTA/, 'Moc pokusů za sebou. Zkus to za chvíli.'],
  [/USER_DISABLED/, 'Tenhle účet je vypnutý.'],
  [/CREDENTIAL_TOO_OLD/, 'Pro jistotu se odhlas, znovu přihlas a zkus to ještě jednou.'],
  [/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND/, 'Přihlašování e-mailem není ve Firebase zapnuté.'],
  [/PERMISSION_DENIED/, 'Databáze přístup odmítla.'],
];
const preloz = t => HLASKY.find(([r]) => r.test(t))?.[1] || 'Nepovedlo se to. Zkus to prosím znovu.';

// prohlížeč může úložiště úplně zakázat
function uloziste() { try { return globalThis.localStorage; } catch { return undefined; } }
export function ucty({ projekt, klic }, { ulozna = uloziste(), f = (...a) => fetch(...a), ted = () => Date.now() } = {}) {
  const UCET = 'https://identitytoolkit.googleapis.com/v1/accounts:', DOK = `https://firestore.googleapis.com/v1/projects/${projekt}/databases/(default)/documents/zapisniky/`;
  let s = null; try { s = JSON.parse(ulozna.getItem(SEZENI)); } catch { /* nic */ }
  const drz = x => { s = x; try { x ? ulozna.setItem(SEZENI, JSON.stringify(x)) : ulozna.removeItem(SEZENI); } catch { /* jen v paměti */ } };
  async function volej(url, o = {}) {
    let r;
    try { r = await f(url, { ...o, headers: { 'Content-Type': 'application/json', ...o.headers }, body: o.body && JSON.stringify(o.body) }); }
    catch { throw Object.assign(new Error('Nejde se připojit k internetu.'), { sit: true }); }
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* není JSON */ }
    if (!r.ok) { const kod = `${d?.error?.status || ''} ${d?.error?.message || ''}`; throw Object.assign(new Error(preloz(kod)), { stav: r.status, kod }); }
    return d;
  }
  const ucet = (co, body, headers) => volej(`${UCET}${co}?key=${klic}`, { method: 'POST', body, headers });
  const sezeni = (d, email) => ({ token: d.idToken || d.id_token, obnova: d.refreshToken || d.refresh_token, do: ted() + (+(d.expiresIn || d.expires_in) || 3600) * 1000, email: d.email || email || s?.email, uid: d.localId || d.user_id || s?.uid });
  let obnovuje = null;
  async function token() {
    if (!s) throw new Error('Nejsi přihlášený.');
    if (s.do - ted() > 60000) return s.token;
    obnovuje ||= volej(`https://securetoken.googleapis.com/v1/token?key=${klic}`, { method: 'POST', body: { grant_type: 'refresh_token', refresh_token: s.obnova } })
      .then(d => drz(sezeni(d)), e => { if (!e.sit && e.stav < 500 && e.stav !== 429) { drz(null); throw new Error('Přihlášení vypršelo, přihlas se znovu.'); } throw e; })
      .finally(() => { obnovuje = null; });
    await obnovuje; return s.token;
  }
  const dokument = d => ({ data: JSON.parse(d.fields.data.stringValue), videno: d.updateTime });
  return {
    zapojeno: !!(projekt && klic),
    get kdo() { return s && { email: s.email, uid: s.uid }; },
    async registruj(email, heslo) { drz(sezeni(await ucet('signUp', { email, password: heslo, returnSecureToken: true }), email)); },
    async prihlas(email, heslo) { drz(sezeni(await ucet('signInWithPassword', { email, password: heslo, returnSecureToken: true }), email)); },
    // Nové heslo si člověk nastaví na stránce, na kterou vede odkaz z e-mailu.
    async zapomenute(email) { try { await ucet('sendOobCode', { requestType: 'PASSWORD_RESET', email }, { 'X-Firebase-Locale': 'cs' }); } catch (e) { if (!/EMAIL_NOT_FOUND/.test(e.kod)) throw e; } },
    async noveHeslo(heslo) { drz(sezeni(await ucet('update', { idToken: await token(), password: heslo, returnSecureToken: true }))); },
    async odhlas() { drz(null); },
    // Synchronizace. videno = značka verze, kterou zařízení naposled vidělo.
    // Vrací {stav:'odeslano'|'stazeno'|'stejne'|'stret', data?, videno?}
    async synchronizuj(data, zmeneno, videno, silou = false, pokus = 0) {
      const headers = { Authorization: `Bearer ${await token()}` }, url = DOK + s.uid;
      let ze = null; try { ze = dokument(await volej(url, { headers })); } catch (e) { if (e.stav !== 404) throw e; }
      if (ze && !silou && ze.videno !== videno) return { stav: zmeneno ? 'stret' : 'stazeno', ...ze };
      if (ze && !zmeneno && !silou) return { stav: 'stejne', videno };
      // zapíše se, jen když to mezitím nezměnilo jiné zařízení
      const jen = ze ? `currentDocument.updateTime=${encodeURIComponent(ze.videno)}` : 'currentDocument.exists=false';
      try { return { stav: 'odeslano', videno: (await volej(`${url}?${jen}`, { method: 'PATCH', headers, body: { fields: { data: { stringValue: JSON.stringify(data) } } } })).updateTime }; }
      catch (e) { if (pokus < 3 && /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(e.kod || '')) return this.synchronizuj(data, true, videno, false, pokus + 1); throw e; }
    },
  };
}
