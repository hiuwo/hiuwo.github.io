'use strict';
const $=s=>document.querySelector(s), cv=$('canvas'),g=cv.getContext('2d'),modal=$('dialog');
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const prefs=read('nekoTempo_prefs',{}),offsets=read('nightSync',{}),best=read('nightBest6',{});
const tracks=[
 ['Prelude in C','J. S. Bach','gravity',144,'Gravity works. I checked.'],
 ['Rondo alla turca','W. A. Mozart','heist',168,'The fish came willingly.']
];
let song=0,bt=!!prefs.bluetoothMode,confirmed=window.parent!==window&&parent.nightConfirmed?.(),ac,bus,source,state='menu',chart,beat,end,origin,delay,travel,frame;
function select(i){
 song=i;const [name,author,img,bpm,line]=tracks[i];
 $('#art').src=img+'.webp';$('#chapter').textContent='CASE 0'+(i+1)+'　/　'+img.toUpperCase();$('#quip').textContent='“'+line+'”';
 $('#list').innerHTML=tracks.map(([title,by,file,b],j)=>'<button class=track aria-pressed="'+(i===j)+'"><i>0'+(j+1)+'</i><span>'+title+'<small>'+by+' · '+b+' BPM</small></span><strong>LV '+(j?10:7)+'<small>'+(best[j]?'BEST '+best[j]:'—')+'</small></strong></button>').join('');
 document.querySelectorAll('.track').forEach((el,j)=>el.onclick=()=>select(j));
 $('#start').textContent='PLAY　/　'+name.toUpperCase()+'　▶';
}
function output(b){
 bt=b;let mode=b?'bluetooth':'standard';
 $('#audio').textContent=b?'Bluetooth ▾':'Speaker / wired ▾';
 $('#sync').value=offsets[mode]??prefs.modeOffsets?.[mode]??prefs.offset??0;
 $('#ms').value=$('#sync').value+' ms';
}
$('#sync').oninput=e=>{offsets[bt?'bluetooth':'standard']=+e.target.value;save('nightSync',offsets);$('#ms').value=e.target.value+' ms'};
function dialog(title,body,buttons){
 modal.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';
 buttons.forEach(([label,fn],i)=>{let el=document.createElement('button');el.textContent=label;el.className=i?'box':'go';el.onclick=()=>{modal.close();fn()};modal.append(el)});modal.showModal()
}
function choose(play){function pick(b){confirmed=true;output(b);if(parent!==window)parent.nightAudio(b);if(play)start()}
 dialog('Audio output','You play the melody. Bluetooth can delay the sound of your taps. For the tightest timing, use speakers or wired headphones.',[['Speaker / wired',()=>pick(false)],['Bluetooth',()=>pick(true)]])}
$('#audio').onclick=()=>choose(false);$('#start').onclick=()=>confirmed?start():choose(true);
select(0);output(bt);
const speed=$('#speed');
speed.value=read('nightScroll','1');
if(!speed.value)speed.value='1';
speed.onchange=()=>save('nightScroll',speed.value);
if(parent!==window){
 const back=$('header a');
 back.textContent='‹ Back to Neko Tempo';
 back.onclick=e=>{e.preventDefault();parent.leaveNight()};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='menu'&&!modal.open)parent.leaveNight()});
}

// Each step is a sixteenth. Lead and playable notes share the same timeline.
function score(i){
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
function playPitch(p){
 const note=ac.createBufferSource();
 note.buffer=samples.get(p);
 note.connect(bus);
 playing.add(note);
 note.onended=()=>{playing.delete(note);note.disconnect()};
 note.start()
}
function render(data){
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
 else v=(Math.sin(x+1.4*Math.sin(x*2)*Math.exp(-25*t))+.34*Math.sin(2.003*x)+.19*Math.sin(3*x)+.12*Math.sin(4*x))*Math.exp(-10*t);
 a[n]=v*Math.min(1,n/55,(a.length-n)/240);last=noise
 }cache.set(key,a);return a
 }
 function put(s,k,amp){let a=voice(k),start=Math.round((2+s*beat/4)*rate);for(let n=0;n<a.length;n++)mix[start+n]+=amp*a[n]}
 for(let j=-4;j<0;j++)put(4*j,'hat',.24);
 // The backing track contains percussion and bass only.
 for(const {p} of data.notes){
  if(samples.has(p))continue;
  const sample=ac.createBuffer(1,voice(p).length,rate);
  const out=sample.getChannelData(0),a=voice(p),o=voice(p+12);
  for(let i=0;i<a.length;i++)out[i]=.46*a[i]+.075*o[i];
  samples.set(p,sample)
 }
 for(let s=0;s<data.step;s+=2){
 let root=data.bass[s>>3],drop=s>data.step*.45;
 if(s%4===0)put(s,'kick',.65);
 if(s%8===4)put(s,'snare',.37);
 put(s,'hat',s%4?.125:.05);put(s,-(root-(s%4?0:12)),s%4?.32:.23);
 if(drop&&s%8===6)put(s+1,'hat',.11)
 }
 put(data.step,'kick',.6);put(data.step,song?-33:-36,.34);
 for(let n=0;n<mix.length;n++)mix[n]=Math.tanh(mix[n]*1.25)*.9;
 return buffer
}
let stats,flashes,label,at,tint,bursts,idx,keys='sdfjkl',colors=['#28ebff','#bc7aff','#ff348b','#28ebff','#bc7aff','#ff348b'];
function time(){return ac.currentTime-origin-delay}
async function start(){
 if(state==='loading')return;state='loading';
 try{
 if(!ac){ac=new AudioContext({latencyHint:'interactive'});bus=ac.createGain();bus.connect(ac.destination)}
 await ac.resume();bus.gain.value=prefs.volume??.85;
 let data=score(song);beat=60/tracks[song][3];end=data.step*beat/4;
 chart=data.notes.map(n=>({...n,t:n.s*beat/4}));idx=0;
 delay=+$('#sync').value/1000;travel=1.4/+$('#speed').value;
 stats={perfect:0,great:0,good:0,miss:0,combo:0,max:0,extra:0};flashes=Array(6).fill(-9);at=-9;bursts=[];
 source=ac.createBufferSource();source.buffer=render(data);source.connect(bus);
 origin=ac.currentTime+2.08;source.start(origin-2);
 $('main').hidden=true;cv.hidden=$('#pause').hidden=false;state='play';resize();draw()
 }catch(e){home();dialog('Audio unavailable',e.message,[['Back',()=>{}]])}
}
function stop(){for(const note of playing)note.stop();playing.clear();cancelAnimationFrame(frame);if(source){source.stop();source.disconnect();source=null}}
function home(){stop();state='menu';cv.hidden=$('#pause').hidden=true;$('main').hidden=false;select(song)}
function pause(){
 if(state!=='play')return;state='pause';cancelAnimationFrame(frame);ac.suspend();
 dialog('Paused','S D F　 J K L　 /　 Six lanes',[['Resume',async()=>{await ac.resume();state='play';draw()}],['Restart',()=>{stop();start()}],['Track selection',()=>{ac.resume();home()}]])
}
$('#pause').onclick=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
modal.oncancel=e=>{if(state!=='menu')e.preventDefault()};
function points(){return Math.max(0,Math.round(1e6*(stats.perfect+.75*stats.great+.4*stats.good-.25*stats.extra)/chart.length))}
function finish(){
 state='results';stop();let p=points(),rank=p>=980000?'S':p>=900000?'A':p>=800000?'B':p>=650000?'C':'D';
 if(p>(best[song]||0)){best[song]=p;save('nightBest6',best)}
 dialog(rank+'　'+p.toLocaleString(),tracks[song][0]+' · '+(bt?'Bluetooth':'Speaker / wired')+'<br><br><b>'+(!stats.miss&&!stats.extra?'FULL COMBO':'MAX COMBO　'+stats.max)+'</b><br>Perfect '+stats.perfect+'　Great '+stats.great+'<br>Good '+stats.good+'　Miss '+stats.miss+'　Extra '+stats.extra+'<br><br>'+['“It was like that when I got here.”','“What fish?”'][song],[['Replay',start],['Track selection',home]])
}
function judge(k,t){
 stats[k]++;stats.combo=k==='miss'||k==='extra'?0:stats.combo+1;stats.max=Math.max(stats.combo,stats.max);
 label=k.toUpperCase();at=t;tint=({perfect:'#fff184',great:'#61ffff',good:'#c6aaff'})[k]||'#ff488c'
}
function expire(t){
 while(idx<chart.length&&(chart[idx].done||chart[idx].t<t-.12)){
 if(!chart[idx].done)judge('miss',t);idx++
 }
}
function hit(l,e){
 if(state!=='play')return;
 let t=time()-Math.min(.06,Math.max(0,(performance.now()-e.timeStamp)/1000));
 if(t<-.12||t>end)return;
 expire(t);flashes[l]=t;
 let n=chart.slice(idx,idx+10).find(q=>!q.done&&q.l===l&&Math.abs(t-q.t)<=.12);
 if(!n){judge('extra',t);return}
 n.done=true;let d=Math.abs(t-n.t);judge(d<.038?'perfect':d<.078?'great':'good',t);
 bursts.push({l,t});
 playPitch(n.p)
}
onkeydown=e=>{if(e.repeat||state!=='play')return;if(e.key==='Escape'||e.code==='Space'){e.preventDefault();pause();return}let l=keys.indexOf(e.key.toLowerCase());if(l>=0)hit(l,e)};
let W,H,L,Y,C,topY;
function resize(){
 W=innerWidth;H=innerHeight;L=Math.min(W*.163,H*.143);Y=H*.825;C=W/2;topY=H*.245;
 let r=Math.min(devicePixelRatio,2,1600/Math.max(W,H));cv.width=W*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0)
}
addEventListener('resize',resize);
cv.onpointerdown=e=>{e.preventDefault();let l=Math.floor((e.clientX-C)/L+3);if(e.clientY>H*.23)hit(Math.max(0,Math.min(5,l)),e)};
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
 z-=.012;let x=l-2.94,c=colors[l],h=.023;
 glow(c,15);plane(x,.88,z,.022,c,h);g.shadowBlur=0;
 poly(c,project(x,0,z),project(x+.88,0,z),project(x+.88,h,z),project(x,h,z));
 plane(x+.02,.84,z,.012,'white',h);plane(x+.08,.72,z,.004,'#fff'); 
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
function draw(){
 if(state!=='play')return;
 let t=time();expire(t);if(t>end+.85){finish();return}
 let b=t/beat,pulse=Math.exp(-5*(b-Math.floor(b)));
 g.fillStyle='#090818';g.fillRect(0,0,W,H);
 let img=$('#art'),w=Math.max(W,H*.85),h=w*9/16;
 if(img.naturalWidth)g.drawImage(img,(W-w)*.65,-h*.08,w,h);
 let fade=g.createLinearGradient(0,0,0,H*.63);
 fade.addColorStop(0,'#06031ddb');fade.addColorStop(.31,'#07051a22');fade.addColorStop(1,'#080521');g.fillStyle=fade;g.fillRect(0,0,W,H*.64);
 // Passing neon towers and illuminated roof edges
 for(let j=17;j>=0;j--)for(let side of [-1,1]){
 let z=((j-b*.9+180)%18)/12-.16,x=side*(3.22+(j*7%5)*.45),a=.16+(j*13%7)*.075,c=j%2?'#ff187e':'#30dbff';
 let k=side*.44;
 if(z>.88)continue; a*=1-z*.95;
 poly('#10112d',project(x,-.65,z),project(x,a,z),project(x+k,a,z),project(x+k,-.65,z));
 poly('#221945',project(x,-.65,z),project(x,a,z),project(x,a,z+.064),project(x,-.65,z+.064));
 plane(x,k,z,.064,c+'88',a);
 for(let m=0;m<7;m++)poly(c+'80',project(x,a-m*.074,z),project(x+k,a-m*.074,z),project(x+k,a-m*.074-.008,z),project(x,a-m*.074-.008,z))
 }
 plane(-3,6,0,1,'#08091ef7');
 for(let l=0;l<6;l++){
 let x=l-3,c=colors[l],f=Math.max(0,1-(t-flashes[l])*6);
 plane(x,1,0,1,c+(l%2?'0e':'19'));if(f){g.globalAlpha=f*.38;plane(x,1,0,1,c);g.globalAlpha=1}
 plane(x,.011,0,1,'#a59cda80');
 }
 for(let i=Math.ceil(b);i<b+travel/beat;i++)plane(-3,6,(i-b)*beat/travel,.004,i%4?'#ffffff30':'#ffffff70');
 for(let x of [-3,3]){let c=x<0?'#14efff':'#ff177c';glow(c,10+10*pulse);plane(x-.017,.034,0,1,c);g.shadowBlur=0}
 g.fillStyle='#0a081c';g.fillRect(C-3*L,Y,6*L,H-Y);
 for(let l=0;l<6;l++){
 let x=C+(l-3)*L,c=colors[l],f=t-flashes[l]<.12;
 g.fillStyle=c+(f?'bb':'30');g.fillRect(x+2,Y+4,L-4,H-Y-8);
 txt(keys[l].toUpperCase(),x+L/2,Y+H*.095,Math.min(28,L*.38),f?'white':c)
 }
 glow('#57faff',15);g.fillStyle='white';g.fillRect(C-3*L,Y-2,6*L,4);g.shadowBlur=0;
 for(let i=idx;i<chart.length;i++){
 let n=chart[i],z=(n.t-t)/travel;if(z>1)break;if(!n.done&&z>-.039)block(n.l,z)
 }
 bursts=bursts.filter(q=>t-q.t<.26);
 for(let q of bursts){
 let f=(t-q.t)/.26;g.globalAlpha=1-f;g.fillStyle=colors[q.l];
 for(let j=0;j<15;j++)g.fillRect(C+L*(q.l-2.5+Math.cos(j*7)*f*.75),Y-H*f*(.06+j%5*.04),3,9);
 g.globalAlpha=1
 }
 bloom();
 txt(String(points()).padStart(7,'0'),15,35,24,'white','left');
 txt(tracks[song][0].toUpperCase(),15,53,11,'#70fbff','left');
 g.fillStyle='#ff277e';g.fillRect(0,0,W*Math.max(0,t/end),4);
 if(t<-.05)txt(b<-4?'READY':Math.ceil(-b),C,H*.21,42);
 else{
 if(stats.combo>1)txt(stats.combo+' COMBO',C,H*.195,23);
 if(t-at<.34){glow('#05041a',7);txt(label,C,H*.235,21,tint);g.shadowBlur=0}
 }
 frame=requestAnimationFrame(draw)
}
