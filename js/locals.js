(()=>{
 const {c,at,rect,line,path,oval,grad}=town.draw;
 // Each itinerary is local to the scene clock. The walk itself uses animation
 // seconds, so the residents keep moving even when the hour is locked.
 const roster=[
  ['Henri',40,'#e5e3d3','apron'],['Sophie',43,'#e56a49','dog'],
  ['Marcel',52,'#4e8777','fish'],['Emma',55,'#a04d83','read'],
  ['Louis',61,'#23a7a5','bike'],['Camille',48,'#d57846','paint'],
  ['Jules',53,'#426eb0','photo'],['Léa',58,'#b55268','pram'],
  ['Paul',60,'#76728e','elder'],['Madeleine',64,'#b07b56','elder'],
  ['Luc',62,'#3985a0','pupil'],['Zoé',63,'#e5a436','pupil'],
  ['Inès',67,'#b75150','pupil'],['Nora',68,'#7d699e','run'],
  ['Milo',71,'#55985d','feed'],['Rose',72,'#b74a67','flowers'],
  ['Adèle',73,'#5680b5','talk'],['Daniel',74,'#b06736','talk'],
  ['Lina',77,'#498f80','cup'],['Gabriel',81,'#7368aa','guitar'],
  ['Félix',82,'#e0ad4a','lamp'],['Clara',85,'#d67888','dog'],
  ['Théo',86,'#6280a8','phone'],['Yasmine',87,'#d58d35','baker']
 ].map(([name,i,coat,trait])=>({name,i,coat,trait}));


 town.locals=roster;
 const people=roster,tags=[];
 const left=-50,right=1650;
 // Resident indices, hours, origin, destination, stop, seconds, action, speed, conditions.
 const routes=[
  [[0],6.5,8,285,646,547,9,'cup',29,''],
  [[0],8,21,646,646,744,14,'serve',26,''],
  [[0],21,22.5,646,285,525,6,'view',25,''],
  [[1],8.25,10,415,right,798,5,'sniff',31,''],
  [[1],17,18.5,right,490,896,6,'sniff',31,''],
  [[2],7,14,right+119,right+119,1102,38,'fish',22,'weekend dry'],
  [[3],17,21,389,right,1060,30,'read',29,'dry'],
  [[5],10,16,646,right,1295,35,'paint',27,'dry'],
  [[6],16,20,right,646,1340,19,'photo',33,'dry'],
  [[7],10,13,right,350,465,11,'view',24,'near dry'],
  [[8,9],14,18,350,right,374,14,'talk',19,'near dry'],
  [[10,11,12],7,9,left,right,748,4,'talk',38,'school'],
  [[10,11,12],14,16,right,left,1173,7,'talk',36,'school'],
  [[13],5,8,left,right,1075,4,'rest',58,'near dry'],
  [[14],12,14,646,right,1102,19,'feed',31,'dry'],
  [[15],9,12,270,646,513,10,'flowers',25,''],
  [[16,17],18,21,right,646,845,15,'talk',30,''],
  [[18],12,16,646,right,1464,22,'cup',30,'dry'],
  [[19],19,22,right,646,1135,27,'guitar',28,'dry'],
  [[20],20,24,right,left,1344,12,'lamp',30,''],
  [[20],0,5,left,right,483,9,'lamp',29,''],
  [[21],21,23.5,490,right,951,6,'sniff',33,'near'],
  [[22],8,11,right,646,1027,11,'phone',34,''],
  [[23],5,7.5,254,646,561,6,'baker',35,'']
 ];
 // Errands fill gaps outside the regular timetable, one departure at a time.
 const errands=[
   [1,389,right,798,'sniff'],[2,left,646,482,'view'],[3,389,right,758,'phone'],
   [5,right,389,1340,'photo'],[6,646,left,388,'view'],[7,350,right,688,'view'],
   [13,left,right,1090,'rest'],[14,right,646,1280,'view'],[15,254,646,449,'view'],
   [16,389,right,747,'phone'],[17,right,389,780,'view'],[18,646,left,370,'phone'],
   [19,left,646,342,'rest'],[21,right,left,982,'sniff'],[22,79,646,402,'phone'],
   [23,254,646,533,'baker']
 ];
 const walks=routes.concat(errands.map(([id,a,b,x,action])=>
   [[id],id===23?6:8,id===23?18:22,a,b,x,6,action,30,'errand']
 )).map(([ids,from,to,start,end,x,stay,action,speed,flags],index)=>{
   const y=flags.includes('near')?847:['read','cup','paint','fish','feed','guitar'].includes(action)?627:644;
   const first=Math.abs(start-x)/speed,last=Math.abs(end-x)/speed;
   return {origin:start,target:end,ids,from,to,start,end,x,stay,action,speed,flags,y,first,last,
     length:first+stay+last,age:0,opacity:0,index};
 });
 let nextErrand=4;
 for(const w of walks)w.priority=Math.random();
 const clamp=x=>Math.min(1,Math.max(0,x));
 town.neighbors=(s,t,actors)=>{
   const occupied=new Set();
   tags.length=0;
   const density=town.settings.people/100;
   const present=new Set();
   if(density&&t>=nextErrand&&s.h>=6&&s.h<22){
     const choices=walks.filter(w=>w.flags==='errand'&&!w.active&&s.h>=w.from&&s.h<w.to&&
       !routes.some(([ids,from,to])=>ids.includes(w.ids[0])&&s.h>=from&&s.h<to));
     choices.sort((a,b)=>(a.used||0)-(b.used||0)||a.priority-b.priority);
     const pick=choices[0];
     if(pick){pick.depart=true;pick.used=t+1}
     nextErrand=t+(24+Math.random()*12)/Math.min(1.3,density);
   }
   for(const w of walks){
     const edge=x=>x===left?town.draw.L-85:x>=right?x+35-town.draw.L:x;
     if(w.bound!==town.draw.L){
       w.bound=town.draw.L;
       w.start=edge(w.origin);w.end=edge(w.target);
       const approach=Math.abs(w.start-w.x)/w.speed;
       w.age=Math.max(0,w.age+approach-w.first);
       w.first=approach;w.last=Math.abs(w.end-w.x)/w.speed;
       w.length=w.first+w.stay+w.last;
     }
     const {ids,from,to,start,end,x,stay,action,speed,flags,y,first,length}=w;
     const extra=flags==='errand';
     const allowed=density&&(!extra||w.active||w.depart)&&!(s.calendar?.market&&ids.includes(18)&&!extra)&&s.h>=from&&s.h<to&&
       (!flags.includes('dry')||s.rain<.25&&s.event?.kind!==7)&&
       (!flags.includes('school')||!s.weekend)&&
       (!flags.includes('weekend')||s.weekend&&s.season!==4&&!(s.ice>.12))&&
       !(action==='feed'&&s.season===4);
     if(!allowed){
       w.opacity=density?Math.max(0,w.opacity-s.dt):0;
       if(!w.opacity){w.active=false;continue}
     }else{
       if(!w.active){
         w.active=true;
         w.age=extra||w.seen?0:Math.random()<.45?first+stay*.25:-Math.random()*65;
         w.rest=0;
         w.seen=true;w.depart=false;
       }
       w.opacity=clamp(w.opacity+s.dt);
     }
     w.age+=s.dt;
     if(w.age<0)continue;
     if(w.age>=length){
       if(extra){w.active=false;w.opacity=0;continue}
       if(!w.rest)w.rest=(95+Math.random()*85+(ids.includes(8)?45:0))/Math.min(1.25,Math.max(.1,density));
       if(w.age<length+w.rest)continue;
       w.age=0;w.rest=0;
     }
     const arriving=w.age<first,stopped=!arriving&&w.age<first+stay;
     const dir=Math.sign((arriving?x-start:end-x));
     const u=arriving?w.age/first:stopped?1:(w.age-first-stay)/w.last;
     const pos=stopped?x:arriving?start+(x-start)*u:x+(end-x)*u;
     const lane=flags.includes('near')?847:655;
     const depth=clamp(Math.abs(pos-x)/68);
     if(Math.abs(pos-x)<50)occupied.add(x);
     ids.forEach((id,j)=>{
       if(present.has(id))return;
       present.add(id);
       const r=people[id],pair=ids.length>1;
       const gap=pair?((ids.length-1)/2-j)*26:0;
       const seat=stopped&&(action==='read'||id===18);
       const p={...r,x:pos+gap,y:y+(lane-y)*depth+j*2,
         d:stopped?(pair?(j===0?-1:1):x>1200?-1:1):dir,
         pose:stopped?(seat?'sit':action):'walk',stage:stopped?'pause':'move',activity:action,
         child:r.trait==='pupil',dog:r.trait==='dog',run:r.trait==='run'&&!stopped,
         opacity:w.opacity*clamp(Math.min(w.age,length-w.age)/1.3),
         phase:r.i+(arriving?w.age:stopped?first:w.age-stay)*speed/7.6};
       if(!extra&&(id===16||id===17)){
         // Two friends approach from opposite directions and greet each other.
         const sign=id===16?1:-1;
         const progress=stopped?w.age-first:0;
         const hug=stopped?clamp(Math.min(progress,3-progress)*2):0;
         p.x=x+sign*(13-7*hug+(stopped?0:Math.abs(pos-x)));
         p.d=stopped||arriving?-sign:sign;
         p.hug=hug;
       }
       if(action==='fish'){
         const approach=clamp(1-Math.abs(pos-x)/119);
         p.x=approach?1102-9*approach:pos-119;
         p.y=655-127*approach;
         if(stopped)p.d=-1;
         else if(approach){p.pierFacing=arriving?-1:1}
       }
       if(action==='sniff'&&stopped)p.d=Math.sign(x-start);
       actors.push(p);
     });
   }
   return occupied;
 };
 town.nameTag=(p,y=p.y)=>{
   if(!town.settings.names||!p.name)return;
   if(town.settings.names!==1){town.trackResident(p,y);return}
   c.save();c.globalAlpha=p.opacity??1;
   c.font='bold 14px "Segoe UI",sans-serif';c.textAlign='center';
   const name=p.name;
   const width=c.measureText(name).width+14;
   let top=y-87;
   while(tags.some(tag=>Math.abs(p.x-tag.x)<(width+tag.width)/2+4&&Math.abs(top-tag.top)<22))top-=23;
   tags.push({x:p.x,top,width});
   c.fillStyle='#182038dc';c.beginPath();c.roundRect(p.x-width/2,top,width,20,6);c.fill();
   c.fillStyle='#fff2d6';c.fillText(name,p.x,top+15);
   c.restore();
 };
 town.accessory=(p,t)=>{
   const color=p.coat,ink='#2e293b',cream='#ffdfab',wood='#925336';
   if(p.trait==='pram'){
     line(ink,2,8,-31,17,-31,35,-6);line(ink,2,19,-6,39,-24);
     for(const x of [19,39]){oval(x,-5,5,5,ink);oval(x,-5,2,2,cream)}
     path('#567b8d',14,-24,46,-24,40,-12,21,-12);
     c.beginPath();c.arc(31,-24,15,-Math.PI/2,0);c.lineTo(31,-24);c.fillStyle=color;c.fill();
     oval(29,-25,4,4,cream);line(cream,2,16,-24,45,-24);
   }
   if(p.trait==='flowers'){
     for(let j=0;j<5;j++){
       line('#376a53',1,10,-25,8+j*2,-42+j%2*4);
       oval(8+j*2,-42+j%2*4,3,3,j%2?'#ffcd49':'#ff829c');
     }
     path(cream,6,-34,18,-34,11,-22);
   }
   if(p.trait==='lamp'){
     const x=12+Math.sin(p.phase)*2;
     rect(x-4,-28,8,12,ink);rect(x-3,-26,6,8,'#ffde68');
     town.draw.glow(x,-22,27,'#ffb13b96');
   }
   if(p.trait==='baker'||p.trait==='apron'){
     rect(-4,-35,11,16,cream);rect(-4,-26,11,2,wood);
     if(p.trait==='baker'){rect(5,-35,18,12,wood);for(let i=0;i<3;i++)oval(8+i*5,-36,3,7,'#efb76b')}
   }
   if(p.stage!=='pause')return;
   if(p.hug>.1)line(color,5,-2,-36,8,-39,15,-36);
   if(p.activity==='serve'){
     line(cream,2,4,-31,22,-31);rect(12,-38,7,6,cream);
     oval(15,-40+Math.sin(t*2),1.6,3,'#ffffff80');
   }
   if(p.activity==='fish'){
     line(wood,2,7,-30,29,-57,50,-69);
     line('#eeeacaad',1,50,-69,68,-36+Math.sin(t*2));
     oval(68,-36+Math.sin(t*2),3,2,'#ee6d42');
   }
   if(p.activity==='paint'){
     line(wood,3,12,0,26,-54,40,0);
     rect(11,-48,32,28,wood);rect(13,-46,28,24,grad(-46,-22,'#76bfe1','#ffd5a0'));
     path('#476779',14,-26,23,-40,30,-32,35,-36,40,-28,40,-23,14,-23);
     line(cream,2,9,-30,22,-31+5*Math.sin(t*3));
   }
   if(p.activity==='guitar'){
     oval(5,-22,10,9,wood);oval(13,-25,7,7,'#c28240');
     line(cream,3,10,-24,30,-34);oval(10,-24,3,3,ink);
     line(color,4,-4,-34,6,-24+Math.sin(t*7)*3);
   }
   if(p.activity==='feed'){
     const u=t%2/2;
     line(color,4,2,-33,10,-32-6*Math.sin(u*Math.PI));
     for(let j=0;j<4;j++)oval(11+u*(52+j*6),-34-u*60-26*Math.sin(u*Math.PI)+j,1.4,1.4,cream);
   }
 };
})();
