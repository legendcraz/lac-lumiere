(()=>{
 const D=town.draw,{rect,oval,path,line,rand,grad,glow}=D;
 const ink='#332e42',snow='#ebf3ff',cream='#ffdfa1';
 town.district=s=>{
   const {L,c}=D,W=1600-2*L,winter=s.season===4;
   // Arched entrance and house number on the west facade.
   oval(-102,567,25,25,ink);rect(-127,566,50,70,ink);
   oval(-102,567,19,19,cream);rect(-121,567,38,64,'#296163');
   for(const x of [-117,-101]){
     rect(x,574,14,27,'#f1bc83');rect(x,605,14,21,'#23454e');
     rect(x+6,574,2,27,ink);
   }
   rect(-79,576,16,14,ink);c.fillStyle=cream;c.font='bold 11px Georgia';c.textAlign='center';c.fillText('12',-71,587);
   for(const x of [-141,-63]){
     oval(x,610,10,19,winter?snow:'#315956');path('#a65440',x-11,617,x+11,617,x+8,636,x-8,636);
   }
   // Timber landing with a small harbour beacon.
   path('#503b44',1616,560,1675,501,1794,501,1820,560);
   for(let j=0;j<10;j++)rect(1675-j*6,501+j*6,119+j*8,5,winter?'#c4cfdf':j%2?'#b57b57':'#cb9060');
   for(const x of [1672,1790,1635,1808]){
     const y=x===1672||x===1790?482:511;
     rect(x-5,y,10,36,ink);oval(x,y,6,3,winter?snow:'#dfae77');rect(x-5,y+7,10,5,cream);
   }
   c.save();c.translate(-38,0);
   rect(1714,486,38,22,ink);
   path('#f5dec1',1718,489,1726,419,1740,419,1748,489);
   for(const y of [435,465])rect(1723-(y-435)/10,y,20+(y-435)/5,12,'#bb5043');
   rect(1717,396,32,28,ink);rect(1721,400,24,18,cream);rect(1732,399,2,21,ink);
   path('#893949',1712,396,1733,377,1754,396);rect(1732,369,2,11,ink);
   c.restore();
   for(let x=1628;x<1600-L;x+=216){
     if(D.trees.some(([tx])=>tx>x-24&&tx<x+109))continue;
     rect(x,599,85,13,'#854b3d');rect(x-2,615,89,6,ink);
     for(const a of [6,74])rect(x+a,620,5,12,ink);
     if(winter)rect(x,595,85,5,snow);
   }
   // A gravel path continues from the zebra crossing between two planted borders.
   rect(L,886,W,D.H,winter?'#dce6f4':s.season===3?'#ac804b':'#779263');
   path(winter?'#bdcce1':'#d6b496',846,886,990,886,1104,1700,732,1700);
   for(const side of [-1,1]){
     const x=918+side*72;
     line(winter?'#edf4ff':'#ebc8a9',5,x,886,x+side*114,1700);
     line('#40385047',1,x,886,x+side*114,1700);
   }
   for(let i=0;i<W*.45;i++){
     const x=L+rand(i)*W,y=891+rand(i+11)*200;
     oval(x,y,1+rand(i+4)*4,1,'#56364529');
   }
   for(let i=Math.floor(L/24);i*24<1600-L+24;i++){
     const x=i*24,y=917+rand(i+34)*8;
     if(Math.abs(x-925)<115)continue;
     oval(x,y+5,28,11,'#44334755');
     oval(x,y,24,18,'#304d48');oval(x,y-8,22,15,winter?snow:s.season===3?'#ab5131':'#507663');
     if(!winter)for(let j=0;j<6;j++)oval(x-14+rand(i*6+j)*28,y-16+rand(i+j)*14,3,3,
       s.season===3?'#ffbd50':j%2?'#ff9586':'#fff1c1');
   }
   if(D.H+D.T>1025)for(let x=Math.floor(L/385)*385+170;x<1600-L+100;x+=385){
     if(Math.abs(x-925)<282)continue;
     oval(x,1084,149,43,'#36304850');
     oval(x,1074,144,42,'#74534e');oval(x,1067,144,42,'#dfbca0');
     oval(x,1067,135,36,winter?snow:'#58403e');
     for(let i=0;i<80;i++){
       const a=i*2.4,r=Math.sqrt(i/80),u=x+119*r*Math.cos(a),v=1059+29*r*Math.sin(a);
       oval(u,v,13,9,winter?'#adc4d9':'#396351');
       if(winter)oval(u,v-4,12,8,snow);
       else for(let j=-1;j<2;j++)oval(u+j*5,v-5+rand(i+j)*5,4,4,
         s.season===3?i%2?'#ffbf43':'#e96632':i%3?'#ea8294':'#fff3c2');
     }
   }
   if(!town.parkVisible())for(const x of [778,1072]){
     rect(x-6,902,12,52,ink);rect(x-12,948,24,7,ink);
     rect(x-14,880,28,27,ink);rect(x-10,884,20,19,cream);
     path(ink,x-19,880,x,865,x+19,880);
     if(winter)line(snow,4,x-18,879,x,865,x+18,879);
   }
 };
 town.pierLight=(s,t)=>{
   const c=D.c;c.save();c.globalAlpha=s.light;
   for(const x of [778,1072])glow(x,894,74,'#ffb554b0');
   glow(-102,565,48,'#ffb45c91');
   c.globalAlpha=s.light*(.25+.75*Math.pow(.5+.5*Math.cos(t*1.35),5));
   glow(1695,409,103,'#ffca65ce');rect(1684,401,22,16,'#ffffcd');c.restore();
 };
})();
