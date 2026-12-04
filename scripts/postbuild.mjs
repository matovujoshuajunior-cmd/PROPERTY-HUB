import { copyFileSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';

const dist = join(process.cwd(), 'dist');

// 1. GitHub Pages SPA fallback
const indexPath = join(dist, 'index.html');
const fallbackPath = join(dist, '404.html');
if (existsSync(indexPath)) {
  copyFileSync(indexPath, fallbackPath);
  console.log('✓ Copied index.html to 404.html for SPA fallback');
}

// 2. .nojekyll to prevent GitHub Pages from ignoring _-prefixed files
writeFileSync(join(dist, '.nojekyll'), '');
console.log('✓ Created .nojekyll');

// 3. Warn if og-cover.jpg is missing
const ogCover = join(dist, 'og-cover.jpg');
if (!existsSync(ogCover)) {
  console.warn('⚠ og-cover.jpg is missing from public/ — social previews will break');
}
