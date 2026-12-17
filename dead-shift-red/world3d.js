/* DEAD SHIFT RED - painted textures and continuous rail WebGL renderer.
   Geometry, first-person camera, articulated monsters, procedural surface textures. */
const WORLD3D=(()=>{
 const hex=(s)=>{s=s.replace("#","");return [parseInt(s.slice(0,2),16)/255,parseInt(s.slice(2,4),16)/255,parseInt(s.slice(4,6),16)/255]};
 const V=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),lerp=(a,b,t)=>a+(b-a)*t;
 const mat={stone:0,tile:1,wood:2,carpet:3,metal:4,wall:5,glass:6,screen:7,cloth:8,leaf:9,light:10,cracked:11,brick:12,asphalt:13,paper:14,iron:15};
 const palette={concrete:"#777970",plaster:"#99988b",trim:"#46564c",metal:"#697674",white:"#c0c3ac",dark:"#27312d",wood:"#6c513b",rust:"#74463a",glass:"#456a64",light:"#d6d5a9",floor:"#777e71"};
 class Mesh{
  constructor(){this.a=[];this.g=[];this.transform=null;this.opacity=1;this.tint=1}
  tri(a,b,c,col,m=0,uv=[[0,0],[1,0],[0,1]],em=0){if(this.transform){a=this.transform(a);b=this.transform(b);c=this.transform(c)}if(this.minZ!=null&&Math.min(a.rail??a[2],b.rail??b[2],c.rail??c[2])<this.minZ)return;let n=norm(cross(sub(b,a),sub(c,a))),light=.62+.38*Math.abs(dot(n,norm([-.45,.8,-.35]))),rgb=Array.isArray(col)?col:hex(col);let pts=[a,b,c];for(let i=0;i<3;i++)(m===16?this.g:this.a).push(...pts[i],...rgb.map(v=>Math.min(1,v*light*this.tint)),...uv[i],m,this.opacity,em)}
  quad(a,b,c,d,col,m=0,em=0){let u=len(sub(b,a)),v=len(sub(d,a));this.tri(a,b,c,col,m,[[0,0],[u,0],[u,v]],em);this.tri(a,c,d,col,m,[[0,0],[u,v],[0,v]],em)}
  box(x,y,z,w,h,d,col,m=0,em=0){if(this.propGuard&&!this.propGuard(x,z))return;let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;let a=[l,b,n],B=[r,b,n],c=[r,t,n],D=[l,t,n],e=[l,b,f],F=[r,b,f],g=[r,t,f],i=[l,t,f];this.quad(a,B,c,D,col,m,em);this.quad(F,e,i,g,col,m,em);this.quad(e,a,D,i,col,m,em);this.quad(B,F,g,c,col,m,em);this.quad(D,c,g,i,col,m,em);this.quad(e,F,B,a,col,m,em)}
  // A tapered octagonal, hexagonal or triangular section along an arbitrary bone.
  rod(a,b,r1,r2,col,m=0,segments=6,flat=1,em=0){if(this.propGuard&&!this.propGuard((a[0]+b[0])/2,(a[2]+b[2])/2))return;segments=r1<.075?Math.max(6,segments):Math.max(12,segments*2);let d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=norm(cross(d,u));let ring=(p,r,i)=>add(p,add(mul(u,Math.cos(i*Math.PI*2/segments)*r),mul(v,Math.sin(i*Math.PI*2/segments)*r*flat)));for(let i=0;i<segments;i++){let A=ring(a,r1,i),B=ring(a,r1,i+1),C=ring(b,r2,i+1),D=ring(b,r2,i);this.quad(A,B,C,D,col,m,em);this.tri(a,B,A,col,m,undefined,em);this.tri(b,D,C,col,m,undefined,em)}}
  ell(x,y,z,rx,ry,rz,col,m=0,segments=8,em=0){if(this.propGuard&&!this.propGuard(x,z))return;segments=Math.max(rx<.58?8:12,segments*(rx<.58?1:2));let prev=null,rows=rx<.58?5:8;for(let j=0;j<=rows;j++){let a=-Math.PI/2+j*Math.PI/rows,r=Math.cos(a),ring=Array.from({length:segments},(_,i)=>[x+rx*r*Math.cos(i*2*Math.PI/segments),y+ry*Math.sin(a),z+rz*r*Math.sin(i*2*Math.PI/segments)]);if(prev)for(let i=0;i<segments;i++)this.quad(prev[i],prev[(i+1)%segments],ring[(i+1)%segments],ring[i],col,m,em);prev=ring}}
  flat(x,y,z,rx,rz,col){for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;this.tri([x,y,z],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],col,0)}}
 }
 const B=(m,...args)=>m.box(...args),R=(m,...args)=>m.rod(...args);
 const seeded=(n)=>{let s=(n+1)*287161;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};
 const ROOMS=[
  {w:5.5,h:3.5,kind:"walkway",wall:"#949185",floor:"#727f6b",trim:"#6c8273",out:true},
  {w:10,h:3.8,kind:"classroom",wall:"#ada994",floor:"#7e8777",trim:"#597266"},
  {w:7,h:4.7,kind:"stairs",wall:"#898b80",floor:"#6d736a",trim:"#4b685e"},
  {w:7.6,h:3.5,kind:"lift",wall:"#a19685",floor:"#857c68",trim:"#6e745d"},
  {w:9.5,h:3.7,kind:"market",wall:"#89816e",floor:"#686d5e",trim:"#657357"},
  {w:8,h:3.3,kind:"flat",wall:"#a69b81",floor:"#857866",trim:"#7d5945"},
  {w:14,h:9,kind:"forest",wall:"#35433b",floor:"#4b5141",trim:"#41513e",out:true},
  {w:10,h:3.4,kind:"dorm",wall:"#a49c85",floor:"#8a7c64",trim:"#797456"},
  {w:15,h:6,kind:"bus",wall:"#52605b",floor:"#535e58",trim:"#69725c",out:true},
  {w:6.7,h:3.6,kind:"hospital",wall:"#abb5a7",floor:"#8c9a87",trim:"#5a877d"},
  {w:11,h:3.7,kind:"ward",wall:"#aeb4a1",floor:"#8a9b8a",trim:"#6b867f"},
  {w:10,h:3.6,kind:"nurse",wall:"#aeb4a1",floor:"#869583",trim:"#799287"},
  {w:6.5,h:3.5,kind:"officehall",wall:"#908e86",floor:"#535c59",trim:"#596965"},
  {w:12,h:3.6,kind:"office",wall:"#989c96",floor:"#616c68",trim:"#6e7d77"},
  {w:9,h:3.7,kind:"archive",wall:"#938b77",floor:"#6c6a5e",trim:"#555d54"},
  {w:8,h:6,kind:"cloister",wall:"#847e6b",floor:"#746b5a",trim:"#685b46"},
  {w:12,h:5.7,kind:"library",wall:"#7c6b50",floor:"#63513f",trim:"#67503d"},
  {w:10,h:6.1,kind:"grandstairs",wall:"#8d806a",floor:"#6a5c4c",trim:"#715741"},
  {w:9.4,h:3.6,kind:"culture",wall:"#b0b4a8",floor:"#9aa69a",trim:"#7c9189"},
  {w:11,h:3.7,kind:"ephys",wall:"#92978d",floor:"#727e73",trim:"#61766d"},
  {w:12,h:5.3,kind:"lobby",wall:"#969990",floor:"#a0a69a",trim:"#688077"},
  {w:7,h:3.4,kind:"staff",wall:"#9c9886",floor:"#737b6d",trim:"#65775f"},
  {w:7,h:4.4,kind:"tenement",wall:"#8b8980",floor:"#717467",trim:"#788b73"},
  {w:12,h:3.7,kind:"dining",wall:"#a49983",floor:"#827867",trim:"#7e735c"},
  {w:9,h:3.5,kind:"consult",wall:"#a1aea2",floor:"#869585",trim:"#688e82"},
  {w:9,h:3.5,kind:"halls",wall:"#9b9180",floor:"#675c4c",trim:"#70614d"},
  {w:6.3,h:3.5,kind:"service",wall:"#78857d",floor:"#6a7168",trim:"#5b7166"}
 ];
 ROOMS.push(...ROOM_VARIANTS.map(v=>({...ROOMS[v.base],...v,out:!!v.out})));
 function warp(id,p){let sh=redProfile(id,p[2],ROOMS[id]),v=redWorld(id,p[2],p[0]*sh.w,p[1]*sh.h);v.rail=p[2];return v}
 function extras(m,id,r,rand){
  let k=r.kind,w=r.w,h=r.h,side=w/2,event=PROP_EVENTS[id],wood="#77674f",steel="#77847c",paper="#c1bba3",dark="#4e5b51";
  const crate=(x,z)=>{B(m,x,.24,z,.70,.48,.73,"#746a50",mat.wood);B(m,x,.48,z,.71,.055,.75,"#8d805e",mat.wood);B(m,x,.25,z-.37,.25,.18,.02,paper,mat.wall)};
  const rack=(x,z,kind="books")=>shelf(m,x,z,1.1,4,kind);
  const tall=(x,z,c=steel)=>{B(m,x,1.25,z,1.13,2.5,.85,c,mat.metal);B(m,x,1.28,z-.44,1.02,2.36,.035,dark,mat.metal);for(let a=0;a<6;a++)B(m,x,.42+a*.32,z-.47,.82,.075,.02,c,mat.metal);B(m,x+.34,1.79,z-.49,.06,.19,.035,"#9fbb8a",mat.light,.48)};
  const counter=(x,z,d=2)=>{B(m,x,.53,z,1.45,1.06,d,steel,mat.metal);B(m,x,1.12,z,1.53,.12,d+.10,"#c1c7b6",mat.metal)};
  for(let z=5;z<28;z+=3.9){if(event&&["trolley","paper","alarm"].includes(event.type)&&Math.abs(z-event.z)<2.2)continue;let d=rand()<.5?-1:1,x=d*(side-.65-rand()*.27);if(k==="forest"||k==="drain"||k==="shelter"||k==="bus"||k==="balcony")x=d*(side-1);
    if(rand()<.65)crate(x,z);else {B(m,x,.34,z,.43,.68,.48,"#52645a",mat.metal);B(m,x,.69,z,.49,.045,.54,"#78877a",mat.metal)}
    if(rand()<.53)for(let j=0;j<3;j++)B(m,x+(rand()-.5)*.36,.024,z+(rand()-.5)*.75,.24,.015,.35,paper,mat.wall);
    if(!r.out&&rand()<.6){let xx=d*(side-.15);B(m,xx,2.14,z,.06,.73,1.05,"#403e34",mat.wood);B(m,xx-d*.04,2.14,z,.035,.61,.91,"#a4a38b",mat.wall);B(m,xx-d*.07,2.2,z,.02,.10,.67,"#5c7563",mat.wall)}
  }
  if(id<27)return;
  for(let z of [5,11,17,25]){if(event&&["trolley","paper","alarm"].includes(event.type)&&Math.abs(z-event.z)<1.7)continue;let x=-side+1.18,y=side-1.12;
   switch(k){
    case "faculty": for(let j=0;j<3;j++){B(m,x,.65+j*.58,z,1.6,.50,.72,wood,mat.wood);for(let a=0;a<4;a++)B(m,x-.60+a*.40,.65+j*.58,z-.37,.30,.37,.035,"#a79a77",mat.wood)}desk(m,y,z,1.3,.8);B(m,y,.84,z,.6,.08,.4,paper,mat.wall);break;
    case "headroom": desk(m,x,z,2.8,1.15,.84,"#654f3c");chair(m,x,z+1,"#503e32");rack(y,z);B(m,x,.95,z,.62,.14,.4,paper,mat.wall);break;
    case "liftcar": case "motor": tall(y,z,"#8d9182");B(m,x,1.38,z,.11,2.7,1.9,"#a6aaa0",mat.metal);R(m,[x+.2,.12,z],[x+.2,h-.2,z],.11,.11,"#a39869",mat.metal,7);for(let j=0;j<5;j++)B(m,x+.13,.79+j*.23,z-.8,.07,.13,.12,"#b4b08c",mat.light,.28);break;
    case "balcony": B(m,y,.60,z,.42,1.2,1.3,"#7e826c",mat.tile);door(m,side-.15,z,1.34,1,"#72594b");R(m,[x,2.63,z-2],[x,2.63,z+2],.04,.04,steel,mat.metal,6);for(let j=0;j<3;j++)B(m,x,2.28,z-.8+j*.8,.07,.65,.45,["#949b84","#886958","#b5a993"][j],mat.cloth);break;
    case "drain": for(let d of [-1,1]){R(m,[d*(side-1),.5,z-3],[d*(side-1),.5,z+3],.42,.42,"#53675e",mat.metal,8);m.ell(d*(side-.2),.38,z,.83,.37,.86,"#5b6658",mat.stone,6)}m.flat(0,.018,z,side*.4,2.5,"#526e64");break;
    case "reception": counter(x,z,2.9);monitor(m,x,1.15,z);desk(m,y,z,1.35,1.05);chair(m,y,z+.9);break;
    case "isolation": case "airlock": B(m,x,1.55,z,.12,2.8,3.3,"#779d91",mat.glass,.12);door(m,y,z,1.34,1,"#9aada2");counter(y,z+1.6,1);B(m,y,1.35,z+1.6,.53,.23,.49,"#c7cbbd",mat.metal);break;
    case "theatre": bed(m,x,z,true);R(m,[x,h-.1,z],[x,2.55,z],.06,.06,steel,mat.metal,8);m.ell(x,2.51,z,.66,.13,.66,"#b6c3b2",mat.light,10,.65);counter(y,z,1.5);monitor(m,y,1.16,z);break;
    case "server": case "freezers": tall(x,z,k==="server"?"#3c4b44":"#b4c4c0");tall(y,z,k==="server"?"#52635c":"#93a89e");if(k==="freezers")B(m,x,.80,z-.5,.05,.31,.11,"#d7bb7b",mat.light,.25);break;
    case "processing": case "copyroom": case "cage": rack(y,z,"archive");desk(m,x,z,1.6,.8);B(m,x,1.08,z,.87,.48,.67,k==="copyroom"?"#aab2a4":"#706c5c",mat.metal);B(m,x,1.33,z,.7,.035,.45,paper,mat.wall);if(k==="cage")for(let j=0;j<6;j++)R(m,[x+.9,.1,z-1+j*.4],[x+.9,h,z-1+j*.4],.025,.025,steel,mat.metal,5);break;
    case "boardroom": desk(m,x,z,3.0,1.5,.85,"#655b4a");for(let j=0;j<2;j++)chair(m,x-.65+j*1.3,z+.95,"#4c5751");B(m,y,2.1,z,.07,1.20,2.3,"#b0b9a8",mat.wall);break;
    case "gallery": case "portraits": R(m,[x,.14,z],[x,h-.2,z],.31,.26,"#a6997f",mat.stone,8);B(m,y,2.23,z,.12,1.85,1.24,"#785233",mat.wood);B(m,y-.07,2.23,z,.035,1.54,1.0,"#504f3d",mat.wall);m.ell(y-.10,2.44,z,.045,.28,.23,"#98846a",mat.stone,6);break;
    case "study": case "rarebooks": rack(x,z);rack(y,z);if(k==="study"){desk(m,y-.65,z+1.1,2.0,.85);B(m,y-.65,1.09,z+1.1,.29,.37,.28,"#b7a074",mat.light,.65)}break;
    case "labstairs": stairs(m,x,z,1.65,11,2.4);R(m,[y,1.1,z-2],[y,1.1,z+2],.055,.055,steel,mat.metal,7);break;
    case "gymstore": rack(y,z);for(let i=0;i<5;i++)m.ell(x+(i%2)*.48,.22+Math.floor(i/2)*.27,z+(i%3)*.32,.23,.23,.23,["#a67d4a","#726f51","#8f5748"][i%3],mat.cloth,7);desk(m,x,z+1.3,1.6,.45,.43);break;
    case "laundry": B(m,x,.53,z,1.18,1.06,1.1,"#a6aea0",mat.metal);m.ell(x,.52,z-.58,.37,.37,.08,"#384c45",mat.glass,10);B(m,y,2.40,z,.10,.65,1.5,"#aaa18d",mat.cloth);break;
    case "kitchen": case "pantry": counter(x,z,2.5);for(let j=0;j<3;j++)m.ell(x+(j-1)*.42,1.21,z,.17,.11,.18,"#444c45",mat.metal,7);B(m,y,1.55,z,1.1,2.8,.83,"#9aab9e",mat.metal);B(m,y,1.6,z-.43,.08,.36,.08,"#383f37",mat.metal);break;
    case "shelter": desk(m,x,z,2.3,1.0,.81);desk(m,x,z+.9,2.3,.36,.45);R(m,[y,0,z],[y,h,z],.16,.16,"#526a58",mat.wood,7);m.ell(y+.8,.31,z,.60,.31,.72,"#53644e",mat.leaf,6);break;
    case "pharmacy": rack(x,z);counter(y,z,1.5);for(let j=0;j<6;j++)B(m,y-.50+j*.20,1.30,z,.12,.24,.13,j%2?"#c7bdb2":"#789f8c",mat.glass,.08);break;
    case "washroom": B(m,x,1.08,z,1.5,2.16,.12,"#7e9188",mat.tile);m.ell(x,.42,z-.45,.40,.38,.40,"#b9c5b6",mat.tile,8);B(m,x,.73,z-.12,.56,.42,.32,"#c6cdbf",mat.tile);counter(y,z,1.10);m.ell(y,1.18,z,.46,.11,.33,"#b6c2b3",mat.tile,8);break;
    case "plant": R(m,[x,.45,z-2],[x,.45,z+2],.29,.29,"#8e765e",mat.metal,8);R(m,[x,0,z],[x,h,z],.16,.16,"#759280",mat.metal,8);B(m,y,.87,z,1.36,1.74,1.12,"#465c51",mat.metal);R(m,[y,.8,z-.6],[y,.8,z+.6],.47,.47,"#7d8881",mat.metal,8);break;
   }
  }
 }
 function door(m,x,z,y=1.34,face=0,color="#635d4c",h=2.65,w=1.45){
  let T=(p)=>face?[x+p[2],p[1],z+p[0]]:[x+p[0],p[1],z+p[2]];let prior=m.transform;m.transform=p=>prior?prior(T(p)):T(p);
  B(m,0,y,0,w+.16,h+.18,.16,"#292f2a",mat.wood);B(m,0,y,-.095,w,h,.14,color,mat.wood);B(m,w*.33,y-.12,-.19,.10,.12,.12,"#b29c68",mat.metal);B(m,0,y+.61,-.175,w*.41,.48,.026,"#303f3d",mat.glass);m.transform=prior
 }
 function desk(m,x,z,w=1.35,d=.78,h=.80,col="#8e7553"){B(m,x,h,z,w,.09,d,col,mat.wood);for(let dx of [-1,1])for(let dz of [-1,1])B(m,x+dx*(w/2-.09),h/2,z+dz*(d/2-.08),.055,h,.055,"#45524b",mat.metal)}
 function chair(m,x,z,wood="#716346"){B(m,x,.48,z,.53,.08,.47,wood,mat.wood);B(m,x,.74,z+.22,.53,.47,.07,wood,mat.wood);for(let dx of [-1,1])for(let dz of [-1,1])B(m,x+dx*.20,.23,z+dz*.17,.045,.45,.045,"#39483e",mat.metal)}
 function monitor(m,x,y,z,w=.51){B(m,x,y+.28,z,w,.41,.29,"#a5a598",mat.wall);B(m,x,y+.28,z-.155,w*.79,.30,.03,"#2d514b",mat.screen,.22);B(m,x,y+.05,z,.32,.09,.24,"#6e796f",mat.metal);B(m,x,y+.025,z-.38,w*.92,.035,.23,"#6f796d",mat.metal)}
 function shelf(m,x,z,depth=1.1,cols=4,kind="books"){let w=1.42,h=2.7;B(m,x,h/2,z,w,h,.07,"#4b4e43",mat.wood);for(let k=0;k<cols;k++){let yy=.2+k*.66;B(m,x,yy,z-.29,w,.07,.66,"#806a4c",mat.wood);for(let j=0;j<6;j++){let col=["#605743","#4c6461","#7c493e","#89816a","#474c41","#776d57"][(j+k)%6];B(m,x-w/2+.16+j*.22,yy+.26,z-.28,kind==="archive"?.17:.13,.46,.35,col,kind==="archive"?mat.wall:mat.wood)}}B(m,x-w/2,.5*h,z-.29,.07,h,.65,"#77634c",mat.wood);B(m,x+w/2,.5*h,z-.29,.07,h,.65,"#77634c",mat.wood)}
 function bed(m,x,z,medical=false,bunk=false){let ys=bunk?[.47,1.7]:[.59];for(let y of ys){B(m,x,y,z,1.12,.16,2.07,medical?"#778f89":"#56665c",mat.metal);B(m,x,y+.16,z,1.02,.22,1.93,medical?"#bfc4ad":"#817b61",mat.cloth);B(m,x,y+.31,z+.68,.82,.16,.43,"#c7bfa7",mat.cloth);B(m,x,y+.30,z-.34,1.04,.085,1.1,medical?"#90a79a":"#666b54",mat.cloth);for(let zz of [-1,1]){B(m,x-.53,y+.17,z+zz*.99,.055,.68,.06,"#687a72",mat.metal);B(m,x+.53,y+.17,z+zz*.99,.055,.68,.06,"#687a72",mat.metal);B(m,x,y+.44,z+zz*.99,1.08,.055,.055,"#7b8a82",mat.metal)}}for(let dx of [-1,1])for(let dz of [-1,1])B(m,x+dx*.52,.28,z+dz*.92,.07,.56,.07,"#53635b",mat.metal)}
 function stairs(m,x,z,w=2,steps=12,height=2.4,dir=1){for(let k=0;k<steps;k++){let h=height*(k+1)/steps;B(m,x,h/2,z+dir*k*.32,w,h,.34,"#77756a",mat.stone);B(m,x,h+.012,z+dir*k*.32,w,.025,.32,"#a19f87",mat.tile)}for(let dx of [-1,1]){for(let k=0;k<steps;k+=3){let h=height*(k+1)/steps;B(m,x+dx*w*.49,h+.45,z+dir*k*.32,.055,.90,.055,"#657569",mat.metal)}R(m,[x+dx*w*.49,.99,z],[x+dx*w*.49,height+.94,z+dir*(steps-1)*.32],.055,.055,"#52665c",mat.metal,6)}}
 function windowPanel(m,x,z,h=1.68,y=2.2,w=1.35,face=1){let X=x,zz=z;B(m,X,y,zz,.09,h,w,"#334c48",mat.glass,.07);for(let a of [-1,1]){B(m,X-.025,y+a*h/2,zz,.15,.075,w+.10,"#828a76",mat.metal);B(m,X-.025,y,zz+a*w/2,.15,h,.07,"#828a76",mat.metal)}B(m,X-.045,y,zz,.12,h,.055,"#87917c",mat.metal);B(m,X-.045,y,zz,.12,.055,w,"#87917c",mat.metal)}
 function sign(m,x,y,z,w,h,co="#6e8d76"){B(m,x,y,z,w,h,.045,co,mat.wall,.13);for(let k=0;k<4;k++)B(m,x-w*.32+k*w*.17,y,z-.026,w*.11,h*.31,.015,"#d1d9b5",mat.light,.38)}
 function fluorescent(m,x,z,y){B(m,x,y-.12,z,.29,.15,1.5,"#535b50",mat.metal);B(m,x,y-.205,z,.20,.045,1.31,"#e1e1b5",mat.light,.92)}
 // Rain is actual depth-tested geometry. Under covered walkways, every drop
 // lies beyond the open parapet; no precipitation crosses a wall or a roof.
 function weatherMesh(id,clock){
  const w=weatherFor(id),m=new Mesh;if(w?.type!=="rain")return m;let r=ROOMS[id],rand=seeded(id+193),covered=w.exposure==="covered";
  m.opacity=covered?.48:.37;m.transform=q=>warp(id,q);
  for(let i=0;i<(covered?260:340);i++){
   let z=2+rand()*63,edge=r.w/2,spread=covered?(.7+rand()*7.2):(rand()-.5)*(edge*2+5);
   let side=w.side||((i%2)?-1:1),x=covered?side*(edge+spread):spread,y=(rand()*9+90-clock*(4.7+rand()*2.2))%9;if(y<0)y+=9;
   let length=.19+rand()*.29,dx=.05+rand()*.05,wide=.032+rand()*.022;
   if(covered)x=side<0?Math.min(x,-edge-.32-dx-wide):Math.max(x,edge+.32)
   m.quad([x,y,z],[x+wide,y,z],[x+dx+wide,y-length,z],[x+dx,y-length,z],"#a1c3c1",mat.glass,.27);
  }m.opacity=1;return m
 }
 // Integrated entrance architecture. Moving leaves share the exact opening and tracks.
 function portalLabel(m,x,y,z,word){
  const font={S:["111","100","111","001","111"],T:["111","010","010","010","010"],A:["010","101","111","101","101"],F:["111","100","110","100","100"],R:["110","101","110","101","101"],E:["111","100","110","100","111"],C:["111","100","100","100","111"],O:["111","101","101","101","111"],D:["110","101","101","101","110"],V:["101","101","101","101","010"],I:["111","010","010","010","111"]};
  let q=.036,total=(word.length*4-1)*q;B(m,x,y,z,total+.15,.25,.035,"#364d42",mat.metal);
  for(let k=0;k<word.length;k++)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(font[word[k]]?.[j][i]==="1")B(m,x-total/2+(k*4+i+.5)*q,y+(2-j)*q,z-.023,q*.88,q*.88,.013,"#d2d7bf",mat.light,.55);
 }
 function entryGeometry(m,id,r,p){
  let z=p.z,w=p.width,h=p.height,side=r.w/2,school=p.place==="school",lift=p.type==="lift",cabin=1.46,ceil=2.46,co=lift?"#79847e":school?"#9d9c8b":r.wall;
  let edge=lift?cabin:side,top=lift?ceil:r.h,approachEnd=school?6.35:z;
  for(let a=-5;a<approachEnd;a+=1.5){let b=Math.min(approachEnd,a+1.5);
   m.quad([-edge,0,a],[edge,0,a],[edge,0,b],[-edge,0,b],school?"#858b78":lift?"#686d65":r.floor,school?mat.stone:mat.tile);
   if(!school)m.quad([-edge,top,a],[edge,top,a],[edge,top,b],[-edge,top,b],lift?"#878d82":"#858579",mat.metal);
   for(let d of [-1,1]){let x=d*edge;
    if(school){B(m,x,.51,(a+b)/2,.20,1.02,b-a,"#858b78",mat.stone);B(m,x,1.04,(a+b)/2,.27,.14,b-a,"#a6a594",mat.stone);for(let k=a+.16;k<b;k+=.27)B(m,x,1.61,k,.05,1.07,.05,"#61766a",mat.metal);B(m,x,2.14,(a+b)/2,.07,.08,b-a,"#728679",mat.metal)}
    else{m.quad([x,0,a],[x,0,b],[x,top,b],[x,top,a],co,lift?mat.metal:mat.wall);B(m,x-d*.025,.14,(a+b)/2,.06,.22,b-a,lift?"#4c5551":r.trim,mat.metal)}
   }
  }
  // Solid facade surrounds the opening. Leave the threshold itself unobstructed.
  for(let d of [-1,1]){
   let fill=side-w/2,wallH=school?h:r.h;B(m,d*(w/2+fill/2),wallH/2,z+.16,fill,wallH,.38,school?"#95978a":lift?"#85897e":r.wall,mat.wall);
   B(m,d*(w/2+.09),h/2,z-.05,.18,h+.12,.30,lift?"#b2b7a9":"#7e8f80",mat.metal);
   if(!lift){B(m,d*(w/2+.33),1.42,z-.16,.19,.28,.07,"#3c4c43",mat.metal);B(m,d*(w/2+.33),1.48,z-.20,.08,.065,.025,"#aacb8b",mat.light,.8)}
  }
  if(!school)B(m,0,(h+r.h)/2,z+.14,w,r.h-h,.36,co,mat.wall);
  B(m,0,h+.10,z-.07,w+.30,.18,.27,"#77867b",mat.metal);
  B(m,0,.025,z-.05,w+.24,.05,.30,"#a7b1a4",mat.metal);
  if(lift){
   B(m,0,ceil/2,.75,cabin*2,ceil,.11,"#76817b",mat.metal);
   // Compact brushed-steel cabin with side seams, mirror, controls and handrails.
   for(let d of [-1,1]){for(let k=.15;k<z-.3;k+=.78)B(m,d*(cabin-.028),1.27,k,.045,2.28,.045,"#4b5752",mat.metal);
    B(m,d*(cabin-.075),1.64,2.18,.055,1.08,2.1,"#829690",mat.glass);
    R(m,[d*(cabin-.14),.91,.20],[d*(cabin-.14),.91,z-.36],.055,.055,"#b1b3a1",mat.metal,6);
    for(let k of [.32,z-.48])R(m,[d*(cabin-.14),.91,k],[d*cabin,.91,k],.035,.035,"#929d90",mat.metal,6);
   }
   B(m,0,ceil-.09,3.12,1.32,.08,1.48,"#d7dfc9",mat.light,.80);
   B(m,1.07,1.22,z-.34,.26,.69,.075,"#444f4a",mat.metal);
   for(let i=0;i<6;i++)B(m,1.02+(i%2)*.10,1.02+Math.floor(i/2)*.15,z-.385,.065,.066,.025,i===4?"#bbdb95":"#9aa99f",mat.light,i===4?.8:.18);
   B(m,0,2.32,z-.21,.61,.16,.08,"#303b34",mat.metal);
   // Lit floor indicator: upward arrow and 4.
   for(let a of [[-.15,2.32,.035,.105],[-.19,2.345,.04,.035],[-.11,2.345,.04,.035],[.04,2.35,.027,.065],[.14,2.32,.028,.12],[.09,2.32,.10,.022]])B(m,a[0],a[1],z-.26,a[2],a[3],.025,"#c1d69a",mat.light,.85);
  }else if(school){
   // Exterior entrance: low school perimeter fence, concrete columns and a recessed annex.
   for(let d of [-1,1]){B(m,d*(w/2+.30),1.50,z-.23,.45,3.0,.60,"#a7a595",mat.stone);B(m,d*(w/2+.30),3.04,z-.23,.59,.14,.72,"#8c9987",mat.stone);
    // The annex building stands behind the independent sliding gate.
    B(m,d*(side+1.0),2.4,6.50,2.0,4.8,.44,"#8b9486",mat.stone);
    let f=side-w/2;B(m,d*(w/2+f/2),r.h/2,6.44,f,r.h,.36,r.wall,mat.wall);
    B(m,d*(side-.64),2.91,6.20,.89,.56,.08,"#63796e",mat.glass);for(let k=0;k<3;k++)B(m,d*(side-.64)-.29+k*.29,2.91,6.15,.035,.55,.05,"#a7b0a0",mat.metal);
   }
   B(m,0,3.08,6.44,w,.64,.36,r.wall,mat.wall);B(m,0,3.46,6.44,r.w+.4,.20,.78,"#8c9b89",mat.stone);
   B(m,0,2.76,z-.12,w+.18,.15,.16,"#758674",mat.metal);portalLabel(m,0,2.76,z-.23,"STAFF");
  }else{
   fluorescent(m,0,1.6,r.h);portalLabel(m,0,h+.35,z-.24,p.place==="lab"?"SERVICE":"RECORDS");
   for(let d of [-1,1]){B(m,d*(side-.18),1.03,2.15,.23,.92,1.20,r.trim,mat.metal);B(m,d*(side-.18),1.15,2.15,.25,.08,1.25,"#9ca697",mat.metal)}
   if(p.place==="lab"){for(let d of [-1,1])R(m,[d*(side-.28),2.92,-3],[d*(side-.28),2.92,z],.075,.075,"#a57856",mat.metal,6)}
  }
 }
 function portalPanels(id,open){
  let p=PORTALS[id],m=new Mesh;if(!p)return m;m.transform=q=>warp(id,q);
  let z=p.z+.03,w=p.width,h=p.height,leaf=w/2,o=Math.max(0,Math.min(1,open));
  for(let d of [-1,1]){let x=d*(leaf/2+o*leaf);
   if(p.type==="lift"){B(m,x,h/2,z,leaf-.012,h-.035,.09,d===-1?"#9ba79c":"#87978d",mat.metal);artQuad(m,[x-leaf/2,h-.016,z-.051],[x+leaf/2,h-.016,z-.051],[x+leaf/2,.018,z-.051],[x-leaf/2,.018,z-.051],85,d===-1?.08:.51,d===-1?.50:.92,.085,.98);B(m,x-d*(leaf/2-.037),h/2,z-.055,.035,h-.08,.018,"#55655d",mat.metal)}
   else{for(let y of [.075,h-.065,h*.46])B(m,x,y,z,leaf,.09,.10,"#87998a",mat.metal);
    for(let i=0;i<5;i++)B(m,x-leaf/2+.045+i*(leaf-.09)/4,h/2,z,.065,h-.15,.075,"#a2ac9d",mat.metal);
    B(m,x-d*(leaf/2-.045),1.15,z-.07,.10,.19,.075,"#a8b29d",mat.metal);
   }
  }return m
 }
 // Each object uses the same geometry at rest, throughout its animation, and after it settles.
 function ambientFixture(m,id,r,p){
  let z=p.z,d=p.side,x=d*(r.w/2-1.02);
  if(p.type==="trolley"){
   // Parking bay, wall bumper, equipment shelves and painted floor outline.
   B(m,d*(r.w/2-.18),.27,z,.12,.24,2.0,"#739181",mat.metal);
   B(m,d*(r.w/2-.18),1.93,z,.13,.56,1.08,"#52675b",mat.metal);
   B(m,d*(r.w/2-.18),1.88,z,.16,.12,1.1,"#a7ad98",mat.wall);
   for(let off of [-.74,.74])B(m,x,.017,z+off,1.30,.032,.045,"#a4a080",mat.stone);
   B(m,d*(r.w/2-.45),.017,z,.045,.032,1.53,"#a4a080",mat.stone);
   B(m,d*(r.w/2-1.68),.017,z,.045,.032,1.53,"#a4a080",mat.stone);
   if(p.variant==="sports"){B(m,d*(r.w/2-.45),1.18,z,.68,.07,.94,"#797056",mat.wood);m.ell(d*(r.w/2-.40),1.44,z,.24,.24,.24,"#966e48",mat.cloth,12)}
   else{B(m,d*(r.w/2-.36),1.63,z,.52,.06,.9,"#a0ada0",mat.metal);for(let i=0;i<3;i++)B(m,d*(r.w/2-.37),1.77,z-.27+i*.27,.21,.22,.20,p.variant==="lab"?"#9aab9d":"#b3bcaa",mat.wall)}
  }else if(p.type==="paper"){
   let a=d*(r.w/2-1.13);desk(m,a,z,1.36,1.08,.82,"#85785b");chair(m,a,z+.79,"#6e6b56");
   B(m,a+d*.42,.93,z+.23,.27,.14,.35,"#796f59",mat.wood);
   B(m,d*(r.w/2-.07),1.8,z,.08,.66,1.38,"#827860",mat.wood);
   for(let k=0;k<3;k++)B(m,d*(r.w/2-.13),1.83,z-.43+k*.40,.026,.44,.30,"#b6baa3",mat.wall);
  }else if(p.type==="curtain"){
   // Ceiling-mounted track covering the foot of the ward's left-hand bed.
   let a=-r.w/2+.58,b=-1.2,y=r.h-.50;
   R(m,[a,y,z],[b,y,z],.034,.034,"#a4b0a3",mat.metal,8);
   for(let x of [a,(a+b)/2,b])R(m,[x,y,z],[x,r.h,z],.025,.025,"#758c80",mat.metal,6);
  }else if(p.type==="alarm"){
   let x=d*(r.w/2-.47);B(m,x,1.15,z,.70,2.30,1.45,"#59675f",mat.metal);B(m,x-d*.36,1.56,z,.03,.88,1.18,"#78877b",mat.metal);
   for(let k=0;k<3;k++)B(m,x-d*.39,1.58,z-.34+k*.34,.04,.16,.18,"#6b8e72",mat.screen,.20);
   B(m,x,2.34,z,.38,.08,.38,"#3f4c43",mat.metal);
  }
 }
 function ambientProp(id,elapsed=0){
  let p=PROP_EVENTS[id],r=ROOMS[id],m=new Mesh;if(!p)return m;
  let z=p.z,d=p.side,side=r.w/2,t=Math.max(0,Math.min(1,elapsed/p.duration)),ease=t*t*(3-2*t);
  m.transform=q=>warp(id,q);
  if(p.type==="trolley"){
   // Four casters remain on the floor; cart rolls out in a slight arc and stops away from the central path.
   let x0=d*(side-1.03),x1=d*Math.max(1.05,side*.40),x=lerp(x0,x1,ease),zz=z-.66*ease,angle=d*(.10+.30*Math.sin(ease*Math.PI)+.24*ease);
   // Create cart in local coordinates with its entire body turning as one object, wheel spokes rotate with distance.
   const tx=q=>warp(id,[x+q[0]*Math.cos(angle)+q[2]*Math.sin(angle),q[1],zz-q[0]*Math.sin(angle)+q[2]*Math.cos(angle)]);
   m.flat(x,.018,zz,.42,.65,"#303a32");m.transform=tx;
   let metal="#899d91",dark="#4d6258",load=p.variant==="sports"?"#9a815d":p.variant==="medical"?"#b6c2b0":"#899d91";
   for(let y of [.33,.81]){B(m,0,y,0,.68,.07,1.03,metal,mat.metal);for(let s of [-1,1]){B(m,s*.326,y+.045,0,.035,.075,1.04,metal,mat.metal);B(m,0,y+.045,s*.499,.68,.075,.035,metal,mat.metal)}}
   for(let dx of [-1,1])for(let dz of [-1,1]){let xx=dx*.28,zzz=dz*.42;R(m,[xx,.17,zzz],[xx,.85,zzz],.031,.031,metal,mat.metal,8);R(m,[xx,.19,zzz],[xx,.27,zzz],.027,.027,dark,mat.metal,6);R(m,[xx-.035,.105,zzz],[xx+.035,.105,zzz],.105,.105,"#26352f",mat.metal,12);for(let k=0;k<4;k++){let a=k*Math.PI/2+ease*12;R(m,[xx+.043,.105,zzz],[xx+.043,.105+.073*Math.sin(a),zzz+.073*Math.cos(a)],.012,.012,"#88968b",mat.metal,4)}}
   for(let s of [-1,1])R(m,[s*.28,.82,.45],[s*.28,1.0,.56],.029,.029,metal,mat.metal,8);R(m,[-.28,1,.56],[.28,1,.56],.029,.029,metal,mat.metal,8);
   B(m,0,.52,-.12,.51,.30,.43,load,p.variant==="sports"?mat.wood:mat.metal);
   if(p.variant==="sports"){m.ell(-.13,1.00,-.10,.16,.16,.16,"#a78e52",mat.cloth,10);m.ell(.17,.98,.12,.14,.14,.14,"#747e60",mat.cloth,10)}
   else{for(let i=0;i<3;i++)B(m,(i-1)*.18,.94,-.11,.15,.17,.36,i===1?"#b9c5b5":load,mat.metal);B(m,.04,.87,.28,.42,.045,.25,"#c1c6ad",mat.cloth)}
  }else if(p.type==="paper"){
   // Separate loose sheets lift off the desk at different times, then settle on the floor.
   let xDesk=d*(side-1.13);
   for(let j=0;j<5;j++){
    let v=Math.max(0,Math.min(1,(t-j*.06)/(1-j*.06))),e=v*v*(3-2*v),arc=Math.sin(v*Math.PI);
    let sx=xDesk-d*.30+(j%2)*.12,ex=d*(.82+j*.19),xx=lerp(sx,ex,e),zz=lerp(z-.23+j*.09,z-1.10+j*.24,e),yy=lerp(.88+j*.016,.018+j*.005,e)+arc*(.34+j*.06);
    // Roll and pitch around sheet centre rather than translating a flat box in the air.
    let yaw=.23*j+v*(.70+j*.36),pitch=arc*Math.sin(v*8+j)*.8,roll=arc*Math.cos(v*9+j)*.65;
    const point=(a,b)=>{let X=a*Math.cos(roll),Y=a*Math.sin(roll)*Math.cos(pitch)-b*Math.sin(pitch),Z=a*Math.sin(roll)*Math.sin(pitch)+b*Math.cos(pitch);return [xx+X*Math.cos(yaw)+Z*Math.sin(yaw),yy+Y,zz-X*Math.sin(yaw)+Z*Math.cos(yaw)]};
    m.quad(point(-.12,-.17),point(.12,-.17),point(.12,.17),point(-.12,.17),j%2?"#c6c5aa":"#b8bba9",mat.wall);
    for(let k=0;k<3;k++){let b=-.11+k*.07;m.quad(point(-.085,b),point(.07,b),point(.07,b+.012),point(-.085,b+.012),"#818b7d",mat.wall)}
   }
  }else if(p.type==="curtain"){
   let a=-side+.58,b=-1.2,h=r.h-.50,length=(b-a)*(1-.78*ease),bottom=.46,n=16;
   // Concertina folds bunch against the end of a physical track, remaining visible after the movement.
   for(let j=0;j<n;j++){let x=a+j/n*length,x2=a+(j+1)/n*length,off=(j%2?.065:-.065)*(1+.35*ease),next=-off;
    m.quad([x,bottom+.025*(j%3),z+off],[x2,bottom+.025*((j+1)%3),z+next],[x2,h-.06,z+next],[x,h-.06,z+off],j%2?"#77998f":"#91b0a0",mat.cloth);
    if(j%2===0)R(m,[x,h-.075,z+off],[x,h,z],.016,.016,"#aab7aa",mat.metal,5);
   }
  }else if(p.type==="alarm"){
   let x=d*(side-.47),glow=t>0&&t<1?.15+.62*Math.pow(Math.sin(t*Math.PI),2):.12;
   m.ell(x,2.49,z,.15,.16,.15,"#b3965c",mat.light,12,glow);
  }
  m.transform=null;return m;
 }
 function redFurnish(m,id,r,rand){
  let side=r.w/2,kind=r.kind,wood="#776252",metal="#778c81",paper="#b5ac93";
  for(let z of [34.5,39.2,49.3,55.6,62.4])for(let d of [-1,1]){
   let x=d*(side-.86);if(r.out&&["forest","bus","drain"].includes(kind)){let h=4.5+rand()*2;R(m,[d*(side+.5),0,z],[d*(side+.55),h,z+.2],.24,.13,"#554f3d",mat.wood,10);m.ell(d*(side+.5),h-.15,z,1.4,1.05,1.4,"#4a5a46",mat.leaf,9);B(m,x,.20,z,.7,.38,1.1,"#6a7766",mat.stone);continue}
   if(r.out){if(d===1)windowPanel(m,side-.12,z,1.5,2.2,1.8);else B(m,-side,.52,z,.20,1.04,1.5,r.trim,mat.stone);continue}
   if(["hospital","ward","consult","nurse","pharmacy","theatre","washroom","isolation"].includes(kind)){
    bed(m,x,z,true);B(m,x+d*.38,.65,z+1.15,.65,1.2,.68,"#92a096",mat.metal);R(m,[x-d*.50,.02,z+.8],[x-d*.50,2.25,z+.8],.028,.028,"#abb5a8",mat.metal,8);
   }else if(["culture","ephys","service","airlock","freezers","labstairs","plant"].includes(kind)){
    B(m,x,.52,z,1.38,1.04,2.0,"#88998c",mat.metal);B(m,x,1.10,z,1.42,.10,2.1,"#b9c3b1",mat.metal);B(m,x,1.69,z+.35,1.21,1.1,.67,"#9aa99c",mat.metal);B(m,x-d*.62,1.69,z+.35,.035,.72,.47,"#4c6e61",mat.glass,.10);for(let k=0;k<3;k++)B(m,x-d*.38,1.22,z-.65+k*.34,.17,.19,.20,"#b5c6ae",mat.glass,.05);
   }else if(["office","officehall","server","archive","processing","boardroom","cage","pantry"].includes(kind)){
    desk(m,x,z,1.55,1.15,.85,wood);monitor(m,x,.92,z+.10,.55);chair(m,x,z+.88);B(m,x-d*.55,.87,z, .25,.045,.32,paper,mat.wall);B(m,x+d*.57,1.62,z-1.1,.10,1.4,1.6,r.trim,mat.cloth);
   }else if(["library","cloister","halls","gallery","study","rarebooks","portraits","grandstairs"].includes(kind)){
    shelf(m,x,z,1.1,4,"books");R(m,[d*(side-.24),0,z-1.6],[d*(side-.24),r.h,z-1.6],.21,.17,"#988875",mat.stone,12);B(m,x,2.34,z+1.12,.82,.95,.08,"#6b5541",mat.wood);
   }else if(["flat","market","lift","liftcar","tenement","motor","balcony","laundry"].includes(kind)){
    if(z%2<1){desk(m,x,z,1.25,.85,.75,wood);chair(m,x,z+.65)}else{B(m,x,.6,z,1.18,1.20,1.35,"#7f8170",mat.tile);B(m,x,1.29,z,1.23,.15,1.40,"#aea991",mat.wood)}door(m,d*(side-.13),z+1.6,1.34,1,"#655b4d");
   }else{
    desk(m,x,z,1.40,.95,.78,wood);chair(m,x,z+.7);for(let k=0;k<3;k++)B(m,x,.85+k*.06,z-.24,.38,.045,.28,paper,mat.wall);door(m,d*(side-.14),z+1.8,1.34,1,"#686d5c");
   }
  }
  // Corner thresholds and distinct adjoining rooms.
  for(let z of [19.9,35.1,51.2]){
   let width=r.w;for(let d of [-1,1]){B(m,d*(side-.11),r.h*.5,z,.22,r.h,.28,r.trim,mat.metal);B(m,d*(side-.17),1.65,z-.15,.12,.25,.28,"#9aaf99",mat.light,.3)}
   if(!r.out){B(m,0,r.h-.23,z,width,.24,.35,"#738377",mat.metal);B(m,0,r.h-.41,z,.96,.07,.22,"#ced0ae",mat.light,.65)}
  }
  if(RED_LADDERS.has(id)){
   // Sloping metal service ladder, grounded rungs follow the rail elevation.
   for(let s=28.45;s<33.13;s+=.33){B(m,0,.075,s,r.w*.45,.13,.29,"#8b9789",mat.metal);for(let d of [-1,1])B(m,d*r.w*.22,.44,s,.075,.86,.06,"#6d8076",mat.metal)}
   for(let d of [-1,1])R(m,[d*r.w*.22,.89,28.35],[d*r.w*.22,.89,33.35],.06,.06,"#a4b2a2",mat.metal,10);
  }
  if(RED_DROPS.has(id)){
   // Upper hatch frame and rungs down the side of the open floor shaft.
   for(let d of [-1,1])B(m,d*r.w*.32,.08,28.25,r.w*.36,.15,1.0,"#899d8e",mat.metal);
   B(m,0,.1,27.9,r.w*.65,.18,.24,"#86998b",mat.metal);B(m,0,.09,33.35,r.w*.65,.17,.26,"#879b8b",mat.metal);
   for(let s=28.5;s<33.1;s+=.32)B(m,-r.w*.28,.18,s,.56,.07,.12,"#84968a",mat.metal);
  }
  if(RED_STEAM.has(id)){let x=(id%2?1:-1)*(side-.43);R(m,[x,.30,42.0],[x,2.52,42.0],.14,.14,"#7d8d81",mat.metal,10);R(m,[x,1.13,42],[x*.84,1.13,42],.13,.115,"#a2aea0",mat.metal,10);B(m,x,.42,41.75,.35,.41,.34,"#a57655",mat.metal)}
 }
 function redSteam(id,t){let m=new Mesh,r=ROOMS[id],d=id%2?1:-1,side=r.w/2;for(let i=0;i<14;i++){let f=(i*.071+t*.48)%1,s=42+(i%3-1)*.24+f*.9,x=d*(side-.5)*(1-f*.95),y=1.08+f*.98+(i%4)*.17;let sh=redProfile(id,s,r),p=redWorld(id,s,x*sh.w,y);m.opacity=.22*(1-f);m.ell(p[0],p[1],p[2],.25+f*.8,.19+f*.55,.25+f*.65,"#9eafa5",mat.cloth,6)}return m}
 // Real entrance bays have a hole in the shell, recessed dark walls,
 // a threshold, jambs, an open door leaf and actual walkable floor.
 function redOpening(m,id,r,q){
   let d=q.side,x=d*r.w/2,z=q.s,side=r.w/2,depth=2.7/redProfile(id,z,r).w,doorW=1.05,high=Math.min(r.h-.20,2.65);
   if(q.kind==="hatch"){
    let x=d*side*.68,hw=side*.25;
    for(let a of [-1,1]){B(m,x+a*hw,.055,z,.11,.11,1.68,"#827c62",mat.metal);B(m,x,.055,z+a*.80,hw*2,.11,.10,"#827c62",mat.metal)}
    B(m,x,-1.63,z,hw*2,.1,1.6,"#222a22",mat.stone);for(let a of [-1,1]){B(m,x+a*hw,-.82,z,.09,1.65,1.65,"#343c32",mat.stone);for(let y=-1.38;y<0;y+=.26)B(m,x+a*hw*.8,y,z-.58,.22,.065,.10,"#827b63",mat.metal)}
    // Lid is already levered upright beside the opening.
    B(m,x+d*(hw+.06),.51,z,.095,1.05,1.55,"#535b4c",mat.metal);facade(m,x+d*(hw+.053),z,1.51,1.01,.10,6,d,.018);return;
   }
   if(q.kind!=="door")return;
   let xe=x+d*depth,front=z-doorW,back=z+doorW;
   m.quad([x,0,front],[xe,0,front],[xe,0,back],[x,0,back],r.floor,mat.tile);
   m.quad([x,high,front],[xe,high,front],[xe,high,back],[x,high,back],"#313a2e",mat.wall);
   m.quad([xe,0,front],[xe,0,back],[xe,high,back],[xe,high,front],"#222d26",mat.wall);
   for(let a of [front,back])m.quad([x,0,a],[xe,0,a],[xe,high,a],[x,high,a],"#465047",mat.wall);
   for(let a of [-1,1])B(m,x-d*.035,high/2,z+a*doorW,.18,high,.13,r.trim,mat.wood);
   B(m,x-d*.04,high,z,.20,.20,2.20,r.trim,mat.wood);B(m,x,.025,z,.33,.05,1.98,"#565a4f",mat.metal);
   // Open leaf mounted on the far side of the chamber, outside the enemy path.
   let scale=redProfile(id,z,r).w,leafX=x+d*1.04/scale,span=1.27/scale,zFace=z+doorW-.092;
   B(m,leafX,1.09,z+doorW-.04,span,2.15,.075,"#5b5846",mat.wood);
   // UV on the exact structural leaf, not a second unscaled rigid card.
   artQuad(m,[leafX-span*.5,2.155,zFace],[leafX+span*.5,2.155,zFace],[leafX+span*.5,.025,zFace],[leafX-span*.5,.025,zFace],80+doorTile(id,r),0,1,0,1,"#e0d3bd");
   B(m,leafX-d*.23/scale,.99,zFace-.02,.10/scale,.055,.09,"#a29a76",mat.metal);
 }
 function redArchitecture(m,id,r,rand){
   let k=r.kind,side=r.w/2,h=r.h,scenes=redAllSites(id);
   for(let q of scenes)redOpening(m,id,r,q);
   let isOut=["forest","bus","drain","shelter"].includes(k);
   if(isOut){
    // Broken uneven wooded verge, grass clumps, rocks, roots and lamp poles.
    for(let z=2;z<65;z+=1.8)for(let d of [-1,1]){
      let x=d*(side*.66+rand()*side*.3),y=.14+rand()*.25;
      m.ell(x,y*.3,z,.35+rand()*.5,y,.44+rand()*.55,"#4e5946",mat.stone,5);
      for(let j=0;j<5;j++){let a=x+(rand()-.5)*.45,b=z+(rand()-.5)*.7;R(m,[a,0,b],[a+(rand()-.5)*.22,.22+rand()*.65,b+(rand()-.5)*.19],.026,.004,"#52654a",mat.leaf,3)}
      if(z>32&&z%4<1.8){let treeX=d*(side+1.1),th=4+rand()*3;R(m,[treeX,0,z],[treeX+.18,th,z+.3],.27,.105,"#564e3b",mat.wood,6);for(let j=0;j<3;j++){let y=th*(.58+j*.14),a=(j-1)*.7;R(m,[treeX,y,z],[treeX+a,th+.4,z+.65],.10,.025,"#554f3d",mat.wood,5);m.ell(treeX+a,th+.2,z+.5,1.15,.82,1.25,"#334d37",mat.leaf,5)}}
    }
    return;
   }
   // Skirting, ceiling pipes, cable trays, vent panels, damp floor patches
   for(let z=2.5;z<65;z+=3.15)for(let d of [-1,1]){
     if(scenes.some(q=>q.side===d&&Math.abs(q.s-z)<1.85))continue;
     let x=d*(side-.07),sz=z+(rand()-.5)*.7;
     B(m,x,.09,z,.15,.18,2.75,r.trim,mat.wood);B(m,x,h-.12,z,.16,.18,2.9,"#414942",mat.wall);
     if((id+Math.floor(z))%3===0){B(m,x-d*.02,1.33,sz,.10,.27,.19,"#b0a68c",mat.metal);B(m,x-d*.08,1.35,sz,.028,.08,.07,"#53594c",mat.metal);R(m,[x,h-.2,sz],[x,1.5,sz],.035,.035,"#6d7160",mat.metal,5)}
     if((id+Math.floor(z))%4===0){B(m,x-d*.02,h-.53,sz,.10,.38,.84,"#404d45",mat.metal);for(let j=0;j<5;j++)B(m,x-d*.082,h-.65+j*.057,sz,.027,.018,.72,"#7c8672",mat.metal)}
     // Floor wear is already in the painted material, avoiding stippled meshes.
   }
   // Entrance signage is modest and mostly wall-mounted. No billboard
   // obscures an enemy's head. Real location markers differ by venue.
   for(let j=0;j<3;j++){
    let z=[9.4,34.8,51.0][j],d=[0,15,30].includes(id)?1:(id+j)%2?1:-1,tile=redSignFor(id,j),x=d*(side-.13),height=Math.min(h-.46,2.32);
    if(scenes.some(q=>q.side===d&&Math.abs(q.s-z)<1.6))z+=1.9;
    if(j===0&&RED_WIDE.has(id)&&h>=4.0){let ww=1.7,hc=h-.60,A=[-ww/2,hc+.16,z],B0=[ww/2,hc+.16,z],C=[ww/2,hc-.16,z],D=[-ww/2,hc-.16,z];m.tri(A,B0,C,"#e9dbba",40+tile,[[0,0],[1,0],[1,1]],.12);m.tri(A,C,D,"#e9dbba",40+tile,[[0,0],[1,1],[0,1]],.12);for(let a of [-1,1])R(m,[a*.63,hc+.18,z],[a*.63,h-.04,z],.018,.018,"#777963",mat.metal,4);}
    else{let a=[x,height+.25,z-d*.60],b=[x,height+.25,z+d*.60],c=[x,height-.25,z+d*.60],p=[x,height-.25,z-d*.60];m.tri(a,b,c,"#e9dbba",40+tile,[[0,0],[1,0],[1,1]],.12);m.tri(a,c,p,"#e9dbba",40+tile,[[0,0],[1,1],[0,1]],.12);B(m,x+d*.075,height,z,.09,.54,1.28,"#7f795f",mat.metal);}
   }
   // Venue-specific wall and alcove architecture. The second half of an area
   // has a different function, rather than a repeat of the first prop kit.
   const safe=(z,d)=>!scenes.some(q=>q.kind!=="dark"&&q.side===d&&Math.abs(q.s-z)<2.0);
   for(let z of [7.9,23.7,39.0,55.0,63.6])for(let d of [-1,1]){
     if(!safe(z,d))continue;let x=d*(side-.20),xx=d*(side*.72);
     if(["walkway","classroom","staff","faculty","headroom","copyroom","gymstore","stairs"].includes(k)){
       // Chalkboards / student noticeboards, inset wooden frames, books.
       B(m,x,1.89,z,.14,.88,1.94,"#705d43",mat.wood);B(m,x-d*.10,1.89,z,.035,.72,1.77,z%2<1?"#384b3e":"#b1a990",z%2<1?mat.wall:mat.paper);
       for(let j=0;j<4;j++)B(m,x-d*.13,1.76+j*.14,z-.4+(j%2)*.5,.018,.09,.38,z%2<1?"#9da28a":"#6f7968",mat.wall);
       B(m,x-d*.12,1.44,z,.26,.07,1.92,"#81704f",mat.wood);
     }else if(["hospital","ward","consult","nurse","pharmacy","theatre","washroom","isolation"].includes(k)){
       // Hand rails, inset translucent ward panels; oxygen box with tubing.
       R(m,[x-d*.08,1.11,z-1.45],[x-d*.08,1.11,z+1.45],.055,.055,"#a8ad9d",mat.metal,7);
       B(m,x,2.14,z,.12,.73,1.5,"#667a72",mat.metal);B(m,x-d*.08,2.15,z,.036,.60,1.33,"#a8b2a4",mat.glass,.07);
       B(m,xx,1.37,z+.74,.34,.25,.30,"#a6ad91",mat.metal);R(m,[xx,1.3,z+.73],[xx,.58,z+.73],.027,.027,"#778d68",mat.metal,5);
       if(z>38){B(m,xx,2.68,z,.075,.06,2.0,"#95a195",mat.metal);B(m,xx,1.91,z,.055,1.48,1.94,"#aab5a3",mat.cloth);for(let a=0;a<8;a++)B(m,xx-d*.02,1.91,z-.88+a*.235,.018,1.48,.055,"#7c8f85",mat.cloth)}
     }else if(["office","officehall","server","archive","processing","boardroom","cage","pantry"].includes(k)){
       // Cubicle partitions inset with cable trunking and computer alcoves.
       B(m,xx,1.01,z+1,.15,2.02,1.50,"#655e52",mat.cloth);B(m,xx,2.05,z+1,.20,.09,1.52,"#827c6a",mat.metal);
       B(m,x,1.56,z,.12,1.22,1.65,"#575f58",mat.metal);B(m,x-d*.08,1.56,z,.035,1.04,1.48,"#95988a",mat.glass,.04);
       for(let j=0;j<3;j++)B(m,x-d*.09,1.20+j*.25,z,.028,.10,1.30,"#666b60",mat.metal)
     }else if(["library","cloister","halls","gallery","study","rarebooks","portraits","grandstairs"].includes(k)){
       // Full-height stone pilasters, ribbed timber wainscot, and arch ribs.
       R(m,[x,.12,z],[x,h-.2,z],.26,.19,"#a8997b",mat.stone,10);
       B(m,x,.18,z,.56,.35,.52,"#766651",mat.stone);B(m,x,h-.40,z,.46,.24,.48,"#978468",mat.stone);
       for(let j=0;j<5;j++)B(m,x-d*.12,.55,z-1+j*.44,.055,.88,.36,"#6f5741",mat.wood);
       if(z>32){for(let j=0;j<12;j++){let a=j*Math.PI/12,b=(j+1)*Math.PI/12;R(m,[Math.cos(a)*side,h*.70+Math.sin(a)*h*.24,z],[Math.cos(b)*side,h*.70+Math.sin(b)*h*.24,z],.11,.11,"#877661",mat.stone,5)}}
     }else if(["culture","ephys","service","airlock","freezers","labstairs","plant","lobby"].includes(k)){
       // Service pipes, glazed specimen cabinets, inset instrument panels.
       B(m,x,1.91,z,.15,1.23,1.68,"#89978b",mat.metal);B(m,x-d*.09,1.93,z,.035,1.01,1.49,"#354f49",mat.glass,.06);
       for(let j=0;j<3;j++){B(m,x-d*.10,1.57+j*.34,z,.17,.07,1.42,"#a8b29f",mat.metal);B(m,x-d*.12,1.66+j*.34,z-.37,.16,.18,.22,"#a6ba9d",mat.glass,.04)}
       for(let j=0;j<2;j++)R(m,[x-d*.16,h-.28-j*.20,z-1.5],[x-d*.16,h-.28-j*.20,z+1.5],.07,.07,j?"#687f76":"#856650",mat.metal,6);
     }else{
       // Domestic doorways, utility meters, window grilles and old brick.
       B(m,x,1.83,z,.11,1.30,1.35,"#6c6654",mat.wood);B(m,x-d*.074,1.83,z,.035,1.17,1.21,"#354b44",mat.glass);
       for(let j=0;j<6;j++)B(m,x-d*.10,1.83,z-.52+j*.21,.07,1.22,.038,"#8d8a74",mat.metal);
       B(m,x-d*.13,1.03,z+.8,.25,.31,.49,"#898476",mat.metal);R(m,[x-d*.12,1.18,z+.8],[x-d*.12,h-.15,z+.8],.04,.04,"#686a53",mat.metal,5)
     }
   }
   if(["library","gallery","cloister","grandstairs","portraits","study","rarebooks"].includes(k)){
     for(let z=5;z<65;z+=4.9)for(let d of [-1,1]){if(scenes.some(q=>q.side===d&&Math.abs(q.s-z)<1.5))continue;let x=d*(side-.11);B(m,x,1.73,z,.10,1.44,1.13,"#68513b",mat.wood);B(m,x-d*.08,1.73,z,.025,1.25,.94,"#7d6952",mat.wall);for(let dy of [-.55,.55])B(m,x-d*.10,1.73+dy,z,.018,.025,.93,"#b6a081",mat.metal)}
   }
 }
 function redSignFor(id,w){
  if([0,1,2,21,27,28,42,43].includes(id))return w%2?1:0;
  if([3,4,5,22,29,30,44,45].includes(id))return w%2?3:2;
  if([6,7,8,23,31,32,46,47].includes(id))return 4+w%2;
  if([9,10,11,24,33,34,48,49].includes(id))return 6+w%2;
  if([12,13,14,35,36,37,50,51].includes(id))return 8+w%2;
  if([15,16,17,25,38,39,52,53].includes(id))return 10+w%2;
  return 12+w%3;
 }
 // Architectural materials and actual depth-tested painted facade meshes.
 // All texture coordinates are continuous across tessellated panels; wall art is
 // not stretched again for every small rail segment. Cutout props use the same depth buffer.
 function artQuad(m,a,b,c,d,material,u0=0,u1=1,v0=0,v1=1,tint="#eee3d1",em=0){
  m.tri(a,b,c,tint,material,[[u0,v0],[u1,v0],[u1,v1]],em);m.tri(a,c,d,tint,material,[[u0,v0],[u1,v1],[u0,v1]],em)
 }
 function artKind(id,r,d,z){
  let k=r.kind;
  if(["walkway","classroom","staff","faculty","headroom","copyroom","gymstore","stairs"].includes(k))return k==="stairs"?9:d===-1&&["walkway","classroom"].includes(k)?1:0;
  if(["lift","liftcar","motor","tenement","balcony","flat","laundry"].includes(k))return 2;
  if(k==="market")return 3;
  if(["forest","bus","drain","shelter"].includes(k))return 4;
  if(["hospital","ward","consult","nurse","pharmacy","theatre","isolation","washroom"].includes(k))return ["isolation","washroom","theatre"].includes(k)?10:5;
  if(["office","officehall","archive","server","processing","boardroom","cage","pantry"].includes(k))return 6;
  if(["library","halls","grandstairs","study","gallery","portraits","rarebooks","cloister"].includes(k))return 7;
  if(["culture","ephys","airlock","freezers","plant","labstairs","service","lobby"].includes(k))return ["plant","labstairs","service"].includes(k)?9:8;
  return 11
 }
 function doorTile(id,r){let a=artKind(id,r,1,0);return a<=1?0:a<=3?1:a===5||a===10?2:a===7?3:4}
 // A material skin is not a billboard. Each object below is built from solid
 // independently placed parts; only the fronts of flat objects use painted crops.
 function solidProp(m,r,x,z,w,h,tile,side=0,y=0){
  let prev=m.transform,guard=m.propGuard;
  if(guard&&!guard(x,z))return;
  let T=p=>side?[x+side*p[2],p[1]+y,z-side*p[0]]:[x+p[0],p[1]+y,z+p[2]];
  // Keep furniture rigid rather than bending its volume with each rail segment.
  let O=prev?prev(T([0,0,0])):T([0,0,0]),X=prev?prev(T([.2,0,0])):T([.2,0,0]),Z=prev?prev(T([0,0,.2])):T([0,0,.2]);
  let ex=norm([X[0]-O[0],0,X[2]-O[2]]),ez=norm([Z[0]-O[0],0,Z[2]-O[2]]);let perpendicular=[-ex[2],0,ex[0]];if(dot(perpendicular,ez)<0)perpendicular=mul(perpendicular,-1);ez=perpendicular;
  m.transform=p=>add(O,add(mul(ex,p[0]),add([0,p[1],0],mul(ez,p[2]))));m.propGuard=null;
  const b=(x,y,z,w,h,d,c,k=mat.wood,e=0)=>B(m,x,y,z,w,h,d,c,k,e),
   rod=(a,b,r1,r2,c,k=mat.metal,n=8)=>R(m,a,b,r1,r2,c,k,n),
   ell=(x,y,z,a,b,c,col,k=mat.stone,n=12)=>m.ell(x,y,z,a,b,c,col,k,n);
  let wood="#76563e",edge="#aa9473",metal="#606661",steel="#8c9180",linen="#b2aa95",dark="#303b34";
  const face=(k,x,y,z,w,h,u0=0,u1=1,v0=0,v1=1)=>{
    artQuad(m,[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],k,u0,u1,v0,v1,"#e8d9c8")};
  function handle(x,y,z){rod([x-.09,y,z],[x-.09,y,z-.055],.018,.018,edge);rod([x-.09,y,z-.055],[x+.09,y,z-.055],.019,.019,edge);rod([x+.09,y,z-.055],[x+.09,y,z],.018,.018,edge)}
  function panel(x,y,z,w,h,depth,col=wood,k=mat.wood){b(x,y,z,w,h,depth,col,k);b(x,y+h/2-.045,z-depth/2-.017,w,.075,.042,edge,k);b(x,y-h/2+.045,z-depth/2-.017,w,.075,.042,edge,k);for(let q of [-1,1])b(x+q*(w/2-.035),y,z-depth/2-.017,.065,h,.042,edge,k)}
  function desk3(x,z,w,d,h=.79,drawers=false){b(x,h,z,w,.095,d,wood);b(x,h+.031,z,w+.025,.035,d+.025,edge);for(let a of [-1,1])for(let q of [-1,1])rod([x+a*(w/2-.08),.03,z+q*(d/2-.08)],[x+a*(w/2-.08),h-.03,z+q*(d/2-.08)],.035,.045,metal);b(x,h-.17,z,w-.08,.18,.10,wood);if(drawers){b(x+w*.30,h*.46,z,.30,h*.76,d*.85,wood);for(let j=0;j<3;j++){panel(x+w*.3,.17+j*.21,z-d*.445,.29,.19,.06);handle(x+w*.3,.17+j*.21,z-d*.49)}}}
  function seat(x,z,office=false){let yy=.46;ell(x,yy+.045,z,.27,.085,.24,linen,mat.cloth);b(x,yy-.025,z,.52,.09,.48,metal,mat.metal);ell(x,.76,z+.21,.28,.28,.086,office?"#756d58":wood,office?mat.cloth:mat.wood);
   if(office){rod([x,.08,z],[x,.44,z],.057,.066,steel);for(let i=0;i<5;i++){let a=i*6.283/5;rod([x,.11,z],[x+.31*Math.cos(a),.065,z+.31*Math.sin(a)],.038,.025,metal);ell(x+.31*Math.cos(a),.055,z+.31*Math.sin(a),.055,.06,.047,dark,mat.iron,8)}for(let d of [-1,1]){rod([x+d*.27,.46,z],[x+d*.32,.65,z],.028,.028,steel);rod([x+d*.32,.65,z-.15],[x+d*.32,.65,z+.17],.044,.037,metal)}}
   else for(let d of [-1,1])for(let q of [-1,1])rod([x+d*.205,.02,z+q*.17],[x+d*.21,.46,z+q*.18],.026,.032,metal);
  }
  function terminal(x,y,z){b(x,y+.27,z,.48,.43,.39,"#a09b81",mat.metal);b(x,y+.27,z-.207,.405,.34,.038,"#454d40",mat.iron);b(x,y+.27,z-.234,.35,.285,.016,"#31574f",mat.screen,.12);b(x,y+.045,z,.31,.08,.26,metal,mat.metal);b(x,y+.035,z-.44,.44,.04,.17,steel,mat.metal);for(let i=0;i<4;i++)for(let j=0;j<9;j++)b(x-.18+j*.046,y+.058,z-.50+i*.034,.035,.012,.026,dark,mat.iron)}
  function cabinet(x,y,z,w,h,d,col=wood,k=mat.wood){b(x,y+h/2,z,w,h,d,col,k);for(let q of [-1,1]){panel(x+q*w*.25,y+h*.50,z-d/2-.015,w*.47,h*.91,.055,col,k);handle(x+q*w*.12,y+h*.54,z-d/2-.06)}}
  if(tile<7){
   // Doors have real thickness, framed panel cutouts and separate hardware.
   b(0,h*.5,.035,w,h,.10,wood);face(80+tile,0,h*.5,-.021,w,h);
  }else if(tile===7){panel(0,h*.5,.02,w,h,.08,wood);face(87,0,h*.50,-.04,w*.94,h*.91,.035,.965,.035,.965)}
  else if(tile===8){desk3(0,0,w*.94,.68,Math.min(h*.84,.86),false);b(0,Math.min(h*.84,.86)+.075,0,w*.30,.054,.28,"#86725a",mat.paper)}
  else if(tile===9){seat(0,0,true)}
  else if(tile===10){
   if(side){let base=m.transform;m.transform=p=>base([p[2],p[1],-p[0]])}
   let ww=Math.min(w,1.05),d=1.87;for(let q of [-1,1])for(let a of [-1,1]){rod([q*ww*.47,.05,a*d*.47],[q*ww*.47,1.05,a*d*.47],.029,.029,steel);ell(q*ww*.47,.055,a*d*.47,.07,.07,.055,dark,mat.iron,8)}
   for(let q of [-1,1]){rod([-ww*.48,.98,q*d*.47],[ww*.48,.98,q*d*.47],.029,.029,steel);for(let i=0;i<5;i++)rod([-ww*.38+i*ww*.19,.47,q*d*.47],[-ww*.38+i*ww*.19,.97,q*d*.47],.018,.018,steel)}
   for(let q of [-1,1])rod([q*ww*.48,.51,-d/2],[q*ww*.48,.51,d/2],.035,.035,steel);
   b(0,.53,0,ww,.12,d,metal,mat.metal);ell(0,.66,0,ww*.49,.15,d*.48,linen,mat.cloth);ell(0,.83,d*.31,ww*.40,.10,.28,"#c4bcaa",mat.cloth);
   b(0,.77,-.27,ww*.94,.09,1.08,"#827f6d",mat.cloth);
  }
  else if(tile===11){
   b(0,h*.5,.22,w,h,.095,wood);for(let q of [-1,1])b(q*(w/2-.04),h*.5,0,.085,h,.48,wood);
   let rows=Math.max(3,Math.round(h/.43));for(let j=0;j<=rows;j++){let yy=.05+(h-.10)*j/rows;b(0,yy,0,w,.065,.51,edge);if(j===rows)continue;
    for(let k=0;k<Math.max(4,Math.floor(w/.13));k++){let n=Math.max(4,Math.floor(w/.13)),xx=-w*.44+k*w*.88/n,hh=(h-.1)/rows*(.69+.18*Math.sin(j*3+k*7)**2),c=["#76543f","#4b6256","#7b7859","#73443a","#b09a77"][Math.abs(k+j*2)%5];b(xx,yy+.05+hh/2,-.02,w*.79/n,hh,.32,c,mat.wood);b(xx,yy+.12,-.19,w*.69/n,.045,.018,edge,mat.paper)}
   }
  }else if(tile===12){desk3(0,0,w*.93,.69,.83,true);terminal(-w*.26,.88,0);rod([w*.17,.89,.07],[w*.17,1.61,.07],.045,.035,steel);rod([w*.17,1.61,.07],[w*.05,1.61,-.19],.055,.042,steel);rod([w*.05,1.61,-.19],[w*.05,1.14,-.19],.048,.028,steel);b(w*.23,.94,-.12,.23,.11,.26,metal,mat.metal);for(let j=0;j<3;j++)rod([w*.07,.88,j*.09],[w*.13,1.14,j*.09],.013,.013,"#9d7847");}
  else if(tile===13){cabinet(0,0,.10,w*.95,.88,.53);b(0,.92,.10,w,.08,.58,edge);ell(-w*.29,1.06,.06,.18,.15,.17,steel,mat.metal);rod([-w*.3,1.18,.01],[-w*.3,1.22,.01],.06,.04,metal);ell(w*.23,1.01,-.03,.09,.10,.09,"#b2a58c")}
  else if(tile===14){b(0,h*.51,.03,w,h*.91,.15,metal,mat.iron);b(0,h*.51,-.065,w*.79,h*.62,.045,"#c9a977",mat.light,.55);for(let q of [-1,1])rod([q*w*.34,h*.15,-.101],[q*w*.34,h*.86,-.101],.015,.015,steel);rod([0,h*.97,.06],[0,h*1.26,.06],.025,.025,steel)}
  else if(tile===15){
   // Full trunk and tapering branches, with organically shaded leafy crowns.
   let root=h*.09,th=h*.74;rod([0,.02,0],[.10,th,.06],w*.12,w*.045,"#65523b",mat.wood,10);
   // Compact lobed crowns use full 3D surfaces, not a flat image of a tree.
   function crown(x,y,z,rx,ry,rz){let prev=null;for(let j=0;j<=5;j++){let ang=-Math.PI/2+j*Math.PI/5,rr=Math.cos(ang),ring=[];for(let i=0;i<9;i++){let a=i*2*Math.PI/9,k=1+.12*Math.sin(i*7+j*3);ring.push([x+rx*rr*k*Math.cos(a),y+ry*Math.sin(ang),z+rz*rr*k*Math.sin(a)])}if(prev)for(let i=0;i<9;i++)artQuad(m,prev[i],prev[(i+1)%9],ring[(i+1)%9],ring[i],mat.leaf,i/3,(i+1)/3,j/2,(j+1)/2,"#47553a");prev=ring}}
   for(let j=0;j<3;j++){let a=j*2.094;rod([0,root,0],[Math.cos(a)*w*.36,.035,Math.sin(a)*w*.27],w*.048,.020,"#62543e",mat.wood,7);let start=h*(.40+j*.095),bx=Math.cos(a)*w*.40,bz=Math.sin(a)*w*.25;rod([.05,start,.04],[bx,h*.80,bz],w*.037,.029,"#624e39",mat.wood,7);crown(bx,h*.80,bz,w*.39,h*.19,w*.34)}
   crown(.08,h*.92,.06,w*.42,h*.17,w*.36);
  }
  else if(tile===20){
   // Full minibus coach with real wheels, dark interior, seats and glazed openings.
   let d=1.65,hh=2.5; b(0,.66,0,w*.96,.61,d,"#786547",mat.metal);b(0,1.05,0,w*.97,.30,d,"#997751",mat.metal);b(0,hh-.12,0,w,.23,d,"#6e332a",mat.metal);
   for(let q of [-1,1]){b(q*w*.47,1.65,0,.22,1.30,d,"#a58b64",mat.metal);
    for(let j=0;j<4;j++)b(-w*.36+j*w*.24,1.82,q*d*.48,.11,1.02,.10,"#817658",mat.metal);
    b(0,1.3,q*d*.49,w,.08,.11,"#837456",mat.metal);b(0,2.28,q*d*.48,w,.09,.11,"#817658",mat.metal);
    for(let j=0;j<3;j++){let xx=-w*.24+j*w*.24;glass(m,[xx-w*.105,1.36,q*d*.50],[xx+w*.105,1.36,q*d*.50],[xx+w*.105,2.23,q*d*.50],[xx-w*.105,2.23,q*d*.50],.22)}
   }
   for(let i=0;i<4;i++){let xx=-w*.36+i*w*.23;b(xx,1.12,0,.37,.13,.64,"#9b8c70",mat.cloth);b(xx+.12,1.46,0,.11,.63,.64,"#6f7160",mat.cloth)}
   for(let q of [-1,1])for(let a of [-1,1]){ell(q*w*.32,.43,a*d*.5,.42,.42,.18,"#292f2a",mat.iron,16);ell(q*w*.32,.43,a*d*.57,.22,.22,.06,steel,mat.metal,12)}
   for(let q of [-1,1])b(q*w*.465,.79,-d*.52,.18,.15,.065,"#b6ae7a",mat.light,.20);
  }
  else if(tile===21){desk3(0,.10,w,.73,.96,true);for(let j=0;j<4;j++){let xx=-w*.34+j*w*.22;b(xx,1.05,.05,w*.18,.23,.39,wood);for(let k=0;k<4;k++)ell(xx+(k%2-.5)*.12,1.22,Math.floor(k/2)*.13-.06,.08,.07,.08,j%2?"#85834d":"#815a3b",mat.leaf,8)}
   for(let q of [-1,1])rod([q*w*.47,0,.30],[q*w*.47,2.25,.30],.042,.038,metal);
   m.quad([-w*.53,2.22,.4],[w*.53,2.22,.4],[w*.57,1.95,-.65],[-w*.57,1.95,-.65],"#936753",mat.cloth);
   for(let j=0;j<6;j++)rod([-w*.5+j*w/5,2.20,.4],[-w*.54+j*w/5,1.94,-.65],.022,.022,steel)
  }
  else if(tile===22){desk3(0,.17,w*.90,.66,.80,true);terminal(w*.16,.85,.11);seat(-w*.12,-.34,true);for(let q of [-1,1])b(q*w*.49,.92,.22,.065,1.78,.75,"#716f5d",mat.cloth);b(0,1.39,.57,w*.96,.83,.07,"#747c69",mat.cloth);for(let j=0;j<3;j++)b(-w*.32,.88+j*.035,.12,.31,.033,.25,"#ada28a",mat.paper)}
  else if(tile===23){for(let j=0;j<2;j++){let xx=(j-.5)*w*.52;desk3(xx,0,w*.46,.56,.75,false);seat(xx,.40,false);b(xx,.814,0,.24,.05,.17,"#746343",mat.paper)}}
  else if(tile===24){cabinet(0,0,.0,w,.93,.76,"#647c68",mat.tile);b(0,.99,0,w+.07,.09,.84,edge);terminal(-w*.23,1.04,.13);
    for(let q of [-1,1])rod([q*w*.48,.99,.31],[q*w*.48,2.0,.31],.034,.034,metal);b(0,2.05,.3,w,.10,.12,metal,mat.metal);glass(m,[-w*.44,1.07,.30],[w*.44,1.07,.30],[w*.44,2.0,.30],[-w*.44,2.0,.30],.18)
  }
  else if(tile===25){for(let q of [-1,1])for(let a of [-1,1]){rod([q*.27,.09,a*.20],[q*.27,1.06,a*.20],.021,.025,steel);ell(q*.27,.09,a*.20,.06,.06,.045,dark,mat.iron,8)}for(let yy of [.27,.65,1.04])b(0,yy,0,.62,.052,.49,steel,mat.metal);rod([.28,.14,.12],[.28,1.68,.12],.022,.022,steel);rod([.16,1.68,.12],[.40,1.68,.12],.018,.018,steel);ell(.40,1.53,.12,.069,.118,.05,"#b9b19a",mat.glass);rod([.40,1.4,.12],[.37,1.12,-.06],.008,.008,steel)}
  else if(tile===26){cabinet(0,0,.10,w,.83,.65,"#788579",mat.metal);b(0,.90,.10,w,.12,.72,steel,mat.metal);b(0,1.53,.43,w,1.17,.10,metal,mat.metal);for(let q of [-1,1])b(q*w*.47,1.5,.08,.11,1.2,.70,steel,mat.metal);b(0,2.14,.08,w,.2,.72,"#a59982",mat.metal);b(0,1.99,-.15,w*.75,.035,.09,"#dbd0a1",mat.light,.72);glass(m,[-w*.42,1.33,-.27],[w*.42,1.33,-.27],[w*.42,2.02,-.27],[-w*.42,2.02,-.27],.16);
   for(let j=0;j<6;j++){let xx=(j-2.5)*w*.12;rod([xx,.96,.1],[xx,1.16,.1],.034,.032,"#9c9b82",mat.metal,10);b(xx,1.17,.10,.074,.043,.07,"#758355",mat.metal)}
  }
  else if(tile===27){let d=.70;b(0,h*.5,0,w*.92,h*.93,d,"#a29b83",mat.metal);panel(0,h*.53,-d*.51,w*.86,h*.81,.08,"#b3a68a",mat.metal);handle(w*.29,h*.53,-d*.58);b(0,h*.7,-d*.57,w*.29,.17,.04,dark,mat.screen,.2);for(let j=0;j<8;j++)b(0,.14+j*.025,-d*.52,w*.65,.014,.025,dark,mat.iron)}
  else if(tile===28){b(0,.13,0,w,.25,.75,steel,mat.stone);rod([-.23,.64,0],[.27,.64,0],.32,.32,metal,mat.metal,14);for(let j=0;j<7;j++)rod([-.24+j*.07,.64,-.025],[-.24+j*.07,.64,.025],.34,.34,steel,mat.metal,14);rod([-.33,.65,0],[.33,.65,0],.085,.085,edge);for(let q of [-1,1]){rod([q*.45,.20,0],[q*.45,1.07,0],.043,.043,metal);ell(q*.45,1.05,0,.15,.15,.08,edge,mat.metal,12)}}
  else if(tile===29){ell(-w*.13,.40,0,w*.27,.38,.20,"#716550",mat.cloth);ell(w*.22,.21,-.12,w*.27,.205,.18,"#8c7652",mat.cloth);for(let q of [-1,1])rod([q*w*.15,.14,-.18],[q*w*.15,.62,-.18],.028,.028,"#564a39",mat.cloth)}
  else if(tile===30){panel(0,h*.5,.035,w,h,.08,wood);face(130,0,h*.5,-.038,w*.94,h*.94,.05,.95,.05,.95)}
  else if(tile===31){desk3(0,.10,w,.60,.74,false);for(let q of [-1,1]){b(0,.43,q*.46,w,.085,.23,wood);for(let a of [-1,1])rod([a*w*.37,.03,q*.54],[a*w*.37,.42,q*.46],.045,.044,metal)}rod([w*.27,.8,.13],[w*.27,1.02,.13],.035,.029,steel)}
  m.transform=prev;m.propGuard=guard;
 }

 function facade(m,x,z,w,h,depth,tile,side=0,y=0){solidProp(m,null,x,z,w,h,tile,side,y)}
 function paintedDoor(m,id,r,x,z,side=0,w=1.20,h=2.36){
  let sc=redProfile(id,z,r).w,T=p=>side?[x+side*p[2]/sc,p[1],z-side*p[0]]:[x+p[0],p[1],z+p[2]],prev=m.transform,guard=m.propGuard;m.propGuard=null;m.transform=p=>prev?prev(T(p)):T(p);
  const tile=doorTile(id,r),col=tile===0?"#79513d":tile===3?"#513a2b":"#73776a",trim=tile===0?"#a3825c":"#9b9380";
  for(let q of [-1,1]){B(m,q*(w/2+.055),h/2,0,.115,h+.12,.22,col,mat.wood);B(m,q*(w/2-.005),h/2,-.115,.038,h,.055,trim,mat.wood)}
  B(m,0,h+.048,0,w+.24,.135,.22,col,mat.wood);B(m,0,.025,-.025,w+.18,.06,.29,"#777363",mat.metal);
  const leaf=w-.04,window=[0,2,4].includes(tile),top=h-.08,lo=tile===0?h*.68:h*.50,hi=tile===0?h*.90:h*.84,half=tile===0?leaf*.38:leaf*.16;
  const panel=(x0,x1,y0,y1)=>{
   if(x1-x0<.001||y1-y0<.001)return;B(m,(x0+x1)/2,(y0+y1)/2,.007,x1-x0,y1-y0,.083,col,tile===0||tile===3?mat.wood:mat.metal);
   artQuad(m,[x0,y1,-.038],[x1,y1,-.038],[x1,y0,-.038],[x0,y0,-.038],80+tile,(x0+leaf/2)/leaf,(x1+leaf/2)/leaf,1-y1/h,1-y0/h,"#e7d8c0");
  };
  if(window){panel(-leaf/2,leaf/2,.05,lo);panel(-leaf/2,leaf/2,hi,top);panel(-leaf/2,-half,lo,hi);panel(half,leaf/2,lo,hi);
   for(let q of [-1,1]){B(m,q*half,(lo+hi)/2,-.053,.064,hi-lo+.07,.055,trim,mat.metal);B(m,0,q<0?lo:hi,-.052,half*2+.06,.064,.055,trim,mat.metal)}
   glass(m,[-half+.033,lo+.032,-.027],[half-.033,lo+.032,-.027],[half-.033,hi-.032,-.027],[-half+.033,hi-.032,-.027],.18);
   if(tile===0)for(let j=0;j<3;j++)B(m,0,lo+(hi-lo)*(j+1)/4,-.06,2*half,.016,.024,"#7f745b",mat.metal);
  }else panel(-leaf/2,leaf/2,.05,top);
  for(let q of [-1,1])for(let yy of [.28,h*.52]){let pw=leaf*.35,ph=h*.32;B(m,q*leaf*.23,yy,-.069,pw,ph,.036,col,mat.wood);for(let f of [-1,1]){B(m,q*leaf*.23+f*pw*.49,yy,-.097,.035,ph,.035,trim,mat.wood);B(m,q*leaf*.23,yy+f*ph*.49,-.097,pw,.035,.035,trim,mat.wood)}}
  for(let yy of [.39,h-.39])R(m,[-w*.47,yy-.065,-.12],[-w*.47,yy+.065,-.12],.024,.024,"#70654e",mat.metal,10);
  B(m,w*.36,1.06,-.086,.095,.24,.027,"#927650",mat.metal);
  R(m,[w*.36,1.09,-.10],[w*.36,1.09,-.18],.020,.020,"#b39b62",mat.metal,10);R(m,[w*.36,1.09,-.18],[w*.25,1.09,-.18],.020,.018,"#b39b62",mat.metal,10);
  m.transform=prev;m.propGuard=guard;
 }
 function lampSchedule(id,r){let a=[];let roof=!r.out||["walkway","balcony","cloister","shelter"].includes(r.kind);if(!roof)return a;for(let z=1.4;z<RED_LENGTH-1;z+=4.5+(id%3)*.6)if(Math.floor(z/4.5+id)%5!==3)a.push(z);return a}
 function lightFixture(m,r,z,on=true){
  // Twin tubes and steel reflector, built at the real ceiling height.
  let h=r.h-.11;
  B(m,0,h,z,.42,.13,1.60,"#59554a",mat.metal);B(m,0,h-.082,z,.39,.045,1.53,"#aa9e7b",mat.metal);
  for(let d of [-1,1]){
   R(m,[d*.103,h-.135,z-.68],[d*.103,h-.135,z+.68],.052,.052,on?"#ffe9b5":"#716858",on?mat.light:mat.metal,12,1,on?.93:0);
   for(let k of [-1,1])B(m,d*.103,h-.112,z+k*.722,.14,.135,.13,"#777366",mat.metal);
  }
 }
 function flight(m,id,r){
  if(!redVertical(id)||RED_RAMPS.has(id))return;
  let st=RED_FLIGHT_START,en=RED_FLIGHT_END,dh=redHeight(id,en)-redHeight(id,st),side=r.w/2;
  let prev=m.transform;m.transform=p=>warp(id,p);
  if(redStair(id)){
   // Equal risers and treads; each tread is level in world coordinates. Side
   // walls and handrails connect the lower and upper landing (no dead-end stairs).
   for(let i=0;i<RED_FLIGHT_STEPS;i++){
    let a=st+i*(en-st)/RED_FLIGHT_STEPS,b=st+(i+1)*(en-st)/RED_FLIGHT_STEPS,
     ya=redHeight(id,st)+dh*(dh>0?i+1:i)/RED_FLIGHT_STEPS,y0=ya-redHeight(id,a),y1=ya-redHeight(id,b);
    artQuad(m,[-side,y0,a],[side,y0,a],[side,y1,b],[-side,y1,b],mat.stone,0,2,0,.34,"#b4ac95");
    let old=ya-dh/RED_FLIGHT_STEPS,edge=dh>0?a:b,yy=ya-redHeight(id,edge),oy=old-redHeight(id,edge);
    m.quad([-side,oy,edge],[side,oy,edge],[side,yy,edge],[-side,yy,edge],"#6d6558",mat.stone);
    let ln=dh>0?a+.025:b-.025;
    m.quad([-side,y0+.019,a],[side,y0+.019,a],[side,y0+.019+redHeight(id,a)-redHeight(id,a+.045),a+.045],[-side,y0+.019+redHeight(id,a)-redHeight(id,a+.045),a+.045],"#b5aa88",mat.metal);
   }
   for(let d of [-1,1]){
    let x=d*(side-.16);R(m,[x,.96,st-.45],[x,.96,st],.042,.042,"#927b52",mat.metal,10);R(m,[x,.96,st],[x,.96,en],.043,.043,"#927b52",mat.metal,12);R(m,[x,.96,en],[x,.96,en+.55],.043,.043,"#927b52",mat.metal,10);
    for(let z=st;z<=en+.01;z+=.68){R(m,[x,.32,z],[x,.94,z],.028,.031,"#756b53",mat.metal,8);B(m,d*(side-.025),.35,z,.10,.14,.13,"#60594a",mat.metal)}
   }
  }else{
   // A fixed vertical service ladder or maintenance hatch. The player crosses
   // through the same open shaft, with guarded edges and real vertical depth.
   let a=29.55,b=31.25,lo=Math.min(redHeight(id,a),redHeight(id,b)),hi=Math.max(redHeight(id,a),redHeight(id,b)),up=RED_LADDERS.has(id)&&!RED_LADDER_DOWN.has(id),dz=up?b-.15:a+.13;
   m.transform=null;let sh=redProfile(id,dz,r),ww=Math.min(.72,sh.half*.55);
   const P=(x,y,s)=>{let f=redWorld(id,s,x,0);return [f[0],y,f[2]]};
   for(let d of [-1,1]){R(m,P(d*ww,lo,dz),P(d*ww,hi+1.05,dz),.045,.045,"#989681",mat.metal,12);
    for(let y=lo+.25;y<hi+1;y+=.55){R(m,P(d*ww,y,dz),P(d*ww,y,dz+(up?.23:-.23)),.030,.030,"#746b56",mat.metal,8)}
   }
   for(let y=lo+.20;y<hi+.90;y+=.28)R(m,P(-ww,y,dz),P(ww,y,dz),.027,.027,"#b2a587",mat.metal,12);
   for(let d of [-1,1]){let x=d*sh.half*.83;m.quad(P(x,lo-.1,a),P(x,lo-.1,b),P(x,hi+1.0,b),P(x,hi+1.0,a),"#504b41",mat.iron)}
   let lowS=up?a:b,highS=up?b:a;for(let d of [-1,1]){
     R(m,P(d*sh.half*.9,hi+.95,highS),P(d*sh.half*.9,hi+.95,highS+(up?.65:-.65)),.038,.038,"#aca083",mat.metal,10);
     R(m,P(d*sh.half*.9,hi,highS),P(d*sh.half*.9,hi+.95,highS),.038,.038,"#aca083",mat.metal,10)
   }m.transform=prev;
   if(RED_DROPS.has(id)){
    // Hinged to the wall beside the hole, not stood upright across the rail.
    const q=redProfile(id,29.20,r),x=side-.12;B(m,x,.52,29.20,.10,1.04,1.35,"#58594c",mat.metal);
    const xx=x-.064/q.w;artQuad(m,[xx,1.02,28.55],[xx,1.02,29.85],[xx,.03,29.85],[xx,.03,28.55],86,0,1,0,1,"#d0c1a5");
    for(let dz of [-.48,.48])R(m,[x,.10,29.2+dz-.08],[x,.10,29.2+dz+.08],.035,.035,"#8e8066",mat.metal,10);
   }
  }m.transform=prev
 }
 function glass(m,a,b,c,d,alpha=.17){
  let old=m.opacity;m.opacity=alpha;artQuad(m,a,b,c,d,16,0,1,0,1,"#8baca2");m.opacity=old;
 }
 // Apertures use the same list for wall construction and frame construction.
 function roomWindows(id,r,sites,begin){
  let a=artKind(id,r,1,0),k=r.kind,list=[];
  if(["forest","bus","drain","shelter"].includes(k))return list;
  for(let d of [-1,1]){
   let outdoor=(d===-1&&["walkway","balcony","cloister"].includes(k)),
    suitable=outdoor||[0,1,2,5,6,7,8,10,11].includes(a);
   if(!suitable)continue;
   for(let z=begin+3.2;z<RED_LENGTH-3;z+=outdoor?4.3:5.65){
    if(!outdoor&&(id+Math.floor(z)+d)%3===1)continue;
    if(["cloister","balcony"].includes(k)&&outdoor)continue; // open arches, not fake panes
    let w=outdoor?3.55:a===7?1.50:a===6||a===8?2.55:2.05;
    if(sites.some(q=>q.kind==="door"&&q.side===d&&Math.abs(q.s-z)<w/2+1.3))continue;
    if([9.2,24.6,40.2,57.3].some(q=>Math.abs(q-z)<w/2+.8)&&!outdoor)continue;
    if(redPlan(id).turns.some(q=>Math.abs(q.s-z)<w/2+(q.sharp?2.2:1.3))||redVertical(id)&&z+w/2>25&&z-w/2<35)continue;
    let low=outdoor?1.12:a===7?1.23:a===6?1.04:1.19,top=Math.min(r.h-.29,low+(outdoor?1.88:a===7?2.14:1.48));
    list.push({d,z,w,lo:low,hi:top,outdoor,div:outdoor?4:a===6||a===8?3:2});
   }
  }
  if(k==="walkway"){
   for(let z of [5.9,10.05,23.7,39.6,55.0,62.5]){
    if(z<begin+1.8||redPlan(id).turns.some(t=>Math.abs(t.s-z)<3.6))continue;
    if(list.some(q=>q.d===-1&&Math.abs(q.z-z)<3.6))continue;
    list.push({d:-1,z,w:3.24,lo:1.12,hi:Math.min(r.h-.30,3.0),outdoor:true,div:4});
   }
  }return list;
 }
 function wallMat(a,upper){
  return 60+(upper?(a<=1?0:a===2||a===3?2:a===5?4:a===6?6:a===7?14:a===8?8:a===9?9:a===10?10:11):
   (a<=1?1:a===2||a===3?3:a===5?5:a===6?6:a===7?7:a===8?8:a===9?9:a===10?10:11));
 }
 function surfaceWall(m,id,r,d,z,f,lo,hi,lo2=lo,hi2=hi){
  if(hi-lo<.002||hi2-lo2<.002)return;
  let x=d*r.w/2,a=artKind(id,r,d,z),split=a===7?1.21:a===8?1.00:1.10;
  function patch(y0,y1,v0,v1,k){if(y1-y0<.002||v1-v0<.002)return;
   let tint=a===6?"#a8a7a1":a===8?"#b0b9ad":a===7?"#c4a689":"#e3d6bf";
   m.tri([x,y1,z],[x,v1,f],[x,v0,f],tint,k,[[-d*z/2.65,-y1/2.2],[-d*f/2.65,-v1/2.2],[-d*f/2.65,-v0/2.2]]);
   m.tri([x,y1,z],[x,v0,f],[x,y0,z],tint,k,[[-d*z/2.65,-y1/2.2],[-d*f/2.65,-v0/2.2],[-d*z/2.65,-y0/2.2]])
  }
  patch(lo,Math.min(hi,split),lo2,Math.min(hi2,split),r.kind==="market"?140:wallMat(a,false));
  patch(Math.max(lo,split),hi,Math.max(lo2,split),hi2,r.kind==="market"?150:wallMat(a,true));
 }
 function windowStructure(m,id,r,q){
  let {d,z,w,lo,hi,outdoor,div}=q,x=d*r.w/2,hh=hi-lo,yy=(hi+lo)/2,sc=redProfile(id,z,r).w,depth=.15/sc,steel=r.kind==="library"||r.kind==="grandstairs"?"#715d42":"#858577";
  const Bx=(offset,y,z,w,h,dd,c,ma=mat.metal,em=0)=>B(m,x+d*offset/sc,y,z,w/sc,h,dd,c,ma,em);
  // Sill, stone lintel, returned jambs and four-inch frames; panes have their
  // own transparent geometry and leave an actual line of sight beyond the wall.
  Bx(.015,lo-.015,z,.27,.13,w+.24,"#b1a085",mat.stone);
  Bx(.01,hi,z,.22,.10,w+.12,"#857561",mat.stone);
  for(let a of [-1,1]){Bx(0,yy,z+a*w/2,.21,hh,.12,"#70664e",mat.wood);Bx(-.05,yy,z+a*w*.49,.10,hh,.065,steel)}
  for(let n=0;n<=div;n++){let zz=z-w/2+w*n/div;Bx(-.048,yy,zz,.13,hh,.058,steel);if(outdoor&&n>0&&n<div)Bx(-.125,yy,zz+.11,.06,hh,.027,"#534c3d",mat.iron)}
  for(let j=0;j<3;j++){let y=lo+hh*j/2;Bx(-.05,y,z,.12,.065,w,steel)}
  if(outdoor){for(let j=0;j<2;j++){let y=lo+.25+hh*j*.52;Bx(-.19,y,z,.038,.041,w,"#4e4d42",mat.iron)}}
  let pane=x+d*.032/sc;for(let j=0;j<div;j++){let z0=z-w/2+j*w/div+.032,z1=z-w/2+(j+1)*w/div-.032;
   for(let n=0;n<2;n++){let y0=lo+n*hh/2+.035,y1=lo+(n+1)*hh/2-.035;
    // Some panes have been broken; the remaining glass is actually blended.
    if((id+j+n+Math.floor(z))%11===0)continue;
    glass(m,[pane,y0,z0],[pane,y0,z1],[pane,y1,z1],[pane,y1,z0],outdoor?.11:.20);
   }
  }
  // A genuinely separate volume visible behind each window.
  if(outdoor){
   let a=x+d*.9/sc,b=x+d*4.0/sc; m.quad([a,-.08,z-w*.64],[b,-.08,z-w*.64],[b,-.08,z+w*.64],[a,-.08,z+w*.64],"#514c3e",mat.stone);
   // Outside railing / opposite building facade, with windows in real depth.
   for(let i=0;i<4;i++){let zz=z-w*.63+i*w*.41;Bx(1.0,.5,zz,.08,1,.07,"#686858",mat.iron)}Bx(1.0,.98,z,.075,.065,w*1.3,"#787764",mat.iron);
   let back=x+d*(4.6+((id+Math.floor(z))%3)*.7)/sc;
   m.quad([back,-2,z-w*.65],[back,-2,z+w*.65],[back,r.h+1.7,z+w*.65],[back,r.h+1.7,z-w*.65],"#272e2d",mat.brick);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){let zz=z-w*.38+i*w*.38,y=.35+j*2.6;
    B(m,back-d*.05/sc,y,zz,.10/sc,.93,.70,"#171e1d",mat.iron);
    B(m,back-d*.11/sc,y,zz,.036/sc,.70,.50,(id+i+j)%3===0?"#c99e62":"#353f3d",(id+i+j)%3===0?mat.light:mat.screen,(id+i+j)%3===0?.64:.02);
    B(m,back-d*.12/sc,y,zz,.045/sc,.74,.035,"#535447",mat.metal);
   }
  }else{
   let back=x+d*2.30/sc,z0=z-w*.55,z1=z+w*.55,hi2=Math.min(r.h,3.1);
   m.quad([x,0,z0],[back,0,z0],[back,0,z1],[x,0,z1],r.floor,mat.tile);
   m.quad([x,hi2,z0],[back,hi2,z0],[back,hi2,z1],[x,hi2,z1],"#6e6c60",mat.wall);
   m.quad([back,0,z0],[back,0,z1],[back,hi2,z1],[back,hi2,z0],r.wall,mat.wall);
   for(let end of [z0,z1])m.quad([x,0,end],[back,0,end],[back,hi2,end],[x,hi2,end],"#646459",mat.wall);
   B(m,back-d*.25/sc,1.58,z,.10/sc,.76,Math.min(w*.7,1.25),"#746f58",mat.wood);
   B(m,x+d*1.38/sc,.77,z,.85/sc,.095,Math.min(w*.84,1.6),"#786e55",mat.wood);
   for(let a of [-1,1])B(m,x+d*1.38/sc,.37,z+a*w*.30,.065/sc,.74,.055,"#60665d",mat.metal);
   B(m,x+d*1.40/sc,.89,z,.24/sc,.13,.28,"#a6a087",mat.paper);
   B(m,x+d*1.40/sc,hi2-.11,z,.34/sc,.055,.8,"#b5b097",mat.light,.23);
  }
 }
 function wallFittings(m,id,r,z,d,win){
  let a=artKind(id,r,d,z),side=r.w/2,x=d*(side-.07),sc=redProfile(id,z,r).w,h=r.h,steel="#857b60",iron="#5d5c4c";
  const p=(offset,y,zz)=>[x-d*offset/sc,y,zz];
  // Separate cable conduits, suspended boxes, clamps, switches, vents and signs.
  if(!win&&((id+Math.floor(z))%3===0||a===2||a===9)){
    let xx=p(.15,1.89,z+.40);B(m,...xx,.16/sc,.52,.36,"#756a4e",mat.metal);
    let xf=xx[0]-d*.095/sc;artQuad(m,[xf,2.12,z+.23],[xf,2.12,z+.57],[xf,1.66,z+.57],[xf,1.66,z+.23],73,0,1,0,1);
    for(let j=0;j<2;j++)B(m,xf-d*.025/sc,1.79+j*.15,z+.56,.034/sc,.045,.052,"#b1a387",mat.metal);
    for(let j=0;j<2;j++){let zz=z+.33+j*.14;R(m,p(.16,2.18,zz),p(.16,h-.28-j*.09,zz),.022,.022,steel,mat.metal,8);R(m,p(.16,h-.28-j*.09,zz),p(.16,h-.28-j*.09,z+1.65),.022,.022,steel,mat.metal,8);for(let cl of [2.42,h-.38])if(cl<h-.28)B(m,...p(.145,cl,zz),.08/sc,.052,.08,iron,mat.metal)}
  }
  if(!win&&a<=1&&(id+Math.floor(z))%2===0){
    let z0=z-.60,y=1.90;B(m,...p(.08,y,z0),.10/sc,.89,1.23,"#786143",mat.wood);
    let xx=p(.143,y,z0)[0];artQuad(m,[xx,2.31,z0+d*.58],[xx,2.31,z0-d*.58],[xx,1.49,z0-d*.58],[xx,1.49,z0+d*.58],72,0,1,0,1);
    for(let yy of [1.45,2.35])B(m,...p(.155,yy,z0),.10/sc,.075,1.25,"#aa8e65",mat.wood);
    for(let dz of [-.62,.62])B(m,...p(.155,y,z0+dz),.10/sc,.9,.065,"#aa8e65",mat.wood);
  }
  if(!win&&a===7){let xx=p(.06,.60,z)[0];B(m,xx,.60,z,.09/sc,1.03,2.15,"#694a36",mat.wood);
   let xf=p(.115,.60,z)[0];artQuad(m,[xf,1.08,z+d*1.02],[xf,1.08,z-d*1.02],[xf,.12,z-d*1.02],[xf,.12,z+d*1.02],75,0,1,0,1);
   for(let dz of [-1.05,1.05])B(m,...p(.13,.60,z+dz),.12/sc,1.09,.08,"#9d7d56",mat.wood);
  }
  if(!win&&(a===0||a===1||a===5||a===10||a===9)){let yy=a===9?1.02:.98;R(m,p(.19,yy,z-1.65),p(.19,yy,z+1.65),.042,.042,a===5?"#8a9a8b":steel,mat.metal,12);for(let zz of [z-1.4,z,z+1.4]){R(m,p(.16,yy,zz),p(-.01,yy,zz),.022,.022,iron,mat.metal,8);B(m,...p(.015,yy,zz),.045/sc,.14,.095,iron,mat.metal)}}
  if(!win&&a===8){for(let j=0;j<2;j++){let yy=h-.31-j*.18;R(m,p(.18,yy,z-1.9),p(.18,yy,z+1.9),.044,.044,j?steel:"#805d47",mat.metal,12);for(let dz of [-1.7,.0,1.7])B(m,...p(.14,yy,z+dz),.16/sc,.12,.064,iron,mat.metal)}}
 }
 // Hong Kong wet market, modelled from photo references: fish/veg stalls,
 // counter fronts, ice trays, plastic crates, hanging red lamps, hoses, drains.
 function wetMarket(m,id,r,sites,safe,begin){
  const side=r.w/2,old=m.transform,guard=m.propGuard;
  const railGuard=(z,d)=>safe(z,d,2.65)&&!redPlan(id).turns.some(t=>t.sharp&&Math.abs(t.s-z)<2.45);
  m.propGuard=null;
  for(let d of [-1,1])for(let z=begin+2.3;z<RED_LENGTH-2;z+=3.20){
   if(!railGuard(z,d))continue;
   let sc=redProfile(id,z,r).w,half=redProfile(id,z,r).half;
   // Furniture is rigid in local rail frame. Offset is in real metres.
   let center=redWorld(id,z,d*(half-.08),0),yaw=redRail(id,z).yaw;
   m.transform=p=>[center[0]+Math.cos(yaw)*(-d*p[0])+Math.sin(yaw)*p[2],center[1]+p[1],center[2]-Math.sin(yaw)*(-d*p[0])+Math.cos(yaw)*p[2]];
   let kind=(Math.floor(z/3.2)+(d===1?2:0))%5;
   const bx=(x,y,q,w,h,l,c,k=142,em=0)=>B(m,x,y,q,w,h,l,c,k,em);
   const rod=(a,b,r1,r2,c,k=142,n=10,em=0)=>R(m,a,b,r1,r2,c,k,n,1,em);
   const face=(x,y0,y1,z0,z1,k,c="#d4c8b3")=>artQuad(m,[x,y1,z0],[x,y1,z1],[x,y0,z1],[x,y0,z0],k,0,1,0,1,c);
   // Every stall has a metal roof frame; three walls are physical wall shell.
   bx(.14,2.66,0,.28,.14,2.88,"#827b6a");bx(.48,2.5,0,.88,.095,2.87,"#aaa39a",142);
   for(let q of [-1.39,1.39]){bx(.37,1.38,q,.09,2.70,.085,"#8b8e80",142);rod([.12,2.58,q],[.85,2.58,q],.025,.025,"#555b54")}
   // Alternate closed red shutters and open produce/seafood counters.
   if(kind===4){bx(.15,1.22,0,.12,2.45,2.65,"#9d5148",143);face(.23,.08,2.43,-1.3,1.3,143);bx(.28,.09,0,.12,.14,2.7,"#726c60");continue;}
   let fish=kind===0||kind===2,depth=.87;
   bx(.44,.46,0,.73,.80,2.66,"#9ba4a0",140);face(.82,.12,.82,-1.30,1.30,140,"#e0dccc");
   bx(.48,.87,0,.88,.11,2.74,"#c6c7bd",142);
   for(let q of [-1.26,1.26])bx(.86,.45,q,.065,.69,.075,"#b0b9b2");
   // Three independent trays with bevelled rims and textured contents.
   for(let j=0;j<3;j++){let q=-.85+j*.85;
    bx(.51,.96,q,.67,.13,.76,fish?"#b9b4a7":"#996147",fish?148:146);
    artQuad(m,[.19,1.035,q-.34],[.83,1.035,q-.34],[.83,1.035,q+.34],[.19,1.035,q+.34],fish?144:145,0,1,0,1,"#d0c7ad");
    for(let w of [-.34,.34])bx(.51,1.04,q+w,.67,.055,.04,"#b9b8aa",142);
    if(!fish)for(let w of [-.14,.13])m.ell(.52+w,1.085,q+.12,.095,.07,.12,"#738b45",mat.leaf,8);
    else if(j===1){for(let f=0;f<2;f++){m.ell(.42+f*.17,1.065,q-.1,.07,.04,.20,"#a8b1aa",142,8);m.tri([.42+f*.17,1.05,q+.19],[.35+f*.17,1.05,q+.28],[.48+f*.17,1.05,q+.28],"#8e9694",142)}}
   }
   // Crates and stack of foam containers, three-dimensional store supplies.
   let crate=fish?148:147;
   for(let j=0;j<2;j++){let cx=.45,cy=.19+j*.29,cz=1.10;
     bx(cx,cy,cz,.50,.27,.49,fish?"#c1b7a4":"#68a398",crate);face(cx+.254,cy-.13,cy+.13,cz-.24,cz+.24,crate);
   }
   // Wet fish station: small glass tank, water surface, pipes, chopping board.
   if(fish){bx(.30,1.21,-.87,.37,.46,.64,"#6b8880",142);bx(.30,1.12,-.87,.38,.035,.64,"#4f726b",6);
     glass(m,[.502,1.0,-1.20],[.502,1.0,-.55],[.502,1.43,-.55],[.502,1.43,-1.20],.22);
     bx(.32,1.00,-.87,.42,.05,.66,"#92a29b",142);
     bx(.51,.995,1.06,.49,.07,.42,"#a17d52",149);
     rod([.13,.95,1.25],[.13,1.67,1.25],.022,.021,"#a2a59a");rod([.13,1.67,1.25],[.46,1.67,1.25],.022,.020,"#a2a59a");
   }
   // Warm red pendant dome and its lit bottom. Fluorescents remain above aisle.
   for(let q of [-.73,.73]){rod([.58,r.h-.20,q],[.58,2.28,q],.013,.013,"#494843",mat.iron,7);
    rod([.58,2.26,q],[.58,2.10,q],.08,.21,"#c44539",mat.iron,16,.22);
    m.ell(.58,2.105,q,.198,.026,.198,"#ffd39a",mat.light,16,.85);
   }
   bx(.31,2.46,0,.14,.40,1.42,"#6b5948",142);face(.391,2.27,2.65,-.69,.69,fish?151:152);
   // Water hoses and two copper pipes are attached to back wall.
   for(let q of [-1.0,1.0]){rod([.05,.15,q],[.05,2.19,q],.019,.019,"#66847b",mat.metal,8);rod([.05,2.19,q],[.52,2.19,q],.019,.019,"#66847b",mat.metal,8)}
  }
  m.transform=old;m.propGuard=null;
  // Continuous drainage strip along both sides, following the actual curve.
  for(let d of [-1,1])for(let z=begin;z<RED_LENGTH;z+=.8){let f=Math.min(RED_LENGTH,z+.8),sc=redProfile(id,z,r).w,sf=redProfile(id,f,r).w,
   a=d*(side-1.00/sc),b=d*(side-.81/sc),aa=d*(side-1.00/sf),bb=d*(side-.81/sf);
   artQuad(m,[a,.014,z],[b,.014,z],[bb,.014,f],[aa,.014,f],155,0,1,0,1,"#b0b7ad");
  }
  m.propGuard=guard;
 }
 function roomMesh(id){
  let r=ROOMS[id],m=new Mesh,rand=seeded(id+51),{w,h,kind}=r,L=RED_LENGTH,side=w/2,portal=PORTALS[id];m.transform=p=>warp(id,p);
  let a=artKind(id,r,1,0),outdoor=["forest","bus","drain","shelter"].includes(kind),openSide=["walkway","balcony","cloister"].includes(kind),roof=!r.out||openSide||kind==="shelter";
  let floorMat=kind==="market"?141:100+(a===6?4:a===7?5:outdoor?2:[8,9].includes(a)?6:[5,10].includes(a)?3:a===2||a===3||a===11?1:0);
  let floorTint=kind==="market"?"#b7b9b0":a===0||a===1?"#d1c0a0":a===5||a===10?"#c4d1c2":a===7?"#b7997d":outdoor?"#a19b85":a===6?"#aaa39a":"#bcb6a5";
  let ceilCol=a===7?"#92765a":a===5||a===8||a===10?"#b0b7ad":"#a99b82";
  const sites=redAllSites(id),begin=portal?(portal.place==="school"?6.35:portal.z):-5,edges=new Set([begin,L]);
  const windows=roomWindows(id,r,sites,begin),doors=[];
  const closed=[0,1,2,5,6,7,8,9,10,11].includes(a);
  if(!outdoor&&closed)for(let d of [-1,1])for(let z of [9.2,24.6,40.2,57.3]){
   if(openSide&&d<0||portal&&z<7.5||redVertical(id)&&z>25&&z<35||sites.some(q=>q.kind==="door"&&q.side===d&&Math.abs(q.s-z)<2.2)||redPlan(id).turns.some(q=>Math.abs(q.s-z)<1.7))continue;
   doors.push({d,z,w:1.12,hi:Math.min(h-.30,2.33)});
  }
  for(let q of [...windows,...doors])for(let edge of [q.z-q.w/2,q.z+q.w/2])if(edge>begin&&edge<L)edges.add(edge);
  // Exact seams at door bays, texture tile boundaries, steps and hard bends.
  for(let z=begin;z<L;z+=.44)edges.add(z);
  for(let z=0;z<L;z+=4.2)if(z>begin)edges.add(z);
  for(let t of redPlan(id).turns)if(t.sharp)edges.add(t.s);
  for(let q of sites)for(let v of [q.s-1.05,q.s+1.05,q.s-.80,q.s+.80])if(v>begin&&v<L)edges.add(v);
  if(redVertical(id)){for(let z of [RED_FLIGHT_START,RED_FLIGHT_END,29.55,31.25])edges.add(z);if(redStair(id))for(let j=0;j<=RED_FLIGHT_STEPS;j++)edges.add(RED_FLIGHT_START+j*(RED_FLIGHT_END-RED_FLIGHT_START)/RED_FLIGHT_STEPS)}
  let zs=[...edges].sort((a,b)=>a-b);
  function floor(A,B,z,f){artQuad(m,[A,0,z],[B,0,z],[B,0,f],[A,0,f],floorMat,A*.67,B*.67,z*.67,f*.67,floorTint)}
  const headroom=s=>{
   if(!redVertical(id)||s<25||s>35)return h;
   // A level slab over the vertical flight; short blends meet the two landings.
   let upper=Math.max(redHeight(id,25),redHeight(id,35)),extra=Math.max(0,upper-redHeight(id,s));
   return h+extra*redEase((s-25)/2)*(1-redEase((s-33)/2));
  };
  for(let i=0;i<zs.length-1;i++){let z=zs[i],f=zs[i+1],mid=(z+f)/2;
   let inFlight=redStair(id)&&mid>=RED_FLIGHT_START&&mid<RED_FLIGHT_END,shaft=(RED_LADDERS.has(id)||RED_DROPS.has(id))&&mid>=29.55&&mid<31.25;
   if(!inFlight&&!shaft){
    let hole=sites.find(q=>q.kind==="hatch"&&Math.abs(mid-q.s)<.80);
    if(hole){let x=hole.side*side*.68,hw=side*.25;for(let [aa,bb] of [[-side-.12,x-hw],[x+hw,side+.12]])floor(aa,bb,z,f)}
    else floor(outdoor?-side*2.45:-side-.12,outdoor?side*2.45:side+.12,z,f)
   }
   if(roof){
    // High enclosed stairwell headroom; ceiling is held at the upper landing
    // over the shaft instead of tracing a low, sloping tunnel.
    artQuad(m,[-side,headroom(z),z],[side,headroom(z),z],[side,headroom(f),f],[-side,headroom(f),f],107,-side*.37,side*.37,z*.37,f*.37,ceilCol)
   }
   if(!outdoor)for(let d of [-1,1]){
    let x=d*side,top=openSide&&d===-1&&kind!=="walkway"?1.10:headroom(z),top2=openSide&&d===-1&&kind!=="walkway"?1.10:headroom(f);
    let hole=sites.find(q=>q.kind==="door"&&q.side===d&&Math.abs(mid-q.s)<1.05);
    let window=windows.find(q=>q.d===d&&Math.abs(mid-q.z)<q.w/2),closedDoor=doors.find(q=>q.d===d&&Math.abs(mid-q.z)<q.w/2);
    if(openSide&&d<0&&kind!=="walkway"){surfaceWall(m,id,r,d,z,f,0,top,0,top2);continue}
    if(hole){let high=Math.min(h-.20,2.65);if(top>high)surfaceWall(m,id,r,d,z,f,high,top,high,top2);continue}
    if(closedDoor){surfaceWall(m,id,r,d,z,f,closedDoor.hi,top,closedDoor.hi,top2);continue}
    if(window){surfaceWall(m,id,r,d,z,f,0,window.lo);surfaceWall(m,id,r,d,z,f,window.hi,top,window.hi,top2);continue}
    surfaceWall(m,id,r,d,z,f,0,top,0,top2);
   }

  }
  if(portal){entryGeometry(m,id,r,portal);m.minZ=(portal.place==="school"?6.35:portal.z)+.30}
  const safe=(z,d,margin=1.8)=>!sites.some(q=>q.kind!=="dark"&&q.side===d&&Math.abs(q.s-z)<margin)&&!(redVertical(id)&&z>25&&z<35)&&!(portal&&z<7.5);
  m.propGuard=(x,z)=>safe(z,Math.sign(x),1.5);
  for(let z of lampSchedule(id,r))if(!redVertical(id)||z<25||z>35)lightFixture(m,r,z);
  if(redVertical(id)&&roof){lightFixture(m,r,25.1);lightFixture(m,r,34.8)}
  if(!outdoor){
   for(let d of [-1,1])for(let z=-2;z<L;z+=4.2){
    if(!safe(z,d,.7)||doors.some(q=>q.d===d&&Math.abs(q.z-z)<1.2))continue;let x=d*(side-.025);
    if(openSide&&d<0&&kind==="cloister"){
      let xx=x+.09;R(m,[xx,0,z-2.03],[xx,h-.70,z-2.03],.17,.15,"#9c8b6e",mat.stone,20);
      B(m,xx,.16,z-2.03,.39,.33,.39,"#8e7b5e",mat.stone);
      for(let j=0;j<16;j++){let aa=j*Math.PI/16,bb=(j+1)*Math.PI/16;
       R(m,[xx,h*.62+Math.sin(aa)*h*.28,z-2.03+2.03*(1-Math.cos(aa))],[xx,h*.62+Math.sin(bb)*h*.28,z-2.03+2.03*(1-Math.cos(bb))],.10,.10,"#af9570",mat.stone,10)}
      B(m,xx,1.08,z,.29,.16,4.15,"#a09575",mat.stone);
    }else if(openSide&&d<0&&kind!=="walkway"){B(m,x,1.12,z,.22,.12,4.15,"#928a6d",mat.stone);for(let j=0;j<12;j++)R(m,[x,1.15,z-1.95+j*.33],[x,2.40,z-1.95+j*.33],.025,.025,"#625f52",mat.metal,7);R(m,[x,2.40,z-2.08],[x,2.40,z+2.08],.036,.036,"#aaa082",mat.metal,8)}
    else{
     // Architectural skirting, wall trim and ceilings, not randomly floating objects.
     B(m,x,.065,z,.09,.13,4.15,"#433e33",mat.wood);B(m,x,h-.085,z,.12,.14,4.15,"#655b4b",mat.wood);
     if(kind==="walkway"&&d<0)B(m,x-d*.055,1.10,z,.13,.08,4.12,"#a49377",mat.stone);
     if(a===7){R(m,[x,.08,z],[x,h-.16,z],.13,.12,"#ab9472",mat.stone,16);B(m,x,.12,z,.34,.20,.34,"#79614a",mat.stone)}
     else if(a===0||a===1||a===2||a===9){B(m,x-d*.02,1.10,z,.10,.065,4.15,"#6a6852",mat.wood)}
     
     
    }
   }
   // Closed rooms are mounted flush in the shell, labelled by their use.
   m.propGuard=null;
   for(let q of windows)windowStructure(m,id,r,q);
   for(let q of doors){let {d,z,w,hi}=q,x=d*side,sc=redProfile(id,z,r).w,back=x+d*1.45/sc;
    m.quad([x,0,z-w/2],[back,0,z-w/2],[back,0,z+w/2],[x,0,z+w/2],r.floor,mat.tile);
    m.quad([back,0,z-w/2],[back,0,z+w/2],[back,hi,z+w/2],[back,hi,z-w/2],r.wall,mat.wall);
    for(let zz of [z-w/2,z+w/2])m.quad([x,0,zz],[back,0,zz],[back,hi,zz],[x,hi,zz],"#79745f",mat.wall);
    paintedDoor(m,id,r,x,z,d,w,hi);
   }
   for(let d of [-1,1])for(let z=begin+2.4;z<L-2;z+=4.25){
    if(!safe(z,d,2.05)||doors.some(q=>q.d===d&&Math.abs(q.z-z)<2.1)||(openSide&&d<0))continue;
    wallFittings(m,id,r,z,d,windows.some(q=>q.d===d&&Math.abs(q.z-z)<q.w/2+1.1));
   }
   // The final threshold leads to the next scene: a full recessed exit with
   // a continuation behind it. It is walked to before the transition.
   let high=Math.min(h-.24,2.50),wid=Math.min(side*.74,1.03);
   for(let d of [-1,1]){let x=d*wid,mx=d*side;m.quad([x,0,L],[mx,0,L],[mx,h,L],[x,h,L],r.wall,mat.wall);B(m,x,high/2,L,.13,high,.23,"#776752",mat.wood)}
   m.quad([-wid,high,L],[wid,high,L],[wid,h,L],[-wid,h,L],r.wall,mat.wall);
   m.quad([-wid,0,L],[wid,0,L],[wid,0,L+2],[-wid,0,L+2],floorTint,floorMat);
   // Depth-tested return walls and ceiling make this a real connecting vestibule.
   for(let d of [-1,1]){let x=d*wid;artQuad(m,[x,high,L],[x,high,L+2],[x,0,L+2],[x,0,L],wallMat(artKind(id,r,d,L),true),0,.48,0,1,"#b6a38b")}
   artQuad(m,[-wid,high,L],[wid,high,L],[wid,high,L+2],[-wid,high,L+2],107,0,1,0,1,"#62594b");
   m.quad([-wid,0,L+2],[wid,0,L+2],[wid,high,L+2],[-wid,high,L+2],"#111710",18);
   B(m,0,high,L,2*wid+.13,.12,.21,"#75634a",mat.wood);
  }
  // Sparse functional props. Painted reliefs are anchored against wall/floor,
  // with real depth and curated silhouettes rather than dozens of duplicate boxes.
  for(let z of [4.9,11.4,19.1,24.3,37,43.5,50.8,59.6,63.2])for(let d of [-1,1]){
   if(!safe(z,d,2.15)||redPlan(id).turns.some(t=>Math.abs(t.s-z)<2.6)||doors.some(q=>q.d===d&&Math.abs(q.z-z)<1.65)||windows.some(q=>q.d===d&&Math.abs(q.z-z)<1.25))continue;let x=d*(side-.23),q=(id+Math.floor(z)+d+7)%4;
   if(outdoor){
    if(kind==="bus"&&d===-1&&[11.4,37,59.6].includes(z)){facade(m,d*side*.62,z,5.10,2.80,.27,20,d);continue}
    if(kind==="shelter"&&q%2===0){facade(m,x,z,1.50,1.03,.14,31,d);continue}
    if(kind==="forest"&&q===2){facade(m,x,z,.88,.70,.14,29,d);continue}
    continue;}
   if(openSide&&d<0)continue;
   if(a===0||a===1){
    if(kind==="classroom")facade(m,x,z,1.95,1.25,.19,23,d);else if(kind==="faculty"||kind==="headroom")facade(m,x,z,1.45,1.16,.18,8,d);
    else if(q%2===0)facade(m,x,z,1.26,2.18,.15,11,d);
    else facade(m,d*(side-.08),z,1.70,1.12,.07,7,d,.99)
   }else if(a===5||a===10){if(["ward","theatre","consult","isolation"].includes(kind))facade(m,x,z,2.02,1.28,.14,10,d);else if(kind==="nurse")facade(m,x,z,2.03,1.45,.20,24,d);else if(q%2===0)facade(m,d*(side-.58),z,.72,1.72,.15,25,d)}
   else if(a===6){facade(m,x,z,1.86,1.60,.20,q%2===0?22:9,d);if(q%2===0)facade(m,d*(side-1.05),z+.9,.65,1.10,.10,9,d)}
   else if(a===7){if(q!==2&&["library","rarebooks","study"].includes(kind))facade(m,x,z,1.45,2.53,.15,11,d);else if(q%2===0)facade(m,d*(side-.075),z,.83,1.40,.12,30,d,.83);else facade(m,x,z,1.45,1.15,.15,8,d)}
   else if(a===8||a===9){if(kind==="culture")facade(m,x,z,1.7,2.05,.21,26,d);else if(kind==="freezers")facade(m,x,z,1.14,2.24,.22,27,d);else if(["ephys","airlock","plant"].includes(kind))facade(m,x,z,1.75,1.65,.19,12,d);else if(q%2===0)facade(m,x,z,1.22,2.0,.14,11,d)}
   else if(a===2||a===3||a===11){if(kind==="market")continue;else if(kind==="motor")facade(m,x,z,1.5,1.35,.20,28,d);else if(q%2===0)facade(m,x,z,1.55,1.42,.18,13,d);else if(kind==="dorm"||kind==="halls")facade(m,x,z,1.95,1.35,.15,10,d)}
   if(q===1&&!openSide){let a0=d*(side-.075);facade(m,a0,z+.48,.36,.48,.05,14,d,Math.min(h-.70,2.18))}
  }
  // The actual passage breaks the wall shell. It has its own painted door
  // leaf, return walls, detailed jamb, floor, and enough depth for an enemy.
  m.propGuard=null;for(let q of sites)redOpening(m,id,r,q);if(kind==="market")wetMarket(m,id,r,sites,safe,begin);
  // Wayfinding and material accents: real wall-mounted signs, never across targets.
  for(let j=0;j<3;j++){let z=[8.7,34.9,51.7][j],d=openSide?1:(id+j)%2?1:-1;if(outdoor||!safe(z,d,1.1))continue;
    let x=d*(side-.12),y=Math.min(h-.48,2.48);artQuad(m,[x,y+.20,z+d*.54],[x,y+.20,z-d*.54],[x,y-.20,z-d*.54],[x,y-.20,z+d*.54],40+redSignFor(id,j),0,1,0,1)
  }
  if(outdoor){
   let pathW=kind==="forest"?1.10:kind==="drain"?1.24:1.70;
   for(let z=-5;z<L;z+=.6){let zz=Math.min(L,z+.6),w0=pathW+.16*Math.sin(z*.9)+.10*Math.cos(z*2.28),w1=pathW+.16*Math.sin(zz*.9)+.10*Math.cos(zz*2.28);
    artQuad(m,[-w0,.012,z],[w0,.012,z],[w1,.012,zz],[-w1,.012,zz],kind==="forest"?102:mat.asphalt,-w0,w0,z*.72,zz*.72,kind==="forest"?"#a79c81":"#817f72")}
   // Instead of a painted wall, an actual open woodland comprises individually
   // placed cross-plane relief trees, through which the rail curves. A second
   // deeper line is staggered so the silhouette and parallax never repeat.
   let saved=m.transform;m.transform=null;
   for(let layer=0;layer<2;layer++)for(let d of [-1,1])for(let z=-4+layer*1.3;z<L+3;z+=layer?6.8:4.7){
     if(kind==="bus"&&d===-1&&[8.6,11.4,37,59.6].some(q=>Math.abs(q-z)<3.9))continue;
     let ss=z+(rand()-.5)*1.6,sh=redProfile(id,ss,r),offset=d*(sh.half+.70+layer*2.8+rand()*.95),q=redWorld(id,ss,offset,0);
     let blocked=false;for(let t=Math.max(0,ss-16);t<Math.min(L,ss+16);t+=1.2){let rail=redRail(id,t);if(Math.hypot(q[0]-rail.x,q[2]-rail.z)<1.7){blocked=true;break}}if(blocked)continue;
     let ht=4.0+rand()*3.4+layer*.6,ww=1.85+rand()*1.5,ang=redHeading(id,ss)+(rand()-.5)*1.5;
     for(let aa of [ang]){m.transform=p=>[q[0]+p[0]*Math.cos(aa)+p[2]*Math.sin(aa),q[1]+p[1],q[2]-p[0]*Math.sin(aa)+p[2]*Math.cos(aa)];facade(m,0,0,ww,ht,.06,15,0)}
   }
   m.transform=saved;
   if(kind==="bus"){facade(m,-side*.68,8.6,5.2,2.8,.17,20,-1);}
   if(kind==="drain")for(let d of [-1,1])for(let z=1;z<L;z+=4.4){let x=d*(side-.34);R(m,[x,.37,z],[x,.37,z+4.35],.21,.21,"#667468",mat.metal,16);}
  }
  flight(m,id,r);if(PROP_EVENTS[id])ambientFixture(m,id,r,PROP_EVENTS[id]);
  return m
 }
 // Original palette and silhouettes; individual enemies use the same world-space skeleton,
 // with variations in clothing, facial geometry and animation.
 const styles=[
  {coat:"#949b83",pants:"#3b4640",skin:"#b3ad91",hair:"#343b32",kind:"shirt"},
  {coat:"#727d69",pants:"#515b50",skin:"#b2b6a0",hair:"#303a34",kind:"dress"},
  {coat:"#615e48",pants:"#42483b",skin:"#877e66",hair:"#494b3e",kind:"wolf"},
  {coat:"#a4b2a0",pants:"#6f8075",skin:"#b2bda7",hair:"#6f786c",kind:"gown"},
  {coat:"#778981",pants:"#414e49",skin:"#87998e",hair:"#344c44",kind:"cyborg"},
  {coat:"#454840",pants:"#393d37",skin:"#b8ad90",hair:"#4c4c42",kind:"robe"},
  {coat:"#c0c4b0",pants:"#5c6c66",skin:"#8b9d88",hair:"#809482",kind:"alien"},
  {coat:"#5b5d49",pants:"#42473c",skin:"#797c64",hair:"#414638",kind:"spider"},
  {coat:"#454c42",pants:"#343b35",skin:"#b8b9a0",hair:"#39433b",kind:"suit"}
 ];
 function actor(m,e,p){
  let d=e.def,s={...styles[d.sprite],...ENEMY_LOOKS[e.id]},phase=d.behavior==="phase"&&Math.sin(e.age*4.8+e.seed)<-.45||e.blink>0;
  let stretch=p.stretch||d.size,wide=s.width||1,dy=e.dead?-Math.min(.3,e.fall*.55):Math.sin(e.age*6+e.seed)*.025,lean=e.dead?e.fall*1.65:Math.sin(e.age*3.5+e.seed)*.035+(e.attack>0?.14:0);
  let gait=s.gait||"tired",t=e.age*({march:7,shuffle:3.4,float:2,rigid:3.2,limp:4.4,reach:4.6,hunch:5.5,tilt:4.0,skitter:10}[gait]||5.1),step=Math.sin(t)*({march:.34,shuffle:.08,float:.02,rigid:.12,limp:.17,reach:.13,hunch:.25}[gait]||.23);if(!e.dead){if(gait==="hunch")lean-=.22;if(gait==="float")dy+=.13+Math.sin(t)*.10;if(gait==="limp")dy+=Math.abs(Math.sin(t))*.08;if(gait==="tilt")lean+=Math.sin(t*.55)*.12;}
  if(d.sprite===7){m.opacity=e.dead?Math.max(0,1-e.fall/.65):1;m.tint=e.hit>0?1.75:1;let tf=m.transform;m.transform=q=>[p.x+q[0]*stretch*wide,p.y+.06+q[1]*stretch,p.z+q[2]*stretch];m.ell(0,.44,.03,.37,.35,.56,s.coat,mat.leaf,7);m.ell(0,.39,-.44,.27,.25,.3,s.skin,mat.stone,6);for(let i=0;i<4;i++)for(let side of [-1,1]){let zz=-.39+i*.29,wave=Math.sin(t+i*1.6+side)*.16;let a=[side*.20,.43,zz],b=[side*(.75+Math.abs(wave)),.73+wave,zz-.05],c=[side*1.12,.06,zz+.31+wave];R(m,a,b,.075,.052,"#545847",mat.wood,5);R(m,b,c,.052,.023,"#77765b",mat.wood,5)}for(let xx of [-.12,.12])B(m,xx,.46,-.70,.075,.07,.045,"#b2a66c",mat.light,.55);m.transform=tf;m.opacity=1;m.tint=1;return}
  m.opacity=e.dead?Math.max(0,1-e.fall/.52):phase?.46:1;m.tint=e.hit>0?1.7:1;
  let transform=m.transform;m.transform=q=>{let [x,y,z]=q;let yy=y*Math.cos(lean)-z*Math.sin(lean),zz=y*Math.sin(lean)+z*Math.cos(lean);return [p.x+x*stretch*wide+(gait==="tilt"?yy*.06:0),p.y+dy+yy*stretch,p.z+zz*stretch]};
  // 2.55 m stylised elongated adult shape. Long limbs and small, angular heads.
  const hips=[0,1.10,0],waist=[0,1.42,0],chest=[0,1.96,0],neck=[0,2.12,-.01];
  const coat=s.coat,pants=s.pants,skin=s.skin,cloth=mat.cloth;
  R(m,[0,1.04,0],waist,.23,.185,coat,cloth,6,.76);
  R(m,waist,chest,.19,.28,coat,cloth,6,.68);
  R(m,chest,neck,.265,.12,coat,cloth,6,.69);
  R(m,neck,[0,2.25,0],.084,.084,skin,mat.stone,6);
  for(let side of [-1,1]){
   let hip=[side*.115,1.14,0],knee=[side*.13,.62,side*step*.5],ankle=[side*.15,.13,-side*step];
   R(m,hip,knee,.108,.078,pants,cloth,6,.83);R(m,knee,ankle,.079,.051,pants,cloth,6,.88);
   B(m,side*.15,.065,-side*step-.055,.145,.13,.28,"#313c35",mat.leaf);
   let reach=gait==="reach"?.35:gait==="hunch"?.22:gait==="rigid"?-.10:0, swing=gait==="march"?1.6:gait==="float"?.1:gait==="limp"&&side===1?.12:1;let shoulder=[side*.265,1.94,0],elbow=[side*(.31+Math.sin(t)*.025),1.49+reach*.55,-side*step*swing-reach-(e.attack>0?.21:0)],hand=[side*(gait==="float"?.48:.35),1.00+reach*.9,side*step*swing-reach*2-(e.attack>0?.44:0)];
   R(m,shoulder,elbow,.099,.061,coat,cloth,6,.91);R(m,elbow,hand,.061,.041,s.kind==="shirt"||s.kind==="dress"||s.kind==="gown"?skin:coat,s.kind==="shirt"?mat.stone:cloth,6,.88);
   R(m,hand,[hand[0]+side*.01,hand[1]-.19,hand[2]-.03],.058,.039,skin,mat.stone,5,.63);
  }
  if(["dress","gown","robe","alien","suit"].includes(s.kind)){
   let hem=s.kind==="robe"?.45:s.kind==="dress"?.62:s.kind==="gown"?.78:s.kind==="alien"?.83:1.0;
   R(m,[0,hem,.025],[0,1.48,.01],s.kind==="robe"?.39:.29,.21,coat,cloth,8,.68);
   if(s.kind==="robe")R(m,[0,.72,.19],[0,1.99,.10],.37,.31,"#3d4239",cloth,7,.45);
  }
  if(s.kind==="shirt"||s.kind==="cyborg"||s.kind==="suit"){B(m,0,1.72,-.146,.05,.42,.035,"#444a3e",cloth);B(m,.12,1.83,-.174,.10,.105,.026,"#b2af94",mat.wall);for(let y of [1.33,1.46,1.6])B(m,0,y,-.13,.026,.032,.02,"#b7b69e",mat.metal)}
  if(s.kind==="alien"){B(m,0,1.82,-.148,.19,.32,.038,"#657b70",cloth);B(m,.16,1.78,-.195,.07,.12,.03,"#889386",mat.wall);B(m,-.13,1.27,-.167,.15,.11,.03,"#889586",cloth)}
  if(s.kind==="cyborg"){for(let sd of [-1,1]){B(m,sd*.29,1.90,-.065,.12,.25,.17,"#6d827a",mat.metal);B(m,sd*.30,1.48,-.035,.108,.11,.13,"#455a52",mat.metal)}B(m,0,1.72,-.168,.17,.22,.055,"#566e61",mat.metal);B(m,0,1.72,-.2,.07,.07,.02,"#a39869",mat.light,.28)}
  // Bevelled, uncomfortably human faces, without cartoon eyes or expressions.
  let headY=s.kind==="alien"?2.43:2.36,rx=s.kind==="alien"?.135:.139,ry=s.kind==="alien"?.26:.193;
  m.ell(0,headY,0,rx,ry,.141,skin,mat.stone,8);
  if(s.kind==="wolf"){m.ell(0,headY,-.083,.133,.10,.17,"#7a745e",mat.stone,6);for(let sd of [-1,1])R(m,[sd*.10,2.48,.03],[sd*.16,2.67,.01],.065,.012,s.hair,mat.wood,5);for(let sd of [-1,1])B(m,sd*.066,2.38,-.138,.067,.024,.03,"#514e3b",mat.stone)}
  else if(s.kind==="alien"){for(let sd of [-1,1])m.ell(sd*.065,headY+.02,-.123,.056,.053,.029,"#233b30",mat.glass,6);B(m,0,headY-.125,-.13,.035,.026,.014,"#596d5b",mat.stone)}
  else if(s.kind==="suit"){m.ell(0,headY+.015,-.042,.122,.175,.109,"#b6b9a4",mat.wall,8);B(m,0,headY-.068,-.147,.069,.016,.01,"#7c8275",mat.stone)}
  else{m.ell(0,headY+.102,.036,.147,.115,.145,s.hair,mat.cloth,7);for(let sd of [-1,1]){B(m,sd*.058,headY+.025,-.128,.067,.032,.028,"#434c40",mat.stone);if(s.kind==="cyborg")B(m,sd*.058,headY+.027,-.149,.028,.014,.008,"#c28c60",mat.light,.60)}B(m,0,headY-.05,-.148,.043,.068,.056,skin,mat.stone);B(m,0,headY-.109,-.125,.079,.021,.022,"#665d4e",mat.stone);if(s.kind==="dress"||s.kind==="gown"){R(m,[-.12,2.52,.073],[-.19,1.91,-.06],.075,.045,s.hair,cloth,6);R(m,[.12,2.52,.073],[.19,1.91,-.06],.075,.045,s.hair,cloth,6);B(m,0,2.39,-.139,.22,.30,.043,s.hair,cloth)}}
  let ac=s.accessory,band=s.band||"#adac8e";
  if(["cap","nurse","academic","helmet"].includes(ac)){B(m,0,headY+.19,0,ac==="academic"?.49:.31,.12,.32,ac==="nurse"?"#c9d0b8":ac==="helmet"?"#758a8b":s.coat,mat.cloth);B(m,0,headY+.16,-.14,ac==="academic"?.47:.28,.04,.23,band,mat.cloth);if(ac==="nurse")B(m,0,headY+.23,-.168,.16,.04,.025,"#aa6355",mat.wall);if(ac==="academic")R(m,[.22,headY+.24,0],[.28,headY-.04,0],.02,.02,"#b6a16d",mat.cloth,5)}
  if(ac==="spectacles"){for(let d of [-1,1])B(m,d*.066,headY+.027,-.15,.11,.068,.026,"#c4b697",mat.glass,.12);B(m,0,headY+.035,-.17,.055,.02,.02,band,mat.metal)}
  if(ac==="mask")B(m,0,headY-.067,-.152,.23,.14,.045,"#aebdaf",mat.cloth);
  if(ac==="bandage")B(m,0,headY+.07,-.142,.28,.078,.035,"#c8bb9b",mat.cloth);
  if(ac==="tie"){R(m,[0,1.93,-.18],[0,1.42,-.165],.045,.06,"#866451",mat.cloth,4,.35)}
  if(ac==="apron")B(m,0,1.33,-.17,.42,.86,.048,"#b4a28b",mat.cloth);
  if(ac==="shawl"||ac==="veil"||ac==="hood"||ac==="longcoat"){R(m,[0,.56,.09],[0,1.99,.04],.43,.30,s.coat,mat.cloth,7,.75);if(ac!=="longcoat")R(m,[0,2.12,.076],[0,2.55,.05],.19,.13,s.coat,mat.cloth,7,.8)}
  if(["basket","clipboard","papers","satchel"].includes(ac)){let x=.39;B(m,x,.95,-.09,ac==="basket"?.38:.27,ac==="basket"?.31:.38,.13,ac==="papers"?"#c4bd9d":ac==="clipboard"?"#9e8d6c":"#756248",mat.wood);if(ac==="satchel")R(m,[-.20,1.99,-.12],[.36,1.12,-.13],.035,.035,band,mat.cloth,5)}
  if(ac==="claws")for(let d of [-1,1])for(let j=0;j<3;j++)R(m,[d*(.32+j*.033),.87,-.2],[d*(.34+j*.04),.67,-.29],.024,.007,"#a3a18b",mat.stone,5);
  m.transform=transform;m.opacity=1;m.tint=1
 }
 const vert=`attribute vec3 p;attribute vec3 c;attribute vec2 uv;attribute float material;attribute float opacity;attribute float em;
 uniform vec3 cam;uniform vec2 rot;uniform vec2 pitch;uniform float asp;uniform float f;uniform vec2 res;
 varying vec3 vc;varying vec2 vt;varying float vm;varying float va;varying float ve;varying vec3 vpos;varying vec3 view;
 void main(){vec3 q=p-cam;float x=q.x*rot.x-q.z*rot.y;float z=q.x*rot.y+q.z*rot.x;float y=q.y*pitch.x-z*pitch.y;z=q.y*pitch.y+z*pitch.x;vec4 clip=vec4(x*f/asp,y*f,1.00334*z-.200334,z);gl_Position=clip;vc=c;vt=uv;vm=material;va=opacity;ve=em;vpos=p;view=vec3(x,y,z);}`;
 const frag=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vc;varying vec2 vt;varying float vm;varying float va;varying float ve;varying vec3 vpos;varying vec3 view;
 uniform vec3 cam;uniform vec3 fog;uniform vec3 shade0;uniform vec3 shade1;uniform float ambient;uniform float time;uniform float muzzle;uniform float weapon;uniform float weatherFog;uniform float power;uniform sampler2D paint;uniform sampler2D monster;uniform sampler2D signs;uniform float signReady;uniform float paintReady;uniform float monsterReady;uniform sampler2D architecture;uniform sampler2D objects;uniform sampler2D surfaces;uniform float surfaceReady;uniform sampler2D furnishings;uniform float furnishingsReady;uniform sampler2D market;uniform float marketReady;uniform float artReady;uniform float objectReady;uniform vec3 lamp0;uniform vec3 lamp1;uniform vec3 lamp2;uniform vec3 lampTint;uniform float exterior;
 float hash(vec2 a){return fract(sin(dot(mod(a,128.),vec2(127.1,311.7)))*43758.5453);}
 void main(){
 vec2 pix=floor(gl_FragCoord.xy);if(vm<15.5||vm>16.5){if(va<.99&&hash(pix)>va)discard;}
 float dist=max(0.,view.z),cone=pow(clamp(1.-length(view.xy/max(2.,dist))*1.15,0.,1.),2.);
 vec3 l0=vpos-lamp0,l1=vpos-lamp1,l2=vpos-lamp2;
 float pool=max(max(1./(1.+dot(l0,l0)*.20),1./(1.+dot(l1,l1)*.20)),1./(1.+dot(l2,l2)*.20));
 float falloff=1./(1.+dist*.027+dist*dist*.009);
 float light=ambient*.58+power*(pool*.83+cone*.47)*falloff+muzzle*.75/(1.+dist*.22);
 light+=exterior*(.22+.29*cone)*falloff;
 if(weapon>.5)light=.90+muzzle*.23;
 vec3 base=vc;float emission=ve*mix(1.,power,step(9.5,vm));
 if(vm>15.5&&vm<16.5){float gleam=pow(max(.0,1.-abs(fract(vt.x*2.+vt.y*.6)-.5)*2.),16.);vec3 c=vec3(.44,.58,.52)*(.50+pool*.50)+gleam*.20;gl_FragColor=vec4(c,clamp(va+gleam*.065,0.,.48));return;}
 if(vm>139.5){float k=floor(vm-140.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec2 q=k>=11.&&k<=12.?clamp(vt,.004,.996):fract(vt);vec3 tex=texture2D(market,(cell+(.004+q*.992))/4.).rgb;base=marketReady>.5?tex*(.55+vc*.94):vc;light*=1.22;}
 else if(vm>119.5){float k=floor(vm-120.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec4 tex=texture2D(furnishings,(cell+clamp(vt,.003,.997))/vec2(4.,3.));if(furnishingsReady>.5){if(tex.a<.45)discard;base=tex.rgb*vc*1.18;light=max(light,.23+exterior*.05);}else discard;}
 else if(vm>99.5){float k=floor(vm-100.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec2 q=fract(vt);vec3 tex=texture2D(surfaces,(cell+(.004+q*.992))/vec2(4.,2.)).rgb;base=surfaceReady>.5?tex*1.24*vc:vc;light*=vm>106.5?.69:1.18;}
 else if(vm>79.5){float k=floor(vm-80.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec4 tex=texture2D(objects,(cell+clamp(vt,.003,.997))/4.);if(objectReady>.5){if(tex.a<.45)discard;base=tex.rgb*1.17*vc;light=max(light,.21);}else discard;}
 else if(vm>59.5){float k=floor(vm-60.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec2 q=(k>=12.&&k!=14.)?clamp(vt,0.004,.996):fract(vt);vec3 tex=texture2D(architecture,(cell+(.004+q*.992))/4.).rgb;base=artReady>.5?tex*(.52+vc*.83):vc;light*=1.23;}
 else if(vm>39.5){float k=floor(vm-40.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec2 q=clamp(vt,0.003,.997);vec4 tex=texture2D(signs,(cell+q)/4.);base=signReady>.5?tex.rgb*vc*1.20:vc;light=max(light,.36);emission=.07;}
 else if(vm>19.5){float k=floor(vm-20.+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec4 tex=texture2D(monster,(cell+clamp(vt,.002,.998))/vec2(4.,3.));if(tex.a<.40)discard;base=tex.rgb*vc*1.18;light=max(.54+exterior*.14,light+.12*cone);emission=.06;}
 else if(vm>17.5&&vm<19.5){base=vec3(.006,.012,.009);light=.85;}
 else if(paintReady>.5){float k=floor(vm+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));vec2 q=fract(vt*.82);vec3 tex=texture2D(paint,(cell+(.012+q*.976))/4.).rgb;base=mix(vc,tex*(.45+vc*1.15),vm>.5&&vm<1.5?.83:.82);if(vm>9.5&&vm<10.5)base=mix(base,vc,.52);}
 float grain=.975+.06*hash(pix+floor(time*8.));vec3 color=base*light*grain;
 // Soft amber point-light pools and cooler shadow fill; glossy lower tiles
 // and worn floor pick up a stretched reflection of nearby ceiling tubes.
 if(weapon<.5){color*=mix(vec3(.69,.88,.91),lampTint,clamp(pool*1.45,0.,1.));
 if((vm<19.5||vm>=100.&&vm<107.||vm>140.5&&vm<141.5)&&vpos.y<cam.y-.9&&exterior<.5){vec3 r0=vec3(lamp0.x,2.*vpos.y-lamp0.y,lamp0.z);vec3 r1=vec3(lamp1.x,2.*vpos.y-lamp1.y,lamp1.z);vec3 r2=vec3(lamp2.x,2.*vpos.y-lamp2.y,lamp2.z);
 vec3 vr=normalize(vpos-cam);float spec=max(max(pow(max(0.,dot(vr,normalize(r0-cam))),20.),pow(max(0.,dot(vr,normalize(r1-cam))),20.)),pow(max(0.,dot(vr,normalize(r2-cam))),20.));
 float gloss=vm>140.5&&vm<141.5?.16:vm>=100.&&vm<101.?.075:vm>=103.&&vm<104.?.045:vm>=105.&&vm<106.?.035:vm>=104.&&vm<105.?.005:.018;color+=lampTint*spec*gloss*power*falloff*(.65+.35*dot(base,vec3(.3,.5,.2)));}}

 if(weapon<.5&&(vm<19.5||vm>=100.&&vm<107.)){vec3 a=vpos-shade0,b=vpos-shade1;float c0=exp(-dot(a.xz,a.xz)*5.5)*exp(-abs(a.y)*24.);float c1=exp(-dot(b.xz,b.xz)*5.5)*exp(-abs(b.y)*24.);color*=1.-.56*max(c0,c1);}color=mix(color,base*(1.0+emission*.18),clamp(emission,0.,1.));float fogAmt=weapon>.5?0.:1.-exp(-dist*(.047+weatherFog));color=mix(color,fog,fogAmt*.68);
 color=pow(clamp(color,0.,1.),vec3(.91));color+=vec3((hash(pix*1.13)-.5)*.014);gl_FragColor=vec4(clamp(color,0.,1.),1.);
 }`;
 function create(canvas){
  let gl;try{gl=canvas.getContext("webgl",{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:"high-performance"})}catch{}if(!gl)return null;
  function shader(type,source){let out=gl.createShader(type);gl.shaderSource(out,source);gl.compileShader(out);if(!gl.getShaderParameter(out,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(out));return out}
  let pr=gl.createProgram();try{gl.attachShader(pr,shader(gl.VERTEX_SHADER,vert));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}catch(e){console.warn("3D renderer unavailable",e);return null}
  gl.useProgram(pr);const loc={};for(let key of ["p","c","uv","material","opacity","em"])loc[key]=gl.getAttribLocation(pr,key);for(let key of ["cam","rot","pitch","asp","f","res","fog","shade0","shade1","ambient","time","muzzle","weapon","weatherFog","power","paint","monster","paintReady","monsterReady","signs","signReady","architecture","objects","artReady","objectReady","lamp0","lamp1","lamp2","lampTint","exterior","surfaces","surfaceReady","furnishings","furnishingsReady","market","marketReady"])loc[key]=gl.getUniformLocation(pr,key);
  let paintReady=false,monsterReady=false,signReady=false,artReady=false,objectReady=false,surfaceReady=false,furnishingsReady=false,marketReady=false;
  function textureAsset(unit,url,ready){let tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let image=new Image();image.onload=()=>{try{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);if(image.width>0&&image.height>0&&(image.width&(image.width-1))===0&&(image.height&(image.height-1))===0&&unit!==1){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);let ext=gl.getExtension("EXT_texture_filter_anisotropic");if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}ready()}catch(e){console.warn("Paint atlas unavailable",e)}};image.src=url;return tex}
  let paintTex=textureAsset(0,"assets/redpaint.webp?v=1",()=>paintReady=true),monsterTex=textureAsset(1,"assets/redmonsters.webp?v=1",()=>monsterReady=true);
  const signTex=textureAsset(2,"assets/redsigns.webp?v=2",()=>signReady=true);gl.uniform1i(loc.paint,0);gl.uniform1i(loc.monster,1);gl.uniform1i(loc.signs,2);
  const artTex=textureAsset(3,"assets/redwalls.webp?v=4",()=>artReady=true),objectTex=textureAsset(4,"assets/redobjects.webp?v=3",()=>objectReady=true);
  gl.uniform1i(loc.architecture,3);gl.uniform1i(loc.objects,4);const surfacesTex=textureAsset(5,"assets/redsurfaces.webp?v=3",()=>surfaceReady=true);gl.uniform1i(loc.surfaces,5);const furnishingsTex=textureAsset(6,"assets/redfurnishings.webp?v=3",()=>furnishingsReady=true);gl.uniform1i(loc.furnishings,6);const marketTex=textureAsset(7,"assets/redmarket.webp?v=5",()=>marketReady=true);gl.uniform1i(loc.market,7);
  const buffers={},bufferOrder=[],dynamic=gl.createBuffer(),gunBuffer=gl.createBuffer();let resolution=[0,0],aspect=1,F=1.38,logicalW=360,logicalH=640,camera={x:0,y:1.55,z:3,yaw:0,pitch:-.035},current=0;
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  function setAttrs(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);let stride=11*4;for(let [k,n,off] of [["p",3,0],["c",3,3],["uv",2,6],["material",1,8],["opacity",1,9],["em",1,10]]){if(loc[k]<0)continue;gl.enableVertexAttribArray(loc[k]);gl.vertexAttribPointer(loc[k],n,gl.FLOAT,false,stride,off*4)}}
  function uniforms(cam,clock,muzzle,weapon=0,ambient=.38,fog=[.055,.077,.063],weatherFog=0,power=1){
   gl.uniform1f(loc.marketReady,marketReady?1:0);gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,marketTex);gl.uniform1f(loc.furnishingsReady,furnishingsReady?1:0);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,furnishingsTex);gl.uniform1f(loc.surfaceReady,surfaceReady?1:0);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,surfacesTex);gl.uniform1f(loc.artReady,artReady?1:0);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,artTex);gl.uniform1f(loc.objectReady,objectReady?1:0);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,objectTex);
   let r=ROOMS[current],kind=artKind(current,r,1,0),lights=lampSchedule(current,r).filter(s=>!redVertical(current)||s<25||s>35);if(redVertical(current))lights.push(25.1,34.8);lights.sort((a,b)=>Math.abs(a-(cam.s??6))-Math.abs(b-(cam.s??6)));
   for(let i=0;i<3;i++){let z=lights[i],p=z==null?[0,99,0]:warp(current,[0,r.h-.245,z]);gl.uniform3f(loc["lamp"+i],...p)}
   let tint=kind===3?[1.37,.97,.80]:kind===5||kind===8||kind===10?[1.04,1.13,1.11]:kind===6?[1.18,1.04,.86]:[1.27,1.09,.83];gl.uniform3f(loc.lampTint,...tint);gl.uniform1f(loc.exterior,r.out?1:0);gl.uniform1f(loc.signReady,signReady?1:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,signTex);gl.uniform1f(loc.paintReady,paintReady?1:0);gl.uniform1f(loc.monsterReady,monsterReady?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,paintTex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,monsterTex);gl.uniform1f(loc.weatherFog,weatherFog);gl.uniform1f(loc.power,power);gl.uniform3f(loc.cam,cam.x,cam.y,cam.z);gl.uniform2f(loc.rot,Math.cos(cam.yaw),Math.sin(cam.yaw));gl.uniform2f(loc.pitch,Math.cos(cam.pitch),Math.sin(cam.pitch));gl.uniform1f(loc.asp,aspect);gl.uniform1f(loc.f,F);gl.uniform2f(loc.res,...resolution);gl.uniform3f(loc.fog,...fog);gl.uniform1f(loc.ambient,ambient);gl.uniform1f(loc.time,clock);gl.uniform1f(loc.muzzle,muzzle);gl.uniform1f(loc.weapon,weapon)}
  function resize(w,h){logicalW=w;logicalH=h;aspect=w/h;let hr=w<700?800:900,wr=Math.round(hr*aspect);wr=Math.max(280,Math.min(1700,wr));if(wr!==resolution[0]||hr!==resolution[1]){canvas.width=wr;canvas.height=hr;resolution=[wr,hr];gl.viewport(0,0,wr,hr)}}
  function staticRoom(id){if(!buffers[id]){let mesh=roomMesh(id),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.a),gl.STATIC_DRAW);let glassBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,glassBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.g),gl.STATIC_DRAW);buffers[id]={b,n:mesh.a.length/11,g:glassBuffer,gn:mesh.g.length/11};bufferOrder.push(id);if(bufferOrder.length>3){let old=bufferOrder.shift();gl.deleteBuffer(buffers[old].b);gl.deleteBuffer(buffers[old].g);delete buffers[old]}}return buffers[id]}
  function project(p,cam=camera){let q=[p[0]-cam.x,p[1]-cam.y,p[2]-cam.z],x=q[0]*Math.cos(cam.yaw)-q[2]*Math.sin(cam.yaw),z=q[0]*Math.sin(cam.yaw)+q[2]*Math.cos(cam.yaw),y=q[1]*Math.cos(cam.pitch)-z*Math.sin(cam.pitch);z=q[1]*Math.sin(cam.pitch)+z*Math.cos(cam.pitch);if(z<=.1)return null;return {x:logicalW*(.5+x*F/(aspect*z)*.5),y:logicalH*(.5-y*F/z*.5),z}}
  function pose(e){
   let r=ROOMS[current],site=e.entry||{kind:"dark",side:e.lane>0?1:-1,s:(camera.s??RED_STOPS[0])+5.35},
      t=redEmergence(e),z=2.05+(1-e.dist)*4.0,ss=(camera.s??RED_STOPS[0])+z,
      sh=redProfile(current,ss,r),maxX=Math.min(1.02,sh.half*.58),lane=e.lane*Math.min(aspect,.99)*2*z/F;
   let look=ENEMY_LOOKS[e.id]||{},stretch=e.def.sprite===7?Math.max(.78,e.def.size):Math.min(e.def.size*(look.height||1),(r.h*sh.h-.15)/2.75);
   let lateral=Math.max(-maxX,Math.min(maxX,lane))+Math.sin(e.age*(e.def.behavior==="skitter"?9:5.1)+e.seed)*(e.def.behavior==="skitter"?.38:.10),dy=0;
   if(t<1){
    ss=redLerp(site.s+(site.kind==="dark"?2.8:0),ss,t);let edge=redProfile(current,site.s,r).half,
    start=site.kind==="door"?edge+1.10:site.kind==="hatch"?edge*.68:Math.min(edge*.78,1.5);
    lateral=redLerp(site.side*start,lateral,t);
    if(site.kind==="hatch")dy=-1.80*(1-t);if(site.kind==="dark")dy=-.08*(1-t);
   }
   let q=redWorld(current,ss,lateral,dy);return {x:q[0],y:q[1],z:q[2],s:ss,stretch};
  }
  function spiderMesh(m,e,p){
   // Eight independent three-section legs: alternate tetrapod contact groups.
   // Geometry, collision and anatomical weak spot are generated together.
   let yaw=camera.yaw+(RED_ANGLES[e.angle]||0),stretch=p.stretch,clock=e.age*10.8+e.seed,dead=e.dead,fade=dead?Math.max(0,1-e.fall/.52):1,
       attack=Math.min(1,e.attack/.35),rise=dead?Math.max(0,1-e.fall/.52):1,
       bob=.025*Math.cos(clock*2)+attack*.12,
       color=e.variant===1?"#9b9279":e.variant===2?"#6c4e44":"#505749",
       shell=e.variant===1?"#a49a83":e.variant===2?"#725045":"#5a554c",
       dark="#282d29",shiny="#a39575",prev=m.transform;
   m.opacity=fade;m.tint=e.hit>0?1.65:1;
   m.transform=q=>[p.x+(q[0]*Math.cos(yaw)+q[2]*Math.sin(yaw))*stretch,p.y+(Math.max(.015,q[1]*rise)+.02)*stretch,p.z+(-q[0]*Math.sin(yaw)+q[2]*Math.cos(yaw))*stretch];
   let tri=[],start=m.a.length,firstVertex=start;
   function capture(zone){if(dead){start=m.a.length;return}for(let i=start;i<m.a.length;i+=33){let a=project(m.a.slice(i,i+3)),b=project(m.a.slice(i+11,i+14)),c=project(m.a.slice(i+22,i+25));if(a&&b&&c)tri.push({a,b,c,zone})}start=m.a.length}
   // Distinct cephalothorax and elongated abdomen, narrowed waist, shell ridges.
   m.ell(0,.48+bob,.33,.38,.32,.56,shell,mat.iron,12);
   m.ell(0,.37+bob,-.22,.29,.238,.35,color,mat.wood,10);
   R(m,[0,.38+bob,-.08],[0,.41+bob,.08],.15,.17,dark,mat.iron,10);
   for(let i=0;i<4;i++){let z=.10+i*.17,rr=.30-.04*Math.abs(i-1);R(m,[-rr,.66+bob,z],[rr,.66+bob,z],.021,.022,i%2?"#8c7e65":"#403f34",mat.wood,8,.65)}
   for(let q of [-1,1])for(let i=0;i<3;i++)m.ell(q*(.056+i*.063),.43+bob-i*.018,-.504+i*.033,.036,.033,.031,i===0?"#b7a16d":"#5d4a3e",mat.iron,8,i===0?.25:0);
   for(let q of [-1,1]){R(m,[q*.11,.32+bob,-.40],[q*.17,.25+bob,-.63-attack*.08],.065,.037,dark,mat.iron,8);R(m,[q*.17,.25+bob,-.63-attack*.08],[q*.085,.16+bob,-.73-attack*.08],.037,.009,shiny,mat.wood,8)}
   // Variant details are attached to the shell rather than separate billboards.
   if(e.variant===1)for(let j=0;j<5;j++){let a=j*1.26; m.ell(Math.cos(a)*.24,.69+bob,.3+Math.sin(a)*.24,.078,.065,.085,"#c1b49a",mat.stone,8)}
   if(e.variant===2)for(let j=0;j<3;j++)R(m,[-.20+j*.18,.66+bob,.42],[-.24+j*.20,.91+bob,.50],.055,.013,"#93654e",mat.iron,8)
   capture("chest");
   for(let s of [-1,1])for(let i=0;i<4;i++){
    let z=-.38+i*.245,phase=clock+((i+(s>0?1:0))%2)*Math.PI,
      stride=Math.sin(phase)*.28,lift=Math.max(0,Math.cos(phase))*.22*rise,
      lateral=[.91,1.11,1.16,.96][i],fore=[-.48,-.20,.18,.46][i],
      a=[s*.22,.39+bob,z],b=[s*(lateral*.59),.76+bob+lift*.30,z+fore*.33+stride*.40],
      c=[s*lateral,.15+lift*.52,z+fore+stride],d=[s*(lateral+.14),.022+lift,z+fore+stride-.12];
    if(attack&&i===0){b[1]+=.15*attack;c[1]+=.32*attack;d[1]+=.38*attack;d[2]-=.22*attack}
    R(m,a,b,.068,.050,color,mat.iron,10);m.ell(...b,.059,.060,.063,shiny,mat.wood,8);
    R(m,b,c,.050,.027,shell,mat.wood,9);m.ell(...c,.032,.034,.032,dark,mat.iron,8);
    R(m,c,d,.026,.007,dark,mat.iron,8);
    // Short bristles along the elbow silhouette; actual tapered geometry.
    for(let j=1;j<4;j++){let t=j/4,P=a.map((v,k)=>redLerp(v,b[k],t));R(m,P,[P[0]+s*.035,P[1]+.06,P[2]-.032],.007,.001,shiny,mat.wood,5)}
   }capture("leg");for(let i=firstVertex+10;i<m.a.length;i+=11)m.a[i]=Math.max(m.a[i],.38);m.transform=prev;m.opacity=1;m.tint=1;e.spiderTris=tri;
   let points=tri.flatMap(t=>[t.a,t.b,t.c]);if(points.length){let xs=points.map(q=>q.x),ys=points.map(q=>q.y);e.renderBox={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}else e.renderBox=null
  }
  function variantMesh(m,e,shape,tile,fade){
   if(!e.variant)return;let pt=shape.pt,j=RED_JOINTS[tile],front=q=>[q[0]-Math.sin(camera.yaw)*.036,q[1],q[2]-Math.cos(camera.yaw)*.036],P=(u,v)=>front(pt(u,v));
   let neck=j[1],pel=j[2],l=j[3],r=j[6],side=e.variant===1?-1:1,sh=side<0?l:r;
   // Broken outer clothing, grime, a wrapped limb or a protruding piece of
   // debris add three readable silhouettes without changing the anatomy map.
   m.opacity=fade;m.tint=.93;
   let center=[redLerp(neck[0],pel[0],.47),redLerp(neck[1],pel[1],.47)],rad=.12;
   if(e.variant===1){
    // An irregular clothed stain, skinned along the torso.
    let mid=P(center[0],center[1]),edges=Array.from({length:11},(_,i)=>{let a=i*6.283/11,k=rad*(.55+.36*Math.sin(i*8.7+tile)**2);return P(center[0]+Math.cos(a)*k,center[1]+Math.sin(a)*k*.80)});
    for(let i=0;i<edges.length;i++)m.tri(mid,edges[i],edges[(i+1)%edges.length],"#6b342c",mat.cloth);
    let A=j[4],B0=j[5],a=P(redLerp(A[0],B0[0],.20),redLerp(A[1],B0[1],.20)),b=P(redLerp(A[0],B0[0],.65),redLerp(A[1],B0[1],.65));
    R(m,a,b,.055*shape.h,.042*shape.h,"#a89b81",mat.cloth,10,.48);
    for(let k=0;k<3;k++){let p=a.map((x,i)=>redLerp(x,b[i],.24+k*.2)),q=p.map((x,i)=>x+(b[i]-a[i])*.055);R(m,p,q,.059*shape.h,.055*shape.h,"#c0ad90",mat.cloth,9,.47)}
   }else{
    let a=P(redLerp(sh[0],neck[0],.22),sh[1]+.05),b=P(sh[0]+.18,sh[1]-.12);
    R(m,a,b,.020*shape.h,.012*shape.h,tile===1||tile===7?"#867968":"#765842",mat.metal,12);
    let c=P(sh[0]+.22,sh[1]-.16);R(m,b,c,.022*shape.h,.021*shape.h,"#574b38",mat.wood,9);
    let A=P(center[0]-.065,center[1]+.06),B0=P(center[0]+.075,center[1]+.14),C=P(center[0]+.05,center[1]+.21);m.tri(A,B0,C,"#74685b",mat.cloth);
   }
   m.opacity=1;m.tint=1;
  }
  // Model each armour piece with thickness, chamfered edges and a separate
  // raised fastening stud. Every surface is skinned to the same painted rig.
  function armourMesh(m,e,shape,tile,fade,points){
   e.gearTris=[];e.gearPins=[];
   if(!e.gear?.length)return;
   m.opacity=fade;m.tint=e.hit>0?1.13:1;
   let shove=0;const pt=shape.pt,front=(u,v,d)=>{let q=pt(u,v);q=[q[0]-Math.sin(camera.yaw)*d*shape.h,q[1],q[2]-Math.cos(camera.yaw)*d*shape.h];
    // Where articulated limbs cross each other, mount the protection just in
    // front of the foremost silhouette along the viewing ray. Same screen
    // anchor, no hidden fastener, no x/y jump as the character walks.
    if(shove){let z=project(q)?.z;if(z>shove+.15){let t=1-shove/z;q=[camera.x+(q[0]-camera.x)*t,camera.y+(q[1]-camera.y)*t,camera.z+(q[2]-camera.z)*t]}}
    return q;};
   function skinDepth(x,y){let depth=Infinity;for(let [a,b,c] of e.hitTriangles||[]){
     let x1=b.p.x-a.p.x,y1=b.p.y-a.p.y,x2=c.p.x-a.p.x,y2=c.p.y-a.p.y,det=x1*y2-x2*y1;
     if(Math.abs(det)<1e-6)continue;let dx=x-a.p.x,dy=y-a.p.y,u=(dx*y2-dy*x2)/det,v=(dy*x1-dx*y1)/det;if(u<0||v<0||u+v>1)continue;
     let aa=(1-u-v)/a.p.z,bb=u/b.p.z,cc=v/c.p.z,sum=aa+bb+cc,z=1/sum;if(z<depth&&redMask(tile,(aa*a.u+bb*b.u+cc*c.u)/sum,(aa*a.v+bb*b.v+cc*c.v)/sum))depth=z;
    }return depth}
   function tri(a,b,c,col,mat0,zone,em=0){m.tri(a,b,c,col,mat0,undefined,em);let A=project(a),B=project(b),C=project(c);if(A&&B&&C){e.gearTris.push({a:A,b:B,c:C,zone});points.push(A,B,C)}}
   for(let g of e.gear){if(g.broken)continue;let q=redGearAnchor(tile,g.slot),{u,v,w,h}=q,
       gear="gear:"+g.slot,pin="pin:"+g.slot,helmet=g.slot===0,vest=g.slot===1||g.slot===2,
       col=helmet?"#686f64":vest?"#484b3e":"#625b4d",rim=helmet?"#a19f84":"#89836d",thick=.055+(g.slot===0?.037:g.slot===7?.045:0);
    shove=0;let pinProj=project(front(u,v,thick+.046));if(pinProj){let nearest=skinDepth(pinProj.x,pinProj.y);shove=Math.max(0,pinProj.z-nearest+.075);}

    // Add a helmet crown and actual wrap-around vest straps behind the plates.
    // Capture their geometry as armour too, not as an invisible hitbox.
    function captureGeom(start){for(let i=start;i<m.a.length;i+=33){let a=project(m.a.slice(i,i+3)),b=project(m.a.slice(i+11,i+14)),c=project(m.a.slice(i+22,i+25));if(a&&b&&c){e.gearTris.push({a,b,c,zone:gear});points.push(a,b,c)}}}
    if(helmet){let old=m.transform,start=m.a.length,origin=front(u,v-.028,.012),yaw=shape.yaw;
      m.transform=t=>[origin[0]+t[0]*Math.cos(yaw)+t[2]*Math.sin(yaw),origin[1]+t[1],origin[2]-t[0]*Math.sin(yaw)+t[2]*Math.cos(yaw)];
      m.ell(0,0,0,shape.wide*w*.55,shape.h*h*.46,shape.h*.055,"#535e56",mat.iron,14);
      m.ell(0,-shape.h*h*.29,0,shape.wide*w*.59,shape.h*.018,shape.h*.061,"#858878",mat.iron,12);
      m.transform=old;captureGeom(start);
    }
    if(g.slot===1){let start=m.a.length,j=RED_JOINTS[tile];for(let k of [3,6]){let a=front(redLerp(j[k][0],j[1][0],.24),j[k][1],.042),b=front(u+(k===3?-1:1)*w*.31,v,.038);R(m,a,b,shape.h*.022,shape.h*.022,"#5c5d4d",mat.cloth,8,.55)}captureGeom(start)}
    let verts=helmet?[[-.33,-.5],[.33,-.5],[.50,-.28],[.48,.18],[.27,.32],[-.27,.32],[-.48,.18],[-.50,-.28]]:vest?[[-.36,-.5],[.36,-.5],[.48,-.30],[.50,.30],[.39,.5],[-.39,.5],[-.5,.30],[-.48,-.30]]:[[-.32,-.5],[.32,-.5],[.50,-.25],[.50,.28],[.30,.5],[-.30,.5],[-.5,.28],[-.5,-.25]];
    let back=verts.map(([x,y])=>front(u+x*w,v+y*h,.026)),edge=verts.map(([x,y])=>front(u+x*w,v+y*h,thick)),inner=verts.map(([x,y])=>front(u+x*w*.81,v+y*h*.81,thick+.019));
    let center=front(u,v,thick+.026);
    for(let j=0;j<8;j++){let k=(j+1)%8;
     tri(back[j],back[k],edge[k],rim,mat.iron,gear);tri(back[j],edge[k],edge[j],rim,mat.iron,gear);
     tri(edge[j],edge[k],inner[k],rim,mat.metal,gear);tri(edge[j],inner[k],inner[j],rim,mat.metal,gear);
     tri(center,inner[j],inner[k],col,vest?mat.cloth:mat.iron,gear,.07);
    }
    // A worn central fastener, lit in HARD only. Physical projection is used 
    // for both the highlighted pixels and the shooting target.
    let r=Math.min(w,h)*.185,pc=front(u,v,thick+.046),ring=Array.from({length:12},(_,k)=>front(u+Math.cos(k*Math.PI/6)*r,v+Math.sin(k*Math.PI/6)*r,thick+.043)),c=g.hard?"#f3cd38":"#a79d78";
    for(let j=0;j<ring.length;j++)tri(pc,ring[j],ring[(j+1)%ring.length],c,mat.light,g.hard?pin:gear,g.hard?.97:.16);
    let pp=project(pc),rr=project(ring[0]);if(g.hard&&pp&&rr)e.gearPins.push({x:pp.x,y:pp.y,z:pp.z,r:Math.max(4,Math.hypot(pp.x-rr.x,pp.y-rr.y)),zone:pin});
   }m.opacity=1;m.tint=1;
  }
  function shapeSprite(e,p){
   let tile=RED_SPRITES[e.id]??0,h=2.67*p.stretch,wide=h*.75*(ENEMY_LOOKS[e.id]?.width||1),yaw=camera.yaw+(RED_ANGLES[e.angle]||0)*(1-.58*Math.min(1,e.attack/.35)),
     rig=redJointPose(tile,e),fall=rig.fall,angle=fall*1.35,cs=Math.cos(angle),sn=Math.sin(angle);
   function pt(u,v){let [x,y,d]=redSkin(tile,rig,u,v),xx=(x-.5)*wide,yy=(1-y)*h;let nx=(xx*cs+yy*sn)*(e.angle>=2?-1:1),ny=yy*cs-xx*sn;
    return [p.x+nx*Math.cos(yaw)-d*h*Math.sin(yaw),Math.max(p.y+.012,p.y+ny),p.z-nx*Math.sin(yaw)-d*h*Math.cos(yaw)]}
   return {pt,tile,h,wide,yaw};
  }
  function spriteMesh(m,e,p){
   let shape=shapeSprite(e,p),{pt,tile}=shape,fade=e.dead?Math.max(0,1-e.fall/.52):e.def.behavior==="phase"&&Math.sin(e.age*4.8+e.seed)<-.45?.48:e.blink>0?.40:1;
   
   m.opacity=fade;m.tint=(e.hit>0?1.48:1)*(e.entry?.kind==="dark"&&!e.dead?.45+.55*redEmergence(e):1);let grid=[],points=[],triangles=[],X=RED_RIG_GRID_X,Y=RED_RIG_GRID_Y;
   for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){let u=i/X,v=j/Y,q=pt(u,v);grid.push({q,u,v,p:project(q)})}
   let dye=hex(e.cloth||"#b7b3a0"),mean=(dye[0]+dye[1]+dye[2])/3;
   function triangle(a,b,c){let start=m.a.length;m.tri(a.q,b.q,c.q,"#eee8d7",20+tile,[[a.u,a.v],[b.u,b.v],[c.u,c.v]],.06);
    // Recolour only the painted garment at each skinned vertex; preserve skin,
    // wounds, hair and the original luminance/painted material detail.
    for(let [i,v] of [a,b,c].entries()){let amt=redCloth(tile,v.u,v.v);for(let k=0;k<3;k++){let ix=start+i*11+3+k;m.a[ix]=Math.min(1,m.a[ix]*(1+amt*(dye[k]/mean-1)*1.55));}}
    if(a.p&&b.p&&c.p)triangles.push([a,b,c])}
   for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
     let a=grid[j*(X+1)+i],b=grid[j*(X+1)+i+1],c=grid[(j+1)*(X+1)+i+1],d=grid[(j+1)*(X+1)+i];
     // Keep the grid complete around the silhouette; omit wholly transparent cells.
     let coverage=false;for(let u of [a.u,(a.u+b.u)/2,b.u])for(let v of [a.v,(a.v+d.v)/2,d.v])if(redMask(tile,u,v))coverage=true;
     if(!coverage)continue;
     triangle(a,b,c);triangle(a,c,d);for(let q of [a,b,c,d])if(q.p)points.push(q.p)
   }
   m.opacity=1;m.tint=1;variantMesh(m,e,shape,tile,fade);e.hitTriangles=triangles;e.hitTile=tile;armourMesh(m,e,shape,tile,fade,points);
   if(points.length){let xs=points.map(q=>q.x),ys=points.map(q=>q.y);e.renderBox={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}
   else e.renderBox=null;
  }
  function enemyBox(e){
   if(e.entry&&e.age<(e.entry.kind==="door"?.30:e.entry.kind==="hatch"?.38:.08))return {x:-100,y:-100,w:1,h:1};
   if(e.renderBox&&(e.def.sprite===7||monsterReady))return e.renderBox;
   let p=pose(e),points=[],look=ENEMY_LOOKS[e.id]||{},height=(e.def.sprite===7?.87:2.75)*p.stretch,width=(e.def.sprite===7?2.35:1.44)*p.stretch*(look.width||1);
   for(let x of [-width/2,width/2])for(let y of [0,height]){let a=project([p.x+x*Math.cos(camera.yaw),p.y+y,p.z-x*Math.sin(camera.yaw)]);if(a)points.push(a)}
   if(!points.length)return {x:-100,y:-100,w:1,h:1};let xs=points.map(v=>v.x),ys=points.map(v=>v.y);return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}
  }
  function hitZone(e,x,y){
   if(e.def.sprite===7){if(!e.spiderTris?.length)return null;let best=null,depth=Infinity;
    for(let {a,b,c,zone} of e.spiderTris){let dx=x-a.x,dy=y-a.y,x1=b.x-a.x,y1=b.y-a.y,x2=c.x-a.x,y2=c.y-a.y,det=x1*y2-x2*y1;if(Math.abs(det)<1e-6)continue;let u=(dx*y2-dy*x2)/det,v=(dy*x1-dx*y1)/det;if(u<0||v<0||u+v>1)continue;let z=1/((1-u-v)/a.z+u/b.z+v/c.z);if(z<depth){depth=z;best=zone}}
    return best;
   }
   if(!e.hitTriangles?.length||!monsterReady)return undefined;
   let best=null,depth=Infinity;
   for(let {a,b,c,zone} of e.gearTris||[]){
    let slot=Number(zone.split(":")[1]);if(!e.gear?.some(q=>q.slot===slot&&!q.broken))continue;
    let dx=x-a.x,dy=y-a.y,x1=b.x-a.x,y1=b.y-a.y,x2=c.x-a.x,y2=c.y-a.y,det=x1*y2-x2*y1;if(Math.abs(det)<1e-6)continue;
    let u=(dx*y2-dy*x2)/det,v=(dy*x1-dx*y1)/det;if(u<0||v<0||u+v>1)continue;
    let z=1/((1-u-v)/a.z+u/b.z+v/c.z);if(z<depth){depth=z;best=zone}
   }
   for(let [a,b,c] of e.hitTriangles){
    let x1=b.p.x-a.p.x,y1=b.p.y-a.p.y,x2=c.p.x-a.p.x,y2=c.p.y-a.p.y,det=x1*y2-x2*y1;if(Math.abs(det)<.000001)continue;
    let dx=x-a.p.x,dy=y-a.p.y,u=(dx*y2-dy*x2)/det,v=(dy*x1-dx*y1)/det;if(u<0||v<0||u+v>1)continue;
    // Correct for projected perspective, then compare depth if articulated limbs overlap.
    let aa=(1-u-v)/a.p.z,bb=u/b.p.z,cc=v/c.p.z,sum=aa+bb+cc,z=1/sum;
    let tu=(aa*a.u+bb*b.u+cc*c.u)/sum,tv=(aa*a.v+bb*b.v+cc*c.v)/sum;
    if(z>=depth||!redMask(e.hitTile,tu,tv))continue;
    depth=z;best=redAnatomy(e.hitTile,tu,tv);
   }
   // A small, mobile-friendly tolerance applies only to a visible, unbroken
   // fastener; nearby skin cannot steal a hit from the yellow marker.
   for(let q of e.gearPins||[]){if(Math.hypot(x-q.x,y-q.y)<=q.r&&q.z<depth+.045&&e.gear?.some(g=>!g.broken&&"pin:"+g.slot===q.zone)){best=q.zone;depth=q.z}}
   return best;
  }
  function lootPose(loot){let ss=(camera.s??RED_STOPS[0])+3.0,r=ROOMS[current],sh=redProfile(current,ss,r),p=redWorld(current,ss,Math.max(-.85,Math.min(.85,loot.x*Math.min(aspect,.99)*5)),0);return {x:p[0],y:p[1],z:p[2]}}
  function lootBox(loot){let p=lootPose(loot),a=project([p.x-.36*Math.cos(camera.yaw),p.y+.03,p.z+.36*Math.sin(camera.yaw)]),b=project([p.x+.36*Math.cos(camera.yaw),p.y+.54,p.z-.36*Math.sin(camera.yaw)]);if(!a||!b)return null;return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.max(22,Math.abs(b.x-a.x)),h:Math.max(22,Math.abs(a.y-b.y))}}
  function weaponMesh(w,reload,fire,clock,flash,aim,hard){const m=new Mesh;let shift=Math.sin(clock*3)*.006,rx=Math.min(aspect,.95)*.27;let y=-.56-(reload>0?.27:0)-fire*.07,z=.94-fire*.10;let off=[rx+shift,y,z];m.transform=p=>add(p,off);let metal="#3d4b47",edge="#6b7971",skin="#a48f71",sleeve="#394b44";R(m,[.23,-.58,-.48],[.035,-.09,.10],.153,.10,sleeve,mat.cloth,6,.82);R(m,[.04,-.15,.06],[.015,.11,.13],.10,.080,skin,mat.stone,7,.7);
   if(hard&&w===1){B(m,0,.12,.10,.10,.14,.30,"#313f37",mat.metal);B(m,0,.19,.26,.26,.035,.06,"#85988f",mat.metal);m.tri([-.075,.20,.28],[.075,.20,.28],[.025,.20,.94],"#b8c8c0",mat.metal);m.tri([-.075,.20,.28],[.025,.20,.94],[0,.24,.48],"#768981",mat.metal);if(fire>0)m.transform=p=>add([p[0]+fire*.65,p[1]+fire*.38,p[2]],off)}
   else if(hard){B(m,0,.19,.26,.22,.18,.73,metal,mat.metal);B(m,0,.27,.34,.19,.085,.65,edge,mat.metal);B(m,0,-.04,.22,.14,.36,.14,"#35423d",mat.metal);B(m,0,.30,.58,.06,.04,.09,"#9fa89a",mat.metal);R(m,[0,.22,.62],[0,.22,.93],.056,.051,"#596660",mat.metal,7);B(m,0,.09,.03,.14,.26,.14,metal,mat.metal);R(m,[-.18,-.32,.04],[-.075,.03,.42],.10,.072,sleeve,mat.cloth,6);R(m,[-.075,.03,.42],[.06,.04,.43],.075,.06,skin,mat.stone,6)}
   else if(w===0){B(m,0,.19,.23,.18,.16,.61,metal,mat.metal);B(m,0,.23,.23,.19,.075,.64,edge,mat.metal);B(m,0,.06,-.01,.15,.28,.16,"#2c3933",mat.metal);B(m,0,.31,.50,.054,.039,.058,"#92988b",mat.metal);B(m,0,.24,.56,.063,.065,.04,"#192520",mat.metal);B(m,0,.306,-.065,.14,.036,.075,"#757f75",mat.metal);R(m,[-.07,-.03,.08],[-.06,.15,.18],.050,.046,skin,mat.stone,6,.75)}
   else{B(m,0,.10,.37,.23,.18,1.05,"#333e38",mat.metal);R(m,[0,.22,.05],[0,.22,1.10],.082,.073,edge,mat.metal,8);B(m,0,.095,.51,.28,.19,.32,"#665344",mat.wood);B(m,0,.275,1.04,.040,.035,.06,"#919b8b",mat.metal);R(m,[-.21,-.37,.05],[-.10,.04,.48],.11,.074,sleeve,mat.cloth,6);R(m,[-.10,.04,.48],[.08,.04,.50],.075,.06,skin,mat.stone,6)}
   if(flash>0&&!(hard&&w===1)){let zz=hard?1.02:w===0?.66:1.13;for(let k=0;k<7;k++){let ang=k*Math.PI*2/7;let p=[Math.cos(ang)*.18,.23+Math.sin(ang)*.16,zz+.04];m.tri([0,.23,zz+.29],p,[0,.23,zz],"#ffcf77",mat.light,undefined,1)}m.ell(0,.23,zz+.1,.10,.10,.15,"#fff1b8",mat.light,5,1)}m.transform=null;return m
  }
  function draw(id,g,rail,clock,oldId,flash,shake,aim,mode){
   if(gl.isContextLost())return false;let moving=g?.phase==="moving",t=moving?rail:1,enter=moving&&g.entryMove&&oldId!==id,first=enter&&t<.34;current=first?oldId:id;let p=ROOMS[current];
   let zz=first?Math.min(RED_LENGTH+1.2,(g.oldWalkS??RED_STOPS[0])+redEase(t/.34)*1.5):(g?moving?redTravel(g,t):(g.walkS??RED_STOPS[0]):RED_STOPS[0]),f=redRail(current,zz),pEntry=g?.entryMove&&g?.portal?.scene===current&&!first?PORTALS[current]:null;
   let impact=(g?.impact||0)*(g?.impactDir||1),sway=Math.sin(clock*6)*(moving&&mode==="play"?.045:.009)+impact*.29,pitch=-.045+(moving?Math.sin(clock*9)*.012:0);
   if(moving&&!g.entryMove&&["ladder","drop","stairs","ramp"].includes(g.transit)){let lift=Math.sin(Math.PI*redClamp((zz-26.5)/8.5));pitch+=(g.transit==="ladder"?(RED_LADDER_DOWN.has(current)?-.40:.40):g.transit==="drop"?-.42:RED_STAIRS_UP.has(current)?.19:-.23)*lift}
   let threat=g&&!moving&&g.enemies.find(e=>!e.dead&&e.entry&&e.age<1.4);let glance=threat?threat.entry.side*(threat.entry.kind==="door"?.19:.08)*Math.sin(Math.PI*redClamp(threat.age/1.4)):0;
   let pt=redWorld(current,zz,sway,1.57+Math.sin(clock*9)*(moving&&mode==="play"?.045:.006));
   camera={x:pt[0],y:pt[1],z:pt[2],s:zz,yaw:f.yaw+glance+impact*.14+Math.sin(clock*.55)*.009+(shake?Math.sin(clock*91)*shake*.0011:0),pitch:pitch+(shake?Math.cos(clock*83)*shake*.001:0)};
   let weather=weatherFor(current),mist=weather?.type==="mist"&&weather.exposure==="open",fog=mist?[.050,.088,.085]:p.out?[.032,.060,.066]:[.024,.037,.033],amb=p.out?.37:.34;if(pEntry?.place==="school"&&zz<6.35)amb=.32;let a=atmosphere(first?null:g?.incident);amb=amb*(.65+.35*a.power)+a.lightning*(weather?.exposure==="covered"?.42:1);
   gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);uniforms(camera,clock,flash*3,0,amb,fog,(mist?.042:0)+(moving&&g.transit==="steam"?Math.max(0,1-Math.abs(zz-42)/5)*.07:0),a.power);let shade=g&&!first?g.enemies.filter(e=>!e.dead).slice(0,2).map(pose):[];for(let i=0;i<2;i++){let p0=shade[i];gl.uniform3f(loc["shade"+i],p0?.x??0,p0?.y??-100,p0?.z??0)}let geo=staticRoom(current);setAttrs(geo.b);gl.drawArrays(gl.TRIANGLES,0,geo.n);
   if(PORTALS[current]){let panels=portalPanels(current,g?.portal?.scene===current?g.portal.open:1);setAttrs(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(panels.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,panels.a.length/11)}
   if(PROP_EVENTS[current]){let prop=g?.prop?.scene===current?g.prop:g?.previousProp?.scene===current?g.previousProp:null;let model=ambientProp(current,prop?.elapsed||0);if(model.a.length){setAttrs(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(model.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,model.a.length/11)}}
   if(weather?.type==="rain"){let rain=weatherMesh(current,clock);if(rain.a.length){setAttrs(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rain.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,rain.a.length/11)}}
   if(moving&&!first&&g.transit==="steam"&&Math.abs(zz-42)<7){let st=redSteam(current,clock);setAttrs(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(st.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,st.a.length/11)}
   if(g&&!first){let dyn=new Mesh;for(let e of g.enemies){if(moving||e.dead&&e.fall>=.52)continue;let point=pose(e);if(e.def.sprite===7)spiderMesh(dyn,e,point);else if(monsterReady)spriteMesh(dyn,e,point);else actor(dyn,e,point);e.box=enemyBox(e)}if(g.loot){let l=lootPose(g.loot);dyn.flat(l.x,l.y+.019,l.z,.50,.39,"#626348");B(dyn,l.x,l.y+.22,l.z,.68,.42,.58,"#a39659",mat.metal,.18);B(dyn,l.x,l.y+.44,l.z,.62,.08,.55,"#c7b480",mat.metal,.40);B(dyn,l.x,l.y+.24,l.z-.30,.08,.23,.025,"#e9d6a3",mat.light,.75);B(dyn,l.x,l.y+.24,l.z-.30,.25,.075,.025,"#e9d6a3",mat.light,.75)}
    if(dyn.a.length){setAttrs(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dyn.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,dyn.a.length/11)}
   }
   if(geo.gn){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);setAttrs(geo.g);gl.drawArrays(gl.TRIANGLES,0,geo.gn);gl.depthMask(true);gl.disable(gl.BLEND)}
   if(g&&!g.paintedGun){let wm=weaponMesh(g.weapon,g.reload,g.fire,clock,flash,aim,g.hard);gl.clear(gl.DEPTH_BUFFER_BIT);uniforms({x:0,y:0,z:0,yaw:0,pitch:0},clock,flash*3,1,.8,fog);setAttrs(gunBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(wm.a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,wm.a.length/11)}
   return true
  }
  return {resize,draw,enemyBox,hitZone,lootBox,project,roomMesh};
 }
 return {create,roomMesh,weatherMesh,portalPanels,ambientProp,Mesh,ROOMS};
})();
