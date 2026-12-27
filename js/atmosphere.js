(()=>{
 const D=town.draw,{c,rect,path,oval,grad,at,glow,rand,line}=D;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const lanes=[new Map(),new Map()],cell=12;
 let cover=0,pools=0,previousSeason=0;
 let wait=0,turn=1,storm=false,cleanup=0;
 town.dispatched=(s,d)=>{
   turn=-d;
   const [min,max]=s.snow>1.35?[90,180]:s.snow>1.05?[120,240]:s.snow>.5?[240,420]:[480,720];
   wait=min+Math.random()*(max-min);
   if(cleanup){cleanup&=~(d===1?1:2);wait=50}
 };
 town.accumulate=s=>{
   const winter=s.season===4;
   if(previousSeason!==s.season){
     previousSeason=s.season;
     wait=0;turn=1;storm=false;cleanup=0;
     cover=winter?.26:0;
     for(const lane of lanes)lane.clear();
   }
   const fall=winter?s.snow:0;
   const melt=s.rain*.045+(winter?.003:.06);
   const delta=s.dt*(fall*.027-melt);
   cover=clamp(cover+delta);
   s.cover=cover;
   pools=clamp(pools+s.dt*(s.rain*.075-(s.rain<.1?.016:0)));
   s.pools=pools;
   s.depth=[0,0];
   s.plowLane=0;
   if(!winter)return;
   wait=Math.max(0,wait-s.dt);
   if(fall>.08){storm=true;cleanup=0}
   if(storm&&fall<.025){storm=false;cleanup=3;wait=Math.min(wait,55)}
   const roadDelta=s.dt*(fall*.008-.00055-s.rain*.045);
   for(const [j,lane] of lanes.entries()){
     let count=0;
     for(let k=Math.floor(D.L/cell);k*cell<1600-D.L;k++){
       const value=clamp((lane.get(k)||0)+roadDelta);
       lane.set(k,value);s.depth[j]+=value;count++;
     }
     s.depth[j]/=count||1;
   }
   if(!wait)for(const d of [turn,-turn]){
     const j=d===1?0:1;
     if(storm?s.depth[j]>.51:(cleanup&(1<<j))&&s.depth[j]>.18){
       s.plowLane=d;break;
     }
   }
 };
 town.packSnow=(v,dx)=>{
   const lane=lanes[v.d===1?0:1],k=Math.floor(v.x/cell);
   if(lane.has(k))lane.set(k,lane.get(k)*Math.exp(-.035*dx/cell));
 };
 town.clearSnow=v=>{
   const lane=lanes[v.d===1?0:1];
   const blade=v.x+v.d*75;
   const k=Math.floor(blade/cell);
   if(lane.has(k))lane.set(k,0);
 };
 town.snowLayer=(s,houses)=>{
   if(s.season!==4)return;
   c.save();
   // Quantize only the roof coating. Road tracks still follow each passing vehicle.
   D.cached('roofSnow',Math.round(s.cover*64),-270,188,1100,220,c=>{
     for(const [x,w,y,id] of houses){
       c.save();
       if(id===2){c.beginPath();c.rect(300,y-85,w,90);c.clip()}
       c.beginPath();c.moveTo(x-12,y-6);c.lineTo(x+22,y-67-6*s.cover);
       c.lineTo(x+w-22,y-67-6*s.cover);c.lineTo(x+w+12,y-6);c.closePath();c.clip();
       c.beginPath();c.rect(x-12,y-80,w+24,80);
       for(const f of [.32,.68]){
         const X=x+w*f;
         c.moveTo(X-20,y-8);c.lineTo(X-20,y-46);c.lineTo(X-28,y-46);
         c.lineTo(X,y-72);c.lineTo(X+28,y-46);c.lineTo(X+20,y-46);c.lineTo(X+20,y-8);c.closePath();
       }
       c.clip('evenodd');
       c.globalAlpha=.16+.84*s.cover;
       rect(x-12,y-76,w+24,71,grad(y-72,y-6,'#f9fcff','#c6d9eb'));
       for(let i=0;i<32;i++){
         const X=x+i*w/32;
         oval(X,y-7,14,2+s.cover*rand(i)*12,'#f5f9ff');
       }
       c.restore();
     }
   });
   const {a,e}=c.getTransform();
   const snap=x=>(Math.round(x*a+e)-e)/a;
   for(const [j,lane] of lanes.entries()){
     const y=j?675:744;
     for(const [k,v] of lane){
       if(k*cell<D.L-12||k*cell>1612-D.L)continue;
       if(v<.005)continue;
       const x=snap(k*cell),width=snap((k+1)*cell)-x;
       c.globalAlpha=v*.69;
       rect(x,y,width,66,'#e1edfa');
       c.globalAlpha=v*.33;
       for(const off of [10,49])rect(x,y+off,width,8,'#535b74');
       c.globalAlpha=v*.84;
       oval(x,y+(j?3:62),11,3+rand(k)*4,'#e6f4ff');
     }
   }
   c.restore();
 };
 town.puddles=(s,t)=>{
   if(s.pools<.015)return;
   for(const [x,y,w] of [[121,704,72],[452,790,88],[630,698,54],[805,770,50],[1135,796,103],[1356,716,82],[1530,787,48]]){
     const size=Math.sqrt(s.pools);
     c.save();c.translate(x,y);c.scale(size,size);
     c.beginPath();
     for(let i=0;i<28;i++){
       const a=i*Math.PI/14,r=.8+.24*rand(i+x);
       c.lineTo(Math.cos(a)*w*r,Math.sin(a)*12*r);
     }
     c.closePath();c.globalAlpha=.8*size;c.strokeStyle='#c1e3ff8c';c.lineWidth=1.2;c.stroke();c.clip();
     rect(-w,-13,w*2,26,grad(-13,13,'#27324e',s.sky));
     for(let j=0;j<12;j++){
       const a=Math.sin(t*2+j)*6;
       rect(a-10,-12+j*2,10+rand(j)*20,1.8,s.light>.2?'#ffcb83bc':'#cfefff68');
     }
     for(let j=0;j<5;j++){
       const p=(t*1.6+rand(j+x))%1;
       c.globalAlpha=(1-p)*clamp(s.rain);
       c.beginPath();c.ellipse((rand(j+x)-.5)*w*1.6,rand(j+1)*16-8,p*16,p*4,0,0,7);
       c.strokeStyle='#e7faff';c.stroke();
     }
     c.restore();
   }
 };
 town.shadows=s=>{
   if(s.dark>.7)return;
   c.save();
   const span=2800-2*D.L;
   c.globalAlpha=(1-s.dark/.7)*(.075+.21*s.cloud);
   for(let i=0;i<5;i++){
     const x=D.L-600+(i*span/5+s.drift*(7+i))%span;
     at(x,330+rand(i)*365,1,()=>{
       c.scale(1,.49);
       const g=c.createRadialGradient(0,0,50,0,0,490);
       g.addColorStop(0,'#1a2851');g.addColorStop(1,'#24365b00');
       rect(-490,-490,980,980,g);
     });
   }
   c.restore();
 };
 town.seasonAir=(s,t)=>{
   c.save();
   if(s.season===1){
     for(let i=0;i<81;i++){
       const tree=D.trees[i%5],p=(rand(i)+t*(.045+rand(i+9)*.055))%1;
       const x=tree[0]+(rand(i+31)-.5)*120+Math.sin(i+t*.83)*18+p*92*s.wind;
       const y=tree[1]-tree[2]*220+p*280;
       c.globalAlpha=Math.min(1,p*8,(1-p)*7)*.91;
       at(x,y,1,()=>{
         c.rotate(i+t*1.7);
         oval(0,0,3.8,1+Math.abs(Math.sin(i+t))*1.2,i%3?'#ffc9dd':'#fff3e9');
       });
     }
   }
   if(s.season===2&&s.dark>.24&&s.rain<.18){
     for(let i=0;i<36;i++){
       const x=833+rand(i)*750+22*Math.cos(i+t*.37);
       const y=492+rand(i+5)*133+17*Math.sin(i+t*.69);
       const pulse=Math.max(0,Math.sin(t*(.7+rand(i)*.8)+i*4));
       if(pulse<.09)continue;
       c.globalAlpha=clamp((s.dark-.24)*2)*pulse*(1-s.rain*5);
       const g=c.createRadialGradient(x,y,0,x,y,12);
       g.addColorStop(0,'#edff70bd');g.addColorStop(1,'#dcff5600');
       rect(x-12,y-12,24,24,g);oval(x,y,1.7,1.7,'#ffffac');
     }
   }
   c.restore();
 };
 town.moon=(x,y,s)=>{
   const phase=s.lunar*2*Math.PI;
   c.save();c.translate(x,y);
   const alpha=c.globalAlpha;
   c.globalAlpha=alpha*s.moonlight;glow(0,0,178,'#fff3bd9e');
   c.globalAlpha=alpha;oval(0,0,25,25,'#363e60');
   if(s.lunar>.5)c.scale(-1,1);
   c.beginPath();c.arc(0,0,25,-Math.PI/2,Math.PI/2);
   for(let j=0;j<=60;j++){
     const a=j*Math.PI/60;
     c.lineTo(25*Math.sin(a)*Math.cos(phase),25*Math.cos(a));
   }
   c.closePath();c.clip();rect(-25,-25,50,50,'#fff5ce');
   for(let i=0;i<45;i++)oval(rand(i)*30-15,rand(i+16)*32-16,rand(i+3)*4,3,'#daaf9a21');
   c.restore();
 };
})();
