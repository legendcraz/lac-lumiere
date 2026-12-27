(()=>{
 const {rand}=town.draw;
 const lanes=[[],[]],walkers=[];
 const fleet=['wagon','bus','mini','taxi','van','sedan','mini','sedan'];
 const sizes={plow:81,wagon:55,bus:84,mini:42,bike:30,taxi:54,van:57,sedan:54};
 let serial=0,carId=0,first=true,cross=null,next=4;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function person(x,d,y,role=''){
   const i=++serial,run=!role&&i%9===0,child=role==='child';
   return {x,d,y,i,phase:i,pose:'walk',role,child,run,dog:role==='dog'||(!role&&i%6===1),
     speed:run?54:24+rand(i+8)*12,opacity:1};
 }
 function step(a,dx,dy=0){
   a.x+=dx;a.y+=dy;
   a.phase+=Math.hypot(dx,dy)/(a.run?10:7.6);
 }
 const localRoutes=['07','15','23','36'],throughRoutes=['12','18','41'];
 const colors={'07':'#39898e','15':'#c15541','23':'#5575ab','36':'#b77a37','12':'#51816c','18':'#905676','41':'#507696'};
 let nextTaxi=0,nextLouis=0,nextBus=0,nextVan=0,local=0,through=0,reverse=false;
 function car(x,d,service=''){

   const i=carId++,kind=service||fleet[i%fleet.length],r=sizes[kind];
   const max=kind==='plow'?62:kind==='bike'?51:kind==='bus'?78:89+rand(i)*22;
   const stop=service==='bus'?1108:service==='van'?574:service==='taxi'?148:null;
   const route=kind!=='bus'?null:service?localRoutes[local++%localRoutes.length]:throughRoutes[through++%throughRoutes.length];
   return {x,d,i,r,kind,stop,service,route,speed:max*.79,max,travel:0,brake:0,col:route?colors[route]:kind==='taxi'?'#f0a52e':town.paint[i%8]};
 }
 // A pedestrian request starts a cycle. Both directions must clear before WALK.
 let phase='drive',elapsed=0;
 function changePhase(value){phase=value;elapsed=0}
 // Parked buses leave the queue. Reserve a gap upstream before merging.
 let bay=null;
 function mergeBus(row,dt){
   if(!bay)return;
   bay.dwell=Math.min(6,bay.dwell+dt);
   if(bay.dwell<6||row.some(v=>Math.abs(v.x-bay.x)<v.r+bay.r+19))return;
   bay.stop=null;bay.dwell=0;
   row.push(bay);row.sort((a,b)=>a.x-b.x);bay=null;
 }
 function advanceLane(lane,d,start,end,dt,cars,s,t){
   let clear=true;
   // Front to back. Give a vehicle already too close to stop time to clear the crossing.
   for(let n=0;n<lane.length;n++){
     const v=lane[n],lead=lane[n-1],prev=v.speed;
     const dist=(d===1?875-v.x:v.x-970)-v.r;
     let gap=lead?d*(lead.x-v.x)-lead.r-v.r-20:Infinity;
     if(d<0&&bay&&bay.dwell>=5&&v.x>=bay.x+bay.r+v.r+20)
       gap=Math.min(gap,v.x-bay.x-bay.r-v.r-20);
     if(phase!=='drive'&&dist>-95-2*v.r){
       if(phase==='amber'&&elapsed===0&&dist<prev*prev/170+12)v.committed=true;
       if(v.committed||dist<0)clear=false;
       else gap=Math.min(gap,dist-10);
     }else v.committed=false;
     if(v.stop!==null){
       const left=v.x-v.stop;
       if(left<.05){
         v.dwell=(v.dwell||0)+dt;
         if(v.dwell>6){v.stop=null;v.dwell=0}
       }
       if(v.stop!==null)gap=Math.min(gap,left);
     }
     const approach=clamp(1-Math.abs(dist-42)/165);
     const desired=Math.min(v.max*(1-approach*.23),Math.sqrt(116*Math.max(0,gap)));
     v.speed+=Math.max(-90*dt,Math.min(30*dt,desired-v.speed));
     const delta=Math.max(0,Math.min(gap,v.speed*dt));
     if(dt)v.speed=delta/dt;
     v.brake+=((prev>v.speed+.05||v.speed<1?1:0)-v.brake)*clamp(dt*7);
     v.x+=d*delta;v.travel+=delta;
     if(v.service==='bus'){
       const u=clamp(v.stop===null?(v.x-979)/129:(1278-v.x)/170);
       v.pullIn=u*u*(3-2*u);
     }
     if(v.kind==='plow')town.clearSnow(v);
     else if(s.season===4&&delta)town.packSnow(v,delta);
   }
   if(lane.length&&(lane[0].x-end)*d>115)lane.shift();
   if(!cars||!lane.every(v=>(v.x-start)*d>226))return clear;
   const morning=s.h>=7&&s.h<10;
   if(s.plowLane===d&&!lanes.some(row=>row.some(v=>v.kind==='plow'))){
     lane.push(car(start,d,'plow'));town.dispatched(s,d);
   }else if(d<0&&morning&&t>=nextVan){
     lane.push(car(start,d,'van'));nextVan=t+180;
   }else if(d<0&&!bay&&!lane.some(v=>v.service==='bus'&&v.stop!==null)&&s.h>=6&&s.h<23&&t>=nextBus){
     lane.push(car(start,d,'bus'));nextBus=t+55/cars;
   }else if(d<0&&town.settings.people&&s.h>=8&&s.h<23&&t>=nextTaxi&&town.draw.L<75){
     lane.push(car(start,d,'taxi'));nextTaxi=t+110;
   }else if(Math.random()<dt*cars*.24)lane.push(car(start,d));
   return clear;
 }
 // One cycle track along the near pavement, independent of the motor lanes.
 let cycle=null,nextRide=6,rideDirection=1;
 function cycleTrack(s,t,L,R,actors){
   if(!town.settings.traffic||!town.settings.people){cycle=null;return}
   if(!cycle&&t>=nextRide&&s.h>=6&&s.h<23&&s.rain<.35&&s.snow<.6){
     const named=t>=nextLouis&&((s.h>=7&&s.h<10)||(s.h>=16&&s.h<21));
     const d=rideDirection;rideDirection=-d;
     cycle=car(d===1?L-40:R+40,d,'bike');
     if(named){
       const rider=town.locals[4];
       Object.assign(cycle,{name:rider.name,i:rider.i,col:rider.coat});
       nextLouis=t+240;
     }
   }
   if(!cycle)return;
   const v=cycle,gap=v.d*(920-v.x);
   const busy=actors.some(p=>p.vertical&&Math.abs(p.x-920)<82&&p.y>752&&p.y<927);
   const limit=busy&&gap>47?Math.max(0,gap-68):Infinity;
   const speed=Math.min(58,Math.sqrt(100*limit));
   v.speed=Math.max(0,Math.min(v.speed+18*s.dt,Math.max(v.speed-55*s.dt,speed)));
   const dx=Math.min(limit,v.speed*s.dt);
   v.travel+=dx;v.x+=dx*v.d;
   if(!dx)v.speed=0;
   if(v.x<L-45||v.x>R+45){
     cycle=null;nextRide=t+(14+Math.random()*27)*100/town.settings.traffic;
   }
 }
 // A visitor walks in from the pavement, pauses, then rejoins the stream.
 const places=[
   {x:1054,y:627,acts:['read','cup','rest','phone'],due:1},
   {x:1306,y:630,acts:['photo','phone','view','cup'],due:6},
   {x:1434,y:627,acts:['rest','read','cup','phone'],due:15}
 ];
 function visit(place,s,t,density,actors){
   if(!density){place.p=null;place.due=t+2;return}
   if(!place.p){
     if(t<place.due||density<.19||s.rain>.3)return;
     const d=Math.random()<.5?1:-1;
     const p=place.p=person(place.x-d*93,d,655,'visitor');
     p.opacity=0;p.stage='arrive';p.bench=place.y===627;
     const choices=place.acts.filter(a=>a!==place.last);
     place.last=p.activity=choices[Math.floor(Math.random()*choices.length)];
   }
   const p=place.p;
   if(p.stage==='pause'){
     if(t>=p.until||s.rain>.3||density<.19){
       p.stage='leave';p.pose='walk';p.d=p.onward;
     }
   }
   if(p.stage!=='pause'){
     const arriving=p.stage==='arrive';
     const dx=place.x+(arriving?0:p.d*64)-p.x,dy=(arriving?place.y:655)-p.y;
     const f=Math.min(1,p.speed*s.dt/Math.max(.001,Math.hypot(dx,dy)));
     step(p,dx*f,dy*f);
     p.opacity=clamp(p.opacity+s.dt*1.6);
     if(f===1){
       if(!arriving){
         walkers.push(p);place.p=null;place.due=t+(6+Math.random()*16)/density;
         return;
       }
       p.onward=p.d;p.stage='pause';p.pose=p.bench?'sit':p.activity;
       if(!p.bench)p.d=-1;
       p.until=t+7+Math.random()*15;
     }
   }
   actors.push(p);
 }
 town.entities=(s,t)=>{
   const dt=s.dt,L=town.draw.L,R=1600-L,settings=town.settings;
   const cars=settings.traffic*.01*s.active,people=settings.people*.01*s.active*(s.season===2?1.25:1);
   for(const lane of lanes)while(lane.length&&(lane[0].x-(lane[0].d===1?R:L))*lane[0].d>115)lane.shift();
   if(first){
     const count=Math.round(cars*3);
     for(let j=0;j<2;j++)for(let n=count-1;n>=0;n--)
       lanes[j].push(car((j?R-144-n*310:L+106+n*304)+rand(n+j*10)*62-31,j?-1:1));
     if(!count&&cars)lanes[0].push(car(312,1));
     const n=Math.round(people*6);
     for(let k=0;k<n;k++){
       const x=L+(k+.5+(rand(k+25)-.5)*.64)*(R-L)/n;
       walkers.push(person(x,k%3?1:-1,k%4===2?850:653+k%2*9,k===3?'dog':''));
     }
     first=false;
   }
   if(s.season!==4)for(const lane of lanes){
     for(let i=lane.length-1;i>=0;i--)if(lane[i].kind==='plow')lane.splice(i,1);
   }
   if(!cars){lanes.forEach(lane=>lane.length=0);bay=null}
   if(!people){walkers.length=0;cross=null;next=t+3}
   if(!cross&&people&&t>=next){
     const fromCafe=s.cafeOpen&&serial%2===0;
     const direction=fromCafe?1:-1;
     cross=reverse?person(920-direction*126,direction,845,'cross'):
       person(fromCafe?646:1052,direction,fromCafe?635:650,'cross');
     if(reverse&&town.parkVisible()&&Math.random()<.5){
       cross.x=920;cross.y=1020;cross.fromPark=true;cross.started=true;
     }
     cross.vertical=reverse?-1:1;
     reverse=!reverse;
     cross.approach=true;cross.opacity=0;
     const count=people>.55&&Math.random()<.58?(people>1&&Math.random()<.45?2:1):0;
     cross.group=Array.from({length:count},(_,i)=>{
       const q=person(cross.x,direction,cross.y,'cross');
       q.offset=(i?-1:1)*24;
       return q;
     });
   }
   if(cross?.approach){
     const dx=920-cross.x,dy=(cross.vertical>0?659:845)-cross.y;
     const f=Math.min(1,dt*cross.speed/Math.max(.001,Math.hypot(dx,dy)));
     step(cross,dx*f,dy*f);
     if(f===1){cross.started=false;cross.approach=false;cross.pose='wait'}
   }
   elapsed+=dt;
   if(phase==='drive'&&cross&&!cross.approach)changePhase('amber');
   else if(phase==='amber'&&elapsed>=2)changePhase('clear');
   else if(phase==='release'&&elapsed>=.9)changePhase('drive');
   mergeBus(lanes[1],dt);
   const a=advanceLane(lanes[0],1,L-115,R,dt,cars,s,t);
   const b=advanceLane(lanes[1],-1,R+115,L,dt,cars,s,t);
   const parked=lanes[1].findIndex(v=>v.service==='bus'&&v.dwell>0);
   if(parked>=0)bay=lanes[1].splice(parked,1)[0];
   if(phase==='clear'&&a&&b&&elapsed>=.65)changePhase(cross?'walk':'release');
   if(phase==='walk'&&!cross)changePhase('release');
   if(cross){
     cross.opacity=clamp(cross.opacity+dt*1.6);
     if(phase==='walk'&&!cross.approach&&elapsed>=.3){
       cross.pose='walk';cross.started=true;
       const remaining=cross.vertical>0?845-cross.y:cross.y-659;
       step(cross,0,cross.vertical*Math.min(remaining,dt*32));
     }
     if(cross.started&&(cross.vertical>0?cross.y>=845:cross.y<=659)){
       changePhase('release');
       const visit=cross.vertical===1&&town.parkVisible()&&!cross.group.length&&Math.random()<.7;
       cross.vertical=visit?1:0;
       if(visit)cross.park=true;
       for(const q of cross.group){
         q.vertical=0;q.pose='walk';q.y=cross.y;q.x=cross.x+q.offset;
         q.speed=cross.speed;walkers.push(q);
       }
       delete cross.group;
       walkers.push(cross);cross=null;next=t+8/people;
     }
   }
   if(Math.random()<dt*people*.22){
     const d=Math.random()<.5?1:-1,x=d===1?L-64:R+64;
     const y=Math.random()<.24?849:651+Math.random()*12;
     const adult=person(x,d,y);
     walkers.push(adult);
     if(!adult.dog&&!adult.run&&adult.i%4===0){
       const friend=person(x-19*d,d,y+3,adult.i%8?'child':'friend');
       friend.speed=adult.speed;adult.role='friend';walkers.push(friend);
     }
   }
   for(const p of walkers){
     if(p.pause>0){
       p.pause-=dt;
       if(p.pause<=0)p.pose='walk';
       continue;
     }
     if(p.enter||p.run||p.y>=675)continue;
     if(p.dog){
       const tree=town.draw.trees.find(([x])=>Math.abs(x-p.x-p.d*48)<3&&p.lastTree!==x);
       if(tree){p.lastTree=tree[0];p.pause=3;p.pose='sniff'}
     }else if(!p.role&&p.d===1&&!p.met){
       const q=walkers.find(q=>q.d===-1&&!q.role&&!q.dog&&!q.run&&!q.met&&!q.enter&&
         Math.abs(q.y-p.y)<10&&q.x-p.x>=25&&q.x-p.x<36);
       if(q)for(const a of [p,q]){
         a.met=true;a.pose='talk';a.pause=4.5;
       }
     }
   }
   for(let j=walkers.length-1;j>=0;j--){
     const p=walkers[j];
     if(p.pause>0)continue;
     if(p.park){
       if(town.parkStep(p,s))walkers.splice(j,1);
       continue;
     }
     if(p.disembark){
       p.opacity=clamp(p.opacity+dt*1.6);
       step(p,dt*14,-dt*18);
       if(p.y<=631)p.disembark=false;
     }else if(p.enter){
       p.enter+=dt;p.opacity=clamp(1.7-p.enter);
       step(p,0,-dt*15);
     }else{
       step(p,p.d*dt*p.speed);
       if(!p.role&&!p.run&&!p.dog&&p.y<675&&p.i%3===0){
         const door=p.i%2?389:646;
         if((door===389?town.businessHours(s.h)[2]:s.cafeOpen)&&Math.abs(p.x-door)<2.5)p.enter=.01;
       }
     }
     if(p.enter>1.72||p.x<L-100||p.x>R+100)walkers.splice(j,1);
   }
   // Feet and wheel contact points define the drawing order.
   const actors=[...walkers];
   const taxi=lanes[1].find(v=>v.service==='taxi'&&v.dwell);
   if(taxi&&people){
     const u=clamp((taxi.dwell-.4)/5);
     if(!taxi.guest)taxi.guest=person(148,-1,665,'guest');
     const g=taxi.guest;
     step(g,148-69*u-g.x,665-37*u-g.y);
     g.opacity=clamp(Math.min(u,1-u)*7);
     actors.push(g);
   }
   if(people&&s.h>=6&&s.h<10){
     for(let i=0;i<Math.min(3,Math.ceil(people*2));i++){
       const u=(t+i*6)%22;
       if(u>17)continue;
       const x=254+Math.max(0,6-u)*12+Math.max(0,14-u)*4;
       actors.push({x,y:651-Math.max(0,u-14)*7,d:-1,i:96+i,phase:x/7+u,
         pose:u<6||u>14?'walk':'wait',opacity:clamp(Math.min(u,17-u))});
     }
   }
   if(people&&s.cafeOpen&&s.rain<.18&&s.season!==4){
     for(const [j,x] of [516,580,715,779].entries()){
       const age=(t+j*11)%72;
       if(age>36)continue;
       actors.push({x,y:642,i:124+j,d:j%2?-1:1,phase:0,pose:'sit',stage:'pause',
         activity:j===2?'read':'cup',opacity:clamp(Math.min(age,36-age)/2)});
     }
   }
   const holiday=s.calendar?.id;
   if(people&&holiday){
     const count=holiday===7?Math.min(10,Math.ceil(town.settings.people/10)):holiday===1?2:4;
     for(let j=0;j<count;j++){
       const u=(t+j*3)%42;
       const x=holiday===1?1130+j*26:holiday===7?1060+j*38:1366+j*32;
       const approaching=u<6,leaving=u>34;
       const direction=j%2?-1:1;
       actors.push({x:x+direction*(approaching?(u-6)*23:leaving?(u-34)*22:0),
         y:645+j%3*6,i:168+j,d:direction,phase:u*3+j,role:'festival',
         pose:approaching||leaving?'walk':holiday===7?'view':'talk',
         child:j%4===3,opacity:clamp(Math.min(u,42-u)/2)});
     }
   }
   const occupied=town.neighbors(s,t,actors);
   const bus=bay||lanes[1].find(v=>v.service==='bus'&&v.stop!==null);
   town.parkGuests(s,t,actors);
   town.stories(s,t,actors,bus);
   if(bus&&people){
     if(bus.dwell>.35&&!bus.unloaded){
       const exit=person(bus.x+36,1,653,'exit');
       exit.opacity=0;exit.disembark=true;walkers.push(exit);bus.unloaded=true;
     }
     if(!bus.riders)bus.riders=[0,1].map(i=>person(1040+i*40,1,633,'rider'));
     bus.riders.forEach((p,i)=>{
       const u=clamp(((bus.dwell||0)-.5-i*2)/2.3);
       const x=1040+i*40;
       step(p,x+(1058-x)*u-p.x,633+33*u-p.y);
       p.pose=u?'walk':'wait';p.opacity=clamp((1-u)*5)*clamp((R+115-bus.x)/90);
       if(u<1)actors.push(p);
     });
   }
   for(const place of places){
     const busy=(s.calendar?.market&&place.x===1434)||[...occupied].some(x=>Math.abs(x-place.x)<32);
     if(busy&&place.p&&place.p.stage!=='leave'){
       place.p.onward=place.p.d;place.p.stage='leave';place.p.pose='walk';
     }
     if(!busy||place.p)visit(place,s,t,people,actors);
   }
   if(cross){
     actors.push(cross);
     for(const q of cross.group){
       q.x=cross.x+q.offset;q.y=cross.y;q.opacity=cross.opacity;
       q.vertical=cross.vertical;q.started=cross.started;q.pose=cross.pose;q.phase=cross.phase+q.i;
       actors.push(q);
     }
   }
   cycleTrack(s,t,L,R,actors);
   town.streetSound(bay?[...lanes,[bay]]:lanes,actors,s,t);
   // Keep the walking line behind the recessed curb.
   for(let i=0;i<actors.length;i++){
     const p=actors[i];
     if(p.y<=630||p.y>=675||p.disembark||p.role==='rider')continue;
     const inset=clamp(Math.min((p.x-990)/55,(1282-p.x)/82));
     if(inset)actors[i]={...p,y:p.y-(p.y-630)*inset};
   }
   actors.sort((u,v)=>u.y-v.y);
   let pos=0;
   // Signs at the curb stand in front of pedestrians on the far sidewalk.
   while(pos<actors.length&&actors[pos].y<648)town.person(actors[pos++],t,s);
   town.busSign();
   while(pos<actors.length&&actors[pos].y<666)town.person(actors[pos++],t,s);
   town.signal(982,666,phase,s);
   for(const j of [1,0]){
     while(pos<actors.length&&actors[pos].y<(j?731:798))town.person(actors[pos++],t,s);
     if(j===1&&bay)town.vehicle(bay,t,s);
     for(const v of lanes[j]){town.vehicle(v,t,s);if(v.name&&people)town.nameTag(v,798)}
   }
   if(cycle){town.vehicle(cycle,t,s);if(cycle.name)town.nameTag(cycle,835)}
   while(pos<actors.length&&actors[pos].y<826)town.person(actors[pos++],t,s);
   town.signal(853,826,phase,s);
   while(pos<actors.length)town.person(actors[pos++],t,s);
 };
})();
