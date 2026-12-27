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
let jumpMs,burst,runner, last, elapsed, items, next, takeoff, moveType, points, finished
const moves=[localise('Tuck'),localise('Front flip'),localise('Split leap'),localise('Back flip')]
// The renderer and collision check use the same joint positions and rotation.
function athlete(c,x,floor,t,p,kind,test){
  const lift=Math.sin(p*Math.PI)**.72,stride=Math.sin(t*.018)
  const air=lift>.01,spin=kind===1?1:kind===3?-1:0
  const y=floor-20-46*lift-(air?0:Math.abs(stride)*2)
  const angle=air?spin*p*2*Math.PI:.12
  const cs=Math.cos(angle),sn=Math.sin(angle)
  let hit=false
  function probe(u,v){
    if(!hit)hit=test(x+cs*u-sn*v,y+sn*u+cs*v)
  }
  if(!test){
    c.save();c.translate(x,y);c.rotate(angle)
    c.strokeStyle='#161615';c.lineWidth=4.4;c.lineCap='round';c.lineJoin='round'
    ball(c,1,-16,5.6,'#161615')
  }else{
    probe(1,-16)
    for(let i=0;i<8;i++)probe(1+3.6*Math.cos(i*Math.PI/4),-16+3.6*Math.sin(i*Math.PI/4))
  }
  function limb(...args){
    // Ignore grazing contacts with the outer two pixels of a stroke.
    if(test){
      for(let j=2;j<args.length&&!hit;j+=2){
        const u=args[j-2],v=args[j-1],dx=args[j]-u,dy=args[j+1]-v
        const n=Math.ceil(Math.hypot(dx,dy)/1.5)
        for(let k=0;k<=n&&!hit;k++)probe(u+dx*k/n,v+dy*k/n)
      }
      return
    }
    c.beginPath();c.moveTo(args[0],args[1])
    for(let i=2;i<args.length;i+=2)c.lineTo(args[i],args[i+1])
    c.stroke()
  }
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
  if(!test)c.restore()
  return hit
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
  jumpMs=780;burst=0;elapsed=0;points=0;items=[];next=0;takeoff=-2000;finished=false
  tip.textContent=localise('Click or Space to jump')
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
function level(){return Math.min(12,1+Math.floor(points/2))}
const hitTest=document.createElement('canvas').getContext('2d')
const outlines=Array.from({length:8},(_,shape)=>{
    const outline=new Path2D()
    switch(shape){
      case 0: outline.arc(0,-.5,.5,0,Math.PI*2);break
      case 1: outline.rect(-.5,-1,1,1);break
      case 2: outline.moveTo(-.5,0);outline.lineTo(.15,-1);outline.lineTo(.5,0);break
      case 3: outline.ellipse(0,0,.5,1,0,Math.PI,2*Math.PI);break
      case 4: outline.rect(-.5,-.4,1,.4);outline.rect(-.16,-.72,.66,.72);outline.rect(.17,-1,.33,1);break
      case 5: outline.rect(-.5,-1,1,.24);outline.rect(-.4,-.76,.18,.76);outline.rect(.22,-.76,.18,.76);break
      case 6: outline.moveTo(-.5,0);outline.lineTo(-.25,-1);outline.lineTo(0,-.2);outline.lineTo(.25,-.72);outline.lineTo(.5,0);break
      case 7: outline.rect(-.5,-.5,1,.5);outline.moveTo(.33,-.5);outline.arc(0,-.5,.33,Math.PI,2*Math.PI);break
    }
    return outline
})
function race(now){
  const before=elapsed
  elapsed+=Math.max(0,Math.min(48,now-last));last=now
  const {w,h,c}=surface(runCanvas)
  const x=Math.min(86,w*.17), floor=h-6
  const difficulty=(level()-1)/11
  const lead=1900-1060*difficulty
  if(elapsed>=next){
    const previous=items[items.length-1]
    // Set crossing times first so a faster obstacle cannot catch its neighbour.
    const jump=780-190*difficulty
    const travel=lead*(.89+Math.random()*.22)
    const minimum=previous?previous.cross+previous.jump+85:0
    const cross=Math.max(elapsed+travel,minimum)
    const shape=Math.floor(Math.random()*(points<1?4:8))
    const kind=shape%4
    const width=15+Math.random()*15+(shape>=4?14:0)
    const height=shape===0?width:12+Math.random()*(16+8*difficulty)
    if(!burst&&points>=1&&Math.random()<.45+.38*difficulty)
      burst=1+Math.floor(Math.random()*(2+Math.floor(3*difficulty)))
    let gap
    if(burst>0){
      burst--
      gap=jump+85+Math.random()*190
      if(!burst)burst=-1
    }else{
      gap=1070-270*difficulty+Math.random()*610+(burst<0?Math.random()*490:0)
      burst=0
    }
    const bend=(Math.random()-.5)*(.22+.54*difficulty)
    items.push({cross,travel:cross-elapsed,kind,shape,width,height,jump,bend})
    next=elapsed+gap
  }
  function position(o,t){
    const left=(o.cross-t)/o.travel
    return x+(w+24-x)*left*(1+o.bend*(1-left))
  }
  function phase(t){return Math.max(0,Math.min(1,(t-takeoff)/jumpMs))}
  // Subdivide long frames near each obstacle. Freeze on the exact contact pose.
  for(const item of items){
    if(item.done||position(item,elapsed)>x+item.width/2+27)continue
    const shape=outlines[item.shape]
    const slices=Math.max(1,Math.ceil((elapsed-before)/4))
    for(let i=1;i<=slices;i++){
      const t=before+(elapsed-before)*i/slices
      const at=position(item,t)
      if(at+item.width/2<x-26){
        item.done=true
        points++
        tip.textContent=localise('Lv ')+level()+' · '+moves[moveType]+' · '+points
        break
      }
      if(Math.abs(at-x)>item.width/2+26)continue
      const inside=(u,v)=>{
        const dx=(u-at)/item.width,dy=(v-floor)/item.height
        return Math.abs(dx)<.5&&dy<0&&dy>-1&&hitTest.isPointInPath(shape,dx,dy)
      }
      if(athlete(null,x,floor,t,phase(t),moveType,inside)){
        elapsed=t;finished=true
        tip.textContent=localise('Score ')+points+localise(' · Click to retry')
        break
      }
    }
    if(finished)break
  }
  c.fillStyle='#161615';c.fillRect(0,floor,w,2)
  const p=phase(elapsed)
  for(const item of items){
    item.x=position(item,elapsed)
    c.fillStyle=['#304fff','#ff562f','#1ba66a','#aa8ff1'][item.kind]
    c.save()
    c.translate(item.x,floor)
    c.scale(item.width,item.height)
    c.fill(outlines[item.shape])
    c.restore()
  }
  items=items.filter(o=>o.x>-24)
  if(!document.documentElement.classList.contains('paused')&&elapsed<520&&takeoff<0)unfold(c,x,floor,elapsed)
  else athlete(c,x,floor,elapsed,p,moveType)
  if(!finished)runner=requestAnimationFrame(race)
}
const runCanvas=jump.querySelector('canvas')
logo.onclick=startRun
$('.exit').onclick=closeRun
function trick(){
  if(finished)return startRun()
  if(elapsed-takeoff<jumpMs)return
  takeoff=elapsed
  const target=items.find(o=>!o.done&&o.cross>elapsed)
  jumpMs=target?.jump??(780-190*(level()-1)/11)
  moveType=target?.kind??Math.floor(Math.random()*4)
  tip.textContent=localise('Lv ')+level()+' · '+moves[moveType]+' · '+points
}
jump.onclick=trick
document.addEventListener('keydown',e=>{
  if(run.hidden)return
  if(e.key==='Escape')closeRun()
  if((e.code==='Space'||e.key===' ')&&!e.target.closest('.exit,select')){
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
