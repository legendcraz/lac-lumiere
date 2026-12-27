(()=>{
 const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 const mix=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')';
 const night=[[17,23,58],[67,80,131],[52,58,107],1],
 blue=[[32,46,99],[128,126,180],[80,82,132],.83],
 violet=[[67,72,143],[242,149,145],[138,111,156],.63],
 gold=[[118,160,197],[255,206,132],[170,145,145],.2],
 dawn=[[111,129,185],[255,186,159],[168,139,170],.38],
 day=[[92,175,218],[255,238,200],[143,180,197],0],
 sunset=[[112,97,170],[255,151,108],[168,109,139],.45];
 let cycle=0,last=-1;
 town.time=(dt,date=new Date())=>{
   const s=town.settings,m=date.getMonth()+1,d=date.getDate();
   const demo=town.demo?.(),calendar=town.calendar(date,dt);
   const season=demo?.[0]||calendar.season||s.season||1+Math.floor(((m+9)%12)/3);
   const festiveDate=m===12&&d>=15||m===1&&d<=15;
   const fest=s.fest?s.fest===1:demo?season===4:s.holiday>0&&s.holiday<9?
     [6,7].includes(calendar.id):festiveDate;
   const now=date.getHours()+date.getMinutes()/60+date.getSeconds()/3600;
   if(last!==s.mode)cycle=now;
   last=s.mode;
   cycle=(cycle+dt/10)%24;
   const h=demo?.[1]??calendar.hour??(s.mode===1?cycle:s.mode===2?s.hour:now);
   const rise=[0,6,5,6.5,8][season],set=[0,19,20,17.5,16][season];
   const phases=[[0,night],[rise-1.6,night],[rise-1,blue],[rise-.5,violet],[rise,dawn],[rise+.8,gold],[rise+2,day],[set-2.5,day],[set-.8,gold],[set,sunset],[set+.5,violet],[set+1,blue],[set+1.6,night],[24,night]];
   const i=phases.findIndex(([v])=>v>h),[start,a]=phases[i-1],[end,b]=phases[i],f=smooth((h-start)/(end-start));
   const dark=a[3]+(b[3]-a[3])*f;
   const active=.09+.91*smooth((h-5)/3)*(1-smooth((h-19)/4));
   // Mean synodic cycle measured from the new moon of 6 January 2000.
   const cycles=(date.getTime()-Date.UTC(2000,0,6,18,14))/(86400000*29.53058885);
   const lunar=cycles-Math.floor(cycles),moonlight=(1-Math.cos(2*Math.PI*lunar))/2;
   return {lunar,moonlight,season,fest,h,weekend:[0,6].includes(date.getDay()),calendar,newYear:calendar.fireworks,cafeOpen:h>=7&&h<22,dark,active,rise,set,sky:mix(a[0],b[0],f),low:mix(a[1],b[1],f),far:mix(a[2],b[2],f),light:smooth((dark-.16)/.65)};
 };
})();
