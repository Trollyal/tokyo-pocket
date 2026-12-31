import { icons } from './vendor/icons.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const norm = (text) =>
  text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-‐–—]/g, ' ');
export const icon = (name, width = 21) =>
  `<svg width="${width}" height="${width}" class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
export const action = (id, label, glyph, cls = '') =>
  `<button data-action="${id}" aria-label="${label}" title="${label}" class="square ${cls}">${icon(glyph)}</button>`;
export const link = (url, label, cls = '') =>
  `<a href="${escape(url)}" class="${cls}" target="_blank" rel="noopener noreferrer">${label} ${icon('arrow-up-right', 16)}</a>`;

export const categories = {
  temple: ['Chrámy a svatyně', 'torii', '#dc271e'],
  history: ['Samurajové a historie', 'landmark', '#245ec4'],
  garden: ['Zahrady a parky', 'trees', '#078450'],
  food: ['Street food', 'soup', '#de8500'],
  bar: ['Bary a izakayi', 'martini', '#ba2365'],
};

export function print(n, cls = '') {
  const x = n % 3,
    y = Math.floor((n % 9) / 3);
  return `<span aria-hidden="true" class="print ${cls}" style="--art:var(--prints-${n < 9 ? 1 : 2});--x:${x * 50}%;--y:${y * 50}%"></span>`;
}

export function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem('tokyo-' + key + '-v1'));
    if (value && typeof value === 'object' && Array.isArray(value) === Array.isArray(fallback)) return value;
  } catch {
    /* Private browsing can deny storage. */
  }
  return fallback;
}
export function save(key, val) {
  try {
    localStorage.setItem('tokyo-' + key + '-v1', JSON.stringify(val));
  } catch {
    toast('Uloženo jen do zavření stránky. Prohlížeč nepovolil úložiště.');
  }
}
let timer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 3400);
}

export const today = (date = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(date);
export function notices(place, day = today()) {
  return (place.notices || []).filter((n) => n.from <= day && day <= n.until);
}
export const mapsURL = (place, mode) => {
  const q = encodeURIComponent(
    place.address ? place.name + ', ' + place.address : place.name + ' ' + place.jp + ' Tokyo Japan',
  );
  return (
    'https://www.google.com/maps/' +
    (mode ? 'dir/?api=1&destination=' + q + '&travelmode=' + mode : 'search/?api=1&query=' + q)
  );
};
