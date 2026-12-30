import { bounds } from './data/bounds.js';

const cache = new Map();
// This cache contains only the locally hosted Protomaps cutout viewed by this user.
const offline = Promise.resolve()
  .then(() => window.caches?.open('tokyo-pocket-tiles-20261230'))
  .catch(() => null);
async function fetchTile(url) {
  const embedded = document.getElementById(url);
  if (embedded) {
    const bytes = Uint8Array.from(atob(embedded.textContent), (ch) => ch.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(window.fflate.gunzipSync(bytes)));
  }
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 9500);
  try {
    const store = await offline;
    const saved = await store?.match(url).catch(() => null);
    const response = saved || (await fetch(url, { signal: request.signal }));
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const raw = bytes[0] === 31 ? window.fflate.gunzipSync(bytes) : bytes;
    const data = JSON.parse(new TextDecoder().decode(raw));
    if (store && !saved) store.put(url, new Response(bytes)).catch(() => {});
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

// Reuse the same vector geometry across child tiles at walking scales.
function getTile(url) {
  if (!cache.has(url)) {
    const pending = fetchTile(url).catch((err) => {
      cache.delete(url);
      throw err;
    });
    cache.set(url, pending);
    if (cache.size > 48) cache.delete(cache.keys().next().value);
  }
  return cache.get(url);
}

function sourceFor({ x, y, z }, maxLevel) {
  for (let level = Math.min(maxLevel, z); level >= 10; level--) {
    const size = 2 ** (z - level);
    const tx = Math.floor(x / size),
      ty = Math.floor(y / size);
    const [west, north, east, south] = bounds[level];
    if (tx >= west && tx <= east && ty >= north && ty <= south) {
      return { url: `./map/${level}/${tx}-${ty}.bin`, level, size, dx: x % size, dy: y % size };
    }
  }
}

function paint(canvas, data, { size, dx, dy }, { x, y, z }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(dpr * 256);
  const c = canvas.getContext('2d', { alpha: false });
  c.fillStyle = '#f1eadc';
  c.fillRect(0, 0, canvas.width, canvas.height);
  const scale = size / 16;
  c.scale(canvas.width / 256, canvas.width / 256);
  c.translate(-dx * 256, -dy * 256);
  c.scale(scale, scale);
  c.lineCap = c.lineJoin = 'round';
  function draw(key, color, width) {
    const values = data[key];
    if (!values?.length) return;
    c.beginPath();
    for (let i = 0; i < values.length;) {
      const n = values[i++];
      c.moveTo(values[i++], values[i++]);
      for (let j = 1; j < n; j++) c.lineTo(values[i++], values[i++]);
    }
    if (width) {
      c.lineWidth = width / scale;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  const factor = Math.min(3.2, Math.pow(1.45, z - 14));
  draw('public', '#e7e1d7');
  draw('park', '#b7dc95');
  draw('trees', '#99cf90');
  draw('water', '#8dceea');
  draw('stream', '#8dceea', Math.max(1, factor * 1.6));
  if (z >= 15) draw('blocks', '#e1d7c6');
  if (z >= 15) draw('path', '#fcf8ee', factor * 0.9);
  if (z >= 14) draw('alley', '#fffdf8', factor);
  if (z >= 13) draw('street', '#ffffff', Math.max(0.9, factor * 1.65));
  draw('tracks', '#c3bdba', Math.max(1, 2 * factor));
  draw('local', '#dbcdb9', factor * 3.4);
  draw('major', '#d8c6aa', factor * 5);
  draw('highway', '#d9be98', factor * 5.7);
  draw('local', '#fff', factor * 2.7);
  draw('major', '#fffdf5', factor * 4.1);
  draw('highway', '#ffe1a3', factor * 4.7);
  canvas.labels = [];
  for (const [tier, px, py, name] of data.labels) {
    const lx = px * scale - dx * 256,
      ly = py * scale - dy * 256;
    if (lx >= 0 && ly >= 0 && lx < 256 && ly < 256)
      canvas.labels.push([tier, (x * 256 + lx) / 2 ** z, (y * 256 + ly) / 2 ** z, name]);
  }
}

export function atlas(map, status, onLabels) {
  const tiles = new Set();
  const Atlas = L.GridLayer.extend({
    createTile(coords, done) {
      const tile = document.createElement('canvas');
      const source = sourceFor(coords, 14);
      tiles.add(tile);
      (async () => {
        if (!source) throw new Error('Mimo oblast mapy');
        try {
          paint(tile, await getTile(source.url), source, coords);
        } catch (err) {
          const coarser = sourceFor(coords, source.level - 1);
          if (!coarser) throw err;
          paint(tile, await getTile(coarser.url), coarser, coords);
          tile.dataset.error = 'degraded';
        }
      })()
        .then(() => done(null, tile))
        .catch((err) => {
          tile.dataset.error = 'error';
          done(err, tile);
        });
      return tile;
    },
  });
  const base = new Atlas({ noWrap: true, keepBuffer: 1, updateWhenIdle: true });
  let loading, tick;
  function refresh() {
    clearTimeout(tick);
    tick = setTimeout(() => {
      const current = [...tiles].filter((el) => el.isConnected);
      const failures = current.filter((el) => el.dataset.error);
      if (failures.length) status(current.some((el) => el.labels) ? 'degraded' : 'error');
      else if (!base.isLoading()) status('ready');
      onLabels(current.flatMap((el) => el.labels || []));
    }, 55);
  }
  base.on('loading', () => {
    clearTimeout(loading);
    loading = setTimeout(() => status('loading'), 1600);
  });
  base.on('tileunload', ({ tile }) => {
    tiles.delete(tile);
    refresh();
  });
  base.on('tileload tileerror', refresh);
  base.on('load', () => {
    clearTimeout(loading);
    refresh();
  });
  base.addTo(map);
  return () => {
    status('loading');
    base.redraw();
  };
}
