// Funções de segurança compartilhadas. Só usa node:crypto (sem dependências de criptografia).
import { scrypt, randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KDF = { N: 32768, r: 8, p: 1, keylen: 64, maxmem: 128 * 1024 * 1024 };
export const COOKIE = '__Host-cc_session';
export const SESSION_SECONDS = 8 * 60 * 60;

/* ---------- armazenamento (Vercel Blob privado) ---------- */
let store = null;
export function setStore(s) { store = s; }          // usado nos testes
async function blob() {
  if (store) return store;
  const { put, get } = await import('@vercel/blob');
  store = {
    async read(path) {
      const r = await get(path, { access: 'private' });
      if (!r || !r.stream) return null;
      return await new Response(r.stream).text();
    },
    async readBin(path) {
      const r = await get(path, { access: 'private' });
      if (!r || !r.stream) return null;
      return Buffer.from(await new Response(r.stream).arrayBuffer());
    },
    async writeBin(path, buf, type) {
      await put(path, buf, { access: 'private', allowOverwrite: false, addRandomSuffix: false, contentType: type });
    },
    // overwrite=false: falha se já existir (impede corrida no cadastro inicial)
    async write(path, text, overwrite) {
      await put(path, text, { access: 'private', allowOverwrite: !!overwrite, addRandomSuffix: false, contentType: 'application/json' });
    }
  };
  return store;
}
export async function readBin(path) { return await (await blob()).readBin(path); }
export async function writeBin(path, buf, type) { return await (await blob()).writeBin(path, buf, type); }
export async function readJson(path) {
  const t = await (await blob()).read(path);
  return t ? JSON.parse(t) : null;
}
export async function writeJson(path, obj, overwrite = true) {
  await (await blob()).write(path, JSON.stringify(obj), overwrite);
}

/* ---------- senha ---------- */
export async function hashPassword(password, saltB64) {
  const salt = saltB64 ? Buffer.from(saltB64, 'base64') : randomBytes(16);
  const key = await scryptAsync(password.normalize('NFKC'), salt, KDF.keylen, KDF);
  return { salt: salt.toString('base64'), hash: key.toString('base64') };
}
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  if (x.length !== y.length) { timingSafeEqual(x, x); return false; }
  return timingSafeEqual(x, y);
}

/* ---------- sessão (cookie assinado com HMAC-SHA256) ---------- */
const b64u = (b) => Buffer.from(b).toString('base64url');
export function signSession(secretB64, ttl = SESSION_SECONDS) {
  const payload = b64u(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + ttl, n: randomBytes(8).toString('hex') }));
  const sig = createHmac('sha256', Buffer.from(secretB64, 'base64')).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
export function verifySession(token, secretB64) {
  if (!token || typeof token !== 'string' || token.length > 400) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const good = createHmac('sha256', Buffer.from(secretB64, 'base64')).update(payload).digest('base64url');
  if (!safeEqual(sig, good)) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now() / 1000; } catch { return false; }
}
export function getCookie(req, name) {
  const h = req.headers.get('cookie') || '';
  for (const part of h.split(';')) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim(); }
  return null;
}
export const sessionCookie = (v, maxAge) => `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

/* ---------- requisições ---------- */
export const json = (obj, status = 200, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

// Bloqueia CSRF: exige cabeçalho próprio + Origin igual ao host (além do SameSite=Strict).
export function sameOriginOk(req) {
  if (req.headers.get('x-requested-with') !== 'costacell') return false;
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; }
}
export async function readBody(req, max = 2048) {
  const text = await req.text();
  if (text.length > max) throw Object.assign(new Error('grande'), { status: 413 });
  try { return JSON.parse(text || '{}'); } catch { throw Object.assign(new Error('json'), { status: 400 }); }
}

export async function currentAuth() { return await readJson('private/auth.json'); }
export async function isLoggedIn(req) {
  const a = await currentAuth();
  return !!a && verifySession(getCookie(req, COOKIE), a.sessionSecret);
}

/* ---------- bloqueio contra tentativas de senha ---------- */
const LOCK = 'private/attempts.json';
export async function lockState() {
  const s = (await readJson(LOCK)) || { fails: 0, until: 0 };
  return { ...s, locked: s.until > Date.now() };
}
export async function recordFail(s) {
  const fails = s.fails + 1;
  const wait = fails >= 5 ? Math.min(60, 2 ** (fails - 5)) * 60_000 : 0;   // 1, 2, 4… até 60 min
  await writeJson(LOCK, { fails, until: wait ? Date.now() + wait : 0 });
}
export async function clearFails() { await writeJson(LOCK, { fails: 0, until: 0 }); }
