import assert from 'node:assert/strict';
import { setStore } from '../api/_lib.js';
const mem = new Map();
setStore({ async read(p){ return mem.has(p) ? mem.get(p) : null; },
  async write(p,t,ow){ if(!ow && mem.has(p)) throw new Error('exists'); mem.set(p,t); } });
process.env.SETUP_CODE = 'codigo-de-teste-123';
const A = await import('../api/auth.js'), C = await import('../api/catalog.js');
const H = { host:'loja.test', origin:'https://loja.test', 'x-requested-with':'costacell', 'content-type':'application/json' };
const req = (m, body, h={}) => new Request('https://loja.test/api/x', { method:m, headers:{...H,...h}, body: body?JSON.stringify(body):undefined });
const ck = (r) => (r.headers.get('set-cookie')||'').split(';')[0];
let r;
// setup
r = await A.POST(req('POST',{action:'setup',user:'dono',password:'Senha-Forte-123',setupCode:'errado'})); assert.equal(r.status,403);
r = await A.POST(req('POST',{action:'setup',user:'dono',password:'curta',setupCode:'codigo-de-teste-123'})); assert.equal(r.status,400);
r = await A.POST(req('POST',{action:'setup',user:'dono',password:'Senha-Forte-123',setupCode:'codigo-de-teste-123'})); assert.equal(r.status,200);
const cookie = ck(r); assert.match(r.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Strict/);
r = await A.POST(req('POST',{action:'setup',user:'x',password:'Senha-Forte-123',setupCode:'codigo-de-teste-123'})); assert.equal(r.status,409);
assert.ok(!JSON.stringify([...mem.values()]).includes('Senha-Forte-123'), 'senha em texto puro no storage!');
// catálogo
const cat = { products:[{id:'a'}], settings:{name:'x'} };
r = await C.PUT(req('PUT',cat)); assert.equal(r.status,401);                              // sem sessão
r = await C.PUT(req('PUT',cat,{cookie:cookie+'x'})); assert.equal(r.status,401);           // cookie adulterado
const [p,s] = cookie.split('=')[1].split('.');
const forged = Buffer.from(JSON.stringify({exp:9e9,n:'1'})).toString('base64url');
r = await C.PUT(req('PUT',cat,{cookie:`__Host-cc_session=${forged}.${s}`})); assert.equal(r.status,401); // payload forjado
r = await C.PUT(req('PUT',cat,{cookie, origin:'https://evil.test'})); assert.equal(r.status,403);       // outra origem
r = await C.PUT(req('PUT',cat,{cookie,'x-requested-with':'fetch'})); assert.equal(r.status,403);        // sem header
r = await C.PUT(req('PUT',{products:'x',settings:{}},{cookie})); assert.equal(r.status,400);            // inválido
r = await C.PUT(req('PUT',cat,{cookie})); assert.equal(r.status,200);
r = await C.GET(); assert.deepEqual(await r.json(), cat);
// login
r = await A.POST(req('POST',{action:'login',user:'dono',password:'Senha-Forte-123'})); assert.equal(r.status,200);
for (let i=0;i<5;i++){ r = await A.POST(req('POST',{action:'login',user:'dono',password:'errada'+i})); assert.equal(r.status,401); }
r = await A.POST(req('POST',{action:'login',user:'dono',password:'Senha-Forte-123'})); assert.equal(r.status,429);  // bloqueado
// expiração
const { signSession } = await import('../api/_lib.js'); const sec = JSON.parse(mem.get('private/auth.json')).sessionSecret;
r = await C.PUT(req('PUT',cat,{cookie:'__Host-cc_session='+signSession(sec,-10)})); assert.equal(r.status,401);
// troca de senha derruba sessões antigas
mem.set('private/attempts.json', JSON.stringify({fails:0,until:0}));
r = await A.POST(req('POST',{action:'change',user:'dono',current:'errada',password:'Outra-Senha-456'},{cookie})); assert.equal(r.status,403);
r = await A.POST(req('POST',{action:'change',user:'dono',current:'Senha-Forte-123',password:'Outra-Senha-456'},{cookie})); assert.equal(r.status,200);
r = await C.PUT(req('PUT',cat,{cookie})); assert.equal(r.status,401);
r = await C.PUT(req('PUT',cat,{cookie:ck(r=await A.POST(req('POST',{action:'login',user:'dono',password:'Outra-Senha-456'})))})); assert.equal(r.status,200);
console.log('TODOS OS TESTES PASSARAM');
