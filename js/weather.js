(()=>{
 const {c,oval,line,rand,rect,grad}=town.draw;
 // Cloud cover, fog, rain, snow, wind.
 const presets=[null,[0,0,0,0,.45],[.8,.08,0,0,1],[.55,1,0,0,.25],
   [1,.23,1,0,1.3],[.78,.32,0,1,.85]];
 const seasons=[null,[1,2,3,4,4],[1,1,1,2,4],[1,2,3,3,4],[1,2,3,5,5]];
 let current,mode=-1,season,next=0,drift=0,wet=0,values;
 town.climate=(s,t)=>{
   const cfg=town.settings,demo=town.demo?.(),override=cfg.stories===6&&cfg.people?4:demo?(demo[2]||1):cfg.weather;
   const live=town.localWeather([6,7,8].includes(override)?override:0);
   const manual=presets[override]?Number(override):0;
   s.live=live;
   const seasonChanged=season!==s.season;
   const changed=mode!==manual||seasonChanged;
   if(changed||(!manual&&t>=next)){
     const options=seasons[s.season].filter(n=>n!==current);
     current=manual||options[Math.floor(Math.random()*options.length)];
     next=t+90+Math.random()*150;
     mode=manual;season=s.season;
   }
   const target=live?live.layers:presets[current];
   if(!values||seasonChanged||(demo||town.paused)&&changed)values=target.slice();
   const blend=1-Math.exp(-s.dt/(manual?1:6));
   values.forEach((v,i)=>values[i]=v+(target[i]-v)*blend);
   const [cloud,fog,rain,snow,wind]=values;
   const dawn=manual||live?0:.46*Math.exp(-(((s.h-s.rise)/1.2)**2));
   s.cloud=cloud;s.fog=Math.max(dawn,fog);
   s.rain=rain*cfg.precip/100;s.snow=snow*cfg.precip/100;
   const cover=Math.min(1,Math.max(cloud*.94,(rain+snow)*1.25));
   s.sunlight=(1-cover*cover)*Math.max(0,1-12*(s.rain+s.snow))*(1-s.fog*.85);
   const grey=(color,day,night)=>'rgb('+color.match(/\d+/g).map((n,i)=>
     Math.round(n*(1-cover)+cover*(day[i]*(1-s.dark)+night[i]*s.dark))).join(',')+')';
   s.sky=grey(s.sky,[68,84,108],[17,22,39]);
   s.low=grey(s.low,[180,192,201],[55,65,84]);
   s.far=grey(s.far,[120,137,156],[46,52,75]);
   s.wind=wind*cfg.wind/100*(1+.18*Math.sin(t*.38)+.09*Math.sin(t*1.1));
   drift+=s.wind*s.dt;s.drift=drift;
   wet+=(Math.min(1,s.rain)-wet)*(1-Math.exp(-s.dt/(s.rain>wet?3:40)));
   s.wet=wet;town.accumulate(s);
   s.light=Math.min(1,s.light+.24*cloud*s.dark*(1-s.light));
 };
 town.mist=(s,t)=>{
   const {L,T}=town.draw,W=1600-2*L;
   c.save();
   c.globalAlpha=.52*s.cloud;
   rect(L,T,W,599-T,grad(T,599,'#435472','#738797'));
   if(s.fog>.005){
     c.globalAlpha=s.fog;
     rect(L,180,W,310,grad(180,490,'#cad6e000','#cad6e0a8'));
     rect(L,490,W,94,grad(490,584,'#cad6e0a8','#cad6e000'));
     for(let i=0;i<12;i++){
       c.save();
       c.translate(780+i*82+Math.sin(s.drift*.12+i)*64,441+rand(i)*73+5*Math.sin(t*.15+i));
       c.scale(1,.15);
       const g=c.createRadialGradient(0,0,0,0,0,220);
       g.addColorStop(0,'#fff6ee85');g.addColorStop(1,'#fff6ee00');
       rect(-220,-220,440,440,g);c.restore();
     }
   }
   if(s.rain>.01&&s.ice<.2)for(let i=0;i<55;i++){
     const p=(t*1.8+rand(i))%1;
     c.globalAlpha=Math.min(1,s.rain)*(1-p);
     c.beginPath();c.ellipse(800+rand(i+11)*850,414+rand(i+19)*100,11*p,2*p,0,0,7);
     c.strokeStyle='#e2f5ff99';c.lineWidth=1;c.stroke();
   }
   c.restore();
 };
 town.road=(s,t)=>{
   if(s.wet<.005)return;
   const {L}=town.draw;
   c.save();c.globalAlpha=s.wet;
   rect(L,675,1600-2*L,135,grad(675,810,'#aacdea52','#6580b027'));
   for(const x of [...town.draw.lamps,646]){
     for(let i=0;i<46;i++){
       const y=rand(i+x),w=5+rand(i)*32;
       c.globalAlpha=s.wet*(1-y)*(.15+.65*s.light);
       rect(x-w/2+(rand(i+1)-.5)*55+2*Math.sin(i+t*3),679+y*124,w,1.7,'#ffcc85');
     }
   }
   c.restore();
 };
 town.weather=(s,t)=>{
   const {L,T}=town.draw,W=1600-2*L,H=town.draw.H+20;
   c.save();
   for(const [x,y] of [[237,182],[442,265],[752,302]]){
     if(x===237&&s.season!==4&&(s.h<5||s.h>=18))continue;
     for(let i=0;i<9;i++){
       const p=(i/9+t*.115)%1;
       c.globalAlpha=.13*(1-p);
       oval(x+p*52*s.wind+Math.sin(p*8+t)*6,y-p*108,7+p*19,10+p*14,'#fff0dd');
     }
   }
   const flight=t%78;
   c.globalAlpha=Math.max(0,1-s.rain-s.snow);
   if(flight<(W+200)/59)for(let i=0;i<6;i++){
     const x=L+flight*59-i*29,y=153+Math.sin(t*.36)*21+Math.abs(i-2)*12,b=Math.cos(t*4+i)*5;
     line('#373950',2,x-10,y+b,x,y+3,x+10,y+b);
   }
   for(const [kind,count,density] of [['rain',340,s.rain],['snow',245,s.snow],['leaf',42,s.season===3?1:0]]){
     if(density<.005)continue;
     const rain=kind==='rain',leaf=kind==='leaf',h=leaf?385:H;
     c.globalAlpha=Math.min(1,density)*(rain?.72:1);
     const particles=count*Math.max(1,density)*[1,.82,.58][town.settings.quality];
     for(let i=0;i<particles;i++){
       const travel=t*(rain?460:23+rand(i+8)*29);
       const y=(rand(i)*h+travel)%h+(leaf?430:T-10);
       const x=leaf?[844,994,1375,1540,12][i%5]+rand(i+23)*125-58+(y-430)*.17*s.wind:
         L-18+(rand(i+50)*(W+36)+s.drift*(rain?138:31)+Math.sin(i+t*.85)*(rain?0:8)+W+36)%(W+36);
       if(rain)line('#d4edffae',1.45,x,y,x+5.4*s.wind,y+18);
       else if(leaf)oval(x,y,4,1+Math.abs(Math.sin(t+i))*2,i%2?'#f5aa42':'#c05238');
       else oval(x,y,1+i%3,1+i%3,'#fffafaad');
     }
   }
   c.restore();
 };
})();
