import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const SITE = 'https://propertyhub.dpdns.org';
const DIST = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);
const REPORT = { at: new Date().toISOString(), site: SITE, listings: 0, brokers: 0, pages: [], warnings: [], errors: [] };

if (typeof fetch !== 'function') {
  console.error('✖ Node 18+ required (global fetch missing). Set node-version: 20 in your workflow.');
  process.exit(1);
}
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('✖ dist/index.html not found. Run `vite build` before this script.');
  process.exit(1);
}

const sb = createClient(
  'https://ubkgovgoifgpazkapaxi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A'
);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n) || 0;
const money = n => { const v = Number(n); return isFinite(v) && v > 0 ? v.toLocaleString('en-US') + ' UGX' : 'Price on request'; };
const label = t => t === 'rental' ? 'for rent' : t === 'guesthouse' ? 'guesthouse' : 'for sale';
const Label = t => t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale';
const locality = a => String(a || 'Uganda').split(',')[0].trim() || 'Uganda';
const photos = p => (Array.isArray(p.media_urls) ? p.media_urls : p.media_urls ? [p.media_urls] : [])
  .filter(u => typeof u === 'string' && /^https?:\/\//.test(u));
const trusted = b => b && num(b.average_rating) >= 4 && num(b.review_count) >= 10 && num(b.lead_score) >= 20;

function rank(p, b) {
  let s = 0;
  if (p.verification_status === 'approved') s += 100;
  else if (p.verification_status === 'pending') s += 30;
  else if (p.verification_status === 'rejected') s -= 50;
  if (b) {
    s += num(b.average_rating) * 10 + Math.min(num(b.review_count), 50) * 0.5 + num(b.lead_score) / 2;
    if (trusted(b)) s += 25;
  }
  const d = (Date.now() - new Date(p.created_at || 0).getTime()) / 864e5;
  if (d < 7) s += 10; else if (d < 30) s += 5;
  return s;
}

/* ── assets from the built shell, forced to absolute paths ── */
const shell = readFileSync(join(DIST, 'index.html'), 'utf8');
const shellHead = shell.slice(0, shell.indexOf('</head>'));
const rawAssets = shellHead.match(/<script[^>]*type="module"[^>]*><\/script>|<link[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g) || [];
const assets = rawAssets
  .map(t => t.replace(/(src|href)="\.\/assets\//g, '$1="/assets/').replace(/(src|href)="assets\//g, '$1="/assets/'))
  .join('\n  ');
if (!rawAssets.length) REPORT.warnings.push('No module/stylesheet assets found in dist/index.html — pages will render without the app bundle.');

const ROUTE_FIX = `<script>(function(){try{var p=new URLSearchParams(location.search).get('p');if(p){var d=decodeURIComponent(p);if(d.charAt(0)!=='/')d='/'+d;history.replaceState(null,'',d);}}catch(e){}})();</script>`;

const CSS = `
.ssr{max-width:1200px;margin:0 auto;padding:26px 18px 60px;font-family:Inter,system-ui,-apple-system,sans-serif;color:#1e293b}
.ssr a{color:#4338ca;text-decoration:none}.ssr a:hover{text-decoration:underline}
.ssr .crumb{font-size:13px;color:#64748b;margin-bottom:14px}
.ssr h1{font-size:32px;line-height:1.18;font-weight:800;letter-spacing:-.5px;margin:0 0 8px}
.ssr h2{font-size:20px;font-weight:800;margin:30px 0 12px}
.ssr .lede{font-size:16px;color:#475569;max-width:760px;margin:0 0 18px}
.ssr .price{font-size:30px;font-weight:800;color:#4338ca;margin:10px 0 2px}
.ssr .pill{display:inline-block;background:#eef2ff;color:#3730a3;font-size:12px;font-weight:800;padding:4px 11px;border-radius:99px;margin:0 6px 6px 0}
.ssr .pill.ok{background:#d1fae5;color:#065f46}.ssr .pill.warn{background:#fef3c7;color:#92400e}
.ssr .grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));margin-top:14px}
.ssr .card{border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff}
.ssr .card img{width:100%;height:190px;object-fit:cover;display:block;background:#eef2ff}
.ssr .card .b{padding:14px}
.ssr .card h3{margin:0 0 4px;font-size:16px;font-weight:700}
.ssr .card .p{color:#4338ca;font-weight:800}
.ssr .card .a{color:#64748b;font-size:13px;margin-top:3px}
.ssr .gal{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
.ssr .gal img{width:100%;height:180px;object-fit:cover;border-radius:12px;background:#eef2ff}
.ssr .safe{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:16px;margin-top:24px}
.ssr .safe ol{margin:8px 0 0 20px}.ssr .safe li{margin-bottom:5px;font-size:14px;color:#065f46}
.ssr ul.links{list-style:none;padding:0;display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));font-size:14px}
.ssr .boot{margin-top:34px;font-size:13px;color:#94a3b8}
`.trim();

function page(o) {
  const schemas = (o.schemas || []).map(s => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${esc(o.title)}</title>`,
    `  <meta name="description" content="${esc(o.desc)}" />`,
    `  <link rel="canonical" href="${o.canonical}" />`,
    '  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    '  <meta name="geo.region" content="UG" />',
    '  <meta name="geo.placename" content="Kampala" />',
    '  <meta name="theme-color" content="#4f46e5" />',
    '  <meta property="og:type" content="website" />',
    '  <meta property="og:site_name" content="Property Hub Uganda" />',
    `  <meta property="og:title" content="${esc(o.title)}" />`,
    `  <meta property="og:description" content="${esc(o.desc)}" />`,
    `  <meta property="og:url" content="${o.canonical}" />`,
    '  <meta property="og:locale" content="en_UG" />',
    `  <meta property="og:image" content="${SITE}/og-cover.png" />`,
    '  <meta property="og:image:width" content="1200" />',
    '  <meta property="og:image:height" content="630" />',
    '  <meta name="twitter:card" content="summary_large_image" />',
    `  <meta name="twitter:title" content="${esc(o.title)}" />`,
    `  <meta name="twitter:description" content="${esc(o.desc)}" />`,
    `  <meta name="twitter:image" content="${SITE}/og-cover.png" />`,
    `  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏠</text></svg>" />`,
    '  <link rel="manifest" href="/manifest.json" />',
    '  <meta name="mobile-web-app-capable" content="yes" />',
    '  <meta name="apple-mobile-web-app-capable" content="yes" />',
    '  <meta name="apple-mobile-web-app-title" content="Property Hub" />',
    '  <link rel="apple-touch-icon" href="/og-cover.png" />',
    `  <link rel="preconnect" href="https://ubkgovgoifgpazkapaxi.supabase.co" crossorigin />`,
    '  ' + ROUTE_FIX,
    '  ' + assets,
    `  <style>${CSS}</style>`,
    schemas,
    '</head>',
    '<body>',
    `  <div id="root">${o.body}</div>`,
    `  <script type="module">if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{}));</script>`,
    '</body>',
    '</html>'
  ].filter(Boolean).join('\n');
}

const crumbs = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] }))
});

function card(p, b) {
  const img = photos(p)[0], loc = locality(p.address);
  const alt = `${p.title} ${label(p.property_type)} in ${loc}, Uganda — ${money(p.price_amount)}`;
  return `<article class="card">
    ${img ? `<img src="${esc(img)}" alt="${esc(alt)}" width="600" height="450" loading="lazy" />` : ''}
    <div class="b">
      <h3><a href="/property/${encodeURIComponent(p.id)}">${esc(p.title)}</a></h3>
      <div class="p">${money(p.price_amount)}${p.property_type === 'rental' ? ' / month' : ''}</div>
      <div class="a">${esc(p.address)} · ${Label(p.property_type)}${p.verification_status === 'approved' ? ' · Verified' : ''}</div>
      ${b ? `<div class="a"><a href="/broker/${encodeURIComponent(b.id)}">${esc(b.business_name || 'Broker')}</a>${num(b.review_count) ? ` · ${num(b.average_rating).toFixed(1)}★ (${num(b.review_count)})` : ''}</div>` : ''}
    </div>
  </article>`;
}

const SAFE = `<div class="safe"><strong>Before you pay anything</strong>
<ol><li>View the property in person, in daylight.</li><li>Meet the landlord or broker at the property itself.</li>
<li>Test the water, the meter and the locks yourself.</li><li>Only pay after a written agreement is signed.</li></ol></div>`;

const GUIDES = [
  ['/guides/single-rooms-near-makerere/', 'Single rooms near Makerere University'],
  ['/guides/hostels-near-mulago/', 'Hostels near Mulago Hospital'],
  ['/guides/cheap-rooms-kikoni/', 'Cheap rooms for rent in Kikoni'],
  ['/guides/rooms-wandegeya/', 'Rooms for rent in Wandegeya'],
  ['/guides/student-hostels-katanga/', 'Student hostels in Katanga'],
  ['/guides/apartments-naalya/', '2 bedroom apartments in Naalya'],
  ['/guides/apartments-ntinda/', 'Apartments for rent in Ntinda'],
  ['/guides/rentals-bukoto/', 'Houses and apartments in Bukoto'],
  ['/guides/bungalows-kisaasi/', 'Bungalows for sale in Kisaasi'],
  ['/guides/guesthouses-entebbe-airport/', 'Guesthouses near Entebbe Airport']
];

/* ── dependency-free 1200×630 PNG ── */
const FONT = {
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[31,2,4,2,1,17,14],
  '4':[2,6,10,18,31,2,2],'5':[31,16,30,1,1,17,14],'6':[6,8,16,30,17,17,14],'7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,2,12],
  ' ':[0,0,0,0,0,0,0],'&':[12,18,20,8,21,18,13],'.':[0,0,0,0,0,12,12],'-':[0,0,0,31,0,0,0]
};
function crc32(buf) {
  const table = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function ogPng(count) {
  const W = 1200, H = 630, px = Buffer.alloc(W * H * 3);
  const put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2]; };
  const mix = (a, b, t) => [0,1,2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
  const C1 = [30,27,75], C2 = [79,70,229], C3 = [14,165,233];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = x / W * 0.62 + y / H * 0.38;
    put(x, y, t < 0.55 ? mix(C1, C2, t / 0.55) : mix(C2, C3, (t - 0.55) / 0.45));
  }
  [[60,330,92],[176,250,112],[312,382,80],[416,292,120],[560,352,96],[684,214,132],[840,330,100],[966,392,86],[1076,272,116]]
    .forEach(([x, y, w]) => { for (let yy = y; yy < H; yy++) for (let xx = x; xx < x + w; xx++) {
      const i = (yy * W + xx) * 3;
      px[i] = Math.round(px[i] * .72 + 25); px[i+1] = Math.round(px[i+1] * .72 + 25); px[i+2] = Math.round(px[i+2] * .72 + 30);
    }});
  const rect = (x, y, w, h, c) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(xx, yy, c); };
  const text = (str, x, y, s, c) => { let cx = x;
    for (const ch of str.toUpperCase()) { const g = FONT[ch] || FONT[' '];
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g[r] & (1 << (4 - b))) rect(cx + b*s, y + r*s, s, s, c);
      cx += 6*s; } };
  const WHITE = [255,255,255], PALE = [199,210,254], DARK = [12,18,34];
  text('PROPERTY HUB UGANDA', 72, 74, 4, PALE);
  text('HOUSES FOR RENT', 72, 148, 9, WHITE);
  text('APARTMENTS & LAND', 72, 226, 9, WHITE);
  text('KAMPALA - WAKISO - ENTEBBE', 72, 320, 4, PALE);
  const badge = (x, l, bg) => { rect(x, 392, l.length*24 + 34, 60, bg); text(l, x + 18, 410, 4, DARK); };
  badge(72, 'VERIFIED', [16,185,129]); badge(300, 'TRUSTED', [245,158,11]); badge(516, 'NO SCAMS', [255,255,255]);
  text(count > 0 ? count + ' LIVE LISTINGS' : 'VERIFIED BROKERS DIRECT', 72, 494, 5, WHITE);
  text('PROPERTYHUB.DPDNS.ORG', 72, 556, 3, PALE);
  const raw = Buffer.alloc(H * (W * 3 + 1));
  for (let y = 0; y < H; y++) { raw[y * (W*3+1)] = 0; px.copy(raw, y * (W*3+1) + 1, y*W*3, (y+1)*W*3); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))
  ]);
}

/* ── data (select * so a missing column can never zero the result) ── */
const pr = await sb.from('properties').select('*')
  .or('is_paused.is.null,is_paused.eq.false')
  .order('created_at', { ascending: false }).limit(2000);

if (pr.error) {
  console.error('\n✖ Could not read properties:', pr.error.message);
  console.error('  Gate 2/3/4 is still broken. Fix that before Gate 5 can produce pages.\n');
  REPORT.errors.push('properties: ' + pr.error.message);
  writeFileSync(join(DIST, '_prerender-report.json'), JSON.stringify(REPORT, null, 2));
  process.exit(1);
}

const raw = pr.data || [];
const ownerIds = [...new Set(raw.map(p => p.owner_id).filter(Boolean))];
let brokers = {};
if (ownerIds.length) {
  const br = await sb.from('profiles').select('*').in('id', ownerIds);
  if (br.error) REPORT.warnings.push('profiles: ' + br.error.message);
  (br.data || []).forEach(b => { brokers[b.id] = b; });
}
const props = raw.map(p => ({ ...p, broker: brokers[p.owner_id] || null }))
  .sort((a, b) => rank(b, b.broker) - rank(a, a.broker));

REPORT.listings = props.length;
REPORT.brokers = Object.keys(brokers).length;

function write(rel, html) {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  REPORT.pages.push(rel);
}

/* homepage: real listings inside #root */
const top = props.slice(0, 12);
const homeBody = `<div class="ssr">
  <h1>Houses for rent, apartments and land for sale in Uganda</h1>
  <p class="lede">Browse ${props.length} verified propert${props.length === 1 ? 'y' : 'ies'} across Kampala, Wakiso, Entebbe and Mukono. Direct broker contact, transparent pricing, no scams.</p>
  <div><span class="pill ok">Verified listings</span><span class="pill">Direct broker contact</span><span class="pill warn">Never pay before viewing</span></div>
  <h2>Live listings</h2>
  ${top.length ? `<div class="grid">${top.map(p => card(p, p.broker)).join('')}</div>`
    : '<p class="lede">Inventory is being published by verified brokers. The neighbourhood guides below carry current prices for each area.</p>'}
  <h2>Popular property guides in Uganda</h2>
  <ul class="links">${GUIDES.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>
  ${SAFE}
  <p class="boot"><a href="/properties/">Browse all properties</a> · <a href="/brokers/">List your properties free</a></p>
</div>`;

const homeSchemas = [
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Property Hub Uganda', url: SITE + '/',
    potentialAction: { '@type': 'SearchAction', target: SITE + '/properties/?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
  { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Property Hub Uganda', url: SITE + '/',
    image: SITE + '/og-cover.png', telephone: '+256706289135', priceRange: 'UGX',
    address: { '@type': 'PostalAddress', streetAddress: 'Mulago', addressLocality: 'Kampala', addressCountry: 'UG' },
    areaServed: ['Kampala','Wakiso','Entebbe','Mukono'].map(n => ({ '@type': 'City', name: n })) }
];
if (props.length) homeSchemas.push({
  '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length,
  itemListElement: top.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/property/${p.id}`, name: p.title }))
});

let home = shell
  .replace(/<link[^>]*rel="canonical"[^>]*>\s*/i, '')
  .replace(/og-cover\.(svg|jpg)/g, 'og-cover.png')
  .replace(/<div id="root">\s*<\/div>/, `<div id="root">${homeBody}</div>`)
  .replace('</head>', `  <style>${CSS}</style>\n  <link rel="canonical" href="${SITE}/" />\n${homeSchemas.map(s => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}\n</head>`);
if (home === shell) REPORT.warnings.push('Homepage #root was not empty — listings not injected. Check the root div markup.');
writeFileSync(join(DIST, 'index.html'), home);
REPORT.pages.push('index.html (listings injected)');

/* properties index */
write('properties/index.html', page({
  title: `Browse ${props.length} verified properties in Uganda | Property Hub`,
  desc: 'Search verified houses for rent, apartments, guesthouses and titled land for sale across Kampala, Wakiso, Entebbe and Mukono. Filter by area, type and price.',
  canonical: SITE + '/properties/',
  schemas: [
    crumbs([['Home','/'],['Properties','/properties/']]),
    { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length,
      itemListElement: props.slice(0, 100).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/property/${p.id}`, name: p.title })) }
  ],
  body: `<div class="ssr">
    <nav class="crumb"><a href="/">Home</a> › Properties</nav>
    <h1>Verified properties in Uganda</h1>
    <p class="lede">${props.length} live listing${props.length === 1 ? '' : 's'} ranked by verification status and broker reputation. Search by area, price or range — for example <em>400k-1.2M</em>.</p>
    ${props.length ? `<div class="grid">${props.map(p => card(p, p.broker)).join('')}</div>`
      : '<p class="lede">No listings published yet. Read the area guides for current market prices.</p>'}
    <h2>Browse by neighbourhood</h2>
    <ul class="links">${GUIDES.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>
    ${SAFE}
  </div>`
}));

/* one page per listing */
for (const p of props) {
  const b = p.broker, loc = locality(p.address), imgs = photos(p);
  const similar = props.filter(x => x.id !== p.id && locality(x.address).toLowerCase() === loc.toLowerCase()).slice(0, 4);
  const schemas = [
    crumbs([['Home','/'],['Properties','/properties/'],[p.title, `/property/${p.id}`]]),
    { '@context': 'https://schema.org', '@type': 'RealEstateListing',
      name: p.title,
      description: p.description || `${Label(p.property_type)} in ${loc}, Uganda at ${money(p.price_amount)}.`,
      url: `${SITE}/property/${p.id}`,
      ...(imgs.length ? { image: imgs.slice(0, 6) } : {}),
      datePosted: (p.created_at || new Date().toISOString()).slice(0, 10),
      address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: loc, addressCountry: 'UG' },
      offers: { '@type': 'Offer', price: num(p.price_amount), priceCurrency: 'UGX',
        availability: 'https://schema.org/InStock', url: `${SITE}/property/${p.id}` } }
  ];
  write(`property/${p.id}/index.html`, page({
    title: `${p.title} in ${loc} — ${money(p.price_amount)} ${label(p.property_type)} | Property Hub`,
    desc: `${p.title} in ${p.address}. ${money(p.price_amount)}. ${p.verification_status === 'approved' ? 'Verified listing, ' : ''}real photos, transparent pricing, direct broker contact.`,
    canonical: `${SITE}/property/${p.id}`,
    schemas,
    body: `<div class="ssr">
      <nav class="crumb"><a href="/">Home</a> › <a href="/properties/">Properties</a> › ${esc(loc)}</nav>
      <h1>${esc(p.title)}</h1>
      <p class="lede">${esc(p.address)}</p>
      <div><span class="pill">${Label(p.property_type)}</span>${p.verification_status === 'approved'
        ? '<span class="pill ok">Verified listing</span>' : '<span class="pill warn">Pending review</span>'}</div>
      <div class="price">${money(p.price_amount)}${p.property_type === 'rental'
        ? ' <span style="font-size:15px;color:#64748b;font-weight:600">per month</span>' : ''}</div>
      ${imgs.length ? `<h2>Photos</h2><div class="gal">${imgs.map((u, i) =>
        `<img src="${esc(u)}" alt="${esc(`${p.title} — photo ${i + 1}, ${loc}`)}" width="600" height="450" loading="${i ? 'lazy' : 'eager'}" />`).join('')}</div>` : ''}
      <h2>About this property</h2>
      <p class="lede">${esc(p.description || `This ${label(p.property_type)} listing in ${loc} is offered at ${money(p.price_amount)}. Contact the broker for viewing arrangements, tenancy terms and availability.`)}</p>
      ${b ? `<h2>Broker</h2><p class="lede"><a href="/broker/${encodeURIComponent(b.id)}">${esc(b.business_name || 'Verified broker')}</a>${num(b.review_count) ? ` — ${num(b.average_rating).toFixed(1)}★ from ${num(b.review_count)} reviews` : ''}${trusted(b) ? ' · Trusted badge holder' : ''}</p>` : ''}
      ${SAFE}
      ${similar.length ? `<h2>Similar properties in ${esc(loc)}</h2><div class="grid">${similar.map(x => card(x, x.broker)).join('')}</div>` : ''}
      <p class="boot"><a href="/properties/">Browse all properties</a> · <a href="/guides/">Neighbourhood guides</a></p>
    </div>`
  }));
}

/* one page per broker */
for (const b of Object.values(brokers)) {
  const list = props.filter(p => p.owner_id === b.id);
  const rc = num(b.review_count), ar = num(b.average_rating);
  write(`broker/${b.id}/index.html`, page({
    title: `${b.business_name || 'Broker'} — verified property broker in Uganda | Property Hub`,
    desc: `${list.length} active listing${list.length === 1 ? '' : 's'} from ${b.business_name || 'this broker'}${rc ? `, rated ${ar.toFixed(1)}★ from ${rc} reviews` : ''}. Verified properties across Kampala and Wakiso.`,
    canonical: `${SITE}/broker/${b.id}`,
    schemas: [
      crumbs([['Home','/'],['Properties','/properties/'],[b.business_name || 'Broker', `/broker/${b.id}`]]),
      { '@context': 'https://schema.org', '@type': 'RealEstateAgent',
        name: b.business_name || 'Property broker', url: `${SITE}/broker/${b.id}`,
        image: SITE + '/og-cover.png', priceRange: 'UGX',
        areaServed: { '@type': 'City', name: 'Kampala' },
        address: { '@type': 'PostalAddress', addressLocality: 'Kampala', addressCountry: 'UG' },
        ...(rc > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: ar.toFixed(1), reviewCount: rc, bestRating: 5, worstRating: 1 } } : {}) }
    ],
    body: `<div class="ssr">
      <nav class="crumb"><a href="/">Home</a> › Broker</nav>
      <h1>${esc(b.business_name || 'Property broker')}</h1>
      <div>${trusted(b) ? '<span class="pill warn">Trusted</span>' : ''}${b.is_verified ? '<span class="pill ok">Verified broker</span>' : ''}<span class="pill">${list.length} active listing${list.length === 1 ? '' : 's'}</span></div>
      ${rc ? `<p class="lede">${ar.toFixed(1)}★ average from ${rc} verified review${rc === 1 ? '' : 's'} · lead score ${num(b.lead_score)}</p>`
        : '<p class="lede">No reviews yet. Reviews can only be left by visitors who contacted this broker through Property Hub.</p>'}
      <h2>Active listings</h2>
      ${list.length ? `<div class="grid">${list.map(p => card(p, b)).join('')}</div>`
        : '<p class="lede">This broker has no active listings right now.</p>'}
      ${SAFE}
    </div>`
  }));
}

/* social raster */
const png = ogPng(props.length);
writeFileSync(join(DIST, 'og-cover.png'), png);
mkdirSync('public', { recursive: true });
writeFileSync('public/og-cover.png', png);

/* SPA fallback */
if (!existsSync(join(DIST, '404.html'))) {
  writeFileSync(join(DIST, '404.html'), `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow"><title>Property Hub Uganda</title>
<script>(function(){try{var p=location.pathname;if(p.indexOf('/ops-console')===0){location.replace('/ops-console/');return}
location.replace('/?p='+encodeURIComponent(p+location.search+location.hash))}catch(e){location.replace('/')}})();</script>
</head><body><p style="font-family:system-ui;padding:2rem;color:#64748b">Restoring your view…</p></body></html>`);
  REPORT.warnings.push('public/404.html was missing — generated a fallback.');
}

/* point every shipped page at the raster */
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) { if (!f.includes('ops-console')) walk(f); continue; }
    if (!f.endsWith('.html') || f.endsWith('404.html')) continue;
    const src = readFileSync(f, 'utf8');
    const out = src.replace(/og-cover\.(svg|jpg)/g, 'og-cover.png');
    if (out !== src) writeFileSync(f, out);
  }
})(DIST);

/* sitemap from files that actually exist */
const urls = new Set([SITE + '/', SITE + '/properties/']);
(function collect(dir, base = '') {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e), rel = base + '/' + e;
    if (statSync(f).isDirectory()) { if (e === 'ops-console' || e === 'assets') continue; collect(f, rel); continue; }
    if (e !== 'index.html' && !e.endsWith('.html')) continue;
    if (e === '404.html' || e === 'break-bread.html') continue;
    if (/name="robots"[^>]*noindex/i.test(readFileSync(f, 'utf8'))) continue;
    if (e === 'index.html') urls.add(SITE + (base || '') + (base ? '/' : ''));
    else urls.add(SITE + rel.replace(/\.html$/, ''));
  }
})(DIST);

const prio = u => u === SITE + '/' ? '1.0'
  : /\/properties\/$|\/brokers\/$/.test(u) ? '0.9'
  : u.includes('/guides/') ? '0.8'
  : /\/property\/|\/broker\//.test(u) ? '0.7'
  : u.includes('/services') ? '0.6' : '0.4';

const sorted = [...urls].sort((a, b) => Number(prio(b)) - Number(prio(a)) || a.localeCompare(b));
writeFileSync(join(DIST, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sorted.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><changefreq>${u.includes('/property/') ? 'daily' : 'weekly'}</changefreq><priority>${prio(u)}</priority></url>`).join('\n')}
</urlset>`);

writeFileSync(join(DIST, 'robots.txt'),
`User-agent: *
Allow: /
Disallow: /ops-console/
Disallow: /dashboard
Disallow: /broker
Disallow: /auth
Disallow: /break-bread.html

Sitemap: ${SITE}/sitemap.xml
`);

REPORT.sitemapUrls = sorted.length;
REPORT.ogBytes = png.length;
writeFileSync(join(DIST, '_prerender-report.json'), JSON.stringify(REPORT, null, 2));

console.log('\n✔ Prerender complete — Gate 5 output');
console.log('  listings read      :', props.length);
console.log('  brokers read       :', Object.keys(brokers).length);
console.log('  listing pages      :', REPORT.pages.filter(p => p.startsWith('property/')).length);
console.log('  broker pages       :', REPORT.pages.filter(p => p.startsWith('broker/')).length);
console.log('  sitemap URLs       :', sorted.length);
console.log('  og-cover.png       :', (png.length / 1024).toFixed(1), 'KB');
if (REPORT.warnings.length) { console.log('\n  ⚠ warnings:'); REPORT.warnings.forEach(w => console.log('   -', w)); }
if (!props.length) console.log('\n  ⚠ zero listings — pages are structurally correct but thin until brokers publish.');
console.log('');
