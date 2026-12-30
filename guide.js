import { $, icon, link, norm, notices, print, read, save } from './common.js';
import { checks, phrases } from './data/phrases.js';
import { places } from './data/places.js';
import { lines } from './data/routes.js';

const sections = {
  phrases: ['Fráze a překlad', 'messages-square', words],
  airports: ['Doprava z letiště', 'plane', airports],
  arrival: ['Přílet a checklist', 'clipboard-check', arrival],
  tickets: ['MHD a jízdenky', 'train-front', tickets],
  tips: ['Praktické tipy', 'lightbulb', tips],
  help: ['Nouzové kontakty', 'phone', help],
  sources: ['Zdroje a mapa', 'info', sources],
};
const guideEl = $('#guide'),
  dialog = $('#dialog');
const checked = read('check', {});
let lastPage;
const airportLink = (code) =>
  link(
    'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + code + '+Airport',
    'Cesta na ' + code,
  );
function home() {
  return `<h1>Průvodce <span lang="ja">東京</span></h1>
    <div class="banner">${print(17)}</div>
    ${Object.entries(sections)
      .slice(0, -1)
      .map(
        ([k, [name, glyph]]) =>
          `<a class="topic" href="#${k}">${icon(glyph, 28)}${name}${icon('chevron-right', 20)}</a>`,
      )
      .join('')}
    <a class="source" href="#sources">Zdroje a mapa</a>`;
}
export function guide(hash) {
  if (!Object.hasOwn(sections, hash) && hash !== 'guide') return;
  if (dialog.open) dialog.close();
  if (lastPage !== hash) {
    lastPage = hash;
    const page = sections[hash];
    guideEl.innerHTML =
      '<div class="guide-page">' +
      (page
        ? `<a class="back" href="#guide">${icon('chevron-left', 18)} Průvodce</a>
      <h1>${page[0]}</h1><div class="prose">${page[2]()}</div>`
        : home()) +
      '</div>';
    guideEl.scrollTop = 0;
    if (hash === 'phrases') setupWords();
    if (hash === 'arrival')
      $('#checks').onchange = (e) => {
        checked[e.target.value] = e.target.checked;
        save('check', checked);
      };
  }
  return sections[hash]?.[0] || 'Průvodce';
}
function airports() {
  return `<div class="jump"><a href="#hnd">Haneda</a><a href="#nrt">Narita</a><a href="#return">Odlet</a></div>
  <p>Časy platí pro samotnou jízdu. Připočti pasovou kontrolu, zavazadla, cestu na nástupiště a čekání na spoj.</p>
  <h2 id="hnd">Haneda · HND</h2>
  <h3>Shinagawa a jih Tokia</h3>
  <b>Keikyu · asi 18 min · 330 ¥</b>
  <p>V Shinagawě přestup na JR Yamanote směrem na Shibuyu nebo Shinjuku. Do Asakusy jezdí i přímé spoje přes linku Toei Asakusa. Zkontroluj cíl vlaku.</p>
  <h3>Hamamatsuchō a centrum</h3>
  <b>Tokyo Monorail · asi 20 min · 520 ¥</b>
  <p>V Hamamatsuchō přestup na JR k Tokyo Station. Uvedené ceny jsou za papírovou jízdenku. K hotelu může jet i přímý autobus. Taxi bývá výrazně dražší.</p>
  <div class="links">${link('https://www.tokyo-haneda.com/en/access/train/index.html', 'Spojení z Hanedy')}${airportLink('HND')}</div>
  <h2 id="nrt">Narita · NRT</h2>
  <h3>Yanaka a Ueno</h3>
  <b>Skyliner · od 36 min · 2 580 ¥</b>
  <p>Z terminálu 2·3 do Nippori od 36 minut, na Keisei-Ueno od 41 minut. Kup si jízdenku na konkrétní vlak s místenkou. Samotná IC karta nestačí.</p>
  ${link('https://www.keisei.co.jp/keisei/tetudou/skyliner/us/', 'Skyliner a jízdenky')}
  <h3>Asakusa</h3>
  <b>Access Express · asi 50 min · 1 290 ¥</b>
  <p>Z terminálu 2·3 jezdí vybrané spoje přímo. Sleduj cílovou stanici. S IC kartou stojí cesta přibližně 1 276 ¥.</p>
  ${link('https://www.keisei.co.jp/keisei/tetudou/skyliner/us/directions/asakusa.php', 'Spoje do Asakusy')}
  <h3>Tokyo Station, Shibuya a Shinjuku</h3>
  <b>Narita Express · od 53 min · 3 140 ¥</b>
  <p>Čas i cena platí pro běžnou třídu z T1 na Tokyo Station. Některé spoje pokračují dál. Kup si expresní jízdenku, konkrétní místo si můžeš rezervovat bez příplatku.</p>
  ${link('https://www.jreast.co.jp/en/multi/nex/tickets/', 'JR East · N’EX')}
  <h3>Levněji na Tokyo Station</h3>
  <b>Airport Bus TYO-NRT · od 65 min · 1 500 ¥</b>
  <p>Cena platí přes den. V noci a brzy ráno může být vyšší. Počítej se silničním provozem.</p>
  <div class="links">${link('https://tyo-nrt.com/en', 'Jízdní řád autobusu')}${link('https://www.narita-airport.jp/en/access/train/', 'Vlaky z Narity')}${airportLink('NRT')}</div>
  <h2 id="return">Zpátky na letiště</h2>
  <p>V navigaci vyber přesný terminál podle aerolinky. Na Hanedě může mezinárodní let odlétat z T2 nebo T3. Na Naritě ze stanice Airport Terminal 2·3 počítej asi 5 minut k T2 a 10 minut k T3.</p>
  <p>Na mezinárodní odlet si nech rezervu třeba 3 hodiny na terminálu a řiď se pokyny aerolinky. Při přestupu mezi letišti přičti cestu, imigrační kontrolu, kufry i nové odbavení. Zkontroluj čas posledního vlaku.</p>`;
}
guideEl.addEventListener('click', (e) => {
  const anchor = e.target.closest('.jump a');
  if (anchor) {
    e.preventDefault();
    $(anchor.hash).scrollIntoView();
  }
});

function arrival() {
  return `<h2>Co potřebuješ ke vstupu</h2>
  <p>S platným českým pasem můžeš jako turista do Japonska až na 90 dnů bez víza. Připrav si zpáteční nebo navazující letenku z Japonska, adresu ubytování a plán cesty. O vstupu rozhoduje imigrační kontrola.</p>
  <div class="links">${link('https://www.cz.emb-japan.go.jp/itpr_cs/viza.html', 'Velvyslanectví Japonska')}${link('https://mzv.gov.cz/jnp/cz/encyklopedie_statu/asie/japonsko/cestovani/visa.html', 'MZV ČR')}</div>
  <h2>Visit Japan Web</h2>
  <p>Na bezplatném vládním portálu můžeš předem vyřídit imigrační a celní údaje. Registrace nenahrazuje vízum.</p>
  <ol><li>Zvol „Start using the service now“ a vytvoř účet. Údaje z pasu zadávej jen na vládním webu.</li>
  <li>Přidej datum příletu, let a první adresu v Japonsku.</li><li>Vyplň obě prohlášení. Po příletu ukaž QR kód v telefonu.</li></ol>
  ${link('https://services.digital.go.jp/en/visit-japan-web', 'Otevřít Visit Japan Web', 'primary')}
  ${link('https://services.digital.go.jp/en/visit-japan-web/guide', 'Oficiální návod')}
  <h2>Před cestou</h2>
  <div id="checks">${checks.map((c, i) => `<label><input type="checkbox" value="${i}" ${checked[i] ? 'checked' : ''}><span>${c}</span></label>`).join('')}</div>
  <p class="muted">Zaškrtnutí i uložená místa zůstávají jen v tomto prohlížeči.</p>`;
}
function tickets() {
  return `<h2>Suica nebo PASMO</h2>
  <p>Dobíjecí IC kartu přilož u turniketu při vstupu i výstupu. Funguje na běžné metro, vlaky JR, řadu autobusů i v obchodech. Na expresy Skyliner a N’EX potřebuješ také expresní jízdenku.</p>
  <p>Fyzickou kartu hledej v automatu nebo u přepážky. Na kompatibilním iPhonu si můžeš kartu přidat do Peněženky.</p>
  <div class="links">${link('https://www.tokyometro.jp/en/ticket/pasmo/index.html', 'Tokyo Metro · PASMO')}${link('https://support.apple.com/cs-cz/108772', 'Peněženka Apple')}</div>
  <h2>Jak se vyznat na nástupišti</h2>
  <p>Sleduj písmeno linky, číslo stanice a konečný směr. Zkontroluj i číslo východu. Okružní Yamanote patří JR, metro má jiné jízdné. Větší kufr nech v úschovně.</p>
  <p>Na mapě si tlačítkem MHD zapneš vybrané linky. Aktuální spoje a přestupy ověř u dopravce nebo tlačítkem Navigovat v detailu místa.</p>
  ${lines.map((l) => link(l.url, `<span class="line" style="border-color:${l.color}">${l.id}</span> ${l.name}`, 'choice')).join('')}`;
}
function tips() {
  return `<h2>Hotovost a internet</h2>
  <p>Vezmi pár tisíc jenů v hotovosti. Malé stánky často neberou karty. Výběr zkus v Seven Bank v 7-Eleven nebo na poště. Poplatky zkontroluj před potvrzením.</p>
  <p>Zařiď si eSIM nebo roaming a ulož si adresu hotelu i v japonštině. V Překladači Google si před cestou stáhni japonštinu i češtinu. Fotoaparátem přeložíš jídelní lístek.</p>
  <h2>U stánku a v izakaye</h2>
  <p>Hledej obrázkové menu. U automatu na ramen nejdřív kup lístek a podej ho obsluze. Jídlo ze stánku sněz poblíž. V konbini jako Lawson nebo FamilyMart koupíš vodu i svačinu.</p>
  <p><b>Otōshi</b> je malý placený předkrm, který může přijít automaticky. Zeptej se předem na poplatek za místo i minimální objednávku. Spropitné se běžně nedává.</p>
  <p>V Omoide Yokocho vybírej podniky s viditelnými cenami. V Asakuse zkus Hoppy Street nebo Kamiya Bar. Nenech se zlákat naháněči.</p>
  <a href="#phrases">Ukázat fráze pro restaurace</a>
  <h2>V ulicích a chrámech</h2>
  <p>Ve vlaku mluv potichu, netelefonuj a čekej podle značek na nástupišti. V chrámech sleduj zákazy focení a místa, kde se zouvají boty. Košů je málo, přibal sáček na odpad.</p>
  <p>Měj u sebe originál pasu a sjednané cestovní pojištění. Při zemětřesení se řiď pokyny místních úřadů.</p>
  <div class="links">${link('https://www.japan.travel/en/faq/', 'JNTO · otázky a odpovědi')}${link('https://www.japan.travel/en/responsible-travel-guide/japanese-customs-and-etiquette/', 'Místní zvyklosti')}</div>
  ${places.some((p) => notices(p).length) ? '<h2>Aktuální omezení</h2>' + places.flatMap((p) => notices(p).map((n) => `<p><b>${p.name}</b><br>${n.text} ${link(n.url, 'Ověřit')}</p>`)).join('') : ''}`;
}
function help() {
  return `<p>V Japonsku volej přímo z telefonu.</p>
    ${[
      ['110', 'Policie'],
      ['119', 'Záchranka a hasiči'],
      ['050-3816-2787', 'Turistická linka JNTO'],
    ]
      .map(
        ([n, label]) =>
          `<a class="choice call" href="tel:${n === '110' || n === '119' ? n : '+815038162787'}">${icon('phone')}<span>${label}<strong>${n}</strong></span></a>`,
      )
      .join('')}
    <p>Turistická linka pomůže nonstop i v angličtině. V ohrožení života volej přímo 119.</p>
    ${link('https://www.japan.travel/en/plan/hotline/', 'JNTO · pomoc cestovatelům')}
    <h2>Prosím, pomozte mi</h2><p class="help-ja" lang="ja">助けてください。</p><p>Tasukete kudasai.</p>`;
}
function sources() {
  return `<h2>Tokyo Pocket</h2><p>Výběr pro jeden až dva dny v Tokiu. Údaje jsme kontrolovali 30. 12. 2026. Ceny pro dospělé, výstavy a jízdní řády se mění. Odkazy k ověření jsou přímo u jednotlivých míst.</p>
  <h2>Mapa centra Tokia</h2><p>Body označují areál nebo jeho vstup. Zjednodušený podklad slouží k orientaci. Přesnou cestu ověř v navigaci.</p>
  <p>${link('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors · ODbL')} · ${link('https://docs.protomaps.com/basemaps/downloads', 'Protomaps')} · ${link('https://leafletjs.com/', 'Leaflet')}</p>
  <p>Pěší trasy vycházejí z dat ${link('https://routing.openstreetmap.de/about.html', 'OSRM / FOSSGIS')} a OpenStreetMap. ${link('https://www.openstreetmap.org/fixthemap', 'Opravit mapu')}</p>
  <p>Upravená data železnic a stanic © ${link('https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html', 'MLIT Japan, 国土数値情報（鉄道データ）, 2025')} · ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}</p>
  <p>Ilustrace vytvořené pomocí AI přibližují atmosféru míst. Nezobrazují přesnou podobu vstupů.</p>`;
}

const entries = phrases.flatMap(([, rows]) => rows);
function words() {
  return `<form id="translator">
    <button class="swap" type="button" aria-label="Obrátit směr překladu"></button>
    <textarea aria-label="Text k překladu nebo hledání" rows="2" maxlength="450" placeholder="Hledej frázi nebo napiš text…"></textarea>
    <output id="translated" aria-live="polite"></output>
    <button class="primary" type="submit">${icon('languages')} Přeložit</button>
    <p class="muted">Slovníček funguje přímo tady. Pro další texty zkusíme překlad v zařízení. Překladač Google dostane text až po otevření odkazu.</p>
    </form><div id="vocabulary"></div>`;
}
function setupWords() {
  const form = $('#translator'),
    input = $('textarea', form),
    output = $('#translated');
  let reverse = false,
    generation = 0;
  function refreshWords() {
    generation++;
    output.replaceChildren();
    $('.swap', form).innerHTML =
      (reverse ? '日本語' : 'Čeština') + icon('arrow-right-left', 18) + (reverse ? 'Čeština' : '日本語');
    const words = norm(input.value).split(/\s+/);
    $('#vocabulary').innerHTML =
      phrases
        .map(([title, rows]) => {
          const matches = rows.filter((row) => words.every((w) => norm(row.join(' ')).includes(w)));
          return matches.length
            ? `<h2>${title}</h2>` +
                matches
                  .map(
                    (row) =>
                      `<button class="phrase" data-phrase="${entries.indexOf(row)}"><strong>${row[0]}</strong>
        <span lang="ja">${row[1]}</span><span>${row[2]}</span>${icon('maximize', 17)}</button>`,
                  )
                  .join('')
            : '';
        })
        .join('') || '<p>Ve slovníčku taková fráze není. Zkus překlad.</p>';
  }
  $('.swap', form).onclick = () => {
    reverse = !reverse;
    refreshWords();
  };
  input.oninput = refreshWords;
  refreshWords();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim(),
      token = ++generation;
    if (!text) {
      input.focus();
      return;
    }
    input.blur();
    const key = (value) => norm(value).replace(/[。?？!.、,]/g, '');
    const row = entries.find((r) => key(r[+reverse]) === key(text));
    if (row) {
      output.textContent = row[+!reverse];
      return;
    }
    const sourceLanguage = reverse ? 'ja' : 'cs',
      targetLanguage = reverse ? 'cs' : 'ja';
    const options = { sourceLanguage, targetLanguage };
    const url =
      'https://translate.google.com/?sl=' +
      sourceLanguage +
      '&tl=' +
      targetLanguage +
      '&text=' +
      encodeURIComponent(text) +
      '&op=translate';
    const fallback = () => {
      output.innerHTML = link(url, 'Otevřít v Překladači Google');
    };
    fallback();
    if (!window.Translator) return;
    try {
      const availability = await Translator.availability(options);
      if (token !== generation) return;
      if (availability !== 'available') return fallback();
      output.prepend('Překládám… ');
      const translator = await Translator.create(options);
      try {
        const result = await translator.translate(text);
        if (token === generation) output.textContent = result;
      } finally {
        translator.destroy();
      }
    } catch {
      if (token === generation) fallback();
    }
  };
  $('#vocabulary').onclick = (e) => {
    const button = e.target.closest('[data-phrase]');
    if (button) displayPhrase(entries[+button.dataset.phrase]);
  };
}
function displayPhrase([cs, jp, roman]) {
  dialog.innerHTML = `<h2 id="modalTitle">${cs}</h2>
    <div lang="ja" id="large">${jp}</div><p>${roman}</p>
    <button class="primary" id="copy">${icon('copy', 18)} Kopírovat</button>
    <span role="status"></span><button class="text">Zavřít</button>`;
  $('button.text', dialog).onclick = () => dialog.close();
  $('#copy').onclick = async () => {
    const result = $('[role=status]', dialog);
    try {
      await navigator.clipboard.writeText(jp);
      result.textContent = 'Zkopírováno';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('#large'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      result.textContent = 'Text je označený. Zkopíruj ho ručně.';
    }
  };
  dialog.showModal();
}
