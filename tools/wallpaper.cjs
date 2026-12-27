const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
require('./check.cjs');
const dir = fs.mkdtempSync(path.resolve('_wallpaper-'));
fs.mkdirSync(path.join(dir, 'js'));
const assert = require('node:assert/strict');
const files = ['index.html', 'style.css', 'project.json', JSON.parse(fs.readFileSync('project.json', 'utf8')).preview,
  'LICENSE', 'THIRD_PARTY_NOTICES.md', 'PRIVACY.md',
  ...fs.readdirSync('js').map(name => 'js/' + name)];
for (const file of files) {
  const target = path.join(dir, file);
  fs.copyFileSync(file, target);
  assert.ok(fs.readFileSync(file).equals(fs.readFileSync(target)), file);
}
console.log(dir);
