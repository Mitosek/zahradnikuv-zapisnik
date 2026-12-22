# Jak zapojit přihlášení

Bez tohohle web funguje, jen se zápisník ukládá v jednom zařízení. Názvy tlačítek ve Firebase se mohou časem trochu změnit.

1. **Projekt.** Na console.firebase.google.com vytvoř projekt. Google Analytics není potřeba. Stačí bezplatný tarif Spark.
2. **Přihlašování.** *Authentication > Get started > Email/Password* a zapni první přepínač.
3. **Databáze.** *Firestore Database > Create database*, umístění v Evropě, *production mode*. Na kartě *Rules* nahraď všechno obsahem souboru `docs/firestore.rules` a dej *Publish*.
4. **Údaje pro web.** *Project settings > Your apps > Web*, zaregistruj aplikaci (hosting není potřeba) a `projectId` a `apiKey` doplň do `js/config.js`.
5. **Zkouška.** Založ účet na počítači, přihlas se v mobilu a zkontroluj, že je vidět stejný plán.

## Na co myslet
- `apiKey` je veřejný identifikátor projektu, data chrání pravidla databáze. Soubor *service account* (JSON se slovem `private_key`) do webu nikdy nepatří.
- Jeden zápisník může mít nejvýš 1 MB. Bezplatný tarif má denní limity, pro pár lidí stačí.
- E-mail se při registraci neověřuje. Zapomenuté heslo řeší Firebase odkazem v e-mailu.
