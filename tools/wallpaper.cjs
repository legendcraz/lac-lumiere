const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
require('./check.cjs');
const dir = fs.mkdtempSync(path.resolve('_wallpaper-'));
fs.mkdirSync(path.join(dir, 'js'));
for (const file of ['index.html', 'style.css', 'project.json', 'preview.jpg',
  'LICENSE', 'THIRD_PARTY_NOTICES.md', 'PRIVACY.md',
  ...fs.readdirSync('js').map(name => 'js/' + name)]) {
  fs.copyFileSync(file, path.join(dir, file));
}
console.log(dir);
