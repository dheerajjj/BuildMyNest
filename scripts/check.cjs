const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const files = ['dist/planner-core.js', 'dist/planner-app.js', 'dist/sw.js', 'scripts/serve.cjs', 'scripts/check.cjs', 'scripts/icons.cjs'];
for (const file of files) {
  new vm.Script(fs.readFileSync(path.join(root, file), 'utf8'), { filename: file });
  console.log('Syntax OK:', file);
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'dist/manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons) {
  if (!fs.existsSync(path.join(root, 'dist', icon.src))) throw new Error('Missing icon: ' + icon.src);
}
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!fs.existsSync(path.join(root, 'dist', match[1]))) throw new Error('Missing shell asset: ' + match[1]);
}
const shellBytes = ['index.html', 'planner.css', 'planner-core.js', 'planner-app.js'].reduce((total, file) => total + fs.statSync(path.join(root, 'dist', file)).size, 0);
if (shellBytes > 180000) throw new Error('Core shell exceeds the 180 KB uncompressed performance budget.');
console.log('Core HTML/CSS/JS:', Math.round(shellBytes / 1024), 'KiB, with no production dependencies.');
