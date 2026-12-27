(()=>{
 const D=town.draw,canvas=document.querySelector('canvas'),visible=[];
 const roles=['Café waiter','Dog walker','Angler','Book lover','Cyclist','Painter','Photographer','Young parent',
   'Retired local','Afternoon stroller','Student','Student','Student','Runner','Bird lover','Florist',
   'Friend of Daniel','Friend of Adèle','Coffee lover','Guitarist','Lamplighter','Dog walker','Local commuter','Baker'];
 const bios=new Map(town.locals.map((r,i)=>[r.name,roles[i]]));
 const storage='lac.discover.v1';
 let seen=new Set(),welcomed=false;
 try{
   const saved=JSON.parse(localStorage.getItem(storage));
   seen=new Set((saved?.seen||[]).filter(n=>bios.has(n)));
   welcomed=!!saved?.welcomed;
 }catch{}
 function save(){
   try{localStorage.setItem(storage,JSON.stringify({welcomed,seen:[...seen]}))}catch{}
 }
 let pointer=null,welcomeMode,start,active,next=18;
 canvas.addEventListener('mousemove',e=>{pointer=[e.clientX,e.clientY]});
 canvas.addEventListener('mouseleave',()=>{pointer=null});
 town.trackResident=(p,y)=>{
   if((p.opacity??1)>.75&&p.x>D.L+20&&p.x<1580-D.L&&y>D.T+60&&y<D.T+D.H+12)
     visible.push({name:p.name,x:p.x,y});
 };
 const fade=(t,length)=>Math.max(0,Math.min(1,t*1.6,(length-t)*1.6));
 function welcome(c,t){
   const mode=town.settings.welcome;
   if(mode!==welcomeMode){
     const replay=mode===2&&welcomeMode!==undefined;
     start=replay?t:mode&&!welcomed?t+3:null;
     welcomeMode=mode;
   }
   if(start==null||t<start||t>=start+11)return false;
   if(!welcomed&&t-start>1){welcomed=true;save()}
   const x=D.L+28,y=D.T+26;
   c.save();c.globalAlpha=fade(t-start,11);
   c.fillStyle='#111e35e8';c.beginPath();c.roundRect(x,y,370,116,14);c.fill();
   c.textAlign='left';c.textBaseline='alphabetic';
   c.fillStyle='#ffd992';c.font='bold 22px Georgia';c.fillText('Welcome to Lac Lumière',x+20,y+33);
   c.fillStyle='#fff5e3';c.font='15px Segoe UI, sans-serif';
   c.fillText(town.settings.names>=2&&town.settings.people?'Hover over a resident to learn their name.':'Meet 24 residents across four seasons.',x+20,y+61);
   c.fillStyle='#b9dbed';c.font='14px Segoe UI, sans-serif';
   c.fillText(town.engine?'Explore city weather and stories in settings.':'Press H for city weather, stories and more.',x+20,y+89);
   c.restore();return true;
 }
 function label(c,p,alpha){
   c.save();c.globalAlpha=alpha;c.textAlign='center';c.textBaseline='middle';
   const x=Math.min(1520-D.L,Math.max(D.L+80,p.x)),y=p.y-80;
   c.shadowColor='#111426';c.shadowBlur=4;c.lineWidth=3;c.strokeStyle='#101529ad';c.lineJoin='round';
   const line=(text,h,font,col)=>{
     c.font=font;c.fillStyle=col;c.strokeText(text,x,h);c.fillText(text,x,h);
   };
   line(p.name,y,'600 15px Segoe UI, sans-serif','#fff6da');
   line(bios.get(p.name)||'Resident',y+16,'13px Segoe UI, sans-serif','#fff');
   c.restore();
 }
 town.discover=(s,t)=>{
   const mode=town.settings.names,c=D.c;
   const greeting=welcome(c,t);
   if(mode!==3)active=null;
   let hover;
   if(pointer&&visible.length){
     const box=canvas.getBoundingClientRect();
     const x=D.L+(pointer[0]-box.left)*(1600-2*D.L)/box.width;
     const y=D.T+(pointer[1]-box.top)*D.H/box.height;
     hover=visible.find(p=>Math.abs(p.x-x)<18&&Math.abs(p.y-25-y)<28);
   }
   if(active&&(t-active.start>=5||!visible.some(p=>p.name===active.name)))active=null;
   if(!greeting&&hover)label(c,hover,1);
   else if(!greeting&&mode===3){
     if(!active&&t>=next){
       const p=visible.find(p=>!seen.has(p.name)&&p.x>D.L+100&&p.x<1500-D.L);
       if(p)active={name:p.name,start:t};
     }
     if(active){
       const age=t-active.start;
       label(c,visible.find(p=>p.name===active.name),fade(age,5));
       if(age>=2&&!seen.has(active.name)){
         seen.add(active.name);next=t+600+Math.random()*600;save();
       }
     }
   }
   visible.length=0;
 };
})();
