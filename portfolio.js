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
function motionPreference(){
  try{
    const pref=localStorage.getItem('hiuwo.motion')
    if(pref!==null)return pref==='off'
  }catch{}
  return reduced.matches
}
motion.hidden=false
setMotion(motionPreference())
motion.onclick=()=>{
  setMotion(!paused)
  try{localStorage.setItem('hiuwo.motion',paused?'off':'on')}catch{}
}
reduced.onchange=()=>setMotion(reduced.matches)
window.addEventListener('pageshow',e=>{if(e.persisted)setMotion(motionPreference())})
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
  let frame
  function draw(now){
    frame=0
    if(paused)return
    const box=mini.getBoundingClientRect()
    const section=document.getElementById('about').getBoundingClientRect()
    const mobile=getComputedStyle(mini.parentElement).position==='static'
    const scroll=mobile?(innerHeight-box.top)/(innerHeight+box.height):(innerHeight-section.top-mini.offsetTop)/(innerHeight+section.height-mini.offsetTop-box.height)
    const phase=Math.min(1,Math.max(0,scroll))*Math.PI*2
    move("focus","translate(0 "+(4*Math.sin(phase*4))+")")
    move("mouse","translate("+(9*Math.sin(phase*2))+" 0)")

    move('look','translate('+(-4+5*Math.sin(phase*2))+' 0)')
    arms.forEach(([path,parts],i)=>{
      const [x,y]=parts.slice(4).map(Number)
      path.setAttribute('d',parts.slice(0,4).join(' ')+' '+(x+6*Math.sin(phase*3+i))+','+(y+10*Math.cos(phase*3+i)))
    })
  }
  function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
  const buttons=mini.querySelectorAll('button')
  const play=(selector,frames,duration)=>{
    const node=mini.querySelector(selector)
    node.getAnimations().forEach(animation=>animation.cancel())
    node.animate(frames,{duration,easing:'ease-in-out'})
  }
  function interact(index){
    if(paused)return
    if(index===0){
      play('#octo',{transform:['none','translateY(-8px) rotate(-6deg)','rotate(5deg)','none']},820)
      mini.querySelectorAll('#octo path').forEach((path,i)=>{
        path.getAnimations().forEach(a=>a.cancel())
        path.animate({transform:['none','rotate('+(i<4?19:-19)+'deg)','none']},{duration:520,delay:i*44})
      })
    }else if(index===1){
      play('#focus',{transform:['translateY(-5px)','translateY(4px)','translateY(-5px)']},950)
      play('#light',{opacity:[0,1,.5,1,0]},1050)
      play('#focus>circle:last-child',{fill:['#161615','#ff623e','#161615']},950)
    }else if(index===2){
      play('#mouse',{transform:['translateX(-7px)','translate(18px,-6px)','translateX(13px)','translate(-12px,-5px)','translateX(0)']},900)
      play('#mouse path',{transform:['none','rotate(14deg)','rotate(-10deg)','none']},800)
    }else{
      play('#pipette',{transform:['translate(12px,-12px)','none','none']},920)
      play('#cell',{fill:['#ff623e','#ffcf32','#fffbed','#ff623e']},920)
      play('#trace',{strokeDasharray:['0 200','200 200','200 200'],stroke:['#161615','#304fff','#161615']},1000)
    }
  }
  buttons.forEach((button,i)=>{
    button.onpointerenter=e=>{if(e.pointerType==='mouse')interact(i)}
    button.onclick=()=>interact(i)
    button.onfocus=()=>{if(button.matches(':focus-visible'))interact(i)}
  })
  buttons[0].onpointermove=e=>{
    if(paused)return
    const r=buttons[0].getBoundingClientRect()
    move('look','translate('+((e.clientX-r.left)/r.width*14-11)+' '+((e.clientY-r.top)/r.height*14-7)+')')
  }
  buttons[0].onpointerleave=requestDraw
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
// Christian Petzold, Menuet, BWV Anh. 114. B.W. XLIII(2), 1894, p.26.
// https://commons.wikimedia.org/wiki/File:IMSLP532968-PMLP357193-Pezold-BWV114a.pdf
// Two sections, no repeats. Each column lasts one quaver, '-' sustains.
const beat=$('#beat')
if(beat){
  const cue=$('#cue'),mute=$('#mute')
  const melody=[
    'd-GABc','d-G-G-','e-cdef','g-G-G-','c-dcBA','B-cBAG','F-GABG','A-----',
    'd-GABc','d-G-G-','e-cdef','g-G-G-','c-dcBA','B-cBAG','A-BAGF','G-----',
    'b-gabg','a-defd','g-efgd','s-BsA-','ABsdef','g-f-e-','f-A-s-','d-----',
    'd-GFG-','e-GFG-','d-c-B-','AGFGA-','DEFGAB','c-B-A-','BdG-F-','G-----'
  ]
  const lower=[
    'G---A-','B-----','c-----','B-----','A-----','G-----','d-B-G-','d-DcBA',
    'B---A-','G-B-G-','c-----','B-cBAG','A---F-','G---B-','c-d-D-','G-----',
    'G-----','F-----','E-G-E-','A---A,','A-----','B-e-s-','d-F-A-','d-D-n-',
    'B-d-B-','c-e-c-','B-A-G-','d-----','D---F-','E-G-F-','G-B,D-','G-D-G,'
  ]
  const pitch={D:62,E:64,F:66,G:67,A:69,B:71,c:72,n:72,s:73,d:74,e:76,f:78,g:79,a:81,b:83}
  const lead=1650,grid=[lead],bars=melody.length
  // Accelerando from 100 to 180 crotchets per minute.
  for(let i=0;i<bars*6;i++){
    const bpm=100+80*(i/(bars*6-1))**1.4
    grid.push(grid[i]+30000/bpm)
  }
  const length=grid.at(-1)
  const score=[], times=[]
  for(const [part,voice] of [[melody,true],[lower,false]]){
    part.forEach((bar,m)=>{
      for(let j=0;j<6;j++){
        if(bar[j]==='-'||bar[j]===',')continue
        const at=grid[m*6+j]
        let k=j+1
        while(k<6&&'-,'.includes(bar[k]))k++
        const midi=pitch[bar[j]]-(voice?0:12)-(bar[j+1]===','?12:0)
        score.push({at,midi,duration:grid[m*6+k]-at,voice})
        if(voice)times.push(at)
      }
    })
  }
  score.push({at:lead,midi:59,duration:grid[4]-lead},{at:lead,midi:62,duration:grid[4]-lead})
  score.sort((a,b)=>a.at-b.at)
  let hits,frame,active=false,flash=-Infinity,miss=-Infinity,previousSession
  const player=new Audio()
  const warning=$('#soundCheck')
  function clock(){return player.currentTime*1000}

  // Render the score once on the device. A real media element handles playback,
  // so the audio clock and the visual targets share the same timeline.
  function renderMinuet(){
    const rate=24000,count=Math.ceil((length+600)*rate/1000)
    const mix=new Float32Array(count)
    const tables=[[1,.28,.12,.08,.02],[1,.46,.17,.085,.07,.04,.02]].map(terms=>
      Float32Array.from({length:4096},(_,i)=>terms.reduce((sum,v,k)=>sum+v*Math.sin(2*Math.PI*i*(k+1)/4096),0)))
    for(const {at,midi,duration,voice} of score){
      const start=Math.round(at*rate/1000),n=Math.floor(duration*rate/1000)
      const table=tables[voice?1:0],step=4096*440*2**((midi-69)/12)/rate
      const attack=rate*(voice ? .029:.009)
      let phase=0
      for(let i=0;i<n;i++){
        const u=i/n
        const env=Math.min(1,i/attack,(1-u)*7)*(voice ? .235*(1-.25*u):.15*(1-.84*u))
        mix[start+i]+=env*table[Math.floor(phase)&4095]
        phase+=step*(voice&&i>rate*.14?1+.008*Math.sin(i*34/rate):1)
      }
    }
    const data=new ArrayBuffer(44+count*2),v=new DataView(data)
    function tag(pos,s){for(let i=0;i<s.length;i++)v.setUint8(pos+i,s.charCodeAt(i))}
    tag(0,'RIFF');v.setUint32(4,data.byteLength-8,true);tag(8,'WAVEfmt ')
    v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
    v.setUint32(24,rate,true);v.setUint32(28,rate*2,true)
    v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,count*2,true)
    for(let i=0;i<count;i++)v.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,mix[i])),true)
    player.src=URL.createObjectURL(new Blob([data],{type:'audio/wav'}))
  }
  function startMusic(){
    try{
      if(navigator.audioSession){
        previousSession=navigator.audioSession.type
        navigator.audioSession.type='playback'
      }
    }catch{}
    player.currentTime=0
    player.muted=false
    mute.setAttribute('aria-pressed','false')
    mute.textContent='Sound on'
    player.play().catch(()=>{if(active&&player.paused)end('Playback blocked · Retry')})
  }
  player.onended=()=>{if(active)end(audience+' listeners · Replay')}
  mute.onclick=()=>{
    player.muted=!player.muted
    mute.setAttribute('aria-pressed',String(player.muted))
    mute.textContent=player.muted?'Sound off':'Sound on'
    beat.focus({preventScroll:true})
  }
  const canvas=beat.querySelector('canvas'),singer=beat.querySelector('svg')
  const colours=['#304fff','#ff623e','#161615','#b6a2fa','#21ab6c','#ffb6d5']
  let audience=2,deadline=0
  const windowMs=times.map((t,i)=>Math.min(115,.47*Math.min(t-(times[i-1]??0),(times[i+1]??Infinity)-t)))
  function lose(t,reason){
    miss=t
    audience=Math.max(0,audience-1)
    cue.textContent=reason+' · '+audience+(audience===1?' listener':' listeners')
  }
  function expire(t){
    while(deadline<times.length&&times[deadline]+windowMs[deadline]<t){
      if(!hits.has(deadline))lose(t,'Miss')
      deadline++
    }
  }
  function stage(now){
    const {w,h,c}=surface(canvas),t=active?clock():0
    if(active)expire(t)
    // Fill one column front to back before opening the next column to its left.
    // At a perfect score its footprint runs from 20% to 100% of the stage.
    const size=.82,right=w-10,span=w*.8-20
    const capacity=times.length+2
    const rows=span>19.5*(Math.ceil(capacity/3)-1)?2:3
    const columns=Math.ceil(capacity/rows)
    const step=span/(columns-1)
    const start=Math.min(singer.clientWidth+18,w*.2-18),stop=w
    const y=h-16
    const pulse=active&&!paused?grid.reduce((p,at,i)=>i%2?p:Math.max(p,1-Math.abs(t-at)/145),0):0
    $('#mouth').setAttribute('ry',active?8+pulse*11:14)
    $('#notes').setAttribute('transform','translate(0 '+(-pulse*10)+')')
    function note(x,y,colour){
      ball(c,x,y,5,colour)
      c.fillStyle=colour;c.fillRect(x+3,y-15,2,15);c.fillRect(x+4,y-15,6,3)
    }
    if(!active){
      note(start+3,h-18,'#304fff')
      note(start+25,h-30,'#ff623e')
    }else{
      if(t>length+200)return end(audience+(audience===1?' listener':' listeners')+' · Replay')
      c.strokeStyle=t-miss<170?'#e23d22':t-flash<150?'#159651':'#161615';c.lineWidth=2.5
      c.beginPath();c.arc(start,y,12,0,Math.PI*2);c.stroke()
      times.forEach((at,i)=>{
        const x=start+(at-t)*(stop-start)/1400
        if(i>=deadline&&!hits.has(i)&&x>start-15&&x<stop)note(x,y,grid.indexOf(at)%6?'#304fff':'#ff623e')
      })
    }
    // Paint the audience last so incoming notes really do disappear behind it.
    for(let row=rows-1;row>=0;row--){
      for(let i=audience-1;i>=0;i--){
        if(i%rows!==row)continue
        const col=Math.floor(i/rows)
        const x=right-col*step
        const arrival=active&&!paused&&i===audience-1?Math.max(0,1-(t-flash)/340):0
        const top=h-size*(21+row*(rows===2?28:19)+4*((i+Math.floor(col/2))%3)+pulse*(i%2?5:3))+arrival*28
        c.save()
        c.translate(x,top);c.scale(size,size)
        const colour=colours[(i+row*2+Math.floor(col/3))%6]
        c.fillStyle=colour
        c.beginPath();c.arc(0,10,12,Math.PI,2*Math.PI);c.lineTo(12,90);c.lineTo(-12,90);c.fill()
        ball(c,-1,-10,8,'#161615')
        if((i+Math.floor(col/2))%3===1)ball(c,5,-17,4,'#161615')
        if((i+Math.floor(col/2))%3===2)ball(c,-1,-12,8,colour)
        ball(c,-5,-10,1.6,'#faf8ef')
        if(i%2&&pulse>.3){
          c.strokeStyle=colour;c.lineCap='round';c.lineWidth=4
          c.beginPath();c.moveTo(-7,6);c.lineTo(-14,-9*pulse);c.stroke()
        }
        c.restore()
      }
    }
    if(!active)return
    frame=requestAnimationFrame(stage)
  }
  function end(message){
    active=false;cancelAnimationFrame(frame)
    player.pause()
    try{if(previousSession!=null)navigator.audioSession.type=previousSession}catch{}
    previousSession=null
    cue.textContent=message
    beat.className='result'
    beat.setAttribute('aria-label',message)
    mute.hidden=true;stopSong.hidden=true
    stage(performance.now())
  }
  $('#playSong').onclick=e=>{
    e.preventDefault()
    warning.close()
    active=true;deadline=0;hits=new Set();audience=2;flash=miss=-Infinity
    beat.className='live';mute.hidden=false;stopSong.hidden=false
    beat.setAttribute('aria-label','Tap when the note reaches the ring')
    cue.textContent='Tap on the ring'
    beat.focus({preventScroll:true})
    startMusic()
    frame=requestAnimationFrame(stage)
  }
  function tap(){
    if(!active){
      if(!player.src)renderMinuet()
      warning.showModal()
      return
    }
    const t=clock()
    expire(t)
    const i=times.findIndex((at,k)=>k>=deadline&&!hits.has(k)&&Math.abs(at-t)<=windowMs[k])
    if(i<0)return lose(t,'Off beat')
    hits.add(i);audience++;flash=t
    cue.textContent=audience+(audience===1?' listener':' listeners')
  }
  const stopSong=$('#stopSong')
  stopSong.onclick=()=>end('Tap to restart')
  beat.onclick=tap
  beat.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active)end('Tap to restart')
  })
  beat.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)tap()}
  }
  new ResizeObserver(()=>{if(!active)stage(performance.now())}).observe(beat)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)end('Tap to restart')})
}

// Draw only during navigation. All links retain their native destinations.
;(()=>{
  const ink='#161615',paper='#faf8ef',blue='#304fff',pink='#ffb6d5',yellow='#ffcf32',red='#ff5834',green='#21ab6c'
  const {sin,cos,PI}=Math
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>.5-.5*cos(PI*clamp(x))
  const colours={games:pink,apps:yellow,work:'#b6a2fa',home:blue}
  let overlay,ctx,frame,backup
  function circle(x,y,r,fill=ink){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  function path(points,colour=ink,width=0){
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
    if(width){ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke()}
    else{ctx.fillStyle=colour;ctx.fill()}
  }
  function group(x,y,angle,scale,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);draw();ctx.restore()
  }
  function catFace(blink=1){
    path([-28,10,-28,-35,-11,-22,11,-22,28,-35,28,10])
    circle(0,2,28)
    for(const side of [-1,1]){
      group(12*side,-3,0,1,()=>{
        ctx.scale(1,blink);circle(0,0,9,paper);circle(3,0,4)
      })
      path([side*19,10,side*38,6],paper,1.8)
      path([side*19,14,side*37,18],paper,1.8)
    }
    path([-4,8,4,8,0,13],pink)
  }
  function mouse(t){
    path([-14,-9,-27,-13,-33,-5,-43,-8],ink,3)
    circle(-2,-13,13,paper)
    path([-3,-26,22,-6,-5,-2],paper)
    circle(5,-23,7,ink);circle(5,-23,4,pink)
    circle(11,-13,2);circle(22,-6,2.5)
    for(const d of [-1,1])path([d*5,-6,d*(6+5*sin(t)),0],ink,3)
  }
  function octopus(t){
    for(let i=-3.5;i<=3.5;i++){
      const end=i*12
      path([i*6,-26,end*.8,-6,end,-9+sin(t+i)*5],red,10)
    }
    circle(0,-46,34,red)
    for(const d of [-1,1]){circle(d*13,-48,11,paper);circle(d*13+3*sin(t*.4),-47,5)}
  }
  function games(t,width){
    const q=t*PI*11, x=-width/2-125+(width+250)*t
    group(x+95,-Math.abs(sin(q*1.4))*12,0,1.02,()=>mouse(q))
    group(x,-32-Math.abs(sin(q))*9,0,1,()=>{
      for(const d of [-1,1]){
        path([d*27,0,d*26+16*cos(q),14,d*31+24*cos(q),28-Math.abs(sin(q))*10],ink,10)
        path([d*24,0,d*24-16*cos(q),16,d*32-24*cos(q),27-Math.abs(cos(q))*6],ink,9)
      }
      ctx.beginPath();ctx.moveTo(-29,0);ctx.bezierCurveTo(-76,0,-54,-58,-93,-31+13*sin(q));ctx.lineWidth=10;ctx.strokeStyle=ink;ctx.stroke()
      ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(0,0,45,20,0,0,2*PI);ctx.fill()
      group(36,-16,0,.87,catFace.bind(null,1))
    })
  }
  function apps(t){
    const s=clamp((t-.08)/.58),jump=4*s*(1-s)
    group(-110+92*s,-35-96*jump,2*PI*ease(s),1,()=>{
      circle(0,-26,10)
      path([0,-13,0,9],ink,11)
      for(const d of [-1,1]){
        path([0,-10,d*19,-18+15*jump,d*26,-36+43*jump],ink,7)
        path([0,8,d*(6+10*jump),21-23*jump,d*12,32-19*jump],ink,8)
      }
    })
    group(92,0,0,1,()=>octopus(8*t))
    const lift=ease((t-.54)/.17)
    if(lift>0)group(98,-74-47*lift,-.13,lift,()=>{
      path([0,6,0,49],ink,6)
      ctx.fillStyle=blue;ctx.fillRect(-32,-24,64,48)
      ctx.textAlign='center';ctx.font='bold 38px Arial';ctx.fillStyle=paper;ctx.fillText('10',0,14)
    })
  }
  function work(t){
    const q=PI*t*4
    group(-60,-36-3*sin(q),0,1.12,()=>octopus(q))
    group(-59,-55,.08*sin(q),1,()=>{
      path([-42,-16,0,-8,42,-16,42,12,0,21,-42,12],blue)
      path([0,-7,0,17],paper,2)
      for(const d of [-1,1])for(let i=0;i<3;i++)path([d*8,-1+i*5,d*32,-6+i*5],paper,1.6)
    })
    group(115,-35,0,1,()=>{ctx.scale(-1,1);mouse(q)})
    for(const [x,scale,col] of [[20,1.15,green],[58,.82,yellow]]){
      group(x,-36,0,scale,()=>{
        path([-6,-44,6,-44,6,-27,20,0,-20,0,-6,-27],paper)
        path([-8,-18,8,-18+sin(q)*3,15,-4,-15,-4],col)
        for(let i=0;i<3;i++){
          const u=(t*2+i/3)%1
          circle(7*sin(i+u*5),-48-u*39,4*(1-u),col)
        }
      })
    }
    path([-144,-32,144,-32],ink,8)
    for(const x of [-126,126])path([x,-32,x,-3],ink,7)
  }
  function home(t){
    const y=62*ease(t*2.5)
    group(0,7-y,-.12*sin(t*8),1.85,()=>catFace(1-.94*Math.pow(Math.max(0,sin(t*11-4)),16)))
    ctx.fillStyle=blue;ctx.fillRect(-130,0,260,90)
    for(const x of [-44,44])circle(x,0,13,paper)
  }
  function paint(key,t){
    const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
    if(overlay.width!==Math.round(w*d)||overlay.height!==Math.round(h*d)){
      overlay.width=Math.round(w*d);overlay.height=Math.round(h*d)
    }
    ctx.setTransform(d,0,0,d,0,0)
    ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round'
    const scale=Math.min(w/355,h/330,1.65)
    const cover=ease(t/.21)
    ctx.fillStyle=colours[key]
    ctx.beginPath();ctx.ellipse(w/2,h/2,w*.82,h*.69*cover,0,0,2*PI);ctx.fill()
    const u=clamp((t-.10)/.87)
    ctx.globalAlpha=ease(t/.21)
    const floor=h/2+scale*52
    group(w/2,floor,0,scale,()=>{
      const span=w/scale
      if(key!=='home')path([-span/2,0,span/2,0],ink,2)
      ;({games,apps,work,home})[key](u,span)
      if(key==='home')path([-span/2,0,span/2,0],paper,2)
    })
    ctx.globalAlpha=1
  }
  function clear(){
    cancelAnimationFrame(frame);clearTimeout(backup)
    overlay?.remove();overlay=null
  }
  function current(){
    if(location.pathname!=='/')return
    const work=location.hash==='#about'
    for(const a of document.querySelectorAll('nav a')){
      if(a.pathname==='/'&&!!a.hash===work)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
  }
  function reveal(){
    if(overlay)overlay.animate([{opacity:1},{opacity:0}],{duration:210,fill:'forwards'}).finished.then(clear,clear)
  }
  function navigate(url,key){
    if(url.pathname===location.pathname){
      history.pushState(null,'',url.pathname+url.hash)
      current()
      const dest=document.querySelector(url.hash||'main')
      dest.focus({preventScroll:true})
      if(url.hash)dest.scrollIntoView({behavior:'instant'})
      else scrollTo({top:0,behavior:'instant'})
      reveal()
    }else{
      try{sessionStorage.setItem('hiuwo.arrival',JSON.stringify([key,Date.now(),url.pathname+url.hash]))}catch{}
      location.assign(url.href)
      backup=setTimeout(clear,3000)
    }
  }
  addEventListener('pagehide',clear)
  addEventListener('hashchange',current)
  addEventListener('popstate',()=>{clear();current()})
  current()
  try{
    const [key,stamp,to]=JSON.parse(sessionStorage.getItem('hiuwo.arrival')||'[]')
    sessionStorage.removeItem('hiuwo.arrival')
    if(!paused&&Date.now()-stamp<6000&&to===location.pathname+location.hash){
      overlay=document.createElement('canvas');overlay.className='passage';overlay.setAttribute('aria-hidden','true')
      ctx=overlay.getContext('2d');paint(key,1);document.body.append(overlay)
      if(location.hash==='#about')document.querySelector('#about').scrollIntoView({behavior:'instant'})
      reveal()
    }
  }catch{}
  document.addEventListener('click',e=>{
    const a=e.target.closest('nav a,.hero a[href="#about"],.tiles a')
    if(!a||paused||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin)return
    const url=new URL(a.href)
    const key={'/':'home','/#about':'work','/games/':'games','/apps/':'apps'}[url.pathname+url.hash]
    if(!key||overlay)return
    if(url.pathname===location.pathname&&url.hash===location.hash&&!scrollY)return
    overlay=document.createElement('canvas')
    ctx=overlay.getContext('2d')
    if(!ctx){overlay=null;return}
    e.preventDefault()
    overlay.className='passage';overlay.setAttribute('aria-hidden','true');document.body.append(overlay)
    const start=performance.now(),duration=key==='home'?730:key==='games'?990:1120
    let done=false
    function finish(){
      if(done||!overlay)return
      done=true;clearTimeout(backup);cancelAnimationFrame(frame);navigate(url,key)
    }
    function tick(now){
      const t=clamp((now-start)/duration)
      paint(key,t)
      if(t>=1)finish()
      else frame=requestAnimationFrame(tick)
    }
    backup=setTimeout(finish,duration+180)
    frame=requestAnimationFrame(tick)
  })
})()
