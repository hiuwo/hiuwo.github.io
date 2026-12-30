// Small orthographic renderer. Static masonry, hinged leaves and the cast all use one depth buffer.
const {cos,sin,hypot,atan2,min,max,abs,floor,PI,sqrt,random}=Math,TAU=PI*2
const clamp=(a,l,h)=>min(h,max(l,a)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const V=document.querySelector('canvas'),C=V.getContext('2d'),field=document.createElement('canvas'),pen=field.getContext('2d')
const unit=72,cs=.944,ss=.33,tilt=.61,up=.7924
let nx,ny,off,buf,Z,px,staticZ,staticP,place,clock=0,dx,dy,scale,frameKey='',night=1
function proj(x,y,z=0){let d=ss*x+cs*y;return [off+(cs*x-ss*y)*unit,224+(d*tilt-z*up)*unit,up*d+tilt*z]}
function project(x,y,z=0){let [u,v]=proj(x,y,z);return [dx+u*scale,dy+v*scale]}
function shade(col,f=1){
 let k=f*night
 return 0xff000000|min(255,((col&255)*k+5)|0)<<16|min(255,((col>>8&255)*k+3)|0)<<8|min(255,(col>>16)*k|0)
}
function tri(a,b,c,k){
 let x=a[0],y=a[1],z=a[2],u=b[0]-x,v=b[1]-y,w=c[0]-x,t=c[1]-y,d=u*t-v*w
 if(abs(d)<.01)return
 let l=max(0,Math.ceil(min(x,b[0],c[0]))),r=min(nx-1,floor(max(x,b[0],c[0]))),h=min(ny-1,floor(max(y,b[1],c[1])))
 u/=d;v/=d;w/=d;t/=d
 let db=b[2]-z,dc=c[2]-z
 for(let j=max(0,Math.ceil(min(y,b[1],c[1])));j<=h;j++){
  let q=(l-x)*t-(j-y)*w,p=(j-y)*u-(l-x)*v,ix=j*nx+l
  for(let i=l;i<=r;i++,ix++,q+=t,p-=v)if(q>=-.00002&&p>=-.00002&&q+p<1.00002){
   let depth=z+q*db+p*dc
   if(Z[ix]<=depth+.000002){Z[ix]=depth;px[ix]=k}
  }
 }
}
function face(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
function box(x,y,z,w,h,b,k,angle=0){
 const i=cos(angle)*w/2,j=sin(angle)*w/2,u=-sin(angle)*h/2,v=cos(angle)*h/2
 let base=[[x-i-u,y-j-v],[x+i-u,y+j-v],[x+i+u,y+j+v],[x-i+u,y-j+v]]
 let a=base.map(([X,Y])=>proj(X,Y,z)),s=base.map(([X,Y])=>proj(X,Y,z+b))
 face(...s,shade(k,1.09))
 for(let m=0;m<4;m++){
  let n=(m+1)%4,A=angle+(m-1)*PI/2
  if(cs*sin(A)+ss*cos(A)>-.001)face(a[m],a[n],s[n],s[m],shade(k,.62+.19*sin(A)-.17*cos(A)))
 }
}
function rod(a,b,r,k,r2=r,n=7){
 let [x,y,z]=a,X=b[0]-x,Y=b[1]-y,T=b[2]-z,L=hypot(X,Y,T)||1,H=hypot(X,Y)
 let i=H?Y/H:1,j=H?-X/H:0,q=[],p=[]
 for(let m=0;m<=n;m++){
  let A=m*TAU/n,U=i*cos(A)-j*T/L*sin(A),B=j*cos(A)+i*T/L*sin(A),D=-H/L*sin(A)
  let s=proj(x+r*U,y+r*B,z+r*D),t=proj(b[0]+r2*U,b[1]+r2*B,b[2]+r2*D)
  if(m)face(q,p,t,s,shade(k,.74+.32*D-.17*U+.095*B))
  q=s;p=t
  if(!m){var first=t}
  else if(m>1)tri(first,prev,t,shade(k,1.04))
  var prev=t
 }
}
function orb(x,y,z,w,h,b,k,n=10){
 let p
 for(let i=0;i<=6;i++){
  let a=PI*(i/6-.5),r=cos(a),row=[]
  for(let j=0;j<=n;j++){
   let q=j*TAU/n
   row.push(proj(x+w*r*cos(q),y+h*r*sin(q),z+b*sin(a)))
   if(i&&j)face(p[j-1],p[j],row[j],row[j-1],shade(k,.76+.32*sin(a)-.23*r*cos(q)+.1*r*sin(q)))
  }p=row
 }
}
function shadow(x,y,w,h,f=.56){
 let [X,Y]=proj(x,y,0),a=Math.ceil(unit*max(w,h))
 for(let j=max(0,floor(Y-a));j<min(ny,Y+a);j++)for(let i=max(0,floor(X-a));i<min(nx,X+a);i++){
 let u=(i-X)/unit,v=(j-Y)/unit/tilt,t=((u*cs+v*ss)/w)**2+((v*cs-u*ss)/h)**2
 let m=j*nx+i
 if(t<1&&Z[m]>-500&&Z[m]<up*(ss*x+cs*y+v)+.045){
 let p=px[m],q=1-f*(1-t);px[m]=0xff000000|((p>>16&255)*q)<<16|((p>>8&255)*q)<<8|((p&255)*q)|0}
 }
}
function bake(){
 let {w,h,ambient}=place
 off=Math.ceil(h*ss*unit)+90;nx=field.width=Math.ceil(off+cs*w*unit+90);ny=field.height=Math.ceil(310+(ss*w+cs*h)*unit*tilt)
 buf=pen.createImageData(nx,ny);px=new Uint32Array(buf.data.buffer);Z=new Float32Array(nx*ny);Z.fill(-999)
 night=1;interior()
 // Depth-aware contact darkening and pools of light from the fixtures.
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
 let ix=j*nx+i,d=Z[ix];if(d< -500)continue
 let a=(i-off)/unit,b=(j-224)/unit,v=b*tilt+d*up,x=a*cs+v*ss,y=v*cs-a*ss,z=d*tilt-b*up
 let oc=0
 for(let s of [3,10,22])for(let l of [s,-s,s*nx,-s*nx])if(Z[ix+l]>d+s*.024)oc+=.047
 let lamp=.74+.31*cos(x*1.22-2)*cos(y*.83-.8)+.17*sin(y*1.5)
 let t=(lamp-oc)*(1-.19*max(0,1-z))+(random()-.5)*.09
 let col=px[ix],k=0xff000000
 for(let u=0;u<=16;u+=8){
  let blue=(ambient>>(16-u)&255)/255,channel=col>>u&255
  k|=clamp(channel*t*(.47+.76*blue)+blue*8+(channel>224?34:0),0,255)<<u
 }px[ix]=k
 }
 staticP=px.slice();staticZ=Z.slice()
}
function stamp3(x,y,z,text,size,color='#eaeedc'){
 let [u,v,d]=proj(x,y,z)
 if(Z[floor(v)*nx+floor(u)]>d+.12)return
 pen.font='bold '+size+'px monospace';pen.textAlign='center';pen.fillStyle=color;pen.fillText(text,u,v)
}
function door(o,progress){
 let a=o.side?PI/2:0,wood=o.tone==='wood',color=palette[o.tone]
 function part(u,v,z,w,h,b,k,A=a){box(o.x+u*cos(a)+v*sin(a),o.y+u*sin(a)+v*cos(a),z,w,h,b,k,A)}
 for(let s of [-1,1])part(.91*s,0,0,.115,.27,2.53,0x50606a)
 part(0,0,2.49,1.94,.27,.14,0x61727b);part(0,.1,2.71,1.37,.12,.34,0x172732)
 part(0,.18,2.89,.96,.03,.045,color)
 for(let s of wood?[1]:[-1,1]){
  let width=wood?1.69:.838,ang=progress*1.43*(o.side?1:-1)*s
  function leaf(t,v,z,w,h,b,k){
   let u=s*(.85-width*t*cos(ang)),D=width*t*sin(progress*1.43)
   part(u-v*sin(ang)*(o.side?-1:1),D+v*cos(ang),z,w,h,b,k,a+ang)
  }
  leaf(.5,0,0,width,.108,2.45,color)
  leaf(.5,.06,.08,width-.06,.03,.24,wood?0x684635:0x9ca8a5)
  if(wood){for(let j=1;j<=12;j++)leaf(j/13,.056,.34,.016,.012,2.08,j%2?0x74482c:0xae7651)}
  else{
   leaf(.5,.06,1.39,.49,.035,.72,0x9aadae)
   leaf(.5,.085,1.43,.41,.021,.63,0x0e2731)
   leaf(.5,.102,1.92,.38,.015,.065,0x648a95)
  }
  leaf(.86,.125,.86,.057,.12,wood?.1:.42,0xe4dacf)
  if(wood)leaf(.79,.197,.9,.27,.06,.048,0xf4c584)
 }
}
