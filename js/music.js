(()=>{
 // Stable property values keep the six original manual selections working.
 // id, title, tonic (MIDI), minor, seconds per beat, instrument, chord roots,
 // two eight-beat phrases in scale degrees. A dot means a rest.
 const scores=[
 [3,"Spring · Awakening",53,0,.91,'flute','0413','2.465..3','1.2.40..'],
 [7,"Spring · Garden in Bloom",55,0,.76,'harp','0314','024.65.4','31.20.1.'],
 [8,"Spring · Warm Breeze",50,0,1.03,'piano','0534','42.3..5.','6.41.2..'],
 [9,"Spring · April Dreams",57,1,1.29,'harp','0352','7..4.2..','3.1..0..'],
 [10,"Summer · First Light",52,0,.88,'keys','0243','0.245.7.','6..425..'],
 [2,"Summer · Lakeside Holiday",50,0,.79,'guitar','0534','4.675.20','5.31.4..'],
 [11,"Summer · Golden Sunset",55,0,.98,'guitar','3054','53..42.0','2.4.61..'],
 [12,"Summer · Fireflies",52,1,1.18,'keys','0523','4..7.8..','5.42..3.'],
 [13,"Autumn · Misty Promenade",50,1,1.09,'cello','0354','2..1.30.','5.4..1..'],
 [14,"Autumn · Falling Leaves",53,0,.93,'piano','5203','5.32.4.2','0.21..3.'],
 [4,"Autumn · Coffee by the Window",50,1,1.12,'piano','0524','4.210..6','2.45.31.'],
 [15,"Autumn · November Quiet",48,1,1.36,'cello','0315','0..2.3..','1...5.2.'],
 [16,"Winter · Frosty Dawn",54,0,1.07,'celesta','0351','24..75.3','2..4.1..'],
 [17,"Winter · Snowy Walk",51,0,.86,'bell','0413','024.31.4','52.7.5..'],
 [18,"Winter · Streetlights",55,1,1.04,'piano','0523','42..65.4','2..0.35.'],
 [1,"Winter · Crystal Night",57,1,1.28,'celesta','0526','4..12.6.','0.27..4.'],
 [19,"Rain",52,1,1.02,'piano','0351','42.1.35.','3.0.1.5.'],
 [5,"Thunderstorm",50,1,1.36,'cello','0534','2.1..4..','0..6.4..'],
 [20,"Fog",49,1,1.54,'pad','0135','0...3.4.','1..5..2.'],
 [21,"Snowfall",55,0,1.1,'celesta','3504','5.3.72..','4..21.6.'],
 [6,"New Year Rush",55,0,.68,'bell','0314','247.53.0','13.426.4'],
 [22,"Fireworks",50,0,.67,'brass','0340','0247.853','467.942.'],
 [23,"Northern Lights",54,1,1.45,'pad','0523','7..86..2','4..5.9..'],
 [24,"Meteor Shower",57,1,.62,'bell','0253','974.2...','65.31...'],
 [25,"Hot Air Balloon",53,0,.98,'flute','3024','3.5.79.4','2..416..'],
 [26,"Rainbow",51,0,.82,'harp','0345','024.758.','6.42.57.'],
 [27,"Snowman",55,0,.73,'keys','0143','20.31.5.','46.3.20.'],
 [28,"Plane",50,0,1.14,'guitar','0415','0.46..8.','5..14.2.']
 ];
 const themes={},labels=['Auto'];
 for(const [id,title,root,minor,beat,voice,chords,...lines] of scores){
   labels[id]=title;
   themes[id]={root,beat,voice,chords,lines,scale:minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]};
 }
 town.musicLabels=labels.join('|');
 town.musicOrder=[0,...scores.map(row=>row[0])];

 const calendar=[[3,7,8,9],[10,2,11,12],[13,14,4,15],[16,17,18,1]];
 const events=[0,25,28,24,23,27,22,5,26];
 function period(s){
   if(s.h<s.rise-.75||s.h>=s.set+1.5)return 3;
   if(s.h<s.rise+3)return 0;
   return s.h<s.set-1.5?1:2;
 }
 town.musicChoice=(s,now)=>{
   if(town.settings.musictheme)return town.settings.musictheme;
   const event=events[s.event?.kind];
   if(event&&event!==24)return event;
   if(s.newYear)return 22;
   const part=period(s);
   // Rotate complete themes in Auto, including during fixed hours and clear weather.
   const slot=Math.floor(now/105)%6,season=s.season-1;
   const home=calendar[season][part];
   const special=s.calendar?.id?[0,8,3,7,2,20,6,6,17][s.calendar.id]:
     s.fest&&season===3&&part!==3?6:0;
   const weather=s.rain>.32?19:s.snow>.32?21:s.fog>.55?20:0;
   const companion=calendar[season][[1,0,3,2][part]];
   const alternate=calendar[season][[3,2,1,0][part]];
   const list=[special||weather||home,special||weather?home:companion,
     weather||alternate,home,companion,weather||alternate];
   for(let i=1;i<list.length;i++){
     if(list[i]===list[i-1]||i===5&&list[i]===list[0])
       list[i]=[alternate,home,companion].find(id=>id!==list[i-1]&&(i!==5||id!==list[0]));
   }
   return list[slot];
 };
 // Attack, decay, spectral partials. Bell partials are intentionally inharmonic.
 const voices={
   piano:[.012,4.2, [1,1],[2.003,.39],[3.008,.16],[4.02,.08]],
   harp:[.009,3.2,[1,1],[2,.31],[3,.19],[5,.075]],
   guitar:[.014,2.4,[1,1],[2,.51],[3,.23],[4,.09]],
   keys:[.031,3.7,[1,1],[2,.17],[3.01,.12]],
   flute:[.15,2.5,[1,1],[2,.11],[3,.043]],
   cello:[.32,4.4,[1,.83],[2,.42],[3,.22],[4,.11],[5,.06]],
   brass:[.11,2.2,[1,.78],[2,.36],[3,.21],[4,.09]],
   pad:[.68,6.1,[1,.7],[1.004,.34],[2,.12]],
   celesta:[.017,4.7,[1,1],[2.012,.21],[4.04,.068]],
   bell:[.02,3.6,[1,.87],[2.005,.18],[2.74,.073],[4.03,.06]]
 };
 const pitch=(theme,n)=>theme.root+theme.scale[n%7]+12*Math.floor(n/7);
 town.createMusic=ctx=>{
   const output=ctx.createGain(),echo=ctx.createDelay(),send=ctx.createGain();
   output.gain.value=0;output.connect(ctx.destination);
   echo.delayTime.value=.43;send.gain.value=.14;echo.connect(send).connect(output);
   let current=null,old=null,meteor=false,manual=0;
   function note(bus,key,time,level,pan,voice){
     const [attack,len,...partials]=voices[voice],hz=440*2**((key-69)/12);
     const p=ctx.createStereoPanner();
     p.pan.value=pan;p.connect(bus);
     for(const [ratio,strength] of partials){
       const osc=ctx.createOscillator(),env=ctx.createGain();
       const end=time+attack+len/Math.sqrt(ratio);
       osc.frequency.value=hz*ratio;
       if(voice==='cello'||voice==='flute'){
         for(let j=0;j<20;j++)osc.detune.linearRampToValueAtTime(5*Math.sin(j*1.6),time+attack+j*.055);
       }
       env.gain.setValueAtTime(0,time);
       env.gain.linearRampToValueAtTime(level*strength,time+attack);
       env.gain.exponentialRampToValueAtTime(.00001,end);
       osc.connect(env).connect(p);osc.start(time);osc.stop(end+.02);
     }
   }
   function schedule(track,now){
     const {id,bus,bar}=track,theme=themes[id];
     const {chords,beat,voice,lines}=theme;
     const time=Math.max(now+.015,track.next),root=Number(chords[bar%4]);
     const cycle=Math.floor(bar/4)%3;
     const support=voice==='guitar'?'guitar':voice==='harp'?'harp':'pad';
     const voicing=[[0,4,2,6],[0,2,6,9],[0,4,7,9]][cycle];
     voicing.forEach((v,j)=>note(bus,pitch(theme,root+v)-12,time+j*beat*(cycle===1?.49:.31),.021,(j-1.5)*.24,support));
     const line=lines[Math.floor(bar/2)%2];
     for(let i=0;i<4;i++){
       const symbol=line[bar%2*4+i];
       if(symbol==='.'||track.night&&i===1||i===3&&cycle===2)continue;
       const degree=cycle===1&&i===2?root+2:Number(symbol);
       const offset=i+(cycle===2&&i===1?.5:0);
       note(bus,pitch(theme,degree),time+offset*beat,.049*(1-i*.065),.24*Math.sin(i+bar),voice);
     }
     if(cycle===2&&bar%2)note(bus,pitch(theme,root+4),time+3.5*beat,.024,.35,'keys');
     track.next=time+beat*4;
     track.bar++;
     track.rest=track.bar%8===0;
   }
   return s=>{
     const now=ctx.currentTime,level=town.settings.musiclevel/100;
     const id=level?town.musicChoice(s,now):0;
     const night=period(s)===3;
     output.gain.setTargetAtTime(level*(night?.7:1),now,.16);
     if(old&&now>=old.end){old.bus.disconnect();old=null}
     if(id!==(current?.id||0)){
       if(old){
         const retiring=old.bus;
         retiring.gain.cancelAndHoldAtTime(now);
         retiring.gain.linearRampToValueAtTime(0,now+.22);
         setTimeout(()=>retiring.disconnect(),350);
         old=null;
       }
       const fade=manual||town.settings.musictheme||!id?1.5:12;
       if(current){
         old=current;old.end=now+fade;
         old.bus.gain.cancelAndHoldAtTime(now);
         old.bus.gain.linearRampToValueAtTime(0,old.end);
       }
       current=null;
       if(id){
         const bus=ctx.createGain();bus.connect(output);bus.connect(echo);
         bus.gain.setValueAtTime(old?0:.24,now);
         bus.gain.linearRampToValueAtTime(1,now+(old?fade:1.2));
         current={id,bus,bar:0,next:now+.04};
       }
     }
     manual=town.settings.musictheme;
     if(!current)return;
     // A two-second meteor gets a short embellishment in the current key.
     const flash=!manual&&s.event?.kind===3;
     if(flash&&!meteor)[9,7,4,2].forEach((n,j)=>note(output,pitch(themes[id],n),now+.04+j*.23,.04-j*.006,.5-j*.27,'bell'));
     meteor=flash;
     for(const track of [old,current]){
       if(!track||track.end&&track.end<=now+2)continue;
       track.night=night&&!manual;
       const rest=track.rest&&!manual?[70,28,9,0][town.settings.musicfreq]:0;
       if(now+.12>=track.next+rest)schedule(track,now);
     }
   };
 };
})();
