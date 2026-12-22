// Termíny a úkoly. Vše v místním čase, dny jako 'RRRR-MM-DD'.
import { R, CELEDI, male } from './plants.js';
import { pocty, mira } from './planner.js';

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const zIso = s => { const [r, m, d] = s.split('-').map(Number); return new Date(r, m - 1, d); };
export const plusDny = (s, n) => { const d = zIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const MESICE = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
const MES2 = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
export const datum = s => { const d = zIso(s); return `${d.getDate()}. ${MES2[d.getMonth()]}`; };
export const rozmezi = (a, b) => zIso(a).getMonth() === zIso(b).getMonth() && a.slice(0, 4) === b.slice(0, 4) ? `${zIso(a).getDate()}. až ${datum(b)}` : `${datum(a)} až ${datum(b)}`;

// Průměr posledního mrazu (INFOMET): do 400 m 20.–30. 4., 400–600 m 30. 4.–10. 5., 600–800 m 10.–20. 5.
// To je zhruba 5 dní na každých 100 m. Základ je 300 m n. m.
export const posun = vyska => Math.max(-4, Math.min(30, Math.round(((vyska ?? 300) - 300) / 20)));
export function mraz(vyska) {
  const s = vyska < 400 ? ['04-20', '04-30'] : vyska < 600 ? ['04-30', '05-10'] : ['05-10', '05-20'];
  return vyska >= 800 ? null : s;
}
// Rok, na který se právě plánuje: od října už příští.
export const sezona = (dnes = new Date()) => dnes.getMonth() >= 9 ? dnes.getFullYear() + 1 : dnes.getFullYear();

export function okno(par, rok, s, sklenik, druh, p) {
  let [a, b] = par.map(x => `${rok}-${x}`);
  const jaro = x => x.slice(5) < '07-15';
  if (druh === 'sklizen') { a = plusDny(a, Math.round(s * 0.7)); if (p.choulostive) b = plusDny(b, -Math.round(s * 0.7)); }
  else { a = plusDny(a, jaro(a) ? s : -Math.round(s / 2)); b = plusDny(b, jaro(b) ? s : -Math.round(s / 2)); }
  if (sklenik && druh !== 'nasl') { a = plusDny(a, -14); b = plusDny(b, druh === 'sklizen' ? 14 : -10); }
  if (b < a) b = plusDny(a, 7);
  return [a, b];
}

// Trvalky na místě zůstávají roky: r.rok je rok výsadby, bez něj platí rok plánu.
export function stari(m, id, rok) {
  const rs = (m.plan?.rostliny || []).filter(r => r.id === id), vek = r => rok - (r.rok ?? m.plan.rok);
  return { nove: rs.filter(r => vek(r) <= 0).length, stoji: rs.length > 0 && rs.every(r => vek(r) > 0), vek: Math.max(0, ...rs.map(vek)) };
}
// Kdy z rostliny něco je: sklizeň, u okrasných kvetení.
export const okraj = (t, rok) => t.sklizen || t.kvet || [`${rok}-05-01`, `${rok}-09-30`];
export const zacatek = (t, rok) => (t.doma || t.ven || t.sazba)?.[0] ?? `${rok}-01-01`;

export function terminy(id, m, rok, zalozeno) {
  const p = R[id], s = posun(m.vyska), sk = m.typ === 'sklenik' && p.sklenik > 0, o = (par, d) => par && okno(par, rok, s, sk, d, p);
  const t = { doma: o(p.doma, 'vysev'), ven: p.sazba && p.doma ? null : o(p.ven, 'vysev'), sazba: o(p.sazba, 'sazba'), sklizen: o(p.sklizen, 'sklizen'), kvet: o(p.kvet, 'sklizen') };
  if (p.podzim) { // podzimní výsadba patří do předchozího roku; když už ji plán nestihl, platí jaro
    const pp = okno(p.podzim, rok - 1, s, false, 'sazba', p);
    if (zalozeno && zalozeno <= pp[1]) { t.sazba = pp; t.podzim = true; }
    else if (p.jenPodzim) { t.sazba = okno(p.podzim, rok, s, false, 'sazba', p); t.pristi = true; } // cibule jdou do země až letos na podzim
    else t.jaro = true;
  }
  if (p.rez) t.rez = okno(p.rez, rok, Math.round(s / 2), false, 'rez', p);
  const st = stari(m, id, rok);
  if (p.trvalka && st.stoji) { t.doma = t.ven = t.sazba = null; t.podzim = t.jaro = t.pristi = false; t.stoji = true; }
  if (t.pristi) t.prvni = rok + 1;
  if (p.plodi && st.vek < p.plodi) t.prvni = rok - st.vek + p.plodi;
  return t;
}

const trat = ['', 'Stačí půda po loňském hnojení, čerstvý hnůj nedávej.', 'Na jaře zapracuj trochu vyzrálého kompostu.', 'Zapracuj hodně kompostu, 3 až 5 litrů na m².'];
const cm = x => x >= 200 ? String(x / 100).replace('.', ',') + ' m' : String(x).replace('.', ',') + ' cm';

// Postup krok za krokem pro jednu rostlinu na daném místě
export function postup(id, m, rok, zalozeno) {
  const p = R[id], t = terminy(id, m, rok, zalozeno), k = [];
  const nad = m.typ === 'nadoby', strom = p.druh === 'strom', drevina = p.kat !== 'bylina', x = mira(p, m);
  if (strom) k.push(['Příprava', 'Vykopej jámu dvakrát širší než kořeny, dno zkypři a zeminu promíchej s kompostem. Od sousedova plotu drž 3 m, u stromů do 3 m výšky stačí 1,5 m.']);
  else if (drevina && !nad) k.push(['Příprava', `Vykopej jámu dvakrát širší než kořeny a dno zkypři.${p.kysela ? '' : ' Zeminu promíchej s kompostem.'}`]);
  else k.push(['Příprava', nad ? `Vezmi nádobu aspoň ${String(p.l).replace('.', ',')} l${p.per > 1 ? ` na ${p.per} rostliny` : ' na rostlinu'}, hlubokou ${p.hl} cm, s dírou na dně. Naplň ji ${p.kysela ? 'rašelinovým substrátem' : p.sklizen && !drevina ? 'čerstvým substrátem pro zeleninu' : 'čerstvým zahradnickým substrátem'}.` : `Půdu odplevel a zkypři. ${trat[p.zivin]}`]);
  if (t.doma) k.push(['Výsev doma', `${velke(rozmezi(...t.doma))}. ${p.hloubka ? `Semínka zasej ${cm(p.hloubka)} hluboko` : 'Semínka jen přitlač na povrch a nezasypávej, klíčí na světle'}, drž je vlhká${p.teplo ? ` a v teple kolem ${p.teplo} °C` : ''}. Po vyklíčení jim dej co nejvíc světla.`]);
  if (t.doma) k.push(['Otužování', 'Týden až dva před výsadbou dávej sazenice přes den ven do polostínu a na noc zpátky domů.']);
  const roz = nad ? '' : ` Rozestup ${cm(x.r)} v řádku, ${cm(x.b)} mezi řádky.`;
  if (t.ven) k.push(['Výsev na místo', `${velke(rozmezi(...t.ven))}, ${cm(p.hloubka)} hluboko.${roz} ${p.vysad}`]);
  if (t.sazba) k.push(['Výsadba', `${velke(rozmezi(...t.sazba))}${p.hlizy ? `, ${cm(p.hloubka)} hluboko` : ''}.${roz} ${p.vysad}${t.jaro ? ` Lepší termín je na podzim, ten už je ale pryč. ${strom || !p.sklizen ? 'Po jarní výsadbě víc zalévej.' : 'Jarní výsadba dá první rok menší úrodu.'}` : ''}`]);
  k.push(['Péče', p.pece]);
  if (t.rez) k.push(['Řez', `${velke(rozmezi(...t.rez))}. ${p.rezText}`]);
  if (t.kvet) k.push(['Kvetení', `${velke(rozmezi(...t.kvet))}${t.pristi ? ', poprvé příští rok' : ''}.`]);
  if (t.sklizen) k.push(['Sklizeň', `${p.plodi ? `První větší úrodu čekej asi ${p.plodi} roky po výsadbě, velké tvary i později.`.replace(/([5-9]) roky/, '$1 let') + ' ' : ''}${velke(rozmezi(...t.sklizen))}. ${p.sber}`]);
  if (!p.trvalka && p.kvet) k.push(['Příští rok', 'Je to jednoletka, na podzim ji vytáhni a na jaře zasaď novou.']);
  else if (!p.trvalka) k.push(['Příští rok', `${velke(CELEDI[p.celed])} rostliny dej jinam. Sem se můžou vrátit po ${p.odstup === 1 ? 'roce' : p.odstup + ' letech'}.`]);
  return k;
}
const velke = s => s[0].toUpperCase() + s.slice(1);

export const DRUHY = { kvet: 'Kvetení', doma: 'Výsev doma', ven: 'Výsev ven', otuzit: 'Otužování', sazba: 'Výsadba', pece: 'Péče', sklizen: 'Sklizeň', rez: 'Řez', pred: 'Předplodina', po: 'Druhá plodina' };

export function ukoly(m) {
  const plan = m.plan; if (!plan) return [];
  const out = [], ks = pocty(plan.rostliny), s = posun(m.vyska);
  const pridej = (typ, id, okno, text, extra = '') => out.push({ klic: `${plan.rok}:${typ}:${id}${extra}`, typ, id, od: okno[0], do: okno[1], text });
  for (const id of Object.keys(ks)) {
    const p = R[id], t = terminy(id, m, plan.rok, plan.zalozeno), kon = okraj(t, plan.rok)[1], n = p.n, k = `${ks[id]} ks`;
    if (t.doma) {
      pridej('doma', id, t.doma, `${n}: zasej doma do květináčků, asi ${ks[id] + Math.ceil(ks[id] * 0.3)} semínek`);
      pridej('otuzit', id, [plusDny(t.sazba[0], -12), plusDny(t.sazba[0], -1)], `${n}: zvykej sazenice na venek`);
    }
    if (t.ven) pridej('ven', id, t.ven, `${n}: zasej na místo, ${k}`);
    if (t.sazba) pridej('sazba', id, t.sazba, `${n}: zasaď, ${p.trvalka ? stari(m, id, plan.rok).nove * p.per : ks[id]} ks`);
    if (t.rez && t.stoji) pridej('rez', id, t.rez, `${n}: ${p.rezText}`);
    const zac = t.stoji ? `${plan.rok}-04-01` : plusDny((t.sazba || t.ven)[0], 14);
    if (zac < kon) pridej('pece', id, [zac, kon], `${n}: ${p.pece}`);
    if (t.sklizen && !(t.prvni > plan.rok)) pridej('sklizen', id, t.sklizen, `${n}: sklízej. ${p.sber}`);
  }
  for (const x of plan.naslednost || []) {
    if (!ks[x.hlavni]) continue;
    const v = okno(x.vysev, plan.rok, s, false, 'nasl', R[x.id]), sk = okno(x.sklizen, plan.rok, x.kdy === 'pred' ? s : 0, false, 'nasl', R[x.id]);
    const kde = male(R[x.hlavni].n);
    pridej(x.kdy, x.id, v, `${R[x.id].n}: ${x.kdy === 'pred' ? `zasej na místo, kam potom přijde ${kde}` : `zasej na místo, které po sklizni uvolní ${kde}`}`, ':' + x.hlavni);
    pridej('sklizen', x.id, sk, `${R[x.id].n} (${x.kdy === 'pred' ? 'před výsadbou' : 'po sklizni'}: ${kde}): sklízej`, ':' + x.hlavni + x.kdy);
  }
  return out.sort((a, b) => a.od.localeCompare(b.od) || a.do.localeCompare(b.do));
}

// Úkoly ze všech let: česnek na příští rok se sází už letos na podzim.
export const vsechnyPlany = m => [m.plan, ...Object.values(m.plany || {})].filter(Boolean);
export function tyden(m, dnes = iso(new Date())) {
  const konec = plusDny(dnes, 6), vse = vsechnyPlany(m).flatMap(plan => ukoly({ ...m, plan })).sort((a, b) => a.od.localeCompare(b.od) || a.do.localeCompare(b.do)), hot = m.hotovo || {};
  const ted = vse.filter(u => u.od <= konec && u.do >= dnes);
  const zmeskane = vse.filter(u => !hot[u.klic] && u.do < dnes && u.do >= plusDny(dnes, -21) && ['doma', 'ven', 'sazba', 'rez'].includes(u.typ));
  const dalsi = vse.filter((u, i) => u.od > konec && u.typ !== 'pece' && vse.findIndex(x => x.typ === u.typ && x.id === u.id && x.od > konec) === i).slice(0, 6);
  const jednou = ted.filter(u => u.typ !== 'pece').sort((a, b) => a.do.localeCompare(b.do));
  return { jednou, pece: ted.filter(u => u.typ === 'pece'), zmeskane, dalsi, konec };
}

// Choulostivé rostliny, které jsou ten den venku
export function vOhrozeni(misto, den) {
  const plan = vsechnyPlany(misto).find(p => p.rok === +den.slice(0, 4)), m = { ...misto, plan }; if (!plan) return [];
  return Object.keys(pocty(m.plan.rostliny)).filter(id => {
    const p = R[id]; if (!p.choulostive) return false;
    const t = terminy(id, m, m.plan.rok, m.plan.zalozeno); return zacatek({ ven: t.ven, sazba: t.sazba }, m.plan.rok) <= den && okraj(t, m.plan.rok)[1] >= den;
  });
}
