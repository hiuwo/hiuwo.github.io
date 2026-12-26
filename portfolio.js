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
