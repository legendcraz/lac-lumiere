const fs=require('node:fs');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
require('./check.cjs');
const read=f=>fs.readFileSync(f,'utf8');
const notices=['LICENSE','THIRD_PARTY_NOTICES.md','PRIVACY.md']
  .map(file=>read(file).trim()).join('\n\n')
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const template=read('pages/template.html').replace('<!-- notices -->',()=>'<pre>'+notices+'</pre>');
const out='_site/';
fs.mkdirSync(out,{recursive:true});
for(const f of ['lake.svg','page.js','page.css'])fs.copyFileSync('pages/'+f,out+f);
fs.cpSync('js',out+'js',{recursive:true});
const script=read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const [setup,load]=script.split('(async()=>{');
if(!load||!load.includes('})();'))throw Error('Unexpected wallpaper loader');
const bootstrap=`
${setup}
town.engine=true;
town.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
Object.assign(town.settings,{mode:2,hour:22,season:4,fest:1,holiday:9,weather:1,welcome:0,names:2,weatherinfo:0,events:4,ambientlevel:0,musiclevel:0});`;
const engine=`<script>
${bootstrap}
(async()=>{${load.replace('})();',`})().then(()=>{
 const page=document.createElement('script');page.src='./page.js';
 page.onerror=()=>{document.getElementById('loading').textContent='The controls could not load. Please reload.'};
 document.body.append(page);
}).catch(error=>{document.getElementById('loading').textContent='The town could not load. Please reload.';console.error(error)});`)}
</script>`;
fs.writeFileSync(out+'index.html',template.replace('<!-- engine -->',()=>engine));
fs.writeFileSync(out+'.nojekyll','');
console.log('Local site built in _site/');

// A self-contained copy can also run without an HTTP server.
if(process.argv.includes('--portable')){
 const names=JSON.parse(load.match(/for\(const name of (\[.*?\])\)/)[1].replaceAll("'",'"'));
 const inline=code=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';
 const scripts=[bootstrap,...names.map(name=>read('js/'+name+'.js')),read('pages/page.js')];
 const logo='data:image/svg+xml;base64,'+fs.readFileSync('pages/lake.svg').toString('base64');
 const html=template
   .replaceAll('lake.svg',logo)
   .replace('<link rel="stylesheet" href="page.css">',()=>'<style>'+read('pages/page.css')+'</style>')
   .replace('<!-- engine -->',()=>scripts.map(inline).join('\n'));
 fs.writeFileSync('Lac-Lumiere-Demo.html',html);
}
