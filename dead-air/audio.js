let permission=false,bed,stormIn=8,flash=0,growlIn=5
function audio(){
 if(!permission||!sound)return
 try{
  if(!ac)ac=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  if(!bed){bed=new Audio('storm.mp3');bed.loop=true;bed.volume=.38}
  if(!document.hidden&&bed.paused)bed.play().catch(()=>{})
 }catch{}
}
function allowSound(on){
 permission=true;sound=on
 try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch{}
 if(on){audio();fx(480,810,.15,.09)}
 else{bed?.pause();ac?.suspend()}
}
function askAudio(next){
 function take(v){panel=null;allowSound(v);next()}
 menu('Play with sound?','Music, thunder and sudden sounds. You can change this in Files → Controls.',[['Sound on',()=>take(true)],['Play silently',()=>take(false)]],closePanel)
 panel.ask=true
}
function cue(which){
 if(!sound||!ac)return
 let later=(delay,...v)=>setTimeout(()=>fx(...v),delay)
 if(which==='lock'){fx(390,92,.14,.27,true);later(130,560,82,.15,.31,true)}
 if(which==='knob'){fx(1630,210,.15,.25,true);later(120,430,96,.12,.21);later(203,740,133,.19,.2,true);later(298,215,131,.53,.08)}
 if(which==='lift'){fx(902,901,.65,.12);later(190,467,96,.9,.22,true)}
 if(which==='step'||which==='run'){
  let run=which==='run',v=run?.33:.19
  fx(149+random()*29,49,.145,v);fx(run?1320:850,115,.13,v,true);later(61,700,120,.095,v*.35,true)
  if(g.room===9)later(35,3200,540,.32,.11,true)
 }
 if(which==='groan'){let a=73+random()*22;fx(a,a*.56,1.8,.13);fx(2*a,1.2*a,1.35,.056);fx(320,93,1.57,.11,true)}
 if(which==='thunder'){fx(1150,60,1.68,.46,true);later(80,116,35,3.6,.44,true);later(330,74,26,2.2,.14);later(900,135,29,3.1,.24,true)}
 if(which==='puzzle'){fx(1100,650,.13,.08);later(115,830,1250,.23,.08)}
 if(which==='back')fx(470,167,.13,.078)
 if(which==='ok')fx(420,835,.078,.063)
}
function weather(dt){
 flash=Math.max(0,flash-dt)
 if(panel||mode!=='play'||fade>0)return
 if((stormIn-=dt)<0){stormIn=12+random()*16;flash=.37;setTimeout(()=>cue('thunder'),350+random()*760)}
 if((growlIn-=dt)<0){growlIn=4+random()*6;if(g.en[g.room].some(x=>x.hp>0))cue('groan')}
}
function flood(){
 if(g.room!==9)return
 for(let j=0;j<74;j++){
  let y=-5.6+j*.15
  let l=project(-.89,y,.035),r=project(.89,y,.035)
  if(l[2]<1.4||r[2]<1.4)continue
  line(l[0],l[1],r[0],r[1],'#448db337',9)
  let x=.55*sin(j*45+time*.3),a=project(x,y,.04),b=project(x+.23+.12*sin(time*3+j),y,.04)
  line(a[0],a[1],b[0],b[1],'#beeaff55',1.2)
 }
}

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){bed?.pause();ac?.suspend()}
 else if(permission&&sound)audio()
})
