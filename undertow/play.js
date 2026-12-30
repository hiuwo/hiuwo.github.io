'use strict'
const $=id=>document.getElementById(id),uiBox=$('ui'),hudBox=$('hud'),key='undertow7183',rooms=['Lift lobby','Research corridor','Surgery','Behaviour optics','Wet laboratory','Aquatics','Human recording'],keys={},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=(a,b)=>Math.atan2(b.x-a.x,b.y-a.y)
let g,p,now=0,last=0,mode='title',focus=0,choices=[],goal=null,ac,audio=false,flash=0,hit=0,cool=0,step=0,move=null,lock=0,aim=0,saveMem,change=0
function setup(){g={r:0,p:{x:.1,y:2,a:1.6},hp:5,cells:5,aid:1,f:{},notes:[],foes:{},team:[]};p=g.p;goal=null;move=null;hit=cool=aim=flash=change=step=0}
function proj(x,y,z){
 let [b,u,v,w]=stages[g.r][1],d=b[2]+x*u[2]+y*v[2]+z*w[2]
 return [(b[0]+x*u[0]+y*v[0]+z*w[0])/d,(b[1]+x*u[1]+y*v[1]+z*w[1])/d,d]
}
function tone(h=270,t=.09,end=120,vol=.04,type='sine'){
 if(!audio||!ac)return
 let o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime;o.type=type;o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(end,s+t);v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(v);v.connect(ac.destination);o.start();o.stop(s+t)
}
function sound(){try{ac=ac||new AudioContext();ac.resume();audio=!audio;tone()}catch{audio=false}}
function show(kind,body,buttons,cls=''){
 mode=kind;move=goal=null;hudBox.hidden=true;focus=0;choices=buttons;lock=performance.now()+140
 uiBox.innerHTML='<section class="'+cls+'">'+body+'<nav>'+buttons.map(([t],i)=>'<button class="'+(i?'':'pick')+'">'+t+'</button>').join('')+'</nav></section>'
 uiBox.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>select(i))
}
function select(i){if(performance.now()<lock||!choices[i])return;tone(360,.1,590);choices[i][1]()}
function play(){mode='play';uiBox.innerHTML='';hudBox.hidden=false;goal=null;move=null;lock=performance.now()+100;for(let k in keys)delete keys[k];hud()}
function saved(){try{return localStorage.getItem(key)||saveMem}catch{return saveMem}}
function save(){saveMem=JSON.stringify(g);try{localStorage.setItem(key,saveMem);return true}catch{return false}}
function load(){setup();g=JSON.parse(saved());p=g.p;play()}
function title(){
 setup();g.r=5;show('title','<h1>RESOLUTION</h1><div class="tag">Undertow</div><small>Pok Fu Lam &nbsp; / &nbsp; Hong Kong &nbsp; • &nbsp; 02.17</small>',[['New game',intro],...(saved()?[['Continue',load]]:[]),['Controls',()=>controls(title)],['Sound  '+(audio?'· On':'· Off'),()=>{sound();title()}]],'title')
}
function say(who,text,next=play,options){show('story','<div class="tag">'+who+'</div><p>'+text+'</p>',options||[['Continue  ›',next]],'story')}
function sequence(lines,done=play){let i=0;function more(){if(i>=lines.length)return done();let a=lines[i++];say(a[0],a[1],more)}more()}
function controls(back){show('case','<h2>Controls</h2><p>Tap a door, person or sparkle to walk over and investigate. Drag to move freely. On a keyboard use WASD or arrows, Shift to run and Space to act.</p><p>Tap an attacker or press F to fire the camera flash. A flash buys time to slip past. If the battery runs out, the capacitor takes longer to recharge.</p><p>Case / Esc opens supplies, notes and saves. Use arrows and Enter for choices. Landscape gives the widest view.</p>',[['Back',back]])}
function intro(){setup();sequence([
 ['02.17  /  Lift lobby','I wake up with my shoulder against the lift doors. Someone’s been hammering the call button hard enough to split a nail. There’s blood on my thumb.'],
 ['Dr Kei Lau  /  Behaviour researcher','The last thing I remember is setting up a choice test. A deep-water survey brought us an octopus none of us could identify. We’ve spent six nights trying to work out how it opens its tank.'],
 ['Field camera  /  Last photograph','The photo shows Jin dragging a cupboard across the surgery door. In the reflection I can see myself taking the picture. Why didn’t I help him?']
],()=>controls(play))}
function objective(){let f=g.f;return f.cured?'Return to the lobby lift':f.cover&&g.team.length===3?'Use the chair in Neural':f.cover?'Find your team or take the lift':f.access?'Reach Aquatics via Wet Lab':f.photo?'Check the optics console':'Investigate Surgery'}
function hud(){
 $('loc').innerHTML=rooms[g.r]+'<br><small>'+objective()+'</small>'
 $('stat').innerHTML='<span class="'+(g.hp<3?'red':'')+'">'+('◆'.repeat(g.hp)+'◇'.repeat(5-g.hp))+'</span><br>Flash '+g.cells+' · Crew '+g.team.length+'/3'
}
function menuPage(){
 show('case','<small>Field case &nbsp; / &nbsp; '+rooms[g.r]+'</small><h2>'+objective()+'</h2><p>Flash cells '+g.cells+' &nbsp; · &nbsp; Health '+g.hp+'/5<br>Safe at the lift &nbsp; <b>'+(g.team.join(', ')||'Nobody yet')+'</b></p>',[['Resume',play],['Dressing × '+g.aid,()=>{if(g.aid&&g.hp<5){g.aid--;g.hp=Math.min(5,g.hp+3);play()}else say('First aid',g.hp==5?'No injuries to dress.':'The pouch is empty.',menuPage)}],['Floor guide & evidence',files],['Save',()=>say('Field case',save()?'Progress saved.':'Saved for this session only.',menuPage)],...(saved()?[['Load',()=>confirmBox('Load your last save?',load,menuPage)]]:[]),['Controls',()=>controls(menuPage)],['Sound · '+(audio?'On':'Off'),()=>{sound();menuPage()}],['Title screen',()=>confirmBox('Leave this game? Unsaved progress will be lost.',title,menuPage)]])
}
function confirmBox(q,yes,no){say('Confirm',q,null,[['Cancel',no],['Proceed',yes]])}
function files(){show('case','<small>Floor guide</small><p>Lobby → Research corridor<br>West · Optics &nbsp; / &nbsp; East · Surgery<br>North · Wet Lab → Aquatics<br>Wet Lab east · Human recording</p><hr><small>Evidence</small><p>'+g.notes.join('</p><p>')+'</p><p>'+(g.f.cut?'Tool roll · cutters':'')+'</p>',[['Close',menuPage]])}
function note(t){if(!g.notes.includes(t))g.notes.push(t)}
function rescue(name,lines){sequence(lines,()=>{if(!g.team.includes(name))g.team.push(name);say('Escorted to the lift',name+' is safe outside the affected wing. '+g.team.length+' of 3 accounted for.')})}
function team(name){return g.team.includes(name)}
function jin(){
 if(g.f.cut)return rescue('Jin',[['Jin','Cut the strap at the buckle. Easy … that’s it. I can feel my foot again.'],['Jin  /  Clinician','Kei, you keep reaching for my water bottle. You did that in the human recording trial, too. We have a clean baseline from before the haul. If you get the others out, I’ll supervise the stimulation session.']])
 g.f.photo=true;note('Jin saw the animal pull the striped tab, then the white one, then the black. Review the trial in Optics.')
 sequence([['Jin','My ankle’s caught in a ratchet strap. I tried to stop a porter getting in. He went straight through the observation window. Didn’t even look at me.'],['Kei','I’ll get the cutters from Wet Lab. Do you have access?'],['Jin','Mara locked the wet wing from Optics. She’ll need the trial order to get back into the console. Striped tab first, then white, then black. I watched it do that nine times.']])
}
function optics(){
 if(!g.f.photo)return say('Trial console','Resume interrupted trial. Enter the order the animal pulled the tabs. Jin signed the observation sheet before heading to Surgery.')
 if(g.f.access)return say('Trial archive','The lock is released. Every trial ends the same way. It ignores the food and works on the lid.')
 let seq=[]
 function ask(){say('Trial replay  /  '+(seq.length+1)+' of 3',seq.join(' · ')||'Which tab did the animal pull first?',null,[...['White','Black','Striped'].map(t=>[t,()=>{seq.push(t);if(seq.length<3)return ask();if(seq.join()!='Striped,White,Black')return say('Archive','No matching trial. Jin’s observation is in your case.')
 g.f.access=true;note('Wet Lab unlocked. The attacks began when the tank lid jammed. People near the tank struck doors even when the doors were open.')
 sequence([['Video  /  01.48','The third tab snaps. The lid sticks. The octopus throws its weight against the glass. Two porters outside the tank room start pounding on the fire doors at exactly the same time.'],['Kei','They could have walked out. The doors were open.'],['Access restored','Wet Lab is unlocked. Something heavy scrapes along the corridor. A burst from my field camera might give me room to pass.']])}]),['Back',play]])}ask()
}
function mara(){
 if(!g.f.access)return say('Mara  /  Imaging','The console went down halfway through a trial. Pull up the replay on the left monitor. I need to see when this started.')
 if(!g.f.dark)return say('Mara','I know where I am until I see the tank feed. Then all I can think about is breaking the glass. Please kill the projector at the optical table.')
 rescue('Mara',[['Mara','Thank you. The closer we were to the animal, the worse it got. The porter calmed down almost as soon as we got him to the lift.'],['Mara','I can align your old Nuro-Pixos recordings with tonight’s session. We’ll need Sol to tell us which responses you actually chose.']])
}
function tank(){
 if(g.f.cover)return say('Aquatics','The inner refuge is open. A single arm curls out, feels along the edge and draws the hatch closed from inside.')
 say('Tank controls','The octopus is battering a sealed hatch. Behind it is a dark refuge connected to the tank. My hands reach for the outer release before I can stop them.',null,[['Open inner refuge',()=>{g.f.cover=true;g.foes[5]=null;note('The animal settled when it could hide. I can still feel a second intention away from the tank. Human recording has my pre-dive data.')
 sequence([['Aquatics','It darts into the refuge. The pounding stops. For the first time in an hour I can unclench my jaw.'],['Kei','And then I remember the ship’s net closing over me. I remember eight arms searching the mesh for a gap. I was on shore when they caught it.'],['Kei','Everyone else felt its panic. With me it can do more. It’s trying to leave in a body that can walk out of here. I can take the lift now, or get the whole team to Human Recording.']])}],['Release outer latch',()=>ending(0)],['Step back',play]])
}
function sol(){
 if(!g.f.cover)return say('Sol  /  Behaviour technician','Stay back! I keep trying to tear the door off. Give it somewhere to hide. The inner refuge, Kei. Use the middle tank.')
 rescue('Sol',[['Sol','I hid down here because I was afraid I’d hurt you. The feeling’s gone now. Is it gone for you?'],['Kei','No. I can still feel the net.'],['Sol','Then take me to the lift. I kept the response logs from your human study. We can check what you intended against what your hand did.']])
}
function chair(){
 if(g.f.cured)return say('Recording suite','The last choice on the screen is my own.')
 if(!g.f.cover||g.team.length<3)return say('Human recording  /  Study 12','My baseline is here. For a supervised session I need Jin in Surgery, Mara in Optics and Sol in Aquatics safe first. We also need the animal to settle.')
 sequence([['Jin','We used TMS in the retraining study. We’ve never tried anything like this. I can’t promise it’ll help.'],['Mara','I’ve lined up the human Nuro-Pixos data. Before the survey, your recording changed after Sol gave you a choice. Tonight the change starts before he even asks.'],['Sol','The animal always picks the opening. You’re free to do something else. Tell me what you want before you move.'],['Kei','I want to stay.'] ],()=>say('Retraining  /  Trial 01','Sol slides a picture of an open hatch across the table. My fingers are already stretching towards it.',null,[['Reach for the hatch',()=>say('Sol','That was its choice. Take a breath. We can try again.')],['Keep my palm flat',()=>{g.f.cured=true;for(let r in g.foes)g.foes[r]=null;sequence([['Kei','Jin starts the TMS session. We repeat the task, changing pictures, changing hands. It takes until sunrise before my hand stays still without a fight.'],['Mara','The extra response has disappeared.'],['Kei','I try to remember the net. All I can remember is reading about it in the ship’s log.']])}]]))
}
function ending(n){
 let lines=[
 ['Open water','The animal spills into the transport basin. I wheel it down to the quay and tip it over the edge. I watch my own hands fold the empty sling. Somewhere below the surface, I watch them too.'],
 ['Passage','On the morning ferry the deckhand asks what I’ll have for breakfast. “Shrimp and crab,” I tell him. I’ve never eaten shellfish. By the time I try to correct myself, my mouth is busy doing something else.'],
 ['Of my own accord','All four of us make the first ferry. Sol offers me the window seat. I take the aisle. Halfway home I change my mind and we swap seats. Such a small thing, to change your mind.']
 ][n];show('ending','<small>Ending 0'+(n+1)+' / 03 &nbsp; · &nbsp; Crew '+g.team.length+'/3</small><h2>'+lines[0]+'</h2><p>'+lines[1]+'</p><hr><small>Resolution &nbsp; / &nbsp; Undertow</small>',[['Title screen',title],...(saved()?[['Load save',load]]:[])])
}
const objs=[
 [[-2.78,2.85,'Lift',-1],[2.78,3.9,'Research',1],[-2.3,4.5,'Battery pack','battery']],
 [[-2.78,1.8,'Lobby',0],[2.78,2.55,'Surgery',2],[-2.78,5.05,'Optics',3],[.45,6.78,'Wet lab',4],[2.9,5.6,'Survey notice','survey']],
 [[-2.78,2,'Hall',1],[-.77,4.83,'Jin',jin],[2,3.21,'Dressings','aid']],
 [[2.78,2,'Hall',1],[-2,2.6,'Console',optics],[.97,4.79,'Projector', 'light'],[-.82,3.94,'Mara',mara]],
 [[-2.78,1.96,'Hall',1],[2.78,4.27,'Neural',6],[0,6.78,'Aquatics',5],[-1.96,4.11,'Cutters','cut'],[2.38,6.1,'Spare cells','spare']],
 [[-2.78,1.85,'Wet lab',4],[0,5.15,'Tank controls',tank],[-1.91,4.34,'Sol',sol]],
 [[2.78,1.96,'Wet lab',4],[0,4.81,'Recording chair',chair],[-2,3.55,'Study log','log']]
]
function targets(){return objs[g.r].map(([x,y,name,run])=>({x,y,name,run,npc:[jin,mara,sol].includes(run)})).filter(t=>!team(t.name)&&!(typeof t.run=='string'&&g.f[t.run]))}
function use(t){
 p.a=turn(p,t);goal=null;aim=0;let v=t.run
 if(typeof v=='function')return v()
 if(v===-1)return g.f.cover?confirmBox(g.f.cured?'Take the lift down to the ferry?':'Leave now? The second presence is still with you.',()=>ending(g.f.cured?2:1),play):say('Lift','I can hear people fighting down the corridor. I have to find out what happened before I leave.')
 if(typeof v=='number'){
  if(v==4&&g.r==1&&!g.f.access)return say('Wet wing sealed','The isolation lock is controlled from Optics.')
  if(v==6&&!g.f.cover)return say('Recording suite','I can’t hold my hand still long enough to turn the key. The banging in Aquatics is getting louder.')
  let [x,y]=objs[v].find(k=>k[3]===g.r);p.x=x*.63;p.y=y>6?5.48:y;p.a=y>6?Math.PI:x<0?1.57:-1.57;g.r=v;change=.54;tone(133,.39,43,.13,'triangle')
  if(g.f.access&&!g.f.cured&&!(v in g.foes)&&[1,4,5].includes(v)){
   g.foes[v]={x:v===5?.65:.1,y:v===1?2.75:4.41,a:3.14,col:v===1?'#acb2a4':v===4?'#345377':'#b8874b',stun:0}
  }
  if(v==6&&g.team.length===3&&!g.f.cured)say('Human recording','I bring the others back from the lift. Sol sets out the response cards while Jin checks the chair. Mara finds my old recording. They’re waiting for me to decide.')
  if(v==1&&g.f.access&&!g.f.met){g.f.met=true;say('Research corridor','The porter wheels round and swings at me. “Open it!” he screams. His knuckles are torn. I raise my camera.')}
  hud();return
 }
 tone(530,.19,850)
 if(v=='survey'){let t='Survey haul 7183 · Unidentified deep-sea octopus. An arm threaded through both catches of a sealed box on its first attempt. It left the bait untouched.';note(t);return say('Field report',t)}
 if(v=='log')return say('Study 12','The Nuro-Pixos recordings are from human volunteers, including me. Our team studies whether people can relearn intentional movements with the help of TMS.')
 if(v=='light'&&!g.f.access)return say('Projector','Archive in use. Finish the replay at the console first.')
 g.f[v]=true
 if(v=='light'){g.f.dark=true;return say('Projector off','The red light dies. Mara lets go of the table.')}
 if(v=='cut')return say('Cutters','A pair of safety shears. I can free Jin’s ankle now.')
 if(v=='aid'){g.aid+=2;return say('First aid','Two dressings added to your case.')}
 g.cells+=3;say('Field camera','Three fresh flash cells.')
}
const blocks=[
 [[-3,-2.01,3.92,5.12],[-3,3,5.27,7]], [[-3,-1.36,5.9,7]],
 [[1.66,3,1.37,7],[-3,-1.66,3.75,7],[-3,3,5.11,7]],
 [[-3,-1.65,1.3,7],[-3,3,4.44,7],[-2,-1.15,4.16,5]],
 [[-3,-1.66,3.24,7],[1.94,3,5.34,7]],
 [[1.73,3,1,7],[-3,3,4.91,7]],
 [[-3,-1.66,1.48,7],[1.66,3,4,7],[-3,3,4.56,7]]
]
function openAt(x,y){return Math.abs(x)<=2.53&&y>.5&&y<6.55&&!blocks[g.r].some(([a,b,c,d])=>x>a&&x<b&&y>c&&y<d)}
function walk(o,x,y){if(openAt(o.x+x,o.y))o.x+=x;if(openAt(o.x,o.y+y))o.y+=y}
function nearest(){return targets().map(t=>{let d=dist(t,p),c=Math.cos(turn(p,t)-p.a);return {...t,d,c,score:d-.45*c}}).filter(t=>t.d<1.6&&(t.c>.24||t.d<.09)).sort((a,b)=>a.score-b.score)[0]}
function action(){if(mode!='play')return;let t=nearest();if(t)use(t);else if(g.foes[g.r])fire()}
function fire(){
 if(mode!='play'||cool>0)return
 let e=g.foes[g.r];if(!e)return
 p.a=turn(p,e);goal=null;flash=.27;aim=.66;cool=g.cells?1.13:4.8;e.stun=g.cells?5.4:2.28;g.cells=Math.max(0,g.cells-1);tone(1810,.28,73,.13,'triangle');hud()
}
function point(ev){let r=scene.getBoundingClientRect();return [(ev.clientX-r.left)*1080/r.width,(ev.clientY-r.top)*810/r.height]}
scene.onpointerdown=e=>{if(mode!='play')return;scene.setPointerCapture(e.pointerId);move={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}}
scene.onpointermove=e=>{if(move&&move.id===e.pointerId){move.dx=e.clientX-move.x;move.dy=move.y-e.clientY;if(Math.hypot(move.dx,move.dy)>7){move.drag=true;goal=null}}}
scene.onpointercancel=()=>move=null
scene.onpointerup=e=>{
 if(!move||move.id!==e.pointerId)return
 let tap=!move.drag;move=null;if(!tap||mode!='play')return
 let [x,y]=point(e),foe=g.foes[g.r],best=1,chosen
 for(let t of [...targets(),...(foe?[foe]:[])]){
  let [u,v,d]=proj(t.x,t.y,1.03),q=Math.hypot((u-x)/(typeof t.run=='number'?79:53),(v-y)/(t.npc||t===foe||typeof t.run=='number'?111:62))
  if(q<best){best=q;chosen=t}
 }
 if(chosen===foe&&foe)return fire()
 if(chosen){goal=chosen;return}
 action()
}
$('act').onclick=action;$('shot').onclick=fire;$('menu').onclick=menuPage
window.onkeydown=e=>{
 let k=e.key.toLowerCase();if([' ','enter','arrowdown','arrowup','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(mode==='play'){
  keys[k]=true;if(k==='escape'||k==='i')menuPage();if(k===' '||k==='e'||k==='enter')action();if(k==='f')fire()
 }else if(k==='enter'||k===' ')select(focus)
 else if(['arrowdown','arrowright','s','arrowup','arrowleft','w'].includes(k)){
  focus=(focus+(['arrowdown','arrowright','s'].includes(k)?1:-1)+choices.length)%choices.length
  uiBox.querySelectorAll('button').forEach((b,i)=>{b.className=i===focus?'pick':'';if(i===focus)b.scrollIntoView({block:'nearest'})});tone()
 }else if(k==='escape'&&mode==='case')select(0)
}
window.onkeyup=e=>delete keys[e.key.toLowerCase()]
window.onblur=()=>{if(mode==='play')menuPage()}
function advance(dt){
 let vx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),vy=+(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),run=keys.shift
 if(move?.drag){vx=move.dx;vy=move.dy;run=Math.hypot(vx,vy)>55}
 if(vx||vy)goal=null
 if(goal){
  if(dist(goal,p)<1.08){use(goal);return}
  vx=goal.x-p.x;vy=goal.y-p.y;run=true
  if(Math.abs(p.x)>1.63&&Math.abs(vy)>.84&&!openAt(p.x,p.y+Math.sign(vy)*.11)){vx=-p.x;vy=0}
  if(Math.abs(vx)>.05&&!openAt(p.x+Math.sign(vx)*.04,p.y)&&Math.abs(vy)>.2)vx=0
  if(Math.abs(vy)>.05&&!openAt(p.x,p.y+Math.sign(vy)*.04)&&Math.abs(vx)>.2)vy=0
 }
 let mag=Math.hypot(vx,vy);if(mag>.01){
  let speed=run?3.45:1.94,delta=Math.atan2(vx,vy)-p.a;aim=0
  p.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*19)
  let before=Math.floor(step/Math.PI);step+=speed*dt*4.3;if(Math.floor(step/Math.PI)!=before)tone(89,.11,34,.047)
  walk(p,vx/mag*speed*dt,vy/mag*speed*dt)
 }else step=0
 if(g.foes[g.r])g.foes[g.r].stun=Math.max(0,g.foes[g.r].stun-dt)
 cool=Math.max(0,cool-dt);hit=Math.max(0,hit-dt);aim=Math.max(0,aim-dt)
 let e=g.foes[g.r]
 if(e&&!e.stun){
  e.a=turn(e,p);if(dist(e,p)>.59){let speed=g.r===4?1.24:.93;walk(e,Math.sin(e.a)*dt*speed,Math.cos(e.a)*dt*speed)}
  else if(!hit){hit=1.58;g.hp--;tone(108,.48,27,.19,'sawtooth');hud();e.stun=.95
   if(g.hp<=0){show('dead','<small>Lost contact</small><h2>The last thing I feel is the net.</h2>',[...(saved()?[['Load save',load]]:[]),['Retry room',()=>{g.hp=5;e.stun=4;play()}],['Title',title]]);return}
  }
 }
 let t=nearest();$('hint').hidden=!t;$('hint').textContent=t?.name||'';$('shot').textContent=cool>0?cool.toFixed(1):'FLASH'
}
function draw(){
 let img=images[g.r===3&&g.f.dark?7:g.r];if(!img.naturalWidth)return
 ctx.drawImage(img,0,0,1080,810)
 if(mode==='title'||mode==='ending'){
  ctx.drawImage(img,175,117,594,445,0,0,1080,810);return
 }

 let people=[p],e=g.foes[g.r];if(e)people.push(e)
 if(g.r===6&&g.team.length===3){
  for(let [x,y,col] of [[-1.23,4.27,'#ceb9a1'],[1.13,4.14,'#9982a3'],[1.5,2.77,'#5477a3']])people.push({x,y,col,a:turn({x,y},p)})
 }
 for(let t of targets()){
  if(t.npc){people.push({...t,seated:t.name==='Jin',a:turn(t,p),col:({Jin:'#ceb9a1',Mara:'#9982a3',Sol:'#5477a3'})[t.name]});continue}
  if(typeof t.run==='number')continue
  let [x,y]=proj(t.x,t.y,1.03);ctx.save();ctx.translate(x,y);ctx.globalAlpha=.69+.31*Math.sin(now*3+t.x);ctx.shadowBlur=14;ctx.shadowColor='#fff';ctx.fillStyle='#fffada';ctx.beginPath()
  for(let j=0;j<8;j++){let r=j%2?2.7:12;ctx.lineTo(Math.sin(j*.7854)*r,Math.cos(j*.7854)*r)}ctx.fill();ctx.restore()
 }
 for(let o of people.sort((a,b)=>b.y-a.y)){
  actor(o,o===p?step:o===e&&!e.stun?now*5:0,o===p&&aim>0,o===e)
  if(o===e&&e.stun){let [x,y]=proj(o.x,o.y,1.93);ctx.fillStyle='#f5c48c';ctx.fillRect(x-20,y,40*e.stun/5.4,4)}
 }
 if(flash>0||hit>1.19||change>0){ctx.fillStyle=flash>0?'rgba(230,252,255,'+flash*3+')':change>0?'rgba(0,0,0,'+change*1.85+')':'rgba(165,18,12,'+(hit-1.19)+')';ctx.fillRect(0,0,1080,810)}
}
function tick(t){now=t/1000;let dt=Math.min(.045,now-last);last=now;flash=Math.max(0,flash-dt);change=Math.max(0,change-dt);if(mode==='play'&&change<=.18)advance(dt);draw();requestAnimationFrame(tick)}
title();requestAnimationFrame(tick)
