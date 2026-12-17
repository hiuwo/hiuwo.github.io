/* DEAD SHIFT RED — continuous rail topology, traversal and sparse ambush choreography. */
const RED_STOPS=[6.7,21.8,37.6,53.4],RED_LENGTH=67;
const RED_LADDERS=new Set([2,17,22,40,44,54]);
const RED_DROPS=new Set([31,42,50,55]);
const RED_STEAM=new Set([3,12,18,19,26,29,35,41,46,48,54,55]);
const RED_SCREAMS=new Set([0,1,5,6,7,9,10,11,23,24,27,28,32,33,34,37,38,39,43,45,49,52,53]);
const redClamp=(x)=>Math.max(0,Math.min(1,x)),redEase=x=>{x=redClamp(x);return x*x*(3-2*x)},redLerp=(a,b,t)=>a+(b-a)*t;
function redTransit(id,leg){
 if(leg===2&&RED_LADDERS.has(id))return "ladder";
 if(leg===2&&RED_DROPS.has(id))return "drop";
 if(leg===3&&RED_STEAM.has(id))return "steam";
 if(leg===1&&RED_SCREAMS.has(id))return "scream";
 return leg===1?"corner":leg===3?"side":"corner";
}
const RED_RAIL_CACHE=new Map();
function redHeight(id,s){return (RED_LADDERS.has(id)?2.5:RED_DROPS.has(id)?-2.65:0)*redEase((s-28.4)/4.8)}
function redHeading(id,s){
 let d=(id%2===0?1:-1),a=(id%5===0?1.28:1.52)*d,b=(id%3===0?1.12:1.54)*-d,c=(id%4===0?1.15:1.50)*d;
 // Alternate directions to make a stepped, non-self-intersecting building route.
 return a*redEase((s-12.2)/6.4)+b*redEase((s-27.1)/6.5)+c*redEase((s-42.7)/6.2);
}
function redRail(id,s){
 let path=RED_RAIL_CACHE.get(id);if(!path){path=[];let x=0,z=-6,step=.1;
  for(let i=0;i<=Math.round((RED_LENGTH+14)/step);i++){let q=-6+i*step;path.push({x,z,y:redHeight(id,q),yaw:redHeading(id,q)});let a=redHeading(id,q+step*.5);x+=Math.sin(a)*step;z+=Math.cos(a)*step}
  RED_RAIL_CACHE.set(id,path)
 }
 let v=Math.max(0,Math.min(path.length-1,(s+6)*10)),i=Math.floor(v),a=path[i],b=path[Math.min(path.length-1,i+1)],t=v-i;
 return {x:redLerp(a.x,b.x,t),y:redLerp(a.y,b.y,t),z:redLerp(a.z,b.z,t),yaw:redHeading(id,s),s};
}
function redProfile(id,s,r){
 let sh=roomShape(id,s<=31?s:5+(s-31)%26);
 let breadth=r.out?Math.min(r.w,["forest","bus"].includes(r.kind)?7.6:5.6):Math.min(r.w,4.65+(id%4)*.23);
 const pocket=(c,w)=>Math.max(0,1-Math.abs(s-c)/w);
 // Occasional real wider rooms, separated by narrow connecting corridors.
 let target=breadth*(.76+.15*sh.s)+1.0*pocket(21.5,3.8)+1.5*pocket(53.7,4.8);
 let mix=PORTALS[id]?redEase((s-5.5)/4.1):1;
 return {w:redLerp(1,target/r.w,mix),h:Math.max(.88,sh.h),half:target/2};
}
function redWorld(id,s,x=0,y=0){let f=redRail(id,s);return [f.x+Math.cos(f.yaw)*x,f.y+y,f.z-Math.sin(f.yaw)*x]}
function redTravel(g,t){if(!g)return RED_STOPS[0];if(!g.entryMove)return redLerp(g.fromS,g.toS,redEase(t));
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
