const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/discover.js','utf8');
let stored=null;
function boot(){
  const labels=[],handlers={};
  const canvas={addEventListener:(type,fn)=>handlers[type]=fn,
    getBoundingClientRect:()=>({left:0,top:0,width:800,height:450})};
  const c=new Proxy({fillText:text=>labels.push(text)},{get:(o,k)=>o[k]??(()=>{})});
  const town={settings:{people:100,welcome:1,names:3},locals:[{name:'Henri'},{name:'Sophie'}],
    draw:{c,L:0,T:0,H:900}};
  vm.runInNewContext(source,{town,document:{querySelector:()=>canvas},
    localStorage:{getItem:()=>stored,setItem:(key,v)=>stored=v}});
  function frame(t){
    labels.length=0;
    for(const [i,p] of town.locals.entries())town.trackResident({...p,x:200+i*200},650);
    town.discover({},t);
    return labels.slice();
  }
  return {frame,handlers,cfg:town.settings};
}
const a=boot();
a.frame(0);
assert.match(a.frame(5)[0],/Welcome/);
assert.deepEqual(a.frame(16),[]);
a.frame(19);
assert.deepEqual(a.frame(22),['Henri','Café waiter']);
assert.deepEqual(a.frame(300),[]);
a.frame(1225);
assert.deepEqual(a.frame(1228),['Sophie','Dog walker']);
const b=boot();
b.frame(0);
assert.deepEqual(b.frame(5),[]);
assert.deepEqual(b.frame(30),[]);
b.cfg.names=2;
b.handlers.mousemove({clientX:200,clientY:312});
assert.deepEqual(b.frame(31),['Sophie','Dog walker']);
b.handlers.mouseleave();
assert.deepEqual(b.frame(32),[]);
b.cfg.welcome=2;b.frame(33);
assert.match(b.frame(35)[0],/Welcome/);
console.log('Introductions, hover, replay and saved history passed.');
