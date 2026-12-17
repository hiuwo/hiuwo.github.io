/* DEAD SHIFT RED — continuous rail topology, traversal and sparse ambush choreography. */
const RED_STOPS=[6.7,21.8,37.6,53.4],RED_LENGTH=67;
// Vertical circulation is explicit: public stairs, service ladder, basement access and a sloping outdoor channel.
const RED_STAIRS_UP=new Set([2,17,22,54]),RED_STAIRS_DOWN=new Set([14,16,40,42,50]);
const RED_LADDERS=new Set([29,35,44]),RED_LADDER_DOWN=new Set([35]),RED_DROPS=new Set([23,26,55]),RED_RAMPS=new Set([31]);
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
 if(kind==="winding")t=[turn(14.2,d*(.65+id%4*.14),9.8),turn(30.7,-d*(1.25+id%3*.20),12.5),turn(46.4,d*(.71+id%5*.12),9.5)];
 else if(kind==="orthogonal"){let a=[.70,1,1.13,.88][id%4]*Math.PI/2,b=[1,.62,1.10,.87][(id+1)%4]*Math.PI/2;t=[turn(15.7,d*a,0,true),turn(31.3,-d*b,0,true),turn(46.8,d*(id%5===0?-.55:.9)*Math.PI/2,id%3===0?3.8:0,id%3!==0)]}
 else if(kind==="mixed")t=[turn(15.6,d*1.42,0,true),turn(31.4,-d*1.27,8.8),turn(47.2,d*.74,4.2)];
 else t=[turn(15.7,d*.62,4.1),turn(31.0,-d*1.27,5.3),turn(46.8,d*.83,4.8)];
 // Height changes must not coincide with a hard wall corner.
 if(redVertical(id))t[1]=turn(35.0,-d*.65,3.2);
 t=t.filter(q=>q.ang!==0);let plan={kind,turns:t};RED_PLAN_CACHE.set(id,plan);return plan;
}
function redHeight(id,s){
 if(redStair(id))return (RED_STAIRS_UP.has(id)?2.72:-2.72)*redClamp((s-RED_FLIGHT_START)/(RED_FLIGHT_END-RED_FLIGHT_START));
 if(RED_LADDERS.has(id)||RED_DROPS.has(id))return (RED_LADDERS.has(id)&&!RED_LADDER_DOWN.has(id)?2.65:-2.65)*redEase((s-29.6)/1.6);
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
 let breadth=r.out?Math.min(r.w,out?8.5:5.9):Math.min(r.w,r.kind==="market"?5.65:2.42+(id%5)*.39);
 const pocket=(c,w)=>Math.max(0,1-Math.abs(s-c)/w);
 let target=breadth*(.74+.24*sh.s)+(RED_WIDE.has(id)?3.0:1.1)*pocket(21.5,4.8)+(RED_WIDE.has(id)?3.6:1.65)*pocket(53.7,5.0);
 if(out)target+=1.8*pocket(37,8);
 if(redVertical(id)){let tunnel=RED_LADDERS.has(id)||RED_DROPS.has(id)?1.72:2.10;let b=redEase((s-25.3)/2.0)*(1-redEase((s-33.2)/2.1));target=redLerp(target,tunnel,b)}
 // Wider rooms and short narrow throats, not uniform tubes.
 for(let t of plan.turns)if(!t.sharp&&t.length<6.0)target*=1-.32*pocket(t.s,t.length*.62);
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
 let shaft=redVertical(id)&&s>24.8&&s<35.8;
 let k=open||shaft?"dark":((id+wave*3)%9===0&&wave>0?"hatch":(id+wave)%4===0?"dark":"door");
 // A bay on the inside of an imminent tight bend would cut across rail space.
 let turn=redPlan(id).turns.find(q=>Math.abs(q.s-s)<4.8&&Math.sign(q.ang)===side);if(turn&&!shaft&&k==="door")side=-side;
 return [{kind:k,s,side}, {kind:open||shaft?"dark":(k==="door"&&!turn&&![0,15,30].includes(id)&&(id+wave)%3===0?"door":"dark"),s:s+.53,side:-side}];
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
// Fixed visual family vulnerability: identical anatomy, including reskins/bosses,
// always rewards the same hit region regardless of health, wave or difficulty.
const RED_WEAK_BY_TILE=["head","leg","chest","arm","leg","chest","abdomen","arm","head","abdomen","arm","chest"];
function redWeak(id){return id==="spider"?["chest"]:[RED_WEAK_BY_TILE[RED_SPRITES[id]??0]]}
for(let id of Object.keys(ENEMIES))ENEMIES[id].weak=redWeak(id);
// Cross-chapter creatures share the same anatomical rule in every setting.
const RED_COMMON=["spider","wraith","host","construct"];
for(let id of RED_COMMON)ENEMIES[id].common=true;
ENEMIES.wraith.name="WANDERING WRAITH";ENEMIES.host.name="THE HOLLOW";
const RED_ANGLES=[-.56,-.25,.25,.56]; // four stable approaches, in radians
const RED_CLOTH_COLORS=["#c7b294","#849d9e","#a57d73","#8c9b71","#ada0bb","#bfa777","#728ba8","#b7b3a0"];
// Slots are anatomical, not screen-space. First plate always covers the weak region.
const RED_GEAR_SLOTS=[
 {name:"HELMET",region:"head",j:[0,0],t:0,w:.19,h:.143},
 {name:"VEST",region:"chest",j:[1,2],t:.34,w:.26,h:.17},
 {name:"BELLY PAD",region:"abdomen",j:[1,2],t:.79,w:.25,h:.125},
 {name:"LEFT FOREARM",region:"arm",j:[4,5],t:.44,w:.115,h:.12},
 {name:"RIGHT FOREARM",region:"arm",j:[7,8],t:.44,w:.115,h:.12},
 {name:"LEFT SHIN",region:"leg",j:[10,11],t:.32,w:.12,h:.16},
 {name:"RIGHT SHIN",region:"leg",j:[13,14],t:.32,w:.12,h:.16},
 {name:"SHOULDER PAD",region:"arm",j:[3,4],t:.26,w:.135,h:.105}
];
function redGearPlan(id,hard,chapter,stage,wave,rand=Math.random){
 if(ENEMIES[id].boss||ENEMIES[id].fragile||id==="spider"||stage===0&&wave===0)return [];
 if(rand()>(hard?.12+.019*chapter+.02*stage:.075+.020*chapter+.020*stage))return [];
 let weak=redWeak(id)[0],matching=RED_GEAR_SLOTS.map((q,i)=>q.region===weak?i:-1).filter(i=>i>=0);
 let first=matching[Math.floor(rand()*matching.length)],count=hard?Math.min(8,2+chapter):rand()<.74?1:2;
 let rest=RED_GEAR_SLOTS.map((q,i)=>i).filter(i=>i!==first);
 for(let i=rest.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 return [first,...rest].slice(0,count).map(i=>({slot:i,hp:hard?1:3,broken:false,hard}));
}
function redArmorBlocks(e,region){return !!e.gear?.some(g=>!g.broken&&RED_GEAR_SLOTS[g.slot].region===region)}

// Four main areas. Branches preserve their own architecture and route reward;
// the old double-detour loop is removed from the campaign.
const RED_BRANCH_COPY=[
 ["Take the school's narrower stairwell up to the staff floor.","Cross the outdoor school gate into the staff wing."],
 ["Ride the lift, then climb the short machinery access ladder.","Climb the estate stairs and exposed upper landing."],
 ["Cut through the dining hall and drop into its service cellar.","Follow the winding storm-water channel towards the shuttle."],
 ["Pass the nurses' station and examination bays.","Cross the patient ward and isolated bed bays."],
 ["Pass the archive gate and descend to basement records.","Cross the server room and climb down a service ladder."],
 ["Descend through the rare-book library stairwell.","Climb the old stone staircase to the professor's study."],
 ["Enter the security gate and drop through its maintenance hatch.","Descend the emergency stairwell to the lobby."]
];
CHAPTERS.forEach((c,i)=>c.branches.forEach((b,j)=>b.copy=RED_BRANCH_COPY[i][j]));
function redWaves(room,chapter,stage,hard){
 let pool=room.enemies.filter(id=>!ENEMIES[id].boss),boss=room.enemies.find(id=>ENEMIES[id].boss),newId=RED_NEW[chapter][0];if(!pool.length)pool=[newId];
 let unique=[...new Set(pool)],p=i=>unique[i%unique.length],groups=[];
 // Compact opening, unsettling interruption, sudden pair/swarm, then climactic ambush.
 if(stage===0){groups=[[p(0)],[p(0)],[newId,p(0)],[newId]]}
 else if(stage===1){groups=[[p(0)],[p(1),newId],[p(2),p(1)],[newId,p(0)]]}
 else if(stage===2){groups=[[p(0)],[newId],[p(1),newId,p(0)],[p(0),p(2)]]}
 else{groups=[[p(0)],[newId,p(1)],[p(1),p(2)],[boss||newId]]}
 if((chapter===2||chapter===6)&&stage!==0)groups[2]=["spider","spider",p(0)];
 if(hard){groups[1].push(p(0));if(stage>0)groups[3].push(p(1))}
 if(stage===0&&chapter===0)groups[0]=["teacher"];
 // In every chapter, later encounters may include roaming common species.
 // Replace a regular slot rather than inflate the pressure or replace a boss.
 for(let w=0;w<groups.length;w++){if(stage===0&&w===0)continue;
   let chance=.06+chapter*.027+stage*.04+w*.012+(hard?.035:0);
   if(Math.random()<chance){let eligible=groups[w].map((id,i)=>ENEMIES[id].boss?-1:i).filter(i=>i>=0);
    if(eligible.length)groups[w][eligible[Math.floor(Math.random()*eligible.length)]]=RED_COMMON[Math.floor(Math.random()*RED_COMMON.length)];}
 }
 return groups;
}
// Aspect ratios used by the WebGL-free compatibility renderer.
const RED_SPRITE_ASPECT=[0.523,0.619,0.81,0.631,0.794,0.707,0.654,0.796,0.803,0.615,0.707,0.892];
