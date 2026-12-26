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
  const singer=mini.querySelectorAll('g[stroke="#304fff"] path')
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
    move('swing','rotate('+(phase*180/Math.PI+30)+')')
    move('look','translate('+(-4+5*Math.sin(phase*2))+' 0)')
    arms.forEach(([path,parts],i)=>{
      const [x,y]=parts.slice(4).map(Number)
      path.setAttribute('d',parts.slice(0,4).join(' ')+' '+(x+6*Math.sin(phase*3+i))+','+(y+10*Math.cos(phase*3+i)))
    })
    move('notes','translate(0 '+(10*Math.sin(phase*3))+')')
    document.getElementById('mouth').setAttribute('ry',10+6*Math.cos(phase*6))
    singer.forEach((path,i)=>path.style.opacity=.65+.35*Math.sin(phase*5-i))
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
