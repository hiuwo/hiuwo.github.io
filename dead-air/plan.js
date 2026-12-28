const layouts=[
[3.35,5,0,[[-2.86,2.3,0.88,2.9,1],[2.67,-2,1.14,1.86,1.86]],[[0,4.8],[0.62,-4.8],[-3.14,-1.3],[3.14,1.15]],[[-2.68,4.4],[2.56,4.2],[-2.61,-4],[2.67,-4.2]]],
[2.54,3.4,0,[[-1.94,-0.52,1.18,3.36,1],[-1.99,1.89,1,0.97,1.25]],[null,null,null,[2.35,0]],[[-0.56,2.93],[1.78,2.81],[-1.96,-2.94],[1.86,-2.75]]],
[3.82,3.76,0,[[1.63,1.95,2.89,1.26,0.91],[-2.99,1.48,1.35,2.73,1],[0.48,-1.15,1.7,1.54,0.86]],[null,null,[-3.61,-0.95],null],[[-2.94,3.14],[-0.64,3.12],[-3,-3],[3.03,-3]]],
[1.51,10,0,[[1.06,-1.25,0.83,2.14,1.45]],[[0,9.78],[0,-9.78],[-1.31,-4],[1.31,3.13]],[[-1.02,5.68],[1.01,7.4],[-1.02,-7.4],[1.02,-6.1]]],
[3.12,5.07,0,[[-2.57,0.13,1.02,7.2,0.94],[0.33,1.77,2.14,2.54,1.04],[0.33,-0.47,2.14,1.89,2.22],[2.62,-2.41,0.89,1.46,0.93]],[null,null,null,[2.91,0.11]],[[-2.51,4.38],[2.48,4.35],[-2.43,-4.37],[2.48,-4.37]]],
[3.65,5.2,0,[[3.05,-0.04,1.12,7.4,1],[-2.36,2.45,2.42,2.16,1.59],[-0.96,-1.92,2.8,1.55,1],[-2.97,-2.42,0.76,2.53,1.58]],[null,null,[-3.44,0],null],[[-2.98,4.5],[2.87,4.44],[-2.89,-4.47],[2.96,-4.38]]],
[4.42,4.3,0,[[-1.77,3.49,2.96,1.02,0.95],[1,-0.49,2.82,4.31,0.87],[3.61,3.67,1.52,1.1,1],[-1.65,1.19,1.17,1.17,0.79]],[null,[0,-4.09],null,null],[[-3.83,1.72],[2.25,3.72],[-3.74,-3.41],[3.82,-1.45]]],
[3.62,5.35,0,[[-2.67,0.59,1.8,5.54,1.17],[2.75,-0.29,1.58,6.67,2.2],[0.24,4.9,2.62,0.84,1.05]],[null,[0,-5.14],null,null],[[-2.96,4.61],[2.96,4.61],[-2.97,-4.61],[2.98,-4.61]]],
[1,1,0,[],[],[]],
[1.95,5.95,0,[[-1.42,1.45,1.04,2.48,1.76],[1.45,-3.1,0.96,1.41,1.43]],[[0.45,5.74],[0,-5.74],[-1.75,-1.25],[1.75,1.54]],[[-1.4,4.39],[1.37,4.51],[-1.37,-4.65],[1.36,-4.79]]],
[2.92,4.16,0,[[-2.13,0.3,1.43,5.66,1.18],[1.92,1.87,1.56,1.62,1.18],[1.94,-1.77,1.53,1.49,1.18]],[null,null,null,[2.72,0]],[[-2.15,3.68],[1.93,3.52],[-2.19,-3.47],[2.22,-3.51]]],
[3.41,4.98,0,[[-2.3,2.09,2.13,1.51,2.56],[2.23,0.48,2.3,1.13,2.55],[2.74,-2.29,1.22,2.78,1.47],[-2.83,-2.16,1.01,1.91,0.95]],[[0.24,4.75],null,[-3.21,0],null],[[-2.69,4.27],[2.74,4.26],[-2.73,-4.24],[2.74,-4.28]]],
[2.94,5.8,0,[[2.19,2.31,1.34,3.07,1],[-0.06,2.71,1.48,0.88,0.48],[2.29,-2.15,1.22,1.28,1.99],[-0.91,5.09,2.4,1.16,1]],[[0.95,5.6],null,[-2.74,-1.21],[2.74,-0.24]],[[-2.34,3.82],[2.29,5],[-2.22,-4.81],[2.28,-4.86]]],
[2.45,4.6,0,[[-1.93,2.33,0.88,2.56,1],[1.55,0.17,1.76,6.64,2.33],[-1.92,-2.09,0.99,2.35,0.92]],[null,null,[-2.24,0],null],[[-1.74,4.1],[1.75,4.03],[-1.81,-3.88],[1.78,-3.91]]]
]
const roomTags=['Lobby','G03','G04','Hall','438','436','437','Tanks','Exit','South','Spin','Bays','Lifts','WC']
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
 return b.id&&!g.files.includes(b.id)&&!({rotor:g.reserve,gate:g.escape,scope:g.image,probe:g.trace,desk:g.open,link:g.rescue||g.key,relay:g.key})[b.id]
}
function locked(dest){return (dest===0&&g.room===12||dest===12&&!g.room)&&!g.key||dest===7&&!g.open||dest===8&&!g.escape||g.room===7&&g.boss&&!g.down}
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
    let s=(b.dest===12&&r===0)||(b.dest===0&&r===12)?'Lift':roomTags[b.dest]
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
 radar(182,215,213,false)
 let loc=[[489,322],[409,322],[574,322],[490,117],[409,117],[576,117],[490,74],[576,154], [489,365],[490,196],[409,196],[576,196],[490,246],[576,246]]
 for(let i=0;i<links.length;i++)for(let n of links[i])if(n>i)line(...loc[i],...loc[n],'#9fb8ad',2)
 word('4/F',392,76,16,green);word('G/F',392,299,16,green)
 line(371,279,630,279,'#4a646a');rect(465,272,50,22,'#091519');word('LIFT',490,287,14,g.key?green:red,'center')
 loc.forEach(([x,y],i)=>{
  let on=i===g.room
  rect(x-33,y-15,66,30,on?'#ebcf97':g.vis.includes(i)?'#769b9c':'#35484d')
  rect(x-32,y-14,64,28,on?'#703b28':g.vis.includes(i)?'#284247':'#132229')
  word(roomTags[i],x,y+5,16,i===8?(g.escape?green:red):on?paper:g.vis.includes(i)?green:'#a2b0b2','center')
 })
 word('● Item',20,378,14,'#ffcd70');word('■ Open',115,378,14,green);word('■ Locked',210,378,14,red)
 line(0,388,640,388,'#516469')
 word('OBJECTIVE',20,414,14,green);word(objective(),20,445,17,paper)
}
