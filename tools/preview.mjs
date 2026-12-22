// Serves the built site the way GitHub Pages does: /past-work gives past-work.html.   npm run preview
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = process.env.SITE_ROOT ?? fileURLToPath(new URL('../dist/client', import.meta.url));
const port = Number(process.env.PORT ?? 4181);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.json': 'application/json' };
const isFile = async (p) => (await stat(p).catch(() => null))?.isFile();
createServer(async (request, response) => {
  const path = join(root, normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)));
  let file = null;
  for (const candidate of [path, `${path}.html`, join(path, 'index.html')]) if (await isFile(candidate)) { file = candidate; break; }
  response.writeHead(file ? 200 : 404, { 'Content-Type': types[extname(file ?? '404.html')] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  response.end(await readFile(file ?? join(root, '404.html')).catch(() => 'Not found'));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
