const cv=document.querySelector('canvas'),c=cv.getContext('2d'),PI=Math.PI,{sin,cos,abs,hypot,random}=Math,keys={},imgs={},paper='#efe5cd',red='#ff6854',green='#8ed6c2'
for(let id in views){let im=imgs[id]=new Image;im.src=id+'.jpg?v=1.4'}
let time=0,g,p,rev=0,mode='title',panel=null,choice=0,fade=0,cool=0,hurt=0,step=0,checkpoint,ac,sound=true
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function word(t,x,y,size=18,k=paper,align='left',font='monospace'){c.fillStyle=k;c.textAlign=align;c.font=size+'px '+font;c.fillText(t,x,y)}
function poly(q,k){c.fillStyle=k;c.beginPath();for(let [x,y] of q)c.lineTo(x,y);c.closePath();c.fill()}
function fx(h,f,d=.12,v=.09,n=false,loop=false){
 if(!ac)return
 let u=ac.createGain(),o=n?ac.createBufferSource():ac.createOscillator(),l=ac.createBiquadFilter(),t=ac.currentTime
 if(n){let a=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),b=a.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1;o.buffer=a;o.loop=loop}
 else o.type='triangle'
 let k=n?l.frequency:o.frequency;k.value=h;k.exponentialRampToValueAtTime(f,t+d)
 u.gain.value=v;if(!loop)u.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(l);l.connect(u);u.connect(ac.destination);o.start();if(!loop)o.stop(t+d)
}
function audio(){if(!ac){try{ac=new AudioContext;fx(360,360,3,.135,true,true);fx(56,56,1,.019,false,true)}catch{}}if(sound)ac?.resume()}
function project(x,y,z){
 let a=views['r'+g.room+rev],v=a.map(row=>row[0]*x+row[1]*y+row[2]*z+row[3]),k=-426.6667/v[2]
 return [320+v[0]*k,240-v[1]*k,-v[2]]
}
let cheat=false,taps=0,notice=0
function aiming(){return !!keys.j}
function boost(){if(cheat){p.hp=100}}
const names=['G/F   /   Lift lobby','G03   /   Image archive','G04   /   Security','4/F   /   East corridor','438   /   Optical imaging','436   /   Neural recording','437   /   Meeting room','4/F   /   Relay room']
const links=[[3,8,1,2],[-1,-1,-1,0],[-1,-1,0,-1],[6,0,4,5],[-1,-1,-1,3],[-1,-1,3,-1],[7,3,-1,-1],[-1,6,-1,-1]]
const objects=[
 ['phone','cell','directory','med'],
 ['roll','med','cell','film'],
 ['gate','report','med','cell'],
 ['blood','cell','call','med'],
 ['wiring','scope','cell','letter'],
 ['probe','cell','chart','med'],
 ['desk','notes','cell','med'],
 ['relay','cell','link','med']]
const objNames={phone:'Intercom',cell:'Equipment battery',med:'Dressing',directory:'Directory',roll:'Evacuation negatives',film:'Tank camera',gate:'Roll call',report:'Duty log',blood:'Wet print',call:'Lift notice',wiring:'Microscope notebook',scope:'Image splitter',letter:'Loose page',probe:'Neuropixels playback',chart:'Spike raster',desk:'Projector',notes:'Demo notes',relay:'Power transfer',link:'Tank interlock'}
const files={
 notes:'CLOSED LOOP  /  Dr Kit Lau\n\nEight watches the lab through my headset. Tonight we swap. I get her tank. She gets my walk to the pier.\n\nCollect the *image in 438* and the *recording in 436*. Match her skin to the floor on the *437 projector*.',
 call:'Emergency lift supply offline. Transfer power in the *relay room*, north of *437*. The projector releases its door when the trial ends.',
 blood:'A trail of little wet rings leads up the wall. I put my hand against them. They close around my fingers.',
 wiring:'TWO-PHOTON MOVIE   /   Motion artefact\n\nThe red reference shows the same drift as the green signal. A dark frame is zero. *Subtract the red trace from green* to see what Eight really saw.',
 letter:'Kit — She has never been to the pier. Why does she turn left at the ticket booth before it appears on your feed?',
 chart:'436   /   Channel monitor\n\n            EARLY         LATE\n  Crown     . . . . | . . . .\n  Arm       . . | . . . . . .\n  Eye       | . . . . . . . .\n\nRoute each channel by its *first spike*, from *left to right*.',
 phone:'“All staff accounted for.”\n\nThe recording clicks. I hear myself in the background asking if anyone remembered to open the tank.',
 directory:'*G03*    Image archive, west\n*G04*    Security, east\n\nResolve any missing staff at *G04*. Exit through the *south gate*.',
 roll:'G03   /   Last frames before blackout\n\n*22.11*    Kit, white coat, enters lift.\n*22.12*    Empty lift at G/F.\n*22.13*    Kit, white coat, leaves by pier.\n\nThe frame in the middle has *no reflection* in the lift mirror.',
 film:'TANK 08  /  Live feed\n\nA small octopus lies on a bed of glass beads. Its skin carries a tiny moving picture of this room. I step closer. So does the figure on its back.',
 report:'*G04*   /   Faulty camera\n\nOne frame has been copied from an empty training scene. Only the real lift has a *mirror*. Remove the false time from the *G03 negatives* to clear roll call.'}
function objective(){
 return g.escape?'Leave by the south gate in the G/F lobby.':g.key?(g.room>2?'Take the south lift in the 4/F corridor.':g.files.includes('roll')?'Clear roll call at G04 security.':'Find the G03 evacuation negatives.'):g.down?'Check the tank link, then transfer power.':g.boss?'Silence the echo in the relay room.':g.open?'Go north through 437 to the relay.':g.image&&g.trace?'Match the skin on the 437 projector.':!g.image?'Recover the floor image in 438.':'Restore Neuropixels playback in 436.'
}
function enemy(x,y,type=0){return{x,y,a:PI,hp:[3,2,14][type],type,wind:0,stun:0,walk:0}}
let elapsed=0,manual
function start(){
 taps=elapsed=0;p={x:-1.77,y:3.27,a:PI,hp:100,walk:0,sit:1,lean:.58}
 g={p,room:6,tool:0,cells:5,med:1,files:[],taken:{},vis:[6],kills:0,sec:0,used:0,en:[[],[enemy(-3,1)], [enemy(2,-2)], [enemy(0,3)], [enemy(-3,2.7),enemy(.1,-3.6)], [enemy(2,-2,1),enemy(2,3)], [], []]}
 rev=2;reset();boost();mode='intro';fx(85,32,4,.18)
}
function finishIntro(){
 reset();Object.assign(p,{y:2.42,sit:0,a:PI});delete p.lean;rev=0;mode='play';save()
 say('437   /   Meeting room','Everyone’s gone. My coat is soaking wet. The last thing I remember is putting on the headset.\n\nI need the *G/F pier gate*. The *demo notes* are in the north-east corner. The corridor is *south*.',()=>say('Field kit','Turn with A / D. Walk with W / S. Hold RUN or Shift to sprint. *Face* a glint or door and tap ACT or K.\n\nHold *AIM* or J, then tap ACT to strike. The fork counters a lunge. Tap the tool name to switch.\n\nTap the mini-map for directions. *Options* opens your notes and saves.'))
}
function intro(dt){
 let t=elapsed+=dt
 if(t>=17)return finishIntro()
 rect(0,0,640,480,'#030708')
 let sub='',label='NORTH PIER   /   22.10.48'
 if(t<5){
  for(let i=0;i<8;i++)for(let x=0;x<640;x+=2){
   let a=x+t*150-i*29,b=a%170-85
   rect(x,123+i*31+sin(a*.7)*(2+Math.exp(-b*b/62)*(14+t*t)),2,2,i===7?red:green)
  }
  word('SUBJECT 08    /    LINK '+Math.min(100,t*26|0)+'%',40,386,16,green)
  sub=t<2.6?'“Eight, tonight you get to walk in my shoes.”':'“Kit, disconnect. She’s feeding it back.”'
  if(t>=4.2&&t-dt<4.2)fx(1450,23,1.5,.42,true)
 }else if(t<9){
  if(imgs.r30.naturalWidth)c.drawImage(imgs.r30,0,0,640,480)
  rect(0,0,640,480,'rgba(0,0,0,'+Math.min(1,(t-5)*.34+.35*sin(t*32)**8)+')')
  label='4/F   /   POWER FAILURE';sub='“Evacuate to the pier. Leave the equipment.”'
  if(t-dt<5)fx(93,24,3,.39)
 }else{
  let u=Math.min(1,Math.max(0,(t-13)/1.65)),v=u*u*(3-2*u)
  p.sit=1-v;p.y=3.27-.85*v;p.lean=.57-.49*Math.min(1,(t-9)/3)+.24*sin(v*PI);p.a=PI+.19*sin(t*2)
  rev=t<15?2:0;let im=imgs['r6'+rev]
  if(im.naturalWidth)c.drawImage(im,0,0,640,480)
  drawCast([p]);rect(0,0,640,480,'rgba(0,0,0,'+Math.max(0,1-(t-9)*.65)+')')
  label='437   /   23.41.08';sub=t<12?'[ Eight knocks from inside the wall. ]':t<15?'“Hello? Is anyone still here?”':'The projector is still running.'
  if(t<12&&Math.floor((t-9)*2.7)>Math.floor((t-dt-9)*2.7))fx(175,48,.18,.14)
 }
 rect(0,0,640,62,'black');rect(0,412,640,68,'black')
 word(label,26,39,15,green);word('ACT  /  SKIP',610,39,14,paper,'right');word(sub,320,451,18,paper,'center')
}
function reset(){clearInput();wave=null;captionTime=cool=hurt=fade=0;panel=null}
function snapshot(){return JSON.stringify([g,rev,cool,hurt])}
function save(){checkpoint=snapshot();try{localStorage.deadAir14Auto=checkpoint;return true}catch{return false}}
function restore(data=checkpoint){
 taps=0;reset();[g,rev,cool,hurt]=JSON.parse(data);p=g.p;settle();boost();mode='play';save()
}
try{checkpoint=localStorage.deadAir14Auto;manual=localStorage.deadAir14Manual}catch{}
function starts(){return [['New game',start],...(checkpoint?[['Continue',()=>restore()]]:[]),...(manual?[['Load save',()=>restore(manual)]]:[])]}
function slots(){
 let a=manual&&JSON.parse(manual)[0]
 menu('Save / Load',a?names[a.room]+'   ·   '+stamp(a.sec)+'   ·   HP '+a.p.hp:'Empty slot on this device.',[
 [a?'Replace save':'Save here',()=>{function write(){
 let data=snapshot()
 try{localStorage.deadAir14Manual=data;manual=data;say('Saved','Progress saved in this browser.',bag)}
 catch{say('Storage unavailable','Allow site storage to save.',bag)}
 }
 if(a)menu('Overwrite save?','The previous manual save will be replaced.',[['Keep previous',slots],['Overwrite',write]],slots);else write()}],
 ...(a?[['Load save',()=>menu('Load save?','Unsaved progress will be lost.',[['Cancel',slots],['Load',()=>restore(manual)]],slots)]]:[]),['Back',bag]],bag)
}
function menu(title,body,opts,back){clearInput();choice=0;panel={title,body,opts,back};fx(650,320,.11,.04)}
function say(title,body,next){menu(title,body,[['Continue',()=>{panel=null;next?.()}]])}
function read(id,back){if(!g.files.includes(id))g.files.push(id);say(objNames[id],files[id],back)}
function journal(n=0){
 let list=g.files.slice().reverse().slice(n,n+5).map(id=>[objNames[id],()=>read(id,()=>journal(n))])
 if(g.files.length>5)list.push(['More pages',()=>journal(n+5>=g.files.length?0:n+5)])
 menu('Documents',list.length?'Most recent first':'No documents yet.',[...list,['Back',bag]],bag)
}
function closePanel(){clearInput();panel=null}
const back=['Leave',closePanel]
function bag(){
 menu('Options    /    '+(p.hp>65?'Fine':p.hp>30?'Caution':'Danger')+' '+p.hp,kit[g.tool].name+'   ·   '+(cheat?'∞':g.cells)+' charges'+'\n'+objective(),[['Save / Load',slots],['Use dressing    × '+g.med,()=>{if(g.med&&p.hp<100){p.hp=Math.min(100,p.hp+55);g.med--;fx(260,510,.5);bag()}else fx(100,50)}],['Read documents',()=>journal()],['Map',map],['Lab kit · Change tool',toolsMenu],['Controls & sound',help],['Main menu',leave],['Return',closePanel]],closePanel)
}
function help(){menu('Controls','W / S    Forward / back     A / D   Turn\nShift    Run    Shift + S    Quick turn\nJ hold   Aim   K   Inspect / use / OK\nR        Switch tool     I  Options     M  Map\n\nHold AIM and tap ACT. Tap the tool name or press R to cycle. OPTIONS → Lab kit explains each tool.\n\nThe fork counters lunges. Freeze a group with the strobe, then shatter with the mixer.',[['Sound   '+(sound?'ON':'OFF'),()=>{sound=!sound;sound?ac?.resume():ac?.suspend();help()}],['Return',closePanel]],closePanel)}
function leave(){
 menu('Return to main menu?', 'Save here and return to the title screen? Choose Continue to pick up where you left off.',[['Keep playing',closePanel],['Save and return',()=>{save();title();choice=1}]],closePanel)
}
function map(){menu('Laboratory Block',objective(),[['Return',closePanel]],closePanel);panel.map=true}
function points(){
 let r=g.room,out=[],pos=layouts[r][4],spots=layouts[r][5]
 links[r].forEach((dest,j)=>{if(dest>=0)out.push({x:pos[j][0],y:pos[j][1],name:dest==8?'Pier gate':(r===0&&dest===3||r===3&&dest===0)?'Lift to '+(r?'G/F':'4/F'):names[dest],dest,j})})
 objects[r].forEach((id,j)=>{let key=r+'-'+j;if(id&&!g.taken[key])out.push({x:spots[j][0],y:spots[j][1],key,id,name:objNames[id]})})
 return out
}
const dist=o=>hypot(o.x-p.x,o.y-p.y)
function facing(o){return (o.x-p.x)*sin(p.a)+(o.y-p.y)*cos(p.a)>.65*dist(o)}
function near(){return points().sort((a,b)=>dist(a)-dist(b)).find(o=>{
 if(dist(o)>=1.54||!facing(o))return false
 let k=o.id?Math.max(0,1-.62/dist(o)):1
 return clearPath(p,{x:p.x+(o.x-p.x)*k,y:p.y+(o.y-p.y)*k},0)
})}
function enter(o){
 let r=o.dest
 if(r===8)return g.escape?ending():say('Pier gate','Clear the last missing staff record at *G04 security*.')
 if(r===0&&g.room===3&&!g.key)return say('Lift','No power. Reset the *relay* beyond 437.')
 if(r===7&&!g.open)return say('Relay access','Finish the demonstration on the *437 projector*.')
 if(g.boss&&!g.down&&g.room==7)return say('Sealed','Silence the echo first.')
 let j=links[r].indexOf(g.room),[x,y]=layouts[r][4][j]
 clearInput();p.x=x+(j===2?.83:j===3?-.83:0);p.y=y+(j===0?-.88:j===1?.88:0);p.a=[PI,0,PI/2,-PI/2][j];p.moving=false
 g.room=r;rev=j==0?1:0;settle();fade=1.12;wave=null;captionTime=cool=0;fx(210,39,.9,.34,true);fx(88,45,1,.17)
 if(!g.vis.includes(r))g.vis.push(r)
 save()
}
function interact(){
 let o=near();if(!o)return hint('Face a glint or door')
 if(o.dest!=null)return enter(o)
 let {id,key}=o
 if(files[id])return read(id)
 if(id=='cell'||id=='med'){
  g.taken[key]=1;if(id=='cell')g.cells+=2;else g.med++
  fx(590,1020,.14);return say(objNames[id],id=='cell'?'Two charges for the strobe and vortex mixer.':'A sealed dressing. Use it from Options.')
 }
 function clue(id){return ['Review '+objNames[id],()=>read(id,interact)]}
 function pick(body,answers,index,done,fail){
  let note=id==='scope'?'wiring':id==='gate'?'report':'notes'
  menu(objNames[id],body,[...answers.map((s,i)=>[s,()=>i===index?done():say('Mismatch',fail,interact)]),...(g.files.includes(note)?[clue(note)]:[]),back],closePanel)
 }
 if(id==='scope'){
  if(g.image)return say('Floor image','*Large black squares* on white.')
  return pick('Green     8  3  8  2\nRed       2  3  2  2\n\nSelect the corrected signal. The *microscope notebook* is at the other end of this wall.',['10  6 10  4',' 6  0  6  0',' 8  3  8  2'],1,()=>{g.image=true;say('Recovered frame','The floor resolves into *large black squares* on white. A pale arm curls into view.')},'Remove the drift in each column.')
 }
 if(id==='probe'){
  if(g.trace)return say('Playback','Eight copies the *scale and contrast* of the floor.')
  function route(seq=[]){
   let labels=['Arm','Eye','Crown']
   menu('Neuropixels playback','Patch channels in *first spike* order. Check the *spike raster* in the south-west corner.\n\n'+(seq.map(i=>labels[i]).join(' → ')||'—'),[...labels.flatMap((name,i)=>seq.includes(i)?[]:[[name,()=>{
    let t=seq.concat(i);fx(335+i*160,210)
    if(t.length<3)return route(t)
    if(t.join('')!=='102')return say('Out of sync','The channels have drifted apart. Check the first mark on each line.',()=>route())
    g.trace=true;say('Playback','Kit’s voice. “Eight copies the *scale and contrast* of the floor. Watch her skin as I cross the tiles.”')
   }]]),...(g.files.includes('chart')?[clue('chart')]:[]),back],closePanel)
  }
  return route()
 }
 if(id==='desk'){
  if(g.open)return say('Projector','Relay door unlocked.')
  if(!g.image||!g.trace)return say('Missing input',objective())
  return pick('Underfoot, *large black squares on white*. Which skin pattern matches both *scale and contrast*?',['Fine pepper specks','Uniform grey','Broad dark patches on pale skin'],2,()=>{g.open=true;say('Trial complete','Something knocks eight times. The *north relay door* clicks open. On the screen my coat takes on the pattern of the tiles.')},'Compare the size of each mark and the difference between light and dark.')
 }
 if(id==='link'){
  if(g.key||g.rescue)return say('Tank link',g.rescue?'Pier gate paired.':'Power disconnected.')
  return menu('Tank interlock','The tank has an outlet to the bay. Pair it with the pier gate? A red tag reads KEEP SHUT DURING TRIALS.',[['Pair the gates',()=>{g.rescue=true;say('Paired','*Both gates* will open together. For a moment I can taste salt.')}],back],closePanel)
 }
 if(id==='relay'){
  if(g.key)return say('Emergency power','Lift online.')
  if(!g.boss){g.boss=true;g.en[7]=[enemy(1,-2,2)];return say('Feedback','My reflection steps out of the glass. There is a pale arm where its face should be.\n\n*Counter* its lunges with the fork or *freeze* and *shatter* it.')}
  if(!g.down)return say('Feedback','Silence the echo first.')
  return menu('Transfer power?',g.rescue?'Both gates paired.':'The tank will stay shut. Its *interlock* is in the *south-west* corner. You cannot change it after transfer.',[['Power the lift',()=>{g.key=true;g.en[6]=[enemy(3,1)];g.en[0]=[enemy(.5,-2,1)];say('Lift online','Head south through *437*, then down the corridor to the *G/F lift*.')}],back],closePanel)
 }
 if(id==='gate'){
  if(g.escape)return say('Roll call','Gate open.')
  if(!g.files.includes('roll'))return say('Missing negatives','Retrieve the *G03 evacuation negatives* first.')
  return pick('Delete the false frame. Check the *duty log*.\n\n22.11   Kit enters lift\n22.12   Empty lift, no reflection\n22.13   Kit leaves by pier',['22.11','22.12','22.13'],1,()=>{g.escape=100;say('All staff evacuated','*Dr Kit Lau left at 22.13.*\n\nThe picture shows my face. I am standing here, looking at it.\n\nThe *south gate* is open for *100 seconds*.')},'Which frame was taken in a room without a mirror?')
 }
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,0)}
function ending(){
 mode='end';checkpoint=null;try{localStorage.removeItem('deadAir14Auto')}catch{}
 say('Pier camera   /   LIVE','The gate opens. No one walks through.\n\nIn the black glass I see the meeting room fold away. My white sleeve is a ripple of colour travelling down one of eight arms.\n\nKit got out. I am the one who learnt the way.',()=>{
 menu(g.rescue?'Ending A   /   Open water':'Ending B   /   Another night',(g.rescue?'A second gate rises under the pier. I squeeze through. For the first time the water has a current.\n\nUpstairs, an empty tank is still sending Kit’s heartbeat.':'The tank outlet stays shut. A pump hums. On the other side of the glass a projector starts up.\n\nI wake on the sofa. This time I remember where the switch is.')+'\\n\\n'+stamp(g.sec)+'   ·   '+g.kills+' silenced   ·   '+g.used+' tool uses',[['Title screen',title]])
 })
}
function die(){
 mode='end';fx(170,26,1.4,.3)
 menu('Signal lost',p.hp<=0?'The echo has your face.':'The gate has sealed.',[['Retry checkpoint',()=>restore()],['Title screen',title]])
}
const kit=[
 {name:'Tuning fork',short:'FORK',cost:0,radius:2.18,delay:.62,color:'#ffda89',action:'Ring',note:'Strike one echo at close range. Wait for the red COUNTER signal to reflect its attack for triple damage. No battery needed.'},
 {name:'Lab strobe',short:'STROBE',cost:1,radius:5,delay:.36,color:'#84e4ff',action:'Freeze',note:'Freeze echoes in front of you for four seconds. The relay creature breaks free sooner. Switch to the mixer while they glow blue.'},
 {name:'Vortex mixer',short:'VORTEX',cost:2,radius:3.12,delay:1.06,color:'#ef9984',action:'Pulse',note:'Send out a pulse that knocks echoes back. Frozen echoes shatter for extra damage. Get close before using it.'}
]
let wave=null,caption='',captionTime=0
function hint(s){caption=s;captionTime=1.05}
function equip(n){
 g.tool=n;hint(kit[n].name);fx(320+n*115,170,.16,.13,true)
}
function toolsMenu(){
 let a=kit[g.tool]
 menu('Lab kit    /    '+(cheat?'∞':g.cells)+' charges',a.name+'   ·   '+a.note,[
 ...kit.map((u,n)=>[(n==g.tool?'✓ ':'  ')+u.name+'    /    '+(u.cost?u.cost+' charge'+(u.cost>1?'s':''):'Free'),()=>{equip(n);toolsMenu();choice=n}]),
 ['Return to game',closePanel]],bag);panel.kit=true
}
function reachable(e,n=g.tool){return e.hp>0&&facing(e)&&clearPath(e,p,0,n===0?.86:1.19)}
function closest(){return g.en[g.room].filter(e=>reachable(e)).sort((a,b)=>dist(a)-dist(b))[0]}
function attack(){
 if(cool>0)return
 let n=g.tool,u=kit[n],targets=g.en[g.room].filter(e=>reachable(e)&&dist(e)<=u.radius).sort((a,b)=>dist(a)-dist(b))
 if(!cheat&&g.cells<u.cost){equip(0);hint('Low power · Fork ready');return}
 if(!targets.length){hint('Move closer');fx(160,90,.17,.05);return}
 let e=targets[0];p.a=Math.atan2(e.x-p.x,e.y-p.y)
 if(!cheat)g.cells-=u.cost
 g.used++;cool=u.delay
 wave={x:p.x,y:p.y,a:p.a,n,age:0,hits:[]}
 if(n===0){targets.length=1;fx(512,512,.76,.15);fx(1024,1020,.43,.06);fx(3500,180,.09,.29,true)}
 if(n===1){fx(2100,430,.26,.15,true);fx(1820,2340,.24,.05)}
 if(n===2){fx(90,310,.39,.23);fx(165,42,.73,.26);fx(570,56,.7,.32,true)}
 let surge=false,combo=false,counter=false
 for(let v of targets){
  let boss=v.type==2,old=v.hp
  if(n===1){
   v.ice=boss?2.25:4;v.wind=v.stun=0
  }else{
   let reflect=n===0&&v.wind>0,shatter=n===2&&v.ice>0
   combo||=shatter;counter||=reflect
   v.hp-=shatter?5:reflect?3:n===2?2:1
   if(shatter)v.ice=0
   v.stun=boss?(reflect||n===2?.52:.08):n===2?.8:.32
   if(!boss||reflect||n===2)v.wind=0
   let force=n===2?1.28:reflect?.75:.16,a=Math.atan2(v.x-p.x,v.y-p.y)
   for(let i=0;i<8;i++){v.x+=sin(a)*force/8;v.y+=cos(a)*force/8;clamp(v)}
   if(boss&&old>7&&v.hp<=7&&v.hp>0)surge=true
   if(v.hp<=0){v.ice=0;g.kills++;fx(110,24,.89,.24);if(boss)g.down=true}
  }
  wave.hits.push([v.x,v.y])
 }
 if(combo){hint('SHATTER');fx(4300,240,.56,.34,true)}
 else if(counter){hint('COUNTER × 3');fx(768,750,.68,.11)}
 else if(n===1)hint('Frozen · Switch tools')
 else if(n===2)hint('Pulse × '+targets.length)
 else captionTime=0
 if(surge){fx(135,29,1,.32);say('Feedback surge','It tears itself free of the last cable. Wait for its lunge and strike the fork, or freeze it with the strobe and follow with the mixer.')}
}
function effects(){
 if(wave){
  let {x,y,a,n,age,hits}=wave,u=kit[n],t=Math.min(1,age/.54)
  c.save();c.globalAlpha=(1-t)*.88
  for(let j=0;j<3;j++){
   let rad=(t-j*.13)*u.radius*1.4
   if(rad<0)continue
   let last
   for(let i=0;i<=52;i++){
    let b=a+(i/52-.5)*1.72
    let q=project(x+sin(b)*rad,y+cos(b)*rad,n===2?.14:1.16)
    if(last&&last[2]>.75&&q[2]>.75)line(last[0],last[1],q[0],q[1],u.color,1.8)
    last=q
   }
  }
  for(let [X,Y] of hits){
   let [i,j,z]=project(X,Y,1.2)
   if(z>1)for(let l=0;l<14;l++){let d=190*t*(1+.4*sin(l*54))/z;rect(i+cos(l*2.4)*d,j+sin(l*2.4)*d+t*t*34,3,4,u.color)}
  }
  c.restore()
 }
 for(let e of g.en[g.room])if(e.hp>0&&(e.ice>0||e.wind>0)){
  let [x,y,d]=project(e.x,e.y,e.type===2?2.48:1.94)
  if(d>1)word(e.ice>0?'❄ '+e.ice.toFixed(1):'!',x,y,18,e.ice>0?kit[1].color:red,'center')
 }
}
function instrumentIcon(n,x,y){
 c.save();c.translate(x,y)
 let k=kit[n].color
 if(!n){
  line(-5,-10,-5,2,paper,2);line(5,-10,5,2,paper,2);line(-6,2,6,2,paper,2);line(0,2,0,11,k,3)
 }else if(n===1){
  rect(-12,-8,24,16,'#70929a');rect(-9,-5,18,10,k)
  for(let i=-1;i<=1;i++)line(i*6,-10,i*8,-14,k)
 }else{
  rect(-11,-4,22,14,'#72868c');rect(-11,-4,22,3,paper);rect(-6,-10,12,6,k);dot(5,4,3,'#241e19');rect(-8,3,6,2,green)
 }
 c.restore()
}
function toolHUD(o){
 let u=kit[g.tool],e=closest(),can=e&&dist(e)<=u.radius
 rect(463,442,177,38,'#19252b')
 rect(464,441,175*(1-Math.min(1,cool/(wave?kit[wave.n].delay:1.08))),2,u.color)
 instrumentIcon(g.tool,482,462)
 word(u.short+'  '+(cheat?'∞':g.cells)+'  ↻',563,467,16,u.color,'center')
 let counter=e&&e.wind>0&&g.tool===0&&can
 let text=counter?'COUNTER!':captionTime>0?caption:aiming()?(!e?'No echo':!can?'Move closer':cool>0?'Recovering':u.action):o?'◇ '+o.name:''
 if(text)word(text,305,467,Math.min(16,475/text.length),counter?red:paper,'center')
}
function update(dt){
 if(mode!='play'||panel)return
 if(fade>0){if((fade-=dt)<=0)fx(400,55,.34,.35,true);return}
 g.sec+=dt;if(g.escape&&(g.escape-=dt)<=0)return die()
 cool=Math.max(0,cool-dt);hurt=Math.max(0,hurt-dt);captionTime-=dt
 if(wave&&(wave.age+=dt)>.56)wave=null
 let e=closest(),turn=(keys.d?1:0)-(keys.a?1:0),walk=(keys.w?1:0)-(keys.s?1:0)
 p.moving=!!walk&&!aiming()
 if(aiming()&&e&&!turn)p.a=Math.atan2(e.x-p.x,e.y-p.y)
 else p.a+=dt*turn*2.62
 if(p.moving){
 let speed=walk<0?-1.32:keys.shift?3.7:1.85
 let X=p.x,Y=p.y,before=p.walk
 p.x+=dt*speed*sin(p.a);p.y+=dt*speed*cos(p.a);clamp(p)
 let advance=(p.x-X)*sin(p.a)+(p.y-Y)*cos(p.a)
 p.moving=abs(advance)>.0001
 p.walk+=advance*PI/(keys.shift?.91:.67)
 if(Math.floor(before/PI)!=Math.floor(p.walk/PI))fx(290,77,.21,.26,true)
 }
 for(let a of g.en[g.room]){
 if(a.hp<=0)continue
 let d=dist(a),boss=a.type==2,reach=boss?1.6:1.03
 let path=pursue(a);a.a=Math.atan2(path.x-a.x,path.y-a.y);a.moving=false
 if(a.ice>0){a.ice-=dt;continue}
 if((a.stun-=dt)>0)continue
 if(a.wind>0){
 a.wind-=dt
 if(a.wind<=0){if(d<reach+.23&&hurt<=0&&clearPath(a,p,0)){if(!cheat)p.hp-=boss?34:21;hurt=1.1;fx(196,45,.4,.29);fx(800,90,.45,.26,true);if(p.hp<=0)return die()}a.stun=.82}
 }else if(d<reach&&clearPath(a,p,0)){a.wind=boss?.54:.43;fx(95,52,.52,.13)}
 else {
 let speed=[.66,1.49,a.hp<=7?2.25:1.38][a.type];a.moving=true;a.walk+=dt*speed*6
 a.x+=sin(a.a)*dt*speed;a.y+=cos(a.a)*dt*speed
 }
 if(d<.5){a.x-=sin(a.a)*dt;a.y-=cos(a.a)*dt}
 clamp(a)
 }
 orient()
}
function title(){taps=choice=0;mode='title';reset()}
function press(k){
 audio()
 if(mode=='intro'){if(k=='k'||k=='i')finishIntro();return}
 if(mode=='title'){
 let list=starts()
 if(k=='w'||k=='s'){choice=(choice+list.length+(k=='w'?-1:1))%list.length;fx(330,230)}
 else if(k=='k')list[choice][1]()
 return}
 if(panel){
 if(panel.map){if(['k','escape','i','m'].includes(k))closePanel();return}
 if(k=='w'||k=='s'||k=='a'||k=='d'){choice=(choice+panel.opts.length+('wa'.includes(k)?-1:1))%panel.opts.length;fx(440,320,.07,.043)}
 if(k=='k'||(k=='escape'&&!panel.back&&panel.opts.length==1))panel.opts[choice][1]()
 else if(['escape','i','m'].includes(k)&&panel?.back)panel.back()
 return
 }
 if(fade>0)return
 
 if(k=='i')return bag()
 if(k=='m')return map()
 if(k=='r')equip((g.tool+1)%3)
 if((k=='s'||k=='shift')&&keys.s&&keys.shift)p.a+=PI
 if(k=='k')aiming()?attack():interact()
}
const keyname=e=>({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',' ':'k',enter:'k',e:'k',tab:'i',z:'j',x:'k'})[e.key.toLowerCase()]||e.key.toLowerCase()
const keyboard=new Map(),fingers=new Map(),controls=[...document.querySelectorAll('nav button')]
function syncKeys(){
 for(let k in keys)keys[k]=false
 for(let k of keyboard.values())keys[k]=true
 for(let b of fingers.values())if(b)keys[b.id]=true
 for(let b of controls)b.className=keys[b.id]?'on':''
}
function clearInput(){
 keyboard.clear();fingers.clear();syncKeys()
 if(p)p.moving=false
}
function release(e){
 if(fingers.delete(e.pointerId))syncKeys()
}
onkeydown=e=>{
 let k=keyname(e)
 if(!'w a s d shift escape i j k m r'.split(' ').includes(k)||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 if(e.repeat)return
 keyboard.set(e.code||e.key,k);syncKeys()
 press(k=='escape'&&!panel?'i':k)
}
onkeyup=e=>{keyboard.delete(e.code||e.key);syncKeys()}
onblur=()=>{clearInput();if(mode=='play'&&!panel&&fade<=0)bag()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onblur()})
for(let ev of ['resize','pagehide','orientationchange'])window.addEventListener(ev,clearInput)
for(let ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,release,true)
window.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return
 if(!e.buttons)return release(e)
 let b=fingers.get(e.pointerId)
 if(b&&!['a','w','s','d'].includes(b.id))return
 let hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pad button')
 if(!hit||!['w','s','a','d'].includes(hit.id))hit=null
 if(hit===b)return
 fingers.set(e.pointerId,hit);syncKeys()
 if(hit)press(hit.id)
},true)
for(let ev of ['touchend','touchcancel'])document.addEventListener(ev,e=>{
 if(!e.touches.length){fingers.clear();syncKeys()}
},{capture:true,passive:true})
for(let ev of ['contextmenu','gesturestart','gesturechange','gestureend','selectstart','dblclick','dragstart','touchstart','touchmove','touchend'])document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false})
for(let b of controls){
 b.onpointerdown=e=>{
  e.preventDefault();audio()
  fingers.set(e.pointerId,b);syncKeys()
  try{b.setPointerCapture(e.pointerId)}catch{}
  press(b.id)
 }
}
cv.onpointerdown=e=>{let r=cv.getBoundingClientRect(),y=(e.clientY-r.top)*480/r.height
 let x=(e.clientX-r.left)*640/r.width
 if(panel?.map){closePanel();return}
 if(mode=='play'&&!panel&&fade<=0){
  if(x>=461&&y>=435){equip((g.tool+1)%3);return}
  if(x>=515&&y<132){map();return}
  if(x>=399&&x<515&&y<49){bag();return}
 }
 if(mode=='title'&&y>428&&Math.abs((e.clientX-r.left)*640/r.width-320)<134){
  audio();if(++taps===6){taps=0;cheat=!cheat;notice=time+3;fx(250,cheat?1100:100,.55)}
  else fx(340+taps*60,320,.09)
  return
 }
 if(panel){if(panel.top==null)return;let i=Math.floor((y-panel.top)/32);if(i>=0&&i<panel.opts.length)choice=i;else if(panel.opts.length>1)return}
 else if(mode=='title'){choice=Math.floor((y-322)/34);if(choice<0||choice>=starts().length){choice=0;return}}
 press('k')
}
function line(x,y,X,Y,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function titleScreen(){
 let img=imgs.r60
 rect(0,0,640,480,'black')
 if(img?.naturalWidth){c.globalAlpha=.74;c.drawImage(img,0,0,640,480);c.globalAlpha=1}
 let grad=c.createLinearGradient(0,0,0,480);grad.addColorStop(0,'#020304f9');grad.addColorStop(.36,'#00000044');grad.addColorStop(.72,'#070506a6');grad.addColorStop(1,'#020304');rect(0,0,640,480,grad)
 for(let i=0;i<640;i+=2){let n=sin(i*2.42)*sin(i*.098+time)*sin(i*.028)**6*43;rect(i,210-n,1,2*n+1,'#dc31279c')}
 word('H O N G   K O N G     /     北 碼 頭',320,103,14,'#e6c2a3','center')
 c.save();c.translate(320,237);c.scale(.96,1.31);c.textAlign='center';c.font='bold 118px Georgia,serif';c.shadowColor='#000';c.shadowBlur=15;c.fillStyle='#851910';c.fillText('DEAD AIR',2,3,595);c.fillStyle='#f6ead4';c.fillText('DEAD AIR',0,0,595);c.restore()
 for(let j=0;j<1800;j++)rect((j*71.19)%630,130+(j*3.168)%110,1+j%4,1,'#12050547')
 word('N O R T H   P I E R   I N S T I T U T E',320,282,17,'#ffc1a7','center')
 let list=starts().map(a=>a[0])
 list.forEach((s,i)=>{let y=346+i*34,k=i==choice||list.length==1?paper:'#9b9693';word(s,320,y,24,k,'center','Georgia,serif');if(k==paper){line(187,y-7,242,y-7,red);line(398,y-7,453,y-7,red)}})
 if(cheat||notice>time)word(cheat?'CHEAT MODE   /   HP ∞   POWER ∞':'CHEAT MODE OFF',320,310,15,green,'center')
 word('A  G A M E  B Y  H I U W O',320,455,13,'#9e9994','center')
}
function drawPanel(){
 if(panel.map)return atlas()
 let {title,body,opts,map}=panel
 rect(0,0,640,480,'#0008')
 let lines=[]
 for(let t of body.split('\n')){let s='';for(let a of t.split(' ')){if((s+a).replaceAll('*','').length>49){lines.push(s);s=''}s+=a+' '}lines.push(s)}
 let h=94+lines.length*22+opts.length*32+(map?215:0),y=(480-h)/2
 rect(42,y,556,h,'#080f13f7');rect(42,y,556,2,'#879d99');rect(42,y+h-2,556,2,'#50575a')
 word(title,68,y+36,23,green,'left','Georgia,serif')
 y+=70;let lit=false
 for(let t of lines){let x=68;for(let part of t.split(/(\*)/)){if(part==='*')lit=!lit;else{word(part,x,y,17,lit?'#78ff98':paper);x+=part.length*10.235}}y+=22}
 panel.top=y-5
 opts.forEach(([s],i)=>{if(i==choice)rect(60,y-5,520,30,'#304045');if(panel.kit&&i<3)instrumentIcon(i,553,y+10);word((choice==i?'›  ':'   ')+s,70,y+16,17,i==choice?paper:'#a9b6b5');y+=32})
}
function scene(){
 let im=imgs['r'+g.room+rev]
 rect(0,0,640,480,'#07090a')
 if(im.naturalWidth)c.drawImage(im,0,0,640,480)
 let o=near()
 for(let b of points()){
 if(b.id&&!unfinished(b))continue
 let [x,y,d]=project(b.x,b.y,b.id?1.11:1.58)
 if(d<1.5)continue
 if(b.j===1){if(rev){let [X,Y]=project(b.x,b.y,.08);word('▼ '+(g.room===3?'Lift':roomTags[b.dest]),X,Math.min(Y,427),16,locked(b.dest)?red:green,'center')}continue}
 if(b.id){
 let X=b.x,Y=b.y
 function q(dx,dy,z){return project(X+dx,Y+dy,z)}
 function cube(w,h,k,top){
 let corners=[[-w,-.14],[w,-.14],[w,.14],[-w,.14]],f=corners.map(([i,j])=>q(i,j,1)),t=corners.map(([i,j])=>q(i,j,1+h))
 for(let i=0;i<4;i++){let j=(i+1)%4;poly([f[i],f[j],t[j],t[i]],k)}
 poly(t,top)
 }
 if(b.id=='cell'){cube(.09,.19,'#1e4c59','#e5be62');let [u,v]=q(0,0,1.21);word('+',u,v,13,'#ffdf72','center')}
 else if(b.id=='med'){cube(.145,.125,'#979789','#ded6bb');poly([q(-.106,-.026,1.13),q(.106,-.026,1.13),q(.106,.026,1.13),q(-.106,.026,1.13)],'#b53325');poly([q(-.028,-.102,1.13),q(.028,-.102,1.13),q(.028,.102,1.13),q(-.028,.102,1.13)],'#b53325')}
 else if(files[b.id])cube(.105,.008,'#b5ad90','#d9d2b4')
 else if(b.id!='lock'&&b.id!='relay'){cube(.152,.18,'#222326','#636050');let [u,v]=q(0,0,1.19);rect(u-2,v-1,4,2,red)}
 }
 let a=3+3*sin(time*3.5+b.y+b.x)
 if(!b.id){let [u,v]=project(b.x,b.y,1.58);word('◇',u,v,14,'#eadabaac','center');continue}
 line(x-a,y,x+a,y,'#fff7bc');line(x,y-a*1.55,x,y+a*1.55,'#fff7bc');rect(x-1,y-1,3,3,'white')
 }
 let all=[...g.en[g.room],p].sort((a,b)=>(rev?-1:1)*(b.y-a.y))
 drawCast(all)
 effects()
 if(aiming()&&closest()&&!(closest().ice>0||closest().wind>0)){let e=closest(),[u,v,d]=project(e.x,e.y,e.type==2?2.55:1.9);if(d>1)word('⌄',u,v,21,red,'center')}
 if(g.escape&&sin(time*6)>.2)rect(0,0,640,480,'#ff1e001f')
 if(random()<.02)rect(0,0,640,480,'#0003')
 let v=c.createRadialGradient(320,236,132,320,236,395);v.addColorStop(0,'#0000');v.addColorStop(1,hurt>.6?'#a60909df':'#000c');rect(0,0,640,480,v)
 rect(0,0,640,36,'#000b');word(names[g.room],14,24,16)
 if(g.escape)word(stamp(g.escape),365,24,20,red,'center')
 rect(413,3,96,30,'#314045');word('Options',461,24,17,paper,'center')
 miniMap()
 rect(0,441,640,39,'#000d')
 let col=p.hp>65?green:p.hp>30?'#f2b651':red
 for(let j=0;j<60;j++){let x=(j+time*48)%60;rect(14+j,462+sin(x*.4)*1.4+(x<10?sin(x*.72)*9:0),2,2,col)}
 word(cheat?'HP ∞':p.hp>65?'Fine':p.hp>30?'Caution':'Danger',83,467,16,col)
 toolHUD(o)
 if(fade>0){
 rect(0,0,640,480,'#020202')
 let a=Math.min(1,Math.max(0,(1.05-fade)*1.5)),x=228+184*cos(a*1.55),d=40*sin(a*1.55)
 rect(221,61,198,358,'#444541');rect(228,68,184,344,'black')
 poly([[228,68],[x,68-d],[x,412+d],[228,412]],'#303430');rect(x-21*(1-a),228,11,17,'#bb995b')
 word(names[g.room],320,460,17,paper,'center')
 }
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);time+=dt;last=now;update(dt);c.imageSmoothingEnabled=false
 if(mode=='title')titleScreen();else if(mode=='intro')intro(dt);else scene()
 if(panel)drawPanel()
 for(let y=0;y<480;y+=3)rect(0,y,640,1,'#00000021')
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
