import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { SITE, CSS, SAFE, GUIDE_LINKS, esc, num, money, label, Label, area, photos, card, page, crumbs } from './seo-html.mjs';
import { ogPng } from './og-image.mjs';

const URL_ = 'https://ubkgovgoifgpazkapaxi.supabase.co';
const KEY_ = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A';
const DIST = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);
if (!existsSync(join(DIST, 'index.html'))) { console.error('dist/index.html missing'); process.exit(1); }
const sb = createClient(URL_, KEY_);

const shell = readFileSync(join(DIST, 'index.html'), 'utf8');
const head = shell.slice(0, shell.indexOf('</head>'));
const assets = (head.match(/<script[^>]*type="module"[^>]*><\/script>|<link[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g) || [])
  .map((t) => t.replace(/(src|href)="\.?\/?assets\//g, '$1="/assets/')).join('');

const pr = await sb.from('properties').select('*').or('is_paused.is.null,is_paused.eq.false').order('created_at', { ascending: false }).limit(2000);
if (pr.error) { console.error('properties query failed: ' + pr.error.message); process.exit(1); }
const rows = pr.data || [];
const ids = [...new Set(rows.map((p) => p.owner_id).filter(Boolean))];
const brokers = {};
if (ids.length) {
  const br = await sb.from('profiles').select('*').in('id', ids);
  (br.data || []).forEach((b) => { brokers[b.id] = b; });
}
const props = rows.map((p) => Object.assign({}, p, { broker: brokers[p.owner_id] || null }));
let count = 0;
const write = (rel, html) => { const f = join(DIST, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); count++; };
const grid = (list) => '<div class="grid">' + list.map((p) => card(p, p.broker)).join('') + '</div>';

const homeBody = '<div class="ssr"><h1>Houses for rent, apartments and land for sale in Uganda</h1>'
  + '<p class="lede">Browse ' + props.length + ' verified properties across Kampala, Wakiso, Entebbe and Mukono. Direct broker contact, no scams.</p>'
  + '<h2>Live listings</h2>' + (props.length ? grid(props.slice(0, 12)) : '<p class="lede">Inventory is being published by verified brokers.</p>')
  + '<h2>Popular property guides in Uganda</h2>' + GUIDE_LINKS + SAFE + '</div>';
const homeLd = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: props.length, itemListElement: props.slice(0, 20).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/property/' + p.id + '/', name: p.title })) }) + '<\/script>';
const injected = shell.replace(/<link[^>]*rel="canonical"[^>]*>/i, '')
  .replace(/og-cover\.(svg|jpg)/g, 'og-cover.png')
  .replace(/<div id="root">\s*<\/div>/, '<div id="root">' + homeBody + '</div>')
  .replace('</head>', '<style>' + CSS + '</style><link rel="canonical" href="' + SITE + '/" />' + homeLd + '</head>');
writeFileSync(join(DIST, 'index.html'), injected); count++;

write('properties/index.html', page({ title: 'Browse ' + props.length + ' verified properties in Uganda | Property Hub',
  desc: 'Search verified houses for rent, apartments, guesthouses and land for sale across Kampala, Wakiso, Entebbe and Mukono.',
  canonical: SITE + '/properties/', schemas: [crumbs([['Home', '/'], ['Properties', '/properties/']])],
  body: '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; Properties</nav><h1>Verified properties in Uganda</h1>'
    + '<p class="lede">' + props.length + ' live listings ranked by verification and broker reputation.</p>'
    + (props.length ? grid(props) : '') + '<h2>Browse by neighbourhood</h2>' + GUIDE_LINKS + SAFE + '</div>' }, assets));

props.forEach((p) => {
  const b = p.broker, a = area(p.address), imgs = photos(p);
  const near = props.filter((x) => x.id !== p.id && area(x.address).toLowerCase() === a.toLowerCase()).slice(0, 4);
  const schema = { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.title,
    description: p.description || Label(p.property_type) + ' in ' + a + ' at ' + money(p.price_amount) + '.',
    url: SITE + '/property/' + p.id + '/', datePosted: String(p.created_at || TODAY).slice(0, 10),
    address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: a, addressCountry: 'UG' },
    offers: { '@type': 'Offer', price: num(p.price_amount), priceCurrency: 'UGX', availability: 'https://schema.org/InStock' } };
  if (imgs.length) schema.image = imgs.slice(0, 6);
  let body = '<div class="ssr"><nav class="crumb"><a href="/">Home</a> &rsaquo; <a href="/properties/">Properties</a> &rsaquo; ' + esc(a) + '</nav>';
  body += '<h1>' + esc(p.title) + '</h1><p class="lede">' + esc(p.address) + '</p>';
  body += '<div><span class="pill">' + Label(p.property_type) + '</span>' + (p.verification_status === 'approved' ? '<span class="pill ok">Verified</span>' : '<span class="pill warn">Pending review</span>') + '</div>';
  body += '<div class="price">' + money(p.price_amount) + '</div>';
  if (imgs.length) body += '<h2>Photos</h2><div class="gal">' + imgs.map((u, i) => '<img src="' + esc(u) + '" alt="' + esc(p.title + ' photo ' + (i + 1)) + '" width="600" height="450" loading="lazy" />').join('') + '</div>';
  body += '<h2>About this property</h2><p class="lede">' + esc(p.description || 'This ' + label(p.property_type) + ' listing in ' + a + ' is offered at ' + money(p.price_amount) + '. Contact the broker for viewing arrangements.') + '</p>';
  if (b) body += '<h2>Broker</h2><p class="lede"><a href="/broker/' + b.id + '/">' + esc(b.business_name || 'Verified broker') + '</a></p>';
  body += SAFE;
  if (near.length) body += '<h2>Similar properties in ' + esc(a) + '</h2>' + grid(near);
  body += '</div>';
  write('property/' + p.id + '/index.html', page({ title: p.title + ' in ' + a + ' - ' + money(p.price_amount) + ' | Property Hub',
    desc: p.title + ' in ' + p.address + '. ' + money(p.price_amount) + '. Real photos, direct broker contact.',
    canonical: SITE + '/property/' + p.id + '/', schemas: [crumbs([['Home', '/'], ['Properties', '/properties/'], [p.title, '/property/' + p.id + '/']]), schema], body: body }, assets));
});

Object.values(brokers).forEach((b) => {
  const list = props.filter((p) => p.owner_id === b.id);
  const rc = num(b.review_count), ar = num(b.average_rating);
  const schema = { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: b.business_name || 'Broker',
    url: SITE + '/broker/' + b.id + '/', priceRange: 'UGX', address: { '@type': 'PostalAddress', addressLocality: 'Kampala', addressCountry: 'UG' } };
  if (rc > 0) schema.aggregateRating = { '@type': 'AggregateRating', ratingValue: ar.toFixed(1), reviewCount: rc, bestRating: 5, worstRating: 1 };
  write('broker/' + b.id + '/index.html', page({ title: (b.business_name || 'Broker') + ' - verified broker in Uganda | Property Hub',
    desc: list.length + ' active listings from ' + (b.business_name || 'this broker') + '.',
    canonical: SITE + '/broker/' + b.id + '/', schemas: [schema],
    body: '<div class="ssr"><h1>' + esc(b.business_name || 'Broker') + '</h1><p class="lede">' + list.length + ' active listings.</p>'
      + (list.length ? grid(list) : '') + SAFE + '</div>' }, assets));
});

if (existsSync('public/og-cover.png')) copyFileSync('public/og-cover.png', join(DIST, 'og-cover.png'));
else { const png = ogPng(); writeFileSync(join(DIST, 'og-cover.png'), png); mkdirSync('public', { recursive: true }); writeFileSync('public/og-cover.png', png); }

if (!existsSync(join(DIST, '404.html'))) writeFileSync(join(DIST, '404.html'), '<!DOCTYPE html><html><head><meta charset="utf-8"><script>location.replace("/?p="+encodeURIComponent(location.pathname+location.search));<\/script></head><body></body></html>');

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
})(DIST, '');
const sorted = [...urls].sort();
writeFileSync(join(DIST, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + sorted.map((u) => '  <url><loc>' + u + '</loc><lastmod>' + TODAY + '</lastmod></url>').join('\n') + '\n</urlset>');
writeFileSync(join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /ops-console/\nDisallow: /dashboard\n\nSitemap: ' + SITE + '/sitemap.xml\n');

console.log('PRERENDER OK listings=' + props.length + ' brokers=' + Object.keys(brokers).length + ' pages=' + count + ' sitemap=' + sorted.length);
// END prerender
