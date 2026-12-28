const cv=document.querySelector('canvas'),c=cv.getContext('2d'),PI=Math.PI,{sin,cos,abs,hypot,random}=Math,keys={},imgs={},paper='#efe5cd',red='#ff6854',green='#8ed6c2'
for(let id in views){let im=imgs[id]=new Image;im.src=id+'.jpg?v=1.7'}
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
const names=['G/F   /   Lift lobby','G03   /   Print archive','G04   /   Security office','4/F   /   East corridor','438   /   Optical imaging','436   /   Neural recording','437   /   Meeting room','4/F   /   Tank room','Pier','4/F   /   South junction','4/F   /   Centrifuges','4/F   /   Behaviour bays','4/F   /   Lift lounge','4/F   /   Washroom']
const links=[[12,8,1,2],[-1,-1,-1,0],[-1,-1,0,-1],[6,9,4,5],[-1,-1,-1,3],[-1,-1,3,-1],[-1,3,-1,-1],[-1,11,-1,-1],[],[3,12,10,11],[-1,-1,-1,9],[7,-1,9,-1],[9,-1,0,13],[-1,-1,12,-1]]
const objects=[
 ['phone','cell','directory',''],
 ['roll','','cell','film'],
 ['gate','report','','cell'],
 ['blood','cell','call','med'],
 ['wiring','scope','cell','letter'],
 ['probe','cell','chart','med'],
 ['desk','notes','cell','med'],
 ['relay','cell','link','med'],[],
 ['sign','','',''],['balance','mei','cell','rotor'],['blind','','laser','med'],['','','call2',''],['mirror','med','bo','cell']]
const objNames={sign:'Wayfinding',balance:'Rotor diagram',rotor:'Sealed rotor',blind:'Curtain log',poster:'Visitor notice',call2:'Lift display',mirror:'Mirror',phone:'Intercom',mei:'Mei · Intercom',bo:'Bo · Intercom',laser:'Scan laser',cell:'Supply pack',med:'Dressing',directory:'Directory',roll:'Evacuation negatives',film:'Tank camera',gate:'Roll call',report:'Duty log',blood:'Wet print',call:'Lift notice',wiring:'Microscope notebook',scope:'Image splitter',letter:'Loose page',probe:'Neuropixels playback',chart:'Spike raster',desk:'Projector',notes:'Demo notes',relay:'Power transfer',link:'Tank interlock'}
const files={
 sign:'SOUTH JUNCTION   /   4/F\n\nWest   ·   *Centrifuges* and reserve power\nEast   ·   *Behaviour bays* → *Tank room*\nSouth  ·   *Lift lounge* and washroom',
 balance:'Someone taped a sketch under the lid. Six sockets, numbered clockwise. The two spare cells sit *directly opposite* each other.\n\nThe one at *12 o’clock* is missing.',
 blind:'These curtains used to keep the light out. This morning I found the pattern of the windows on the inside.\n\n*Tank relay* through the *north door*.',
 poster:'Night staff must leave by the *G/F pier gate*. The last visitor to sign out left a wet handprint. Eight fingers.',
 call2:'*Emergency supply* is in the *tank room*. Go north to the junction and turn *east*. The display is stuck on 8. There are only six floors.',
 mirror:'My reflection looks over its shoulder. I keep very still. It takes a moment to notice.',

 notes:'CLOSED LOOP  /  Dr Kit Lau\n\nEight watches the lab through my headset. Tonight we swap. I get her tank. She gets my walk to the pier.\n\nCollect the *image in 438* and the *recording in 436*. Match her skin to the floor on the *437 projector*.',
 call:'Emergency lift supply offline. Transfer power at the *tank relay*, east of the *south junction*. Finish the trial, then collect the laser in the bays.',
 blood:'A trail of little wet rings leads up the wall. I put my hand against them. They close around my fingers.',
 wiring:'TWO-PHOTON MOVIE   /   Motion artefact\n\nThe red reference shows the same drift as the green signal. A dark frame is zero. *Subtract the red trace from green* to see what Eight really saw.',
 letter:'Kit — She has never been to the pier. Why does she turn left at the ticket booth before it appears on your feed?',
 chart:'436   /   Channel monitor\n\n            EARLY         LATE\n  Crown     . . . . | . . . .\n  Arm       . . | . . . . . .\n  Eye       | . . . . . . . .\n\nRoute each channel by its *first spike*, from *left to right*.',
 phone:'“All staff accounted for.”\n\nThe recording clicks. I hear myself in the background asking if anyone remembered to open the tank.',
 directory:'*G03*    Image archive, west\n*G04*    Security, east\n\nResolve any missing staff at *G04*. Exit through the *south gate*.',
 roll:'G03   /   Last frames before blackout\n\n*22.11*    Kit, white coat, enters lift.\n*22.12*    Empty lift at G/F.\n*22.13*    Kit, white coat, leaves by pier.\n\nThe frame in the middle has *no reflection* in the lift mirror.',
 film:'TANK 08  /  Live feed\n\nA small octopus lies on a bed of glass beads. Its skin carries a tiny moving picture of this room. I step closer. So does the figure on its back.',
 report:'*G04*   /   Faulty camera\n\nOne frame has been copied from an empty training scene. Only the real lift has a *mirror*. Remove the false time from the *G03 negatives* to clear roll call.'}
function enemy(x,y,type=0){return{x,y,a:PI,hp:[3,2,14][type],type,wind:0,stun:0,walk:0}}
let elapsed=0,manual
function start(){
 taps=elapsed=0;p={x:-1.77,y:3.27,a:PI,hp:100,walk:0,sit:1,lean:.58}
 g={p,room:6,tool:0,cells:5,med:1,files:[],taken:{},vis:[6],kills:0,sec:0,used:0,en:[[],[enemy(.5,1)], [enemy(2,-2)], [enemy(0,3)], [enemy(-3,2.7),enemy(.1,-3.6)], [enemy(2,-2,1),enemy(2,3)], [], [],[],[enemy(.35,1)],[],[enemy(-.31,2.7,1)],[],[]]}
 setKit();rev=2;reset();boost();mode='intro';fx(85,32,4,.18)
}
function finishIntro(){
 reset();Object.assign(p,{y:2.42,sit:0,a:PI});delete p.lean;rev=0;mode='play';save()
 say('437   /   Meeting room','Everyone’s gone. My coat is soaking wet. The last thing I remember is putting on the headset.\n\nThe intercom keeps playing my own voice. “Mei? Bo? Are you still up there?” Then two knocks.\n\nI need to find the *pier gate*.',()=>say('Field kit','Slide the stick or use WASD. Back + ACT turns you around. Hold ACT to run. Face an item or door and tap ACT.\n\nHold AIM and tap ACT to fire a pipette tip. Tap the tool name to switch.\n\nTap the mini-map for the floor plan. Blue marks optional calls.'))
}
function intro(dt){
 let raw=elapsed+=dt,t=raw-5
 if(t>=17)return finishIntro()
 rect(0,0,640,480,'#030708')
 let sub='',label='NORTH PIER   /   22.10.48'
 if(raw<10){
  let alarm=raw>=6.6
  for(let j=0;j<2;j++){
   let x=18+307*j,im=j&&!alarm?imgs.r70:imgs.r30
   rect(x,84,297,255,'#11222a')
   if(im.naturalWidth)c.drawImage(im,x+2,119,293,218)
   word(j?'DR KIT LAU   /   HEADSET':'EIGHT   /   OCTOPUS',x+12,108,16,green)
   rect(x+2,305,293,33,'#020b10da')
   word(j&&!alarm?'Tank camera':'Kit’s walk to the pier',x+12,327,15,j&&alarm?red:paper)
   for(let u=0;u<293;u+=2){
    let a=u+raw*129-(alarm?0:j*51),b=a%96-48
    rect(x+2+u,370+sin(a*.36)*(2+Math.exp(-b*b/88)*16),2,2,alarm?red:green)
   }
  }
  label=alarm?'FEEDBACK   /   IDENTICAL SIGNALS':'VISION EXCHANGE   /   TRIAL 07'
  sub=raw<3.3?'“Eight can see my walk through the lab.”':!alarm?'“And I can see her tank through my headset.”':'“Kit, you’re both seeing the corridor. Disconnect!”'
  if(raw>=6.6&&raw-dt<6.6)fx(1450,23,1.5,.42,true)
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
 word(label,26,39,15,green);word('K   SKIP…',610,39,14,paper,'right');word(sub,320,451,18,paper,'center')
}
function reset(){clearInput();wave=null;captionTime=cool=hurt=fade=0;panel=null}
function snapshot(){return JSON.stringify([g,rev,cool,hurt])}
function save(){checkpoint=snapshot();try{localStorage.deadAir15Auto=checkpoint;return true}catch{return false}}
function restore(data=checkpoint){
 taps=0;reset();[g,rev,cool,hurt]=JSON.parse(data);p=g.p;setKit();settle();boost();mode='play';save()
}
function migrate(old){
 if(!old)return
 const [state,,delay,immune]=JSON.parse(old)
 if(state.en.length!==8)return
 state.en.push([], [enemy(.35,1)], [], [enemy(-.31,2.7,1)], [], [])
 const [x,y,a]=[[0,3.45,PI],[1.5,0,-PI/2],[-2.64,-.95,PI/2],[0,8.89,PI],[2.05,.11,-PI/2],[-2.56,0,PI/2],[-1.77,2.42,PI],[0,-4.24,0]][state.room]
 Object.assign(state.p,{x,y,a,moving:false})
 return JSON.stringify([state,+(y<0),delay,immune])
}
try{
 if(!localStorage.deadAir15Imported){
  for(let name of ['Auto','Manual']){
   const key='deadAir15'+name
   if(!localStorage[key]){
    let data=migrate(localStorage['deadAir14'+name])
    if(data)localStorage[key]=data
   }
  }
  localStorage.deadAir15Imported='1'
 }
 checkpoint=localStorage.deadAir15Auto;manual=localStorage.deadAir15Manual
}catch{}
function starts(){return [['New game',start],...(checkpoint?[['Continue',()=>restore()]]:[]),...(manual?[['Load save',()=>restore(manual)]]:[])]}
function slots(){
 let a=manual&&JSON.parse(manual)[0]
 menu('Save / Load',a?names[a.room]+'   ·   '+stamp(a.sec)+'   ·   HP '+a.p.hp:'Empty slot on this device.',[
 [a?'Replace save':'Save here',()=>{function write(){
 let data=snapshot()
 try{localStorage.deadAir15Manual=data;manual=data;say('Saved','Progress saved in this browser.',bag)}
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
 menu('Documents',list.length?'Most recent first':'No documents yet.',[...list,['Back',fileDesk]],fileDesk)
}
function closePanel(){clearInput();panel=null}
const back=['Leave',closePanel]
function bag(){
 menu('Options','',[['Inventory',inventory],['Files',fileDesk],['Save / Load',slots],['Resume',closePanel],['Quit',leave]],closePanel)
 panel.screen='Options'
}
function fileDesk(){
 menu('Files','',[['Map',()=>map(fileDesk)],['Documents',()=>journal()],['Controls & sound',help],['Back',bag]],bag)
 panel.screen='Files'
}
function inventory(){
 menu('Inventory','',[...kit.map((v,j)=>[v.name,()=>{equip(j);closePanel()}]),['Dressing',()=>{
  if(!g.med||p.hp>=100)return say('Dressing',g.med?'Already at full health.':'No dressings left.',inventory)
  menu('Use dressing?','HP '+p.hp+' → '+Math.min(100,p.hp+55),[['Use',()=>{g.med--;p.hp=Math.min(100,p.hp+55);fx(260,510,.5);inventory()}],['Back',inventory]],inventory)
 }]],bag)
 panel.screen='Inventory';choice=g.tool
}
function symbol(id,x,y){
 c.save();c.translate(x,y)
 let k='#b7caca',s='#55777d',b='#14252c',a='#ecbd76'
 function bar(x,y,w,h,col=k){rect(x,y,w,h,col)}
 if(id==='Inventory'){
  bar(-6,-12,12,5,s);bar(-13,-8,26,18,k);bar(-11,-6,22,14,s);bar(-11,-1,22,2,b);bar(-2,-3,4,6,a)
 }else if(id==='Files'||id==='Documents'){
  bar(-12,-10,10,5,a);bar(-12,-7,24,17,s);bar(-9,-5,18,12,paper);poly([[-13,-2],[14,-2],[11,10],[-11,10]],'#be925a')
 }else if(id==='Save / Load'){
  bar(-11,-11,22,22,s);bar(-7,-11,14,9,k);bar(2,-10,3,7,b);bar(-7,2,14,9,paper);bar(-5,4,10,2,s)
 }else if(id==='Resume')poly([[-7,-11],[11,0],[-7,11]],green)
 else if(id==='Quit'||id==='Back'){
  bar(-9,-12,15,25,s);bar(-7,-10,11,23,b);line(-1,0,13,0,a,3);line(7,-6,13,0,a,3);line(7,6,13,0,a,3)
 }else if(id==='Map'){
  for(let j=-1;j<=1;j++)bar(j*8-4,-10,8,20,j?s:k)
  line(-9,6,2,-4,a,2);dot(3,-4,3,red)
 }else if(id==='Dressing'){
  bar(-15,-9,30,20,'#a5aba6');bar(-15,-11,30,18,paper);bar(-3,-9,6,14,'#9d3831');bar(-7,-5,14,6,'#9d3831')
 }else{for(let j=-1;j<=1;j++){bar(-12,j*8,24,2,s);bar(j*6-2,j*8-2,5,6,k)}}
 c.restore()
}
function consolePanel(){
 const {screen,opts}=panel,inv=screen==='Inventory'
 rect(0,0,640,480,'#050d12f7')
 for(let j=0;j<640;j+=24)line(j,0,j,480,'#20313b44')
 function card(x,y,w,h,on){
  rect(x,y,w,h,on?'#e8c792':'#4a6267');rect(x+2,y+2,w-4,h-4,on?'#29434a':'#101e26')
  if(on)rect(x,y,5,h,'#efbd73')
 }
 word('N P I    /    '+screen.toUpperCase(),26,43,23,paper);word(stamp(g.sec),499,43,20,green,'right')
 rect(524,13,92,39,'#283e43');word(screen==='Options'?'Close':'Back',570,39,18,paper,'center')
 line(23,62,616,62,'#6e8482',2)
 let hp=p.hp>65?green:p.hp>30?'#efb256':red
 card(24,82,210,120);word('KIT LAU',41,111,19);word('HP '+p.hp,216,111,16,hp,'right')
 for(let j=0;j<174;j++){let d=(j+time*49)%85;rect(42+j,145+(d<21?sin(d*.61)*17*sin(d*.15):sin(d*.3)),1.6,2,hp)}
 word(p.hp>65?'FINE':p.hp>30?'CAUTION':'DANGER',42,185,16,hp)
 card(24,215,210,125);word('EQUIPPED',41,241,14,green);instrumentIcon(g.tool,54,274);word(kit[g.tool].name,79,279,16);word('PWR '+(cheat?'∞':g.cells)+'   TIPS '+(cheat?'∞':g.tips),41,319,15,'#e8c792')
 panel.boxes=[]
 opts.forEach(([s],i)=>{
  let x=inv?249+(i%2)*190:249,y=inv?82+(i>>1)*135:82+i*53,w=inv?177:367,h=inv?123:46
  panel.boxes.push([x,y,w,h]);card(x,y,w,h,i===choice)
  if(inv){
   c.save();c.translate(x+88,y+49);c.scale(2.15,2.15)
   if(i===3)symbol(s,0,0);else instrumentIcon(i,0,0)
   c.restore();word(s,x+88,y+104,17,paper,'center')
   if(i===g.tool||i===3)word(i===3?'×'+g.med:'E',x+158,y+23,15,green,'right')
  }else{symbol(s,x+34,y+23);word(s,x+71,y+30,21,i===choice?paper:'#b1c5c5');if(i===choice)word('›',x+332,y+31,24,'#efbd73')}
 })
 card(24,356,592,103)
 let note=inv?(choice===3?'Restores up to 55 HP.':kit[choice].note):objective()
 word(inv?(choice===3?'FIRST AID':choice===0?'EQUIP   /   1 TIP':'EQUIP   /   '+kit[choice].cost+' POWER'):names[g.room],41,380,15,green)
 let str='',y=403
 for(let a of note.split(' ')){if((str+a).length>56){word(str,41,y,16);str='';y+=21}str+=a+' '}word(str,41,y,16)
}
function help(){
 menu('Controls','',[['Sound   '+(sound?'On':'Off'),()=>{sound=!sound;sound?ac?.resume():ac?.suspend();help()}],['Back',fileDesk]],fileDesk)
 panel.guide=true
}
function drawGuide(){
 rect(10,9,620,462,'#09151bfa')
 word('Controls',32,47,25,paper,'left','Georgia')
 let rows=[['Action','Touch','Keyboard'],['Move','Slide up / down','W / S'],['Turn','Slide left / right','A / D'],['Quick turn','Back + ACT','S + K'],['Run','Forward + hold ACT','W + hold K'],['Interact','Tap ACT','K'],['Attack','Hold AIM + tap ACT','Hold J + K'],['Switch tool','Tap tool name','R'],['Map','Tap mini-map','M'],['Menu / back','Options / Cancel','I / Esc']]
 rows.forEach((row,i)=>{
  let y=56+i*32
  rect(26,y,588,31,i===0?'#2d444a':i%2?'#14272f':'#101e24')
  row.forEach((t,j)=>word(t,[39,207,451][j],y+22,16,i&&!j?'#d5c098':i?paper:green))
 })
 panel.top=381
 panel.opts.forEach(([t],i)=>{rect(26,381+i*41,588,39,choice===i?'#385451':'#19282e');word((choice===i?'›  ':'   ')+t,41,406+i*41,16,paper)})
}
function leave(){
 menu('Return to main menu?', 'Save here and return to the title screen? Choose Continue to pick up where you left off.',[['Keep playing',bag],['Save and return',()=>{save();title();choice=1}]],bag)
}
function map(back=closePanel){menu('Laboratory Block',objective(),[['Return',back]],back);panel.map=true;chartView.k=1;centreMap();dragMap=null}
function points(r=g.room){
 let out=[],pos=layouts[r][4],spots=layouts[r][5]
 links[r].forEach((dest,j)=>{if(dest>=0)out.push({x:pos[j][0],y:pos[j][1],name:dest==8?'Pier gate':(r===0&&dest===12||r===12&&dest===0)?'Lift to '+(r?'G/F':'4/F'):names[dest],dest,j})})
 objects[r].forEach((id,j)=>{let key=r+'-'+j;if(id&&(!g.taken[key]||['mei','bo','laser'].includes(id)))out.push({x:spots[j][0],y:spots[j][1],key,id,name:objNames[id]})})
 return out
}
const dist=o=>hypot(o.x-p.x,o.y-p.y)
function facing(o){return (o.x-p.x)*sin(p.a)+(o.y-p.y)*cos(p.a)>.34*dist(o)}
function near(){
 const fx=sin(p.a),fy=cos(p.a)
 let best,score=Infinity
 for(let o of points()){
  const door=o.dest!=null
  let dx=o.x-p.x,dy=o.y-p.y
  if(door){
   // Aim at the closest part of the opening rather than a single dot.
   let edge=v=>Math.sign(v)*Math.max(0,abs(v)-.76)
   if(o.j<2)dx=edge(dx);else dy=edge(dy)
   let out=[fy,-fy,-fx,fx][o.j]
   if(out<-.08)continue
  }
  let d=hypot(dx,dy)
  if(d>=1.93)continue
  let offset=door?.46:.115
  let angle=((dx*fx+dy*fy)+offset)/Math.max(.001,hypot(dx+offset*fx,dy+offset*fy))
  if(angle<.34)continue
  let k=door?1:Math.max(0,1-.62/Math.max(.01,d))
  if(!clearPath(p,{x:p.x+dx*k,y:p.y+dy*k},0))continue
  let rank=d-.61*angle
  if(rank<score){best=o;score=rank}
 }
 return best
}
function enter(o){
 let r=o.dest
 if(r===8)return g.escape?ending():say('Pier gate','Clear the last missing staff record at *G04 security*.')
 if(r===0&&g.room===12&&!g.key)return say('Lift','No power. Reset the *relay* in the *tank room*.')
 if(r===7&&g.open&&!g.laser)return say('Relay access','The image of the door keeps sliding off its hinges. The *scan laser* is still in the bays.')
 if(r===7&&!g.open)return say('Relay access','Finish the demonstration on the *437 projector*.')
 if(g.boss&&!g.down&&g.room==7)return say('Sealed','Silence the echo first.')
 let j=links[r].indexOf(g.room),[x,y]=layouts[r][4][j]
 clearInput();p.x=x+(j===2?.83:j===3?-.83:0);p.y=y+(j===0?-.88:j===1?.88:0);p.a=[PI,0,PI/2,-PI/2][j];p.moving=false
 g.room=r;rev=+(p.y<0);settle();fade=1.12;wave=null;captionTime=cool=0;fx(210,39,.9,.34,true);fx(88,45,1,.17)
 if(!g.vis.includes(r))g.vis.push(r)
 save()
}
// Live intercom sequences share the character renderer with a tight portrait camera.
function transmission(who,script,after){
 let lineNo=0
 function show(){
  let [speaker,body]=script[lineNo]
  menu(speaker,body,[['Continue',()=>{if(++lineNo<script.length)show();else{panel=null;after?.()}}]])
  panel.feed={who,start:time,index:lineNo,skip:()=>{panel=null;after?.()}}
  fx(860,260,.08,.06,true)
 }
 show()
}
function renderFeed(){
 const {who,start,index}=panel.feed,t=time-start,other=panel.title==='You',face=other?'kit':who
 let im=imgs[face==='mei'?'r101':face==='bo'?'r131':face==='kit'?'r62':'r71']
 rect(0,0,640,480,'black')
 let z=1.13+Math.min(.08,t*.018)
 if(im.naturalWidth)c.drawImage(im,320-320*z,224-240*z,640*z,480*z)
 rect(0,0,640,480,other?'#10162270':'#00182280')
 let person={portrait:face,x:other?.21:-.22,y:0,a:PI+(other?.43:-.39)+.055*sin(time*2.9),hp:100,lean:.06+.047*sin(time*3.2),speaking:t<panel.body.length*.037}
 depth.fill(1e5);pixels.data.fill(0);actor(person);ink.putImageData(pixels,0,0);c.drawImage(cast,0,0)
 if(!other){
  for(let j=0;j<7;j++)rect(0,(j*53+time*50)%345,640,2,'#81cfde12')
  rect(0,0,640,480,'#42999c17')
 }
 rect(0,0,640,56,'#010405');rect(0,345,640,135,'#010405')
 dot(28,28,4,other?green:red);word(other?'LOCAL':who==='dispatch'?'TANK 08   /   RETURN FEED':'INTERCOM   /   LIVE',44,34,15,green)
 word('I   SKIP…',607,34,15,paper,'right')
 word(panel.title,30,374,20,'#f0c782')
 let y=403,s=''
 for(let a of panel.body.split(' ')){if((s+a).length>53){word(s,30,y,18);s='';y+=25}s+=a+' '}
 word(s,30,y,18)
 panel.top=410
}
function rescuePerson(id){
 let mei=id==='mei',name=mei?'Mei':'Bo'
 if(g[id])return say(name,'The emergency call light has gone out. '+name+' made it to the stairs.')
 if(g.escape)return say('No answer','The security circuit has gone dark.')
 if(mei&&!g.reserve)return transmission(id,[
 ['Mei','Kit? The fire shutter came down while I was checking the centrifuges. I can hear the lift announcing the same floor over and over.'],
 ['You','The release panel is dead. I’ll look for the reserve cells in the rotor.']])
 menu(name+'   /   Distress call',mei?'The rotor cells fit the shutter release. A woman taps twice against the steel.':'A voice from the washroom intercom. “My hand is cut. Can you slide something under the door?”',
 [[mei?'Raise shutter':'Pass dressing  × 1',()=>{
 if(!mei&&!g.med)return say('Empty kit','Find a *dressing*, then return to Bo. There may be one at the other end of this room.')
 if(!mei)g.med--
 g[id]=true
 transmission(id,mei?[
 ['Mei','It’s moving. I can get under it. Kit, I saw you leave with the evacuation team. Who’s holding the switch?'],
 ['You','I woke up in the meeting room. I’m wearing his coat.'],
 ['Mei','Look down. That sofa went into storage on Tuesday. You’re inside the last walk he recorded. But you just opened a real door.'],
 ['You','Then get to the pier. Wait for a second gate.']]:[
 ['Bo','Thanks. I can hold the rail now. Did you hear those knocks? Eight does that when she wants me to lift the lid.'],
 ['You','I hear them every time I touch a door.'],
 ['Bo','I’ve been watching the tank camera. Every time you stop walking, she stops changing colour.'],
 ['You','Take the stairs, Bo. Please leave the camera on.']
 ],()=>{g.tips+=4;say(name+'   /   Clear',name+' reached the stairs. A sleeve of *four tips* was left at the panel.')})
 }],back],closePanel)
}

function interact(){
 let o=near();if(!o)return
 if(o.dest!=null)return enter(o)
 let {id,key}=o
 if(id==='mei'||id==='bo')return rescuePerson(id)
 if(id==='laser'){
  if(g.laser)return say('Empty cradle','The scan laser is already in your kit.')
  g.laser=true;g.cells+=6;setKit();equip(2)
  return transmission('dispatch',[
   ['Kit Lau · Recording','Eight learnt my walk in six trials. On the seventh, a second copy of me appeared in the tank room. It would never let her leave.'],
   ['Kit Lau · Recording','I found the mistake in the recording. Every time she got close to the gate, I reached in to stop her. She learnt that too.'],
   ['You','The scan laser is still tracking his outline. If I freeze the image, I can erase it.']
  ],()=>say('Scan laser   /   +6 power','The laser replaces the mixer. Freeze an echo with the *strobe*, then switch to the *laser* for a stronger hit.'))
 }
 if(files[id])return read(id)
 if(id=='cell'||id=='med'){
  g.taken[key]=1;if(id=='cell'){g.cells+=2;g.tips+=6}else g.med++
  fx(590,1020,.14);return say(objNames[id],id=='cell'?'Two power cells and six pipette tips.':'A sealed dressing. Use it from Options.')
 }
 function clue(id){return ['Review '+objNames[id],()=>read(id,interact)]}
 function pick(body,answers,index,done,fail){
  let note=id==='rotor'?'balance':id==='scope'?'wiring':id==='gate'?'report':'notes'
  menu(objNames[id],body,[...answers.map((s,i)=>[s,()=>i===index?done():say('Mismatch',fail,interact)]),...(g.files.includes(note)?[clue(note)]:[]),back],closePanel)
 }
 if(id==='rotor'){
  if(g.reserve)return say('Empty rotor','Both cells are in your inventory.')
  return pick('A six-place rotor. One slot at *12 o’clock* is empty. Which socket balances it? The diagram is at the north end.',['2 o’clock','6 o’clock','8 o’clock'],1,()=>{g.reserve=true;g.cells+=6;say('Reserve power','Recovered *six charges* for your tools.')},'Look for the socket directly across the centre.')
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
  if(g.open)return say('Projector','Trial complete. The scan laser can clear the relay door.')
  if(!g.image||!g.trace)return say('Missing input',objective())
  return pick('Underfoot, *large black squares on white*. Which skin pattern matches both *scale and contrast*?',['Fine pepper specks','Uniform grey','Broad dark patches on pale skin'],2,()=>{g.open=true;say('Trial complete','Something knocks eight times. I see a *scan laser* in the behaviour bays. Go *south* twice, then *east* through the curtains. On the screen my coat takes on the pattern of the tiles.')},'Compare the size of each mark and the difference between light and dark.')
 }
 if(id==='link'){
  if(g.key||g.rescue)return say('Tank link',g.rescue?'Pier gate paired.':'Power disconnected.')
  return menu('Tank interlock','The tank has an outlet to the bay. Pair it with the pier gate? A red tag reads KEEP SHUT DURING TRIALS.',[['Pair the gates',()=>{g.rescue=true;say('Paired','*Both gates* will open together. For a moment I can taste salt.')}],back],closePanel)
 }
 if(id==='relay'){
  if(g.key)return say('Emergency power','Lift online.')
  if(!g.boss){g.boss=true;g.en[7]=[enemy(1,-2,2)];return say('Feedback','My reflection steps out of the glass. There is a pale arm where its face should be.\n\nIt reaches down, palm open. Just as it did on the seventh trial.')}
  if(!g.down)return say('Feedback','Silence the echo first.')
  return menu('Transfer power?',g.rescue?'Both gates paired.':'The tank will stay shut. Its *interlock* is in the *south-west* corner. You cannot change it after transfer.',[['Power the lift',()=>{g.key=true;g.en[9]=[enemy(.35,-2)];g.en[0]=[enemy(.5,-2,1)];say('Lift online','Back through the *bays*, head *west* to the junction, then *south* to the *lift lounge*.')}],back],closePanel)
 }
 if(id==='gate'){
  if(g.escape)return say('Roll call','Gate open.')
  if(!g.files.includes('roll'))return say('Missing negatives','Retrieve the *G03 evacuation negatives* first.')
  return pick('Deleting the false frame ends all rescue calls. Check the *duty log*.\n\n22.11   Kit enters lift\n22.12   Empty lift, no reflection\n22.13   Kit leaves by pier',['22.11','22.12','22.13'],1,()=>{g.escape=100;say('Archived roll call','*Dr Kit Lau left at 22.13.*\n\nThe picture shows my face. I am standing here, looking at it.\n\nThe *south gate* is open for *100 seconds*.')},'Which frame was taken in a room without a mirror?')
 }
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,0)}
function ending(){
 mode='end';checkpoint=null;try{localStorage.removeItem('deadAir15Auto')}catch{}
 say('Pier camera   /   LIVE','The gate opens. No one walks through.\n\nIn the black glass I see the meeting room fold away. My white sleeve is a ripple of colour travelling down one of eight arms.\n\nKit got out. I am the one who learnt the way.',()=>{
 let voices=g.mei&&g.bo?(g.rescue?'Mei holds a torch over the rail. Bo taps twice on the steel. I flash two white bands back. He laughs. “There you are.”':'Mei and Bo reach the pier. They hear me knock twice through the drain. Bo turns back for the stairs.'):g.mei?'Mei waits beside the second gate, calling Bo’s name.':g.bo?'Bo counts the people on the pier again. He is still one short.':'Two unanswered calls blink on the console.'
 let final=g.rescue?'The second gate lifts. I taste the sea.':'The outlet stays shut. Back on the sofa I wake to the sound of two knocks.'
 menu(g.rescue?'Ending A   /   Open water':'Ending B   /   Another night',final+'\n\n'+voices+'\n\n'+stamp(g.sec)+'   ·   '+g.kills+' silenced   ·   '+(+!!g.mei + +!!g.bo)+'/2 rescued',[['Title screen',title]])
 })
}
function die(){
 mode='end';fx(170,26,1.4,.3)
 menu('Signal lost',p.hp<=0?'The echo has your face.':'The gate has sealed.',[['Retry checkpoint',()=>restore()],['Title screen',title]])
}
const kit=[
 {name:'Pipette',short:'TIPS',cost:0,radius:4.5,delay:.46,color:'#ffda89',action:'Fire',note:'Fire a tip or counter a lunge. With no tips left, move close for a jab.'},
 {name:'Lab strobe',short:'STROBE',cost:1,radius:5,delay:.36,color:'#84e4ff',action:'Freeze',note:'Freeze echoes in front of you for four seconds. The relay creature breaks free sooner. Use your third tool while they glow blue.'},
 {name:'Vortex mixer',short:'VORTEX',cost:2,radius:3.12,delay:1.06,color:'#ef9984',action:'Pulse',note:'Send out a pulse that knocks echoes back. Frozen echoes shatter for extra damage. Get close before using it.'}
]
const mixer=kit[2],laser={name:'Scan laser',short:'LASER',cost:1,radius:7,delay:.72,color:'#ff6671',action:'Scan',note:'Cut through an echo. Frozen targets take more than double damage.'}
function setKit(){g.tips??=14;if(g.key||g.boss||g.room===7)g.laser=true;kit[2]=g.laser?laser:mixer}
function range(u){return u===kit[0]&&!g.tips&&!cheat?1.59:u.radius}
let wave=null,caption='',captionTime=0
function hint(s){caption=s;captionTime=1.05}
function equip(n){
 g.tool=n;hint(kit[n].name);fx(320+n*115,170,.16,.13,true)
}
function reachable(e,n=g.tool){return e.hp>0&&facing(e)&&clearPath(e,p,0,n===0?.86:1.19)}
function closest(){return g.en[g.room].filter(e=>reachable(e)).sort((a,b)=>dist(a)-dist(b))[0]}
function attack(){
 if(cool>0)return
 let n=g.tool,u=kit[n],targets=g.en[g.room].filter(e=>reachable(e)&&dist(e)<=range(u)).sort((a,b)=>dist(a)-dist(b))
 if(!cheat&&g.cells<u.cost){equip(0);hint('Low power · Pipette');return}
 if(!targets.length){hint('Move closer');fx(160,90,.17,.05);return}
 let e=targets[0];p.a=Math.atan2(e.x-p.x,e.y-p.y)
 if(!cheat)g.cells-=u.cost
 let dry=!cheat&&!n&&!g.tips;if(!cheat&&!n&&!dry)g.tips--;g.used++;cool=u.delay
 wave={x:p.x,y:p.y,a:p.a,n,age:0,hits:[],dry}
 if(!n){targets.length=1;fx(1300,90,.12,.16,true);fx(510,110,.09,.08)}
 if(u===laser){targets.length=1;fx(2100,210,.24,.1)}
 if(n===1){fx(2100,430,.26,.15,true);fx(1820,2340,.24,.05)}
 if(u===mixer){fx(90,310,.39,.23);fx(165,42,.73,.26);fx(570,56,.7,.32,true)}
 let surge=false,combo=false,counter=false
 for(let v of targets){
  let boss=v.type==2,old=v.hp
  if(n===1){
   v.ice=boss?2.25:4;v.wind=v.stun=0
  }else{
   let reflect=n===0&&v.wind>0,shatter=n===2&&v.ice>0
   combo||=shatter;counter||=reflect
   v.hp-=shatter?(u===laser?7:5):reflect?3:u===laser?3:dry?1:2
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
 else if(counter){hint('COUNTER');fx(768,750,.68,.11)}
 else if(n===1)hint('Frozen · Switch tools')
 else if(u===laser)hint('Scan hit');else if(n===2)hint('Pulse × '+targets.length)
 else captionTime=0
 if(surge){fx(135,29,1,.32);say('Feedback surge','It tears itself free of the last cable. Freeze it with the strobe, then fire the laser. The pipette can counter its lunge.')}
}
function effects(){
 if(wave){
  let {x,y,a,n,age,hits}=wave,u=kit[n],t=Math.min(1,age/.54)
  c.save();c.globalAlpha=(1-t)*.88
  if(!n||u===laser){
   for(let [X,Y] of hits){
    let [i,j]=project(x+sin(a)*.68,y+cos(a)*.68,1.28),[l,m]=project(X,Y,1.24)
    if(u===laser){line(i,j,l,m,u.color,7);line(i,j,l,m,paper,2)}
    else if(!wave.dry){let f=Math.min(1,t*3);line(i+(l-i)*f,j+(m-j)*f,i+(l-i)*(f-.12),j+(m-j)*(f-.12),u.color,4)}
   }
  }else for(let j=0;j<3;j++){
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
function instrumentIcon(n,x,y,preview=false){
 c.save();c.translate(x,y)
 let k=preview?laser.color:kit[n].color
 if(!n){
  c.rotate(.58);rect(-4,-9,8,12,paper);rect(-3,-13,6,4,'#53bcca');rect(-2,2,4,5,'#53bcca');poly([[-2,7],[2,7],[0,14]],k)
 }else if(preview||kit[n]===laser){
  rect(-13,-7,18,10,paper);rect(-10,2,6,9,'#799398');rect(3,-5,5,6,k);line(8,-2,16,-2,k,2)
 }else if(n===1){
  rect(-12,-8,24,16,'#70929a');rect(-9,-5,18,10,k)
  for(let i=-1;i<=1;i++)line(i*6,-10,i*8,-14,k)
 }else{
  rect(-11,-4,22,14,'#72868c');rect(-11,-4,22,3,paper);rect(-6,-10,12,6,k);dot(5,4,3,'#241e19');rect(-8,3,6,2,green)
 }
 c.restore()
}
function toolHUD(o){
 let u=kit[g.tool],e=closest(),can=e&&dist(e)<=range(u)
 rect(463,442,177,38,'#19252b')
 rect(464,441,175*(1-Math.min(1,cool/(wave?kit[wave.n].delay:1.08))),2,u.color)
 instrumentIcon(g.tool,482,462)
 word(u.short+'  '+(cheat?'∞':g.tool?g.cells:g.tips)+'  ↻',563,467,16,u.color,'center')
 let counter=e&&e.wind>0&&g.tool===0&&can
 let text=counter?'COUNTER!':captionTime>0?caption:aiming()?(!e?'No echo':!can?'Move closer':cool>0?'Recovering':!g.tool&&!g.tips&&!cheat?'Jab':u.action):o?'◇ '+o.name:''
 if(text)word(text,305,467,Math.min(16,475/text.length),counter?red:paper,'center')
}
function update(dt){
 if(mode!='play'||panel)return
 if(fade>0){if((fade-=dt)<=0)fx(400,55,.34,.35,true);return}
 g.sec+=dt;if(g.escape&&(g.escape-=dt)<=0)return die()
 cool=Math.max(0,cool-dt);hurt=Math.max(0,hurt-dt);captionTime-=dt
 if(wave&&(wave.age+=dt)>.56)wave=null
 let e=closest(),turn=stick.id!=null?stick.x:(keys.d?1:0)-(keys.a?1:0),walk=stick.id!=null?(waitBack&&stick.y<0?0:stick.y):(keys.w?1:0)-(keys.s&&!waitBack?1:0)
 if(p.pivot){
  let b=p.pivot;b.t+=dt;let u=Math.min(1,b.t/.44)
  p.a=b.from+PI*u*u*(3-2*u)
  if(u===1)delete p.pivot
 }else{
 p.moving=!!walk&&!aiming()
 if(aiming()&&e&&!turn)p.a=Math.atan2(e.x-p.x,e.y-p.y)
 else p.a+=dt*turn*2.62
 if(p.moving){
 let speed=walk*(walk<0?1.32:running()?3.7:1.85)
 let X=p.x,Y=p.y,before=p.walk
 p.x+=dt*speed*sin(p.a);p.y+=dt*speed*cos(p.a);clamp(p)
 let advance=(p.x-X)*sin(p.a)+(p.y-Y)*cos(p.a)
 p.moving=abs(advance)>.0001
 p.walk+=advance*PI/(running()?.91:.67)
 if(Math.floor(before/PI)!=Math.floor(p.walk/PI))fx(290,77,.21,.26,true)
 }
 p.turning=!!turn&&!p.moving
 if(p.turning)p.walk+=dt*9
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
let waitBack=false
function quickTurn(){
 if(p.pivot||waitBack)return
 waitBack=true
 p.pivot={t:0,from:p.a};p.turning=p.moving=false;pending.clear();fx(230,80,.24,.12,true)
}
function confirmSkip(){
 let previous=panel
 let resume=()=>{panel=previous;choice=0;if(panel?.feed)panel.feed.start=time-.85}
 menu('Skip scene?','',[['Keep watching',resume],['Skip scene',previous?.feed?.skip||finishIntro]],resume)
 panel.skipPrompt=true
}
function press(k){
 audio()
 if(mode==='intro'&&!panel){if(k==='k'||k==='i')confirmSkip();return}
 if(panel?.feed){
  if(['i','escape'].includes(k))return confirmSkip()
  if(k==='k'&&time-panel.feed.start<.85)return
 }
 if(mode=='title'){
 let list=starts()
 if(k=='w'||k=='s'){choice=(choice+list.length+(k=='w'?-1:1))%list.length;fx(330,230)}
 else if(k=='k')list[choice][1]()
 return}
 if(panel){
 if(panel.map){
  if(['k','escape','i','m'].includes(k))panel.back()
  else{let d=80/chartView.k;chartView.x+=k==='d'?d:k==='a'?-d:0;chartView.y+=k==='s'?d:k==='w'?-d:0;boundMap()}return}
 if(panel.screen==='Inventory'&&'wasd'.split('').includes(k)){choice^='ws'.includes(k)?2:1;fx(440,320);return}
 if(k=='w'||k=='s'||k=='a'||k=='d'){choice=(choice+panel.opts.length+('wa'.includes(k)?-1:1))%panel.opts.length;fx(440,320,.07,.043)}
 if(k=='k'||(['escape','i'].includes(k)&&!panel.back&&panel.opts.length==1))panel.opts[choice][1]()
 else if(['escape','i','m'].includes(k)&&panel?.back)panel.back()
 return
 }
 if(fade>0)return
 
 if(k=='i')return bag()
 if(k=='m')return map()
 if(k=='r')equip((g.tool+1)%3)
 if(p.pivot)return
 if((k==='s'||k==='shift')&&keys.s&&keys.shift)return quickTurn()
 if(k==='s'&&pending.size)return quickTurn()
 if(k=='k')aiming()?attack():interact()
}
const keyname=e=>({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',' ':'k',enter:'k',e:'k',tab:'i',z:'j',x:'k'})[e.key.toLowerCase()]||e.key.toLowerCase()
const keyboard=new Map(),fingers=new Map(),controls=[...document.querySelectorAll('nav button')]
const pending=new Map(),holdMs=195
function running(){return keys.shift||[...pending.values()].some(t=>performance.now()-t>=holdMs)}
function beginAct(id){
 if(mode!=='play'||panel||aiming()){press('k');return}
 if(fade<=0&&(keys.s||stick.y<-.35))return quickTurn()
 if(fade<=0&&!pending.size&&!p.pivot)pending.set(id,performance.now())
}
function endAct(id,valid){
 let t=pending.get(id);pending.delete(id)
 if(valid&&t!=null&&!p.pivot&&performance.now()-t<holdMs&&mode==='play'&&!panel&&!aiming()&&fade<=0)interact()
}
let lastLayout=''
function labels(){
 let state=panel?.feed?'feed':panel?'menu':mode==='intro'?'intro':mode==='title'?'title':aiming()?'aim':running()?'run':'play'
 if(state===lastLayout)return
 lastLayout=state
 for(let b of controls){
  if(b.id==='k')b.innerHTML=({feed:'NEXT',menu:'CONFIRM',title:'CONFIRM',intro:'SKIP',aim:'USE',run:'RUN',play:'ACT<small>HOLD TO RUN</small>'})[state]
  if(b.id==='i'){b.textContent=panel?.feed?'SKIP…':panel?'CANCEL':'OPTIONS';b.disabled=mode==='title'||mode==='intro'&&!panel}
  if(b.id==='j')b.disabled=state!=='aim'&&state!=='play'&&state!=='run'
 }
}
const pad=document.getElementById('stick'),nub=document.getElementById('nub')
const stick={id:null,x:0,y:0,dir:'',repeat:0}
function resetStick(){
 Object.assign(stick,{id:null,x:0,y:0,dir:''})
 pad.className='';nub.style.transform=''
}
function slide(e){
 if(e.pointerId!==stick.id)return
 let b=pad.getBoundingClientRect(),r=b.width/2
 let x=(e.clientX-b.left-r)/r,y=(r+b.top-e.clientY)/r,d=hypot(x,y)
 let shift=Math.min(1,d/.72)/Math.max(.0001,d)
 nub.style.transform='translate('+(x*shift*52)+'%,'+(-y*shift*52)+'%)'
 let axis=a=>Math.sign(a)*Math.min(1,Math.max(0,(abs(a*shift)-.16)/.84))
 let back=stick.y<-.35
 stick.x=axis(x);stick.y=axis(y)
 if(stick.y>=-.08&&!keys.s)waitBack=false
 if(mode==='play'&&!panel){
  if(!back&&stick.y<-.35&&pending.size&&fade<=0)quickTurn()
  return
 }
 let dir=d<.29?'':abs(x)>abs(y)?x>0?'d':'a':y>0?'w':'s'
 if(dir!==stick.dir){stick.dir=dir;stick.repeat=time+.4;if(dir)press(dir)}
}
pad.onpointerdown=e=>{
 if(stick.id!=null)return
 e.preventDefault();audio();stick.id=e.pointerId;pad.className='active'
 try{pad.setPointerCapture(e.pointerId)}catch{}
 slide(e)
}
pad.onpointermove=slide
function syncKeys(){
 for(let k in keys)keys[k]=false
 for(let k of keyboard.values())keys[k]=true
 for(let b of fingers.values())if(b)keys[b.id]=true
 if(!keys.s&&stick.y>=-.08)waitBack=false
 for(let b of controls)b.className=keys[b.id]?'on':''
}
function clearInput(){
 resetStick();pending.clear();keyboard.clear();fingers.clear();syncKeys()
 waitBack=false;if(p)p.turning=p.moving=false
}
function release(e){
 if(e.pointerId===stick.id){resetStick();syncKeys()}
 if(fingers.delete(e.pointerId)){syncKeys();endAct(e.pointerId,e.type==='pointerup')}
}
onkeydown=e=>{
 let k=keyname(e)
 if(!'w a s d shift escape i j k m r'.split(' ').includes(k)||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 if(e.repeat)return
 keyboard.set(e.code||e.key,k);syncKeys()
 if(k==='k')beginAct(e.code||e.key);else press(k=='escape'&&!panel?'i':k)
}
onkeyup=e=>{keyboard.delete(e.code||e.key);syncKeys();endAct(e.code||e.key,true)}
onblur=()=>{clearInput();if(mode=='play'&&!panel&&fade<=0)bag()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onblur()})
for(let ev of ['resize','pagehide','orientationchange'])window.addEventListener(ev,clearInput)
for(let ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,release,true)
for(let ev of ['touchend','touchcancel'])document.addEventListener(ev,e=>{
 if(!e.touches.length){resetStick();for(let id of fingers.keys())pending.delete(id);fingers.clear();syncKeys()}
},{capture:true,passive:true})
for(let ev of ['contextmenu','gesturestart','gesturechange','gestureend','selectstart','dblclick','dragstart','touchstart','touchmove','touchend'])document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false})
for(let b of controls){
 b.onpointerdown=e=>{
  e.preventDefault();audio()
  fingers.set(e.pointerId,b);syncKeys()
  try{b.setPointerCapture(e.pointerId)}catch{}
  if(b.id==="k")beginAct(e.pointerId);else press(b.id)
 }
}
cv.onpointermove=e=>panMove(e)
cv.onpointerup=e=>panMove(e,true)
cv.onpointercancel=()=>dragMap=null
cv.onwheel=e=>{if(panel?.map){e.preventDefault();chartView.k*=Math.exp(-e.deltaY*.001);boundMap()}}
cv.onpointerdown=e=>{let r=cv.getBoundingClientRect(),y=(e.clientY-r.top)*480/r.height
 let x=(e.clientX-r.left)*640/r.width
 if(panel?.feed&&x>=470&&y<62){confirmSkip();return}
 if(panel?.map){panStart(e,x,y);return}
 if(panel?.screen){
  if(x>=514&&y<=62){panel.back();return}
  let n=panel.boxes?.findIndex(([u,v,w,h])=>x>=u&&y>=v&&x<u+w&&y<v+h)
  if(n>=0){choice=n;press('k')}return
 }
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
 if(panel){if(panel.top==null)return;let i=Math.floor((y-panel.top)/(panel.guide?41:32));if(i>=0&&i<panel.opts.length)choice=i;else if(panel.opts.length>1)return}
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
 word('v1.8.0',621,455,13,'#9e9994','right');word('A  G A M E  B Y  H I U W O',320,455,13,'#9e9994','center')
}
function drawPanel(){
 if(panel.guide)return drawGuide();if(panel.feed)return renderFeed();if(panel.map)return atlas()
 if(panel.screen)return consolePanel()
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
 if(g.room===7){
  for(let i=0;i<3;i++)for(let j=0;j<8;j++){
   let [x,y,z]=project(-2.67+.37*sin(time+j*17),-1.28+1.82*i+.45*cos(j*33),1.11)
   if(z>1)line(x-14/z,y,x+14/z,y-.5,'#8dece980')
  }
 }
 for(let b of points()){
 if(b.id&&!unfinished(b))continue
 let [x,y,d]=project(b.x,b.y,b.id?1.11:1.58)
 if(d<1.5||x<0||x>640||y<0||y>441)continue
 if(b.j===1&&!southView()||b.j===0&&southView())continue
 if(b.id&&!visibleSpot(g.room,rev,Number(b.key.split('-')[1])))continue
 if(b.id){
 let X=b.x,Y=b.y
 function q(dx,dy,z){return project(X+dx,Y+dy,z)}
 function cube(w,h,k,top){
 let corners=[[-w,-.14],[w,-.14],[w,.14],[-w,.14]],f=corners.map(([i,j])=>q(i,j,1)),t=corners.map(([i,j])=>q(i,j,1+h))
 for(let i=0;i<4;i++){let j=(i+1)%4;poly([f[i],f[j],t[j],t[i]],k)}
 poly(t,top)
 }
 if(b.id==='relay'||b.id==='link'){cube(.243,.236,'#303936','#aeb9ab');let [u,v]=q(0,0,1.24);rect(u-6,v-2,12,4,green)}
 else if(b.id==='mei'||b.id==='bo'){
  cube(.133,.315,'#203340','#96bed0');let [u,v]=q(0,0,1.34)
  dot(u,v,5+2*sin(time*5),'#78d9fb');word('SOS',u,v-11,13,'#a0edff','center')
 }
 else if(b.id==='laser'){
  cube(.255,.14,'#28435b','#b3c9d4');let [u,v]=q(0,0,1.16)
  instrumentIcon(2,u,v,true)
 }
 else if(b.id=='cell'){cube(.09,.19,'#1e4c59','#e5be62');let [u,v]=q(0,0,1.21);word('+',u,v,13,'#ffdf72','center')}
 else if(b.id=='med'){cube(.145,.125,'#979789','#ded6bb');poly([q(-.106,-.026,1.13),q(.106,-.026,1.13),q(.106,.026,1.13),q(-.106,.026,1.13)],'#b53325');poly([q(-.028,-.102,1.13),q(.028,-.102,1.13),q(.028,.102,1.13),q(-.028,.102,1.13)],'#b53325')}
 else if(files[b.id])cube(.105,.008,'#b5ad90','#d9d2b4')
 else if(b.id!='lock'&&b.id!='relay'){cube(.152,.18,'#222326','#636050');let [u,v]=q(0,0,1.19);rect(u-2,v-1,4,2,red)}
 }
 let a=3+3*sin(time*3.5+b.y+b.x)
 if(!b.id){let [u,v]=project(b.x,b.y,2.29)
 let tag=b.name.startsWith('Lift to')?'LIFT':roomTags[b.dest].toUpperCase(),w=tag.length*8+14
 rect(u-w/2,v-13,w,19,'#061015df');word(tag,u,v+1,13,locked(b.dest)?'#ff9785':'#b3efdb','center');continue}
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
 miniMap();guidance()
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
 let dt=Math.min(.05,(now-last)/1000);time+=dt;last=now
 if(stick.dir&&!panel?.skipPrompt&&time>=stick.repeat&&(panel||mode==='title')){stick.repeat=time+.19;press(stick.dir)}
 labels();update(dt);c.imageSmoothingEnabled=false
 if(mode=='title')titleScreen();else if(mode=='intro')intro(panel?0:dt);else if(!panel?.feed)scene()
 if(panel)drawPanel()
 for(let y=0;y<480;y+=3)rect(0,y,640,1,'#00000021')
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
