export const SITE = 'https://propertyhub.dpdns.org';
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => MAP[c]);
export const num = (n) => Number(n) || 0;
export const money = (n) => (num(n) > 0 ? num(n).toLocaleString('en-US') + ' UGX' : 'Price on request');
export const label = (t) => (t === 'rental' ? 'for rent' : t === 'guesthouse' ? 'guesthouse' : 'for sale');
export const Label = (t) => (t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale');
export const area = (a) => String(a || 'Uganda').split(',')[0].trim() || 'Uganda';
export const photos = (p) => (Array.isArray(p.media_urls) ? p.media_urls : p.media_urls ? [p.media_urls] : []).filter((u) => typeof u === 'string' && u.indexOf('http') === 0);

export const CSS = '.ssr{max-width:1200px;margin:0 auto;padding:26px 18px 60px;font-family:Inter,system-ui,sans-serif;color:#1e293b}.ssr a{color:#4338ca;text-decoration:none}.ssr h1{font-size:32px;font-weight:800;line-height:1.18;margin:0 0 8px}.ssr h2{font-size:20px;font-weight:800;margin:30px 0 12px}.ssr .lede{font-size:16px;color:#475569;max-width:760px;margin:0 0 18px}.ssr .crumb{font-size:13px;color:#64748b;margin-bottom:14px}.ssr .price{font-size:30px;font-weight:800;color:#4338ca;margin:10px 0}.ssr .pill{display:inline-block;background:#eef2ff;color:#3730a3;font-size:12px;font-weight:800;padding:4px 11px;border-radius:99px;margin:0 6px 6px 0}.ssr .ok{background:#d1fae5;color:#065f46}.ssr .warn{background:#fef3c7;color:#92400e}.ssr .grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.ssr .card{border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff}.ssr .card img{width:100%;height:190px;object-fit:cover;display:block;background:#eef2ff}.ssr .card .b{padding:14px}.ssr .card h3{margin:0 0 4px;font-size:16px}.ssr .card .p{color:#4338ca;font-weight:800}.ssr .card .a{color:#64748b;font-size:13px;margin-top:3px}.ssr .gal{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.ssr .gal img{width:100%;height:180px;object-fit:cover;border-radius:12px}.ssr .safe{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:16px;margin-top:24px}.ssr .safe ol{margin:8px 0 0 20px}.ssr .safe li{font-size:14px;color:#065f46;margin-bottom:5px}.ssr ul.links{list-style:none;padding:0;display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));font-size:14px}';

export const SAFE = '<div class="safe"><strong>Before you pay anything</strong><ol><li>View the property in person, in daylight.</li><li>Meet the landlord or broker at the property itself.</li><li>Test the water, the meter and the locks yourself.</li><li>Only pay after a written agreement is signed.</li></ol></div>';

export const GUIDES = [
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

export const GUIDE_LINKS = '<ul class="links">' + GUIDES.map((g) => '<li><a href="/guides/' + g[0] + '/">' + esc(g[1]) + '</a></li>').join('') + '</ul>';

export function crumbs(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })) };
}

export function card(p, b) {
  const img = photos(p)[0];
  const alt = p.title + ' ' + label(p.property_type) + ' in ' + area(p.address) + ', Uganda - ' + money(p.price_amount);
  let h = '<article class="card">';
  if (img) h += '<img src="' + esc(img) + '" alt="' + esc(alt) + '" width="600" height="450" loading="lazy" />';
  h += '<div class="b"><h3><a href="/property/' + p.id + '/">' + esc(p.title) + '</a></h3>';
  h += '<div class="p">' + money(p.price_amount) + '</div>';
  h += '<div class="a">' + esc(p.address) + ' - ' + Label(p.property_type) + '</div>';
  if (b) h += '<div class="a"><a href="/broker/' + b.id + '/">' + esc(b.business_name || 'Broker') + '</a></div>';
  return h + '</div></article>';
}

export function page(o, assets) {
  const ld = (o.schemas || []).map((s) => '<script type="application/ld+json">' + JSON.stringify(s) + '</script>').join('\n');
  const m = [
    ['title', esc(o.title)], ['description', esc(o.desc)]
  ];
  let head = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" />';
  head += '<meta name="viewport" content="width=device-width, initial-scale=1.0" />';
  head += '<title>' + esc(o.title) + '</title>';
  head += '<meta name="description" content="' + esc(o.desc) + '" />';
  head += '<link rel="canonical" href="' + o.canonical + '" />';
  head += '<meta name="robots" content="index, follow, max-image-preview:large" />';
  head += '<meta name="geo.region" content="UG" /><meta name="geo.placename" content="Kampala" />';
  head += '<meta name="theme-color" content="#4f46e5" />';
  head += '<meta property="og:type" content="website" />';
  head += '<meta property="og:title" content="' + esc(o.title) + '" />';
  head += '<meta property="og:description" content="' + esc(o.desc) + '" />';
  head += '<meta property="og:url" content="' + o.canonical + '" />';
  head += '<meta property="og:image" content="' + SITE + '/og-cover.png" />';
  head += '<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />';
  head += '<meta name="twitter:card" content="summary_large_image" />';
  head += '<meta name="twitter:image" content="' + SITE + '/og-cover.png" />';
  head += '<link rel="manifest" href="/manifest.json" />';
  head += '<link rel="apple-touch-icon" href="/og-cover.png" />';
  head += '<script>(function(){try{var p=new URLSearchParams(location.search).get("p");if(p){var d=decodeURIComponent(p);if(d.charAt(0)!=="/")d="/"+d;history.replaceState(null,"",d);}}catch(e){}})();<\/script>';
  head += assets;
  head += '<style>' + CSS + '</style>' + ld + '</head><body>';
  return head + '<div id="root">' + o.body + '</div></body></html>';
}
// END seo-html
