(()=>{
 const clock=stamp=>new Date(stamp).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
 const minute=60000,cacheKey='lac.weather.v2';
 let key=null,place,data,pending,due=0,stale=false,status='';
 const valid=p=>Number.isFinite(p?.latitude)&&Math.abs(p.latitude)<=90&&Number.isFinite(p.longitude)&&Math.abs(p.longitude)<=180;
 const fields='weather_code,wind_speed_10m,cloud_cover,rain,showers,snowfall,temperature_2m';
 // Keep IP-derived places out of persistent storage.
 const ipKey=Symbol('approximate area');
 const normalize=name=>name.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
 function parse(raw){
   if(!fields.split(',').every(k=>Number.isFinite(raw?.[k])))throw Error('Missing fields');
   const code=raw.weather_code,thunder=code>=95;
   const snowy=code>=71&&code<=77||code===85||code===86;
   const rainy=code>=51&&code<=67||code>=80&&code<=82||thunder;
   const rain=Math.min(1.5,Math.max(rainy?(thunder ? .95 : code<60 ? .22 : .48):0,Math.sqrt(raw.rain+raw.showers)));
   const snow=Math.min(1.5,Math.max(snowy ? .52 : 0,Math.sqrt(raw.snowfall*3)));
   const fog=code===45||code===48?1:Math.min(.36,.18*(snow+rain));
   const cloud=Math.max(0,Math.min(1,raw.cloud_cover/100),(rain||snow) ? .8 : 0);
   const speed=raw.wind_speed_10m/3.6;
   const description=thunder?'Thunderstorm':snow&&rain?'Sleet':snow?'Snow':rain?'Rain':fog===1?'Fog':cloud>.75?'Overcast':cloud>.25?'Cloudy':'Clear';
   const layers=[cloud,fog,rain,snow,Math.min(1.8,speed/5)];
   if(!layers.every(Number.isFinite)||speed<0)throw Error('Invalid fields');
   return {description,thunder,layers,temp:Math.round(raw.temperature_2m),speed:Math.round(speed)};
 }
 async function request(url,controller){
   const timeout=setTimeout(()=>controller.abort(),12000);
   try{
     const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
     if(!response.ok)throw Error('HTTP '+response.status);
     return await response.json();
   }finally{clearTimeout(timeout)}
 }
 async function update(city){
   const controller=pending=new AbortController();
   try{
     if(city===ipKey){
       const area=await request('https://get.geojs.io/v1/ip/geo.json',controller);
       if(pending!==controller)return;
       const coords=[area.latitude,area.longitude];
       if(coords.some(v=>v==null||!String(v).trim()))throw Error('No location');
       const point={latitude:+area.latitude,longitude:+area.longitude};
       if(!valid(point))throw Error('Invalid location');
       if(place&&(point.latitude!==place.latitude||point.longitude!==place.longitude))data=null;
       place={...point,name:[area.city||area.region||'Approximate area',area.country_code].filter(Boolean).join(' · ')};
     }else if(!place){
       const [,name,country]=city.match(/^(.*?)\s*,\s*([a-z]{2})$/i)||[city,city];
       let p;
       if(/^Magog$/i.test(name)&&(!country||country.toUpperCase()==='CA')){
         p={latitude:45.26678,longitude:-72.14909,name:'Magog',country_code:'CA'};
       }else{
         const langs=/\p{Script=Cyrillic}/u.test(name)?['ru','en']:['en'];
         for(const language of langs){
           const query=new URLSearchParams({name,language,count:10});
           if(country)query.set('countryCode',country.toUpperCase());
           const geo=await request('https://geocoding-api.open-meteo.com/v1/search?'+query,controller);
           if(pending!==controller)return;
           const matches=(geo.results||[]).filter(item=>valid(item)&&item.name&&item.feature_code?.startsWith('P')&&
             (!country||country.toUpperCase()===item.country_code));
           const exact=matches.filter(item=>normalize(item.name)===normalize(name));
           if(!country&&new Set(exact.map(item=>item.country_code)).size>1){
             status='Several matches · add a country code';due=Date.now()+15*minute;return;
           }
           p=exact[0]||matches[0];
           if(p)break;
         }
       }
       if(!valid(p)){status='City not found';due=Date.now()+15*minute;return}
       place={latitude:p.latitude,longitude:p.longitude,name:[p.name,p.admin1!==p.name?p.admin1:null,p.country_code].filter(Boolean).join(' · ')};
     }
     const url='https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&current='+fields;
     const raw=(await request(url,controller)).current;
     if(pending!==controller)return;
     const stamp=Date.now();
     data={...parse(raw),stamp,clock:clock(stamp)};stale=false;due=stamp+15*minute;
     if(city!==ipKey)try{localStorage.setItem(cacheKey,JSON.stringify({city,place,raw,stamp}))}catch{}
   }catch{
     if(pending!==controller)return;
     stale=true;status='Weather unavailable';due=Date.now()+3*minute;
   }finally{if(pending===controller)pending=null}
 }
 town.localWeather=mode=>{

   const city=mode===7?ipKey:mode===8?'Magog, CA':
     mode===6?town.settings.weathercity.trim().replace(/\s+/g,' ').slice(0,100):null;
   const now=Date.now();
   if(city!==key){

     pending?.abort();pending=null;key=city;place=data=null;stale=false;
     due=now+1200;status=city?'Loading weather…':'Enter a city';
     if(city&&city!==ipKey)try{
       const cached=JSON.parse(localStorage.getItem(cacheKey));
       if(cached?.city===city&&Number.isFinite(cached.stamp)&&valid(cached.place)&&now>=cached.stamp&&now-cached.stamp<60*minute){
         data={...parse(cached.raw),stamp:cached.stamp,clock:clock(cached.stamp)};place=cached.place;
         due=cached.stamp+15*minute;stale=now>=due;
       }
     }catch{}
   }
   if(!city)return null;
   if(data&&(now<data.stamp||now-data.stamp>=60*minute)){data=null;due=now}
   if(now+16*minute<due)due=now;
   if(!pending&&now>=due)update(city);
   return data;
 };


 town.weatherBadge=s=>{
   const panel=town.settings.weatherinfo;
   if(!panel||(panel===2&&key===null))return;
   const {c,T,L}=town.draw;
   const info=s.live;
   let title,detail;
   if(info){
     title=(key===ipKey?'≈ ':'')+place.name+'   '+(info.temp>0?'+':'')+info.temp+' °C   '+info.description;
     detail=info.speed+' m/s  ·  '+(stale?'Cached  ·  ':'')+info.clock+'  ·  Open-Meteo';
   }else if(key!==null){
     title=status;
     detail=key===ipKey&&status==='Weather unavailable'?'Try Custom city · Simulating weather':key===ipKey?'Approximate area · GeoJS / Open-Meteo':
       status==='Weather unavailable'?'Simulated weather · Retrying soon':
       status.startsWith('Loading')?'Open-Meteo':'Try a city and country code, e.g. Paris, FR';
   }else{
     title=s.event?.kind===7&&s.rain>.1?'Thunderstorm':s.snow>.1?'Snow':s.rain>.1?'Rain':s.fog>.5?'Fog':s.cloud>.75?'Overcast':s.cloud>.25?'Cloudy':'Clear';
     const wind=s.wind<.15?'Calm':s.wind<.8?'Light wind':s.wind<1.4?'Breezy':'Strong wind';
     detail='Simulated weather  ·  '+wind;
   }
   const compact=panel===3&&(info||key===null);
   if(compact&&info)title+='  ·  Open-Meteo';
   c.save();c.textAlign='left';c.textBaseline='middle';
   c.font='600 16px Segoe UI, sans-serif';
   const heading=c.measureText(title).width;
   c.font="13px Segoe UI, sans-serif";
   const width=Math.min(410,Math.max(238,heading+32,compact?0:c.measureText(detail).width+32)),x=1600-L-width-26,y=T+24;
   c.fillStyle='#19233cc9';c.beginPath();c.roundRect(x,y,width,compact?36:58,11);c.fill();
   c.font='600 16px Segoe UI, sans-serif';c.fillStyle='#fff4d8';c.fillText(title,x+15,y+18,width-30);
   c.font='13px Segoe UI, sans-serif';c.fillStyle='#d5e5f4';if(!compact)c.fillText(detail,x+15,y+40,width-30);c.restore();
 };
})();
