import {
  hashPassword, safeEqual, signSession, verifySession, getCookie, sessionCookie, json, sameOriginOk,
  readBody, currentAuth, writeJson, lockState, recordFail, clearFails, COOKIE, SESSION_SECONDS
} from './_lib.js';
import { randomBytes } from 'node:crypto';

const FAKE = { salt: Buffer.alloc(16, 7).toString('base64') };

export async function GET(req) {
  const a = await currentAuth();
  const logged = !!a && verifySession(getCookie(req, COOKIE), a.sessionSecret);
  return json({ configured: !!a, loggedIn: logged, user: logged ? a.user : undefined });
}

export async function POST(req) {
  if (!sameOriginOk(req)) return json({ error: 'Requisição recusada.' }, 403);
  let b;
  try { b = await readBody(req); } catch (e) { return json({ error: 'Requisição inválida.' }, e.status || 400); }
  const action = b.action;

  if (action === 'logout') return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) });

  const user = typeof b.user === 'string' ? b.user.trim().toLowerCase() : '';
  const pass = typeof b.password === 'string' ? b.password : '';
  if (!user || user.length > 64 || !pass || pass.length > 200) return json({ error: 'Dados inválidos.' }, 400);

  const auth = await currentAuth();

  /* Primeiro acesso: só com o código de instalação que o dono definiu na Vercel. */
  if (action === 'setup') {
    const code = process.env.SETUP_CODE || '';
    if (auth) return json({ error: 'Já configurado.' }, 409);
    if (code.length < 12) return json({ error: 'Instalação não habilitada.' }, 503);
    if (!safeEqual(typeof b.setupCode === 'string' ? b.setupCode : '', code)) return json({ error: 'Código de instalação incorreto.' }, 403);
    if (pass.length < 10) return json({ error: 'A senha precisa ter pelo menos 10 caracteres.' }, 400);
    const { salt, hash } = await hashPassword(pass);
    const rec = { user, salt, hash, sessionSecret: randomBytes(32).toString('base64'), createdAt: Date.now() };
    try { await writeJson('private/auth.json', rec, false); } catch { return json({ error: 'Já configurado.' }, 409); }
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(signSession(rec.sessionSecret), SESSION_SECONDS) });
  }

  if (action === 'login') {
    if (!auth) return json({ error: 'Ainda não configurado.' }, 409);
    const st = await lockState();
    if (st.locked) return json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, 429, { 'Retry-After': String(Math.ceil((st.until - Date.now()) / 1000)) });
    const h = await hashPassword(pass, auth.salt || FAKE.salt);
    const ok = safeEqual(h.hash, auth.hash) & safeEqual(user, auth.user);   // sem curto-circuito
    if (!ok) { await recordFail(st); return json({ error: 'Usuário ou senha incorretos.' }, 401); }
    if (st.fails) await clearFails();
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(signSession(auth.sessionSecret), SESSION_SECONDS) });
  }

  /* Trocar senha: exige senha atual; gira o segredo e derruba todas as sessões. */
  if (action === 'change') {
    if (!auth || !verifySession(getCookie(req, COOKIE), auth.sessionSecret)) return json({ error: 'Não autorizado.' }, 401);
    const cur = await hashPassword(typeof b.current === 'string' ? b.current : '', auth.salt);
    if (!safeEqual(cur.hash, auth.hash)) return json({ error: 'Senha atual incorreta.' }, 403);
    if (pass.length < 10) return json({ error: 'A senha precisa ter pelo menos 10 caracteres.' }, 400);
    const { salt, hash } = await hashPassword(pass);
    const rec = { ...auth, user, salt, hash, sessionSecret: randomBytes(32).toString('base64'), changedAt: Date.now() };
    await writeJson('private/auth.json', rec, true);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(signSession(rec.sessionSecret), SESSION_SECONDS) });
  }

  return json({ error: 'Ação desconhecida.' }, 400);
}
