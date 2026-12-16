import { readJson, writeJson, isLoggedIn, json, sameOriginOk, readBody } from './_lib.js';

const PATH = 'public-data/catalog.json';

function valid(c) {
  return c && typeof c === 'object' && !Array.isArray(c)
    && Array.isArray(c.products) && c.products.length <= 500
    && c.settings && typeof c.settings === 'object' && !Array.isArray(c.settings);
}

// Leitura pública: o catálogo é o que o cliente já vê. Nada sensível passa por aqui.
export async function GET() {
  const c = await readJson(PATH);
  return json(c || { products: null }, 200, { 'Cache-Control': 'public, max-age=0, s-maxage=5, stale-while-revalidate=10' });
}

// Escrita: só com sessão válida + verificação de origem.
export async function PUT(req) {
  if (!sameOriginOk(req)) return json({ error: 'Requisição recusada.' }, 403);
  if (!(await isLoggedIn(req))) return json({ error: 'Não autorizado.' }, 401);
  let c;
  try { c = await readBody(req, 700_000); } catch (e) { return json({ error: 'Requisição inválida.' }, e.status || 400); }
  if (!valid(c)) return json({ error: 'Catálogo inválido.' }, 400);
  await writeJson(PATH, c, true);
  return json({ ok: true });
}
