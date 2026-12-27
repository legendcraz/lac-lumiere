const get=id=>document.getElementById(id);
const paths={
 spring:'M12 9C3 1 21 1 12 9M15 12C23 3 23 21 15 12M12 15C21 23 3 23 12 15M9 12C1 21 1 3 9 12M12 9a3 3 0 1 0 .01 0',
 summer:'M12 7a5 5 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 autumn:'M3 21 15 9M7 17C-1 5 15 7 20 3C21 14 17 22 7 17Z',
 winter:'M12 1v22M9 4l3 3 3-3M9 20l3-3 3 3M2 6l20 12M3 10l4-1-1-4M18 19l-1-4 4-1M2 18 22 6M3 14l4 1-1 4M18 5l-1 4 4 1',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 cloud:'M6 18a4.5 4.5 0 0 1 0-9 6 6 0 0 1 12 1 4 4 0 1 1 0 8Z',
 rain:'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 12 1 4 4 0 0 1 1 8M9 15l-2 5m7-5-2 6m6-4-1 3',
 fog:'M4 5h14M1 10h15m4 0h3M5 15h15M3 20h9m4 0h3',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM12 9a3 3 0 1 0 .01 0',
 hide:'M3 3l18 18M9 5Q16 3 22 12l-3 4m-3 2Q8 22 2 12l3-4',
 play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',down:'M5 9l7 7 7-7',close:'M5 5l14 14m0-14L5 19'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+name+'"><path d="'+paths[name]+'"/></svg>';
function button(id,name,label){
 const el=get(id);el.innerHTML=icon(name);el.title=label;el.ariaLabel=label;
}
const s=town.settings,host=window.wallpaperPropertyListener;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let muted=true;
host.setPaused(paused);
requestAnimationFrame(()=>{get('loading').hidden=true});
function renderControls(){
 s.events=s.season===4&&s.hour===22&&s.weather===1?4:0;
 const light=s.hour>=[0,6,5,6,8][s.season]&&s.hour<[0,19,20,17,16][s.season];
 get('clock').innerHTML=icon(light?'summer':'moon');
 get('sky').innerHTML=icon(['',light?'summer':'moon','cloud','fog','rain','winter'][s.weather]);
 get('weather').value=s.weather;
 get('forecast').textContent=get('weather').selectedOptions[0].text;
 get('value').textContent=String(s.hour).padStart(2,'0')+':00';
 get('hour').style.setProperty('--progress',s.hour/23*100+'%');
 get('hour').setAttribute('aria-valuetext',get('value').textContent);
 Array.from(get('seasons').children).forEach((el,i)=>el.setAttribute('aria-pressed',i+1===s.season));
 if(paused)town.redraw=true;
}
for(const [i,name] of ['Spring','Summer','Autumn','Winter'].entries()){
 const el=document.createElement('button');
 el.innerHTML=icon(name.toLowerCase())+name;
 el.onclick=()=>{s.season=i+1;s.fest=i===3?1:2;renderControls()};
 get('seasons').append(el);
}
get('hour').oninput=e=>{s.hour=Number(e.target.value);renderControls()};
get('weather').onchange=e=>{s.weather=Number(e.target.value);renderControls()};
get('down').innerHTML=icon('down');
function audio(){
 s.ambientlevel=muted?0:32;s.musiclevel=muted?0:16;
 button('sound',muted?'mute':'sound',muted?'Enable sound':'Mute sound');
 get('sound').setAttribute('aria-pressed',!muted);
 if(!muted)town.startAudio();
}
get('sound').onclick=()=>{muted=!muted;audio()};
function playback(){button('pause',paused?'play':'pause',paused?'Play scene':'Pause scene')}
get('pause').onclick=()=>{paused=!paused;host.setPaused(paused);playback()};
function visibility(){
 const clean=document.body.classList.contains('clean');
 button('hide',clean?'eye':'hide',clean?'Show controls (H)':'Hide controls (H)');
}
get('hide').onclick=()=>{document.body.classList.toggle('clean');visibility()};
get('about').onclick=()=>get('info').showModal();
button('close','close','Close');
get('close').onclick=()=>get('info').close();
get('info').onclick=e=>{const bounds=get('info').getBoundingClientRect();
 if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)get('info').close()};
get('expand').hidden=!document.fullscreenEnabled;
document.onfullscreenchange=()=>button('expand',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
document.onfullscreenchange();
get('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{get('expand').hidden=true}
};
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||get('info').open||e.target.matches('select'))return;
 if(e.code==='KeyH')get('hide').click();
 if(e.code==='Space'&&!e.target.matches('button,input')){e.preventDefault();get('pause').click()}
 if(e.code==='Escape'&&document.body.classList.contains('clean'))get('hide').click();
});
function layout(){
 const view=get('view');
 view.scrollLeft=(view.scrollWidth-view.clientWidth)*.36;
 if(paused)town.redraw=true;
}
window.addEventListener('resize',layout);
layout();renderControls();audio();playback();visibility();
