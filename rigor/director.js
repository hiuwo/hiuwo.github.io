// Input on the picture is independent of keyboard controls.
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
 let [x,y]=screenPoint(e),dx=x-d.x,dy=y-d.y
 if(hypot(dx,dy)>11)d.moved=true
 if(d.moved){
  if(d.camera!==rev){d.base=Math.atan2(dx,-dy);d.old=d.heading;d.camera=rev}
  let m=views['r'+g.room+d.camera],a=m[0],b=m[1],f=m[2]
  let floor=(u,v)=>{
   let rx=(u-320)/426.6667,ry=(240-v)/426.6667
   let vec=[0,1,2].map(i=>rx*a[i]+ry*b[i]-f[i])
   let camera=[0,1,2].map(i=>-a[i]*a[3]-b[i]*b[3]-f[i]*f[3])
   let k=-camera[2]/Math.min(-.04,vec[2])
   return [camera[0]+vec[0]*k,camera[1]+vec[1]*k]
  }
  let current=rev;rev=d.camera;let [X,Y]=project(p.x,p.y,0);rev=current;let [u,v]=floor(X+dx*.1,Y+dy*.1)
  d.heading=d.base!=null?d.old+Math.atan2(dx,-dy)-d.base:Math.atan2(u-p.x,v-p.y);d.run=hypot(dx,dy)>38;d.active=hypot(dx,dy)>9
  releaseAim()
 }
 if(!up)return
 drag=null
 if(d.moved||panel||fade>0||p.pivot)return
 x=(x-crop.x)/crop.k;y=(y-crop.y)/crop.k
 let victim=targetAt(x,y)
 if(victim){lock=victim;p.a=Math.atan2(victim.x-p.x,victim.y-p.y);attack(victim);return}
 let o=points().filter(o=>dist(o)<2.39).map(o=>{
  let [a,b]=project(o.x,o.y,o.id?1.11:1.39);return {o,d:hypot(a-x,b-y)}
 }).sort((a,b)=>a.d-b.d)[0]
 if(o&&o.d<46)p.a=Math.atan2(o.o.x-p.x,o.o.y-p.y)
 interact()
}
function glide(dt){
 let e=closest(),turn=(keys.d?1:0)-(keys.a?1:0),walk=(keys.w?1:0)-(keys.s&&!waitBack?1:0)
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
  if(Math.floor(before/PI)!=Math.floor(p.walk/PI)){if(wet())splashes.push([p.x,p.y,time]);cue(running()?'run':'step')}
 }
 p.turning=abs(turn)>.08&&!p.moving
 if(p.turning)p.walk+=dt*9
}
let doorKind='steel',knob=false
function doorStyle(a,b){
 if(a===13||b===13)return 'wood'
 if((a===12&&b===0)||(b===12&&a===0))return 'lift'
 return ({'11-14':'#cf8726','14-15':'#a12c25','7-15':'#257765','0-16':'#355c82','16-17':'#cf8726','17-18':'#257765','8-18':'#a12c25','3-4':'#26755e','3-5':'#355c82','3-6':'#932f28','9-10':'#bc7928'})[[Math.min(a,b),Math.max(a,b)].join('-')]||'steel'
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
 if(g.room<14&&g.room!==7)for(let o of points()){
  if(o.dest==null||o.j===0&&rev||o.j===1&&!rev)continue
  let k=doorStyle(g.room,o.dest)
  if(!k.startsWith('#'))continue
  let q=(u,z)=>project(o.x+(o.j<2?u:0),o.y+(o.j>1?u:0),z)
  if(q(-1,1)[2]<1||q(1,1)[2]<1)continue
  for(let a of [-1,1]){
   poly([q(.02*a,0),q(.98*a,0),q(.98*a,2.35),q(.02*a,2.35)],k+'ad')
   let ring=(r,color)=>poly(Array.from({length:24},(_,j)=>q(.51*a+r*cos(j*PI/12),1.63+r*sin(j*PI/12))),color)
   ring(.267,'#a9afaa');ring(.226,'#0e2029')
   line(...q(.17*a,.92).slice(0,2),...q(.17*a,1.31).slice(0,2),'#c1c4b9',3)
  }
 }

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
  rect(x-62,46,124,376,doorKind.startsWith('#')?doorKind:'#8c9c9e')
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
 if(g.room===15&&g.pose)for(let y of [-7.3,-6.5])castList.push({...enemy(-1.37,y),a:PI/2,sit:1,lean:.71})
 return castList
}
function rain(t){
 for(let j=0;j<186;j++){
  let x=(j*177.49-t*146%730+730)%730,y=(j*12.79+t*368)%470
  line(x,y,x-6,y+16,'#bbd5e242',1)
 }
}
function boneFigure(x,y,k,tilt,low){
 c.save();c.translate(x,y);c.scale(k,k)
 let z=low?23:0
 function bone(x,y,u,v,w=4){
  line(x,y,u,v,'#4a392e',w+2);line(x,y,u,v,'#dfd5b9',w)
  dot(x,y,w*.68,paper);dot(u,v,w*.68,paper)
 }
 for(let a of [-1,1]){
  bone(a*9,-61+z,a*(low?27:13),-31,6);bone(a*(low?27:13),-31,a*12,0,5);bone(a*12,0,a*18,1)
 }
 c.translate(0,z);c.translate(0,-61);c.rotate(tilt)
 bone(-11,0,11,0,7);bone(0,0,0,-54,5)
 for(let a of [-1,1]){
  for(let j=0;j<6;j++){let d=a*(11+4*sin(j*.6));bone(0,-41+j*5,d,-39+j*5,2);bone(d,-39+j*5,a*5,-34+j*5,1)}
  bone(0,-46,a*20,-43);bone(a*20,-43,a*25,-17);bone(a*25,-17,a*22,7,3);bone(a*22,7,a*22,13,4)
 }
 dot(0,-63,11,paper);rect(-6,-58,12,9,paper);for(let a of [-4,4])dot(a,-62,3,'#201a16')
 c.restore()
}
function skeleton(){
 if(g.pose)return say('Brake engaged','The two suits are kneeling clear of the door.')
 g.lane??=0
 function move(v){
  g.from=g.lane;g.lane=Math.max(-1,Math.min(1,g.lane+v));cue('puzzle');show()
 }
 function show(){
  menu('Skeleton','',[['Lean left',()=>move(-1)],['Lean right',()=>move(1)],['Lower',()=>{
   if(g.lane!==-1)return say('No brake contact',g.lane?'The right brake is broken.':'The suits are still blocking the door.',show)
   g.pose=true;cue('lock');save();transmission('kneel',[['Kit','Both knees down. The brakes have caught. I can get through now.']])
  }],back],closePanel)
  panel.rig=time;panel.top=340
 }
 g.from=g.lane;show()
}
function rigScreen(){
 let t=Math.min(1,(time-panel.rig)*1.7),a=g.from+(g.lane-g.from)*t
 rect(0,0,640,480,'#061115');word('423    /    MASTER',18,34,16,green);word('424    /    DOOR CAMERA',237,34,16,green)
 c.save();c.beginPath();c.rect(218,48,420,245);c.clip();c.translate(218,25);c.scale(.66,.66)
 let old=g.room,v=rev;g.room=15;rev=1
 if(imgs.r151.naturalWidth)c.drawImage(imgs.r151,0,0,640,480)
 drawCast([-.38,.38].map(x=>({...enemy(-x-a*1.38,-3.8),moving:t<1,a:t<1?Math.sign(g.from-g.lane)*PI/2:0,walk:t*10})))
 g.room=old;rev=v;c.restore()
 boneFigure(108,270,1.44,a*.37,false)
 word('Brake rail',235,285,15,green);word('Fault',567,285,15,red)
 word('Move both suits off the door. Lower onto a working brake.',20,320,16)
 panel.opts.forEach(([s],i)=>{rect(22,340+i*32,596,30,i===choice?'#35555a':'#19292f');word(s,46,362+i*32,18)})
}
function closeup(id,t,d){
 depth.fill(1e5);pixels.data.fill(0)
 actor({portrait:id,x:d*.13,y:.21-.12*Math.min(t/4,1),a:PI+.49*d-.18*d*Math.min(t,1),hp:100,speaking:true,lean:.048+.024*sin(t*2)})
 ink.putImageData(pixels,0,0);c.save();c.translate(-160,-82);c.scale(1.5,1.5);c.drawImage(cast,0,0);c.restore()
}
function cinema(r,t,i){
 const old=g.room,v=rev;g.room=r;rev=r===15&&i===2?1:0
 let a=Math.min(t/3,1),castList=[],z=1+.17*a,x=320,y=225
 function focus(o,h,k){[x,y]=project(o.x,o.y,h);z=k;castList.push(o)}
 if(i===5||i===1){
  let im=imgs[i===5?'r100':'r60']
  if(im.naturalWidth)c.drawImage(im,-210,-120,1050,786)
  rect(0,0,640,480,'#06132088')
  closeup(i===5?'mei':'kit',t,i===5?1:-1)
  g.room=old;rev=v;return
 }
 if(i===4){
  let kit={npc:'kit',hp:100,x:-1.77,y:3.26-.8*a,a:PI+.39*sin(t),speaking:true,sit:1-a,lean:.42-.33*a}
  focus(kit,1.34-.3*kit.sit,i===1?2.3+a:i===4?1.6+a*.33:3.9-.52*a)
 }else if(i===2){
  for(let d of [-1,1])castList.push({...enemy(d*.62,-5+t*.69),a:0,moving:true,walk:t*5})
  z=1.39+a*.49
 }else if(i===3)focus({...enemy(0,3-t*.62,2),moving:true,a:PI,walk:t*4},1.68,1.22+a*.36)
 else {x=320+75*a;y=225+30*a;z=1.32+.28*a}
 compose(castList,x,y,z);g.room=old;rev=v
 rect(0,0,640,480,'rgba(0,0,0,'+Math.max(0,1-t*4,1-(5-t)*4)+')')
}
function compose(list,x,y,z){
 c.save();c.translate(Math.max(640-640*z,Math.min(0,320-x*z)),Math.max(480-480*z,Math.min(0,207-y*z)));c.scale(z,z)
 let im=imgs['r'+g.room+rev];if(im?.naturalWidth)c.drawImage(im,0,0,640,480)
 woodWall();drawCast(list);c.restore()
}
function cutShot(id,t,index){
 let save=g.room,view=rev,f=Math.min(1,t/2.25),actors=[],focus,z=1.15,h=1.3
 function human(npc,x,y,a){let o={npc,x,y,a,hp:100,walk:t*6,speaking:false,lean:.04+.024*sin(time*3)};actors.push(o);return o}
 if(id==='mei'||id==='bo'){
  let m=id==='mei',x=m?.4:-.45,y=m?2.97:-3.6
  rev=m?0:1
  let person=human(id,x,y,Math.atan2(p.x-x,p.y-y)),hero=human('kit',p.x,p.y,Math.atan2(x-p.x,y-p.y))
  if(g[id]&&index===3){person.moving=f<1;person.a=m?PI:0;person.y+=(m?-1:1)*f*2.25}
  focus=panel.title==='Kit'&&index!==3?hero:person;focus.speaking=true;z=index===0?1.7:2.46+.27*f
 }else if(id==='street'){
  g.room=18;rev=1
  let hero=human('kit',0,-1.23-f*2,PI);hero.moving=f<1
  if(g.mei)human('mei',1,-2.86,1.6)
  if(g.bo)human('bo',-1,-2.8,-1.6)
  focus=hero;z=[1.15,2.17,1.56][index]+.14*f
 }else if(id==='kneel'){
  g.room=15;rev=1
  for(let y of [-7.3,-6.5])actors.push({...enemy(-1.37,y),a:PI/2,sit:f,lean:.27+.44*f})
  focus=actors[0];z=2.65;h=.78
 }else{
  let boss=id==='boss'
  if(id==='dispatch')g.room=7
  rev=0
  let e={...enemy(0,3-f*1.64,boss||id==='dispatch'?2:0),a:PI+.19*sin(t*2),moving:f<1,walk:t*5,wind:f>.77?1:0,lean:.45-.27*f}
  focus=e;actors.push(e);h=e.type===2?2.08:1.29
  if(index===1&&id!=='dispatch'){focus=human('kit',-.54,-1.19,.43);h=1.43}
  z=(index===1?2.3:index===2?2.55:1.32)+.21*f
 }
 let [x,y]=project(focus.x,focus.y,h);compose(actors,x,y,z)
 if(id==='street'&&index===1){rect(0,0,640,480,'#05070895');closeup(g.bo?'bo':g.mei?'mei':'kit',t,1)}
 if(id==='street')rect(0,0,640,480,sin(time*6)>.3?'#ff290021':'#004dff22')
 g.room=save;rev=view
}
function subtitles(title,body,next=true){
 rect(0,0,640,54,'#010203');rect(0,348,640,132,'#010203')
 word('SKIP…',615,34,15,paper,'right')
 word(title,27,375,18,'#e9bd88')
 let y=404,s=''
 for(let a of body.split(' ')){if((s+a).length>52){word(s,27,y,18);s='';y+=24}s+=a+' '}
 word(s,27,y,18);if(next)word('›',613,454,24,green)
}
function renderFeed(){
 let {who,start,index}=panel.feed
 rect(0,0,640,480,'black');cutShot(who,time-start,index);subtitles(panel.title,panel.body);panel.top=410
}
function encounter(){
 if(g.room===3&&!g.met){
  g.met=true;cue('groan')
  transmission('first',[['Porter network','Casualty located. Returning to bed.'],['Kit','Mrs Ho? I put that ring back on her finger this morning.'],['Kit','Her feet are dragging. The frame is doing all the walking. Aim for the red buckle.']])
 }
}
function ending(){
 mode='end';checkpoint=null;try{localStorage.removeItem('rigor20Auto')}catch{}
 let n=Number(!!g.mei)+Number(!!g.bo),rank=n===2&&g.rescue?'S':n===2||n&&g.rescue?'A':n||g.rescue?'B':'C'
 let name=g.rescue?['The signatures','A witness','On the record'][n]:['No witnesses','One statement','The missing page'][n]
 let report=()=>menu('Rank '+rank+'   /   '+name,'Staff rescued    '+n+' / 2\nRegister copied  '+(g.rescue?'Yes':'No')+'\nElapsed time     '+stamp(g.sec)+'\nFrames disabled  '+g.kills+'\nTool uses        '+g.used,[['Title screen',title],['Game library',library]])
 let outcome=g.rescue?['I gave the original forms to the families. At the inquiry I had to read every name alone.','With the register and one witness, the families got the demonstration suspended.','Bo had the film. Mei had the dates. I had the forms. By morning the families had forced the contractor to pull every frame.'][n]:['The contractor called it storm damage. I spent the next year trying to prove what I saw.','We gave separate statements. The company produced signed releases. I had no originals to show the signatures had been copied.','Bo showed the footage. Mei identified the donors. An inquiry opened, but the original forms were gone.'][n]
 transmission('street',[['P1   /   Street exit',n===2?'Mei and Bo are waiting by the red doors.':n?(g.mei?'Mei':'Bo')+' waits by the exit. The other stairwell is empty.':'I waited until the fire crew pulled me away. Neither door opened.'],[g.bo?'Bo':g.mei?'Mei':'Kit',g.bo?'I kept the camera running. You can see the company name on every strap.':g.mei?'Tell me you saw what they did to those forms.':'Mrs Ho’s daughter was the first person I called.'],[name,outcome]],report)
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
