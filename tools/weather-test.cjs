const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const urls=[],writes=[];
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
  town, localStorage:{getItem:()=>null,setItem:(k,v)=>writes.push(v)}, Date: class extends Date {static now(){return now}},
  AbortController, setTimeout, clearTimeout, URLSearchParams,
  fetch: async url => {
    calls++;urls.push(url);
    if(url.includes('geojs.io'))return {ok:true,json:async()=>({city:'Sample',country_code:'CA',latitude:'45',longitude:'-72'})};
    if(url.includes('name=Paris'))return {ok:true,json:async()=>({results:['US','FR'].map(country_code=>({
      name:'Paris',feature_code:'PPL',latitude:48,longitude:2,country_code
    }))})};
    if (fail) throw Error('Offline');
    return {ok: true, json: async () => url.includes('geocoding') ? {results: []} : {current}};
  }
});
async function step(ms) {
  now += ms;
  town.localWeather(6);
  await new Promise(setImmediate);
  labels.length = 0;
  const live = town.localWeather(6);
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
  town.settings.weathercity='Paris';
  await step(0);await step(1300);
  assert.match(labels[0],/Several matches/);
  town.settings.weathercity='Paris, FR';
  await step(0);await step(1300);
  assert.match(labels[0],/Paris · FR/);
  assert.ok(!urls.some(url=>url.includes('geojs')));
  const count=writes.length;
  town.localWeather(7);now+=1300;town.localWeather(7);
  await new Promise(setImmediate);
  labels.length=0;town.settings.weatherinfo=3;
  town.weatherBadge({live:town.localWeather(7)});
  assert.equal(labels.length,1);
  assert.match(labels[0],/Sample · CA/);
  assert.equal(writes.length,count);
  assert.match(urls.at(-2),/^https:\/\/get.geojs.io/);
  assert.match(urls.at(-1),/latitude=45&longitude=-72&/);
  town.localWeather(0);labels.length=0;town.settings.weatherinfo=2;
  town.weatherBadge(scene);
  assert.equal(labels.length,0);
  town.localWeather(8);now+=1300;town.localWeather(8);
  await new Promise(setImmediate);
  assert.match(urls.at(-1),/latitude=45.26678/);
  console.log('Weather modes and fallback checks passed.');
})();
