const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();
const [stage, version, destination, projects] = process.argv.slice(2);
assert.ok(['dev','rc','production'].includes(stage), 'Stage must be dev, rc or production');
assert.match(version, stage === 'rc' ? /^\d+\.\d+\.\d+-rc\.[1-9]\d*$/ : /^\d+\.\d+\.\d+$/);
assert.ok(destination && path.isAbsolute(destination), 'Supply an absolute build directory');
assert.ok(!projects || (stage !== 'production' && path.isAbsolute(projects)), 'Production is staging only');
const release = stage !== 'dev';
const tag = 'v' + version;
if (!release) assert.equal(git('branch','--show-current'),'develop');
const commit = git('rev-parse', release ? 'refs/tags/'+tag+'^{commit}' : 'HEAD');
if (release) git('merge-base','--is-ancestor',commit,stage === 'rc' ? 'develop' : 'main');
const dir = path.join(destination, stage, version);
if (release) assert.ok(!fs.existsSync(dir), 'Frozen build already exists. Use a new version or a fresh destination.');
fs.mkdirSync(path.dirname(dir),{recursive:true});
const tmp = fs.mkdtempSync(path.join(path.dirname(dir),'.build-'));
const src = release ? path.join(tmp,'source') : root;
if (release) {
  fs.mkdirSync(src);
  const archive = path.join(tmp,'source.tar');
  git('archive','--format=tar','-o',archive,commit);
  execFileSync('tar',['-xf',archive,'-C',src]);
  fs.unlinkSync(archive);
}
const run = (...args) => execFileSync(process.execPath,args,{cwd:src,encoding:'utf8'}).trim();
const read = f=>fs.readFileSync(f,'utf8');
const stable = version.split('-')[0];
if (release) assert.equal(read(path.join(src,'CHANGELOG.md')).match(/^## ([0-9.]+)/m)[1],stable);
console.log(run('tools/check.cjs'), run('tools/weather-test.cjs'));
if(fs.existsSync(path.join(src,'tools/discover-test.cjs')))console.log(run('tools/discover-test.cjs'));
const wp = run('tools/wallpaper.cjs').split(/\r?\n/).pop();
const dest = path.join(tmp,'wallpaper');
fs.renameSync(wp,dest);
const project = path.join(dest,'project.json');
const meta = JSON.parse(read(project));
assert.ok(!Object.keys(meta).some(k=>/^workshop/i.test(k)), 'Unexpected Workshop metadata');
const label = stage==='dev' ? 'DEV '+version : 'RC '+version.replace('-rc.', ' #');
if(stage!=='production'){
  meta.title = '['+label+'] Lac Lumi\u00e8re';
  fs.writeFileSync(project,JSON.stringify(meta,null,2)+'\n');

}
run('tools/pages.cjs','--portable');
fs.copyFileSync(path.join(src,'Lac-Lumiere-Demo.html'),path.join(tmp,'demo.html'));
if (release) fs.renameSync(path.join(src,'_site'),path.join(tmp,'site'));
if(stage!=='production'){
  const files=[path.join(tmp,'demo.html')];
  if(release)files.push(path.join(tmp,'site','index.html'));
  for(const f of files){
    const html=read(f);
    const marked=html.replace(/v[0-9.]+<\/footer>/,(release?tag:label)+'</footer>');
    assert.notEqual(marked,html);
    fs.writeFileSync(f,marked);
  }
}
const digest = f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function hashes(folder){
  return Object.fromEntries(fs.readdirSync(folder,{recursive:true}).sort().map(f=>[f,path.join(folder,f)])
    .filter(([,p])=>fs.statSync(p).isFile()).map(([f,p])=>[f.replaceAll('\\','/'),digest(p)]));
}
const manifest={stage,version,commit,workingTree:!release,wallpaper:hashes(dest),demo:digest(path.join(tmp,'demo.html'))};
fs.writeFileSync(path.join(tmp,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const final = release ? dir : path.join(path.dirname(dir),version+'-'+path.basename(tmp).slice(-6));
fs.renameSync(tmp,final);
console.log(final);
if(projects){
  const name=stage==='dev'?'LacLumiere-DEV':'LacLumiere-'+version;
  const target=path.join(fs.realpathSync(projects),name);
  if(fs.existsSync(target)){
    assert.equal(stage,'dev','RC already installed');
    assert.ok(!fs.lstatSync(target).isSymbolicLink());
    const existing=JSON.parse(read(path.join(target,'project.json')));
    assert.ok(existing.title.startsWith('[DEV ') && !existing.workshopid && !existing.workshopurl,'Refusing to replace this project');
    const previous=path.join(final,'previous-dev');
    fs.renameSync(target,previous);
    try {fs.cpSync(path.join(final,'wallpaper'),target,{recursive:true});}
    catch(e){if(fs.existsSync(target))fs.renameSync(target,path.join(final,'incomplete-dev'));fs.renameSync(previous,target);throw e}
  }else fs.cpSync(path.join(final,'wallpaper'),target,{recursive:true});
  assert.deepEqual(hashes(target),manifest.wallpaper);
  console.log(target);
}
