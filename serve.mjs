// Local preview. It serves this folder and forwards /media/ with the same rules as vercel.json.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';

const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', txt: 'text/plain' };
const files = new Set(['index.html', 'style.css', 'app.js', 'quran.js', 'recite.js', 'mistakes.js', 'i18n.js', 'welcome.js', 'data/quran-uthmani.txt', 'data/quran-data.js']);
const { rewrites } = JSON.parse(await readFile(new URL('vercel.json', import.meta.url)));

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  const audio = pathname.match(/^(\/media\/.+)\/([\d_]+\.mp3)$/);
  const rule = audio && rewrites.find((r) => r.source === `${audio[1]}/:file`);
  try {
    if (rule) {
      const from = await fetch(rule.destination.replace(':file', audio[2]), { headers: req.headers.range ? { range: req.headers.range } : {} });
      const headers = {};
      for (const name of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
        if (from.headers.has(name)) headers[name] = from.headers.get(name);
      }
      res.writeHead(from.status, headers);
      return Readable.fromWeb(from.body).on('error', () => res.destroy()).pipe(res);
    }
    const name = pathname.slice(1) || 'index.html';
    if (!files.has(name)) return res.writeHead(404).end();
    const body = await readFile(new URL(name, import.meta.url));
    res.writeHead(200, { 'Content-Type': `${types[name.split('.').pop()]}; charset=utf-8`, 'Cache-Control': 'no-store' }).end(body);
  } catch {
    if (!res.headersSent) res.writeHead(502);
    res.end();
  }
}).listen(5173, '127.0.0.1', () => console.log('http://localhost:5173'));
