(()=>{
 const {c,at,rect,line,path,oval,rand}=town.draw;
 const clamp=x=>Math.max(0,Math.min(1,x)),ink='#302e44',cream='#ffedbd';
 const lengths=[0,12,13,16,15,19,17,18,0,9,5];
 let mode=-1,start=0,next=0,id=0,last=0,trainSeen,busSeen;
 const cooldown=[];
 function choose(s,t,bus){
   const dry=s.rain<.13&&s.snow<.35,day=s.h>=7&&s.h<20;
   const train=s.train;
   if(train&&train!==trainSeen&&t-train.start<4&&day&&dry&&t>=(cooldown[9]||0)){
     trainSeen=train;return 9;
   }
   if(bus&&bus!==busSeen&&bus.dwell>0&&bus.dwell<.65&&dry&&t>=(cooldown[10]||0)){
     busSeen=bus;return 10;
   }
   if(t<next)return 0;
   const options=[];
   if(day&&dry)options.push(1);
   if(s.cafeOpen&&dry)options.push(2);
   if(s.h>=9&&s.h<20&&dry)options.push(3);
   if(s.h>=7&&s.h<19&&dry&&town.draw.L<60)options.push(4);
   if(day&&dry&&s.wind<1.3)options.push(5);
   if(s.rain>.25&&s.h>=6&&s.h<23)options.push(6);
   if(s.h>=6&&s.h<16&&s.rain<.1)options.push(7);
   const ready=options.filter(k=>(options.length===1||k!==last)&&t>=(cooldown[k]||0));
   if(!ready.length){next=t+12;return 0}
   return ready[Math.floor(Math.random()*ready.length)];
 }
 town.stories=(s,t,actors,bus)=>{
   const m=town.settings.stories;
   if(m!==mode||!town.settings.people){
     mode=m;id=0;last=0;next=t+(m?0:7);
   }
   if(!town.settings.people||m===8)return;
   if(id&&t-start>=lengths[id]){
     last=id;id=0;next=t+(m?3:40+Math.random()*65);
   }
   if(!id){
     if(m){if(t<next)return;id=m}
     else{
       if(last&&t-start<lengths[last]+35)return;
       id=choose(s,t,bus);
     }
     if(!id)return;
     start=t;cooldown[id]=t+([0,240,480,320,600,1800,150,360,0,210,900][id]);
   }
   const u=t-start,fade=clamp(Math.min(u,lengths[id]-u)*1.5);
   function person(i,x,y,d,pose,extra={}){
     actors.push({i:210+i,x,y,d,pose,phase:u*4.2,opacity:fade,...extra});
   }
   function sprite(x,y,draw,depth=y){
     actors.push({x,y:depth,drawStory:()=>at(x,y,1,()=>{c.globalAlpha*=fade;draw()})});
   }
   if(id===1){
     if(u>=4.1&&u<4.4)town.wingBeat(t);
     const x=296+Math.min(u,6)*51+Math.max(0,u-8)*26;
     person(1,x,846,1,u>=6&&u<8?'wait':'walk',{child:true,run:u<6,phase:u*5.7});
     for(let j=0;j<6;j++){
       const fly=Math.max(0,u-4.1-j*.16),a=rand(j+1)*6;
       sprite(560+j*13+fly*(58+j*8),844+Math.sin(j)*7-fly*(47+j*6),()=>{
         c.globalAlpha*=clamp(4-fly);
         const bob=fly?0:Math.sin(u*5+a)*2;
         line('#bd7151',1,0,-4,1,0);
         oval(0,-5,8,4,'#58637b');oval(6,-8+bob,3,3,'#33465a');
         path('#e8ac55',8,-9+bob,12,-8+bob,8,-7+bob);
         const wing=fly?Math.sin(fly*16)*12:0;
         path('#a3adc3',3,-6,-10,-8+wing,-5,-3+wing*.6);
       },850);
     }
   }else if(id===2){
     const take=u>=5,dir=take?-1:1;
     const x=take?600-(u-5)*43:460+Math.min(u,4.5)*31;
     sprite(x,653,()=>{
       const fur='#ac5533',bob=Math.sin(11*u);
       c.scale(dir,1);
       line(fur,4,-9,-9,-19,-14,-21,-23+bob*3);
       for(const k of [-1,1])line(ink,3,k*7,-7,k*7+bob*5,0);
       oval(0,-10,13,7,fur);oval(11,-15+bob,7,6,fur);
       path(fur,5,-17,6,-25,11,-19,16,-24,18,-16);
       oval(14,-16+bob,1.3,1.3,cream);oval(7,-9,4,4,cream);
     });
     sprite(take?x-18+34*(1-clamp((u-5)*4)):616,take?643:652,()=>{
       for(let j=-2;j<=2;j++)oval(j*3,-4+j*j*.85,3,4-Math.abs(j)*.7,j%2?'#cc732b':'#ffb341');
     });
   }else if(id===3||id===4){
     const book=id===3,door=book?389:79,enter=u<6,leave=u>9;
     const dist=enter?(6-u)*24:Math.max(0,u-9)*24;
     const opacity=fade*clamp(dist/18);
     person(id,door+dist,628+Math.min(28,dist*.65),enter?-1:1,'walk',
       {opacity,prop:book&&leave?'book':!book&&enter?'box':null,coat:book?'#537ca7':'#d48231'});
     if(!book&&u>5.6&&u<9)sprite(door+12,636,()=>{rect(-7,-12,15,12,'#ba743f');rect(-1,-12,3,12,cream)});
   }else if(id===5){
     const rise=Math.max(0,u-6),x=440+Math.min(6,u)*24+Math.max(0,u-10)*24;
     person(5,x,844,1,rise&&u<10?'wait':'walk',{child:true,prop:rise?null:'string',stage:rise?'pause':'',activity:rise&&u<10?'view':''});
     const bx=(rise?584:x)+10+Math.sin(u*1.6)*6+rise*18*s.wind;
     sprite(bx,767-rise*76,()=>{
       line('#fff0cb',1,0,11,rise?Math.sin(u*3)*6-4:x-bx+7,rise?45:51);
       oval(0,0,12,15,'#db435b');oval(-4,-6,3,5,'#ffb6ac');
       path('#c33850',0,13,-3,18,3,18);
     },845);
   }else if(id===6){
     const x=330+u*24;
     person(6,x+22+Math.max(0,4-u)*14,840,1,'walk',{shared:true,phase:u*4+1});
     person(7,x,846,1,'walk',{shared:true,prop:'umbrella'});
   }else if(id===7){
     const still=u>4&&u<14;
     const water=s.season<=2,progress=clamp(Math.min(u,18-u)/4);
     const x=918+progress*(water?76:30);
     const y=848+progress*(water?Math.min(65,town.draw.H+town.draw.T-859):36);
     if(water&&town.draw.H+town.draw.T<920)sprite(1051,894,()=>{
       path('#9a5945',-17,-14,17,-14,13,0,-13,0);
       for(let j=-2;j<=2;j++){
         line('#437156',2,j*5,-14,j*6,-23);
         oval(j*6,-23+Math.sin(j)*3,4,4,j%2?'#f7837c':cream);
       }
     });
     person(8,x,y,still||u<14?1:-1,still?'wait':'walk',
       {prop:s.season===4?'shovel':s.season===3?'broom':'can',working:still,coat:'#408565'});
   }else if(id===9){
     const still=u>2&&u<7;
     person(9,1360+Math.min(2,u)*25+Math.max(0,u-7)*25,651,1,still?'wait':'walk',
       {stage:still?'pause':'',activity:'photo'});
   }else if(id===10&&bus?.dwell){
     person(10,1310-u*48,653,-1,'walk',{run:true,phase:u*6,opacity:fade*clamp((5-u)*2)});
   }
 };
 town.storyProp=(a,t)=>{
   if(a.prop==='book'||a.prop==='box'){
     const book=a.prop==='book';
     rect(4,-39,book?12:19,16,book?'#9b3341':'#c8864b');
     rect(6,-38,book?9:15,2,cream);
     rect(book?6:12,-36,2,13,book?'#efbd59':cream);
     line(a.coat,5,-2,-35,1,-26,13,-27);
   }else if(a.prop==='umbrella'){
     line(ink,1.6,9,-30,10,-84);
     c.beginPath();c.ellipse(10,-66,40,19,0,Math.PI,2*Math.PI);c.fillStyle='#be4853';c.fill();
     path('#e86a5a',-7,-66,10,-85,24,-66);
   }else if(a.prop==='can'){
     rect(7,-30,16,13,'#608799');line(ink,2,9,-30,9,-35,20,-35,20,-30);
     line('#608799',4,19,-21,34,-26);
     if(a.working)for(let j=0;j<14;j++){
       const p=(t*1.3+j/14)%1;
       oval(34+17*p,-26+29*p*p,1,1.6,'#bde9ff');
     }
   }else if(a.prop==='broom'||a.prop==='shovel'){
     const x=21+(a.working?Math.sin(t*4)*12:0);
     line('#79503c',3,4,-42,x,-4);
     path(a.prop==='broom'?'#d49c45':'#486782',x-4,-10,x+4,-10,x+10,1,x-10,1);
     if(a.working)for(let j=0;j<7;j++){
       const p=(t*.64+j*.13)%1;
       oval(x+p*24,-Math.sin(Math.PI*p)*9,3,2,a.prop==='broom'?'#e89943':'#f6fcff');
     }
   }
 };
})();
