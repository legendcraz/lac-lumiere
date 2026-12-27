(()=>{
 const {c,at,rect,line,path,oval,grad,glow,rand}=town.draw;


 const preview=[null,[4,17],[1,11],[1,13],[2,19],[3,20],[4,18],[4,0],[0,17]];
 let last=-1,elapsed=0;
 town.calendar=(date,dt)=>{
   const {holiday=0,birthmonth,birthday,events}=town.settings;
   const m=date.getMonth()+1,d=date.getDate(),key=100*m+d;
   if(last!==holiday){last=holiday;elapsed=0}else elapsed+=dt;
   let id=holiday;
   if(!id){
     if(key===1231||key===101)id=7;
     else if(m===birthmonth&&d===birthday)id=8;
     else if(key===214)id=1;
     else if(key===308)id=2;
     else if(key>=501&&key<=507)id=3;
     else if(key===621)id=4;
     else if(key===1031)id=5;
     else if(key>=1215&&key<=1230)id=6;
   }
   if(id===9)id=0;
   const demo=preview[holiday],seconds=date.getHours()*3600+date.getMinutes()*60+date.getSeconds();
   let remaining=0,newYear=false,year=date.getFullYear()+(key===101?0:1);
   if(id===7){
     if(demo){
       const age=elapsed%75;
       remaining=Math.max(0,10-Math.floor(age));newYear=age>=10&&age<70;
     }else{
       if(key===1231&&seconds>=86390)remaining=86400-seconds;
       newYear=key===101&&seconds<60;
     }
   }
   const hour=id===7&&(remaining||newYear)?(remaining?24-remaining/3600:(demo?elapsed%75-10:seconds)/3600):demo?.[1];
   const market=[3,4,6,7].includes(id);
   return {id,season:demo?.[0],hour,remaining,newYear,year,market,
     fireworks:newYear&&events!==9};
 };
 const cream='#ffe6aa',ink='#30243c',red='#b43840',green='#206158';
 const colors=['#ef6971','#f5b940','#63bfa2','#e696c3','#82bbef'];
 function heart(x,y,z){
   at(x,y,z,()=>{
     oval(-4,0,5,5,'#ee5267');oval(4,0,5,5,'#ee5267');
     path('#ee5267',-9,1,0,11,9,1);oval(-5,-2,2,1,'#ffb6b1');
   });
 }
 function flower(x,y,k){
   for(let j=0;j<5;j++)oval(x+3*Math.sin(j*1.257),y+3*Math.cos(j*1.257),3,3,colors[k%4]);
   oval(x,y,2,2,cream);
 }
 function bouquet(x,y,n){
   for(let i=0;i<9;i++){
     const X=x+(i%5-2)*6,Y=y-21-rand(i+n)*16;
     line('#325c38',2,x,y,X,Y);flower(X,Y,i+n);
   }
   path('#bd6341',x-11,y-16,x+11,y-16,x+8,y,x-8,y);
   rect(x-12,y-17,24,4,cream);
 }
 function pumpkin(x,y,z,t){
   at(x,y,z,()=>{
     line(green,4,0,-18,2,-25,6,-26);
     for(const i of [-1,1,0])oval(i*8,-10,9,11,i?'#c85220':'#ed8029');
     const light='#fff29e';
     for(const i of [-1,1])path(light,i*4,-11,i*10,-11,i*6,-16);
     line(light,2,-9,-7,-5,-4,0,-6,5,-4,9,-7);
     glow(0,-9,24,'rgba(255,137,19,'+(.34+.11*Math.sin(t*5+x))+')');
   });
 }
 function garland(x,end,y,id,t){
   const count=Math.ceil((end-x)/26);
   const Y=i=>y+23*Math.sin(Math.PI*i/count);
   for(let i=0;i<count;i++){
     const X=x+(end-x)*i/count,H=Y(i);
     line(ink,1.7,X,H,X+(end-x)/count,Y(i+1));
     if(!i)continue;
     const color=colors[i%5];
     if(id===1)heart(X,H+5,.75);
     else if(id===2||id===3)flower(X,H+3,i);
     else if(id===5){
       oval(X,H+6,5,7,i%2?'#ff8b23':'#a068d6');glow(X,H+6,16,'#ff8712ae');
     }else if(id===6||id===7){
       oval(X,H,6,5,green);oval(X,H+5,3,3,cream);glow(X,H+4,11,'#ffb443b0');
     }else path(color,X-8,H,X+8,H,X+3*Math.sin(t*2+i),H+17);
   }
 }
 function stall(x,y,id,t,s,base=0){
   const spring=id===3,summer=id===4;
   const paint=spring?'#427966':summer?'#366786':red;
   at(x,y,1,()=>{
     oval(0,base,76,8,'#26163055');
     if(base){
       rect(-66,0,132,base,'#392332');
       rect(-68,0,136,2,'#ac7052');
     }
     rect(-63,-88,126,87,ink);
     rect(-58,-80,116,48,grad(-80,-32,'#903e30','#ffcf78'));
     for(let i=-2;i<=2;i++){
       rect(i*22-4,-75,8,15,colors[i+2]);rect(i*22-2,-79,4,5,ink);
     }
     rect(-57,-60,113,3,'#633432');
     if(town.settings.people){
       const shift=16*Math.sin(t*.51);
       oval(shift,-54,7,8,'#ffc091');oval(shift,-60,8,4,paint);
       oval(shift,-39,12,11,green);
     }
     rect(-65,-35,130,35,paint);
     for(let i=-6;i<=6;i++)rect(i*10,-33,1,32,'#391d343d');
     rect(-68,-38,136,6,cream);
     for(let i=-2;i<=2;i++){
       const X=i*23;
       if(spring)bouquet(X,-38,i+3);
       else if(summer){
         path(cream,X-5,-46,X+5,-46,X,-37);oval(X,-49,6,6,colors[i+2]);
       }else{
         rect(X-5,-48,10,10,i%2?red:green);rect(X-1,-48,2,10,cream);
         if(!i||i===2)oval(X,-54+Math.sin(t*3),2,5,'#fff6df99');
       }
     }
     path(paint,-75,-83,0,-124,75,-83);
     line(spring||summer?cream:'#eff5ff',6,-76,-83,0,-125,76,-83);
     rect(-71,-86,142,7,green);
     c.fillStyle=cream;c.font='bold 12px Georgia';c.textAlign='center';
     c.fillText(spring?'FLEURS':summer?'GLACES':'NOËL',0,-93);
     for(let j=-5;j<=5;j++){
       oval(j*12,-78,2.4,3,cream);
       if(s.light>.15)glow(j*12,-78,14,'#ffc355ae');
     }
     if(s.light>.1)glow(0,-52,72,'#ffab4140');
   });
 }
 town.holidaySky=(s,t)=>{
   if(s.calendar.id===4){
     c.save();
     for(let i=0;i<15;i++){
       const p=(rand(i)+t*.022)%1;
       const x=828+rand(i+8)*710+31*Math.sin(t*.25+i),y=424-p*390;
       c.globalAlpha=Math.min(1,p*8,(1-p)*6);
       at(x,y,.62+.4*rand(i+5),()=>{
         glow(0,-7,31,'#ffb431a8');
         path(grad(-19,0,'#ef5a2a','#ffdf68'),-9,-18,9,-18,6,0,-6,0);
         oval(0,-18,9,3,'#ff8752');oval(0,0,6,2,cream);
         line(cream,1,0,-14,0,-5);
       });
     }
     c.restore();
   }
   if(s.calendar.id!==5)return;
   for(let j=0;j<8;j++){
     const x=1670-((t*74+j*61)%1800),y=145+rand(j)*158+Math.sin(t*2+j)*29;
     const b=13*Math.sin(t*8+j);
     at(x,y,.6+rand(j+1)*.52,()=>{
       for(const d of [-1,1])path('#23182f',0,1,d*10,b-5,d*20,b,d*12,b+3,d*9,b+8,d*5,4,0,7);
       oval(0,0,3,6,'#23182f');
     });
   }
 };
 town.holidayStreet=(s,t)=>{
   const {id,market,remaining,newYear,year}=s.calendar;
   if(!id)return;
   c.save();
   const [west,center]=town.draw.lamps;
   garland(west,center,478,id,t);
   for(const x of [center,790])oval(x,416,3,3,ink);
   garland(center,790,416,id,t);
   if(market){
     stall(1464,632,id,t,s);
     if((id===6||id===7)&&town.draw.L<=-64){
       // Set the booth between the storefront (636) and the walking lane (651+).
       at(15,648,.89,()=>stall(0,-7,id,t,s,7));
     }
   }
   if(id===1){
     for(const x of [171,227,326,446,553,742])heart(x,563,.95);
     for(let j=0;j<5;j++){
       const p=(t*.13+j/5)%1;
       c.globalAlpha=Math.sin(p*Math.PI);heart(1160+Math.sin(t+j)*24,590-116*p,.55+.4*p);
     }
   }
   if(id===2||id===3){
     for(const x of [142,219,319,453,503,786,1032,1092])bouquet(x,632,x);
   }
   if(id===5){
     for(const [x,z] of [[145,1],[176,.73],[332,1.14],[450,.9],[546,.8],[777,1],[1194,1.3],[1232,.88],[1445,1.15]])pumpkin(x,636,z,t);
   }
   if(id===4||id===8){
     for(const x of town.draw.lamps.slice(1,4))for(let i=0;i<4;i++){
       const X=x+(i-1.5)*15+6*Math.sin(t+i),Y=436-15*(i%3)+4*Math.sin(t+i);
       line('#fff0c480',1,x,478,X,Y);oval(X,Y,10,14,colors[i]);oval(X-4,Y-5,2,4,'#ffffffaa');
     }
     if(id===8){
       rect(533,599,33,14,'#ea8493');rect(531,597,37,5,cream);
       for(let i=0;i<3;i++){rect(539+i*10,586,3,11,colors[i]);oval(540+i*10,583+Math.sin(t*7),2,4,'#ffe845')}
       c.textAlign='center';c.font='bold 16px Georgia';
       rect(561,470,170,35,ink);c.fillStyle=cream;c.fillText('Happy birthday!',646,493,164);
     }
   }
   if(id===7){
     at(1252,444,1,()=>{
       const message=remaining?String(remaining):String(year);
       rect(-51,-24,102,45,'#123b3bf0');rect(-49,-22,98,2,cream);rect(-49,17,98,2,cream);
       c.font='bold 34px Georgia';c.fillStyle=cream;c.textAlign='center';
       c.shadowColor='#ff9933';c.shadowBlur=10;c.fillText(message,0,10);
     });
     if(newYear)for(let i=0;i<90;i++){
       const X=820+rand(i)*680+Math.sin(t+i)*20,Y=(rand(i+61)*650+t*72)%650;
       rect(X,Y,3,3+3*Math.sin(t+i),colors[i%5]);
     }
   }
   c.restore();
 };
})();
