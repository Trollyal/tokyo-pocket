// Souřadnice jsou orientační body v areálech nebo u vstupů.
// © OpenStreetMap contributors, ODbL — https://www.openstreetmap.org/copyright
// Vstupné je pro dospělého. Časy návštěv jsou odhady bez dopravy.
const tnm = 'https://www.tnm.jp/modules/r_free_page/index.php?id=113-0&lang=en';
const edoNewYear = 'https://edo-tokyo-museum.or.jp/en/news/news-new-year-2026-2027.html';
const hama = 'https://www.tokyo-park.or.jp/teien/en/hama-rikyu/outline.html';
const riku = 'https://www.tokyo-park.or.jp/teien/en/rikugien/outline.html';

const gardenClosure = url => ({
  from: '2026-12-29', until: '2027-01-01',
  text: 'Od 29. 12. 2026 do 1. 1. 2027 je zahrada zavřená.', url,
});

export const places = [
  {
    id: 'senso', name: 'Sensō-ji & Asakusa', short: 'Sensō-ji', jp: '浅草寺・浅草',
    cat: 'temple', area: 'Asakusa', lat: 35.714735, lng: 139.796750, top: true,
    station: 'Asakusa', cost: 'Zdarma', time: '1–2 h',
    desc: 'Od obřího červeného lampionu v bráně Kaminarimon vede ulička Nakamise plná stánků až k buddhistickému chrámu a pětipatrové pagodě.',
    tip: 'Ráno bývá v chrámu klidněji. Po setmění vynikne osvětlená pagoda, ale většina krámků už může mít zavřeno.',
    url: 'https://www.gotokyo.org/en/spot/15/',
  },
  {
    id: 'nezu', name: 'Nezu Shrine', short: 'Nezu', jp: '根津神社',
    cat: 'temple', area: 'Nezu', lat: 35.720004, lng: 139.760763, top: true,
    station: 'Nezu / Tōdaimae', cost: 'Areál zdarma', time: '30–60 min',
    desc: 'Řada červených bran torii lemuje cestu nad jezírkem s kapry. Dřevěné budovy šintoistické svatyně pocházejí z období Edo.',
    tip: 'Od stanice Nezu je to asi pět minut pěšky. Při focení nech průchod pod branami volný. Odtud můžeš pokračovat do Yanaky.',
    url: 'https://www.gotokyo.org/en/spot/70/',
    notices: [{
      from: '2026-12-31', until: '2027-01-01',
      text: 'Na Nový rok 1. 1. 2027 je brána Karamon otevřená od půlnoci do 19:00.',
      url: 'https://nedujinja.or.jp/category/oshirase/',
    }],
  },
  {
    id: 'tnm', name: 'Tokyo National Museum', short: 'Národní muzeum', jp: '東京国立博物館',
    cat: 'history', area: 'Ueno', lat: 35.718914, lng: 139.776494, top: true,
    station: 'Ueno / Uguisudani', cost: 'Sbírky ¥1 000', time: '1,5–3 h',
    desc: 'V hlavní budově Honkan najdeš japonské meče, samurajská brnění, keramiku i malby. Při krátké návštěvě začni právě tady. Exponáty se obměňují.',
    tip: 'Od obou stanic JR je to asi deset minut pěšky. Kufr si nech v úschovně, dovnitř s ním nesmíš. V pondělí bývá zavřeno, při svátku zpravidla až v úterý. Zvláštní výstavy mají vlastní vstupné.',
    url: tnm,
    notices: [
      {
        from: '2026-12-26', until: '2027-01-01',
        text: 'Od 26. do 31. 12. 2026 je zavřeno. Na Nový rok 1. 1. 2027 je otevřeno od 12:00 do 20:00.',
        url: tnm,
      },
      {
        from: '2027-01-01', until: '2027-04-25',
        text: 'V budově Honkan jsou do 25. 4. 2027 uzavřené sály 2 až 4. Před návštěvou se podívej na program ostatních sálů.',
        url: 'https://www.tnm.jp/modules/r_exhibition/index.php?controller=hall&hid=12&lang=en',
      },
    ],
  },
  {
    id: 'sengaku', name: 'Sengaku-ji', short: 'Sengaku-ji', jp: '泉岳寺',
    cat: 'history', area: 'Takanawa', lat: 35.637711, lng: 139.736227,
    station: 'Sengakuji', cost: 'Chrám zdarma', time: '30–60 min',
    desc: 'Buddhistický chrám s hroby 47 róninů, samurajů, kteří pomstili smrt svého pána. Jejich příběh přibližuje malé muzeum.',
    tip: 'Ze stanice vyjdi východem A2. Brány chrámu se zavírají v 16:00. U hrobů prosí o ¥500 na vonné tyčinky. Vstup do muzea stojí dalších ¥500.',
    url: 'https://sengakuji.or.jp/worship/',
  },
  {
    id: 'edo', name: 'Edo-Tokyo Museum', short: 'Edo-Tokyo', jp: '江戸東京博物館',
    cat: 'history', area: 'Ryōgoku', lat: 35.696444, lng: 139.796077,
    station: 'Ryōgoku', cost: 'Stálá expozice ¥800', time: '1,5–3 h',
    desc: 'Jak se z Eda stalo dnešní Tokio? Projdi se po replice mostu Nihonbashi a prohlédni si modely obchodů a domů, v nichž žili obyčejní lidé.',
    tip: 'Z metra Ōedo vyjdi východem A3 nebo A4, ze stanice JR západním východem. V pondělí bývá zavřeno, při svátku následující pracovní den.',
    url: 'https://edo-tokyo-museum.or.jp/en/information/hours/',
    notices: [
      {
        from: '2026-12-25', until: '2027-01-03',
        text: 'Od 25. 12. 2026 do 1. 1. 2027 je zavřeno. Ve dnech 2. a 3. 1. je stálá expozice zdarma. Na výstavu Maruyama Ōkyo je potřeba samostatná vstupenka.',
        url: edoNewYear,
      },
    ],
  },
  {
    id: 'sword', name: 'Japanese Sword Museum', short: 'Muzeum mečů', jp: '刀剣博物館',
    cat: 'history', area: 'Ryōgoku', lat: 35.698818, lng: 139.793714,
    station: 'Ryōgoku', cost: 'Obvykle ¥1 000', time: '45–90 min',
    desc: 'Komorní muzeum japonských mečů. Na historických čepelích si zblízka prohlédneš zvlněnou linii kalení, každou trochu jinou.',
    tip: 'Od východu A1 metra Ōedo jdi asi pět minut. Poslední vstup je v 16:30. V pondělí, při výměně výstav a na přelomu roku bývá zavřeno. Zvláštní výstavy mohou být dražší.',
    url: 'https://touken.or.jp/english/',
    notices: [{
      from: '2026-12-21', until: '2027-01-08',
      text: 'Mezi výstavami je zavřeno. Další výstava nově oceněných mečů začíná 9. 1. 2027 a potrvá do 7. 3.',
      url: 'https://touken.or.jp/museum/exhibition/schedule.html',
    }],
  },
  {
    id: 'palace', name: 'Imperial Palace East Gardens', short: 'Východní zahrady', jp: '皇居東御苑',
    cat: 'history', area: 'Chiyoda', lat: 35.686093, lng: 139.760261,
    station: 'Ōtemachi', cost: 'Zdarma', time: '1–1,5 h',
    desc: 'Východní zahrady císařského paláce ukrývají pozůstatky hradu Edo. Zachovaly se vodní příkopy, kamenné hradby i mohutné základy hlavní věže.',
    tip: 'Ze stanice Ōtemachi vyjdi východem C13a k bráně Ōtemon. Počítej s kontrolou zavazadel. V pondělí a pátek bývá zavřeno, o svátcích se režim mění.',
    url: 'https://www.kunaicho.go.jp/en/visit/event/higashigyoen/index.html',
    notices: [{
      from: '2026-12-28', until: '2027-01-04',
      text: 'Zahrady jsou zavřené od 28. 12. 2026 do pondělí 4. 1. 2027 včetně.',
      url: 'https://www.kunaicho.go.jp/visit/higashigyoen/gyoen-close.html',
    }],
  },
  {
    id: 'cemetery', name: 'Yanaka Cemetery', short: 'Hřbitov Yanaka', jp: '谷中霊園',
    cat: 'history', area: 'Yanaka', lat: 35.724563, lng: 139.770469,
    station: 'Nippori', cost: 'Zdarma', time: '30–45 min',
    desc: 'Historickým hřbitovem ve staré čtvrti Yanaka vede široká alej sakur. Je tu pohřbený i poslední šógun Jošinobu Tokugawa.',
    tip: 'Z Nippori je to asi pět minut pěšky. Drž se veřejných cest, k některým hrobům je přístup omezený. Respektuj soukromí pozůstalých.',
    url: 'https://www.tokyo-park.or.jp/reien/yanaka/index.html',
  },
  {
    id: 'hama', name: 'Hama-rikyū Gardens', short: 'Hama-rikyū', jp: '浜離宮恩賜庭園',
    cat: 'garden', area: 'Shiodome', lat: 35.662675, lng: 139.763378,
    station: 'Shiodome / Tsukijishijō', cost: '¥300', time: '1–2 h',
    desc: 'V bývalé zahradě šógunů se hladina jezírka zvedá a klesá s přílivem. Po dřevěném mostě dojdeš k čajovně Nakajima s výhledem na okolní mrakodrapy.',
    tip: 'Značka ukazuje na bránu Ōtemon. Poslední vstup bývá v 16:30. Pokud je čajovna otevřená, dej si matchu. Platí se zvlášť.',
    url: hama, notices: [gardenClosure(hama)],
  },
  {
    id: 'riku', name: 'Rikugien Gardens', short: 'Rikugien', jp: '六義園',
    cat: 'garden', area: 'Komagome', lat: 35.732416, lng: 139.748406,
    station: 'Komagome', cost: '¥300', time: '1–1,5 h',
    desc: 'V krajinářské zahradě z období Edo se mezi tvarovanými borovicemi, mostky a jezírkem střídají výjevy inspirované japonskou poezií.',
    tip: 'Od jižního východu stanice JR jdi asi sedm minut k hlavní bráně. Bližší brána Someimon bývá otevřená jen sezonně. Poslední vstup je obvykle v 16:30.',
    url: riku, notices: [gardenClosure(riku)],
  },
  {
    id: 'yanaka', name: 'Yanaka Ginza', short: 'Yanaka Ginza', jp: '谷中銀座商店街',
    cat: 'food', area: 'Yanaka', lat: 35.727650, lng: 139.765320, top: true,
    station: 'Nippori / Sendagi', cost: 'Podle útraty', time: '45–90 min',
    desc: 'Ze schodů Yūyake Dandan uvidíš celou obchodní uličku s rodinnými krámky. Hledej čerstvě smažené krokety nebo menchi-katsu z mletého masa.',
    tip: 'Na chuť zkus taiyaki, plněnou vafli ve tvaru ryby. Jídlo sněz u stánku, ať nepřekážíš v úzké ulici. Pokračovat můžeš pěšky ke svatyni Nezu.',
    url: 'https://www.yanakaginza.com/',
  },
  {
    id: 'ame', name: 'Ameyoko', short: 'Ameyoko', jp: 'アメ横商店街',
    cat: 'food', area: 'Ueno', lat: 35.709699, lng: 139.774648,
    station: 'Ueno / Okachimachi', cost: 'Podle útraty', time: '45–90 min',
    desc: 'Podél železnice se táhne půl kilometru stánků s mořskými plody, špízy a sladkostmi. Mezi nimi se schovávají malé hospůdky a bistra s rámenem.',
    tip: 'Po návštěvě muzea zamiř od východu Shinobazu na stanici Ueno k severnímu východu z Okachimachi. Cenu za porci si ověř před objednávkou.',
    url: 'https://www.gotokyo.org/en/spot/71/',
  },
  {
    id: 'hoppy', name: 'Hoppy Street', short: 'Hoppy Street', jp: 'ホッピー通り',
    cat: 'bar', area: 'Asakusa', lat: 35.713790, lng: 139.794127,
    station: 'Asakusa', cost: 'Podle útraty', time: 'Dle nálady',
    desc: 'Kousek západně od chrámu Sensō-ji stojí řada hospůdek s lucernami a stolky venku. Místní specialitou je nikomi, pomalu dušené maso.',
    tip: 'Dej si grilované špízy yakitori. Vyber si podnik s obrázkovým menu a ověř si cenu otōshi, malého placeného předkrmu.',
    url: 'https://www.japan.travel/en/spot/ma_36/',
  },
  {
    id: 'kamiya', name: 'Kamiya Bar', short: 'Kamiya Bar', jp: '神谷バー',
    cat: 'bar', area: 'Asakusa', lat: 35.710921, lng: 139.797506,
    station: 'Asakusa', cost: 'Podle útraty', time: 'Dle nálady',
    desc: 'Historický bar u mostu Azuma funguje od roku 1880. Proslavil ho koktejl Denki Bran na bázi brandy. Mají i anglické menu.',
    tip: 'Na lince Ginza hledej východ 3. V přízemí se kupují lístky u vchodu, vezmi si hotovost. Poslední objednávky bývají v 19:30. V úterý a dvě pondělí v měsíci je zavřeno.',
    url: 'https://www.gltjp.com/en/directory/item/14486/',
  },
  {
    id: 'omoide', name: 'Omoide Yokocho', short: 'Omoide', jp: '思い出横丁',
    cat: 'bar', area: 'Shinjuku', lat: 35.693069, lng: 139.699502,
    station: 'Shinjuku / Shinjuku-nishiguchi', cost: 'Podle útraty', time: 'Dle nálady',
    desc: 'V úzkých uličkách u západního východu ze stanice Shinjuku voní grilované špízy yakitori. Některé hospůdky izakaya mají jen pár stoliček u pultu.',
    tip: 'Bývá tu hlučno a zakouřeno. Vybírej podle jídelního lístku a viditelných cen. Předem se zeptej na poplatek za místo nebo placený předkrm otōshi.',
    url: 'https://en.shinjuku-omoide.com/',
  },
  {
    id: 'ueno', name: 'Ueno Park', short: 'Ueno Park', jp: '上野恩賜公園',
    cat: 'garden', area: 'Ueno', lat: 35.715293, lng: 139.773684,
    station: 'Ueno', cost: 'Park zdarma', time: '30–90 min',
    desc: 'Od muzejních budov vedou aleje sakur ke svatyni Ueno Tōshō-gū a dolů k jezírku Shinobazu. Dobré místo na pauzu mezi památkami.',
    tip: 'Ze stanice JR použij východ Park Exit. Vstup do parku je volný, do muzeí a některých částí svatyní se platí zvlášť.',
    url: 'https://www.gotokyo.org/en/spot/482/',
  },
  {
    id: 'yasuda', name: 'Kyū-Yasuda Garden', short: 'Kyū-Yasuda', jp: '旧安田庭園',
    cat: 'garden', area: 'Ryōgoku', lat: 35.698384, lng: 139.793834,
    station: 'Ryōgoku', cost: 'Zdarma', time: '20–40 min',
    desc: 'Malá tradiční zahrada s jezírkem a kamennými lucernami leží hned vedle muzea mečů. Na krátkou procházku stačí obejít vodu po pěšině.',
    tip: 'Od stanice Ryōgoku je to asi pět minut. Otevírá se v 9:00, od října do března se zavírá v 18:00 a od dubna do září v 19:30.',
    url: 'https://www.gotokyo.org/en/spot/510/',
    notices: [gardenClosure('https://www.city.sumida.lg.jp/faq/sisetu_info/sonotasisetu/1101.html')],
  },
].map((place, i) => ({ ...place, num: i + 1 }));
