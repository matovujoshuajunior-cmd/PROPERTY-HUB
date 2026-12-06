import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const SITE = 'https://propertyhub.dpdns.org';
const DIST = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);
const R = { at: new Date().toISOString(), listings: 0, brokers: 0, pages: 0, sitemap: 0, warnings: [] };

if (!existsSync(join(DIST, 'index.html'))) { console.error('dist/index.html missing'); process.exit(1); }

const sb = createClient(
  'https://ubkgovgoifgpazkapaxi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A'
);

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => MAP[c]);
const num = (n) => Number(n) || 0;
const money = (n) => (num(n) > 0 ? num(n).toLocaleString('en-US') + ' UGX' : 'Price on request');
const label = (t) => (t === 'rental' ? 'for rent' : t === 'guesthouse' ? 'guesthouse' : 'for sale');
const Label = (t) => (t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale');
const loc = (a) => String(a || 'Uganda').split(',')[0].trim() || 'Uganda';
const photos = (p) => (Array.isArray(p.media_urls) ? p.media_urls : p.media_urls ? [p.media_urls] : []).filter((u) => typeof u === 'string' && u.indexOf('http') === 0);
const FAV = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%234f46e5'/><path d='M16 6l10 9v11H6V15z' fill='white'/></svg>";

function rank(p, b) {
  let s = p.verification_status === 'approved' ? 100 : p.verification_status === 'pending' ? 30 : 0;
  if (b) s += num(b.average_rating) * 10 + Math.min(num(b.review_count), 50) * 0.5 + num(b.lead_score) / 2;
  const d = (Date.now() - new Date(p.created_at || 0).getTime()) / 864e5;
  return s + (d < 7 ? 10 : d < 30 ? 5 : 0);
}

const shell = readFileSync(join(DIST, 'index.html'), 'utf8');
const head = shell.slice(0, shell.indexOf('</head>'));
const assets = (head.match(/<script[^>]*type="module"[^>]*><\/script>|<link[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g) || [])
  .map((t) => t.replace(/(src|href)="\.?\/?assets\//g, '$1="/assets/')).join('\n  ');
if (!assets) R.warnings.push('no assets found in dist/index.html');

const CSS = '.ssr{max-width:1200px;margin:0 auto;padding:26px 18px 60px;font-family:Inter,system-ui,sans-serif;color:#1e293b}.ssr a{color:#4338ca;text-decoration:none}.ssr h1{font-size:32px;font-weight:800;line-height:1.18;margin:0 0 8px}.ssr h2{font-size:20px;font-weight:800;margin:30px 0 12px}.ssr .lede{font-size:16px;color:#475569;max-width:760px;margin:0 0 18px}.ssr .crumb{font-size:13px;color:#64748b;margin-bottom:14px}.ssr .price{font-size:30px;font-weight:800;color:#4338ca;margin:10px 0}.ssr .pill{display:inline-block;background:#eef2ff;color:#3730a3;font-size:12px;font-weight:800;padding:4px 11px;border-radius:99px;margin:0 6px 6px 0}.ssr .ok{background:#d1fae5;color:#065f46}.ssr .warn{background:#fef3c7;color:#92400e}.ssr .grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.ssr .card{border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff}.ssr .card img{width:100%;height:190px;object-fit:cover;display:block;background:#eef2ff}.ssr .card .b{padding:14px}.ssr .card h3{margin:0 0 4px;font-size:16px}.ssr .card .p{color:#4338ca;font-weight:800}.ssr .card .a{color:#64748b;font-size:13px;margin-top:3px}.ssr .gal{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.ssr .gal img{width:100%;height:180px;object-fit:cover;border-radius:12px}.ssr .safe{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:16px;margin-top:24px}.ssr .safe ol{margin:8px 0 0 20px}.ssr .safe li{font-size:14px;color:#065f46;margin-bottom:5px}.ssr ul.links{list-style:none;padding:0;display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));font-size:14px}';

const SAFE = '<div class="safe"><strong>Before you pay anything</strong><ol><li>View the property in person, in daylight.</li><li>Meet the landlord or broker at the property itself.</li><li>Test the water, the meter and the locks yourself.</li><li>Only pay after a written agreement is signed.</li></ol></div>';

const GUIDES = [
  ['single-rooms-near-makerere', 'Single rooms near Makerere University'],
  ['hostels-near-mulago', 'Hostels near Mulago Hospital'],
  ['cheap-rooms-kikoni', 'Cheap rooms for rent in Kikoni'],
  ['rooms-wandegeya', 'Rooms for rent in Wandegeya'],
  ['student-hostels-katanga', 'Student hostels in Katanga'],
  ['apartments-naalya', '2 bedroom apartments in Naalya'],
  ['apartments-ntinda', 'Apartments for rent in Ntinda'],
  ['rentals-bukoto', 'Houses and apartments in Bukoto'],
  ['bungalows-kisaasi', 'Bungalows for sale in Kisaasi'],
  ['guesthouses-entebbe-airport', 'Guesthouses near Entebbe Airport']
];
const GUIDE_LINKS = '<ul class="links">' + GUIDES.map((g) => '<li><a href="/guides/' + g[0] + '/">' + esc(g[1]) + '</a></li>').join('') + '</ul>';

function crumbs(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })) };
}

function card(p, b) {
  const img = photos(p)[0];
  const alt = p.title + ' ' + label(p.property_type) + ' in ' + loc(p.address) + ', Uganda - ' + money(p.price_amount);
  let h = '<article class="card">';
  if (img) h += '<img src="' + esc(img) + '" alt="' + esc(alt) + '" width="600" height="450" loading="lazy" />';
  h += '<div class="b"><h3><a href="/property/' + p.id + '/">' + esc(p.title) + '</a></h3>';
  h += '<div class="p">' + money(p.price_amount) + (p.property_type === 'rental' ? ' / month' : '') + '</div>';
  h += '<div class="a">' + esc(p.address) + ' - ' + Label(p.property_type) + (p.verification_status === 'approved' ? ' - Verified' : '') + '</div>';
  if (b) h += '<div class="a"><a href="/broker/' + b.id + '/">' + esc(b.business_name || 'Broker') + '</a>' + (num(b.review_count) ? ' - ' + num(b.average_rating).toFixed(1) + '&#9733; (' + num(b.review_count) + ')' : '') + '</div>';
  return h + '</div></article>';
}

function page(o) {
  const ld = (o.schemas || []).map((s) => '  <script type="application/ld+json">' + JSON.stringify(s) + '</script>').join('\n');
  return [
    '<!DOCTYPE html>', '<html lang="en">', '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '  <title>' + esc(o.title) + '</title>',
    '  <meta name="description" content="' + esc(o.desc) + '" />',
    '  <link rel="canonical" href="' + o.canonical + '" />',
    '  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    '  <meta name="geo.region" content="UG" />',
    '  <meta name="geo.placename" content="Kampala" />',
    '  <meta name="theme-color" content="#4f46e5" />',
    '  <meta property="og:type" content="website" />',
    '  <meta property="og:site_name" content="Property Hub Uganda" />',
    '  <meta property="og:title" content="' + esc(o.title) + '" />',
    '  <meta property="og:description" content="' + esc(o.desc) + '" />',
    '  <meta property="og:url" content="' + o.canonical + '" />',
    '  <meta property="og:image" content="' + SITE + '/og-cover.png" />',
    '  <meta property="og:image:width" content="1200" />',
    '  <meta property="og:image:height" content="630" />',
    '  <meta name="twitter:card" content="summary_large_image" />',
    '  <meta name="twitter:image" content="' + SITE + '/og-cover.png" />',
    '  <link rel="icon" href="' + FAV + '" />',
    '  <link rel="manifest" href="/manifest.json" />',
    '  <meta name="mobile-web-app-capable" content="yes" />',
    '  <link rel="apple-touch-icon" href="/og-cover.png" />',
    '  <script>(function(){try{var p=new URLSearchParams(location.search).get("p");if(p){var d=decodeURIComponent(p);if(d.charAt(0)!=="/")d="/"+d;history.replaceState(null,"",d);}}catch(e){}})();</script>',
    '  ' + assets,
    '  <style>' + CSS + '</style>',
    ld, '</head>', '<body>',
    '  <div id="root">' + o.body + '</div>',
    '</body>', '</html>'
  ].join('\n');
}

function write(rel, html) {
  const f = join(DIST, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
  R.pages++;
}

const pr = await sb.from('properties').select('*').or('is_paused.is.null,is_paused.eq.false').order('created_at', { ascending: false }).limit(2000);
if (pr.error) { console.error('Cannot read properties: ' + pr.error.message); process.exit(1); }
const rows = pr.data || [];
const ids = [...new Set(rows.map((p) => p.owner_id).filter(Boolean))];
const brokers = {};
if (ids.length) {
  const br = await sb.from('profiles').select('*').in('id', ids);
  if (br.error) R.warnings.push('profiles: ' + br.error.message);
  (br.data || []).forEach((b) => { brokers[b.id] = b; });
}
const props = rows.map((p) => Object.assign({}, p, { broker: brokers[p.owner_id] || null }))
  .sort((a, b) => rank(b, b.broker) - rank(a, a.broker));
R.listings = props.length;
R.brokers = Object.keys(brokers).length;

const top = props.slice(0, 12);
const homeBody = '<div class="ssr"><h1>Houses for rent, apartments and land for sale in Uganda</h1>'
  + '<p class="lede">Browse ' + props.length + ' verified properties across Kampala, Wakiso, Entebbe and Mukono. Direct broker contact, transparent pricing, no scams.</p>'
  + '<div><span class="pill ok">Verified listings</span><span class="pill">Direct broker contact</span><span class="pill warn">Never pay before viewing</span></div>'
  + '<h2>Live listings</h2>'
  + (top.length ? '<div class="grid">' + top.map((p) => card(p, p.broker)).join('') + '</div>' : '<p class="lede">Inventory is being published by verified brokers. The neighbourhood guides below carry current prices for each area.</p>')
  + '<h2>Popular property guides in Uganda</h2>' + GUIDE_LINKS + SAFE
  + '<p class="lede"><a href="/properties/">Browse all properties</a> - <a href="/brokers/">List your properties free</a></p></div>';

const homeSchemas = [
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Property Hub Uganda', url: SITE + '/',
    potentialAction: { '@type': 'SearchAction', target: SITE + '/properties/?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
  { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'Property Hub Uganda', url: SITE + '/',
    image: SITE + '/og-cover.png', telephone: '+256706289135', priceRange: 'UGX',
    address: { '@type': 'PostalAddress', streetAddress: 'Mulago', addressLocality: 'Kampala', addressCountry: 'UG' },
    areaServed: ['Kampala', 'Wakiso', 'Entebbe', 'Mukono'].map((n) => ({ '@type': 'City', name: n })) }
];
if (props.length) homeSchemas.push({ '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length,
  itemListElement: top.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/property/' + p.id + '/', name: p.title })) });

const injected = shell
  .replace(/<link[^>]*rel="canonical"[^>]*>\s*/i, '')
  .replace(/og-cover\.(svg|jpg)/g, 'og-cover.png')
  .replace(/<div id="root">\s*<\/div>/, '<div id="root">' + homeBody + '</div>')
  .replace('</head>', '  <style>' + CSS + '</style>\n  <link rel="canonical" href="' + SITE + '/" />\n'
    + homeSchemas.map((s) => '  <script type="application/ld+json">' + JSON.stringify(s) + '</script>').join('\n') + '\n</head>');
if (injected === shell) R.warnings.push('homepage root div not replaced');
writeFileSync(join(DIST, 'index.html'), injected);
R.pages++;

write('properties/index.html', page({
  title: 'Browse ' + props.length + ' verified properties in Uganda | Property Hub',
  desc: 'Search verified houses for rent, apartments, guesthouses and titled land for sale across Kampala, Wakiso, Entebbe and Mukono.',
  canonical: SITE + '/properties/',
  schemas: [crumbs([['Home', '/'], ['Properties', '/properties/']]),
    { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length,
      itemListElement: props.slice(0, 100).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/property/' + p.id + '/', name: p.title })) }],
  body: '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; Properties</nav>'
    + '<h1>Verified properties in Uganda</h1><p class="lede">' + props.length + ' live listings ranked by verification status and broker reputation.</p>'
    + (props.length ? '<div class="grid">' + props.map((p) => card(p, p.broker)).join('') + '</div>' : '<p class="lede">No listings published yet.</p>')
    + '<h2>Browse by neighbourhood</h2>' + GUIDE_LINKS + SAFE + '</div>'
}));

props.forEach((p) => {
  const b = p.broker, area = loc(p.address), imgs = photos(p);
  const near = props.filter((x) => x.id !== p.id && loc(x.address).toLowerCase() === area.toLowerCase()).slice(0, 4);
  const schema = { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.title,
    description: p.description || Label(p.property_type) + ' in ' + area + ', Uganda at ' + money(p.price_amount) + '.',
    url: SITE + '/property/' + p.id + '/',
    datePosted: String(p.created_at || TODAY).slice(0, 10),
    address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: area, addressCountry: 'UG' },
    offers: { '@type': 'Offer', price: num(p.price_amount), priceCurrency: 'UGX', availability: 'https://schema.org/InStock', url: SITE + '/property/' + p.id + '/' } };
  if (imgs.length) schema.image = imgs.slice(0, 6);
  let body = '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; <a href="/properties/">Properties</a> &rsaquo; ' + esc(area) + '</nav>'
    + '<h1>' + esc(p.title) + '</h1><p class="lede">' + esc(p.address) + '</p>'
    + '<div><span class="pill">' + Label(p.property_type) + '</span>'
    + (p.verification_status === 'approved' ? '<span class="pill ok">Verified listing</span>' : '<span class="pill warn">Pending review</span>') + '</div>'
    + '<div class="price">' + money(p.price_amount) + '</div>';
  if (imgs.length) body += '<h2>Photos</h2><div class="gal">' + imgs.map((u, i) => '<img src="' + esc(u) + '" alt="' + esc(p.title + ' photo ' + (i + 1) + ' in ' + area) + '" width="600" height="450" loading="lazy" />').join('') + '</div>';
  body += '<h2>About this property</h2><p class="lede">' + esc(p.description || 'This ' + label(p.property_type) + ' listing in ' + area + ' is offered at ' + money(p.price_amount) + '. Contact the broker for viewing arrangements and tenancy terms.') + '</p>';
  if (b) body += '<h2>Broker</h2><p class="lede"><a href="/broker/' + b.id + '/">' + esc(b.business_name || 'Verified broker') + '</a>' + (num(b.review_count) ? ' - ' + num(b.average_rating).toFixed(1) + '&#9733; from ' + num(b.review_count) + ' reviews' : '') + '</p>';
  body += SAFE;
  if (near.length) body += '<h2>Similar properties in ' + esc(area) + '</h2><div class="grid">' + near.map((x) => card(x, x.broker)).join('') + '</div>';
  body += '<p class="lede"><a href="/properties/">Browse all properties</a> - <a href="/guides/">Neighbourhood guides</a></p></div>';
  write('property/' + p.id + '/index.html', page({
    title: p.title + ' in ' + area + ' - ' + money(p.price_amount) + ' ' + label(p.property_type) + ' | Property Hub',
    desc: p.title + ' in ' + p.address + '. ' + money(p.price_amount) + '. Real photos, transparent pricing, direct broker contact.',
    canonical: SITE + '/property/' + p.id + '/',
    schemas: [crumbs([['Home', '/'], ['Properties', '/properties/'], [p.title, '/property/' + p.id + '/']]), schema],
    body: body
  }));
});

Object.values(brokers).forEach((b) => {
  const list = props.filter((p) => p.owner_id === b.id);
  const rc = num(b.review_count), ar = num(b.average_rating);
  const schema = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: b.business_name || 'Property broker',
    url: SITE + '/broker/' + b.id + '/', image: SITE + '/og-cover.png', priceRange: 'UGX',
    areaServed: { '@type': 'City', name: 'Kampala' },
    address: { '@type': 'PostalAddress', addressLocality: 'Kampala', addressCountry: 'UG' } };
  if (rc > 0) schema.aggregateRating = { '@type': 'AggregateRating', ratingValue: ar.toFixed(1), reviewCount: rc, bestRating: 5, worstRating: 1 };
  write('broker/' + b.id + '/index.html', page({
    title: (b.business_name || 'Broker') + ' - verified property broker in Uganda | Property Hub',
    desc: list.length + ' active listings from ' + (b.business_name || 'this broker') + (rc ? ', rated ' + ar.toFixed(1) + ' stars from ' + rc + ' reviews' : '') + '.',
    canonical: SITE + '/broker/' + b.id + '/',
    schemas: [crumbs([['Home', '/'], ['Properties', '/properties/'], [b.business_name || 'Broker', '/broker/' + b.id + '/']]), schema],
    body: '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; Broker</nav>'
      + '<h1>' + esc(b.business_name || 'Property broker') + '</h1>'
      + '<div><span class="pill">' + list.length + ' active listings</span>' + (b.is_verified ? '<span class="pill ok">Verified broker</span>' : '') + '</div>'
      + '<p class="lede">' + (rc ? ar.toFixed(1) + '&#9733; average from ' + rc + ' verified reviews.' : 'No reviews yet. Only visitors who contacted this broker can leave one.') + '</p>'
      + '<h2>Active listings</h2>'
      + (list.length ? '<div class="grid">' + list.map((p) => card(p, b)).join('') + '</div>' : '<p class="lede">No active listings right now.</p>')
      + SAFE + '</div>'
  }));
});

function crc32(buf) {
  const t = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  let crc = 0xffffffff;
  for (const b of buf) crc = t[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function ogPng() {
  const W = 1200, H = 630, px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = x / W * 0.6 + y / H * 0.4, i = (y * W + x) * 3;
    px[i] = Math.round(30 + t * 40); px[i + 1] = Math.round(27 + t * 140); px[i + 2] = Math.round(75 + t * 158);
  }
  const rect = (x0, y0, w, h, c) => {
    for (let y = y0; y < y0 + h && y < H; y++) for (let x = x0; x < x0 + w && x < W; x++) {
      const i = (y * W + x) * 3; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
    }
  };
  [[60, 330, 92], [176, 250, 112], [312, 382, 80], [416, 292, 120], [560, 352, 96], [684, 214, 132], [840, 330, 100], [966, 392, 86], [1076, 272, 116]]
    .forEach((t) => rect(t[0], t[1], t[2], H - t[1], [40, 44, 110]));
  rect(72, 392, 200, 60, [16, 185, 129]);
  rect(292, 392, 200, 60, [245, 158, 11]);
  rect(512, 392, 200, 60, [255, 255, 255]);
  rect(72, 120, 640, 14, [255, 255, 255]);
  rect(72, 160, 520, 14, [255, 255, 255]);
  rect(72, 210, 400, 8, [199, 210, 254]);
  const raw = Buffer.alloc(H * (W * 3 + 1));
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
if (existsSync('public/og-cover.png')) copyFileSync('public/og-cover.png', join(DIST, 'og-cover.png'));
else { const png = ogPng(); writeFileSync(join(DIST, 'og-cover.png'), png); mkdirSync('public', { recursive: true }); writeFileSync('public/og-cover.png', png); }

if (!existsSync(join(DIST, '404.html'))) {
  writeFileSync(join(DIST, '404.html'), '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><script>(function(){try{var p=location.pathname;if(p.indexOf("/ops-console")===0){location.replace("/ops-console/");return}location.replace("/?p="+encodeURIComponent(p+location.search))}catch(e){location.replace("/")}})();</script></head><body></body></html>');
  R.warnings.push('404.html generated');
}

(function fixOg(dir) {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) { if (f.indexOf('ops-console') < 0) fixOg(f); continue; }
    if (!f.endsWith('.html') || f.endsWith('404.html')) continue;
    const s = readFileSync(f, 'utf8'), o = s.replace(/og-cover\.(svg|jpg)/g, 'og-cover.png');
    if (o !== s) writeFileSync(f, o);
  }
})(DIST);

const urls = new Set([SITE + '/', SITE + '/properties/']);
(function collect(dir, base) {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e), rel = base + '/' + e;
    if (statSync(f).isDirectory()) { if (e !== 'ops-console' && e !== 'assets') collect(f, rel); continue; }
    if (e !== 'index.html' && !e.endsWith('.html')) continue;
    if (e === '404.html' || e === 'break-bread.html') continue;
    if (/name="robots"[^>]*noindex/i.test(readFileSync(f, 'utf8'))) continue;
    urls.add(e === 'index.html' ? SITE + (base || '') + (base ? '/' : '') : SITE + rel.replace(/\.html$/, ''));
  }
})(DIST, '');

const prio = (u) => u === SITE + '/' ? '1.0' : /\/properties\/$|\/brokers\/$/.test(u) ? '0.9' : u.indexOf('/guides/') >= 0 ? '0.8' : /\/property\/|\/broker\//.test(u) ? '0.7' : '0.4';
const sorted = [...urls].sort((a, b) => Number(prio(b)) - Number(prio(a)) || a.localeCompare(b));
writeFileSync(join(DIST, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + sorted.map((u) => '  <url><loc>' + u + '</loc><lastmod>' + TODAY + '</lastmod><priority>' + prio(u) + '</priority></url>').join('\n') + '\n</urlset>');
writeFileSync(join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /ops-console/\nDisallow: /dashboard\nDisallow: /auth\nDisallow: /break-bread.html\n\nSitemap: ' + SITE + '/sitemap.xml\n');

R.sitemap = sorted.length;
writeFileSync(join(DIST, '_prerender-report.json'), JSON.stringify(R, null, 2));
console.log('PRERENDER OK  listings=' + R.listings + '  brokers=' + R.brokers + '  pages=' + R.pages + '  sitemap=' + R.sitemap);
if (R.warnings.length) console.log('WARNINGS: ' + R.warnings.join(' | '));
// END OF FILE
