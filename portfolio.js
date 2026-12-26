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
  const quaver=300, lead=1650, length=lead+melody.length*6*quaver
  const score=[], times=[]
  for(const [part,voice] of [[melody,true],[lower,false]]){
    part.forEach((bar,m)=>{
      for(let j=0;j<6;j++){
        if(bar[j]==='-'||bar[j]===',')continue
        const at=lead+(m*6+j)*quaver
        let k=j+1
        while(k<6&&'-,'.includes(bar[k]))k++
        const midi=pitch[bar[j]]-(voice?0:12)-(bar[j+1]===','?12:0)
        score.push({at,midi,duration:(k-j)*quaver,voice})
        if(voice)times.push(at)
      }
    })
  }
  score.push({at:lead,midi:59,duration:1200},{at:lead,midi:62,duration:1200})
  score.sort((a,b)=>a.at-b.at)
  let audio,master,voiceWave,keysWave,begin,hits,frame,active=false,flash=-Infinity,
      miss=-Infinity,scheduled,timer,origin
  function clock(){
    return master?(audio.currentTime-origin)*1000:performance.now()-begin
  }
  function noteSound(n){
    const at=origin+n.at/1000, dur=n.duration/1000
    if(at<audio.currentTime-.05)return
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.setPeriodicWave(n.voice?voiceWave:keysWave)
    osc.frequency.value=440*2**((n.midi-69)/12)
    const peak=n.voice ? .17:.105
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(peak,at+(n.voice ? .033:.012))
    env.gain.exponentialRampToValueAtTime(peak*(n.voice ? .79:.22),at+dur*.84)
    env.gain.linearRampToValueAtTime(0,at+dur*.99)
    if(n.voice&&dur>.4){
      const vibrato=audio.createOscillator(),depth=audio.createGain()
      vibrato.frequency.value=5.4
      depth.gain.setValueAtTime(0,at)
      depth.gain.linearRampToValueAtTime(16,at+.35)
      vibrato.connect(depth).connect(osc.detune)
      vibrato.start(at);vibrato.stop(at+dur)
    }
    osc.connect(env).connect(master)
    osc.start(at);osc.stop(at+dur)
  }
  function startMusic(){
    begin=performance.now()
    if(!window.AudioContext)return
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
    const wave=terms=>audio.createPeriodicWave(new Float32Array(terms.length),new Float32Array(terms))
    voiceWave??=wave([0,1,.46,.17,.085,.07,.04,.02])
    keysWave??=wave([0,1,.28,.12,.08,.02])
    master=audio.createGain()
    master.gain.value=mute.getAttribute('aria-pressed')==='true'?0:1
    master.connect(audio.destination)
    origin=audio.currentTime
    scheduled=0
    timer=setInterval(()=>{
      while(scheduled<score.length&&score[scheduled].at<clock()+500)noteSound(score[scheduled++])
    },80)
  }
  mute.onclick=()=>{
    const off=mute.getAttribute('aria-pressed')!=='true'
    mute.setAttribute('aria-pressed',off)
    mute.textContent=off?'Sound off':'Sound on'
    if(master)master.gain.setTargetAtTime(off?0:1,audio.currentTime,.012)
    beat.focus({preventScroll:true})
  }
  const canvas=beat.querySelector('canvas'),singer=beat.querySelector('svg')
  const colours=['#304fff','#ff623e','#161615','#b6a2fa','#21ab6c','#ffb6d5']
  let audience=2,deadline=0
  function lose(t,reason){
    miss=t
    audience=Math.max(0,audience-1)
    cue.textContent=reason+' · '+audience+(audience===1?' listener':' listeners')
  }
  function expire(t){
    while(deadline<times.length&&times[deadline]+115<t){
      if(!hits.has(deadline))lose(t,'Miss')
      deadline++
    }
  }
  function stage(now){
    const {w,h,c}=surface(canvas),t=active?clock():0
    if(active)expire(t)
    const start=singer.clientWidth+19,stop=w
    // Fixed-size seats. Pack standing listeners into the gaps once rows fill.
    const size=.82, right=w-12
    const room=right-start-Math.max(62,(w-start)*.17)
    const rows=3
    const columns=Math.max(1,Math.floor(room/23)+1)
    const capacity=columns*rows
    const y=h-16
    const pulse=active&&!paused?Math.max(0,1-Math.abs(((t-lead+2700)%600)-300)/190):0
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
        if(i>=deadline&&!hits.has(i)&&x>start-15&&x<stop)note(x,y,(at-lead)%1800?'#304fff':'#ff623e')
      })
    }
    // Paint the audience last so incoming notes really do disappear behind it.
    for(let row=rows-1;row>=0;row--){
      for(let i=audience-1;i>=0;i--){
        const seat=i%capacity
        if(seat%rows!==row)continue
        const layer=Math.floor(i/capacity)
        const col=Math.floor(seat/rows)
        const x=right-col*23-row*4-(layer*11%23)
        const arrival=active&&!paused&&i===audience-1?Math.max(0,1-(t-flash)/340):0
        const top=h-size*(21+row*19+3*((i+col)%3)+layer%3*3+pulse*(i%2?5:3))+arrival*28
        c.save()
        c.translate(x,top);c.scale(size,size)
        const colour=colours[(i+row*2+Math.floor(col/3)+layer)%6]
        c.fillStyle=colour
        c.beginPath();c.arc(0,10,12,Math.PI,2*Math.PI);c.lineTo(12,90);c.lineTo(-12,90);c.fill()
        ball(c,-1,-10,8,'#161615')
        if((i+col)%3===1)ball(c,5,-17,4,'#161615')
        if((i+col)%3===2)ball(c,-1,-12,8,colour)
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
    clearInterval(timer)
    if(master){master.disconnect();master=null}
    cue.textContent=message
    beat.className='result'
    beat.setAttribute('aria-label',message)
    mute.hidden=true;stopSong.hidden=true
    stage(performance.now())
  }
  function tap(){

    if(!active){
      active=true;deadline=0;hits=new Set();audience=2;startMusic();flash=miss=-Infinity
      beat.className='live';mute.hidden=false;stopSong.hidden=false
      beat.setAttribute('aria-label','Tap when the note reaches the ring')
      cue.textContent='Tap on the ring'
      frame=requestAnimationFrame(stage)
      return
    }
    const t=clock()
    expire(t)
    const i=times.findIndex((at,k)=>k>=deadline&&!hits.has(k)&&Math.abs(at-t)<=115)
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
