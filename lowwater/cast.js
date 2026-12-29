const TAU=Math.PI*2,cs=Math.cos,sn=Math.sin
const ensemble=(()=>{
const {cos,sin,hypot,abs,PI}=Math
let project, time, wave, g, mode, p, lensData, mask, lastIndex
const maps=new Image()
maps.src='range.png'
function poly(q,t){dest.fillStyle=t;dest.beginPath();for(let a of q)dest.lineTo(a[0],a[1]);dest.closePath();dest.fill()}
let dest
// Software depth buffer for the moving cast over the baked camera plates.
const cast=document.createElement('canvas')
cast.width=640;cast.height=480
const ink=cast.getContext('2d'),pixels=ink.createImageData(640,480),depth=new Float32Array(640*480)
function tri(a,b,d,col,shade,tint){
 let x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(639,Math.ceil(Math.max(a[0],b[0],d[0]))),
 y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(479,Math.ceil(Math.max(a[1],b[1],d[1])))
 let u=b[0]-a[0],v=b[1]-a[1],w=d[0]-a[0],h=d[1]-a[1],area=u*h-v*w
 if(Math.abs(area)<.005)return
 let R=(col>>16)*shade*tint[0],G=((col>>8)&255)*shade*tint[1],B=(col&255)*shade*tint[2],data=pixels.data
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  let X=x+.5-a[0],Y=y+.5-a[1],j=(X*h-Y*w)/area,k=(Y*u-X*v)/area
  if(j<0||k<0||j+k>1)continue
  let n=y*640+x,z=a[2]+j*(b[2]-a[2])+k*(d[2]-a[2])
  if(z>=depth[n]){
   if(outline&&col!==null&&!data[n*4+3]){data[n*4]=127;data[n*4+1]=211;data[n*4+2]=222;data[n*4+3]=93}
   continue
  }
  depth[n]=z;if(col===null)continue
  let f=((x*5347^y*7937^x*y*313)&31)-15
  f*=.23+Math.min(1,G/125)*.39
  data[n*4]=R+f;data[n*4+1]=G+f;data[n*4+2]=B+f;data[n*4+3]=255
 }
}
let outline=false

function begin(ctx,idx){
 dest=ctx
 if(idx!==lastIndex&&maps.naturalWidth){
 let j=idx===22?18:idx===33?19:idx
 ink.drawImage(maps,j%5*640,Math.floor(j/5)*480,640,480,0,0,640,480)
 let bytes=ink.getImageData(0,0,640,480).data
 mask=new Float32Array(640*480)
 for(let i=0;i<mask.length;i++)mask[i]=bytes[4*i]/12+.062
 lastIndex=idx
 }
}
function visible(x,y,d){
 return !mask||x<0||x>=640||y<0||y>=480||mask[(y|0)*640+(x|0)]+.12>d
}
function draw(ctx,actors,view,t,room,tool,film=false){
 project=view;dest=ctx;time=t;wave=null;g={room,tool:tool==='laser'?2:0,laser:true,tips:true};mode=film?'intro':'play'
 if(film||!mask)depth.fill(1e5);else depth.set(mask)
 pixels.data.fill(0)
 for(let src of actors){
 let o={...src,a:-src.angle,walk:src.phase||0,moving:src.stride>.08,speaking:src.say,sit:src.seat||0,hp:1,lean:(src.bend||0)*.61+(src.strike||0)*.4+(src.fast&&src.stride?.17:.03)-(src.hurt||0)*.29}
 outline=!film;actor(o);outline=false
 }
 ink.putImageData(pixels,0,0);ctx.drawImage(cast,0,0)
}
function actor(o){
 const face=o.id==='yan'?null:o.id,hero=face!=='depth',big=!hero,fast=false,dead=false,aim=!!o.aim,run=o.fast,phase=o.walk
 const scale=hero?(face==="ma"?1.08:face==="yuki"?.945:1):big?1.56:fast?.9:1.01,A=cos(o.a),B=sin(o.a)
 const lean=o.lean??(dead?1.51:o.stun>0?-.22:hero?(run?.18:aim?.09:.035):fast?.63:.23+.08*sin(time*3))
 const sit=o.sit||0,L=run?.91:hero?.67:PI/6
 function leg(side){
  if(o.pivot||o.turning){
   let v=o.pivot?o.pivot.t/.44:phase/PI
   let beat=sin(v*PI*2)*side
   return [.104*beat,Math.max(0,beat)*.82]
  }
  let t=((phase/(2*PI)+(side<0?.5:0))%1+1)%1
  return o.moving?[t<.5?L*(.5-2*t):-L*.5*cos((t-.5)*2*PI),t<.5?0:-sin(2*PI*t)]:[0,0]
 }
 const stride=leg(1)[0],hip=.927-(o.pivot?.042*sin(PI*o.pivot.t/.44):0)-.365*sit-abs(stride)*.23+(dead?0:.004*sin(time*2.6))
 const tint=[[.94,1,1],[1.13,.97,.8],[.94,1,1.09],[.87,1,1.11],[.9,1.04,.91],[.75,.94,1.26],[.85,.98,1.1],[.71,.96,1.12],[1,1,1],[.94,1,1],[1,.94,.83],[.83,.96,1],[.88,.96,1],[1,.97,.93],[1,.95,.86],[.79,.91,1],[1,.91,.75],[.72,.88,1],[1,.83,.74]][g.room%19].slice()
 if(o.ice>0){tint[0]*=.54;tint[1]*=1.48;tint[2]*=2.35}
 if(wave&&wave.n===1&&wave.age<.18){tint[1]+=.28;tint[2]+=.52}
 if(o.stun>.22){tint[0]+=.44;tint[1]*=.74}

 const coat=({ma:0xc08b31,pak:0x8f3c35,lea:0xd4e5ec,yuki:0x477e99,ho:0x374b58,depth:0x74322b})[o.id]||0xe4e6de,cloth=hero?0x39404a:0x433f41,boot=0x242225,vest=0x303a40,metal=0x87857b,skin=hero?0xc58b70:0x897562,hair=o.id==='ho'?0x655e59:0x231d1d,wound=0x661611
 if(o.hurt>0)tint[0]+=o.hurt*1.5
 let l=cos(lean),m=sin(lean),az=o.a+.83
 function point(x,y,z){
  if(!dead&&!sit){
   let upper=Math.max(0,Math.min(1,(z-.84)/.69)),sway=o.moving?sin(phase)*.049:.008*sin(time*1.8)
   x+=sway*upper
   let twist=upper*(o.moving?.19*cos(phase):.038*sin(time*1.55))*(aim?.18:1),xx=x
   x=x*cos(twist)+y*sin(twist);y=y*cos(twist)-xx*sin(twist)
   z+=upper*(o.moving?.016*sin(2*phase):.011*sin(time*2.37))
  }
  if(o.pivot){let a=.37*sin(PI*o.pivot.t/.44)*Math.max(0,Math.min(1,(z-.86)/.55)),xx=x;x=x*cos(a)+y*sin(a);y=y*cos(a)-xx*sin(a)}
  let pivot=dead?0:Math.min(z,hip),angle=dead||z>=hip?lean:0,l=cos(angle),m=sin(angle),Y=(y*l+(z-pivot)*m)*scale
  let X=o.x+x*A*scale+Y*B,F=o.y-x*B*scale+Y*A,Z=(pivot+(z-pivot)*l-y*m+(dead?.15:0))*scale
  return project(X,F,Z)
 }
 if(mode!=="intro")for(let j=0;j<5;j++)poly(Array.from({length:20},(_,i)=>project(o.x+(.44-j*.05)*scale*cos(i*PI/10),o.y+(.27-j*.037)*scale*sin(i*PI/10),.013)),'#08080735')
 // Cross sections along a bone: distance, radii, colour, forward offset, side offset.
 function loft(start,end,rows,N=10){
  let [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z,D=hypot(dx,dy,dz)||1
  let L=hypot(dy,dz)||1,ny=dz/L,nz=-dy/L,ux=L/D,uy=-dy*dx/L/D,uz=-dz*dx/L/D
  let prev,pr
  if(!hero&&N>6)N=6
  for(let row of rows){
   let [t,r,q,col,off=0,sx=0]=row,ring=[]
   for(let i=0;i<N;i++){
    let a=(i+.5)*2*PI/N,X=sx+r*cos(a),Y=off+q*sin(a)
    ring.push(point(x+dx*t+X*ux,y+dy*t+X*uy+Y*ny,z+dz*t+X*uz+Y*nz))
   }
   if(prev){
    let slope=Math.atan2(pr[1]-r,(t-pr[0])*D)
    for(let i=0;i<N;i++){
     let j=(i+1)%N,a=(i+1)*2*PI/N
     let s=.82+.27*cos(a+az)+.15*cos(a*2-.8)+.39*sin(slope)*dz/D+.09*sin(a*5+row[0]*37)
     tri(prev[i],prev[j],ring[i],col,s,tint);tri(ring[i],prev[j],ring[j],col,s+.024,tint)
    }
   }else for(let i=1;i<N-1;i++)tri(ring[0],ring[i],ring[i+1],col,.7,tint)
   prev=ring;pr=row
  }
  for(let i=1;i<N-1;i++)tri(prev[0],prev[i],prev[i+1],pr[3],dz>0?1.21:.56,tint)
 }
 function shape(x,y,z,rows,n){loft([x,y,z],[x,y,z+1],rows,n)}
 function box(x,y,z,w,d,h,k){shape(x,y,z-h/2,[[0,w*.707,d*.707,k],[h,w*.707,d*.707,k]],4)}
 function oval(x,y,z,w,d,h,k,n=8){shape(x,y,z,[[-h,w*.33,d*.34,k],[-h*.4,w*.93,d*.91,k],[0,w,d,k],[h*.62,w*.85,d*.8,k],[h,w*.34,d*.35,k]],n)}
 let H=hip
 for(let s of [-1,1]){
  let [swing,rise]=leg(s),ankle=[s*.125,swing+.42*sit,.103+rise*(run?.235:.12)],knee=[s*.118,.047+.375*sit+swing*.52+rise*.14,.492+rise*.063]
  loft([s*.092,0,H+.019],knee,[[0,.098,.105,cloth],[.18,.106,.12,cloth],[.47,.094,.102,cloth],[.74,.075,.085,cloth],[.82,.084,.089,0x444a50],[.9,.072,.08,cloth],[1.06,.068,.076,cloth]])
  loft(knee,ankle,[[-.06,.073,.075,cloth],[.085,.082,.086,cloth],[.16,.071,.075,0x323640],[.33,.078,.079,cloth],[.52,.069,.067,cloth],[.6,.074,.077,cloth],[.67,.056,.06,cloth],[.69,.062,.069,boot],[.76,.063,.07,0x393436],[1.12,.057,.063,boot]])
  let [x,y,z]=ankle
  shape(x,y,z,[[-.102,.066,.143,boot,.064],[-.077,.072,.148,0x151417,.064],[-.04,.071,.143,0x393638,.062],[-.015,.066,.117,boot,.043],[.044,.056,.072,boot],[.093,.057,.068,boot]])
  for(let j=0;j<4;j++)box(x,y+.074-j*.004,z+.017*j,.068,.008,.007,0x544f49)
 }
 shape(0,0,H,[[-.12,.159,.101,cloth],[-.055,.193,.124,cloth],[.014,.17,.113,cloth],[.055,.162,.11,coat],[.09,.174,.119,coat],[.153,.151,.108,coat],[.25,.182,.127,coat],[.36,.215,.133,coat],[.441,.229,.106,coat],[.478,.155,.086,coat],[.5,.084,.072,coat]],14)
 shape(0,0,H,[[-.018,.184,.126,boot],[.043,.18,.124,boot]],14)
 box(0,.124,H+.013,.08,.016,.052,metal)
 if(face==='ma'||face==='pak'||face==='ho'){
  shape(0,0,H,[[-.065,.202,.146,coat],[.12,.187,.141,coat],[.36,.233,.15,coat],[.438,.218,.126,coat]],12)
  box(.11,.139,H+.245,.096,.016,.092,0xd4c594)
  if(face==='ma')for(let v of [.09,.344])shape(0,0,H,[[v,.238,.156,0xebe2aa],[v+.037,.239,.156,0xebe2aa]],12)
 }else if(hero||!big){
  shape(0,0,H,[[-.31+.29*sit,.254,.20+abs(stride)*.43,coat],[-.17+.16*sit,.231,.19+abs(stride)*.22,coat],[.064,.193,.151,coat],[.23,.185,.134,coat],[.39,.225,.142,coat]],14)
  box(0,.13,H+.41,.117,.028,.119,0x305259)
  for(let side of [-1,1]){
   loft([.101*side,.11,H+.48],[.014*side,.149,H+.286],[[0,.033,.027,coat],[.29,.05,.023,0xfaf6e7],[1,.011,.012,coat]],6)
   box(.129*side,.13,H-.05,.098,.031,.107,coat)
  }
  for(let i=0;i<4;i++)oval(.013,.149,H+.27-i*.083,.012,.009,.012,metal)
  box(-.114,.141,H+.26,.099,.02,.078,0x418a93)
  box(-.114,.154,H+.244,.083,.01,.031,0xfff7db)
  box(0,-.151,H+.072,.314,.015,.036,0xb7c6c6)
 }else{
  for(let i=0;i<13;i++)oval(.08*sin(i*6.67),.12*cos(i*PI),H+.393-.03*i,.025,.017,.052,wound,5)
  for(let t of [-1,1]){
   box(.146*t,0,H+.234,.056,.304,.44,vest)
   box(0,t*.155,H+.29,.392,.045,.135,boot)
   box(0,t*.182,H+.29,.105,.015,.041,0xff3c14)
   if(big)for(let j=0;j<4;j++){
    let a=[t*.12,-.09,H+.24+j*.07]
    for(let i=1;i<=9;i++){
     let u=i/9,b=[t*(.12+.56*u+.16*sin(u*5+j+time*2)*u),-.08+u*(.23+.31*cos(j+time*2+u*4)),H+.29+j*.064+u*(j*.44-.88)+.15*sin(time*2.6+5*u+j)*u],r=.08-.007*i
     loft(a,b,[[0,r+.011,r+.011,0x733639],[1,r,r,0xb85e41]],6)
     if(i%2)oval(b[0],b[1]+r,b[2],r*.54,r*.4,r*.7,0xffbf80,5)
     a=b
    }
   }
  }
 }
 shape(0,0,H,[[.433,.084,.075,skin],[.565,.066,.068,skin,.013],[.625,.073,.069,skin,.034]])
 shape(0,0,H,[[.46,.104,.09,coat],[.512,.092,.085,0x37404a]])
 let h=H+.55,Y=.043
 if(face==='ma'||face==='ho'){
   oval(0,Y,h+.203,.113,.132,.091,coat,12);oval(0,Y+.089,h+.179,.118,.119,.016,coat)
 }
 if(face==='lea' ||face==='yuki'){
  oval(0,Y-.09,h+.115,.136,.092,.208,hair,14)
  for(let s of [-1,1])oval(.094*s,Y+.012,h+.058,.019,.064,.146,hair)
  oval(.031,Y-.143,h+.239,.089,.072,.092,hair)
 }
 if(face==='yuki'){
  for(let s of [-1,1]){box(.038*s,Y+.111,h+.135,.069,.008,.006,boot);box(.038*s,Y+.111,h+.092,.069,.008,.005,boot)
   for(let t of [-1,1])box(.038*s+.032*t,Y+.111,h+.113,.005,.008,.044,boot)}
  box(0,Y+.121,h+.12,.022,.01,.004,boot)
 }
 shape(0,Y,h,[[0,.041,.042,skin,.048],[.027,.068,.071,skin,.022],[.068,.082,.092,skin,.005],[.107,.087,.102,skin],[.13,.086,.099,skin],[.156,.088,.106,skin],[.201,.081,.093,skin],[.236,.061,.068,hair],[.252,.027,.027,hair]],14)
 oval(0,Y-.049,h+.159,.097,.088,.111,hair,12)
 shape(0,Y,h,[[.161,.091,.102,hair],[.203,.097,.114,hair,-.016],[.245,.079,.087,0x302928,-.012],[.268,.043,.05,hair,-.021]],14)
 for(let i=-4;i<=4;i++)loft([i*.018,Y+.07,h+.212],[i*.018-.021,Y+.106-.002*i*i,h+.139+.026*sin(i*8)],[[0,.022,.021,hair],[.48,.018,.018,0x312826],[1,.002,.001,hair]],5)
 for(let s of [-1,1]){
  oval(.087*s,Y-.013,h+.093,.016,.023,.031,skin)
  box(.084*s,Y+.024,h+.147,.016,.038,.064,hair)
  oval(.036*s,Y+.094,h+.115,.026,.007,.01,0x563527)
  box(.035*s,Y+.101,h+.114,.028,.006,.006,hero?0xc0a795:0xe6cd99)
  box(.034*s,Y+.105,h+.115,.009,.009,.008,boot)
  box(.037*s,Y+.098,h+.133,.048,.009,.01,hair)
 }
 shape(0,Y+.099,h,[[.071,.017,.013,skin],[.081,.016,.024,skin],[.127,.008,.003,skin]],6)
 oval(0,Y+.093,h+.046,.031,.007,o.speaking?.006+.009*abs(sin(time*16)):hero?.005:.031,hero?0x642f24:wound)
 for(let s of [-1,1]){
  let arm=-leg(s)[0]*.81+(o.moving?.025*sin(phase*2+s):.012*sin(time*2+s)),shoulder=[s*.209,0,H+.404],elbow=[s*.25,arm*.54-.035,H+.119],hand=[s*.25,arm+.041,H-.132+abs(arm)*.49]
  let strike=hero&&wave&&wave.n===g.tool?sin(PI*Math.min(1,wave.age/.4)):0
  if(sit){elbow=[s*.23,.04,H+.13];hand=[s*.127,.31,H+.071]}else if(aim){
   elbow=[s*.203,.198,H+.29]
   hand=g.tool===0?[s*.124-.11*strike,.388+.139*strike,H+.392-.135*strike]:[s*.135,.362+.033*strike,H+.282+.074*strike]
  }else if(hero&&!face&&o.aim&&g.tool!==0){
   elbow=[s*.23,.024,H+.134];hand=[s*.135,.276,H+.096]
  }
  else if(run){elbow=[s*.246,arm*.57-.06,H+.161];hand=[s*.213,arm*.5+.175,H+.236+arm*.43]}
  if(o.speaking&&s===1&&!o.moving){elbow=[.25,.095,H+.165];hand=[.18,.29,H+.32+.09*sin(time*3)]}
  if(o.trace!=null&&s===1){elbow=[.22-.14*o.trace,.13,H+.15];hand=[.14-.31*o.trace,.36,H+.37]}
  if(!hero){elbow=[s*.291,.203,H+.21];hand=[s*.28,.46,H+.27+.16*sin(time*3+s)+(o.wind>0?.34:0)]}
  if(o.shield)hand=[s*.084,.19,H+.647]
  else if(o.sick&&s<0)hand=[-.038,.193,H+.311]
  if(o.wind>0&&s===1){elbow=[.34,.126,H+.42];hand=[.35,.22,H+.69]}
  if(o.strike>0)hand=[s*.197,.54,H+.27]
  if(face==='ma'&&s===1&&!o.shield){
    let [u,v,w]=hand;loft(hand,[u,v+.068,w+.29],[[0,.016,.025,metal],[1,.023,.037,metal]],6)
    for(let j of [-1,1])box(u+j*.034,v+.068,w+.301,.023,.053,.079,metal)
  }
  loft(shoulder,elbow,[[-.22,.042,.041,coat],[-.1,.079,.082,coat],[.12,.085,.092,coat],[.31,.074,.077,coat],[.47,.072,.079,coat],[.52,.078,.083,coat],[.64,.074,.079,coat],[.66,.057,.06,hero?coat:skin],[.89,.048,.05,hero?coat:skin],[1.11,.049,.048,hero?coat:skin]])
  loft(elbow,hand,[[-.07,.046,.046,hero?coat:skin],[.18,.054,.057,hero?coat:skin],[.37,.049,.051,hero?coat:skin],[.75,.036,.036,hero?coat:skin],[.82,.034,.033,hero?coat:skin],[.84,.04,.041,boot],[1,.038,.036,hero?boot:wound]])
  let [x,y,z]=hand,k=hero?boot:wound
  oval(x,y+.014,z-.026,.044,.037,.057,k)
  for(let i=0;i<4;i++)box(x+s*.006,y+.045,z+.001-i*.017,.061,.023,.014,hero?0x453e39:skin)
  if(o.aim&&hero&&!face&&s==1&&mode!=="intro"){
   if(g.tool===0){
    let a=aim?1.46+strike*.16:2.86
    const rod=(u,j,t,r,color)=>loft([x+u,y+sin(a)*j,z+cos(a)*j],[x+u,y+sin(a)*t,z+cos(a)*t],[[0,r,r,color],[1,r,r,color]],7)
    rod(0,-.132,.124,.039,0xdddeda)
    rod(0,-.192,-.126,.019,0x596572);rod(0,-.211,-.19,.046,0x2a949f)
    rod(0,.11,.156,.032,0x25738f);rod(0,.156,.293,.019,0xe7e4da)
    if(g.tips||cheat)loft([x,y+sin(a)*.29,z+cos(a)*.29],[x,y+sin(a)*.437,z+cos(a)*.437],[[0,.023,.023,0xe8b443],[1,.003,.003,0xffd76a]],8)
   }else if(g.tool===1){
    box(0,y,z,.232,.129,.174,0x3d565c)
    box(0,y+.065,z,.205,.026,.128,0xd1e3e5)
    box(0,y+.083,z,.171,.013,.08,0x73c9e4)
    for(let j=-1;j<=1;j++)box(0,y-.068,z+.029*j,.142,.008,.013,0x152931)
    box(.08,y,z+.092,.038,.041,.024,0xef943f)
   }else{
    if(g.laser){
     box(0,y,z,.275,.34,.17,0x364f60);box(0,y+.08,z+.079,.227,.335,.063,0xd6d4bd)
     for(let j=0;j<5;j++)box(0,y-.09+j*.039,z+.116,.165,.021,.024,0x20343e)
     box(0,y+.178,z,.131,.079,.125,0x141c27);box(0,y+.223,z,.082,.018,.076,0xff3851)
     continue
    }
    let u=.018*strike*sin(time*87)
    box(0,y,z,.237,.22,.18,0x436271)
    box(0,y,z+.072,.241,.221,.034,0xbdbbab)
    oval(u,y,z+.124,.083,.083,.051,0x1e1e23,10)
    box(.05,y-.117,z,.044,.022,.044,0xff9346)
    box(-.042,y-.115,z,.077,.016,.028,0x80dbac)
   }
  }
 }
}
return {begin,visible,draw}
})()
