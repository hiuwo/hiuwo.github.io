// Tapered rings in actor space. Sort surfaces from the fixed camera each frame.
function actor(o,walk,aim=false,enemy=false){
 let {x,y,a}=o, f=Math.sin(walk)*.38,fall=o.down?1:0,breath=Math.sin(now*2.7+x)*.009, bob=Math.abs(f)*.11+breath,tilt=enemy?.16:0
 let C=Math.cos(a),S=Math.sin(a),poly=[],jacket=o.col||'#3a6267',pants=enemy?'#41373a':'#27303c',skin=enemy?'#ac826d':'#d59c79',dark='#15191e'
 function local([u,v,w]){
  if(fall){v+=w*.84-.75;w=.19-v*.025+u*.1;u*=1.24}
  return proj(x+C*u+S*v,y-S*u+C*v,w)
 }
 function tube(p,q,r,t,col,k=8,flat=1){
  let u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2],l=Math.hypot(u,v,w)||1,h=Math.hypot(v,w)||1
  let rings=[p,q].map((b,j)=>Array.from({length:k},(_,i)=>{
   let a=(i+.5)*6.283185/k,m=(j?t:r)*Math.cos(a),n=(j?t:r)*Math.sin(a)*flat
   return local([b[0]+m*h/l,b[1]-m*u*v/h/l+n*w/h,b[2]-m*u*w/h/l-n*v/h])
  }))
  function face(pts,lit){
   let rgb=parseInt(col.slice(1),16),color='rgb('+[16,8,0].map(bit=>Math.min(255,Math.floor((rgb>>bit&255)*lit))).join(',')+')'
   poly.push([pts.reduce((a,b)=>a+b[2],0)/pts.length,color,pts])
  }
  for(let i=0;i<k;i++){let j=(i+1)%k;face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],.69+.31*Math.cos((i+1)*6.283/k+a+.64))}
  face(rings[1],1.13);face(rings[0],.59)
 }
 let z=(o.seated?.39:.86)+bob,lean=tilt+Math.abs(f)*.16,head=z+.68
 for(let i of [-1,1]){
  let knee=[i*.112,.06+i*f*.54,.466+bob],foot=[i*.135,i*f,.123+Math.max(0,Math.cos(walk)*i)*Math.abs(f)*.37]
  if(o.seated){knee[1]=.365;knee[2]=.34;foot[1]=.69}
  tube([i*.106,0,z],knee,.111,.087,pants);tube(knee,foot,.089,.068,pants)
  tube([foot[0],foot[1]-.055,foot[2]-.042],[foot[0],foot[1]+.182,foot[2]-.067],.082,.076,dark,8,.76)
 }
 tube([0,0,z-.091],[0,lean*.45,z+.19],.204,.181,jacket,10,.77)
 tube([0,lean*.45,z+.19],[0,lean,z+.53],.181,.243,jacket,10,.73)
 tube([0,0,z+.024],[0,0,z+.085],.211,.202,dark,10,.81)
 tube([0,lean,z+.48],[0,lean+.027,head],.097,.082,skin)
 tube([0,lean+.061,head-.067],[0,lean+.03,head+.11],.09,.133,skin,10,1.09)
 tube([0,lean+.023,head+.086],[0,lean,head+.192],.145,.133,dark,10,1.1)
 tube([0,lean,head+.191],[.02,lean,head+.226],.133,.068,dark)
 tube([0,lean-.046,head-.001],[0,lean-.046,head+.132],.094,.127,dark)
 for(let i of [-1,1]){
  tube([i*.05,lean+.153,head+.039],[i*.05,lean+.158,head+.06],.016,.018,dark,5)
  let shoulder=[i*.212,lean,z+.466],el=[i*.275,aim?.34:enemy?.26:lean-i*f*.65,z+(aim?.39:enemy?.29:.181)],hand=[i*(aim?.074:.257),aim?.67:enemy?.54:lean+.08-i*f,z+(aim?.476:enemy?.36:-.04)]
  tube(shoulder,el,.095,.077,jacket);tube(el,hand,.074,.052,jacket)
  tube(hand,[hand[0],hand[1]+.043,hand[2]-.08],.06,.044,skin)
 }
 if(aim){tube([0,.62,z+.52],[0,.84,z+.52],.091,.08,dark);tube([0,.82,z+.52],[0,.86,z+.52],.061,.06,'#b4e5ee')}
 if(!enemy&&!o.col){
  tube([0,lean-.133,z+.141],[0,lean-.153,z+.482],.159,.164,'#584839',8,.55)
  for(let i of [-1,1])tube([i*.133,lean+.113,z+.22],[i*.144,lean+.1,z+.555],.031,.036,'#98784e')
 }
 if(enemy)tube([.063,lean+.128,z+.25],[-.081,lean+.142,z+.494],.039,.076,'#812b24')
 let [X,Y,D]=proj(x,y,0);ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(X,Y,305/D,94/D,0,0,7);ctx.fill()
 poly.sort((a,b)=>b[0]-a[0])
 ctx.lineWidth=.66
 for(let [,color,pts] of poly){ctx.beginPath();for(let p of pts)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=color;ctx.fill();ctx.stroke()}
}
