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
 if(g.room<=14||g.room===15)for(let o of points()){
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
 if(g.room===15&&g.pose&&!g.down)for(let y of [-7.3,-6.5])castList.push({...enemy(-1.37,y),a:PI/2,sit:1,lean:.71})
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
 word('Move the copies over the rail. Lower to pin them.',20,320,16)
 panel.opts.forEach(([s],i)=>{rect(22,340+i*32,596,30,i===choice?'#35555a':'#19292f');word(s,46,362+i*32,18)})
}
function closeup(id,t,d){
 depth.fill(1e5);pixels.data.fill(0)
 actor({portrait:id,x:d*.13,y:.21-.12*Math.min(t/4,1),a:PI+.49*d-.18*d*Math.min(t,1),hp:100,speaking:true,lean:.048+.024*sin(t*2)})
 ink.putImageData(pixels,0,0);c.save();c.translate(-160,-82);c.scale(1.5,1.5);c.drawImage(cast,0,0);c.restore()
}
