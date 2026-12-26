(()=>{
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
  tip.textContent='Click or Space to jump'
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
// Fixed crossing times keep every gap playable as speed changes.
function level(){return Math.min(10,1+Math.floor(points/4))}
function race(now){
  elapsed+=Math.min(48,now-last);last=now
  const {w,h,c}=surface(runCanvas)
  const x=Math.min(86,w*.17), floor=h-6
  const difficulty=(level()-1)/9
  const lead=2250-1120*difficulty
  if(elapsed>=next){
    const previous=items[items.length-1]
    const cross=Math.max(elapsed+lead,previous?previous.cross+980:0)
    items.push({cross,travel:cross-elapsed,kind:Math.floor(Math.random()*4)})
    const gap=1510-510*difficulty+Math.random()*(570-270*difficulty)
    next=elapsed+gap
  }
  c.fillStyle='#161615';c.fillRect(0,floor,w,2)
  const p=Math.max(0,Math.min(1,(elapsed-takeoff)/820))
  for(const item of items){
    const u=item.x=x+(w+14-x)*(item.cross-elapsed)/item.travel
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
      if(Math.abs(item.cross-takeoff-410)>300-140*difficulty){
        finished=true
        tip.textContent='Score '+points+' · Click to retry'
      }else{
        points++
        tip.textContent='Lv '+level()+' · '+moves[moveType]+' · '+points
      }
    }
  }
  items=items.filter(o=>o.x>-20)
  if(!document.documentElement.classList.contains('paused')&&elapsed<520&&takeoff<0)unfold(c,x,floor,elapsed)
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
  tip.textContent='Lv '+level()+' · '+moves[moveType]+' · '+points
}
jump.onclick=trick
document.addEventListener('keydown',e=>{
  if(run.hidden)return
  if(e.key==='Escape')closeRun()
  if((e.code==='Space'||e.key===' ')&&!e.target.closest('.exit')){
    e.preventDefault()
    if(!e.repeat)trick()
  }
})
document.addEventListener('click',e=>{
  if(run.hidden||run.contains(e.target)||logo.contains(e.target))return
  if(e.target.closest('button,a,input,select,textarea')||scrollY>run.clientHeight){
    cancelAnimationFrame(runner)
    run.hidden=true
    $('header').classList.remove('playing')
  }else trick()
})
document.addEventListener('focusin',e=>{
  if(!run.hidden&&!run.contains(e.target)&&!logo.contains(e.target)){
    cancelAnimationFrame(runner)
    run.hidden=true
    $('header').classList.remove('playing')
  }
})
})()
