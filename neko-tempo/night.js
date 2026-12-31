'use strict';
const $=s=>document.querySelector(s), cv=$('#stage'),g=cv.getContext('2d'),modal=$('dialog');
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const prefs=read('nekoTempo_prefs',{muted:false,volume:.85,offset:0}),offsets=read('nightTrimV6',{});
const tracks=[
 ['Prelude in C','J. S. Bach','gravity',144,'Gravity works. I checked.'],
 ['Rondo alla turca','W. A. Mozart','heist',168,'The fish came willingly.'],
 ['Für Elise','L. van Beethoven','letters',142,'I ate the envelope.'],
 ['Canon in D','J. Pachelbel','echo',152,'All nine lives are singing.'],
 ['Eine kleine Nachtmusik','W. A. Mozart','midnight',164,'The neighbours requested an encore.'],
 ['In the Hall of the Mountain King','E. Grieg','ambush',172,'They heard the treat bag.'],
 ['Moonlight Sonata III','L. van Beethoven','storm',180,'I am the thunder.']
];
for(const track of tracks){track[0]+=' (remixed)';track[3]=+(track[3]*.95).toFixed(2)}
const atlas=new Image();atlas.src='hype.webp';
// Measured from the playable charts in track ID order. Each tap weighs
// 1 + hold (.35) + same-thumb rush (.48 under 140ms, .18 under 220ms)
// + .14 per extra lane travelled under 350ms + .18 per centre reach
// + .32 for the second note of a chord. Blend mean effort/sec (58%)
// with the 90th percentile of two-second runs (42%). Precomputed here
// so the menu doesn't have to solve all fourteen charts at startup.
const difficulty={4:[6.32,6.94,5.01,5.87,7.56,6.08,7.35],
                  6:[10.45,8.49,8.85,10.40,9.87,9.13,12.46]};
let levels,order;
const themes=[
 ['Midnight','#28ebff','#bc7aff','#ff348b'],
 ['Frost Beat','#52fbff','#b3acff','#408fff'],
 ['Sunset Rush','#ffd25c','#ff853c','#ff4289'],
 ['Voltage','#48edff','#ad72ff','#ff49ed'],
 ['Royal Flush','#ffdf62','#ff958c','#ff385f'],
 ['Jade Moon','#77ff99','#c7f75e','#28dada']
];
const stages=new Image();stages.src='stages.webp';
let theme=0,palette;
function dress(id){
 theme=Number.isInteger(id)&&themes[id]?id:0;
 palette=themes[theme].slice(1);
 const style=document.body.style;
 style.setProperty('--ice',palette[0]);style.setProperty('--pink',palette[2]);
 style.setProperty('--mid',palette[1]);style.setProperty('--row',(theme-1)*25+'%');
 document.body.classList.toggle('custom',!!theme);
 $('#coat').title='Theme · '+themes[theme][0];
}
dress(read('nightTheme',0));
$('#coat').onclick=()=>{
 dialog('Stage themes','',[['Close',()=>{}]]);
 const grid=document.createElement('div');grid.className='wardrobe';
 themes.forEach(([name,a,b,c],id)=>{
  const el=document.createElement('button');
  el.setAttribute('aria-pressed',theme===id);
  el.style.cssText='--a:'+a+';--b:'+b+';--c:'+c+';--y:'+(id-1)*25+'%';
  el.innerHTML='<i></i>'+name;
  el.onclick=()=>{dress(id);save('nightTheme',id);layout(lanes);modal.close()};
  grid.append(el)
 });
 modal.querySelector('p').replaceWith(grid)
};
let lanes,half,keys,colors,best;
function layout(n){
 const changed=lanes!==n;
 const weights=difficulty[n];
 levels=weights.map(w=>Math.round(w+0.15));
 order=tracks.map((_,i)=>i).sort((a,b)=>weights[a]-weights[b]);
 if(!lanes)song=order[0];
 lanes=n;half=n/2;keys=n===4?'dfjk':'sdfjkl';
 colors=(n===4?[0,2,1,0]:[0,1,2,0,1,2]).map(j=>palette[j]);
 best=read('nightThumbBest'+n,{});
 save('nightKeys',n);
 document.querySelectorAll('[data-keys]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.keys===n));
 select(song);
 if(changed){
  const list=$('#list'),active=$('.track[aria-pressed=true]');
  list.scrollTop+=active.getBoundingClientRect().top-list.getBoundingClientRect().top-6
 }
}
let song=0,bt=!!prefs.bluetoothMode,confirmed=false,ac,bus,source,state='menu',chart,beat,end,origin,delay,travel,frame;
try{confirmed=sessionStorage.getItem('nekoNext')==='hardcore';sessionStorage.removeItem('nekoNext')}catch{}
const favourites=new Set(read('nightStars',[]));
let preview=null,requestNumber=0,disposed=false;
const clips=new Map();
function readyAudio(){
 if(!ac){ac=new AudioContext({latencyHint:'interactive'});bus=ac.createGain();bus.connect(ac.destination)}
 bus.gain.value=prefs.volume??.85;
 return ac.resume()
}
function stopPreview(){
 requestNumber++;
 const old=preview;preview=null;
 $('#previewStatus').hidden=true;
 if(!old)return;
 const now=ac.currentTime,v=old.gain.gain;
 if(v.cancelAndHoldAtTime)v.cancelAndHoldAtTime(now);
 else{const level=v.value;v.cancelScheduledValues(now);v.setValueAtTime(level,now)}
 v.linearRampToValueAtTime(0,now+.12);old.src.stop(now+.13)
}
async function audition(i){
 stopPreview();
 const token=requestNumber;
 try{
  await readyAudio();
  if(token!==requestNumber||state!=='menu'||document.hidden)return;
  const bpm=60/tracks[i][3],duration=8;
  const clipKey=i+'-'+lanes;
  if(!clips.has(clipKey)){
   const full=chartFor(i);
   const from=[0,0,0,128,0,0,0][i],step=Math.ceil(duration*4/bpm);
   const excerpt={step,fills:full.fills.filter(n=>n.s>=from&&n.s<from+step).map(n=>({...n,s:n.s-from})),bass:full.bass.slice(from/8),notes:full.notes.filter(n=>n.s>=from&&n.s<from+step).map(n=>({...n,s:n.s-from}))};
   clips.set(clipKey,render(excerpt,bpm,step*bpm/4,true,i));
   if(clips.size>3)clips.delete(clips.keys().next().value)
  }
  const src=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime+.015;
  src.buffer=clips.get(clipKey);src.connect(gain).connect(bus);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.76,t+.45);
  gain.gain.setValueAtTime(.76,t+duration-1.1);
  gain.gain.linearRampToValueAtTime(0,t+duration);
  preview={src,gain};
  src.onended=()=>{
   src.disconnect();gain.disconnect();
   if(preview?.src===src){preview=null;$('#previewStatus').hidden=true}
  };
  src.start(t,2,duration);
  $('#previewStatus').hidden=false
 }catch(error){stopPreview();console.warn('Preview unavailable',error)}
}
$('#previewStatus').onclick=stopPreview;
addEventListener('pagehide',stopPreview);
function starButton(btn,i){
 const key=tracks[i][2],marked=favourites.has(key);
 btn.setAttribute('aria-pressed',marked);
 btn.setAttribute('aria-label',(marked?'Remove from favourites · ':'Add to favourites · ')+tracks[i][0]);
 btn.onclick=()=>{
  if(favourites.has(key))favourites.delete(key);else favourites.add(key);
  save('nightStars',[...favourites]);starButton(btn,i)
 }
}
// Compose the banner once per selection. The stage uses the exact same
// bitmap, including the song's colour grade and the selected cat.
const art=$('#art'),baseArt=new Image();
let bannerRevision=0;
function gradeBanner(){return 'hue-rotate('+[0,0,-38,45,84,142,200][song]+'deg)'}
function paintBanner(){
 if(!baseArt.complete||!baseArt.naturalWidth)return;
 const ctx=art.getContext('2d'),w=art.width,h=art.height;
 ctx.clearRect(0,0,w,h);ctx.save();
 ctx.filter=gradeBanner();
 if(!theme)ctx.drawImage(baseArt,0,0,w,h);
 else{
  const pose=[-1,0,1,2,-1,1,2][song];
  if(pose<0||!stages.naturalWidth){
   const sw=300*w/h;
   ctx.drawImage(baseArt,(1024-sw)*.745,0,sw,300,0,0,w,h)
  }else{
   // Feather the pose into the landscape on the left of the wide strip.
   ctx.drawImage(baseArt,0,0,450,300,0,0,h*1.5,h);
   ctx.globalCompositeOperation='destination-in';
   const edge=ctx.createLinearGradient(w-h,0,w-h*.75,0);
   edge.addColorStop(0,'white');edge.addColorStop(1,'transparent');
   ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
   ctx.globalCompositeOperation='destination-over';
   ctx.drawImage(stages,pose*320+4,(theme-1)*320+4,312,312,w-h,0,h,h)
  }
 }
 // Older WebKit builds lack Canvas filters. Tint the shared bitmap there.
 if(!('filter' in ctx)&&song>1){
  ctx.globalCompositeOperation='soft-light';
  ctx.fillStyle=['','','#38ebc7','#ba79ff','#ff6898','#ff4874','#ffad4f'][song];
  ctx.fillRect(0,0,w,h)
 }
 ctx.restore();bannerRevision++
}
baseArt.onload=paintBanner;
stages.onload=()=>{if(theme)paintBanner()};
function select(i){
 song=i;const [name,author,img,bpm,line]=tracks[i];
 const src=theme?'banner'+theme+'.webp':(i%2?'heist':'gravity')+'.webp';
 if(baseArt.getAttribute('src')===src)paintBanner();else baseArt.src=src;
 $('#chapter').textContent='CASE 0'+(order.indexOf(i)+1)+'　/　'+img.toUpperCase();$('#quip').textContent='“'+line+'”';
 const pos=$('#list').scrollTop;$('#list').innerHTML=order.map((j,pos)=>{const [title,by,file,b]=tracks[j];return '<div class=trackRow><button class=track aria-pressed="'+(i===j)+'"><i>0'+(pos+1)+'</i><span>'+title.replace('(remixed)','<em>(remixed)</em>')+'<small>'+by+'<span class=tempo> · '+b+' BPM</span></small></span><strong>LV '+levels[j]+'</strong></button>'+recordButton(j)+'<button class=star><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 15 8.4 22 9.3 16.9 14.3 18.2 21.4 12 18 5.8 21.4 7 14.3 2 9.3 9 8.4Z"/></svg></button></div>'}).join('');
 document.querySelectorAll('.trackRow').forEach((el,k)=>{
  const button=el.querySelector('.record'),id=order[k];
  const badge=el.querySelector('.medal');
  if(badge)badge.onclick=()=>showCard(id,comboCard(id),true,false,true);
  if(button)button.onclick=()=>showCard(id,high(id),true)
 });
 $('#list').scrollTop=pos;document.querySelectorAll('.track').forEach((el,j)=>el.onclick=()=>{select(order[j]);audition(order[j])});
 document.querySelectorAll('.star').forEach((el,j)=>starButton(el,order[j]));
 $('#start').textContent='PLAY　/　'+name.replace(' (remixed)','')+'　▶';
}
function output(b){
 $('#audioHint').textContent=b?'Shadow notes · Melody plays even if you miss.':'Live notes · Your taps play the melody.';
 bt=b;let mode=b?'bluetooth':'standard';
 $('#audio').textContent=b?'Bluetooth ▾':'Speaker / wired ▾';
 $('#sync').value=offsets[mode]??prefs.trim?.[mode]??0;
 $('#ms').value=$('#sync').value+' ms';
}
$('#sync').oninput=e=>{offsets[bt?'bluetooth':'standard']=+e.target.value;save('nightTrimV6',offsets);$('#ms').value=e.target.value+' ms'};
function dialog(title,body,buttons){
 stopPreview();
 modal.classList.remove('result');modal.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';
 buttons.forEach(([label,fn],i)=>{let el=document.createElement('button');el.textContent=label;el.className=i?'box':'go';el.onclick=()=>{modal.close();fn()};modal.append(el)});modal.showModal()
}
function choose(play){function pick(b){confirmed=true;output(b);prefs.bluetoothMode=b;prefs.offset=prefs.trim?.[b?'bluetooth':'standard']??0;save('nekoTempo_prefs',prefs);if(play)start()}
 dialog('Audio output','Speaker or wired headphones play each note on hit. Bluetooth plays every note on time and gives visual feedback for taps.',[['Speaker / wired',()=>pick(false)],['Bluetooth',()=>pick(true)]])}
$('#reset').onclick=()=>{
 dialog('Reset Hardcore progress?', 'Delete all best scores, result cards and Full Combo badges for both 4 and 6 keys on this device? This cannot be undone.<br><br>Favourites, settings and the original Neko Tempo are kept.',[
  ['Cancel',()=>{}],['Delete progress',()=>{
   try{
    for(const mode of [4,6])for(const name of ['nightThumbBest','nightCards','nightFull'])localStorage.removeItem(name+mode);
    layout(lanes);
    dialog('Progress reset','Hardcore scores and badges have been cleared.',[['Done',()=>{}]])
   }catch{
    layout(lanes);
    dialog('Reset incomplete','The browser could not clear all saved scores.',[['Close',()=>{}]])
   }
  }]
 ])
};
$('#audio').onclick=()=>choose(false);$('#start').onclick=()=>confirmed?start():choose(true);
document.querySelectorAll('[data-keys]').forEach(b=>b.onclick=()=>layout(+b.dataset.keys));
layout(read('nightKeys',6)===4?4:6);output(bt);
const speed=$('#speed');
speed.value=read('nightScrollV5','1.5');
if(!speed.value)speed.value='1.5';
speed.onchange=()=>save('nightScrollV5',speed.value);
// Only replace the menu document. A paused run or open result must survive.
const viewport=$('meta[name=viewport]'),normalViewport=viewport.content;
function protectNight(active){
 document.documentElement.classList.toggle('inRun',active);
 viewport.content=active?normalViewport+', maximum-scale=1, user-scalable=no':normalViewport;
 if(active)addEventListener('beforeunload',warnNightExit);
 else removeEventListener('beforeunload',warnNightExit)
}
// iOS can dispatch native pinch events separately from pointer input.
function blockGameGesture(e){
 if(document.documentElement.classList.contains('inRun')&&e.cancelable)e.preventDefault()
}
for(const name of ['gesturestart','gesturechange','gestureend','dblclick','selectstart','contextmenu']){
 document.addEventListener(name,blockGameGesture,{passive:false})
}
function warnNightExit(e){e.preventDefault();e.returnValue=true}
function refreshNightMenu(){
 if(state==='menu'&&!modal.open)location.reload()
}
$('#nightBtn').onclick=refreshNightMenu;
function restoreMenu(){
 if(state!=='menu'||modal.open)return;
 const main=$('main'),list=$('#list'),row=$('.track[aria-pressed=true]')?.parentElement;
 main.scrollTop=0;
 if(row){
  const delta=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(delta<0||delta+row.offsetHeight>list.clientHeight)list.scrollTop+=delta-4
 }
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('pageshow',()=>requestAnimationFrame(restoreMenu));
function leaveNight(e){
 if(e&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;
 e?.preventDefault();
 if(!canLeaveNight())return;
 protectNight(false);
 try{sessionStorage.setItem('nekoNext',confirmed?'classic':'')}catch{}
 location.assign(new URL('./'+location.search,document.baseURI).href)
}
$('header a').onclick=leaveNight;
addEventListener('pagehide',disposeNight);
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function fitNight(){
 const vv=window.visualViewport;
 const height=vv&&vv.scale===1?Math.min(innerHeight,vv.height):innerHeight;
 document.documentElement.style.setProperty('--visible',Math.floor(height)+'px')
}
window.visualViewport?.addEventListener('resize',fitNight);
addEventListener('resize',fitNight);
addEventListener('pageshow',fitNight);
document.addEventListener('visibilitychange',fitNight);
fitNight();

// Each step is a sixteenth. Lead and playable notes share the same timeline.
function score(i){
 if(i>1)return encore(i);
 let notes=[],bass=[],step=0;
 function add(p,l,chord=false){
 
 if(p){
   notes.push({s:step,l,p});
   if(chord)notes.push({s:step,l:(l+3)%6,p:p-12})
 }
 step++
 }
 if(!i){
 const bars=[[48,52,55,60,64],[48,50,57,62,65],[47,50,55,62,65],[48,52,55,60,64],[48,52,57,64,69],[48,50,54,57,62],[47,50,55,62,67],[47,48,52,55,60],[45,48,52,55,60],[38,45,50,54,60],[43,47,50,55,59],[43,46,52,55,61],[41,45,50,57,62],[41,44,50,53,59],[40,43,48,55,60],[40,41,45,48,53],[38,41,45,48,53],[43,47,50,53,59],[48,52,55,60,64],[48,55,60,64,72]];
 bars.forEach((bar,j)=>{
 bass.push(bar[0],bar[0]);let pattern=['01245241','21345345','02415314','53102421','04135214','52410341','04253142','51420314'][Math.min(6,2*Math.floor(j/5))+j%2];
 for(let n=0;n<16;n++){let k=pattern[n%8];add(bar[[0,1,2,3,4,2,3,4][n%8]],k==='.'?null:+k,n===0&&j%4===0)}
 })
 }else{
 const a=[[45,71,69,68,69,72,0,0,0],[45,74,72,71,72,76,0,0,0],[45,77,76,75,76,83,81,80,81],[45,83,81,80,81,84,0,0,0],[38,81,0,84,0,79,0,81,0],[40,77,0,79,0,76,0,77,0],[40,74,0,76,0,72,0,71,0],[45,69,0,0,0,0,0,0,0]];
 const b=[[45,69,0,71,0,73,0,69,0],[40,71,0,73,0,74,0,71,0],[45,73,0,74,0,76,0,73,0],[45,74,0,76,0,78,0,74,0],[40,76,0,73,0,69,0,71,0],[45,73,0,74,0,76,0,78,0],[40,76,0,74,0,73,0,71,0],[45,69,0,0,0,0,0,0,0]];
 [a,a,b,a,b,a].forEach((section,r)=>section.forEach(([root,...mel],j)=>{
 bass.push(root);
 let pattern=['32124...','43235...','54321012','43235...','3.5.1.4.','2.4.0.3.','1.3.2.0.','2.......'][j];
 if(section===b)pattern=['0.2.4.1.','2.3.5.1.','2.3.5.0.','1.3.5.4.'][j%4];
 for(let n=0;n<8;n++){
 let k=pattern[n],l=k==='.'?null:+k;
 if(r%2&&l!==null)l=5-l;
 add(mel[n],l,n===0&&(j===7||r>=2&&j%2===0))
 }
 }))
 }
 return {notes,bass,step}
}
// Mix reusable plucked synth, sub and drum samples ahead of playback.
const samples=new Map(),playing=new Set();
function playPitch(p,duration){
 const note=ac.createBufferSource();
 note.buffer=samples.get(duration?p+":"+duration:p);
 note.connect(bus);
 playing.add(note);
 note.onended=()=>{playing.delete(note);note.disconnect()};
 note.start();return note
}
function render(data,beat=60/tracks[song][3],end=data.step*beat/4,shadow=bt,trackIndex=song){
 const rate=32000,buffer=ac.createBuffer(1,Math.ceil((end+3)*rate),rate),mix=buffer.getChannelData(0),cache=new Map();
 function voice(key){
 if(cache.has(key))return cache.get(key);
 let a=new Float32Array(rate*.6),f=440*2**((Math.abs(key)-69)/12),last=0;
 for(let n=0;n<a.length;n++){
 let t=n/rate,x=6.283185*f*t,v=0,noise=Math.random()*2-1;
 if(key==='kick')v=Math.sin(300*t+37*(1-Math.exp(-38*t)))*Math.exp(-15*t);
 else if(key==='snare')v=(noise*.7+Math.sin(1140*t)*.4)*Math.exp(-24*t);
 else if(key==='hat')v=(noise-last)*Math.exp(-62*t);
 else if(key<0)v=Math.tanh(1.6*Math.sin(x)+.45*Math.sin(2*x))*Math.exp(-9*t);
 else v=(Math.sin(x+1.4*Math.sin(x*2)*Math.exp(-25*t))+.34*Math.sin(2.003*x)+.19*Math.sin(3*x)+.12*Math.sin(4*x))*Math.exp(-15*t);
 a[n]=v*Math.min(1,n/55,(a.length-n)/240);last=noise
 }cache.set(key,a);return a
 }
 function put(s,k,amp){let a=voice(k),start=Math.round((2+s*beat/4)*rate);for(let n=0;n<a.length;n++)mix[start+n]+=amp*a[n]}
 for(let j=-4;j<0;j++)put(4*j,'hat',.24);
 for(const n of data.fills)put(n.s,n.p,.25);
 // Schedule the complete melody in the backing buffer only for wireless playback.
 for(const {p,duration,s} of data.notes)if(duration){
  const key=p+":"+duration;
  if(!samples.has(key)){
   const buf=ac.createBuffer(1,Math.ceil((duration+.08)*rate),rate),a=buf.getChannelData(0);
   for(let j=0;j<a.length;j++){
    const x=j/rate,w=2*Math.PI*x*440*2**((p-69)/12);
    a[j]=(.16+.23*Math.exp(-x*14))*Math.min(1,x/.003,Math.max(0,(duration+.08-x)/.08))*(Math.sin(w)+.25*Math.sin(2*w))
   }
   samples.set(key,buf)
  }
  if(shadow){const a=samples.get(key).getChannelData(0),start=Math.round((2+s*beat/4)*rate);for(let j=0;j<a.length;j++)mix[start+j]+=a[j]}
 }
 if(shadow){for(const {s,p,duration} of data.notes)if(!duration){put(s,p,.39);put(s,p+12,.04)}}
 else
 for(const {p} of data.notes){
  if(samples.has(p))continue;
  const sample=ac.createBuffer(1,voice(p).length,rate);
  const out=sample.getChannelData(0),a=voice(p),o=voice(p+12);
  for(let i=0;i<a.length;i++)out[i]=.43*a[i]+.045*o[i];
  samples.set(p,sample)
 }
 for(let s=0;s<data.step;s+=2){
 let root=data.bass[s>>3],drop=s>data.step*.45;
 if(s%4===0)put(s,'kick',.65);
 if(s%8===4)put(s,'snare',.37);
 put(s,'hat',s%4?.125:.05);put(s,-(root-(s%4?0:12)),s%4?.32:.23);
 if(drop&&s%8===6)put(s+1,'hat',.11)
 }
 put(data.step,'kick',.6);put(data.step,[-36,-33,-33,-38,-31,-35,-37][trackIndex],.34);
 for(let n=0;n<mix.length;n++)mix[n]=Math.tanh(mix[n]*1.25)*.9;
 return buffer
}
let stats,flashes,label,at,tint,bursts,idx;
let audioClock;
const lateMs=$('#lateMs');
lateMs.value=read('nightInputMs',8);
function updateLate(){ $('#lateValue').value='+'+lateMs.value+' ms' }
updateLate();
lateMs.oninput=()=>{updateLate();save('nightInputMs',+lateMs.value)};
let allowance=0;
const hitWindow=.150;
function judgementTime(stamp){return time(stamp)-allowance}
function time(stamp){return audioClock.now(stamp)-origin-delay}
async function start(){
 if(state==='loading')return;state='loading';protectNight(true);
 try{
 stopPreview();await readyAudio();if(disposed)return;
 held.clear();fingers.clear();beat=60/tracks[song][3];let data=chartFor(song);end=data.step*beat/4;
 chart=data.notes.map(n=>({...n,t:n.s*beat/4}));idx=0;
 // Midpoints partition each lane, including notes already hit or missed.
 const lastLane=Array(lanes);
 for(const n of chart){
  n.open=n.t-hitWindow;n.close=n.t+hitWindow;
  const prev=lastLane[n.l];
  if(prev){
   const mid=(prev.t+n.t)/2;
   prev.close=Math.min(prev.close,mid);
   n.open=Math.max(n.open,mid)
  }
  lastLane[n.l]=n
 }
 allowance=+lateMs.value/1000;delay=+$('#sync').value/1000;travel=1.4/+$('#speed').value;
 stats={inputs:0,perfect:0,great:0,good:0,miss:0,combo:0,max:0,extra:0};flashes=Array(lanes).fill(-9);at=-9;milestone=-9;tier=0;bursts=[];
 source=ac.createBufferSource();source.buffer=render(data);source.connect(bus);
 audioClock=playbackClock(ac,bt);origin=ac.currentTime+2.08;source.start(origin-2);
 $('main').hidden=true;window.scrollTo(0,0);cv.hidden=$('#pause').hidden=false;state='play';resize();draw()
 }catch(e){if(disposed)return;home();dialog('Audio unavailable',e.message,[['Back',()=>{}]])}
}
const countdown=$('#countdown');
let countTimer,countSession=0;
function clearCount(){
 countSession++;
 clearTimeout(countTimer);
 countdown.hidden=true
}
function resumeCountdown(){
 if(state!=='pause')return;
 state='countdown';
 const session=++countSession;
 countdown.hidden=false;
 async function step(n){
  if(session!==countSession||disposed)return;
  if(document.hidden){pause();return}
  if(n){
   countdown.querySelector('strong').textContent=n;
   if(!calm)countdown.querySelector('strong').animate?.([{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'});
   countTimer=setTimeout(()=>step(n-1),1000);
   return
  }
  try{await ac.resume()}catch{if(session===countSession)pause();return}
  if(session!==countSession||disposed)return;
  if(document.hidden||ac.state!=='running'){pause();return}
  countdown.hidden=true;state='play';draw()
 }
 step(3)
}
function stop(){clearCount();for(const note of playing)note.stop();playing.clear();cancelAnimationFrame(frame);if(source){source.stop();source.disconnect();source=null}}
function home(){protectNight(false);stop();state='menu';cv.hidden=$('#pause').hidden=true;$('main').hidden=false;select(song);restoreMenu()}
function pause(){
 if(state!=='play'&&state!=='countdown')return;clearCount();state='pause';for(const h of held.values())h.grace=judgementTime()+.16;fingers.clear();cancelAnimationFrame(frame);ac.suspend();
 dialog('Paused',keys.toUpperCase().split('').join(' ')+'　 /　 '+lanes+' keys',[['Resume',resumeCountdown],['Restart',()=>{stop();start()}],['Track selection',()=>{ac.resume();home()}]]);
}
$('#pause').onclick=pause;document.onvisibilitychange=()=>{if(document.hidden){stopPreview();pause()}else requestAnimationFrame(restoreMenu)};
modal.oncancel=e=>{if(state!=='menu')e.preventDefault()};
function points(){return Math.max(0,Math.round(1e6*(stats.perfect+.75*stats.great+.4*stats.good-.25*stats.extra)/chart.length))}
function accuracy(p){return (p/10000).toFixed(2)+'%'}
function grade(p){return p>=980000?'S':p>=900000?'A':p>=800000?'B':p>=650000?'C':'D'}
function high(i){
 const saved=read('nightCards'+lanes,{})[i];
 const legacy=best[i];
 if(saved&&saved.p>=Number(legacy||0))return saved;
 return legacy==null?null:{p:legacy,lanes,legacy:true}
}
function full(r){
 return !!r&&(r.p===1000000||(!r.legacy&&r.total>0&&r.max===r.total&&!r.miss))
}
function comboCard(i){
 const r=high(i);
 return full(r)?r:read('nightFull'+lanes,{})[i]
}
function recordButton(i){
 const r=high(i);
 if(!r)return '';
 return '<button class="record" aria-label="Best play for '+tracks[i][0]+'"><span>BEST</span> '+r.p.toLocaleString('en-US')+' <b>'+accuracy(r.p)+'</b> ›</button>'+(comboCard(i)?'<button class="medal" aria-label="Full combo for '+tracks[i][0]+'">★ FC</button>':'')
}
function showCard(i,r,archive=false,improved=false,achievement=false){
 const [title,by]=tracks[i],num=r.p.toLocaleString('en-US');
 const award=r.p===1000000?'ALL PERFECT':r.legacy?'EARLIER CHART':r.max===r.total?'FULL COMBO':'MAX COMBO';
 const pose=full(r)||r.max>=150?2:r.max>=50?1:0;
 const art=r.theme&&themes[r.theme]?'background-image:url(stages.webp);background-size:300% 500%;background-position:'+pose*50+'% '+(r.theme-1)*25+'%;aspect-ratio:1;width:auto':r.legacy||r.max<50?'background-image:url('+(i%2?'heist':'gravity')+'.webp)':'background-image:url(hype.webp);aspect-ratio:1;width:auto;background-size:200% 300%;background-position:'+((Math.floor(r.max/50)-1)%2*100)+'% '+(Math.floor((Math.floor(r.max/50)-1)/2)*50)+'%';
 const rows=r.legacy?'<p>Only the score was saved for this earlier play.</p>':
 '<section class="breakdown">'+[['Perfect',r.perfect],['Great',r.great],['Good',r.good],['Miss',r.miss],['Extra',r.extra]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</section>';
 dialog('Run summary','',archive?[['Close',()=>{}]]:[['Replay',start],['Track selection',home]]);
 modal.classList.add('result');
 modal.querySelector('h2').remove();
 modal.querySelector('p').outerHTML='<article class="ticket'+(full(r)?' flawless':'')+'"><div class="cover"><div class="portrait" style="'+art+'"></div><div class="brand">NEKO TEMPO <b>HARDCORE</b></div><span class="grade">'+grade(r.p)+'</span><small>'+(achievement?'FULL COMBO RECORD':archive?'PERSONAL BEST':improved?'NEW PERSONAL BEST':'PERFORMANCE')+'</small>'+(full(r)?'<b class="seal">★ FULL COMBO</b>':'')+'</div>'+
 '<section class="recap"><h2>'+title.replace(' (remixed)','')+'</h2><div class="artist">'+by+' · Remixed</div><small>'+r.lanes+' KEYS'+(r.legacy?'':'　/　'+r.speed+'×　/　'+(r.bt?'BLUETOOTH':'WIRED · SPEAKER'))+'</small>'+
 '<div class="numbers"><div>SCORE<strong>'+num+'</strong></div><div>ACCURACY<strong>'+accuracy(r.p)+'</strong></div></div>'+
 '<div class="award">'+award+(r.legacy?'':'　'+r.max+' / '+r.total)+'</div>'+rows+
 '<div class="runInfo"></div><div class="signature">hiuwo.github.io/neko-tempo/hardcore/</div></section></article>'
 const method=({0:'No hits',1:'Keyboard',2:'Touch',4:'Mouse'})[r.inputs]||'Mixed';
 modal.querySelector('.runInfo').textContent=r.version&&r.inputs!=null?method+' · '+r.version:'Input and version unavailable' 
}
function finish(){
 state='results';protectNight(false);stop();
 const r={...stats,version:$('#version').textContent,theme,p:points(),lanes,total:chart.length,bt,speed:speed.value};
 const before=high(song),improved=!before||r.p>before.p;
 const previous=comboCard(song);
 if(full(r)&&(!previous||r.p>=previous.p)){
  const earned=read('nightFull'+lanes,{});
  earned[song]=r;save('nightFull'+lanes,earned)
 }else if(full(before)&&!full(r)&&improved){
  const earned=read('nightFull'+lanes,{});
  earned[song]=before;save('nightFull'+lanes,earned)
 }
 if(improved||(!before.version||full(r)&&!full(before))&&r.p===before.p){
  const saved=read('nightCards'+lanes,{});
  saved[song]=r;save('nightCards'+lanes,saved);
  best[song]=r.p;save('nightThumbBest'+lanes,best)
 }
 showCard(song,r,false,improved)
}
function judge(k,t){
 stats[k]++;stats.combo=k==='miss'||k==='extra'?0:stats.combo+1;stats.max=Math.max(stats.combo,stats.max);
 tier=Math.min(6,Math.floor(stats.combo/50));
 if(stats.combo&&stats.combo%50===0)milestone=t;
 if(!stats.combo)milestone=-9;
 label=k.toUpperCase();at=t;tint=({perfect:'#fff184',great:'#61ffff',good:'#c6aaff'})[k]||'#ff488c'
}
function expire(t){
 for(const [l,h] of held)if(t>=h.until)completeHold(l,t);else if(h.grace&&t>h.grace)completeHold(l,t,true);
 while(idx<chart.length&&(chart[idx].done||chart[idx].t<t-hitWindow)){
 if(!chart[idx].done)judge('miss',t);idx++
 }
}
const touchWidth=1.12;
function hit(l,e,slideFrom=null){
 if(state!=='play')return;
 let t=judgementTime(e.timeStamp);
 if(t< -hitWindow||t>end+hitWindow)return;
 expire(t);
 if(held.has(l)){const h=held.get(l);if(h.grace){h.grace=0;h.id=inputId(e);h.inputs|=inputMethod(e)}return}
 // Prefer a direct hit even if a neighbouring note is closer in time.
 // Only touch can borrow the outer 6% of an otherwise empty lane.
 const touch=e.pointerType==='touch';
 const x=touch&&!slideFrom?(e.clientX-cv.getBoundingClientRect().left-C)/L+half:null;
 let n=null,near=null;
 for(let i=idx;i<chart.length&&chart[i].t<=t+hitWindow+.000001;i++){
  const q=chart[i];
  if(q.done||t<q.open||t>=q.close)continue;
  if(q.l===l){n=q;break}
  if(x!==null&&Math.abs(q.l-l)===1&&!held.has(q.l)&&Math.abs(x-q.l-.5)<=touchWidth/2)near=q
 }
 if(!n&&near){n=near;l=n.l}
 if(!slideFrom)flashes[l]=t;
 // A move can only continue the run started by this pointer. Ignore
 // empty lanes and incidental movement immediately after a tap.
 if(slideFrom){
  if(!n||n.s!==slideFrom.s+1||n.hand!==slideFrom.hand||Math.abs(t-n.t)>.095||t-slideFrom.struck<.035)return;
  flashes[l]=t
 }
 if(!n){judge('extra',t);return}
 n.struck=t;
 n.done=true;const d=Math.abs(t-n.t),grade=d<.038?'perfect':d<.078?'great':'good';
 const voice=bt?null:playPitch(n.p,n.duration);
 if(n.duration){
  held.set(l,{n,until:n.t+n.duration,id:inputId(e),inputs:inputMethod(e),grade,voice});
  label='HOLD';at=t;tint='#ffde59'
 }else{stats.inputs|=inputMethod(e);judge(grade,t);bursts.push({l,t})}
 return n
}
const chartCache=new Map();
function chartFor(i){
 const key=i+'-'+lanes;
 if(!chartCache.has(key))chartCache.set(key,arrange(score(i),60/tracks[i][3]));
 return chartCache.get(key)
}
// Optimise the phrase as a whole. The next few pitches tell us how much
// room to leave for a climb or descent before changing hands.
function arrange(data,secondsPerBeat=beat){
 const groups=[];
 for(const n of data.notes){
  if(groups.at(-1)?.s!==n.s)groups.push({s:n.s,main:n});
  else groups.at(-1).octave=n
 }
 // Outside Prelude, keep the whole lead in 6K. For 4K use a steady eighth-note pulse
 // for dense bars and retain every onset in quieter bars.
 const moon=data.step===392&&data.bass[0]===37;
 const fills=[],density=[];
 for(const q of groups)density[q.s>>4]=(density[q.s>>4]||0)+1;
 groups.forEach((q,i)=>q.gap=(groups[i+1]?.s??data.step)-q.s);
 const prelude=data.step===320&&data.bass[0]===48;
 for(let i=groups.length-1;i>=0;i--){
  const q=groups[i];
  if(lanes===4)q.octave=null;
  // Bach's figure begins with three low notes and answers with five
  // upper notes. Alternate complete parts in four-bar sections.
  const section=q.s>>6,low=q.s%8<3;
  const skip=prelude?(lanes===4?(section%2?!low:low):
    section===1?low:section===3?!low:false):lanes===4&&density[q.s>>4]>10&&q.s%2;
  if(skip){fills.push(q.main);groups.splice(i,1)}
 }
 function solve(){
  // Keep thumbs on their own sides. Fast same-thumb chains are slides.
  let paths=[{cost:0,hand:[null,null]}];
  for(let i=0;i<groups.length;i++){
   const {main,s,octave}=groups[i],gap=(groups[i+1]?.s??data.step)-s;
   const length=s%4===0&&groups[i].gap>=4?Math.min(8,groups[i].gap-(groups[i+1]?1:0)):0;
   const pitches=groups.slice(Math.max(0,i-4),i+5).map(q=>q.main.p);
   const lo=Math.min(...pitches),hi=Math.max(...pitches);
   const target=(hi===lo ? .5 : (main.p-lo)/(hi-lo))*(lanes-1);
   const dp=i?main.p-groups[i-1].main.p:0;
   const reset=moon&&(s%32===4||lanes===6&&s%32===8);
   const next=new Map();
   for(const prev of paths)for(let side=0;side<2;side++){
    const other=1-side,h=prev.hand[side],o=prev.hand[other];
    if(h&&s<=h.free)continue;
    const rapid=h&&s-h.s===1;
    if(rapid&&h.chain>=half)continue;
    const pair=octave&&gap>=2&&(!i||s-groups[i-1].s>=2)&&(!o||s-o.free>=2);
    const double=pair&&side===Number(main.p>octave.p);
    for(let l=side*half;l<(side+1)*half;l++){
     if(rapid&&Math.abs(l-h.l)!==1)continue;
     if(o&&s-o.free<=1&&(side?l<=o.l:l>=o.l))continue;
     const recent=x=>h&&h.l===x&&s-h.s<3||o&&o.l===x&&s-o.s<3||
       prev.prev&&groups[i-2]?.s>=s-2&&(prev.prev.l===x||prev.prev.ol===x);
     if(recent(l))continue;
     let ol=null;
     if(double){
      for(let j=0;j<half;j++){
       const x=side?j:lanes-1-j;
       if(!recent(x)&&Math.abs(l-x)>=2){ol=x;break}
      }
      if(ol===null)continue
     }
     let cost=prev.cost+(pair&&!double?9:0)+1.2*Math.abs(target-l);
     
     if(rapid)cost+=secondsPerBeat<.39?4.8:3.2;
     if(h&&s-h.free<=2)cost+=Math.max(0,Math.abs(h.l-l)-1)*1.7;
     if(i){
      const dl=l-prev.l;
      if(reset&&dl>=0)cost+=50;
      if(dp){
       if(dp*dl<0)cost+=reset?6:28;
       if(!dl)cost+=25;
       const span=Math.min(lanes-1,1+(Math.abs(dp)-1)*(lanes-1)/13);
       cost+=1.1*Math.abs(Math.abs(dl)-span)
      }else cost+=Math.abs(dl)*2;
      // Recall nearby pitches, especially the two sides of a trill.
      let back=prev.prev;
      for(let j=i-2;j>=0&&j>=i-5&&s-groups[j].s<=8;j--,back=back.prev){
       const delta=main.p-groups[j].main.p;
       if(!delta){cost+=1.7*Math.abs(l-back.l);break}
       if(delta*(l-back.l)<0)cost+=1.8/(i-j-1)
      }
     }
     const key=(((side*lanes+l)*8+(ol??7))*8+(o?.l??7))*16+Math.min(15,s-(o?.s??-20));
     if(next.has(key)&&next.get(key).cost<=cost)continue;
     const hand=prev.hand.slice();
     hand[side]={s,free:s+length,l,chain:rapid?h.chain+1:1};
     if(double)hand[other]={s,free:s,l:ol,chain:1};
     next.set(key,{cost,prev,hand,side,l,ol,length})
    }
   }
   paths=[...next.values()].sort((a,b)=>a.cost-b.cost).slice(0,40)
  }
  return paths[0]
 }
 let path=solve();
 for(let i=groups.length-1;i>=0;i--){
  const q=groups[i];
  q.main.l=path.l;q.main.hand=path.side;
  if(i&&path.prev.side===path.side&&q.s===groups[i-1].s+1)q.main.slide=path.l-path.prev.l;
  if(path.length)q.main.duration=path.length*secondsPerBeat/4;
  if(path.ol===null)q.octave=null;else {q.octave.l=path.ol;q.octave.hand=1-path.side}
  path=path.prev
 }
 // Add octave accents after routing the lead, preserving every melody lane
 // and slide. Keep a recovery gap on each side of the second thumb.
 const unit=secondsPerBeat/4;
 const free=n=>n.s+Math.round((n.duration||0)/unit);
 const ordered=groups.flatMap(q=>q.octave?[q.main,q.octave]:[q.main]);
 let lastPair=-Infinity,added=0;
 for(let i=0;i<groups.length;i++){
  const q=groups[i],n=q.main,s=q.s,next=groups[i+1]?.main;
  if(q.octave){lastPair=s;continue}
  if(n.slide||next?.slide||s-lastPair<16)continue;
  const gap=(next?.s??data.step)-s,rest=s-(groups[i-1]?.s??-8);
  const sparse=gap>=4||rest>=4;
  if(!sparse&&(s%4||s-lastPair<(lanes===4?40:32)))continue;
  if(sparse&&s%2&&gap<4)continue;
  if(groups.slice(i+1,i+8).some(g=>g.octave&&g.s-s<8))continue;
  const hand=1-n.hand;
  const before=ordered.findLast(a=>a.s<s&&a.hand===hand);
  const after=ordered.find(a=>a.s>s&&a.hand===hand);
  if(before&&s-free(before)<2||after&&after.s-s<2)continue;
  // Avoid repeated jacks, stretched reaches and neighbouring centre keys.
  const choices=[];
  for(let l=hand*half;l<(hand+1)*half;l++){
   if(Math.abs(l-n.l)<2)continue;
   if(before&&s-free(before)<=2&&Math.abs(l-before.l)!==1)continue;
   if(after&&after.s-s<=2&&Math.abs(l-after.l)!==1)continue;
   choices.push(l)
  }
  if(!choices.length)continue;
  const partner={hand,s,l:choices[added%choices.length],p:n.p+(hand?12:-12)};
  // Sustain both through a rest, or leave the lead free to tap over
  // a pedal tone. Never extend a pedal into a slide or another chord.
  if(n.duration&&added%3!==1)partner.duration=n.duration;
  else if(!n.duration&&gap===2&&!next.duration&&!groups[i+1].octave&&
          (!after||after.s-s>=6)&&data.step-s>=4&&!groups[i+2]?.main.slide){
   partner.duration=4*unit
  }
  q.octave=partner;lastPair=s;added++
 }
 return {...data,fills,notes:groups.flatMap(q=>q.octave?[q.main,q.octave]:[q.main])}
}
const held=new Map(),fingers=new Map();
function completeHold(l,t,early=false){
 const h=held.get(l);if(!h)return;
 held.delete(l);
 const failed=early&&t<h.until-.09;
 if(failed&&h.voice)h.voice.stop();
 judge(failed?'miss':h.grade,t);
 if(!failed){stats.inputs|=h.inputs;bursts.push({l,t})}
}
function release(id,stamp){
 if(state!=='play')return;
 for(const [l,h] of held)if(h.id===id)completeHold(l,judgementTime(stamp),true)
}
function ribbon(n,t,active){
 const a=Math.max(0,(n.t-t)/travel),b=Math.min(1,(n.t+n.duration-t)/travel);
 if(b<=a)return;
 const x=n.l-half+.5,colour=active?'#ffde59':colors[n.l];
 plane(x-.27,.54,a,b-a,colour+'bd');
 for(const dx of [-.27,.23])plane(x+dx,.04,a,b-a,'#fff');
 for(let z=b-.01;z>a;z-=.063)plane(x-.21,.42,z,.012,'#fff9');
 if(b<1)plane(x-.32,.64,b,.014,'white');
 if(active)block(n.l,0)
}
// Combine input types only when the note actually scores.
function inputMethod(e){return e.pointerId==null?1:e.pointerType==='mouse'?4:2}
function inputId(e){return e.pointerId!=null?'p'+e.pointerId:'k'+e.key.toLowerCase()}
onkeydown=e=>{
 if(e.repeat||(state!=='play'&&state!=='countdown'))return;
 if(e.key==='Escape'||e.code==='Space'){e.preventDefault();pause();return}
 const l=keys.indexOf(e.key.toLowerCase());if(l>=0)hit(l,e)
};
onkeyup=e=>release(inputId(e),e.timeStamp);
function laneAt(e){
 const rect=cv.getBoundingClientRect(),y=e.clientY-rect.top;
 const touch=e.pointerType==='touch';
 if(y<(touch?touchTop:topY)||y>=(touch?touchBottom:keyBottom))return -1;
 const x=e.clientX-rect.left-C;
 return Math.max(0,Math.min(lanes-1,Math.floor(x/L+half)))
}
cv.onpointerdown=e=>{
 if(state!=='play'||e.button!==0)return;
 const l=laneAt(e);if(l<0)return;
 e.preventDefault();if(cv.isConnected&&cv.hasPointerCapture&&e.isTrusted)cv.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,hit(l,e))
};
cv.onpointermove=e=>{
 const from=fingers.get(e.pointerId);
 if(!from||from.duration||state!=='play')return;
 const l=laneAt(e);
 if(l<0||Math.abs(l-from.l)!==1||Math.abs((e.clientX-cv.getBoundingClientRect().left-C)/L+half-l-.5)>.42*(e.pointerType==='touch'?touchWidth:1))return;
 const n=hit(l,e,from);
 if(n)fingers.set(e.pointerId,n)
};
// Cancel browser edge navigation where the OS exposes a cancellable touch.
cv.addEventListener('touchstart',e=>{
 if(state==='play'&&e.cancelable&&Array.from(e.changedTouches).some(p=>p.clientX<30||p.clientX>W-30))e.preventDefault()
},{passive:false});
function disposeNight(){
 disposed=true;requestNumber++;
 if(preview){preview.src.onended=null;preview.src.stop();preview.gain.disconnect();preview=null}
 stop();state='menu';
 held.clear();fingers.clear();samples.clear();clips.clear();chartCache.clear();
 chart=bursts=audioClock=null;
 bus?.disconnect();
 if(ac&&ac.state!=='closed')ac.close().catch(()=>{});
 ac=bus=null;
 cv.hidden=true;
 for(const canvas of [cv,scene,light,art])canvas.width=canvas.height=0
}
function canLeaveNight(){
 if(state==='menu')return !modal.open||confirm('Close this screen and switch to Neko Tempo?');
 if(state==='play'||state==='countdown')pause();
 return confirm(state==='results'?'Leave these results and switch to Neko Tempo?':'Switch to Neko Tempo? Your current run will end.')
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(fingers.delete(e.pointerId))release(inputId(e),e.timeStamp)
};
let W,H,L,Y,C,topY,keyBottom,touchTop,touchBottom;
function resize(){
 W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;
 L=Math.min(W*.978,H*.858)/lanes;
 // The painted keys stay fixed. Keep a dead strip at the toolbar edge.
 const touch=matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0;
 const gap=touch?Math.min(64,Math.max(40,Math.round(H*.08)),H*.12):0;
 keyBottom=H-Math.max(0,gap-20);
 const strip=Math.min(H*.27,Math.max(98,H*.185));
 Y=Math.min(H-strip,H-gap-Math.min(68,H*.18));C=W/2;topY=Math.min(H*.39,Math.max(139,H*.285));
 // Add reach under the keys first, then extend the remaining allowance upwards.
 touchBottom=keyBottom+Math.min((keyBottom-Y)*.25,Math.max(0,H-keyBottom-12));
 touchTop=touchBottom-(keyBottom-topY)*1.25;
 let r=Math.min(devicePixelRatio,W<700?1.25:2,1600/Math.max(W,H));cv.width=W*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0)
}
addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(()=>{if(!cv.hidden&&(W!==cv.clientWidth||H!==cv.clientHeight))resize()}).observe(cv);
cv.oncontextmenu=e=>e.preventDefault();
// Perspective camera. World z is measured in seconds of travel.
function project(x,y,z){
 let scale=1/(1+.87*z);
 return [C+L*x*scale,topY+(Y-topY)*scale*(1-z-y)]
}
function poly(color,...p){g.fillStyle=color;g.beginPath();for(let a of p)g.lineTo(...a);g.closePath();g.fill()}
function plane(x,w,z,d,color,h=0){poly(color,project(x,h,z),project(x+w,h,z),project(x+w,h,z+d),project(x,h,z+d))}
function glow(c,n){g.shadowColor=c;g.shadowBlur=n}
function txt(s,x,y,size,c='#fff',align='center'){
 g.fillStyle=c;g.font='italic 900 '+size+'px Arial';g.textAlign=align;g.fillText(s,x,y)
}
function block(l,z){
 z-=.012;let x=l-half+.06,c=colors[l],h=.023;
 glow(c,15);plane(x,.88,z,.022,c,h);g.shadowBlur=0;
 poly(c,project(x,0,z),project(x+.88,0,z),project(x+.88,h,z),project(x,h,z));
 plane(x+.02,.84,z,.012,'white',h);plane(x+.08,.72,z,.004,'#fff');if(tier)decorate(x,z); 
}
const light=document.createElement('canvas'),lg=light.getContext('2d');
function bloom(){
 const w=Math.round(W/5),h=Math.round(H/5);
 if(light.width!==w||light.height!==h){light.width=w;light.height=h}
 lg.filter='brightness(1.25) contrast(1.75) blur(2px)';
 lg.drawImage(cv,0,0,w,h);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.22;
 g.drawImage(light,0,0,W,H);g.restore()
}
function draw(ms=performance.now()){
 if(state!=='play')return;
 const heard=time();expire(heard-allowance);let t=heard+audioClock.lead(ms);if(heard>end+.85){finish();return}
 let b=t/beat,pulse=Math.exp(-5*(b-Math.floor(b)));
 g.fillStyle='#090818';g.fillRect(0,0,W,H);
 backdrop();
 let fade=g.createLinearGradient(0,0,0,H*.63);
 fade.addColorStop(0,'#06031ddb');fade.addColorStop(.31,'#07051a22');fade.addColorStop(1,'#08052199');g.fillStyle=fade;g.fillRect(0,0,W,Y);
 // Passing neon towers and illuminated roof edges
 for(let j=17;j>=0;j--)for(let side of [-1,1]){
 let z=((j-b*.9+180)%18)/12-.16,x=side*(half+.22+(j*7%5)*.45),a=.16+(j*13%7)*.075,c=j%2?palette[2]:palette[0];
 let k=side*.44;
 if(z>.88)continue; a*=1-z*.95;
 poly('#10112d',project(x,-.65,z),project(x,a,z),project(x+k,a,z),project(x+k,-.65,z));
 poly('#221945',project(x,-.65,z),project(x,a,z),project(x,a,z+.064),project(x,-.65,z+.064));
 plane(x,k,z,.064,c+'88',a);
 for(let m=0;m<7;m++)poly(c+'80',project(x,a-m*.074,z),project(x+k,a-m*.074,z),project(x+k,a-m*.074-.008,z),project(x,a-m*.074-.008,z))
 }
 crowd(b);
 plane(-half,lanes,0,1,'#07091c98');
 for(let l=0;l<lanes;l++){
 let x=l-half,c=colors[l],f=Math.max(0,1-(t-flashes[l])*6);
 plane(x,1,0,1,c+(l%2?'0e':'19'));if(f){g.globalAlpha=f*.38;plane(x,1,0,1,c);g.globalAlpha=1}
 plane(x,x===0?.023:.011,0,1,x===0?'#fff9':'#a59cda80');
 }
 for(let i=Math.ceil(b);i<b+travel/beat;i++)plane(-half,lanes,(i-b)*beat/travel,.004,i%4?'#ffffff30':'#ffffff70');
 for(let x of [-half,half]){let c=x<0?palette[0]:palette[2];glow(c,10+10*pulse);plane(x-.017,.034,0,1,c);g.shadowBlur=0}
 g.fillStyle='#0a081c';g.fillRect(C-half*L,Y,lanes*L,keyBottom-Y);
 for(let l=0;l<lanes;l++){
 let x=C+(l-half)*L,c=colors[l],f=held.has(l)||t-flashes[l]<.12;
 g.fillStyle=c+(f?'bb':'30');g.fillRect(x+2,Y+4,L-4,keyBottom-Y-8);
 txt(keys[l].toUpperCase(),x+L/2,(Y+keyBottom)/2,Math.min(28,L*.38),f?'white':c)
 }
 glow('#57faff',15);g.fillStyle='white';g.fillRect(C-half*L,Y-2,lanes*L,4);g.shadowBlur=0;
 comboMark(t,pulse);surge(t);
 for(let i=idx;i<chart.length;i++){
 let n=chart[i],z=(n.t-t)/travel;if(z>1)break;if(!n.done&&z>-.039){if(n.duration)ribbon(n,t,false);
 if(n.slide){
  const x=n.l-half+.5,from=x-n.slide,z0=z-beat/4/travel;
  if(z0>0)poly(colors[n.l]+'99',project(from-.085,0,z0),project(from+.085,0,z0),project(x+.085,0,z),project(x-.085,0,z))
 }
 block(n.l,z)}
 }
 for(const h of held.values())ribbon(h.n,t,true);
 bursts=bursts.filter(q=>t-q.t<.26);
 for(let q of bursts){
 let f=(t-q.t)/.26;g.globalAlpha=1-f;g.fillStyle=colors[q.l];
 for(let j=0;j<15;j++)g.fillRect(C+L*(q.l-half+.5+Math.cos(j*7)*f*.75),Y-H*f*(.06+j%5*.04),3,9);
 g.globalAlpha=1
 }
 if(W>=700)bloom();
 if(keyBottom<H){g.fillStyle='#080716';g.fillRect(0,keyBottom,W,H-keyBottom)}
 hud(t,pulse);
 frame=requestAnimationFrame(draw)
}
// Each phrase contains two beats. Zero is a rest.
// Short arcade variations use the opening motifs and harmonic outlines.
function encore(id){
 const phrases=[];
 function row(root,...melody){phrases.push([root,melody])}
 if(id===2){
  // WoO 59. The alternating E and D sharp return after each answer.
  for(let r=0;r<4;r++){
   row(45,76,75,76,75,76,71,74,72);
   row(45,69,0,57,64,69,0,60,64);
   row(40,71,0,52,64,68,0,64,68);
   row(45,72,0,57,64,69,0,64,76);
   row(40,76,75,76,75,76,71,74,72);
   row(45,69,0,57,64,69,0,60,64);
   row(40,71,0,52,64,72,71,69,0);
   row(45,57,64,69,72,76,0,0,0);
   if(r%2===0){
    row(48,71,72,74,76,0,67,77,76);
    row(43,74,0,65,76,74,72,0,64);
    row(45,74,72,71,0,64,76,64,76);
    row(40,64,76,64,76,75,76,75,76)
   }
  }
 }else if(id===3){
  const roots=[38,45,47,42,43,38,43,45];
  const voices=[[78,76,74,73,71,69,71,73],[74,73,71,69,67,66,67,64]];
  const runs=[[62,66,69,74],[61,64,69,73],[59,62,66,71],[57,61,66,69],[55,59,62,67],[54,57,62,66],[55,59,62,67],[57,61,64,69]];
  for(let r=0;r<6;r++)roots.forEach((root,j)=>{
   let [a,b,c,d]=runs[j],v=voices[r%2][j];
   if(r<2)row(root,v,0,a,0,b,0,c,0);
   else if(r===2)row(root,v,0,c,b,a,0,b,c);
   else if(r===3)row(root,d,c,b,a,b,0,c,0);
   else if(r===4)row(root,a,b,c,d,v,c,b,c);
   else row(root,v,c,d,b,c,a,b,0)
  });
  row(38,74,0,69,66,62,0,0,0)
 }else if(id===4){
  for(let r=0;r<5;r++){
   row(43,67,0,0,62,67,0,0,62);
   row(43,67,62,67,71,74,0,0,0);
   row(38,72,0,0,69,72,0,0,69);
   row(38,72,69,66,69,62,0,0,0);
   row(43,67,0,67,0,71,67,71,74);
   row(43,79,0,79,0,79,0,0,0);
   row(38,81,79,78,76,74,72,71,69);
   row(43,71,74,79,74,71,0,67,0);
   if(r%2){
    row(48,76,74,72,71,72,0,76,0);
    row(43,74,72,71,69,71,0,74,0);
    row(45,72,71,69,67,66,69,72,76);
    row(38,74,72,71,69,67,0,62,0)
   }
  }
 }else if(id===5){
  // Peer Gynt, suite 1, finale. Gradually compress the opening march.
  const march=[[59,61,62,64],[66,62,66,0],[65,61,65,0],[64,60,64,0],[59,61,62,64],[66,62,66,71],[69,66,62,66],[69,0,0,0],
  [59,61,62,64],[66,62,66,0],[65,61,65,0],[64,60,64,0],[59,61,62,64],[66,62,66,71],[70,66,70,0],[71,0,0,0]];
  for(let r=0;r<4;r++){
   let seq=march.map(a=>a.map(p=>p?p+12*(r%2):0));
   for(let j=0;j<16;j+=r<2?1:2){
    let root=[47,47,41,40,47,47,42,47][j%8];
    row(root,...(r<2?seq[j].flatMap(p=>[p,0]):seq[j].concat(seq[j+1])))
   }
  }
 }else{
  // Op. 27 no. 2, Presto agitato. Rising arpeggios and clipped accents.
  const harmonies=[[37,44,49,52],[36,44,48,51],[35,44,49,52],[34,42,46,49],[33,42,45,49],[32,39,44,48]];
  for(let r=0;r<2;r++)for(let [root,b,c,d] of harmonies){
   const ar=[root,b,c,d,b+12,c+12,d+12,b+24];
   row(root,...ar);
   row(root,c+24,d+24,b+36,d+24,c+24,b+24,d+12,c+12);
   row(root,d+24,0,c+24,0,b+24,d+24,c+24,0);
   row(root,...(r?[d+24,c+24,b+24,d+12,c+12,b+12,d,0]:[b+24,0,b+24,0,c+12,0,d+12,0]))
  }
  row(37,73,0,68,64,61,0,0,0)
 }
 const notes=[],bass=[],last=Array(6).fill(-10);
 const patterns=['03142514','52413042','01352431','53102413','20351425','35204132'];
 phrases.forEach(([root,m],j)=>{
  bass.push(root);
  const pattern=patterns[(id+Math.floor(j/4))%6];
  m.forEach((p,k)=>{
   if(!p)return;
   const s=j*8+k;
   let l=+pattern[k]+(j%2?1:0);l%=6;
   while(s-last[l]<2)l=(l+1)%6;
   notes.push({s,l,p});last[l]=s;
   if(k===0&&(j%4===0||id===3&&j===1||j>phrases.length*.6&&j%2===0)){
    const other=(l+3)%6;
    if(s-last[other]>=2){notes.push({s,l:other,p:p>55?p-12:p+12});last[other]=s}
   }
  })
 });
 return {notes,bass,step:phrases.length*8}
}

let tier=0,milestone=-9;
const accents=['#a0f3ff','#ff94cc','#64f4ff','#90ff87','#cf93ff','#ff943f','#ffe265'];

function oval(x,y,w,h,c){
 g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()
}
// Pre-render sharp, rim-lit silhouettes so a full crowd costs one blit per cat.
const fans=new Image();fans.src='fans.webp';
function crowd(b){
 if(!fans.naturalWidth)return;
 // Each occupied seat represents one sixteenth of a perfect performance.
 const count=Math.min(16,Math.floor(points()*16/1000000));
 for(let i=0;i<count;i++){
  const side=i%2?1:-1,j=i>>1,id=(theme+1+i%5)%6;
  const u=.07+j*.091,y=topY+(Y-topY)*u;
  const edge=C-L*half*(.535+.465*u);
  const size=Math.min((Y-topY)*.085,edge*.85,68);
  const phase=(b+.035*j+.08*id)*Math.PI*2,hop=calm?0:(1+Math.cos(phase))*.5;
  const x=side<0?edge*.47:W-edge*.47;
  g.save();g.translate(x,y-size*hop*(.13+.022*tier));
  g.scale(-side,1);g.rotate(calm?0:.057*Math.sin(phase));
  g.beginPath();g.roundRect(-size*.5,-size*.5,size,size,size*.21);g.clip();
  g.drawImage(fans,id%3*256+2,(id>2?256:0)+2,252,248,-size*.5,-size*.5,size,size);
  g.restore()
 }
}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function surge(t){
 if(!tier)return;
 const age=Math.max(0,t-milestone);
 const burst=Math.max(0,1-age/.55),amp=calm ? .18 : .26+tier*.078+.23*burst;
 g.save();
 for(const side of [-1,1]){
  const color=side===1?palette[2]:palette[0];
  for(let branch=0;branch<1+Math.floor(tier/3);branch++){
   const path=new Path2D(),parts=16+tier*3;
   for(let i=0;i<=parts;i++){
    const u=i/parts,y=topY+(Y-topY)*u;
    const seed=Math.sin(i*12.9898+side*7+branch*8+tier*32+(calm?0:Math.floor(age*(5+tier))))*43758.5453;
    const rand=seed-Math.floor(seed);
    const x=C+side*(half*L*(.535+.465*u)+2+(branch*4+rand*rand*(5+4*tier+burst*8))*(1-u));
    if(!i)path.moveTo(x,y);else path.lineTo(x,y);
    if(!branch&&i%(10-tier)===1){
     path.lineTo(x+side*9,y-9);path.lineTo(x+side*7,y-13);
     path.lineTo(x+side*(14+3*tier),y-20);path.moveTo(x,y)
    }
   }
   g.globalAlpha=Math.min(1,amp)*(branch ? .46 : 1);
   g.lineJoin='round';g.strokeStyle=branch?accents[tier]:color;g.lineWidth=1.6+tier*.52;
   if(!branch)glow(color,4+tier);
   g.stroke(path);g.shadowBlur=0;
   g.lineWidth=.6+tier*.13;g.strokeStyle='#fff';g.stroke(path)
  }
 }
 g.restore()
}
// Render the watermark before notes and ribbons and keep it off the hit line.
function comboMark(t,pulse){
 if(stats.combo<2)return;
 const size=Math.min(W*.126,H*.068,70),a=accents[tier];
 g.save();g.translate(C,topY+(Y-topY)*.46);
 g.transform(1,0,-.13,1,0,0);
 g.globalAlpha=.42+.07*pulse;
 g.textAlign='center';g.font='1000 '+size+'px Arial';
 const number=String(stats.combo),width=g.measureText(number).width;
 g.fillStyle='#05051d';g.fillText(number,2,3);
 g.fillStyle='#e5eeff';g.fillText(number,0,0);
 g.globalAlpha=.7;g.font='bold '+Math.round(size*.22)+'px Arial';
 g.fillStyle=a;g.fillText('C O M B O',0,size*.32);
 for(const d of [-1,1]){
  const x=d*(width/2+size*.14);
  poly(a,[x,-size*.33],[x+d*size*.32,-size*.33],[x,-size*.27])
 }
 g.restore()
}
function decorate(x,z){
 const [cx,cy]=project(x+.44,.025,z),r=L*.85/(1+.87*z),a=accents[tier];
 g.save();g.translate(cx,cy);
 for(let side of [-1,1]){
  const u=side*r*.35;
  poly(a,[u-r*.09,0],[u+side*r*.09,-r*.14],[u+r*.09,0]);
  if(tier>=2)poly('#28123d',[u-r*.044,0],[u+side*r*.062,-r*.082],[u+r*.044,0]);
  if(tier>=3)poly('#201334',[side*r*.25,0],[side*r*.12,4],[side*r*.23,4]);
  if(tier>=4)for(let j=0;j<tier-3;j++){
   const d=side*(.43-j*.07)*r;
   poly(a,[d,-2],[d+side*r*.035,-r*(.21+j*.02)],[d-side*r*.035,-2])
  }
 }
 if(tier>=5)poly(a,[-r*.11,0],[0,-r*.17],[r*.11,0]);
 if(tier>=6)oval(0,-r*.07,r*.035,r*.035,'white');
 g.restore()
}
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function hud(t,pulse){
 const progress=Math.min(1,Math.max(0,t/end)),a=accents[tier];
 const grad=g.createLinearGradient(0,0,0,topY);
 grad.addColorStop(0,'#06051ae6');grad.addColorStop(.46,'#06051a00');grad.addColorStop(1,'#06051acf');
 g.fillStyle=grad;g.fillRect(0,0,W,topY);
 txt(String(points()).padStart(7,'0'),12,26,22,'white','left');
 const bx=117,bw=W-bx-65;
 txt(clock(progress*end)+' / '+clock(end),bx+bw,21,12,'#fdfaff','right');
 g.fillStyle='#ffffff55';g.fillRect(bx,27,bw,6);g.fillStyle=a;g.fillRect(bx,27,bw*progress,6);
 oval(bx+bw*progress,30,4,4,'white');
 g.font='italic bold 11px Arial';g.fillStyle=a;g.textAlign='left';g.fillText(tracks[song][0],12,44,W-76);
 if(t<-.05){txt(t/beat<-4?'READY':Math.ceil(-t/beat),C,topY-20,40);return}
 const ty=topY-14;
 if(t-milestone<.86&&tier){
  g.save();g.globalAlpha=Math.min(1,(.86-t+milestone)*4);
  txt('STREAK  /  '+tier*50,C,ty-29,13,a);g.restore()
 }
 if(t-at<.34){
  const f=Math.max(0,(t-at)/.34),sz=Math.min(24,W*.061);
  g.save();g.globalAlpha=Math.min(1,(1-f)*4);
  g.font='italic 900 '+sz+'px Arial';g.textAlign='center';
  const span=g.measureText(label).width/2;
  g.lineWidth=4;g.strokeStyle='#100c20';g.strokeText(label,C,ty);
  txt(label,C,ty,sz,tint);
  for(const d of [-1,1]){
   const x=C+d*(span+9+f*6),y=ty-sz*.35;
   poly(tint,[x,y],[x+36*d,y-5],[x+12*d,y+1]);
   poly(a,[x+4*d,y+4],[x+24*d,y+3],[x+7*d,y+6])
  }
  g.restore()
 }
}

// Cache colour grading and the feathered portrait between pose changes.
const scene=document.createElement('canvas');
let sceneKey='';
function backdrop(){
 const key=[theme,stages.naturalWidth,W,H,tier,song,atlas.naturalWidth,bannerRevision].join('/');
 if(sceneKey!==key){
  sceneKey=key;
  const scale=Math.min(2,cv.width/W);
  scene.width=Math.round(W*scale);scene.height=Math.round(H*.84*scale);
  const c=scene.getContext('2d');c.scale(scale,scale);
  // Keep the face inside the header on portrait displays. Let the
  // landscape fade into the highway without stretching it vertically.
  const w=Math.max(W,topY*2.12),h=w*9/16;
  c.fillStyle='#090818';c.fillRect(0,0,W,H*.84);
  const sheet=theme?stages:atlas;
  if(!tier||!sheet.naturalWidth){
   c.drawImage(art,(W-w)*.65,(topY-h)*.36,w,h)
  }else{
   // Keep only the landscape behind the new pose, mirrored at centre.
   c.save();c.globalAlpha=.74;
   for(let side=0;side<2;side++){
    if(side){c.translate(W,0);c.scale(-1,1)}
    c.drawImage(art,0,0,480,675,0,0,Math.max(C,h*480/675),Math.max(h,C*675/480))
   }
   c.restore();
   const cell=theme?(tier-1)%3:tier-1,size=topY*1.14;
   const x=C-size*.5,y=theme?-.04*size:tier===6?6:tier===3?topY*.105:-size*.105;
   const patch=document.createElement('canvas');patch.width=patch.height=506;
   const pc=patch.getContext('2d');pc.filter=gradeBanner();
   if(theme)pc.drawImage(sheet,cell*320+4,(theme-1)*320+4,312,312,0,0,506,506);
   else pc.drawImage(sheet,cell%2*512+3,Math.floor(cell/2)*512+3,506,506,0,0,506,506);
   pc.filter='none';pc.globalCompositeOperation='destination-in';
   const mask=pc.createLinearGradient(0,0,506,0);
   mask.addColorStop(0,'transparent');mask.addColorStop(.21,'white');mask.addColorStop(.79,'white');mask.addColorStop(1,'transparent');
   pc.fillStyle=mask;pc.fillRect(0,0,506,506);
   c.save();c.beginPath();c.rect(0,0,W,topY);c.clip();c.drawImage(patch,x,y,size,size);c.restore()
  }
  const veil=c.createLinearGradient(0,topY*.77,0,topY*1.16);
  veil.addColorStop(0,'transparent');veil.addColorStop(.78,'#090818');veil.addColorStop(1,'#090818');
  c.fillStyle=veil;c.fillRect(0,0,W,H*.84)
 }
 g.drawImage(scene,0,0,W,H*.84)
}
