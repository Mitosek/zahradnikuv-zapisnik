// Úsporný katalog dalších druhů pěstovaných v ČR. Řádky rozbaluje funkce rozbal() do stejného tvaru, jaký má plants.js.
// Údaje jsou obecné zahradnické hodnoty, ne opis z konkrétního zdroje, proto mají obecne: true a čekají na kontrolu.
//
// Období: '4b-5a' = 16. 4. až 15. 5. (a = první polovina, b = druhá, bez písmene celý měsíc).
// Kresba: tvar[-list] [ozdoba:barva]. Kreslí ji art.js a podle ní se skládá i 3D.

// id | název | latinsky | čeleď | kresba | výška m | šířka m | kvete | světlo, voda | řez | příznaky | sklizeň/první úroda | text ~ péče navíc
// řez: P po odkvětu, J předjaří, L léto, T tvarování, – neřeže se
// příznaky: j jehličnan, s stálezelený, x jedovatý, k kyselá půda, o chce druhou odrůdu, l popínavý
const STROMY = `
renkloda|Ryngle|Prunus domestica subsp. italica|růžovité|kul p:g|4|4||32|L|o|8b-9a/4|Trhej měkké a sladké plody, dlouho nevydrží.
mirabelka|Mirabelka|Prunus domestica subsp. syriaca|růžovité|kul p:z|4|4||32|L||8/4|Sklízej, až plody zežloutnou a jdou snadno od stopky.
bluma|Švestka japonská (bluma)|Prunus salicina|růžovité|kul p:c|3.5|3.5||32|L|o|7b-8/3|Trhej lehce měkké plody.~Kvete brzy, dej ji na místo chráněné před mrazem.
nektarinka|Nektarinka|Prunus persica var. nucipersica|růžovité|kul p:o|3|3.5||32|L||7b-8/3|Trhej, až plod povolí na lehký stisk.~Potřebuje teplé místo, nejlíp u jižní zdi.
sladkovisen|Sladkovišeň|Prunus × gondouinii|růžovité|kul p:c|4|4||32|L|o|6b-7a/4|Trhej za sucha i se stopkou.
mandlon|Mandloň obecná|Prunus dulcis|růžovité|kul k:r|4|4||31|L|o|9-10a/4|Sbírej, až oplodí samo praská.~Hodí se jen do nejteplejších oblastí, květy často zmrznou.
morus|Morušovník bílý|Morus alba|morušovníkovité|sir p:t|6|5||32|J||6b-8a/5|Plody dozrávají postupně, setřásej je na plachtu.
kastan|Kaštanovník jedlý|Castanea sativa|bukovité|sir p:o|12|8||32|J|ko|10/6|Sbírej spadané kaštany každý den.~Nesnáší vápenatou půdu.
mispule|Mišpule obecná|Mespilus germanica|růžovité|kul p:o|3.5|3.5||32|J||10b-11/4|Plody nech přejít mrazem nebo doma změknout.
oskeruse|Jeřáb oskeruše|Sorbus domestica|růžovité|sir p:o|10|7||31|J||9b-10/10|Sbírej spadané a nech je uležet doměkka.
jerab_sladky|Jeřáb sladkoplodý|Sorbus aucuparia 'Edulis'|růžovité|kul p:o|7|4||22|J||9-10a/5|Střihej celé okolíky, hodí se do kompotů a marmelád.
jablon_sloup|Jabloň sloupovitá|Malus domestica|růžovité|slo p:c|2.5|0.8||32|L|o|9-10a/2|Trhej, když se plod po pootočení sám pustí.
nashi|Hrušeň asijská (nashi)|Pyrus pyrifolia|růžovité|kul p:z|4|3.5||32|J|o|8b-9/4|Trhej zralé, chutnají hned a křupou.
kaki|Tomel japonský (kaki)|Diospyros kaki|ebenovité|kul p:o|4|4||32|J||10-11a/5|Nech na stromě co nejdéle, doma dozrají doměkka.~Hodí se jen do teplých oblastí a v mládí ho na zimu chraň.
fikovnik|Fíkovník smokvoň|Ficus carica|morušovníkovité|kul-t p:f|3|3||32|J||8-10a/3|Trhej měkké, lehce svěšené plody.~Na zimu ho zakryj, v chladnějších oblastech ho pěstuj v nádobě.
sakura_kanzan|Sakura 'Kanzan'|Prunus serrulata 'Kanzan'|růžovité|sir k:r|8|6|4b-5a|32|L||
sakura_sloup|Sakura sloupovitá 'Amanogawa'|Prunus serrulata 'Amanogawa'|růžovité|slo k:r|5|1.5|4b-5a|32|L||
sakura_prev|Sakura převislá|Prunus serrulata 'Kiku-shidare'|růžovité|pre k:r|3|3|4b-5a|32|L||
sakura_yedo|Sakura jedoská|Prunus × yedoensis|růžovité|sir k:b|8|7|4|32|L||
slivon_cerv|Slivoň červenolistá|Prunus cerasifera 'Nigra'|růžovité|kul-c k:r|5|4|4|32|L||
okr_jablon|Okrasná jabloň|Malus 'Rudolph' a další|růžovité|kul k:r|5|4|4b-5|32|J||
okr_hrusen|Hrušeň Calleryova 'Chanticleer'|Pyrus calleryana 'Chanticleer'|růžovité|slo k:b|9|4|4|32|J||
hrusen_vrb|Hrušeň vrbolistá převislá|Pyrus salicifolia 'Pendula'|růžovité|pre-s k:b|5|4|4b-5a|31|J||
javor_mlec|Javor mléč|Acer platanoides|mýdelníkovité|sir|20|12||22|L||
javor_glob|Javor mléč kulovitý|Acer platanoides 'Globosum'|mýdelníkovité|kul|5|4||22|L||
javor_klen|Javor klen|Acer pseudoplatanus|mýdelníkovité|sir|22|13||22|L||
javor_baby|Javor babyka|Acer campestre|mýdelníkovité|kul|10|7||21|L||
javor_japon|Javor dlanitolistý|Acer palmatum|mýdelníkovité|kul-c|3|3||22|–||~Chraň ho před větrem a prudkým odpoledním sluncem.
javor_cerv|Javor červený|Acer rubrum|mýdelníkovité|sir-c|14|8||33|L||
javor_sedy|Javor šedý|Acer griseum|mýdelníkovité|kul|6|4||22|–||
javor_ohniv|Javor ohnivý (amurský)|Acer tataricum subsp. ginnala|mýdelníkovité|kul-c|5|4|5|32|L||
javor_stri|Javor stříbrný|Acer saccharinum|mýdelníkovité|sir-s|20|14||33|L||~Má křehké větve, nesázej ho k domu.
briza|Bříza bělokorá|Betula pendula|břízovité|bri|18|7||32|L||~Hodně pije, okolním rostlinám bere vodu.
briza_prev|Bříza převislá 'Youngii'|Betula pendula 'Youngii'|břízovité|pre|5|4||32|L||
briza_himal|Bříza himálajská|Betula utilis var. jacquemontii|břízovité|bri|12|6||32|L||
habr|Habr obecný|Carpinus betulus|břízovité|sir|15|9||12|T||
habr_sloup|Habr sloupovitý 'Fastigiata'|Carpinus betulus 'Fastigiata'|břízovité|slo|12|4||22|T||
buk|Buk lesní|Fagus sylvatica|bukovité|sir|25|14||12|T||
buk_cerv|Buk červenolistý|Fagus sylvatica 'Atropunicea'|bukovité|sir-c|20|13||22|T||
buk_prev|Buk převislý 'Purpurea Pendula'|Fagus sylvatica 'Purpurea Pendula'|bukovité|pre-c|5|4||22|–||
dub_letni|Dub letní|Quercus robur|bukovité|sir-t|25|16||32|J||
dub_zimni|Dub zimní|Quercus petraea|bukovité|sir-t|25|15||31|J||
dub_sloup|Dub letní sloupovitý|Quercus robur 'Fastigiata'|bukovité|slo-t|15|4||32|J||
lipa_srd|Lípa srdčitá|Tilia cordata|slézovité|sir k:z|22|12|6b-7|22|J||
lipa_velk|Lípa velkolistá|Tilia platyphyllos|slézovité|sir k:z|25|14|6|22|J||
lipa_stri|Lípa stříbrná|Tilia tomentosa|slézovité|sir-s k:z|20|12|7|31|J||
jasan_zim|Jasan zimnář|Fraxinus ornus|olivovníkovité|kul k:b|9|6|5|31|J||
jilm_prev|Jilm drsný převislý|Ulmus glabra 'Camperdownii'|jilmovité|pre|5|5||22|J||
olse|Olše lepkavá|Alnus glutinosa|břízovité|sir-t|18|8||33|J||
osika|Topol osika|Populus tremula|vrbovité|sir|18|9||32|J||~Dělá hodně výmladků, do malé zahrady nepatří.
vrba_bila|Vrba bílá|Salix alba|vrbovité|sir-s|18|12||33|J||~Kořeny jdou za vodou, drž ji daleko od potrubí.
vrba_smut|Vrba smuteční|Salix × sepulcralis|vrbovité|pre-y|14|12||33|J||~Kořeny jdou za vodou, drž ji daleko od potrubí.
vrba_jiva|Vrba jíva převislá|Salix caprea 'Kilmarnock'|vrbovité|pre k:z|2|1.5|3-4a|32|P||
vrba_krou|Vrba kroucená|Salix babylonica 'Tortuosa'|vrbovité|kul|9|6||33|J||
jirovec|Jírovec maďal|Aesculus hippocastanum|mýdelníkovité|sir-t l:b|22|14|5|22|J|x|~Napadá ho klíněnka, spadané listí na podzim hrabej a odvez.
jirovec_pl|Jírovec pleťový|Aesculus × carnea|mýdelníkovité|sir-t l:r|14|9|5|22|J|x|
katalpa|Katalpa trubačovitá|Catalpa bignonioides|trubačovité|sir l:b|12|10|6b-7|32|J||
katalpa_nana|Katalpa kulovitá 'Nana'|Catalpa bignonioides 'Nana'|trubačovité|kul|4|3.5||32|J||
liliovnik|Liliovník tulipánokvětý|Liriodendron tulipifera|šácholanovité|sir v:z|22|11|5b-6|32|–||~Nerad se přesazuje, vyber mu místo napořád.
ambron|Ambroň západní|Liquidambar styraciflua|altingiovité|kuz-c|15|7||32|–||
jinan|Jinan dvoulaločný|Ginkgo biloba|jinanovité|sir-y|18|9||32|–||~Ber samčí strom, plody samičích zapáchají.
platan|Platan javorolistý|Platanus × hispanica|platanovité|sir|25|16||32|J||
jerab|Jeřáb ptačí|Sorbus aucuparia|růžovité|kul p:c|10|6|5|22|J||
jerab_muk|Jeřáb muk|Sorbus aria|růžovité|kul-s p:c|10|7|5|31|J||
hloh_cerv|Hloh 'Paul’s Scarlet'|Crataegus laevigata 'Paul’s Scarlet'|růžovité|kul k:c|5|4|5|32|J||
magnolie|Magnólie Soulangeova|Magnolia × soulangeana|šácholanovité|sir v:r|5|5|4-5a|32|–|k|~Kořeny má mělko, kolem kmene neryj a mulčuj.
stedrenec|Štědřenec (zlatý déšť)|Laburnum × watereri|bobovité|kul l:z|5|4|5b-6a|31|P|x|
zmarlicnik|Zmarličník japonský|Cercidiphyllum japonicum|zmarličníkovité|kul-y|10|7||23|–||
zmarlika|Zmarlika Jidášova|Cercis siliquastrum|bobovité|kul k:r|5|5|4b-5|31|P||~Daří se jí v teplých oblastech.
svitel|Svitel latnatý|Koelreuteria paniculata|mýdelníkovité|kul l:z|7|6|7-8|31|J||
stremcha|Střemcha obecná|Prunus padus|růžovité|sir l:b|10|7|5a|22|L||
drezovec|Dřezovec trojtrnný 'Sunburst'|Gleditsia triacanthos 'Sunburst'|bobovité|sir-y|10|7||31|J||
orech_cerny|Ořešák černý|Juglans nigra|ořešákovité|sir p:g|22|14||32|L|o|10/10|Sbírej spadané ořechy, mají velmi tvrdou skořápku.~Okolní rostliny brzdí, rajčata a jabloně sázej dál.
jerlin|Jerlín japonský|Styphnolobium japonicum|bobovité|sir k:k|16|11|7b-8|31|J|x|
smrk|Smrk ztepilý|Picea abies|borovicovité|kuz-t|25|7||22|–|js|~V suchu ho napadá kůrovec, do nížin se nehodí.
smrk_pich|Smrk pichlavý (stříbrný)|Picea pungens|borovicovité|kuz-s|15|5||31|–|js|
smrk_omor|Smrk omorika|Picea omorika|borovicovité|slo-t|16|3||32|–|js|
smrk_conica|Smrk sivý 'Conica'|Picea glauca 'Conica'|borovicovité|kuz|2|1||22|–|js|~V suchu ho rád napadá sviluška, za horka ho i roš.
borovice|Borovice lesní|Pinus sylvestris|borovicovité|bor|20|8||31|–|js|
borovice_cer|Borovice černá|Pinus nigra|borovicovité|bor-t|20|8||31|–|js|
borovice_lim|Borovice limba|Pinus cembra|borovicovité|kuz-t|10|4||32|–|js|
jedle_bela|Jedle bělokorá|Abies alba|borovicovité|kuz-t|25|7||13|–|js|
jedle_kav|Jedle kavkazská|Abies nordmanniana|borovicovité|kuz-t|18|6||22|–|js|
jedle_kor|Jedle korejská|Abies koreana|borovicovité|kuz p:f|7|3||22|–|js|
jedle_ojin|Jedle ojíněná|Abies concolor|borovicovité|kuz-s|20|6||31|–|js|
modrin|Modřín opadavý|Larix decidua|borovicovité|kuz-y|25|8||32|–|j|~Na podzim zežloutne a jehlice shodí, je to v pořádku.
cedr|Cedr atlaský|Cedrus atlantica 'Glauca'|borovicovité|kuz-s|15|8||31|–|js|~V chladnějších oblastech mladý strom na zimu chraň.
cypr_laws|Cypřišek Lawsonův|Chamaecyparis lawsoniana|cypřišovité|slo-s|10|3||22|T|jsx|
cypr_nutk|Cypřišek nutkajský převislý|Callitropsis nootkatensis 'Pendula'|cypřišovité|kuz-t|10|4||22|–|jsx|
metasekvoje|Metasekvoje čínská|Metasequoia glyptostroboides|cypřišovité|kuz|22|7||33|–|j|~Na podzim jehlice shodí, je to v pořádku.
jedlovec|Jedlovec kanadský|Tsuga canadensis|borovicovité|kuz|14|7||13|T|js|
`;

// Stejné sloupce, jen šířka je rozestup „v řádku × mezi řádky" v metrech.
const KERE = `
angrest|Angrešt|Ribes uva-crispa|meruzalkovité|ker p:g|1.2|1.2x1.5||22|J||6b-7/2|Zelené na kompot trhej dřív, na jídlo až měkké.~Prosvětluj ho, ať netrpí padlím.
josta|Josta|Ribes × nidigrolaria|meruzalkovité|ker p:t|1.8|1.8x2||22|J||7/3|Trhej jednotlivé plody, nedozrávají najednou.
rybiz_cerny|Rybíz černý|Ribes nigrum|meruzalkovité|ker p:t|1.5|1.5x1.8||22|J||7/3|Trhej celé hrozny, až zčernají i poslední kuličky.
rybiz_bily|Rybíz bílý|Ribes rubrum (bílé odrůdy)|meruzalkovité|ker p:k|1.3|1.3x1.5||22|J||6b-7/3|Trhej celé hrozny, až kuličky zprůsvitní.
ostruzina|Ostružina beztrnná|Rubus fruticosus|růžovité|lia p:t|2|2x2||32|J|l|8-9/2|Trhej úplně černé a lesklé plody.~Výhony, které odplodily, vyřež u země.
zimolez_kam|Zimolez kamčatský|Lonicera caerulea|zimolezovité|ker p:m|1.4|1.2x1.8||32|–|o|5b-6/3|Ochutnej, modrá barva ještě neznamená zralost.
aronie|Arónie (temnoplodec)|Aronia melanocarpa|růžovité|ker p:t|1.8|1.5x2||32|J||8b-9/3|Střihej celé trsy, syrová je trpká.
rakytnik|Rakytník řešetlákový|Hippophae rhamnoides|hlošinovité|vzp-s p:o|3|2x2.5||31|J|o|8b-9/4|Střihej celé větvičky a po zmrazení oklepej.~Potřebuješ samčí i samičí keř. Dělá výmladky.
muchovnik|Muchovník|Amelanchier lamarckii|růžovité|vzp p:f|4|2.5x3||22|J||6b-7a/3|Trhej tmavě fialové plody, než je oberou ptáci.
drin|Dřín obecný|Cornus mas|dřínovité|vzp p:c|4|3x3||31|–|o|8b-9/5|Sbírej měkké, tmavě červené plody, často už spadané.
bez|Bez černý|Sambucus nigra|kalinovité|vzp p:t|4|2.5x3||22|J||8b-9/3|Květy sbírej v květnu a červnu, plody až úplně černé. Syrové a nezralé plody jsou jedovaté, vždy je převař.
brusinka|Brusinka|Vaccinium vitis-idaea|vřesovcovité|pla-t p:c|0.25|0.3x0.4||22|–|ks|8b-9/2|Trhej celé červené plody.
klikva|Klikva velkoplodá|Vaccinium macrocarpon|vřesovcovité|pla p:c|0.2|0.3x0.4||33|–|ks|9b-10/3|Sklízej tmavě červené, vydrží dlouho v chladu.
reva|Réva vinná|Vitis vinifera|révovité|lia p:f|2.2|1.2x2||31|J|l|8b-10a/3|Ochutnej, hrozny po utržení nedozrávají.~V létě zkracuj zálistky a prosvětli hrozny.
aktinidie|Minikiwi (aktinidie)|Actinidia arguta|aktinidiovité|lia p:g|3|2.5x3||32|J|lo|9-10a/4|Trhej, až plody trochu změknou.~Potřebuješ samčí i samičí rostlinu.
ruze_sip|Růže šípková|Rosa canina|růžovité|obl k:r|2.5|1.5x2||31|J||9b-10/3|Šípky trhej červené a ještě tvrdé.
zlatice|Zlatice (forsythie)|Forsythia × intermedia|olivovníkovité|obl k:z|2.5|1.5x2|3b-4|32|P||
serik|Šeřík obecný|Syringa vulgaris|olivovníkovité|vzp l:f|4|2x2.5|5|32|P||~Odstraňuj výmladky od kořenů.
serik_meyer|Šeřík Meyerův|Syringa meyeri 'Palibin'|olivovníkovité|ker l:f|1.5|1.2x1.5|5b-6|32|P||
hort_velk|Hortenzie velkolistá|Hydrangea macrophylla|hortenziovité|ker h:m|1.3|1.2x1.5|6b-9|23|J|kx|~Na jaře odstřihni jen suché hlavy nad prvním párem pupenů, květy má připravené z loňska.
hort_lat|Hortenzie latnatá|Hydrangea paniculata|hortenziovité|ker l:b|2|1.3x1.6|7-9|23|J|x|
hort_strom|Hortenzie stromečkovitá 'Annabelle'|Hydrangea arborescens 'Annabelle'|hortenziovité|ker h:b|1.4|1.2x1.5|6b-9|23|J|x|
hort_dub|Hortenzie dubolistá|Hydrangea quercifolia|hortenziovité|ker-c l:b|1.6|1.5x1.6|6b-8|23|P|x|
hort_pnou|Hortenzie řapíkatá (pnoucí)|Hydrangea petiolaris|hortenziovité|lia h:b|5|2x2|6-7a|12|P|lx|
tavol_jap|Tavolník japonský|Spiraea japonica|růžovité|ker k:r|0.8|0.7x0.8|6-8|31|J||
tavol_hout|Tavolník van Houtteův|Spiraea × vanhouttei|růžovité|obl k:b|2|1.2x1.6|5-6a|31|P||
tavol_pop|Tavolník popelavý 'Grefsheim'|Spiraea × cinerea 'Grefsheim'|růžovité|obl k:b|1.5|1.2x1.5|4b-5a|31|P||
pustoryl|Pustoryl věncový|Philadelphus coronarius|hortenziovité|vzp v:b|2.5|1.5x2|5b-6|22|P||
vajgelie|Vajgélie květnatá|Weigela florida|zimolezovité|obl v:r|2|1.5x1.8|5b-6|32|P||
trojpuk|Trojpuk drsný|Deutzia scabra|hortenziovité|vzp k:b|2|1.3x1.6|6|32|P||
komule|Komule Davidova (motýlí keř)|Buddleja davidii|krtičníkovité|obl l:f|2.5|1.5x2|7-9|31|J||~Odkvetlé laty střihej, jinak se rozsévá do okolí.
ibisek|Ibišek syrský|Hibiscus syriacus|slézovité|vzp v:f|2.2|1.3x1.6|7-9|32|J||
mochna|Mochna křovitá|Dasiphora fruticosa|růžovité|ker k:z|0.9|0.8x0.9|6-9|31|J||
kalina|Kalina obecná|Viburnum opulus|kalinovité|vzp h:b|3|2x2.5|5b-6a|23|P|x|
kalina_sneh|Kalina 'Roseum' (sněhová koule)|Viburnum opulus 'Roseum'|kalinovité|vzp h:b|3|2x2.5|5b-6a|23|P|x|
kalina_bodn|Kalina bodnantská|Viburnum × bodnantense|kalinovité|vzp k:r|2.5|1.5x2|2-4a|22|P||
kalina_vras|Kalina vrásčitolistá|Viburnum rhytidophyllum|kalinovité|vzp-t h:k|3|2x2.5|5|22|P|s|
kolkvicie|Kolkvicie krásná|Kolkwitzia amabilis|zimolezovité|obl k:r|2.5|1.8x2|5b-6|31|P||
svida_bila|Svída bílá|Cornus alba|dřínovité|vzp-s|2.2|1.5x2||22|J||~Starší větve řež u země, mladé mají nejčervenější kůru.
svida_krv|Svída krvavá|Cornus sanguinea|dřínovité|vzp k:b|3|1.5x2|5b-6|22|J||
brslen_evr|Brslen evropský|Euonymus europaeus|jesencovité|vzp p:r|3|2x2||22|J|x|
brslen_kri|Brslen křídlatý|Euonymus alatus|jesencovité|ker-c|2|1.5x2||22|–|x|
brslen_for|Brslen Fortuneův|Euonymus fortunei|jesencovité|pla-y|0.5|0.5x0.6||12|T|sx|
dristal_thu|Dřišťál Thunbergův|Berberis thunbergii|dřišťálovité|ker-c|1.2|0.8x1||31|T||~Má ostré trny, při řezu si vezmi rukavice.
dristal_jul|Dřišťál Juliin|Berberis julianae|dřišťálovité|ker-t k:z|2|1.2x1.5|5|21|T|s|~Má ostré trny, při řezu si vezmi rukavice.
mahonie|Mahónie cesmínolistá|Mahonia aquifolium|dřišťálovité|ker-t k:z|1.1|0.9x1.1|4-5a|12|P|sx|
cesmina|Cesmína ostrolistá|Ilex aquifolium|cesmínovité|vzp-t p:c|3|1.5x2||12|T|sx|~Na červené plody potřebuješ samčí i samičí rostlinu.
hlohyne|Hlohyně šarlatová|Pyracantha coccinea|růžovité|ker-t p:o|2.5|1.2x1.6||31|T|s|~Má ostré trny, při řezu si vezmi rukavice.
skalnik_roz|Skalník rozprostřený|Cotoneaster horizontalis|růžovité|pla p:c|0.8|1x1.2||31|T|x|
skalnik_dam|Skalník Dammerův|Cotoneaster dammeri|růžovité|pla-t p:c|0.2|0.5x0.6||21|T|sx|
ptaci_zob|Ptačí zob obecný|Ligustrum vulgare|olivovníkovité|plo k:b|2|0.35x1||21|T|x|
ptaci_zob_vej|Ptačí zob vejčitolistý|Ligustrum ovalifolium|olivovníkovité|plo|2|0.35x1||21|T|x|
bobkovisen|Bobkovišeň lékařská|Prunus laurocerasus|růžovité|plo-t l:b|2|0.7x1.2|4b-5|22|T|sx|
buxus|Zimostráz (buxus)|Buxus sempervirens|zimostrázovité|plo-t|0.8|0.25x0.6||12|T|sx|~Od dubna hlídej housenky zavíječe zimostrázového.
rododendron|Rododendron (pěnišník)|Rhododendron|vřesovcovité|ker-t h:f|1.8|1.5x1.8|5-6a|13|P|ksx|~Kořeny má mělko, kolem keře neryj a mulčuj kůrou.
azalka|Azalka opadavá|Rhododendron (opadavé azalky)|vřesovcovité|ker h:o|1.5|1.2x1.5|5-6a|23|P|kx|
pieris|Pieris japonský|Pieris japonica|vřesovcovité|ker-t l:b|1.5|1.2x1.5|3b-5a|13|P|ksx|
vres|Vřes obecný|Calluna vulgaris|vřesovcovité|pla k:f|0.4|0.35x0.4|8-10a|32|J|ks|
vresovec|Vřesovec pleťový|Erica carnea|vřesovcovité|pla k:r|0.25|0.35x0.4|2-4|32|P|s|
kalmie|Mamota širolistá (kalmie)|Kalmia latifolia|vřesovcovité|ker-t h:r|1.5|1.3x1.5|5b-6|23|P|ksx|
magnolie_hv|Magnólie hvězdokvětá|Magnolia stellata|šácholanovité|ker v:b|2.5|2x2.5|3b-4|32|–||
ruj|Ruj vlasatá|Cotinus coggygria|ledvinovníkovité|ker-c h:r|3|2x2.5|6-7|31|J||
ruze_velk|Růže velkokvětá (čajohybrid)|Rosa (čajohybridy)|růžovité|vzp v:c|1|0.5x0.6|6-10a|32|J||~Odkvetlé květy odstřihuj, na podzim keř přihrň zeminou.
ruze_zah|Růže záhonová|Rosa (floribundy)|růžovité|ker v:r|0.8|0.45x0.6|6-10a|32|J||~Odkvetlé květy odstřihuj, na podzim keř přihrň zeminou.
ruze_sad|Růže sadová (parková)|Rosa (sadové růže)|růžovité|ker v:r|1.6|1.2x1.5|6-9|32|J||
ruze_pnou|Růže pnoucí|Rosa (pnoucí růže)|růžovité|lia v:c|3|1.5x1.5|6-9|32|J|l|
ruze_pokr|Růže půdopokryvná|Rosa (půdopokryvné růže)|růžovité|pla v:r|0.6|0.6x0.7|6-9|31|J||
mandlonek|Mandloňka (slivoň trojlaločná)|Prunus triloba|růžovité|ker k:r|2|1.5x1.8|4|32|P||~Hned po odkvětu zkrať větve, předejdeš moniliovému úžehu.
kdoulovec|Kdoulovec japonský|Chaenomeles japonica|růžovité|ker k:c|1.2|1x1.2|4|31|P||
zakula|Zákula japonská|Kerria japonica|růžovité|vzp k:z|1.6|1.2x1.5|4b-5|22|P||
tamarysek|Tamaryšek|Tamarix tetrandra|tamaryškovité|obl l:r|3|2x2.5|5|31|P||
vilin|Vilín|Hamamelis × intermedia|vilínovité|vzp k:z|2.5|2x2.5|1-2|22|–||
jasmin|Jasmín nahokvětý|Jasminum nudiflorum|olivovníkovité|obl k:z|2|1.5x1.5|1-3|31|P||~Přivazuj ho k opoře nebo ho nech převisat ze zídky.
zimolez_tat|Zimolez tatarský|Lonicera tatarica|zimolezovité|vzp k:r|3|1.5x2|5-6a|21|P|x|
zimolez_les|Zimolez lesklý|Lonicera nitida|zimolezovité|plo-t|1|0.4x0.7||22|T|sx|
zimolez_koz|Zimolez kozí list|Lonicera caprifolium|zimolezovité|lia v:k|3.5|1.5x1.5|5b-7a|22|P|lx|
plamenek|Plamének (klematis)|Clematis (velkokvěté odrůdy)|pryskyřníkovité|lia v:f|2.5|1x1|5b-9|32|J|lx|~Patu rostliny zastiň nízkými rostlinami nebo kamenem.
vistarie|Vistárie čínská|Wisteria sinensis|bobovité|lia l:f|6|3x3|4b-5|32|L|lx|~Dej jí pevnou oporu, okapy a slabé dřevo zdeformuje.
brectan|Břečťan popínavý|Hedera helix|aralkovité|lia-t|4|0.6x1||12|T|slx|
loubinec|Loubinec trojlaločný (přísavník)|Parthenocissus tricuspidata|révovité|lia-c|8|1.5x1.5||22|T|lx|
trubac|Trubač kořenující|Campsis radicans|trubačovité|lia v:o|5|2x2|7-9|32|J|lx|
orechokr|Ořechokřídlec klandonský|Caryopteris × clandonensis|hluchavkovité|ker k:m|0.9|0.7x0.9|8-9|31|J||
perovskie|Perovskie|Salvia yangii (Perovskia)|hluchavkovité|vzp-s l:m|1.1|0.6x0.8|7-9|31|J||
vrba_hakuro|Vrba 'Hakuro-nishiki'|Salix integra 'Hakuro-nishiki'|vrbovité|kul-s|1.6|1.2x1.5||33|J||
vrba_purp|Vrba nachová|Salix purpurea 'Nana'|vrbovité|ker-s|1.5|1x1.3||32|J||
tavola|Tavola kalinolistá|Physocarpus opulifolius|růžovité|vzp-c h:b|2.2|1.3x1.8|6|31|P||
tuje_smaragd|Túje 'Smaragd'|Thuja occidentalis 'Smaragd'|cypřišovité|slo-t|3|0.6x1.2||32|T|jsx|
tuje_brabant|Túje 'Brabant'|Thuja occidentalis 'Brabant'|cypřišovité|slo|3|0.6x1.2||32|T|jsx|
tuje_danica|Túje kulovitá 'Danica'|Thuja occidentalis 'Danica'|cypřišovité|jeh|0.6|0.6x0.7||32|–|jsx|
tis|Tis červený|Taxus baccata|tisovité|plo-t p:c|2.5|0.6x1.2||12|T|jsx|
jalovec_ob|Jalovec obecný|Juniperus communis|cypřišovité|slo-s|3|1x1.3||31|–|jsx|
jalovec_pla|Jalovec plazivý|Juniperus horizontalis|cypřišovité|pla-s|0.3|1x1.2||31|–|jsx|
jalovec_ska|Jalovec skalní 'Skyrocket'|Juniperus scopulorum 'Skyrocket'|cypřišovité|slo-s|4|0.8x1||31|–|jsx|
borovice_kl|Borovice kleč|Pinus mugo|borovicovité|jeh-t|1.5|1.5x1.8||31|–|js|
smrk_nidif|Smrk 'Nidiformis' (hnízdovitý)|Picea abies 'Nidiformis'|borovicovité|jeh|0.7|1x1.1||22|–|js|
cyprisovec|Cypřišovec Leylandův|Cupressus × leylandii|cypřišovité|slo|4|0.8x1.5||32|T|jsx|~Roste velmi rychle, bez dvou řezů ročně ti přeroste.
`;

// id | název | latinsky | čeleď | druh (z zelenina, b bylinka, k květina) | kresba | rozestup cm | výška cm | hloubka cm |
// výsev doma | výsev ven | výsadba | podzimní výsadba | sklizeň nebo kvetení | světlo, voda, živiny | příznaky | nádoba l/cm | výsadba ~ péče ~ sklizeň
// příznaky: c choulostivé na mráz, h sází se hlíza či cibule, a jen podzimní výsadba, x jedovaté, tN vydrží N let, pN rostlin v políčku, gN skleník, uN úroda, wN pracnost, oN odstup let, S jen samostatně
const BYLINY = `
lilek|Lilek|Solanum melongena|lilkovité|z|own|50x60|90|1|2b-3||5b-6a||7b-9|333|c g2 u2 w3|15/30|Sázej na nejteplejší místo, nejlíp do skleníku.~Přivaž ho k opoře a pravidelně hnoj.~Řež lesklé plody, matné už bývají hořké.
chilli|Chilli papričky|Capsicum annuum|lilkovité|z|own|40x50|60|1|2-3a||5b-6a||7b-10a|322|c g2 u1 w2|8/25|Sázej na teplé a chráněné místo.~Zalévej pravidelně, ale nepřemokřuj.~Trhej zelené i vybarvené, vybarvené jsou ostřejší.
patison|Patison|Cucurbita pepo|tykvovité|z|own|90x100|60|3|4b-5a|5b-6a|5b-6a||7-9|333|c u3 w1|30/35|Do jamky přidej kompost a po zmrzlých ho vysaď ven.~Zalévej ke kořenům, ne na listy.~Řež mladé, do 10 cm jsou nejlepší.
hokkaido|Dýně hokkaidó|Cucurbita maxima|tykvovité|z|own|100x150|50|3|4b-5a|5b-6a|5b-6a||9-10a|333|c u3 w1|40/40|Dej jí dost místa a hodně kompostu.~Pod plody podlož prkénko, ať nehnijí.~Sklízej se stopkou, až zkorkovatí.
meloun_v|Meloun vodní|Citrullus lanatus|tykvovité|z|own|100x120|40|2|4||5b-6a||8-9a|333|c g2 u2 w3|40/40|Sázej na nejteplejší místo, jistější je skleník.~Zalévej vlažnou vodou a nech jen pár plodů.~Zralý po poklepání duní a úponek u něj usychá.
meloun_c|Meloun cukrový|Cucumis melo|tykvovité|z|own|80x100|40|2|4||5b-6a||8-9a|333|c g2 u2 w3|30/35|Sázej na nejteplejší místo, jistější je skleník.~Zalévej vlažnou vodou, listy nech suché.~Zralý voní a sám se pouští stopky.
kukurice|Kukuřice cukrová|Zea mays|lipnicovité|z|own|40x80|200|4||5|||8-9|333|c u2 w1 o2|20/35|Sázej ji do bloku, ne do jedné řady, opyluje ji vítr.~Za sucha zalévej, hlavně když metá.~Lámej, až blizny zhnědnou a ze zrna teče mléko.
kvetak|Květák|Brassica oleracea var. botrytis|brukvovité|z|own|40x50|50|1|2b-3||4b-5||6b-8|333|u2 w3|15/30|Sázej do dobře pohnojené půdy.~Růžici zakryj zalomeným listem, zůstane bílá.~Řež pevné, ještě zavřené růžice.
ruzickova|Kapusta růžičková|Brassica oleracea var. gemmifera|brukvovité|z|own|60x60|80|1|4||5b-6||10-12|323|u2 w2|20/35|Zasaď hluboko a zeminu kolem pořádně utuž.~V září zaštípni vrchol, růžičky zesílí.~Lámej odspodu, po mrazu jsou sladší.
kaderavek|Kadeřávek|Brassica oleracea var. sabellica|brukvovité|z|own|45x50|70|1|4-5||5b-7a||10-12|222|u2 w1|12/30|Dej mu místo po rané zelenině.~Chraň ho sítí proti bělásku.~Trhej listy odspodu, po mrazu jsou jemnější.
kapusta|Kapusta hlávková|Brassica oleracea var. sabauda|brukvovité|z|own|45x50|45|1|3-4a||4b-6a||8-11|323|u3 w2|15/30|Sázej do pohnojené půdy.~Chraň ji sítí proti bělásku a mšicím.~Řež pevné hlávky.
pekinske|Pekingské zelí|Brassica rapa subsp. pekinensis|brukvovité|z|own|35x40|40|1||7b-8a|||9b-10|223|u2 w2|10/25|Vysévej až po půlce července, dřív vyběhne do květu.~Hlídej dřepčíky a rovnoměrně zalévej.~Řež pevné hlávky před silnými mrazy.
mangold|Mangold|Beta vulgaris subsp. vulgaris|merlíkovité|z|own|25x35|45|2.5||4-6a|||6b-10|222|u2 w1|6/25|Po vzejití vyjednoť na 25 cm.~Zalévej a okopávej.~Vylamuj vnější listy, střed nech růst.
pastinak|Pastinák|Pastinaca sativa|miříkovité|z|own|10x30|50|2||3b-4|||10-11|222|p3 u2 w1|6/35|Vysévej čerstvé semeno, klíčí i tři týdny.~Vyjednoť a plej.~Vyrývej na podzim, po mrazu je sladší.
rukola|Rukola|Eruca vesicaria|brukvovité|z|own|10x15|25|1||4-8|||5-10|222|p2 u1 w1|2/15|Vysévej postupně po třech týdnech.~V létě ji stiň a zalévej, jinak vybíhá do květu.~Stříhej mladé listy.
polnicek|Polníček (kozlíček)|Valerianella locusta|zimolezovité|z|own|8x12|10|1||8-9a|||10-12|221|p2 u1 w1|2/12|Vysévej po sklizni hlavní plodiny.~Drž ho odplevelený.~Řež celé růžice u země.
bob|Bob zahradní|Vicia faba|bobovité|z|own|15x45|90|5||3-4a|||6b-8a|321|p2 u2 w1|8/30|Sej co nejdřív na jaře, mráz mu nevadí.~Když nasadí lusky, zaštípni vrchol kvůli mšicím.~Trhej, dokud jsou zrna měkká a zelená.
salotka|Šalotka|Allium cepa (skupina Aggregatum)|cibulovité|z|own|15x25|40|3|||3-4a||7b-8a|311|h p2 u2 w1 o5|3/20|Cibulky zatlač tak, aby špička jen vykukovala.~Okopávej, před sklizní přestaň zalévat.~Vytáhni, až nať zaschne, a nech doschnout.
chrest|Chřest|Asparagus officinalis|chřestovité|z|own|40x120|140|15|||4||4b-6a|323|t15 u1 w2|40/40|Kořeny rozlož do rýhy a postupně zahrnuj.~První dva roky nesklízej, nať seřízni až na podzim.~Řež výhony kolem 20 cm, nejdéle do konce června.
rebarbora|Rebarbora|Rheum rhabarbarum|rdesnovité|z|own|100x100|80|3|||4|9b-10|4b-6|233|t10 u2 w1|40/40|Sázej s vrcholovým pupenem těsně pod povrchem.~Vylamuj květní stvoly a na jaře přidej kompost.~Vylamuj řapíky, první rok ještě ne. Listy jsou jedovaté.
redkev|Ředkev|Raphanus sativus|brukvovité|z|own|15x25|35|2||6b-8a|||9-11a|222|p2 u2 w1|4/25|Na zimní ředkev sej koncem června až do srpna.~Rovnoměrně zalévej, jinak dřevnatí.~Vytáhni před silnými mrazy.
vodnice|Vodnice|Brassica rapa subsp. rapa|brukvovité|z|own|12x25|35|1.5||7b-8|||9b-11a|222|p2 u2 w1|4/25|Sej po rané plodině.~Vyjednoť a hlídej dřepčíky.~Sklízej mladé, do 8 cm.
kren|Křen|Armoracia rusticana|brukvovité|z|own|40x60|80|10|||3b-4||10-11|222|h S t6 u1 w1|40/45|Dej ho do velké nádoby, v záhonu se ho nezbavíš.~V suchu zalévej.~Vyrývej na podzim po opadnutí listů.
fenykl|Fenykl sladký|Foeniculum vulgare var. azoricum|miříkovité|z|own|25x40|60|1.5||6b-7a|||9-10|322|u2 w2|8/25|Sej až po slunovratu, dřív vyběhne do květu.~Bulvy lehce přihrň, zůstanou jemné.~Řež bulvy velké jako pěst.
celer_rap|Celer řapíkatý|Apium graveolens var. dulce|miříkovité|z|own|30x40|60|0|2b-3||5b-6a||8-10|233|u2 w2|10/25|Semena nezasypávej, klíčí na světle.~Hodně zalévej, řapíky pak nejsou vláknité.~Řež celý trs, nebo vylamuj vnější řapíky.
batat|Batát (sladký brambor)|Ipomoea batatas|svlačcovité|z|own|35x80|40|8|||5b-6a||9b-10a|322|c g1 u2 w1|25/35|Sázej předpěstované řízky do nahřáté půdy na hrůbek.~V suchu zalévej a výhony nenechávej kořenit.~Vyrývej před prvním mrazem a nech pár dní v teple.
kopr|Kopr|Anethum graveolens|miříkovité|b|okl:z|15x25|90|1||4-7|||6-9|322|p2 u1 w1|3/20|Vysévej rovnou ven, přesazování nesnáší.~V suchu zalévej.~Nať stříhej mladou, na okurky ber kvetoucí okolíky.
koriandr|Koriandr|Coriandrum sativum|miříkovité|b|okl:b|15x25|50|1.5||4-7|||6-9|222|p2 u1 w1|3/20|Vysévej po troškách každé tři týdny.~V horku rychle kvete, dej ho do polostínu.~Stříhej mladé listy, semena sbírej hnědá.
majoranka|Majoránka|Origanum majorana|hluchavkovité|b|byl:b|20x25|30|0|3-4||5b-6a||7-9|321|c u1 w1|3/15|Semena nezasypávej, klíčí na světle.~Zalévej střídmě.~Stříhej těsně před květem.
oregano|Dobromysl (oregano)|Origanum vulgare|hluchavkovité|b|byl:r|30x30|45|0|3-4||5||6b-9|311|t5 u1 w1|5/18|Sázej na suché a slunné místo.~Na jaře trs seřízni.~Nejvoňavější je na začátku květu.
rozmaryn|Rozmarýn|Salvia rosmarinus|hluchavkovité|b|kla-s:m|50x50|80|0|||5b-6||6b-10|311|t6 u1 w1|10/25|Dej ho nejlíp do nádoby, v zemi v zimě často vymrzne.~Zalévej málo, na zimu ho dej do světlé chladné místnosti.~Stříhej špičky větviček celý rok.
salvej|Šalvěj lékařská|Salvia officinalis|hluchavkovité|b|kla-s:f|40x40|55|1.5|3-4||5||5b-9|311|t6 u1 w1|8/20|Sázej na suché a slunné místo.~Na jaře ji zkrať o třetinu, ne do starého dřeva.~Listy trhej před květem.
medunka|Meduňka|Melissa officinalis|hluchavkovité|b|byl:b|35x40|60|0|3-4||5||6-9|222|t6 u1 w1|8/20|Dej jí místo, kde se může rozrůst.~Po odkvětu ji seřízni, jinak se vysemení.~Listy trhej před květem.
libecek|Libeček|Levisticum officinale|miříkovité|b|okl:z|80x80|160|1.5|3-4a||5|9-10a|6-9|223|t10 u1 w1|30/35|Stačí jedna rostlina.~Na jaře přidej kompost a v suchu zalévej.~Stříhej mladé listy.
estragon|Pelyněk estragon|Artemisia dracunculus|hvězdnicovité|b|byl-s:z|40x50|90|1|||4b-5||6-9|322|t4 u1 w1|10/20|Kup sazenici francouzského, ze semene bývá méně voňavý.~Na zimu ho lehce přikryj chvojím.~Stříhej mladé vršky.
saturejka|Saturejka zahradní|Satureja hortensis|hluchavkovité|b|byl:f|20x25|30|0||4b-6a|||7-9|311|p2 u1 w1|3/15|Semena nezasypávej, klíčí na světle.~Zalévej jen v suchu.~Stříhej na začátku květu.
kmin|Kmín kořenný|Carum carvi|miříkovité|b|okl:b|15x30|80|1.5||3b-4|||6b-7|322|p2 u1 w1|5/25|Vysévej na jaře, semena má až další rok.~Drž ho odplevelený.~Okolíky řež ráno, až semena hnědnou.
hermanek|Heřmánek pravý|Matricaria chamomilla|hvězdnicovité|b|kop:b|15x20|40|0||3b-5a|||6-8|311|p2 u1 w1|3/15|Semena jen přitlač k půdě.~Nehnoj, vysemení se pak sám.~Trhej květy za slunečného dopoledne.
levandule|Levandule lékařská|Lavandula angustifolia|hluchavkovité|b|kla-s:f|35x45|50|0|||4b-6a|9|6b-8|311|t8 u1 w1|8/25|Sázej do propustné půdy, do těžké přidej písek.~Po odkvětu ji seřízni o třetinu, ne do starého dřeva.~Stříhej klasy, když začínají kvést.
afrikan|Aksamitník (afrikán)|Tagetes patula|hvězdnicovité|k|pom:o|20x25|30|1|3b-4||5b-6a||6-10|322|c w1|3/15|Sázej po zmrzlých, klidně mezi zeleninu.~Vylamuj odkvetlé hlávky.
petunie|Petúnie|Petunia × atkinsiana|lilkovité|k|tru:f|25x25|30|0|2-3a||5b-6a||6-10a|333|c w2|4/18|Sázej po zmrzlých, nejlíp do truhlíku.~Zalévej denně a jednou týdně hnoj.
muskat|Muškát (pelargonie)|Pelargonium|kakostovité|k|kou:c|25x25|35|0|1b-2||5b-6a||6-10|323|c w2|4/18|Sázej po zmrzlých do truhlíku.~Vylamuj odkvetlé květy. Přezimuje ve světle při 5 až 10 °C.
maceska|Maceška zahradní|Viola × wittrockiana|violkovité|k|pol:f|15x20|20|0.5|||3-4|9-10|3b-6a|222|w1 p2|2/12|Kup sazenice, mráz jim nevadí.~Vyštipuj odkvetlé květy.
lobelka|Lobelka drobná|Lobelia erinus|zvonkovité|k|pol:m|15x15|15|0|2b-3||5b-6a||6-9|232|c x w2|2/15|Sázej po zmrzlých na kraj truhlíku.~Nenech ji uschnout, po prvním květu ji zkrať.
begonie|Begonie stálokvětá (voskovka)|Begonia semperflorens|kysalovité|k|pol-c:r|18x20|25|0|1b-2||5b-6a||6-10a|222|c w1|2/15|Sázej po zmrzlých, snese i polostín.~Zalévej ke kořenům, listy nech suché.
slunecnice|Slunečnice roční|Helianthus annuus|hvězdnicovité|k|own|40x50|200|3||4b-5|||7-9|333|w1|15/30|Sej rovnou ven, vysoké odrůdy přivaž.~V suchu hodně zalévej.
hledik|Hledík větší|Antirrhinum majus|jitrocelovité|k|kla:r|20x25|50|0|2b-3||5||6b-9|322|w1|4/18|Při 10 cm zaštípni vrchol, rozvětví se.~Odkvetlé klasy odstřihuj.
cinie|Ostálka (cínie)|Zinnia elegans|hvězdnicovité|k|pom:r|25x30|70|1|4|5b|5b-6a||7-10a|322|c w1|5/20|Sázej po zmrzlých na slunce.~Zalévej ke kořenům a řež do vázy.
astra|Astra čínská|Callistephus chinensis|hvězdnicovité|k|pom:f|25x30|50|1|3b-4||5b||8-10a|322|w1|4/18|Každý rok ji dej na jiné místo, trpí vadnutím.~Zalévej ke kořenům.
krasenka|Krásenka zpeřená|Cosmos bipinnatus|hvězdnicovité|k|kop:r|30x35|110|1|4a|4b-5|5b-6a||7-10a|321|w1|8/22|Dej ji do chudší půdy, v hnojené má jen listy.~Odkvetlé květy odstřihuj.
mesicek|Měsíček lékařský|Calendula officinalis|hvězdnicovité|k|kop:o|25x30|45|2||4-5|||6b-10|321|w1|4/18|Sej rovnou ven, sám se pak vysemeňuje.~Odkvetlé květy odstřihuj.
lichorerisnice|Lichořeřišnice větší|Tropaeolum majus|lichořeřišnicovité|k|tru:o|30x35|35|2||5|||7-10a|321|c w1|6/20|Sej v květnu rovnou ven, listy i květy jsou jedlé.~Nehnoj, jinak málo kvete.
hrachor|Hrachor vonný|Lathyrus odoratus|bobovité|k|own|15x40|170|3||3b-4|||6b-9|322|x p2 w2|8/30|Semena namoč přes noc a dej jim síť na popínání.~Odkvetlé květy odstřihuj, jinak přestane kvést.
jirina|Jiřina zahradní|Dahlia × hortensis|hvězdnicovité|k|pom:v|60x70|110|8|||5||7b-10|323|c h t5 w3|20/30|Hlízy sázej začátkem května, k vysokým hned zapíchni kůl.~Odkvetlé květy odstřihuj. Po prvním mrazu hlízy vyryj a ulož v chladu.
mecik|Mečík zahradní|Gladiolus × hortulanus|kosatcovité|k|kla:c|12x30|110|10|||4b-5||7b-9|322|c h t4 p2 w2|5/25|Hlízy sázej postupně po dvou týdnech, pokvetou déle.~Na podzim hlízy vyryj a přezimuj v suchu a chladu.
tulipan|Tulipán|Tulipa|liliovité|k|own|10x20|40|12||||10-11a|4-5a|311|h a t4 p3 x w1|2/20|Cibule sázej špičkou nahoru do propustné půdy.~Po odkvětu nech listy zaschnout, teprve pak je odstraň.
narcis|Narcis|Narcissus|amarylkovité|k|own|12x20|35|13||||9-10|3b-4|221|h a t8 p3 x w1|3/20|Cibule sázej špičkou nahoru.~Po odkvětu nech listy zaschnout, teprve pak je odstraň.
krokus|Šafrán (krokus)|Crocus|kosatcovité|k|own|8x10|12|7||||9b-10|3|311|h a t6 p3 w1|1/12|Sázej ve skupinkách, hodí se i do trávníku.~Trávu kolem sekej, až listy zežloutnou.
snezenka|Sněženka podsněžník|Galanthus nivalis|amarylkovité|k|own|7x10|15|6||||9-10a|2-3|121|h a t10 p3 x w1|1/12|Cibulky zasaď hned po koupi, rychle vysychají.~Nech ji v klidu, sama se rozroste.
hyacint|Hyacint východní|Hyacinthus orientalis|chřestovité|k|kla:m|15x18|25|13||||9b-10|4|311|h a t3 p2 x w1|2/20|Při sázení si vezmi rukavice, cibule dráždí kůži.~Po odkvětu nech listy zaschnout.
modrenec|Modřenec arménský|Muscari armeniacum|chřestovité|k|kla:m|8x10|18|7||||9b-11a|4-5a|221|h a t8 p3 w1|1/12|Sázej ve skupinách po deseti a víc.~Nech ho v klidu, sám se rozroste.
lilie|Lilie|Lilium|liliovité|k|own|25x30|100|15|||3b-4|9b-10|6b-8a|322|h t6 w2|8/28|Cibule sázej hluboko, patu mají rády ve stínu. Pro kočky je prudce jedovatá.~Sbírej červené chřestovníčky.
kosatec|Kosatec zahradní|Iris × germanica|kosatcovité|k|own|35x40|80|2|||4|7b-9a|5b-6a|311|x t6 w1|8/20|Oddenek dej mělko, aby byl nahoře vidět.~Po odkvětu odstřihni stvol, trs rozděl po 4 letech.
pivonka|Pivoňka čínská|Paeonia lactiflora|pivoňkovité|k|own|80x90|85|4|||4|9-10|5b-6a|322|x t20 w1|30/35|Pupeny dej nejvýš 4 cm pod povrch, hlouběji nekvete.~Nepřesazuj ji a těžké květy podepři.
denivka|Denivka|Hemerocallis|asfodelovité|k|own|45x50|70|3|||4-5|9-10a|6b-8|222|t10 w1|10/25|Snese skoro každou půdu.~Odkvetlé stvoly odstřihuj.
bohyska|Bohyška (hosta)|Hosta|chřestovité|k|own|45x50|50|3|||4-5|9-10a|6b-8|133|t12 w1|10/25|Dej ji do stínu nebo polostínu.~Hlídej slimáky, listy mají nejradši.
floks|Plamenka latnatá (floxe)|Phlox paniculata|jirnicovité|k|kou:r|40x50|85|3|||4-5a|9-10a|7-9a|223|t8 w2|12/25|Dej ji na vzdušné místo, trpí padlím.~Zalévej ke kořenům, odkvetlé vrcholy odstřihni.
trapatka|Třapatkovka nachová (echinacea)|Echinacea purpurea|hvězdnicovité|k|kop:r|35x40|85|1|2b-3||5|9|7-9|322|t6 w1|10/25|Sázej do propustné půdy na slunce.~První rok zalévej, odkvetlé hlavy nech přes zimu ptákům.
kopretina|Kopretina velkokvětá|Leucanthemum × superbum|hvězdnicovité|k|kop:b|35x40|75|1|3-4a||5|9|6-8|322|t5 w1|8/22|Sázej na slunce.~Po odkvětu ji seřízni, často pokvete znovu.
rozchodnik|Rozchodník nádherný|Hylotelephium spectabile|tlusticovité|k|okl-s:r|40x40|45|2|||4-5|9|8-10a|311|t10 w1|8/20|Dej ho na slunce a do propustné půdy.~Nezalévej ho moc. Seřízni ho až na jaře.
`;

const bezH = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const radky = t => t.trim().split('\n').map(r => r.split('|').map(x => x.trim()));
const KON = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], dv = n => String(n).padStart(2, '0');
export function obdobi(s) { // '4b-5a' → ['04-16', '05-15']
  if (!s) return undefined;
  const [a, b = a] = s.split('-'), [, m1, p1] = a.match(/^(\d+)([ab]?)$/), [, m2, p2] = b.match(/^(\d+)([ab]?)$/);
  return [`${dv(m1)}-${p1 === 'b' ? '16' : '01'}`, `${dv(m2)}-${p2 === 'a' ? '15' : KON[+m2]}`];
}
const rozeber = s => { const [t, o = ''] = s.split(' '), [tvar, list = 'g'] = t.split('-'), [ozdoba = '', barva = ''] = o.split(':'); return { tvar, list, ozdoba, barva }; };
const rozeberB = s => { const [t, barva = 'b'] = s.split(':'), [tvar, list = 'g'] = t.split('-'); return tvar === 'own' ? null : { tvar, list, ozdoba: 'kvet', barva }; };
const posunMD = (md, dny) => { const d = new Date(2027, +md.slice(0, 2) - 1, +md.slice(3) + dny); return `${dv(d.getMonth() + 1)}-${dv(d.getDate())}`; };

const REZ = {
  J: () => [['02-15', '03-31'], 'Vyřež suché, staré a křížící se větve.'],
  L: () => [['06-15', '08-31'], 'Řež v létě, rány se líp hojí. Vyřež suché a křížící se větve.'],
  T: () => [['06-15', '08-15'], 'Zkrať letošní výhony a zarovnej tvar. Nejdřív zkontroluj, že v něm nehnízdí ptáci.'],
  P: k => [k ? [posunMD(k[1], 1), posunMD(k[1], 28)] : ['06-01', '06-30'], 'Řež hned po odkvětu, pupeny na příští rok nasazuje už v létě. Nejstarší větve vyřež u země.'],
};
const cislo = x => String(x).replace('.', ',');
const vek = v => v >= 15 ? 80 : v >= 8 ? 50 : v >= 3 ? 30 : 20;

function drevina(ker, [id, n, lat, celed, kresba, vy, sirka, kvet, sv, rez, pr = '', skl = '', text = '']) {
  if (skl[0] === '~') { text = skl; skl = ''; } // poznámka k péči bez sklizně
  const [r, b = r] = sirka.split('x').map(x => Math.round(x * 100)), v = Math.round(vy * 100), f = x => pr.includes(x), j = f('j');
  const [sk, plodi] = skl.split('/'), [sber, pece = ''] = skl ? text.split('~') : [undefined, text.replace(/^~/, '')], K = obdobi(kvet), voda = +sv[1];
  const [rezO, rezText] = REZ[rez]?.(K) || [], maly = ker && v <= 60, opora = f('l');
  const nadoba = maly ? [8, 22] : ker && v <= 130 ? [30, 35] : ker ? [50, 45] : [80, 60];
  return [id, n, lat, celed, ker ? 'ker' : 'strom', {
    r, b, v, hloubka: 0, l: nadoba[0], hl: nadoba[1], odstup: 0, slunce: +sv[0], voda, zivin: 2, prace: rez === '–' ? 1 : 2, uroda: skl ? 2 : 1,
    trvalka: vek(+vy), max: ker ? undefined : r >= 800 ? 1 : r >= 400 ? 2 : r >= 200 ? 3 : 6,
    sazba: j || f('s') ? ['03-20', '04-30'] : ['03-10', '04-20'], podzim: j || f('s') ? ['09-01', '10-20'] : ['10-01', '11-20'],
    kvet: K, sklizen: obdobi(sk), plodi: plodi ? +plodi : undefined, opyl: f('o'), rez: rezO, rezText,
    kysela: f('k'), jed: f('x'), stalezeleny: f('s'), popinava: opora, kresba: rozeber(kresba), sber,
    vysad: [!ker && +vy >= 14 && `Vyroste asi do ${cislo(vy)} m, do malé zahrady se nehodí.`, f('k') && 'Do jámy dej rašelinový substrát.',
      `Zasaď ${ker ? 'keř' : 'strom'} stejně hluboko, jako rostl ve školce, a pořádně ho zalij.`, opora ? 'Dej mu pevnou oporu.' : !ker && 'Přidej kůl a kolem kmene nech misku na zálivku.', rez === 'T' && ker && !maly && 'Na živý plot sázej do rýhy podle provázku.'].filter(Boolean).join(' '),
    pece: [voda === 3 ? 'V suchu pravidelně zalévej, ne jen první roky.' : `První ${ker ? 'dva roky' : 'tři roky'} v suchu vydatně zalévej, potom si vystačí.`, f('s') && 'Zalij ho i před zimou.', pece].filter(Boolean).join(' '),
  }];
}

function bylina([id, n, lat, celed, druh, kresba, spon, v, hl, doma, ven, sazba, podzim, okno, svz, pr, nadoba, text]) {
  const [r, b] = spon.split('x').map(Number), [l, hlN] = nadoba.split('/').map(Number), P = pr.split(' '), f = x => P.includes(x), c = (x, d) => { const q = P.find(q => new RegExp(`^${x}\\d+$`).test(q)); return q ? +q.slice(1) : d; };
  const [vysad, pece, sber] = text.split('~'), kv = druh === 'k', trvalka = c('t'), O = obdobi(okno);
  return [id, n, lat, celed, { z: 'zelenina', b: 'bylinka', k: 'kvetina' }[druh], {
    r, b, v: +v, per: c('p', 1), hloubka: +hl, hlizy: f('h'), choulostive: f('c'), jed: f('x'), samotna: f('S'), jenPodzim: f('a'), trvalka, teplo: doma ? (f('c') ? 21 : 18) : undefined,
    slunce: +svz[0], voda: +svz[1], zivin: +svz[2], sklenik: c('g', 0), uroda: c('u', 1), prace: c('w', 1), odstup: trvalka ? 0 : c('o', kv ? 2 : druh === 'b' ? 3 : 4), l, hl: hlN,
    doma: obdobi(doma), ven: obdobi(ven), sazba: obdobi(sazba) || (f('a') ? obdobi(podzim) : undefined), podzim: obdobi(podzim), [kv ? 'kvet' : 'sklizen']: O,
    kresba: rozeberB(kresba), vysad, pece, sber,
  }];
}

export function rozbal(P, CELEDI) {
  const jmena = Object.fromEntries(Object.entries(CELEDI).map(([k, v]) => [v, k]));
  const rada = o => { const [id, n, lat, celed, druh, x] = o, k = jmena[celed] ||= bezH(celed); CELEDI[k] = celed; return P(id, n, lat, k, druh, { ...x, zdroje: [], obecne: true }); };
  return [...radky(BYLINY).map(r => rada(bylina(r))), ...radky(STROMY).map(r => rada(drevina(false, r))), ...radky(KERE).map(r => rada(drevina(true, r)))];
}
