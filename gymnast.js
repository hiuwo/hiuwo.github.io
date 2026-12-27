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
  jumpMs=780;burst=0;elapsed=0;points=0;items=[];sequence=[];companions=[];next=420;takeoff=-2000;finished=false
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
// Local 40 by 32 illustrations. Use the painted silhouette for contact tests too.
const ink='#161615',paper='#faf8ef',blue='#304fff',red='#ff522c',green='#008667',gold='#ffcf26'
function icon(name,kind,width,height,colour,body,...details){
  return {name,kind,width,height,body:new Path2D(body),
    layers:[[colour,body],...details].map(([fill,d])=>[fill,new Path2D(d)])}
}
const course=[
  icon('Gamepad',0,36,22,blue,'M1 24L4 8Q6 -2 15 1Q20 4 25 1Q34 -2 36 8L39 24Q40 36 32 30L25 23H15L8 30Q0 36 1 24',
    [paper,'M6 10H10V5H14V10H18V15H14V20H10V15H6Z'],[gold,'M26 7h4v5h-4ZM31 13h4v5h-4ZM22 13h4v5h-4Z']),
  icon('Microscope',1,31,30,blue,'M22 0L29 4L26 8Q40 17 30 28H38V32H2V28H22Q34 20 23 12L18 19L8 14L18 3L20 4ZM3 20H21V24H3Z',
    [ink,'M20 0L29 4L27 7L18 3ZM8 14L16 18L14 20L6 16Z'],[gold,'M26 23a3 3 0 1 0 6 0a3 3 0 1 0 -6 0']),
  icon('Hong Kong tram',2,23,31,green,'M18 0H22V3H34Q38 3 38 7V30H32V32H26V30H14V32H8V30H2V7Q2 3 6 3H18Z',
    [paper,'M6 7H18V13H6ZM22 7H34V13H22ZM6 16H18V22H6ZM22 16H34V22H22Z'],[gold,'M6 24H12V28H6ZM28 24H34V28H28Z']),
  icon('Keyboard',3,39,21,ink,'M0 0H40V32H0Z',
    [paper,'M2 8H7V29H2ZM8 8H14V29H8ZM15 8H20V29H15ZM21 8H26V29H21ZM27 8H32V29H27ZM33 8H38V29H33Z'],
    [ink,'M6 7H10V20H6ZM12 7H16V20H12ZM25 7H29V20H25ZM31 7H35V20H31Z'],[red,'M2 2H38V5H2Z']),
  icon('Octopus',2,32,27,red,'M10 17C2 -6 38 -6 30 17Q33 23 38 17Q43 28 31 25Q34 33 28 31L23 25Q20 39 17 25L12 31Q6 33 9 25Q-3 28 2 17Q7 23 10 17',
    [paper,'M12 12a3 4 0 1 0 6 0a3 4 0 1 0 -6 0M22 12a3 4 0 1 0 6 0a3 4 0 1 0 -6 0'],[ink,'M14 12h3v4h-3ZM24 12h3v4h-3ZM17 18Q20 21 23 18Q20 25 17 18']),
  icon('Clifton Suspension Bridge',0,44,25,red,'M0 20L5 5V0H11V5Q20 25 29 5V0H35V5L40 20V24H35V32H29V24H11V32H5V24H0ZM11 11V20H29V11Q20 29 11 11Z',
    [ink,'M0 21H40V24H0Z'],[paper,'M7 4H9V11H7ZM31 4H33V11H31Z']),
  icon('Camera',1,33,24,ink,'M1 7H5V3H11V7H14L17 1H28L31 7H39V32H1Z',
    [blue,'M1 11H39V28H1Z'],[paper,'M12 19a9 10 0 1 0 18 0a9 10 0 1 0 -18 0M4 13h5v4H4Z'],[ink,'M15 19a6 7 0 1 0 12 0a6 7 0 1 0 -12 0'],[gold,'M21 15h4v4h-4Z']),
  icon('Lab mouse',0,38,21,'#8564d9','M8 21C-1 22 6 6 0 9Q9 0 6 17L9 17Q11 4 24 10C23 -4 37 -2 34 12L40 22L34 26H30L33 31H25L23 28H17L15 31H8L11 26Z',
    ['#ffb7b9','M27 7a2.5 4 0 1 0 5 0a2.5 4 0 1 0 -5 0'],[ink,'M30 16h3v5h-3ZM37 20h3v4h-3Z']),
  icon('Marina Bay Sands',3,39,26,blue,'M0 3L40 0Q39 7 34 8L38 32H30L28 9H23L25 32H17L16 9H11L9 32H1L5 8Z',
    [green,'M0 3L40 0L38 5L3 7Z'],[paper,'M7 13h2v14H6ZM18 13h2l1 14h-2ZM30 13h2l2 14h-2Z']),
  icon('Open mic',1,24,30,ink,'M11 7C11 -2 29 -2 29 7V13C29 22 11 22 11 13ZM4 12H8Q8 22 20 22Q32 22 32 12H36Q36 23 23 25V29H32V32H8V29H17V25Q4 23 4 12',
    [red,'M11 6H18V9H11ZM22 6H29V9H22ZM11 11H18V14H11ZM22 11H29V14H22Z']),
  icon('Brain',2,34,25,'#ed6382','M8 26Q-4 24 3 13Q1 7 11 6Q15 -3 23 2Q33 0 34 8Q43 13 37 21Q36 27 27 26L30 32H24L19 25Q12 30 8 26',
    [paper,'M10 7Q17 8 15 16L12 15Q14 10 9 10ZM22 2L25 3Q20 11 28 14L26 17Q16 13 22 2ZM6 19Q16 14 20 24L17 25Q15 18 7 22ZM32 9L34 11Q30 14 34 20L31 21Q26 14 32 9Z']),
  icon('Sydney Opera House',0,42,24,green,'M0 28H40V32H0ZM6 27Q5 15 0 12Q11 12 15 21L10 1Q28 6 28 22Q31 13 40 13L35 27Z',
    [blue,'M0 28H40V32H0Z'],[paper,'M11 4L15 4L21 27H18ZM28 18L31 16L27 27H24Z'])
]
let sequence,companions
function nextIcon(){
  // Mix one hobby, one research object and one landmark per trio.
  if(!sequence.length){
    const groups=[0,1,2].map(i=>course.filter((_,n)=>n%3===i))
    for(let i=0;i<4;i++)for(const group of groups)
      sequence.push(group.splice(Math.floor(Math.random()*group.length),1)[0])
  }
  return sequence.shift()
}
const coats=[['#202025',paper],['#eb822d','#873c13'],['#787c88','#30313a']]
function cat(c,x,y,t,i,scale,lift){
  const [fur,mark]=coats[i],s=Math.sin(t*.023-i*1.8),air=lift>.08
  c.save();c.translate(x,y);c.scale(scale,scale)
  c.lineCap='round';c.lineJoin='round'
  function line(color,width,...v){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(v[0],v[1])
    for(let k=2;k<v.length;k+=2)c.lineTo(v[k],v[k+1])
    c.stroke()
  }
  const bob=air?0:Math.abs(s)*1.5
  for(const leg of [-1,1])for(const side of [-1,1]){
    const reach=air?leg*5:side*s*4
    line(side<0?mark:fur,2.4,leg*5,-6,leg*5+reach,air?-4:-1-Math.max(0,side*s)*3)
  }
  c.translate(0,-bob)
  c.strokeStyle=fur;c.lineWidth=3;c.beginPath();c.moveTo(-5,-8)
  c.bezierCurveTo(-14,-6,-10,-19+s*3,-16,-15+s*3);c.stroke()
  c.fillStyle=fur;c.beginPath();c.ellipse(0,-8,8.5,4.8,0,0,Math.PI*2);c.fill()
  c.beginPath();c.moveTo(3,-12);c.lineTo(2,-19);c.lineTo(8,-15);c.lineTo(13,-19);c.lineTo(13,-10);c.fill()
  ball(c,8,-11,5.8,fur)
  if(i){for(const u of [-4,0])line(mark,1.5,u,-12,u+1,-9)}
  else ball(c,6,-7,2,paper)
  ball(c,11,-12,1.6,i?ink:gold);ball(c,14,-10,1,ink)
  c.restore()
}
function followers(c,x,floor,t){
  const scale=Math.min(1,(x-21)/103)
  companions.forEach((joined,i)=>{
    const age=t-joined
    const goal=x-18-(17+i*34)*scale
    const cx=goal-(goal+18)*(1-Math.min(1,age/470))**2
    // Follow actual obstacle positions, even when the pace or viewport changes.
    let lift=0
    for(const o of items){
      const gap=Math.max(0,Math.abs(o.x-cx)-o.width/2-9*scale)
      lift=Math.max(lift,(o.height+8)*Math.cos(Math.min(1,gap/Math.max(48,Math.min(220,o.speed*160)))*Math.PI/2))
    }
    cat(c,cx,floor-lift,t,i,scale,lift/35)
  })
}
function race(now){
  const before=elapsed
  elapsed+=Math.max(0,Math.min(48,now-last));last=now
  const {w,h,c}=surface(runCanvas)
  const x=Math.min(164,w*.31), floor=h-6
  const difficulty=(level()-1)/11
  const lead=1900-1060*difficulty
  if(elapsed>=next){
    const previous=items[items.length-1]
    // Set crossing times first so a faster obstacle cannot catch its neighbour.
    const jump=780-190*difficulty
    const travel=Math.min(lead*(.89+Math.random()*.22),(w+24-x)*jump/186)
    const minimum=previous?previous.cross+previous.jump+85:0
    const cross=Math.max(elapsed+travel,minimum)
    const shape=nextIcon()
    const {kind,width,height}=shape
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
    return x+(w+24-x)*left*(1+o.bend*(1-Math.max(0,left)))
  }
  function phase(t){return Math.max(0,Math.min(1,(t-takeoff)/jumpMs))}
  // Subdivide long frames near each obstacle. Freeze on the exact contact pose.
  for(const item of items){
    if(item.done||position(item,elapsed)>x+item.width/2+27)continue
    const shape=item.shape.body
    const slices=Math.max(1,Math.ceil((elapsed-before)/4))
    for(let i=1;i<=slices;i++){
      const t=before+(elapsed-before)*i/slices
      const at=position(item,t)
      if(at+item.width/2<x-26){
        item.done=true
        points++
        if([1,4,8].includes(points))companions.push(t)
        tip.textContent=localise('Lv ')+level()+' · '+moves[moveType]+' · '+points
        break
      }
      if(Math.abs(at-x)>item.width/2+26)continue
      const inside=(u,v)=>{
        const dx=(u-at)/item.width,dy=(v-floor)/item.height
        return Math.abs(dx)<.5&&dy<0&&dy>-1&&hitTest.isPointInPath(shape,dx*40+20,dy*32+32)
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
    item.speed=Math.abs(position(item,elapsed+1)-item.x)
    c.save()
    c.translate(item.x-item.width/2,floor-item.height)
    c.scale(item.width/40,item.height/32)
    for(const [fill,path] of item.shape.layers){
      c.fillStyle=fill
      c.fill(path)
    }
    c.restore()
  }
  followers(c,x,floor,elapsed)
  items=items.filter(o=>o.x > -260)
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
