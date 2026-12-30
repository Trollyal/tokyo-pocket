// Bundle the existing map, styles, data and vendor licenses for one-file sharing.
// All application code stays in the same sources as the hosted version.
import fs from 'node:fs';
import { build } from 'esbuild';
import { dirname, join, extname } from 'node:path';
import { bounds } from '../data/bounds.js';

const destination = 'demos/WhatsApp/Tokyo Pocket.html';
const online = 'https://rawcdn.githack.com/Trollyal/tokyo-pocket/v1/index.html';
const read = (file) => fs.readFileSync(file, 'utf8');
const b64 = (file) => fs.readFileSync(file).toString('base64');
const dataURL = (file) => {
  const mime = { '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' }[extname(file)];
  if (!mime) throw new Error('Unsupported asset: ' + file);
  return 'data:' + mime + ';base64,' + b64(file);
};
const css = (file) =>
  read(file).replace(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g, (original, src) => {
    if (src.startsWith('data:') || src.startsWith('#')) return original;
    return 'url(' + dataURL(join(dirname(file), src)) + ')';
  });
const licenses = ['Leaflet', 'fflate', 'Lucide', 'Inter']
  .map((name) => read('vendor/' + name + '-LICENSE'))
  .join('\n\n');
const { outputFiles } = await build({
  entryPoints: ['app.js'],
  bundle: true,
  write: false,
  target: 'es2020',
  format: 'iife',
  minify: true,
});
const js = [read('vendor/leaflet.js'), read('vendor/fflate.js'), outputFiles[0].text]
  .join('\n;\n')
  .replace(/^\/\/# sourceMappingURL=.*$/gm, '')
  .replace(/<\/script/gi, '<\\/script');

const intro = `<section id="welcome" style="position:fixed;inset:0;z-index:2000;display:grid;align-content:center;justify-items:center;text-align:center;padding:22px;background:#fff">
  <img width="96" height="96" style="border-radius:24px" src="${dataURL('assets/tokyo-180.png')}" alt="">
  <h1 style="margin-top:20px">Tokyo Pocket</h1>
  <p>Pokud mapa v náhledu nejde otevřít, použij Safari nebo Chrome.</p>
  <a class="primary" style="max-width:320px" href="${online}">Otevřít mapu na webu</a>
  <p class="muted">Na stránce raw.githack klepni na „Open the page“.</p>
</section>`;
const html = read('index.html')
  .replace(/<link rel="manifest"[^>]+>/g, '')
  .replace(/<meta property="og:image"[^>]+>/g, '')
  .replace(/href="\.\/(assets\/tokyo-\d+.png)"/g, (_, file) => 'href="' + dataURL(file) + '"')
  .replace(
    /<link rel="stylesheet" href="\.\/([^"]+)"[^>]+>/g,
    (_, file) => '<style>' + css(file) + '</style>',
  )
  .replace(/<script [^>]+><\/script>/g, '')
  .replace(/<noscript>[\s\S]+?<\/noscript>/, '')
  .replace('<body>', () => '<body id="portable">' + intro)
  .split('</body>')[0];

fs.mkdirSync(dirname(destination), { recursive: true });
const stream = fs.createWriteStream(destination);
stream.write(html);
for (const [level, [w, n, e, s]] of Object.entries(bounds)) {
  for (let x = w; x <= e; x++)
    for (let y = n; y <= s; y++) {
      const file = './map/' + level + '/' + x + '-' + y + '.bin';
      stream.write('<script type="application/octet-stream" id="' + file + '">' + b64(file) + '</script>\n');
    }
}
stream.write('<script type="text/plain" id="licenses">' + licenses + '</script>\n');
stream.end('<script>\n' + js + '\ndocument.getElementById("welcome").remove();\n</script></body></html>\n');
stream.on('finish', () => console.log(destination, fs.statSync(destination).size, 'bytes'));
