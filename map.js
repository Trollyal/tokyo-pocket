import { $, categories, escape, icon, toast } from './common.js';
import { lines } from './data/routes.js';
import { hotel } from './data/hotel.js';
import { atlas } from './atlas.js';

const centre = [35.7115, 139.7856];
export const wide = matchMedia('(min-width: 820px), (min-width: 650px) and (max-height: 520px)');
const xy = (p) => [p.lat, p.lng];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function initMap(select, dismiss, status) {
  function minZoom() {
    // Limit zoom-out to the wider Tokyo extract, even on large displays.
    const { clientWidth: w, clientHeight: h } = $('#map');
    return Math.max(10, Math.ceil(Math.log2((Math.max(w / 1.26, h / 1.0) * 360) / 256)));
  }
  const city = L.latLngBounds([35.55, 139.59], [35.81, 139.94]);
  const map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
    zoomSnap: 0.5,
    minZoom: minZoom(),
    maxZoom: 18,
    // The map continues underneath the bottom sheet. Allow room in the wider extract
    // so the southernmost markers stay above that sheet when fitting the whole city.
    maxBounds: city.pad(0.7),
    maxBoundsViscosity: 1,
    preferCanvas: true,
    zoomAnimation: !reduced.matches,
    fadeAnimation: false,
  });
  const transit = L.layerGroup().addTo(map),
    trail = L.layerGroup().addTo(map);
  const names = L.layerGroup().addTo(map);
  const pins = new Map();
  // This landmark stays visible independently of clusters, filters and walking stops.
  const hotelPin = L.marker(xy(hotel), {
    title: hotel.name,
    autoPanOnFocus: false,
    zIndexOffset: 3000,
    icon: L.divIcon({
      className: 'hotel-pin',
      html: `<span class="bed-badge">${icon('bed', 22)}</span><span class="pin-name">Hotel</span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 0],
    }),
  }).addTo(map);
  hotelPin.on('click', () => select(hotel.id));
  const labelsPane = map.createPane('labels');
  labelsPane.style.zIndex = '450';
  labelsPane.style.pointerEvents = 'none';
  let items = [],
    active,
    favorites,
    route,
    position,
    baseNames = [],
    previousLines,
    overview = true;
  let obstacles = [];
  let started = false,
    initialView = true;

  function padding() {
    const sheet = $('#sheet').getBoundingClientRect();
    const [w, h] = [map.getSize().x, map.getSize().y];
    const head = $('#toolbar').getBoundingClientRect().bottom;
    const top = wide.matches ? 24 : Math.min(head + 12, h * 0.36);
    const hiddenBySheet = h - sheet.top;
    const bottom = wide.matches ? 28 : Math.min(hiddenBySheet, h - top - 115);
    return { left: wide.matches ? sheet.right + 16 : 8, top, right: wide.matches ? 64 : 12, bottom, w, h };
  }
  function focus(point, z, offset = 12) {
    initialView = false;
    const { left, top, right, bottom } = padding();
    const shift = L.point((right - left) / 2, (bottom - top) / 2 - offset);
    const adjusted = map.unproject(map.project(point, z).add(shift), z);
    map.setView(adjusted, z, { animate: false });
  }
  function fit(points, maxZoom = 16.5) {
    if (!points) {
      points = route ? route.path.concat(items.map(xy)) : items.map(xy);
      if (!route && overview) points.push(xy(hotel));
    }
    if (!points.length) return;
    const { left, right, top, bottom, w, h } = padding();
    const gap = Math.min(42, Math.max(14, (h - top - bottom) / 5));
    const withHotel = points.some(([lat, lng]) => lat === hotel.lat && lng === hotel.lng);
    const box = L.latLngBounds(points);
    const z = map.getBoundsZoom(
      box,
      false,
      L.point(Math.min(w - 50, left + right + gap * 2), top + bottom + gap * 2 + (withHotel ? 66 : 0)),
    );
    focus(box.getCenter(), Math.min(z, maxZoom), withHotel ? -12 : 12);
  }
  function annotate() {
    names.clearLayers();
    if (!started) return;
    const z = map.getZoom(),
      view = map.getSize();
    const placed = [...obstacles];
    const used = new Set();
    function label(name, pos, cls, size, margin) {
      if (used.has(name) || pos.x < -40 || pos.y < -10 || pos.x > view.x + 40 || pos.y > view.y + 10) return;
      const half = name.length * size * 0.29 + margin;
      const rect = [pos.x - half, pos.y - 9 - margin / 2, pos.x + half, pos.y + 9 + margin / 2];
      if (placed.some((r) => r[0] < rect[2] && r[2] > rect[0] && r[1] < rect[3] && r[3] > rect[1])) return;
      placed.push(rect);
      used.add(name);
      const html = `<span class="geo-name ${cls}" style="font-size:${size}px">${escape(name)}</span>`;
      L.marker(map.containerPointToLatLng(pos), {
        pane: 'labels',
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ html, className: 'geo', iconSize: [0, 0] }),
      }).addTo(names);
    }
    const sorted = baseNames.slice().sort((a, b) => a[0] - b[0]);
    for (const [tier, x, y, name] of sorted) {
      if (
        (tier === 0 && z > 15) ||
        (tier === 1 && z < 12) ||
        (tier === 2 && z < 13) ||
        (tier === 3 && z < 15)
      )
        continue;
      const pos = map.latLngToContainerPoint(map.unproject([x, y], 0));
      label(
        name,
        pos,
        ['district', 'station', 'area', 'landmark'][tier],
        [16, 12, 12, 11][tier],
        [21, 10, 14, 9][tier],
      );
    }
  }

  // During a walk, number the actual stops along the path (often an entrance).
  function waypoint(p) {
    if (!route || p === hotel) return xy(p);
    if (p.id === route.stops[0]) return route.path[0];
    if (p.id === route.stops.at(-1)) return route.path.at(-1);
    const here = L.latLng(xy(p));
    return route.path.reduce((a, b) => (here.distanceTo(a) < here.distanceTo(b) ? a : b));
  }

  function showPins() {
    if (!started) return;
    const grouped = [];
    const sort = (p) => (p.id === active ? 4 : favorites.has(p.id) ? 2 : p.top ? 1 : 0);
    for (const p of items.slice().sort((a, b) => sort(b) - sort(a))) {
      if (p === hotel) continue;
      const point = map.latLngToContainerPoint(waypoint(p));
      const near = grouped.find((g) => g.point.distanceTo(point) < 44);
      if (near) near.list.push(p);
      else grouped.push({ point, list: [p] });
    }
    const kept = new Set();
    obstacles = grouped.map(({ point: { x, y } }) => [
      x - 23,
      y - (route ? 22 : 49),
      x + 23,
      y + (route ? 22 : 4),
    ]);
    const controls = $('#tools').getBoundingClientRect();
    obstacles.push([controls.left - 3, controls.top - 4, controls.right + 3, controls.bottom + 4]);
    const home = map.latLngToContainerPoint(xy(hotel));
    obstacles.push([home.x - 26, home.y - 2, home.x + 26, home.y + 65]);
    const marker = hotelPin.getElement();
    marker.classList.toggle('is-home', active === hotel.id);
    marker.setAttribute('aria-label', 'Hotel · ' + hotel.name);
    for (const {
      point: { x, y: py },
      list,
    } of grouped) {
      const y = py + (route ? 23 : 0);
      const p = list[0],
        saved = favorites.has(p.id),
        selected = active === p.id;
      const [, glyph, color] = categories[p.cat];
      const number = route?.stops.indexOf(p.id);
      const more = list.length > 1;
      const title = more ? list.map((q) => q.short).join(', ') : p.short;
      const name = p.short;
      const half = name.length * 3.9 + 3;
      const above =
        selected ||
        obstacles.some((r) => r[0] < x + half && r[2] > x - half && r[1] < y + 23 && r[3] > y + 5);
      const rect = above ? [x - half, y - 76, x + half, y - 49] : [x - half, y + 5, x + half, y + 23];
      const drawName =
        selected ||
        !obstacles.some((r) => r[0] < rect[2] && r[2] > rect[0] && r[1] < rect[3] && r[3] > rect[1]);
      if (drawName) obstacles.push(rect);
      const html = `<span class="drop" style="--pin:${color}">${route ? number + 1 : icon(glyph, 20)}</span>
        ${more ? `<b class="cluster">${list.length}</b>` : saved ? '<b class="saved">' + icon('heart', 12) + '</b>' : ''}
        ${drawName ? `<span class="pin-name ${above ? 'above' : ''}">${escape(name)}</span>` : ''}`;
      const key = (route?.id || '') + list.map((q) => q.id).join('-');
      kept.add(key);
      const def = L.divIcon({
        className: 'pin' + (selected ? ' selected' : ''),
        html,
        iconSize: [44, 48],
        iconAnchor: [22, route ? 23 : 47],
      });
      let marker = pins.get(key);
      if (!marker) {
        marker = L.marker(waypoint(p), {
          icon: def,
          title,
          alt: title,
          riseOnHover: true,
          autoPanOnFocus: false,
        }).addTo(map);
        marker.on('click', () => (more ? fit(list.map(xy), 18) : select(p.id)));
        pins.set(key, marker);
      } else if (
        marker.options.icon.options.html !== html ||
        marker.options.icon.options.className !== def.options.className
      ) {
        marker.setIcon(def);
      }
      marker.setZIndexOffset(selected ? 5000 : 0);
      const prefix = (route ? number + 1 + ' ' : '') + (more ? list.length + ' ' : '');
      marker.getElement().setAttribute('aria-label', prefix + title + (more ? ' · Přiblížit skupinu' : ''));
    }
    for (const [key, marker] of pins) {
      if (!kept.has(key)) {
        marker.remove();
        pins.delete(key);
      }
    }
    annotate();
  }

  function showLines(enabled) {
    const key = [...enabled].sort().join();
    if (previousLines === key) return;
    previousLines = key;
    transit.clearLayers();
    for (const l of lines.filter((l) => enabled.has(l.id))) {
      const style = { interactive: false, color: l.color, weight: 3, opacity: 0.88 };
      L.polyline(l.path, { ...style, color: 'white', weight: 5 }).addTo(transit);
      L.polyline(l.path, style).addTo(transit);
      for (const s of l.stations) {
        const station = L.circleMarker(xy(s), {
          radius: 4,
          color: l.color,
          weight: 2,
          fillColor: '#fff',
          fillOpacity: 1,
        });
        station.bindPopup(`<strong>${escape(s.name)}</strong><br>${escape(s.code)} · ${escape(l.name)}`, {
          autoPan: false,
        });
        station.addTo(transit);
      }
    }
  }
  function update(data) {
    items = data.items;
    overview = data.overview;
    active = data.active;
    favorites = data.favorites;
    showLines(data.enabled);
    if (route !== data.walk) {
      route = data.walk;
      trail.clearLayers();
      if (route) {
        const stroke = { interactive: false, weight: 7, color: 'white' };
        L.polyline(route.path, stroke).addTo(trail);
        L.polyline(route.path, { ...stroke, color: '#23345a', weight: 4, dashArray: '6 7' }).addTo(trail);
      }
    }
    showPins();
  }
  function locate() {
    if (!navigator.geolocation) return toast('Tento prohlížeč neumí určit polohu.');
    toast('Zjišťuji polohu…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const point = [coords.latitude, coords.longitude];
        if (!city.contains(point)) return toast('Jsi mimo mapu centra Tokia.');
        position?.remove();
        position = L.circleMarker(point, {
          radius: 8,
          color: 'white',
          weight: 3,
          fillColor: '#0075fb',
          fillOpacity: 1,
        }).addTo(map);
        focus(point, 16);
        toast('Modrý bod ukazuje tvoji polohu.');
      },
      () => toast('Polohu se nepodařilo zjistit. Zkontroluj oprávnění prohlížeče.'),
      { timeout: 10000 },
    );
  }

  function resize() {
    map.invalidateSize({ pan: true, animate: false });
    map.setMinZoom(minZoom());
    if (active)
      focus(
        waypoint(active === hotel.id ? hotel : items.find((p) => p.id === active)),
        map.getZoom(),
        active === hotel.id ? -22 : 12,
      );
    else if (route) fit();
    else if (initialView) reset();
    else showPins();
  }
  function reset() {
    const compact = map.getSize().x < 375 || map.getSize().y < 740;
    focus(wide.matches ? [35.7144, 139.7834] : centre, compact ? 13.5 : 14);
    initialView = true;
  }
  map.on('click', dismiss);
  map.on('dragstart zoomstart', () => {
    initialView = false;
  });
  map.on('moveend', showPins);
  reset();
  started = true;
  const retry = atlas(map, status, (list) => {
    baseNames = list;
    annotate();
  });
  return {
    update,
    resize,
    reset,
    fit,
    locate,
    retry,
    zoom: (n) => map.setZoom(map.getZoom() + n),
    pick: (p) => focus(waypoint(p), Math.max(16, map.getZoom()), p === hotel ? -22 : 12),
    view: () => [map.getCenter(), map.getZoom()],
    restore: ([pt, z]) => map.setView(pt, z, { animate: false }),
  };
}
