import {
  $,
  action,
  categories,
  escape,
  icon,
  link,
  mapsURL,
  norm,
  notices,
  print,
  read,
  save,
} from './common.js';
import { places } from './data/places.js';
import { hotel } from './data/hotel.js';
import { lines, walks } from './data/routes.js';
import { wide, initMap } from './map.js';
import { guide } from './guide.js';

const favorites = new Set(read('favorites', []));
const enabled = new Set(['G', 'JY', 'A']);
const sheet = $('#sheet'),
  content = $('#sheetContent'),
  query = $('#query');
const place = (id) => (id === hotel.id ? hotel : places.find((p) => p.id === id));
let panel = 'peek',
  category = '',
  topOnly = false,
  savedOnly = false;
let active = null,
  walk = null,
  beforeDetail,
  map,
  previousScroll = 0;
const filterCount = () => +topOnly + +savedOnly + Number(!!category) + Number(!!query.value.trim());
const homeURL = mapsURL(hotel, 'transit') + '&dir_action=navigate';
$('#goHome').href = homeURL;
$('#goHome').title = 'Domů · ' + hotel.name + ' MHD v Google Maps';
$('#goHome').setAttribute('aria-label', $('#goHome').title);

for (const el of document.querySelectorAll('[data-icon]')) {
  el.innerHTML = icon(el.dataset.icon, el.closest('nav') ? 26 : el.closest('#chips') ? 18 : 22);
}

function results() {
  if (walk) return walk.stops.map(place);
  const words = norm(query.value).split(/\s+/);
  const matches = places.filter((p) => {
    if ((category && p.cat !== category) || (savedOnly && !favorites.has(p.id)) || (topOnly && !p.top))
      return false;
    const search = norm(
      [p.name, p.short, p.jp, p.area, p.station, p.desc, p.tip, categories[p.cat][0]].join(' '),
    );
    return words.every((w) => search.includes(w));
  });
  if (query.value.trim() && filterCount() === 1) {
    const terms = norm([hotel.name, hotel.jp, hotel.address, 'domů ubytování 品川駅 高輪口'].join(' '));
    if (words.every((word) => terms.includes(word))) matches.unshift(hotel);
  }
  return matches;
}
function fav(p) {
  const saved = favorites.has(p.id);
  return `<button class="square heart" data-fav="${p.id}" aria-pressed="${saved}" aria-label="${saved ? 'Odebrat z uložených' : 'Uložit'} · ${escape(p.name)}">${icon('heart', 25)}</button>`;
}
function row(p, i) {
  if (p === hotel) {
    return `<div class="row"><button class="place" data-place="hotel"><span class="bed-badge">${icon('bed', 27)}</span>
      <span class="place-copy"><strong>${hotel.name}</strong><span lang="ja">${hotel.jp}</span>
      <span class="small">${icon('train-front', 15)}Shinagawa</span></span></button></div>`;
  }
  return `<div class="row">
    <button class="place" data-place="${p.id}">${print(p.num - 1)}
      <span class="place-copy"><strong>${walk ? i + 1 + '. ' : ''}${escape(p.id === 'senso' ? p.short : p.name)}</strong>
      <span lang="ja">${p.jp.split('・')[0]}</span>
      <span class="small">${icon('train-front', 15)}${escape(p.station.split(' / ')[0])}</span></span>
    </button>${fav(p)}</div>`;
}
const close = action('close', 'Zavřít', 'x');
const title = (text, control = close) => `<div class="panel-title"><h1>${text}</h1>${control}</div>`;
function browse(items) {
  const empty = `<div class="empty"><b>${savedOnly && !favorites.size ? 'Zatím nemáš žádná uložená místa.' : 'Žádné místo neodpovídá výběru.'}</b>
    <button data-action="reset" class="text">Zobrazit všechna místa</button></div>`;
  const expanded = panel === 'list';
  const heading = savedOnly
    ? 'Uložené'
    : topOnly
      ? 'Top místa'
      : category
        ? categories[category][0]
        : query.value
          ? 'Výsledky'
          : 'Místa v Tokiu';
  const control = expanded
    ? action('close', 'Sbalit seznam', 'chevron-down')
    : `<button class="outline" data-action="list">${icon('list', 18)} Seznam</button>`;
  return (
    title(
      heading + (expanded ? ` <small>${items.length}</small>` : ''),
      `<div class="browse-actions"><button class="outline hotel-open" data-action="hotel" title="Ukázat hotel na mapě" aria-label="Hotel · ukázat ${hotel.name} na mapě">${icon('bed', 18)}<span>Hotel</span></button>${control}</div>`,
    ) +
    (expanded && filterCount()
      ? '<button class="text reset" data-action="reset">Zrušit všechny filtry</button>'
      : '') +
    (items.length
      ? `<div class="rows">${(expanded || wide.matches ? items : items.slice(0, 1)).map(row).join('')}</div>`
      : empty)
  );
}
function detail(p) {
  if (p === hotel) {
    return `<div class="detail-body">
      <div class="panel-title hotel-title"><span class="bed-badge">${icon('bed', 24)}</span><h1>${hotel.name}</h1>${close}</div>
      <div class="detail-copy hotel-copy">
        <div class="hotel-address" lang="ja"><strong>${hotel.jp}</strong><br>${hotel.addressJP}</div>
        <p>${hotel.address}</p>
        <div class="distance">${icon('train-front', 19)} Shinagawa · JY25</div>
        <p>Vyjdi východem <b>Takanawa <span lang="ja">高輪口</span></b>. Hotel je naproti stanici, asi 2 minuty pěšky. V potvrzení rezervace si ověř, ve které věži máš recepci.</p>
        <div class="links">${link(hotel.url, 'Cesta k hotelu')}${link(hotel.map, 'Plánek areálu (PDF)')}</div>
      </div></div>
      <div class="cta hotel-actions">${link(mapsURL(hotel, 'walking') + '&dir_action=navigate', 'Pěšky', 'outline')}${link(homeURL, icon('navigation', 19) + ' Domů MHD', 'primary nav-go')}</div>`;
  }
  return `<div class="detail-body">
    <div class="cover">${print(p.num - 1)}${close}</div>
    <div class="detail-copy">
      <div class="name"><div><h1>${escape(p.id === 'senso' ? p.short : p.name)}</h1>
        <span lang="ja">${p.jp}</span></div>${fav(p)}</div>
      <div class="facts">
        <span>${icon('train-front', 17)}${escape(p.station)}</span>
        <span>${icon('clock', 17)}${p.time}</span>
        <span>${icon('tag', 17)}${p.cost}</span>
      </div>
      ${notices(p)
        .map((n) => `<div class="notice">${n.text} ${link(n.url, 'Ověřit')}</div>`)
        .join('')}
      <p>${escape(p.desc)}</p>
      <details><summary>Tip k návštěvě</summary><p>${escape(p.tip)}</p></details>
      <div class="links">${link(p.url, 'Informace o místě')}${link(mapsURL(p), 'Google Maps')}</div>
    </div></div>
    <div class="cta">${link(mapsURL(p, 'transit'), icon('navigation', 21) + ' Navigovat', 'primary nav-go')}</div>`;
}
function filters() {
  const opts = [['', ['Všechny kategorie', 'map-pin', '#1a2433']], ...Object.entries(categories)];
  return (
    title('Filtry míst') +
    `<div class="panel-pad">
    ${opts.map(([key, [label, glyph, color]]) => `<button class="choice" data-cat="${key}" aria-pressed="${category === key}"><span class="round" style="background:${color}">${icon(glyph, 18)}</span>${label}${key === category ? icon('check') : ''}</button>`).join('')}
    <button data-action="reset" class="text">Zrušit všechny filtry</button></div>`
  );
}
function routes() {
  if (walk) {
    const points = walk.stops.map((id) => place(id).jp + ' Tokyo');
    const url =
      'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' +
      encodeURIComponent(points[0]) +
      '&destination=' +
      encodeURIComponent(points.at(-1)) +
      '&waypoints=' +
      encodeURIComponent(points.slice(1, -1).join('|'));
    return (
      title(walk.name, action('end', 'Ukončit trasu', 'x')) +
      `<div class="panel-pad">
      <b class="distance">${icon('route', 18)} ${walk.distance} · ${walk.time} chůze</b>
      <p>${walk.description}</p>
      <div class="links">${link(url, 'Pěší navigace')}<button class="text" data-action="walks">Další trasy</button></div>
      <div class="rows">${results().map(row).join('')}</div>
      <button class="text" data-action="end">Ukončit trasu</button></div>`
    );
  }
  return (
    title('Pěší trasy') +
    `<div class="panel-pad">
    ${walks
      .map(
        (w) => `<button data-walk="${w.id}" class="choice walk">
      ${print(place(w.stops[0]).num - 1)}<span><strong>${w.name}</strong><span class="small">${w.distance} · ${w.time} · ${w.stops.length} ${w.stops.length === 5 ? 'zastávek' : 'zastávky'}</span></span>${icon('chevron-right')}</button>`,
      )
      .join('')}
    <p class="muted">Časy platí pro samotnou chůzi. Průchod některými areály závisí na otevírací době.</p>
    <a href="#sources">Zdroje tras a mapy</a></div>`
  );
}
function transit() {
  return (
    title('Linky MHD') +
    `<div class="panel-pad">
    ${lines
      .map(
        (l) => `<button class="choice" data-line="${l.id}" aria-pressed="${enabled.has(l.id)}">
      <span class="line" style="border-color:${l.color}">${l.id}</span>${l.name}<span class="switch"></span></button>`,
      )
      .join('')}
    <button class="text" data-action="allLines">${enabled.size ? 'Skrýt všechny linky' : 'Zobrazit všechny linky'}</button>
    <p class="muted">Klepnutím na kolečko na mapě zobrazíš název stanice. Trasy jsou orientační, bez aktuálních odjezdů.</p>
    <a href="#tickets">Jízdenky a mapy dopravců</a></div>`
  );
}

function render(keepScroll = false) {
  const items = results();
  const scroll = content.scrollTop;
  sheet.dataset.panel = panel;
  sheet.classList.remove('tall');
  $('#explore').dataset.panel = panel;
  $('#grip').setAttribute('aria-label', panel === 'peek' ? 'Rozbalit seznam' : 'Změnit výšku panelu');
  const buttons = {
    top: topOnly,
    saved: savedOnly,
    walks: !!walk || panel === 'walks',
    transit: panel === 'transit',
    filters: !!category || panel === 'filters',
  };
  for (const [k, v] of Object.entries(buttons))
    $('[data-action="' + k + '"]').setAttribute('aria-pressed', v);
  $('[data-action="clear"]').hidden = !query.value;
  content.innerHTML = active
    ? detail(place(active))
    : panel === 'filters'
      ? filters()
      : panel === 'transit'
        ? transit()
        : panel === 'walks' || panel === 'walk'
          ? routes()
          : browse(items);
  content.scrollTop = keepScroll ? scroll : 0;
  map?.update({ items, active, walk, favorites, enabled, overview: !filterCount() });
}

function show(next = 'peek') {
  active = null;
  panel = next;
  render();
}
function select(id) {
  if (!active) {
    previousScroll = content.scrollTop;
    beforeDetail = { panel, view: map?.view(), focus: document.activeElement };
  }
  active = id;
  panel = 'detail';
  render();
  map?.pick(place(id));
  $('[data-action="close"]', content).focus({ preventScroll: true });
}
function dismiss() {
  if (active) {
    if (location.hash === '#hotel') history.replaceState(null, '', '#explore');
    const prev = beforeDetail;
    show(prev.panel);
    content.scrollTop = previousScroll;
    if (prev.view) map?.restore(prev.view);
    const button = prev.focus?.dataset.place;
    const target = prev.focus?.matches('.hotel-open')
      ? $('.hotel-open')
      : button
        ? $('[data-place="' + button + '"]')
        : prev.focus;
    if (target?.isConnected) target.focus({ preventScroll: true });
  } else if (walk && panel === 'walk') {
    sheet.classList.remove('tall');
  } else {
    const fitAfterSearch = panel === 'list' && query.value;
    show(walk ? 'walk' : 'peek');
    if (fitAfterSearch) map?.fit();
  }
}
function filterResults(expand = false) {
  walk = null;
  show(expand ? 'list' : 'peek');
  if (filterCount()) map?.fit();
  else map?.reset();
}
function reset() {
  query.value = '';
  savedOnly = topOnly = false;
  category = '';
  filterResults();
}
function toggle() {
  if (panel === 'peek') show('list');
  else if (panel === 'list') dismiss();
  else if (panel === 'detail' || panel === 'walk') sheet.classList.toggle('tall');
  else dismiss();
}
function mapStatus(state) {
  const el = $('#mapStatus');
  el.dataset.state = state;
  el.hidden = state === 'ready';
  if (el.hidden) return;
  const message = {
    loading: 'Načítám mapu…',
    degraded: 'Část mapy chybí nebo je méně podrobná.',
    error: 'Mapový podklad chybí.',
  }[state];
  el.innerHTML = message + (state === 'loading' ? '' : '<button data-action="retry">Zkusit znovu</button>');
}
function start() {
  if (map) {
    map.resize();
    return;
  }
  try {
    render();
    map = initMap(select, dismiss, mapStatus);
    render();
  } catch (error) {
    console.error('Inicializace mapy selhala', error);
    mapStatus('error');
    show('peek');
  }
}
function doAction(id) {
  switch (id) {
    case 'top':
      topOnly = !topOnly;
      filterResults();
      break;
    case 'saved':
      savedOnly = !savedOnly;
      filterResults();
      break;
    case 'filters':
    case 'walks':
    case 'transit':
      if (panel === id) {
        dismiss();
        break;
      }
      if (id !== 'transit') walk = null;
      show(id);
      break;
    case 'hotel':
      select(hotel.id);
      break;
    case 'list':
      show('list');
      break;
    case 'close':
      dismiss();
      break;
    case 'toggle':
      toggle();
      break;
    case 'end':
      walk = null;
      filterResults();
      break;
    case 'allLines':
      if (enabled.size) enabled.clear();
      else lines.forEach((l) => enabled.add(l.id));
      render(true);
      break;
    case 'in':
      map?.zoom(1);
      break;
    case 'out':
      map?.zoom(-1);
      break;
    case 'locate':
      map?.locate();
      break;
    case 'fit':
      if (panel !== 'peek') show(walk ? 'walk' : 'peek');
      map?.fit();
      break;
    case 'retry':
      if (map) map.retry();
      else location.reload();
      break;
    case 'reset':
      reset();
      break;
    case 'clear':
      query.value = '';
      filterResults();
      break;
  }
}
$('#explore').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if (d.action) doAction(d.action);
  if (d.place) select(d.place);
  if (d.fav) {
    if (favorites.has(d.fav)) favorites.delete(d.fav);
    else favorites.add(d.fav);
    save('favorites', [...favorites]);
    if (savedOnly && !favorites.has(d.fav) && !walk) show('peek');
    else render(true);
    $('[data-fav="' + d.fav + '"]')?.focus({ preventScroll: true });
  }
  if ('cat' in d) {
    category = d.cat;
    filterResults();
  }
  if (d.walk) {
    walk = walks.find((w) => w.id === d.walk);
    show('walk');
    map?.fit();
  }
  if (d.line) {
    if (enabled.has(d.line)) enabled.delete(d.line);
    else enabled.add(d.line);
    render(true);
    $('[data-line="' + d.line + '"]').focus({ preventScroll: true });
  }
});
query.addEventListener('focus', () => {
  if (panel !== 'list') {
    walk = null;
    show('list');
  }
});
query.addEventListener('input', () => filterResults(true));
$('#searchbar').onsubmit = (e) => {
  e.preventDefault();
  query.blur();
  if (results().length === 1) select(results()[0].id);
  else filterResults();
};
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('#dialog').open) return;
  if ($('#explore').hidden) location.hash = 'guide';
  else {
    query.blur();
    dismiss();
  }
});

const grip = $('#grip');
let dragStart;
grip.onpointerdown = (e) => {
  dragStart = e.clientY;
  grip.setPointerCapture(e.pointerId);
};
grip.onpointerup = (e) => {
  const delta = e.clientY - dragStart;
  if (Math.abs(delta) < 25) return;
  grip.onclick = (ev) => {
    ev.stopPropagation();
    grip.onclick = null;
  };
  setTimeout(() => (grip.onclick = null), 350);
  if (delta > 0) {
    if (sheet.classList.contains('tall')) sheet.classList.remove('tall');
    else if (panel !== 'peek') dismiss();
  } else if (panel === 'peek') show('list');
  else sheet.classList.add('tall');
};

function navigate() {
  const hash = location.hash.slice(1);
  const page = guide(hash);
  $('#explore').hidden = !!page;
  $('#guide').hidden = !page;
  document.title = 'Tokyo Pocket · ' + (page || 'Mapa Tokia');
  for (const a of document.querySelectorAll('nav a')) {
    if (a.hash === (page ? '#guide' : '#explore')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (!page) {
    start();
    if (hash === 'hotel') select(hotel.id);
  }
}
window.addEventListener('hashchange', navigate);
window.addEventListener('resize', () => {
  if (!$('#explore').hidden && document.activeElement !== query) requestAnimationFrame(() => map?.resize());
});
wide.addEventListener('change', () => {
  if (!$('#explore').hidden) render(true);
});
window.addEventListener('online', () => {
  if (!$('#mapStatus').hidden) map?.retry();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && active) render(true);
});
new ResizeObserver(() => {
  $('#explore').style.setProperty('--sheet', sheet.offsetHeight + 'px');
}).observe(sheet);
navigate();

if (location.protocol !== 'file:' && !document.getElementById('portable') && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* Online mode remains available. */
    });
  });
}
