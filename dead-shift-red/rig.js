/* RED articulated painted mesh. Joint positions are measured in each atlas cell.
   Every joint is parent-driven; vertices are skinned across neighbouring bones
   rather than sliced into disconnected body parts. */
const RED_JOINTS=[
 // head, neck, pelvis, left shoulder/elbow/wrist, right shoulder/elbow/wrist, left hip/knee/ankle, right hip/knee/ankle
 [[.69,.09],[.61,.20],[.54,.48],[.43,.21],[.28,.16],[.10,.105],[.77,.23],[.83,.36],[.80,.40],[.40,.49],[.24,.70],[.14,.92],[.66,.51],[.79,.70],[.70,.92]],
 [[.46,.085],[.48,.19],[.46,.47],[.32,.22],[.22,.33],[.10,.11],[.60,.24],[.72,.35],[.87,.19],[.38,.49],[.35,.73],[.30,.95],[.53,.49],[.54,.73],[.59,.95]],
 [[.51,.08],[.51,.18],[.51,.47],[.36,.21],[.21,.39],[.14,.51],[.66,.21],[.79,.40],[.86,.52],[.43,.48],[.32,.71],[.26,.94],[.59,.48],[.68,.72],[.76,.94]],
 [[.71,.15],[.60,.23],[.39,.49],[.34,.20],[.37,.35],[.51,.52],[.57,.23],[.76,.37],[.90,.39],[.34,.49],[.34,.73],[.26,.93],[.52,.49],[.56,.72],[.51,.94]],
 [[.65,.14],[.48,.22],[.45,.49],[.29,.22],[.15,.40],[.08,.60],[.60,.25],[.76,.34],[.88,.39],[.39,.50],[.29,.68],[.19,.95],[.54,.49],[.79,.67],[.59,.83]],
 [[.46,.11],[.49,.21],[.46,.50],[.31,.24],[.23,.27],[.10,.13],[.66,.25],[.76,.44],[.90,.59],[.37,.50],[.24,.71],[.17,.95],[.55,.50],[.70,.72],[.70,.89]],
 [[.49,.12],[.49,.24],[.48,.52],[.36,.24],[.22,.45],[.12,.71],[.62,.26],[.71,.47],[.80,.58],[.42,.53],[.42,.77],[.40,.95],[.53,.53],[.55,.78],[.55,.95]],
 [[.42,.09],[.49,.21],[.55,.43],[.35,.21],[.17,.31],[.08,.47],[.63,.23],[.80,.38],[.91,.58],[.46,.45],[.35,.68],[.27,.93],[.62,.45],[.65,.68],[.56,.93]],
 [[.46,.07],[.48,.18],[.45,.51],[.31,.20],[.19,.38],[.11,.10],[.63,.23],[.72,.43],[.89,.48],[.37,.52],[.32,.75],[.29,.95],[.54,.52],[.54,.75],[.62,.96]],
 [[.55,.07],[.52,.20],[.43,.48],[.37,.22],[.28,.44],[.15,.69],[.61,.23],[.72,.44],[.90,.64],[.37,.49],[.34,.69],[.29,.96],[.49,.49],[.57,.70],[.59,.95]],
 [[.54,.11],[.43,.22],[.45,.47],[.28,.22],[.16,.42],[.13,.62],[.60,.22],[.69,.42],[.87,.58],[.37,.48],[.25,.70],[.19,.95],[.55,.49],[.65,.72],[.69,.93]],
 [[.61,.10],[.55,.20],[.47,.46],[.31,.20],[.20,.42],[.09,.65],[.72,.23],[.77,.43],[.89,.66],[.38,.48],[.29,.73],[.26,.95],[.58,.49],[.61,.75],[.70,.95]]
];
const RED_BONES=[[2,1,'chest'],[1,0,'head'],[1,3,'chest'],[3,4,'arm'],[4,5,'arm'],[1,6,'chest'],[6,7,'arm'],[7,8,'arm'],[2,9,'leg'],[9,10,'leg'],[10,11,'leg'],[2,12,'leg'],[12,13,'leg'],[13,14,'leg']];
const RED_RIG_GRID_X=14,RED_RIG_GRID_Y=20,RED_RIG_CACHE=new Map();
function redRigWeights(tile,u,v){
 const key=tile+':'+u+':'+v;if(RED_RIG_CACHE.has(key))return RED_RIG_CACHE.get(key);
 let p=RED_JOINTS[tile],scores=RED_BONES.map(([a,b,zone],i)=>{
  let A=p[a],B=p[b],dx=(B[0]-A[0])*.75,dy=B[1]-A[1],xx=(u-A[0])*.75,yy=v-A[1],d2=dx*dx+dy*dy,t=redClamp((xx*dx+yy*dy)/(d2||1)),dist=Math.hypot(xx-t*dx,yy-t*dy);
  // Prefer trunk skin in the torso, narrow limbs elsewhere.
  return {i,d:dist/(zone==='chest'?1.26:1),t}
 }).sort((a,b)=>a.d-b.d).slice(0,3);
 let weights=scores.map(x=>1/Math.pow(.026+x.d,3.6)),sum=weights.reduce((a,b)=>a+b,0);
 let wt=scores.map((x,i)=>({i:x.i,w:weights[i]/sum}));RED_RIG_CACHE.set(key,wt);return wt;
}
function redJointPose(tile,e){
 let base=RED_JOINTS[tile],gait=ENEMY_LOOKS[e.id]?.gait||"tired",floating=gait==="float",
  rate=({march:7.6,shuffle:4,limp:5.1,rigid:3.1,float:2.6,reach:6.4,hunch:8.8,tilt:4.9,tired:5.8})[gait]||5.5,
  t=e.age*rate+e.seed,step=Math.sin(t),str=({shuffle:.40,rigid:.42,float:.08,limp:.64,march:1.12,hunch:1.18,reach:.72})[gait]||.87,
  hit=e.hit>0?Math.sin(Math.min(1,e.hit/.30)*Math.PI)*.14:0,
  attack=e.attack>0?Math.min(1,e.attack/.35):0,
  emerge=e.entry?.kind==="hatch"?1-redEmergence(e):0,
  fall=e.dead?redClamp(e.fall/.56):0;
 const q=base.map(([x,y])=>[x,y,0]);
 q[2]=[base[2][0]+Math.sin(t)*.025,base[2][1]+(floating?-.026-Math.sin(t)*.018:Math.abs(Math.cos(t))*.017)+emerge*.10,0];
 function child(a,b,angle=0,z=0,squash=1){let x=(base[b][0]-base[a][0])*.75,y=base[b][1]-base[a][1],c=Math.cos(angle),s=Math.sin(angle);q[b]=[q[a][0]+(x*c-y*s)/.75,q[a][1]+(x*s+y*c)*squash,q[a][2]+z];}
 let torso=step*.045+(gait==="tilt"?Math.sin(t*.5)*.13:0)+hit*(step>0?1:-1)-fall*.88;
 child(2,1,torso,attack*.10+emerge*.15,1-.13*emerge);
 child(1,0,torso+Math.sin(t*.71)*.12+fall*.24,.014*Math.cos(t));
 for(let side of [-1,1]){
  let i=side<0?3:6,hip=side<0?9:12,p=step*side,limp=gait==="limp"&&side===1?.33:1;
  child(1,i,torso+p*.045,.035*p);
  child(i,i+1,torso+p*.22*str+side*attack*.16,(-p*.08+attack*.16)*str,1);
  child(i+1,i+2,torso+p*.34*str+Math.sin(t+.8*side)*.14+side*attack*.25,(-p*.065+attack*.25)*str,1);
  child(2,hip,step*.018,0);
  child(hip,hip+1,p*.16*str*limp, p*.14*str*limp,1-.16*Math.max(0,p)*str-emerge*.25);
  child(hip+1,hip+2,-p*.24*str*limp,-p*.06*str*limp,1-.08*Math.max(0,p)*str-emerge*.18);
 }
 if(floating){for(let i=0;i<q.length;i++)q[i][1]-=.035+Math.sin(t)*.015}
 // Keep a walking figure grounded. Collapse on death around the feet.
 let ground=floating?0:Math.max(q[11][1]-base[11][1],q[14][1]-base[14][1]);for(let a of q)a[1]-=ground;
 return {base,q,fall};
}
function redSkin(tile,pose,u,v){
 let {base,q}=pose,x=0,y=0,z=0,wt=redRigWeights(tile,u,v);
 for(let {i,w} of wt){let [a,b]=RED_BONES[i],A=base[a],B=base[b],P=q[a],Q=q[b],
  dx=(B[0]-A[0])*.75,dy=B[1]-A[1],nx=(Q[0]-P[0])*.75,ny=Q[1]-P[1],d=Math.hypot(dx,dy)||.001,n=Math.hypot(nx,ny)||.001,cos=(dx*nx+dy*ny)/(d*n),sin=(dx*ny-dy*nx)/(d*n),xx=(u-A[0])*.75,yy=v-A[1],t=redClamp((xx*dx+yy*dy)/(d*d));
  x+=(P[0]+(xx*cos-yy*sin)/.75)*w;y+=(P[1]+xx*sin+yy*cos)*w;z+=redLerp(P[2],Q[2],t)*w;
 }
 return [x,y,z];
}

const RED_MASK64=["AAAAAAAAAAwA4AcAAB4C8D8AAJ4H+P8A4NgP+P8A8P8B+P8AsP8A+P8AwP///38A4P///38AcP7//38AMPD///8DEPD///8HAPD///8HAPD///8PAOD///8PAMD///8HAMD+//8HAAD+//8/AAD+//9/AAD+//8/AAD+//8fAAD+//8PAAD///8HAID///8HAMD///8HAMD///8HAOD//88DAKD//58AAID//x8AAID//z8AAID//z8AAID//z8AAMD//38AAOD///8AAOD///8BAOD///8DAOD/+/8DAOD/8f8HAOD/4f8HAOD/wP8PAPB/gP8fAPh/AP8/APx/AP8/AP5/AP4fAP4/APgfAP8/APgPgP8nAPgPwP8DAPgHwP8BAPwHgP8BAP4HwP8AAP4DwH8AAP4D4H8AAP4D4H8AAP4D4H8AAP8D4D8AgP8B8D8AgP8B8AMAgH8A+AEAwH8A+AEAwP8H/AEAwP8P/gEAAPAP/gEAAAAAAAAAAAAA", "AAAAAAAAAADgAQAAAADwAwAAAAD4AwAAMAD4BwAAWgD8BwAAagD+BwAAvgH+DwAAfAD+DwAAOAD+BwBYOID/BwBWOID/PwB0OMD/fwA/MMD/fwAecOD//wAO4PD//wAGwPH//wEHwPP9/4MDgP/8/8EBgD/4//EAAB/4338AAA743x8AAAD8nw8AAAD8HwMAAAD+PwAAAAD+PwAAAAD/fwAAAAD/fwAAAAD/fwAAAID/fwAAAID/fwAAAID/fwAAAMD/fwAAAMD//wAAAMD//wAAAOD//wAAAOD//wAAAOD//wAAAPD//wAAAPD//wAAAPD//wEAAPj//wEAAPj//wEAAPj//wEAAPz//wEAAPz//wEAAP7//wEAAP7//wMAAP///wMAAP///wMAAP7//wEAAPj//wEAAOj//wAAAMABHgAAAMABHAAAAMABHAAAAMABDAAAAMAADAAAAOAAHAAAAOAAHgAAAPABPgAAAPgB/gAAAPwA9AEAAAAAAAAA", "AAAAAAAAAACABwAAAADADwAAAADADwAAAADADwAAAADgDwAAAADADwAAAACABwAAAADADwAAAADwPwAAAAD+/wAAAAD//wMAAID//wMAAMD//wcAAMD//wcAAOD//w8AAPD//w8AAPj//x8AAP7//z8AAP7+/z8AAH/+/38AgH/+//8AwD////0AwA////sB4A////sD4If///MD4If//+MH4If//+cH8IH//8cH+IH//8cP/MH//8cP9sH//wc/doP//wd/Wgb//4N/2AD//8Nf2AD//8MekAD//wMaAAD//gMbAAD//gcAAID//gcAAID//AcAAID//AcAAIB//AcAAIB//AcAAIB//AcAAMB//AcAAMB//A8AAMA/+A8AAOA/+A8AAOA/+B8AAOAf+B8AAOAf8B8AAPAf8B8AAPAP8B8AAPAP4D8AAPAP4D8AAPAP4D8AAPgP4H8AAPgP4D8AAPgH4H8AAPwHwP0AAP4AAPwBAH8AAPwBAAAAAAAA", "AAAAAAAAAAAA8AEAAAAA/AcAAAAA/g8AAAAA/j8AAAAA/v8AAAD///8AAPj///8AAPz///8BAP7///8AAP////8AgP///38AwP///z8AwP///x8AwP///w8A4P///wcA8P//fwMA+P//PwAA/P//PwAA+P//PwAA/P//PwAA/P//PzAA/v////8A/v////8B/v////cH/v////Ef/v///DA//P//eTB+/P//MzBe/P//AyAa/P//AwAb/P//BwAJ/P//DwAA/P//DwAA/P//HwAA/P//HwAA+P//DwAA+P//DwAA+P//DwAA+P//DwAA/P//DwAA/P//HwAA/P//HwAA/P//HwAA/P//HwAA/P//HwAA/P//HwAA/P//HwAA/v//HwAA/v//HwAA/v//HwAA/v//PwAA/v//HwAA4P/5AwAAADzgAQAAAB7gAQAAAB7gAQAAAB/wAQAAAB/wAwAAgH/4DwAAgP/4PwAAwP/9fwAAgP8BfgAAAAAAAAAA", "AAAAAAAAAAAA+AEAAAAA+AcAAAAA/A8AAADg/x8AAADg/z8AAADw/38AAAD4/38AAAD8/38AAID//38AAOD//z8AAMD//z8AAOD//z8AAPD//w8AAP///w8AAP/9//8BgH/8//8DwB/8//s/wA/8n8F/4Af8D8Bv8Af+B8Bc4Af+B8Ac4AP/BwAU4IH/DwAU8ID/HwAAcMD/fwAAeID//wEAOID//wcAPID//wcAPID//w8AfAD+/x8A/AP+/z8A/Af4/38AfAT8+f8AfAD+8P8BfAB/YP4B/AA/APgB3oA/APADnoE/APADHsE/APwDFuAfAP4DNuAPAP8AJPAHgD8AAOAHgD8AAOADgB8AAOABwAcAAOABwAMAAPAA4AEAAHgA4AAAAHwA8AAAAHwA+AAAAD4A/AEAAH4A/AcAADwA4H8AAD4AAP8AAD4AAP4BAD4AAAAAAD8AAAAAgD8AAAAAwD8AAAAAwD8AAAAAwDcAAAAAABAAAAAAAAAAAAAA", "AAAAAAAAAAD8AAAAAAD+AQAAAAj/AwAAcBz/AwAA8Bz/AwAAwA3/AwAAgA//AwAAuA//HwAA/O///wEA7P///wEA4P///wMA8P///wcAsP///w8AGP7//x8AEP7//z8AAP7//38AAP7//z8AAP7//z8AAPz//z8AAPj//38AAPD/f/4AAMD/f/ABAMD/f+ADAOD/f+ADAPD/P8AHAPD/f4AHAPj/fwAHAPj//wAOAPz//wEOAPz//wEcAPj//wMcAPz//wMcAPz//wceAPz//wceAPz//w8/APj//x87APz//z95AP4//z94AP8f/j9YAP8P/n9oAP8P/H8kgP8H/H8AgP8H+D8AgP8D4D8AgP8B4D8AwP8B4B8AwP8A4B8AwP8A4B8A4H8A8B8A4H8A4B8A8H8AwB8A8H8AwAcA8D8A4AMA8CEA4A8A+AAA4B8A+AAA8P8A/AAA8P8B/AAAAHwA/gAAAAAA/gEAAAAA/gEAAAAA/gEAAAAAAAAAAAAA", "AAAAAAAAAADABwAAAADgDwAAAADwDwAAAADwDwAAAAD4HwAAAAD+HwAAAAD/HwAAAID/PwAAAID/fwAAAOD//wAAAOD/fwAAAPD//wAAAPj//wAAAPT//wAAAPD//wAAAPD//wEAAPj//wEAAPz//wEAAPz//wMAAP7//wMAAP7//wcAAP///wcAAP///w8AgP///x8AwP///x8AwP///z8A4P///38A4P////8AoP////8AoP////8BwP///3sBwP///3sC4P///3EA8L///yEA+K///wMA6I///wMA7Mf//wcA5Ef//wcA5sb//w8A4ob//x8AYoL//x8AYMD//38AMOD///8DMOD///8DEPD///8PCPj///8YCPj///MBAOT//+cHAPD//8MfAPj//4M/APz/vwM9AP73GwMgAP7zGwFAAPLzCQFAAPLzAQBAAHDyAQAAADDwAQAAADDwAwAAAAj4AwAAAAz4AwAAAAD4BwAAAACwBwAAAAAAAAAA", "AAAAAAAAAAA+AAAAAAA/AAAAAIB/AAAAAIB/AAAAAIB/AAAAAAD//wAAAAD+/wEAAPb//wcAwP///x8A4P////8A4P////8B4P////8D4P////4H8AP///wPcAD4//gPOAD4/8AfGAD4/4AfHADw/4AfHAD4/wAfPAD4/wAe/AD8fwAc3AD8/wAYnAH+/wA4HgD+/wA4HgD+/wA4FgD+/wBwJgD//wF4DAD//wE8CAD3/wE+AADx/wE/AADw/4M5AAD4/4NxAAD4+4NwAADw+wNwAADw+wNwAAD4+QdYAAD4+QdgAAD8+QcgAAD8+QcAAAD+8QMAAAD+8AMAAAD/8AMAAAB/8AEAAAB/+AEAAAB/8AEAAAB/8AEAAAB/8AEAAIA/8AAAAIA/8AAAAIAf+AAAAIAf+AAAAMAP/AAAAMAP/AAAAMAPfAAAAMAPPAAAAMAPOAAAAOABeAAAAOAB+AAAAPABAAAAAPgBAAAAAPgBAAAAAPgAAAAAAAAAAAAA", "AAAAAAAAAAD4AAAAAAD8AQAAAAH8AwAAIAH+AwAAoA3+AwAA4Ab8AwAAwAP4BwAAgB/gAwAAgAfgBwAAgAP4DwAAAAP+HwAAAAf+PwAAAA/+PwAAAA//PwAAgB//PwAAAJ//PwAAAP//fwAAAP/7fwAAAPz5fwABAPj5/wAzAPD4/wEfAGD4/w9/AAD4//8/AAD8//8jAAD8f/4AAAD+fzwAAAD+/zAAAAD//wAAAID//wAAAID//wEAAMD//wEAAOD//wEAAPj//wMAAPz//wMAAP7//wcAAP///wcAgP///wcA4P///w8A8P///w8A8P///x8A+P///x8A/P///z8A/v///z8A/v///38A+P///38AiP///38AjP////8AxP///0cAhP///wcAAP///wcAAP7//wcAAD7//wMAAJjfbwAAAIDfDwAAAIDfDwAAAMDfHwAAAMCPHwAAAMCPPwAAAOCD/wEAAOCD/wMAAPABAAAAAPABAAAAAAAAAAAA", "AAAAAAAAAAAAHwAAAACAPwAAAADAPwAAAADAPwAAAADAHwAAAADAHwAAAADADwAAAADwAwAAAAD8AQAAAMD/AwAAAOD/DwAAAOD/HwAAAOD/HwAAAOD/HwAAAPD/HwAAAPD/HwAAAHj/HQAAAHj+HQAAADj+HAAAABz+GQAAABz+OwAAAA7/PwAAAI//PwAAAI//fwAAgIf//wAAwMf/7wEAwMP/zwMAwMH/nwcA4IH/Hw8A4ID/Px4A4ID/PzwAcID/P3AAcIDvfuAAMIDvfuABOIDvfMABOADvfIADeADPeIAD+ADPeIAH+IFP+IAH+IMP8IAPeIYP8IAPeIYH8IAefMQH8MA+fOQD8GBqfuAD8ABrXuAD8IBJ0uAB8MBMkuEB8ABMEuEAcABEIuAAYAACAGAAYAAAAHAAYAAAAHAAcAAAAHAA8AAAAHgA8AAAAHgA8AAAAHwA8AEAAHwA8AcAAHwA8B8AAH4AAH8AAH4AAP4AAH4AAAAAAAAAAAAA", "AAAAAAAAAAABHwAAAMCHHwAAAGD8PwAAAPDfPwAAAPDfPwAAAPz/PwAAAP7/PwAAAP7/HwAAAPv/DwAAwP//HwAAwP//PwAAwP//PwAAgP//fwAAgP3/fwAAgP//fwAAgP//fwAAwP//fwAAwPv/fwAA8Pn/fwAA+Pn/OgAA7Pn/OgAA5Pz/fAAA4vz/+AAA8vz/8wEAcvz/5wEAcvj/5wMAcvj/hw8AcvD/Hx8AfPD/Hx8A/Pj/Pz4A+Pj/H/wAuPj/H/AAuPDvf+ABMPjff+AHMPzff+AfMPTP/+F/AOSH/8FbAPSH/sEXAPwH/IMTAPgH/IMRAPgH/AMAAPwH/AMAAPwD/AEAAP4B/gEAAP4B/gEAAP4B/AEAAP4B/AEAAP8B+AEAAB8A+AAAAB8AuAAAAA8A+AAAwA8AeAAAwA8AfAAAwA8AfAAAwA8AfAAA4A8A/AAA4B8A/AEA8B8A/gcA4A8A/h8A4A8A/j8A4A8AAAAA4A8AAAAAAAAAAAAA", "AAAAAAAAAAAAPAAAAAAAfgAAAAA8/wAAAID//wAAAOD//wAAAPD//wAAAP//PwAAAPn/fwAAAPz//wAAAP7//wEAAP///wMAgP7//wMAwP///wMAwP///wcA4P///wcA8P///wcA+P///wcA+N///wcA/N///wcA/Nv//w8A/M///z8A+O///z8A+Of//38A+OP//38A+PH/v/8A+PH/v/8A/PH///8A/vH/f/8B+vH/f/4B+vP/f+4D/vf//8ID/Pf//8AH/P///8EP/P7//8Ef/P7//8MffP7//2M8fv7//8d8fv7//8d8ev7//wdcOv///w9eOv///w9ePv///x8YPP///x8MLP///x8AqP///x8AiP///w8AiP///w8AiP///w8AyP//7w8AwP//7w8AgP//5w8AgP/j8w8AgP/A8Q8AgH9A4A8AgH8AwB8AgH8AwB8AgH8AwB8AgD8AwH8AwD8AwP8AwAcAAPwB4AcAAAAA4AcAAAAAAAAAAAAA"];
const RED_MASKS=RED_MASK64.map(x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)));
function redMask(tile,u,v){if(u<0||u>1||v<0||v>1)return false;let n=Math.min(47,Math.floor(u*48))+48*Math.min(63,Math.floor(v*64));return !!(RED_MASKS[tile][n>>3]&(1<<(n&7)));}
// Semantic anatomy is defined in the original painted silhouette, never in a
// changing screen bounding box. Barycentric inverse projection returns these
// same coordinates while limbs flex, whether the creature is near or distant.
function redAnatomy(tile,u,v){
 let p=RED_JOINTS[tile],a=p[0],n=p[1],pel=p[2];
 let headRadius=tile===3?.12:tile===4?.11:.095;
 if(Math.hypot((u-a[0])*.75,v-a[1])<headRadius&&v<n[1]+.005)return "head";
 let mid=(n[0]+pel[0])/2,t=redClamp((v-n[1])/(pel[1]-n[1])),center=redLerp(n[0],pel[0],t);
 let torsoWidth=redLerp(Math.abs(p[3][0]-p[6][0])*.47,Math.abs(p[9][0]-p[12][0])*.55,t)+.045;
 if(v>=n[1]-.015&&v<=pel[1]+.065&&Math.abs(u-center)<torsoWidth)return v>redLerp(n[1],pel[1],.57)?"abdomen":"chest";
 let best={d:1e9,zone:"chest"};
 for(let [i,j,zone] of RED_BONES){let A=p[i],B=p[j],dx=(B[0]-A[0])*.75,dy=B[1]-A[1],xx=(u-A[0])*.75,yy=v-A[1],q=redClamp((xx*dx+yy*dy)/(dx*dx+dy*dy||1)),d=Math.hypot(xx-q*dx,yy-q*dy);if(d<best.d)best={d,zone}}
 return best.zone;
}

// Material palette follows the original painting's clothing, not its skin.
function redCloth(tile,u,v){
 if([4,9,10].includes(tile))return 0; // bare creature / exposed shell
 let z=redAnatomy(tile,u,v),p=RED_JOINTS[tile];
 if(z==="head")return 0;
 if(z==="chest"||z==="abdomen")return 1;
 if(z==="leg")return v<(tile===1||tile===3||tile===6||tile===8?.87:.94)?1:0;
 if(z==="arm"){let side=u<p[1][0]?3:6,el=p[side+1];return v<el[1]-.018?1:tile===6||tile===8?.85:0}
 return 0;
}
function redGearAnchor(tile,slot){
 let q=RED_GEAR_SLOTS[slot],p=RED_JOINTS[tile],a=p[q.j[0]],b=p[q.j[1]],u=redLerp(a[0],b[0],q.t),v=redLerp(a[1],b[1],q.t);
 if(slot===0)v-=.022;
 if(slot===1||slot===2){let w=Math.min(q.w,Math.abs(p[3][0]-p[6][0])*.87);return {u,v,w:Math.max(.19,w),h:q.h}}
 return {u,v,w:q.w,h:q.h};
}
