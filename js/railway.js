(()=>{
 const {c,rect,line,path,oval,grad,glow,rand}=town.draw;
 const west=848,east=1552,span=east-west,rail=420;
 const types=[null,
   {count:3,pitch:61,speed:55,color:'#b75040'},
   {count:4,pitch:65,speed:47,color:'#327475'},
   {count:5,pitch:64,speed:43,color:'#394e80'},
   {count:7,pitch:45,speed:34,color:'#994e39'}
 ];
 const stationX=1068;
 // Constant acceleration over three seconds at both ends of a station stop.
 function distance(r,t){
   const age=t-r.start,v=r.speed;
   if(r.id!==1)return age*v;
   const stop=(r.d===1?stationX-west:east-stationX)+r.pitch*r.count/2;
   const arrival=stop/v+1.5,u=age-arrival;
   if(u< -3)return age*v;
   if(u<0)return stop-v*u*u/6;
   if(u<8)return stop;
   if(u<11)return stop+v*(u-8)**2/6;
   return (age-11)*v;
 }
 let mode=-1,next=0,direction=1,run=null;
 function schedule(s,t){
   const selected=town.settings.railway;
   if(mode!==selected){
     mode=selected;run=null;next=t+(mode===0?10:0);
   }
   if(mode===5)return;
   if(!run&&t>=next){
     const h=s.h;
     const id=mode||(h<6?4:h<9?1:h<17?2:h<21?1:3);
     run={...types[id],id,start:t,d:direction,beat:-1};
     direction=-direction;
     next=t+(id===4?600:300)+Math.random()*(id===4?120:420);
   }
   if(!run)return;
   const r=run,dist=distance(r,t),len=r.count*r.pitch;
   if(dist>span+len){
     run=null;
     if(mode)next=t+5;
     return;
   }
   r.x=r.d===1?west+dist:east-dist;
   const center=dist-len/2,beat=Math.floor(dist/32);
   if(beat!==r.beat){
     r.beat=beat;
     const strength=Math.max(0,1-Math.abs(center-span/2)/370);
     if(strength>.08)town.railClick(r.d*(center/span-.5),strength);
   }
 }
 function station(s){
   c.save();c.translate(stationX,rail);
   const ink='#34394e',snow=s.season===4,lights=s.light;
   rect(-66,-42,132,42,grad(-42,0,'#a47968','#694f54'));
   path('#494461',-74,-40,-60,-55,60,-55,74,-40);
   if(snow)line('#dde4ec',3,-73,-41,-60,-55,60,-55,73,-41);
   for(const side of [-1,1]){
     rect(side*52-3,-61,6,11,'#664c50');
     rect(side*52-5,-63,10,3,ink);
     for(let j=0;j<3;j++){
       const x=side*(25+j*15);
       rect(x-5,-37,10,17,ink);oval(x,-37,5,4,ink);
       c.globalAlpha=.18+.82*lights;
       rect(x-3,-36,6,14,'#ffd895');oval(x,-36,3,3,'#ffd895');
       c.globalAlpha=1;rect(x-1,-39,1.5,16,ink);
     }
   }
   rect(-18,-60,36,60,'#ba8c72');
   path(ink,-23,-58,0,-80,23,-58);
   if(snow)line('#edf0f9',3,-22,-59,0,-80,22,-59);
   rect(-18,-58,36,3,'#664f54');
   rect(-12,-31,24,31,ink);
   // Keep the display clear of the overhead wire and passing trains.
   const minutes=Math.floor(s.h*60+1e-8)%1440;
   const two=n=>String(n).padStart(2,'0');
   const time=two(Math.floor(minutes/60))+':'+two(minutes%60);
   rect(-23,-54,46,19,ink);
   rect(-21,-52,42,15,'#101722');
   c.font='bold 13px Consolas, monospace';
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#ffdc87';
   c.shadowColor='#ffad39';c.shadowBlur=lights*2;
   c.fillText(time,0,-44,39);
   c.restore();
 }
 function platform(s,t){
   c.save();c.translate(stationX,rail);
   const ink='#33354a',winter=s.season===4;
   rect(-104,-2,208,6,'#655764');
   rect(-104,-2,208,2,winter?'#e4edf1':'#d7b688');
   for(const side of [-1,1]){
     const x=side*95;
     rect(x,-23,2,22,ink);rect(x-2,-25,6,5,ink);
     if(s.light>.1){
       glow(x,-23,17,'rgba(255,180,90,'+s.light*.68+')');
       rect(x-1,-24,4,3,'#ffecb6');
     }
   }
   if(s.h>=6&&s.h<22)for(let i=0;i<Math.min(7,Math.round(town.settings.people/20));i++){
     const x=-76+i*26+Math.sin(t*.45+i)*5;
     oval(x,-11,1.65,1.7,'#d7af95');
     rect(x-1.6,-10,3.2,6,['#333345','#9d4840','#435673'][i%3]);
     rect(x-1,-5,2,4,ink);
   }
   c.restore();
 }
 function bridge(s,c){
   const stone=grad(rail,rail+48,'#897875','#454963');
   for(let x=west;x<east;x+=64){
     c.beginPath();c.moveTo(x,rail+54);c.lineTo(x,rail+4);
     c.lineTo(x+64,rail+4);c.lineTo(x+64,rail+54);
     c.lineTo(x+59,rail+54);c.arc(x+32,rail+36,27,0,Math.PI,true);
     c.lineTo(x+5,rail+54);c.closePath();c.fillStyle=stone;c.fill();
     c.beginPath();c.arc(x+32,rail+36,26,Math.PI,2*Math.PI);
     c.strokeStyle='#393953';c.lineWidth=4;c.stroke();
     rect(x+1,rail+11,4,36,'#41385069');
     rect(x+29,rail+7,6,5,'#c1a796');
   }
   rect(west,rail,span,6,'#32364e');
   rect(west,rail+2,span,2,s.season===4?'#e7eafa':'#b99b87');
   for(let x=west;x<east;x+=88){
     rect(x,rail-30,1.5,30,'#44495a');
     line('#3f4356',1,x-3,rail-27,x+6,rail-27);
     c.beginPath();c.moveTo(x,rail-27);c.quadraticCurveTo(x+44,rail-24,x+88,rail-27);
     c.strokeStyle='#3c415aba';c.lineWidth=.85;c.stroke();
   }
 }
 function train(s){
   const r=run,lit=Math.max(s.light,r.id===3 ? .9 : 0);
   c.save();c.beginPath();c.rect(west-5,rail-37,span+10,38);c.clip();
   c.translate(r.x,rail);c.scale(r.d,1);
   for(let i=0;i<r.count;i++){
     const x=-r.pitch*(i+1),w=r.pitch-2,freight=r.id===4&&i>0;
     rect(x,-5,r.pitch,3,'#22263c');
     for(const a of [7,w-7])oval(x+a,-2,3,2,'#24283b');
     if(freight){
       rect(x,-16,w,12,['#80504a','#546d78','#98694c'][i%3]);
       for(let j=3;j<w;j+=5)rect(x+j,-15,1,10,'#29283c66');
       rect(x,-17,w,2,'#414256');
       continue;
     }
     rect(x,-19,w,15,r.color);
     rect(x,-20,w,2,'#c6c4bd');
     rect(x,-17,w,9,'#ddd4bb');
     rect(x+2,-16,w-4,7,'#293850');
     for(let j=4;j<w-5;j+=7){
       rect(x+j,-15,5,5,'#849bad');
       c.globalAlpha=lit;
       rect(x+j,-15,5,5,rand(i*17+j)>.18?'#ffde95':'#bd8959');
       c.globalAlpha=1;
     }
     rect(x+9,-17,5,13,r.color);
     if(!i){
       line('#34364a',1.3,x+15,-20,x+24,-25,x+20,-26);
       path(r.color,-9,-18,-3,-18,0,-8,0,-4,-9,-4);
       rect(-7,-16,4,6,'#253850');
       glow(-2,-7,14,'#ffd56ba6');rect(-3,-8,3,3,'#fffada');
     }
   }
   glow(2-r.pitch*r.count,-7,8,'#ff453197');rect(1-r.pitch*r.count,-8,2,2,'#ff604c');
   c.restore();
 }
 function fir(u,y,h,winter){
   path('#314757',u-h*.29,y,u,y-h,u+h*.29,y);
   path('#3d5661',u-h*.29,y,u,y-h,u-1,y);
   if(winter)path('#94a9bb',u-h*.16,y-h*.45,u,y-h,u+h*.13,y-h*.48);
 }
 function hillside(x,d,s,c){
   c.save();c.translate(x,rail);c.scale(d,1);
   const winter=s.season===4;
   path('#435467',-121,54,-109,-15,-64,-52,-32,-44,-13,-39,3,-32,13,-15,17,8,36,54);
   for(let j=0;j<24;j++){
     const u=-114+rand(j+x)*102,y=-Math.min(43,110+u,22-u)+rand(j)*11;
     fir(u,y,11+rand(j+77)*23,winter);
   }
   // Recessed stone portal with a shaded inner reveal.
   function arch(cx,r,color){
     c.beginPath();c.moveTo(cx-r,1);c.lineTo(cx-r,-14);
     c.arc(cx,-14,r,Math.PI,2*Math.PI);c.lineTo(cx+r,1);
     c.closePath();c.fillStyle=color;c.fill();
   }
   arch(-4,15,'#364354');
   arch(-3,14,grad(-29,0,'#686974','#4b5261'));
   for(let i=1;i<8;i++){
     const angle=i*Math.PI/8,u=Math.cos(angle),v=Math.sin(angle);
     line('#32394b88',.8,-3+11*u,-14-11*v,-3+14*u,-14-14*v);
   }
   arch(-3,11.5,'#303949');arch(-5,10.5,'#1c2639');
   // The deck continues into both openings; masonry supports the last span.
   path('#505466',-15,0,14,0,14,10,7,17,7,45,-15,45);
   rect(-12,0,27,6,'#32364e');
   rect(-10,2,26,2,winter?'#bccbd7':'#887c75');
   path('#394c5b',-45,-31,-19,-25,-10,-8,-6,5,5,13,16,30,30,54,-50,54);
   for(const [u,y,h] of [[-25,-8,32],[-16,1,25],[-10,7,18],[-3,14,13],[8,27,16],[19,37,11]])
     fir(u,y,h+rand(x+u)*5,winter);
   c.restore();
 }
 town.railway=(s,t)=>{
   schedule(s,t);
   s.train=run;
   if(mode===5)return;
   c.save();
   station(s);
   town.draw.cached('viaduct',s.season===4,720,330,960,150,ctx=>{
     bridge(s,ctx);
     hillside(west,1,s,ctx);hillside(east,-1,s,ctx);
   });
   if(run){
     train(s);
     for(const [x,d] of [[west,1],[east,-1]]){
       const shade=c.createLinearGradient(x-5*d,0,x+10*d,0);
       shade.addColorStop(0,'#1c2639');shade.addColorStop(1,'#1c263900');
       rect(x-5*d,rail-23,15*d,23,shade);
     }
   }
   platform(s,t);
   c.restore();
 };
 town.railReflection=(s,t)=>{
   if(!run||s.ice>=1||!s.light)return;
   c.save();
   for(let i=0;i<run.count;i++){
     if(run.id===4&&i)break;
     for(let j=0;j<6;j++){
       const x=run.x-run.d*run.pitch*(i+(j+.5)/6);
       if(x<west||x>east||Math.abs(x-1302)<26)continue;
       for(let k=0;k<4;k++){
         c.globalAlpha=.35*s.light*(1-s.ice)*(1-k*.19);
         rect(x+Math.sin(t*2+k+j)*3,430+k*4,5+k,1.7,'#ffcd79');
       }
     }
   }
   c.restore();
 };
})();
