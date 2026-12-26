const root=document.documentElement, motion=document.querySelector('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused
function setMotion(off){
  paused=off
  root.classList.toggle('paused',off)
  root.classList.toggle('enabled',!off)
  motion.textContent=off?'Enable motion':'Pause motion'
  document.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel())
}
if(document.querySelector('.poster,.sound')){
  motion.hidden=false
  setMotion(reduced.matches)
  motion.onclick=()=>setMotion(!paused)
  reduced.onchange=()=>setMotion(reduced.matches)
}
const art=document.querySelector('.poster')
if(art){
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Hong_Kong',hour:'2-digit',minute:'2-digit',second:'2-digit'})
  function tick(){document.querySelector('time').textContent=clock.format(new Date())}
  tick()
  setInterval(tick,1000)
  const eyes=document.querySelector('.eyes'), pupils=document.querySelector('#pupils')
  document.addEventListener('pointermove',e=>{
    if(paused)return
    const r=eyes.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const dist=Math.max(80,Math.hypot(x,y))
    pupils.style.transform='translate('+(x*15/dist-5)+'px,'+(y*12/dist+2)+'px)'
  })
  art.onclick=()=>{
    if(paused)return
    art.querySelector('.cat').animate([{transform:'translateY(0)'},{transform:'translateY(-48px) rotate(-6deg)'},{transform:'translateY(0)'}],{duration:560,easing:'ease-in-out'})
    art.querySelector('.flower').animate([{scale:1},{scale:.68},{scale:1}],{duration:560})
  }
}

const mini=document.querySelector('.mini')
if(mini){
  const arms=[...mini.querySelectorAll('#octo path')].map(path=>[path,path.getAttribute('d').split(' ')])
  const move=(id,transform)=>document.getElementById(id).setAttribute('transform',transform)
  let frame, start, extra=0, turns=0
  function draw(now){
    frame=0
    if(paused)return
    const box=mini.getBoundingClientRect()
    const section=document.getElementById('about').getBoundingClientRect()
    const mobile=getComputedStyle(mini.parentElement).position==='static'
    const scroll=mobile?(innerHeight-box.top)/(innerHeight+box.height):(innerHeight-section.top-mini.offsetTop)/(innerHeight+section.height-mini.offsetTop-box.height)
    if(start!=null){
      const t=Math.min(1,(now-start)/1300)
      extra=turns+(1-Math.cos(t*Math.PI))/2
      if(t<1)requestDraw()
      else start=null
    }
    const phase=(Math.min(1,Math.max(0,scroll))+extra)*Math.PI*2
    move("focus","translate(0 "+(4*Math.sin(phase*4))+")")
    move("mouse","translate("+(9*Math.sin(phase*2))+" 0)")
    document.getElementById("trace").style.strokeDashoffset=phase*32
    move('look','translate('+(-4+5*Math.sin(phase*2))+' 0)')
    arms.forEach(([path,parts],i)=>{
      const [x,y]=parts.slice(4).map(Number)
      path.setAttribute('d',parts.slice(0,4).join(' ')+' '+(x+6*Math.sin(phase*3+i))+','+(y+10*Math.cos(phase*3+i)))
    })
  }
  function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
  mini.onclick=()=>{
    if(paused||start!=null)return
    start=performance.now()
    turns=extra
    requestDraw()
  }
  addEventListener('scroll',requestDraw,{passive:true})
  addEventListener('resize',requestDraw)
  motion.addEventListener('click',requestDraw)
  reduced.addEventListener('change',requestDraw)
  requestDraw()
}

// The games run only after an explicit click. Coordinates are in CSS pixels.
const $=s=>document.querySelector(s)
function surface(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  const c=canvas.getContext('2d')
  c.setTransform(d,0,0,d,0,0)
  c.clearRect(0,0,w,h)
  return {w,h,c}
}
function ball(c,x,y,r,colour){
  c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
const logo=$('.logo'), run=$('#run'), jump=$('#jump'), tip=$('#tip')
let runner, last, elapsed, items, next, takeoff, moveType, points, finished
const moves=['Tuck','Front flip','Split leap','Back flip']
function athlete(c,x,floor,t,p,kind){
  const lift=Math.sin(p*Math.PI), stride=Math.sin(t*.018)
  const air=lift>.01, spin=kind===1?1:kind===3?-1:0
  c.save()
  c.translate(x,floor-20-42*lift-(air?0:Math.abs(stride)*2))
  c.rotate(air?spin*p*2*Math.PI:.12)
  c.strokeStyle='#161615';c.lineWidth=4.4;c.lineCap='round';c.lineJoin='round'
  function limb(...args){
    c.beginPath();c.moveTo(args[0],args[1])
    for(let i=2;i<args.length;i+=2)c.lineTo(args[i],args[i+1])
    c.stroke()
  }
  ball(c,1,-16,5.6,'#161615')
  limb(0,-8,0,3)
  for(const side of [-1,1]){
    const a=stride*side
    if(!air){
      limb(0,2,8*a,10-3*a,-5+12*a,18-5*Math.max(0,-a))
      limb(0,-7,-8*a,-1,4-11*a,-3-5*Math.max(0,-a))
    }else if(kind===2){
      limb(0,3,side*20,5,side*23,3)
      limb(0,-7,side*16,-14)
    }else if(kind===0||kind===1){
      limb(0,3,side*10,-1,side*5,10)
      limb(0,-8,side*12,-10,side*11,-2)
    }else{
      limb(0,3,side*5,18)
      limb(0,-7,side*9,-19)
    }
  }
  c.restore()
}
// The two uprights of the H unfold into limbs and the blue C closes into a head.
function unfold(c,x,floor,t){
  const u=Math.min(1,t/520), f=u*u*(3-2*u)
  const blend=(a,b)=>a+(b-a)*f
  const y=floor/2-19
  c.lineWidth=blend(10,4.4);c.lineCap='round';c.strokeStyle='#161615'
  for(const side of [-1,1]){
    const a=12.5+side*7.5
    c.beginPath()
    c.moveTo(blend(a,x+15*side),blend(y+4,floor-28))
    c.lineTo(blend(a,x),blend(y+18,floor-28))
    c.lineTo(blend(a,x),blend(y+22,floor-17))
    c.lineTo(blend(a,x+10*side),blend(y+34,floor-2))
    c.stroke()
  }
  c.beginPath();c.moveTo(blend(5,x),blend(y+19,floor-23));c.lineTo(blend(20,x),blend(y+19,floor-23));c.stroke()
  c.strokeStyle='#304fff';c.lineWidth=blend(10,6)
  c.beginPath();c.arc(blend(42,x+1),blend(y+19,floor-36),blend(14,3),Math.PI*(.5-f/2),Math.PI*(1.5+f/2));c.stroke()
}
function startRun(){
  run.hidden=false
  $('header').classList.add('playing')
  jump.focus({preventScroll:true})
  elapsed=0;points=0;items=[];next=0;takeoff=-2000;finished=false
  tip.textContent='Tap to jump · Space'
  last=performance.now()
  cancelAnimationFrame(runner)
  runner=requestAnimationFrame(race)
}
function closeRun(){
  cancelAnimationFrame(runner)
  run.hidden=true
  $('header').classList.remove('playing')
  logo.focus({preventScroll:true})
}
function race(now){
  elapsed+=Math.min(48,now-last);last=now
  const {w,h,c}=surface(runCanvas)
  const x=Math.min(86,w*.17), floor=h-6, speed=Math.min(.55,Math.max(.15,(w-x)/2000))*(1+Math.min(.38,points*.025))
  if(elapsed>=next){
    items.push({x:w+14,kind:Math.floor(Math.random()*4)})
    next=elapsed+1330+Math.random()*700
  }
  c.fillStyle='#161615';c.fillRect(0,floor,w,2)
  const p=Math.max(0,Math.min(1,(elapsed-takeoff)/820))
  for(const item of items){
    item.x-=speed*Math.min(48,elapsed-(item.prev??elapsed))
    item.prev=elapsed
    const u=item.x
    c.fillStyle=['#304fff','#ff562f','#1ba66a','#aa8ff1'][item.kind]
    if(item.kind===0)ball(c,u,floor-10,10,c.fillStyle)
    if(item.kind===1)c.fillRect(u-10,floor-20,20,20)
    if(item.kind===2){
      c.beginPath();c.moveTo(u-14,floor);c.lineTo(u,floor-23);c.lineTo(u+14,floor);c.fill()
    }
    if(item.kind===3){
      c.beginPath();c.arc(u,floor,15,Math.PI,2*Math.PI);c.fill()
    }
    if(!item.done&&u<=x){
      item.done=true
      if(Math.sin(p*Math.PI)<.48){
        finished=true
        tip.textContent='Score '+points+' · Tap to retry'
      }else{
        points++
        tip.textContent=moves[moveType]+' · '+points
      }
    }
  }
  items=items.filter(o=>o.x>-20)
  if(!paused&&elapsed<520&&takeoff<0)unfold(c,x,floor,elapsed)
  else athlete(c,x,floor,elapsed,p,moveType)
  if(!finished)runner=requestAnimationFrame(race)
}
const runCanvas=jump.querySelector('canvas')
logo.onclick=startRun
$('.exit').onclick=closeRun
function trick(){
  if(finished)return startRun()
  if(elapsed-takeoff<820)return
  takeoff=elapsed
  moveType=items.find(o=>!o.done)?.kind??Math.floor(Math.random()*4)
  tip.textContent=moves[moveType]+' · '+points
}
jump.onclick=trick
document.addEventListener('keydown',e=>{
  if(run.hidden)return
  if(e.key==='Escape')closeRun()
  if(e.code==='Space'&&e.target===jump){e.preventDefault();if(!e.repeat)trick()}
})
run.addEventListener('focusout',e=>{if(e.relatedTarget&&!run.contains(e.relatedTarget)&&!run.hidden){
  cancelAnimationFrame(runner);run.hidden=true;$('header').classList.remove('playing')
}})

// A short, one-button timing challenge with a synthesised drum hit.
const beat=$('#beat')
if(beat){
  const cue=$('#cue'),mute=$('#mute'),label=beat.querySelector('strong')
  const times=Array.from({length:16},(_,i)=>1600+i*600)
  let audio,begin,hits,total,frame,active=false,flash=-Infinity
  mute.onclick=()=>{
    const off=mute.getAttribute('aria-pressed')!=='true'
    mute.setAttribute('aria-pressed',off)
    mute.textContent=off?'Sound off':'Sound on'
  }
  function drum(){
    if(mute.getAttribute('aria-pressed')==='true'||!window.AudioContext)return
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
    const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
    o.frequency.setValueAtTime(205,t);o.frequency.exponentialRampToValueAtTime(72,t+.12)
    gain.gain.setValueAtTime(.35,t);gain.gain.exponentialRampToValueAtTime(.001,t+.24)
    o.connect(gain).connect(audio.destination);o.start();o.stop(t+.25)
  }
  function end(message){
    active=false;cancelAnimationFrame(frame)
    cue.textContent=message
    label.textContent='Play again →'
    surface(beat.querySelector('canvas'))
    beat.setAttribute('aria-label','Play rhythm game again')
    $('#mouth').setAttribute('ry',14)
    $('#notes').removeAttribute('transform')
  }
  function play(now){
    const {w,h,c}=surface(beat.querySelector('canvas')),t=now-begin
    const target=Math.max(44,w*.15), y=h/2
    if(t>11100)return end(total+' / 16 beats on time')
    const pulse=Math.max(0,1-Math.abs(((t+1700)%600)-300)/200)
    if(!paused){
      $('#mouth').setAttribute('ry',7+pulse*11)
      $('#notes').setAttribute('transform','translate(0 '+(-pulse*10)+')')
    }
    c.fillStyle='#ffffff55';c.fillRect(target,y-1,w,2)
    c.strokeStyle=t-flash<150?'#ffcf32':'white';c.lineWidth=4
    c.beginPath();c.arc(target,y,21,0,Math.PI*2);c.stroke()
    times.forEach((at,i)=>{
      const x=target+(at-t)*(w-target)/1550
      if(!hits.has(i)&&x>-20&&x<w+20)ball(c,x,y,15,i%4?'#ffb6d5':'#ffcf32')
    })
    frame=requestAnimationFrame(play)
  }
  function tap(){
    drum()
    if(!active){
      active=true;hits=new Set();total=0;begin=performance.now();flash=-Infinity
      label.textContent='';beat.setAttribute('aria-label','Tap the beat')
      cue.textContent='Tap on the ring · 0 / 16'
      frame=requestAnimationFrame(play)
      return
    }
    const t=performance.now()-begin
    const i=times.findIndex((at,k)=>!hits.has(k)&&Math.abs(at-t)<=155)
    if(i<0){cue.textContent='Off beat · '+total+' / 16';return}
    hits.add(i);total++;flash=t
    cue.textContent=(Math.abs(times[i]-t)<70?'Perfect':'Good')+' · '+total+' / 16'
  }
  beat.onclick=tap
  beat.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)tap()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)end('Round stopped · Tap to restart')})
}
