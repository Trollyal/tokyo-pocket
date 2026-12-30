import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { places } from './data/places.js';
import { walks, lines } from './data/routes.js';
import { bounds } from './data/bounds.js';
import { phrases, checks } from './data/phrases.js';
import { today, notices, norm, mapsURL } from './common.js';

test('17 unique locations, four highlights, bilingual navigation', () => {
  assert.equal(new Set(places.map((p) => p.id)).size, 17);
  assert.equal(places.filter((p) => p.top).length, 4);
  for (const p of places) {
    assert.ok(p.lat > 35.55 && p.lat < 35.81 && p.lng > 139.59 && p.lng < 139.94);
    assert.ok(p.name && p.station && p.time && p.cost && p.tip && p.jp && p.short);
    assert.equal(new URL(p.url).protocol, 'https:');
    const target = new URL(mapsURL(p, 'transit')).searchParams;
    assert.ok(target.get('destination').includes(p.jp));
    assert.equal(target.get('travelmode'), 'transit');
  }
  assert.equal(norm('  Hřbitov Yanaka '), 'hrbitov yanaka');
  assert.equal(norm('Sensō-ji'), 'senso ji');
});

test('Japan midnight and notice expiration', () => {
  const edo = places.find((p) => p.id === 'edo');
  assert.equal(today(new Date('2027-01-03T14:59:59Z')), '2027-01-03');
  assert.equal(today(new Date('2027-01-03T15:00:00Z')), '2027-01-04');
  assert.equal(notices(edo, '2027-01-03').length, 1);
  assert.equal(notices(edo, '2027-01-04').length, 0);
  for (const place of places)
    for (const n of place.notices || []) {
      assert.ok(n.from <= n.until && n.url.startsWith('https://'));
    }
});

test('walking stops, railway identities, phrase and checklist compatibility', () => {
  assert.equal(walks.length, 3);
  assert.equal(lines.length, 5);
  for (const w of walks)
    for (const id of w.stops) {
      const p = places.find((o) => o.id === id);
      assert.ok(
        w.path.some(([lat, lng]) => Math.hypot(lat - p.lat, (lng - p.lng) * 0.81) < 0.003),
        id,
      );
    }
  for (const l of lines) {
    assert.ok(l.stations.length > 5 && l.path.length > 10);
    assert.ok(l.stations.every((s) => s.code.startsWith(l.id)));
  }
  assert.equal(phrases.flatMap(([, rows]) => rows).length, 24);
  assert.equal(checks.length, 7);
});

test('all packaged map tiles decode, geometries are complete', () => {
  for (const [level, [w, n, e, s]] of Object.entries(bounds)) {
    for (let x = w; x <= e; x++)
      for (let y = n; y <= s; y++) {
        const file = 'map/' + level + '/' + x + '-' + y + '.bin';
        const { labels, ...shapes } = JSON.parse(gunzipSync(readFileSync(file)));
        assert.ok(Array.isArray(labels));
        for (const path of Object.values(shapes)) {
          let i = 0;
          while (i < path.length) i += 1 + path[i] * 2;
          assert.equal(i, path.length, file);
        }
      }
  }
});
