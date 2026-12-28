// Input on the picture is independent of the left thumbstick.
let drag=null,lock=null
function releaseAim(){lock=null}
function targetAt(x,y){
 let list=[]
 for(let e of g.en[g.room])if(e.hp>0){
  let [u,v,z]=project(e.x,e.y,.96*(e.type===2?1.69:1)),h=420/Math.max(1,z)*(e.type===2?1.69:1)
  if(z>1.45&&abs(x-u)<Math.max(22,.45*h)&&abs(y-v)<h)list.push([hypot(u-x,(v-y)*.45),e])
 }
 return list.sort((a,b)=>a[0]-b[0])[0]?.[1]
}
function pictureMove(e,up){
 let d=drag
 if(!d||e.pointerId!==d.id)return
 let [x,y]=mapPoint(e),dx=x-d.x,dy=y-d.y
 if(hypot(dx,dy)>11)d.moved=true
 if(d.moved){
  d.camera??=rev
  let m=views['r'+g.room+d.camera],a=m[0],b=m[1],f=m[2]
  let floor=(u,v)=>{
   let rx=(u-320)/426.6667,ry=(240-v)/426.6667
   let vec=[0,1,2].map(i=>rx*a[i]+ry*b[i]-f[i])
   let camera=[0,1,2].map(i=>-a[i]*a[3]-b[i]*b[3]-f[i]*f[3])
   let k=-camera[2]/Math.min(-.04,vec[2])
   return [camera[0]+vec[0]*k,camera[1]+vec[1]*k]
  }
  let current=rev;rev=d.camera;let [X,Y]=project(p.x,p.y,0);rev=current;let [u,v]=floor(X+dx*.1,Y+dy*.1)
  d.heading=Math.atan2(u-p.x,v-p.y);d.run=hypot(dx,dy)>38;d.active=hypot(dx,dy)>9
  releaseAim()
 }
 if(!up)return
 drag=null
 if(d.moved||panel||fade>0||p.pivot)return
 let victim=targetAt(x,y)
 if(victim){lock=victim;p.a=Math.atan2(victim.x-p.x,victim.y-p.y);attack(victim);return}
 let o=points().filter(o=>dist(o)<2.39).map(o=>{
  let [a,b]=project(o.x,o.y,o.id?1.11:1.39);return {o,d:hypot(a-x,b-y)}
 }).sort((a,b)=>a.d-b.d)[0]
 if(o&&o.d<46)p.a=Math.atan2(o.o.x-p.x,o.o.y-p.y)
 interact()
}
function glide(dt){
 let e=closest(),turn=stick.id!=null?stick.x:(keys.d?1:0)-(keys.a?1:0),walk=stick.id!=null?(waitBack&&stick.y<0?0:stick.y):(keys.w?1:0)-(keys.s&&!waitBack?1:0)
 let auto=!waitBack&&[...pending.values()].some(t=>performance.now()-t>=holdMs)
 if(auto&&walk>=0)walk=1
 if(drag?.active||turn||walk||p.pivot)releaseAim()
 if(p.pivot){
  let b=p.pivot;b.t+=dt;let u=Math.min(1,b.t/.44)
  p.a=b.from+PI*u*u*(3-2*u);if(u===1)delete p.pivot
  return
 }
 if(drag?.active){
  let delta=drag.heading-p.a
  turn=Math.atan2(sin(delta),cos(delta))
  p.a+=Math.sign(turn)*Math.min(abs(turn),dt*11)
  walk=abs(turn)<.5?1:0
 }else if(lock){if(lock.hp>0)p.a=Math.atan2(lock.x-p.x,lock.y-p.y)}
 else if(keys.j&&e&&!turn)p.a=Math.atan2(e.x-p.x,e.y-p.y)
 else p.a+=dt*turn*2.62
 p.moving=!!walk&&!keys.j
 if(p.moving){
  let speed=walk*(walk<0?1.32:running()?3.7:1.85)
  let X=p.x,Y=p.y,before=p.walk
  p.x+=dt*speed*sin(p.a);p.y+=dt*speed*cos(p.a);clamp(p)
  let advance=(p.x-X)*sin(p.a)+(p.y-Y)*cos(p.a)
  p.moving=abs(advance)>.0001;p.walk+=advance*PI/(running()?.91:.67)
  if(Math.floor(before/PI)!=Math.floor(p.walk/PI))cue(running()?'run':'step')
 }
 p.turning=abs(turn)>.08&&!p.moving
 if(p.turning)p.walk+=dt*9
}
let doorKind='steel',knob=false
function doorStyle(a,b){
 if(a===13||b===13)return 'wood'
 if((a===12&&b===0)||(b===12&&a===0))return 'lift'
 return [3,4,5,11].includes(a)?'blue':'steel'
}
function timber(q,x0,x1){
 function plank(l,r,low,high,k){poly([q(l,low),q(r,low),q(r,high),q(l,high)],k)}
 plank(x0,x1,0,2.4,'#3b241d')
 for(let i=0;i<49;i++){
  let x=x0+(x1-x0)*(.047+i*.0185)
  plank(x,x+.022*(x1-x0),.02,2.32,['#784932','#865336','#70452f','#825339','#815032'][i%5])
 }
 let x=x0+.74*(x1-x0)
 plank(x0+.31*(x1-x0),x0+.69*(x1-x0),1.56,1.85,'#202d34')
 for(let i of [.44,.56]){
  let u=x0+i*(x1-x0)
  plank(u-.033,u+.033,1.61,1.73,'#e2cfa9')
  let [X,Y]=q(u,1.78);dot(X,Y,Math.max(1,abs(q(x1,1)[0]-q(x0,1)[0])*.016),paper)
 }
 let [X,Y]=q(x,1.03),w=abs(q(x1,1)[0]-q(x0,1)[0])
 dot(X,Y,Math.max(2,w*.037),'#3b2517');dot(X,Y,Math.max(1.7,w*.031),'#dcb66b')
 line(X,Y,X-w*.078,Y+w*(knob?.044:0),'#fce4ab',Math.max(1,w*.018))
}
function woodWall(){
 if(![12,13].includes(g.room))return
 let [x,y]=layouts[g.room][4][g.room===12?3:2]
 timber((u,z)=>project(x+(g.room===12?-.14:.14),y+u,z),-1.02,1.02)
}
function doorway(){
 let t=1-fade/1.12,u=Math.max(0,(t-.24)/.76)**1.6
 rect(0,0,640,480,'#030507');knob=t>.12
 if(doorKind==='wood'){
  timber((x,z)=>[198+x*244*cos(u*1.54),430-z*164+(z-1.2)*x*u*54],0,1)
 }else for(let s of [-1,1]){
  let lift=doorKind==='lift',x=320+s*(63+u*139)
  rect(x-62,46,124,376,doorKind==='blue'?'#294e63':'#8c9c9e')
  for(let i=0;i<120;i++)rect(x-60+i,46,1,376,'rgba(10,22,32,'+(.21+.15*sin(i*.049))+')')
  if(!lift){
   dot(x,153,39,'#192125');dot(x,153,34,'#aebbbb');dot(x,153,30,'#13242b')
   line(x-46*s,214,x-46*s,271,'#bcbfc0',9)
  }
 }
 knob=false;word(names[g.room],320,460,17,paper,'center')
}
function extras(){
 let castList=[]
 for(let [r,id,x,y] of [[10,'mei',.4,2.97],[13,'bo',-.45,-3.6]]){
  if(g.room!==r||g[id])continue
  castList.push({npc:id,x,y,a:PI+.12*sin(time),hp:100,walk:0,lean:.16+.04*sin(time*2)})
 }
 return castList
}
function rain(t){
 for(let j=0;j<186;j++){
  let x=(j*177.49-t*146%730+730)%730,y=(j*12.79+t*368)%470
  line(x,y,x-6,y+16,'#bbd5e242',1)
 }
}
function cutShot(id,t,index){
 let save=g.room,view=rev
 let pier=id==='pier'||id==='free',boss=id==='boss',first=id==='first',other=id==='mei'||id==='bo'
 let r=pier?8:id==='dispatch'||id==='loop'?6:id==='tank'?7:save
 g.room=r;rev=pier||first||boss||id==='tank'||id==='dispatch'||id==='loop'?0:rev
 let im=imgs['r'+r+rev],all=[],target,zoom=1.1
 let f=Math.min(1,t/2.5)
 function human(npc,x,y,a){
  let actor={npc,x,y,a,hp:100,walk:t*6,speaking:true,lean:.05+.035*sin(time*3)}
  all.push(actor);return actor
 }
 if(other){
  let mei=id==='mei',x=mei?.4:-.45,y=mei?2.97:-3.6
  let person=human(id,x,y,PI+.21*sin(t))
  let hero=human('kit',p.x,p.y,Math.atan2(x-p.x,y-p.y))
  if(g[id]&&index===3){
   person.moving=f<1;person.a=mei?PI:0;person.y+=(mei?-1:1)*f*2.29
  }
  target=panel.title==='You'&&index!==3?hero:person;hero.a=PI-.21;hero.speaking=target===hero;person.speaking=!hero.speaking
  zoom=1.6+.28*f
 }else if(first||boss){
  let e=g.en[r][0]
  target={...e,x:e.x,y:boss?1-f*1.45:e.y+(1-f)*1.4,a:PI+.19*sin(t*2),moving:f<1,walk:t*5,wind:f>.77?1:0,lean:.45-.27*f}
  all.push(target);zoom=(boss?1:1.6)+.23*f
 }else if(pier){
  for(let [id,x] of [['mei',-.89],['bo',.89]]){
   if(!g[id])continue
   let a=human(id,x,-1.65+f*2.59,(x>0?-.65:.65)*f)
   a.moving=f<1;a.lean=.03+.23*f
  }
  zoom=1.02+.13*f
 }else if(id==='dispatch'||id==='loop'){
  target=human('kit',-1.77,3.27,PI+.13*sin(t))
  target.sit=1;target.lean=id==='loop'?.6-.31*f:.26
  zoom=1.7+.33*f
 }
 let [cx,cy]=target?project(target.x,target.y,boss?1.7:1.22):[320,233]
 c.save();c.translate(Math.max(640-640*zoom,Math.min(0,320-cx*zoom)),Math.max(480-480*zoom,Math.min(0,199-cy*zoom)));c.scale(zoom,zoom)
 if(im?.naturalWidth)c.drawImage(im,0,0,640,480)
 woodWall()
 drawCast(all);c.restore()
 if(pier)rain(t)
 if(id==='tank'||id==='free'){
  rect(0,55,640,293,'#082434bf')
  for(let j=0;j<70;j++)dot((j*97.25+time*8)%650,350-(j*21+t*24)%310,1+j%3,'#a8ffff35')
  depth.fill(1e5);pixels.data.fill(0)
  actor({portrait:'eight',eight:true,a:PI+.3*sin(t),lean:0,hp:100,x:.06*sin(t*1.4),y:id==='free'?Math.min(2,t*.34):0})
  ink.putImageData(pixels,0,0);c.drawImage(cast,0,0)
 }
 if((first||boss)&&t<.36)rect(0,0,640,480,'rgba(175,220,255,'+(.35-t*.9)+')')
 g.room=save;rev=view
}
function renderFeed(){
 let {who,start,index}=panel.feed,t=time-start
 rect(0,0,640,480,'black');cutShot(who,t,index)
 rect(0,0,640,57,'#010405');rect(0,346,640,134,'#010405')
 let place=({dispatch:'KIT   /   ARCHIVED VIDEO',free:'BELOW THE PIER   /   LIVE',pier:'PIER   /   LIVE',tank:'TANK 08   /   LIVE',loop:'450   /   REPLAY',mei:'403   /   LIVE LINK',bo:'WASHROOM   /   LIVE LINK'})[who]||names[g.room]
 word(place,24,35,15,green);word('SKIP…',615,35,15,paper,'right')
 word(panel.title,28,376,20,'#ecbf80')
 let y=405,s=''
 for(let a of panel.body.split(' ')){if((s+a).length>52){word(s,28,y,18);s='';y+=25}s+=a+' '}
 word(s,28,y,18);word('›',612,454,24,green)
 panel.top=410
}
function encounter(){
 if(g.room===3&&!g.met&&g.en[3][0]?.hp>0){
  g.met=true;cue('groan')
  transmission('first',[['You','That’s my coat. He even limps on the same leg.'],['Headset · automatic warning','Two copies of the recorded walk are running. The older one is trying to erase you.'],['You','I need the scan from 401 and the recording from 402 to finish the trial.']])
 }
}
function ending(){
 mode='end';checkpoint=null;try{localStorage.removeItem('deadAir15Auto')}catch{}
 let n=Number(!!g.mei)+Number(!!g.bo),rank=n===2&&g.rescue?'S':n===2||n&&g.rescue?'A':n||g.rescue?'B':'C'
 let name=g.rescue?(n===2?'Answering lights':n?'One witness':'Open water'):(n===2?'The return journey':'Another night')
 let report=()=>menu('Rank '+rank+'   /   '+name,'Staff rescued    '+n+' / 2\nTank outlet      '+(g.rescue?'Open':'Closed')+'\nElapsed time     '+stamp(g.sec)+'\nEchoes silenced  '+g.kills+'\nTool uses        '+g.used,[['Title screen',title],['Game library',library]])
 let last=g.rescue?(n===2?'Mei flashes the torch twice. Bo leans over the rail. Two white bands cross my skin. “There you are, Eight.”':n?(g.mei?'Mei':'Bo')+' waits for a second survivor. I stay beside the pier until dawn.':'No one is on the pier to see me go. For the first time, the current chooses my direction.'):n===2?'Mei sees the outlet is shut. Bo hears me knock. They turn back together, carrying the shutter key.':'The tank stays shut. The projector starts again. This time I remember who I am.'
 transmission('pier',[['Pier camera','The gate opens. Nobody in a white coat comes through.']],()=>transmission('tank',[['You','Kit escaped before the blackout. The coat was his memory. The arms are mine. I’m Eight.']],()=>transmission(g.rescue?'free':n===2?'pier':'loop',[[name,last]],report),report),report)
}
function library(){location.href='../games/'}
function lights(){
 if(g.lightDone)return say('Dark frame','Calibration complete. The projector is online.')
 menu('450   /   Projector lamp',g.dark?'In darkness, two luminous spots remain on the sensor. Save this dark frame by restoring the light.':'The scan contains light from the room. Record a dark frame, then bring the lamp back up.',[[g.dark?'Turn light on':'Turn light off',()=>{
  g.dark=!g.dark;cue('puzzle')
  if(!g.dark){g.lightDone=true;say('Dark frame saved','The projector can now remove the stray light.')}
  else{closePanel();hint('Dark frame · Restore lamp')}
 }],back],closePanel)
}
