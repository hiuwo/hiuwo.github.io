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
    document.getElementById("trace").style.strokeDashoffset=phase*32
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
      play('#trace',{strokeDashoffset:[165,0,-165],stroke:['#161615','#304fff','#161615']},1000)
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
// A short, one-button timing challenge with a synthesised drum hit.
const beat=$('#beat')
if(beat){
  const cue=$('#cue'),mute=$('#mute')
  const times=Array.from({length:16},(_,i)=>1600+i*600)
  let audio,begin,hits,frame,active=false,flash=-Infinity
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
  const canvas=beat.querySelector('canvas'),singer=beat.querySelector('svg')
  const colours=['#304fff','#ff623e','#161615','#b6a2fa','#21ab6c','#ffb6d5']
  let audience=2
  function stage(now){
    const {w,h,c}=surface(canvas), t=active?now-begin:0
    const size=Math.min(1,w/780+.37)
    const gap=28*size, right=w-13*size
    const rowWidth=gap*6
    const start=singer.clientWidth+20, stop=w-rowWidth-7
    const y=h-16
    const pulse=active&&!paused?Math.max(0,1-Math.abs(((t+1700)%600)-300)/200):0
    $('#mouth').setAttribute('ry',active?8+pulse*11:14)
    $('#notes').setAttribute('transform','translate(0 '+(-pulse*10)+')')
    for(let i=audience-1;i>=0;i--){
      const row=Math.floor(i/6),col=i%6
      const x=right-(col+row*.18)*gap
      const arrival=active&&!paused&&i===audience-1?Math.max(0,1-(t-flash)/340):0
      const top=h-size*(24+row*17+4*(i%3)+pulse*(i%2?5:3))+arrival*28
      c.save()
      c.translate(x,top);c.scale(size,size)
      const colour=colours[(i+row*2)%6]
      c.fillStyle=colour
      c.beginPath();c.arc(0,10,12,Math.PI,2*Math.PI);c.lineTo(12,90);c.lineTo(-12,90);c.fill()
      ball(c,-1,-10,8,'#161615')
      if(i%3===1)ball(c,5,-17,4,'#161615')
      if(i%3===2)ball(c,-1,-12,8,colour)
      ball(c,-5,-10,1.6,'#faf8ef')
      if(i%2&&pulse>.3){
        c.strokeStyle=colour;c.lineCap='round';c.lineWidth=4
        c.beginPath();c.moveTo(-7,6);c.lineTo(-14,-9*pulse);c.stroke()
      }
      c.restore()
    }
    function note(x,y,colour){
      ball(c,x,y,5,colour)
      c.fillStyle=colour;c.fillRect(x+3,y-15,2,15);c.fillRect(x+4,y-15,6,3)
    }
    if(!active){
      note(start+3,h-18,'#304fff')
      note(start+25,h-30,'#ff623e')
      return
    }
    if(t>11100)return end(audience+' listeners · Play again')
    c.strokeStyle=t-flash<160?'#ff623e':'#161615';c.lineWidth=2.5
    c.beginPath();c.arc(start,y,12,0,Math.PI*2);c.stroke()
    times.forEach((at,i)=>{
      const x=start+(at-t)*(stop-start)/1400
      if(!hits.has(i)&&x>start-15&&x<stop)note(x,y,i%4?'#304fff':'#ff623e')
    })
    frame=requestAnimationFrame(stage)
  }
  function end(message){
    active=false;cancelAnimationFrame(frame)
    cue.textContent=message
    beat.className='result'
    beat.setAttribute('aria-label',message)
    mute.hidden=true
    stage(performance.now())
  }
  function tap(){
    drum()
    if(!active){
      active=true;hits=new Set();audience=2;begin=performance.now();flash=-Infinity
      beat.className='live';mute.hidden=false
      beat.setAttribute('aria-label','Tap when the note reaches the ring')
      cue.textContent='Tap on the ring'
      frame=requestAnimationFrame(stage)
      return
    }
    const t=performance.now()-begin
    const i=times.findIndex((at,k)=>!hits.has(k)&&Math.abs(at-t)<=155)
    if(i<0){cue.textContent='Tap on the ring';return}
    hits.add(i);audience++;flash=t
    cue.textContent=audience+' listeners'
  }
  beat.onclick=tap
  beat.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)tap()}
  }
  new ResizeObserver(()=>{if(!active)stage(performance.now())}).observe(beat)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)end('Tap to restart')})
}
