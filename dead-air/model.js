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
  if(z>=depth[n])continue
  depth[n]=z;if(col===null)continue
  let f=((x*5347^y*7937^x*y*313)&31)-15
  f*=.23+Math.min(1,G/125)*.39
  data[n*4]=R+f;data[n*4+1]=G+f;data[n*4+2]=B+f;data[n*4+3]=255
 }
}
function drawCast(all){
 depth.fill(1e5);pixels.data.fill(0)
 occlude();for(let o of all)if(project(o.x,o.y,1)[2]>1.45)actor(o)
 ink.putImageData(pixels,0,0);c.drawImage(cast,0,0)
}
function actor(o){
 const hero=o===p,big=o.type===2,fast=o.type===1,dead=o.hp<=0,aim=hero&&(aiming()||wave&&wave.age<.32),run=hero&&o.moving&&keys.shift,phase=o.walk||0
 const scale=hero?1:big?1.36:fast?.9:1.01,A=cos(o.a),B=sin(o.a)
 const lean=dead?1.51:o.stun>0?-.22:hero?(run?.18:aim?.09:.035):fast?.63:.23+.08*sin(time*3)
 const stride=o.moving?sin(phase)*(run?.365:.285):0,hip=.927-Math.abs(stride)*.146+(dead?0:.004*sin(time*2.6))
 const tint=[[.94,1,1],[1.13,.97,.8],[.94,1,1.09],[.87,1,1.11],[.9,1.04,.91],[.75,.94,1.26],[1.22,.87,.8],[1,.96,.87]][g.room].slice()
 if(o.ice>0){tint[0]*=.54;tint[1]*=1.48;tint[2]*=2.35}
 if(wave&&wave.n===1&&wave.age<.18){tint[1]+=.28;tint[2]+=.52}
 if(o.stun>.22){tint[0]+=.44;tint[1]*=.74}
 const coat=hero?0x647581:big?0x6e3930:fast?0x825044:0xb4ada0,cloth=hero?0x39404a:0x433f41,boot=0x242225,vest=0x303a40,metal=0x87857b,skin=hero?0xba8062:0x897562,hair=hero?0x211c1c:0x403833,wound=0x661611
 let l=cos(lean),m=sin(lean),az=o.a+.83
 const rows=views["r"+g.room+rev],rx=rows[0],ry=rows[1],rz=rows[2]
 function point(x,y,z){
  let pivot=dead?0:Math.min(z,hip),Y=(y*l+(z-pivot)*m)*scale
  let X=o.x+x*A*scale+Y*B,F=o.y-x*B*scale+Y*A,Z=(pivot+(z-pivot)*l-y*m+(dead?.15:0))*scale
  let D=-(rz[0]*X+rz[1]*F+rz[2]*Z+rz[3]),K=426.6667/D
  return [320+(rx[0]*X+rx[1]*F+rx[2]*Z+rx[3])*K,240-(ry[0]*X+ry[1]*F+ry[2]*Z+ry[3])*K,D]
 }
 for(let j=0;j<5;j++)poly(Array.from({length:20},(_,i)=>project(o.x+(.44-j*.05)*scale*cos(i*PI/10),o.y+(.27-j*.037)*scale*sin(i*PI/10),.013)),'#08080735')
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
  let swing=stride*s,rise=o.moving?Math.max(0,-cos(phase)*s):0,ankle=[s*.125,swing,.103+rise*(run?.235:.12)],knee=[s*.118,.047+swing*.52+rise*.14,.492+rise*.063]
  loft([s*.092,0,H+.019],knee,[[0,.098,.105,cloth],[.18,.106,.12,cloth],[.47,.094,.102,cloth],[.74,.075,.085,cloth],[.82,.084,.089,0x444a50],[.9,.072,.08,cloth],[1.06,.068,.076,cloth]])
  loft(knee,ankle,[[-.06,.073,.075,cloth],[.085,.082,.086,cloth],[.16,.071,.075,0x323640],[.33,.078,.079,cloth],[.52,.069,.067,cloth],[.6,.074,.077,cloth],[.67,.056,.06,cloth],[.69,.062,.069,boot],[.76,.063,.07,0x393436],[1.12,.057,.063,boot]])
  let [x,y,z]=ankle
  shape(x,y,z,[[-.102,.066,.143,boot,.064],[-.077,.072,.148,0x151417,.064],[-.04,.071,.143,0x393638,.062],[-.015,.066,.117,boot,.043],[.044,.056,.072,boot],[.093,.057,.068,boot]])
  for(let j=0;j<4;j++)box(x,y+.074-j*.004,z+.017*j,.068,.008,.007,0x544f49)
  if(hero){
   let [u,v,f]=knee
   box(u+s*.075,v-.02,f+.165,.052,.153,.155,0x414852);box(u+s*.08,v-.019,f+.212,.059,.16,.049,0x51565b)
   box(s*.178,0,H-.076,.07,.135,.192,boot);box(s*.19,-.02,H+.018,.065,.11,.056,0x38383a)
  }
 }
 shape(0,0,H,[[-.12,.159,.101,cloth],[-.055,.193,.124,cloth],[.014,.17,.113,cloth],[.055,.162,.11,coat],[.09,.174,.119,coat],[.153,.151,.108,coat],[.25,.182,.127,coat],[.36,.215,.133,coat],[.441,.229,.106,coat],[.478,.155,.086,coat],[.5,.084,.072,coat]],14)
 shape(0,0,H,[[-.018,.184,.126,boot],[.043,.18,.124,boot]],14)
 box(0,.124,H+.013,.08,.016,.052,metal)
 if(hero){
  shape(0,0,H,[[.106,.179,.131,vest],[.145,.182,.137,0x262a30],[.291,.206,.155,vest],[.387,.207,.15,0x3e494d],[.426,.19,.124,vest]],12)
  box(0,-.143,H+.336,.264,.021,.103,0x171b1e)
  // Stencilled unit number
  let letters=['11100100111','00101100001','11100100111','10000100100','11101110111']
  for(let j=0;j<5;j++)for(let i=0;i<11;i++)if(letters[j][i]=='1')box((5-i)*.011,-.156,H+.364-j*.014,.012,.016,.015,0xdbcda7)
  for(let s of [-1,1]){
   box(.131*s,-.084,H+.42,.062,.09,.129,vest)
   box(.131*s,.091,H+.413,.069,.102,.139,vest)
   box(.099*s,.14,H+.25,.098,.051,.109,0x252c33)
   box(.099*s,.146,H+.29,.102,.058,.033,0x485255)
   for(let i=0;i<2;i++)box(.066*s+i*.068*s,-.131,H+.16,.059,.038,.076,0x23292e)
  }
  box(-.143,.139,H+.392,.073,.017,.029,0xd1b17d)
  box(-.146,-.11,H+.494,.012,.011,.164,boot)
 }else{
  for(let i=0;i<13;i++)oval(.08*sin(i*6.67),.12*cos(i*PI),H+.393-.03*i,.025,.017,.052,wound,5)
  if(big)for(let i=-5;i<=5;i++)loft([i*.04,0,H+.32],[i*.109,-.3,H+.97+.17*cos(i*5)],[[0,.068,.072,wound],[.5,.04,.042,0x965239],[1,.002,.002,0xd4bd92]],7)
 }
 shape(0,0,H,[[.433,.084,.075,skin],[.565,.066,.068,skin,.013],[.625,.073,.069,skin,.034]])
 shape(0,0,H,[[.46,.104,.09,coat],[.512,.092,.085,0x37404a]])
 let h=H+.55,Y=.043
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
 oval(0,Y+.093,h+.046,.031,.007,hero?.005:.031,hero?0x642f24:wound)
 for(let s of [-1,1]){
  let arm=-stride*s,shoulder=[s*.209,0,H+.404],elbow=[s*.25,arm*.54-.035,H+.119],hand=[s*.25,arm+.041,H-.132+abs(arm)*.49]
  let strike=hero&&wave&&wave.n===g.tool?sin(PI*Math.min(1,wave.age/.4)):0
  if(aim){
   elbow=[s*.203,.198,H+.29]
   hand=g.tool===0?[s*.124-.11*strike,.388+.139*strike,H+.392-.135*strike]:[s*.135,.362+.033*strike,H+.282+.074*strike]
  }else if(hero&&g.tool!==0){
   elbow=[s*.23,.024,H+.134];hand=[s*.135,.276,H+.096]
  }
  else if(run){elbow=[s*.246,arm*.57-.06,H+.161];hand=[s*.213,arm*.5+.175,H+.236+arm*.43]}
  if(!hero){elbow=[s*.291,.203,H+.21];hand=[s*.28,.46,H+.27+.16*sin(time*3+s)+(o.wind>0?.34:0)]}
  loft(shoulder,elbow,[[-.22,.042,.041,coat],[-.1,.079,.082,coat],[.12,.085,.092,coat],[.31,.074,.077,coat],[.47,.072,.079,coat],[.52,.078,.083,0x4f5960],[.64,.074,.079,coat],[.66,.057,.06,skin],[.89,.048,.05,skin],[1.11,.049,.048,skin]])
  loft(elbow,hand,[[-.07,.046,.046,skin],[.18,.054,.057,skin],[.37,.049,.051,skin],[.75,.036,.036,skin],[.82,.034,.033,skin],[.84,.04,.041,boot],[1,.038,.036,hero?boot:wound]])
  let [x,y,z]=hand,k=hero?boot:wound
  oval(x,y+.014,z-.026,.044,.037,.057,k)
  for(let i=0;i<4;i++)box(x+s*.006,y+.045,z+.001-i*.017,.061,.023,.014,hero?0x453e39:skin)
  if(hero&&s==1){
   if(g.tool===0){
    let a=aim?.23+strike*1.46:-.53
    const rod=(u,j,t,r,color)=>loft([x+u,y+sin(a)*j,z+cos(a)*j],[x+u,y+sin(a)*t,z+cos(a)*t],[[0,r,r,color],[1,r,r,color]],7)
    rod(0,-.115,.167,.022,0xbb9a60)
    rod(0,.063,.089,.026,0x2e4648)
    box(x,y+sin(a)*.16,z+cos(a)*.16,.144,.038,.039,0xcac5b0)
    for(let sign of [-1,1]){
     rod(sign*.06,.154,.51,.016,0xd4dbd6)
     rod(sign*.06,.463,.515,.025,strike?0xffdf95:0xe6b463)
    }
   }else if(g.tool===1){
    box(0,y,z,.232,.129,.174,0x3d565c)
    box(0,y+.065,z,.205,.026,.128,0xd1e3e5)
    box(0,y+.083,z,.171,.013,.08,0x73c9e4)
    for(let j=-1;j<=1;j++)box(0,y-.068,z+.029*j,.142,.008,.013,0x152931)
    box(.08,y,z+.092,.038,.041,.024,0xef943f)
   }else{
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
