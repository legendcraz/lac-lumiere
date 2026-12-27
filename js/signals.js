(()=>{
 const {c,at,rect,line,oval,grad}=town.draw;
 const dark='#202538',metal='#515868';
 function caseBox(x,y,w,h){
   c.fillStyle=dark;c.beginPath();c.roundRect(x,y,w,h,4);c.fill();
   rect(x+2,y+1,w-4,2,'#93939d');
   rect(x+2,y+4,1,h-7,metal);
 }
 function halo(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color+'87');g.addColorStop(1,color+'00');
   rect(x-r,y-r,2*r,2*r,g);
 }
 function person(x,y,go,color){
   oval(x,y-6,2.1,2.1,color);
   line(color,2.8,x,y-2.5,x,y+2);
   const spread=go?5:2;
   line(color,2,x-spread,y+7,x,y+2,x+spread,y+7);
   line(color,1.9,x-4,y+2,x,y-2,x+4,y+(go?-4:2));
 }
 town.signal=(x,y,phase,s)=>at(x,y,y>800?1.06:1,()=>{
   const go=phase==='walk',side=x>920?-1:1;
   const active=phase==='drive'?2:phase==='amber'?1:0;
   const colors=['#ff514b','#ffbe38','#45f6a4'];
   c.lineCap='round';c.lineJoin='round';
   oval(0,0,13,3,'#21193469');
   rect(-3,-93,6,93,metal);rect(-3,-91,2,91,'#9494a0');
   rect(-5,-14,10,14,dark);rect(-7,-3,14,4,metal);
   rect(-4,-31,8,10,'#edb554');rect(-2,-29,4,5,dark);
   if(y>800){
     // Back plates and mounting straps on the near side of the crossing.
     rect(0,-56,23,4,metal);
     for(const [x,top,w,h] of [[0,-123,22,61],[23,-75,21,44]]){
       caseBox(x-w/2,top,w,h);
       rect(x-w/2+3,top+4,w-6,h-8,grad(top,top+h,'#454e60','#292d40'));
       for(const y0 of [top+9,top+h-12]){
         rect(x-w/2+2,y0,w-4,3,metal);
         oval(x,y0+1,1.3,1.3,'#9b9ba0');
       }
       rect(x-2,top+12,4,h-24,dark);
     }
     if(s.wet>.02){
       c.save();c.globalAlpha=.4*s.wet;c.scale(1,.24);
       halo(0,-96,43,colors[active]);c.restore();
     }
     return;
   }
   caseBox(-12,-123,24,61);
   for(let i=0;i<3;i++){
     const Y=-111+i*18,col=colors[i];
     oval(0,Y-2,9,9,'#11172a');
     oval(0,Y,7,7,i===active?col:col+'32');
     if(i===active){
       halo(0,Y,15+10*s.dark,col);
       oval(-1,Y-1,4,4,'#fffada88');
     }
   }
   const X=side*23;
   rect(Math.min(0,X),-56,23,4,metal);
   caseBox(X-11,-75,22,44);
   for(const on of [false,true]){
     const Y=on?-44:-63,col=colors[on?2:0];
     if(go===on)halo(X,Y,14,col);
     person(X,Y,on,on===go?col:'#414352');
   }
   if(s.wet>.02){
     c.save();c.globalAlpha=.6*s.wet;c.scale(1,.24);
     halo(0,side*96,43,colors[active]);c.restore();
   }
 });
})();
