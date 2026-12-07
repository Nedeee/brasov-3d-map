// Performance, accessibility and best-practice budgets, measured with Lighthouse on the production build.
//   npm run build && npm run lighthouse
// Needs Chrome (set CHROME_PATH if it is not found) and, for real numbers, the Django API on :8000.
// The scores depend on the machine and the network (the map streams tiles), so the thresholds are floors, not goals.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

const ROOT = resolve('dist/frontend/browser');
const PORT = 4300;
const BUDGET = {
  categories: { accessibility: 0.95, 'best-practices': 0.95, performance: 0.5 },
  audits: { 'cumulative-layout-shift': 0.1 },
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.json': 'application/json' };

if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('Build first: npm run build');
  process.exit(2);
}

const server = createServer(async (req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  if (path.startsWith('/api/')) {
    try {
      const upstream = await fetch(`http://localhost:8000${path}`);
      res.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/json' });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch {
      res.writeHead(502).end();
    }
    return;
  }
  let file = join(ROOT, path);
  if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) file = join(ROOT, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(PORT, ok));

const out = join(process.cwd(), 'lighthouse', 'report.json');
// Async on purpose: the static server above lives in this process and must keep answering while Lighthouse runs.
const status = await new Promise((done) => {
  const child = spawn(
    'npx',
    [
      '--yes', 'lighthouse', `http://localhost:${PORT}/`, '--preset=desktop', '--quiet',
      '--only-categories=performance,accessibility,best-practices',
      '--chrome-flags="--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist"',
      '--output=json', `--output-path="${out}"`,
    ],
    { stdio: 'inherit', shell: true },
  );
  child.on('exit', (code) => done(code ?? 1));
});
server.close();
if (status !== 0 || !existsSync(out)) process.exit(status || 1);

const report = JSON.parse(readFileSync(out, 'utf-8'));
rmSync(out);
let failed = false;
for (const [id, floor] of Object.entries(BUDGET.categories)) {
  const score = report.categories[id].score;
  const ok = score >= floor;
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}: ${Math.round(score * 100)} (min ${Math.round(floor * 100)})`);
}
for (const [id, ceiling] of Object.entries(BUDGET.audits)) {
  const value = report.audits[id].numericValue;
  const ok = value <= ceiling;
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}: ${value.toFixed(3)} (max ${ceiling})`);
}
for (const id of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time']) {
  console.log(`info ${id}: ${report.audits[id].displayValue}`);
}
process.exit(failed ? 1 : 0);
