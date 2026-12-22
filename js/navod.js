// Návod k sázení: v jakém pořadí, kam přijde první rostlina a jaké jsou rozestupy.
// Měří se ve skutečném plánu, takže čísla sedí i po ručních úpravách.
import { R } from './plants.js';
import { plochy } from './planner.js';
import { terminy, rozmezi } from './calendar.js';
import { useky } from './tvar.js';

export const delka = x => x >= 200 ? `${String(Math.round(x / 10) / 10).replace('.', ',')} m` : `${Math.round(x)} cm`;

export function kroky(m, plan) {
  const { zony, obrys, H } = plochy(m), nad = m.typ === 'nadoby', out = [];
  if (zony.length > 1 && !nad) {
    const [a, b] = zony, sv = a.x !== b.x, cesta = sv ? b.x - a.x - a.w : b.y - a.y - a.h, pruh = sv ? a.w : a.h;
    const kota = (o, d) => sv ? { x1: o, y1: H * .5, x2: o + d, y2: H * .5, text: delka(d) } : { x1: m.w * .5, y1: o, x2: m.w * .5, y2: o + d, text: delka(d) };
    out.push({ id: null, nazev: 'Vytyč cesty', idx: [], udaje: [['Cesta', `${delka(cesta)} široká`], ['Pruh na sázení', delka(pruh)]], rada: 'Natáhni provázek mezi kolíky a cesty ušlap nebo zamulčuj.', koty: [kota(sv ? a.x : a.y, pruh), kota(sv ? a.x + a.w : a.y + a.h, cesta)] });
  }
  const skup = {}; plan.rostliny.forEach((r, i) => { if (!(R[r.id].trvalka && (r.rok ?? plan.rok) < plan.rok)) (skup[r.id] ||= []).push(i); });
  const zona = r => zony.findIndex(z => r.x >= z.x - 1 && r.x <= z.x + z.w + 1 && r.y >= z.y - 1 && r.y <= z.y + z.h + 1);
  for (const [id, idx0] of Object.entries(skup)) {
    const p = R[id], t = terminy(id, m, plan.rok, plan.zalozeno), kdy = t.sazba || t.ven || [`${plan.rok}-03-15`, `${plan.rok}-04-15`], prvni = plan.rostliny[idx0[0]];
    // řádky vedou tím směrem, ve kterém stojí víc rostlin v zákrytu
    const rad = k => new Set(idx0.map(i => Math.round(plan.rostliny[i][k] / 8))).size, [rx, ry] = [rad('x'), rad('y')];
    const poX = p.per > 1 && prvni.w !== prvni.h ? prvni.w > prvni.h : rx !== ry ? ry < rx : m.smer !== 'svisle';
    const P = idx0.map(i => { const r = plan.rostliny[i]; return { i, r, z: zona(r), a: poX ? r.x : r.y, b: poX ? r.y : r.x, da: poX ? r.w : r.h, db: poX ? r.h : r.w }; })
      .sort((q, s) => q.z - s.z || (Math.abs(q.b - s.b) > Math.min(q.db, s.db) * .4 ? q.b - s.b : q.a - s.a));
    const bod = (a, b) => poX ? [a, b] : [b, a], kota = (a1, b1, a2, b2) => { const [x1, y1] = bod(a1, b1), [x2, y2] = bod(a2, b2); return { x1, y1, x2, y2, text: delka(Math.hypot(x2 - x1, y2 - y1)) }; };
    const f = P[0], koty = [], udaje = [['Kdy', rozmezi(...kdy)]]; let vRade = null, mezi = null;
    const zac = p.per > 1 ? f.a - f.da / 2 + f.da / p.per / 2 : f.a;
    if (p.per > 1 && !nad) { vRade = f.da / p.per; koty.push(kota(zac, f.b, zac + vRade, f.b)); }
    for (const q of P) for (const s of P) {
      if (q === s || q.z !== s.z) continue; const da = s.a - q.a, db = s.b - q.b;
      if (p.per === 1 && !nad && Math.abs(db) < q.db * .4 && da > 1 && (!vRade || da < vRade.d - 1)) vRade = { d: da, q, s };
      if (!nad && Math.abs(da) < q.da * .6 && db > 1 && (!mezi || db < mezi.d - 1)) mezi = { d: db, q, s };
    }
    if (vRade?.d) { koty.push(kota(vRade.q.a, vRade.q.b, vRade.s.a, vRade.q.b)); vRade = vRade.d; }
    if (mezi) { koty.push(kota(mezi.q.a, mezi.q.b, mezi.q.a, mezi.s.b)); mezi = mezi.d; }
    if (vRade) udaje.push(['V řádku', delka(vRade)]); if (mezi) udaje.push(['Mezi řádky', delka(mezi)]);
    if (!t.sazba && p.hloubka || p.hlizy) udaje.push(['Hloubka', delka(p.hloubka).replace(/^0 cm|^1 cm/, `${String(p.hloubka).replace('.', ',')} cm`)]);
    const z = zony[f.z];
    if (z && !nad) {
      const [x, y] = bod(zac, f.b); let l = z.x, h = z.y;
      if (obrys) { l = useky(obrys, y - 1, y + 1, z.x, z.x + z.w).find(u => u[0] <= x && u[1] >= x)?.[0] ?? l; h = useky(obrys.map(([a, b]) => [b, a]), x - 1, x + 1, z.y, z.y + z.h).find(u => u[0] <= y && u[1] >= y)?.[0] ?? h; }
      udaje.push(['První rostlina', `${delka(x - l)} zleva, ${delka(y - h)} shora`]);
      koty.push({ x1: l, y1: y, x2: x, y2: y, text: delka(x - l), okraj: 1 }, { x1: x, y1: h, x2: x, y2: y, text: delka(y - h), okraj: 1 });
    }
    if (nad) { const c = [...new Set(P.map(q => q.z + 1))].filter(Boolean).sort((a, b) => a - b); udaje.push([c.length > 1 ? 'Nádoby' : 'Nádoba', c.join(', ')]); }
    const ks = idx0.length * p.per;
    out.push({ id, nazev: `${p.n}, ${ks} ks`, idx: P.map(q => q.i), od: kdy[0], v: p.v, udaje, koty, rada: (t.doma ? `Sazenice si předpěstuj doma, výsev je ${rozmezi(...t.doma)}. ` : '') + p.vysad });
  }
  return out.sort((a, b) => !!a.id - !!b.id || a.od.localeCompare(b.od) || b.v - a.v);
}
