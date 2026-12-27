const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = path => fs.readFileSync(path, 'utf8');
const project = JSON.parse(read('project.json'));
const { properties, localization } = project.general;
const html = read(project.file);
assert.ok(fs.statSync(project.preview).size > 0);
assert.ok(fs.existsSync('style.css'));
const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(inline);
const context = {};
context.window = context;
vm.runInNewContext(inline.split('(async()=>')[0], context);
const { settings } = context.window.town;
const modules = inline.match(/for\(const name of (\[.*?\])\)/)[1];
const order = JSON.parse(modules.replaceAll("'", '"'));
assert.deepEqual(order.map(name => name + '.js').sort(), fs.readdirSync('js').sort());
for (const name of order) {
  const filename = 'js/' + name + '.js';
  const script = new vm.Script(read(filename), { filename });
  if (name === 'locale') script.runInNewContext(context);
}
const { schema, en } = context.town.ui;
const keys = Object.keys(properties).sort();
assert.deepEqual(Object.keys(settings).sort(), keys);
assert.deepEqual(Array.from(schema, row => row[0]).sort(), keys);
for (const [key, spec] of schema) {
  const prop = properties[key];
  assert.equal(String(settings[key]), String(prop.value), key);
  for (const token of [prop.text, ...(prop.options || []).map(o => o.label)]) {
    assert.ok(en[token], token);
    assert.equal(en[token], localization['en-us'][token], token);
  }
  if (Array.isArray(spec)) {
    assert.deepEqual(Array.from(spec, String), prop.options.map(o => String(o.value)), key);
    assert.ok(spec.map(String).includes(String(prop.value)), key);
  } else if (spec !== null) {
    assert.equal(spec, prop.max, key);
    assert.ok(prop.value >= prop.min && prop.value <= prop.max, key);
  }
}
assert.equal(settings.weather, 0);
assert.equal(settings.birthmonth, 0);
for (const [, path] of read('README.md').matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
  if (path.startsWith('#')) {
    const anchors = [...read('README.md').matchAll(/^## (.+)$/gm)]
      .map(([, heading]) => '#' + heading.trim().toLowerCase().replaceAll(' ', '-'));
    assert.ok(anchors.includes(path), path);
  } else {
    assert.ok(fs.existsSync(path), path);
  }
}
const supportUrl = 'https://boosty.to/lumenvalestudio';
assert.equal(read('.github/FUNDING.yml').trim(), 'custom: ["' + supportUrl + '"]');
assert.ok(read('README.md').includes('](' + supportUrl + ')'));
assert.ok(read('pages/template.html').includes('href="' + supportUrl + '"'));
console.log('Verified', order.length, 'scripts and', keys.length, 'settings.');

assert.ok(read('LICENSE').startsWith('Lumenvale Studio Community License 1.0'));
assert.ok(read('pages/template.html').includes('<!-- notices -->'));
assert.ok(read('pages/template.html').includes('v'+read('CHANGELOG.md').match(/^## ([0-9.]+)/m)[1]));
