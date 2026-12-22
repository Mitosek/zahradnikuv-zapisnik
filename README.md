# Zahradníkův zápisník

Web, který poradí kam, kdy a jak zasadit zeleninu, ovoce, stromy a bylinky. Zadáš místo a rostliny, vybereš cíl a dostaneš dva návrhy s plánkem, kalendářem a postupy.

## Spuštění
`npm start` a otevřít http://localhost:8080. Nic se neinstaluje ani nesestavuje. Testy: `npm test`.

Na web se nahrávají soubory `index.html`, `css`, `js`, `fonts`, `icons`, `vendor`, `manifest.webmanifest` a `sw.js`.

## Kde co je
- `js/plants.js`: rostliny, zdroje, sousedé. Po změně spusť `node docs/kontrola.mjs`.
- `js/katalog.js`: dalších 257 druhů v úsporných řádcích, dohromady 100 bylin, 100 keřů a 100 stromů
- `js/planner.js`: rozmístění a kontrola plánu
- `js/calendar.js`: termíny, postupy, úkoly
- `js/obce.js`, `js/obce-data.js`: hledání obcí a nadmořská výška bez internetu (RÚIAN © ČÚZK, CC BY 4.0; výšky Terrain Tiles z AWS Open Data: EU-DEM, SRTM)
- `js/nakup.js`: nákupní seznam semínek a sazenic
- `js/roky.js`: plány po letech, dědění stromů a trvalek, střídání
- `js/view3d.js`: 3D pohled
- `sw.js`, `js/offline.js`: fungování bez internetu a ikona na ploše; nový soubor je potřeba dopsat do seznamu v `sw.js`
- `js/cloud.js`, `js/config.js`: přihlášení, návod je v `docs/ucty.md`
- `docs/ke-kontrole.md`: údaje, které má projít zahradník

Počasí: [Open-Meteo](https://open-meteo.com/) (bezplatné jen pro nekomerční použití). 3D: three.js (MIT). Písma Alegreya, Alegreya Sans a Caveat (OFL).

## Tvar místa a katastr

Sad a záhon můžou mít libovolný tvar (`js/tvar.js`). Tvar se nakreslí ručně, nebo se u sadu načte podle katastrálního území a čísla parcely z veřejné služby ČÚZK nad daty RÚIAN (`js/katastr.js`, bez klíče). Posílá se jen název území a číslo parcely.

## Návod k sázení

`js/navod.js` z hotového plánu spočítá pořadí, polohu první rostliny a rozestupy. Stejné kroky přehrává pohled shora i 3D.
