// Údaje o rostlinách. Rozměry v cm, objemy v litrech.
// Termíny (MM-DD) platí pro polohu kolem 300 m n. m.; posun podle výšky řeší calendar.js.
//
// r, b      rozestup v řádku a mezi řádky
// per       kolik rostlin je v jednom políčku plánku (husté výsevy kreslíme po kouscích řádku)
// doma      výsev doma, ven = výsev rovnou ven, sazba = výsadba sazenic/cibulek/keřů
// podzim    lepší podzimní termín výsadby (česnek, jahody, keře)
// l, hl     objem zeminy na jedno políčko a nejmenší hloubka nádoby
// odstup    za kolik let smí stejná čeleď na totéž místo
// slunce, voda, zivin, prace, uroda   1 až 3
// sklenik   0 nehodí se, 1 půjde, 2 výborné
// kontrola  co se nepodařilo doložit nebo kde se zdroje rozcházejí

import { rozbal } from './katalog.js';

export const ZDROJE = {
  rhs_rajce: ['RHS: rajčata', 'https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own'],
  rhs_paprika: ['RHS: papriky', 'https://www.rhs.org.uk/vegetables/peppers/grow-your-own'],
  rhs_okurka: ['RHS: okurky', 'https://www.rhs.org.uk/vegetables/cucumbers/grow-your-own'],
  rhs_cuketa: ['RHS: cukety', 'https://www.rhs.org.uk/vegetables/courgettes/grow-your-own'],
  rhs_dyne: ['RHS: dýně', 'https://www.rhs.org.uk/vegetables/pumpkins/grow-your-own'],
  rhs_hrach: ['RHS: hrách', 'https://www.rhs.org.uk/vegetables/peas/grow-your-own'],
  rhs_fazol: ['RHS: fazole', 'https://www.rhs.org.uk/vegetables/french-beans/grow-your-own'],
  rhs_mrkev: ['RHS: mrkev', 'https://www.rhs.org.uk/vegetables/carrots/grow-your-own'],
  rhs_repa: ['RHS: červená řepa', 'https://www.rhs.org.uk/vegetables/beetroot/grow-your-own'],
  rhs_redkev: ['RHS: ředkvičky', 'https://www.rhs.org.uk/vegetables/radishes/grow-your-own'],
  rhs_brambory: ['RHS: brambory', 'https://www.rhs.org.uk/vegetables/potatoes/grow-your-own'],
  rhs_salat: ['RHS: salát', 'https://www.rhs.org.uk/vegetables/lettuce/grow-your-own'],
  rhs_spenat: ['RHS: špenát', 'https://www.rhs.org.uk/vegetables/spinach/grow-your-own'],
  rhs_cibule: ['RHS: cibule', 'https://www.rhs.org.uk/vegetables/onions/grow-your-own'],
  rhs_cesnek: ['RHS: česnek', 'https://www.rhs.org.uk/vegetables/garlic/grow-your-own'],
  rhs_porek: ['RHS: pórek', 'https://www.rhs.org.uk/vegetables/leeks/grow-your-own'],
  rhs_kedluben: ['RHS: kedlubny', 'https://www.rhs.org.uk/vegetables/kohl-rabi/grow-your-own'],
  rhs_brokolice: ['RHS: brokolice (calabrese)', 'https://www.rhs.org.uk/vegetables/calabrese/grow-your-own'],
  rhs_zeli: ['RHS: zelí', 'https://www.rhs.org.uk/vegetables/cabbages/grow-your-own'],
  rhs_celer: ['RHS: celer bulvový', 'https://www.rhs.org.uk/vegetables/celeriac/grow-your-own'],
  rhs_jahody: ['RHS: jahody', 'https://www.rhs.org.uk/fruit/strawberries/grow-your-own'],
  rhs_ovoce: ['RHS: plán ovocné zahrady', 'https://www.rhs.org.uk/education-learning/school-gardening/resources/food-growing/planning-a-fruit-garden'],
  rhs_rybiz: ['RHS: červený rybíz', 'https://www.rhs.org.uk/advice/grow-your-own/fruit/redcurrants'],
  rhs_bazalka: ['RHS: bazalka', 'https://www.rhs.org.uk/herbs/basil/grow-your-own'],
  rhs_pazitka: ['RHS: pažitka', 'https://www.rhs.org.uk/herbs/chives/grow-your-own'],
  rhs_petrzel: ['RHS: petrželka', 'https://www.rhs.org.uk/herbs/parsley/grow-your-own'],
  rhs_tymian: ['RHS: tymián', 'https://www.rhs.org.uk/herbs/thyme/grow-your-own'],
  rhs_mata: ['RHS: množení bylinek', 'https://www.rhs.org.uk/propagation/propagating-herbs'],
  rhs_plan: ['RHS: tabulka plodin', 'https://www.rhs.org.uk/education-learning/school-gardening/resources/food-growing/vegetable-crop-planner'],
  rhs_nadoby: ['RHS: zelenina v nádobách', 'https://www.rhs.org.uk/vegetables/containers'],
  muni: ['Masarykova univerzita: spony zelenin', 'https://is.muni.cz/el/ped/jaro2010/Bi2MP_PESD/um/spony_zelenin.pdf'],
  umd: ['University of Maryland: nádoby', 'https://extension.umd.edu/resource/types-containers-growing-vegetables'],
  csu: ['Colorado State: nádoby', 'https://extension.colostate.edu/resource/vegetable-gardening-in-containers'],
  tamu: ['Texas A&M: nádoby', 'https://aggie-horticulture.tamu.edu/vegetable/files/2010/10/E-545_vegetable_gardening_containers.pdf'],
  almanac: ['Almanac: velikosti nádob', 'https://almanac.com/container-size-chart'],
  frassio: ['FRASSiO: pěstitelský kalendář', 'https://www.frassio.cz/a/pestitelsky-kalendar'],
  hnojik_sklenik: ['Hnojík: kalendář skleníku', 'https://hnojik.cz/kalendar-skleniku-zelenina/'],
  receptar_sklenik: ['iReceptář: pěstování ve skleníku', 'https://www.ireceptar.cz/zahrada/pestovani-ve-skleniku-okurky-rajcata-papriky-reva-salat-kedlubny.html'],
  izahradkar: ['iZahrádkář: skleník v květnu', 'https://izahradkar.cz/zelenina-ve-skleniku-prerostle-sazenice-paprik-opora-pro-rajcata/'],
  celer_cz: ['Co zasadit: celer', 'https://cozasadit.cz/rostlina/celer'],
  celer_rec: ['iReceptář: celer', 'https://www.ireceptar.cz/zahrada/jak-vysazovat-zalevat-a-hnojit-bulvovy-listovy-a-rapikaty-celer.html'],
  petrzel_cz: ['Pěstík: petržel', 'https://www.pestik.cz/a/petrzel-a-jeji-pestovani'],
  koren_cz: ['Pěstík: kořenová zelenina', 'https://www.pestik.cz/a/korenova-zelenina-pruvodce-pestovanim'],
  cesnek_nkz: ['Naše krásná zahrada: ozimý česnek', 'https://www.nkz.cz/praxe/uzitkova-zahrada/vysadba-ozimeho-cesneku-pouzivejte-jen-sadbovy-sazejte-co-nejpozdeji'],
  cesnek_cz: ['Co zasadit: česnek', 'https://cozasadit.cz/rostlina/cesnek'],
  jahody_cz: ['ČeskéStavby: výsadba jahod v srpnu', 'https://www.ceskestavby.cz/clanky/chcete-v-pristim-roce-opravdu-velkou-urodu-jahod-vysadte-je-prave-nyni-v-srpnu-35080.html'],
  maliny_cz: ['Novinky: maliník a ostružiník', 'https://www.novinky.cz/clanek/bydleni-zahrada-malinik-a-ostruzinik-172602'],
  boruvky_cz: ['Pěstík: kanadské borůvky', 'https://pestik.cz/cs/content/1433-pestovani-kanadske-boruvky-na-zahrade'],
  srpen_cz: ['Kutilové: co sázet v srpnu', 'https://kutilove.cz/clanek-101760-co-sazet-v-srpnu-12-druhu-zeleniny-na-podzimni-sklizen.html'],
  // stromy
  spony: ['Prodej stromků: vzdálenosti při výsadbě', 'https://prodejstromku.cz/prakticke-informace/poradna/vzdalenosti-jednotlivych-kmennych-tvaru-ovocnych-drevin-pri-vysadbe'],
  hnojik_stromy: ['Hnojík: ovocné stromy', 'https://hnojik.cz/ovocne-stromy-pestovani/'],
  navod_jablon: ['Zahradní centrum Strakovo: jabloně', 'https://www.zcstrakovo.cz/wp-content/uploads/2018/03/Navod-na-pestovani-jabloni.pdf'],
  navod_hrusen: ['Návod na pěstování hrušní', 'https://d2fvkj3bgucdmd.cloudfront.net/wp-content/uploads/2018/03/05214113/Navod-na-pestovani-hrusni.pdf'],
  navod_merunky: ['Zahradní centrum Strakovo: meruňky', 'https://www.zcstrakovo.cz/wp-content/uploads/2018/03/Navod-na-pestovani-merunek.pdf'],
  rez_denik: ['Deník: řez ovocných stromů', 'https://www.denik.cz/zahrada/rez-ovocnych-stromu/'],
  rez_letni: ['ČeskéStavby: letní řez peckovin', 'https://www.ceskestavby.cz/clanky/letni-rez-peckovin-proc-vzit-nuzky-do-ruky-hned-po-sklizni-anebo-i-pri-ni-36244.html'],
  sady_novinky: ['Novinky: výsadba ovocných stromků', 'https://www.novinky.cz/clanek/bydleni-zahrada-je-cas-na-vysadbu-mladych-ovocnych-stromku-40493261'],
  opyl_cz: ['Novinky: vybíráme ovocné stromy', 'https://www.novinky.cz/clanek/bydleni-zahrada-vybirame-ovocne-stromy-40209287'],
  kdoule_cz: ['ČeskéStavby: kdouloň', 'https://www.ceskestavby.cz/rostliny/kdoulon.html'],
  kdoule_plakat: ['RVP: méně známé ovocné druhy', 'https://clanky.rvp.cz/wp-content/upload/prilohy/22415/plakat___mene_zname_ovocne_druhy_4.pdf'],
  liska_cz: ['Novinky: líska obecná', 'https://www.novinky.cz/clanek/bydleni-zahrada-ker-na-zahrade-liska-obecna-40210591'],
  orech_cz: ['ČeskéStavby: ořešák královský', 'https://www.ceskestavby.cz/rostliny/juglans-oresak.html'],
  orech_rez: ['ČeskéStavby: řez ořešáků', 'https://www.ceskestavby.cz/clanky/oresaky-se-drive-vubec-nerezaly-dnes-se-vsak-jiz-tvaruji-mohou-za-to-rouby-29974.html'],
  // společné podklady
  mraz: ['INFOMET: průměrné datum posledního mrazu', 'http://www.infomet.cz/index.php?id=read&idd=1366537702'],
  mraz2: ['Meteocentrum: mrazový den', 'https://www.meteocentrum.cz/zpravy/23112200-co-je-to-mrazovy-nebo-ledovy-den'],
  stridani: ['Hnojík: osevní postup', 'https://hnojik.cz/osevni-postup/'],
  stridani2: ['Sazenička: osevní postup', 'https://sazenicka.cz/osevni-postup/'],
  sousede: ['ČeskéStavby: které rostliny se nesnáší', 'https://www.ceskestavby.cz/clanky/ktere-rostliny-se-mezi-sebou-nesnasi-24714.html'],
  sousede2: ['University of Minnesota: společná výsadba', 'https://extension.umn.edu/planting-and-growing-guides/companion-planting-home-gardens'],
  sousede3: ['UMass: společná výsadba', 'https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/companion-planting-in-vegetable-garden'],
};

export const CELEDI = {
  lilkovite: 'lilkovité', tykvovite: 'tykvovité', bobovite: 'bobovité', mirikovite: 'miříkovité',
  brukvovite: 'brukvovité', merlikovite: 'merlíkovité', hvezdnicovite: 'hvězdnicovité',
  cibuloviny: 'cibulovité', ruzovite: 'růžovité', meruzalkovite: 'meruzalkovité',
  vresovcovite: 'vřesovcovité', hluchavkovite: 'hluchavkovité',
  brizovite: 'břízovité', oresakovite: 'ořešákovité',
};

const D = { slunce: 3, voda: 2, zivin: 2, prace: 2, uroda: 2, sklenik: 0, per: 1, odstup: 4, kontrola: [] };
const P = (id, n, lat, celed, druh, o) => ({ ...D, id, n, lat, celed, druh, ...o });

export const ROSTLINY = [
  // ---------- plodová ----------
  P('rajce', 'Rajče tyčkové', 'Solanum lycopersicum', 'lilkovite', 'zelenina', {
    r: 50, b: 70, v: 180, hloubka: 1, teplo: 18, choulostive: true, l: 20, hl: 30, voda: 3, zivin: 3, prace: 3, uroda: 3, sklenik: 2,
    doma: ['03-10', '04-05'], sazba: ['05-15', '06-05'], sklizen: ['07-20', '10-05'],
    vysad: 'Zasaď ho hluboko, první listy těsně nad zem. Ze zasypaného stonku vyrostou další kořeny. Hned zapíchni oporu.',
    pece: 'Jednou týdně vyvaž stonek k tyči a vylom boční výhony v paždí listů. Zalévej pravidelně ke kořenům, ne na listy. Od prvních plodů přihnojuj asi jednou za dva týdny.',
    sber: 'Trhej plně vybarvená, i se stopkou. Zelená na konci sezóny nech dozrát doma vedle banánu.',
    zdroje: ['rhs_rajce', 'muni', 'umd', 'hnojik_sklenik', 'izahradkar'],
    kontrola: ['Rozestup: zdroje uvádějí 45 až 70 cm, volíme 50 × 70.'] }),
  P('rajce_ker', 'Rajče keříčkové', 'Solanum lycopersicum', 'lilkovite', 'zelenina', {
    r: 45, b: 50, v: 70, hloubka: 1, teplo: 18, choulostive: true, l: 12, hl: 25, voda: 3, zivin: 3, prace: 1, uroda: 2, sklenik: 1,
    doma: ['03-10', '04-05'], sazba: ['05-15', '06-05'], sklizen: ['07-15', '09-30'],
    vysad: 'Zasaď ho o kousek hlouběji, než rostlo v květináči.',
    pece: 'Boční výhony nevylamuj, na nich budou plody. Pod těžké větve dej podpěru nebo slámu. Zalévej ke kořenům.',
    sber: 'Trhej průběžně, jak se vybarvují.',
    zdroje: ['rhs_rajce', 'csu', 'umd'], kontrola: ['Objem nádoby: zdroje uvádějí 8 až 19 l podle odrůdy.'] }),
  P('paprika', 'Paprika', 'Capsicum annuum', 'lilkovite', 'zelenina', {
    r: 45, b: 50, v: 70, hloubka: 1, teplo: 20, choulostive: true, l: 12, hl: 30, voda: 3, zivin: 3, prace: 2, uroda: 2, sklenik: 2,
    doma: ['02-20', '03-20'], sazba: ['05-20', '06-10'], sklizen: ['07-25', '10-05'],
    vysad: 'Sázej až do prohřáté půdy, stejně hluboko, jako rostla v květináči.',
    pece: 'Drž půdu vlhkou, jinak shazuje květy. Když jsou noci pod 12 °C, přestává růst, tak ji přikryj netkanou textilií.',
    sber: 'Můžeš trhat zelené, ale vybarvené jsou sladší. Odstřihávej je i se stopkou.',
    zdroje: ['rhs_paprika', 'umd', 'csu', 'hnojik_sklenik'],
    kontrola: ['Hloubka výsevu 1 cm není v nalezených zdrojích.', 'Rozestup: RHS 38 až 45 cm, ve skleníku se uvádí i 60 cm.'] }),
  P('okurka', 'Okurka salátová', 'Cucumis sativus', 'tykvovite', 'zelenina', {
    r: 40, b: 100, v: 180, hloubka: 2, teplo: 20, choulostive: true, l: 19, hl: 30, voda: 3, zivin: 3, prace: 3, uroda: 3, sklenik: 2,
    doma: ['04-10', '05-05'], sazba: ['05-15', '06-10'], sklizen: ['07-01', '09-20'],
    vysad: 'Nesázej hlouběji, než rostla, jinak zahnívá stonek. Natáhni k ní provázek nebo síť.',
    pece: 'Zalévej často odstátou vodou a veď ji po provázku nahoru. Ve skleníku přes den větrej, ale nenech ji vyschnout.',
    sber: 'Sklízej mladé plody několikrát týdně, přerostlé brzdí další.',
    zdroje: ['rhs_okurka', 'receptar_sklenik', 'umd'],
    kontrola: ['Termín do skleníku: jeden zdroj uvádí duben, jiný druhou půlku května.'] }),
  P('okurka_nak', 'Okurka nakládačka', 'Cucumis sativus', 'tykvovite', 'zelenina', {
    r: 30, b: 100, v: 40, hloubka: 2, teplo: 20, choulostive: true, l: 19, hl: 30, voda: 3, zivin: 3, prace: 2, uroda: 3, sklenik: 0,
    ven: ['05-15', '06-05'], sklizen: ['07-05', '09-05'],
    vysad: 'Zasej 2 až 3 semínka na jedno místo a nech nejsilnější rostlinu.',
    pece: 'Zalévej ke kořenům vlažnou vodou. Půdu přikryj slámou, plody zůstanou čisté.',
    sber: 'Sbírej obden, dokud jsou malé.',
    zdroje: ['rhs_okurka', 'frassio', 'umd'],
    kontrola: ['Vzdálenost řádků 100 cm je odhad pro plazivé odrůdy.'] }),
  P('cuketa', 'Cuketa', 'Cucurbita pepo', 'tykvovite', 'zelenina', {
    r: 90, b: 90, v: 70, hloubka: 2, teplo: 18, choulostive: true, l: 20, hl: 35, voda: 3, zivin: 3, prace: 1, uroda: 3, sklenik: 0, max: 2,
    doma: ['04-15', '05-05'], sazba: ['05-15', '06-10'], sklizen: ['07-01', '10-01'],
    vysad: 'Dej do jamky kompost. Kolem nech opravdu metr místa, rychle ho zaplní.',
    pece: 'Zalévej hodně, ale ke kořenům. Staré listy u země odřezávej.',
    sber: 'Sklízej plody dlouhé 10 až 20 cm. Čím častěji trháš, tím víc jich naroste.',
    zdroje: ['rhs_cuketa', 'csu', 'rhs_plan'], kontrola: ['Objem nádoby: zdroje uvádějí 11 až 38 l.'] }),
  P('dyne', 'Dýně Hokkaidó', 'Cucurbita maxima', 'tykvovite', 'zelenina', {
    r: 150, b: 150, v: 50, hloubka: 2, teplo: 18, choulostive: true, l: 40, hl: 40, voda: 3, zivin: 3, prace: 1, uroda: 3, sklenik: 0, max: 2,
    doma: ['04-15', '05-05'], sazba: ['05-15', '06-10'], sklizen: ['09-10', '10-10'],
    vysad: 'Sázej na kraj záhonu, výhony můžeš vést ven na trávník.',
    pece: 'Zalévej ke kořenům. Pod zrající dýně dej prkénko, ať nehnijí.',
    sber: 'Sklízej před prvním mrazem a nech aspoň 10 cm stopky, déle vydrží.',
    zdroje: ['rhs_dyne', 'frassio'], kontrola: ['Objem nádoby 40 l je odhad.'] }),
  // ---------- luskoviny ----------
  P('hrach', 'Hrách', 'Pisum sativum', 'bobovite', 'zelenina', {
    r: 7.5, b: 30, per: 4, v: 80, hloubka: 5, l: 10, hl: 25, slunce: 2, zivin: 1, prace: 2, uroda: 1,
    ven: ['03-20', '05-10'], sklizen: ['06-10', '07-25'],
    vysad: 'Vysévej do rýhy a hned vedle zapíchni větvičky nebo síť, po kterých poleze.',
    pece: 'Nejvíc vody potřebuje, když kvete a nasazuje lusky.',
    sber: 'Trhej každé dva až tři dny, jinak přestane kvést. Po sklizni nech kořeny v zemi.',
    zdroje: ['rhs_hrach', 'rhs_nadoby', 'frassio'], kontrola: ['Začátek výsevu: RHS březen, české kalendáře spíš duben.'] }),
  P('fazol', 'Fazol keříčkový', 'Phaseolus vulgaris', 'bobovite', 'zelenina', {
    r: 10, b: 45, per: 3, v: 45, hloubka: 5, choulostive: true, l: 7.5, hl: 20, zivin: 1, prace: 1, uroda: 2,
    ven: ['05-10', '06-30'], sklizen: ['07-15', '09-15'],
    vysad: 'Vysévej až do prohřáté půdy, ve studené semena shnijí.',
    pece: 'Okopej a trochu přihrň ke stonkům. Zalévej hlavně při kvetení.',
    sber: 'Trhej mladé lusky dlouhé kolem 10 cm. Syrové fazole jsou jedovaté, vždy je uvař.',
    zdroje: ['rhs_fazol', 'rhs_plan', 'umd'], kontrola: ['Rozestup: RHS na různých stránkách uvádí 10 i 15 cm.'] }),
  P('fazol_tyc', 'Fazol tyčový', 'Phaseolus vulgaris', 'bobovite', 'zelenina', {
    r: 20, b: 60, v: 200, hloubka: 5, choulostive: true, l: 15, hl: 45, zivin: 1, prace: 2, uroda: 3, sklenik: 0,
    ven: ['05-15', '06-20'], sklizen: ['07-25', '09-25'],
    vysad: 'Nejdřív postav tyče, potom ke každé zasej 1 až 2 semínka.',
    pece: 'Mladé výhony naveď na tyč. Zalévej hlavně při kvetení.',
    sber: 'Trhej pravidelně mladé lusky. Syrové fazole jsou jedovaté, vždy je uvař.',
    zdroje: ['rhs_fazol'], kontrola: ['Vzdálenost tyčí 20 cm a objem nádoby jsou odhady.'] }),
  // ---------- kořenová ----------
  P('mrkev', 'Mrkev', 'Daucus carota', 'mirikovite', 'zelenina', {
    r: 5, b: 25, per: 5, v: 30, hloubka: 1, l: 7.5, hl: 25, slunce: 2, prace: 2, uroda: 2, sklenik: 0,
    ven: ['03-20', '07-01'], sklizen: ['06-25', '10-25'],
    vysad: 'Sej řídce do vlhké rýhy. Klíčí pomalu, tak řádek označ pár ředkvičkami.',
    pece: 'Vyjednoť na 5 cm, nejlíp po dešti. Čerstvě hnojená půda jí vadí, kořeny se větví.',
    sber: 'Rané odrůdy asi po 90 dnech, pozdní až po 180. Na uskladnění vyrývej v říjnu.',
    zdroje: ['rhs_mrkev', 'umd', 'frassio'], kontrola: [] }),
  P('petrzel', 'Petržel kořenová', 'Petroselinum crispum', 'mirikovite', 'zelenina', {
    r: 7, b: 30, per: 4, v: 35, hloubka: 1, l: 10, hl: 30, slunce: 2, prace: 2, uroda: 1,
    ven: ['03-01', '04-20'], sklizen: ['09-15', '11-10'],
    vysad: 'Sej co nejdřív na jaře. Klíčí klidně čtyři týdny, řádek nesmí vyschnout.',
    pece: 'Vyjednoť na 7 cm a plej, dokud je malá.',
    sber: 'Vyrývej na podzim, část můžeš nechat v zemi do jara.',
    zdroje: ['petrzel_cz', 'koren_cz'], kontrola: ['Objem a hloubka nádoby jsou odhady.', 'Doba klíčení je obecná zkušenost bez zdroje.'] }),
  P('redkvicka', 'Ředkvička', 'Raphanus sativus', 'brukvovite', 'zelenina', {
    r: 4, b: 15, per: 5, v: 15, hloubka: 1, l: 5, hl: 13, slunce: 2, zivin: 1, prace: 1, uroda: 1, sklenik: 1,
    ven: ['03-10', '09-05'], sklizen: ['04-15', '10-10'],
    vysad: 'Zasej jen kousek řádku a za dva týdny další, ať nemáš všechno najednou.',
    pece: 'Zalévej pravidelně, jinak je pálivá a dřevnatá. V létě ji sej do polostínu.',
    sber: 'Hotová je za 4 až 6 týdnů. Nenech ji přerůst.',
    zdroje: ['rhs_redkev', 'csu', 'tamu', 'srpen_cz'], kontrola: [] }),
  P('repa', 'Červená řepa', 'Beta vulgaris', 'merlikovite', 'zelenina', {
    r: 10, b: 30, per: 3, v: 35, hloubka: 2.5, l: 6, hl: 20, slunce: 2, prace: 1, uroda: 2,
    ven: ['04-15', '06-30'], sklizen: ['07-10', '10-20'],
    vysad: 'Z jednoho klubíčka vyroste víc rostlin, později nech jen nejsilnější.',
    pece: 'Vyjednoť na 10 cm. Mladé lístky z probírky dej do salátu.',
    sber: 'Nejlepší je, když má bulva 4 až 7 cm. Listy ukruť, neřež.',
    zdroje: ['rhs_repa', 'csu', 'umd'], kontrola: ['Termín výsevu nebyl v nalezených zdrojích přesně uveden.', 'Rozestup: MU uvádí 8 × 20 cm.'] }),
  P('celer', 'Celer bulvový', 'Apium graveolens', 'mirikovite', 'zelenina', {
    r: 40, b: 40, v: 45, hloubka: 0, teplo: 18, l: 10, hl: 25, slunce: 2, voda: 3, zivin: 3, prace: 3, uroda: 2, choulostive: true,
    doma: ['02-15', '03-15'], sazba: ['05-15', '06-10'], sklizen: ['10-01', '11-05'],
    vysad: 'Nesázej hluboko, srdíčko musí zůstat nad zemí.',
    pece: 'Zalévej vydatně celé léto. Od srpna odhrň zem od bulvy a ulom spodní listy.',
    sber: 'Vyrývej v říjnu, než přijdou silnější mrazy.',
    zdroje: ['muni', 'rhs_celer', 'celer_cz', 'celer_rec'], kontrola: ['Objem nádoby je odhad.'] }),
  P('brambory', 'Brambory rané', 'Solanum tuberosum', 'lilkovite', 'zelenina', {
    r: 30, b: 60, v: 60, hloubka: 12, l: 20, hl: 30, zivin: 3, prace: 2, uroda: 3, choulostive: true,
    sazba: ['04-01', '04-25'], sklizen: ['06-20', '07-31'], hlizy: true,
    vysad: 'Pár týdnů předem nech hlízy doma na světle naklíčit. Sázej klíčky nahoru.',
    pece: 'Když jsou rostliny vysoké asi 20 cm, přihrň k nim zem. Mladou nať chraň před mrazem.',
    sber: 'Vyrývej, když kvetou nebo krátce potom. Zelené hlízy nejez.',
    zdroje: ['rhs_brambory', 'rhs_nadoby'], kontrola: ['Termín vychází z britských údajů, posunutých na duben.'] }),
  // ---------- listová a košťálová ----------
  P('salat', 'Salát hlávkový', 'Lactuca sativa', 'hvezdnicovite', 'zelenina', {
    r: 25, b: 30, v: 25, hloubka: 1, teplo: 15, l: 3, hl: 15, slunce: 2, prace: 1, uroda: 1, sklenik: 1, odstup: 3,
    doma: ['02-20', '03-31'], sazba: ['04-01', '05-10'], ven: ['04-01', '08-10'], sklizen: ['05-15', '10-10'],
    vysad: 'Sázej mělce, srdíčko nesmí být pod zemí.',
    pece: 'Zalévej ráno na zem. V horku vybíhá do květu, pomůže polostín a vláha.',
    sber: 'Řež ráno, když je hlávka pevná. Listové druhy otrhávej postupně zvenku.',
    zdroje: ['rhs_salat', 'muni', 'umd'], kontrola: ['Termín výsadby sazenic na záhon je odhad.', 'Odstup 3 roky je odhad.'] }),
  P('spenat', 'Špenát', 'Spinacia oleracea', 'merlikovite', 'zelenina', {
    r: 8, b: 30, per: 4, v: 20, hloubka: 2, l: 6, hl: 20, slunce: 2, prace: 1, uroda: 1, sklenik: 1, odstup: 3,
    ven: ['03-10', '04-20'], sklizen: ['04-25', '06-10'],
    vysad: 'Sej do řádků a po vzejití vyjednoť na 8 cm.',
    pece: 'Drž ho vlhký. Horko a sucho ho ženou do květu, proto se sází na jaře a potom v srpnu.',
    sber: 'Mladé listy trhej asi po měsíci, celé rostliny po dvou.',
    zdroje: ['rhs_spenat', 'srpen_cz', 'frassio'], kontrola: ['Hloubka: RHS uvádí 1,5 i 2,5 cm.', 'Objem nádoby a odstup 3 roky jsou odhady.'] }),
  P('kedluben', 'Kedluben', 'Brassica oleracea Gongylodes', 'brukvovite', 'zelenina', {
    r: 25, b: 30, v: 30, hloubka: 1, teplo: 16, l: 5, hl: 20, slunce: 2, prace: 1, uroda: 2, sklenik: 1,
    doma: ['02-15', '03-31'], sazba: ['04-01', '05-10'], ven: ['04-05', '08-01'], sklizen: ['05-25', '10-15'],
    vysad: 'Sázej malé sazenice, asi 5 cm vysoké. Větší špatně snášejí přesazení.',
    pece: 'Zalévej rovnoměrně, po suchu bulvy praskají. Proti motýlům pomůže síť.',
    sber: 'Sklízej, když je bulva velká jako tenisák.',
    zdroje: ['muni', 'rhs_kedluben', 'srpen_cz'], kontrola: ['Objem nádoby je odhad.'] }),
  P('brokolice', 'Brokolice', 'Brassica oleracea Italica', 'brukvovite', 'zelenina', {
    r: 45, b: 50, v: 60, hloubka: 2, teplo: 16, l: 19, hl: 25, slunce: 2, voda: 3, zivin: 3, prace: 2, uroda: 2,
    doma: ['03-01', '04-10'], sazba: ['04-25', '06-15'], sklizen: ['06-25', '10-10'],
    vysad: 'Sázej hlouběji, spodní listy těsně nad zemí, a pevně přitlač.',
    pece: 'Hned po výsadbě natáhni síť proti bělásku. Přihnojuj a zalévej.',
    sber: 'Řež růžici, dokud jsou poupata zavřená. Menší růžice pak dorostou po stranách.',
    zdroje: ['muni', 'rhs_brokolice', 'csu', 'frassio'], kontrola: ['Objem nádoby: zdroje uvádějí 8 až 19 l.'] }),
  P('zeli', 'Zelí hlávkové', 'Brassica oleracea Capitata', 'brukvovite', 'zelenina', {
    r: 50, b: 50, v: 40, hloubka: 1, teplo: 16, l: 19, hl: 25, slunce: 2, voda: 3, zivin: 3, prace: 2, uroda: 3,
    doma: ['03-01', '04-10'], sazba: ['04-20', '06-05'], sklizen: ['07-15', '10-31'],
    vysad: 'Sázej, když má sazenice 5 až 6 listů, a zem kolem ní ušlápni.',
    pece: 'Natáhni síť proti bělásku. Zalévej pravidelně, po suchu hlávky praskají.',
    sber: 'Sklízej, když je hlávka na dotek pevná.',
    zdroje: ['muni', 'rhs_zeli', 'csu', 'umd'], kontrola: ['Termíny výsevu a sklizně jsou obecné, liší se podle odrůdy.'] }),
  // ---------- cibulová ----------
  P('cibule', 'Cibule sazečka', 'Allium cepa', 'cibuloviny', 'zelenina', {
    r: 10, b: 25, per: 3, v: 45, hloubka: 2, l: 7.5, hl: 25, zivin: 2, prace: 1, uroda: 2, odstup: 5,
    sazba: ['03-15', '04-15'], sklizen: ['07-15', '09-10'], hlizy: true,
    vysad: 'Zatlač cibulku špičkou nahoru, má jen vykukovat.',
    pece: 'Plej, plevel ji snadno přeroste. Když nať začne žloutnout, přestaň zalévat.',
    sber: 'Sklízej, když nať polehne, a nech pár dní proschnout na slunci.',
    zdroje: ['rhs_cibule', 'almanac', 'stridani2', 'frassio'], kontrola: [] }),
  P('cesnek', 'Česnek', 'Allium sativum', 'cibuloviny', 'zelenina', {
    r: 12, b: 30, per: 2, v: 50, hloubka: 6, l: 5, hl: 25, prace: 1, uroda: 1, odstup: 5,
    sazba: ['03-01', '03-31'], podzim: ['10-05', '11-15'], sklizen: ['07-05', '07-31'], hlizy: true,
    vysad: 'Rozeber palici těsně před sázením a stroužky sázej špičkou nahoru.',
    pece: 'Plej a na jaře zalévej. Paličákům v červnu ulom květní stvol.',
    sber: 'Sklízej, když spodní listy žloutnou. Pak nech viset na suchém místě.',
    zdroje: ['rhs_cesnek', 'cesnek_nkz', 'cesnek_cz'], kontrola: ['Hloubka: zdroje uvádějí 5 až 10 cm.', 'Objem nádoby je odhad.'] }),
  P('porek', 'Pórek', 'Allium porrum', 'cibuloviny', 'zelenina', {
    r: 15, b: 30, per: 2, v: 60, hloubka: 1, teplo: 16, l: 8, hl: 30, slunce: 2, voda: 2, zivin: 3, prace: 2, uroda: 2, odstup: 5,
    doma: ['02-15', '03-20'], sazba: ['05-01', '06-15'], sklizen: ['09-01', '11-30'],
    vysad: 'Udělej 15 cm hlubokou díru, vlož sazenici a jen ji zalij. Zem se dosype sama.',
    pece: 'Během léta přihrnuj zem ke stonku, bude delší bílá část.',
    sber: 'Vyrývej podle potřeby od září, zimní odrůdy vydrží v zemi.',
    zdroje: ['rhs_porek', 'muni', 'frassio'], kontrola: ['Hloubka výsevu a objem nádoby jsou odhady.', 'Rozestup: MU 5 až 10 cm, RHS 15 až 20 cm.'] }),
  // ---------- ovoce ----------
  P('jahody', 'Jahody', 'Fragaria × ananassa', 'ruzovite', 'ovoce', {
    r: 35, b: 60, v: 25, hloubka: 0, l: 5, hl: 20, voda: 3, prace: 2, uroda: 2, sklenik: 0, trvalka: 4,
    sazba: ['03-20', '04-30'], podzim: ['08-10', '09-15'], sklizen: ['06-01', '07-10'],
    vysad: 'Srdíčko musí být přesně v úrovni země. Hlouběji hnije, výš usychá.',
    pece: 'Pod plody dej slámu. Šlahouny odstřihuj, pokud nechceš nové sazenice.',
    sber: 'Trhej celé červené, nejlíp ráno a i se stopkou. Po 3 až 4 letech založ záhon jinde.',
    zdroje: ['rhs_jahody', 'jahody_cz'], kontrola: ['Rozestup: české zdroje uvádějí 30 × 30 až 70 × 40 cm.', 'Objem nádoby je odhad.'] }),
  P('maliny', 'Maliny', 'Rubus idaeus', 'ruzovite', 'ovoce', {
    r: 45, b: 120, v: 150, hloubka: 5, l: 30, hl: 35, slunce: 2, voda: 3, prace: 2, uroda: 2, trvalka: 10,
    sazba: ['03-15', '04-20'], podzim: ['10-10', '11-20'], sklizen: ['07-01', '09-30'],
    vysad: 'Zasaď je k drátěnce. Počítej s tím, že se budou šířit do okolí.',
    pece: 'Vyvazuj výhony k drátu a půdu mulčuj. Výhony, které odplodily, vyřež u země.',
    sber: 'Trhej zralé, samy se pouštějí lůžka.',
    zdroje: ['rhs_ovoce', 'maliny_cz'], kontrola: ['Řádky: RHS 75 cm, české zdroje 200 cm a víc. Volíme 120 cm.', 'Hloubka, objem nádoby a životnost jsou odhady.'] }),
  P('rybiz', 'Rybíz červený', 'Ribes rubrum', 'meruzalkovite', 'ovoce', {
    r: 130, b: 150, v: 130, hloubka: 0, l: 50, hl: 45, slunce: 2, prace: 1, uroda: 2, trvalka: 12,
    sazba: ['03-10', '04-10'], podzim: ['10-01', '11-20'], sklizen: ['06-25', '07-31'],
    vysad: 'Vykopej širokou jámu, přidej kompost a po výsadbě pořádně zalij.',
    pece: 'Na konci zimy vyřež nejstarší větve u země a jaro zalévej.',
    sber: 'Trhej celé hrozny, až jsou plně červené.',
    zdroje: ['rhs_rybiz', 'rhs_ovoce'], kontrola: ['Termíny výsadby, sklizně a životnost nebyly v nalezených zdrojích přesně uvedeny.'] }),
  P('boruvka', 'Borůvka kanadská', 'Vaccinium corymbosum', 'vresovcovite', 'ovoce', {
    r: 110, b: 180, v: 130, hloubka: 0, l: 60, hl: 45, voda: 3, prace: 2, uroda: 2, trvalka: 15, kysela: true,
    sazba: ['03-15', '04-30'], podzim: ['10-01', '11-10'], sklizen: ['07-10', '09-10'],
    vysad: 'Potřebuje kyselou zem, pH zhruba 4 až 5. V běžné půdě ji dej do velké nádoby s rašelinovým substrátem.',
    pece: 'Zalévej dešťovou vodou, tvrdá z kohoutku jí vadí. Mulčuj kůrou.',
    sber: 'Počkej týden po zmodrání, budou sladší.',
    zdroje: ['boruvky_cz'], kontrola: ['pH: zdroje uvádějí 3,5 až 5,5.', 'Doba sklizně a životnost jsou odhady.'] }),
  // ---------- bylinky ----------
  P('bazalka', 'Bazalka', 'Ocimum basilicum', 'hluchavkovite', 'bylinka', {
    r: 20, b: 25, v: 35, hloubka: 0.5, teplo: 20, choulostive: true, l: 4, hl: 20, prace: 1, uroda: 1, sklenik: 2, odstup: 2,
    doma: ['03-15', '05-10'], sazba: ['05-20', '06-30'], sklizen: ['06-20', '09-25'],
    vysad: 'Ven až do tepla, chladné noci ji zničí.',
    pece: 'Zalévej ráno ke kořenům. Vrcholky zaštipuj, zhoustne.',
    sber: 'Odstřihuj celé vrcholky, ne jednotlivé listy.',
    zdroje: ['rhs_bazalka', 'umd'], kontrola: ['Hloubka výsevu a odstup jsou odhady.'] }),
  P('pazitka', 'Pažitka', 'Allium schoenoprasum', 'cibuloviny', 'bylinka', {
    r: 20, b: 20, v: 30, hloubka: 0.5, teplo: 16, l: 5, hl: 20, slunce: 2, prace: 1, uroda: 1, sklenik: 1, trvalka: 4,
    doma: ['03-01', '04-10'], sazba: ['05-01', '06-10'], sklizen: ['05-20', '10-15'],
    vysad: 'Sázej celé trsy, ne jednotlivé rostlinky.',
    pece: 'Odstřihuj květy, jestli chceš hlavně listy. Jednou za pár let trs rozděl.',
    sber: 'Stříhej asi 3 cm nad zemí, znovu obroste.',
    zdroje: ['rhs_pazitka'], kontrola: ['Životnost trsu je odhad.'] }),
  P('petrzelka', 'Petrželka naťová', 'Petroselinum crispum', 'mirikovite', 'bylinka', {
    r: 20, b: 25, v: 30, hloubka: 1, l: 8, hl: 25, slunce: 1, prace: 1, uroda: 1, sklenik: 1, odstup: 3,
    ven: ['03-20', '07-15'], sklizen: ['06-15', '11-10'],
    vysad: 'Klíčí pomalu, i několik týdnů. Řádek udržuj vlhký.',
    pece: 'Zalévej pravidelně, snese i polostín.',
    sber: 'Odstřihuj vnější stonky u země.',
    zdroje: ['rhs_petrzel', 'petrzel_cz'], kontrola: ['Konec výsevu a sklizeň jsou odhady.'] }),
  P('mata', 'Máta', 'Mentha', 'hluchavkovite', 'bylinka', {
    r: 30, b: 30, v: 45, hloubka: 5, l: 8, hl: 15, slunce: 1, voda: 3, prace: 1, uroda: 1, sklenik: 0, trvalka: 4, samotna: true,
    sazba: ['04-15', '06-10'], sklizen: ['06-01', '10-10'],
    vysad: 'Dej ji vždy do vlastního květináče. V záhonu zaroste všechno kolem.',
    pece: 'Hodně zalévej a na podzim ji seřízni.',
    sber: 'Nejvoňavější je těsně před květem.',
    zdroje: ['rhs_mata', 'umd'], kontrola: ['Termíny a objem nádoby jsou odhady.'] }),
  P('tymian', 'Tymián', 'Thymus vulgaris', 'hluchavkovite', 'bylinka', {
    r: 25, b: 25, v: 25, hloubka: 0.3, teplo: 18, l: 3, hl: 10, voda: 1, zivin: 1, prace: 1, uroda: 1, sklenik: 0, trvalka: 4,
    doma: ['03-01', '04-15'], sazba: ['05-10', '06-20'], sklizen: ['06-15', '10-10'],
    vysad: 'Chce propustnou zem, přimíchej písek.',
    pece: 'Zalévej málo, mokro mu vadí víc než sucho. Po odkvětu ho zastřihni.',
    sber: 'Stříhej větvičky, ale ne až do starého dřeva.',
    zdroje: ['rhs_tymian'], kontrola: ['Hloubka výsevu a termín výsadby jsou odhady.'] }),
  // ---------- stromy ----------
  // r, b, v platí pro zákrsek, velky pro čtvrtkmen a polokmen; opyl = potřebuje druhou odrůdu; plodi = za kolik let první úroda
  P('jablon', 'Jabloň', 'Malus domestica', 'ruzovite', 'strom', {
    r: 300, b: 350, v: 300, velky: { r: 500, b: 600, v: 500 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 25, plodi: 3, max: 12, uroda: 3, prace: 2, opyl: true,
    sazba: ['03-10', '04-15'], podzim: ['10-15', '11-30'], sklizen: ['08-10', '10-20'], rez: ['02-15', '03-31'],
    rezText: 'Prosvětli korunu, vyřež větve rostoucí dovnitř a ty, které se kříží. Řež v den, kdy nemrzne.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy. V červnu prober přebytečné plůdky, zbylé budou větší.',
    sber: 'Plod se má při pootočení sám pustit. Podzimní a zimní odrůdy skliď před mrazy.',
    zdroje: ['navod_jablon', 'spony', 'rez_denik', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.'] }),
  P('hrusen', 'Hrušeň', 'Pyrus communis', 'ruzovite', 'strom', {
    r: 300, b: 350, v: 320, velky: { r: 500, b: 600, v: 600 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 30, plodi: 4, max: 6, opyl: true,
    sazba: ['03-10', '04-15'], podzim: ['10-01', '11-20'], sklizen: ['08-10', '10-10'], rez: ['02-15', '03-31'],
    rezText: 'Prosvětli korunu a zkrať silně rostoucí výhony nahoře. Řež v den, kdy nemrzne.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy.',
    sber: 'Trhej ještě tvrdé, jakmile jdou lehce od stopky. Dozrají doma.',
    zdroje: ['navod_hrusen', 'spony', 'rez_denik', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.'] }),
  P('tresen', 'Třešeň', 'Prunus avium', 'ruzovite', 'strom', {
    r: 300, b: 350, v: 350, velky: { r: 800, b: 800, v: 700 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 25, plodi: 4, max: 4, opyl: true,
    sazba: ['03-10', '04-15'], podzim: ['10-15', '11-30'], sklizen: ['06-05', '07-15'], rez: ['07-01', '08-15'],
    rezText: 'Řež hned po sklizni, v zimě ne. Rány se v teple lépe hojí.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy. Před zráním natáhni síť proti ptákům.',
    sber: 'Trhej zralé i se stopkou, po utržení už nedozrají.',
    zdroje: ['hnojik_stromy', 'spony', 'rez_letni', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Některé nové odrůdy jsou samosprašné, ověř při nákupu.'] }),
  P('visen', 'Višeň', 'Prunus cerasus', 'ruzovite', 'strom', {
    r: 300, b: 350, v: 300, velky: { r: 450, b: 500, v: 450 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 20, plodi: 3, max: 4,
    sazba: ['03-10', '04-15'], podzim: ['10-15', '11-30'], sklizen: ['06-25', '07-31'], rez: ['07-15', '08-31'],
    rezText: 'Po sklizni zkrať převislé holé větve k mladému výhonu. Višeň potřebuje víc řezu než třešeň.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy.',
    sber: 'Trhej plně vybarvené, nejlíp i se stopkou.',
    zdroje: ['spony', 'rez_letni', 'rez_denik', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Rozestup velkých tvarů je odhad.'] }),
  P('svestka', 'Švestka', 'Prunus domestica', 'ruzovite', 'strom', {
    r: 300, b: 400, v: 350, velky: { r: 500, b: 600, v: 500 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 25, plodi: 4, max: 8,
    sazba: ['03-10', '04-15'], podzim: ['10-15', '11-30'], sklizen: ['08-10', '09-25'], rez: ['08-15', '09-15'],
    rezText: 'Po sklizni prosvětli korunu a vyřež suché a křížící se větve.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy.',
    sber: 'Trhej měkké a sladké, zralé jdou lehce setřást.',
    zdroje: ['hnojik_stromy', 'spony', 'rez_letni', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Samosprašnost záleží na odrůdě: Stanley je samosprašná, Čačanská najbolja ne.'] }),
  P('merunka', 'Meruňka', 'Prunus armeniaca', 'ruzovite', 'strom', {
    r: 400, b: 400, v: 350, velky: { r: 400, b: 600, v: 450 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 15, plodi: 4, max: 4,
    sazba: ['03-20', '04-25'], sklizen: ['07-05', '08-10'], rez: ['07-20', '08-31'],
    rezText: 'Řež za květu nebo po sklizni, nikdy v zimě. Velké rány zatři štěpařským voskem.',
    vysad: 'Vyber nejteplejší místo chráněné před větrem. Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy. Když má v době květu mrznout, menší strom přikryj netkanou textilií.',
    sber: 'Trhej vybarvené, které na dotek trochu povolí.',
    zdroje: ['navod_merunky', 'spony', 'rez_denik', 'sady_novinky', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Rozestup je doložený jen pro čtvrtkmen: 6 × 4 m.'] }),
  P('broskvon', 'Broskvoň', 'Prunus persica', 'ruzovite', 'strom', {
    r: 350, b: 400, v: 300, velky: { r: 400, b: 500, v: 400 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 12, plodi: 3, max: 4, prace: 3,
    sazba: ['03-20', '04-25'], sklizen: ['07-20', '09-10'], rez: ['04-10', '05-10'],
    rezText: 'Řež za květu nebo hned po odkvětu, a hodně. Plodí jen na loňských výhonech.',
    vysad: 'Vyber nejteplejší místo chráněné před větrem. Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy. Proti kadeřavosti stříkej brzy zjara, dokud jsou pupeny zavřené.',
    sber: 'Trhej, až slupka změní barvu a plod trochu povolí.',
    zdroje: ['rez_denik', 'sady_novinky', 'opyl_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Rozestup je odhad, v nalezených zdrojích chyběl.'] }),
  P('kdoule', 'Kdouloň', 'Cydonia oblonga', 'ruzovite', 'strom', {
    r: 300, b: 300, v: 300, velky: { r: 500, b: 550, v: 500 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 30, plodi: 4, max: 2, prace: 1,
    sazba: ['03-20', '04-25'], podzim: ['10-01', '11-15'], sklizen: ['09-20', '10-31'], rez: ['02-15', '03-31'],
    rezText: 'Stačí prosvětlit a vyřezat suché větve.',
    vysad: 'Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První dva roky v suchu vydatně zalévej. Kmen chraň před okusem a okolí drž bez trávy.',
    sber: 'Skliď žluté a voňavé, ještě před prvními silnými mrazy.',
    zdroje: ['kdoule_cz', 'kdoule_plakat'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Termín řezu není v nalezených zdrojích.'] }),
  P('liska', 'Líska', 'Corylus avellana', 'brizovite', 'strom', {
    r: 350, b: 400, v: 300, velky: { r: 400, b: 500, v: 400 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 30, plodi: 4, max: 6, slunce: 2, prace: 1, opyl: true,
    sazba: ['03-10', '04-15'], podzim: ['10-01', '11-30'], sklizen: ['08-25', '09-30'], rez: ['02-01', '03-15'],
    rezText: 'Vyřež nejstarší kmeny u země, nech jich 6 až 8.',
    vysad: 'Zasaď aspoň dva keře různých odrůd. Jámu prolij a kolem přidej mulč.',
    pece: 'V suchu zalévej, hlavně první roky. Odstraňuj výmladky od kořenů.',
    sber: 'Sbírej, až ořechy samy vypadávají z obalu.',
    zdroje: ['liska_cz'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Termíny sklizně a řezu jsou obecné.'] }),
  P('orech', 'Ořešák královský', 'Juglans regia', 'oresakovite', 'strom', {
    r: 900, b: 900, v: 800, velky: { r: 1000, b: 1000, v: 1200 }, hloubka: 0, l: 60, hl: 60, odstup: 0, trvalka: 60, plodi: 8, max: 1, uroda: 1, prace: 1,
    sazba: ['03-20', '04-25'], podzim: ['10-15', '11-20'], sklizen: ['09-10', '10-15'], rez: ['06-10', '08-31'],
    rezText: 'Řež jen když musíš, a to v létě. Vyřež suché a křížící se větve.',
    vysad: 'Počítej s velkým stromem, do malé zahrady nepatří. Místo roubu nech aspoň 10 cm nad zemí. Přidej kůl, jámu prolij a kolem kmene nech misku na zálivku.',
    pece: 'První roky v suchu zalévej, později si vodu najde sám.',
    sber: 'Sbírej spadané ořechy každý den, hned je zbav slupky a usuš.',
    zdroje: ['orech_cz', 'orech_rez'], kontrola: ['Doba do první úrody, výška a životnost jsou obecné odhady, záleží na podnoži a odrůdě.', 'Rozestup je odhad. Semenáč plodí až po 10 až 15 letech, roubovaný dřív.'] }),
];

ROSTLINY.push(...rozbal(P, CELEDI));
// Skupina pro výběr: bylina, keř, nebo strom. Líska a ovocné keře mají vlastní podrobné záznamy výš.
for (const p of ROSTLINY) p.kat = p.druh === 'ker' || ['maliny', 'rybiz', 'boruvka', 'liska'].includes(p.id) ? 'ker' : p.druh === 'strom' ? 'strom' : 'bylina';

export const R = Object.fromEntries(ROSTLINY.map(p => [p.id, p]));

// Rychlé plodiny vhodné před hlavní plodinou nebo po ní (viz zdroj srpen_cz).
export const PREDPLODINY = ['redkvicka', 'salat', 'spenat'];
export const NASLEDNE = [ // [id, výsev od, do, sklizeň od, do]
  ['kedluben', '07-10', '08-01', '10-01', '10-25'],
  ['salat', '07-20', '08-10', '09-20', '10-20'],
  ['redkvicka', '08-01', '09-05', '09-05', '10-15'],
  ['spenat', '08-15', '09-15', '10-05', '11-10'],
];

// Sousedé: [a, b, body, důvod]. Kromě společných chorob jde hlavně o tradici, ne o výzkum.
const dvojice = [
  ['mrkev', 'cibule cesnek porek salat hrach redkvicka paprika', 1, 'tradičně dobrá dvojice'],
  ['rajce rajce_ker', 'cibule cesnek mrkev salat bazalka celer', 1, 'tradičně dobrá dvojice'],
  ['paprika', 'cibule salat', 1, 'tradičně dobrá dvojice'],
  ['jahody', 'cesnek', 1, 'tradičně dobrá dvojice'],
  ['celer', 'salat spenat pazitka repa', 1, 'tradičně dobrá dvojice'],
  ['okurka okurka_nak', 'salat celer', 1, 'tradičně dobrá dvojice'],
  ['cibule', 'salat redkvicka repa', 1, 'tradičně dobrá dvojice'],
  ['brambory', 'fazol', 1, 'tradičně dobrá dvojice'],
  ['rajce rajce_ker', 'brambory', -3, 'mají stejnou plíseň a předávají si ji'],
  ['rajce rajce_ker', 'okurka okurka_nak', -1, 'rajče chce sucho na listech, okurka vlhko'],
  ['rajce rajce_ker', 'hrach dyne petrzel', -1, 'podle tradice si nesvědčí'],
  ['cibule cesnek', 'hrach fazol fazol_tyc', -1, 'podle tradice cibule brzdí luskoviny'],
  ['okurka okurka_nak', 'brambory redkvicka jahody kedluben zeli cibule cesnek', -1, 'podle tradice si nesvědčí'],
  ['orech', 'jablon hrusen tresen visen svestka merunka broskvon kdoule liska maliny rybiz', -1, 'ořešák okolní rostliny stíní a brzdí'],
  ['petrzel', 'salat', -1, 'podle tradice si nesvědčí'],
];
const mapa = new Map();
for (const [a, b, body, duvod] of dvojice)
  for (const x of a.split(' ')) for (const y of b.split(' ')) {
    mapa.set(x + '|' + y, { body, duvod }); mapa.set(y + '|' + x, { body, duvod });
  }
export const vztah = (a, b) => mapa.get(a + '|' + b) || null;

// Do sadu a okrasné zahrady patří stromy a keře. Stromy se jinde nenabízejí.
export const doSadu = p => p.kat !== 'bylina';
// Malé počáteční písmeno uprostřed věty, jména odrůd zůstanou velká.
export const male = n => n[0].toLowerCase() + n.slice(1);
