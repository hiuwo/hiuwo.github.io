const cv=document.querySelector('canvas'),c=cv.getContext('2d'),PI=Math.PI,{sin,cos,abs,hypot,random}=Math,keys={},imgs={},paper='#efe5cd',red='#ff6854',green='#8ed6c2'
for(let id of [...Object.keys(views),'abyss']){let im=imgs[id]=new Image;im.src=id+'.jpg?v=39'}
let time=0,g,p,rev=0,mode='title',panel=null,choice=0,fade=0,cool=0,hurt=0,step=0,checkpoint,ac,sound=false
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function word(t,x,y,size=18,k=paper,align='left',font='monospace'){c.fillStyle=k;c.textAlign=align;c.font=size+'px '+font;c.fillText(t,x,y)}
function poly(q,k){c.fillStyle=k;c.beginPath();for(let [x,y] of q)c.lineTo(x,y);c.closePath();c.fill()}
function fx(h,f,d=.12,v=.09,n=false,loop=false){
 if(!ac||!sound)return
 let u=ac.createGain(),o=n?ac.createBufferSource():ac.createOscillator(),l=ac.createBiquadFilter(),t=ac.currentTime
 if(n){let a=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),b=a.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1;o.buffer=a;o.loop=loop}
 else o.type='triangle'
 let k=n?l.frequency:o.frequency;k.value=h;k.exponentialRampToValueAtTime(f,t+d)
 u.gain.value=v;if(!loop)u.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(l);l.connect(u);u.connect(ac.destination);o.start();if(!loop)o.stop(t+d)
}
function project(x,y,z){
 let a=views['r'+g.room+rev],v=a.map(row=>row[0]*x+row[1]*y+row[2]*z+row[3]),k=-426.6667/v[2]
 return [320+v[0]*k,240-v[1]*k,-v[2]]
}
let cheat=false,taps=0,notice=0
function aiming(){return !!keys.j||!!lock}
function boost(){if(cheat){p.hp=100}}
const names=['G/F   /   Lift lobby','G03   /   Print archive','G04   /   Security office','4/F   /   East corridor','401   /   Optical imaging','402   /   Neural recording','450   /   Meeting room','413   /   Deep sea unit','Street','4/F   /   South junction','403   /   Centrifuges','422   /   Behaviour bays','4/F   /   Lift lounge','4/F   /   Washroom','423   /   Osteology','424   /   Dissection','G/F   /   Grand atrium','G/F   /   Footbridge','P1   /   Car park']
const links=[[12,16,1,2],[-1,-1,-1,0],[-1,-1,0,-1],[6,9,4,5],[-1,-1,-1,3],[-1,-1,3,-1],[-1,3,-1,-1],[-1,15,-1,-1],[],[3,12,10,11],[-1,-1,-1,9],[14,-1,9,-1],[9,-1,0,13],[-1,-1,12,-1],[15,11,-1,-1],[7,14,-1,-1],[0,17,-1,-1],[16,18,-1,-1],[17,8,-1,-1]]
const objects=[
 ['phone','cell','directory',''],
 ['roll','','cell','film'],
 ['gate','report','','cell'],
 ['blood','cell','call','med'],
 ['wiring','scope','cell','letter'],
 ['probe','cell','chart','med'],
 ['desk','notes','lamp','med'],
 ['relay','cell','link','med'],[],
 ['sign','','',''],['balance','mei','cell','rotor'],['blind','','laser','med'],['','','call2',''],['mirror','med','bo','cell'],['bones','poseNote','cell','med'],['consent','med','tag','cell'],['honour','med','cell',''],[],['cell','parking','','med']]
const objNames={bones:'Teaching skeleton',poseNote:'Rail diagram',consent:'Consent form',tag:'Wrist tag',honour:'Dedication',parking:'Parking receipt',lamp:'Lamp switch',sign:'Wayfinding',balance:'Rotor diagram',rotor:'Sealed rotor',blind:'Seawater console',poster:'Visitor notice',call2:'Lift display',mirror:'Mirror',phone:'Intercom',mei:'Mei',bo:'Bo',laser:'Scan laser',cell:'Supply pack',med:'Dressing',directory:'Directory',roll:'Ferry manifest',film:'Ink transfer',gate:'Shutter override',report:'Duty log',blood:'Boot print',call:'Lift notice',wiring:'Microscope notebook',scope:'Image splitter',letter:'Loose page',probe:'Neural archive',chart:'Spike raster',desk:'Projector',notes:'Trial log',relay:'Tank console',link:'Dive log'}
function enemy(x,y,type=0){return{x,y,a:PI,hp:[3,2,14][type],type,wind:0,stun:0,walk:0}}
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
function points(r=g.room){
 let out=[],pos=layouts[r][4],spots=layouts[r][5]
 links[r].forEach((dest,j)=>{if(dest>=0)out.push({x:pos[j][0],y:pos[j][1],name:dest==8?'Pier':(r===0&&dest===12||r===12&&dest===0)?'Lift to '+(r?'G/F':'4/F'):names[dest],dest,j})})
 objects[r].forEach((id,j)=>{let key=r+'-'+j;if(id&&!g.taken[key]&&!(['mei','bo'].includes(id)&&g[id]))out.push({x:spots[j][0],y:spots[j][1],key,id,name:objNames[id]})})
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
function cross(r){
 let j=links[r].indexOf(g.room),[x,y]=layouts[r][4][j]
 clearInput();p.x=x+(j===2?.83:j===3?-.83:0);p.y=y+(j===0?-.88:j===1?.88:0);p.a=[PI,0,PI/2,-PI/2][j];p.moving=false
 g.room=r;rev=+(p.y<0);settle();fade=1.12;wave=null;captionTime=cool=0;cue(doorKind==='lift'?'lift':'knob')
 if(!g.vis.includes(r))g.vis.push(r)
 if(!g.escape&&r!==7)save()
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,0)}
const kit=[
 {name:'Pipette',short:'TIPS',cost:0,radius:4.5,delay:.46,color:'#ffda89',action:'Fire',note:'Fire a tip or counter a lunge. With no tips left, move close for a jab.'},
 {name:'Lab strobe',short:'STROBE',cost:1,radius:5,delay:.36,color:'#84e4ff',action:'Freeze',note:'Freeze echoes in front of you for four seconds. The double breaks free sooner. Use your third tool while they glow blue.'},
 {name:'Vortex mixer',short:'VORTEX',cost:2,radius:3.12,delay:1.06,color:'#ef9984',action:'Pulse',note:'Send out a pulse that knocks echoes back. Frozen echoes shatter for extra damage. Get close before using it.'}
]
const mixer=kit[2],laser={name:'Scan laser',short:'LASER',cost:1,radius:7,delay:.72,color:'#ff6671',action:'Scan',note:'Cut through a copy. Frozen targets take more than double damage.'}
function setKit(){g.tips??=14;if(g.open)g.lightDone=true;if(g.key||g.boss||g.room===7)g.laser=true;kit[2]=g.laser?laser:mixer}
function range(u){return u===kit[0]&&!g.tips&&!cheat?1.59:u.radius}
let wave=null,caption='',captionTime=0
function hint(s){caption=s;captionTime=1.05}
function equip(n){
 g.tool=n;hint(kit[n].name);fx(320+n*115,170,.16,.13,true)
}
function reachable(e,n=g.tool){return e.hp>0&&facing(e)&&clearPath(e,p,0,n===0?.86:1.19)}
function closest(){return g.en[g.room].filter(e=>reachable(e)).sort((a,b)=>dist(a)-dist(b))[0]}
function attack(preferred=lock){
 if(cool>0)return
 let n=g.tool,u=kit[n],targets=g.en[g.room].filter(e=>reachable(e)&&dist(e)<=range(u)).sort((a,b)=>dist(a)-dist(b))
 if(preferred?.hp>0){
  if(!targets.includes(preferred)){hint(dist(preferred)>range(u)?'Out of range':'Blocked');return}
  targets=[preferred,...targets.filter(t=>t!==preferred)]
 }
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
 else captionTime=0; if(g.down&&!g.key)return afterFight()
 if(surge){fx(135,29,1,.32);say('Feedback surge','The double is cracking. Freeze it with the strobe, then fire the laser. The pipette can counter its lunge.')}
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
function update(dt){
 if(mode!='play'||panel||film)return
 if(fade>0){if((fade-=dt)<=0){fx(400,55,.34,.35,true);encounter()};return}
 g.sec+=dt;if(g.escape&&(g.escape-=dt)<=0)return die()
 cool=Math.max(0,cool-dt);hurt=Math.max(0,hurt-dt);captionTime-=dt
 if(wave&&(wave.age+=dt)>.56)wave=null
 glide(dt)
 for(let a of g.en[g.room]){
 if(a.hp<=0)continue
 let d=dist(a),boss=a.type==2,reach=boss?1.6:1.03
 let path=pursue(a);a.a=Math.atan2(path.x-a.x,path.y-a.y);a.moving=false
 if(a.ice>0){a.ice-=dt;continue}
 if((a.stun-=dt)>0)continue
 if(a.wind>0){
 a.wind-=dt
 if(a.wind<=0){if(d<reach+.23&&hurt<=0&&clearPath(a,p,0)){if(!cheat)p.hp-=boss?30:18;hurt=1.1;fx(196,45,.4,.29);fx(800,90,.45,.26,true);if(p.hp<=0)return die()}a.stun=.82}
 }else if(d<reach&&clearPath(a,p,0)){a.wind=boss?.83:.43;fx(95,52,.52,.13)}
 else {
 let speed=[.66,1.49,a.hp<=7?.89:.68][a.type];a.moving=true;a.walk+=dt*speed*6
 a.x+=sin(a.a)*dt*speed;a.y+=cos(a.a)*dt*speed
 }
 if(d<.5){a.x-=sin(a.a)*dt;a.y-=cos(a.a)*dt}
 clamp(a)
 }
 orient()
}
let waitBack=false
function quickTurn(){
 if(p.pivot||waitBack)return
 waitBack=true
 p.pivot={t:0,from:p.a};p.turning=p.moving=false;pending.clear();fx(230,80,.24,.12,true)
}
const pending=new Map(),holdMs=195
function running(){return drag?.active&&drag.run||keys.shift||[...pending.values()].some(t=>performance.now()-t>=holdMs)}
function beginAct(id){
 if(mode!=='play'||panel||keys.j){press('k');return}
 if(fade<=0&&(keys.s))return quickTurn()
 if(fade<=0&&!pending.size&&!p.pivot)pending.set(id,performance.now())
}
function endAct(id,valid){
 let t=pending.get(id);pending.delete(id)
 if(valid&&t!=null&&!p.pivot&&performance.now()-t<holdMs&&mode==='play'&&!panel&&!keys.j&&fade<=0){if(lock)attack();else interact()}
}
function line(x,y,X,Y,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function scene(){
 c.save()
 let im=imgs['r'+g.room+rev]
 rect(0,0,640,480,'#07090a')
 if(im.naturalWidth)c.drawImage(im,0,0,640,480)
 woodWall();flood()
 let o=near()
 if(g.room===17)rain(time)
 for(let b of points()){
 if(b.id&&!unfinished(b)&&!(b.id==='lamp'&&g.dark))continue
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
 if(b.id==='bones'){boneFigure(x,y,Math.max(.41,3.3/d),g.pose?-.32:0,g.pose)}
 else if(b.id==='relay'||b.id==='link'){cube(.243,.236,'#303936','#aeb9ab');let [u,v]=q(0,0,1.24);rect(u-6,v-2,12,4,green)}
 else if(b.id==='mei'||b.id==='bo'){
  cube(.133,.315,'#203340','#96bed0');let [u,v]=q(0,0,1.34)
  dot(u,v,5+2*sin(time*5),'#78d9fb');word('SOS',u,v-11,13,'#a0edff','center')
 }
 else if(b.id==='laser'){
  cube(.255,.14,'#28435b','#b3c9d4');let [u,v]=q(0,0,1.16)
  instrumentIcon(2,u,v,true)
 }
 else if(b.id==='lamp'){cube(.18,.09,'#292e36','#90989a');let [X,Y]=q(0,0,1.12);dot(X,Y,5,g.dark?green:red)}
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
 let all=[...g.en[g.room],...extras(),p].sort((a,b)=>(rev?-1:1)*(b.y-a.y))
 drawCast(all)
 effects()
 if(aiming()&&closest()&&!(closest().ice>0||closest().wind>0)){let e=closest(),[u,v,d]=project(e.x,e.y,e.type==2?2.55:1.9);if(d>1)word('⌄',u,v,21,red,'center')}
 if(g.escape&&sin(time*6)>.2)rect(0,0,640,480,'#ff1e001f')
 if(random()<.02)rect(0,0,640,480,'#0003')
 let v=c.createRadialGradient(320,236,132,320,236,395);v.addColorStop(0,'#0000');v.addColorStop(1,hurt>.6?'#a60909df':'#000c');rect(0,0,640,480,v)
 if(g.room===6&&g.dark){
  rect(0,0,640,480,'#010516b5')
  if(!rev)for(let offset of [-.35,.35]){let [x,y]=project(1.03+offset,4.08,1.99);dot(x,y,3,green)}
  let [u,v]=project(-3.74,-3.41,1.1);dot(u,v,4,green)
 }
 if(flash>0)lightning();c.restore()}
