(()=>{
 const D=town.draw,{c,at,grad,rect,oval,path,line,rand,glow}=D;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const top=409,bottom=579;
 let ice=0,lastSplash=-1;
 function ring(x,y,u,r){
   if(u<0||u>=1)return;
   c.save();c.globalAlpha*=1-u;
   c.beginPath();c.ellipse(x,y,1+r*u,1+r*u*.22,0,0,2*Math.PI);
   c.strokeStyle='#e3f8ffcc';c.lineWidth=1.3;c.stroke();c.restore();
 }
 function surface(s,t){
   const L=D.L,W=1600-2*L;
   const breeze=Math.min(2,s.wind),clock=t*.7+s.drift;
   c.save();c.beginPath();c.rect(L,top,W,bottom-top);c.clip();
   const water=grad(top,bottom,s.far,'#347980');
   water.addColorStop(.42,'#598ba2');
   rect(L,top,W,bottom-top,water);
   c.globalAlpha=s.dark*.82;
   rect(L,top,W,bottom-top,grad(top,bottom,'#35426a','#142f4d'));
   c.globalAlpha=1;
   const moon=s.skyMoon;
   const shine=moon?'#bce3ff':s.dark>.16?'#ffbf81':'#fff1c1';
   const light=s.skyExposure*(moon?s.moonlight:1);
   // Broken columns of light under the opposite row of windows.
   for(let i=0;i<63;i++){
     if(rand(i+20)<=.28)continue;
     const x=789+i*15;
     c.globalAlpha=.12+.62*s.light;
     for(let j=0;j<6;j+=town.settings.quality===2?2:1){
       const w=2+rand(i+j)*6;
       rect(x-w/2+Math.sin(j*3+clock+i)*breeze*2,top+2+j*3,w,2,'#ffd39299');
     }
   }
   if(light>.001)for(let j=0;j<110;j++){
     const p=j/110,y=top+p*158;
     const width=15+92*p;
     const x=s.skyX+(rand(j+6)-.5)*width+Math.sin(j*.83+clock)*(3+breeze*3);
     c.globalAlpha=light*(.34+.3*Math.sin(j+clock*.83))*(1-p*.6);
     rect(x-width*.28,y,width*(.2+.65*rand(j)),1.9,shine);
   }
   const ripples=[280,185,110][town.settings.quality];
   for(let i=0;i<ripples;i++){
     const p=rand(i+211),angle=i*4+clock*(.45+rand(i+70));
     const y=top+4+p*166+Math.sin(angle)*(1+breeze)*p;
     const x=773+rand(i)*(860-L)+Math.cos(angle)*(3+5*breeze);
     const width=(6+rand(i+27)*43)*(.6+p);
     c.globalAlpha=(.09+.13*breeze)*(.65+.35*Math.sin(angle));
     rect(x,y,width,1+p,i%3?'#e1faff':'#0f344d');
   }
   c.restore();
 }
 function freeze(){
   if(!ice)return;
   c.save();
   const L=D.L,W=1600-2*L;
   const edge=[];
   for(let x=Math.floor(L);x<1608-L;x+=8){
     const y=bottom+16-ice*205+(Math.sin(x*.024)*8+rand(x)*6);
     edge.push(x,Math.max(top,y));
   }
   c.beginPath();
   for(let i=0;i<edge.length;i+=2)c.lineTo(edge[i],edge[i+1]);
   c.lineTo(1600-L,bottom);c.lineTo(L,bottom);c.clip();
   rect(L,top,W,170,grad(top,bottom,'#b3d2e789','#a8cbe1'));
   for(let j=0;j<72;j++){
     const x=795+rand(j)*(830-L),y=top+rand(j+92)*162;
     line('#f1f8ff82',1.3,x,y,x+16,y-3,x+25,y-2,x+51,y-7);
     if(j%4===0)oval(x,y,19,3,'#ebf3ff7b');
   }
   rect(L,top,W,4,'#e3f4ff99');
   c.restore();
 }
 function skaters(s,t){
   if(ice<.94||!town.settings.people||s.rain>.2)return;
   c.save();c.globalAlpha=clamp((ice-.94)/.06)*clamp((.9-s.dark)*4);
   if(!c.globalAlpha){c.restore();return}
   for(let i=0;i<4;i++){
     const u=t*(.22+i*.021)+i*1.72;
     const x=1150+Math.sin(u)*(140+i*18),y=439+i*20+7*Math.cos(u);
     const stride=Math.sin(6*u+i),coat=['#c84152','#376894','#e28a3e','#447664'][i];
     at(x,y,.36+(y-432)*.0023,()=>{
       c.scale(Math.cos(u)>0?1:-1,1);
       oval(0,0,19,3,'#2d4d7955');
       line('#ffffffad',1.8,-41,2,-23,0,-10,1);
       for(const side of [-1,1]){
         const f=side*stride,foot=-6+f*10,Y=-2-Math.max(0,-f)*7;
         line('#25334a',4,-1,-18,4+f*3,-11,foot,Y);
         line('#fffefa',2,foot-4,Y+2,foot+6,Y+2);
       }
       line(coat,12,0,-20,4,-33);
       line(coat,4,-11,-30+stride*4,4,-32,19,-28-stride*5);
       oval(7,-41,6,7,'#ffd0a1');oval(5,-46,7,5,coat);oval(4,-51,3,3,'#ffecdb');
       line('#ffdf9a',3,9,-35,1,-36,-13,-39+stride*2);
     });
   }
   c.restore();
 }
 function fish(s,t){
   const time=t%21,n=Math.floor(t/21);
   if(time>2.6||s.dark>.82||s.rain>.6)return;
   const x=[1060,1310,958,1105][n%4],y=486+rand(n)*16;
   ring(x,y,time/1.6,22);
   if(time<.92){
     const u=time/.92;
     at(x+57*u,y-112*u*(1-u),1,()=>{
       c.rotate(Math.atan2(112*(2*u-1),57));
       path('#c1dada',-6,0,-13,-5,-12,5);
       oval(0,0,9,4,'#30535e');oval(1,1,7,2.5,'#c7ddd5');oval(5,-1,1,1,'#141932');
     });
   }else{
     const p=time-.92;
     if(p<.16&&lastSplash!==n){
       lastSplash=n;
       town.splash?.((x+57-800)/800);
     }
     ring(x+57,y,p/1.65,32);ring(x+57,y,(p-.17)/1.4,22);
     for(let i=0;i<8;i++){
       const h=p*(61+rand(i)*49)-200*p*p;
       if(h>0)oval(x+57+(rand(i+40)-.5)*95*p,y-h,1.3,1.8,'#e6f4ff');
     }
   }
 }
 function gulls(s,t){
   if(s.dark>.76||s.rain>.55)return;
   for(let i=0;i<3;i++){
     const age=(t+6-i*2.7)%54;
     if(age<0||age>39)continue;
     const u=clamp((age-10)/17),x=1090+i*47+u*34+Math.min(0,age-10)*38+Math.max(0,age-27)*40;
     const y=456+i*7-110*Math.max(0,1-age/10)**2-1.6*Math.max(0,age-27)**2+Math.sin(t*2+i);
     const fly=age<10||age>27;
     if(!fly){ring(x,y+3,(age-10)/1.7,17);oval(x,y+4,10,1.5,'#1d355b77')}
     at(x,y,.86,()=>{
       oval(0,0,9,3.8,'#fff7e2');oval(6,-4,4,4,'#fff7e2');
       path('#eda549',9,-5,15,-3,9,-2);oval(7,-5,.9,.9,'#292442');
       if(fly){
         const flap=Math.sin(age*7)*12;
         for(const d of [-1,1])line('#fcf5e6',3,0,-2,d*10,-6+flap*.55,d*19,flap);
       }else path('#8292a3',-12,-2,3,-2,-4,2);
     });
   }
 }
 function ferry(s,t){
   if(s.dark<.45)return;
   const x=730+((t*13+405)%(960-D.L)),y=467+Math.sin(t*1.3);
   c.save();c.globalAlpha=clamp((s.dark-.45)*2.1);
   at(x,y,1,()=>{
     for(let i=0;i<15;i++){
       const w=12+rand(i)*34;
       rect(-w/2+Math.sin(t*3+i)*8,i*2,w,1.7,'#ffcb656e');
       rect(-43-i*3,i*.48,15,1,'#cce8ff88');
     }
     path('#17243c',-45,-11,46,-12,34,0,-35,0);
     rect(-29,-25,54,13,'#6a4950');rect(-33,-27,62,3,'#ead2a3');
     for(let j=0;j<6;j++)rect(-26+j*9,-23,6,9,'#ffdf89');
     rect(3,-34,17,7,'#edd0a3');rect(6,-33,12,5,'#ffc251');
     line('#ce8460',2,-42,-10,42,-11);
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<6;j++)glow(-23+j*9,-18,11,'#ffb84794');
     c.restore();
     glow(-39,-14,9,'#ff5e58ee');glow(37,-15,14,'#fff5b4ed');
     glow(0,-18,44,'#ffd26c55');
   });
   c.restore();
 }
 function pier(s){
   path('#20334766',1054,526,1134,526,1143,579,1075,579);
   path('#5b3940',1060,517,1122,517,1129,583,1080,583);
   for(let i=0;i<12;i++){
     const y=517+i*5.5;
     line(i%2?'#b6815c':'#cc9768',4.6,1060+i*1.75,y,1122+i*.55,y);
   }
   for(const [x,y] of [[1060,519],[1121,519],[1071,550],[1125,550],[1080,580],[1129,580]]){
     rect(x-3,y-17,6,23,'#503843');oval(x,y-17,4,2,s.season===4?'#f3fcff':'#deb682');
     if(y===519){rect(x-2,y-23,4,6,'#ffe3ab');if(s.light>.15)glow(x,y-20,20,'#ffc973bf')}
   }
 }
 town.lake=(s,t)=>{
   ice=clamp(ice+(s.season===4?1:-1)*s.dt/18);
   s.ice=ice;
   surface(s,t);town.railReflection(s,t);freeze();
   if(s.season===4)skaters(s,t);
   else if(ice<.12){
     town.boats(s,t);ferry(s,t);fish(s,t);gulls(s,t);town.ducks(s,t);
   }
   town.mist(s,t);
   pier(s);
 };
})();
