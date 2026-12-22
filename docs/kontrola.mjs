// Vygeneruje docs/ke-kontrole.md z dat: node docs/kontrola.mjs
import { writeFileSync } from 'node:fs';
import { ROSTLINY, ZDROJE } from '../js/plants.js';
const d = x => x ? `${+x[0].slice(3)}. ${+x[0].slice(0, 2)}. až ${+x[1].slice(3)}. ${+x[1].slice(0, 2)}.` : 'ne';
writeFileSync(new URL('ke-kontrole.md', import.meta.url), `# Údaje ke kontrole

Termíny platí pro místo kolem 300 m n. m., web je posouvá podle výšky. Údaje pocházejí z úryvků uvedených stránek, celé stránky jsem neotevíral. Výška rostlin, zálivka, živiny, pracnost a výnosnost jsou obecné odhady.

## Kde si zdroje odporují nebo chybí
${ROSTLINY.filter(p => p.kontrola.length).map(p => `- **${p.n}:** ${p.kontrola.join(' ')}`).join('\n')}

## Všechny hodnoty
| Rostlina | Rozestup (cm) | Hloubka (cm) | Výsev doma | Výsev ven | Výsadba | Sklizeň | Zdroje |
|---|---|---|---|---|---|---|---|
${ROSTLINY.filter(p => !p.obecne).map(p => `| ${p.n} | ${p.r} × ${p.b}${p.per > 1 ? ` (${p.per} ks)` : ''} | ${p.hloubka ?? ''} | ${d(p.doma)} | ${d(p.ven)} | ${d(p.podzim || p.sazba)} | ${d(p.sklizen)} | ${p.zdroje.map(z => `[${ZDROJE[z][0]}](${ZDROJE[z][1]})`).join(', ')} |`).join('\n')}

## Obecné údaje bez zdroje
Těchto ${ROSTLINY.filter(p => p.obecne).length} druhů má běžné zahradnické hodnoty, které jsem v konkrétním zdroji neověřoval. Stačí projít a opravit, co nesedí. Hodnoty se mění v \`js/katalog.js\`.

| Rostlina | Rozestup (cm) | Výška (cm) | Výsev doma | Výsev ven | Výsadba | Sklizeň | Kvetení | Řez | Jedovatá |
|---|---|---|---|---|---|---|---|---|---|
${ROSTLINY.filter(p => p.obecne).map(p => `| ${p.n} | ${p.r} × ${p.b} | ${p.v} | ${d(p.doma)} | ${d(p.ven)} | ${d(p.podzim || p.sazba)} | ${d(p.sklizen)} | ${d(p.kvet)} | ${d(p.rez)} | ${p.jed ? 'ano' : ''} |`).join('\n')}
`);
