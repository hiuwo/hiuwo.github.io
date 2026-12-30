const bone=0xe6dcc0,steel=0x697e88,trim=0x263b47,pale=0xc1cacc,coal=0x161f29,aqua=0x69f8e1,oak=0x8f6141
function interior(){
 let {w,h,id,props,doors}=place,out=['F','B','P'].includes(id),timber=id==='450'||id==='F'
 box(w/2,h/2,-.25,w,h,.24,0x1d2d39)
 let step=timber?.45:1
 for(let i=0;i<w;i+=1)for(let j=0;j<h;j+=step){
  let W=min(1,w-i),H=min(step,h-j)
  box(i+W/2,j+H/2,-.011,W-.014,H-.014,.011,timber?0x926950:out?0x49586b:id==='WC'?0xb7ada2:id==='G'?0x89a4b6:0x778795)
 }
 if(id==='P')for(let x of [1.6,4.45,7.2,10.03])box(x,5.4,.002,.09,6,.007,0xeacea1)
 for(let side of [0,1]){
  let length=side?h:w
  function slab(a,b,z,H,k,v=0,W=.2){if(b>a)box(side?v:(a+b)/2,side?(a+b)/2:v,z,side?W:b-a,side?b-a:W,H,k)}
  function segment(a,b){
   if(out&&id!=='P'){
    for(let i=a;i<b;i+=1.13)slab(i,i+.065,0,1.06,steel)
    for(let z of [.41,1])slab(a,b,z,.065,pale)
    return
   }
   slab(a,b,0,3.28,id==='401'?0x654c50:id==='423'?0x929c98:0x87949c)
   slab(a,b,0,.135,trim,.12,.09);slab(a,b,1.03,.11,0x415865,.11,.06)
   slab(a,b,3.04,.24,trim,.14,.26)
   for(let i=a+.82;i<b;i+=.86)slab(i,i+.016,.12,2.91,0x5c6a74,.105,.01)
   if(b-a>2.05&&id!=='401'&&id!=='WC'){
    slab(a+.23,b-.23,1.42,1.4,0x263745,.12,.08)
    slab(a+.32,b-.32,1.5,1.25,0x183744,.168,.02)
    for(let i=a+.33;i<b-.4;i+=.15){
     let m=.22+random()*.73;slab(i,i+.147,1.51,m,0x0e1b28,.19,.012)
     if(random()<.6)slab(i,i+.04,1.4+m,.04,random()<.7?0xc4c37e:0x618694,.2,.014)
    }
    for(let i=a+.36;i<b-.32;i+=1.11)slab(i,i+.058,1.49,1.29,steel,.22,.046)
   }
   if(b-a>1.46)slab((a+b)/2-.61,(a+b)/2+.61,2.94,.068,0xf5fff4,.29,.13)
  }
  let cursor=0
  for(let o of doors.filter(o=>+o.side===side).sort((a,b)=>a.x+a.y-b.x-b.y)){
   let s=side?o.y:o.x;segment(cursor,s-.92)
   slab(s-.92,s+.92,2.51,.79,0x798a91);cursor=s+.92
  }
  segment(cursor,length)
 }
 for(let [type,x,y,a,b] of props)if(!['drain','pad'].includes(type))shadow(x+.14,y+.05,a*.9+.22,b*.85+.21,.76)
 for(let p of props)furnish(...p)
}
function furnish(t,x,y,w,h){
 let B=(i,j,z,a,b,d,k,A)=>box(x+i,y+j,z,a,b,d,k,A),M=(z,d,k)=>B(0,0,z,w,h,d,k)
 function table(z,k){
  for(let s of [-1,1])for(let v of [-1,1])B(s*(w/2-.1),v*(h/2-.1),0,.088,.088,z,steel)
  M(z-.09,.09,k)
 }
 if(t==='plant'){
  M(0,.53,0x8a513c);for(let i=0;i<18;i++)rod([x,y,.38],[x+.4*cos(i*2.4),y+.4*sin(i*2.4),.77+.65*random()],.082,i%2?0x347652:0x74a27a,.01);return
 }
 if(t==='projector'){B(0,0,.86,w,.19,1.75,trim);B(0,.106,.95,w-.18,.05,1.57,0xb4ced0);B(0,.14,1.7,2.1,.01,.027,0x387e84);return}
 if(t==='bench'){table(.46,0x53616e);B(0,-h*.42,.44,w,.1,.52,0x637684);return}
 if(t==='pillar'){M(0,2.97,pale);for(let j=0;j<4;j++)M(.58+j*.21,.21,j%2?coal:0xffbc26);return}
 if(t==='table'){
  table(.84,oak)
  for(let i of [-1,0,1])for(let s of [-1,1]){
   B(i*1.07,s*.83,0,.15,.13,.42,steel);B(i*1.07,s*.83,.42,.58,.44,.1,trim);B(i*1.07,s*1.02,.42,.58,.09,.57,coal)
  }
  B(.55,0,.845,.76,.49,.05,coal);B(.55,-.23,.894,.76,.06,.5,trim);B(.55,-.19,.95,.67,.019,.38,0x69c4d3)
  for(let i=0;i<4;i++)B(-.86+i*.12,-.36,.844+i*.006,.32,.43,.006,bone,i*.13)
  return
 }
 if(t==='drain'){M(.002,.005,coal);for(let i=-w/2;i<w/2;i+=.1)B(i,0,.008,.045,h,.003,steel);return}
 if(t==='pad'){M(0,.05,0xd9a943);B(0,0,.05,w-.12,h-.12,.018,trim);for(let j=0;j<6;j++)B(0,j*.15-.38,.072,w*.62,.07,.014,steel);return}
 if(t==='model'){M(0,.12,trim);B(0,0,.1,.05,.05,2,steel);return}
 if(t==='crate'){M(0,1,oak);for(let s of [-1,1])B(s*w*.37,0,0,.09,h+.04,1.026,0xd8b47d);return}
 if(t==='car'){
  M(.3,.63,idColour());B(0,0,.92,w-.13,h*.61,.76,0x193042);B(0,0,1.68,w-.08,h*.61,.1,pale)
  for(let s of [-1,1]){
   B(s*.68,h/2,.67,.41,.1,.16,0xffd598);B(s*(w/2-.06),0,1,.1,.16,.77,pale)
   for(let j of [-1,1])orb(x+s*w*.49,y+j*1.32,.35,.15,.4,.37,coal)
  }return
 }
 function idColour(){return x<5?0x967938:0xa7b3b0}
 if(t==='boat'){
  M(0,.68,0x33556e);M(.67,.18,0xb27947);B(0,0,.86,w-.74,h-.4,1.81,bone)
  B(0,0,2.66,w-.28,h-.18,.17,steel)
  for(let i=-2;i<=2;i++)B(i*1.17,h/2-.18,i?1.47:.85,.87,.13,i?.88:1.67,i?0x386279:coal)
  B(1.16,0,2.84,.096,.1,.89,steel);B(1.16,0,3.73,.16,.16,.14,0xff4931);return
 }
 if(['tank','habitat','aquarium'].includes(t)){
  let z=t==='habitat'?1.25:.96
  M(0,.58,trim);M(.58,z,0x137186);M(.59+z,.08,steel)
  B(0,0,.68+z,w-.15,h-.15,.02,0x3ba9aa)
  for(let s of [-1,1])for(let j of [-1,1])B(s*w*.5,j*h*.5,.52,.07,.07,z+.19,pale)
  for(let i=0;i<36;i++)B((random()-.5)*(w-.17),h*.5,.59+random()*z,.033,.015,.036,0x8cddda)
  B(0,h/2,.54,w,.07,.048,aqua);return
 }
 if(t==='body'){
  table(.87,pale)
  for(let i=0;i<10;i++)orb(x-.91+i*.195,y,1,.26,.37-.017*i,i===0?.19:.21-.011*i,0xcaccc3)
  B(.95,.28,.9,.21,.24,.012,0xffdd95);return
 }
 if(t==='chair'){
  B(0,0,0,.61,.57,.5,trim);M(.49,.15,0x427279);B(0,-.5,.53,w,.19,1.04,0x346575)
  for(let i of [-1,1])B(i*.62,-.45,.55,.08,.16,1.79,steel)
  B(0,-.29,2.29,1.47,.61,.14,pale);B(0,-.15,2.15,.44,.42,.19,trim);return
 }
 if(t==='server'||t==='locker'||t==='cabinet'){
  M(0,2.1,t==='server'?coal:pale)
  for(let i=0;i<8;i++){
   B(.03,0,.07+i*.25,w,h+.016,.226,t==='server'?trim:steel)
   B(w/2+.04,.16,.14+i*.25,.024,.17,.041,t==='server'?aqua:coal)
  }return
 }
 if(t==='optic'){
  table(.88,steel)
  for(let i=0;i<6;i++){
   let a=(i-2.5)*w*.136,b=i%2?.22:-.22
   B(a,b,.9,.1,.09,.48,coal);B(a,b,1.22,.24,.18,.27,trim);B(a,b+.1,1.28,.125,.02,.135,0x6fc6dd)
  }
  B(0,.04,1.25,w*.81,.024,.023,0xff4938);return
 }
 M(0,.95,steel);M(.95,.08,pale)
 if(t==='sink'){B(0,0,1.04,w*.79,h*.68,.025,trim);B(0,-.21,1,.05,.12,.32,pale);return}
 B(0,0,1,.11,.12,.47,trim);B(0,0,1.23,.95,.16,.64,coal);B(0,.09,1.28,.84,.023,.54,0x174451)
 for(let i=0;i<8;i++)B(-.31+i*.08,.11,1.34,.036,.012,.35*random(),aqua)
}
function octopus(x,y,z,size=1){
 let t=clock
 for(let i=0;i<8;i++){
  let A=i*.77+.13*sin(t),p=[x,y,z]
  for(let j=1;j<=10;j++){
   let a=A+.55*sin(j*.47+t+i),r=j*.104*size,q=[x+r*cos(a),y+r*sin(a),z+size*(-.32+.13*cos(j*.63+t+i)+.19*(j/10)**4)]
   rod(p,q,(.14-.011*j)*size,i%2?0xcd6347:0x96384a,(.132-.011*j)*size)
   if(j<10){let v=(.104-.009*j)*size
    orb(q[0],q[1]+v,q[2]+v*.61,.59*v,.59*v,.41*v,0xe6a87a,6)
    orb(q[0],q[1]+v*1.24,q[2]+v*.82,.32*v,.32*v,.23*v,0x70273a,5)
   }
   p=q
  }
 }
 orb(x,y,z+.27*size,.46*size,.44*size,.56*size,0x872f3e,24)
 for(let j=0;j<76;j++){
  let a=j*2.4,b=.09+1.41*j/76,r=.012+.014*(.5+.5*sin(j*43))
  orb(x+size*.455*sin(b)*cos(a),y+size*.438*sin(b)*sin(a),z+size*(.27+.549*cos(b)),r*size,r*size,r*size,j%2?0xb45643:0x692539,5)
 }
 for(let s of [-1,1]){
  orb(x+s*.29*size,y+.32*size,z+.23*size,.14*size,.15*size,.128*size,0xe89e3c)
  orb(x+s*.29*size,y+.45*size,z+.23*size,.106*size,.046*size,.037*size,0x170f21)
  orb(x+(s*.29-.052)*size,y+.46*size,z+.258*size,.018*size,.017*size,.019*size,0xfff6c8,6)
 }
}
function person(o,kind='kit',size=1){
 let {x,y,a=0}=o,walk=o.walk||0,pacing=o.move,boss=kind==='double',dead=kind==='echo'||boss,model=kind==='bones',seat=o.sit||0
 let k=sin(walk),lean=dead?.18:0,t=clock
 let body=(.96+(.012*sin(t*2.4)+ (pacing?.039*cos(walk*2):0))-.36*seat)
 let co=cos(a),si=sin(a),q=(i,j,z)=>[x+size*(co*i+si*j),y+size*(co*j-si*i),z*size]
 let joint=(p,r,c,h=r)=>orb(...p,r*size,r*size,h*size,c)
 let boneLine=(p,d,r,c,b=r)=>rod(p,d,size*r,c,size*b)
 let coat=model?bone:o.still>0?0x429cad:boss?0x702542:dead?0x526570:kind==='mei'?0xf3a33a:kind==='bo'?0x309998:kind==='driver'?0x637c9b:0xc7d7db
 let legs=model?bone:0x2e3e54,skin=model?bone:dead?0x809199:0xf3b28a
 shadow(x,y,.64*size,.45*size,.78)
 if(boss)for(let i=0;i<8;i++){
  let s=i%2?1:-1,A=floor(i/2),p=q(.14*s,0,body+.31)
  for(let j=1;j<=9;j++){
   let f=j/9,l=q(s*(.14+.78*f+.16*sin(f*5+t*2+i)*f),.35*f*sin(i+t*2+f*3),body+.32+f*(A*.54-.93)+.19*f*sin(t*3+f*7+i))
   boneLine(p,l,.111-.01*j,i%2?0x9f3b47:0xcf6142,.1-.01*j)
   if(j%2===0)joint([l[0],l[1]+.052*size,l[2]],.036,0xf4b582)
   p=l
  }
 }
 let hip=q(0,0,body),chest=q(0,lean,body+.47)
 if(model){
  boneLine(hip,chest,.039,bone)
  for(let i=1;i<6;i++)orb(...q(0,0,body+.14+.053*i),.16,.11,.018,bone)
 }else{
  boneLine(q(0,0,body-.12),chest,.217,coat,.252)
  boneLine(q(0,.208,body+.01),q(0,.25+lean,body+.47),.036,trim)
  boneLine(q(-.12,.215+lean,body+.24),q(-.12,.215+lean,body+.35),.045,kind==='kit'?0x1d93b5:bone)
 }
 for(let s of [-1,1]){
  let u=pacing?k*s:0,f=pacing?max(0,cos(walk)*s):0
  let thigh=q(s*.115,0,body-.065),knee=q(s*.122,u*.2+.05+.36*seat,.46+.14*f),heel=q(s*.135,u*.36-.1*f+.42*seat,.096+.23*f)
  boneLine(thigh,knee,model?.043:.112,legs,model?.04:.084);boneLine(knee,heel,model?.035:.084,legs,model?.03:.062)
  joint(knee,model?.05:.085,legs);orb(heel[0]+si*.05,heel[1]+co*.05,heel[2],.1*size,.113*size,.078*size,model?bone:coal)
  let aim=kind==='kit'&&o.aim,raise=dead?(o.hit>0?.26:0):o.talk?.19+.085*sin(t*3):0
  let shoulder=q(s*.217,lean,body+.4),elbow=q(s*.287,lean+(aim?.25:dead?.24:-.18*u),body+(aim?.32:dead?.33: .105)+raise),palm=q(s*(aim?.078:.276),lean+(aim?.64:dead?.5:.104-.29*u+.55*raise),body+(aim?.391:dead?.18:-.126)+raise*1.65)
  joint(shoulder,model?.041:.098,coat)
  boneLine(shoulder,elbow,model?.035:.096,coat,model?.028:.074);boneLine(elbow,palm,model?.03:.079,coat,model?.026:.049);joint(palm,.061,skin)
  if(aim&&s===1)boneLine(palm,q(.088,1.02,body+.43),.068,o.tool?0xed4431:0xffda6a,.025)
 }
 let z=body+.67,head=q(0,lean+.035,z)
 joint(q(0,lean,body+.5),.089,skin)
 orb(...head,size*.153,size*.156,size*.202,skin)
 if(!model){
  orb(...q(0,lean-.014,z+.081),.17*size,.17*size,.155*size,dead?0x232432:0x211e24)
  if(kind==='mei')joint(q(0,-.174,z+.101),.117,0x302024)
 }
 for(let s of [-1,1])joint(q(.067*s,lean+.181,z-.009),dead?.034:model?.045:.02,dead?0xfc6333:coal)
 if(o.talk)joint(q(0,lean+.18,z-.08),.019,0x853421,.016+.012*sin(t*16))
}
function items(){
 for(let s of place.stations){
  if(g.done[s.id]||['bo','mei'].includes(s.id))continue
  let z=level(s)
  if(s.type==='paper')box(s.x,s.y,z,.32,.36,.027,bone,.15)
  else if(s.type==='phone'){box(s.x,s.y,z,.18,.32,.06,coal);box(s.x,s.y,z+.062,.145,.26,.016,aqua)}
  else if(s.type==='screen'||s.type==='switch'){
   box(s.x,s.y,z,.45,.184,.36,trim);box(s.x,s.y+.1,z+.07,.36,.022,.24,aqua)
  }else{
   box(s.x,s.y,z,.47,.34,.27,s.type==='bag'?0xd43131:0xb7ae72)
   box(s.x,s.y,z+.27,.086,.31,.02,bone);box(s.x,s.y,z+.27,.3,.083,.021,bone)
  }
 }
}
function level(s){return ({tips:.49,aid:.48,med:.48,diary:2.11,supply:1.06,slide:.91,gun:.91,notice:1.68,tag:1.65,mix:1.65,phone:.85,spine:.17,class:.49,view:1.94,board:.87,van:.79})[s.id]||1.05}
function city(){
 let grad=C.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#142c39');grad.addColorStop(.5,'#07151e');grad.addColorStop(1,'#03070d')
 C.fillStyle=grad;C.fillRect(0,0,W,H)
 for(let i=0;i<45;i++){
  let x=i*67%W,y=H*.6-(sin(i*43)+1)*H*.18
  fill(x,y,48,H,'#08111a')
  for(let j=0;j<18;j++)fill(x+(j%4)*11,y+floor(j/4)*22,3,3,j%5?'#18313d':'#55473a')
 }
}
function viewRoom(id,focus,shot){
 place=rooms[id]
 if(frameKey!==id){bake();frameKey=id}
 Z.set(staticZ);px.set(staticP);night=1
 for(let o of place.doors)door(o,transition&&transition.o===o?min(1,transition.t*1.35):0)
 if(id==='413'){
  octopus(5.15,3.12,1.26+.055*sin(clock*1.8),.81)
  // Front mullions and the sill frame the observation window.
  for(let a of [-1,1])box(5.18+a*1.86,3.24,.38,.095,.12,1.62,steel)
  box(5.18,3.24,.36,3.84,.12,.16,trim);box(5.18,3.24,1.98,3.84,.12,.105,pale)
  for(let j=0;j<16;j++)orb(3.98+.21*sin(j*3+clock),3.25,.56+(clock*.29+.373*j)%1.38,.025,.025,.028,0xa1ebef,5)
 }
 if(id==='422'){
  person({x:1.32,y:3.2,a:g.angle*PI/2},'bones')
  for(let i=0;i<2;i++)person({x:2.68+i*2.27,y:7.65+g.steps,a:g.angle*PI/2,move:clock-g.pulse<.35,walk:clock*12,sit:g.done.spine?1:0},'echo')
 }
 if(id==='405'){
  box(5.5,3.9,1.69,2.74,1.18,.12,trim)
  for(let i=0;i<7;i++)box(4.6+i*.28,3.87,1.81,.19,.72,.062,i===4?0xff8947:steel)
  box(6.94,3.91,1.77,.57,.69,.059,bone)
 }
 if(id==='406'&&!g.mei){
  let a=film?min(1,(film.t+film.index*3)/1.35):0
  for(let i=0;i<8;i++)box(2.96,3.12,.18+i*.244+a*1.98,1.76,.054,.061,0x8c8778)
  box(2.96,3.12,.13+a*1.98,1.76,.087,.156,0xe09a45)
 }
 if(id==='423'&&!g.bo){
  let z=film?min(.46,(film.t+film.index*3)*.28):0
  box(3.94,8.51,.18+z,1.55,.65,.136,steel);box(3.94,8.5,.32+z,1.41,.58,.2,0x955726)
  for(let s of [-1,1])rod([3.94+s*.62,8.5,.3+z],[3.94+s*.62,8.5,.86+z],.038,pale)
  box(3.94,8.5,.85+z,1.34,.06,.07,pale)
 }
 if(id==='P'&&film)person({x:7.35,y:4.62,a:-1.35,talk:true},'driver')
 
 items()
 if(id==='406'&&!g.mei)person({x:3.1,y:2.4,a:-.2,talk:!!film},'mei')
 if(id==='423'&&!g.bo)person({x:3.96,y:8.08,sit:1,talk:!!film},'bo')
 if(shot==='treat'){
  person({x:1.35,y:5.49,sit:1},'kit');person({x:2.44,y:5.74,a:-1.75,talk:true},'mei');person({x:1.3,y:6.62,a:PI,talk:true},'bo')
  rod([1.35,5.46,2.13],[1.35,5.49,1.36],.036,aqua)
 }else{
  if(id===g.id&&shot!=='animal')person({...g.p,talk:!!film,aim:g.target!=null,tool:g.laser})
  if(id==='F'&&shot==='pier'){
   if(g.bo)person({x:5.56,y:3.67,a:1.46,talk:true},'bo')
   person({x:7.85,y:3.68,a:-1.38,talk:true},g.mei?'mei':'driver')
  }
 }
 for(let e of g.foes[id]||[])if(e.hp>0)person(e,e.big?'double':'echo',e.big?1.51:1)
 pen.putImageData(buf,0,0)
 for(let o of place.doors)stamp3(o.x+(o.side?.25:0),o.y+(o.side?0:.25),2.73,o.to,15)
 if(id==='450')stamp3(4.28,.53,1.89,'T E R N    /    39',14,'#193341')
 if(id==='413')stamp3(5.1,3.31,.42,'39   •   TERN',14)
 const unitPx=shot==='animal'?min(W/4.56,H/5.12):shot?min(W/6.65,H/6.48):min(W/7.45,H/6.35)
 scale=unitPx/unit
 let [u,v]=proj(focus.x,focus.y,focus.z??.9)
 dx=W*.5-u*scale;dy=H*(shot?(H<570?.404:.459):.49)-v*scale
 if(!shot){
  dx=clamp(dx,min((W-nx*scale)*.5,W-nx*scale),max(0,(W-nx*scale)*.5))
  dy=clamp(dy,min((H-ny*scale)*.5,H-ny*scale),max(0,(H-ny*scale)*.5))
 }
 city();C.drawImage(field,dx,dy,nx*scale,ny*scale)
 let grad=C.createRadialGradient(W/2,H*.48,min(W,H)*.19,W/2,H*.5,hypot(W,H)*.57)
 grad.addColorStop(0,'#00000000');grad.addColorStop(1,'#020710e9');C.fillStyle=grad;C.fillRect(0,0,W,H)
 if(id==='401'&&g.dark)fill(0,0,W,H,'#120623aa')
 if(id==='404'){
  let [a,b]=project(4.5,5.54)
  C.save();C.translate(a,b);C.rotate(.206);C.scale(unitPx,unitPx*.56)
  for(let j=0;j<28;j++){
   C.fillStyle='#85deed20';C.beginPath();C.ellipse(2.8*sin(j*35),.44*cos(j*6.7),.54+.24*cos(j),.39,.12*j,0,TAU);C.fill()
  }
  for(let j=0;j<7;j++){let r=(clock*.77+j*.32)%1;C.strokeStyle='rgba(191,236,255,'+(.55-.55*r)+')';C.lineWidth=.016;C.beginPath();C.arc(2.9*sin(j*19),.23*cos(j*6),r*.49,0,TAU);C.stroke()}
  C.restore()
 }
 if(['P','F','B'].includes(id))rain()
 if(flash>0)fill(0,0,W,H,'rgba(168,221,255,'+flash*.43+')')
 if(shot==='animal'){
  fill(0,0,W,H,'#064d591d')
  for(let j=0;j<H;j+=4)fill(0,j,W,1,'#020c142b')
 }
 if(shot)return
 for(let e of hostiles())if(e.hit>0||e===g.target){
  let [a,b]=project(e.x,e.y,e.big?3.04:1.98)
  if(e.hit>0)text('!',a,b,25,red,'center')
  else{fill(a-18,b,36,4,dark);fill(a-18,b,36*e.hp/(e.big?26:4),4,gold)}
 }
 for(let s of place.stations)if(!g.done[s.id]&&!['mei','bo'].includes(s.id)){
  let [x,y,z]=proj(s.x,s.y,level(s)+.4)
  if(Z[floor(y)*nx+floor(x)]>z+.06)continue
  let a=dx+x*scale,b=dy+y*scale,q=3+sin(clock*3+s.x)*2
  fill(a-q,b,2*q,1.5,'#fff3c5');fill(a,b-q*1.44,1.5,q*2.88,'#fff3c5')
 }
 if(beam){let [a,b]=project(g.p.x,g.p.y,1.35),[x,y]=project(beam.x,beam.y,1.17);stroke(a,b,x,y,g.laser?'#ff6551':'#ffeeaa',3);fill(x-4,y-4,8,8,'white')}
 if(g.hurt>.72)fill(0,0,W,H,'#ba2e303c')
 if(transition)fill(0,0,W,H,'rgba(0,0,0,'+max(0,(transition.t-.55)*2.5)+')')
}
