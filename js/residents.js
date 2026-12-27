(()=>{
 const {c,at,oval,rect,line,path,rand,grad}=town.draw;
 const ink='#272334',ivory='#ffebc5';
 const coats=['#cf5344','#498c8c','#db9734','#924263','#7386ac','#deaa83','#538369','#ac6551'];
 const skins=['#ffcca2','#cf8867','#ffe0b9','#995940','#ecac7d'];
 const hair=['#342536','#724337','#bd6e3b','#453042','#494254'];
 function dog(a,t,phase,walk){
   const x=34+Math.sin(t*1.6)*3,y=-9-Math.abs(Math.sin(phase*1.5))*walk*2;
   const fur=a.i===43?'#df7629':a.i===85?'#f2dfbe':a.i%2?'#ce753f':'#faf0ce';
   c.strokeStyle=ink;c.lineWidth=.9;c.beginPath();c.moveTo(6,-26);c.quadraticCurveTo(16,-9,x+5,y-3);c.stroke();
   at(x,y,1,()=>{
     for(let j=0;j<4;j++){
       const u=j<2?-6:6,k=Math.sin(phase*1.5+j*3.14+(j<2?0:3))*3*walk;
       line(j%2?fur:ink,2.4,u,0,u+k,-y-1);
     }
     line(fur,3,-7,0,-13,-4,-14+3*Math.sin(t*8),-10);
     oval(0,0,10,5.4,fur);oval(6,1,4,4,ivory);
     c.save();
     if(a.pose==='sniff'){c.translate(6,1);c.rotate(.92+.09*Math.sin(t*7));c.translate(-6,-1)}
     rect(5,-6,6,2,'#b52f37');oval(10,-7,5,5,fur);
     oval(14,-6,4,2.5,ivory);oval(17,-7,1.3,1.2,ink);
     oval(7,-8,2.6,4.4,'#673c34');oval(12,-8,1,1,ink);c.restore();
   });
 }
 function head(i,t,season,cap,trait){
   const skin=skins[i%5],h=trait==='elder'||trait==='fish'?'#d9cbc3':hair[(i*3)%5];
   oval(0,0,6.1,7.3,skin);oval(5.7,.9,1.4,1.25,skin);
   oval(3.9,-.35,.72,(t+i)%4.2<.15?.15:.98,ink);
   if(i%4===0)oval(-7,-3,4,5,h);
   oval(-1,-4,7,5,h);oval(-4,0,3.8,5.5,h);oval(-1,1,1.6,2,skin);
   if(i%6===1)oval(-5,5,4,8,h);
   if(season===4||cap){
     oval(-1,-6,7.5,6,cap||coats[(i+2)%8]);
     if(!cap)oval(-2,-12,2.8,2.8,ivory);
     line(ivory,2.6,-8,-4,6,-5);
   }else if(i%4===2)line(ink,2,0,-5,9,-5);
 }
 function umbrella(color){
   line(ink,1.5,9,-10,6,-64);
   c.beginPath();c.arc(6,-38,23,Math.PI,2*Math.PI);c.fillStyle=color;c.fill();
   path('#ffffff35',-10,-38,6,-61,13,-38);
 }
 function crossing(a,t,s,coat,skin,scarf){
   const {i,phase,y}=a,dir=a.pierFacing||a.vertical,back=dir<0,rain=s.rain>.15;
   const stride=Math.sin(phase),lift=Math.abs(stride);
   const hairColor=hair[(i*3)%5],winter=s.season===4;
   const z=(.94+.16*rand(i))*(1+.14*(y-659)/186);
   at(a.x+1.3*stride,y,z,()=>{
     c.lineCap='round';c.lineJoin='round';
     oval(0,0,12,2.7,'#28193755');
     for(const side of [-1,1]){
       const f=side*stride*dir,x=side*4;
       const ankle=-3+f*3-3*Math.max(0,side*Math.cos(phase));
       line(side>0?ink:'#414056',5,x,-21,x+side*f,-12+f*3,x,ankle);
       line(ink,4,x,ankle,x+side*2,ankle+1);
       line(ivory,1,x-2,ankle+2,x+2,ankle+2);
     }
     at(0,-21-lift,1,()=>{
       for(const side of [-1,1]){
         const f=side*stride*dir,hold=rain&&side===1;
         const x=side*10,y=hold?-10:-3+f*4;
         line(coat,5,side*5,-15,x,-9,x,y);oval(x,y,2.1,2.2,skin);
       }
       path(grad(-18,5,coat,'#463042'),-7,-18,7,-18,9,4,-9,4);
       if(!back)line('#ffebc599',1,0,-15,0,3);
       else if(i%3===1){rect(-6,-14,12,16,'#754232');rect(-5,-6,10,6,'#b37143')}
       oval(0,-25,7,8,hairColor);
       if(!back){
         oval(0,-23,6,6.6,skin);
         oval(-1,-29,6,2.8,hairColor);
         for(const d of [-1,1])oval(d*2.7,-24,.85,(t+i)%4<.16?.18:1,ink);
         line('#9a584b',.8,-1,-20,1,-20);
       }else if(i%2)oval(0,-21,3.8,6,hairColor);
       if(winter){
         oval(0,-31,7.5,5,scarf);oval(0,-37,2.7,2.7,ivory);
         line(ivory,2,-7,-28,7,-28);
       }
       if(winter||s.season===3)line(scarf,4,-6,-17,6,-17);
       if(rain)umbrella(scarf);
     });
   });
 }
 town.head=head;
 town.person=(a,t,s)=>{
   if(a.drawStory){a.drawStory();return}
   const {x,y,d,i,phase,pose}=a;
   const sit=pose==='sit',run=a.run,walk=pose==='walk'?1:0;
   const z=(.94+.16*rand(i))*(y>805?1.14:1)*(a.child?.75:1);
   const swing=Math.sin(phase)*walk,hips=sit?-15:-21+Math.abs(swing)*1.3;
   const winter=s.season===4,coat=a.coat||coats[i%8],skin=skins[i%5],scarf=coats[(i+3)%8];
   if(a.name)town.nameTag(a);
   if(a.pierFacing||a.vertical&&a.started)return crossing(a,t,s,coat,skin,scarf);
   const activity=a.stage==='pause'?a.activity:'';
   const rain=s.rain>.15&&!run&&!a.shared;
   at(x,y,z,()=>{
     c.globalAlpha*=a.opacity??1;
     c.scale(d,1);c.lineCap='round';c.lineJoin='round';
     oval(0,-1,15,2.6,'#28193755');
     if(a.dog)dog(a,t,phase,walk);
     if(a.role==='guest'){
       line(ink,2,-6,-25,-14,-19);
       rect(-26,-20,15,17,'#973f32');rect(-20,-20,3,17,'#e2ae61');
       for(const dx of [-24,-13])oval(dx,-2,2,2,ink);
     }
     for(const side of [-1,1]){
       const f=side*swing,up=Math.max(0,side*Math.cos(phase))*walk;
       const foot=sit?12+side*3:f*(run?12:8)+side*2*(1-walk);
       const ankle=-2-up*(run?11:5);
       const knee=sit?13:foot*.5+up*(run?9:5)+2;
       line(side<0?ink:i%2?'#384660':'#493445',5.3,side,hips,knee,sit?-15:-11-up*3,foot,ankle);
       line(ink,4,foot-1,ankle,foot+3,ankle);
       line(ivory,1.15,foot-2,ankle+1.6,foot+5,ankle+1.6);
     }
     at(0,hips+Math.sin(t*2+i)*.45,1,()=>{
       c.rotate(run?.21:.045+swing*.032);
       const hem=winter||i%3===0?6:1;
       const farX=3+swing*9+(run?5:0),farY=run?-11:-3-Math.abs(swing)*2;
       line('#493549',4.4,3,-15,3+swing*5,-8,farX,farY);
       oval(farX,farY,2,2,skin);
       path(grad(-19,hem,coat,'#463042'),-6,-18,5,-18,9,hem,-9,hem);
       path(coat,-4,-18,5,-17,8,hem-2,-3,hem-2);
       line('#ffedbf88',1,4,-14,5,hem-3);
       if(i%3===1||run||a.child){
         line('#583039',7,-7,-13,-9,-3);line('#b47749',4,-9,-14,-10,-6);
         line(ink,1.5,-8,-15,-2,-18,0,-11);
       }else if(i%3===0){
         line(ink,1.6,3,-18,-5,-1);rect(-9,-5,10,8,'#894430');rect(-9,-5,10,3,'#da8759');
       }
       const talk=pose==='talk'&&!rain;
       const hold=a.prop||talk||rain||a.dog||sit||activity||['pram','flowers','lamp','baker'].includes(a.trait);
       const sip=Math.max(0,Math.sin(t*1.35+i))**5;
       const hx=talk?13:hold?9:-swing*9+(run?7:2),hy=activity==='photo'?-23:activity==='cup'?-9-11*sip:talk?-12+5*Math.sin(t*4+i):hold?-10:run?-11:-2-Math.abs(swing)*2;
       line(coat,5.2,-2,-15,-3-swing*5,-8,hx,hy);oval(hx,hy,2.1,2.2,skin);
       if(activity==='read'){path(ivory,6,-12,11,-10,17,-14,16,-7,10,-5,6,-7);line(ink,.8,11,-10,10,-5)}
       else if(activity==='cup'){
         rect(hx-3,hy-5,6,7,'#a75238');rect(hx-4,hy-6,8,2,ivory);
         oval(hx,hy-10+Math.sin(t*3),1.6,3,'#fff7e070');
       }else if(activity==='photo'){
         line(coat,4,3,-14,12,-21);rect(7,-27,9,7,ink);oval(15,-24,2,2,'#90c8dd');
       }else if(activity==='phone'&&!rain){line(ink,3,hx,hy,hx+2,hy-6);line('#b7e9ef',1,hx-1,hy-2,hx+1,hy-6)}
       at(1,-24+Math.sin(t*1.6+i)*.45,1,()=>{
         c.rotate(activity==='view'||activity==='photo'?-.18:talk?.09*Math.sin(t*3+i):!walk?.22+.1*Math.sin(t*1.1):swing*.045);head(i,t,s.season,a.trait==='paint'?'#b33246':a.trait==='fish'?'#8f7748':a.coat&&winter?scarf:null,a.trait);
         if(a.trait==='elder'||a.trait==='read'){line(ink,1,1,-1,7,-1);oval(5,0,2,1.3,'#d7e8f388')}
       });
       if(winter||s.season===3){
         line(scarf,4.6,-6,-18,5,-17);
         line(scarf,3.5,-4,-17,-10,-14,-15,-14+Math.sin(t*4)*2);
       }
       if(winter){
         const p=(t*.46+i*.37)%1;
         oval(9+12*p,-22-p*10,1+7*p,1+4*p,'rgba(255,249,230,'+(.45*(1-p))+')');
       }
       if(rain)umbrella(scarf);
     });
     if(a.prop)town.storyProp(a,t);
     if(a.role==='festival'){
       const id=s.calendar.id;
       if(id===5){
         path('#4c285c',-13,-52,-5,-72,5,-58,13,-52);rect(-12,-54,25,4,'#e68c37');
         oval(11,-17,7,6,'#eb782b');
       }else if(id===2||id===3){
         for(let j=0;j<4;j++){line('#497651',1,9,-26,5+j*3,-41);oval(5+j*3,-41+j%2*4,3,4,j%2?'#ffcd55':'#f76187')}
       }else if(id===7||id===8){
         path(id===7?'#bf3942':'#38739c',-9,-52,0,-68,9,-52);oval(0,-68,3,3,ivory);
       }
     }
     if(a.name)town.accessory(a,t);
   });
 };
})();
