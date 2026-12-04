// One-off migration helper: reads the clickable prototype's data and string tables and writes the JSON files under src/content and src/i18n.
// Kept for reference only. DO NOT re-run it on a working copy: it would overwrite every edit made since the first run
// (for example the booking strings added later). After the first run, edit the JSON, or replace it with a CMS.
// Usage: node scripts/extract-content.mjs <path-to-prototype-js-folder> --force
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const src = process.argv[2];
if (!src || !process.argv.includes('--force')) { console.error('usage: node scripts/extract-content.mjs <prototype/js> --force   (overwrites src/content/data and src/i18n/messages)'); process.exit(1); }
const files = fs.readdirSync(src).filter((f) => /^(00|05|06|07|08|10|11|12|13|14|15|16)-.*\.js$/.test(f)).sort();
const code = files.map((f) => fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
const out = vm.runInNewContext(`${code}\n;({ I18N, DATA, PRODUCTS, CATS, GOALS, COLUMNS, ARTICLES, TOPICS, VIDEOS, COURSES, WORKSHOPS, TOURS, US_STATES })`, {});
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// The prototype used <span class="nb"> to keep short phrases from breaking across lines. Content strings here use <nb>..</nb>, rendered by components/ui/Rich.tsx (no raw HTML).
const write = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2).replaceAll('<span class=\\"nb\\">', '<nb>').replaceAll('</span>', '</nb>') + '\n'); };

for (const lang of ['en', 'zh', 'es']) for (const ns of Object.keys(out.I18N[lang])) write(path.join(root, 'src/i18n/messages', lang, `${ns}.json`), out.I18N[lang][ns]);
const d = path.join(root, 'src/content/data');
write(`${d}/services.json`, { main: out.DATA.services, standalone: out.DATA.standalone, addons: out.DATA.addons });
write(`${d}/purchasables.json`, out.DATA.products);
write(`${d}/payers.json`, { carriers: out.DATA.carriers, payers: out.DATA.payers });
write(`${d}/shop.json`, { categories: out.CATS, goals: out.GOALS, products: out.PRODUCTS });
write(`${d}/blog.json`, { columns: out.COLUMNS, articles: out.ARTICLES, topics: out.TOPICS });
write(`${d}/videos.json`, out.VIDEOS);
write(`${d}/courses.json`, out.COURSES);
write(`${d}/workshops.json`, out.WORKSHOPS);
write(`${d}/tours.json`, out.TOURS);
write(`${d}/us-states.json`, out.US_STATES);
console.log('done');
