// Offline conversion of a Protomaps extract. No build step at deploy time.
import { gzipSync } from 'node:zlib';
import fs from 'node:fs';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { PMTiles } from 'pmtiles';

function openArchive(file) {
  const fd = fs.openSync(file, 'r');
  return new PMTiles({
    getKey: () => file,
    async getBytes(offset, size) {
      const buf = new Uint8Array(size);
      fs.readSync(fd, buf, 0, size, offset);
      return { data: buf.buffer };
    },
  });
}

const parks = new Set(
  'park garden cemetery grass grassland pitch recreation_ground playground zoo'.split(' '),
);
const trees = new Set(['forest', 'wood', 'scrub']);
const landmarks = new Set([
  'attraction',
  'museum',
  'park',
  'place_of_worship',
  'garden',
  'university',
  'theatre',
  'zoo',
]);

function group(layer, { kind, kind_detail: detail, is_tunnel: tunnel }, z, type) {
  if (layer === 'water') return type === 3 ? 'water' : 'stream';
  if (layer === 'landuse') {
    if (parks.has(kind)) return 'park';
    if (trees.has(kind)) return 'trees';
    if (['school', 'university', 'hospital', 'pedestrian'].includes(kind)) return 'public';
  }
  if (layer === 'buildings' && z === 14 && kind === 'building') return 'blocks';
  if (layer !== 'roads' || tunnel || type !== 2) return;
  if (kind === 'rail' && detail === 'rail') return 'tracks';
  if (kind === 'highway') return 'highway';
  if (kind === 'major_road') return detail?.startsWith('tertiary') ? 'local' : 'major';
  if (kind === 'minor_road' && z >= 12) return detail === 'service' ? z >= 14 && 'alley' : 'street';
  if (kind === 'path' && z >= 14 && ['pedestrian', 'footway', 'path', 'steps'].includes(detail))
    return 'path';
}

function convert(bytes, z) {
  const { layers } = new VectorTile(new PbfReader(new Uint8Array(bytes)));
  const out = { labels: [] };
  for (const [layer, l] of Object.entries(layers)) {
    for (let i = 0; i < l.length; i++) {
      const f = l.feature(i);
      const p = f.properties;
      if (layer === 'places' || layer === 'pois') {
        const name = p['name:en'] || p['name:ja-Latn'];
        if (!name || name.length > 30 || f.type !== 1) continue;
        const tier =
          p.kind === 'locality'
            ? 0
            : p.kind === 'station'
              ? 1
              : p.kind === 'macrohood'
                ? 2
                : landmarks.has(p.kind)
                  ? 3
                  : 4;
        if (tier === 4 || (tier === 3 && z < 14) || (tier === 2 && z < 12)) continue;
        const { x, y } = f.loadGeometry()[0][0];
        if (x >= 0 && y >= 0 && x < 4096 && y < 4096) out.labels.push([tier, x, y, name]);
        continue;
      }
      const key = group(layer, p, z, f.type);
      if (!key) continue;
      const target = (out[key] ??= []);
      for (const ring of f.loadGeometry()) {
        // Concatenated paths in tile coordinates, each prefixed by its vertex count.
        if (key === 'blocks' && ring.length < 9) continue;
        if (z <= 11 && key === 'public') continue;
        if (z <= 11 && key === 'local' && ring.length < 4) continue;
        target.push(ring.length);
        for (const v of ring) target.push(v.x, v.y);
      }
    }
  }
  out.labels.sort((a, b) => a[0] - b[0]);
  return out;
}

const [wide, core] = process.argv.slice(2).map(openArchive);
if (!core) throw new Error('npm run map -- low.pmtiles tokyo.pmtiles');
const bounds = {};
const tileY = (lat, z) =>
  Math.floor(((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** z);
const tileX = (lng, z) => Math.floor(((lng + 180) / 360) * 2 ** z);
for (let z = 10; z <= 14; z++) {
  const [w, s, e, n] = z <= 11 ? [139.05, 35.22, 140.47, 36.16] : [139.59, 35.55, 139.94, 35.81];
  const box = (bounds[z] = [tileX(w, z), tileY(n, z), tileX(e, z), tileY(s, z)]);
  fs.mkdirSync('map/' + z, { recursive: true });
  for (let x = box[0]; x <= box[2]; x++) {
    for (let y = box[1]; y <= box[3]; y++) {
      const tile = await (z <= 11 ? wide : core).getZxy(z, x, y);
      if (!tile) throw new Error('Missing tile ' + [z, x, y].join('/'));
      fs.writeFileSync(
        'map/' + z + '/' + x + '-' + y + '.bin',
        gzipSync(JSON.stringify(convert(tile.data, z))),
      );
    }
  }
}
fs.writeFileSync('data/bounds.js', 'export const bounds = ' + JSON.stringify(bounds) + ';\n');
