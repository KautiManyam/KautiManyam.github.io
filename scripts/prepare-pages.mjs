import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('docs/', root);
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(new URL('dist/', root), output, { recursive: true });
writeFileSync(new URL('.nojekyll', output), '');
console.log(`GitHub Pages files prepared in ${fileURLToPath(output)}`);
