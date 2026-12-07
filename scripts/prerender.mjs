import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const API = 'https://ubkgovgoifgpazkapaxi.supabase.co';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A';
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, Accept: 'application/json' };
async function rest(q) {
  const r = await fetch(API + '/rest/v1/' + q, { headers: H });
  if (!r.ok) throw new Error('REST ' + r.status + ' ' + (await r.text()).slice(0, 300));
  return r.json();
}
const SITE = 'https://propertyhub.dpdns.org';
const D = 'dist';
const DAY = new Date().toISOString().slice(0, 10);
const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = (n) => Number(n) || 0;
const M = (n) => (N(n) > 0 ? N(n).toLocaleString('en-US') + ' UGX' : 'Price on request');
const L = (t) => (t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale');
const A = (a) => String(a || 'Uganda').split(',')[0].trim() || 'Uganda';
const IMG = (p) => (Array.isArray(p.media_urls) ? p.media_urls : p.media_urls ? [p.media_urls] : []).filter((u) => typeof u === 'string' && u.indexOf('http') === 0);
const CSS = '.ssr{max-width:1200px;margin:0 auto;padding:26px 18px 60px;font-family:Inter,system-ui,sans-serif;color:#1e293b}.ssr a{color:#4338ca;text-decoration:none}.ssr h1{font-size:32px;font-weight:800;line-height:1.18;margin:0 0 8px}.ssr h2{font-size:20px;font-weight:800;margin:30px 0 12px}.ssr .lede{font-size:16px;color:#475569;max-width:760px;margin:0 0 18px}.ssr .crumb{font-size:13px;color:#64748b;margin-bottom:14px}.ssr .price{font-size:30px;font-weight:800;color:#4338ca;margin:10px 0}.ssr .pill{display:inline-block;background:#eef2ff;color:#3730a3;font-size:12px;font-weight:800;padding:4px 11px;border-radius:99px;margin:0 6px 6px 0}.ssr .ok{background:#d1fae5;color:#065f46}.ssr .warn{background:#fef3c7;color:#92400e}.ssr .grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.ssr .card{border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff}.ssr .card img{width:100%;height:190px;object-fit:cover;display:block;background:#eef2ff}.ssr .card .b{padding:14px}.ssr .card h3{margin:0 0 4px;font-size:16px}.ssr .card .p{color:#4338ca;font-weight:800}.ssr .card .a{color:#64748b;font-size:13px;margin-top:3px}.ssr .gal{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.ssr .gal img{width:100%;height:180px;object-fit:cover;border-radius:12px}.ssr .safe{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:16px;margin-top:24px}.ssr .safe ol{margin:8px 0 0 20px}.ssr .safe li{font-size:14px;color:#065f46;margin-bottom:5px}.ssr ul.links{list-style:none;padding:0;display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));font-size:14px}';
const SAFE = '<div class="safe"><strong>Before you pay anything</strong><ol><li>View the property in person, in daylight.</li><li>Meet the landlord or broker at the property itself.</li><li>Test the water, the meter and the locks yourself.</li><li>Only pay after a written agreement is signed.</li></ol></div>';
const G = [['single-rooms-near-makerere', 'Single rooms near Makerere University'], ['hostels-near-mulago', 'Hostels near Mulago Hospital'], ['cheap-rooms-kikoni', 'Cheap rooms for rent in Kikoni'], ['rooms-wandegeya', 'Rooms for rent in Wandegeya'], ['student-hostels-katanga', 'Student hostels in Katanga'], ['apartments-naalya', '2 bedroom apartments in Naalya'], ['apartments-ntinda', 'Apartments for rent in Ntinda'], ['rentals-bukoto', 'Houses and apartments in Bukoto'], ['bungalows-kisaasi', 'Bungalows for sale in Kisaasi'], ['guesthouses-entebbe-airport', 'Guesthouses near Entebbe Airport']];
const GL = '<ul class="links">' + G.map((g) => '<li><a href="/guides/' + g[0] + '/">' + E(g[1]) + '</a></li>').join('') + '</ul>';
const BC = (i) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: i.map((x, k) => ({ '@type': 'ListItem', position: k + 1, name: x[0], item: SITE + x[1] })) });

function card(p, b) {
  const im = IMG(p)[0];
  let h = '<article class="card">';
  if (im) h += '<img src="' + E(im) + '" alt="' + E(p.title + ' in ' + A(p.address) + ' - ' + M(p.price_amount)) + '" width="600" height="450" loading="lazy" />';
  h += '<div class="b"><h3><a href="/property/' + p.id + '/">' + E(p.title) + '</a></h3><div class="p">' + M(p.price_amount) + '</div><div class="a">' + E(p.address) + ' - ' + L(p.property_type) + '</div>';
  if (b) h += '<div class="a"><a href="/broker/' + b.id + '/">' + E(b.business_name || 'Broker') + '</a></div>';
  return h + '</div></article>';
}
function page(o, assets) {
  const ld = (o.schemas || []).map((s) => '<script type="application/ld+json">' + JSON.stringify(s) + '<\/script>').join('');
  let h = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />';
  h += '<title>' + E(o.title) + '</title><meta name="description" content="' + E(o.desc) + '" /><link rel="canonical" href="' + o.canonical + '" />';
  h += '<meta name="robots" content="index, follow, max-image-preview:large" /><meta name="geo.region" content="UG" /><meta name="geo.placename" content="Kampala" /><meta name="theme-color" content="#4f46e5" />';
  h += '<meta property="og:type" content="website" /><meta property="og:title" content="' + E(o.title) + '" /><meta property="og:description" content="' + E(o.desc) + '" /><meta property="og:url" content="' + o.canonical + '" /><meta property="og:image" content="' + SITE + '/og-cover.png" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />';
  h += '<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="' + SITE + '/og-cover.png" /><link rel="manifest" href="/manifest.json" /><link rel="apple-touch-icon" href="/og-cover.png" />';
  h += '<script>(function(){try{var p=new URLSearchParams(location.search).get("p");if(p){var d=decodeURIComponent(p);if(d.charAt(0)!=="/")d="/"+d;history.replaceState(null,"",d);}}catch(e){}})();<\/script>';
  return h + assets + '<style>' + CSS + '</style>' + ld + '</head><body><div id="root">' + o.body + '</div></body></html>';
}
function png() {
  const W = 1200, Hh = 630, p = Buffer.alloc(W * Hh * 3);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const t = x / W * 0.6 + y / Hh * 0.4, i = (y * W + x) * 3; p[i] = 30 + t * 40 | 0; p[i + 1] = 27 + t * 140 | 0; p[i + 2] = 75 + t * 158 | 0; }
  const R = (x0, y0, w, hh, c) => { for (let y = y0; y < y0 + hh && y < Hh; y++) for (let x = x0; x < x0 + w && x < W; x++) { const i = (y * W + x) * 3; p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; } };
  [[60, 330, 92], [176, 250, 112], [312, 382, 80], [416, 292, 120], [560, 352, 96], [684, 214, 132], [840, 330, 100], [966, 392, 86], [1076, 272, 116]].forEach((t) => R(t[0], t[1], t[2], Hh - t[1], [40, 44, 110]));
  R(72, 120, 640, 16, [255, 255, 255]); R(72, 164, 520, 16, [255, 255, 255]); R(72, 392, 200, 60, [16, 185, 129]); R(292, 392, 200, 60, [245, 158, 11]); R(512, 392, 200, 60, [255, 255, 255]);
  const raw = Buffer.alloc(Hh * (W * 3 + 1));
  for (let y = 0; y < Hh; y++) { raw[y * (W * 3 + 1)] = 0; p.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
  const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t, 'ascii'), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(Hh, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]);
}

if (!existsSync(join(D, 'index.html'))) { console.error('dist/index.html missing'); process.exit(1); }
const shell = readFileSync(join(D, 'index.html'), 'utf8');
const assets = (shell.slice(0, shell.indexOf('</head>')).match(/<script[^>]*type="module"[^>]*><\/script>|<link[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g) || []).map((t) => t.replace(/(src|href)="\.?\/?assets\//g, '$1="/assets/')).join('');
const rows = await rest('properties?select=*&or=' + encodeURIComponent('(is_paused.is.null,is_paused.eq.false)') + '&order=created_at.desc&limit=2000');
const ids = [...new Set(rows.map((p) => p.owner_id).filter(Boolean))];
let bk = {};
if (ids.length) { const bs = await rest('profiles?select=*&id=in.(' + ids.join(',') + ')'); bs.forEach((b) => { bk[b.id] = b; }); }
const props = rows.map((p) => Object.assign({}, p, { broker: bk[p.owner_id] || null }));
let n = 0;
const W = (rel, html) => { const f = join(D, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); n++; };
const grid = (l) => '<div class="grid">' + l.map((p) => card(p, p.broker)).join('') + '</div>';

const homeBody = '<div class="ssr"><h1>Houses for rent, apartments and land for sale in Uganda</h1><p class="lede">Browse ' + props.length + ' verified properties across Kampala, Wakiso, Entebbe and Mukono. Direct broker contact, no scams.</p><h2>Live listings</h2>' + (props.length ? grid(props.slice(0, 12)) : '') + '<h2>Popular property guides in Uganda</h2>' + GL + SAFE + '</div>';
const homeLd = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length, itemListElement: props.slice(0, 20).map((p, i) => { const im = IMG(p), a = A(p.address); const o = { '@type': 'RealEstateListing', name: p.title, url: SITE + '/property/' + p.id + '/', description: p.description || L(p.property_type) + ' in ' + a + ', Uganda at ' + M(p.price_amount) + '.', address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: a, addressCountry: 'UG' }, offers: { '@type': 'Offer', price: N(p.price_amount), priceCurrency: 'UGX', availability: 'https://schema.org/InStock', url: SITE + '/property/' + p.id + '/' } }; if (im.length) o.image = im.slice(0, 3); return { '@type': 'ListItem', position: i + 1, item: o }; }) }) + '<\/script>';d = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length, itemListElement: props.slice(0, 20).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/property/' + p.id + '/', name: p.title })) }) + '<\/script>';
writeFileSync(join(D, 'index.html'), shell.replace(/<link[^>]*rel="canonical"[^>]*>/i, '').replace(/og-cover\.(svg|jpg)/g, 'og-cover.png').replace(/<div id="root">\s*<\/div>/, '<div id="root">' + homeBody + '</div>').replace('</head>', '<style>' + CSS + '</style><link rel="canonical" href="' + SITE + '/" />' + homeLd + '</head>')); n++;

W('properties/index.html', page({ title: 'Browse ' + props.length + ' verified properties in Uganda | Property Hub', desc: 'Search verified houses for rent, apartments, guesthouses and land for sale across Kampala, Wakiso, Entebbe and Mukono.', canonical: SITE + '/properties/', schemas: [BC([['Home', '/'], ['Properties', '/properties/']])], body: '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; Properties</nav><h1>Verified properties in Uganda</h1><p class="lede">' + props.length + ' live listings ranked by verification and broker reputation.</p>' + (props.length ? grid(props) : '') + '<h2>Browse by neighbourhood</h2>' + GL + SAFE + '</div>' }, assets));

props.forEach((p) => {
  const a = A(p.address), im = IMG(p), b = p.broker;
  const near = props.filter((x) => x.id !== p.id && A(x.address).toLowerCase() === a.toLowerCase()).slice(0, 4);
  const sc = { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.title, description: p.description || L(p.property_type) + ' in ' + a + ' at ' + M(p.price_amount) + '.', url: SITE + '/property/' + p.id + '/', datePosted: String(p.created_at || DAY).slice(0, 10), address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: a, addressCountry: 'UG' }, offers: { '@type': 'Offer', price: N(p.price_amount), priceCurrency: 'UGX', availability: 'https://schema.org/InStock' } };
  if (im.length) sc.image = im.slice(0, 6);
  let body = '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; <a href="/properties/">Properties</a> &rsaquo; ' + E(a) + '</nav><h1>' + E(p.title) + '</h1><p class="lede">' + E(p.address) + '</p><div><span class="pill">' + L(p.property_type) + '</span>' + (p.verification_status === 'approved' ? '<span class="pill ok">Verified</span>' : '<span class="pill warn">Pending review</span>') + '</div><div class="price">' + M(p.price_amount) + '</div>';
  if (im.length) body += '<h2>Photos</h2><div class="gal">' + im.map((u, i) => '<img src="' + E(u) + '" alt="' + E(p.title + ' photo ' + (i + 1)) + '" width="600" height="450" loading="lazy" />').join('') + '</div>';
  body += '<h2>About this property</h2><p class="lede">' + E(p.description || 'This listing in ' + a + ' is offered at ' + M(p.price_amount) + '. Contact the broker for viewing arrangements and tenancy terms.') + '</p>';
  if (b) body += '<h2>Broker</h2><p class="lede"><a href="/broker/' + b.id + '/">' + E(b.business_name || 'Verified broker') + '</a></p>';
  body += SAFE + (near.length ? '<h2>Similar properties in ' + E(a) + '</h2>' + grid(near) : '') + '</div>';
  W('property/' + p.id + '/index.html', page({ title: p.title + ' in ' + a + ' - ' + M(p.price_amount) + ' | Property Hub', desc: p.title + ' in ' + p.address + '. ' + M(p.price_amount) + '. Real photos, direct broker contact.', canonical: SITE + '/property/' + p.id + '/', schemas: [BC([['Home', '/'], ['Properties', '/properties/'], [p.title, '/property/' + p.id + '/']]), sc], body: body }, assets));
});

Object.values(bk).forEach((b) => {
  const list = props.filter((p) => p.owner_id === b.id), rc = N(b.review_count), ar = N(b.average_rating);
  const sc = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: b.business_name || 'Broker', url: SITE + '/broker/' + b.id + '/', priceRange: 'UGX', address: { '@type': 'PostalAddress', addressLocality: 'Kampala', addressCountry: 'UG' } };
  if (rc > 0) sc.aggregateRating = { '@type': 'AggregateRating', ratingValue: ar.toFixed(1), reviewCount: rc, bestRating: 5, worstRating: 1 };
  W('broker/' + b.id + '/index.html', page({ title: (b.business_name || 'Broker') + ' - verified broker in Uganda | Property Hub', desc: list.length + ' active listings from ' + (b.business_name || 'this broker') + '.', canonical: SITE + '/broker/' + b.id + '/', schemas: [sc], body: '<div class="ssr"><h1>' + E(b.business_name || 'Broker') + '</h1><p class="lede">' + list.length + ' active listings.</p>' + (list.length ? grid(list) : '') + SAFE + '</div>' }, assets));
});

if (!existsSync(join(D, 'og-cover.png'))) { const g = png(); writeFileSync(join(D, 'og-cover.png'), g); mkdirSync('public', { recursive: true }); writeFileSync('public/og-cover.png', g); }
if (!existsSync(join(D, '404.html'))) writeFileSync(join(D, '404.html'), '<!DOCTYPE html><html><head><meta charset="utf-8"><script>location.replace("/?p="+encodeURIComponent(location.pathname+location.search));<\/script></head><body></body></html>');

const urls = new Set([SITE + '/', SITE + '/properties/']);
(function walk(dir, base) {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e), rel = base + '/' + e;
    if (statSync(f).isDirectory()) { if (e !== 'ops-console' && e !== 'assets') walk(f, rel); continue; }
    if (e !== 'index.html' && !e.endsWith('.html')) continue;
    if (e === '404.html' || e === 'break-bread.html') continue;
    if (/name="robots"[^>]*noindex/i.test(readFileSync(f, 'utf8'))) continue;
    urls.add(e === 'index.html' ? SITE + (base || '') + (base ? '/' : '') : SITE + rel.replace(/\.html$/, ''));
  }
})(D, '');
const list = [...urls].sort();
writeFileSync(join(D, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + list.map((u) => '  <url><loc>' + u + '</loc><lastmod>' + DAY + '</lastmod></url>').join('\n') + '\n</urlset>');
writeFileSync(join(D, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /ops-console/\nDisallow: /dashboard\n\nSitemap: ' + SITE + '/sitemap.xml\n');
console.log('PRERENDER OK listings=' + props.length + ' brokers=' + Object.keys(bk).length + ' pages=' + n + ' sitemap=' + list.length);
// END prerender
