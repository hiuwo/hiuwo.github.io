/* DEAD SHIFT RED — continuous rail topology, traversal and sparse ambush choreography. */
const RED_STOPS=[6.7,21.8,37.6,53.4],RED_LENGTH=67;
// Vertical circulation is explicit: public stairs, service ladder, basement access and a sloping outdoor channel.
const RED_STAIRS_UP=new Set([2,17,22,40,54]),RED_STAIRS_DOWN=new Set([42,50]);
const RED_LADDERS=new Set([44]),RED_DROPS=new Set([55]),RED_RAMPS=new Set([31]);
const redVertical=id=>RED_STAIRS_UP.has(id)||RED_STAIRS_DOWN.has(id)||RED_LADDERS.has(id)||RED_DROPS.has(id)||RED_RAMPS.has(id);
const redStair=id=>RED_STAIRS_UP.has(id)||RED_STAIRS_DOWN.has(id);
const RED_FLIGHT_START=27.6,RED_FLIGHT_END=33.0,RED_FLIGHT_STEPS=16;
const RED_STEAM=new Set([3,12,18,19,26,29,35,41,46,48,54,55]);
const RED_SCREAMS=new Set([0,1,5,6,7,9,10,11,23,24,27,28,32,33,34,37,38,39,43,45,49,52,53]);
const redClamp=(x)=>Math.max(0,Math.min(1,x)),redEase=x=>{x=redClamp(x);return x*x*(3-2*x)},redLerp=(a,b,t)=>a+(b-a)*t;
function redTransit(id,leg){
 if(leg===2&&redStair(id))return "stairs";
 if(leg===2&&RED_LADDERS.has(id))return "ladder";
 if(leg===2&&RED_RAMPS.has(id))return "ramp";
 if(leg===2&&RED_DROPS.has(id))return "drop";
 if(leg===3&&RED_STEAM.has(id))return "steam";
 if(leg===1&&RED_SCREAMS.has(id))return "scream";
 return leg===1?"corner":leg===3?"side":"corner";
}
// Geometry families: orthogonal institutional plans, winding paths, mixed
// campus architecture and narrow staggered service routes. All turns are authored
// between combat spaces, so neither the player nor the ambush spawns in a wall.
const RED_CURVED=new Set([6,8,15,30,31,47]);
const RED_ORTHO=new Set([0,1,3,5,9,10,11,12,13,14,18,20,21,24,27,28,29,32,33,34,35,36,37,41,43,48,49,51,54]);
const RED_WIDE=new Set([1,5,8,10,11,16,20,23,28,34,37,39,47]);
const RED_RAIL_CACHE=new Map(),RED_PLAN_CACHE=new Map();
function redPlan(id){
 if(RED_PLAN_CACHE.has(id))return RED_PLAN_CACHE.get(id);
 const d=id%2===0?1:-1,kind=RED_CURVED.has(id)?"winding":RED_ORTHO.has(id)?"orthogonal":id%3===0?"mixed":"staggered";
 let turn=(s,ang,length,sharp=false)=>({s,ang,length,sharp});
 let t;
 if(kind==="winding")t=[turn(15.4,d*.82,8.5),turn(31.2,-d*1.52,10.2),turn(47.4,d*1.12,10.6)];
 else if(kind==="orthogonal")t=[turn(16.0,d*Math.PI/2,0,true),turn(31.2,-d*Math.PI/2,0,true),turn(47.0,d*(id%4===0?0:Math.PI/2),0,true)];
 else if(kind==="mixed")t=[turn(16.1,d*Math.PI/2,0,true),turn(31.4,-d*1.09,6.8),turn(47.2,d*.62,4.2)];
 else t=[turn(15.7,d*.62,4.1),turn(31.0,-d*1.27,5.3),turn(46.8,d*.83,4.8)];
 // Height changes must not coincide with a hard wall corner.
 if(redVertical(id))t[1]=turn(35.0,-d*.65,3.2);
 t=t.filter(q=>q.ang!==0);let plan={kind,turns:t};RED_PLAN_CACHE.set(id,plan);return plan;
}
function redHeight(id,s){
 if(redStair(id))return (RED_STAIRS_UP.has(id)?2.72:-2.72)*redClamp((s-RED_FLIGHT_START)/(RED_FLIGHT_END-RED_FLIGHT_START));
 if(RED_LADDERS.has(id)||RED_DROPS.has(id))return (RED_LADDERS.has(id)?2.65:-2.65)*redEase((s-29.6)/1.6);
 if(RED_RAMPS.has(id))return -1.25*redEase((s-27.6)/7.0);return 0
}
function redHeading(id,s,forCamera=false){
 let a=0;for(let t of redPlan(id).turns){if(t.sharp){a+=t.ang*(forCamera?redEase((s-t.s+1.4)/2.8):s>=t.s?1:0)}
 else a+=t.ang*redEase((s-t.s+t.length/2)/t.length)}return a;
}
function redRail(id,s){
 let path=RED_RAIL_CACHE.get(id);if(!path){path=[];let x=0,z=-6,step=.05;
  for(let i=0;i<=Math.round((RED_LENGTH+14)/step);i++){let q=-6+i*step;path.push({x,z,y:redHeight(id,q),yaw:redHeading(id,q)});let a=redHeading(id,q+step*.5);x+=Math.sin(a)*step;z+=Math.cos(a)*step}
  RED_RAIL_CACHE.set(id,path)
 }
 let v=Math.max(0,Math.min(path.length-1,(s+6)*20)),i=Math.floor(v+1e-8),a=path[i],b=path[Math.min(path.length-1,i+1)],t=v-i;
 return {x:redLerp(a.x,b.x,t),y:redLerp(a.y,b.y,t),z:redLerp(a.z,b.z,t),yaw:redHeading(id,s,true),s};
}
function redProfile(id,s,r){
 let sh=roomShape(id,s<=31?s:5+(s-31)%26),plan=redPlan(id),out=RED_CURVED.has(id);
 let breadth=r.out?Math.min(r.w,out?8.5:5.9):Math.min(r.w,2.75+(id%5)*.35);
 const pocket=(c,w)=>Math.max(0,1-Math.abs(s-c)/w);
 let target=breadth*(.74+.24*sh.s)+(RED_WIDE.has(id)?3.0:1.1)*pocket(21.5,4.8)+(RED_WIDE.has(id)?3.6:1.65)*pocket(53.7,5.0);
 if(out)target+=1.8*pocket(37,8);
 if(redVertical(id)){let tunnel=RED_LADDERS.has(id)||RED_DROPS.has(id)?1.72:2.10;let b=redEase((s-25.3)/2.0)*(1-redEase((s-33.2)/2.1));target=redLerp(target,tunnel,b)}
 // Wider rooms and short narrow throats, not uniform tubes.
 for(let t of plan.turns)if(!t.sharp&&t.length<6.0)target*=1-.24*pocket(t.s,t.length*.62);
 let mix=PORTALS[id]?redEase((s-5.5)/4.1):1,w=redLerp(1,target/r.w,mix);
 return {w,h:Math.max(.89,sh.h),half:w*r.w/2};
}
function redWorld(id,s,x=0,y=0){
 let f=redRail(id,s),a=redHeading(id,s),px=f.x,pz=f.z;
 // Intersect offset wall segments at a right-angle joint. Adjacent geometry
 // meets at a miter rather than folding through the camera.
 for(let t of redPlan(id).turns)if(t.sharp){let before=redHeading(id,t.s-.001),after=before+t.ang,
   blend=Math.max(0,1-Math.abs(s-t.s)/2.8),miter=before+t.ang/2;
   if(blend>0){let nx=Math.cos(a),nz=-Math.sin(a),mx=Math.cos(miter)/Math.cos(t.ang/2),mz=-Math.sin(miter)/Math.cos(t.ang/2);px+=x*redLerp(nx,mx,blend);pz+=x*redLerp(nz,mz,blend);return [px,f.y+y,pz]}}
 return [px+Math.cos(a)*x,f.y+y,pz-Math.sin(a)*x];
}
// Shared architecture and enemy origin, one or two threats per stop.
function redSites(id,wave){
 let s=RED_STOPS[wave]+5.35,side=(id+wave)%2?1:-1;
 let open=RED_CURVED.has(id)&&[6,8,31,47].includes(id);if([0,15,30].includes(id))side=1;
 let k=open?"dark":((id+wave*3)%9===0&&wave>0?"hatch":(id+wave)%4===0?"dark":"door");
 return [{kind:k,s,side}, {kind:open?"dark":(k==="door"&&![0,15,30].includes(id)&&(id+wave)%3===0?"door":"dark"),s:s+.53,side:-side}];
}
function redSite(id,wave,index){return redSites(id,wave)[Math.min(1,index)]}
function redAllSites(id){return RED_STOPS.flatMap((_,w)=>redSites(id,w))}
function redEmergence(e){return redEase(redClamp(e.age/(e.entry?.kind==="hatch"?1.18:.86)))}
function redTravel(g,t){if(!g)return RED_STOPS[0];if(!g.entryMove){
 if(!g.leaving&&["ladder","drop","stairs","ramp"].includes(g.transit)){
  let a=g.transit==="ladder"||g.transit==="drop"?29.55:RED_FLIGHT_START,b=g.transit==="ladder"||g.transit==="drop"?31.25:g.transit==="ramp"?34.6:RED_FLIGHT_END,mid=g.transit==="drop"?.59:.78;
  if(t<.34)return redLerp(g.fromS,a,redEase(t/.34));
  if(t<mid)return redLerp(a,b,redEase((t-.34)/(mid-.34)));
  return redLerp(b,g.toS,redEase((t-mid)/(1-mid)));
 }
 return redLerp(g.fromS,g.toS,redEase(t));
}
 let u=g.sceneChanged?redClamp((t-.34)/.66):redClamp(t);
 if(g.portal){let start=PORTALS[g.room.scene].place==="school"?-.5:PORTALS[g.room.scene].type==="lift"?1.2:1,stop=PORTALS[g.room.scene].type==="lift"?2.05:1.68;
  return t<.52?redLerp(start,stop,redClamp((t-(g.sceneChanged?.34:0))/(g.sceneChanged?.18:.52))):t<.76?stop:redLerp(stop,RED_STOPS[0],redEase((t-.76)/.24));
 }
 return redLerp(1,RED_STOPS[0],redEase(u));
}
const RED_NEW=[
 ["corridorstalker","THE LONG TEACHER","monitor","reach","teacher",.153,3.5],
 ["doorlodger","THE DOORWAY LODGER","mimic","tilt","neighbour",.155,3.8],
 ["feralcamper","THE HUNGRY CAMPER","wolf","hunch","caretaker",.168,4.1],
 ["wardrunner","THE NIGHT ORDERLY","orderly","reach","patient",.165,4.2],
 ["paperface","THE PAPER-FACED CLERK","auditor","limp","clerk",.155,4.6],
 ["portraitshade","THE PORTRAIT SHADE","don","float","scholar",.165,4.7],
 ["cultureescaped","THE ESCAPED CULTURE","hybrid","hunch","host",.175,5.0]
];
const RED_SPRITES={teacher:0,monitor:1,headmaster:2,neighbour:3,mimic:3,aunt:3,caretaker:4,wolf:4,counsellor:4,patient:5,orderly:5,wraith:6,matron:6,clerk:7,auditor:7,manager:7,porter:8,scholar:8,don:8,professor:8,host:9,hybrid:11,construct:10,supervisor:11};
for(let [id,name,base,gait,weakBase,speed,hp] of RED_NEW){
 ENEMIES[id]={...ENEMIES[base],name,boss:false,fragile:false,speed,hp,damage:ENEMIES[base].damage+1,behavior:gait==="float"?"phase":gait==="hunch"?"charge":"jerk",weak:[ENEMIES[weakBase].weak[0]],size:1.07,points:350};
 ENEMY_LOOKS[id]={...ENEMY_LOOKS[base],gait,height:1.04,width:.91};RED_SPRITES[id]=RED_SPRITES[base];
}
for(const d of Object.values(ENEMIES)){if(d.boss){d.speed=Math.max(.075,d.speed*1.38);d.hp*=.90}else if(d.fragile){d.speed=.20}else{d.speed=Math.max(.102,d.speed*1.60);d.hp=Math.max(1.5,d.hp*.85)}}
function redWaves(room,chapter,stage,hard){
 let pool=room.enemies.filter(id=>!ENEMIES[id].boss),boss=room.enemies.find(id=>ENEMIES[id].boss),newId=RED_NEW[chapter][0];
 if(!pool.length)pool=[newId];let pickAt=i=>pool[i%pool.length],groups=[];
 // Four distinct, sparse encounters. The authority never arrives until the fourth stop.
 const counts=hard?[1,2,2,2]:[1,1,2,2];
 for(let w=0;w<4;w++){
  let list=[pickAt(w)];if(w>=1&&(w%2||stage>=2))list[0]=newId;
  if(counts[w]>1)list.push(pickAt(w+1));if(w===3&&boss)list=hard?[boss,pickAt(2)]:[boss];groups.push(list);
 }
 if(stage===0&&chapter===0)groups[0]=["teacher"];
 return groups;
}

const RED_SPRITE_ASPECT=[0.523, 0.619, 0.81, 0.631, 0.794, 0.707, 0.654, 0.796, 0.803, 0.615, 0.707, 0.892];
