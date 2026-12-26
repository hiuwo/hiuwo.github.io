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
  function catFace(blink=1,gaze=1){
    path([-28,10,-28,-35,-11,-22,11,-22,28,-35,28,10])
    circle(0,2,28)
    for(const side of [-1,1]){
      group(12*side,-3,0,1,()=>{
        ctx.scale(1,blink);circle(0,0,9,paper);circle(4*gaze,0,4)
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
    // Four mirrored pairs, each with a separate curl and phase.
    ctx.save()
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1)
      const wave=5*sin(t+side)
      function arm(x,y,a,b,c,d,e,f,g,h,i,j,k,l){
        ctx.beginPath();ctx.moveTo(x,y)
        ctx.bezierCurveTo(a,b,c,d,e,f)
        ctx.bezierCurveTo(g,h,i,j,k,l)
        ctx.lineWidth=10;ctx.strokeStyle=red;ctx.stroke()
      }
      arm(24,-42,55,-20,76,-31,76,-48+wave,76,-65+wave,57,-61+wave,64,-48+wave)
      arm(20,-36,44,-13,57,-10,75,-20-wave,86,-25-wave,94,-18-wave,90,-12-wave)
      arm(13,-32,27,-3,43,-3,54,-7,64,-11,65,-3,67,-1)
      arm(5,-31,5,-8,17,0,24,-4,30,-7,22,-15,20,-10)
      for(const [x,y] of [[53,-31],[61,-32],[69,-36],[44,-17],[51,-16],[36,-8]])circle(x,y,1.8,'#ffc797')
      ctx.restore()
    }
    ctx.fillStyle=red;ctx.beginPath();ctx.ellipse(0,-66,43,46,0,0,PI*2);ctx.fill()
    for(const d of [-1,1]){
      circle(d*16,-64,13,paper);circle(d*16+3*sin(t*.5),-61,6)
      circle(d*16+3*sin(t*.5)-2,-63,1.7,paper)
    }
    ctx.beginPath();ctx.arc(0,-47,5,.15,PI-.15);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()
    ctx.restore()
  }
  function games(t){
    const prep=ease((t-.02)/.23),leap=clamp((t-.30)/.43)
    const air=4*leap*(1-leap),land=ease((t-.73)/.12)
    const x=-78+141*leap, crouch=prep*(1-air)*(1-land)
    const q=sin(PI*t*17)
    group(x,-29+9*crouch-81*air,-.23*sin(2*PI*leap),1,()=>{
      ctx.beginPath();ctx.moveTo(-27,0)
      ctx.bezierCurveTo(-76,9,-53,-53,-83,-40+12*q*(1-leap))
      ctx.lineWidth=10;ctx.strokeStyle=ink;ctx.stroke()
      for(const side of [-1,1]){
        const bottom=24-9*crouch
        path([-24,0,-30+side*8-18*air,bottom-20*air,-23+side*8-34*air,bottom-20*air],ink,10)
        path([25,0,31+side*7+30*air,bottom-9*air,43+side*7+37*air,bottom-9*air],ink,10)
      }
      ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(-2,0,43+5*air,19,0,0,PI*2);ctx.fill()
      circle(-28,-4-6*crouch+q*2*crouch,20)
      group(32-22*land,-15+10*crouch-9*land,-.14*land,.86,()=>{
        catFace(1-.55*crouch,1-2*land)
      })
    })
    const dodge=ease((t-.35)/.34),hop=Math.abs(sin(PI*4*dodge))
    group(100-196*dodge,-2-5*hop,.08*sin(2*PI*dodge),1,()=>{
      ctx.scale(-1,1)
      mouse(29*t)
    })
    if(t>.78)group(110,-83,0,ease((t-.78)/.09),()=>{
      path([0,0,4,-18],red,6);circle(-2,10,3,red)
    })
  }
  function apps(t){
    const s=clamp((t-.04)/.40),jump=4*s*(1-s)
    group(-118+86*s,-35-96*jump,2*PI*ease(s),1,()=>{
      circle(0,-26,10)
      path([0,-13,0,9],ink,11)
      for(const d of [-1,1]){
        path([0,-10,d*19,-18+15*jump,d*26,-36+43*jump],ink,7)
        path([0,8,d*(6+10*jump),21-23*jump,d*12,32-19*jump],ink,8)
      }
    })
    group(86,-3,0,.78,()=>octopus(7*t))
    const lift=ease((t-.55)/.16)
    if(lift>0)group(86,-86-46*lift,-.09,lift,()=>{
      path([0,6,0,48],ink,6)
      ctx.fillStyle=blue;ctx.fillRect(-32,-24,64,48)
      ctx.textAlign='center';ctx.font='bold 38px Arial';ctx.fillStyle=paper;ctx.fillText('10',0,14)
    })
  }
  function work(t){
    const q=PI*t*4
    group(-74,-40-2*sin(q),0,.97,()=>octopus(q))
    group(-74,-55,.06*sin(q),.7,()=>{
      path([-42,-16,0,-8,42,-16,42,12,0,21,-42,12],blue)
      path([0,-7,0,17],paper,2)
      for(const d of [-1,1])for(let i=0;i<3;i++)path([d*8,-1+i*5,d*32,-6+i*5],paper,1.6)
    })
    group(115,-35,0,1,()=>{ctx.scale(-1,1);mouse(q)})
    for(const [x,scale,col] of [[33,1.15,green],[70,.82,yellow]]){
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
    const skin='#f3ad7d',shade='#c87554',hair='#19191b',vest='#142e91'
    const lean=ease((t-.10)/.42), bump=sin(PI*clamp((t-.46)/.30))
    const close=ease((t-.36)/.12),smile=ease((t-.16)/.36)
    function shape(d,col,stroke=0){
      const line=new Path2D(d)
      if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=col;ctx.stroke(line)}
      else{ctx.fillStyle=col;ctx.fill(line)}
    }
    function oval(x,y,rx,ry,col){
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fillStyle=col;ctx.fill()
    }
    group(0,-52,0,.96+.04*lean,()=>{
      circle(0,0,131,yellow)
      ctx.save()
      ctx.beginPath();ctx.arc(0,0,131,0,PI*2);ctx.clip()
      // Blue running vest, broad shoulders and silver chain.
      shape('M-139 147L-126 55Q-124 27 -76 12L-73 -20H-19L-20 12Q19 20 38 47L58 148Z',skin)
      shape('M-76 10Q-62 32 -21 24L-18 -8L-74 -22Z',shade)
      shape('M-114 146Q-89 61 -104 24L-83 14C-73 75 -16 87 -12 15L8 24Q-4 71 33 103L44 150Z',vest)
      shape('M-76 18Q-49 54 -17 19','#fff1cf',1.5)
      path([-48,37,-47,43],paper,2.5)
      // Three-quarter portrait. Looking towards the cat before the nudge.
      group(-55+13*lean+2*bump,-35+7*lean+3*bump,.04+.22*lean,1.02,()=>{
        oval(-43,1,11,15,skin);oval(-44,2,6,9,shade)
        shape('M-44 -11Q-45 -54 -5 -56Q37 -57 43 -26L44 6Q45 36 25 48Q14 57 -7 50Q-40 43 -42 16Z',skin)
        shape('M-44 -1L-46 -28L-30 -37L-34 -6L-36 14L-40 10Z','#654541')
        shape('M-46 -8Q-53 -27 -46 -41L-49 -46L-42 -45L-43 -54L-35 -51L-32 -60L-27 -57L-21 -65L-16 -61L-11 -68L-5 -62L2 -69L6 -63L15 -67L16 -62L27 -64L25 -59L40 -61L35 -55L52 -54L46 -49L55 -46L45 -43L47 -37L43 -23Q34 -45 13 -45Q-16 -47 -28 -33L-36 -13Z',hair)
        // Faded sides, brows and almond-shaped eyes.
        shape('M-38 -18L-39 -6M-41 -21L-42 -11M-35 -22L-35 -15','#43302b',1.5)
        shape('M-27 -14Q-14 -23 2 -16L3 -12Q-12 -16 -27 -11ZM18 -16Q30 -22 40 -15L40 -12Q31 -16 18 -12Z',hair)
        for(const [x,w] of [[-11,1],[30,.83]]){
          group(x,-4,0,w,()=>{
            if(close<.98)group(0,1,0,1,()=>{
              ctx.scale(1,1-close)
              shape('M-11 0Q-1 -7 11 0Q0 6 -11 0',paper)
              circle(3,0,3.6,hair);circle(4,-1,1,paper)
            })
            shape('M-11 1Q0 '+(-6+15*close)+' 11 0',hair,2.6)
          })
        }
        shape('M12 -4Q13 3 18 9L16 11Q12 13 7 11',shade,2.1)
        shape('M5 12Q11 10 13 13',hair,1.4)
        oval(-19,11,8,3.8,'#ef946c')
        // Short boxed beard, moustache and the smile between them.
        shape('M-39 1Q-34 24 -16 29Q-9 32 -4 32Q3 29 7 33Q17 38 29 30Q41 22 44 7L43 24Q39 44 24 53Q12 61 -10 53Q-34 44 -40 22Z','#302422')
        shape('M-36 28Q-19 46 2 45Q31 54 42 23Q39 44 23 55Q9 62 -9 54Q-32 44 -36 28Z',hair)
        shape('M-13 27Q-6 14 8 16L11 18L14 16Q30 14 34 26Q22 21 12 22Q-1 20 -13 27Z','#352422')
        shape('M-5 25Q10 '+(28+7*smile)+' 28 24','#733c35',2.6)
        if(smile>.5)shape('M0 27Q13 29 24 26Q14 34 0 27',paper)
      })
      const x=65-11*lean-3*bump,y=25-40*lean-4*bump
      path([5,51,x+39,y+64,x+32,y+20],shade,32)
      group(x,y,-.055-.15*lean,1,()=>{
        // Use the same arch, pointed ears, oval eyes, nose and whiskers as Home.
        group(0,0,0,.37,()=>{
          ctx.translate(-194,-246)
          shape('M74 450V131Q74 118 85 127L151 183Q194 173 237 183L303 127Q314 118 314 131V450Q194 538 74 450Z',ink)
          for(const eye of [145,243]){
            if(close<.98){
              oval(eye,246,39,44*(1-close),paper)
              oval(eye-12,244,17,27*(1-close),ink)
            }
            if(close>.5)shape('M'+(eye-26)+' 247q26 28 52 0',paper,8)
          }
          path([181,294,207,294,194,308],pink)
          shape('M120 300l-85-14m85 28-85 12m233-26 85-14m-85 28 85 12',paper,4)
          if(smile>.5)shape('M194 308q-16 24 -32 5M194 308q16 24 32 5',paper,5)
        })
      })
      const hand=x+12,armY=y+66
      shape('M-111 58Q-108 109 -60 96L'+hand+' '+armY,skin,36)
      path([hand-2,armY,hand+14,armY-7],skin,24)
      for(const dx of [-17,14]){
        path([x+dx,y+40,x+dx,armY+4],ink,19)
        path([x+dx-4,armY+4,x+dx-4,armY+9],'#514858',1.6)
        path([x+dx+2,armY+4,x+dx+2,armY+9],'#514858',1.6)
      }
      ctx.restore()
      const pop=clamp((t-.45)/.22)
      if(pop>0)group(14,-87-21*ease(pop),.12,ease(pop)+.18*sin(PI*pop),()=>{
        shape('M0 16C-35 -4 -15 -27 0 -12C15 -27 35 -4 0 16',red)
      })
    })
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
    ctx.globalAlpha=1
    const floor=h/2+scale*52
    group(w/2,floor,0,scale*ease(t/.20),()=>{
      const span=w/scale
      if(key!=='home')path([-span/2,0,span/2,0],ink,2)
      ;({games,apps,work,home})[key](u,span)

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
      if(url.hash!==location.hash)history.pushState(null,'',url.pathname+url.hash)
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
    if(key==='work'&&url.pathname===location.pathname&&url.hash===location.hash&&!scrollY)return
    overlay=document.createElement('canvas')
    ctx=overlay.getContext('2d')
    if(!ctx){overlay=null;return}
    e.preventDefault()
    overlay.className='passage';overlay.setAttribute('aria-hidden','true');document.body.append(overlay)
    const start=performance.now(),duration=key==='home'?1660:key==='games'?2350:key==='apps'?2080:1430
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
