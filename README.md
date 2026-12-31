# Tokyo Pocket · 東京

[Spustit průvodce](https://trollyal.github.io/tokyo-pocket/)

Česká mapa pro jeden až dva dny v Tokiu. Obsahuje 17 vybraných míst, tři pěší procházky, pět linek MHD, informace o příletu a 24 frází s přepisem. Aplikace běží na GitHub Pages bez účtu, backendu, klíčů nebo nutnosti sestavení.

## Na cestě

- Tlačítko **Domů** pod mapou i v průvodci otevře v Google Maps cestu MHD do Shinagawa Prince Hotelu. Pokud není dostupná poloha, zadej výchozí bod. [Detail hotelu](https://trollyal.github.io/tokyo-pocket/#hotel) otevřeš i přes ikonu postele na mapě. Najdeš tam japonskou adresu, plánek areálu a pěší navigaci.
- Klepnutím na bod otevřeš detail. Číslo v rohu označuje skupinu, dalším přiblížením ji rozdělíš. Tlačítko se čtyřmi rohy zobrazí celý výběr. Detailní navigace se otevírá v Google Maps.
- Tlačítkem Trasy vybereš procházku. Čísla na trase označují zastávky. Uvedená doba zahrnuje jen chůzi. MHD zobrazuje vybrané linky bez aktuálních odjezdů.
- Průvodce obsahuje letiště, checklist, jízdenky, praktické rady, nouzové kontakty a překlad. Fráze fungují lokálně. Pro další text se použije již dostupný model prohlížeče, případně můžeš výslovně otevřít Překladač Google.
- Oblíbené a checklist se ukládají do místního úložiště prohlížeče. Polohu aplikace zjišťuje jen na vyžádání. Neukládá ji ani údaje z pasu.
- První návštěva potřebuje připojení. Prohlížeč s podporou service workerů a Cache API může poté otevřít průvodce i dříve zobrazené části mapy offline. Při smazání dat webu nebo nedostatku místa může obsah zmizet.
- Ceny a provoz ověř před cestou na odkazovaných webech. Zdroje u míst a praktických rad jsme kontrolovali 30. 12. 2026. Časově omezená upozornění platí podle tokijského data.

## Vývoj

Spusť v kořeni `python3 -m http.server 8080 --bind 127.0.0.1` a otevři [lokální web](http://127.0.0.1:8080/). ES moduly, mapové soubory i offline režim potřebují webový server. Testy spustíš příkazem `npm test` s Node.js 20 nebo novějším.

- `app.js` řídí hledání, filtry, panely a navigaci. `guide.js` obsahuje praktické sekce a slovníček.
- `map.js` spravuje Leaflet a překryvy. `atlas.js` vykresluje geometrii ze stejného serveru na plátno. Při chybě zkusí méně podrobnou úroveň a nabízí opakování.
- `data/` obsahuje místa, časová upozornění, fráze, trasy a rozsahy podkladu.
- `sw.js` udržuje offline kopii aplikace. Při úpravě aplikace zvyš číslo verze shellu a při výměně podkladu změň i název cache mapy v `atlas.js`.
- GitHub Pages publikuje kořen větve `main`. Všechny interní cesty jsou relativní.

## Původ dat a licence

Podklad je upravený výřez [Protomaps v4](https://docs.protomaps.com/basemaps/downloads) z 30. 12. 2026. Mapová data a orientační polohy míst © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Soubory v `map/` jsou dostupné pod stejnou licencí. Pokrývají centrum Tokia s méně podrobným okolím. Aplikace nestahuje dlaždice z veřejného serveru OSM.

Pěší trasy vycházejí z [OSRM / FOSSGIS](https://routing.openstreetmap.de/about.html) a OpenStreetMap. [Opravit mapu](https://www.openstreetmap.org/fixthemap). Trasy a polohy stanic byly sestaveny a zjednodušeny z [国土数値情報（鉄道データ）, MLIT Japan 2025](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html) pod [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Lokální kopie Leaflet 1.9.4, fflate, ikon Lucide a písma Inter mají licence v `vendor/`. Dvě sady ilustrací ve stylu japonských dřevořezů vznikly pomocí OpenAI ImageGen. Jsou ilustrační a neurčují přesnou podobu míst.

### Obnova výřezu

Pro běžnou změnu obsahu není potřeba. Pro nový podklad použij kompatibilní sestavení z [Protomaps](https://maps.protomaps.com/builds) a [PMTiles CLI](https://docs.protomaps.com/pmtiles/cli). Datum ve vzoru nahraď dostupnou verzí. Zkontroluj hranice, licence, vykreslení a verzi cache.

```sh
npm ci
base=https://build.protomaps.com/20261230.pmtiles
pmtiles extract "$base" low.pmtiles --bbox=139.05,35.22,140.47,36.16 --minzoom=10 --maxzoom=11
pmtiles extract "$base" tokyo.pmtiles --bbox=139.59,35.55,139.94,35.81 --minzoom=12 --maxzoom=14
npm run map -- low.pmtiles tokyo.pmtiles
npm test
```

## Mobilní a přenosná verze

Pro sdílení použij [stálý odkaz na GitHub Pages](https://trollyal.github.io/tokyo-pocket/). Web má manifest a ikony pro přidání na plochu v Safari nebo v Chromu.

Příkazy `npm ci` a `npm run portable` vytvoří samostatný soubor `demos/WhatsApp/Tokyo Pocket.html` se všemi mapovými daty i obrázky. Jde otevřít offline v prohlížeči podporujícím JavaScript ve staženém souboru. Náhledy příloh mohou skripty blokovat. Externí navigace, webové zdroje a Překladač Google vyžadují internet. Ikona na ploše patří k webové verzi.
