import { readBin } from './_lib.js';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

// Leitura pública das fotos dos produtos (nomes aleatórios; só serve arquivos da pasta photos/).
export async function GET(req) {
  const f = new URL(req.url).searchParams.get('f') || '';
  const m = /^([a-f0-9]{16})\.(jpg|png|webp)$/.exec(f);
  if (!m) return new Response('Not found', { status: 404 });
  const buf = await readBin('photos/' + f);
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(buf, { headers: {
    'Content-Type': TYPES[m[2]], 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cache-Control': 'public, max-age=31536000, immutable'
  } });
}
