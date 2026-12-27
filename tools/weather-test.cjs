const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
let now = 1000000, fail = false, calls = 0;
const labels = [];
const c = new Proxy({
  measureText: () => ({width: 20}),
  fillText: text => labels.push(text)
}, {get: (obj, key) => obj[key] ?? (() => {})});
const town = {settings: {weathercity: 'Magog, CA', weatherinfo: 1}, draw: {L: 0, T: 0, c}};
const current = {weather_code: 0, wind_speed_10m: 5, cloud_cover: 3,
  rain: 0, showers: 0, snowfall: 0, temperature_2m: 4};
vm.runInNewContext(fs.readFileSync('js/liveWeather.js', 'utf8'), {
  town, Date: class extends Date {static now(){return now}},
  AbortController, setTimeout, clearTimeout, URLSearchParams,
  fetch: async url => {
    calls++;
    if (fail) throw Error('Offline');
    return {ok: true, json: async () => url.includes('geocoding') ? {results: []} : {current}};
  }
});
async function step(ms) {
  now += ms;
  town.localWeather(true);
  await new Promise(setImmediate);
  labels.length = 0;
  const live = town.localWeather(true);
  town.weatherBadge({live});
  return live;
}
(async () => {
  town.localWeather(false);
  const scene={snow:1,wind:.5};
  town.settings.weatherinfo=0;
  town.weatherBadge(scene);
  assert.deepEqual(labels, []);
  town.settings.weatherinfo=1;
  town.weatherBadge(scene);
  assert.deepEqual(labels, ['Snow','Simulated weather  ·  Light wind']);
  await step(0);
  assert.equal(calls, 0);
  assert.ok(await step(1300));
  assert.equal(calls, 1);
  fail = true;
  assert.ok(await step(900001));
  assert.match(labels[1], /Cached/);
  assert.ok(!await step(2700000));
  assert.equal(labels[0], 'Weather unavailable');
  fail = false;
  town.settings.weathercity = 'Unknown';
  await step(0);
  assert.ok(!await step(1300));
  assert.equal(labels[0], 'City not found');
  town.settings.weathercity = '';
  await step(0);
  assert.equal(labels[0], 'Enter a city');
  console.log('Weather fallback checks passed.');
})();
