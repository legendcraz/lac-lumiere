(()=>{
 const {c,at,oval,rect,line,path,glow,grad}=town.draw;
 const ink='#1c1c30',trim='#ffe7bc';
 const paint=['#be473e','#3d8888','#d1ab83','#48709b','#99405b','#e09d32','#668d73','#ede0ca'];
 function box(x,y,w,h,r,col){
   c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
 }
 function wheel(x,r,angle,bike){
   at(x,-r,1,()=>{
     c.rotate(angle);
     if(bike){
       c.beginPath();c.arc(0,0,r-1,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=2.3;c.stroke();
     }else{
       oval(0,0,r,r,'#181725');oval(0,0,r*.63,r*.63,'#9998a3');oval(0,0,r*.48,r*.48,'#464352');
     }
     for(let j=0;j<8;j++){
       c.rotate(Math.PI/4);rect(-.65,0,1.3,bike?r-2:r*.53,bike?'#e1e3e575':'#d2cad1');
     }
     oval(0,0,2,2,ink);
   });
 }
 function bicycle(v,t,s){
   const f=v.travel/22;
   for(const x of [-17,17])wheel(x,12,v.travel/12,true);
   line('#eda343',2.4,-17,-12,-6,-27,11,-26,0,-12,-17,-12);
   line(ink,2.4,-7,-31,0,-12);line(ink,2,17,-12,10,-33,15,-34);
   line(ink,3,-12,-31,-4,-31);
   if(v.i%2)box(-26,-32,15,10,2,'#ac603b');
   if(v.speed<2){
     line(ink,5,-11,-30,-16,-15,-18,-3);
     line('#605062',5,-11,-30,-8,-16,-6,-3);
     line(trim,2,-20,-2,-14,-2);line(trim,2,-9,-2,-3,-2);
     line(v.col,11,-11,-29,-12,-45);
     line(v.col,4,-10,-44,-1,-34,13,-34);
     at(-11,-53,.9,()=>town.head(v.i,t,s.season,'#e3973b'));
     return;
   }
   for(const side of [-1,1]){
     let x=side*6*Math.cos(f),y=-12+side*6*Math.sin(f);
     if(v.speed<3&&side===1){x=1;y=-2}
     line(side===1?ink:'#49384a',4.7,-8,-33,5+x*.4,-22+(y+12)*.75,x,y);
     line(trim,2,x-2,y,x+4,y);
   }
   const dy=Math.sin(f*2)*.7;
   line(v.col,10,-8,-34,1,-48+dy);line('#633f3e',7,-11,-39,-5,-49+dy);
   at(5,-55+dy,.88,()=>town.head(v.i,t,s.season,'#e3973b'));
   line(v.col,4,0,-46+dy,5,-38,14,-34);
   oval(14,-34,2,2,trim);
   if(s.light>.2)glow(17,-26,14,'#ffd680ac');
 }
 function passenger(x,y,i){
   oval(x,y,3.8,4.4,i%2?ink:'#4d3942');oval(x-1,y+7,5.4,5.5,ink);
 }
 function bus(v,glass,light){
   const cabin=Math.min(1,light*2);
   glass=grad(-64,-30,'rgb('+[102+153*cabin,130+99*cabin,152+11*cabin].join(',')+')',
     'rgb('+[48+144*cabin,47+72*cabin,71+6*cabin].join(',')+')');
   box(-84,-73,168,61,9,v.col);box(-83,-72,166,45,7,trim);
   box(-80,-67,160,36,5,ink);box(-51,-77,43,5,2,'#837f8a');
   for(let j=0;j<7;j++){
     let x=-77+j*20;
     rect(x,-63,18,28,glass);
     if(cabin){
       rect(x+1,-63,16,3,'rgba(255,255,225,'+cabin+')');
       glow(x+9,-58,14,'rgba(255,207,110,'+cabin*.45+')');
     }
     if((v.i+j)%3!==0)passenger(x+11,-46,j);
     path('#ffffff26',x,-62,x+12,-62,x,-43);
   }
   box(63,-62,15,27,3,glass);passenger(70,-47,0);
   // Only the eastbound lane presents the curb side to the viewer.
   if(v.d>0)for(const x of [-46,41]){
     box(x,-63,19,49,2,ink);
     for(const dx of [2,10])rect(x+dx,-59,6,38,glass);
   }
   box(14,-65,24,12,2,ink);
   c.save();if(v.d<0){c.translate(52,0);c.scale(-1,1)}
   c.fillStyle='#ffcb70';c.font='bold 11px monospace';c.textAlign='center';c.fillText(v.route,26,-55);c.restore();
   for(let j=0;j<4;j++)rect(-78,-28+j*3,11,1,ink);
   rect(-37,-28,76,2,trim);
 }
 function auto(v,glass){
   const {r,col,kind}=v,van=kind==='van',estate=kind==='wagon',mini=kind==='mini',taxi=kind==='taxi';
   const roof=van?-61:mini?-49:estate?-52:-46;
   const rear=van||estate?-r+5:mini?-r+8:-r+21;
   const front=van?21:mini?9:14;
   c.beginPath();c.moveTo(-r+4,-13);c.quadraticCurveTo(-r-3,-26,-r+4,-33);
   c.lineTo(rear,roof+6);c.quadraticCurveTo(rear+2,roof, rear+11,roof);
   c.lineTo(front-5,roof);c.quadraticCurveTo(front,roof,front+4,roof+4);
   c.lineTo(r-19,-33);c.quadraticCurveTo(r,-32,r,-23);c.lineTo(r-1,-13);c.closePath();
   c.fillStyle=col;c.fill();
   line('#ffe6bdba',1.6,rear+6,roof+1,front-3,roof+1,front+5,roof+5,r-19,-32,r-6,-30);
   const pillar=van?8:-5;
   if(van){
     box(rear+5,roof+6,41,20,3,'#ffffff2e');
     oval(-28,-44,7,4,trim);line('#ac6846',1,-31,-46,-30,-43,-27,-46,-26,-43);
   }else{
     path(glass,rear+7,roof+4,pillar-2,roof+4,pillar-2,-31,rear+1,-31);
     path('#eeeaff45',rear+10,roof+4,rear+17,roof+4,rear+10,-31,rear+4,-31);
   }
   path(glass,pillar+1,roof+4,front,roof+4,r-22,-31,pillar+1,-31);
   passenger(pillar+7,-37,1);
   rect(-r+2,-31,2*r-4,17,grad(-31,-14,col,'#26203877'));
   line('#ffedd99a',1,-r+6,-30,r-8,-30);
   line('#2423396b',1,pillar,-30,pillar,-16,r-21,-16);
   box(pillar+4,-28,7,2,1,trim);box(r-28,-34,8,4,2,ink);
   if(taxi){
     box(-12,roof-6,18,6,2,'#ffe07b');
     for(let i=0;i<10;i++)rect(-18+i*4,-23+i%2*3,4,3,ink);
   }
   if(estate){
     line(ink,2,-33,roof,-33,roof-4,7,roof-4,7,roof);
     box(-29,roof-13,30,9,3,'#854334');rect(-19,roof-13,3,9,trim);
   }
 }
 function plow(v,t,s){
   const orange='#ee772b';
   box(-75,-28,126,17,3,ink);
   box(-73,-54,72,29,4,'#b15432');
   for(let j=0;j<6;j++)rect(-70+j*11,-51,8,22,orange);
   path('#f0f3ff',-71,-54,-52,-61,-30,-57,-20,-62,-3,-54);
   box(-3,-69,47,45,5,orange);
   box(2,-64,36,23,3,'#334861');
   passenger(18,-51,1);rect(26,-64,3,24,ink);
   box(35,-42,19,19,2,orange);
   rect(-6,-71,51,4,'#e1e9f4');
   rect(13,-79,13,8,'#ffb724');
   if(Math.cos(t*9)>0)glow(19,-76,32,'#ffb022fc');
   line('#887673',7,40,-15,66,-10,66,-23);
   path('#d94c29',53,-29,72,-25,81,-2,58,-3);
   for(let i=0;i<3;i++)line(trim,3,56+i*2,-25+i*8,70+i*2,-21+i*8);
   line(ink,3,58,-3,81,-2);
   rect(-75,-23,6,6,'#ff4a38');rect(45,-38,9,5,trim);
   glow(50,-34,19,'#fff1cabb');
   for(const x of [-54,-22,27])wheel(x,14,v.travel/14,false);
   if(v.speed>1&&s.depth[v.d===1?0:1]>.015){
     for(let i=0;i<18;i++){
       const u=(i/18+v.travel*.037)%1;
       oval(76+u*(8+i),-3-(15+i)*4*u*(1-u),3-u*2,3-u*2,'#eff8ffbf');
     }
   }
 }
 town.vehicle=(v,t,s)=>{
   const {x,d,r,kind}=v,bike=kind==='bike',isBus=kind==='bus';
   at(x,bike?834:d===1?798:731-45*(v.pullIn||0),bike?.88:1,()=>{
     c.scale(d,1);c.lineCap='round';c.lineJoin='round';
     oval(0,-1,r+6,5,'#120f2452');oval(0,-2,r-5,3,'#120f2466');
     const light=Math.max(s.light,Math.min(1,s.rain)*.6,s.fog*.45);
     if(!bike&&light>.01){
       c.globalAlpha=light;
       c.save();c.translate(r+57,0);c.scale(1,.14);
       const pool=c.createRadialGradient(0,0,0,0,0,85);
       pool.addColorStop(0,'#ffecac99');pool.addColorStop(1,'#ffcc7100');
       rect(-85,-85,170,170,pool);c.restore();
       for(let i=0;i<18;i++)rect(r+i*6,2+Math.sin(i*37)*7,14,1,'rgba(255,235,176,'+s.wet*.65+')');
       const g=c.createLinearGradient(r-6,0,r+125,0);
       g.addColorStop(0,'#fff2bd99');g.addColorStop(1,'#ffdf9500');
       path(g,r-7,-26,r+128,-12,r+129,11,r-7,-17);c.globalAlpha=1;
     }
     if(kind==='plow'){plow(v,t,s);return}
     if(bike){bicycle(v,t,s);return}
     if(v.service==='van'&&v.dwell&&town.settings.people){
       const p=v.dwell/6;
       const x=75-147*p;
       c.save();c.globalAlpha=Math.min(1,p*6,(1-p)*6);
       at(x,-67,1,()=>{
         const stride=5*Math.sin(p*29);
         for(const d of [-1,1])line(ink,5,0,-18,d*stride,0);
         box(-7,-37,14,21,3,'#45717a');
         town.draw.at(0,-44,1,()=>{c.scale(-1,1);town.head(v.i,t,s.season,'#467885')});
         rect(-22,-34,19,15,'#e3a65b');rect(-14,-34,4,15,trim);
         line('#315565',5,4,-33,1,-22,-12,-20);
       });
       c.restore();
     }
     const glass=grad(-65,-31,s.light>.4?'#dca062':'#668298','#302f47');
     c.save();
     c.translate(0,Math.sin(v.travel*.082)*.38);c.rotate(v.brake*.012);
     if(isBus)bus(v,glass,light);else auto(v,glass);
     box(-r,-16,r*2,5,2,ink);
     box(-r,-23,7,7,2,v.brake>.2?'#ff3427':'#bd3733');
     box(r-10,-25,10,6,2,trim);
     if(light)glow(r,-21,23,'rgba(255,230,155,'+light+')');
     glow(-r,-20,12+v.brake*18,'rgba(255,55,34,'+(.18+s.light*.32+v.brake*.5)+')');
     if(v.dwell&&Math.sin(t*7)>0){
       for(const edge of [r-5,5-r])glow(edge,-25,12,'#ffb32aff');
     }
     c.restore();
     const size=isBus?13:10.7;
     for(let k of [-1,1])wheel(k*(r-(isBus?26:18)),size,v.travel/size,false);
   });
 };
 town.paint=paint;
})();
