const layouts=[[3.9, 5.4, 0, [[-1.92, 0.97, 1.16, 2.15, 1]], [[0, 5.1], [0.86, -5.1], [-3.6, -1.5], [3.6, 0.45]], [[-3.24, 4.42], [2.38, 4.7], [-3, -4.6], [3.26, -3.48]]], [4.7, 4.7, 1, [[-1.72, 0, 0.7, 3.4, 0.88], [0.58, -0.71, 0.78, 2.68, 0.88]], [null, null, null, [4.4, 0]], [[-2.43, 3.14], [2.43, 3.14], [-2.43, -3.14], [2.43, -3.14]]], [4.5, 3.6, 0, [[2.85, 2.2, 3.3, 2.8, 2.95], [-0.35, 0.25, 1.35, 3.3, 0.96], [1.05, -1, 1.6, 0.8, 0.96]], [null, null, [-4.2, 0], null], [[-3.7, 2.87], [0.45, 2.93], [-3.72, -2.85], [3.74, -2.84]]], [1.92, 10.6, 0, [[1.46, -1.67, 0.92, 2.15, 0.95]], [[0, 10.3], [0, -10.3], [-1.63, -3.35], [1.63, 3.35]], [[-1.46, 5.23], [1.5, 7.4], [-1.5, -7.4], [1.5, -7.4]]], [4.35, 6.4, 0, [[-1.58, 1.55, 1.3, 4.98, 1], [1.32, -1.9, 1.15, 5.5, 1]], [null, null, null, [4.05, 0]], [[-3.81, 5.28], [3.81, 5.28], [-3.81, -5.28], [3.81, -5.28]]], [3.65, 5.4, 0, [[1.53, 1.73, 4.24, 1.18, 1.35], [-1.99, -1.13, 3.32, 1.18, 1.35]], [null, null, [-3.35, 0], null], [[-3.05, 4.43], [3.05, 4.43], [-3.05, -4.43], [3.05, -4.43]]], [4.95, 4.3, 0, [[-1.77, 3.49, 2.96, 1.02, 0.89], [0.54, -0.48, 3.16, 1.52, 0.83]], [[1.44, 4], [0, -4], null, null], [[-4.29, 1.72], [4.24, 3.44], [-3.83, -3.51], [4.24, -1.36]]], [4.85, 6.65, 0, [[-3.83, 0, 2.04, 5.4, 2.1], [3.83, 1.45, 2.04, 3.6, 2.1]], [null, [0, -6.35], null, null], [[-4.21, 5.42], [4.21, 5.42], [-4.21, -5.42], [4.21, -5.42]]]]
const roomTags=['Lobby','G03','G04','4/F','438','436','437','Relay','Exit']
const solids=layouts.map(q=>q[3].concat(q[5].map(([x,y])=>[x,y,.86,.86,1])))
function clamp(o,r=g.room){
 let [w,h,round]=layouts[r],pad=.31
 for(let n=0;n<3;n++){
  if(round){let k=Math.max(1,Math.hypot(o.x,o.y)/(w-pad));o.x/=k;o.y/=k}
  else{o.x=Math.max(-w+pad,Math.min(w-pad,o.x));o.y=Math.max(-h+pad,Math.min(h-pad,o.y))}
  for(let [x,y,a,b] of solids[r]){
   let dx=o.x-x,dy=o.y-y,X=a/2+pad-Math.abs(dx),Y=b/2+pad-Math.abs(dy)
   if(X>0&&Y>0){if(X<Y)o.x+=dx<0?-X:X;else o.y+=dy<0?-Y:Y}
  }
 }
}
function clearPath(a,b,pad=.29,height=0){
 for(let [x,y,w,h,z] of solids[g.room]){
  if(z<height)continue
  let dx=b.x-a.x||1e-9,dy=b.y-a.y||1e-9
  let u=(x-a.x)/dx,v=(y-a.y)/dy,i=(w/2+pad)/Math.abs(dx),j=(h/2+pad)/Math.abs(dy)
  if(Math.max(0,u-i,v-j)<Math.min(1,u+i,v+j))return false
 }
 return true
}
const corners=solids.map((boxes,r)=>{
 let list=[]
 for(let [x,y,w,h] of boxes)for(let i of [-1,1])for(let j of [-1,1]){
  let v={x:x+i*(w/2+.36),y:y+j*(h/2+.36)},q={...v};clamp(q,r)
  if(Math.hypot(q.x-v.x,q.y-v.y)<.01)list.push(v)
 }
 return list
})
function pursue(a){
 if(clearPath(a,p,.306))return p
 let q=[a,...corners[g.room],p],cost=q.map(()=>Infinity),first=[],done=new Set()
 cost[0]=0
 for(let step=0;step<q.length;step++){
  let i=-1
  for(let n=0;n<q.length;n++)if(!done.has(n)&&cost[n]<(i<0?Infinity:cost[i]))i=n
  if(i<0)break
  if(i===q.length-1)return first[i]
  done.add(i)
  for(let j=1;j<q.length;j++){
   if(done.has(j))continue
   let d=cost[i]+Math.hypot(q[j].x-q[i].x,q[j].y-q[i].y)
   if(d<cost[j]&&clearPath(q[i],q[j],.306)){cost[j]=d;first[j]=first[i]||q[j]}
  }
 }
 return p
}
function orient(){

 if(p.y<-.42)rev=1
 if(p.y>.42)rev=0
}
function settle(){
 clamp(p);orient()
 for(let e of g.en[g.room])clamp(e)
}
function occlude(){
 for(let [x,y,w,h,z] of solids[g.room]){

  let bottom=[],top=[]
  for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   bottom.push(project(x+u*w/2,y+v*h/2,0));top.push(project(x+u*w/2,y+v*h/2,z))
  }
  if(bottom.concat(top).some(q=>q[2]<.15))continue
  function surface(a,b,d,e){tri(a,b,d,null,0,[0,0,0]);tri(a,d,e,null,0,[0,0,0])}
  surface(...top)
  for(let i=0;i<4;i++){let j=(i+1)%4;surface(bottom[i],top[i],top[j],bottom[j])}
 }
}
function unfinished(b){
 return b.id&&!g.files.includes(b.id)&&!({gate:g.escape,scope:g.image,probe:g.trace,desk:g.open,link:g.rescue||g.key,relay:g.key})[b.id]
}
function locked(dest){return (dest===0&&g.room===3||dest===3&&!g.room)&&!g.key||dest===7&&!g.open||dest===8&&!g.escape||g.room===7&&g.boss&&!g.down}
function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function footprint(r,X,Y,k,fill,stroke){
 let [w,h,round]=layouts[r]
 c.beginPath();if(round)c.arc(X,Y,w*k,0,PI*2);else c.rect(X-w*k,Y-h*k,w*2*k,h*2*k)
 c.fillStyle=fill;c.fill();c.lineWidth=1.4;c.strokeStyle=stroke;c.stroke()
 for(let [x,y,a,b] of solids[r])rect(X+(x-a/2)*k,Y-(y+b/2)*k,a*k,b*k,'#101b20')
}
function radar(X,Y,size,mini){
 let r=g.room,[w,h]=layouts[r],k=size/(2*Math.max(w,h))
 footprint(r,X,Y,k,'#385054','#a6bcaf')
 for(let b of points()){
  let x=X+b.x*k,y=Y-b.y*k
  if(b.dest!=null){
   let color=locked(b.dest)?red:green,z=mini?4:7
   rect(x-z,y-z,z*2,z*2,color)
   if(!mini){
    let s=(b.dest===3&&r===0)||(b.dest===0&&r===3)?'Lift':roomTags[b.dest]
    let t=x+(b.j==2?-14:b.j==3?14:0)
    word(s,t,y+(b.j==0?-12:b.j==1?24:5),15,color,b.j==2?'right':b.j==3?'left':'center')
   }
  }else if(unfinished(b))dot(x,y,mini?2.6:5,'#ffcd70')
 }
 let x=X+p.x*k,y=Y-p.y*k,z=mini?7:12
 dot(x,y,z*.91,'#132229')
 poly([[x+z*1.4*sin(p.a),y-z*1.4*cos(p.a)],...[2.38,-2.38].map(a=>[x+z*sin(p.a+a),y-z*cos(p.a+a)])],'#fffced')
}
function miniMap(){
 rect(520,4,116,122,'#071115dc');radar(578,62,94,true)
 word('N',530,20,12,green);word('MAP',630,121,12,paper,'right')
}
function atlas(){
 rect(0,0,640,480,'#091519fa')
 for(let x=0;x<640;x+=16)line(x,52,x,385,'#24363b60')
 for(let y=52;y<385;y+=16)line(0,y,640,y,'#24363b60')
 word(names[g.room],20,34,21,paper);word('N ↑',323,34,16,green)
 rect(533,7,97,37,'#344b4e');word('Close',581,31,17,paper,'center')
 line(0,51,640,51,'#516469');line(365,51,365,386,'#516469')
 radar(182,215,236,false)
 word('LABORATORY BLOCK',385,78,16,green)
 // Vertical lift connection between the two floor plans.
 let loc=[[503,305],[416,305],[589,305],[503,193],[416,193],[589,193],[503,132],[585,132],[503,359]]
 for(let i=0;i<8;i++)for(let n of links[i])if(n>i)line(...loc[i],...loc[n],'#9fb8ad',2)
 word('LIFT',518,256,13,g.key?green:red)
 loc.forEach(([x,y],i)=>{
  if(i===8){word('EXIT',x,y+12,15,g.escape?green:red,'center');return}
  let k=22/Math.max(...layouts[i].slice(0,2))
  footprint(i,x,y,k,i==g.room?'#a34834':g.vis.includes(i)?'#456267':'#152327',i==g.room?'#ffaf88':'#7d9996')
  rect(x-25,y-9,50,19,i==g.room?'#a34834':'#112328')
  word(roomTags[i],x,y+5,15,g.vis.includes(i)?paper:'#9db1b3','center')
 })
 word('● Item',20,378,14,'#ffcd70');word('■ Open',115,378,14,green);word('■ Locked',210,378,14,red)
 line(0,388,640,388,'#516469')
 word('OBJECTIVE',20,414,14,green);word(objective(),20,445,17,paper)
}
