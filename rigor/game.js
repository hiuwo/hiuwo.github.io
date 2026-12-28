let W,H,crop={},boxes=[],pan,chart
const amber='#edb46e',muted='#92b1b5',inkBlue='#08181d',sans='Arial, sans-serif',serif='Georgia, serif'
const back=['Back',closePanel]
function clearInput(){drag=null;releaseAim();pending.clear();waitBack=false;for(let k in keys)delete keys[k];pan=null}
function closePanel(){panel=null;clearInput();choice=0}
function menu(title,body,opts,cancel=closePanel){closePanel();panel={title,body,opts,cancel}}
function say(t,s,next=closePanel){menu(t,s,[['Continue',next]],next)}
function library(){location.href='../games/'}
function read(id,next=closePanel){if(!g.files.includes(id))g.files.push(id);say(objNames[id],files[id],next)}
function snapshot(){return JSON.stringify([g,rev])}
function get(k){try{return localStorage['res39'+k]}catch{}}
function put(k,v){try{localStorage['res39'+k]=v;return true}catch{return false}}
checkpoint=get(0)
function save(){checkpoint=snapshot();put(0,checkpoint)}
function restore(data=checkpoint){closePanel();film=null;mode='play';[g,rev]=JSON.parse(data);p=g.p;fade=hurt=cool=captionTime=0;wave=null;setKit();if(g.room===3&&!g.first)encounter()}
function die(){menu(p.hp<=0?'Lost contact':'Missed crossing','',[['Retry checkpoint',()=>restore()],['Title screen',title]],()=>restore())}
function title(){film=null;mode='title';closePanel();fade=0;menu('Resolution','',[[checkpoint?'Continue':'New game',()=>launch(checkpoint?()=>restore():start)],...(checkpoint?[['New game',()=>launch(start)]]:[]),['Controls',()=>launch(()=>guide(title))],['Game library',library]],()=>{});panel.home=true}
function launch(next){if(permission)next();else{askAudio(next);panel.cancel=title}}
function options(){menu('Options',names[g.room],[['Inventory',inventory],['Files',desk],['Save / Load',slots],['Resume',closePanel],['Quit',()=>menu('Quit to title?','Progress since the last save will be lost.',[['Resume',closePanel],['Quit',title]],options)]])}
function slots(){
 let d=get(1)
 menu('Save / Load',d?'Manual   /   '+names[JSON.parse(d)[0].room]:'Manual slot empty',[['Save here',()=>say('Manual slot',put(1,snapshot())?'Game saved.':'Browser storage unavailable.',slots)],...(d?[['Load manual',()=>restore(d)]]:[]),['Load checkpoint',()=>restore()],['Back',options]],options)
}
function inventory(){
 menu('Inventory',p.hp+' HP    ·    '+g.tips+' tips    ·    '+g.cells+' cells',[...kit.map((u,n)=>[u.name+(g.tool===n?'   •':''),()=>menu(u.name,u.note,[[u.action+'  /  Equip',()=>{closePanel();equip(n)}],['Back',inventory]],inventory)]),['Dressing   × '+g.med,()=>{if(g.med&&p.hp<100){g.med--;p.hp=Math.min(100,p.hp+50);cue('puzzle');inventory()}else hintBag()}],['Back',options]],options)
}
function hintBag(){say('Dressing',g.med?'Already at full health.':'None left.',inventory)}
function desk(){menu('Files',objective(),[['Map',map],['Documents',()=>journal(0)],['Controls',()=>guide(desk)],['Sound   /   '+(sound?'On':'Off'),()=>{allowSound(!sound);desk()}],['Back',options]],options)}
function journal(i){let f=g.files;menu('Documents',f.length?(i+1)+' / '+f.length+'   '+objNames[f[i]]+'\n\n'+files[f[i]]:'Inspect notes to file them here.',[...(f.length>1?[['Next file',()=>journal((i+1)%f.length)]]:[]),['Back',desk]],desk)}
function guide(ret){menu('Controls','',[['Back',ret]],ret);panel.table=true}
function map(){menu('Floor plan','',[['Back',desk]],desk);chart={x:0,y:0,r:g.room};centre(g.room);panel.map=true}
function centre(r){chart.x=W/2-centres[r][0];chart.y=(H-68)/2-centres[r][1]}
function finished(r){
 if(!g.vis.includes(r))return false
 return !!({1:g.pass,2:g.escape,4:g.image,5:g.trace,6:g.open,7:g.key,11:g.water&&g.laser,14:g.pose})[r]||![1,2,4,5,6,7,11,14].includes(r)
}
function atlas(){
 rect(0,0,W,H,inkBlue)
 let xy=r=>[chart.x+centres[r][0],chart.y+centres[r][1]]
 for(let i=0;i<links.length;i++)for(let r of links[i])if(r>=0)line(...xy(i),...xy(r),'#587275',3)
 centres.forEach((_,r)=>{
  let [x,y]=xy(r),k=Math.min(11,51/Math.max(...layouts[r].slice(0,2)))
  if(r===chart.r){c.globalAlpha=.64+.2*sin(time*3);rect(x-60,y-57,120,131,'#55807e');c.globalAlpha=1}
  footprint(r,x,y,k,finished(r)?'#40484a':g.vis.includes(r)?'#226267':'#13272c',r===chart.r?paper:muted)
  for(let b of points(r))if(unfinished(b))dot(x+k*b.x,y-k*b.y,3,amber)
  if(r===g.room)dot(x+k*p.x,y-k*p.y,5,green)
  word(roomTags[r],x,y+68,16,r===g.room?green:paper,'center')
 })
 rect(0,0,W,51,'#051217fa');word('MAP   /   Drag to pan',20,32,16,green)
 button('Locate',W-210,4,100,43,()=>{centre(g.room);chart.r=g.room})
 button('Back',W-105,4,100,43,desk)
 rect(0,H-122,W,122,'#051217fa');word(names[chart.r],20,H-92,19,paper)
 wrap(points(chart.r).filter(unfinished).map(a=>a.name).join('   ·   ')||'No remaining items',20,H-63,W-40,16,amber)
 word('Mint   You      Grey   Task complete',20,H-14,14,muted)
}
function size(){
 let r=cv.getBoundingClientRect(),ratio=r.width/r.height
 W=Math.round(480*Math.max(1,ratio));H=Math.round(480*Math.max(1,1/ratio))
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;if(panel?.map)centre(chart.r)}
 let k=Math.min(W/640,H/480)
 crop={k,x:(W-640*k)/2,y:(H-480*k)/2}
}
function screenPoint(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function wrap(s,x,y,w,size=19,col=paper){
 c.font=size+'px '+sans
 for(let t of s.split('\n')){
 let l=''
 for(let a of t.split(' ')){if(l&&c.measureText(l+' '+a).width>w){word(l,x,y,size,col,'left',sans);y+=size*1.34;l=''}l+=l?' '+a:a}
 word(l,x,y,size,col,'left',sans);y+=size*1.34
 }return y
}
function hot(x,y,w,h,f){boxes.push({x,y,w,h,f})}
function button(s,x,y,w,h,f,sel=false){
 hot(x,y,w,h,f);rect(x,y,w,h,sel?'#224346':'#091c21eb');rect(x,y,w,1,sel?green:'#335156');word(s,x+w/2,y+h/2+6,17,sel?paper:green,'center')
}
function bg(im,alpha=1){
 rect(0,0,W,H,'#031015')
 if(im?.naturalWidth){let k=Math.max(W/640,H/480);c.globalAlpha=alpha;c.drawImage(im,(W-640*k)*.56,(H-480*k)/2,640*k,480*k);c.globalAlpha=1}
}
function veil(){
 let v=c.createLinearGradient(0,0,W,H);v.addColorStop(0,'#030c11ee');v.addColorStop(.65,'#07181b48');v.addColorStop(1,'#010609c9');rect(0,0,W,H,v)
 for(let i=0;i<60;i++)dot((i*153.7+sin(i+time*.33)*9)%W,(i*79.1+time*(2+i%4))%H,.5+i%3*.3,'#c9ffef44')
}
function renderMenu(){
 if(panel.map)return atlas()
 let {home,title:t,opts,body}=panel
 bg(imgs.abyss,home?1:.25);veil()
 if(panel.rig!=null){c.save();c.translate(crop.x,crop.y);c.scale(crop.k,crop.k);rigScreen();c.restore();opts.forEach(([s,f],i)=>hot(crop.x+22*crop.k,crop.y+(340+i*32)*crop.k,596*crop.k,32*crop.k,f));return}
 let x=Math.round(W*.074),w=Math.min(W-2*x,600),h=Math.min(64,H*.105)
 word(home?'HIUWO     /     v3.0.0':'R E S O L U T I O N',x,38,14,green)
 if(!home)button('Cancel',W-x-102,10,102,42,panel.cancel)
 let y=home?H*.27:100
 word(home?'Resolution':t,x,y,home?Math.min(96,W*.166):Math.min(42,1.78*w/t.length),paper,'left',serif)
 if(home){line(x,y+24,x+116,y+24,amber,2);word('H O N G   K O N G     /     2 3  :  0 0',x,y+53,13,muted)}
 else if(panel.table){
 let a=[['Drag anywhere','Move in screen direction'],['Drag farther','Run'],['Tap nearby','Inspect or open'],['Tap an echo','Fire · move to release aim'],['Hold Act','Run forward'],['Back + Act','Quick turn'],['Tool / 1–3','Switch weapon'],['WASD · J · K','Move · aim · act'],['Esc · M · R','Options · map · turn']]
 a.forEach(([b,d],i)=>{let v=140+i*Math.min(50,(H-205)/a.length);word(b,x,v,16,green);word(d,x+w*.415,v,16,paper,'left',sans);line(x,v+8,x+w,v+8,'#234044')})
 }else wrap(body,x,143,w,H<=500?17:19,muted)
 let start=H-Math.min(72,H*.065)-opts.length*h
 if(['Hand trace','Trial 119','Archive','Blind trial'].includes(t)&&start>355){
  let Y=(start+202)/2
  rect(x,Y-42,w,105,'#041317cf')
  for(let j=0;j<21;j++)line(x+w*j/20,Y-42,x+w*j/20,Y+61,'#164041')
  for(let j=0;j<2;j++){
   let a=Y+j*40,k=j?amber:green
   word(j?'KIT':'39',x+9,a+5,15,k)
   let X=x+56
   for(let i=0;i<w-58;i++){
    let u=i/(w-58)*320,d=u-(j?190:120)
    let f=2*sin(i*1.34)+sin(i*.3)+21*Math.exp(-d*d/8)-9*Math.exp(-((d-5)**2)/10)
    rect(X+i,a-f,1.4,2.4,k)
   }
  }
  let z=x+56+(w-58)*((time*.24)%1)
  line(z,Y-42,z,Y+61,'#e7fbeb77')
 }

 opts.forEach(([s,f],i)=>{
 let y=start+i*h,b=home?Math.min(310,w):w,sel=choice===i
 hot(x,y,b,h,f);rect(x,y,b,h-4,sel?'#204548dd':'#061519d9');rect(x,y,sel?4:1,h-4,sel?amber:'#375354')
 if(t==='Inventory'&&i<3)instrumentIcon(i,x+30,y+h/2)
 else if(!home)symbol(s.split('   ')[0],x+30,y+h/2)
 word(s,x+(home?22:60),y+h/2+5,20,sel?paper:'#b4c9c8','left',sans);word('›',x+b-22,y+h/2+5,22,sel?amber:muted,'center')
 })
}
function plate(){c.save();c.translate(crop.x,crop.y);c.scale(crop.k,crop.k);c.beginPath();c.rect(0,0,640,480);c.clip()}
function cinema(){
 let [who,s,shot]=film.lines[film.i],t=film.t,r=g.room,v=rev
 let rig=shot==='rig'||shot==='train',pier=shot==='pier'
 if(rig||pier){g.room=rig?11:8;rev=0}
 if(H>W*1.19){
  let k=Math.min(W/480,(H-200)/480)
  crop={x:(W-640*k)/2,y:(H-480*k)/2,k}
 }
 let im=shot==='sea'?imgs.abyss:imgs['r'+g.room+rev]
 let b=Math.max(138,crop.y*.85),top=Math.max(46,crop.y*.62)
 bg(im,.18);plate()
 if(crop.y<96){
  let h=(H-b-top)/crop.k,z=h/480
  if(['wake','rig','train','room','monster'].includes(shot)){
   c.translate(320*(1-z),(top-crop.y)/crop.k);c.scale(z,z)
  }else c.translate(0,-40)
 }
 if(im?.naturalWidth)c.drawImage(im,0,0,640,480)
 let person=(id,x,y,a,more={})=>({npc:id,x,y,a,hp:100,walk:t*5,speaking:who.toLowerCase()===id,...more})
 if(pier){
 rain(time)
 let list=[person('kit',-.35,.25+.45*Math.min(t,2),film.i?1:0,{moving:t<2})]
 if(g.bo)list.push(person('bo',.87,.7,-1))
 if(g.mei||!g.bo)list.push(person(g.mei?'mei':'bo',-1.13,1.24,1.76))
 drawCast(list)
 }else if(rig){
 let q=(x,y,z)=>project(x,y+1.5,z)
 let bar=(a,b,k,w)=>line(...q(...a).slice(0,2),...q(...b).slice(0,2),k,w)
 for(let s of [-1,1]){bar([s*.41,.4,0],[s*.41,.4,1.87],'#74979e',8);bar([s*.41,.4,1.87],[0,0,1.87],'#adc4c4',8)}
 poly([q(-.35,.28,.4),q(-.35,.28,1.4),q(.35,.28,1.4),q(.35,.28,.4)],'#263643')
 drawCast([person('kit',0,1.5,PI,{sit:1}),person('mei',-.88,1.5,2),person('bo',.88,1.5,-2)])
 if(shot==='train'){let [x,y]=project(0,1.5,1.31);line(x,y-47,x,y,'#55edff88',5);dot(x,y,10+sin(t*6)*4,'#a9ffefaa')}
 }else if(['kit','mei','bo'].includes(shot)){rect(0,0,640,480,'#06141966');closeup(shot,t,shot==='kit'?1:-1)}
 else if(shot==='sea'){for(let i=0;i<88;i++)dot(i*197%640,480-(i*77+t*10)%480,1,'#9fdff766')}
 else{
 if(shot==='wake'){
 let u=Math.min(1,(t+film.i*5)/2);p.lean=.58-.47*u
 if(film.i>=4){let v=Math.min(1,(t+(film.i-4)*3)/1.5);p.sit=1-v;p.y=3.27-v*.85}
 }
 let list=[...extras(),...g.en[r],p];if(shot==='monster')list=[{...g.en[7][0],x:0,y:-1,a:PI+.18*sin(t)}]
 drawCast(list)
 }
 g.room=r;rev=v;c.restore()
 let x=W*.06
 rect(0,0,W,Math.max(49,crop.y*.65),'#020709');rect(0,H-b,W,b,'#020709fa')
 word(who,x,H-b+25,16,amber);wrap(s,x,H-b+49,W-2*x,W<560&&b<156?16:18)
 word('Tap to continue   ›',W-x,H-12,13,green,'right');button('Skip',W-95,2,90,44,skip)
}
function play(){
 bg(imgs['r'+g.room+rev],.24)
 if(H>W*1.19&&fade<=0){
  let k=Math.min(W/480,(H-200)/480),x=Math.min(0,Math.max(W-640*k,W/2-project(p.x,p.y,1)[0]*k))
  crop={x,y:(H-480*k)/2,k}
 }
 plate();if(fade>0)doorway();else scene();c.restore()
 if(fade>0)return
 let portrait=crop.y>=99,y=portrait?crop.y-98:0
 rect(0,y,W,portrait?98:54,'#041015c9')
 word(names[g.room],16,y+20,15,green);word(objective(),16,y+44,18,paper,'left',sans)
 if(g.open&&!g.boss&&(!portrait||y>70))word([!g.mei?'403 · Mei':'',!g.bo?'WC · Bo':'',!g.baseline?'402 · Day 0':''].filter(Boolean).join('     '),16,y+75,15,'#9dbfd6')
 button('Options',W-106,y+4,100,44,options)
 let mx=W-56,my=portrait&&y>100?y-55:portrait?y+149:109
 radar(mx,my,85,true);hot(mx-46,my-48,94,96,map)
 if(g.escape)word(stamp(g.escape),16,portrait&&y>70?y-30:y+86,25,red)
 if(g.boss&&!g.down){let a=g.en[7][0];rect(15,y+64,165,6,'#191216');rect(15,y+64,165*a.hp/14,6,red)}
 let Y=portrait?H-crop.y+10:H-60
 rect(0,Y,W,60,'#051014cf');let col=p.hp>56?green:red
 word('HP '+p.hp,15,Y+24,16,col);rect(15,Y+36,73,5,'#293031');rect(15,Y+36,.73*p.hp,5,col);hot(0,Y,96,60,inventory)
 instrumentIcon(g.tool,120,Y+29);word(kit[g.tool].short,143,Y+24,16,paper);word(g.tool?g.cells+' cells':g.tips+' tips',143,Y+45,14,muted);hot(97,Y,152,60,()=>equip((g.tool+1)%3))
 button('Turn',W-204,Y+3,78,52,()=>{waitBack=false;quickTurn();waitBack=false})
 button(lock?'Fire':'Act / Run',W-120,Y+3,116,52,'act',true)
 if(captionTime>0){rect(W/2-147,Y-44,294,38,'#041215ef');word(caption,W/2,Y-19,17,amber,'center')}
 if(portrait&&crop.y>147){let b=H-(crop.y-70)*.52
 for(let i=0;i<W;i+=3){let v=(i-time*66+1e6)%157;rect(i,b-18*Math.exp(-((v-56)**2)/12)+8*Math.exp(-((v-63)**2)/33)+sin(i*.1),2,2,'#69c7bb65')}}
}
function press(k){
 if(panel){
 let n=panel.opts.length
 if(k==='i')return panel.cancel()
 if(k==='k')return panel.opts[choice][1]()
 if(['s','d','w','a'].includes(k)){choice=(choice+(['s','d'].includes(k)?1:-1)+n)%n;cue('ok')}
 return
 }
 if(film)return k==='i'?skip():k==='k'?advance():null
 if(fade>0)return
 if(k==='i')options()
 if(k==='m')map()
 if(k==='r'){waitBack=false;quickTurn();waitBack=false}
 if(k==='k')keys.j||lock?attack():interact()
 if(['1','2','3'].includes(k))equip(+k-1)
}
function key(e){return ({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',enter:'k',' ':'k',escape:'i'})[e.key.toLowerCase()]||e.key.toLowerCase()}
document.addEventListener('keydown',e=>{let k=key(e);if(e.repeat)return
 if(['k','s','w','a','d','i'].includes(k))e.preventDefault()
 if(panel||film){cue(k==='i'?'back':'ok');press(k);return}
 keys[k]=true;if(k==='s'&&pending.size)quickTurn();else if(k==='k')beginAct('k');else press(k)
})
document.addEventListener('keyup',e=>{let k=key(e);keys[k]=false;if(k==='k')endAct('k',true);if(k==='s')waitBack=false})
cv.onpointerdown=e=>{
 cv.setPointerCapture?.(e.pointerId)
 let [x,y]=screenPoint(e),b=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
 if(b){boxes=[];if(b.f==='act'){beginAct(e.pointerId);return}cue(panel&&b.f===panel.cancel?'back':'ok');b.f();return}
 if(panel){if(panel.map)pan={x,y,X:chart.x,Y:chart.y};return}
 if(film){if(film.t>.23)advance();return}
 if(fade<=0&&!drag)drag={x,y,id:e.pointerId,camera:rev}
}
function move(e,end){
 if(pan){let [x,y]=screenPoint(e),dx=x-pan.x,dy=y-pan.y
 chart.x=Math.max(-363,Math.min(W+166,pan.X+dx));chart.y=Math.max(-1540,Math.min(H,pan.Y+dy))
 if(end){if(hypot(dx,dy)<11){let r=centres.findIndex(([u,v])=>abs(chart.x+u-x)<66&&abs(chart.y+v-y)<74);if(r>=0)chart.r=r}pan=null}return}
 if(end)endAct(e.pointerId,true)
 if(!film&&!panel)pictureMove(e,end)
}
cv.onpointermove=e=>move(e,false);cv.onpointerup=e=>move(e,true);cv.onpointercancel=clearInput
document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden){ac?.suspend();bed?.pause();if(mode==='play'&&!panel&&!film)options()}else if(sound)audio()})
let last=performance.now()
function frame(now){
 let dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now;time+=dt;size();boxes=[]
 weather(dt);update(dt)
 if(panel)renderMenu();else if(film){film.t+=dt;cinema()}else play()
 requestAnimationFrame(frame)
}
title();frame(last)
