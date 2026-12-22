// Nákupní seznam: co a kolik koupit podle plánů všech míst na jeden rok.
import { R } from './plants.js';
import { pocty } from './planner.js';
import { iso, terminy, stari, okno } from './calendar.js';
import { rokyMista, planRoku, pohledRoku } from './roky.js';

export const SKUPINY = { semena: 'Semínka', sazenice: 'Sazenice', hlizy: 'Cibulky, hlízy a sadba', dreviny: 'Stromy a keře' };
const nahoru = n => { const k = n <= 20 ? 1 : n <= 100 ? 5 : 10; return Math.ceil(n / k) * k; };
// Rezerva je odhad: doma se vyseje o 30 % víc (stejně jako v úkolech), venku se seje hustěji a pak se jednotí.
export const semen = (id, ks, doma) => nahoru(doma ? ks + Math.ceil(ks * .3) : ks * (R[id].per > 1 ? 3 : 2));
export const rokyNakupu = (mista, dnes = iso(new Date())) => [...new Set(mista.filter(m => !m.ukazka).flatMap(rokyMista))].filter(r => r >= +dnes.slice(0, 4)).sort((a, b) => a - b);
export const klicNakupu = (rok, x) => `${rok}:${x.typ}:${x.id}`;

// Vrací položky a zvlášť druhy, u kterých už letos termín utekl. Co je zasazené nebo už tu roste, se nekupuje.
export function nakup(mista, rok, volby = {}, dnes = iso(new Date())) {
  const mam = new Map(), prosle = new Set();
  const pridej = (typ, id, ks, kup, od, kde, dalsi = {}) => {
    const k = typ + id, x = mam.get(k) || mam.set(k, { typ, id, ks: 0, kup: 0, od, kde: [], ...dalsi }).get(k);
    x.ks += ks; x.kup += kup; if (od < x.od) x.od = od; if (!x.kde.includes(kde)) x.kde.push(kde);
  };
  for (const m of mista) {
    const plan = !m.ukazka && planRoku(m, rok); if (!plan) continue;
    const pm = pohledRoku(m, rok), k = pocty(plan.rostliny);
    for (const id of Object.keys(k)) {
      const p = R[id], ks = p.trvalka ? stari(pm, id, rok).nove * p.per : k[id], t = terminy(id, pm, rok, plan.zalozeno);
      if (!ks || ['doma', 'ven', 'sazba'].some(x => m.hotovo?.[`${rok}:${x}:${id}`])) continue;
      const plati = o => o && o[1] >= dnes, vysev = plati(t.doma) ? t.doma : plati(t.ven) ? t.ven : null, sazba = plati(t.sazba) ? t.sazba : null;
      if (vysev && !(sazba && volby[`${rok}:${id}`])) pridej('semena', id, ks, semen(id, ks, vysev === t.doma), vysev[0], m.nazev, { volba: !!sazba });
      else if (sazba) pridej(p.kat !== 'bylina' ? 'dreviny' : p.hlizy ? 'hlizy' : 'sazenice', id, ks, ks, sazba[0], m.nazev, { volba: !!vysev });
      else prosle.add(id);
    }
    // další plodina na uvolněné místo: počet plán neurčuje
    for (const x of plan.naslednost || []) {
      if (!k[x.hlavni] || ['pred', 'po'].some(q => m.hotovo?.[`${rok}:${q}:${x.id}:${x.hlavni}`])) continue;
      const o = okno(x.vysev, rok, 0, false, 'nasl', R[x.id]); if (o[1] >= dnes) pridej('semena', x.id, 0, 0, o[0], m.nazev, { navic: true });
    }
  }
  const polozky = [...mam.values()].map(x => ({ ...x, kup: x.typ === 'semena' && x.kup ? nahoru(x.kup) : x.kup })).sort((a, b) => a.od.localeCompare(b.od) || R[a.id].n.localeCompare(R[b.id].n, 'cs'));
  return { polozky, prosle: [...prosle].filter(id => !polozky.some(x => x.id === id)) };
}
