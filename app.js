/* ============ DADOS ============ */
const FEES_REV = 2, DEFAULT_FEES = [3.20, 4.55, 5.49, 6.50, 7.50, 8.49, 9.14, 10.16, 11.10, 12.26, 13.34, 14.34, 15.43, 16.50, 17.60, 18.71, 19.85, 21.20];
// fotos ilustrativas por modelo (uma imagem para todas as cores), aplicadas uma única vez (rev 4)
const MODEL_PHOTOS = 1;
function normalizeCatalog(j){
  if (j && Array.isArray(j.products) && j.settings){
    const rev = j.settings.testPhotosRev || 0;
    if (rev < 4) j.products.forEach(p => {
      const m = /^iphone-(\d+(?:-(?:pro-max|pro|plus))?)(?:-seminovo)?$/.exec(p.id || '');
      if (m) (p.colors || []).forEach(c => { c.img = '/img/m-' + m[1] + '.jpg'; });
    });
    // tabela de preços de 16/12/2026 (aplicada uma única vez; depois vale o que for editado no painel)
    if ((j.settings.pricesRev || 0) < 1){
      const PR = { '12':{'128GB':1999}, '12-pro':{'128GB':2319}, '13':{'128GB':2349}, '13-pro':{'128GB':2979}, '13-pro-max':{'128GB':3169,'256GB':3549},
        '14':{'128GB':2519}, '14-plus':{'128GB':2619}, '14-pro':{'128GB':3399,'256GB':3419}, '14-pro-max':{'128GB':3679,'256GB':3909,'512GB':4219},
        '15':{'128GB':3259}, '15-pro':{'128GB':3909,'256GB':4139}, '15-pro-max':{'256GB':4499},
        '16':{'128GB':4299}, '16-plus':{'128GB':4329}, '16-pro':{'128GB':4849,'256GB':4999}, '16-pro-max':{'256GB':5599},
        '17-pro':{'256GB':6949}, '17-pro-max':{'256GB':7349} };
      j.products.forEach(p => {
        const m = /^iphone-(\d+(?:-(?:pro-max|pro|plus))?)-seminovo$/.exec(p.id || ''), t = m && PR[m[1]];
        if (t) (p.options || []).forEach(o => { if (t[o.label] != null) o.price = t[o.label]; });
      });
      j.settings.pricesRev = 1;
    }
    j.settings.testPhotosRev = 4;
  }
  if (j && j.settings && (j.settings.feesRev || 0) < FEES_REV){ j.settings.fees = DEFAULT_FEES.slice(); j.settings.feesRev = FEES_REV; }
  return j;
}
async function bootData(){
  try { const r = await fetch('/api/catalog', { cache:'no-store' }); if (r.ok){ const j = await r.json(); if (j && Array.isArray(j.products) && j.settings) return normalizeCatalog(j); } } catch(_){}
  return normalizeCatalog(await (await fetch('/catalog.seed.json')).json());
}
const SEED = await bootData();
let DB = { settings: JSON.parse(JSON.stringify(SEED.settings)), products: JSON.parse(JSON.stringify(SEED.products)) };
const snap = () => JSON.stringify({ settings: DB.settings, products: DB.products });
let PUB = snap();               // o que está publicado
const ST = () => DB.settings;
const FEES = () => ST().fees;
const NN = () => FEES().length;

/* ============ ÍCONES ============ */
const P = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  left:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>', down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="M18 6 6 18M6 6l12 12"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  insta:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  nav:'<path d="M3 11 21 3l-8 18-2-8-8-2z"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
  battery:'<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 11v2"/>',
  chat:'<path d="M3 21l1.6-4.8A9 9 0 1 1 8 19.5L3 21z"/><path d="M9.3 8.8c.3 2.4 2.6 4.8 5.5 5.6l1.3-1.4-2.1-1-.9.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.9-1-2.1-1.4 1.2z" fill="currentColor" stroke="none"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>',
  wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.7-.6-.6-2.7z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.3 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/>',
  home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout:'<path d="M10 4H5v16h5M16 8l4 4-4 4M20 12H9"/>',
  back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  alert:'<path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.5"/>',
  store:'<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0M9 20v-6h6v6"/>',
  plus2:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
  box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4V7zM3 7l9 4 9-4M12 11v10"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>'
};
const ic = (n, cls='') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ============ UTILIDADES ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeHex = h => /^#[0-9a-f]{6}$/i.test(h || '') ? h : '#bdbfc5';
const safeUrl = u => /^https:\/\//i.test(u || '') || /^\/img\/[\w.-]+$/.test(u || '') || /^\/api\/photo\?f=[a-f0-9]{16}\.(jpg|png|webp)$/.test(u || '') ? u : '';
const BRL = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL' });
const money = v => BRL.format(v).replace(/ /g, ' ');
const withFee = (price, n) => price * (1 + FEES()[n-1] / 100);   // taxa aplicada sobre o valor inicial do aparelho
const perInst = (price, n) => withFee(price, n) / n;
const minPrice = p => Math.min(...p.options.map(o => o.price));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'produto';
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
const sess = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch(e){ return null; } };
const waLink = msg => `https://wa.me/${ST().whatsapp}${msg ? '?text='+encodeURIComponent(msg) : ''}`;
const parsePrice = s => {
  s = String(s ?? '').replace(/R\$|\s/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s);
};
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':'); return m === '00' ? `${+h}h` : `${+h}h${m}`; };

let toastT;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600);
}

/* ============ ILUSTRAÇÕES (SVG, sem logos) ============ */
const hexRgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const mix = (a,b,t) => { const x=hexRgb(a), y=hexRgb(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
let uid = 0;

function phoneSVG(hex, kind){
  hex = safeHex(hex);
  const id = 'p'+(++uid), hi = mix(hex,'#ffffff',.3), lo = mix(hex,'#000000',.2), plate = mix(hex,'#000000',.12), edge = mix(hex,'#ffffff',.4);
  const lens = (x,y) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#0f1013" stroke="${edge}" stroke-opacity=".55" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="5" fill="#1b2330"/><circle cx="${x-2}" cy="${y-2}" r="1.6" fill="#fff" fill-opacity=".35"/>`;
  const cam = kind === 'pro'
    ? `<rect x="52" y="20" width="58" height="60" rx="16" fill="${plate}" stroke="${edge}" stroke-opacity=".35"/>${lens(68,37)}${lens(68,64)}${lens(94,50)}<circle cx="96" cy="30" r="3" fill="#f3e9c8"/><circle cx="96" cy="70" r="2.6" fill="#15161a"/>`
    : `<rect x="52" y="20" width="48" height="58" rx="16" fill="${plate}" stroke="${edge}" stroke-opacity=".35"/>${lens(68,37)}${lens(68,63)}<circle cx="90" cy="31" r="3" fill="#f3e9c8"/>`;
  return `<svg viewBox="0 0 200 300" role="img" aria-label="${kind==='pro'?'iPhone Pro':'iPhone'}">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>
<ellipse cx="100" cy="292" rx="60" ry="5" fill="#000" opacity=".14"/>
<rect x="41" y="96" width="3.5" height="20" rx="1.7" fill="${lo}"/><rect x="41" y="128" width="3.5" height="30" rx="1.7" fill="${lo}"/><rect x="41" y="166" width="3.5" height="30" rx="1.7" fill="${lo}"/><rect x="155.5" y="140" width="3.5" height="44" rx="1.7" fill="${lo}"/>
<rect x="44" y="10" width="112" height="278" rx="27" fill="url(#${id})"/>
<rect x="44.6" y="10.6" width="110.8" height="276.8" rx="26.5" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.2"/>
<path d="M60 10h40c-20 60-30 150-18 278H71a27 27 0 0 1-27-27V37a27 27 0 0 1 16-27z" fill="#fff" opacity=".07"/>
${cam}</svg>`;
}

function watchSVG(c, kind){
  const hex = safeHex(c.hex), id = 'w'+(++uid), hi = mix(hex,'#ffffff',.32), lo = mix(hex,'#000000',.22);
  const band = c.band ? safeHex(c.band) : mix(hex,'#000000',.25), bandLo = mix(band,'#000000',.25);
  const ultra = kind === 'ultra', round = kind === 'round';
  const body = round
    ? `<circle cx="100" cy="150" r="64" fill="url(#${id})"/><circle cx="100" cy="150" r="63.2" fill="none" stroke="#fff" stroke-opacity=".35"/><circle cx="100" cy="150" r="56" fill="#050506"/>`
    : `<rect x="40" y="${ultra?84:82}" width="120" height="${ultra?132:136}" rx="${ultra?26:36}" fill="url(#${id})"/><rect x="40.6" y="${ultra?84.6:82.6}" width="118.8" height="${ultra?130.8:134.8}" rx="${ultra?25.5:35.5}" fill="none" stroke="#fff" stroke-opacity=".35"/><rect x="49" y="${ultra?93:91}" width="102" height="${ultra?114:118}" rx="${ultra?18:28}" fill="#050506"/>`;
  const side = round
    ? `<rect x="160" y="132" width="8" height="18" rx="3" fill="${lo}"/><rect x="162" y="158" width="6" height="16" rx="3" fill="${lo}"/>`
    : `<rect x="160" y="118" width="9" height="24" rx="3.5" fill="${lo}"/><rect x="160" y="152" width="6" height="30" rx="3" fill="${lo}"/>${ultra?`<rect x="32" y="130" width="8" height="38" rx="3" fill="#f0742a"/>`:''}`;
  return `<svg viewBox="0 0 200 300" role="img" aria-label="Relógio inteligente">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>
<ellipse cx="100" cy="294" rx="48" ry="4.5" fill="#000" opacity=".14"/>
<path d="M74 8Q100 0 126 8L134 100H66Z" fill="${band}"/><path d="M72 30h56M70 54h60M68 78h64" stroke="${bandLo}" stroke-width="2" opacity=".35" fill="none"/>
<path d="M66 200H134L126 292Q100 300 74 292Z" fill="${band}"/><path d="M68 224h64M70 248h60M72 272h56" stroke="${bandLo}" stroke-width="2" opacity=".3" fill="none"/>
<circle cx="100" cy="236" r="3.4" fill="${bandLo}" opacity=".55"/><circle cx="100" cy="254" r="3.4" fill="${bandLo}" opacity=".55"/><circle cx="100" cy="272" r="3.4" fill="${bandLo}" opacity=".55"/>
${side}${body}
<text x="100" y="128" text-anchor="middle" font-size="10" font-weight="600" fill="#ff9f0a" font-family="Inter,sans-serif" letter-spacing=".6">SEG 15</text>
<text x="100" y="164" text-anchor="middle" font-size="32" font-weight="700" fill="#fff" font-family="Space Grotesk,Inter,sans-serif">10:09</text>
<circle cx="76" cy="190" r="8" fill="none" stroke="#30d158" stroke-width="3" stroke-dasharray="30 21" stroke-linecap="round"/><circle cx="100" cy="190" r="8" fill="none" stroke="#ff375f" stroke-width="3" stroke-dasharray="22 29" stroke-linecap="round"/><circle cx="124" cy="190" r="8" fill="none" stroke="#0a84ff" stroke-width="3" stroke-dasharray="38 13" stroke-linecap="round"/>
</svg>`;
}
const art = (p, c) => {
  const u = safeUrl(c.img);
  if (u) return `<img referrerpolicy="no-referrer" src="${esc(u)}" alt="${esc(p.name)} ${esc(c.name)}" loading="lazy">`;
  return p.cat === 'iphone' ? phoneSVG(c.hex, p.kind) : watchSVG(c, p.kind);
};

/* ============ HORÁRIO (fuso de São Paulo) ============ */
function spNow(){
  const f = new Intl.DateTimeFormat('en-US', { timeZone:'America/Sao_Paulo', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', weekday:'short', hourCycle:'h23' });
  const o = Object.fromEntries(f.formatToParts(new Date()).map(p => [p.type, p.value]));
  return { y:+o.year, m:+o.month, d:+o.day, dow:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday), min:(+o.hour)*60 + (+o.minute) };
}
function dayInfo(base, offset){
  const dt = new Date(Date.UTC(base.y, base.m-1, base.d + offset));
  const iso = dt.toISOString().slice(0,10), dow = dt.getUTCDay();
  const hs = ST().hours;
  const row = (ST().holidays || []).includes(iso) ? hs.find(h => h.holiday) : hs.find(h => !h.holiday && h.days.includes(dow));
  return { iso, dow, row };
}
const toMin = t => { const [h,m] = t.split(':'); return (+h)*60 + (+m); };
const DOW = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function openStatus(){
  const now = spNow(), t = dayInfo(now, 0);
  if (t.row && t.row.open && t.row.close){
    const o = toMin(t.row.open), c = toMin(t.row.close);
    if (now.min >= o && now.min < c) return { on:true, text:`Aberto agora · fecha às ${fmtTime(t.row.close)}` };
    if (now.min < o) return { on:false, text:`Fechado · abre hoje às ${fmtTime(t.row.open)}` };
  }
  for (let i = 1; i <= 8; i++){
    const d = dayInfo(now, i);
    if (d.row && d.row.open && d.row.close) return { on:false, text:`Fechado · abre ${i===1?'amanhã':DOW[d.dow]} às ${fmtTime(d.row.open)}` };
  }
  return { on:false, text:'Fechado no momento' };
}

/* ============ ESTADO E LISTA ============ */
const S = { cat:null, cond:'Todos', q:'', sort:'rel', view:'grid' };
const CATS = [ { id:'iphone', label:'iPhone' }, { id:'watch', label:'Apple Watch' }, { id:'smart', label:'Smartwatch' } ];
const shown = () => DB.products.filter(p => p.status !== 'oculto');
const rank = p => p.badge === 'Mais vendido' ? 0 : p.badge === 'Novidade' ? 1 : 2;

function visible(){
  let list = shown().filter(p =>
    (!S.cat || p.cat === S.cat) &&
    (S.cond === 'Todos' || p.cond === S.cond) &&
    (!S.q || norm(p.name + ' ' + p.options.map(o => o.label).join(' ')).includes(norm(S.q)))
  );
  if (S.sort === 'rel') list = list.map((p,i) => [p,i]).sort((a,b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
  if (S.sort === 'asc') list.sort((a,b) => minPrice(a) - minPrice(b));
  if (S.sort === 'desc') list.sort((a,b) => minPrice(b) - minPrice(a));
  if (S.sort === 'az') list.sort((a,b) => a.name.localeCompare(b.name, 'pt-BR'));
  return list;
}

function cardHTML(p){
  const n = p.colors.length, o = p.options;
  const range = o.length > 1 ? `${esc(o[0].label)} a ${esc(o[o.length-1].label)}` : esc(o[0].label);
  const from = minPrice(p), N = NN(), sold = p.status === 'esgotado';
  return `<article class="card${sold?' sold':''}" data-id="${esc(p.id)}">
  <div class="media">
    ${p.badge && !sold ? `<span class="ribbon">${esc(p.badge)}</span>` : ''}${sold ? `<span class="ribbon sold">Esgotado</span>` : ''}
    <div class="scroller" data-scroller>${p.colors.map(c => `<div class="slide">${art(p,c)}</div>`).join('')}</div>
    ${n > 1 ? `<button class="arrow prev" data-step="-1" aria-label="Cor anterior">${ic('left')}</button><button class="arrow next" data-step="1" aria-label="Próxima cor">${ic('right')}</button>
    <div class="pager" aria-hidden="true">${p.colors.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>` : ''}
  </div>
  <div class="info">
    <h2 class="name">${esc(p.name)}</h2>
    <div class="meta">${range} · ${n} ${n>1?'cores':'cor'}</div>
    <div class="tags"><span class="tag ${p.cond==='Lacrado'?'new':'used'}">${esc(p.cond)}</span>${p.battery?`<span class="tag bat">${ic('battery')}${+p.battery}%</span>`:''}</div>
    <div class="from">${o.length>1?'A partir de':'Por'}</div>
    <div class="price">${money(from)}</div>
    <div class="inst">ou ${N}x de ${money(perInst(from,N))}</div>
    <div class="swatches">${p.colors.map((c,i)=>`<button class="sw" style="--c:${safeHex(c.hex)}" data-dot="${i}" aria-pressed="${i===0}" aria-label="Cor ${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>
    <button class="open" data-open>Ver detalhes</button>
  </div>
</article>`;
}

function render(){
  const list = visible();
  $('#count').textContent = `Exibindo ${list.length} ${list.length===1?'produto':'produtos'}`;
  const g = $('#grid');
  g.className = 'grid' + (S.view === 'list' ? ' list' : '');
  g.innerHTML = list.length ? list.map(cardHTML).join('') : `<div class="empty" style="grid-column:1/-1"><strong>Nenhum produto encontrado</strong>Tente outro modelo ou limpe os filtros.</div>`;
  g.querySelectorAll('[data-scroller]').forEach(sc => sc.addEventListener('scroll', () => syncCard(sc), { passive:true }));
}
function syncCard(sc){
  const i = Math.round(sc.scrollLeft / sc.clientWidth);
  const card = sc.closest('.card');
  card.querySelectorAll('.pager i').forEach((d,k) => d.classList.toggle('on', k === i));
  card.querySelectorAll('.sw').forEach((d,k) => d.setAttribute('aria-pressed', k === i));
}
function goSlide(card, i){
  const sc = card.querySelector('[data-scroller]'), n = sc.children.length;
  i = (i + n) % n;
  sc.scrollTo({ left: i * sc.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/* ============ LOJA (textos, contato, endereço, serviços) ============ */
function fullAddress(){ const s = ST(); return `${s.address}, ${s.city}`; }
function mapsUrl(){ return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(fullAddress()); }

function renderStore(){
  const s = ST();
  document.documentElement.style.setProperty('--accent', s.accent);
  $('#logo').src = s.logo; $('#logo').alt = `${s.name} ${s.tagline}`;
  $('#tagline').innerHTML = ic('check') + `<span>${esc(s.tagline)}</span>`;
  $('#addrLine').innerHTML = ic('pin') + `<span>${esc(s.address)} · ${esc(s.city)}</span>`;
  $('#insta').innerHTML = ic('insta') + `<span>@${esc(s.instagram)}</span>`;
  const wb = $('#waBtn'); wb.href = waLink(`Olá! Vim pela vitrine da ${s.name}.`); wb.innerHTML = ic('chat') + 'Falar no WhatsApp';
  const ib = $('#instaBtn'); ib.href = `https://instagram.com/${encodeURIComponent(s.instagram)}`; ib.innerHTML = ic('insta') + 'Instagram';
  for (const id of ['#mapBtn', '#mapBtn2']){ const b = $(id); b.href = mapsUrl(); b.innerHTML = ic('nav') + 'Como chegar'; }
  const fab = $('#fab'); fab.href = waLink(`Olá! Vim pela vitrine da ${s.name}.`); fab.innerHTML = ic('chat');
  const qb = $('#quoteBtn'); qb.href = waLink(`Olá! Gostaria de um orçamento de conserto. Meu aparelho é um: `); qb.innerHTML = ic('wrench') + 'Orçar conserto no WhatsApp';
  $('#svc').innerHTML = (s.services || []).map(t => `<li>${ic('wrench')}<span>${esc(t)}</span></li>`).join('');
  $('#secSvc').hidden = !(s.services || []).length;
  const WI = ['shield', 'card', 'wrench', 'chat'];
  $('#why').innerHTML = (s.why || []).map((w,i) => `<div>${ic(WI[i % WI.length], '')}<p style="margin:0"><b>${esc(w.t)}</b><span>${esc(w.d)}</span></p></div>`).join('');
  $('#addrBlock').innerHTML = ic('pin') + `<span>${esc(s.address)}<br>${esc(s.city)}</span>`;
  const todayRow = dayInfo(spNow(), 0).row;
  $('#hrs').innerHTML = s.hours.map(h => {
    const isToday = todayRow === h;
    return `<dt class="${isToday?'today':''}">${esc(h.label)}${isToday?' (hoje)':''}</dt><dd>${h.open && h.close ? `${fmtTime(h.open)} às ${fmtTime(h.close)}` : 'Fechado'}</dd>`;
  }).join('');
  const st = openStatus(), chip = $('#openChip');
  chip.className = 'open-chip' + (st.on ? ' on' : ''); chip.querySelector('span').textContent = st.text;
  $('#installBtn').innerHTML = ic('phone') + 'Adicionar atalho na tela inicial';
  if ($('#admLink')) $('#admLink').innerHTML = ic('lock') + 'Área da loja';
}

/* ============ DETALHE ============ */
const D = { p:null, ci:0, oi:0, pay:0, opener:null, key:null };   // pay: 0 = Pix à vista, n = cartão em n vezes

function openProduct(id, ci = 0, oi = 0, opener = null){
  const p = shown().find(x => x.id === id); if (!p) return;
  Object.assign(D, { p, ci, oi, pay:0, key:null });
  if (opener) D.opener = opener;
  renderDetail();
  $('#ov').hidden = false; document.body.classList.add('lock');
  $('#sheet').scrollTop = 0;
  $('#ov [data-close]').focus();
  try { if (location.hash !== '#p-'+id) history.replaceState(null, '', '#p-'+id); } catch(e){}
}
function renderDetail(){
  const { p, ci, oi } = D, c = p.colors[ci], o = p.options[oi], N = NN(), sold = p.status === 'esgotado';
  const pay = Math.min(D.pay | 0, N);
  const payTxt = pay ? `${pay}x de ${money(perInst(o.price,pay))} no cartão (total ${money(withFee(o.price,pay))})` : `à vista no Pix (${money(o.price)})`;
  const msg = sold
    ? `Olá! Vi que o ${p.name} ${o.label} ${c.name} (${p.cond}) está esgotado. Podem me avisar quando chegar?`
    : `Olá! Tenho interesse no ${p.name} ${o.label} ${c.name} (${p.cond}) por ${money(o.price)}.\nForma de pagamento: ${payTxt}.\nAinda está disponível?`;
  let payOpts = `<option value="0"${pay===0?' selected':''}>Pix à vista · ${money(o.price)}</option>`;
  for (let n = 1; n <= N; n++) payOpts += `<option value="${n}"${pay===n?' selected':''}>Cartão ${n}x de ${money(perInst(o.price,n))}</option>`;
  $('#sheetBody').innerHTML = `<div class="detail">
  <div class="d-media"><div class="d-art">${art(p,c)}</div><div class="d-cname">${esc(c.name)}</div></div>
  <div class="d-info">
    <div class="tags"><span class="tag ${p.cond==='Lacrado'?'new':'used'}">${esc(p.cond)}</span>${p.battery?`<span class="tag bat">${ic('battery')}Bateria ${+p.battery}%</span>`:''}${sold?`<span class="tag off">Esgotado</span>`:''}</div>
    <h2 id="sheetTitle">${esc(p.name)}</h2>
    <p class="d-sub">${esc(o.label)} · ${esc(c.name)}</p>
    <div class="d-price"><small>À vista no Pix</small><strong>${money(o.price)}</strong>
      <button class="linkbtn" data-sim>${ic('card')}ou ${N}x de ${money(perInst(o.price,N))} · Simular parcelas</button></div>
    <div class="field"><span class="lbl">Cor<b>${esc(c.name)}</b></span>
      <div class="d-sw">${p.colors.map((x,i)=>`<button class="sw" style="--c:${safeHex(x.hex)}" data-c="${i}" data-k="c${i}" aria-pressed="${i===ci}" aria-label="Cor ${esc(x.name)}" title="${esc(x.name)}"></button>`).join('')}</div></div>
    <div class="field"><span class="lbl">${esc(p.optLabel)}</span>
      <div class="opts">${p.options.map((x,i)=>`<button class="opt" data-o="${i}" data-k="o${i}" aria-pressed="${i===oi}"><b>${esc(x.label)}</b><span>${money(x.price)}</span></button>`).join('')}</div></div>
    ${sold ? '' : `<div class="field"><label class="lbl" for="paySel">Forma de pagamento</label>
      <select id="paySel" class="paysel" data-pay data-k="pay">${payOpts}</select>
      <p class="paysum">${pay ? `Total no cartão: <b>${money(withFee(o.price,pay))}</b> em ${pay}x` : `Pagando no Pix você leva por <b>${money(o.price)}</b>`} · seu pedido já vai para o WhatsApp com essa opção.</p></div>`}
    ${p.notes ? `<p class="notes">${esc(p.notes)}</p>` : ''}
    <ul class="perks">
      <li>${ic('shield')}${esc(p.warranty)}</li>
      <li>${ic('card')}Pix ou cartão em até ${N}x</li>
      <li>${ic('chat')}Reserva e atendimento pelo WhatsApp</li>
    </ul>
    <div class="d-cta"><a class="btn-wa" href="${waLink(msg)}" target="_blank" rel="noopener">${ic('chat')}${sold?'Avisar quando chegar':'Chamar no WhatsApp'}</a></div>
  </div></div>`;
  if (D.key){ const el = $(`#sheetBody [data-k="${D.key}"]`); if (el) el.focus({ preventScroll:true }); }
}
function closeProduct(){
  if ($('#ov').hidden) return;
  $('#ov').hidden = true; if (!$('#adm') || $('#adm').hidden) document.body.classList.remove('lock');
  try { history.replaceState(null, '', location.pathname + location.search); } catch(e){}
  if (D.opener && document.contains(D.opener)) D.opener.focus();
}

/* ============ SIMULADOR E AJUDA ============ */
function openSim(){
  const price = D.p.options[D.oi].price, N = NN();
  let rows = '';
  for (let n = 1; n <= N; n++) rows += `<div class="tr"><b>${n}x</b><span class="r t">${money(withFee(price,n))}</span><b class="r">${money(perInst(price,n))}</b></div>`;
  $('#simBody').innerHTML = `
    <div class="sim-head">${ic('card')}<div><h2 id="simTitle">Simulador de parcelas</h2><p>${esc(D.p.name)} ${esc(D.p.options[D.oi].label)} · ${esc(D.p.colors[D.ci].name)}</p></div></div>
    <div class="sim-body">
      <div class="pix">${ic('qr')}<b>Pix</b><em>À VISTA</em><strong>${money(price)}</strong></div>
      <div class="tbl"><h3>CARTÃO DE CRÉDITO</h3>
        <div class="tr th"><span>Parcelas</span><span class="r">Total a cobrar</span><span class="r">Valor da parcela</span></div>${rows}</div>
    </div>
    <p class="sim-foot">Valores calculados sobre o preço à vista (${money(price)}).</p>`;
  $('#simOv').hidden = false; $('#simOv [data-close-sim]').focus();
}
function openInstall(){
  $('#simBody').innerHTML = `
    <div class="sim-head">${ic('phone')}<div><h2 id="simTitle">Atalho na tela inicial</h2><p>Abra a vitrine como um aplicativo</p></div></div>
    <div class="sim-body">
      <div class="tbl"><h3>IPHONE (SAFARI)</h3><ol class="steps" style="padding:14px 18px 14px 36px"><li>Toque em Compartilhar, o ícone do quadrado com a seta.</li><li>Escolha “Adicionar à Tela de Início”.</li><li>Toque em Adicionar.</li></ol></div>
      <div class="tbl"><h3>ANDROID (CHROME)</h3><ol class="steps" style="padding:14px 18px 14px 36px"><li>Toque nos três pontinhos no canto da tela.</li><li>Escolha “Adicionar à tela inicial”.</li><li>Confirme em Adicionar.</li></ol></div>
    </div><p class="sim-foot"></p>`;
  $('#simOv').hidden = false; $('#simOv [data-close-sim]').focus();
}
function closeSim(){ if ($('#simOv').hidden) return; $('#simOv').hidden = true; }

/* ============ TEMA, COMPARTILHAR ============ */
function applyTheme(t){
  if (t) document.documentElement.setAttribute('data-theme', t);
  const dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
    (!document.documentElement.hasAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#themeBtn').innerHTML = ic(dark ? 'sun' : 'moon');
  return dark;
}
async function shareLink(){
  const url = location.href.split('#')[0];
  try { await navigator.clipboard.writeText(url); toast('Link da vitrine copiado'); }
  catch(e){
    const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); toast('Link da vitrine copiado'); } catch(_) { toast(url); }
    t.remove();
  }
}
/* ============================================================
   PAINEL DA LOJA
   ============================================================ */
const A = { on:false, authed:false, configured:false, creds:{ user:'' }, tab:'home', edit:null, imp:null, q:'', busy:false, draft:null, confirmDel:null, readonly:false };
const DRAFT_KEY = 'cc-draft';
const isDirty = () => snap() !== PUB;
async function api(path, method, body){
  const r = await fetch(path, { method, credentials:'same-origin', cache:'no-store',
    headers:{ 'Content-Type':'application/json', 'X-Requested-With':'costacell' }, body: body ? JSON.stringify(body) : undefined });
  let data = {}; try { data = await r.json(); } catch(_){}
  return { ok:r.ok, status:r.status, data };
}
const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY); } catch(_){} };

let draftT;
function markDirty(){
  renderStore(); render(); renderCats();
  if (A.on && A.authed) admChrome();
  clearTimeout(draftT);
  draftT = setTimeout(() => { if (A.authed) store(DRAFT_KEY, snap()); }, 800);
}

function admShell(inner){ $('#admIn').innerHTML = inner; }
function lockCard(title, body){ admShell(`<div class="lock-card"><div class="brand" style="padding:18px"><img src="${esc(ST().logo)}" alt="" style="width:240px"></div><h2>${title}</h2>${body}<button class="sec-b" data-adm="exit">Voltar para a vitrine</button></div>`); }

async function openAdmin(){
  A.on = true; $('#adm').hidden = false; document.body.classList.add('lock');
  lockCard('Painel da loja', `<p class="hint">Conectando…</p>`);
  let r;
  try { r = await api('/api/auth', 'GET'); } catch(e){ r = null; }
  if (!r || !r.ok) return lockCard('Painel indisponível', `<div class="msg warn">Não consegui falar com o servidor. Tente de novo em instantes.</div>`);
  A.configured = !!r.data.configured;
  if (r.data.loggedIn){ A.authed = true; A.creds = { user: r.data.user || '' }; return afterLogin(); }
  A.authed = false;
  showLogin();
}

function showLogin(msg){
  const setup = !A.configured;
  lockCard(setup ? 'Criar acesso de administrador' : 'Entrar no painel', `
    ${setup ? `<p class="hint">Primeiro acesso. Informe o código de instalação definido na Vercel e escolha usuário e senha. A senha nunca é guardada: só um código irreversível (scrypt), em armazenamento privado do servidor.</p>` : ''}
    ${msg ? `<div class="msg bad" role="alert">${esc(msg)}</div>` : ''}
    <form id="loginForm" class="a-card" autocomplete="on" style="margin:0">
      ${setup ? `<div class="f"><label for="lgC">Código de instalação</label><input class="in" id="lgC" type="password" autocomplete="off" required></div>` : ''}
      <div class="f"><label for="lgU">Usuário</label><input class="in" id="lgU" name="username" autocomplete="username" value="${setup?'admin':''}" required></div>
      <div class="f"><label for="lgP">Senha</label><input class="in" id="lgP" type="password" name="password" autocomplete="${setup?'new-password':'current-password'}" required minlength="${setup?10:1}"></div>
      ${setup ? `<div class="f"><label for="lgP2">Repetir a senha</label><input class="in" id="lgP2" type="password" autocomplete="new-password" required minlength="10"><span class="hint">Use pelo menos 10 caracteres.</span></div>` : ''}
      <button class="pri" type="submit">${ic('lock')}${setup ? 'Criar acesso e entrar' : 'Entrar'}</button>
    </form>`);
  setTimeout(() => { const f = $(setup ? '#lgC' : '#lgU'); if (f) f.focus(); }, 30);
}

async function submitLogin(){
  const u = $('#lgU').value.trim(), p = $('#lgP').value;
  let r;
  try {
    if (!A.configured){
      if (!u) return showLogin('Informe o usuário.');
      if (p.length < 10) return showLogin('A senha precisa ter pelo menos 10 caracteres.');
      if (p !== $('#lgP2').value) return showLogin('As senhas não são iguais.');
      r = await api('/api/auth', 'POST', { action:'setup', user:u, password:p, setupCode:$('#lgC').value.trim() });
    } else {
      r = await api('/api/auth', 'POST', { action:'login', user:u, password:p });
    }
  } catch(e){ return showLogin('Sem conexão. Tente de novo.'); }
  if (!r.ok){ if (r.status === 409 && !A.configured) A.configured = true; return showLogin(r.data.error || 'Não foi possível entrar.'); }
  A.configured = true; A.authed = true; A.creds = { user:u.toLowerCase() };
  afterLogin();
}

async function afterLogin(){
  A.tab = 'home';
  const d = store(DRAFT_KEY);
  A.draft = d && d !== snap() && d !== PUB ? { json:d } : null;
  admRender();
}

/* ---- estrutura do painel ---- */
const TABS = [ ['home','Início','home'], ['products','Produtos','tag'], ['import','Importar','upload'], ['settings','Ajustes','cog'] ];
function admChrome(){
  const d = $('#admDirty'); if (d) d.hidden = !isDirty();
}
function admRender(){
  if (!A.authed) return showLogin();
  const keepY = $('#adm').scrollTop, viewKey = A.edit ? 'edit' : A.tab;
  const body = A.edit ? editorHTML() : A.tab === 'home' ? homeHTML() : A.tab === 'products' ? productsHTML() : A.tab === 'import' ? importHTML() : settingsHTML();
  admShell(`
    <div class="adm-top">
      <h2>${esc(ST().name)}<small>Painel da loja</small></h2>
      <span class="dirty" id="admDirty" ${isDirty() ? '' : 'hidden'}>${ic('alert','')}Rascunho</span>
      <button class="pill" data-adm="exit">${ic('eye')}Ver vitrine</button>
    </div>
    <div id="admMain">${body}</div>
    ${A.edit ? '' : `<nav class="adm-nav" aria-label="Seções do painel">${TABS.map(t => `<button data-adm="tab" data-t="${t[0]}" ${A.tab===t[0]?'aria-current="page"':''}>${ic(t[2])}${t[1]}</button>`).join('')}</nav>`}`);
  // mantém a posição ao atualizar a mesma tela (excluir, confirmar...); volta ao topo só ao trocar de tela
  $('#adm').scrollTop = viewKey === A.viewKey ? keepY : 0; A.viewKey = viewKey;
}
const publishBox = () => isDirty() ? `
  <div class="a-card" style="border-color:var(--accent)">
    <h3>Alterações prontas para publicar</h3>
    <p>Os clientes só veem as mudanças depois que você publicar. Até lá elas ficam salvas como rascunho no banco de dados.</p>
    ${A.readonly ? `<div class="msg warn">Sua conta pode ver, mas não publicar. Peça acesso de editor.</div>` : ''}
    <button class="pri" data-adm="publish" ${A.busy?'disabled':''}>${ic('upload')}${A.busy?'Publicando…':'Publicar na vitrine'}</button>
    <button class="sec-b danger" data-adm="discard">Descartar alterações</button>
  </div>` : '';

function homeHTML(){
  const ps = DB.products;
  const n = s => ps.filter(p => p.status === s).length;
  return `
  ${A.draft ? `<div class="a-card"><h3>Rascunho salvo encontrado</h3><p>Existem alterações não publicadas guardadas no banco de dados.</p><div class="btnrow"><button class="pri" data-adm="draft-yes" style="width:auto">Restaurar rascunho</button><button class="sec-b" data-adm="draft-no">Descartar</button></div></div>` : ''}
  ${publishBox()}
  <div class="a-card">
    <h3>Produtos</h3>
    <div class="stats">
      <div class="stat"><b>${ps.length}</b><span>Cadastrados</span></div>
      <div class="stat"><b>${n('disponivel')}</b><span>Disponíveis</span></div>
      <div class="stat"><b>${n('esgotado')}</b><span>Esgotados</span></div>
      <div class="stat"><b>${n('oculto')}</b><span>Ocultos</span></div>
    </div>
  </div>
  <div class="a-card">
    <h3>Acessos rápidos</h3>
    <div class="quick">
      <button class="qbtn" data-adm="new">${ic('plus2')}Cadastrar produto</button>
      <button class="qbtn" data-adm="tab" data-t="import">${ic('upload')}Importar lista</button>
      <button class="qbtn" data-adm="tab" data-t="settings">${ic('cog')}Ajustes da loja</button>
      <button class="qbtn" data-adm="tab" data-t="products">${ic('tag')}Editar produtos</button>
    </div>
  </div>`;
}

function productsHTML(){
  const q = norm(A.q || '');
  const list = DB.products.filter(p => !q || norm(p.name).includes(q));
  const stLbl = { disponivel:'Disponível', esgotado:'Esgotado', oculto:'Oculto' };
  return `
  ${publishBox()}
  <div class="row" style="margin-bottom:14px">
    <label class="search"><span class="sr">Buscar produto</span>${ic('search')}<input id="admQ" type="search" placeholder="Buscar produto" value="${esc(A.q)}" autocomplete="off"></label>
    <button class="pill" data-adm="new" style="background:var(--ink);color:var(--bg);border-color:var(--ink)">${ic('plus')}Novo</button>
  </div>
  <p class="hint" style="margin:0 0 10px">${list.length} ${list.length===1?'produto':'produtos'}</p>
  ${list.map(p => `
    <div class="prow ${p.status==='oculto'?'off':''}">
      <div class="th">${art(p, p.colors[0])}</div>
      <div style="min-width:0"><b>${esc(p.name)}</b><small>${esc(p.cond)} · ${money(minPrice(p))} · ${stLbl[p.status] || 'Disponível'}${p.badge?' · '+esc(p.badge):''}</small></div>
      <div class="pacts">
        <button data-adm="vis" data-id="${esc(p.id)}" aria-label="${p.status==='oculto'?'Mostrar':'Ocultar'} ${esc(p.name)}">${ic(p.status==='oculto'?'eyeoff':'eye')}</button>
        <button data-adm="edit" data-id="${esc(p.id)}" aria-label="Editar ${esc(p.name)}">${ic('edit')}</button>
        <button data-adm="del" data-id="${esc(p.id)}" aria-label="Excluir ${esc(p.name)}" class="${A.confirmDel===p.id?'danger':''}" ${A.confirmDel===p.id?'style="width:auto;padding:0 12px;border-radius:22px"':''}>${A.confirmDel===p.id?'Confirmar':ic('trash')}</button>
      </div>
    </div>`).join('') || `<div class="empty"><strong>Nenhum produto</strong>Cadastre o primeiro ou importe a lista do fornecedor.</div>`}`;
}

/* ---- editor de produto ---- */
const KINDS = { iphone:[['std','iPhone (2 câmeras)'],['pro','iPhone Pro (3 câmeras)']], watch:[['std','Apple Watch'],['ultra','Apple Watch Ultra']], smart:[['round','Relógio redondo']] };
const OPTL = { iphone:'Armazenamento', watch:'Tamanho da caixa', smart:'Tamanho da caixa' };
function newProduct(){ return { id:'', cat:'iphone', kind:'std', name:'', cond:'Lacrado', warranty:'Garantia Apple de 1 ano', optLabel:'Armazenamento', status:'disponivel', badge:'', notes:'', colors:[{ name:'Preto', hex:'#2b2c30' }], options:[{ label:'128GB', price:0 }] }; }
function sel(path, opts, val){ return `<select class="in" data-p="${path}">${opts.map(o => `<option value="${esc(o[0])}" ${o[0]===val?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`; }
function editorHTML(){
  const E = A.edit.p, w = E.cat !== 'iphone';
  return `
  <div class="row" style="margin-bottom:12px"><button class="pill" data-adm="cancel">${ic('back')}Voltar</button><h3 style="margin:0;font:600 18px var(--font-display)">${A.edit.isNew ? 'Novo produto' : 'Editar produto'}</h3></div>
  ${A.edit.err ? `<div class="msg bad" role="alert" style="margin-bottom:12px">${esc(A.edit.err)}</div>` : ''}
  <div class="a-card">
    <div class="f"><label for="e-name">Nome</label><input class="in" id="e-name" data-p="name" value="${esc(E.name)}" placeholder="iPhone 15 Pro Max"></div>
    <div class="g2">
      <div class="f"><label for="e-cat">Categoria</label>${sel('cat', [['iphone','iPhone'],['watch','Apple Watch'],['smart','Smartwatch']], E.cat).replace('<select','<select id="e-cat"')}</div>
      <div class="f"><label for="e-kind">Desenho provisório</label>${sel('kind', KINDS[E.cat], E.kind).replace('<select','<select id="e-kind"')}</div>
    </div>
    <div class="g2">
      <div class="f"><label for="e-cond">Condição</label>${sel('cond', [['Lacrado','Lacrado'],['Seminovo','Seminovo']], E.cond).replace('<select','<select id="e-cond"')}</div>
      <div class="f"><label for="e-bat">Saúde da bateria (%)</label><input class="in" id="e-bat" data-p="battery" inputmode="numeric" value="${E.battery ? +E.battery : ''}" placeholder="Só seminovos"></div>
    </div>
    <div class="g2">
      <div class="f"><label for="e-st">Situação</label>${sel('status', [['disponivel','Disponível'],['esgotado','Esgotado'],['oculto','Oculto da vitrine']], E.status).replace('<select','<select id="e-st"')}</div>
      <div class="f"><label for="e-bd">Selo no card</label>${sel('badge', [['','Nenhum'],['Novidade','Novidade'],['Mais vendido','Mais vendido']], E.badge || '').replace('<select','<select id="e-bd"')}</div>
    </div>
    <div class="g2">
      <div class="f"><label for="e-w">Garantia</label><input class="in" id="e-w" data-p="warranty" value="${esc(E.warranty)}"></div>
      <div class="f"><label for="e-ol">Nome das opções</label><input class="in" id="e-ol" data-p="optLabel" value="${esc(E.optLabel)}"></div>
    </div>
    <div class="f"><label for="e-nt">Observações (aparecem nos detalhes)</label><textarea class="in" id="e-nt" data-p="notes" placeholder="Estado, acessórios, detalhes de uso...">${esc(E.notes)}</textarea></div>
  </div>
  <div class="a-card">
    <h3>Cores</h3>
    ${E.colors.map((c,i) => `
      <div class="rowx" style="${w?'':'grid-template-columns:minmax(0,1.4fr) 54px 44px'}">
        <input class="in" data-p="colors.${i}.name" value="${esc(c.name)}" placeholder="Nome da cor" aria-label="Nome da cor ${i+1}">
        <input type="color" data-p="colors.${i}.hex" value="${safeHex(c.hex)}" aria-label="Cor ${i+1}">
        ${w ? `<input type="color" data-p="colors.${i}.band" value="${safeHex(c.band || c.hex)}" aria-label="Cor da pulseira ${i+1}" title="Pulseira">` : ''}
        <button class="xbtn" data-adm="delc" data-i="${i}" aria-label="Remover cor ${i+1}">${ic('close')}</button>
      </div>
      <div class="photo-row">
        <span class="ph-th">${safeUrl(c.img) ? `<img src="${esc(c.img)}" alt="">` : ic('box')}</span>
        <label class="sec-b ph-up"><input type="file" accept="image/jpeg,image/png,image/webp" data-up="${i}" hidden>${ic('upload')}${safeUrl(c.img) ? 'Trocar foto' : 'Enviar foto'}</label>
        ${safeUrl(c.img) ? `<button class="sec-b" data-adm="imgall" data-i="${i}" style="height:46px;padding:0 12px;font-size:13px">Usar em todas</button><button class="xbtn" data-adm="delimg" data-i="${i}" aria-label="Remover foto da cor ${i+1}">${ic('close')}</button>` : ''}
      </div>
      <input class="in" data-p="colors.${i}.img" value="${esc(c.img || '')}" placeholder="ou cole o link da foto (https://...)" aria-label="Link da foto da cor ${i+1}" style="margin-top:-2px">`).join('')}
    <button class="sec-b" data-adm="addc">${ic('plus')}Adicionar cor</button>
  </div>
  <div class="a-card">
    <h3>Preços por ${esc(E.optLabel.toLowerCase())}</h3>
    ${E.options.map((o,i) => `
      <div class="rowx opt2">
        <input class="in" data-p="options.${i}.label" value="${esc(o.label)}" placeholder="128GB" aria-label="Opção ${i+1}">
        <input class="in" data-p="options.${i}.price" data-num="1" inputmode="decimal" value="${o.price ? String(o.price).replace('.', ',') : ''}" placeholder="Preço à vista R$" aria-label="Preço da opção ${i+1}">
        <button class="xbtn" data-adm="delo" data-i="${i}" aria-label="Remover opção ${i+1}">${ic('close')}</button>
      </div>`).join('')}
    <button class="sec-b" data-adm="addo">${ic('plus')}Adicionar opção</button>
  </div>
  <div class="btnrow"><button class="sec-b" data-adm="cancel">Cancelar</button><button class="pri" data-adm="saveprod">Salvar produto</button></div>`;
}
function setPath(obj, path, val){
  const k = path.split('.'); let o = obj;
  for (let i = 0; i < k.length - 1; i++) o = o[k[i]];
  o[k[k.length-1]] = val;
}
function saveProduct(){
  const E = A.edit.p, fail = m => { A.edit.err = m; admRender(); };
  E.name = (E.name || '').trim();
  if (!E.name) return fail('Informe o nome do produto.');
  E.colors = E.colors.filter(c => (c.name || '').trim()).map(c => ({ name:c.name.trim(), hex:safeHex(c.hex), ...(E.cat !== 'iphone' && c.band ? { band:safeHex(c.band) } : {}), ...(safeUrl(c.img) ? { img:c.img.trim() } : {}) }));
  E.colors.sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0));   // cores com foto vêm primeiro (viram a imagem principal)
  if (!E.colors.length) return fail('Cadastre pelo menos uma cor.');
  E.options = E.options.filter(o => (o.label || '').trim() || o.price).map(o => ({ label:(o.label || '').trim(), price:Math.round(o.price * 100) / 100 }));
  if (!E.options.length || E.options.some(o => !o.label || !(o.price > 0))) return fail('Cada opção precisa de nome e preço maior que zero.');
  const bat = parseInt(E.battery, 10);
  if (E.cond === 'Seminovo' && E.battery && !(bat >= 1 && bat <= 100)) return fail('A bateria deve ficar entre 1 e 100.');
  if (E.cond === 'Seminovo' && bat) E.battery = bat; else delete E.battery;
  if (!E.badge) delete E.badge;
  E.notes = (E.notes || '').trim(); if (!E.notes) delete E.notes;
  if (A.edit.isNew){
    let id = slug(E.name + (E.cond === 'Seminovo' ? '-seminovo' : '')), k = id, n = 2;
    while (DB.products.some(p => p.id === k)) k = id + '-' + n++;
    E.id = k; DB.products.push(E);
  } else {
    const i = DB.products.findIndex(p => p.id === E.id); if (i >= 0) DB.products[i] = E;
  }
  A.edit = null; A.tab = 'products'; markDirty(); admRender(); toast('Produto salvo. Falta publicar.');
}

/* ---- importar lista do fornecedor ---- */
const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu;
const CE = { '🔴':['Vermelho','#d23b3b'], '🟠':['Laranja','#e8833a'], '🧡':['Laranja','#e8833a'], '🟡':['Amarelo','#f2d04a'], '💛':['Amarelo','#f2d04a'], '🟢':['Verde','#4fae6a'], '💚':['Verde','#4fae6a'], '🔵':['Azul','#3f7fd6'], '💙':['Azul','#3f7fd6'], '🟣':['Roxo','#8a63c9'], '💜':['Roxo','#8a63c9'], '⚫':['Preto','#2b2b2e'], '🖤':['Preto','#2b2b2e'], '⚪':['Branco','#eeeeee'], '🤍':['Branco','#eeeeee'], '🟤':['Marrom','#8a5a3c'], '🩷':['Rosa','#f0a8c0'], '💗':['Rosa','#f0a8c0'], '🩶':['Cinza','#9a9ca3'], '❤':['Vermelho','#d23b3b'] };
const CW = { azul:'#3f7fd6', preto:'#2b2b2e', branco:'#eeeeee', vermelho:'#d23b3b', verde:'#4fae6a', amarelo:'#f2d04a', rosa:'#f0a8c0', roxo:'#8a63c9', laranja:'#e8833a', cinza:'#9a9ca3', dourado:'#d9b86a', prata:'#d9dadc', grafite:'#4a4a4d', titanio:'#a9a59d' };
function colorsOf(line){
  const out = [];
  for (const ch of line){ const k = ch.replace(/️/g, ''); if (CE[k] && !out.some(c => c.name === CE[k][0])) out.push({ name:CE[k][0], hex:CE[k][1] }); }
  for (const w of Object.keys(CW)){ if (new RegExp('\\b' + w + '\\b', 'i').test(norm(line))){ const nm = w[0].toUpperCase() + w.slice(1); if (!out.some(c => norm(c.name) === w)) out.push({ name:nm, hex:CW[w] }); } }
  return out;
}
function priceOf(line){
  let m = line.match(/R\$\s*([\d.,]+)/i) || line.match(/\u{1F4B0}\s*([\d.,]+)/u);
  if (!m){ const t = line.replace(EMOJI_RE, '').trim(); m = t.match(/^([\d]{1,3}(?:\.\d{3})+|\d{3,5})(?:,\d{2})?$/); }
  if (!m) return null;
  const v = parsePrice(m[1].replace(/[.,]$/, '')); return v > 0 ? v : null;
}
function parseSupplier(text){
  const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const startRe = /^(iphone|apple\s*watch|galaxy\s*watch|watch)\b/i;
  const items = [], ignored = []; let cur = null;
  const flush = () => { if (cur){ items.push(cur); cur = null; } };
  for (const raw of lines){
    const clean = raw.replace(EMOJI_RE, ' ').replace(/\s+/g, ' ').trim();
    if (startRe.test(clean)){
      flush();
      const m = clean.match(/(\d{2,4}\s?(?:gb|tb)|\d{2}\s?mm)/i);
      let name = (m ? clean.slice(0, m.index) : clean.replace(/R\$.*$/i, '')).replace(/[\s–—\-:|]+$/, '').trim();
      name = name.replace(/^iphone/i, 'iPhone').replace(/^apple\s*watch/i, 'Apple Watch').replace(/^galaxy\s*watch/i, 'Galaxy Watch').replace(/^watch/i, 'Apple Watch');
      const label = m ? m[1].replace(/\s+/g, '').toUpperCase().replace('MM', 'mm') : 'Único';
      cur = { name, label, cost:priceOf(raw), colors:colorsOf(raw), lines:[raw] };
    } else if (/\d+\s?(gb|tb)\b/i.test(clean) && !cur){ ignored.push(raw); }
    else if (/\d+\s?(gb|tb)\b/i.test(clean) && /R\$|\u{1F4B0}/u.test(raw) && !/cor/i.test(clean)){ flush(); ignored.push(raw); }
    else if (cur){
      cur.lines.push(raw);
      for (const c of colorsOf(raw)) if (!cur.colors.some(x => x.name === c.name)) cur.colors.push(c);
      if (cur.cost == null){ const pv = priceOf(raw); if (pv != null) cur.cost = pv; }
    } else ignored.push(raw);
  }
  flush();
  return { items, ignored };
}
function groupItems(items){
  const map = new Map();
  for (const it of items){
    const k = norm(it.name);
    if (!map.has(k)){
      const cat = /galaxy/i.test(it.name) ? 'smart' : /watch/i.test(it.name) ? 'watch' : 'iphone';
      const kind = cat === 'iphone' ? (/pro/i.test(it.name) ? 'pro' : 'std') : cat === 'watch' ? (/ultra/i.test(it.name) ? 'ultra' : 'std') : 'round';
      map.set(k, { name:it.name, cat, kind, colors:[], options:[], on:true });
    }
    const g = map.get(k);
    for (const c of it.colors) if (!g.colors.some(x => x.name === c.name)) g.colors.push(c);
    if (!g.options.some(o => o.label === it.label)) g.options.push({ label:it.label, cost:it.cost, price:null });
  }
  return [...map.values()].map(g => { if (!g.colors.length) g.colors.push({ name:'Padrão', hex:'#bdbfc5' }); g.options.sort((a,b) => parseInt(a.label) - parseInt(b.label) || a.label.localeCompare(b.label)); return g; });
}
const applyMargin = (cost, m) => cost == null ? null : Math.round(cost * (1 + m / 100) / 10) * 10;
const SAMPLE_LIST = `iPhone 13 Pro – 128GB 🇺🇸\nCores: 🟡🔵⚪\n💰 R$ 2660\n\niPhone 14 – 128GB 🇺🇸\nCores: ⚪⚫🔵🟣\n💰 R$ 1980\n\niPhone 15 Pro – 128GB 🇺🇸\nCores: 🔵⚫⚪\n💰 R$ 3330\n\niPhone 15 Pro – 256GB 🇺🇸\nCores: 🔵⚫⚪\n💰 R$ 3500\n\nApple Watch Series 10 – 46mm\nCores: ⚫⚪\n💰 R$ 2400`;

function importHTML(){
  const I = A.imp || (A.imp = { text:'', margin:10, cond:'Seminovo', groups:null, ignored:[] });
  const rev = I.groups ? `
    <div class="a-card">
      <h3>Revisar antes de importar</h3>
      <p>${I.groups.length} ${I.groups.length===1?'modelo encontrado':'modelos encontrados'}. Ajuste os preços de venda se quiser. Modelos sem preço ficam desmarcados.</p>
      <div>${I.groups.map((g,gi) => `
        <div class="imp-it">
          <input type="checkbox" id="ig${gi}" data-ig="${gi}" ${g.on?'checked':''} aria-label="Importar ${esc(g.name)}">
          <div style="min-width:0"><label for="ig${gi}" class="nm">${esc(g.name)}</label>
            ${g.options.map((o,oi) => `<div class="f" style="margin-top:8px"><label for="ip${gi}-${oi}">${esc(o.label)} · custo ${o.cost!=null?money(o.cost):'sem preço'}</label><input class="in" id="ip${gi}-${oi}" data-ip="${gi}.${oi}" inputmode="decimal" value="${o.price?String(o.price).replace('.', ','):''}" placeholder="Preço de venda R$"></div>`).join('')}
            <div class="chips">${g.colors.map(c => `<span class="chp" style="--c:${safeHex(c.hex)}"><i></i>${esc(c.name)}</span>`).join('')}</div>
          </div>
        </div>`).join('')}</div>
      ${I.ignored.length ? `<div class="msg warn">${I.ignored.length} ${I.ignored.length===1?'linha ignorada':'linhas ignoradas'} por não serem iPhone ou relógio: ${esc(I.ignored.slice(0,3).join(' | '))}${I.ignored.length>3?'…':''}</div>` : ''}
      <button class="pri" data-adm="doimport">${ic('check')}Importar selecionados</button>
    </div>` : '';
  return `
  ${publishBox()}
  <div class="a-card">
    <h3>Importar lista do fornecedor</h3>
    <p>Cole a lista recebida no WhatsApp. O painel reconhece modelo, armazenamento, cores e preço de custo, e soma a sua margem.</p>
    <div class="f"><label for="imT">Lista de produtos</label><textarea class="in" id="imT" placeholder="iPhone 15 Pro – 256GB&#10;Cores: 🔵⚫⚪&#10;💰 R$ 3500" style="min-height:170px">${esc(I.text)}</textarea></div>
    <div class="g2">
      <div class="f"><label for="imM">Margem sobre o custo (%)</label><input class="in" id="imM" inputmode="decimal" value="${esc(String(I.margin).replace('.', ','))}"></div>
      <div class="f"><label for="imC">Condição</label><select class="in" id="imC"><option ${I.cond==='Lacrado'?'selected':''}>Lacrado</option><option ${I.cond==='Seminovo'?'selected':''}>Seminovo</option></select></div>
    </div>
    <div class="btnrow"><button class="sec-b" data-adm="sample">Usar lista de exemplo</button><button class="pri" data-adm="analyze" style="width:auto">Analisar lista</button></div>
  </div>
  ${rev}`;
}
function doImport(){
  const I = A.imp; let added = 0, updated = 0;
  for (const g of I.groups){
    if (!g.on) continue;
    const opts = g.options.filter(o => o.price > 0).map(o => ({ label:o.label, price:o.price }));
    if (!opts.length) continue;
    const ex = DB.products.find(p => norm(p.name) === norm(g.name) && p.cond === I.cond);
    if (ex){
      for (const o of opts){ const j = ex.options.findIndex(x => x.label === o.label); if (j >= 0) ex.options[j].price = o.price; else ex.options.push(o); }
      for (const c of g.colors) if (!ex.colors.some(x => norm(x.name) === norm(c.name))) ex.colors.push({ name:c.name, hex:c.hex });
      updated++;
    } else {
      let id = slug(g.name + (I.cond === 'Seminovo' ? '-seminovo' : '')), k = id, n = 2;
      while (DB.products.some(p => p.id === k)) k = id + '-' + n++;
      const w = g.cat === 'smart' ? 'Garantia de 1 ano' : I.cond === 'Lacrado' ? 'Garantia Apple de 1 ano' : 'Garantia da loja de 90 dias';
      DB.products.push({ id:k, cat:g.cat, kind:g.kind, name:g.name, cond:I.cond, warranty:w, optLabel:OPTL[g.cat], status:'disponivel', badge:'', colors:g.colors.map(c => ({ name:c.name, hex:c.hex })), options:opts });
      added++;
    }
  }
  A.imp = null; A.tab = 'products'; markDirty(); admRender();
  toast(`${added} novos e ${updated} atualizados. Falta publicar.`);
}

/* ---- ajustes ---- */
function settingsHTML(){
  const s = ST(), AC = ['#1e9bff', '#ff6a13', '#25b865', '#e0323c', '#8a5cf5', '#111216'];
  const F = (id, label, key, extra = '') => `<div class="f"><label for="${id}">${label}</label><input class="in" id="${id}" data-s="${key}" value="${esc(s[key])}" ${extra}></div>`;
  return `
  ${publishBox()}
  <div class="a-card"><h3>Dados da loja</h3>
    ${F('s-name', 'Nome da loja', 'name')}${F('s-tag', 'Frase de apresentação', 'tagline')}
    ${F('s-addr', 'Endereço (rua e número, bairro)', 'address')}${F('s-city', 'Cidade e estado', 'city')}
    <div class="g2">${F('s-wa', 'WhatsApp (só números com DDI e DDD)', 'whatsapp', 'inputmode="numeric"')}${F('s-ig', 'Instagram (sem @)', 'instagram')}</div>
  </div>
  <div class="a-card"><h3>Cor de destaque</h3>
    <div class="acc" role="group" aria-label="Cor de destaque">${AC.map(c => `<button style="--c:${c}" data-adm="accent" data-c="${c}" aria-pressed="${s.accent===c}" aria-label="Cor ${c}"></button>`).join('')}</div>
  </div>
  <div class="a-card"><h3>Horário de atendimento</h3>
    ${s.hours.map((h,i) => `<div class="f"><span class="lb">${esc(h.label)}</span><div class="g2"><input class="in" type="time" data-h="${i}.open" value="${esc(h.open||'')}" aria-label="${esc(h.label)}: abre"><input class="in" type="time" data-h="${i}.close" value="${esc(h.close||'')}" aria-label="${esc(h.label)}: fecha"></div></div>`).join('')}
    <p class="hint">Deixe os dois campos vazios para marcar como fechado.</p>
    <div class="f"><label for="s-hol">Datas de feriado (uma por linha, AAAA-MM-DD)</label><textarea class="in" id="s-hol" data-sl="holidays" style="min-height:140px">${esc((s.holidays||[]).join('\n'))}</textarea><span class="hint">Nesses dias vale o horário de feriados.</span></div>
  </div>
  <div class="a-card"><h3>Assistência técnica</h3>
    <div class="f"><label for="s-svc">Serviços (um por linha)</label><textarea class="in" id="s-svc" data-sl="services">${esc((s.services||[]).join('\n'))}</textarea></div>
    <div class="f"><label for="s-why">Diferenciais (um por linha, no formato Título | descrição)</label><textarea class="in" id="s-why" data-sl="why">${esc((s.why||[]).map(w => w.t + ' | ' + w.d).join('\n'))}</textarea></div>
  </div>
  <div class="a-card"><h3>Taxas do cartão por parcela (%)</h3>
    <p>Valor que a maquininha cobra em cada número de parcelas. O simulador soma essa taxa ao preço à vista.</p>
    <div class="g3">${s.fees.map((f,i) => `<div class="f"><label for="fee${i}">${i+1}x</label><input class="in" id="fee${i}" data-fee="${i}" inputmode="decimal" value="${String(f).replace('.', ',')}"></div>`).join('')}</div>
  </div>
  <div class="a-card"><h3>Acesso ao painel</h3>
    <p>Usuário atual: <b>${esc(A.creds ? A.creds.user : '')}</b></p>
    <div id="pwMsg"></div>
    <div class="f"><label for="pw-u">Novo usuário (opcional)</label><input class="in" id="pw-u" autocomplete="username" placeholder="${esc(A.creds ? A.creds.user : '')}"></div>
    <div class="f"><label for="pw-c">Senha atual</label><input class="in" id="pw-c" type="password" autocomplete="current-password"></div>
    <div class="f"><label for="pw-n">Nova senha (mínimo 8 caracteres)</label><input class="in" id="pw-n" type="password" autocomplete="new-password"></div>
    <button class="sec-b" data-adm="pw">Salvar novo acesso</button>
    <button class="sec-b danger" data-adm="logout">${ic('logout')}Sair do painel</button>
  </div>`;
}

/* ---- publicar ---- */
async function publishNow(){
  A.busy = true; admRender();
  let r = null;
  try { r = await api('/api/catalog', 'PUT', JSON.parse(snap())); } catch(_){}
  A.busy = false;
  if (r && r.ok){ PUB = snap(); clearDraft(); toast('Publicado. A vitrine foi atualizada.'); return admRender(); }
  if (r && r.status === 401){ A.authed = false; return showLogin('Sua sessão expirou. Entre de novo.'); }
  toast('Não consegui publicar. Tente de novo.'); admRender();
}

/* ---- atualização automática do catálogo (clientes veem mudanças sem recarregar) ---- */
let refreshing = false;
async function refreshCatalog(){
  if (refreshing || A.on || (A.authed && isDirty()) || document.hidden) return;
  refreshing = true;
  try {
    const r = await fetch('/api/catalog', { cache:'no-store' });
    if (!r.ok) return;
    const j = normalizeCatalog(await r.json());
    if (!j || !Array.isArray(j.products) || !j.settings) return;
    if (JSON.stringify({ settings:j.settings, products:j.products }) === PUB) return;
    DB.settings = j.settings; DB.products = j.products; PUB = snap();
    renderStore(); renderCats(); render();
  } catch(_){} finally { refreshing = false; }
}

/* ---- envio de fotos pelo painel ---- */
async function shrinkImage(file, max = 1100){
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h);
  return await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.88));
}
async function onPhotoPick(e){
  const inp = e.target;
  if (!inp || !inp.dataset || inp.dataset.up === undefined || !A.edit) return;
  const i = +inp.dataset.up, file = inp.files && inp.files[0];
  if (!file) return;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast('Use uma imagem JPG, PNG ou WebP.');
  toast('Enviando foto…');
  try {
    const blob = await shrinkImage(file);
    const r = await fetch('/api/upload', { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'image/jpeg', 'X-Requested-With':'costacell' }, body: blob });
    let d = {}; try { d = await r.json(); } catch(_){}
    if (r.status === 401){ A.authed = false; return showLogin('Sua sessão expirou. Entre de novo.'); }
    if (!r.ok || !d.url) return toast(d.error || 'Não consegui enviar a foto.');
    A.edit.p.colors[i].img = d.url; admRender(); toast('Foto enviada. Salve o produto e publique.');
  } catch(_){ toast('Não consegui enviar a foto.'); }
}


/* ---- eventos do painel ---- */
function bindAdmin(){
  const adm = $('#adm');
  adm.addEventListener('change', onPhotoPick);
  adm.addEventListener('submit', e => { if (e.target.id === 'loginForm'){ e.preventDefault(); submitLogin(); } });
  adm.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'admQ'){ A.q = t.value; const pos = t.selectionStart; $('#admMain').innerHTML = productsHTML(); const n = $('#admQ'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.dataset.p && A.edit && t.tagName !== 'SELECT'){
      let v = t.value; if (t.dataset.num) v = parsePrice(v) || 0;
      setPath(A.edit.p, t.dataset.p, v);
    }
    if (t.id === 'imT' && A.imp) A.imp.text = t.value;
  });
  adm.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.p && A.edit && t.tagName === 'SELECT'){
      const E = A.edit.p; setPath(E, t.dataset.p, t.value);
      if (t.dataset.p === 'cat'){ E.kind = KINDS[E.cat][0][0]; E.optLabel = OPTL[E.cat]; if (E.cat === 'smart') E.warranty = 'Garantia de 1 ano'; }
      if (t.dataset.p === 'cond'){ E.warranty = E.cond === 'Seminovo' ? 'Garantia da loja de 90 dias' : (E.cat === 'smart' ? 'Garantia de 1 ano' : 'Garantia Apple de 1 ano'); }
      admRender(); return;
    }
    if (t.dataset.s){ ST()[t.dataset.s] = t.value.trim(); if (t.dataset.s === 'whatsapp') ST().whatsapp = t.value.replace(/\D/g, ''); if (t.dataset.s === 'instagram') ST().instagram = t.value.replace(/^@/, ''); markDirty(); }
    else if (t.dataset.sb){ ST()[t.dataset.sb] = t.checked; markDirty(); }
    else if (t.dataset.h){ const [i, k] = t.dataset.h.split('.'); ST().hours[+i][k] = t.value; markDirty(); }
    else if (t.dataset.fee){ const v = parsePrice(t.value); if (v >= 0 && v < 60){ ST().fees[+t.dataset.fee] = Math.round(v * 100) / 100; markDirty(); } else toast('Taxa inválida.'); }
    else if (t.dataset.sl){
      const lines = t.value.split('\n').map(x => x.trim()).filter(Boolean), k = t.dataset.sl;
      if (k === 'why') ST().why = lines.map(l => { const [a, ...r] = l.split('|'); return { t:a.trim(), d:r.join('|').trim() }; }).filter(w => w.t);
      else if (k === 'holidays') ST().holidays = lines.filter(l => /^\d{4}-\d{2}-\d{2}$/.test(l));
      else ST()[k] = lines;
      markDirty();
    }
    else if (t.dataset.ig != null){ A.imp.groups[+t.dataset.ig].on = t.checked; }
    else if (t.dataset.ip){ const [g, o] = t.dataset.ip.split('.').map(Number); const v = parsePrice(t.value); A.imp.groups[g].options[o].price = v > 0 ? v : null; }
    else if (t.id === 'imM'){ A.imp.margin = parsePrice(t.value) || 0; }
    else if (t.id === 'imC'){ A.imp.cond = t.value; }
  });
  adm.addEventListener('click', async e => {
    const b = e.target.closest('[data-adm]'); if (!b) return;
    const a = b.dataset.adm, id = b.dataset.id;
    if (a === 'exit'){ closeAdmin(); }
    else if (a === 'tab'){ A.tab = b.dataset.t; A.edit = null; A.confirmDel = null; admRender(); }
    else if (a === 'new'){ A.edit = { p:newProduct(), isNew:true }; admRender(); }
    else if (a === 'edit'){ A.edit = { p:JSON.parse(JSON.stringify(DB.products.find(p => p.id === id))) }; admRender(); }
    else if (a === 'cancel'){ A.edit = null; admRender(); }
    else if (a === 'saveprod'){ saveProduct(); }
    else if (a === 'addc'){ A.edit.p.colors.push({ name:'', hex:'#bdbfc5' }); admRender(); }
    else if (a === 'delimg'){ delete A.edit.p.colors[+b.dataset.i].img; admRender(); }
    else if (a === 'imgall'){ const u = A.edit.p.colors[+b.dataset.i].img; A.edit.p.colors.forEach(k => { if (!k.img) k.img = u; }); admRender(); toast('Foto aplicada às outras cores.'); }
    else if (a === 'delc'){ if (A.edit.p.colors.length > 1){ A.edit.p.colors.splice(+b.dataset.i, 1); admRender(); } }
    else if (a === 'addo'){ A.edit.p.options.push({ label:'', price:0 }); admRender(); }
    else if (a === 'delo'){ if (A.edit.p.options.length > 1){ A.edit.p.options.splice(+b.dataset.i, 1); admRender(); } }
    else if (a === 'vis'){ const p = DB.products.find(x => x.id === id); p.status = p.status === 'oculto' ? 'disponivel' : 'oculto'; markDirty(); admRender(); }
    else if (a === 'del'){
      if (A.confirmDel === id){ DB.products = DB.products.filter(p => p.id !== id); A.confirmDel = null; markDirty(); admRender(); toast('Produto excluído. Falta publicar.'); }
      else { A.confirmDel = id; admRender(); setTimeout(() => { if (A.confirmDel === id){ A.confirmDel = null; if (A.on && !A.edit && A.tab === 'products') admRender(); } }, 4000); }
    }
    else if (a === 'sample'){ A.imp = A.imp || { text:'', margin:10, cond:'Seminovo', groups:null, ignored:[] }; A.imp.text = SAMPLE_LIST; admRender(); }
    else if (a === 'analyze'){
      const I = A.imp; I.text = $('#imT').value; I.margin = parsePrice($('#imM').value) || 0; I.cond = $('#imC').value;
      const r = parseSupplier(I.text);
      if (!r.items.length){ I.groups = null; admRender(); return toast('Não encontrei iPhone ou relógio na lista.'); }
      I.groups = groupItems(r.items).map(g => { g.options.forEach(o => o.price = applyMargin(o.cost, I.margin)); g.on = g.options.some(o => o.price > 0); return g; });
      I.ignored = r.ignored; admRender();
    }
    else if (a === 'doimport'){ doImport(); }
    else if (a === 'accent'){ ST().accent = b.dataset.c; markDirty(); admRender(); }
    else if (a === 'publish'){ publishNow(); }
    else if (a === 'discard'){ DB.settings = JSON.parse(PUB).settings; DB.products = JSON.parse(PUB).products; clearDraft(); markDirty(); admRender(); toast('Alterações descartadas.'); }
    else if (a === 'draft-yes'){ try { const d = JSON.parse(A.draft.json); DB.settings = d.settings; DB.products = d.products; } catch(_){} A.draft = null; markDirty(); admRender(); toast('Rascunho restaurado.'); }
    else if (a === 'draft-no'){ A.draft = null; clearDraft(); admRender(); }
    else if (a === 'logout'){ try { await api('/api/auth', 'POST', { action:'logout', user:'x', password:'x' }); } catch(_){} A.authed = false; closeAdmin(); toast('Você saiu do painel.'); }
    else if (a === 'pw'){
      const nu = $('#pw-u').value.trim() || A.creds.user, cur = $('#pw-c').value, np = $('#pw-n').value, m = $('#pwMsg');
      const say = (c, t) => { m.innerHTML = `<div class="msg ${c}" role="alert">${esc(t)}</div>`; };
      if (!cur) return say('bad', 'Informe a senha atual.');
      if (np && np.length < 10) return say('bad', 'A nova senha precisa ter pelo menos 10 caracteres.');
      try {
        const r = await api('/api/auth', 'POST', { action:'change', user:nu, current:cur, password:np || cur });
        if (!r.ok) return say('bad', r.data.error || 'Não consegui salvar.');
        A.creds = { user:nu.toLowerCase() }; say('ok', 'Acesso atualizado.'); $('#pw-c').value = ''; $('#pw-n').value = '';
      } catch(_){ say('bad', 'Não consegui salvar. Tente de novo.'); }
    }
  });
}
function closeAdmin(){
  A.on = false; $('#adm').hidden = true; document.body.classList.remove('lock');
  try { history.replaceState(null, '', location.pathname + location.search); } catch(e){}
}
/* ============ EVENTOS DA VITRINE ============ */
function renderCats(){
  $('#cats').innerHTML = CATS.map(c => {
    const withPhoto = shown().find(x => x.cat === c.id && x.colors.some(k => safeUrl(k.img)));
    const p = withPhoto || shown().find(x => x.cat === c.id); if (!p) return '';
    const col = p.colors.find(k => safeUrl(k.img)) || p.colors[0];
    return `<button class="cat" data-cat="${c.id}" aria-pressed="${S.cat===c.id}"><span class="bub">${art(p, col)}</span>${c.label}</button>`;
  }).join('');
}
function bindStore(){
  $('#grid').addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    const step = e.target.closest('[data-step]');
    if (step){ const sc = card.querySelector('[data-scroller]'); return goSlide(card, Math.round(sc.scrollLeft / sc.clientWidth) + Number(step.dataset.step)); }
    const dot = e.target.closest('[data-dot]'); if (dot) return goSlide(card, Number(dot.dataset.dot));
    const open = e.target.closest('[data-open]');
    if (open || e.target.closest('.slide')){
      const sc = card.querySelector('[data-scroller]');
      openProduct(card.dataset.id, Math.round(sc.scrollLeft / sc.clientWidth), 0, open || card.querySelector('[data-open]'));
    }
  });
  $('#sheetBody').addEventListener('click', e => {
    const c = e.target.closest('[data-c]'), o = e.target.closest('[data-o]');
    if (c){ D.ci = +c.dataset.c; D.key = c.dataset.k; renderDetail(); }
    else if (o){ D.oi = +o.dataset.o; D.key = o.dataset.k; renderDetail(); }
    else if (e.target.closest('[data-sim]')) openSim();
  });
  $('#sheetBody').addEventListener('change', e => { const t = e.target.closest('[data-pay]'); if (t){ D.pay = +t.value || 0; D.key = 'pay'; renderDetail(); } });
  $('#ov').addEventListener('click', e => { if (e.target.id === 'ov' || e.target.closest('[data-close]')) closeProduct(); });
  $('#simOv').addEventListener('click', e => { if (e.target.id === 'simOv' || e.target.closest('[data-close-sim]')) closeSim(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#simOv').hidden) closeSim(); else if (!$('#ov').hidden) closeProduct();
  });
  $('#q').addEventListener('input', e => { S.q = e.target.value.trim(); render(); });
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; render(); });
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('[data-cond]'); if (!b) return;
    S.cond = b.dataset.cond;
    document.querySelectorAll('#filters [data-cond]').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  const setView = v => { S.view = v; store('vitrine-view', v); $('#vGrid').setAttribute('aria-pressed', v === 'grid'); $('#vList').setAttribute('aria-pressed', v === 'list'); render(); };
  $('#vGrid').onclick = () => setView('grid'); $('#vList').onclick = () => setView('list');
  $('#cats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    S.cat = S.cat === b.dataset.cat ? null : b.dataset.cat;
    document.querySelectorAll('#cats .cat').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === S.cat));
    render();
  });
  $('#themeBtn').onclick = () => { const next = applyTheme() ? 'light' : 'dark'; applyTheme(next); store('vitrine-theme', next); };
  $('#shareBtn').onclick = shareLink;
  $('#installBtn').onclick = openInstall;
  if ($('#admLink')) $('#admLink').addEventListener('click', e => { e.preventDefault(); try { history.replaceState(null, '', '#admin'); } catch(_){} openAdmin(); });
  addEventListener('hashchange', () => {
    if (location.hash === '#admin'){ if (!A.on) openAdmin(); }
    else if (/^#p-/.test(location.hash)) fromHash();
    else if (!location.hash){ closeProduct(); }
  });
  if (store('vitrine-view') === 'list'){ S.view = 'list'; $('#vGrid').setAttribute('aria-pressed','false'); $('#vList').setAttribute('aria-pressed','true'); }
}
function fromHash(){
  const m = location.hash.match(/^#p-([a-z0-9-]+)$/);
  if (m && shown().some(p => p.id === m[1])) openProduct(m[1]);
}

/* ============ INICIAR ============ */
(function init(){
  const sh = document.getElementById('shell');
  if (sh) sh.parentNode.insertBefore(sh.content.cloneNode(true), sh);
  $('#searchIc').innerHTML = ic('search'); $('#sortIc').innerHTML = ic('down');
  $('#shareBtn').innerHTML = ic('share');
  $('#vGrid').innerHTML = ic('grid'); $('#vList').innerHTML = ic('list');
  document.querySelectorAll('.close').forEach(b => b.innerHTML = ic('close'));
  const th = store('vitrine-theme'); if (th === 'dark' || th === 'light') applyTheme(th); else applyTheme();
  bindStore(); bindAdmin();
  renderStore(); renderCats(); render();
  setInterval(renderStore, 60000);
  setInterval(refreshCatalog, 15000);
  document.addEventListener('visibilitychange', refreshCatalog); addEventListener('focus', refreshCatalog);
  if (location.hash === '#admin') openAdmin(); else fromHash();
})();
