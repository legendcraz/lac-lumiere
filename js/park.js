(()=>{
 const D=town.draw,{c,rect,path,line,oval,grad,glow,rand,at}=D;
 const ink='#2b2c42',snow='#eff6ff';
 const benches=[246,1250];
 town.parkVisible=()=>D.H+D.T>975;
 // The paving and seats are part of the cached streetscape.
 town.parkGround=s=>{
   const winter=s.season===4,L=D.L,W=1600-2*L;
   const stone=winter?'#bccde0':'#c8a58d';
   rect(L,940,W,73,stone);
   for(const y of [940,1010]){
     rect(L,y,823-L,3,winter?snow:'#e6c6a9');
     rect(1012,y,1600-L,3,winter?snow:'#e6c6a9');
   }
   for(let j=0;j<3;j++){
     const y=943+j*22;
     rect(L,y+21,W,1,'#523d5426');
     for(let x=Math.floor(L/58)*58+j%2*29;x<1600-L;x+=58)
       line('#51384228',1,x,y,x+(x-918)*.004,y+21);
   }
   for(let i=0;i<800;i++){
     const x=L+rand(i)*W,y=943+rand(i+11)*66;
     oval(x,y,1+rand(i+9)*2,1,'#633a4c24');
     if(i%11===1&&s.season===3)oval(x,y,4,2,i%2?'#b95e36':'#e39842');
   }
   for(const x of benches){
     // The backrest faces the path. The seat flares towards the viewer.
     oval(x,967,81,8,'#29203550');
     for(const side of [-1,1]){
       const rear=x+side*56,front=x+side*61;
       rect(rear-3,918,6,44,ink);
       rect(front-3,952,6,17,ink);
       rect(front-6,967,12,3,ink);
       line(ink,3,rear,961,front,955);
     }
     for(const y of [917,926,935]){
       rect(x-66,y,132,8,'#693535');
       rect(x-66,y,132,6,'#a75942');
       rect(x-66,y,132,1.5,'#dc9562');
       for(const side of [-1,1])oval(x+side*56,y+3,1.5,1.5,ink);
     }
     if(winter)rect(x-66,914,132,5,snow);
     path('#512d36',x-66,942,x+66,942,x+74,955,x-74,955);
     for(let i=0;i<3;i++){
       const w=66+i*2.5,y=942+i*4;
       path('#e99e68',x-w,y,x+w,y,x+w+2.5,y+3,x-w-2.5,y+3);
     }
     rect(x-74,954,148,5,'#793e35');
     rect(x-74,953,148,1.5,'#ffd397');
     for(const side of [-1,1]){
       const a=x+side*61,b=x+side*65;
       line(ink,4,a,945,a,935,b,940,b,952);
       line('#c98957',2,a,934,b,939);
     }
   }
 };
 function fountain(s,t){
   const frost=s.season===4,light=s.light;
   oval(0,8,121,29,'#3c294c54');
   oval(0,3,111,30,'#675568');
   oval(0,-5,111,30,frost?snow:'#e7c7aa');
   oval(0,-5,101,25,'#78616b');
   oval(0,-3,99,23,grad(-26,20,frost?'#a6c8df':'#347589',frost?'#e4f0ff':'#76bfc0'));
   for(let j=0;j<17;j++){
     const a=j*Math.PI/16;
     line('#69556791',2,101*Math.cos(a),-5+25*Math.sin(a),110*Math.cos(a),-5+30*Math.sin(a));
   }
   oval(0,-5,27,9,'#4d5164');
   path('#937779',-20,-6,-10,-39,10,-39,20,-6);
   path('#d4b495',-15,-7,-9,-38,0,-38,-4,-7);
   oval(0,-39,36,11,'#766172');oval(0,-43,37,9,frost?snow:'#d9b797');
   oval(0,-43,31,6,frost?'#ccdfeb':'#4893a1');
   rect(-4,-54,8,11,'#83636b');oval(0,-54,6,4,'#c59760');
   if(frost){
     for(let i=0;i<12;i++){
       const x=-31+i*5.6;
       path('#c9e6f4',x-2,-36,x+2,-36,x,-30+rand(i)*12);
     }
     oval(0,-55,7,3,snow);
     for(const side of [-1,1])line('#ffffffb5',1,side*46,-10,side*67,-4,side*62,2,side*86,4);
   }else{
     for(let j=0;j<8;j++){
       const side=j%2?1:-1,high=j<4,reach=high?19+j*3:64+(j-4)*6;
       const start=high?0:side*29,base=high?-53:-42;
       const y=high?-42:-6+(j%3)*6,x=side*reach+s.wind*5;
       const peak=(high?-96:-57)+Math.sin(t*2+j)*3;
       c.beginPath();c.moveTo(start,base);c.quadraticCurveTo(x*.56,peak,x,y);
       c.strokeStyle='#c1f3ffd1';c.lineWidth=1.8;c.stroke();
       for(let i=0;i<7;i++){
         const u=(t*(high?1.4:1.05)+i/7+j*.17)%1,v=1-u;
         oval(v*v*start+2*u*v*x*.56+u*u*x,v*v*base+2*v*u*peak+u*u*y,1.3,1.7,'#f5ffff');
       }
       const wave=(t*1.6+j*.37)%1;
       c.beginPath();c.ellipse(x,y,2+wave*11,1+wave*3,0,0,7);
       c.strokeStyle='rgba(233,255,255,'+(.8-wave*.8)+')';c.lineWidth=1;c.stroke();
     }
   }
   c.globalAlpha=light;
   for(const x of [-68,0,68]){
     glow(x,-7,42,frost?'#ffbf6388':'#66e9ffa6');
     oval(x,9,4,2,'#fff5b9');
   }
 }
 town.park=(s,t)=>{
   if(!town.parkVisible())return;
   c.save();
   if(s.light>.01)for(const x of [136,778,1072,1360]){
     c.globalAlpha=s.light;
     glow(x,x===778||x===1072?887:890,81,'#ffc06194');
     at(x,960,1,()=>{c.scale(1,.32);glow(0,0,124,'#ffb55973')});
   }
   c.globalAlpha=1;
   for(const x of [136,778,1072,1360]){
     const wide=x===778||x===1072;
     const lean=(x<918?-1:1)*12;
     oval(x,960,20,4,'#291d3855');
     path('#24193050',x-7,960,x+7,960,x+lean+6,967,x+lean-6,967);
     oval(x,960,10,2.4,'#1c142d99');
     at(x,960,wide?1.04:1,()=>{
       rect(-3,-60,6,59,ink);rect(-7,-10,14,10,ink);
       rect(-9,-3,18,3,ink);rect(-7,-10,14,1.5,'#b78356');
       rect(-2,-59,1,49,'#946c54');
       rect(-11,-81,22,22,ink);rect(-8,-78,16,15,s.light>.5?'#ffe9b7':'#ffdea4');
       path(ink,-15,-81,0,-94,15,-81);
       if(s.season===4)line(snow,3,-14,-82,0,-94,14,-82);
     });
   }
   if(s.season<=2&&s.dark<.25&&s.rain<.08&&s.wind<1.25){
     c.globalAlpha=.92;
     for(let j=0;j<5;j++){
       const x=[363,690,1110,1408,164][j]+Math.sin(.68*t+j*7)*39;
       const y=906-17*Math.sin(1.47*t+j)-6*Math.sin(t*3);
       const spread=1+3*Math.abs(Math.sin(t*10+j));
       for(const d of [-1,1])oval(x+d*spread,y,spread,3,j%2?'#ffcd55':'#fff3ca');
       line(ink,1,x,y-2,x,y+3);
     }
   }
   c.restore();
   at(560,960,1,()=>{fountain(s,t);c.globalAlpha=s.dark*.28;oval(0,-1,111,30,'#191a43')});
 };
 // Continue the same pedestrian's journey from the crossing into the park.
 town.parkStep=(p,s)=>{
   if(!town.parkVisible())return true;
   const speed=p.speed*s.dt;
   if(p.y<994){
     const dy=Math.min(994-p.y,speed);
     p.y+=dy;p.phase+=dy/7.6;return false;
   }
   p.vertical=0;
   if(!p.visited&&p.d<0&&p.x<=701&&s.rain<.15){
     p.visited=true;p.pause=4;p.pose='wait';return false;
   }
   p.x+=p.d*speed;p.phase+=speed/7.6;
   return p.x<D.L-80||p.x>1680-D.L;
 };
 town.parkGuests=(s,t,actors)=>{
   if(!town.parkVisible()||!town.settings.people||s.rain>.15||s.snow>.4||s.h<7||s.h>=22)return;
   for(let j=0;j<benches.length;j++){
     const cycle=92+j*15,age=(t+13+j*44)%cycle;
     if(age>48||j&&town.settings.people<65)continue;
     const n=Math.floor((t+13+j*44)/cycle),d=j?1:-1;
     const dist=Math.max(0,10-age,age-38),sit=dist===0;
     const leaving=age>38;
     actors.push({i:330+j+n%11,x:benches[j]+d*dist*24,y:969+Math.min(1,dist)*26,
       phase:age*3.1,d:leaving?d:-d,pose:sit?'sit':'walk',stage:sit?'pause':'move',
       activity:['read','cup','phone'][n%3],opacity:Math.min(1,age,48-age)});
   }
 };
})();
