// Uložení zápisníku do zařízení a přidání na plochu.
const NE = 'zahradnikuv-zapisnik.bez-plochy';
let vyzva = null, zmena = () => {};
const pamet = f => { try { return f(); } catch { return null; } };
const samostatne = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const plocha = {
  umi: false, pripraveno: false, nainstalovano: false,
  get ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
  get jde() { return !!vyzva; },
  get odmitnuto() { return !!pamet(() => localStorage.getItem(NE)); },
  odmitni() { pamet(() => localStorage.setItem(NE, '1')); zmena(); },
  async pridej() { const v = vyzva; if (!v) return; vyzva = null; v.prompt(); await v.userChoice; zmena(); },
};
export async function spustOffline(priZmene) {
  zmena = priZmene;
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || !document.querySelector('link[rel=manifest]')) return;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); vyzva = e; zmena(); });
  addEventListener('appinstalled', () => { vyzva = null; plocha.nainstalovano = true; zmena(); });
  try {
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    plocha.umi = true; plocha.nainstalovano = samostatne(); zmena();
    const r = await navigator.serviceWorker.ready; plocha.pripraveno = true; zmena();
    if (navigator.serviceWorker.controller) setTimeout(() => r.active?.postMessage('obnov'), 4000); // i to, co se dnes neotevřelo
    pamet(() => navigator.storage?.persist?.()); // ať prohlížeč plány nesmaže, když dochází místo
  } catch { /* náhledy a soukromá okna to nemusí dovolit, web funguje dál */ }
}
