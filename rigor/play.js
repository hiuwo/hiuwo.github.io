let g,ui,transition,beam,stick,act,toastText='',toastT=0,flash=0,storm=40,keys={},autoSave=null,manual=null
let audioOn=false,asked=false,ctx,music,hum,beat=0,groan=5
try{autoSave=localStorage.resolution4a;manual=localStorage.resolution4m}catch{}
function audio(on){
 asked=true;audioOn=on
 if(!on){music?.pause();ctx?.suspend();return}
 try{
 if(navigator.audioSession)navigator.audioSession.type='playback'
 if(!ctx){
  ctx=new AudioContext();music=new Audio('pursuit.mp3');music.loop=true;music.volume=.001;music.play().catch(()=>{})
  hum=ctx.createGain();hum.gain.value=.04;hum.connect(ctx.destination)
  for(let f of [55,55.18,110.16]){let a=ctx.createOscillator();a.frequency.value=f;a.connect(hum);a.start()}
 }
 ctx.resume()
 }catch{}
}
function tone(f,h,d,vol,noise=false,delay=0,rise=.008){
 if(!audioOn||!ctx)return
 let a=ctx.createGain(),o=noise?ctx.createBufferSource():ctx.createOscillator(),l=ctx.createBiquadFilter(),u=ctx.currentTime+delay
 if(noise){let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),s=b.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=random()*2-1;o.buffer=b}
 else o.type='triangle'
 let target=noise?l.frequency:o.frequency;target.setValueAtTime(f,u);target.exponentialRampToValueAtTime(h,u+d)
 a.gain.setValueAtTime(.00001,u);a.gain.linearRampToValueAtTime(vol,u+rise);a.gain.exponentialRampToValueAtTime(.00001,u+d)
 o.connect(l);l.connect(a);a.connect(ctx.destination);o.start(u);o.stop(u+d)
}
function sound(s){
 let v={tick:[470,750,.105,.055],back:[535,245,.16,.05],solve:[570,1140,.38,.075],locked:[156,69,.22,.2,true],pip:[1800,234,.165,.23,true],laser:[1240,178,.31,.1],growl:[91,39,1.7,.11,false,0,.32],hit:[164,46,.28,.15],door:[1060,120,.29,.26,true],step:[175,63,.16,.09],run:[217,49,.19,.124]}[s]
 if(v)tone(...v)
 if(s==='door')tone(140,48,.64,.1,true,.18)
 if(s==='locked')tone(670,88,.21,.32,true,.115)
 if(s==='splash'){tone(2670,310,.46,.115,true);tone(620,62,.37,.19,true,.04);tone(900,430,.31,.059,true,.12)}
}
function ambience(dt){
 flash=max(0,flash-dt*1.58)
 if(!g)return
 if(music&&audioOn){
 let battle=g.fighting&&!film
 if(battle&&music.paused)music.play().catch(()=>{})
 music.volume=clamp(music.volume+(battle?.55:-.78)*dt,0,.36)
 if(!battle&&!music.volume&&!music.paused)music.pause()
 }
 if(ui||film)return
 if((storm-=dt)<0){storm=58+random()*42;flash=.89;tone(126,49,5.4,.24,true,1.2,1.1);tone(88,43,4.2,.14,true,2.47,.7)}
 if(g.evac>0&&(beat-=dt)<0){beat=4.4;tone(340,617,2.6,.025,false,0,1.19);tone(617,345,2.6,.023,false,1.49,.6)}
 if((groan-=dt)<0){groan=6+random()*7;if(hostiles().length)sound('growl')}
}
function clearMotion(){
 stick=act=null;keys={};if(g){g.p.move=false;g.target=null}
}
function save(man=false){
 let snap=JSON.stringify({...g,target:null})
 if(man)manual=snap;else autoSave=snap
 try{localStorage[man?'resolution4m':'resolution4a']=snap;return true}catch{return false}
}
function loadGame(s){
 g=JSON.parse(s);closeUI();film=transition=beam=null;clearMotion();toastT=0;g.pulse=-1
}
function fresh(){
 g={id:'450',p:{x:3.36,y:5.03,a:PI,hp:100,sit:1,walk:0},done:{},files:{},foes:{},visited:{450:true},hurt:0,steps:0,angle:0,pulse:-1,tips:14,aid:1,cool:0,seconds:0,evac:0,kills:0,walked:0}
 transition=beam=film=null;toastT=0;intro()
}
function toast(t){toastText=t;toastT=2}
function spawn(r,x,y,big=false){
 ;(g.foes[r]??=[]).push({x,y,big,hp:big?26:4,a:0,walk:0,stun:0,wait:1.15,hit:0})
}
function hostiles(){return (g.foes[g.id]||[]).filter(e=>e.hp>0)}
function available(r=g.id){
 return rooms[r].stations.filter(o=>!g.done[o.id])
}
function bound(p,r=rooms[g.id],pad=.27){
 for(let i=0;i<3;i++){
  p.x=clamp(p.x,.48,r.w-.34);p.y=clamp(p.y,.48,r.h-.34)
  for(let b of r.blocks){
   let x=p.x-b.x,y=p.y-b.y,a=b.w/2+pad-abs(x),c=b.h/2+pad-abs(y)
   if(a>0&&c>0){if(a<c)p.x=b.x+(x>=0?1:-1)*(b.w/2+pad);else p.y=b.y+(y>=0?1:-1)*(b.h/2+pad)}
  }
 }
}
function free(a,b,gap=0){
 return rooms[g.id].blocks.every(o=>{
 let X=b.x-a.x||1e-8,Y=b.y-a.y||1e-8,l=(o.x-a.x)/X,r=(o.y-a.y)/Y,m=(o.w*.5+gap)/abs(X),n=(o.h*.5+gap)/abs(Y)
 return max(0,l-m,r-n)>min(1,l+m,r+n)
 })
}
function pursuit(e){
 if(free(e,g.p,.21))return g.p
 let r=rooms[g.id]
 if(!r.corners){
  r.corners=[]
  for(let b of r.blocks)for(let s of [-1,1])for(let t of [-1,1]){
   let u={x:b.x+s*(b.w/2+.36),y:b.y+t*(b.h/2+.36)},v={...u};bound(v)
   if(dist(u,v)<.01)r.corners.push(u)
  }
 }
 let q=[{p:e}],seen=new Set()
 for(let v of q)for(let p of r.corners){
  if(seen.has(p)||!free(v.p,p,.19))continue
  if(free(p,g.p,.19))return v.first||p
  seen.add(p);q.push({p,first:v.first||p})
 }
 return g.p
}
function closestItem(tap){
 let p=g.p,list=[]
 for(let s of [...available(),...rooms[g.id].doors]){
  let X=s.x-p.x,Y=s.y-p.y
  if(s.to){if(s.side)Y-=clamp(Y,-.78,.78);else X-=clamp(X,-.78,.78)}
  let d=hypot(X,Y)
  if(d>(s.to?1.92:1.81))continue
  let [u,v]=project(s.x,s.y,s.to?1.25:level(s)+.17),touch=tap?hypot(u-tap.x,v-tap.y):Infinity
  let dot=X*sin(p.a)+Y*cos(p.a)
  if(touch>46&&d>.74&&dot+.36<.21*d)continue
  let f=max(0,1-.63/max(.01,d))
  if(!free(p,{x:p.x+X*f,y:p.y+Y*f}))continue
  list.push([s,d-.25*dot-(touch<48?2:0)])
 }
 return list.sort((a,b)=>a[1]-b[1])[0]?.[0]
}
function passageStart(o){
 let why=barred(o.to);if(why){sound('locked');return message('Door locked',why)}
 function go(){closeUI();clearMotion();transition={o,t:0};sound('door')}
 if(o.to==='413'&&!g.won){
  let tasks=[!g.mei&&'Mei in 406',!g.bo&&'Bo in 423',!g.copy&&'the April recording in 406'].filter(Boolean)
  return menu('Cargo airlock',tasks.length?'When the door seals, you can’t go back for '+tasks.join(', ')+'.':'The others are ready. The door will seal behind you.',[['Go back',closeUI],['Enter 413',go]])
 }
 go()
}
function moveTo(id,from){
 clearMotion();transition=beam=null;toastT=0
 let r=rooms[id],o=r.doors.find(s=>s.to===from)
 g.id=id;Object.assign(g.p,{x:o.x+(o.side?1.06:0),y:o.y+(o.side?0:1.05),a:o.side?PI/2:0,move:false});bound(g.p)
 if(!g.visited[id]){
  if(id==='422')scene([['Kit','Two men are standing at the far end of the teaching hall. They’re facing the same way as the skeleton.'],['Kit','The model turns a little on its stand. Both men turn with it.']])
  if(id==='424')spawn(id,7.25,5)
  if(id==='423')spawn(id,3.81,5.21)
  if(id==='406')spawn(id,5.52,6.78)
 }
 g.visited[id]=true;save()
}
function interact(tap){
 if(ui||film||transition||g.turn)return
 let p=g.p
 if(tap){
 let e=hostiles().map(e=>{let [u,v]=project(e.x,e.y,e.big?1.37:.93);return [e,hypot((tap.x-u)*1.53,tap.y-v)]}).sort((a,b)=>a[1]-b[1])[0]
 if(e&&e[1]<(e[0].big?1.53:1.03)*unit*scale)return fire(e[0])
 }
 let s=closestItem(tap)
 if(g.fighting||!s)return fire(hostiles().sort((a,b)=>dist(a,p)-dist(b,p))[0])
 p.a=atan2(s.x-p.x,s.y-p.y);g.target=null
 if(s.to)passageStart(s);else use(s)
}
function fire(e){
 if(!e||e.hp<=0||g.cool>0)return
 let p=g.p;g.target=e;p.a=atan2(e.x-p.x,e.y-p.y)
 let d=dist(e,p),laser=g.laser&&g.charge>0
 if(!free(e,p))return toast('Line of sight blocked')
 if(d>(laser?8:g.tips?5.8:1.68))return toast('Out of range')
 if(laser)g.charge--;else if(g.tips)g.tips--
 sound(laser?'laser':'pip');beam={x:e.x,y:e.y,t:.14};g.cool=laser?.59:.36
 e.hp-=laser?4:2;e.stun=e.big?.12:.33;e.hit=0
 if(e.hp<=0){
  g.target=null;g.kills++
  if(e.big)cleared()
 }
}
function turn(){if(!g.turn){clearMotion();g.turn={a:g.p.a,t:0}}}
function motion(dt){
 let p=g.p
 if(g.turn){let t=min(1,g.turn.t+=dt*2.6);p.a=g.turn.a+PI*t*t*(3-2*t);p.move=true;p.walk+=dt*13;if(t===1)delete g.turn;return}
 let X=stick?stick.dx:(+!!keys.d- +!!keys.a)*38,Y=stick?stick.dy:(+!!keys.s- +!!keys.w)*38
 let d=hypot(X,Y),held=act&&clock-act.t>.2
 if(d>8){
  let i=X/d,j=Y/d/tilt
  let a=atan2(i*cs+j*ss,j*cs-i*ss),delta=atan2(sin(a-p.a),cos(a-p.a))
  p.a+=clamp(delta,-dt*15,dt*15);g.target=null
  if(abs(delta)>.45){p.move=true;p.walk+=dt*10;return}
 }else if(g.target)p.a=atan2(g.target.x-p.x,g.target.y-p.y)
 p.move=d>8||held
 if(!p.move)return
 g.target=null
 let run=d>46||held||keys.shift,step=dt*(run?3.76:1.91),x=p.x,y=p.y
 p.x+=step*sin(p.a);p.y+=step*cos(p.a);bound(p)
 let len=hypot(p.x-x,p.y-y);p.move=len>.0001;p.walk+=len*(run?4.12:5)
 g.walked+=len
 if(g.walked>(run?.79:.59)){
  g.walked=0;sound(g.id==='404'&&abs(p.y-5.5)<.99?'splash':run?'run':'step')
 }
}
function update(dt){
 ambience(dt)
 if(ui)return
 if(film){film.t+=dt;return}
 if(!g)return
 if(transition){
 if((transition.t+=dt)>.98)moveTo(transition.o.to,g.id)
 return
 }
 if(beam&&(beam.t-=dt)<0)beam=null
 g.seconds+=dt;toastT-=dt;g.cool-=dt;g.hurt-=dt
 if(g.evac>0&&(g.evac-=dt)<=0)return lost('The ferry has left')
 motion(dt)
 for(let e of hostiles()){
 let p=g.p,d=dist(e,p),reach=e.big?1.68:1.08;e.move=false
 if((e.stun-=dt)>0||(e.wait-=dt)>0)continue
 if(e.hit>0){
 if((e.hit-=dt)<=0){
  if(d<reach+.19&&free(p,e)&&g.hurt<=0){g.hurt=1;p.hp-=e.big?31:17;sound('hit');if(p.hp<=0)return lost('Lost contact')}
  e.wait=.79
 }
 }else if(d<reach&&free(p,e)){e.hit=e.big?.87:.56;sound('growl')}
 else{
 let q=pursuit(e);e.a=atan2(q.x-e.x,q.y-e.y);e.move=true
 let step=dt*(e.big?.71:1.11);e.walk+=step*7;e.x+=step*sin(e.a);e.y+=step*cos(e.a);bound(e)
 }
 }
}
