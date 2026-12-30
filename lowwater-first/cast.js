// Stage figures are built in local metres. The same rig drives the offline cinema shots.
const wardrobe={
 yan:['526c71','263545','ad7552','211b20'], // rolled sleeves, tan satchel
 ma:['c58f26','3c4142','ae6944','42322c'], // maintenance
 yuki:['426d91','243d52','d69b73','1f1723'],
 lea:['c9c0ae','545368','c58e6c','321e1e'],
 pak:['823834','342a39','966748','23191b'],
 sing:['90b4ac','36646a','b9734c','24232a'],
 ho:['566059','273338','a8755a','5e5851'],
 depth:['73534e','53414a','b17f70','341c2b']
}
const TAU=Math.PI*2,cs=Math.cos,sn=Math.sin
function figure(ctx,view,o,t,film=false){
 const id=o.id,boss=id==='depth',size=boss?1.52:id==='ma'?1.09:id==='yuki'?.94:1
 const [shirt,trouser,skin,hair]=wardrobe[id],P=[],a=o.angle||0,ph=o.phase||0,v=o.stride||0,seat=o.seat||0,bend=o.bend||0
 const rock=.034*sn(ph)*v, hip=.91-.34*seat+.039*cs(ph*2)*v+.006*sn(t*3)
 const swing=(o.strike||0),hurt=o.hurt||0,breath=.015*sn(t*2.4),run=o.fast?.16:.03
 function transform([x,y,z]){
  let f=Math.min(1,Math.max(0,(z-hip)*1.6))
  x+=rock*f;y+=f*(bend*.33+run*v+.24*swing-.2*hurt);z-=f*(.22*bend+.07*hurt)
  return view(o.x+size*(cs(a)*x-sn(a)*y),o.y+size*(sn(a)*x+cs(a)*y),z*size)
 }
 function colour(hex,gain){
  let u=parseInt(hex,16),r=(u>>16)*gain+hurt*69,g=((u>>8)&255)*gain,b=(u&255)*gain
  return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'
 }
 function band(A,B,width,tip,k,deep=1,n=film?12:7){
  let dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],l=Math.hypot(dx,dy,dz)||.001
  dx/=l;dy/=l;dz/=l
  let u=Math.hypot(dz,dx)||1,ex=dz/u,ez=-dx/u;if(!ex&&!ez)ex=1
  let fx=dy*ez,fy=dz*ex-dx*ez,fz=-dy*ex
  function loop(C,r){return Array.from({length:n},(_,i)=>{let w=i*TAU/n,X=r*cs(w),Y=r*sn(w)*deep;return transform([C[0]+X*ex+Y*fx,C[1]+Y*fy,C[2]+X*ez+Y*fz])})}
  let r=loop(A,width),s=loop(B,tip)
  function face(q,shade){P.push([q.reduce((z,p)=>z+p[2],0)/q.length,q,colour(k,shade)])}
  for(let i=0;i<n;i++){let j=(i+1)%n,th=(i+.5)*TAU/n;face([r[i],s[i],s[j],r[j]],.84+.31*cs(th+a+.57)+.13*sn(th)*fz)}
  face(s,1.15);face(r,.67)
 }
 const blob=(x,y,z,r,h,k,d=1)=>{band([x,y,z-h],[x,y,z],r*.52,r,k,d);band([x,y,z],[x,y,z+h],r,r*.6,k,d)}
 const dark='191d23',steel='8b9895',trim='e6d9bb'
 for(let j of [-1,1]){
  let leg=j*sn(ph)*v,foot=.09+.2*Math.max(0,j*cs(ph))*v,ankle=[j*.128,.42*leg+.41*seat,foot],knee=[j*.138,.076+.22*leg+.34*seat,.465+.15*Math.max(0,leg)+.12*seat]
  band([j*.108,0,hip],knee,.117,.083,trouser);band(knee,ankle,.092,.062,trouser)
  band(ankle,[j*.135,ankle[1]+.21,foot-.02],.088,.074,dark);band([ankle[0],ankle[1],foot-.055],[j*.135,ankle[1]+.22,foot-.064],.065,.078,'38332f',.44)
 }
 band([0,0,hip-.08],[0,.01,hip+.14],.204,.181,trouser,.69)
 band([0,0,hip+.05],[0,0,hip+.45+breath],.192,.255,shirt,.69)
 band([0,0,hip+.45+breath],[0,0,hip+.526+breath],.255,.095,shirt,.66)
 band([0,0,hip+.026],[0,0,hip+.083],.196,.195,dark,.74)
 if(id==='lea'||id==='ma'||boss)band([0,0,hip-.23],[0,0,hip+.18],.247,.197,shirt,.78)
 if(id==='ma'){
  for(let z of [.15,.35])band([0,0,hip+z],[0,0,hip+z+.037],.225+z*.1,.224+z*.1,'d6d098',.76)
 }
 if(id==='yan'){
  for(let j of [-1,1])band([-.18,j*.153,hip+.482],[.199,j*.155,hip+.073],.039,.043,'ba8351')
  blob(.219,0,hip-.016,.111,.16,'89532f',1.35)
 }
 if(id==='sing'||id==='lea'||id==='yuki')band([-.118,.148,hip+.25],[-.118,.15,hip+.36],.053,.053,trim,.17,4)
 let neck=hip+.515+breath
 band([0,0,neck-.02],[0,.021,neck+.12],.078,.081,skin)
 blob(0,.03,neck+.211,.132,.164,skin,1.06)
 blob(0,.004,neck+.306,.147,.113,hair,1.13)
 blob(0,-.065,neck+.222,.136,.119,hair,.78)
 if(id==='yuki'||id==='lea'){blob(.02,-.15,neck+.298,.109,.106,hair);if(id==='lea')band([0,-.115,neck+.22],[0,-.13,neck-.1],.123,.077,hair,.59)}
 if(id==='ma'||id==='ho'||id==='sing'){
  let cap=id==='ma'?ochreColor:id==='sing'?'4a9294':'223442'
  blob(0,.017,neck+.328,.166,.087,cap);if(id!=='sing')band([0,.058,neck+.314],[0,.233,neck+.306],.155,.116,cap,.12)
 }
 for(let s of [-1,1]){
  blob(.13*s,.034,neck+.19,.023,.042,skin)
  band([.024*s,.165,neck+.224],[.085*s,.141,neck+.227],.012,.011,dark)
  if(film){band([.02*s,.163,neck+.247],[.093*s,.132,neck+.26],.009,.012,hair);blob(.052*s,.16,neck+.22,.007,.006,'ccb097')}
 }
 band([0,.15,neck+.23],[0,.187,neck+.16],.013,.024,skin)
 band([-.039,.151,neck+.11],[.039,.151,neck+.11],.007+(o.say?.013*Math.abs(sn(16*t)):0),.01,'502725')
 for(let s of [-1,1]){
  let wave=-s*sn(ph)*v,reach=o.aim||swing,el=[s*.297,.035+.22*wave+.14*reach,hip+.169+.095*reach],hand=[s*.235,.084+.38*wave+.13*seat,hip-.088+.132*Math.abs(wave)+.29*seat]
  if(reach)hand=[s*.126,.54+.141*swing,hip+.333]
  if(o.say&&s<0)hand=[-.275,.39,hip+.32+.077*sn(t*4)]
  if(o.sick&&s>0){hand=[.065,.255,hip+.428];el=[.28,.294,hip+.117]}
  if(o.shield)hand=[s*.089,.23,hip+.59]
  band([s*.198,0,hip+.428],el,.094,.077,shirt)
  band(el,hand,.072,.045,id==='yan'||id==='sing'?skin:shirt)
  blob(...hand,.056,.076,skin)
  if(s>0&&o.aim&&id==='yan'){let [x,y,z]=hand;band(hand,[x,y+.41,z+.045],.047,.021,o.laser?steel:trim);band([x,y+.41,z+.045],[x,y+.51,z+.045],.02,.011,o.laser?'ff6241':ochreColor)}
  if(s<0&&id==='ma'&&!o.shield)band(hand,[hand[0],hand[1]+.04,hand[2]-.31],.044,.055,steel)
 }
 if(boss){
  for(let j=0;j<8;j++){
   let A=[0,-.13,hip+.23],b=j*TAU/8+.27
   for(let l=1;l<=10;l++){let f=l*.1,A2=[(1+.56*swing)*sn(b)*f+.14*sn(f*6+j+t*2)*f,-.3+f*f*(.66+swing)+.19*cs(t*2+j)*f,hip+.23+f*(1.19*cs(b)-.14)+.17*sn(t*2+j+f*6)*f]
    band(A,A2,.128-.011*(l-1),.128-.011*l,j%2?'824034':'602e39',1,6)
    if(l%2)blob(A2[0],A2[1]+.114-.01*l,A2[2],.051-.003*l,.035,'cf926b')
    A=A2
   }
  }
 }
 let q=view(o.x,o.y,.01);ctx.fillStyle='#050b1091';ctx.beginPath();ctx.ellipse(q[0],q[1],view.unit*.37*size,view.unit*.128*size,0,0,TAU);ctx.fill()
 P.sort((a,b)=>a[0]-b[0]);ctx.lineWidth=.58
 for(let [,pts,colour] of P){ctx.beginPath();for(let u of pts)ctx.lineTo(u[0],u[1]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=colour;ctx.fill();ctx.stroke()}
}
const ochreColor='edb732'
