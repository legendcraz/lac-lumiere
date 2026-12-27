(()=>{
 // Independent environment buses feed the master. Music has its own output.
 const buses={},clips={};
 let nextLake=45+Math.random()*45,nextCafe=15,nextWings=0;
 function loadClips(){
   for(const [name,encoded] of Object.entries(town.foley)){
     const bytes=atob(encoded),b=ctx.createBuffer(1,bytes.length/2,24000);
     const data=b.getChannelData(0);
     for(let i=0;i<data.length;i++){
       const sample=bytes.charCodeAt(2*i)+256*bytes.charCodeAt(2*i+1);
       data[i]=(sample>=32768?sample-65536:sample)/32768;
     }
     clips[name]=b;
   }
 }
 function play(name,group,position,level){
   if(!audible()||!town.settings[group])return;
   const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   source.buffer=clips[name];source.playbackRate.value=.95+Math.random()*.1;
   pan.pan.value=position;
   const now=ctx.currentTime;
   if(name==='lake'){
     // The shore is across the street. Soften the attack and distant ripples.
     const filter=ctx.createBiquadFilter();
     filter.type='lowpass';filter.frequency.value=1050;filter.Q.value=-3;
     source.connect(filter).connect(gain);
     const duration=source.buffer.duration/source.playbackRate.value;
     gain.gain.setValueAtTime(0,now);
     gain.gain.linearRampToValueAtTime(level,now+1.6);
     gain.gain.setValueAtTime(level,now+duration-2);
     gain.gain.linearRampToValueAtTime(0,now+duration);
   }else{
     gain.gain.value=level;source.connect(gain);
   }
   gain.connect(pan).connect(buses[group]);source.start(now);
 }
 town.wingBeat=t=>{
   if(t<nextWings)return;
   nextWings=t+5;play('wings','naturelevel',-.24,.075);
 };
 function surroundings(s,t){
   if(t>=nextLake){
     nextLake=t+90+Math.random()*90;
     if(s.ice<.08&&s.rain<.05&&s.season!==4&&s.dark>.65&&s.active<.3)
       play('lake','naturelevel',.12,.003+.001*Math.min(1,s.wind));
   }
   if(t>=nextCafe){
     nextCafe=t+32+Math.random()*48;
     if(town.settings.people&&s.cafeOpen&&s.rain<.18&&s.season!==4){
       // Match the outdoor tables in entities.js.
       const seat=[0,1,2,3].find(j=>j!==2&&(t+j*11)%72>2&&(t+j*11)%72<34);
       if(seat!==undefined)play('cafe','citylevel',[-.39,-.31,0,-.08][seat],.054);
     }
   }
 }
 let ctx,music,master,buffer,wind,rain,nextCall=6,last=-1;
 const voices=new Map();
 let stepper,contact,lastStreet=-1;
 function noise(type,hz,q,rate){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   src.buffer=buffer;src.loop=true;src.playbackRate.value=rate;
   filter.type=type;filter.frequency.value=hz;filter.Q.value=q;
   gain.gain.value=0;
   src.connect(filter).connect(gain).connect(pan).connect(buses.weatherlevel);src.start(0,rate*3);
   return (level,balance=0,fade=.4)=>{
     gain.gain.setTargetAtTime(level,ctx.currentTime,fade);
     pan.pan.setTargetAtTime(balance,ctx.currentTime,fade);
   };
 }
 const enabled=()=>town.settings.ambientlevel||town.settings.musiclevel;
 function start(){
   if(!enabled()||document.hidden||town.paused||!window.AudioContext)return;
   if(!ctx){
     ctx=new AudioContext();
     music=town.createMusic(ctx);
     master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
     for(const group of ['weatherlevel','naturelevel','transportlevel','citylevel']){
       const g=buses[group]=ctx.createGain();g.gain.value=town.settings[group]/100;g.connect(master);
     }
     loadClips();
     buffer=ctx.createBuffer(1,ctx.sampleRate*13,ctx.sampleRate);
     const data=buffer.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     wind=noise('bandpass',540,.65,.81);

     rain=noise('highpass',1350,.4,1.12);
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 town.startAudio=start;
 town.audioPause=()=>{
   if(!ctx)return;
   if(town.paused||document.hidden)ctx.suspend().catch(()=>{});
   else start();
 };
 document.addEventListener('visibilitychange',town.audioPause);
 for(const event of ['pointerdown','keydown','input'])addEventListener(event,start);
 function note(time,hz,end,len,vol,position){
   const source=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   source.frequency.setValueAtTime(hz,time);source.frequency.exponentialRampToValueAtTime(end,time+len);
   pan.pan.value=position;
   gain.gain.setValueAtTime(0,time);
   gain.gain.linearRampToValueAtTime(vol,time+.025);
   gain.gain.exponentialRampToValueAtTime(.00001,time+len);
   source.connect(gain).connect(pan).connect(buses.naturelevel);source.start(time);source.stop(time+len+.01);
 }
 town.splash=position=>{
   if(!town.settings.ambientlevel||ctx?.state!=='running')return;
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   const now=ctx.currentTime;
   src.buffer=buffer;pan.pan.value=position*.35;
   filter.type='bandpass';filter.frequency.setValueAtTime(1750,now);
   filter.frequency.exponentialRampToValueAtTime(430,now+.36);
   gain.gain.setValueAtTime(0,now);
   gain.gain.linearRampToValueAtTime(.003,now+.055);
   gain.gain.exponentialRampToValueAtTime(.0001,now+.52);
   src.connect(filter).connect(gain).connect(pan).connect(buses.naturelevel);
   src.start(now,Math.random()*10);src.stop(now+.55);
 };
 town.thunder=()=>{
   if(!town.settings.ambientlevel||ctx?.state!=='running')return;
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   const now=ctx.currentTime;
   src.buffer=buffer;src.playbackRate.value=.68;
   filter.type='lowpass';filter.frequency.setValueAtTime(380,now);
   filter.frequency.exponentialRampToValueAtTime(85,now+3);
   gain.gain.setValueAtTime(0,now);
   for(const [offset,value] of [[.06,.54],[.28,.2],[.52,.38],[1.3,.12],[1.6,.19],[4.4,0]])
     gain.gain.linearRampToValueAtTime(value,now+offset);
   src.connect(filter).connect(gain).connect(buses.weatherlevel);src.start(now);src.stop(now+4.5);
 };
 function wildlife(s,t){
   if(t<nextCall)return;
   const summerNight=s.dark>.6&&s.season===2;
   nextCall=t+(summerNight?3:12)+Math.random()*(summerNight?6:23);
   if(s.rain>.35||s.season===4||(!summerNight&&s.dark>.6))return;
   const hz=summerNight?3550:1700+Math.random()*800,pan=Math.random()*1.6-.8;
   for(let i=0;i<(summerNight?5:3);i++){
     const at=ctx.currentTime+i*(summerNight?.106:.25);
     if(summerNight)note(at,hz,hz*1.03,.095,.006,pan);
     else note(at,hz*(i===1?1.26:1),hz*(i===2?.73:1.55),.22,.016,pan);
   }
 }
 // Short, independently positioned transients instead of a continuous traffic bed.
 function burst(delay,hz,end,len,level,position,attack=.012,q=.8,group=buses.transportlevel){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   const time=ctx.currentTime+delay;
   src.buffer=buffer;pan.pan.value=position;
   filter.type='bandpass';filter.Q.value=q;
   filter.frequency.setValueAtTime(hz,time);
   filter.frequency.exponentialRampToValueAtTime(end,time+len);
   gain.gain.setValueAtTime(0,time);
   gain.gain.linearRampToValueAtTime(level,time+attack);
   gain.gain.exponentialRampToValueAtTime(.00001,time+len);
   src.connect(filter).connect(gain).connect(pan).connect(group);
   src.start(time,Math.random()*9);src.stop(time+len+.01);
 }
 const audible=()=>town.settings.ambientlevel&&ctx?.state==='running';
 // Follow actual wheel speed and position, including stops at the crossing.
 function engine(v){
   const source=ctx.createOscillator(),pan=ctx.createStereoPanner(),tone=ctx.createGain();
   const roll=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),tires=ctx.createGain();
   const heavy=['bus','plow','van'].includes(v.kind);
   source.type='triangle';roll.buffer=buffer;roll.loop=true;
   filter.type='bandpass';filter.Q.value=1.1;
   tone.gain.value=tires.gain.value=0;
   pan.connect(buses.transportlevel);source.connect(tone).connect(pan);
   roll.connect(filter).connect(tires).connect(pan);
   source.start(ctx.currentTime);roll.start(ctx.currentTime,Math.random()*9);
   return {
     update(x,wet){
       const now=ctx.currentTime,speed=Math.min(1,v.speed/95);
       const level=speed*(1-x*x)**3;
       pan.pan.setTargetAtTime(Math.tanh(2*x),now,.048);
       const pitch=(heavy?65:88)+(v.i%7)*3+speed*27;
       source.frequency.setTargetAtTime(pitch*(1-.09*v.d*Math.tanh(4*x)*speed),now,.055);
       tone.gain.setTargetAtTime(level*(heavy?.015:.009),now,.045);
       filter.frequency.setTargetAtTime(480+speed*540,now,.08);
       tires.gain.setTargetAtTime(level*(.019+wet*.026),now,.045);
     },
     stop(){
       const now=ctx.currentTime;
       for(const g of [tone,tires])g.gain.setTargetAtTime(0,now,.016);
       source.stop(now+.1);roll.stop(now+.1);
     }
   };
 }
 town.railClick=(pan,level)=>{
   if(!audible())return;
   burst(0,540,160,.23,.024*level,pan,.009,1.8);
   burst(.105,390,125,.26,.018*level,pan,.012,1.6);
 };
 town.streetSound=(lanes,actors,s,t)=>{
   const on=audible(),L=town.draw.L;
   const quiet=on&&s.season===4&&(s.h>=23||s.h<5)&&s.cover>.12&&s.rain<.05&&
     !lanes.some(row=>row.some(v=>v.kind!=='bike'&&v.x+v.r>L&&v.x-v.r<1600-L));
   const p=quiet&&actors.find(a=>a.y>=840&&Math.abs(a.x-800)<235&&a.opacity>.65&&a.pose==='walk'&&!a.vertical);
   // Each ankle comes down when its cosine changes sign.
   const beat=p&&Math.floor(p.phase/Math.PI+.5);
   if(p&&stepper===p.i&&beat===contact+1){
     const x=(p.x-800)/235;
     burst(0,2250,720,.21,.012*(1-.6*x*x),x*.5,.026,.8,buses.citylevel);
   }
   stepper=p?p.i:null;contact=beat;
   if(on&&t-lastStreet<.05)return;
   lastStreet=t;
   for(const [v,voice] of voices){
     if(!on||v.speed<1||Math.abs(v.x-800)>=255||!lanes.some(row=>row.includes(v))){
       voice.stop();voices.delete(v);
     }
   }
   if(!on)return;
   for(const row of lanes)for(const v of row){
     if(v.kind==='bike')continue;
     if(v.kind==='bus'&&v.dwell&&!v.vented){
       v.vented=true;
       if(v.dwell<.16)burst(0,3200,850,.72,.036,.55,.09);
     }
     const x=(v.x-800)/255;
     if(Math.abs(x)>=1||v.speed<1)continue;
     if(!voices.has(v))voices.set(v,engine(v));
     voices.get(v).update(x,s.wet);
   }
 };
 town.sound=(s,t)=>{
   if(t-last<.08)return;
   last=t;
   if(town.engine&&enabled()&&(!ctx||ctx.state==='suspended'))start();
   if(!ctx||ctx.state!=='running')return;
   music(s);
   const volume=town.settings.ambientlevel/100;
   master.gain.setTargetAtTime(volume,ctx.currentTime,.12);
   for(const key in buses)buses[key].gain.setTargetAtTime(town.settings[key]/100,ctx.currentTime,.08);
   if(!volume)return;
   const gust=Math.max(0,.35+.42*Math.sin(t*.32)+.23*Math.sin(t*.81));
   wind((.041*Math.max(0,1.25*gust-.25))*Math.min(1.7,s.wind),Math.sin(t*.1)*.25);
   surroundings(s,t);

   rain(s.rain*(.032+.006*Math.sin(t*.47)));
   wildlife(s,t);
 };
})();
