// Prostorový pohled na plán. Knihovna three.js se načte až při otevření.
import { R } from './plants.js';
import { plochy, mira, rozestupy, metry } from './planner.js';
import { orez } from './tvar.js';
import { terminy, iso, okraj } from './calendar.js';
import { BARVY, LISTY } from './art.js';

// Jak rostlinu poskládat: [tvar, barva, poloměr, výška středu 0–1, počet, rozptyl]
const L = '#4f8a3c', T = '#35682c';
const plod = (b, r, n, od = .3) => ['koule', b, r, od, n, .75];
const STAVBA = {
  rajce: [['tyc'], ['listy', L, .38, .5, 14, 1.2], plod('#d6392b', .1, 9)], rajce_ker: [['listy', L, .6, .5, 6, .8], plod('#d6392b', .1, 9, .4)],
  paprika: [['listy', L, .55, .55, 6, .8], plod('#cf3a22', .12, 5, .4)], okurka: [['tyc'], ['listy', L, .42, .5, 13, 1.2], plod('#2f6b2b', .1, 6)],
  okurka_nak: [['listy', L, .4, .35, 9, 1], plod('#2f6b2b', .08, 6, .2)], cuketa: [['listy', L, .5, .6, 8, 1], plod('#3f7434', .11, 3, .15)],
  dyne: [['listy', L, .35, .5, 14, 1], ['koule', '#e2682a', .13, .3, 3, .7]], hrach: [['listy', '#86b557', .7, .5, 8, .9]],
  fazol: [['listy', L, .7, .55, 6, .8]], fazol_tyc: [['tyc'], ['listy', L, .6, .5, 10, 1]],
  brambory: [['listy', T, .6, .55, 7, .9]], salat: [['koule', '#93c25b', .75, .35, 1, 0], ['listy', '#6da443', .5, .25, 6, .9]],
  zeli: [['koule', '#a9cba0', .6, .45, 1, 0], ['listy', '#5b8f6b', .5, .3, 6, .9]], kedluben: [['koule', '#a9cf83', .4, .25, 1, 0], ['stebla', L, 6]],
  brokolice: [['listy', '#4b7f5a', .55, .4, 6, 1], ['koule', '#2f6b3c', .4, .85, 3, .25]], celer: [['stebla', '#6d9f45', 9], ['koule', '#dfd0a2', .3, .08, 1, 0]],
  repa: [['stebla', '#7a2f4e', 7], ['koule', '#8a1c4a', .3, .06, 1, 0]], redkvicka: [['stebla', L, 6], ['koule', '#c9245c', .25, .06, 3, .7]],
  jahody: [['listy', T, .5, .5, 6, .8], plod('#d12f35', .13, 6, .25)], maliny: [['listy', L, .4, .5, 10, .8], plod('#c92a55', .06, 14)],
  rybiz: [['listy', L, .4, .55, 12, .8], plod('#d3202f', .05, 18)], boruvka: [['listy', '#4a7f45', .4, .55, 12, .8], plod('#5a6fb0', .05, 18)],
  bazalka: [['listy', '#5a9c3e', .6, .55, 6, .6]], mata: [['listy', '#3f9360', .6, .55, 7, .8]], tymian: [['listy', '#86a878', .5, .5, 8, .8]], petrzelka: [['listy', '#4c9440', .6, .65, 6, .8]],
  jablon: [['kmen'], ['listy', '#4f8a3c', .5, .5, 16, 1.3], plod('#d6392b', .05, 22)], hrusen: [['kmen'], ['listy', '#4f8a3c', .5, .5, 16, 1.3], plod('#d9c24a', .05, 18)], tresen: [['kmen'], ['listy', '#4f8a3c', .5, .5, 16, 1.3], plod('#b3152f', .03, 40)], visen: [['kmen'], ['listy', '#5a9444', .5, .5, 16, 1.3], plod('#e0322c', .03, 36)], svestka: [['kmen'], ['listy', '#4f8a3c', .5, .5, 16, 1.3], plod('#5a4a94', .035, 30)], merunka: [['kmen'], ['listy', '#629c3f', .5, .5, 16, 1.3], plod('#ee9a38', .045, 24)], broskvon: [['kmen'], ['listy', '#6da443', .5, .5, 16, 1.3], plod('#f0a06a', .05, 20)], kdoule: [['kmen'], ['listy', '#6f9468', .5, .5, 16, 1.3], plod('#e8cc3c', .06, 14)], orech: [['kmen'], ['listy', '#5c8f3a', .5, .5, 16, 1.3], plod('#a8c25a', .02, 26)],
  liska: [['listy', '#4f8a3c', .4, .5, 14, 1]],
};
const STEBLA = [['stebla', L, 7]];
// Vlastní kresba bez modelu: květiny a zelenina, které se od svých příbuzných liší hlavně plodem nebo květem
const kvet = (b, r, n, od = .85, listy = L) => [['stebla', listy, 7], ['koule', b, r, od, n, .6]];
Object.assign(STAVBA, {
  lilek: [['listy', L, .55, .55, 7, .8], plod('#4b2a63', .14, 4, .35)], chilli: [['listy', L, .5, .55, 7, .8], plod('#d0291f', .08, 10, .4)], patison: [STAVBA.cuketa[0], plod('#f2e6b4', .13, 3, .15)],
  hokkaido: STAVBA.dyne, meloun_v: [STAVBA.dyne[0], ['koule', '#2f6b35', .14, .3, 3, .7]], meloun_c: [STAVBA.dyne[0], ['koule', '#d9b85e', .12, .3, 3, .7]], kukurice: [['tyc'], ['stebla', L, 9], ['koule', '#f2c531', .1, .5, 2, .3]],
  kvetak: [['listy', '#5a8f55', .55, .4, 7, 1], ['koule', '#f8f1dc', .42, .7, 1, 0]], ruzickova: [['tyc'], ['listy', '#6f9f5a', .35, .5, 12, .4]], kaderavek: [['listy', '#2f6b45', .4, .6, 12, .9]], kapusta: [['koule', '#8fbb74', .6, .45, 1, 0], ['listy', '#3f7a4a', .5, .3, 6, .9]], pekinske: [['listy', '#a9cc6e', .55, .5, 6, .4]],
  mangold: [['stebla', '#c9394b', 5], ['listy', T, .4, .7, 6, .8]], rebarbora: [['stebla', '#c93a4b', 6], ['listy', L, .5, .7, 7, 1]], bob: [['listy', L, .5, .5, 9, .6]], polnicek: [['listy', '#86b557', .5, .4, 6, .8]], batat: [['listy', L, .4, .4, 12, 1]],
  slunecnice: [['tyc'], ['listy', L, .4, .45, 6, .7], ['koule', '#f2b91f', .5, .95, 1, 0]], hrachor: [['tyc'], ['listy', '#86b557', .6, .5, 8, .9], plod('#e78db0', .12, 9)],
  tulipan: kvet('#d0312f', .3, 2), narcis: kvet('#f7d84a', .3, 2), krokus: kvet('#9a6cc0', .35, 2), snezenka: kvet('#fdfcf6', .25, 2), lilie: kvet('#f3a0ba', .3, 4, .75), kosatec: kvet('#7d52a6', .25, 4, .8, '#6f9f7a'), pivonka: [['listy', T, .55, .45, 8, .8], ['koule', '#e27aa4', .2, .8, 5, .9]], denivka: kvet('#ee9130', .2, 5), bohyska: [['listy', '#5f9a6a', .6, .4, 8, .9], ['koule', '#b9a2d6', .06, .9, 5, .4]],
});
function stavba(id) { // ostatní se skládají z popisu v katalogu
  if (STAVBA[id]) return STAVBA[id];
  const k = R[id].kresba; if (!k) return STEBLA;
  const [b] = LISTY[k.list], f = BARVY[k.barva]?.[0], o = { k: [.05, 26], v: [.11, 10], h: [.15, 9], l: [.1, 14], p: [.05, 20], kvet: [.18, 6] }[k.ozdoba], ozdoba = o ? [['koule', f, o[0], k.ozdoba === 'kvet' && ['kop', 'kou', 'pom', 'okl', 'kla'].includes(k.tvar) ? .8 : .4, o[1], k.ozdoba === 'kvet' ? .75 : R[id].druh === 'strom' ? 1.1 : 1.05]] : [];
  const telo = R[id].druh === 'strom' && !['kuz', 'slo'].includes(k.tvar) ? [['kmen'], ['listy', b, k.tvar === 'pre' ? .4 : .5, .5, 16, 1.3]]
    : { kuz: [['kmen'], ['kuzel', b, 1, 0, 4, 0]], slo: [['kmen'], ['sloup', b, 1, 0, 1, 0]], jeh: [['sloup', b, 1, 0, 1, 0]], plo: [['kvadr', b, 1, 0, 1, 0]], lia: [['tyc'], ['listy', b, .4, .5, 16, .9]], pla: [['listy', b, .45, .4, 9, 1]], pol: [['listy', b, .45, .4, 8, .9]], byl: [['listy', b, .5, .5, 8, .8]], tru: [['listy', b, .5, .5, 8, .9]] }[k.tvar]
    || (R[id].kat === 'ker' ? [['listy', b, .42, .5, 13, .95]] : [['stebla', b, 9], ['listy', b, .26, .3, 9, .7]]);
  return STAVBA[id] = [...telo, ...ozdoba];
}

export async function pohled3d(el, m, plan, mesic, navod) {
  const T3 = await import('../vendor/three.module.min.js');
  let ren;
  try { ren = new T3.WebGLRenderer({ antialias: true }); } catch { throw new Error('webgl'); }
  const { W, H, zony, obrys, cesty = [] } = plochy(m), cm = .01, S = new T3.Scene(), velikost = Math.max(W, H, 150) * cm;
  S.background = new T3.Color('#cfe3e6');
  ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true;
  el.replaceChildren(ren.domElement); ren.domElement.setAttribute('role', 'img'); ren.domElement.setAttribute('aria-label', 'Prostorový pohled na záhon, otáčí se tažením');
  const kam = new T3.PerspectiveCamera(42, 1, Math.max(.05, velikost * .01), velikost * 20 + 50);
  S.add(new T3.HemisphereLight('#f4fbff', '#6c7a4a', 1.9));
  const sl = new T3.DirectionalLight('#fff0d0', 2.6), sever = { nahore: [0, -1], dole: [0, 1], vlevo: [-1, 0], vpravo: [1, 0] }[m.sever] || [0, -1];
  if (m.severUhel) { const u = m.severUhel * Math.PI / 180, [a, b] = sever; sever[0] = a * Math.cos(u) - b * Math.sin(u); sever[1] = a * Math.sin(u) + b * Math.cos(u); }
  sl.position.set((-sever[0] * .8 - sever[1] * .35) * velikost * 2, velikost * 2.4, (-sever[1] * .8 + sever[0] * .35) * velikost * 2); // z jihu, trochu z boku
  sl.castShadow = true; sl.shadow.mapSize.set(2048, 2048);
  Object.assign(sl.shadow.camera, { left: -velikost, right: velikost, top: velikost, bottom: -velikost, near: .1, far: velikost * 8 }); sl.shadow.bias = -.0008; sl.shadow.normalBias = .02;
  S.add(sl);
  const mat = (b, o = {}) => new T3.MeshLambertMaterial({ color: b, ...o });
  const kvadr = (x, y, z, w, h, d, b, o) => { const q = new T3.Mesh(new T3.BoxGeometry(w, h, d), mat(b, o)); q.position.set(x, y, z); q.castShadow = !o; q.receiveShadow = true; S.add(q); return q; };
  const X = x => (x - W / 2) * cm, Zz = y => (y - H / 2) * cm;
  const trava = new T3.Mesh(new T3.CircleGeometry(velikost * 6, 48), mat('#8fb468')); trava.rotation.x = -Math.PI / 2; trava.position.y = -.01; trava.receiveShadow = true; S.add(trava);
  const vyskaZony = z => m.typ === 'sad' ? .02 : m.typ === 'nadoby' ? z.hl * cm : m.typ === 'vyvyseny' ? (m.hloubka || 40) * cm : .06;
  const deska = (o, h, b) => { // plocha libovolného tvaru
    const t = new T3.Shape(o.map(([x, y]) => new T3.Vector2(X(x), -Zz(y)))), q = new T3.Mesh(new T3.ExtrudeGeometry(t, { depth: h, bevelEnabled: false }), mat(b)); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; S.add(q);
  };
  for (const d of obrys && m.diry || []) deska(d, .06, '#b9b4a6');
  if (obrys && zony.length > 1) deska(obrys, .03, '#c9b68e');
  else if (m.typ !== 'nadoby' && zony.length > 1) kvadr(0, .0, 0, W * cm, .03, H * cm, '#c9b68e');
  for (const c of cesty) { if (!obrys) kvadr((c.x + c.w / 2 - W / 2) * cm, .02, (c.y + c.h / 2 - H / 2) * cm, c.w * cm, .05, c.h * cm, '#c4beb0'); else { const o = orez(obrys, c); if (o.length > 2) deska(o, .05, '#c4beb0'); } }
  for (const z of zony) {
    const h = vyskaZony(z), cx = X(z.x + z.w / 2), cz = Zz(z.y + z.h / 2);
    if (obrys) { const o = orez(obrys, z); if (o.length > 2) deska(o, h, m.typ === 'sad' ? '#86ab5e' : '#5c3b26'); }
    else if (z.tvar === 'kulaty') {
      const k = new T3.Mesh(new T3.CylinderGeometry(z.w / 2 * cm, z.w / 2 * .75 * cm, h, 28), mat('#c8683c')); k.position.set(cx, h / 2, cz); k.castShadow = k.receiveShadow = true; S.add(k);
      const p = new T3.Mesh(new T3.CircleGeometry(z.w / 2 * .9 * cm, 28), mat('#5c3b26')); p.rotation.x = -Math.PI / 2; p.position.set(cx, h + .002, cz); p.receiveShadow = true; S.add(p);
    } else {
      const b = z.tvar ? '#8a9a5b' : m.typ === 'vyvyseny' ? '#b5824b' : m.typ === 'sad' ? '#86ab5e' : '#6b4630';
      kvadr(cx, h / 2, cz, z.w * cm, h, z.h * cm, b); if (m.typ !== 'sad') kvadr(cx, h + .003, cz, (z.w - (b === '#6b4630' ? 0 : 5)) * cm, .008, (z.h - (b === '#6b4630' ? 0 : 5)) * cm, '#5c3b26');
    }
  }
  if (m.typ === 'sklenik') {
    const h = 1.9, st = .6, sklo = { transparent: true, opacity: .13, side: T3.DoubleSide, depthWrite: false }, w = W * cm, d = H * cm, sv = W <= H;
    kvadr(-w / 2, h / 2, 0, .01, h, d, '#bfe3e6', sklo); kvadr(w / 2, h / 2, 0, .01, h, d, '#bfe3e6', sklo); kvadr(0, h / 2, -d / 2, w, h, .01, '#bfe3e6', sklo); kvadr(0, h / 2, d / 2, w, h, .01, '#bfe3e6', sklo);
    const k = (sv ? w : d) / 2, del = sv ? d : w, sikmo = Math.hypot(k, st), u = Math.atan2(st, k);
    for (const p of [-1, 1]) { const q = sv ? kvadr(p * k / 2, h + st / 2, 0, sikmo, .01, del, '#bfe3e6', sklo) : kvadr(0, h + st / 2, p * k / 2, del, .01, sikmo, '#bfe3e6', sklo); if (sv) q.rotation.z = -p * u; else q.rotation.x = p * u; }
    for (const a of [-1, 1]) for (const b of [-1, 1]) kvadr(a * w / 2, h / 2, b * d / 2, .04, h, .04, '#3d6b58');
    for (const a of [-1, 1]) { kvadr(a * w / 2, h, 0, .04, .04, d, '#3d6b58'); kvadr(0, h, a * d / 2, w, .04, .04, '#3d6b58'); }
    sv ? kvadr(0, h + st, 0, .05, .05, d, '#3d6b58') : kvadr(0, h + st, 0, w, .05, .05, '#3d6b58');
  }
  const koule = new T3.IcosahedronGeometry(1, 2), listek = new T3.IcosahedronGeometry(1, 1), steblo = new T3.ConeGeometry(.055, 1, 5); steblo.translate(0, .5, 0);
  const tyc = new T3.CylinderGeometry(.012, .012, 1, 6); tyc.translate(0, .5, 0);
  const kuzel = new T3.ConeGeometry(1, 1, 12), kostka = new T3.BoxGeometry(1, 1, 1); kuzel.translate(0, .5, 0); kostka.translate(0, .5, 0);
  const kmen = new T3.CylinderGeometry(.6, 1, 1, 8); kmen.translate(0, .5, 0);
  let skupina = new T3.Group(); S.add(skupina);
  let ziva = [], cisloBehu = 0;
  function rust(mes, nav) { // velikost rostlin v daném měsíci
    skupina.traverse(o => { if (o.isInstancedMesh) { o.material.dispose(); o.dispose(); } }); S.remove(skupina); skupina = new T3.Group(); S.add(skupina);
    const druhy = {}; ziva = []; const beh = ++cisloBehu;
    plan.rostliny.forEach((r, i) => { if (nav && !nav.videt.has(i)) return; const po = nav?.animace ? nav.nove.get(i) : null, k = r.id + (po != null ? '|n' : ''); (druhy[k] ||= []).push({ r, po }); });
    const den = iso(new Date(plan.rok, mes, 20)), M = new T3.Object3D();
    for (const [klic, rs] of Object.entries(druhy)) {
      const id = klic.split('|')[0], zivy = klic !== id;
      const p = R[id], t = terminy(id, m, plan.rok, plan.zalozeno), od = t.stoji ? `${plan.rok}-01-01` : (t.sazba || t.ven)[0], strom = p.druh === 'strom', drevina = p.kat !== 'bylina' && p.obecne, vyska = mira(p, m).v, zis = okraj(t, plan.rok);
      if (!nav && !p.trvalka && (den < od || den > zis[1])) continue;
      const podil = nav || strom || drevina ? 1 : p.trvalka ? (mes < 2 || mes > 10 ? .45 : mes < 4 ? .7 : 1) : Math.min(1, .18 + .82 * (new Date(den) - new Date(od)) / Math.max(1, new Date(zis[0]) - new Date(od)));
      const zraje = nav || (p.kvet ? !(t.prvni > plan.rok) && t.kvet[1] >= `${plan.rok}-${String(mes + 1).padStart(2, '0')}-01` && t.kvet[0] <= `${plan.rok}-${String(mes + 1).padStart(2, '0')}-31` : t.sklizen && den >= t.sklizen[0] && (!strom || den <= t.sklizen[1]));
      const zimni = !nav && !p.stalezeleny && (mes < 3 || mes > 9), vkvetu = !nav && zraje && drevina && p.kvet && p.kvet[0] < '05-10' && ['k', 'v'].includes(p.kresba.ozdoba), holy = zimni && strom && !vkvetu; // časně kvetoucí dřeviny jsou celé v květu
      const rozmer = [rs[0].r.w, rs[0].r.h].map(q => q * cm * .98), hrana = Math.min(...rozmer); // živý plot: řádek se spojí v souvislou stěnu
      rozmer[rozmer[0] > rozmer[1] ? 0 : 1] = Math.min(Math.max(...rozmer), Math.max(hrana, vyska * cm * .5));
      const kusu = p.per > 1 ? Math.min(p.per, 5) : 1, mista = [];
      rs.forEach(({ r, po }, i) => { const z = zony.find(z => r.x >= z.x - 1 && r.x <= z.x + z.w + 1 && r.y >= z.y - 1 && r.y <= z.y + z.h + 1), nap = r.w >= r.h;
        for (let k = 0; k < kusu; k++) { const o = kusu > 1 ? (k + .5) / kusu - .5 : 0; mista.push([X(r.x + (nap ? o * r.w : 0)), z ? vyskaZony(z) : 0, Zz(r.y + (nap ? 0 : o * r.h)), Math.min(nap ? r.w / kusu : r.w, nap ? r.h : r.h / kusu) * cm / 2, i * 7 + k, po]); } });
      for (const c of stavba(id)) {
        const [tvar, barva] = c, n = tvar === 'tyc' || tvar === 'kmen' ? 1 : tvar === 'stebla' ? c[2] : c[4];
        if (tvar === 'koule' && barva !== '#93c25b' && !zraje && !['zeli', 'kedluben', 'celer', 'repa'].includes(id)) continue;
        const I = new T3.InstancedMesh(tvar === 'kuzel' ? kuzel : tvar === 'kvadr' ? kostka : tvar === 'sloup' ? koule : tvar === 'kmen' ? kmen : tvar === 'tyc' ? tyc : tvar === 'stebla' ? steblo : tvar === 'koule' ? koule : listek, mat(tvar === 'kmen' ? '#7d5f3c' : tvar === 'tyc' ? '#a77b4a' : strom && !p.obecne && tvar === 'listy' && mes === 3 && id !== 'orech' ? (id === 'broskvon' ? '#efb4c8' : '#f6eef0') : (strom || drevina) && !p.stalezeleny && tvar !== 'koule' && mes === 9 ? '#c79a3c' : drevina && zimni && !['koule', 'kmen'].includes(tvar) && !vkvetu ? '#94785a' : vkvetu && tvar === 'listy' ? BARVY[p.kresba.barva][0] : barva), mista.length * n);
        I.castShadow = true; I.receiveShadow = tvar !== 'stebla'; let q = 0; const v = vyska * cm * podil;
        for (const [x, y, z, r0, sem] of mista) {
          const r = Math.min(Math.max(r0 * 1.1, .03), vyska * cm * .9) * (.45 + .55 * podil);
          for (let k = 0; k < n; k++) {
            const f = n > 1 ? k / (n - 1) : 0, a = tvar === 'listy' ? k * 2.15 + sem * 1.3 + (k % 2) * 1.2 : k * 2.4 + sem;
            if (tvar === 'kmen') { M.position.set(x, y, z); M.scale.set(vyska * cm * .025, vyska * cm * .75, vyska * cm * .025); M.rotation.set(0, a, 0); }
            else if (tvar === 'tyc') { M.position.set(x + .03, y, z); M.scale.set(1, p.v * cm, 1); M.rotation.set(0, 0, 0); }
            else if (tvar === 'stebla') { M.position.set(x, y, z); M.scale.set(Math.max(.25, r * 5), v, Math.max(.25, r * 5)); M.rotation.set(Math.cos(a) * .32, 0, Math.sin(a) * .32); }
            else if (tvar === 'kuzel') { const w = Math.min(r0, vyska * cm * .5) * (1 - f * .62); M.position.set(x, y + v * (.08 + .6 * f), z); M.scale.set(w, v * (.42 - .1 * f), w); M.rotation.set(0, a, 0); }
            else if (tvar === 'sloup') { const w = Math.min(r0, vyska * cm * .6) * .92; M.position.set(x, y + v * .52, z); M.scale.set(w, v * .48, w); M.rotation.set(0, 0, 0); }
            else if (tvar === 'kvadr') { const [sx, sz] = rozmer; M.position.set(x, y, z); M.scale.set(sx, v, sz); M.rotation.set(0, 0, 0); }
            else {
              const [, , vel, od2, , roz] = c, od3 = r * roz * (tvar === 'listy' ? .5 : .85), rr = holy ? vel * r * .22 : strom && tvar === 'koule' ? Math.max(.05, vel * r) : tvar === 'koule' && n > 1 ? Math.min(vel * r * 2, .1) : vel * r;
              const vy = n === 1 ? v * od2 : strom ? v * (.5 + .44 * f) : tvar === 'listy' ? v * (.2 + .7 * f) : v * (od2 + (.85 - od2) * f);
              const kul = strom ? (tvar === 'koule' ? 1.25 : 1) * Math.sqrt(Math.max(.15, 1 - (2 * f - .8) ** 2 * .55)) : 1; // koruna je nahoře a dole užší
              M.position.set(x + (n > 1 ? Math.cos(a) * od3 * kul : 0), y + Math.max(vy, rr * .5), z + (n > 1 ? Math.sin(a) * od3 * kul : 0));
              M.scale.set(rr, tvar === 'listy' ? Math.max(rr * .55, v / n * .8) : rr, rr); M.rotation.set(0, a, 0);
            }
            M.updateMatrix(); I.setMatrixAt(q++, M.matrix);
          }
        }
        if (zivy) { I.frustumCulled = false; ziva.push({ I, puv: I.instanceMatrix.array.slice(), mista, n }); }
        skupina.add(I);
      }
    }
    for (const s of cary) { S.remove(s); s.material.map?.dispose(); s.material.dispose(); s.geometry?.dispose?.(); } cary = [];
    if (nav) for (const [i, k] of nav.koty.filter(k => !k.okraj).entries()) kota3(k, i);
    if (ziva.length) { const t0 = performance.now(), konecAnim = Math.max(...nav.nove.values()) + 450; const krok = () => { if (konec || beh !== cisloBehu) return; const t = performance.now() - t0; roste(t); kresli(); if (t < konecAnim) requestAnimationFrame(krok); }; roste(0); requestAnimationFrame(krok); }
    kresli();
  }
  function roste(t) { // každá rostlina vyroste ze svého místa
    for (const { I, puv, mista, n } of ziva) {
      const A = I.instanceMatrix.array;
      mista.forEach(([x, y, z, , , po], j) => {
        const f = Math.min(1, Math.max(0, (t - po) / 450)), s = Math.max(.0001, 1 - (1 - f) ** 3), stred = [x, y, z];
        for (let q = j * n; q < (j + 1) * n; q++) for (let e = 0; e < 16; e++) { const v = puv[q * 16 + e]; A[q * 16 + e] = e === 15 ? 1 : e > 11 ? stred[e - 12] + s * (v - stred[e - 12]) : v * s; }
      });
      I.instanceMatrix.needsUpdate = true;
    }
  }
  let cary = [];
  function kota3(k, i) {
    const y = .12, a = new T3.Vector3(X(k.x1), y, Zz(k.y1)), b = new T3.Vector3(X(k.x2), y, Zz(k.y2)), nad = { depthTest: false, depthWrite: false, transparent: true };
    const c = new T3.Mesh(new T3.CylinderGeometry(velikost * .004, velikost * .004, Math.max(.001, a.distanceTo(b)), 6), new T3.MeshBasicMaterial({ color: '#a3195b', ...nad }));
    c.position.copy(a).lerp(b, .5); c.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), b.clone().sub(a).normalize()); c.renderOrder = 5;
    const p = document.createElement('canvas'), g = p.getContext('2d'); p.width = 256; p.height = 80; g.fillStyle = '#a3195b'; g.beginPath(); g.roundRect?.(0, 0, 256, 80, 14); if (!g.roundRect) g.rect(0, 0, 256, 80); g.fill(); g.fillStyle = '#fff'; g.font = '700 50px "Alegreya Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.text, 128, 43);
    const t = new T3.CanvasTexture(p); t.colorSpace = T3.SRGBColorSpace; const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, sizeAttenuation: false, ...nad })); s.scale.set(.13, .0406, 1); s.center.set(.5, i ? 1.5 + i * .6 : -.6); s.position.copy(c.position); s.renderOrder = 6;
    S.add(c, s); cary.push(c, s);
  }
  // vzdálenosti mezi stromy: čáry po zemi a popisky, které se při otáčení nepřekrývají
  const popisky = document.createElement('div'); popisky.className = 'metry3'; el.append(popisky);
  let useky = [], linky = new T3.Group(), ukazVzdal = false, vybrany = null; S.add(linky);
  const valec = new T3.CylinderGeometry(1, 1, 1, 6), tus = new T3.MeshBasicMaterial({ color: '#1c2a20', transparent: true, opacity: .75, depthTest: false, depthWrite: false });
  function vzdal(ano, jen = null) {
    ukazVzdal = ano && m.typ === 'sad'; vybrany = jen; linky.clear();
    useky = ukazVzdal ? rozestupy(plan.rostliny, jen).map(k => {
      const a = new T3.Vector3(X(k.x1), .1, Zz(k.y1)), b = new T3.Vector3(X(k.x2), .1, Zz(k.y2)), q = new T3.Mesh(valec, tus), t = velikost * (jen != null ? .0025 : .0015);
      q.position.copy(a).lerp(b, .5); q.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), b.clone().sub(a).normalize()); q.scale.set(t, a.distanceTo(b), t); q.renderOrder = 5; linky.add(q);
      const span = document.createElement('span'); span.textContent = metry(k.d) + (jen != null ? ' m' : ''); return { body: (jen == null ? [.5] : [.5, .65, .8, .95, .35]).map(f => k.i === jen || jen == null ? a.clone().lerp(b, f) : b.clone().lerp(a, f)), span };
    }) : [];
    popisky.replaceChildren(...useky.map(u => u.span)); kresli();
  }
  const naObraz = v => { const q = v.clone().project(kam); return [(q.x + 1) / 2 * el.clientWidth, (1 - q.y) / 2 * el.clientHeight, q.z]; };
  function rozmisti() {
    const mam = [];
    for (const { u, p } of useky.map(u => ({ u, p: u.body.map(naObraz) })).sort((a, b) => a.p[0][2] - b.p[0][2])) { // bližší mají přednost
      const w = u.span.textContent.length * 7 + 10, h = 20, posuny = vybrany == null ? [0] : [0, -h, h, -2 * h, 2 * h];
      const kde = posuny.flatMap(o => p.map(([x, y, z]) => [x, y + o, z])).find(([x, y, z]) => z < 1 && x > w / 2 && y > h / 2 && x < el.clientWidth - w / 2 && y < el.clientHeight - h / 2 && !mam.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 1 && Math.abs(o[1] - y) < h));
      u.span.hidden = !kde; if (kde) { mam.push([kde[0], kde[1], w]); u.span.style.transform = `translate(${kde[0]}px,${kde[1]}px) translate(-50%,-50%)`; }
    }
  }
  function klepnuti(ev) { // nejbližší strom nebo keř pod prstem
    const o = ren.domElement.getBoundingClientRect(), x = ev.clientX - o.left, y = ev.clientY - o.top; let nej = null;
    plan.rostliny.forEach((r, i) => {
      if (R[r.id].kat === 'bylina') return; const v = mira(R[r.id], m).v * cm, [ax, ay, z] = naObraz(new T3.Vector3(X(r.x), 0, Zz(r.y))), [bx, by] = naObraz(new T3.Vector3(X(r.x), v, Zz(r.y))); if (z > 1) return;
      const f = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (((bx - ax) ** 2 + (by - ay) ** 2) || 1))), d = Math.hypot(x - ax - f * (bx - ax), y - ay - f * (by - ay)), mez = Math.max(16, Math.hypot(bx - ax, by - ay) * .3);
      if (d < mez && (!nej || d / mez + z * 4 < nej.c)) nej = { i, c: d / mez + z * 4 };
    });
    vzdal(true, nej && nej.i !== vybrany ? nej.i : null);
  }
  // ovládání: myš levým posouvá a pravým otáčí, prst otáčí, dva prsty posouvají a přibližují
  const nejvyssi = Math.max(0, ...plan.rostliny.map(r => mira(R[r.id], m).v)) * cm;
  let uh = Math.atan2(-sever[0], -sever[1]), nak = m.typ === 'sad' ? .42 : .75, dal = Math.max(velikost * (m.typ === 'sad' ? 1.35 : 1.25), m.typ === 'sad' ? nejvyssi * 1.7 + velikost * .45 : 0, m.typ === 'sklenik' ? Math.max(4.2, velikost * 1.6) : Math.max(0, ...plan.rostliny.map(r => mira(R[r.id], m).v)) * .016) + .7, konec = false, cekam = false;
  uh += .5; let sx = 0, sz = 0; // kam se kamera dívá, od středu místa
  // posun po zemi, jako by se plocha držela pod prstem
  const posun = (dx, dy) => {
    const k = 2 * dal * Math.max(1, 1.25 / kam.aspect) * Math.tan(kam.fov * Math.PI / 360) / el.clientHeight, a = -dx * k, b = dy * k / Math.max(.4, Math.sin(nak)), mez = velikost * .6;
    sx = Math.min(mez, Math.max(-mez, sx + a * Math.cos(uh) - b * Math.sin(uh))); sz = Math.min(mez, Math.max(-mez, sz - a * Math.sin(uh) - b * Math.cos(uh))); kresli();
  };
  const otoc = (dx, dy) => { uh -= dx * .008; nak = Math.min(1.5, Math.max(.12, nak + dy * .006)); kresli(); };
  function kresli() { if (cekam || konec) return; cekam = true; requestAnimationFrame(() => { cekam = false; if (konec) return;
    const uzky = Math.max(1, 1.25 / kam.aspect), D = dal * uzky;
    kam.position.set(sx + Math.sin(uh) * Math.cos(nak) * D, Math.sin(nak) * D + .3, sz + Math.cos(uh) * Math.cos(nak) * D); kam.lookAt(sx, m.typ === 'sklenik' ? .9 : m.typ === 'sad' ? Math.max(1.2, nejvyssi * .38) : .35, sz); ren.render(S, kam); if (useky.length) rozmisti(); }); }
  const prsty = new Map(), c = ren.domElement; c.style.touchAction = 'none'; c.tabIndex = 0;
  const priblizit = k => { dal = Math.min(Math.max(velikost * 4, nejvyssi * 4), Math.max(velikost * .3, dal * k)); kresli(); };
  let tuk = null, tahne = null;
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('pointerdown', e => { tahne = e.pointerType !== 'mouse' || e.button || e.shiftKey || e.ctrlKey ? otoc : posun; tuk = prsty.size || e.button ? null : [e.clientX, e.clientY]; prsty.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    const p = prsty.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (tuk && Math.hypot(e.clientX - tuk[0], e.clientY - tuk[1]) > 6) tuk = null;
    if (prsty.size === 1) tahne(dx, dy);
    else { posun(dx / 2, dy / 2); const [o] = [...prsty].filter(([k]) => k !== e.pointerId).map(x => x[1]); priblizit(Math.hypot(p[0] - o[0], p[1] - o[1]) / Math.max(1, Math.hypot(e.clientX - o[0], e.clientY - o[1]))); }
    prsty.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const u of ['pointerup', 'pointercancel']) c.addEventListener(u, e => prsty.delete(e.pointerId));
  c.addEventListener('pointerup', e => { if (tuk && ukazVzdal) klepnuti(e); tuk = null; });
  c.addEventListener('wheel', e => { e.preventDefault(); priblizit(e.deltaY > 0 ? 1.1 : .9); }, { passive: false });
  c.addEventListener('keydown', e => { const k = (e.shiftKey ? { ArrowLeft: () => posun(40, 0), ArrowRight: () => posun(-40, 0), ArrowUp: () => posun(0, 40), ArrowDown: () => posun(0, -40) } : {})[e.key] || { ArrowLeft: () => uh += .15, ArrowRight: () => uh -= .15, ArrowUp: () => nak = Math.min(1.5, nak + .1), ArrowDown: () => nak = Math.max(.12, nak - .1), '+': () => priblizit(.9), '-': () => priblizit(1.1) }[e.key]; if (k) { e.preventDefault(); k(); kresli(); } });
  const vel = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; ren.setSize(w, h); kam.aspect = w / h; kam.updateProjectionMatrix(); kresli(); }); vel.observe(el);
  if (navod) rust(6, { ...navod, animace: false }); else rust(mesic);
  return { rust, vzdal, sazej: nav => rust(6, nav), priblizit, stred() { sx = sz = 0; kresli(); }, zrus() { konec = true; vel.disconnect(); ren.dispose(); ren.forceContextLoss?.(); el.replaceChildren(); } };
}
