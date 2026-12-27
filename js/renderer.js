(()=>{
 const canvas=document.querySelector('canvas'),out=canvas.getContext('2d',{alpha:false});
 let c=out,W=1600,H=900,L=0,T=0,scale=1,key='',layer=document.createElement('canvas');
 const seed=i=>Math.abs(Math.sin(i*173.47+11)*43758.5)%1;
 const seeds=Float64Array.from({length:2048},(_,i)=>seed(i));
 const rand=i=>Number.isInteger(i)&&i>=0&&i<seeds.length?seeds[i]:seed(i);
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function path(color,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.fillStyle=color;c.fill()}
 function line(color,width,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function grad(y,end,a,b){let g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function glow(x,y,r,color){
   if(!c.globalAlpha)return;
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffb35a00');rect(x-r,y-r,2*r,2*r,g)}
 function at(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 const draw=town.draw={lamps:[134,483,817,1344,1582],rect,oval,path,line,rand,grad,glow,at,get c(){return c},get L(){return L},get H(){return H},get T(){return T}};
 // Small world-space layers share the main drawing helpers. Never retain old variants.
 const strips=new Map();
 draw.cached=(id,variant,x,y,w,h,paint)=>{
   let entry=strips.get(id);
   if(!entry||entry.variant!==variant){
     const a=entry?.a||document.createElement('canvas'),previous=c;
     if(!entry){a.width=Math.ceil(w*scale);a.height=Math.ceil(h*scale)}
     try{
       c=a.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,a.width,a.height);
       c.save();c.scale(a.width/w,a.height/h);c.translate(-x,-y);
       paint(c);c.restore();
     }finally{c=previous}
     strips.set(id,entry={variant,a});
   }
   c.drawImage(entry.a,x,y,w,h);
 };
 town.resize=()=>{
   strips.clear();
   const limit=[Infinity,1440,900][town.settings.quality]||Infinity;
   const ratio=Math.min(devicePixelRatio,limit/canvas.clientHeight,limit*16/9/canvas.clientWidth);
   canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
   ridges.length=0;town.resetFinish?.();
   scale=Math.min(canvas.height/900,canvas.width/1190)*([1,.85,.75][town.settings.camera]||1);
   W=canvas.width/scale;H=canvas.height/scale;L=(1600-W)/2;T=(900-H)*(town.settings.camera ? .26 : .69);
   layer.width=canvas.width;layer.height=canvas.height;key='';
 };
 const ink='#39344a',wood='#72494a',cream='#ffdfaa',snow='#e5edf5';
 const houses=[[-250,295,334,0],[45,244,276,1],[289,205,359,2],[494,310,396,3]];
 draw.trees=[[847,641,.84],[997,627,.63],[1383,630,.87],[1546,644,1.22],[-183,648,1.1],[-344,637,1.15],[-539,632,.8],[1831,637,.95],[2050,642,1.24]];
 let windows=[],strings=[],winter;
 const ridges=[];
 function terrain(){
   for(let k=0;k<3;k++){
     const shape=new Path2D(),cap=new Path2D(),tips=[];
     for(let X=Math.floor(L/4)*4;X<1605-L;X+=4){
       const u=X+k*131;
       const Y=199+k*86+Math.sin(u*.009)*43+Math.cos(u*.022)*19+Math.sin(u*.05)*5
          +Math.sin(u*.16)*3+rand(u)*5;
       shape.lineTo(X,Y);
       if(!k){cap.lineTo(X,Y);tips.push(X,Y+Math.max(0,218-Y)*(.28+rand(X)*.38))}
     }
     shape.lineTo(1605-L,480);shape.lineTo(L-4,480);shape.closePath();
     for(let i=tips.length-2;i>=0;i-=2)cap.lineTo(tips[i],tips[i+1]);
     ridges.push({shape,cap});
   }
 }
 function sky(s,t){
   rect(L,T,W,480-T,grad(T,420,s.sky,s.low));
   town.heavens(s,t);
   for(let i=0;i<10;i++){
     let x=L-200+(rand(i+23)*(W+400)+s.drift*(2+i%4))%(W+400),y=T+rand(i+30)*(245-T);
     c.globalAlpha=(.12+.46*s.cloud)*(1-.77*s.dark);
     c.beginPath();
     for(let j=0;j<8;j++){
       let X=x+j*22,Y=y-12*rand(i+j);
       c.moveTo(X+48,Y);c.ellipse(X,Y,48,6+rand(i*j)*19,0,0,Math.PI*2);
     }
     c.fillStyle='#fff1dc';c.fill();
   }
   c.globalAlpha=1;
   if(s.cloud>.02){
     c.save();
     for(let j=0;j<2;j++){
       c.globalAlpha=s.cloud*(.39-.12*j);
       for(let i=0;i<9;i++){
         const X=L-380+(rand(i+j*37)*(W+760)+s.drift*(9+6*j))%(W+760);
         const Y=T+(240-T)*rand(i+61+j*9);
         c.save();c.translate(X,Y);c.scale(1,.29);
         glow(0,0,365,j?'#dde6f77a':'#202f49cc');c.restore();
       }
     }
     c.restore();
   }
   town.skyEvent(s);town.holidaySky(s,t);
   if(!ridges.length)terrain();
   for(let k=0;k<3;k++){
     const color=[s.far,'#597594','#36576c'][k];
     c.globalAlpha=[1,.72,.83][k];
     c.fillStyle=grad(145+k*80,486,color,k===2?'#475875':s.low);
     c.fill(ridges[k].shape);
     if(!k){c.fillStyle='#ffe9dd70';c.fill(ridges[k].cap)}
   }
   c.globalAlpha=1;
   c.save();c.translate(0,-68);
   draw.cached('shore',0,L,407,W,80,()=>{
     for(let i=Math.floor(L/21);i<(1600-L)/21;i++){
       let y=462-rand(i)*40;
       rect(i*21,y,22,485-y,'#40556b');path('#40556b',i*21,y,i*21+10,y-12,i*21+22,y);
       if(rand(i)>.45)rect(i*21+5,y+5,4,5,'#ffce87');
     }
   });
   town.railway(s,t);
   town.tower(s);
   c.restore();
 }
 function garland(x,y,w,drop){
   for(let i=0;i<20;i++){
     let Y=j=>y+drop*Math.sin(j*Math.PI/20);
     line(ink,1,x+i*w/20,Y(i),x+(i+1)*w/20,Y(i+1));
     strings.push([x+i*w/20,Y(i)+3]);
   }
 }
 function building(x,w,y,id,fest){
   let wall=['#d88669','#e9ae7b','#c87c68','#efbc88'][id],roof=['#5d4352','#675064','#465167','#904e47'][id];
   rect(x,y,w,636-y,grad(y,636,wall,'#865662'));rect(x,y,w*.18,636-y,'#65395240');
   rect(x+w-66,y-90,29,79,wood);rect(x+w-70,y-94,37,9,ink);
   path(roof,x-12,y,x+23,y-67,x+w-24,y-67,x+w+11,y);
   for(let j=1;j<7;j++)line('#251e382e',2,x-10+j*5,y-j*9,x+w+10-j*5,y-j*9);
   rect(x-10,y-5,w+20,10,ink);rect(x,y+5,w,46,grad(y+5,y+51,'#431f3e99','#431f3e00'));
   for(let j=0;j<2;j++){
     let X=x+w*(.32+.36*j);
     rect(X-20,y-52,40,44,wall);rect(X-12,y-43,24,31,ink);rect(X-1,y-43,2,31,cream);
     path(ink,X-28,y-46,X,y-72,X+28,y-46);
     if(winter)line(snow,5,X-29,y-47,X,y-73,X+29,y-47);
   }
   if(fest)garland(x,y+7,w,19);
   const cols=Math.floor(w/64),rows=id===3?1:Math.floor((625-y)/83);
   for(let j=0;j<rows;j++){
     let Y=y+30+j*(id===1?73:id===2?65:85);
     if(id===1&&j>=3||id===2&&j>=2)continue;
     if(Y+58<505||id===0)rect(x,Y+58,w,4,'#ffdfaa99');
     for(let i=0;i<cols;i++){
       let X=x+(i+.5)*w/cols-17;
       rect(X-9,Y-7,50,73,grad(Y,Y+66,'#3f284457','#3f284400'));
       rect(X-5,Y-5,44,56,'#e0ad87');rect(X-8,Y-8,50,5,cream);rect(X-2,Y-2,38,50,ink);
       rect(X,Y,34,46,grad(Y,Y+46,'#252843','#787994'));path('#bfced926',X,Y,X+30,Y,X,Y+36);
       windows.push([X,Y,id,j,i]);
       rect(X-7,Y+48,48,6,wood);
       if((j+id)%2===0&&id!==3){
         for(let dx=-3;dx<42;dx+=6)rect(X+dx,Y+34,2,19,ink);
         rect(X-6,Y+33,46,3,ink);
       }
     }
   }
   rect(x,612,w,24,wood);
 }
 function cafe(){
   rect(494,505,310,131,'#29474b');
   for(let x of [509,612,697]){
     let w=x===612?68:91;
     rect(x,527,w,x===612?107:83,wood);rect(x+5,531,w-10,74,grad(532,608,'#a34134','#ffbd5b'));
     rect(x+7,582,w-14,22,'#ac6547');
     for(let i=0;i<5;i++)rect(x+10+i*10,571-rand(i)*9,6,18,wood);
     rect(x+w/2,529,4,79,wood);line(ink,2,x+23,530,x+23,552);oval(x+23,553,8,4,ink);
   }
   for(let i=0;i<20;i++){
     let x=489+i*16,col=i%2?'#bc5246':'#ffe0ae';
     rect(x,508,16,24,col);oval(x+8,532,8,7,col);
   }
   rect(569,469,154,40,ink);c.textAlign='center';c.font='bold 23px Georgia';c.fillStyle=cream;c.fillText('C A F É',646,497);
   for(let x of [548,747]){
     for(let a of [-32,32]){
       rect(x+a-11,627,22,5,wood);line(ink,3,x+a-9,645,x+a-9,632,x+a+9,632,x+a+9,645);
       rect(x+a+Math.sign(a)*10,609,4,22,wood);
     }
     rect(x-2,616,4,29,ink);oval(x,616,26,5,wood);rect(x-6,606,10,8,cream);
   }
 }
 function solid(s){
   winter=s.season===4;windows=[];strings=[];
   rect(L,579,W,90,winter?snow:'#82966c');
   for(let x=-254;x>L-26;x-=26){
     rect(x,546,4,40,ink);rect(x-26,546,27,4,ink);rect(x-26,557,27,2,ink);
   }
   for(let x=805;x<1600-L;x+=26)if(x<1080||x>1129)rect(x,546,4,40,ink);
   for(const y of [546,557]){
     rect(804,y,276,y===546?4:2,ink);rect(1129,y,W,y===546?4:2,ink);
   }
   rect(L,621,W,H,winter?'#c7d4e4':'#c6a691');
   for(let x=L;x<1600-L;x+=72)line('#62516836',2,x,818,x-12,900);
   rect(L,852,W,2,'#62516836');
   for(let x=846+Math.floor((L-846)/24)*24;x<1600-L;x+=24){
     if(x>=846&&x<990)continue;
     rect(x,870,5,45,ink);
     rect(x,864,25,7,ink);
     if(winter)rect(x,861,25,4,snow);

   }
   rect(L,675,W,136,grad(675,811,'#393349',winter?'#696d90':'#514558'));
   for(let y of [667,810])rect(L,y,W,8,winter?snow:cream);
   // A narrow strip follows the curb; the zebra keeps its clear approach.
   for(const [x,w] of [[L,869-L],[976,1600-L-976]]){
     rect(x,818,w,19,winter?'#879ab1':'#768c86');
     rect(x,836,w,1.5,'#fff0c1');
     for(let u=x+85;u<x+w-25;u+=335){
       const color='#f7edce';
       for(const off of [-7,7]){
         c.beginPath();c.arc(u+off,829,4,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=1.3;c.stroke();
       }
       line(color,1.3,u-7,829,u-2,823,u+4,823,u,829,u-7,829,u-2,823,u,829);
       line(color,1.3,u+7,829,u+3,821,u+6,821);
     }
   }
   // Lay-by beyond the pedestrian crossing, with a lowered curb and broken edge.
   path('#443e53',986,676,1031,640,1198,640,1282,676);
   line(winter?snow:cream,7,986,671,1031,637,1198,637,1282,671);
   for(let x=1010;x<1270;x+=27)rect(x,673,15,2,'#ffe5a7');
   c.save();c.font='bold 17px sans-serif';c.fillStyle='#ffdc90';c.textAlign='center';c.fillText('BUS',1108,663);c.restore();
   for(let x=L;x<1600-L;x+=86)if(x<820||x>980)rect(x,741,43,4,'#edd3af');
   for(let y=685;y<809;y+=16)rect(875,y,95,9,'#eee2cb');
   if(winter)for(let y of [685,726,748,789])rect(L,y,W,13,'#dbe1ee18');
   for(let h of houses)building(...h,s.fest);
   cafe();town.district(s);
   for(let x of (s.calendar.market?[1060]:[1060,1430])){
     rect(x-51,589,102,19,wood);rect(x-52,611,104,7,ink);
     for(let a of [-40,40])rect(x+a,616,5,14,ink);
   }
 }
 function bulb(x,y,i){
   let col=['#ff6864','#ffe875','#78f7d8','#ffac54'][Math.abs(i)%4];
   glow(x,y,12,col+'a0');oval(x,y,3,3,col);
 }
 town.busSign=()=>{
   at(1021,648,1,()=>{
     rect(-2,-64,4,64,ink);rect(-14,-91,28,30,ink);
     rect(-12,-89,24,26,'#337081');rect(-8,-85,16,15,cream);
     rect(-6,-83,12,7,ink);
     for(const x of [-5,5])oval(x,-69,2,2,cream);
   });
 };
 town.render=(s,t)=>{
   c=out;c.setTransform(scale,0,0,scale,-L*scale,-T*scale);
   sky(s,t);
   c.save();c.translate(0,-68);town.distance(s,t);c.restore();
   town.lake(s,t);
   const facade=[s.season,s.fest,s.calendar.market,s.cafeOpen,...town.businessHours(s.h)].join('-');
   if(key!==facade){
     key=facade;c=layer.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,layer.width,layer.height);
     c.setTransform(out.getTransform());solid(s);town.detail(s);town.storefronts(s);c=out;
   }
   c.drawImage(layer,L,T,W,H);
   town.snowLayer(s,houses);
   town.cats(t,winter,s.dark);
   town.grove(t,s.wind);
   town.snowman(s,t);
   for(const [x,y] of [[864,750],[979,680]])rect(x,y,4,57,"#fff2cdab");
   town.road(s,t);town.puddles(s,t);town.shadows(s);
   rect(L,T,W,H,'rgba(13,16,54,'+s.dark*.47+')');
   town.pierLight(s,t);
   town.shopLights(s,t);
   town.cafeLife(s,t);
   town.lights(s,t,bulb);
   for(let [i,[x,y,id,row,col]] of windows.entries()){
     let on=s.light*smoothWindow(i,s,t);
     if(id===1)on=s.light*Math.max(0,Math.min(1,((s.h<6?.2:.8)-rand(i+16)+.14*Math.sin(t*.05+i))*8));
     if(on>.01){
       c.globalAlpha=on;glow(x+17,y+23,58,'#ffa24089');rect(x,y,34,46,grad(y,y+46,cream,'#ff984b'));c.globalAlpha=1;
     }
     if(id===2&&col===0&&row===0&&s.h>=18&&s.h<23){
       c.globalAlpha=.42+.11*Math.sin(t*4)+.07*Math.sin(t*7);
       rect(x,y,34,46,'#86baff');c.globalAlpha=1;
     }
     town.neighbor(i,x,y,on,t);
     if(s.fest&&i%4===1){path('#204047',x+3,y+46,x+17,y+10,x+31,y+46);bulb(x+13,y+32,i)}
     path('#43263d80',x,y,x+12,y,x+4,y+29,x+7,y+46,x,y+46);
     path('#43263d66',x+34,y,x+24,y,x+31,y+24,x+27,y+46,x+34,y+46);
     rect(x+16,y,2,46,ink);rect(x,y+13,34,2,ink);
     if(id===1&&row===1||id===2&&row===0)town.balcony(x,y,s,i);
   }
   if(strings.length)draw.cached("lights",0,-270,255,1090,192,()=>strings.forEach(([x,y],i)=>bulb(x,y,i)));
   if(s.light>.001){
     c.globalAlpha=s.cafeOpen?s.light:0;
     for(let x of [554,646,742]){glow(x,565,109,'#ff732747');glow(x,551,36,'#ffdc7994')}
     c.shadowColor='#ff6033';c.shadowBlur=14*scale;c.fillStyle='#ffdab0';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('C A F É',646,497);c.shadowBlur=0;c.globalAlpha=1;
   }
   // Keep the ironwork in front of shop lighting and pavement reflections.
   for(const x of draw.lamps){
     if(s.light>.001){
       c.globalAlpha=s.light;
       glow(x,506,132,'#ff803458');glow(x,506,55,'#ffad49d0');
       c.globalAlpha=1;
     }
     oval(x,657,15,3,'#21193466');
     rect(x-3,520,6,136,'#252137');
     rect(x-2,522,1.5,114,'#a87959');
     rect(x-6,635,12,21,ink);rect(x-9,653,18,4,ink);
     rect(x-6,636,12,2,'#ac815c');
     rect(x-7,522,14,4,ink);rect(x-13,492,26,31,ink);
     path(ink,x-19,493,x,478,x+19,493);
     rect(x-9,496,18,22,s.light>.5?'#fffbc9':cream);
     line('#965444',1,x,496,x,518);line('#965444',1,x-9,503,x+9,503);
   }
   town.holidayStreet(s,t);
   town.park(s,t);town.entities(s,t);town.seasonAir(s,t);town.weather(s,t);town.finish(s,t);town.weatherBadge(s);town.discover(s,t);
 };
 function smoothWindow(i,s,t){
   const chance=.12+.84*s.active;
   return Math.max(0,Math.min(1,(chance-rand(i+57)+.14*Math.sin(t*.075+i*7))*10));
 }
})();
