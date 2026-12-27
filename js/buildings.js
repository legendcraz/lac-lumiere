(()=>{
 const D=town.draw,{at,rect,line,path,oval,grad,glow,rand}=D;
 const ink='#29283b',gold='#eab879',milk='#ffedc5',oak='#794537';
 const shops=[
   {x:48,w:86,door:79,color:'#433343',title:'HÔTEL',hours:'24 h'},
   {x:134,w:155,door:254,color:'#8b3933',title:'BOULANGERIE',hours:'6 – 18'},
   {x:290,w:203,door:389,color:'#215051',title:'LIBRAIRIE',hours:'9 – 20'}
 ];
 town.businessHours=h=>[true,h>=6&&h<18,h>=9&&h<20];
 function text(value,x,y,size,color=milk){
   const c=D.c;c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Georgia';c.fillText(value,x,y);
 }
 town.tower=s=>at(1302,374,1,()=>{
   const c=D.c;
   rect(-24,-32,48,119,grad(-32,80,'#8e6771','#394360'));
   rect(13,-32,11,117,'#30335055');
   for(const y of [-35,29,60])rect(-27,y,54,4,'#342c47');
   path('#373555',-33,-35,-16,-52,0,-106,16,-52,33,-35);
   path('#635773',-33,-35,-16,-52,0,-106,-4,-35);
   line(gold,2,0,-116,0,-99);oval(0,-105,3,3,gold);
   if(s.season===4)line('#f0ebff',3,-33,-36,0,-39,33,-36);
   for(const x of [-12,0,12]){
     rect(x-3,40,6,14,ink);oval(x,40,3,4,ink);
     if(s.light>.3)rect(x-1,41,2,11,gold);
   }
   if(s.light>.1)glow(0,0,47,'#ffb15a90');
   oval(0,0,22,22,ink);oval(0,0,20,20,gold);oval(0,0,18,18,milk);
   for(let j=0;j<12;j++){
     c.rotate(Math.PI/6);line(ink,j%3?1:2,0,-17,0,j%3?-15:-13);
   }
   for(const [angle,len,width] of [[s.h*Math.PI/6,10,3],[s.h%1*Math.PI*2,14,1.8]])
     line(ink,width,0,0,Math.sin(angle)*len,-Math.cos(angle)*len);
   oval(0,0,2,2,oak);
 });
 function bread(x,y,r){
   oval(x,y,r,r*.54,'#99441e');oval(x,y-1,r-1,r*.48,'#ec983b');
   for(let i=-1;i<=1;i++)line(milk,1.4,x+i*r*.38-1,y-4,x+i*r*.38+1,y-1);
 }
 function books(x,width,y){
   const colors=['#883a38','#cc9254','#526771','#446056','#af5645','#efcc7f'];
   for(let j=0;j<3;j++){
     for(let i=0;i<Math.floor(width/6);i++){
       const X=x+i*6,Y=y+j*18,h=9+rand(X+j)*7;
       rect(X,Y-h,5,h,colors[(i+j*3)%6]);rect(X+1,Y-h+2,3,1,milk);
     }
     rect(x-2,y+j*18,width+2,3,oak);
   }
 }
 function pane(x,w,id,open){
   rect(x-3,548,w+6,63,ink);
   rect(x,551,w,57,open?grad(551,608,'#ac5934','#ffe49a'):grad(551,608,'#202339','#44475e'));
   if(!open){
     for(let i=0;i<9;i++)rect(x,553+6*i,w,2,'#191a2d77');
     return;
   }
   if(id===1){
     for(let j=0;j<2;j++){
       for(let i=0;i<4;i++)bread(x+11+20*i,581+j*16,9);
       rect(x,585+j*16,w,4,oak);
     }
     for(const X of [x+18,x+w-18]){
       line(ink,1,X,550,X,559);path(ink,X-7,563,X,555,X+7,563);
       glow(X,565,14,'#ffe97ab5');
     }
   }else if(id===2)books(x+3,w-4,567);
   else{
     rect(x+1,582,w-2,25,oak);rect(x+3,578,w-6,4,gold);
     oval(x+w/2,575,5,3,milk);
   }
   path('#fff8dc29',x,551,x+w*.58,551,x,599);
   rect(x+w/2-1,551,2,57,ink);
 }
 town.storefronts=s=>{
   const open=town.businessHours(s.h);
   D.c.save();
   shops.forEach(({x,w,door,color,title,hours},id)=>{
     rect(x,532,w,104,color);rect(x,610,w,5,ink);rect(x,628,w,8,ink);
     for(const a of [x+4,x+w-9]){
       rect(a,537,5,92,'#ffdcac44');rect(a-2,618,9,10,ink);
     }
     if(id===0)pane(103,18,id,true);
     if(id===1)pane(147,82,id,open[id]);
     if(id===2){pane(303,61,id,open[id]);pane(413,66,id,open[id])}
     rect(door-20,545,40,91,ink);rect(door-17,549,34,81,oak);
     rect(door-14,553,28,48,open[id]?grad(553,601,'#da854d','#ffe7a4'):'#25263d');
     rect(door-14,606,28,20,'#502f33');
     rect(door-1,553,2,48,oak);rect(door-14,566,28,2,oak);
     rect(door-14,575,28,14,ink);text(hours,door,585,8);
     oval(door+12,604,1.9,1.9,gold);rect(door-22,632,44,4,'#b9937d');
     rect(x-1,531,w+2,4,ink);rect(x+2,512,w-4,21,color);
     for(const Y of [513,531])rect(x+5,Y,w-10,1.6,gold);
     text(title,x+w/2,528,id===0?13:id===1?14:16,open[id]?milk:'#bf9b85');
     if(id===1){
       for(let j=0;j<14;j++){
         const X=x+j*11,col=j%2?'#e1ac55':'#f9dfa1';
         rect(X,535,11,11,col);oval(X+5.5,546,5.5,4,col);
       }
     }else{
       path(ink,door-26,548,door-18,534,door+18,534,door+26,548);
       rect(door-26,546,52,3,gold);
     }
   });
   // Projecting hotel sign and brass brackets.
   D.c.translate(244,0);
   for(const y of [318,409])line(ink,4,65,y,34,y);
   rect(23,308,32,115,ink);rect(26,311,26,109,gold);rect(28,313,22,105,'#673846');
   [...'HÔTEL'].forEach((ch,j)=>text(ch,39,332+j*20,15));
   D.c.restore();
 };
 town.balcony=(x,y,s,i)=>{
   const Y=y+42;
   rect(x-8,Y-7,50,2,ink);
   for(let j=0;j<9;j++)rect(x-7+j*6,Y-6,1.5,17,ink);
   rect(x-10,Y+9,54,4,ink);rect(x-2,Y,38,10,'#9b4c39');rect(x-4,Y,42,3,'#da8d58');
   if(s.season===4){rect(x-4,Y-2,42,4,'#e1ecff');return}
   for(let j=0;j<12;j++){
     const X=x+j*3,Y1=Y-rand(i*12+j)*8;
     oval(X,Y1,4,4,s.season===3?'#996337':'#2f6146');
     if(j%2===0)oval(X,Y1-2,3,3,s.season===3?'#ffb33a':j%4?'#ffe9b8':'#ec596f');
   }
 };
 town.shopLights=(s,t)=>{
   const c=D.c,open=town.businessHours(s.h);
   c.save();
   shops.forEach(({x,w,door,title},id)=>{
     if(!open[id])return;
     c.globalAlpha=s.light;
     glow(x+w/2,575,w*.69,'#ff913a85');
     text(title,x+w/2,528,id===0?13:id===1?14:16);
     at(door,642,1,()=>{c.scale(1,.21);glow(0,0,69,'#ffb34899')});
   });
   if(open[1]){
     for(let i=0;i<3;i++){
       const u=(t*.38+i/3)%1;
       c.globalAlpha=.46*(1-u);
       oval(176+12*i+Math.sin(7*u)*3,580-u*15,1+u*2,3+u*2,milk);
     }
   }
   c.globalAlpha=s.light;
   for(let j=0;j<5;j++)text('HÔTEL'[j],283,332+j*20,15);
   c.restore();
 };
})();
