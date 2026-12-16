# Vitrine Costa Cell

- `index.html`, `styles.css`, `app.js`: vitrine (HTML, CSS e JS separados).
- `catalog.seed.json`: catálogo inicial (usado enquanto nada foi publicado pelo painel).
- `api/auth.js`, `api/catalog.js`, `api/_lib.js`: backend (Node.js, funções da Vercel).
- Dados sensíveis (hash da senha, segredo de sessão) ficam em Vercel Blob **privado**.
- Variável de ambiente exigida no primeiro acesso: `SETUP_CODE` (mínimo 12 caracteres), definida só no painel da Vercel.
- Testes do backend: `node test/run.mjs`.
