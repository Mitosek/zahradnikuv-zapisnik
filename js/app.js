import { planRoku, rokyMista, pohledRoku, historie, srovnej, oznac, prepni, pridejPrazdny, pridejStejny, pridejVystridany, smazRok, preved, novyDen, zdroj, jednolete, zalozeno } from './roky.js';
import { ROSTLINY, R, ZDROJE, CELEDI, doSadu, male } from './plants.js';
import { CILE, TYPY, plochy, navrhy, kontrola, pocty, chodniky, rozestupy, metry, vhodnost, volneMisto, objem, mira } from './planner.js';
import { iso, zIso, datum, rozmezi, MESICE, posun, mraz, sezona, terminy, postup, ukoly, tyden, vOhrozeni, zacatek, DRUHY, vsechnyPlany } from './calendar.js';
import { nacti, uloz, platny, obsah, noveId, spoj } from './store.js';
import { obrazek, kresba, MISTA } from './art.js';
import { predpoved, rada, stupenMrazu } from './weather.js';
import { najdiObec, jedinaObec } from './obce.js';
import { nakup, rokyNakupu, klicNakupu, SKUPINY } from './nakup.js';
import { spustOffline, plocha } from './offline.js';
import { normuj, zaobli, krizi, delkaStrany, zMapy, obsahObrysu, orez } from './tvar.js';
import { najdiUzemi, najdiParcelu, cisloParcely } from './katastr.js';
import { kroky } from './navod.js';
import { ucty } from './cloud.js';
import { UCTY } from './config.js';

const $ = s => document.querySelector(s), list = $('#list'), okno = $('#okno');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const c = x => String(Math.round(x * 10) / 10).replace('.', ',');
const mn = (n, a, b, d) => `${c(n)} ${n === 1 ? a : n > 1 && n < 5 && Number.isInteger(n) ? b : Number.isInteger(n) ? d : b}`;
const ucet = ucty(UCTY);
let st = nacti();
const ui = { filtr: 'vse', hledat: '', vybrana: null, druh: null, tri: false, mesic: 6, zvetseni: 1, navrhy: null, obce: null, navod: null, vzdal: true, mer: 1, roh: null, strana: null, zpet: [], vpred: [] };
let scena = null;

// ---------- stav ----------
const misto = () => st.mista.find(m => m.id === st.aktivni) || st.mista[0];
let casSync = 0;
function zmena() {
  const m = misto(); if (m?.plan) srovnej(m);
  st.neulozeno = true; if (!uloz(st)) zprava('Zařízení nedovolilo uložit změny. Udělej si zálohu v části Účet a záloha.');
  if (ucet.kdo) { clearTimeout(casSync); casSync = setTimeout(() => synchronizuj(true), 4000); }
}
let casZpravy = 0;
function zprava(t, akce) {
  const z = $('#zprava'); clearTimeout(casZpravy); z.textContent = t;
  if (akce) { const b = document.createElement('button'); b.textContent = akce[0]; b.onclick = () => { z.textContent = ''; akce[1](); }; z.append(' ', b); }
  casZpravy = setTimeout(() => { z.textContent = ''; }, akce ? 9000 : 5000);
}
function ukazka() {
  const m = { id: 'ukazka', ukazka: true, nazev: 'Ukázkový záhon', typ: 'zahon', w: 400, h: 120, hloubka: 40, slunce: 3, sever: 'nahore', vyska: 230, obec: 'Brno', lat: 49.195, lon: 16.608, pesinky: true, historie: [], hotovo: {} };
  const vyber = ['rajce', 'mrkev', 'cibule', 'salat', 'fazol', 'redkvicka', 'bazalka'].map(id => ({ id, ks: null }));
  const n = navrhy(m, vyber, 'uroda', sezona())[0];
  m.vyber = vyber; m.cil = 'uroda'; m.plan = { ...plan(n), zalozeno: iso(new Date()) };
  return preved(m);
}
const plan = n => ({ nazev: n.nazev, cil: n.cil, rok: n.rok, rostliny: n.rostliny, naslednost: n.naslednost });

// ---------- kreslení plánku ----------
const kratce = id => R[id].n.replace(/ \(.*\)$/, '').replace(/ (tyčkové|keříčkové|hlávkové|hlávkový|keříčkový|sazečka|rané|kořenová|naťová|kanadská|salátová|červený|kanadská|královský)$/, '');
const HLINA = '#7a5236';
// čáry s metry mezi kmeny; popisek, který by se překrýval, se vynechá a objeví se po zvětšení nebo klepnutí na strom
function vzdalenosti(rostliny, jen, mer, obs = []) {
  const f = (jen != null ? 13 : 11.5) / mer, h = f * 1.15, zabrano = (jen != null ? [] : obs).map(o => [o[0], o[1], o[2], f * 1.2]); let cary = '', popisky = '';
  for (const k of rozestupy(rostliny, jen)) {
    const t = metry(k.d) + (jen != null ? ' m' : ''), w = t.length * f * .5 + f * .35;
    const kde = [.5, .4, .6, .3, .7].map(q => [k.x1 + (k.x2 - k.x1) * q - w / 2, k.y1 + (k.y2 - k.y1) * q - h / 2]).find(([x, y]) => !zabrano.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1]));
    if (!kde && jen == null) continue;
    cary += `<path d="M${k.x1} ${k.y1}L${k.x2} ${k.y2}" stroke="#1c2a20" stroke-width="${1.5 / mer}" stroke-dasharray="${4 / mer} ${3 / mer}"/>`;
    if (!kde) continue; zabrano.push([...kde, w, h]);
    popisky += `<rect x="${kde[0]}" y="${kde[1]}" width="${w}" height="${h}" rx="${f * .25}" fill="#fffdf3" opacity=".93"/><text x="${kde[0] + w / 2}" y="${kde[1] + h * .83}" font-size="${f}" text-anchor="middle" class="metry">${t}</text>`;
  }
  return cary + popisky;
}
function planek(m, p, { velikost = null, vyber = false, stitky = true, navod = null, tisk = false } = {}) {
  const { W, H, zony, obrys, cesty = [] } = plochy(m), ok = Math.max(16, Math.max(W, H) * .045), nad = m.typ === 'nadoby';
  const vb = [-ok * 1.6, -ok * 1.6, W + ok * 3.2, H + ok * (nad ? 1.6 : 3.4) + (nad ? 46 : 0)], mer = velikost ? velikost / vb[2] : 1, pis = velikost ? Math.min((velikost < 480 ? 13 : 16) / mer, Math.max(W, H) * .075) : Math.max(W, H) * .036;
  let s = ''; const obs = [];
  if (obrys && m.typ === 'sad') s += `<path d="${cesta(obrys)}" fill="#a9c97f"/><path d="${cesta(m.obrys)}" fill="none" stroke="#6f8f4c" stroke-width="${ok * .15}"/>${(m.diry || []).map(d => `<path d="${cesta(d)}" fill="#b9b4a6"/>`).join('')}`;
  else if (obrys) s += `<path d="${cesta(obrys)}" fill="#d9c9a3"/>` + zony.map(z => `<path d="${cesta(orez(obrys, z))}" fill="${HLINA}"/>`).join('');
  else if (m.typ === 'sad') s += `<rect width="${W}" height="${H}" fill="#a9c97f" stroke="#6f8f4c" stroke-width="${ok * .15}"/>`;
  else if (!nad) {
    if (m.typ === 'sklenik') s += `<rect x="${-ok * .3}" y="${-ok * .3}" width="${W + ok * .6}" height="${H + ok * .6}" fill="#dcecea" stroke="#3d6b58" stroke-width="${ok * .22}"/>`;
    else if (m.typ === 'vyvyseny') s += zony.map(z => `<rect x="${z.x - 5}" y="${z.y - 5}" width="${z.w + 10}" height="${z.h + 10}" rx="2" fill="#b5824b" stroke="#7d5530" stroke-width="1.5"/>`).join('');
    if (zony.length > 1 && m.typ !== 'vyvyseny') s += `<rect width="${W}" height="${H}" fill="#d9c9a3"/>`;
  }
  if (m.typ !== 'sad' && !obrys) s += zony.map(z => z.tvar === 'kulaty' ? `<circle cx="${z.x + z.w / 2}" cy="${z.y + z.h / 2}" r="${z.w / 2}" fill="#c8683c"/><circle cx="${z.x + z.w / 2}" cy="${z.y + z.h / 2}" r="${z.w * .44}" fill="${HLINA}"/>`
    : z.tvar ? `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="3" fill="#8a9a5b"/><rect x="${z.x + 2}" y="${z.y + 2}" width="${z.w - 4}" height="${z.h - 4}" rx="2" fill="${HLINA}"/>`
      : `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${HLINA}"/>`).join('');
  s += cesty.map(q => `<path class="chodnik" d="${cesta(obrys ? orez(obrys, q) : [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]])}" fill="#c4beb0"/>`).join('');
  if (p) {
    const zle = new Set(vyber ? kontrola(m, p).filter(k => k.vaha > 1).flatMap(k => k.idx) : []);
    s += p.rostliny.map((r, i) => {
      if (navod && !navod.videt.has(i)) return ''; const po = navod?.nove.get(i);
      const v = Math.min(r.w, r.h), dl = Math.max(r.w, r.h), n = Math.max(1, Math.min(4, Math.round(dl / v))), a = Math.min(v * .96, dl / n * .96), vod = r.w >= r.h;
      const zv = vyber && ui.vybrana === i, dr = vyber && ui.druh === r.id, jsou = R[r.id].druh !== 'zelenina' || R[r.id].v > 100;
      return `<g class="rost" data-i="${i}" transform="translate(${r.x} ${r.y})"><title>${e(R[r.id].n)}${R[r.id].per > 1 ? `, ${R[r.id].per} ks` : ''}</title>${po != null ? `<g class="roste" style="animation-delay:${Math.round(po)}ms">` : ''}
<rect x="${-r.w * .48}" y="${-r.h * .48}" width="${r.w * .96}" height="${r.h * .96}" rx="${R[r.id].druh === 'strom' ? v * .5 : v * .3}" fill="${m.typ === 'sad' ? '#d3e3ad' : jsou ? '#b9cf8a' : '#cfdc9f'}" opacity="${zv || dr ? 1 : .82}"${zv ? ` stroke="#a3195b" stroke-width="${Math.max(2, 3 / mer)}"` : zle.has(i) ? ` stroke="#c22f22" stroke-width="${Math.max(1.5, 2.5 / mer)}" stroke-dasharray="${6 / mer} ${4 / mer}"` : dr ? ` stroke="#1c2a20" stroke-width="${2 / mer}"` : ''}/>
${Array.from({ length: n }, (_, k) => { const o = (k + .5) / n - .5; return `<svg x="${(vod ? o * r.w : 0) - a / 2}" y="${(vod ? 0 : o * r.h) - a / 2}" width="${a}" height="${a}" viewBox="0 0 64 64" overflow="visible">${kresba(r.id)}</svg>`; }).join('')}${po != null ? '</g>' : ''}</g>`;
    }).join('');
    if (navod) s += koty(navod.koty, pis, mer, W, H);
    else if (stitky && nad) s += zony.map(z => { // jména pod nádobou, ať nezakrývají rostliny
      const jm = [...new Set(p.rostliny.filter(r => r.x >= z.x - 1 && r.x <= z.x + z.w + 1 && r.y >= z.y - 1 && r.y <= z.y + z.h + 1).map(r => r.id))], f = Math.min(pis, 11), t = jm.slice(0, 4).map(kratce); if (jm.length > 4) t[3] = `a další ${jm.length - 3}`;
      return t.map((x, i) => `<text x="${z.x + z.w / 2}" y="${z.y + z.h + f * (i + 1.05)}" font-size="${f}" text-anchor="middle" pointer-events="none">${e(x)}</text>`).join('');
    }).join('');
    else if (stitky) {
      p.rostliny.forEach(r => {
        if (!r.popis || obs.some(o => o[3] === r.id && Math.hypot(o[4] - r.x, o[5] - r.y) < pis * 13)) return; const t = kratce(r.id), w = t.length * pis * .43 + pis * .5, h = pis * 1.05;
        let x = Math.min(Math.max(r.x - w / 2, -ok), W + ok - w), y = r.y + Math.min(r.h, r.w * 2) / 2 - h * .75;
        if (obs.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + h && y + h > o[1])) y = r.y - r.h / 2 - h * .2;
        if (obs.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + h && y + h > o[1])) return;
        obs.push([x, y, w, r.id, r.x, r.y]); s += `<g pointer-events="none"><rect class="stit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${pis * .16}"/><text x="${x + w / 2}" y="${y + h * .78}" font-size="${pis}" text-anchor="middle">${e(t)}</text></g>`;
      });
    }
    if (tisk && m.typ === 'sad' && ui.vzdal) s += vzdalenosti(p.rostliny, null, mer, obs);
    if (vyber && m.typ === 'sad') { ui.mer = mer; s += `<g id="vzdal" pointer-events="none">${ui.vzdal ? vzdalenosti(p.rostliny, ui.vybrana, mer, obs) : ''}</g>`; }
  }
  const [sx, sy, su] = { nahore: [W / 2, -ok * .85, 0], dole: [W / 2, H + ok * .95, 180], vlevo: [-ok * .9, H / 2, -90], vpravo: [W + ok * .9, H / 2, 90] }[m.sever] || [W / 2, -ok * .85, 0];
  s += `<g transform="translate(${sx} ${sy})"><path d="M0 ${-ok * .5}L${ok * .3} ${ok * .35}L0 ${ok * .12}L${-ok * .3} ${ok * .35}Z" fill="#1c2a20" transform="rotate(${su + (m.severUhel || 0)})"/><text x="${ok * .55}" y="${pis * .3}" font-size="${pis * 1.05}">sever</text></g>`;
  if (!nad) {
    const naKraji = m.sever === 'dole' ? -ok * .7 : H + ok * 1.15;
    s += `<text x="${W / 2}" y="${naKraji}" font-size="${pis * 1.05}" text-anchor="middle">${c(W / 100)} m</text><text transform="translate(${m.sever === 'vpravo' ? -ok * .7 : W + ok * .95} ${H / 2}) rotate(-90)" font-size="${pis * 1.05}" text-anchor="middle">${c(H / 100)} m</text>`;
  }
  return `<svg class="plan" viewBox="${vb.map(x => x.toFixed(1)).join(' ')}" ${velikost ? `width="${velikost}" height="${velikost * vb[3] / vb[2]}"` : ''} role="img" aria-label="Plánek: ${e(m.nazev)}">${s}</svg>`;
}
const cesta = o => o.length ? 'M' + o.map(p => p.map(x => Math.round(x * 10) / 10).join(' ')).join('L') + 'Z' : '';
// kóty v návodu: čára s koncovkami a popisek tam, kde nic nezakrývá
function koty(K, pis, mer, W, H) {
  const obs = [], t = 1.6 / mer * (mer === 1 ? 2 : 1), f = pis * 1.1;
  return K.map((k, i) => {
    const d = Math.hypot(k.x2 - k.x1, k.y2 - k.y1) || 1, nx = -(k.y2 - k.y1) / d, ny = (k.x2 - k.x1) / d, u = f * .35, w = k.text.length * f * .46 + f * .6, h = f * 1.1, mx = (k.x1 + k.x2) / 2, my = (k.y1 + k.y2) / 2;
    const mista = [1, 1.8, 2.6, 3.6].flatMap(q => [[0, -q], [0, q], [q, 0], [-q, 0], [q, q], [-q, q]]).map(([a, b]) => [mx + a * (w / 2 + f * .3) - w / 2, my + b * f - h / 2]);
    const [x, y] = mista.find(([x, y]) => x > -f && y > -f && x + w < W + f && y + h < H + f && !obs.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + h && y + h > o[1])) || mista[0]; obs.push([x, y, w]);
    return `<g class="kota" style="animation-delay:${k.okraj ? 100 : 900 + i * 100}ms" pointer-events="none"><path d="M${k.x1} ${k.y1}L${k.x2} ${k.y2}" stroke="#fff" stroke-width="${t * 2.6}"/><path d="M${k.x1} ${k.y1}L${k.x2} ${k.y2}M${k.x1 - nx * u} ${k.y1 - ny * u}l${nx * u * 2} ${ny * u * 2}M${k.x2 - nx * u} ${k.y2 - ny * u}l${nx * u * 2} ${ny * u * 2}" stroke="#a3195b" stroke-width="${t}" ${k.okraj ? `stroke-dasharray="${t * 3} ${t * 2}"` : ''}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f * .16}" fill="#a3195b"/><text x="${x + w / 2}" y="${y + h * .78}" font-size="${f}" text-anchor="middle" style="fill:#fff">${k.text}</text></g>`;
  }).join('');
}
function sirkaPlanku(m, sirka) {
  const { W, H } = plochy(m), o = Math.max(16, Math.max(W, H) * .045), pomer = (H + (m.typ === 'nadoby' ? o * 1.6 + 46 : o * 3.4)) / (W + o * 3.2);
  const vyska = Math.max(320, innerHeight * (innerWidth < 700 ? .6 : .74));
  return Math.max(200, Math.min(sirka, vyska / pomer)) * ui.zvetseni;
}

// ---------- stránky ----------
const STRANKY = { domu: 'Přehled', nakup: 'Nákup', planek: 'Plánek', tyden: 'Tento týden', kalendar: 'Kalendář', denik: 'Deník', rostliny: 'Rostliny' };
const stranka = () => { const h = location.hash.slice(1); return h === 'navrh' ? st.rozpracovano ? h : 'domu' : STRANKY[h] ? h : 'domu'; };
// rozdělaný průvodce, jen když je zrovna otevřený
const pr = () => stranka() === 'navrh' ? st.rozpracovano : null;
function jdi(s) { if (location.hash === '#' + s) prejdi(); else location.hash = s; }
// Kudy se sem přišlo. Přehled je začátek, tam cesta končí.
const ted = () => ({ s: stranka(), id: misto()?.id }), stejne = (a, b) => !!a && a.s === b.s && a.id === b.id;
let odkud = [], byl = null, couva = false;
function zapisCestu() {
  const n = ted();
  if (n.s === 'domu') odkud = []; else if (!couva && byl && !stejne(byl, n)) { if (stejne(odkud.at(-1), n)) odkud.pop(); else if (byl.s !== 'navrh' && byl.s !== 'domu') odkud.push(byl); }
  byl = n; couva = false;
}
function prejdi() { zapisCestu(); zavri(); if (pr()?.krok === 4 && !ui.navrhy) spocitej(); else vykresli(true); }

function vykresli(naZacatek) {
  scena?.zrus(); scena = null; if (naZacatek && $('#zprava button')) $('#zprava').textContent = '';
  const s = stranka(), m = misto(), r = pr(), domu = s === 'domu';
  document.body.classList.toggle('s-pruvodcem', !!r);
  const cela = domu || s === 'nakup'; // stránky pro celou zahradu, ne pro jedno místo
  $('#mista').innerHTML = `<button data-a="domu" aria-current="${cela}">Přehled</button>` + st.mista.map(x => `<button data-a="misto" data-id="${e(x.id)}" aria-current="${!r && !cela && x.id === m?.id}">${e(x.nazev)}</button>`).join('') + `<button class="nove" data-a="nove">+ Přidat místo</button>`;
  $('#menu').innerHTML = r ? '' : Object.entries(STRANKY).filter(([k]) => cela ? ['domu', 'nakup', 'denik', 'rostliny'].includes(k) : !['domu', 'nakup'].includes(k)).map(([k, n]) => `<a href="#${k}" ${k === s ? 'aria-current="page"' : ''}>${innerWidth < 700 && k === 'tyden' ? 'Týden' : n}</a>`).join('');
  list.innerHTML = r ? pruvodce(r) : (domu ? '' : '<button class="zpet-str" data-a="zpet-stranka"><span aria-hidden="true">‹</span> Zpět</button>') + ( !m && !['rostliny', 'denik', 'domu', 'nakup'].includes(s) ? prazdno() : { domu: strDomu, nakup: strNakup, planek: strPlanek, tyden: strTyden, kalendar: strKalendar, denik: strDenik, rostliny: strRostliny }[s](m));
  const rada_ = $('.roky'), zvoleny = rada_?.querySelector('[data-a=rok][aria-pressed=true]'); if (zvoleny) rada_.scrollLeft = zvoleny.offsetLeft - rada_.offsetLeft - (rada_.clientWidth - zvoleny.offsetWidth) / 2;
  if (r?.krok === 1) obnovEditor();
  if (!r && s === 'planek' && m?.plan) kresliPlanek();
  if (!r && s === 'tyden' && m) nactiPocasi(m);
  if (domu) nactiVystrahy();
  if (naZacatek) { scrollTo(0, 0); list.focus({ preventScroll: true }); }
}
// plán, který platí teď: běžící sezóna, jinak ten otevřený
const nynejsi = m => { const rok = new Date().getFullYear(); return [sezona(), rok].map(r => planRoku(m, r)).find(p => p?.rostliny.length) || planRoku(m, sezona()) || m.plan; };
// Ikona na ploše: na úvodu jen když ji prohlížeč umí přidat jedním klepnutím, návod je v okně Účet a záloha
const listaPlochy = () => plocha.jde && !plocha.odmitnuto ? '<div class="pozn dobre radek mezi"><p>Dej si zápisník na plochu. Otevře se jako aplikace a půjde i bez internetu.</p><div class="radek"><button data-a="na-plochu">Přidat na plochu</button><button class="tise" data-a="plocha-ne">Teď ne</button></div></div>' : '';
const oknoPlochy = () => !plocha.umi ? '' : `<div class="skupina"><h3>Na ploše a bez internetu</h3><p>${plocha.pripraveno ? 'Zápisník je v tomhle zařízení uložený a otevře se i bez internetu. Jen počasí a katastr potřebují připojení.' : 'Zápisník se do zařízení právě ukládá. Potom půjde otevřít i bez internetu.'}</p>${plocha.nainstalovano ? '' : plocha.jde ? '<button data-a="na-plochu">Přidat na plochu</button>' : `<p class="male">${plocha.ios ? 'Na plochu ho přidáš v Safari: ťukni na Sdílet a pak na Přidat na plochu. Aplikace na ploše má vlastní zápisník, plány do ní přenes zálohou.' : 'Na plochu ho přidáš v nabídce prohlížeče: Přidat na plochu nebo Nainstalovat aplikaci.'}</p>`}</div>`;
function strDomu() {
  const dnes = iso(new Date()), r = st.rozpracovano, jenUkazka = st.mista.every(m => m.ukazka);
  const karta = m => {
    const p = nynejsi(m), let_ = rokyMista(m), t = p && tyden(m), n = t ? t.jednou.concat(t.zmeskane).filter(u => !m.hotovo?.[u.klic]).length : 0, d = t?.dalsi[0], ks = p ? p.rostliny.length : 0;
    return `<button class="misto-k" data-a="misto" data-id="${e(m.id)}">${planek(pohledRoku(m, p.rok), p, { stitky: false })}<span><b>${e(m.nazev)}</b><span class="male">${TYPY[m.typ]}${m.typ === 'nadoby' ? '' : `, ${c(m.w / 100)} × ${c(m.h / 100)} m`}${let_.length > 1 ? `, plány ${let_[0]} až ${let_.at(-1)}` : ''}</span>
<span>${!p ? 'Zatím bez plánu' : !ks ? 'Prázdné, čeká na rostliny' : n ? `Tento týden: ${mn(n, 'úkol', 'úkoly', 'úkolů')}` : d ? `${DRUHY[d.typ]} (${e(male(R[d.id].n))}) od ${datum(d.od)}` : 'Tento týden nic'}</span></span></button>`;
  };
  const vse = st.mista.filter(m => m.plan && !m.ukazka).flatMap(m => { const t = tyden(m); return [...t.zmeskane, ...t.jednou].filter(u => !m.hotovo?.[u.klic]).map(u => ({ u, m, po: u.do < dnes })); });
  return `<div class="radek mezi"><div><h2>Moje zahrada</h2><p>${jenUkazka ? 'Zadej rozměry záhonu, skleníku nebo sadu, vyber rostliny a zápisník poradí, kam a kdy je zasadit.' : 'Vyber, které místo chceš otevřít.'}</p></div>${st.mista.length ? `<button class="hlavni" data-a="nove">Přidat ${jenUkazka ? 'první ' : ''}místo</button>` : ''}</div>
${r ? `<div class="pozn radek mezi"><p>Máš rozdělaný návrh: <b>${e(r.misto.nazev || TYPY[r.misto.typ])}</b></p><div class="radek"><button data-a="pokracovat">Pokračovat</button><button class="tise" data-a="zahodit">Zahodit</button></div></div>` : ''}
${st.mista.length ? `<div class="mista-k">${st.mista.map(karta).join('')}</div>` : prazdno()}
<div id="vystrahy"></div>
${vse.length ? `<div><h3>Co udělat tento týden</h3><ul>${vse.slice(0, 8).map(({ u, m, po }) => ukolRadek(u, m, po, m.nazev)).join('')}</ul>${vse.length > 8 ? `<p class="male">A ještě ${vse.length - 8}, najdeš je u jednotlivých míst.</p>` : ''}</div>` : ''}<div id="plocha">${jenUkazka ? '' : listaPlochy()}</div>`;
}
const ukolRadek = (u, m, po, kde) => { const h = m.hotovo?.[u.klic], id = e(`u-${m.id}-${u.klic}`); return `<li class="ukol ${h ? 'hot' : ''}"><input type="checkbox" id="${id}" data-ukol="${e(u.klic)}" data-misto="${e(m.id)}" ${h ? 'checked' : ''}>${obrazek(u.id)}<div><label for="${id}"><span class="typ">${DRUHY[u.typ]}.</span> ${e(u.text)}</label><span class="male">${kde ? e(kde) + ', ' : ''}${po ? 'mělo být do ' + datum(u.do) : rozmezi(u.od, u.do)}</span> <button class="tise" data-a="detail" data-id="${u.id}" data-rok="${u.klic.split(':')[0]}">postup</button></div></li>`; };
const prazdno = () => `<h2>Zatím tu není žádné místo</h2><p>Přidej záhon, skleník, květináče nebo sad a vyber, co chceš pěstovat. Zápisník poradí, kam co dát a kdy to zasít.</p><button class="hlavni" data-a="nove">Přidat první místo</button>`;
const pruhUkazky = m => m?.ukazka ? `<div class="pozn dobre radek mezi"><p>Tohle je ukázka, klidně si v ní vyzkoušej cokoli.</p><button class="hlavni" data-a="nove">Založit vlastní místo</button></div>` : '';

function strPlanek(m) {
  if (ui.roky) return strRoky(m);
  const sazet = m.plan.rostliny.length ? '<button class="hlavni" data-a="navod">Jak to zasadit</button>' : '';
  return `${pruhUkazky(m)}
<div class="radek mezi"><div><h2>${e(m.nazev)}</h2><p class="male">${TYPY[m.typ]}, ${e(m.plan.nazev)}</p></div>
<div class="prepinac" role="group" aria-label="Pohled"><button data-a="pohled" data-v="2" aria-pressed="${!ui.tri}">Shora</button><button data-a="pohled" data-v="3" aria-pressed="${ui.tri}">Ve 3D</button></div></div>
${ui.navod ? '' : listaRoku(m)}
<div class="stul"><div>
${ui.navod ? navodPlatno() : ui.tri ? `<div class="platno tri" id="tri"><p style="padding:20px">Připravuju prostorový pohled…</p></div><div class="cas"><label for="mesic">Jak to bude vypadat: <b id="mesic-n">${MESICE[ui.mesic]}</b></label><input type="range" id="mesic" min="2" max="10" value="${ui.mesic}"></div><div class="radek smer"><button data-a="stred">Na střed</button><span class="male">${matchMedia('(pointer:coarse)').matches ? 'Jedním prstem otáčíš, dvěma posouváš a přibližuješ.' : 'Levým tlačítkem myši posouváš, pravým otáčíš, kolečkem přibližuješ.'} Slunce svítí z jihu.</span></div>${vzdalTlac(m)}${sazet}`
    : `<div class="platno" id="platno" tabindex="0" aria-label="Plánek. Vybranou rostlinu posuneš šipkami."></div>
<div class="radek" style="margin-top:12px">${sazet}${sazet ? '<button data-a="tisk">Vytisknout</button>' : ''}<button data-a="zpet" ${ui.zpet.length ? '' : 'disabled'}>Vrátit změnu</button><button data-a="vpred" ${ui.vpred.length ? '' : 'disabled'}>Znovu</button><button data-a="pridat">Přidat rostlinu</button><button data-a="odebrat-vse" id="vse">Odebrat všechno</button><span class="dvojice"><button data-a="zoom" data-k="1.35" aria-label="Zvětšit plánek">+</button><button data-a="zoom" data-k="0.74" aria-label="Zmenšit plánek">−</button></span><button class="tise" data-a="planovat">Navrhnout znovu</button></div>
${m.typ === 'nadoby' ? '' : `<div class="radek smer"><span>${m.typ === 'sad' ? 'Řady' : 'Pěšinky a řádky'}:</span>${smery(m, 'smer')}</div>${vzdalTlac(m)}<div id="chodniky">${chodnikyHtml(m)}</div>`}`}
</div><aside class="bok" id="bok"></aside><div id="pod"></div></div>
<details ${ui.navod ? 'hidden' : ''}><summary>Další možnosti</summary><div class="radek">${rokyMista(m).length > 1 ? `<button data-a="smazat-rok">Smazat rok ${m.plan.rok}</button>` : ''}<button data-a="smazat-misto">Smazat celé místo</button></div></details>`;
}
const vzdalTlac = m => m.typ === 'sad' && m.plan.rostliny.filter(r => R[r.id].kat === 'strom').length > 1 ? `<div class="radek smer"><button data-a="vzdal" aria-pressed="${ui.vzdal}">Vzdálenosti mezi stromy</button><span class="male">V metrech od kmene ke kmeni. Klepni na strom a uvidíš jen jeho.</span></div>` : '';
// ---------- tisk ----------
// List A4 na výšku: plánek a pod ním tabulka. Tmavá hlína se zesvětlí, ať se šetří barva.
function listTisku(m) {
  const p = m.plan, k = pocty(p.rostliny), nad = m.typ === 'nadoby', navod = new Map(kroky(m, p).filter(x => x.id).map(x => [x.id, new Map(x.udaje)]));
  const { W, H } = plochy(m), o = Math.max(16, Math.max(W, H) * .045), pomer = (H + (nad ? o * 1.6 + 46 : o * 3.4)) / (W + o * 3.2), naBok = pomer > 1.7, hodne = Object.keys(k).length > 8, mist = hodne ? 390 : 500; // úzký dlouhý záhon se otočí naležato
  const sirka = naBok ? Math.min(mist, 700 / pomer) : Math.min(700, mist / pomer), vyska = sirka * pomer;
  const svg = planek(m, p, { velikost: Math.round(sirka), tisk: true }).replaceAll(HLINA, '#e3d3bb').replaceAll('#a9c97f', '#e6f0d6');
  const kdy = t => t.stoji ? 'už tu roste' : [t.doma && `výsev doma ${rozmezi(...t.doma)}`, t.ven && `výsev ven ${rozmezi(...t.ven)}`, t.sazba && `výsadba ${rozmezi(...t.sazba)}`].filter(Boolean).join('<br>');
  const radky = Object.keys(k).map(id => ({ id, t: terminy(id, m, p.rok, p.zalozeno) })).sort((a, b) => zacatek(a.t, p.rok).localeCompare(zacatek(b.t, p.rok))).map(({ id, t }) => {
    const u = navod.get(id) || new Map(), r = R[id], cm = x => `${String(x).replace('.', ',')} cm`, konec = t.sklizen || t.kvet;
    const kam = nad ? u.get('Nádoby') || u.get('Nádoba') || '' : [u.get('V řádku') && `${u.get('V řádku')} v řádku`, u.get('Mezi řádky') && `${u.get('Mezi řádky')} mezi řádky`].filter(Boolean).join('<br>');
    return `<tr><td class="ob">${obrazek(id)}</td><th scope="row">${e(r.n)}<br><span>${c(k[id])} ks</span></th><td>${kdy(t)}</td><td>${kam}</td><td>${(t.doma || t.ven || r.hlizy) && r.hloubka ? cm(r.hloubka) : ''}</td><td>${konec ? `${t.sklizen ? '' : 'kvete '}${rozmezi(...konec)}${t.prvni > p.rok ? `, poprvé ${t.prvni}` : ''}` : ''}</td></tr>`;
  }).join('');
  return `<h1>${e(m.nazev)} ${p.rok}</h1><p>${TYPY[m.typ]}${nad ? '' : `, ${c(m.w / 100)} × ${c(m.h / 100)} m`}${m.obec ? `, ${e(m.obec)}` : ''}${m.vyska ? `, ${c(m.vyska)} m n. m.` : ''}</p>
<div class="tisk-plan" style="width:${naBok ? vyska : sirka}px;height:${naBok ? sirka : vyska}px"><div${naBok ? ` style="transform:rotate(-90deg) translateX(-100%);transform-origin:0 0;width:${sirka}px"` : ''}>${svg}</div></div>
<table${hodne ? ' class="huste"' : ''}><thead><tr><th colspan="2">Rostlina</th><th>Kdy</th><th>${nad ? 'Nádoba' : 'Rozestup'}</th><th>Hloubka</th><th>Sklizeň</th></tr></thead><tbody>${radky}</tbody></table><p class="tisk-pozn">Poznámky:</p>`;
}
// Funguje i přes nabídku prohlížeče. Ostatní stránky se tisknou tak, jak jsou.
addEventListener('beforeprint', () => { const m = misto(), jde = stranka() === 'planek' && !ui.roky && m?.plan?.rostliny.length; document.body.classList.toggle('s-tiskem', !!jde); $('#tisk').innerHTML = jde ? listTisku(m) : ''; });

// ---------- roky ----------
const volnyRok = (m, k) => { let r = m.plan.rok + k; while (planRoku(m, r)) r += k; return r; }; // nejbližší rok, který ještě nemá plán
const listaRoku = m => { const a = volnyRok(m, -1), b = volnyRok(m, 1), R_ = rokyMista(m); return `<div class="roky" role="group" aria-label="Rok"><button class="novy" data-a="novy-rok" data-k="-1" aria-label="Přidat dřívější rok ${a}">+ ${a}</button>${R_.map(r => `<button data-a="rok" data-rok="${r}" aria-pressed="${!ui.roky && r === m.plan.rok}">${r}</button>`).join('')}<button class="novy" data-a="novy-rok" data-k="1" aria-label="Přidat další rok ${b}">+ ${b}</button>${R_.length > 1 && stranka() === 'planek' ? `<button class="tise" data-a="roky" aria-pressed="${!!ui.roky}">Všechny roky</button>` : ''}</div>`; };
function strRoky(m) {
  return `${pruhUkazky(m)}<div><h2>${e(m.nazev)}</h2><p class="male">Jak se místo mění rok po roce. Klepnutím rok otevřeš.</p></div>${listaRoku(m)}<div class="mista-k">${rokyMista(m).map(rok => { const x = pohledRoku(m, rok), k = Object.entries(pocty(jednolete(x.plan))).sort((a, b) => b[1] - a[1]), t = new Set(x.plan.rostliny.filter(r => R[r.id].trvalka).map(r => r.id)).size;
    return `<button class="misto-k" data-a="rok" data-rok="${rok}">${planek(x, x.plan, { stitky: false })}<span><b>${rok}</b><span>${k.length ? e(k.slice(0, 5).map(([id]) => male(kratce(id))).join(', ')) + (k.length > 5 ? ` a ještě ${k.length - 5}` : '') : t ? '' : 'Zatím prázdné'}</span>${t ? `<span class="male">${mn(t, 'trvalka nebo strom', 'trvalky a stromy', 'trvalek a stromů')}</span>` : ''}</span></button>`; }).join('')}</div>`;
}
// obrázky posledních let přímo u plánování; v průvodci se na ně neklepe, aby se neztratil rozdělaný návrh
function minule(m, rok, klik) {
  const R_ = rokyMista(m).filter(r => r < rok && planRoku(m, r).rostliny.length).slice(-3).reverse(); if (!R_.length) return '';
  return `<div class="minule"><h3>Co tu rostlo dřív</h3><div class="mista-k">${R_.map(r => { const x = pohledRoku(m, r), k = Object.keys(pocty(x.plan.rostliny)).map(id => male(kratce(id))), t = klik ? 'button' : 'div'; return `<${t} class="misto-k" ${klik ? `data-a="rok" data-rok="${r}"` : ''}>${planek(x, x.plan, { stitky: false })}<span><b>${r}</b><span>${e(k.join(', '))}</span></span></${t}>`; }).join('')}</div></div>`;
}
const naMisto = () => { zapomen(); Object.assign(ui, { zvetseni: 1, tri: false, roky: false }); };
const zapomen = () => Object.assign(ui, { navod: null, vybrana: null, druh: null, zpet: [], vpred: [] });
function novyRok(jak, k, kolik = 1) {
  const m = misto(), prvni = volnyRok(m, k), z = zdroj(m, prvni), pred = kopie(m); zavri(); let i = 0;
  const vrat = () => { st.mista[st.mista.indexOf(m)] = pred; zapomen(); ui.roky = false; zmena(); vykresli(); };
  const dalsi = () => {
    if (misto() !== m) return; const rok = volnyRok(m, k);
    ({ stridat: pridejVystridany, stejne: pridejStejny, nacisto: pridejPrazdny })[jak](m, rok);
    if (++i < kolik) { prepni(m, rok); zprava(`Skládám rok ${rok + 1}…`); setTimeout(dalsi, 30); return; }
    prepni(m, prvni); zapomen(); ui.roky = kolik > 1; zmena(); if (stranka() === 'planek') vykresli(true); else jdi('planek');
    const a = pocty(jednolete(z)), b = pocty(jednolete(m.plan)), chybi = Object.keys(a).filter(id => (b[id] || 0) < a[id]).map(id => male(R[id].n)), st_ = kontrola(m, m.plan).filter(q => q.druh === 'stridani').length;
    zprava(kolik > 1 ? `Přidáno: roky ${prvni} až ${rok}.` : jak === 'stridat' ? `Rok ${prvni} je připravený. ${chybi.length ? `Míň se vešlo: ${chybi.join(', ')}.` : st_ ? 'Všechno se vystřídat nepodařilo, podívej se na upozornění u plánku.' : 'Nic neroste po své čeledi.'}` : `Rok ${prvni} je přidaný.`, ['Vrátit', vrat]);
  };
  if (jak === 'stridat') { zprava(`Skládám rok ${prvni}…`); setTimeout(dalsi, 30); } else dalsi();
}
const navodPlatno = () => `${ui.tri ? '<div class="platno tri" id="tri"><p style="padding:20px">Připravuju prostorový pohled…</p></div>' : '<div class="platno" id="platno"></div>'}
<div class="radek mezi prehravac"><button data-a="navod-krok" data-k="-1" id="nav-zpet">Předchozí</button><button class="tise" data-a="navod-hraj" id="nav-hraj"></button><button class="hlavni" data-a="navod-krok" data-k="1" id="nav-dal"></button></div>`;
let casN = 0;
function kresliNavod(znovu) {
  const m = misto(), K = kroky(m, m.plan), n = ui.navod; clearTimeout(casN); if (!K.length) { ui.navod = null; vykresli(); return; }
  n.k = Math.min(n.k, K.length - 1); const k = K[n.k], pozdeji = new Set(K.slice(n.k + 1).flatMap(x => x.idx)), videt = new Set(m.plan.rostliny.map((_, i) => i).filter(i => !pozdeji.has(i)));
  const krok = Math.min(260, 2600 / Math.max(1, k.idx.length)), nove = new Map(k.idx.map((i, p) => [i, 350 + p * krok]));
  $('#bok').innerHTML = `<div class="karticka"><p class="male" role="status">Krok ${n.k + 1} z ${K.length}</p><div class="radek" style="flex-wrap:nowrap">${k.id ? obrazek(k.id) : ''}<h3>${e(k.nazev)}</h3></div><dl class="fakta">${k.udaje.map(([a, b]) => `<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl><p>${e(k.rada)}</p>${k.id ? `<button class="tise" data-a="detail" data-id="${k.id}">Celý postup</button>` : ''}</div>
<ol class="poradi">${K.map((x, i) => `<li><button data-a="navod-na" data-i="${i}" ${i === n.k ? 'aria-current="step"' : ''}><span>${i + 1}. ${e(x.nazev)}</span>${x.od ? `<span class="male">${datum(x.od)}</span>` : ''}</button></li>`).join('')}</ol><button class="tise" data-a="navod-konec">Ukončit návod</button>`;
  $('#pod').innerHTML = ''; $('#nav-zpet').disabled = !n.k; $('#nav-hraj').textContent = n.hraje ? 'Zastavit' : 'Přehrát vše'; $('#nav-dal').textContent = n.k === K.length - 1 ? 'Hotovo' : 'Další krok';
  if (n.hraje) casN = setTimeout(() => { if (!ui.navod?.hraje || stranka() !== 'planek') return; if (n.k < K.length - 1) n.k++; else n.hraje = false; kresliNavod(n.hraje); }, 6500);
  const stav = { videt, nove, koty: k.koty, animace: znovu && !matchMedia('(prefers-reduced-motion:reduce)').matches };
  if (ui.tri) { if (scena) scena.sazej(stav); else nactiScenu(m, stav); return; }
  const el = $('#platno'); el.innerHTML = planek(m, m.plan, { velikost: sirkaPlanku(m, el.clientWidth), stitky: false, navod: stav }); if (!stav.animace) el.querySelectorAll('.roste,.kota').forEach(x => { x.style.animation = 'none'; });
}
function nactiScenu(m, stav) {
  const el = $('#tri'); if (scena || !el) return;
  import('./view3d.js').then(v => v.pohled3d(el, m, m.plan, ui.mesic, stav)).then(x => { if (!el.isConnected) { x.zrus(); return; } scena = x; if (!ui.navod) x.vzdal(ui.vzdal); if (ui.navod && stav) kresliNavod(true); })
    .catch(() => { if (el.isConnected) el.innerHTML = '<p style="padding:20px">Prostorový pohled se tady nepodařilo spustit. Pohled shora funguje dál.</p>'; });
}
const SMERY = [['', 'automaticky'], ['vodorovne', 'vodorovně'], ['svisle', 'svisle']];
const ikonaSmeru = k => k ? `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${k === 'svisle' ? 'M4 2V18M10 2V18M16 2V18' : 'M2 4H18M2 10H18M2 16H18'}" stroke="currentColor" stroke-width="3"/></svg>` : '';
const smery = (m, akce) => `<div class="stitky">${SMERY.map(([k, n]) => `<button data-a="${akce}" data-pole="smer" data-v="${k}" aria-pressed="${(m.smer || '') === k}">${ikonaSmeru(k)}${n}</button>`).join('')}</div>`;
// širší cesty přes celé místo, přidávají se ručně
const chodnikyHtml = m => { const pol = (i, co, n, h, j) => `<label>${n} <input type="number" inputmode="decimal" step="any" min="0" id="ch-${i}-${co}" data-chod="${i}" data-co="${co}" value="${h}"> ${j}</label>`, sad = m.typ === 'sad';
  return `<div class="radek smer"><span>Chodníky:</span><div class="stitky">${SMERY.slice(1).map(([k]) => `<button data-a="chodnik" data-v="${k}">${ikonaSmeru(k).replace(k === 'svisle' ? 'M4 2V18M10 2V18M16 2V18' : 'M2 4H18M2 10H18M2 16H18', k === 'svisle' ? 'M10 1V19' : 'M1 10H19').replace('width="3"', 'width="6"')}+ ${k === 'svisle' ? 'svislý' : 'vodorovný'}</button>`).join('')}</div></div>${chodniky(m).map((q, i) => `<div class="radek chodnik-r"><b>${q.smer === 'svisle' ? 'Svislý' : 'Vodorovný'}</b>${pol(i, 'sirka', 'šířka', Math.round(q.sirka), 'cm')}${pol(i, 'od', q.smer === 'svisle' ? 'od levého kraje' : 'od horního kraje', sad ? q.od / 100 : q.od, sad ? 'm' : 'cm')}<button class="tise" data-a="chodnik-pryc" data-i="${i}">Odebrat</button></div>`).join('')}`; };
const krokPosunu = m => m.typ === 'sad' ? 25 : 5;
const delka = x => x >= 200 ? c(x / 100) + ' m' : c(x) + ' cm';
const roz = (p, m) => { const x = mira(p, m); return x.r >= 200 || x.b >= 200 ? `${c(x.r / 100)} × ${c(x.b / 100)} m` : `${c(x.r)} × ${c(x.b)} cm`; };
function bok(m) {
  const p = m.plan, r = ui.tri ? null : p.rostliny[ui.vybrana], K = krokPosunu(m), druhu = r ? p.rostliny.filter(x => x.id === r.id).length : 0;
  if (!p.rostliny.length) return '';
  const blizko = r && m.typ === 'sad' && R[r.id].kat !== 'bylina' ? rozestupy(p.rostliny, ui.vybrana) : [];
  const var_ = kontrola(m, p);
  const zadost = r ? `<div class="karticka"><div class="radek" style="flex-wrap:nowrap">${obrazek(r.id)}<div><h3>${e(R[r.id].n)}</h3><p class="male">${R[r.id].per > 1 ? `kousek řádku, ${R[r.id].per} ks` : `potřebuje ${roz(R[r.id], m)}`}</p></div></div>${blizko.length ? `<p class="male" style="margin-top:8px">Od kmene ke kmeni: ${blizko.slice(0, 6).map(k => `${e(male(kratce(p.rostliny[k.i === ui.vybrana ? k.j : k.i].id)))} ${metry(k.d)} m`).join(', ')}</p>` : ''}
<div class="radek" style="margin-top:12px;align-items:flex-end"><div class="krizek" role="group" aria-label="Posunout o ${K} cm"><span></span><button data-a="posun" data-y="${-K}" aria-label="Nahoru">↑</button><span></span><button data-a="posun" data-x="${-K}" aria-label="Doleva">←</button><button data-a="posun" data-y="${K}" aria-label="Dolů">↓</button><button data-a="posun" data-x="${K}" aria-label="Doprava">→</button></div>
<div style="display:grid;gap:6px"><button data-a="detail" data-id="${r.id}">Jak ji pěstovat</button>${m.typ !== 'nadoby' && r.w !== r.h ? '<button data-a="otocit">Otočit</button>' : ''}<button data-a="odebrat">Odebrat</button>${druhu > 1 ? `<button data-a="odebrat-druh" data-id="${r.id}">Odebrat celý druh</button>` : ''}</div></div>${R[r.id].trvalka ? `<div class="pole" style="margin-top:12px"><label for="r-rok">Rok výsadby</label><input type="number" inputmode="numeric" id="r-rok" min="1950" max="${p.rok}" value="${r.rok ?? p.rok}"><span class="male">Co už tu rostlo dřív, při novém návrhu zůstane na místě.</span></div>` : ''}</div>` : ui.tri ? '' : `<p class="male">Klepni na rostlinu, nebo ji rovnou přetáhni jinam.</p>`;
  return zadost + (var_.length ? `<div><h3>Na co si dát pozor</h3><ul class="varovani">${var_.slice(0, 8).map(v => `<li class="v${v.vaha}">${e(v.text)}</li>`).join('')}</ul>${var_.length > 8 ? `<p class="male">A ještě ${var_.length - 8} dalších.</p>` : ''}</div>` : `<p class="pozn dobre">Všechno sedí: rozestupy, světlo i sousedé.</p>`);
}
function podPlankem(m) {
  const p = m.plan, k = pocty(p.rostliny);
  const drive = minule(m, p.rok, true);
  if (!p.rostliny.length) return drive + `<div class="pozn dobre"><p>Tady zatím nic neroste. Přidej rostliny po jedné, nebo si nech navrhnout celé osázení.</p><button class="hlavni" style="margin-top:10px" data-a="planovat">Navrhnout výsadbu</button></div>`;
  return `<div><h3>Co tu roste</h3><ul class="legenda">${Object.entries(k).sort((a, b) => R[a[0]].n.localeCompare(R[b[0]].n, 'cs')).map(([id, n]) => `<li><button data-a="druh" data-id="${id}" aria-pressed="${ui.druh === id}">${obrazek(id)}<span>${e(R[id].n)}</span><b>${n} ks</b></button><button class="tise" data-a="odebrat-druh" data-id="${id}" aria-label="Odebrat celý druh: ${e(R[id].n)}">Odebrat</button></li>`).join('')}</ul></div>`
    + drive + (p.naslednost?.some(x => k[x.hlavni]) ? `<div><h3>Kam se vejde další plodina</h3><ul class="odrazky">${p.naslednost.filter(x => k[x.hlavni]).map(x => `<li>${x.kdy === 'pred' ? `Než zasadíš ${e(vePadu(x.hlavni))}, stihne tam vyrůst ${e(male(R[x.id].n))}` : `Po sklizni (${e(male(R[x.hlavni].n))}) tam zasej ${e(vePadu(x.id))}`}.</li>`).join('')}</ul></div>` : '');
}
// 4. pád tam, kde se liší od prvního
const PAD4 = { paprika: 'papriku', okurka: 'okurku', okurka_nak: 'okurku nakládačku', cuketa: 'cuketu', dyne: 'dýni', redkvicka: 'ředkvičku', repa: 'červenou řepu', cibule: 'cibuli', bazalka: 'bazalku', brokolice: 'brokolici' };
const vePadu = id => PAD4[id] || male(R[id].n);

function kresliPlanek() {
  const m = misto(); if (!m?.plan || ui.roky) return; if (ui.navod) { kresliNavod(true); return; }
  $('#bok').innerHTML = bok(m); $('#pod').innerHTML = podPlankem(m);
  if (ui.tri) {
    nactiScenu(m); return;
  }
  const el = $('#platno'), x = el.scrollLeft, y = el.scrollTop;
  el.innerHTML = planek(m, m.plan, { velikost: sirkaPlanku(m, el.clientWidth), vyber: true }); el.scrollLeft = x; el.scrollTop = y;
  const [z, v] = ['zpet', 'vpred'].map(a => $(`[data-a=${a}]`)); if (z) { z.disabled = !ui.zpet.length; v.disabled = !ui.vpred.length; $('#vse').disabled = !m.plan.rostliny.length; }
}
// krok zpět si pamatuje i směr cest, jinak by plán po vrácení neseděl na záhon
const snimek = m => kopie({ plan: m.plan, smer: m.smer || '', chodniky: m.chodniky || [] });
const nahraj = (m, s) => { m.plan = s.plan; m.smer = s.smer; m.chodniky = s.chodniky; ui.vybrana = null; zmena(); if (stranka() === 'planek' && $('#platno')) vykresli(); };
const kopie = x => JSON.parse(JSON.stringify(x));
function uprav(f) { const m = misto(); ui.zpet.push(snimek(m)); if (ui.zpet.length > 60) ui.zpet.shift(); ui.vpred = []; const stary = kopie(m.plan); f(m.plan, m); oznac(stary, m.plan); zmena(); kresliPlanek(); }

// Nákup pro celou zahradu. U každé položky se pamatuje, na kolik kusů už je koupeno.
function nakupTed() {
  const dnes = iso(new Date()), volby = st.nakup?.sazenice, mam = st.nakup?.mam || {}, roky = rokyNakupu(st.mista, dnes), vse = new Map(roky.map(r => [r, nakup(st.mista, r, volby, dnes)]));
  const rok = vse.has(ui.nakupRok) ? ui.nakupRok : roky.find(r => vse.get(r).polozky.length) ?? roky.at(-1), n = vse.get(rok) || { polozky: [], prosle: [] };
  return { roky, rok, prosle: n.prosle, polozky: n.polozky.map(x => { const k = klicNakupu(rok, x), ma = mam[k]; return { ...x, k, ma, hotovo: ma != null && ma >= x.kup }; }) };
}
const stavNakupu = n => { const z = n.polozky.filter(x => !x.hotovo); return !z.length ? 'Všechno máš nakoupené.' : `Zbývá koupit ${mn(z.length, 'položku', 'položky', 'položek')}. Nejdřív: ${male(R[z[0].id].n)}, ${kdyKoupit(z[0])}.`; };
const velke = s => s[0].toUpperCase() + s.slice(1);
const kdyKoupit = x => x.od <= iso(new Date()) ? 'potřebuješ už teď' : `do ${datum(x.od)}${x.od.slice(0, 4) === iso(new Date()).slice(0, 4) ? '' : ' ' + x.od.slice(0, 4)}`;
const kolikKoupit = x => x.typ !== 'semena' ? `${c(x.kup)} ks` : x.kup ? `asi ${mn(x.kup, 'semínko', 'semínka', 'semínek')}` : 'malý sáček';
function textNakupu() {
  const n = nakupTed(), z = n.polozky.filter(x => !x.hotovo); if (!z.length) return '';
  return `Nákupní seznam na zahradu ${n.rok}\n` + Object.entries(SKUPINY).map(([t, nazev]) => { const p = z.filter(x => x.typ === t); return p.length ? `\n${nazev}\n${p.map(x => `- ${R[x.id].n}: ${kolikKoupit(x)}, ${kdyKoupit(x)}`).join('\n')}\n` : ''; }).join('');
}
function strNakup() {
  const n = nakupTed(), vic = st.mista.filter(m => !m.ukazka).length > 1;
  const radek = x => { const id = e('n-' + x.k); return `<li class="ukol ${x.hotovo ? 'hot' : ''}"><input type="checkbox" id="${id}" data-nakup="${e(x.k)}" data-kup="${x.kup}" ${x.hotovo ? 'checked' : ''}>${obrazek(x.id)}<div><label for="${id}"><b>${e(R[x.id].n)}</b>, ${kolikKoupit(x)}</label><span class="male">${velke(kdyKoupit(x))}${x.typ === 'semena' && x.ks ? `, na ${mn(x.ks, 'rostlinu', 'rostliny', 'rostlin')}` : ''}${x.navic && !x.ks ? ', na místo, které se uvolní' : ''}${vic ? `. ${e(x.kde.join(', '))}` : ''}</span>${x.ma != null && !x.hotovo ? `<span class="male mam"> Koupeno je na ${c(x.ma)}, plán se mezitím zvětšil.</span>` : ''}${x.volba ? ` <button class="tise" data-a="nakup-volba" data-k="${n.rok}:${x.id}">${x.typ === 'semena' ? 'koupím sazenice' : 'vypěstuju ze semínek'}</button>` : ''}</div></li>`; };
  const hlava = `<div class="radek mezi"><div><h2>Nákupní seznam</h2>${n.polozky.length ? `<p id="nakup-stav" role="status">${stavNakupu(n)}</p>` : ''}</div>${n.polozky.length ? '<button data-a="nakup-poslat">Poslat nebo zkopírovat</button>' : ''}</div>${n.roky.length > 1 ? `<div class="stitky" role="group" aria-label="Rok">${n.roky.map(r => `<button data-a="nakup-rok" data-v="${r}" aria-pressed="${r === n.rok}">${r}</button>`).join('')}</div>` : ''}`;
  const utekl = n.prosle.length ? `<p class="pozn">Na tohle už je v roce ${n.rok} pozdě: ${n.prosle.map(id => e(male(R[id].n))).join(', ')}.</p>` : '';
  if (!n.polozky.length) return `${hlava}<p>${n.roky.length ? `Pro rok ${n.rok} není co kupovat.` : 'Seznam se složí sám, až budeš mít první plán záhonu, skleníku nebo sadu.'}</p>${utekl}${n.roky.length ? '' : '<div><button class="hlavni" data-a="nove">Přidat místo</button></div>'}`;
  return `${hlava}${Object.entries(SKUPINY).map(([t, nazev]) => { const p = n.polozky.filter(x => x.typ === t); return p.length ? `<div><h3>${nazev}</h3><ul>${p.map(radek).join('')}</ul></div>` : ''; }).join('')}${utekl}<p class="male">U semínek je započítaná rezerva, protože všechna nevyklíčí. Je to odhad, počet v sáčku najdeš na obalu.</p>`;
}
function strTyden(m) {
  const t = tyden(m), dnes = iso(new Date()), radek = (u, po) => ukolRadek(u, m, po);
  const potom = t.dalsi.length ? `<div><h3>Co přijde potom</h3><ul>${t.dalsi.map(u => `<li class="ukol bez">${obrazek(u.id)}<div><b>${DRUHY[u.typ]}</b><br>${e(R[u.id].n)}, od ${datum(u.od)}</div></li>`).join('')}</ul></div>` : '';
  return `${pruhUkazky(m)}<div><h2>${rokyMista(m)[0] > zIso(dnes).getFullYear() && !t.jednou.length ? 'Zahrada odpočívá' : 'Co udělat tento týden'}</h2><p class="male">${e(m.nazev)}, ${rozmezi(dnes, t.konec)}</p></div>
<div class="dva"><div>
${t.zmeskane.length ? `<div><h3>Tohle už mělo být hotové</h3><ul>${t.zmeskane.map(u => radek(u, 1)).join('')}</ul></div>` : ''}
${t.jednou.length ? `<ul>${t.jednou.map(u => radek(u)).join('')}</ul>` : `<p>Tento týden není potřeba nic sít, sázet ani sklízet.${rokyMista(m)[0] > zIso(dnes).getFullYear() ? ' Je čas promyslet plán a <a href="#nakup">nakoupit semínka</a>.' : ''}</p>${potom}`}
${t.pece.length ? `<div><h3>Průběžná péče</h3><ul>${t.pece.map(u => `<li class="ukol bez">${obrazek(u.id)}<p>${e(u.text)}</p></li>`).join('')}</ul></div>` : ''}
</div><aside><div id="pocasi"></div>
${t.jednou.length ? potom : ''}</aside></div>`;
}
// Předpověď pro místo: tři hodiny platí uložená, bez spojení poslouží i starší.
const ceka = new Map();
async function pocasiPro(m) {
  const klic = [m.lat.toFixed(2), m.lon.toFixed(2), Math.round(m.vyska)].join(), dnes = iso(new Date()), u = st.pocasi?.[klic], dny = u?.dny.filter(d => d.den >= dnes) || [];
  if (dny.length && Date.now() - u.cas < 3 * 36e5) return { dny };
  if (!ceka.has(klic)) ceka.set(klic, predpoved(m).finally(() => ceka.delete(klic)));
  try {
    const nove = await ceka.get(klic); st.pocasi = { ...Object.fromEntries(Object.entries(st.pocasi || {}).filter(([, p]) => Date.now() - p.cas < 3 * 864e5)), [klic]: { cas: Date.now(), dny: nove } }; uloz(st); return { dny: nove };
  } catch (x) { if (dny.length) return { dny, stare: true }; throw x; }
}
function radaPro(m, dny) {
  const venku = [...new Set(dny.flatMap(d => vOhrozeni(m, d.den)))], jm = ids => [...new Set(ids)].map(id => male(R[id].n)), skl = m.typ === 'sklenik';
  const sazet = skl || !m.plan ? [] : tyden(m).jednou.filter(u => ['sazba', 'ven'].includes(u.typ) && R[u.id].choulostive && !m.hotovo?.[u.klic]).map(u => u.id);
  // ve skleníku bývá v noci o pár stupňů víc a vítr tam nevadí
  return rada(skl ? dny.map(d => ({ ...d, min: d.min + 3, vitr: 0 })) : dny, jm(venku.filter(id => !sazet.includes(id))), { sazet: jm(sazet), vysoke: skl ? [] : jm(venku.filter(id => R[id].v >= 100)), sklenik: skl });
}
const DNY = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
const vystraha = (v, kde) => `<p class="pozn ${v.druh === 'mraz' ? 'zle' : ['voda', 'dest'].includes(v.druh) ? 'voda' : ''}">${kde ? `<b>${e(kde)}.</b> ` : ''}${v.dny ? `<b>${v.dny.slice(0, 3).map(d => `${DNY[zIso(d).getDay()]} ${datum(d)}`).join(', ')}${v.dny.length > 3 ? ' a dál' : ''}:</b> ` : ''}${e(v.text)}</p>`;
const zdrojPocasi = '<a href="https://open-meteo.com/">Open-Meteo</a>', bezPocasi = 'Předpověď se teď nepodařilo načíst. Potřebuje připojení k internetu, zkus to prosím za chvíli.';
async function nactiPocasi(m) {
  const el = $('#pocasi'); if (!el) return;
  if (m.lat == null) { el.innerHTML = `<h3>Počasí</h3><p>Zadej obec a zápisník tě upozorní na mráz, vítr i liják.</p><button data-a="kde" data-id="${e(m.id)}" style="margin-top:8px">Zadat obec</button>`; return; }
  const hlava = `<h3>Počasí</h3><p class="male">${e(m.obec)}, ${c(m.vyska)} m n. m. <button class="tise" data-a="kde" data-id="${e(m.id)}">změnit</button></p>`;
  el.innerHTML = `${hlava}<p>Zjišťuju předpověď…</p>`;
  try {
    const { dny, stare } = await pocasiPro(m); if (!el.isConnected) return;
    el.innerHTML = `${hlava}<div class="pocasi">${dny.map(d => `<div class="${stupenMrazu(d.min) === 2 ? 'm' : ''}"><b>${DNY[zIso(d.den).getDay()]}</b>${Math.round(d.max)}°<br>${Math.round(d.min)}°<br><span class="male">${d.srazky >= .5 ? c(d.srazky) + ' mm' : 'sucho'}</span></div>`).join('')}</div>
<div class="vystrahy">${radaPro(m, dny).map(v => vystraha(v)).join('')}</div><p class="male" style="margin-top:6px">${stare ? 'Starší předpověď, nejde se připojit. ' : ''}Data: ${zdrojPocasi}</p>`;
  } catch { if (el.isConnected) el.innerHTML = `${hlava}<p>${bezPocasi}</p>`; }
}
// Přehled: upozornění pro celou zahradu, stejná rada pro víc míst jen jednou
async function nactiVystrahy() {
  const el = $('#vystrahy'), moje = st.mista.filter(m => !m.ukazka && m.plan), kde = moje.filter(m => m.lat != null), bez = moje.filter(m => m.lat == null); if (!el || !moje.length) return;
  const dopln = bez.length ? `<div class="pozn radek mezi"><p>Zadej obec a zápisník ohlídá mráz a zjistí nadmořskou výšku: ${e(bez.map(m => m.nazev).join(', '))}.</p><button data-a="kde" data-id="${e(bez[0].id)}">Zadat obec</button></div>` : '';
  if (!kde.length) { el.innerHTML = dopln; return; }
  el.innerHTML = '<h3>Počasí a upozornění</h3><p class="male">Zjišťuju předpověď…</p>';
  const vys = await Promise.all(kde.map(m => pocasiPro(m).then(p => ({ m, ...p }), () => null))); if (!el.isConnected) return;
  const ok = vys.filter(Boolean), skup = new Map();
  for (const { m, dny } of ok) for (const v of radaPro(m, dny)) { const k = JSON.stringify(v); (skup.get(k) || skup.set(k, { v, kde: [] }).get(k)).kde.push(m.nazev); }
  const vazne = [...skup.values()].filter(x => x.v.druh !== 'voda').sort((a, b) => (b.v.druh === 'mraz') - (a.v.druh === 'mraz')), voda = [...skup.values()].find(x => x.v.druh === 'voda');
  const dnes = [...new Map(ok.map(x => [x.m.obec, x])).values()].slice(0, 3).map(({ m, dny: [d] }) => `${e(m.obec)}: ${d.den === iso(new Date()) ? 'dnes' : datum(d.den)} ${Math.round(d.min)} až ${Math.round(d.max)} °C`).join(', ');
  el.innerHTML = `<h3>Počasí a upozornění</h3>${ok.length ? `<p class="male">${dnes}. ${ok.some(x => x.stare) ? 'Starší předpověď, nejde se připojit. ' : ''}Data: ${zdrojPocasi}</p><div class="vystrahy">${vazne.map(x => vystraha(x.v, x.kde.join(', '))).join('') || '<p class="pozn dobre">Na příští týden není v předpovědi nic, před čím by bylo potřeba rostliny chránit.</p>'}${voda ? vystraha(voda.v) : ''}</div>` : `<p>${bezPocasi}</p>`}${dopln}`;
}

function strKalendar(m) {
  const rok = m.plan.rok, z0 = new Date(rok, 0, 1), dni = (new Date(rok + 1, 0, 1) - z0) / 864e5, poz = d => Math.max(0, Math.min(100, (zIso(d) - z0) / 864e5 / dni * 100));
  const dnes = iso(new Date()), k = Object.keys(pocty(m.plan.rostliny)).map(id => [id, terminy(id, m, rok, m.plan.zalozeno)]).sort((a, b) => zacatek(a[1], rok).localeCompare(zacatek(b[1], rok)));
  const pruh = (o, t, d) => o ? `<i class="t-${t} ${d ? 'dole' : ''}" style="left:${poz(o[0])}%;width:${Math.max(.8, poz(o[1]) - poz(o[0]))}%" title="${DRUHY[t]}: ${rozmezi(...o)}"></i>` : '';
  const mz = mraz(m.vyska ?? 300), nas = ukoly(m).filter(u => u.typ === 'pred' || u.typ === 'po');
  return `${pruhUkazky(m)}<div><h2>Kalendář ${rok}</h2><p class="male">${e(m.nazev)}, ${c(m.vyska ?? 300)} m n. m.${posun(m.vyska) ? `, termíny jsou o ${mn(Math.abs(posun(m.vyska)), 'den', 'dny', 'dní')} ${posun(m.vyska) > 0 ? 'později' : 'dřív'} než ve 300 metrech` : ''}</p></div>
${listaRoku(m)}
<p>${mz ? `V téhle výšce bývá poslední jarní mráz v průměru mezi ${zIso(rok + '-' + mz[0]).getDate()}. ${zIso(rok + '-' + mz[0]).getMonth() + 1}. a ${datum(rok + '-' + mz[1])}. Může ale přijít i později, proto se choulostivé rostliny sází až po polovině května.` : 'V téhle výšce mrzne i koncem května, choulostivé rostliny patří hlavně do skleníku.'}</p>
<div class="klic"><span style="--b:#e3b33a">výsev doma</span><span style="--b:#c1783a">výsev ven</span><span style="--b:#4f8a3c">výsadba</span>${k.some(([, t]) => t.sklizen) ? '<span style="--b:#a3195b">sklizeň</span>' : ''}${k.some(([, t]) => t.kvet) ? '<span style="--b:#8a63b8">kvetení</span>' : ''}${k.some(([, t]) => t.rez) ? '<span style="--b:#3f6f9e">řez</span>' : ''}</div>
<div class="kal"><div class="kal-r zahlavi"><span></span><div class="mesice">${MESICE.map(x => `<span>${innerWidth < 1000 ? x.slice(0, x.startsWith('červene') ? 0 : 2) || 'čc' : x}</span>`).join('')}</div></div>
${k.map(([id, t]) => `<div class="kal-r"><button data-a="detail" data-id="${id}">${obrazek(id)}<span>${e(R[id].n)}${t.prvni > rok ? `<span class="male" style="display:block">${t.sklizen ? 'úroda asi od' : 'pokvete od'} ${t.prvni}</span>` : ''}</span></button><div class="osa" role="img" aria-label="${['doma', 'ven', 'sazba', 'rez', 'kvet', 'sklizen'].filter(x => t[x] && !(['sklizen', 'kvet'].includes(x) && t.prvni > rok)).map(x => `${DRUHY[x]} ${rozmezi(...t[x])}`).join(', ')}">${pruh(t.doma, 'doma')}${pruh(t.ven, 'ven', 1)}${t.sazba && t.sazba[0].startsWith(rok) ? pruh(t.sazba, 'sazba', 1) : ''}${pruh(t.rez, 'rez', 1)}${t.prvni > rok ? '' : pruh(t.sklizen, 'sklizen') + pruh(t.kvet, 'kvet')}${dnes.startsWith(rok) ? `<i class="dnes" style="left:${poz(dnes)}%"></i>` : ''}</div></div>`).join('')}</div>
${k.some(([, t]) => t.podzim) ? `<p class="pozn">Sázet už na podzim ${rok - 1}: ${k.filter(([, t]) => t.podzim).map(([id, t]) => `${e(male(R[id].n))} (${rozmezi(...t.sazba)})`).join(', ')}.</p>` : ''}
${nas.length ? `<div><h3>Další plodiny na stejném místě</h3><ul class="odrazky">${nas.map(u => `<li>${e(u.text)}, ${rozmezi(u.od, u.do)}</li>`).join('')}</ul></div>` : ''}`;
}

function strDenik() {
  const m = misto(), rok = new Date().getFullYear(), sum = {};
  for (const z of st.denik) if (z.kg && z.rostlina && z.den.startsWith(rok)) sum[z.rostlina] = (sum[z.rostlina] || 0) + z.kg;
  const cel = Object.values(sum).reduce((a, b) => a + b, 0), k = st.konceptDeniku || {};
  const moje = new Set(st.mista.flatMap(x => x.plan ? x.plan.rostliny.map(r => r.id) : []));
  const vol = (ids, n) => ids.length ? `<optgroup label="${n}">${ids.map(p => `<option value="${p.id}" ${k.rostlina === p.id ? 'selected' : ''}>${e(p.n)}</option>`).join('')}</optgroup>` : '';
  return `<div><h2>Deník</h2><p class="male">Co se povedlo, co ne a kolik toho bylo.</p></div><div class="dva"><div>
<form id="denik-f" class="karticka skupina"><div class="dvoj"><div class="pole"><label for="d-den">Den</label><input type="date" id="d-den" value="${e(k.den || '')}" placeholder="dnes" aria-describedby="d-den-p"><span class="male" id="d-den-p">Prázdné znamená dnes</span></div><div class="pole"><label for="d-rost">Rostlina</label><select id="d-rost"><option value="">žádná</option>${vol(ROSTLINY.filter(p => moje.has(p.id)), 'V mých plánech')}${vol(ROSTLINY.filter(p => !moje.has(p.id)), 'Ostatní')}</select></div><div class="pole"><label for="d-kg">Sklizeno (kg)</label><input id="d-kg" inputmode="decimal" value="${e(k.kg || '')}"></div></div>
<div class="pole"><label for="d-text">Poznámka</label><textarea id="d-text" maxlength="4000">${e(k.text || '')}</textarea></div><button class="hlavni">Zapsat</button></form>
<ul>${st.denik.slice().sort((a, b) => b.den.localeCompare(a.den) || b.id.localeCompare(a.id)).map(z => `<li class="zapis"><div class="radek mezi"><b class="ruka">${datum(z.den)} ${z.den.slice(0, 4)}</b><button class="tise" data-a="smazat-zapis" data-id="${e(z.id)}">smazat</button></div>${z.rostlina && R[z.rostlina] ? `<b>${e(R[z.rostlina].n)}${z.kg ? `, ${c(z.kg)} kg` : ''}</b>` : ''}${z.text ? `<p>${e(z.text)}</p>` : ''}</li>`).join('') || '<li><p>Zatím je deník prázdný. Zapiš třeba, co jsi dnes zasel nebo sklidil.</p></li>'}</ul></div>
<aside><div><h3>Úroda ${rok}</h3>${cel ? `<p class="ruka" style="font-size:40px">${c(cel)} kg</p><ul class="uroda">${Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<li>${obrazek(id)}<span>${e(R[id]?.n)}</span><b>${c(n)} kg</b></li>`).join('')}</ul>` : '<p>Jakmile zapíšeš první sklizeň, uvidíš tu součet.</p>'}</div></aside></div>`;
}

const FILTRY = { vse: 'Všechny', zelenina: 'Zelenina', bylinka: 'Bylinky', kvetina: 'Květiny', ovoce: 'Ovoce', ker: 'Keře', strom: 'Stromy' };
const veFiltru = (p, f) => f === 'vse' || p.kat === f || p.druh === f || f === 'ovoce' && p.kat !== 'bylina' && !!p.sklizen;
const DAVKA = 36; // kolik karet se ukáže najednou
const patri = (p, m) => m.typ === 'sad' ? doSadu(p) : p.druh !== 'strom';
const bezH = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const maFiltr = k => k === 'vse' || ROSTLINY.some(p => (!pr() || patri(p, pr().misto)) && veFiltru(p, k));
const zacina = (p, q) => bezH(p.n).startsWith(bezH(q.trim())) ? 0 : 1; // přesná shoda jména nahoru
const filtrovane = () => ROSTLINY.filter(p => (!pr() || patri(p, pr().misto)) && veFiltru(p, ui.filtr) && bezH(p.n + ' ' + p.lat).includes(bezH(ui.hledat.trim()))).sort((a, b) => zacina(a, ui.hledat) - zacina(b, ui.hledat));
const filtr = () => { if (!maFiltr(ui.filtr)) ui.filtr = 'vse'; return `<div class="radek"><input type="search" id="hledat" placeholder="Najít rostlinu" aria-label="Najít rostlinu" value="${e(ui.hledat)}" style="max-width:280px"><div class="stitky">${Object.entries(FILTRY).filter(([k]) => maFiltr(k)).map(([k, n]) => `<button data-a="filtr" data-id="${k}" aria-pressed="${ui.filtr === k}">${n}</button>`).join('')}</div>${pr() ? `<button data-a="nevybrat" id="nevybrat" ${Object.keys(pr().vyber).length ? '' : 'disabled'}>Zrušit výběr</button>` : ''}</div>`; };
function strRostliny() {
  return `<div><h2>Rostliny</h2><p class="male">${mn(ROSTLINY.length, 'druh', 'druhy', 'druhů')}: 100 zelenin, bylinek a květin, 100 keřů a 100 stromů.</p></div>${filtr()}<div class="herbar" id="karty">${karty()}</div>
<details><summary>Co je potřeba zkontrolovat</summary><p>Rozestupy, hloubky, termíny a objemy nádob vychází z uvedených zdrojů. Výška rostlin, zálivka, pracnost a výnosnost jsou obecné odhady. U 43 podrobných záznamů jsou zdroje uvedené, u těchto bodů se rozcházejí nebo chybí. Zbylých ${ROSTLINY.filter(p => p.obecne).length} druhů má obecné údaje bez dohledaného zdroje:</p><ul class="odrazky">${ROSTLINY.filter(p => p.kontrola.length).map(p => `<li><b>${e(p.n)}:</b> ${p.kontrola.map(e).join(' ')}</li>`).join('')}</ul>
<p style="margin-top:12px">Rady o dobrých a špatných sousedech jsou z velké části tradice, výzkum potvrdil jen málo dvojic. Podklady: ${['sousede', 'sousede2', 'sousede3', 'stridani', 'stridani2', 'mraz', 'mraz2'].map(odkaz).join(', ')}.</p></details>`;
}
function kartyPridat(q) {
  const m = misto(), f = ROSTLINY.filter(p => patri(p, m) && bezH(p.n + ' ' + p.lat).includes(bezH(q.trim()))).map(p => ({ p, v: vhodnost(p, m) })).sort((a, b) => zacina(a.p, q) - zacina(b.p, q) || b.v.stupen - a.v.stupen);
  return f.slice(0, DAVKA).map(({ p, v }) => `<div class="rostlina"><button data-a="pridej" data-id="${p.id}">${obrazek(p.id)}<span><b>${e(p.n)}</b><span class="fit f${v.stupen}">${v.stupen === 2 ? 'sem se hodí' : e(v.duvody[0])}</span></span></button></div>`).join('') + (f.length > DAVKA ? `<p class="male">Dalších ${f.length - DAVKA} najdeš podle jména.</p>` : f.length ? '' : '<p>Takovou rostlinu tu zatím nemám.</p>');
}
const odkaz = z => `<a href="${ZDROJE[z][1]}" target="_blank" rel="noopener">${e(ZDROJE[z][0])}</a>`;
const karty = () => {
  const r = pr(), f = filtrovane(); if (!f.length) return '<p>Takovou rostlinu tu zatím nemám.</p>';
  const klic = [ui.filtr, ui.hledat, r?.misto.typ].join('|'); if (ui.karetKlic !== klic) { ui.karetKlic = klic; ui.karet = DAVKA; }
  const dal = f.length > ui.karet ? `<div class="dalsi"><button data-a="vic-karet">Ukázat další (zbývá ${f.length - ui.karet})</button></div>` : '';
  if (!r) return f.slice(0, ui.karet).map(p => `<div class="rostlina"><button data-a="detail" data-id="${p.id}">${obrazek(p.id)}<span><b>${e(p.n)}</b><i>${e(p.lat)}</i></span></button></div>`).join('') + dal;
  // vybrané se nesmí ztratit pod tlačítkem, proto jsou vždy vidět
  return f.map(p => ({ p, v: vhodnost(p, r.misto) })).sort((a, b) => b.v.stupen - a.v.stupen).filter(({ p }, i) => i < ui.karet || p.id in r.vyber).map(({ p, v }) => {
    const ma = p.id in r.vyber, ks = r.vyber[p.id];
    return `<div class="rostlina ${ma ? 'vybrana' : ''}"><button data-a="vyber" data-id="${p.id}" aria-pressed="${ma}">${obrazek(p.id)}<span><b>${e(p.n)}</b><span class="fit f${v.stupen}">${v.stupen === 2 ? 'sem se hodí' : e(v.duvody[0])}</span></span></button>${ma ? `<div class="kolik"><button data-a="kolik" data-id="${p.id}" data-k="-1" aria-label="Méně" ${ks ? '' : 'disabled'}>−</button><input type="number" inputmode="numeric" data-kolik-id="${p.id}" min="0" max="${p.per * 200}" step="${p.per}" value="${ks || ''}" placeholder="kolik se vejde" aria-label="Počet kusů: ${e(p.n)}"><span class="ks" ${ks ? '' : 'hidden'}>ks</span><button data-a="kolik" data-id="${p.id}" data-k="1" aria-label="Víc">+</button></div>` : ''}</div>`;
  }).join('') + dal;
};

// ---------- průvodce ----------
const KROKY = ['Místo', 'Rostliny', 'Cíl', 'Návrhy'];
const noveMisto = () => ({ id: noveId(), nazev: '', typ: 'zahon', w: 300, h: 120, hloubka: 40, slunce: 3, sever: 'nahore', vyska: 300, obec: '', lat: null, lon: null, pesinky: true, smer: '', vzrust: 'maly', stojiUz: false, nadoby: [{ tvar: 'kulaty', prumer: 35, hloubka: 32, pocet: 2 }, { tvar: 'truhlik', delka: 80, sirka: 20, hloubka: 20, pocet: 1 }], historie: [], hotovo: {} });
function pruvodce(r) {
  return `<ol class="kroky">${KROKY.map((k, i) => `<li ${r.krok === i + 1 ? 'aria-current="step"' : ''}>${k}</li>`).join('')}</ol>${[krokMisto, krokRostliny, krokCil, krokNavrhy][r.krok - 1](r)}
<div class="lista"><div class="radek"><button data-a="zrusit" class="tise">Zrušit</button><button data-a="${r.krok > 1 ? 'krok' : 'zpet-stranka'}" data-k="-1">Zpět</button></div>${r.krok === 2 ? `<span id="pocet">${vybranych(r)}</span>` : ''}${r.krok < 4 ? `<button class="hlavni" data-a="krok" data-k="1" ${r.krok === 2 && !Object.keys(r.vyber).length ? 'disabled' : ''}>${r.krok === 3 ? 'Navrhnout' : 'Pokračovat'}</button>` : ''}</div>`;
}
const vybranych = r => { const n = Object.keys(r.vyber).length; return n ? `Vybráno: ${mn(n, 'druh', 'druhy', 'druhů')}` : 'Vyber aspoň jednu rostlinu'; };
const cisloPole = (id, n, k, h, min, max, d = '') => `<div class="pole"><label for="${id}">${n}</label><input type="number" inputmode="decimal" id="${id}" data-pole="${k}" value="${h}" min="${min}" max="${max}" ${d}></div>`;
function krokMisto(r) {
  const m = r.misto, volba = (k, v, t, p = '') => `<button class="volba" data-a="nastav" data-pole="${k}" data-v="${v}" aria-pressed="${String(m[k]) === String(v)}">${t}${p}</button>`;
  const ted = st.rozpracovano.rok, roky = [1, 2, 3].filter(i => !planRoku(m, ted - i));
  return `<h2>Kam budeš sázet?</h2><div class="formular ${vlastni(m) ? 'vlastni' : ''}"><div>
<div class="skupina"><div class="volby">${Object.entries(TYPY).map(([k, n]) => `<button class="volba" data-a="nastav" data-pole="typ" data-v="${k}" aria-pressed="${m.typ === k}"><svg class="kr" viewBox="0 0 64 64" aria-hidden="true">${MISTA[k]}</svg><b>${n}</b></button>`).join('')}</div>
<div class="pole"><label for="p-nazev">Jméno místa</label><input id="p-nazev" data-pole="nazev" maxlength="40" value="${e(m.nazev)}" placeholder="${TYPY[m.typ]}"></div></div>
<div class="skupina">${m.typ === 'nadoby' ? `<p class="popisek">Jaké nádoby máš?</p>${m.nadoby.map((n, i) => `<div class="nadoba"><div class="pole"><label for="n${i}t">Tvar</label><select id="n${i}t" data-nad="${i}" data-pole="tvar"><option value="kulaty" ${n.tvar === 'kulaty' ? 'selected' : ''}>kulatý</option><option value="truhlik" ${n.tvar === 'truhlik' ? 'selected' : ''}>truhlík</option></select></div>${(n.tvar === 'truhlik' ? [['delka', 'Délka (cm)', 20, 300], ['sirka', 'Šířka (cm)', 10, 120]] : [['prumer', 'Průměr (cm)', 8, 120]]).concat([['hloubka', 'Hloubka (cm)', 8, 100], ['pocet', 'Kolik jich je', 1, 20]]).map(([k, t, a, b]) => `<div class="pole"><label for="n${i}${k}">${t}</label><input type="number" inputmode="numeric" id="n${i}${k}" data-nad="${i}" data-pole="${k}" value="${n[k]}" min="${a}" max="${b}"></div>`).join('')}<p class="male" id="obj${i}">asi ${c(Math.round(objem(n)))} l</p>${m.nadoby.length > 1 ? `<button class="tise" data-a="nadoba-pryc" data-i="${i}">odebrat</button>` : ''}</div>`).join('')}<button data-a="nadoba">Přidat další nádobu</button>`
      : m.typ === 'sad' ? `${volbaTvaru(m)}${vlastni(m) ? editor(m) : `<div class="dvoj">${cisloPole('p-w', 'Šířka (m)', 'w', m.w / 100, 3, 100, 'step="any"')}${cisloPole('p-h', 'Délka (m)', 'h', m.h / 100, 3, 100, 'step="any"')}</div>`}
<p class="popisek">Jak velké stromy?</p><div class="volby uzke">${volba('vzrust', 'maly', '<span><b>Zákrsky</b>ovocné do 3 až 4 m, brzy plodí</span>')}${volba('vzrust', 'velky', '<span><b>Větší stromy</b>čtvrtkmen a polokmen, 4 až 7 m</span>')}</div>
<label class="radek" style="flex-wrap:nowrap"><input type="checkbox" id="p-stoji" data-pole="stojiUz" ${m.stojiUz ? 'checked' : ''}>Stromy a keře už tu rostou, chci je jen zakreslit</label><p class="male">Od plotu souseda drž strom aspoň 3 m, pokud přeroste 3 m. U menších stačí 1,5 m.</p>`
      : `${m.typ === 'zahon' ? volbaTvaru(m) : ''}${vlastni(m) ? editor(m) : ''}<div class="dvoj">${vlastni(m) ? '' : cisloPole('p-w', 'Šířka (cm)', 'w', m.w, 40, 1000) + cisloPole('p-h', 'Délka (cm)', 'h', m.h, 40, 1000)}${m.typ === 'vyvyseny' ? cisloPole('p-hl', 'Hloubka zeminy (cm)', 'hloubka', m.hloubka, 10, 120) : ''}</div><label class="radek" id="pesinky" ${chcePesinky(m) ? '' : 'hidden'}><input type="checkbox" id="p-pes" data-pole="pesinky" ${m.pesinky ? 'checked' : ''}>Udělat pěšinky, ať dosáhneš doprostřed</label>`}</div>
${m.typ === 'nadoby' ? '' : `<fieldset class="skupina"><legend>Kudy povedou ${m.typ === 'sad' ? 'řady stromů' : 'pěšinky a řádky'}?</legend>${smery(m, 'nastav')}</fieldset><div class="skupina" id="chodniky">${chodnikyHtml(m)}</div>`}
<fieldset class="skupina"><legend>Kolik tam svítí slunce?</legend><div class="volby uzke">${volba('slunce', 3, '<span><b>Plné slunce</b>6 a víc hodin denně</span>')}${volba('slunce', 2, '<span><b>Polostín</b>3 až 6 hodin</span>')}${volba('slunce', 1, '<span><b>Stín</b>míň než 3 hodiny</span>')}</div></fieldset>
<fieldset class="skupina"><legend>Kde je na plánku sever?</legend><div class="stitky">${[['nahore', 'nahoře'], ['vpravo', 'vpravo'], ['dole', 'dole'], ['vlevo', 'vlevo']].map(([k, n]) => `<button data-a="nastav" data-pole="sever" data-v="${k}" aria-pressed="${m.sever === k}">${n}</button>`).join('')}</div><p class="male">Kompas máš v mobilu. V poledne svítí slunce z jihu, tedy z opačné strany.</p></fieldset>
<div class="skupina"><div class="dvoj" style="align-items:start"><div class="pole"><label for="p-obec">Obec</label><div class="radek" style="flex-wrap:nowrap">${poleObec(m.obec)}</div></div>${cisloPole('p-vyska', 'Nadmořská výška (m)', 'vyska', m.vyska, 100, 1200)}</div><div id="obce" role="status"></div><p class="male">Výška se doplní sama podle obce. Posunou se podle ní termíny a předpověď ohlídá mráz.</p></div>
${m.typ === 'sad' || !roky.length ? '' : `<details ${m.rucne && Object.values(m.rucne).some(x => x.length) ? 'open' : ''}><summary>Co tu rostlo minulé roky</summary><p class="male">Stejná čeleď by se na místo měla vrátit až za pár let. Tady stačí zhruba označit, co si pamatuješ.</p>${roky.map(i => `<fieldset class="skupina" style="margin-top:14px"><legend>${ted - i}</legend><div class="stitky">${[['lilkovite', 'rajčata, papriky, brambory'], ['tykvovite', 'okurky, cukety, dýně'], ['brukvovite', 'zelí, brokolice, kedlubny, ředkvičky'], ['mirikovite', 'mrkev, petržel, celer'], ['bobovite', 'hrách, fazole'], ['cibuloviny', 'cibule, česnek, pórek'], ['merlikovite', 'řepa, špenát']].map(([k, n]) => `<button data-a="rostlo" data-rok="${ted - i}" data-id="${k}" aria-pressed="${!!m.rucne?.[ted - i]?.includes(k)}">${n}</button>`).join('')}</div></fieldset>`).join('')}</details>`}
</div><div class="nahled" id="nahled" ${vlastni(m) && !m.chodniky?.length ? 'hidden' : ''}>${nahled(m)}</div></div>`;
}
// ---------- vlastní tvar ----------
const vlastni = m => (m.typ === 'sad' || m.typ === 'zahon') && !!m.obrys;
const volbaTvaru = m => `<p class="popisek">Jaký má tvar?</p><div class="stitky"><button data-a="tvar" data-v="" aria-pressed="${!vlastni(m)}">obdélník</button><button data-a="tvar" data-v="1" aria-pressed="${vlastni(m)}">vlastní tvar</button></div>`;
const editor = m => `${m.typ === 'sad' ? `<details class="katastr" ${ui.uzemi ? 'open' : ''}><summary>Načíst tvar z katastru</summary><div class="dvoj"><div class="pole"><label for="k-uz">Katastrální území</label><input id="k-uz" placeholder="např. Blansko" list="k-seznam" autocomplete="off" value="${e(ui.kUz ?? m.obec)}"><datalist id="k-seznam"></datalist></div><div class="pole"><label for="k-cis">Číslo parcely</label><input id="k-cis" autocomplete="off" placeholder="např. 123/4" value="${e(ui.kCis)}"></div></div><button data-a="katastr" style="margin-top:10px">Najít parcelu</button><div id="k-stav" role="status"></div></details>` : ''}<div id="editor">${tvarHtml(m)}</div>`;
const EDIT = { sirka: 640 };
function tvarHtml(m) {
  const R_ = m.rohy, sirka = Math.min(720, EDIT.sirka = ($('.formular>div') || list).clientWidth || 340), xs = R_.map(p => p[0]), ys = R_.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
  const mer = Math.min((sirka - 132) / W, 340 / H), o = 48 / mer, ox = 66 / mer, vb = [x0 - ox, y0 - o, W + 2 * ox, H + 2 * o], n = R_.length;
  const uch = R_.map((p, i) => `<g data-roh="${i}" class="${ui.roh === i ? 'on' : ''}" transform="translate(${p[0]} ${p[1]})" tabindex="0" role="button" aria-label="Roh ${i + 1}, šipkami ho posuneš"><circle r="${20 / mer}" fill="transparent"/><circle class="uch" r="${(p[2] ? 7 : 8) / mer}" stroke-width="${2.5 / mer}"/></g>`).join('');
  const pul = R_.map((p, i) => { const q = R_[(i + 1) % n]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) * mer < 74) return ''; return `<g data-pul="${i}" transform="translate(${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2})"><circle r="${18 / mer}" fill="transparent"/><circle r="${8 / mer}" fill="#fffdf3" stroke="#1f3b2c" stroke-width="${1.5 / mer}"/><path d="M${-4 / mer} 0H${4 / mer}M0 ${-4 / mer}V${4 / mer}" stroke="#1f3b2c" stroke-width="${1.8 / mer}"/></g>`; }).join('');
  const s = ui.strana, d = s != null && s < n ? Math.hypot(R_[(s + 1) % n][0] - R_[s][0], R_[(s + 1) % n][1] - R_[s][1]) : 0, j = m.typ === 'sad' ? 100 : 1, r = R_[ui.roh];
  return `<svg class="tvar" viewBox="${vb.join(' ')}" width="${vb[2] * mer}" height="${vb[3] * mer}" data-mer="${mer}" role="group" aria-label="Tvar místa"><g id="t-kresba">${tvarKresba(m, R_, mer)}</g>${pul}${uch}</svg>
<div class="radek" style="min-height:48px">${r ? `<button data-a="zaoblit">${r[2] ? 'Narovnat roh' : 'Zaoblit roh'}</button>${n > 3 ? '<button data-a="smaz-roh">Smazat roh</button>' : ''}` : d ? `<label for="t-delka"><b>Délka strany (${j === 1 ? 'cm' : 'm'})</b></label><input type="number" inputmode="decimal" step="any" id="t-delka" value="${Math.round(d / j * 100) / 100}" style="width:120px">` : `<p class="male">Táhni za rohy, plusem přidáš další. Klepni na stranu a zadej její délku, nebo na roh a zaobli ho.</p>`}</div><p>Plocha asi <b>${c(plochaMista(m) / 1e4)} m²</b>${m.diry?.length ? '. Šedá část, nejspíš dům, se neosází. <button class="tise" data-a="bez-der">Osázet i ji</button>' : ''}</p>`;
}
const plochaMista = m => obsahObrysu(m.obrys) - (m.diry || []).reduce((s, d) => s + obsahObrysu(d), 0);
function tvarKresba(m, R_, mer) {
  const n = R_.length, stred = [0, 1].map(j => R_.reduce((s, p) => s + p[j], 0) / n);
  const f = 15 / mer;
  return `<path d="${cesta(zaobli(R_))}" fill="${m.typ === 'sad' ? '#a9c97f' : HLINA}" stroke="#1f3b2c" stroke-width="${2 / mer}"/>${(m.diry || []).map(d => `<path d="${cesta(d)}" fill="#b9b4a6" stroke="#1f3b2c" stroke-width="${1.5 / mer}"/>`).join('')}` + R_.map((p, i) => {
    const q = R_[(i + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / (d || 1), ny = -(q[0] - p[0]) / (d || 1); const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; if ((x - stred[0]) * nx + (y - stred[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return `<g data-strana="${i}"><path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${ui.strana === i ? '#a3195b' : 'transparent'}" stroke-width="${(ui.strana === i ? 5 : 24) / mer}"/>${d * mer < 44 ? '' : `<text x="${x + nx * 34 / mer}" y="${y + ny * 20 / mer + f * .35}" font-size="${f}" text-anchor="middle">${delka(Math.round(d))}</text>`}</g>`;
  }).join('');
}
function ulozTvar(rohy, uhel, diry = st.rozpracovano.misto.diry) {
  const m = st.rozpracovano.misto, { posun: [px, py], ...n } = normuj(rohy), sad = m.typ === 'sad', max = sad ? 20000 : 2000;
  const chyba = uhel == null && krizi(rohy) ? 'Takhle by se strany křížily.' : n.w > max || n.h > max ? `Tvar může mít nejvýš ${max / 100} m na šířku i délku. Zkus jen část.` : Math.min(n.w, n.h) < (sad ? 200 : 40) ? 'Tvar je moc úzký.' : '';
  if (chyba) zprava(chyba); else { Object.assign(m, n, { diry: (diry || []).map(d => d.map(([x, y]) => [Math.round(x - px), Math.round(y - py)])) }); if (uhel != null) { m.sever = 'nahore'; m.severUhel = uhel; } uloz(st); }
  $('#editor') && ($('#editor').innerHTML = tvarHtml(m)); $('#pesinky')?.toggleAttribute('hidden', !chcePesinky(m)); return !chyba;
}
let tahR = null;
const mrizka = m => m.typ === 'sad' ? 10 : 5;
document.addEventListener('pointerdown', ev => {
  const g = ev.target.closest?.('#editor [data-roh],#editor [data-pul]'); if (!g || ev.button) return;
  const m = st.rozpracovano.misto, svg = g.ownerSVGElement, b = svg.createSVGPoint(), M = svg.getScreenCTM().inverse(), rohy = kopie(m.rohy); let i = +g.dataset.roh;
  if (g.dataset.pul) { const k = +g.dataset.pul, p = rohy[k], q = rohy[(k + 1) % rohy.length]; i = k + 1; rohy.splice(i, 0, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]); }
  tahR = { g, i, rohy, novy: !!g.dataset.pul, mer: +svg.dataset.mer, bod: x => { b.x = x.clientX; b.y = x.clientY; return b.matrixTransform(M); }, zx: ev.clientX, zy: ev.clientY, hnul: false, id: ev.pointerId };
  g.setPointerCapture(ev.pointerId); ev.preventDefault();
});
document.addEventListener('pointermove', ev => {
  const t = tahR; if (!t || ev.pointerId !== t.id) return; if (!t.hnul && Math.hypot(ev.clientX - t.zx, ev.clientY - t.zy) < 5) return; t.hnul = true;
  const m = st.rozpracovano.misto, p = t.bod(ev), K = mrizka(m), n = t.rohy.length, sous = [t.rohy[(t.i + n - 1) % n], t.rohy[(t.i + 1) % n]];
  // přichytit k mřížce, u souseda k jeho svislici nebo vodorovné
  const xy = [p.x, p.y].map((v, j) => { const s = sous.find(s => Math.abs(s[j] - v) * t.mer < 7); return s ? s[j] : Math.round(v / K) * K; });
  t.rohy[t.i][0] = xy[0]; t.rohy[t.i][1] = xy[1]; t.g.setAttribute('transform', `translate(${xy[0]} ${xy[1]})`); ui.strana = null; $('#t-kresba').innerHTML = tvarKresba(m, t.rohy, t.mer);
});
document.addEventListener('pointerup', ev => {
  const t = tahR; if (!t || ev.pointerId !== t.id) return; tahR = null; ui.strana = null; ui.roh = !t.hnul && !t.novy && ui.roh === t.i ? null : t.i; if (!ulozTvar(t.rohy) && t.novy) { ui.roh = null; obnovEditor(); }
});
document.addEventListener('pointercancel', () => { if (tahR) { tahR = null; obnovEditor(); } });
document.addEventListener('touchstart', ev => { if (ev.target.closest?.('#editor [data-roh],#editor [data-pul]') && ev.touches.length === 1) ev.preventDefault(); }, { passive: false });
const obnovEditor = () => { const x = $('#editor'); if (x) x.innerHTML = tvarHtml(st.rozpracovano.misto); };
document.addEventListener('click', ev => { const g = ev.target.closest?.('#editor [data-strana]'); if (g) { ui.strana = ui.strana === +g.dataset.strana ? null : +g.dataset.strana; ui.roh = null; obnovEditor(); $('#t-delka')?.select(); } });
document.addEventListener('keydown', ev => {
  const g = ev.target.closest?.('#editor [data-roh]'); if (!g) return; const m = st.rozpracovano.misto, i = +g.dataset.roh, K = mrizka(m) * 5, k = { ArrowLeft: [-K, 0], ArrowRight: [K, 0], ArrowUp: [0, -K], ArrowDown: [0, K] }[ev.key];
  if (!k && ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); ui.roh = i; ui.strana = null;
  if (k) { const r = kopie(m.rohy); r[i][0] += k[0]; r[i][1] += k[1]; ulozTvar(r); } else obnovEditor(); $(`#editor [data-roh="${i}"]`)?.focus();
});
let casU = 0;
async function naseptejUzemi(q) { try { const u = await najdiUzemi(q); ui.uzemi = u; if ($('#k-seznam')) $('#k-seznam').innerHTML = u.map(x => `<option value="${e(x.nazev)}">`).join(''); } catch { /* ohlásí se až při hledání */ } }

const chcePesinky = m => m.typ !== 'sklenik' && (m.smer ? (m.smer === 'svisle' ? m.w : m.h) : Math.min(m.w, m.h)) > 150;
const nahled = m => planek({ ...m, nazev: 'náhled' }, null);
const krokRostliny = () => `<div><h2>Co chceš pěstovat v roce ${pr().rok}?</h2><p class="male">Nahoře jsou rostliny, kterým se tu bude dařit nejlíp. Počet můžeš nechat na zápisníku.</p></div>${minule(pr().misto, pr().rok)}${filtr()}<div class="herbar" id="karty">${karty()}</div>`;
const krokCil = r => `<h2>Na čem ti záleží nejvíc?</h2><div class="volby">${Object.entries(CILE).map(([k, x]) => `<button class="volba" data-a="cil" data-id="${k}" aria-pressed="${r.cil === k}"><span><b>${x.n}</b>${x.p}</span></button>`).join('')}</div>`;
function krokNavrhy(r) {
  const n = ui.navrhy, pev = r.misto.pevne?.length || 0; if (!n) return '<h2>Počítám návrhy…</h2>';
  if (n[0].rostliny.length <= pev && n[1].rostliny.length <= pev) return `<h2>Nic z toho se sem nevejde</h2><p>Zkus větší místo nebo menší rostliny. ${r.misto.typ === 'nadoby' ? 'Do nádob se hodí třeba bylinky, saláty a ředkvičky.' : ''}</p>`;
  const ukaz = n[1].stejny ? [n[0]] : n.filter(x => x.rostliny.length > pev);
  return `<div><h2>${ukaz.length > 1 ? 'Který návrh se ti líbí?' : 'Tady je návrh'}</h2><p class="male">${ukaz.length > 1 ? 'Vybraný plán pak můžeš ještě upravit přetažením.' : 'Druhý návrh by vypadal stejně, proto je tu jen jeden. Upravit ho můžeš přetažením.'}${pev ? ' Trvalky, které tu už rostou, zůstaly na svém místě.' : ''}</p></div><div class="navrhy">${ukaz.map(x => { const i = n.indexOf(x), k = pocty(x.rostliny), v = kontrola(r.misto, x).filter(k => k.vaha > 0);
    return `<section class="navrh"><h3>${e(x.nazev)}</h3>${planek(r.misto, x)}<p>${Object.entries(k).map(([id, ks]) => `${ks}× ${e(male(R[id].n))}`).join(', ')}</p><ul class="odrazky">${x.proc.map(t => `<li>${e(t)}</li>`).join('')}</ul>
${x.chybi.length ? `<p class="pozn">Nevešlo se: ${x.chybi.map(q => `${e(male(R[q.id].n))}${q.je ? ` (${q.je} z ${q.chtel})` : ''}`).join(', ')}.</p>` : ''}${v.length ? `<p class="pozn">${v.slice(0, 3).map(q => e(q.text)).join(' ')}</p>` : ''}<button class="hlavni" data-a="vzit" data-i="${i}">Vybrat tenhle plán</button></section>`; }).join('')}</div>${minule(r.misto, r.rok)}`;
}
function spocitej() {
  const r = st.rozpracovano; ui.navrhy = null; vykresli(true);
  setTimeout(() => { if (pr() !== r || r.krok !== 4) return; r.misto.historie = historie(r.misto); ui.navrhy = navrhy(r.misto, Object.entries(r.vyber).map(([id, ks]) => ({ id, ks })), r.cil, r.rok); vykresli(); }, 30);
}
const MEZE = { w: [40, 1000], h: [40, 1000], hloubka: [8, 120], vyska: [100, 1200], prumer: [8, 120], delka: [20, 300], sirka: [10, 120], pocet: [1, 20] };
const mez = (k, v, sad) => { const [a, b] = sad && (k === 'w' || k === 'h') ? [300, 10000] : MEZE[k]; return Math.min(b, Math.max(a, Math.round(+v) || a)); };

// ---------- okna ----------
function otevri(html) { okno.innerHTML = `<div class="okno">${html}</div>`; if (!okno.open) okno.showModal(); okno.scrollTop = 0; }
const zavri = () => okno.open && okno.close();
const hlavicka = (n, obr = '', pod = '') => `<div class="okno-h ${obr ? '' : 'bez'}">${obr}<div><h2 id="okno-n">${n}</h2>${pod}</div><button data-a="zavri">Zavřít</button></div>`;
function detail(id, vRoce) {
  const p = R[id], strom = p.druh === 'strom', m1 = pr()?.misto || misto() || noveMisto(), m0 = m1.plan && planRoku(m1, vRoce) ? pohledRoku(m1, vRoce) : m1, m = patri(p, m0) ? m0 : { ...noveMisto(), typ: strom ? 'sad' : 'zahon', vyska: m0.vyska }, rok = m.plan?.rok || pr()?.rok || sezona(), slovo = (n, a) => a[n - 1], t = terminy(id, m, rok, m.plan?.zalozeno || iso(new Date()));
  otevri(`${hlavicka(e(p.n), obrazek(id), `<i>${e(p.lat)}</i>, ${CELEDI[p.celed]}`)}
<dl class="fakta">${[['Rozestup', roz(p, m) + (p.velky && m.vzrust !== 'velky' ? `, větší tvary ${roz({ ...p, ...p.velky, velky: null }, m)}` : '')], p.kat === 'bylina' && ['Hloubka', p.hloubka ? `${String(p.hloubka).replace('.', ',')} cm` : 'na povrch'], ['Světlo', slovo(p.slunce, ['snese stín', 'stačí polostín', 'plné slunce'])], ['Zálivka', slovo(p.voda, ['málo', 'středně', 'hodně'])], ['Výška', `asi ${delka(mira(p, m).v)}`], p.kat !== 'bylina' && p.sklizen && ['Opylení', p.opyl ? 'chce druhou odrůdu' : 'většinou samosprašná'], t.kvet && ['Kvete', rozmezi(...t.kvet)], p.plodi && ['První úroda', `asi za ${mn(p.plodi, 'rok', 'roky', 'let')}`], !strom && ['Nádoba', `od ${c(p.l)} l${p.per > 1 ? ` na ${p.per} ks` : ''}`], p.kat === 'bylina' && ['Skleník', ['nehodí se', 'může být', 'výborné místo'][p.sklenik]], p.trvalka ? ['Vydrží', `${p.kat === 'bylina' ? 'kolem' : 'aspoň'} ${mn(p.trvalka, 'rok', p.kat === 'bylina' ? 'let' : 'roky', 'let')}`] : ['Zpět na místo', p.odstup === 1 ? 'po roce' : `po ${p.odstup} letech`]].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<div><h3>Krok za krokem</h3><p class="male">Pro ${e(m.nazev || TYPY[m.typ])}, sezóna ${rok}</p></div><ol class="postup">${postup(id, m, rok, m.plan?.zalozeno || iso(new Date())).map(([a, b]) => `<li><b>${a}.</b> ${e(b)}</li>`).join('')}</ol>
${p.jed ? '<div class="pozn zle"><b>Jedovatá nebo dráždivá.</b> Nedávej ji tam, kde si hrají malé děti nebo pobíhají zvířata.</div>' : ''}${p.kontrola.length ? `<div class="pozn"><b>Ke kontrole:</b> ${p.kontrola.map(e).join(' ')}</div>` : ''}<p class="male">${p.obecne ? 'Obecné zahradnické údaje, zatím bez dohledaného zdroje. Konkrétní odrůda se může lišit, řiď se štítkem.' : `Zdroje: ${p.zdroje.map(odkaz).join(', ')}`}</p>`);
}
function oknoUctu() {
  const k = ucet.kdo;
  const uc = !ucet.zapojeno ? '<p>Přihlášení ještě není zapojené. Zápisník se zatím ukládá jen v tomhle zařízení, přenést ho můžeš zálohou.</p>'
    : k ? `<p>Přihlášený účet: <b>${e(k.email)}</b></p><p class="male" id="sync-stav">${st.neulozeno ? 'Změny čekají na odeslání.' : 'Všechno je uložené.'}</p><div class="radek"><button class="hlavni" data-a="sync">Synchronizovat</button><button data-a="odhlasit">Odhlásit</button></div><form id="heslo-f" class="skupina"><div class="pole"><label for="h-nove">Nové heslo</label><input type="password" id="h-nove" autocomplete="new-password" minlength="8" required></div><button>Změnit heslo</button></form>`
      : `<p>S účtem uvidíš stejný zápisník na počítači i v mobilu.</p><form id="ucet-f" class="skupina"><div class="pole"><label for="u-mail">E-mail</label><input type="email" id="u-mail" autocomplete="email" required></div><div class="pole"><label for="u-heslo">Heslo</label><input type="password" id="u-heslo" autocomplete="current-password" minlength="8" required></div><p id="ucet-chyba" role="alert"></p><div class="radek"><button class="hlavni" value="prihlas">Přihlásit</button><button value="registruj">Založit účet</button><button class="tise" value="zapomenute" formnovalidate>Zapomenuté heslo</button></div></form>`;
  otevri(`${hlavicka('Účet a záloha')}${uc}<div id="plocha-okno">${oknoPlochy()}</div><div class="skupina"><h3>Záloha</h3><p>Zkopíruj si text a ulož ho třeba do poznámek. Na jiném zařízení ho sem vlož.</p><div class="radek"><button data-a="kopirovat">Zkopírovat zálohu</button></div><div class="pole"><label for="zaloha">Text zálohy</label><textarea id="zaloha" spellcheck="false"></textarea></div><button data-a="obnovit">Obnovit ze zálohy</button></div>`);
}
function potvrd(nadpis, text, tlac, f) { otevri(`${hlavicka(nadpis)}<p>${text}</p><div class="radek"><button class="hlavni" data-a="ano">${tlac}</button><button data-a="zavri">Nechat být</button></div>`); ui.ano = f; }

// ---------- účet ----------
const prevezmi = d => { st = { ...st, mista: d.mista, denik: d.denik, nakup: d.nakup, aktivni: d.aktivni, verze: 1, neulozeno: false }; if (!st.mista.length) { st.mista = [ukazka()]; } st.mista.forEach(priprav); zapomen(); ui.roky = false; };
const priprav = m => { for (const p of vsechnyPlany(m)) p.rostliny = p.rostliny.filter(r => R[r.id]); novyDen(preved(m)); };
let syncBezi = false;
async function synchronizuj(potichu, silou) {
  if (!ucet.kdo || syncBezi) return; syncBezi = true;
  try {
    const odesilam = JSON.stringify(obsah(st)), v = await ucet.synchronizuj(JSON.parse(odesilam), st.neulozeno && (obsah(st).mista.length > 0 || st.denik.length > 0 || !!st.sync), st.sync, silou);
    if (v.stav === 'stret') {
      if (!platny(v.data)) throw new Error('Data v účtu se nedají přečíst.');
      potvrd('Dvě různé verze', 'Zápisník se změnil tady i na jiném zařízení. Můžeš nechat obojí, nebo jen jednu verzi. Ta druhá se pak přepíše.', 'Nechat tuhle', () => synchronizuj(false, true));
      $('#okno [data-a=ano]').classList.remove('hlavni'); $('#okno [data-a=ano]').insertAdjacentHTML('beforebegin', '<button class="hlavni" data-a="spojit">Nechat obojí</button>'); $('#okno [data-a=ano]').insertAdjacentHTML('afterend', '<button data-a="z-uctu">Vzít verzi z účtu</button>'); ui.zUctu = v; return;
    }
    if (v.stav === 'stazeno') { if (!platny(v.data)) throw new Error('Data v účtu se nedají přečíst.'); prevezmi(v.data); if (!pr()) vykresli(); }
    st.sync = v.videno; if (JSON.stringify(obsah(st)) === odesilam || v.stav === 'stazeno') st.neulozeno = false; else casSync = setTimeout(() => synchronizuj(true), 4000);
    uloz(st); if (!potichu) { zprava(v.stav === 'stazeno' ? 'Staženo z účtu.' : 'Uloženo do účtu.'); if (okno.open) oknoUctu(); }
  } catch (x) { if (!potichu) zprava(x.message); } finally { syncBezi = false; }
}

// ---------- akce ----------
const AKCE = {
  'zpet-stranka'() {
    if (stranka() === 'planek' && ui.navod) return AKCE['navod-konec']();
    if (stranka() === 'planek' && ui.roky) { ui.roky = false; return vykresli(true); }
    const kam = odkud.pop(); couva = true;
    if (kam && kam.id !== misto()?.id && st.mista.some(m => m.id === kam.id)) { st.aktivni = kam.id; naMisto(); uloz(st); }
    jdi(kam?.s || 'domu');
  },
  domu: () => jdi('domu'),
  pokracovat() { ui.navrhy = null; jdi('navrh'); },
  zahodit() { const r = st.rozpracovano; st.rozpracovano = null; uloz(st); vykresli(true); zprava('Návrh je zahozený.', ['Vrátit', () => { st.rozpracovano = r; uloz(st); vykresli(); }]); },
  misto: d => { const jiny = st.aktivni !== d.id; st.aktivni = d.id; if (jiny) naMisto(); uloz(st); jdi(['tyden', 'kalendar'].includes(stranka()) ? stranka() : 'planek'); },
  nove() { const r = st.rozpracovano; if (r?.novy && Object.keys(r.vyber).length && !pr()) potvrd('Zahodit rozdělaný návrh?', 'Máš rozdělané jiné místo. Když začneš nové, ztratí se.', 'Začít nové', AKCE['nove-hned']); else AKCE['nove-hned'](); },
  'nove-hned'() { const p = misto(), m = noveMisto(); if (p && !p.ukazka) Object.assign(m, { obec: p.obec, lat: p.lat, lon: p.lon, vyska: p.vyska }); st.rozpracovano = { krok: 1, rok: sezona(), misto: m, vyber: {}, cil: 'pestrost', novy: true }; uloz(st); jdi('navrh'); },
  planovat(d) { const m = misto(), v = {}, pevne = trvale(m), stoji = new Set(pevne.map(x => x.id)), pryc = new Set(m.plan?.odebrano); for (const x of m.vyber || []) if (!stoji.has(x.id) && !pryc.has(x.id)) v[x.id] = x.ks; ui.navrhy = null; st.rozpracovano = { krok: +d.krok || (m.ukazka ? 1 : 2), rok: m.plan.rok, misto: { ...kopie(m), plan: null, pevne }, vyber: v, cil: m.cil || 'pestrost' }; uloz(st); jdi('navrh'); },
  zrusit() { const novy = st.rozpracovano.novy; st.rozpracovano = null; uloz(st); jdi(novy ? 'domu' : 'planek'); },
  nevybrat() { const r = pr(), stare = r.vyber; r.vyber = {}; obnovKarty('#hledat'); zprava('Výběr je zrušený.', ['Vrátit', () => { if (pr() === r) { r.vyber = stare; obnovKarty('#hledat'); } }]); },
  krok(d) { const r = st.rozpracovano; r.krok += +d.k; ui.hledat = ''; ui.filtr = 'vse'; uloz(st); if (r.krok === 4) spocitej(); else vykresli(true); },
  nastav(d) { const m = st.rozpracovano.misto; if (d.pole === 'typ' && (d.v === 'sad') !== (m.typ === 'sad')) { Object.assign(m, d.v === 'sad' ? { w: 1200, h: 1000, smer: '', chodniky: [] } : { w: 300, h: 120, smer: '', chodniky: [] }); st.rozpracovano.vyber = {}; } if (d.pole === 'typ' && d.v !== m.typ) bezTvaru(m); if (d.pole === 'sever') delete m.severUhel; m[d.pole] = d.pole === 'slunce' ? +d.v : d.v; uloz(st); prekresliKrok(d); },
  tvar(d) {
    const m = st.rozpracovano.misto; if (!!d.v === vlastni(m)) return; ui.roh = ui.strana = null;
    if (d.v) Object.assign(m, normuj([[0, 0, 0], [m.w, 0, 0], [m.w, m.h, 0], [0, m.h, 0]])); else { bezTvaru(m); const sad = m.typ === 'sad'; m.w = mez('w', m.w, sad); m.h = mez('h', m.h, sad); }
    uloz(st); const y = scrollY; vykresli(); obnovEditor(); scrollTo(0, y); $(`[data-a=tvar][data-v="${d.v}"]`)?.focus({ preventScroll: true });
  },
  zaoblit() { const r = kopie(st.rozpracovano.misto.rohy); r[ui.roh][2] = r[ui.roh][2] ? 0 : 1; ulozTvar(r); },
  'smaz-roh'() { const r = kopie(st.rozpracovano.misto.rohy); r.splice(ui.roh, 1); ui.roh = null; ulozTvar(r); },
  'bez-der'() { const m = st.rozpracovano.misto; m.diry = []; uloz(st); obnovEditor(); },
  async katastr() {
    const el = $('#k-stav'), q = $('#k-uz').value.trim(), cis = cisloParcely($('#k-cis').value);
    if (q.length < 2) { el.textContent = 'Napiš název katastrálního území, většinou je stejný jako obec.'; return; } if (!cis) { el.textContent = 'Napiš číslo parcely, třeba 123 nebo 123/4.'; return; }
    el.textContent = 'Hledám…';
    try {
      const vse = await najdiUzemi(q), stejne = vse.filter(x => x.nazev.toLowerCase() === q.toLowerCase()), u = stejne.length ? stejne : vse; let p = null, kde = null;
      if (!u.length) { el.textContent = 'Takové katastrální území jsem nenašel.'; return; }
      if (!stejne.length && u.length > 1) { el.textContent = `Upřesni území: ${u.map(x => x.nazev).join(', ')}.`; return; }
      for (const x of u) { p = await najdiParcelu(x.kod, cis); if (p) { kde = x; break; } }
      if (!$('#k-stav')) return;
      if (!p) { $('#k-stav').textContent = `V území ${u[0].nazev} takovou parcelu nevidím. Zkontroluj číslo.`; return; }
      const z = zMapy(p.kruh, p.diry); ui.roh = ui.strana = null;
      if (ulozTvar(z.rohy, z.uhel, z.diry)) $('#k-stav').textContent = `Načteno z dat ČÚZK: ${kde.nazev}, parcela ${$('#k-cis').value.trim()}${p.vymera ? `, v katastru ${p.vymera} m²` : ''}.${z.diry.length ? '' : ' Jestli na ní stojí dům, posuň rohy tak, aby zůstal venku.'}`;
      else $('#k-stav').textContent = 'Parcelu jsem našel, ale je na plánek moc velká nebo úzká. Nakresli jen její část.';
    } catch { if ($('#k-stav')) $('#k-stav').textContent = 'Ke katastru se teď nejde připojit. Potřebuje internet, zkus to za chvíli. Nebo tvar nakresli níž.'; }
  },
  navod() { ui.navod = { k: 0, hraje: false }; ui.vybrana = ui.druh = null; vykresli(); scrollTo(0, Math.max(0, $('.stul').getBoundingClientRect().top + scrollY - 70)); $('#nav-dal')?.focus({ preventScroll: true }); },
  'navod-konec'() { ui.navod = null; vykresli(); $('[data-a=navod]')?.focus({ preventScroll: true }); },
  'navod-krok'(d) { const n = ui.navod, K = kroky(misto(), misto().plan); n.hraje = false; if (n.k + +d.k >= K.length) { AKCE['navod-konec'](); return; } n.k = Math.max(0, n.k + +d.k); kresliNavod(true); },
  'navod-na'(d) { ui.navod.k = +d.i; ui.navod.hraje = false; kresliNavod(true); $('.poradi [aria-current]')?.focus({ preventScroll: true }); const y = $('.stul').getBoundingClientRect().top; if (y < 0) scrollBy(0, y - 12); },
  'navod-hraj'() { const n = ui.navod; n.hraje = !n.hraje; if (n.hraje && n.k === kroky(misto(), misto().plan).length - 1) n.k = 0; kresliNavod(n.hraje); },
  nadoba() { st.rozpracovano.misto.nadoby.push({ tvar: 'kulaty', prumer: 30, hloubka: 28, pocet: 1 }); uloz(st); vykresli(); },
  'nadoba-pryc'(d) { st.rozpracovano.misto.nadoby.splice(+d.i, 1); uloz(st); vykresli(); },
  rostlo(d, b) { const m = st.rozpracovano.misto, x = ((m.rucne ||= {})[d.rok] ||= []), i = x.indexOf(d.id); i < 0 ? x.push(d.id) : x.splice(i, 1); b.setAttribute('aria-pressed', i < 0); uloz(st); },
  obec(d) { vyberObec(ui.obce[+d.i]); },
  kde(d) { const m = st.mista.find(x => x.id === d.id); ui.kde = m.id; otevri(`${hlavicka('Kde to je?')}<p>Napiš obec nebo její část. Zápisník si sám zjistí nadmořskou výšku a bude hlídat počasí.</p><div class="pole" style="margin-top:12px"><label for="p-obec">Obec</label>${poleObec('')}</div><div id="obce" role="status"></div>`); $('#p-obec').focus(); },
  vyber(d) { const v = st.rozpracovano.vyber; if (d.id in v) delete v[d.id]; else v[d.id] = null; obnovKarty(`[data-a=vyber][data-id=${d.id}]`); },
  kolik(d, b) { nastavKolik(d.id, (st.rozpracovano.vyber[d.id] || 0) + d.k * R[d.id].per, b.parentNode); uloz(st); },
  filtr(d) { ui.filtr = d.id; document.querySelectorAll('[data-a=filtr]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); $('#karty').innerHTML = karty(); },
  cil(d) { st.rozpracovano.cil = d.id; uloz(st); document.querySelectorAll('[data-a=cil]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); },
  vzit(d) {
    const r = st.rozpracovano, n = ui.navrhy[+d.i], i = st.mista.findIndex(m => m.id === r.misto.id), stare = st.mista[i], tvar = x => JSON.stringify([x.w, x.h, x.typ, x.typ === 'nadoby' && x.nadoby, x.pesinky, x.obrys, x.diry]);
    const byl = stare && planRoku(stare, r.rok), plany = stare ? prepni(kopie(stare), r.rok).plany : {};
    const m = { ...r.misto, plany, nazev: r.misto.nazev.trim() || TYPY[r.misto.typ], plan: { ...plan(n), zalozeno: zalozeno(r.rok), ...(byl?.vykopane && { vykopane: byl.vykopane }) }, vyber: Object.entries(r.vyber).map(([id, ks]) => ({ id, ks })), cil: r.cil };
    delete m.pevne; if (m.typ === 'sad' && m.stojiUz) for (const x of m.plan.rostliny) if (R[x.id].kat !== 'bylina') x.rok ??= m.plan.rok - 10;
    if (m.ukazka) { delete m.ukazka; m.id = noveId(); if (m.nazev === 'Ukázkový záhon') m.nazev = TYPY[m.typ]; }
    if (i >= 0 && !r.misto.ukazka) st.mista[i] = m; else st.mista = [...st.mista.filter(x => !x.ukazka), m];
    st.aktivni = m.id; st.rozpracovano = null; Object.assign(ui, { vybrana: null, druh: null, navod: null, tri: false, zvetseni: 1, roky: false, zpet: stare?.plan?.rok === r.rok && !r.misto.ukazka && tvar(stare) === tvar(m) ? [snimek(stare)] : [], vpred: [] });
    zmena(); jdi('planek'); zprava('Plán je uložený.');
  },
  pohled(d) { ui.tri = d.v === '3'; if (ui.tri) { const n = new Date(); ui.mesic = misto().plan.rok === n.getFullYear() && n.getMonth() >= 4 ? Math.min(9, n.getMonth()) : 6; } vykresli(); },
  zoom(d) { ui.zvetseni = Math.min(6, Math.max(1, ui.zvetseni * d.k)); kresliPlanek(); },
  druh(d) { ui.druh = ui.druh === d.id ? null : d.id; ui.vybrana = null; kresliPlanek(); $(`[data-a=druh][data-id=${d.id}]`)?.focus(); },
  posun(d) { posunVybranou(+(d.x || 0), +(d.y || 0)); $(`[data-a=posun]${d.x ? `[data-x="${d.x}"]` : `[data-y="${d.y}"]`}`)?.focus(); },
  otocit() { uprav(p => { const r = p.rostliny[ui.vybrana]; [r.w, r.h] = [r.h, r.w]; }); },
  stred() { scena?.stred(); },
  tisk() { print(); },
  'nakup-rok'(d) { ui.nakupRok = +d.v; vykresli(); $(`[data-a=nakup-rok][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  'nakup-volba'(d) { const v = ((st.nakup ||= {}).sazenice ||= {}); if (v[d.k]) delete v[d.k]; else v[d.k] = 1; zmena(); vykresli(); $(`[data-a=nakup-volba][data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  async 'nakup-poslat'() {
    const text = textNakupu(); if (!text) return zprava('Všechno už máš, není co posílat.');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Nákupní seznam', text }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); zprava('Seznam je zkopírovaný, můžeš ho vložit do zprávy.'); } catch { otevri(`${hlavicka('Nákupní seznam')}<textarea readonly rows="12" aria-label="Text seznamu">${e(text)}</textarea>`); $('#okno textarea').select(); }
  },
  'na-plochu': () => plocha.pridej(),
  'plocha-ne'() { plocha.odmitni(); },
  vzdal(d, b) { ui.vzdal = !ui.vzdal; b.setAttribute('aria-pressed', ui.vzdal); if (ui.tri) scena?.vzdal(ui.vzdal); else kresliPlanek(); },
  smer(d) { if ((misto().smer || '') === d.v) return; preskladej(() => { misto().smer = d.v; }, 'Rostliny jsou přeskládané.', 'Směr je změněný.'); $(`[data-a=smer][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  chodnik(d) {
    if ((pr()?.misto || misto()).chodniky?.filter(q => q.smer === d.v).length >= 5) return zprava('Víc než pět chodníků jedním směrem už přidat nejde.');
    zmenChodniky((ch, m) => {
      const q = { smer: d.v, sirka: m.typ === 'sad' ? 120 : 60, od: null }, stejne = chodniky(m).filter(x => x.smer === d.v);
      if (ch.some(x => x.smer === d.v && x.od != null)) { // ručně umístěné nechat, nový dát doprostřed největší mezery
        const L = d.v === 'svisle' ? m.w : m.h, body = [[0, 0], ...stejne.map(x => [x.od, x.od + x.sirka]).sort((a, b) => a[0] - b[0]), [L, L]]; let nej = [0, 0];
        for (let i = 1; i < body.length; i++) if (body[i][0] - body[i - 1][1] > nej[1] - nej[0]) nej = [body[i - 1][1], body[i][0]];
        q.od = Math.round((nej[0] + nej[1] - q.sirka) / 2);
      }
      ch.push(q);
    });
  },
  'chodnik-pryc'(d) { zmenChodniky(ch => ch.splice(+d.i, 1)); },
  'odebrat-vse'() { const n = misto().plan.rostliny.length; if (!n) return; uprav(p => { p.odebrano = [...new Set([...(p.odebrano || []), ...p.rostliny.map(x => x.id), ...(misto().vyber || []).map(x => x.id)])]; p.rostliny = []; ui.vybrana = ui.druh = null; }); zprava('Všechny rostliny jsou odebrané.', ['Vrátit', AKCE.zpet]); },
  'odebrat-druh'(d) { uprav(p => { p.rostliny = p.rostliny.filter(x => x.id !== d.id); p.odebrano = [...new Set([...(p.odebrano || []), d.id])]; ui.vybrana = ui.druh = null; }); zprava(`${R[d.id].n}: odebráno.`, ['Vrátit', AKCE.zpet]); },
  odebrat() { const i = ui.vybrana, byla = misto().plan.rostliny[i]; uprav(p => { const [r] = p.rostliny.splice(i, 1); if (r.popis) { const d = p.rostliny.find(x => x.id === r.id); if (d) d.popis = true; } ui.vybrana = null; }); zprava(byla.z ? `${R[byla.id].n}: od roku ${misto().plan.rok} tu už není.` : 'Odebráno.', ['Vrátit', AKCE.zpet]); },
  zpet() { const m = misto(); if (!ui.zpet.length || !m?.plan || pr() || ui.navod) return; ui.vpred.push(snimek(m)); nahraj(m, ui.zpet.pop()); },
  vpred() { const m = misto(); if (!ui.vpred.length) return; ui.zpet.push(snimek(m)); nahraj(m, ui.vpred.pop()); },
  pridat() { otevri(`${hlavicka('Přidat rostlinu')}<input type="search" id="hledat-pridat" placeholder="Najít rostlinu" aria-label="Najít rostlinu"><div class="herbar" id="pridat-karty" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))">${kartyPridat('')}</div>`); },
  'vic-karet'() { const n = ui.karet; ui.karet += DAVKA; $('#karty').innerHTML = karty(); document.querySelectorAll('#karty .rostlina>button:first-child')[n]?.focus({ preventScroll: true }); },
  pridej(d) { zavri(); let plno; uprav((p, m) => { const { plno: x, ...r } = volneMisto(m, p, d.id); plno = x; p.rostliny.push(r); p.odebrano = (p.odebrano || []).filter(x => x !== d.id); ui.vybrana = p.rostliny.length - 1; ui.druh = null; if (!(m.vyber ||= []).some(v => v.id === d.id)) m.vyber.push({ id: d.id, ks: null }); }); zprava(plno ? 'Volné místo už není, rostlina se překrývá. Přetáhni ji.' : `${R[d.id].n}: přidáno na volné místo.`, ['Vrátit', AKCE.zpet]); },
  detail(d, b) { const x = b.closest('.ukol')?.querySelector('[data-misto]'); if (x && x.dataset.misto !== misto()?.id) { st.aktivni = x.dataset.misto; zapomen(); } detail(d.id, +d.rok); }, ucet: oknoUctu, zavri,
  ano() { const f = ui.ano; zavri(); f?.(); },
  'z-uctu'() { const v = ui.zUctu; zavri(); prevezmi(v.data); st.sync = v.videno; uloz(st); vykresli(true); },
  rok(d) { const m = misto(); ui.roky = false; zapomen(); prepni(m, +d.rok); zmena(); vykresli(); $(`[data-a=rok][data-rok="${d.rok}"]`)?.focus({ preventScroll: true }); },
  roky() { ui.roky = !ui.roky; zapomen(); vykresli(); $('[data-a=roky]')?.focus({ preventScroll: true }); },
  'novy-rok'(d) {
    const m = misto(), k = +d.k, rok = volnyRok(m, k), z = zdroj(m, rok), trv = novyRokTrvalky(m, rok);
    if (!jednolete(z).length) return novyRok('nacisto', k);
    const v = (jak, n, p) => `<button class="volba" data-a="zaloz-rok" data-jak="${jak}" data-k="${k}"><span><b>${n}</b>${p}</span></button>`;
    otevri(`${hlavicka(k > 0 ? `Plán na rok ${rok}` : `Co tu rostlo v roce ${rok}?`)}<div class="volby" style="grid-template-columns:1fr">${k > 0 ? v('stridat', `Vystřídat oproti roku ${z.rok}`, 'Stejné rostliny, ale na jiných místech, aby si půda odpočinula.') : ''}${v('nacisto', k > 0 ? 'Začít načisto' : 'Zakreslím to', `${k > 0 ? 'Prázdné místo' : 'Otevře se prázdné místo'}, rostliny si přidáš.${trv ? ' Stromy a trvalky zůstanou.' : ''}`)}${v('stejne', `Zkopírovat rok ${z.rok}`, 'Úplně stejné uspořádání, které si upravíš.')}</div>${k > 0 ? '<p class="popisek">Nebo rovnou víc let, každý rok vystřídaně</p><div class="stitky"><button data-a="zaloz-rok" data-jak="stridat" data-k="1" data-kolik="3">3 roky</button><button data-a="zaloz-rok" data-jak="stridat" data-k="1" data-kolik="5">5 let</button></div>' : ''}`);
  },
  'zaloz-rok': d => novyRok(d.jak, +d.k, +d.kolik || 1),
  'smazat-rok'() { const m = misto(), rok = m.plan.rok; potvrd(`Smazat rok ${rok}?`, 'Zmizí jen uspořádání tohoto roku. Ostatní roky zůstanou.', 'Smazat', () => { const pred = kopie(m); zapomen(); smazRok(m, rok); zmena(); vykresli(true); zprava(`Rok ${rok} je smazaný.`, ['Vrátit', () => { st.mista[st.mista.indexOf(m)] = pred; zapomen(); zmena(); vykresli(); }]); }); },
  'smazat-misto'() { const m = misto(); potvrd(`Smazat „${e(m.nazev)}“?`, 'Zmizí i plány všech let tohoto místa. Deník zůstane.', 'Smazat', () => { const i = st.mista.indexOf(m); st.mista.splice(i, 1); st.aktivni = null; ui.zpet = []; ui.vpred = []; ui.vybrana = null; zmena(); jdi('domu'); zprava('Místo je smazané.', ['Vrátit', () => { st.mista.splice(i, 0, m); st.aktivni = m.id; zmena(); vykresli(); }]); }); },
  'smazat-zapis'(d) { const i = st.denik.findIndex(z => z.id === d.id), [z] = st.denik.splice(i, 1); zmena(); vykresli(); zprava('Zápis je smazaný.', ['Vrátit', () => { st.denik.push(z); zmena(); vykresli(); }]); },
  async kopirovat() { const t = $('#zaloha'); t.value = JSON.stringify(obsah(st)); try { await navigator.clipboard.writeText(t.value); zpravaVOkne('Záloha je zkopírovaná.'); } catch { t.select(); zpravaVOkne('Text zálohy je označený, zkopíruj ho ručně.'); } },
  obnovit() { let d; try { d = JSON.parse($('#zaloha').value); } catch { /* níž */ } if (!platny(d) || !d.mista.every(m => vsechnyPlany(m).every(p => p.rostliny.every(r => R[r.id])))) return zpravaVOkne('Tenhle text není platná záloha. Vlož ho prosím celý.'); potvrd('Nahradit současný zápisník?', `Záloha obsahuje: ${mn(d.mista.length, 'místo', 'místa', 'míst')} a ${mn(d.denik.length, 'zápis', 'zápisy', 'zápisů')} v deníku. Současný obsah se přepíše.`, 'Nahradit', () => { prevezmi(d); st.rozpracovano = null; zmena(); jdi('domu'); zprava('Zápisník je obnovený.'); }); },
  sync: () => synchronizuj(false),
  spojit() { const { data, videno } = ui.zUctu; prevezmi({ ...spoj(obsah(st), data) }); st.sync = videno; st.neulozeno = true; uloz(st); zavri(); vykresli(); synchronizuj(false); },
  async odhlasit() { await ucet.odhlas(); st.sync = null; uloz(st); oknoUctu(); },
};
const novyRokTrvalky = (m, rok) => zdroj(m, rok).rostliny.some(x => R[x.id].trvalka);
const trvalky = m => (m.plan?.rostliny || []).filter(x => R[x.id].trvalka);
const trvale = m => trvalky(m).filter(x => (x.rok ?? m.plan.rok) < m.plan.rok); // už tu rostou, nesmí se hýbat
const bezTvaru = m => { for (const k of ['obrys', 'rohy', 'diry', 'posun', 'severUhel']) delete m[k]; };
function zpravaVOkne(t) { let p = $('#okno-zprava'); if (!p) { $('#okno .okno').insertAdjacentHTML('beforeend', '<p id="okno-zprava" class="pozn" role="status"></p>'); p = $('#okno-zprava'); } p.textContent = t; }
function prekresliKrok(d) { const y = scrollY, otevreno = !!$('main details')?.open; vykresli(); if (otevreno) $('main details').open = true; scrollTo(0, y); $(`[data-a=nastav][data-pole=${d.pole}][data-v="${d.v}"]`)?.focus({ preventScroll: true }); }
function obnovKarty(sel) { uloz(st); const y = scrollY; $('#karty').innerHTML = karty(); const nic = !Object.keys(st.rozpracovano.vyber).length; $('#pocet').textContent = vybranych(st.rozpracovano); $('.lista .hlavni').disabled = nic; $('#nevybrat').disabled = nic; scrollTo(0, y); $(sel)?.focus({ preventScroll: true }); }
// Počet kusů se mění přímo v kartě: při držení tlačítka se nesmí překreslit.
function nastavKolik(id, n, radek, pise) {
  const max = R[id].per * 200, ks = Math.min(max, Math.max(0, n)) || null, pole = radek.querySelector('input'); st.rozpracovano.vyber[id] = ks;
  if (!pise) pole.value = ks || ''; radek.querySelector('.ks').hidden = !ks; radek.querySelector('[data-k="-1"]').disabled = !ks; return ks;
}
// Podržení plus nebo minus: po chvíli se počet mění sám a postupně zrychluje.
let drzi = null;
const pust = () => { if (!drzi || drzi.konec) return; clearTimeout(drzi.cas); drzi.konec = true; if (drzi.n) uloz(st); };
document.addEventListener('pointerdown', ev => {
  pust(); drzi = null; const b = ev.target.closest?.('[data-a=kolik]'); if (!b || b.disabled || ev.button) return;
  const { id, k } = b.dataset, d = drzi = { n: 0 }, tik = () => {
    if (!b.isConnected || !pr()) return pust();
    const krat = d.n++ < 12 ? 1 : d.n < 30 ? 2 : 5, ks = nastavKolik(id, (pr().vyber[id] || 0) + k * krat * R[id].per, b.parentNode);
    if (!ks || ks === R[id].per * 200) return pust();
    d.cas = setTimeout(tik, 90);
  };
  d.cas = setTimeout(tik, 400);
});
for (const u of ['pointerup', 'pointercancel', 'blur']) addEventListener(u, pust);
document.addEventListener('contextmenu', ev => { if (ev.target.closest?.('[data-a=kolik]')) ev.preventDefault(); });
function zmenChodniky(f) {
  const r = pr(), m = r?.misto || misto(), zmen = () => { f(m.chodniky ||= [], m); };
  const hotovo = () => { const id = document.activeElement?.id; if (r) { uloz(st); $('#chodniky').innerHTML = chodnikyHtml(m); $('#nahled').hidden = vlastni(m) && !m.chodniky.length; $('#nahled').innerHTML = nahled(m); } else { const y = scrollY; preskladej(zmen, 'Rostliny jsou přeskládané kolem chodníků.', 'Chodníky jsou změněné.'); scrollTo(0, y); } if (id) document.getElementById(id)?.focus({ preventScroll: true }); };
  if (r) zmen(); setTimeout(hotovo, 0); // až po přesunu kurzoru do dalšího políčka
}
// Změna cest: stejné rostliny i počty, jen znovu rozmístěné. Trvalky z dřívějška se nehýbou.
function preskladej(zmen, skladano, bez) {
  const m = misto(), pred = snimek(m), p = m.plan, pevne = trvale(m), nove = p.rostliny.filter(x => !pevne.includes(x));
  zmen(); if (JSON.stringify(snimek(m)) === JSON.stringify(pred)) { vykresli(); return; }
  ui.zpet.push(pred); ui.vpred = []; ui.vybrana = ui.druh = null; let chybi = [];
  if (nove.length) {
    const n = navrhy({ ...m, pevne }, Object.entries(pocty(nove)).map(([id, ks]) => ({ id, ks })), p.cil, p.rok).sort((a, b) => b.rostliny.length - a.rostliny.length || (b.nazev === p.nazev) - (a.nazev === p.nazev))[0];
    p.rostliny = kopie(n.rostliny); chybi = Object.entries(pocty(nove)).filter(([id, ks]) => (pocty(p.rostliny.slice(pevne.length))[id] || 0) < ks).map(([id]) => male(R[id].n));
  }
  zmena(); vykresli();
  zprava(chybi.length ? `Přeskládáno, ale nevešlo se všechno: ${chybi.join(', ')}.` : nove.length ? skladano : bez, ['Vrátit', AKCE.zpet]);
}
const poleObec = h => `<input id="p-obec" value="${e(h)}" autocomplete="off" placeholder="Začni psát název">`;
async function naseptejObec(q) {
  const el = $('#obce'); if (!el) return; if (q.trim().length < 2) { el.textContent = ''; return; }
  const n = await najdiObec(q); if ($('#p-obec')?.value !== q) return; ui.obce = n;
  el.innerHTML = n.length ? `<div class="vysledky">${n.map((o, i) => `<button data-a="obec" data-i="${i}"><b>${e(o.obec)}</b>${o.cast ? `, část obce ${e(o.cast)}` : ''}, ${e(o.okres)}, ${o.vyska} m</button>`).join('')}</div>` : 'Takovou obec jsem nenašel. Zkus jen začátek názvu nebo větší obec v okolí.';
}
function vyberObec(o) {
  const udaje = { obec: o.obec, lat: o.lat, lon: o.lon, vyska: Math.min(1200, Math.max(100, o.vyska)) }, popis = `${o.obec}${o.cast ? ` (${o.cast})` : ''}, ${o.okres}, ${o.vyska} m n. m.`;
  if (okno.open && ui.kde) { // místo, které už existuje: plán zůstane, změní se jen termíny a počasí
    const m = st.mista.find(x => x.id === ui.kde), dalsi = st.mista.filter(x => x !== m && !x.ukazka && x.lat == null); for (const x of [m, ...dalsi]) Object.assign(x, udaje);
    ui.kde = null; zavri(); zmena(); vykresli(); zprava(`${popis}${dalsi.length ? ` Nastaveno i pro: ${dalsi.map(x => x.nazev).join(', ')}.` : ''}`); return;
  }
  if (!st.rozpracovano) return; Object.assign(st.rozpracovano.misto, udaje); uloz(st); $('#p-obec').value = o.obec; $('#p-vyska').value = udaje.vyska; $('#obce').textContent = popis;
}
function posunVybranou(dx, dy) { const i = ui.vybrana; if (i == null) return; const { W, H } = plochy(misto()); uprav(p => { const r = p.rostliny[i]; r.x = Math.min(W, Math.max(0, r.x + dx)); r.y = Math.min(H, Math.max(0, r.y + dy)); }); }

document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b?.dataset.a === 'kolik' && drzi?.n && ev.detail) return; if (b && !b.disabled && AKCE[b.dataset.a]) { ev.preventDefault(); AKCE[b.dataset.a](b.dataset, b); } });
okno.addEventListener('click', ev => { if (ev.target === okno) zavri(); });
addEventListener('hashchange', prejdi);

const cisloZ = (t, m) => m.typ === 'sad' && (t.dataset.pole === 'w' || t.dataset.pole === 'h') ? t.value * 100 : t.value; // sad se zadává v metrech
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'hledat-pridat') { $('#pridat-karty').innerHTML = kartyPridat(t.value); }
  if (t.dataset.kolikId) { nastavKolik(t.dataset.kolikId, Math.round(+t.value) || 0, t.parentNode, true); uloz(st); }
  else if (t.id === 'hledat') { ui.hledat = t.value; $('#karty').innerHTML = karty(); }
  else if (t.id === 'k-uz' || t.id === 'k-cis') { ui[t.id === 'k-uz' ? 'kUz' : 'kCis'] = t.value; if (t.id === 'k-uz') { clearTimeout(casU); if (t.value.trim().length > 2) casU = setTimeout(() => naseptejUzemi(t.value), 350); } }
  else if (t.id === 'mesic') { ui.mesic = +t.value; $('#mesic-n').textContent = MESICE[ui.mesic]; scena?.rust(ui.mesic); }
  else if (t.id === 'p-obec') { const m = !okno.open && pr()?.misto; if (m && t.value !== m.obec) { m.obec = ''; m.lat = m.lon = null; uloz(st); } naseptejObec(t.value); }
  else if (t.id.startsWith('d-')) { st.konceptDeniku = { den: $('#d-den').value, rostlina: $('#d-rost').value, kg: $('#d-kg').value, text: $('#d-text').value }; uloz(st); }
  else if (t.dataset.pole && st.rozpracovano) {
    const m = st.rozpracovano.misto, k = t.dataset.pole;
    if (t.type === 'checkbox') m[k] = t.checked;
    else if (t.dataset.nad != null) { const n = m.nadoby[+t.dataset.nad]; if (k === 'tvar') return; if (t.value === '') return; n[k] = mez(k, t.value); $(`#obj${t.dataset.nad}`).textContent = `asi ${c(Math.round(objem(n)))} l`; }
    else if (k === 'nazev') m.nazev = t.value;
    else if (t.value !== '') m[k] = mez(k, cisloZ(t, m), m.typ === 'sad');
    uloz(st); if (k === 'w' || k === 'h') $('#pesinky')?.toggleAttribute('hidden', !chcePesinky(m)); // hned při psaní, ať se stránka neposune až pod prstem
    if (k !== 'nazev') $('#nahled').innerHTML = nahled(m);
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.kolikId) { const p = R[t.dataset.kolikId], chtel = Math.round(+t.value) || 0, ks = nastavKolik(p.id, Math.ceil(chtel / p.per) * p.per, t.parentNode); uloz(st); if (ks && ks !== chtel) zprava(ks < chtel ? `${p.n}: nejvíc jde zadat ${ks} ks.` : `${p.n} se počítá po ${p.per} ks, zaokrouhleno na ${ks}.`); }
  else if (t.id === 't-delka') { const m = st.rozpracovano.misto, v = +t.value * (m.typ === 'sad' ? 100 : 1); if (v >= 10) ulozTvar(delkaStrany(m.rohy, ui.strana, v)); }
  else if (t.id === 'p-obec') { const q = t.value, m = !okno.open && pr()?.misto; if (m) setTimeout(() => jedinaObec(q).then(o => { if (o && m.lat == null && pr()?.misto === m && $('#p-obec')?.value === q) vyberObec(o); }), 250); } // jméno, které je v republice jen jednou, stačí dopsat
  else if (t.dataset.chod) {
    const co = t.dataset.co, i = +t.dataset.chod, sad = (pr()?.misto || misto()).typ === 'sad', v = parseFloat(t.value);
    zmenChodniky((ch, m) => {
      if (!(v >= 0) || !ch[i]) return; if (co === 'sirka') ch[i].sirka = Math.min(sad ? 500 : 200, Math.max(20, Math.round(v)));
      else { const kde = chodniky(m); ch.forEach((q, k) => { if (q.smer === ch[i].smer) q.od = kde[k].od; }); ch[i].od = Math.round(v * (sad ? 100 : 1)); }
    });
  }
  else if (t.id === 'r-rok') { const m = misto(), i = ui.vybrana, u = m.plan.rostliny[i].u, kde = vsechnyPlany(m).filter(p => p.rostliny.some(r => r.u === u)), max = Math.min(...kde.map(p => p.rok)), rok = Math.min(max, Math.max(1950, Math.round(+t.value) || max)); uprav(() => { for (const p of kde) for (const r of p.rostliny) if (r.u === u) r.rok = rok; }); }
  else if (t.dataset.nakup) { const v = ((st.nakup ||= {}).mam ||= {}); if (t.checked) v[t.dataset.nakup] = +t.dataset.kup; else delete v[t.dataset.nakup]; const r = t.closest('.ukol'); r.classList.toggle('hot', t.checked); r.querySelector('.mam')?.remove(); zmena(); $('#nakup-stav').textContent = stavNakupu(nakupTed()); }
  else if (t.dataset.ukol) { const m = st.mista.find(x => x.id === t.dataset.misto); (m.hotovo ||= {}); if (t.checked) m.hotovo[t.dataset.ukol] = iso(new Date()); else delete m.hotovo[t.dataset.ukol]; t.closest('.ukol').classList.toggle('hot', t.checked); zmena(); }
  else if (t.dataset.pole && st.rozpracovano) {
    const m = st.rozpracovano.misto, k = t.dataset.pole;
    if (k === 'tvar') { const n = m.nadoby[+t.dataset.nad]; m.nadoby[+t.dataset.nad] = t.value === 'truhlik' ? { tvar: 'truhlik', delka: 80, sirka: 20, hloubka: 20, pocet: n.pocet } : { tvar: 'kulaty', prumer: 35, hloubka: 32, pocet: n.pocet }; uloz(st); vykresli(); $(`#${t.id}`)?.focus(); return; }
    if (t.type === 'number') { const cil = t.dataset.nad != null ? m.nadoby[+t.dataset.nad] : m, sad = cil === m && m.typ === 'sad'; cil[k] = mez(k, cisloZ(t, cil), sad); t.value = sad && (k === 'w' || k === 'h') ? cil[k] / 100 : cil[k]; uloz(st); if (k === 'w' || k === 'h') { $('#pesinky')?.toggleAttribute('hidden', !chcePesinky(m)); $('#nahled').innerHTML = nahled(m); } }
  }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target;
  if (f.id === 'denik-f') {
    const text = $('#d-text').value.trim(), rostlina = $('#d-rost').value, kg = parseFloat($('#d-kg').value.replace(',', '.'));
    if (kg > 0 && !rostlina) { zprava('Vyber, kterou rostlinu jsi sklidil.'); $('#d-rost').focus(); return; }
    if (!text && !rostlina) { zprava('Napiš poznámku nebo vyber rostlinu.'); $('#d-text').focus(); return; }
    st.denik.push({ id: noveId(), den: $('#d-den').value || iso(new Date()), rostlina, kg: kg > 0 ? Math.min(kg, 9999) : 0, text }); st.konceptDeniku = null; zmena(); vykresli(); zprava('Zapsáno.');
  } else if (f.id === 'ucet-f') {
    const mail = $('#u-mail').value.trim(), h = $('#u-heslo').value, co = ev.submitter?.value || 'prihlas', ch = $('#ucet-chyba'), zpet = location.origin + location.pathname;
    ch.textContent = 'Moment…';
    try {
      if (co === 'zapomenute') { if (!mail) throw new Error('Nejdřív napiš svůj e-mail.'); await ucet.zapomenute(mail, zpet); ch.textContent = 'Jestli tenhle účet existuje, přijde ti odkaz na nové heslo.'; return; }
      if (co === 'registruj' && await ucet.registruj(mail, h, zpet) === 'potvrdit') { ch.textContent = 'Poslali jsme ti e-mail. Potvrď odkaz a pak se přihlas.'; return; }
      if (co === 'prihlas') await ucet.prihlas(mail, h);
      st.sync = null; oknoUctu(); await synchronizuj(false);
    } catch (x) { ch.textContent = x.message; }
  } else if (f.id === 'heslo-f') { try { await ucet.noveHeslo($('#h-nove').value); f.reset(); zpravaVOkne('Heslo je změněné.'); } catch (x) { zpravaVOkne(x.message); } }
});
document.addEventListener('keydown', ev => {
  if (ev.target.id === 'p-obec' && ev.key === 'Enter') { ev.preventDefault(); const q = ev.target.value; najdiObec(q).then(n => { if (n[0] && $('#p-obec')?.value === q) vyberObec(n[0]); }); }
  if (ev.target.id !== 'platno') return;
  const K = misto()?.typ === 'sad' ? 25 : 5, k = { ArrowLeft: [-K, 0], ArrowRight: [K, 0], ArrowUp: [0, -K], ArrowDown: [0, K] }[ev.key];
  if (k && ui.vybrana != null) { ev.preventDefault(); posunVybranou(...k); }
  else if ((ev.key === 'Delete' || ev.key === 'Backspace') && ui.vybrana != null) { ev.preventDefault(); AKCE.odebrat(); }
  else if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); AKCE[ev.shiftKey ? 'vpred' : 'zpet'](); }
});

// přetahování v plánku
let tah = null;
document.addEventListener('pointerdown', ev => {
  const g = ev.target.closest?.('#platno .rost'); if (!g || ev.button || ui.navod) return;
  const svg = g.ownerSVGElement, b = svg.createSVGPoint(), M = svg.getScreenCTM().inverse(), bod = x => { b.x = x.clientX; b.y = x.clientY; return b.matrixTransform(M); };
  const i = +g.dataset.i, r = misto().plan.rostliny[i], p = bod(ev); tah = { g, i, bod, dx: r.x - p.x, dy: r.y - p.y, x: r.x, y: r.y, zx: ev.clientX, zy: ev.clientY, hnul: false, id: ev.pointerId };
  g.setPointerCapture(ev.pointerId); ev.preventDefault(); $('#platno').focus({ preventScroll: true });
});
// u vnořených SVG prohlížeče touch-action nerespektují, posouvání stránky je potřeba zrušit tady
document.addEventListener('touchstart', ev => { if (!ui.navod && ev.target.closest?.('#platno .rost') && ev.touches.length === 1) ev.preventDefault(); }, { passive: false });
document.addEventListener('pointermove', ev => {
  if (!tah || ev.pointerId !== tah.id) return; if (!tah.hnul && Math.hypot(ev.clientX - tah.zx, ev.clientY - tah.zy) < 5) return;
  if (!tah.hnul) { tah.hnul = true; tah.g.classList.add('tahne'); while (tah.g.nextSibling) tah.g.parentNode.insertBefore(tah.g.nextSibling, tah.g); } // samotný prvek se nesmí přesunout, dotyk by se přerušil
  const p = tah.bod(ev), { W, H } = plochy(misto()), K = misto().typ === 'sad' ? 10 : 2.5; tah.x = Math.min(W, Math.max(0, Math.round((p.x + tah.dx) / K) * K)); tah.y = Math.min(H, Math.max(0, Math.round((p.y + tah.dy) / K) * K));
  tah.g.setAttribute('transform', `translate(${tah.x} ${tah.y})`);
  const vz = ui.vzdal && $('#vzdal'), rs = misto().plan.rostliny; if (vz) { vz.parentNode.append(vz); vz.innerHTML = vzdalenosti(rs.map((r, i) => i === tah.i ? { ...r, x: tah.x, y: tah.y } : r), tah.i, ui.mer); }
});
document.addEventListener('pointerup', ev => {
  if (!tah || ev.pointerId !== tah.id) return; const t = tah; tah = null; ui.druh = null;
  if (t.hnul) { ui.vybrana = t.i; uprav(p => Object.assign(p.rostliny[t.i], { x: t.x, y: t.y })); } else { ui.vybrana = ui.vybrana === t.i ? null : t.i; kresliPlanek(); }
});
document.addEventListener('pointercancel', () => { if (tah) { tah = null; kresliPlanek(); } });
let sirka = innerWidth, casR = 0;
addEventListener('resize', () => { if (innerWidth === sirka) return; sirka = innerWidth; clearTimeout(casR); casR = setTimeout(() => { if (!scena && stranka() === 'planek' && $('#platno')) kresliPlanek(); }, 150); });

// ---------- start ----------
st.mista.forEach(priprav); if (st.rozpracovano) st.rozpracovano.rok ??= sezona();
if (!st.mista.length && !st.denik.length && !st.rozpracovano && !st.navstiveno) { st.mista = [ukazka()]; st.aktivni = 'ukazka'; }
st.navstiveno = true; uloz(st); byl = ted();
spustOffline(() => { const a = $('#plocha'), b = $('#plocha-okno'); if (a) a.innerHTML = st.mista.every(m => m.ukazka) ? '' : listaPlochy(); if (b) b.innerHTML = oknoPlochy(); });
if (pr()?.krok === 4) spocitej(); else vykresli();
if (ucet.zapojeno) {
  if (location.hash.includes('access_token=')) {
    const h = location.hash; history.replaceState(null, '', location.pathname); vykresli();
    ucet.zOdkazu(h).then(t => { oknoUctu(); if (t === 'recovery') { zpravaVOkne('Teď si nastav nové heslo.'); $('#h-nove').focus(); } synchronizuj(true); }).catch(() => zprava('Odkaz už neplatí. Zkus to prosím znovu.'));
  } else if (ucet.kdo) synchronizuj(true);
  addEventListener('online', () => synchronizuj(true)); document.addEventListener('visibilitychange', () => { if (!document.hidden) synchronizuj(true); });
}
