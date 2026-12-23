// Puts every page in src/pages into the shared header and footer, then bundles the script. Run: npm run build
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const layout = read('src/layout.html');
for (const f of fs.readdirSync(path.join(root, 'src/pages'))) {
  const raw = read('src/pages/' + f), m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/), meta = JSON.parse(m[1]);
  let html = layout.replace('{{main}}', () => raw.slice(m[0].length).trim()).replace(/\{\{(\w+)\}\}/g, (_, k) => meta[k] ?? '');
  html = html.replaceAll(`nl" href="${f}"`, `nl" href="${f}" aria-current="page"`);
  fs.writeFileSync(path.join(root, f), html);
}
const { buildSync } = createRequire(import.meta.url)('esbuild');
buildSync({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none', outfile: path.join(root, 'assets/site.js') });
