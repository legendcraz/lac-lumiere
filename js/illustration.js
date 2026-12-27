(()=>{
 const D=town.draw,{at,rect,line,path,grad,oval,glow,rand}=D;
 const dusk='#22213c',ice='#edf3ff',gold='#ffcf85';
 let treeSeason,grain,groves=[],bulbs=[],winter;
 function pool(x,y,w,h,color){
   at(x,y,1,()=>{
     const c=D.c;c.scale(w,h);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
     rect(-1,-1,2,2,g);
   });
 }
 function cable(x,y,end,bottom,bend,width,color){
   const c=D.c;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+end)/2,bend,end,bottom);
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 town.distance=(s,t)=>{
   const c=D.c,L=D.L;
   c.globalAlpha=1;
   for(let i=0;i<6;i++)pool(880+i*168+Math.sin(s.drift*.04+i)*36,335+i%3*46,470,40,'#edbcc830');
   rect(L,310,1600-2*L,167,grad(310,477,'#f3c3a000','#f3c3a049'));
   D.cached('village',0,778,440,960,38,()=>{
     for(let i=0;i<63;i++){
       let x=783+i*15,y=450+rand(i)*20;
       rect(x,y,16,477-y,'#353857');
       path('#333350',x-2,y,x+8,y-7,x+18,y);
     }
   });
   c.globalAlpha=.23+.75*s.light;
   D.cached('villageWindows',0,778,440,960,38,()=>{
     for(let i=0;i<63;i++){
       const x=783+i*15,y=450+rand(i)*20;
       if(rand(i+20)>.28){
         rect(x+3,y+3,3,4,gold);rect(x+9,y+3,2,4,gold);
       }
     }
   });
   c.globalAlpha=1;
 };
 function makeTree(x,z,season){
   const s=Math.min(3,D.c.getTransform().a*z),a=document.createElement('canvas');
   a.width=Math.ceil(340*s);a.height=Math.ceil(350*s);
   const p=a.getContext('2d');p.scale(s,s);p.translate(170,340);p.lineCap='round';
   // Keep the same branch skeleton when foliage changes with the season.
   let seed=x,leafSeed=x+4000;
   const random=()=>rand(++seed),leaf=()=>rand(++leafSeed);
   const palette=[[],['#996079','#d98896','#ffb9b1','#ffdfd3'],['#17414b','#276453','#579155','#a2bb69'],['#923946','#ca5339','#f68e33','#ffd476']][season];
   function branch(X,Y,len,angle,w,depth){
     const u=X+len*Math.sin(angle),v=Y-len*Math.cos(angle);
     p.beginPath();p.moveTo(X,Y);p.lineTo(u,v);p.strokeStyle='#38283d';p.lineWidth=w;p.stroke();
     p.strokeStyle=winter&&w<7?'#dce4ef':'#936556';p.lineWidth=w*.33;
     p.beginPath();p.moveTo(X+1,Y-1);p.lineTo(u+1,v-1);p.stroke();
     if(depth){
       for(let j=-1;j<=1;j++)branch(u,v,len*(.56+.18*random()),angle*.71+j*(.34+random()*.54)+random()*.5-.25,w*.59,depth-1);
     }else{
       for(let i=0;i<(winter?4:27);i++){
         const dx=leaf()*34-17,dy=leaf()*34-17;
         p.fillStyle=winter?(i===0?'#8896b8':ice):palette[Math.max(0,Math.min(3,Math.floor((-dy+17)/14+leaf()+(-v-160)/95)))];
         p.beginPath();p.ellipse(u+dx*(winter?.38:1),v+dy*(winter?.18:1),winter?leaf()*6:3+leaf()*11,winter?leaf()*3:2+leaf()*6,leaf()-.5,0,7);p.fill();
       }
     }
   }
   branch(0,0,78,-.05,15,5);
   branch(-3,-74,57,.22,6,4);
   // Flared roots meet a flat ground line instead of a round stroke cap.
   p.clearRect(-12,0,24,10);
   p.fillStyle='#38283d';p.beginPath();p.moveTo(-7,-23);
   p.quadraticCurveTo(-7,-5,-16,0);p.lineTo(15,0);
   p.quadraticCurveTo(6,-6,6,-23);p.fill();
   p.fillStyle='#805849';p.beginPath();p.moveTo(-4,-21);
   p.lineTo(-8,-1);p.lineTo(-3,-3);p.fill();
   return a;
 }
 const sway=(x,t,wind)=>wind*(.019+.013*Math.sin(t*1.35+x*.016)+.006*Math.sin(t*2.7+x));
 town.grove=(t,wind)=>{
   for(let [i,[x,y,z]] of D.trees.entries())if(groves[i])at(x,y,z,()=>{
     const c=D.c;
     oval(x<1252?-6:5,1,29,5,'#25203950');
     oval(0,0,17,3,'#20192eca');
     c.transform(1,0,-sway(x,t,wind),1,0,0);
     c.drawImage(groves[i],-170,-340,340,350);
     if(winter){
       oval(-12,0,7,2,ice);oval(10,1,6,1.6,ice);
     }
   });
 };
 function fir(fest){
   const x=1252,y=600,z=fest?1.13:.79;
   at(x,y,z,()=>{
     rect(-8,-100,16,100,dusk);
     for(let i=0;i<16;i++){
       let w=84-i*5,Y=-20-i*14;
       for(let j=-12;j<=12;j++){
         let dx=w*j/12,dy=Y-Math.abs(dx)*.16+rand(i+j)*7;
         path(['#11323d','#16434a','#215354'][i%3],0,Y-60,dx-9,dy-9,dx,dy+5,dx+8,dy-7);
         for(let k=0;k<6;k++)oval(dx+rand(j+k)*8-4,dy-6-rand(i*k+j)*9,5,3,winter&&k>2?'#b8cce1':'#397368');
       }
       if(fest&&i%3===0&&w>9){
         const n=Math.floor((w-3)/7);
         for(let j=-n*7;j<=n*7;j+=14)bulbs.push([x+j*z,y+(Y-9-j*j*.002)*z]);
       }
     }
   });
 }
 town.detail=s=>{
   const c=D.c,L=D.L,W=1600-2*L;
   winter=s.season===4;bulbs=[];
   if(treeSeason!==s.season){
     treeSeason=s.season;
     groves=D.trees.map(([x,y,z])=>x+180*z>D.L&&x-180*z<1600-D.L?makeTree(x,z,s.season):null);
   }
   // Masonry, downpipes, roof trims and wrought iron.
   for(let [x,y,w] of [[45,276,244],[289,359,205],[494,396,310]]){
     for(let i=0;i<340;i++){
       let X=x+rand(i+x)*w,Y=y+rand(i+9)*(620-y);
       if(Y<496||x!==494)rect(X,Y,rand(i+12)*12,2+rand(i)*3,i%2?'#6a314522':'#ffdba024');
     }
     rect(x,y,13,632-y,grad(y,620,'#281d3a89','#54344d80'));
     rect(x+4,y,4,634-y,'#795762');rect(x+5,y,1,632-y,'#e1aa8a');
     for(let j=y+25;j<630;j+=64)rect(x+2,j,9,4,dusk);
     for(let i=0;i<w;i+=12)rect(x+i,y+3,6,8,'#502f43');
     if(winter)for(let i=0;i<w;i+=3){
       let h=rand(i+x)**5*15;
       path(ice,x+i,y-5,x+i+2,y+h,x+i+5,y-7);
     }
     for(let j=0;j<90;j++)rect(x+26+rand(j+x)*(w-53),y-64+rand(j)*51,rand(j+5)*13,1.3,'#6c739027');
     pool(x+w/2,636,w*.79,21,'#2d193aac');
   }
   for(let x of [553,645,741]){
     pool(x,574,52,55,'#ffb63bbd');
     rect(x-30,568,60,3,'#793638');
     for(let i=-3;i<=3;i++){
       let h=6+rand(i+x)*8;
       rect(x+i*8,568-h,5,h,i%2?'#963a2d':'#5e3a40');
       rect(x+i*8+1,565-h,2,4,'#653338');
     }
     for(let d of [-19,18]){
       line('#6c3531',1.5,x+d,537,x+d,549);
       path('#653134',x+d-9,552,x+d-3,545,x+d+3,545,x+d+9,552);
       oval(x+d,553,6,2,'#fff6b8');glow(x+d,554,17,'#ffe584cc');
     }
     rect(x-2,537,4,68,'#482338');rect(x-34,584,68,4,'#5d3131');
     pool(x,646,63,9,'#30163698');
   }
   for(let x of [504,594,698,787]){
     rect(x-8,617,16,23,'#94443e');rect(x-10,614,20,5,'#c67b4e');
     for(let i=0;i<36;i++)oval(x+rand(i)*23-12,613-rand(x+i)*24,4,6,i%2?'#29534a':'#476f56');
   }
   for(let x of [522,769]){
     line(dusk,4,x,499,x,467,x+20,467);
     glow(x+19,475,21,'#ffbd67ac');oval(x+19,475,5,5,'#ffdf95');
   }
   if(!s.cafeOpen){
     for(const [x,w] of [[514,81],[617,58],[702,81]]){
       rect(x,539,w,66,grad(539,605,'#202538','#455068'));
       for(let j=0;j<10;j++)rect(x,540+j*6,w,2,'#21223877');
       rect(x+w/2-2,539,4,66,dusk);
       rect(x,584,w,4,dusk);
     }
     rect(629,564,34,13,dusk);
     c.save();c.font='bold 9px Georgia';c.fillStyle='#ffdaa4';c.textAlign='center';
     c.fillText('7 – 22',646,574);c.restore();
   }
   rect(569,471,154,2,'#d79856');rect(569,504,154,2,'#d79856');
   // Pavement, tire marks and granular asphalt.
   rect(L,675,W,40,grad(675,715,'#20173190','#20173100'));
   for(let i=0;i<9400;i++){
     let x=L+rand(i)*W,y=676+rand(i+34)*133;
     rect(x,y,rand(i+77)**5*15+1,1,i%3?'#1a132429':'#fae2cf31');
   }
   for(let y of [667,810])for(let x=L;x<1600-L;x+=45)rect(x,y,2,8,'#51415799');
   for(let [x,y,z] of D.trees)pool(x,y,99*z,14,'#291c3c94');
   for(let x of (s.calendar.market?[1060]:[1060,1464]))pool(x,628,89,13,'#2318348f');
   pool(1252,600,121,22,'#1c1e39ad');fir(s.fest);
   // Roof antenna and sagging utility lines.
   for(let [x,y] of [[177,214],[371,296],[590,334]]){
     line(dusk,2,x,y,x,y-65);
     for(let j=0;j<4;j++)line(dusk,1.5,x-17+j*2,y-58+j*6,x+16-j*2,y-61+j*6);
   }
   line(dusk,7,752,206,752,304);line('#97675d',2,754,206,754,299);
   for(let dy of [0,8,24])line(dusk,4,744,214+dy,761,214+dy);
   for(let dy of [0,8,24])cable(L-5,24+dy,752,213+dy,253+dy,dy?1.5:3,'#22192ee6');
   for(let i=0;i<4;i++){
     let f=.42+i*.038,x=(L-5)*(1-f)+752*f,y=24*(1-f)**2+506*f*(1-f)+213*f*f;
     oval(x,y-6,5,7,dusk);oval(x+3,y-12,3,3,dusk);line(dusk,2,x,y-4,x-9,y+1);
   }
   for(let i=0;i<800;i++){
     let x=L+rand(i)*(W*.255);
     if(i%2)x=1600-x;
     const y=897+Math.sin(x*.035)*12+rand(i+90)*28-39*Math.min(1,Math.abs(x-800)/800);
     const r=rand(i+10)*19+4;
     oval(x,y,r,r*.79,'#19263c');
     oval(x,y-6,r,r*.6,winter?'#8193b2':'#285752');
     if(winter)oval(x-3,y-10,r*.91,r*.43,'#c7daee');
   }
   if(town.parkVisible())town.parkGround(s);
   if(grain)return;
   const a=document.createElement('canvas');a.width=a.height=256;
   const p=a.getContext('2d'),img=p.createImageData(256,256);
   for(let i=0;i<img.data.length;i+=4){
     const v=rand(i)>.5?255:0;img.data.set([v,v,v,rand(i+1)*12],i);
   }
   p.putImageData(img,0,0);grain=c.createPattern(a,'repeat');
 };
 town.lights=(s,t,bulb)=>{
   const c=D.c;
   bulbs.forEach(([x,y],i)=>{c.globalAlpha=.83+.17*Math.sin(i+t*1.6);bulb(x,y,i)});
   if(s.fest){
     for(const [x,y,z] of D.trees){
       if(x+90*z<D.L||x-90*z>1600-D.L)continue;
       const tilt=sway(x,t,s.wind);
       for(let j=-5;j<=5;j++){
         const h=(144+j*j*.9)*z;
         c.globalAlpha=.83+.17*Math.sin(j+t*1.6);
         bulb(x+j*13*z+tilt*h,y-h,j+5);
       }
     }
     c.globalAlpha=1;
     glow(1252,277,55,'#ffbf5399');
     for(let i=0;i<5;i++)at(1252,277,1,()=>{c.rotate(i*1.257);path('#ffed9f',-6,0,0,-18,6,0)});
   }
   if(s.light<.001){c.globalAlpha=1;return}
   c.globalAlpha=s.light;
   D.cached('lampPools',s.cafeOpen,-30,470,1750,370,()=>{
     for(const x of D.lamps){
       pool(x,642,88,76,'#ffad523a');pool(x,654,132,22,'#ffbd64a6');
       pool(x,727,46,99,'#ffac5649');
       for(let i=0;i<70;i++)rect(x+rand(i)*62-36,678+rand(i+x)*117,rand(i+9)*18,1,'#ffcd883b');
     }
     if(s.cafeOpen){pool(645,654,195,32,'#ff9b4b96');pool(646,731,109,102,'#ed775442');}
   });
   c.globalAlpha=1;
 };
 let vignette;
 town.resetFinish=()=>{vignette=null;treeSeason=null};
 town.finish=()=>{
   const c=D.c,L=D.L,T=D.T,W=1600-2*L,H=D.H;
   if(!vignette){
     // Smooth gradients need far fewer pixels than the moving scene.
     vignette=document.createElement('canvas');
     vignette.width=512;vignette.height=Math.ceil(512*H/W);
     const ctx=vignette.getContext('2d');
     ctx.scale(512/W,vignette.height/H);ctx.translate(-L,-T);
     const g=ctx.createRadialGradient(810,455,290,810,455,Math.max(1010,W*.62));
     g.addColorStop(0,'#1a0e2b00');g.addColorStop(1,'#130d2d88');
     ctx.fillStyle=g;ctx.fillRect(L,T,W,H);
   }
   c.drawImage(vignette,L,T,W,H);
   if(town.settings.quality!==2)rect(L,T,W,H,grain);
 };
})();
