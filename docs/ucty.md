# Jak zapojit přihlášení

Bez tohohle web funguje, jen se zápisník ukládá v jednom zařízení. Názvy tlačítek v Supabase se mohou časem trochu změnit.

1. **Účet.** Na supabase.com si založ bezplatný účet a nový projekt. Region vyber v Evropě. Heslo k databázi si ulož, do webu nepatří.
2. **Databáze.** V projektu otevři *SQL Editor*, vlož celý obsah souboru `docs/supabase.sql` a spusť ho.
3. **Adresa a klíč.** V nastavení projektu najdi *Project URL* a veřejný klíč (*publishable* nebo *anon*). Doplň je do `js/config.js`.
   **Tajný klíč (*secret* nebo *service_role*) tam nikdy nedávej.** Obešel by ochranu všech zápisníků.
4. **Adresa webu.** V *Authentication > URL Configuration* nastav *Site URL* na adresu hotového webu a stejnou adresu přidej do *Redirect URLs*. Jinak nebudou fungovat odkazy z e-mailů.
5. **Zkouška.** Založ účet, potvrď e-mail, přihlas se na počítači i v mobilu a zkontroluj, že je vidět stejný plán.

## Na co myslet
- Bezplatný projekt se po delší době bez používání uspí (zhruba po týdnu). Data zůstanou, ale v Supabase se musí znovu zapnout. V zimě se to stane skoro jistě. Web mezitím funguje dál z uloženého zařízení.
- Vestavěné posílání e-mailů má v Supabase přísné limity a může posílat jen členům projektu. Pro víc lidí je potřeba připojit vlastní odesílání e-mailů (*SMTP*), nebo vypnout potvrzování e-mailu. Bez e-mailů ale nefunguje obnova zapomenutého hesla.
- Přihlášení nefunguje v soukromé ukázce v Claude, jen na opravdové adrese.
