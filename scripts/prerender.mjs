import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const SITE = 'https://propertyhub.dpdns.org';
const DIST = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);

const sb = createClient(
  'https://ubkgovgoifgpazkapaxi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A'
);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => { const v = Number(n); return isFinite(v) && v > 0 ? v.toLocaleString('en-US') + ' UGX' : 'Price on request'; };
const num = n => Number(n) || 0;
const label = t => t === 'rental' ? 'for rent' : t === 'guesthouse' ? 'guesthouse' : 'for sale';
const Label = t => t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale';
const locality = a => String(a || 'Uganda').split(',')[0].trim() || 'Uganda';
const photos = p => (Array.isArray(p.media_urls) ? p.media_urls : p.media_urls ? [p.media_urls] : []).filter(u => typeof u === 'string' && /^https?:\/\//.test(u));
const trusted = b => b && num(b.average_rating) >= 4 && num(b.review_count) >= 10 && num(b.lead_score) >= 20;
const slug = s => encodeURIComponent(String(s));

function rank(p, b) {
  let s = 0;
  if (p.verification_status === 'approved') s += 100; else if (p.verification_status === 'pending') s += 30; else if (p.verification_status === 'rejected') s -= 50;
  if (b) { s += num(b.average_rating) * 10 + Math.min(num(b.review_count), 50) * 0.5 + num(b.lead_score) / 2; if (trusted(b)) s += 25; }
  const d = (Date.now() - new Date(p.created_at || 0).getTime()) / 864e5;
  if (d < 7) s += 10; else if (d < 30) s += 5;
  return s;
}

const shellHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
const headSlice = shellHtml.slice(0, shellHtml.indexOf('</head>'));
const assets = (headSlice.match(/<script[^>]*type="module"[^>]*><\/script>|<link[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g) || []).join('\n  ');

const ROUTE_FIX = `<script>(function(){try{var p=new URLSearchParams(location.search).get('p');if(p){var d=decodeURIComponent(p);if(d.charAt(0)!=='/')d='/'+d;history.replaceState(null,'',d);}}catch(e){}})();</script>`;

const SSR_CSS = `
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

function page({ title, desc, canonical, schemas = [], body, robots = 'index, follow, max-image-preview:large, max-snippet:-1' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${canonical}" />
  <meta name="robots" content="${robots}" />
  <meta name="geo.region" content="UG" />
  <meta name="geo.placename" content="Kampala" />
  <meta name="theme-color" content="#4f46e5" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Property Hub Uganda" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:locale" content="en_UG" />
  <meta property="og:image" content="${SITE}/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${SITE}/og-cover.png" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏠</text></svg>" />
  <link rel="manifest" href="/manifest.json" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="Property Hub" />
  <link rel="apple-touch-icon" href="/og-cover.png" />
  <link rel="preconnect" href="https://ubkgovgoifgpazkapaxi.supabase.co" crossorigin />
  ${ROUTE_FIX}
  ${assets}
  <style>${SSR_CSS}</style>
${schemas.map(s => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body>
  <div id="root">${body}</div>
  <script type="module">if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{}));</script>
</body>
</html>`;
}

const crumbs = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] }))
});

function cardHtml(p, b) {
  const img = photos(p)[0];
  const loc = locality(p.address);
  return `<article class="card">
    ${img ? `<img src="${esc(img)}" alt="${esc(`${p.title} ${label(p.property_type)} in ${loc}, Uganda — ${money(p.price_amount)}`)}" width="600" height="450" loading="lazy" />` : ''}
    <div class="b">
      <h3><a href="/property/${slug(p.id)}">${esc(p.title)}</a></h3>
      <div class="p">${money(p.price_amount)}${p.property_type === 'rental' ? ' / month' : ''}</div>
      <div class="a">${esc(p.address)} · ${Label(p.property_type)}${p.verification_status === 'approved' ? ' · Verified' : ''}</div>
      ${b ? `<div class="a"><a href="/broker/${slug(b.id)}">${esc(b.business_name || 'Broker')}</a>${num(b.review_count) ? ` · ${num(b.average_rating).toFixed(1)}★ (${num(b.review_count)} reviews)` : ''}</div>` : ''}
    </div>
  </article>`;
}

const SAFE = `<div class="safe"><strong>Before you pay anything</strong>
<ol><li>View the property in person, in daylight.</li><li>Meet the landlord or broker at the property itself.</li>
<li>Test the water, the meter and the locks yourself.</li><li>Only pay after a written agreement is signed.</li></ol></div>`;

const GUIDE_LINKS = [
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

/* ── raster OG image (no dependencies) ── */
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
  ' ':[0,0,0,0,0,0,0],'&':[12,18,20,8,21,18,13],'.':[0,0,0,0,0,12,12],'-':[0,0,0,31,0,0,0],
  '/':[1,1,2,4,8,16,16],':':[0,12,12,0,12,12,0]
};

function crc32(buf) {
  let c, table = [];
  for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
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
  const put = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; px[i] = r; px[i + 1] = g; px[i + 2] = b; };
  const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
  const C1 = [30, 27, 75], C2 = [79, 70, 229], C3 = [14, 165, 233];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = (x / W * 0.62 + y / H * 0.38);
    const c = t < 0.55 ? mix(C1, C2, t / 0.55) : mix(C2, C3, (t - 0.55) / 0.45);
    put(x, y, c[0], c[1], c[2]);
  }
  const towers = [[60,330,92],[176,250,112],[312,382,80],[416,292,120],[560,352,96],[684,214,132],[840,330,100],[966,392,86],[1076,272,116]];
  for (const [x, y, w] of towers) for (let yy = y; yy < H; yy++) for (let xx = x; xx < x + w; xx++) {
    const i = (yy * W + xx) * 3;
    px[i] = Math.round(px[i] * 0.72 + 255 * 0.10); px[i + 1] = Math.round(px[i + 1] * 0.72 + 255 * 0.10); px[i + 2] = Math.round(px[i + 2] * 0.72 + 255 * 0.12);
  }
  const rect = (x, y, w, h, c) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(xx, yy, c[0], c[1], c[2]); };
  const text = (str, x, y, s, c) => {
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch] || FONT[' '];
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g[r] & (1 << (4 - b))) rect(cx + b * s, y + r * s, s, s, c);
      cx += 6 * s;
    }
    return cx;
  };
  const WHITE = [255, 255, 
