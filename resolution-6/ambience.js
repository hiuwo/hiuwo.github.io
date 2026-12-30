let permission=false,bed,stormIn=48,flash=0,growlIn=5
function audio(){
 if(!permission||!sound)return
 try{
  if(!ac)ac=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  if(!bed){
   bed=new Audio('porter.mp3');bed.loop=true;musicGain=ac.createGain();musicGain.gain.value=0;ac.createMediaElementSource(bed).connect(musicGain);musicGain.connect(ac.destination)
   bed.play().catch(()=>{})
   hum=ac.createGain();hum.gain.value=.001;hum.connect(ac.destination)
   for(let [f,v] of [[54,.039],[108,.018],[108.16,.012],[162.08,.006],[216,.002]]){
    let o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;a.gain.value=v;o.connect(a);a.connect(hum);o.start()
   }
  }
  if(!document.hidden&&bed.paused&&battle)bed.play().catch(()=>{})
 }catch{}
}
function allowSound(on){
 permission=true;sound=on
 try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch{}
 if(on){audio();fx(480,810,.15,.09)}
 else{bed?.pause();ac?.suspend()}
}
function askAudio(next){
 function take(v){panel=null;allowSound(v);next()}
 menu('Play with sound?','Music, thunder and sudden sounds. You can change this in Files → Controls.',[['Sound on',()=>take(true)],['Play silently',()=>take(false)]],closePanel)
 panel.ask=true
}
function cue(which){
 if(!sound||!ac)return
 let later=(delay,...v)=>setTimeout(()=>fx(...v),delay)
 if(which==='lock'){fx(390,92,.14,.27,true);later(130,560,82,.15,.31,true)}
 if(which==='knob'){fx(1630,210,.15,.25,true);later(120,430,96,.12,.21);later(203,740,133,.19,.2,true);later(298,215,131,.53,.08)}
 if(which==='lift'){fx(902,901,.65,.12);later(190,467,96,.9,.22,true)}
 if(which==='step'||which==='run'){
  let run=which==='run',v=run?.2:.13
  if(wet()){splash(run);return}
  fx(149+random()*29,49,.145,v);fx(run?1320:850,115,.13,v,true);later(61,700,120,.095,v*.35,true)

 }
 if(which==='groan'){let a=73+random()*22;fx(a,a*.56,1.8,.13);fx(2*a,1.2*a,1.35,.056);fx(320,93,1.57,.11,true)}
 if(which==='thunder'){wash(0,4.8,112,.077,.71);wash(.66,5.4,73,.09,1.2);wash(1.62,4,163,.033,.84)}
 if(which==='puzzle'){fx(1100,650,.13,.08);later(115,830,1250,.23,.08)}
 if(which==='back')fx(470,167,.13,.078)
 if(which==='ok')fx(420,835,.078,.063)
}
function weather(dt){
 mix(dt);flash=Math.max(0,flash-dt)
 if(panel||film||mode!=='play'||fade>0)return
 if((stormIn-=dt)<0){stormIn=52+random()*48;flash=.82;setTimeout(()=>{if(mode==='play'&&!document.hidden)cue('thunder')},1250+random()*880)}
 if((growlIn-=dt)<0){growlIn=4+random()*6;if(g.en[g.room].some(x=>x.hp>0))cue('groan')}
}
let musicGain,battle=false,hum,sirenIn=0,splashes=[]
function mix(dt){
 if(!sound||!ac||!bed||!hum||document.hidden)return
 let play=mode==='play'&&!film,fight=play&&g.boss&&!g.down
 hum.gain.setTargetAtTime(fight?.13:panel?.feed?.6:1,ac.currentTime,.42)
 if(fight&&!battle){bed.currentTime=0;bed.play().catch(()=>{})}
 battle=fight
 musicGain.gain.value=Math.max(0,Math.min(.31,musicGain.gain.value+(battle?dt*.33:-dt*.4)))
 if(!battle&&musicGain.gain.value===0&&!bed.paused)bed.pause()
 if(!play||!g.escape){sirenIn=0;return}
 if(!panel&&(sirenIn-=dt)<=0){
  sirenIn=3.8
  let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime
  o.frequency.setValueAtTime(362,t);o.frequency.linearRampToValueAtTime(650,t+1.35);o.frequency.linearRampToValueAtTime(362,t+3.45)
  a.gain.value=0;a.gain.linearRampToValueAtTime(.033,t+.31);a.gain.linearRampToValueAtTime(.024,t+2.45);a.gain.linearRampToValueAtTime(0,t+3.52)
  o.connect(a);a.connect(ac.destination);o.start();o.stop(t+3.53)
 }
}
function wash(delay,len,freq,level,rise){
 let n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(len*ac.sampleRate),ac.sampleRate),samples=b.getChannelData(0)
 let l=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+delay
 for(let i=0;i<samples.length;i++)samples[i]=(random()*2-1)*(.74+.19*sin(i/ac.sampleRate*5.7)+.07*sin(i/ac.sampleRate*14))
 n.buffer=b;l.type='lowpass';l.frequency.value=freq;l.Q.value=.46
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(level,t+rise);a.gain.exponentialRampToValueAtTime(.0001,t+len)
 n.connect(l);l.connect(a);a.connect(ac.destination);n.start(t)
}
function widthAt(y){return .85+.26*sin(2*y)+.13*cos(4.3*y)+.09*sin(y*7.31)}
function wet(){return g.room===12&&abs(p.y)<4.7&&abs(p.x-.27*sin(p.y))<widthAt(p.y)}
function splash(run){
 wash(0,.31,670,run?.27:.17,.037);wash(.045,.42,2310,run?.112:.067,.082)
 for(let i=0;i<8;i++)wash(.08+random()*.21,.06+random()*.14,900+random()*3900,.014+random()*.034,.016)
}
function flood(){
 if(g.room!==12||!imgs['r12'+rev].naturalWidth)return
 let edge=[]
 for(let side of [1,-1])for(let j=-94;j<=94;j++){
  let y=j*.05*side,x=.27*sin(y)+side*widthAt(y)*Math.min(1,Math.sqrt(Math.max(0,4.7-abs(y))))
  edge.push(project(x,y,.025))
 }
 c.save();c.beginPath();for(let [x,y] of edge)c.lineTo(x,y);c.closePath();c.clip()
 c.globalAlpha=.34;c.translate(0,485);c.scale(1,-1);c.drawImage(imgs['r12'+rev],0,0,640,480);c.scale(1,-1);c.translate(0,-485);c.globalAlpha=1
 rect(0,0,640,480,'#183a4d65')
 for(let j=0;j<108;j++){
  let x=.32*sin(j*15.1)+.07*sin(time*2+j),y=4.7*sin(51*j+.73)
  let [u,v,d]=project(x,y,.036)
  if(d>1)line(u,v,u+68/d*(1+.55*sin(j*3+time)),v+.7,'#b8d4dd42')
 }
 splashes=splashes.filter(a=>time-a[2]<.68)
 for(let [x,y,t] of [...splashes,[.47,1.6,time-time%1.36],[-.17,-2,time-(time+.38)%1.1]]){
  let age=time-t;c.beginPath()
  for(let i=0;i<=36;i++){let a=i*PI/18,r=age*.75+.045,[u,v]=project(x+cos(a)*r,y+sin(a)*r,.05);c.lineTo(u,v)}
  c.strokeStyle='rgba(204,231,245,'+Math.max(0,.52-age*.55)+')';c.lineWidth=1;c.stroke()
 }
 c.restore()
}
function lightning(){
 let a=.82-flash,k=Math.exp(-6*a)+.48*Math.exp(-Math.pow((a-.24)*16,2))
 let grad=c.createLinearGradient(0,0,640,330)
 grad.addColorStop(0,'rgba(185,225,255,'+.58*k+')');grad.addColorStop(1,'rgba(158,193,255,'+.13*k+')')
 c.save();c.globalCompositeOperation='screen';rect(0,0,640,480,grad)
 for(let j=0;j<5;j++)poly([[j*155,110],[j*155+64,110],[j*155-113,480],[j*155-210,480]],'rgba(166,211,255,'+.17*k+')')
 c.restore()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){bed?.pause();ac?.suspend()}
 else if(permission&&sound)audio()
})
function fx(h,f,d=.12,v=.09,n=false,loop=false){
 if(!ac||!sound)return
 let u=ac.createGain(),o=n?ac.createBufferSource():ac.createOscillator(),l=ac.createBiquadFilter(),t=ac.currentTime
 if(n){let a=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),b=a.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1;o.buffer=a;o.loop=loop}
 else o.type='triangle'
 let k=n?l.frequency:o.frequency;k.value=h;k.exponentialRampToValueAtTime(f,t+d)
 u.gain.value=v;if(!loop)u.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(l);l.connect(u);u.connect(ac.destination);o.start();if(!loop)o.stop(t+d)
}
