(()=>{
 const D=town.draw,{c,rect,line,oval,glow,grad,rand}=D;
 const clamp=x=>Math.min(1,Math.max(0,x));
 // Stylised northern sky. The patterns move together across midnight.
 const patterns=[
   [[0,0],[34,-8],[68,1],[94,21],[164,17],[152,56],[103,53],[94,21]],
   [[0,0],[32,36],[62,9],[95,44],[121,-2]],
   [[0,0],[68,12],[25,44],[38,40],[50,36],[76,78],[7,89]],
   [[0,8],[42,-12],[102,23],[62,60],[0,8]]
 ];
 const anchors=[[322,57],[722,48],[1374,31],[80,79]];
 function stars(s,t){
   const visibility=clamp((s.dark-.46)*2.1)*s.sunlight;
   if(visibility<.002)return;
   const {L,T}=D,W=1600-2*L;
   const night=s.h>=12?s.h-24:s.h;
   const shift=night*13+(s.season-2)*24;
   const amount=Math.ceil(W*(270-T)/1900);
   const twopi=Math.PI*2;
   for(let i=0;i<amount;i++){
     const x=L+((rand(i+47)*W+shift+W)%W),y=T+rand(i+460)*(260-T);
     const size=.47+rand(i+117)**4*1.04;
     const nearMoon=Math.min(1,Math.hypot(x-s.skyX,y-s.skyY)/160);
     c.globalAlpha=visibility*(.46+.33*rand(i)+.18*Math.sin(t*(.7+rand(i))+i))*
       (1-s.moonlight*(.21+.65*(1-nearMoon)));
     c.beginPath();c.arc(x,y,size,0,twopi);c.fillStyle=['#dae8ff','#fff1d2','#ffffff'][i%3];c.fill();
   }
   if(town.settings.constellations===2)return;
   patterns.forEach((shape,i)=>{
     c.save();
     c.translate(anchors[i][0]+shift,anchors[i][1]+D.T*.32+night*night*.31);
     c.rotate(night*.042+(s.season-2)*.13);
     if(town.settings.constellations===1){
       c.globalAlpha=.34*visibility;
       if(i===2){
         line('#b0d7ff',1.25,...[0,1,4,5,6,2,0].flatMap(k=>shape[k]));
         line('#b0d7ff',1.25,...shape.slice(2,5).flat());
       }else line('#b0d7ff',1.25,...shape.flat());
     }
     for(const [j,[x,y]] of shape.entries()){
       if(i===0&&j===7||i===3&&j===4)continue;
       c.globalAlpha=visibility*(.89+.11*Math.sin(t*.93+j+i));
       const r=1.35+rand(i*51+j)*.85;
       glow(x,y,7,'#aad8ff77');oval(x,y,r,r,j%3?'#ebf3ff':'#ffe6b4');
     }
     c.restore();
   });
 }
 town.heavens=(s,t)=>{
   const day=clamp((s.h-s.rise)/(s.set-s.rise));
   const night=((s.h-s.set+24)%24)/(24-s.set+s.rise);
   const moon=s.skyMoon=s.h<s.rise-.65||s.h>s.set+.65;
   const arc=moon?clamp(night):day;
   const x=s.skyX=875+arc*510;
   const y=s.skyY=moon?155-91*Math.sin(arc*Math.PI):211-141*Math.sin(arc*Math.PI);
   const edge=Math.min(s.h-s.rise,s.set-s.h);
   const exposure=s.skyExposure=s.sunlight*(moon?clamp((-edge-.65)/.95):clamp((edge+.65)/.75));
   c.save();
   stars(s,t);
   const twilight=clamp(1-Math.abs(edge)/1.9)*s.sunlight;
   if(twilight){
     c.globalAlpha=twilight;
     rect(D.L,35,1600-2*D.L,210,grad(35,245,'#ffb48200','#ff995884'));
     glow(875+day*510,199,342,'#ff9053bd');
   }
   c.globalAlpha=exposure;
   if(moon)town.moon(x,y,s);
   else{
     glow(x,y,214,'#fff0b69e');
     oval(x,y,42,42,'rgb(255,'+Math.round(233+13*clamp(edge))+','+Math.round(168+45*clamp(edge))+')');
   }
   c.restore();
 };
})();
