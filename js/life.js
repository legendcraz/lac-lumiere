(()=>{
 const D=town.draw,{c,rect,oval,path,line,rand,grad,at}=D;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function portrait(x,y,color,tilt){
   c.save();c.translate(x,y);c.rotate(tilt);
   oval(0,0,4.6,5.6,color);
   oval(0,16,8,12,color);rect(-2,3,4,6,color);
   c.restore();
 }
 town.neighbor=(i,x,y,on,t)=>{
   const p=(t/(29+rand(i)*32)+rand(i+130))%1;
   if(p>.24||on<.08||!town.settings.people)return;
   const u=p/.24;
   const pos=u<.33?u/.33*.45:u<.68?.45:.45+(u-.68)/.32*.55;
   c.save();c.beginPath();c.rect(x,y,34,46);c.clip();c.globalAlpha=.78*on;
   portrait(x-10+54*(i%2?pos:1-pos),y+23+Math.sin(t*7+i)*.6,'#482b40',.07*Math.sin(t+i));
   c.restore();
 };
 town.cafeLife=(s,t)=>{
   if(!s.cafeOpen||!town.settings.people)return;
   for(const [x,w] of [[509,91],[612,68],[697,91]]){
     c.save();c.beginPath();c.rect(x+6,541,w-12,44);c.clip();
     if(x===612){
       portrait(646+32*Math.sin(t*.38),563,'#522e39',.09*Math.cos(t*2));
     }else{
       for(const d of [-1,1]){
         const a=Math.sin(t*.9+x+d);
         const X=x+w/2+d*21;
         portrait(X,570+a,'#502f3b',d*(.11+.08*a));
         if(d===1)oval(X+4,567+a,3,3,'#502f3b');
         const Y=581-7*Math.max(0,Math.sin(t*.67+x+d*2))**5;
         line('#502f3b',4,X,582,X-d*10,Y+2);
         rect(X-d*10-3,Y-3,6,5,'#ffdea2');
       }
     }
     rect(x+w/2,540,4,45,'#482338');c.restore();
   }
 };
 town.ducks=(s,t)=>{
   if(s.season===4||s.dark>.84)return;
   c.save();c.globalAlpha=clamp((.84-s.dark)*4)*clamp(1-s.rain*.7);
   const span=950-D.L;
   const feeding=town.settings.people&&s.h>=12&&s.h<14&&s.rain<.25&&s.event?.kind!==7;
   for(let i=0;i<4;i++){
     const x=feeding?1190+Math.sin(t*.38)*24-i*21:745+(t*11+335-i*22+span)%span;
     const y=508+Math.sin(t*.6+i)*2-i%2*4;
     at(x,y,i?.64:1,()=>{
       const color=i?'#dab36d':'#ac7758';
       line('#ffefcf99',1,-5,0,-24,2);line('#ffefcf88',1,-5,-1,-18,-3);
       oval(0,2,10,1.3,'#253f5177');oval(0,-3,9,4,color);
       oval(-2,-4,6,3,i?'#96643f':'#e5d7b1');
       oval(6,-8+Math.sin(t*3+i),4,4,i?color:'#225855');
       path('#ffb341',9,-9,15,-7,9,-6);
     });
   }
   c.restore();
 };
 town.boats=(s,t)=>{
   if(s.season===4)return;
   const visibility=clamp((s.h-s.rise)*2)*clamp((s.set+.6-s.h)*2)*clamp(1-s.rain);
   if(visibility<.01)return;
   const span=960-D.L;
   for(const d of [-1,1]){
     const sail=d===1;
     const u=(t*(sail?8:12)/span+(sail?.30:.045))%1;
     const x=710+span*(sail?u:1-u),y=(sail?480:431)+(.45+s.wind)*Math.sin(t*1.5+d);
     c.save();c.globalAlpha=visibility;
     at(x,y,sail?1:.72,()=>{
       c.scale(d,1);
       for(let j=0;j<12;j++){
         const a=Math.sin(t*3+j)*3;
         rect(-29-j*4+a,j*.4,19,1,'#e7f6ff88');
         rect(-15+a,j*1.5,31-j,1,j<4?'#302e5266':'#fff4cf66');
       }
       c.rotate((.012+.027*s.wind)*Math.sin(t*1.4));
       if(sail){
         line('#524254',2,-3,-5,-3,-49);
         path('#fff0cb',-6,-46,-6,-12,-29,-12);
         path('#e8b993',0,-41,21,-12,0,-12);
         path('#c04a41',-3,-50,-15,-47,-3,-44);
       }else{
         rect(-16,-19,28,12,'#ffdbab');rect(-19,-21,34,3,'#914452');
         for(let j=-13;j<10;j+=8)rect(j,-17,6,6,'#40516a');
       }
       path('#473850',-32,-9,32,-10,21,0,-23,0);
       line('#ec9469',3,-31,-9,31,-10);
     });
     c.restore();
   }
 };
 town.cats=(t,winter,dark)=>{
   for(const [left,y,width,offset,fur] of [[86,209,111,0,'#302838'],[534,329,176,19,'#9b5032']]){
     const phase=(t+offset)%40,d=phase<20?1:-1;
     const u=clamp((phase%20)/12),walk=u<1;
     const x=left+width*(d>0?u:1-u);
     at(x,y-(winter?4:0),1,()=>{
       c.scale(d,1);
       if(fur==='#9b5032'&&dark<.4&&phase>=12&&phase<20){
         oval(0,-5,13,6+Math.sin(t*2)*.4,fur);oval(8,-8,6,5,fur);
         path(fur,4,-9,6,-16,10,-10);line('#542f31',1,9,-8,12,-8);
         line('#d38955',3,-11,-4,0,-2,7,-4);return;
       }
       const bob=walk?Math.sin(t*9):0;
       oval(0,-9+bob,walk?12:8,walk?6:10,fur);
       const head=walk?10:4,h=(walk?-15:-21)+bob;
       oval(head,h,6,5.5,fur);
       for(const a of [-1,1]){
         path(fur,head+a*5,h-1,head+a*5,h-9,head,h-4);
         if(!walk&&phase%4>.16)oval(head+a*2,h,1,1,'#fee899');
         for(const b of (walk?[-1,1]:[1])){
           const foot=walk?a*b*4*Math.sin(t*5):0;
           line(fur,3,a*6,-8,a*6+foot,0,a*6+foot+2,0);
         }
       }
       c.beginPath();c.moveTo(-6,-9);
       c.bezierCurveTo(-19,-5,-24,walk?-27:3,-28,-14+6*Math.sin(t*2));
       c.lineWidth=3.5;c.lineCap='round';c.strokeStyle=fur;c.stroke();
     });
   }
 };
})();
