(()=>{
 const panel=document.querySelector('aside'),s=town.settings;
 const close=panel?.querySelector('button');
 function build(){
   const lang=town.locale(),dict=town.ui[lang];
   document.documentElement.lang=lang;
   document.querySelector('canvas').ariaLabel='Town by a mountain lake';
   close.textContent='Hide · H';
   const groups=[
     ['Display', 'camera quality fps'],
     ['Time and season','mode hour season fest'],
     ['Weather','weather weathercity weatherinfo wind precip'],
     ['Town','traffic people names stories railway'],
     ['Sky and calendar','constellations events holiday birthmonth birthday'],
     ['Sound','ambientlevel weatherlevel transportlevel naturelevel citylevel'],
     ['Music','musiclevel musictheme musicfreq']
   ];
   const expanded=[...panel.querySelectorAll('details')].map(el=>el.open);
   panel.querySelectorAll('details').forEach(el=>el.remove());
   const schema=Object.fromEntries(town.ui.schema);
   groups.forEach(([en,keys],index)=>{
    const section=document.createElement('details'),heading=document.createElement('summary');
    heading.textContent=en;
    section.open=expanded[index]??index===0;
    section.append(heading);panel.append(section);
    for(const key of keys.split(' ')){
     const options=schema[key];
     const row=document.createElement('label'),select=Array.isArray(options);
     const input=document.createElement(select?'select':'input'),output=document.createElement('output');
     const token='user_'+key;
     row.textContent=dict[token].replace(' (%)','');
     input.name=key;
     if(select)for(const id of options)input.add(new Option(dict[token+'_'+id],id));
     else if(options)Object.assign(input,{type:'range',min:0,max:options});
     else Object.assign(input,{type:'text',maxLength:100});
     input.value=s[key];
     const display=()=>{if(!select&&options)output.value=input.value+(key==='hour'?':00':'%')};
     input.oninput=()=>{
       s[key]=input.type==='text'?input.value:+input.value;
       display();
       if(key==='hour'){s.mode=2;panel.querySelector('[name=mode]').value=2}

     };
     display();row.append(input);
     if(!select&&options)row.append(output);
     section.append(row);
    }
   });
 }
 if(panel&&!town.engine)build();
 if(close)close.onclick=()=>panel.hidden=true;
 if(panel)addEventListener('keydown',e=>{
   if(e.key==='Escape')panel.hidden=true;
   if(e.code==='KeyH'&&!e.repeat&&!town.engine&&e.target.type!=='text'&&!e.ctrlKey&&!e.altKey)panel.hidden=!panel.hidden;
 });
 addEventListener('resize',town.resize);town.resize();
 let camera=s.camera,quality=s.quality;
 let last=0,t=0,due=0;
 function frame(now){
   requestAnimationFrame(frame);
   if((town.paused&&!town.redraw)||document.hidden){last=due=0;return}
   const interval=1000/[15,30,60][s.fps];
   if(now+.5<due)return;
   due=(due && now-due<interval?due:now)+interval;
   let dt=last?Math.min(.12,(now-last)/1000):0;
   if(town.paused){dt=0;last=0}else last=now;
   town.redraw=false;t+=dt;
   if(camera!==s.camera||quality!==s.quality){quality=s.quality;camera=s.camera;town.resize()}
   const state=town.time(dt);state.dt=dt;
   town.climate(state,t);
   town.events(state,t);
   town.render(state,t);
   if(!town.paused)town.sound(state,t);
 }
 requestAnimationFrame(frame);
})();
