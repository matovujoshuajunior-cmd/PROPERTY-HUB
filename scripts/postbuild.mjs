import { copyFileSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';

const dist = join(process.cwd(), 'dist');

// SPA fallback for GitHub Pages
if (existsSync(join(dist, 'index.html'))) {
  copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
  console.log('✓ Copied index.html → 404.html');
}

// Prevent GitHub Pages from ignoring _-prefixed files
writeFileSync(join(dist, '.nojekyll'), '');
console.log('✓ Created .nojekyll');
