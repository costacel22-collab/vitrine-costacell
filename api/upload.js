import { isLoggedIn, json, sameOriginOk, writeBin } from './_lib.js';
import { randomBytes } from 'node:crypto';

const MAX = 1_500_000;
// Só aceita imagem de verdade (confere os primeiros bytes, não o que o navegador diz).
function kind(b) {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['jpg', 'image/jpeg'];
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ['png', 'image/png'];
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return ['webp', 'image/webp'];
  return null;
}

export async function POST(req) {
  if (!sameOriginOk(req)) return json({ error: 'Requisição recusada.' }, 403);
  if (!(await isLoggedIn(req))) return json({ error: 'Não autorizado.' }, 401);
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > MAX) return json({ error: 'Imagem grande demais.' }, 413);
  const k = kind(buf);
  if (!k) return json({ error: 'Formato não aceito. Use JPG, PNG ou WebP.' }, 415);
  const name = randomBytes(8).toString('hex') + '.' + k[0];
  await writeBin('photos/' + name, buf, k[1]);
  return json({ ok: true, url: '/api/photo?f=' + name });
}
