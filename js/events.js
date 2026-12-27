(()=>{
 const D=town.draw,{c,at,rect,line,path,oval,grad,rand,glow}=D;
 const clamp=x=>Math.max(0,Math.min(1,x));

 // Preview presets affect the scene only while selected.
 const demos=[null,[2,5.4],[2,14],[2,23],[4,22],[4,13],[4,0],[2,20,4],[1,16],null,[2,22]];
 town.demo=()=>demos[town.settings.events];
 const duration=[0,68,42,2,85,180,60,27,42,0,36];
 let nextSatellite=0,lastMode=-1,start=0,kind=0,next=0,afterRain=false,celebrated=false,bolt=-1;
 function begin(id,t){
   kind=id;start=t;bolt=-1;
   next=t+duration[id]+25+Math.random()*65;
 }
 town.events=(s,t)=>{
   const mode=town.settings.events;
   if(kind===6&&!mode&&s.calendar.id!==7&&!s.newYear)kind=0;
   if(!s.newYear)celebrated=false;
   if(mode!==lastMode){
     lastMode=mode;begin(town.demo()?mode:0,t);afterRain=false;
   }
   if(mode===9)return;
   if(mode){
     if(t-start>=duration[mode])begin(mode,t);
   }else{
     if(t-start>=duration[kind])kind=0;
     if(s.rain>.5)afterRain=true;
     const dry=s.rain<.08&&s.snow<.08;
     const clear=dry&&s.cloud<.5&&s.fog<.55;
     if((kind===5&&s.season!==4)||(kind===7&&s.rain<.12)||
        (kind===4&&(s.dark<.55||s.season!==4))||(kind===8&&!dry))kind=0;
     if(s.newYear&&!celebrated){
       begin(6,t);celebrated=true;
     }else if(afterRain&&s.rain<.08){
       afterRain=false;
       if(kind!==6&&s.season!==4&&dry&&s.dark<.25&&Math.random()<.65)begin(8,t);
     }else if(!kind&&t>=next){
       next=t+12+Math.random()*15;

       const roll=Math.random();
       if(s.live?s.live.thunder&&s.rain>.1:s.rain>.55&&s.season!==4&&roll<.25)begin(7,t);
       else if(clear&&Math.abs(s.h-s.rise)<1.1&&roll<.42)begin(1,t);
       else if(clear&&s.dark>.8&&s.season===4&&roll<.09)begin(4,t);
       else if(clear&&s.dark>.72&&t>=nextSatellite&&roll<.28){
         begin(10,t);nextSatellite=t+240+Math.random()*240;
       }
       else if(clear&&s.dark>.8&&roll<.49)begin(3,t);
       else if(s.season===4&&s.dark<.3&&town.settings.people&&roll<.18)begin(5,t);
       else if(clear&&s.dark<.3&&roll<.32)begin(2,t);
     }
   }
   if(!kind)return;
   const age=t-start,len=duration[kind];
   s.event={kind,age,u:age/len,alpha:clamp(Math.min(age,len-age)/Math.min(3,len*.15))};
   if(kind===7&&s.rain>.1){
     const n=Math.floor(age/9),a=age%9;
     if(a>3&&a<3.25&&bolt!==n){bolt=n;town.thunder?.()}
   }
 };
 function aurora(t){
   c.globalCompositeOperation='screen';
   for(let j=0;j<2;j++){
     const g=grad(-130,0,'#bf76ff00',j?'#75cdf680':'#47e8afaa');
     for(let i=0;i<240;i++){
       const x=250+i*5,y=90+35*j+32*Math.sin(i*.039+t*.32+j)+16*Math.cos(i*.083-t*.23);
       c.save();c.translate(x,y);c.transform(1,0,-.24,1,0,0);
       c.globalAlpha*=Math.sin(i*Math.PI/240)*(.64+.25*Math.sin(i*.17+t)+.11*rand(i));
       rect(-1,-130,6,130,g);rect(-1,0,6,16,grad(0,16,j?'#64baff77':'#57ecbd99','#62ccef00'));
       c.restore();
     }
   }
 }
 function balloon(t,u,dx=0,dy=0,z=.87,palette){
   at(650+650*u+dx,152-85*u+dy+5*Math.sin(t*.66),z,()=>{
     c.rotate(.05*Math.sin(t*.8));
     for(const d of [-1,1])line('#533448',1.5,d*12,18,d*6,39);
     rect(-7,36,14,10,'#724133');rect(-8,35,16,3,'#ecab66');
     for(let i=0;i<4;i++){
       const r=[39,29,18,8][i];
       c.beginPath();c.moveTo(0,-57);c.bezierCurveTo(r*1.5,-57,r*1.25,-8,r*.28,24);
       c.lineTo(-r*.28,24);c.bezierCurveTo(-r*1.25,-8,-r*1.5,-57,0,-57);
       c.fillStyle=(palette||['#a64854','#ffbc78','#db5546','#ffdb95'])[i];c.fill();
     }
     rect(-10,22,20,4,'#653443');
   });
 }
 function fireworks(t){
   const palette=['#ffc66d','#fb8799','#8de7ea','#dec1ff'];
   for(let n=0;n<40;n++){
     const a=t-n*1.5;
     if(a<0||a>3.9)continue;
     const x=690+rand(n)*660,y=65+rand(n+12)*80;
     if(a<1){line('#ffdf9a',2,x,y+210*(1-a),x,y+210*(1-a)+18);continue}
     const p=(a-1)/2.9,col=palette[n%4];
     c.save();c.globalAlpha*=1-p*p;
     glow(x,y,95,col+'80');
     for(let j=0;j<68;j++){
       const angle=j*2.4,r=(60+65*rand(j+n))*(1-Math.exp(-4*p));
       const dx=r*Math.cos(angle),dy=r*Math.sin(angle);
       line(col,3.4,x+dx*.80,y+dy*.80+p*p*84,x+dx,y+dy+p*p*95);
       oval(x+dx,y+dy+p*p*95,2.4,2.4,'#fffada');
     }
     c.restore();
   }
 }
 town.snowman=(s,t)=>{
   if(s.event?.kind!==5)return;
   const a=s.event.age;
   c.save();c.globalAlpha=s.event.alpha;
   at(1149,645,1,()=>{
     oval(0,0,29,5,'#43597755');
     const ball=(x,y,r)=>oval(x,y,r,r,grad(y-r,y+r,'#fffdf4','#adc6dc'));
     ball(-48*clamp(1-a/6),-15,17);
     if(a>6){
       const p=clamp((a-6)/5);
       ball(36*(1-p),-12-25*p,13);
     }
     if(a>11){
       const p=clamp((a-11)/4);
       ball(-24*(1-p),-28-29*p,10);
     }
     if(a>15){
       for(const d of [-1,1]){
         oval(4*d,-59,1.4,1.6,'#323044');
         line('#613c33',2,10*d,-38,24*d,-45,27*d,-51);
       }
       for(let j=0;j<3;j++)oval(0,-38+j*8,2,2,'#30304a');
       path('#e87d30',-2,-57,13,-54,-2,-53);
       line('#c74b45',5,-11,-47,10,-47,13,-33);
     }
     if(a>19){rect(-8,-78,16,13,'#2d334c');rect(-12,-67,24,3,'#252742');rect(-8,-71,16,3,'#c74b45')}
   });
   if(town.settings.people&&a<30){
     for(const d of [-1,1]){
       const approach=clamp(a/6),leave=clamp((a-21)/9);
       const dx=26+54*(1-approach)+85*leave;
       town.person({x:1149+d*dx,y:650,i:d+8,child:true,d:leave?d:-d,
         phase:dx/6,pose:a<6||leave?'walk':'talk',opacity:1-leave},t,s);
     }
   }
   c.restore();
 };
 town.snowman=(s,t)=>{
   if(s.event?.kind!==5)return;
   const a=s.event.age;
   c.save();c.globalAlpha=s.event.alpha;
   at(1149,645,1,()=>{
     oval(0,0,29,5,'#43597755');
     const ball=(x,y,r)=>oval(x,y,r,r,grad(y-r,y+r,'#fffdf4','#adc6dc'));
     ball(-48*clamp(1-a/6),-15,17);
     if(a>6){
       const p=clamp((a-6)/5);
       ball(36*(1-p),-12-25*p,13);
     }
     if(a>11){
       const p=clamp((a-11)/4);
       ball(-24*(1-p),-28-29*p,10);
     }
     if(a>15){
       for(const d of [-1,1]){
         oval(4*d,-59,1.4,1.6,'#323044');
         line('#613c33',2,10*d,-38,24*d,-45,27*d,-51);
       }
       for(let j=0;j<3;j++)oval(0,-38+j*8,2,2,'#30304a');
       path('#e87d30',-2,-57,13,-54,-2,-53);
       line('#c74b45',5,-11,-47,10,-47,13,-33);
     }
     if(a>19){rect(-8,-78,16,13,'#2d334c');rect(-12,-67,24,3,'#252742');rect(-8,-71,16,3,'#c74b45')}
   });
   if(town.settings.people&&a<30){
     for(const d of [-1,1]){
       const approach=clamp(a/6),leave=clamp((a-21)/9);
       const dx=26+54*(1-approach)+85*leave;
       town.person({x:1149+d*dx,y:650,i:d+8,child:true,d:leave?d:-d,
         phase:dx/6,pose:a<6||leave?'walk':'talk',opacity:1-leave},t,s);
     }
   }
   c.restore();
 };
 town.skyEvent=s=>{
   if(!s.event)return;
   const {kind:k,age:t,u,alpha}=s.event;
   c.save();c.globalAlpha=alpha;
   if(k===1){
     c.globalAlpha*=s.sunlight;
     if(s.season===2){
       balloon(t+4,u,125-48*u,-26,.46,['#346675','#f3d996','#347c87','#ffeaba']);
       balloon(t+1,u,-135+39*u,19,.59,['#71466b','#ffa887','#a65366','#ffe2a1']);
     }
     balloon(t,u);
   }
   if(k===10){
     const x=D.L+u*(1600-2*D.L),y=143-105*u-26*Math.sin(u*Math.PI);
     c.globalAlpha*=s.sunlight*Math.min(1,s.light*1.5);
     glow(x,y,10,'#c7e9ffc7');oval(x,y,1.9,1.9,'#f1ffff');
   }
   if(k===2){
     at(D.L-35+u*(2070-2*D.L),135-u*102,1,()=>{
       c.rotate(-.05);
       const g=c.createLinearGradient(-400,0,0,0);g.addColorStop(0,'#fffaed00');g.addColorStop(1,'#fffaedcc');
       for(const y of [-2,2])path(g,-400,y-5,-14,y-1,-14,y+1,-400,y+5);
       path('#fff6de',-17,-2,-4,-2,-11,-13,-6,-13,4,-2,15,-1,18,1,4,2,-7,11,-11,11,-4,2,-16,2);
       path('#b94d42',-17,1,-21,-7,-17,-7,-11,0);
     });
   }
   if(k===3){
     const x=1250-u*580,y=5+u*194;
     const g=c.createLinearGradient(x,y,x+170,y-57);
     g.addColorStop(0,'#fffbe6');g.addColorStop(1,'#98cfff00');
     path(g,x,y-2,x+170,y-57,x,y+2);glow(x,y,15,'#fff5b9dd');
   }
   if(k===4)aurora(t);
   if(k===6){c.globalCompositeOperation='screen';fireworks(t)}
   if(k===7&&s.rain>.1){
     const a=t%9-1,n=Math.floor(t/9);
     if(a>=0&&a<.85){
       c.globalAlpha=Math.exp(-3*a);
       rect(D.L,D.T,1600-2*D.L,440-D.T,'#dfecff33');
       let x=830+rand(n+5)*370;
       for(let j=0;j<19;j++){
         const y=j*15,X=x+rand(j+40*n)*48-28;
         line('#b8baff99',8,x,y,X,y+15);line('#fffaff',4,x,y,X,y+15);
         if(j%5===3)line('#edeaff',1.2,x,y,x+25,y+9,x+19,y+14,x+47,y+35);
         x=X;
       }
     }
   }
   if(k===8){
     c.globalAlpha*=.42;
     ['#ff6a65','#ffa852','#fff785','#8aea92','#65d7ff','#9291ff','#d89cff'].forEach((col,i)=>{
       c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.arc(895,455,408-i*6,Math.PI,2*Math.PI);c.stroke();
     });
   }
   c.restore();
 };
})();
