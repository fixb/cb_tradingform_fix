// CI syntax check for the single-file app.
// Compiles every inline classic <script> in index.html with `new Function`
// (compile only, no execution) so a syntax error in index.html fails the build.
import { readFileSync } from 'node:fs';

const file = process.argv[2] || 'index.html';
const html = readFileSync(file, 'utf8');

const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, checked = 0, failed = 0;

while ((m = re.exec(html))) {
  const attrs = m[1] || '';
  if (/\bsrc\s*=/.test(attrs)) continue;                 // external script
  const type = (attrs.match(/\btype\s*=\s*["']([^"']*)["']/i) || [])[1];
  if (type && !/^(text\/javascript|application\/javascript)$/i.test(type)) continue; // non-classic JS
  checked++;
  try {
    new Function(m[2]);                                   // throws on syntax error only
  } catch (e) {
    failed++;
    console.error(`✗ inline <script> block #${checked}: ${e.message}`);
  }
}

console.log(`Checked ${checked} inline script block(s) in ${file}.`);
if (failed) {
  console.error(`${failed} block(s) failed to parse.`);
  process.exit(1);
}
console.log('✓ All inline scripts parsed OK.');
