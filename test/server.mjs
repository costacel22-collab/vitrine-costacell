// Servidor local de teste: arquivos estáticos + as funções /api com armazenamento em memória.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { setStore } from '../api/_lib.js';
const mem = new Map();
setStore({ async read(p){ return mem.has(p)?mem.get(p):null; }, async write(p,t,ow){ if(!ow&&mem.has(p)) throw new Error('exists'); mem.set(p,t); }, async readBin(p){ return mem.has(p)?mem.get(p):null; }, async writeBin(p,b){ mem.set(p,b); } });
process.env.SETUP_CODE = 'codigo-de-teste-123';
const auth = await import('../api/auth.js'), cat = await import('../api/catalog.js'), upl = await import('../api/upload.js'), pho = await import('../api/photo.js');
const root = process.argv[2], port = +process.argv[3] || 4173;
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.json':'application/json' };
http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, 'http://localhost'); 
  if (u.pathname.startsWith('/api/')) {
    const mod = u.pathname === '/api/auth' ? auth : u.pathname === '/api/catalog' ? cat : u.pathname === '/api/upload' ? upl : u.pathname === '/api/photo' ? pho : null;
    const chunks = []; for await (const c of rq) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const h = new Headers(rq.headers);
    const req = new Request('http://' + rq.headers.host + rq.url, { method: rq.method, headers: h, body: ['GET','HEAD'].includes(rq.method) ? undefined : body });
    const fn = mod && mod[rq.method];
    const r = fn ? await fn(req) : new Response('{}', { status: 404 });
    const hd = {}; r.headers.forEach((v,k) => hd[k]=v);
    const sc = r.headers.get('set-cookie'); if (sc) hd['set-cookie'] = sc;
    rs.writeHead(r.status, hd); return rs.end(Buffer.from(await r.arrayBuffer()));
  }
  let f = path.join(root, u.pathname === '/' ? 'index.html' : u.pathname);
  if (!fs.existsSync(f)) { rs.writeHead(404); return rs.end(); }
  rs.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); rs.end(fs.readFileSync(f));
}).listen(port, () => console.log('ouvindo', port));
