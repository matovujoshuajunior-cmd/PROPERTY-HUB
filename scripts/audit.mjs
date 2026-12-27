import fs from 'node:fs';
import path from 'node:path';

const STRICT = process.argv.includes('--strict');
const DIST = path.resolve('dist');
const SITE = (process.env.VITE_SITE_URL || 'https://www.propertyhubug.com').replace(/\/+$/, '');
const HOST = new URL(SITE).host;
const SB = (process.env.VITE_SUPABASE_URL || 'https://ubkgovgoifgpazkapaxi.supabase.co').replace(/\/+$/, '');
const KEY = process.env.VITE_SUPABASE_ANON_KEY || '';

const results = [];
const add = (level, name, detail) => { results.push({ level, name, detail }); };
const ok = (n, d = '') => add('PASS', n, d);
const warn = (n, d = '') => add('WARN', n, d);
const fail = (n, d = '') => add('FAIL', n, d);

async function anon(p) {
  if (!KEY) return { status: 'NOKEY' };
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await fetch(SB + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, Accept: 'application/json' }, signal: c.signal });
    const body = await r.text();
    let json = null; try { json = JSON.parse(body); } catch {}
    return { status: r.status, json, body };
  } catch (e) { return { status: 'ERR', error: e.message }; }
  finally { clearTimeout(t); }
}

const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};

const SENSITIVE = {
  profiles: ['wallet_balance', 'email', 'phone', 'is_admin', 'free_verifications', 'free_lead_unlocks'],
  lead_requests: ['visitor_name', 'visitor_email', 'visitor_whatsapp'],
  reports: ['reporter_name', 'reporter_email', 'description'],
  property_verification_requests: ['submitted_data'],
  wallet_topup_requests: ['tx_reference', 'phone', 'amount'],
  wallet_events: ['amount', 'balance_after'],
  api_rate_limits: ['user_key'],
  reviews: ['client_email'],
  promo_grants: ['user_id'],
};

console.log('\n━━ 1. ANON READ EXPOSURE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
if (!KEY) {
  warn('anon-probe', 'VITE_SUPABASE_ANON_KEY not set — exposure tests skipped.');
} else {
  for (const [table, cols] of Object.entries(SENSITIVE)) {
    const r = await anon(`/rest/v1/${table}?select=*&limit=1`);
    if (r.status === 200 && Array.isArray(r.json)) {
      if (!r.json.length) { warn(table, 'readable but 0 rows — policy may still be open.'); continue; }
      const present = cols.filter((c) => c in r.json[0]);
      if (present.length) fail(table, `anon can read: ${present.join(', ')}`);
      else ok(table, 'readable, no sensitive columns present');
    } else if (r.status === 401 || r.status === 403) {
      ok(table, `blocked (${r.status})`);
    } else if (r.status === 404 || r.status === 'ERR') {
      warn(table, `not reachable (${r.status})`);
    } else {
      ok(table, `status ${r.status}`);
    }
  }
  const pp = await anon('/rest/v1/public_profiles?select=*&limit=1');
  if (pp.status === 200) {
    const bad = ['wallet_balance', 'email', 'phone', 'is_admin'].filter((c) => Array.isArray(pp.json) && pp.json[0] && c in pp.json[0]);
    bad.length ? fail('public_profiles', `view leaks ${bad.join(', ')}`) : ok('public_profiles', 'safe projection');
  } else fail('public_profiles', `view missing (status ${pp.status}) — client reads will return empty`);
}

console.log('\n━━ 2. SEED / DEMO CONTAMINATION IN dist ━━━━━━━━━━━━━━━━━━━━━━━━');
if (!fs.existsSync(DIST)) {
  fail('dist', 'dist/ not found — run npm run build first.');
} else {
  const files = walk(DIST);
  const text = files.filter((f) => /\.(html|js|css|json|xml|txt)$/i.test(f));
  const NEEDLES = [
    ['broker-sunshine', 'seed broker id'],
    ['p-kyebando', 'seed property id'],
    ['Sunshine Properties', 'seed broker name'],
    ['demo1234', 'demo password'],
    ['broker@propertyhub.ug', 'demo login'],
    ['placeholder-anon-key', 'placeholder Supabase key'],
    ['Demo data', 'demo-mode badge'],
    ['8f68385b-75dc-45ad-9938-b1b0d64571f6', 'Web3Forms key in bundle'],
    ['PASTE_YOUR_GOOGLE_VERIFICATION_CODE_HERE', 'unverified Search Console'],
    ['cdn.tailwindcss.com', 'Tailwind CDN in production'],
    ['propertyhub.dpdns.org', 'old domain reference'],
  ];
  for (const [needle, label] of NEEDLES) {
    const hits = [];
    for (const f of text) {
      let s = ''; try { s = fs.readFileSync(f, 'utf8'); } catch { continue; }
      if (s.includes(needle)) hits.push(path.relative(DIST, f));
    }
    if (!hits.length) { ok(label, 'absent'); continue; }
    const level = /demo password|demo login|Web3Forms|seed property id|seed broker id/.test(label) ? 'FAIL' : 'WARN';
    add(level, label, `${hits.length} file(s): ${hits.slice(0, 4).join(', ')}${hits.length > 4 ? ' …' : ''}`);
  }

  const rep = path.join(DIST, '_prerender-report.json');
  if (fs.existsSync(rep)) {
    try {
      const j = JSON.parse(fs.readFileSync(rep, 'utf8'));
      j.source === 'seed'
        ? fail('prerender source', 'SEED data was published — fake listings are live and in sitemap.xml')
        : ok('prerender source', j.source);
      if (j.warnings?.length) warn('prerender warnings', j.warnings.join(' | '));
    } catch { warn('prerender report', 'unreadable JSON'); }
  } else warn('prerender report', '_prerender-report.json missing');
}

console.log('\n━━ 3. SEO SURFACE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
if (fs.existsSync(DIST)) {
  const htmls = walk(DIST).filter((f) => f.endsWith('index.html'));
  let wrongHost = 0, missingCanon = 0, wrongOg = 0;
  for (const f of htmls) {
    const s = fs.readFileSync(f, 'utf8');
    const c = s.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1];
    if (!c) missingCanon++;
    else { try { if (new URL(c).host !== HOST) wrongHost++; } catch { wrongHost++; } }
    const og = s.match(/property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
            || s.match(/content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1];
    if (og) {
      const file = og.split('/').pop().split('?')[0];
      if (file && !fs.existsSync(path.join(DIST, file))) wrongOg++;
    }
  }
  wrongHost ? fail('canonical host', `${wrongHost}/${htmls.length} pages point at a different domain (expected ${HOST})`) : ok('canonical host', HOST);
  missingCanon ? warn('canonical missing', `${missingCanon} page(s)`) : ok('canonical present', `${htmls.length} pages`);
  wrongOg ? fail('og:image', `${wrongOg} page(s) reference an image absent from dist (jpg vs png?)`) : ok('og:image', 'resolves');

  for (const f of ['sitemap.xml', 'robots.txt', '404.html', '.nojekyll', 'og-cover.png']) {
    fs.existsSync(path.join(DIST, f)) ? ok(f) : fail(f, 'missing from dist');
  }

  const sm = path.join(DIST, 'sitemap.xml');
  if (fs.existsSync(sm)) {
    const locs = [...fs.readFileSync(sm, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const counts = { property: 0, broker: 0, guides: 0, other: 0 };
    let broken = 0;
    for (const l of locs) {
      let p = '/'; try { p = new URL(l).pathname; } catch {}
      if (p.startsWith('/property/')) counts.property++;
      else if (p.startsWith('/broker/')) counts.broker++;
      else if (p.startsWith('/guides/')) counts.guides++;
      else counts.other++;
      const target = p.endsWith('/') ? path.join(DIST, p, 'index.html') : path.join(DIST, p);
      if (!fs.existsSync(target) && !fs.existsSync(path.join(DIST, p, 'index.html'))) broken++;
    }
    ok('sitemap urls', `${locs.length} total — ${counts.property} property, ${counts.broker} broker, ${counts.guides} guides, ${counts.other} other`);
    broken ? fail('sitemap targets', `${broken} URL(s) have no file in dist (soft 404s)`) : ok('sitemap targets', 'all resolve');
    counts.property === 0 && fail('property pages', 'no prerendered property pages — listings are invisible to crawlers');
    counts.guides < 20 && warn('guide coverage', `${counts.guides} guide pages — target 20+`);
  }
}

console.log('\n━━ 4. PRICING TRUTH ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
if (KEY) {
  const r = await anon('/rest/v1/platform_settings?select=key,value');
  if (r.status === 200 && Array.isArray(r.json)) {
    const m = {}; r.json.forEach((x) => { m[x.key] = x.value; });
    const fee = Number(m.verification_fee ?? -1);
    ok('verification_fee', String(fee));
    if (fee === 0 && fs.existsSync(DIST)) {
      const hard = walk(DIST).filter((f) => /\.(html|js)$/i.test(f)).filter((f) => {
        const s = fs.readFileSync(f, 'utf8');
        return /5,000 UGX|5000 UGX/.test(s) && /erification/i.test(s);
      });
      hard.length
        ? fail('hardcoded fee', `fee is 0 but "5,000 UGX" is hardcoded in ${hard.length} file(s) — brokers with 0 balance are wrongly blocked`)
        : ok('fee copy', 'matches settings');
    }
    const gw = Number(m.payments_gateway_enabled ?? 0);
    ok('gateway', gw === 1 ? 'enabled' : 'disabled (manual top-up path must be visible)');
  } else warn('platform_settings', `unreadable (${r.status})`);
}

const fails = results.filter((r) => r.level === 'FAIL');
const warns = results.filter((r) => r.level === 'WARN');
console.log('\n━━ RESULTS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
for (const r of results) {
  const icon = r.level === 'PASS' ? '  ✔' : r.level === 'WARN' ? '  ⚠' : '  ✖';
  console.log(`${icon} ${r.name.padEnd(26)} ${r.detail}`);
}
console.log(`\n${results.length - fails.length - warns.length} pass · ${warns.length} warn · ${fails.length} fail\n`);
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, '_audit-report.json'), JSON.stringify({ site: SITE, at: new Date().toISOString(), results }, null, 2));
if (STRICT && fails.length) { console.error('✖ strict mode: failing the build.'); process.exit(1); }
