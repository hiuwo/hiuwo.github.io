/* DEAD SHIFT 0.4: architectural profiles, route-specific rooms, encounters and puzzles.
   Corridor centreline, widths and elevations are applied to world geometry and rail camera. */
const ROOM_VARIANTS=[
 // id 27 onward. base refers to the original procedural prop kit; kind overrides it when needed.
 {base:21,name:"Faculty pigeonholes",kind:"faculty",w:7.6,h:3.1,wall:"#96846e",trim:"#5b6955",floor:"#817967"},
 {base:1,name:"Headmaster's office",kind:"headroom",w:10,h:3.35,wall:"#867d60",trim:"#6f5242",floor:"#655443"},
 {base:3,name:"Lift interior and machinery vestibule",kind:"liftcar",w:5.3,h:2.75,wall:"#a19b87",trim:"#535d55",floor:"#7a7666"},
 {base:22,name:"Estate balcony passage",kind:"balcony",w:5.2,h:3.0,wall:"#a09279",trim:"#6a7963",floor:"#8c8171",out:true},
 {base:6,name:"Storm-water channel",kind:"drain",w:8.5,h:6.0,wall:"#485346",trim:"#495f4a",floor:"#515e51",out:true},
 {base:23,name:"Camp reception",kind:"reception",w:9,h:3.2,wall:"#9d927a",trim:"#737c63",floor:"#817768"},
 {base:9,name:"Isolation passage",kind:"isolation",w:5.6,h:3.2,wall:"#a9b6a4",trim:"#658c83",floor:"#8da294"},
 {base:10,name:"Operating theatre",kind:"theatre",w:12,h:4.2,wall:"#a3b2ab",trim:"#6b8881",floor:"#8e9f90"},
 {base:13,name:"Server and copying room",kind:"server",w:7.0,h:3.0,wall:"#777f79",trim:"#586d66",floor:"#525a56"},
 {base:14,name:"Approval processing desks",kind:"processing",w:9.5,h:3.1,wall:"#aca292",trim:"#596962",floor:"#716a62"},
 {base:12,name:"Boardroom",kind:"boardroom",w:12,h:4.1,wall:"#777f77",trim:"#5a665d",floor:"#56564b"},
 {base:17,name:"Upper stone gallery",kind:"gallery",w:7.2,h:4.7,wall:"#a29a85",trim:"#735e49",floor:"#7d7665"},
 {base:16,name:"Professor's study",kind:"study",w:10,h:4.3,wall:"#80715a",trim:"#68513b",floor:"#5f5143"},
 {base:22,name:"Lab emergency stairwell",kind:"labstairs",w:5.9,h:4.7,wall:"#9eaca3",trim:"#577568",floor:"#73847a"},
 {base:26,name:"Decontamination airlock",kind:"airlock",w:5.5,h:3.0,wall:"#a3b6b0",trim:"#73948a",floor:"#82978e"},
 {base:2,name:"Sports equipment store",kind:"gymstore",w:7.0,h:3.0,wall:"#847f62",trim:"#7b6950",floor:"#777360"},
 {base:21,name:"Photocopy and textbook room",kind:"copyroom",w:6.4,h:2.9,wall:"#aba486",trim:"#69806c",floor:"#857f65"},
 {base:3,name:"Lift motor landing",kind:"motor",w:5.8,h:3.2,wall:"#89897a",trim:"#686f62",floor:"#74776c"},
 {base:22,name:"Laundry landing",kind:"laundry",w:6.2,h:3.3,wall:"#9c927d",trim:"#5e7565",floor:"#7a8273"},
 {base:23,name:"Camp kitchen",kind:"kitchen",w:9,h:3.1,wall:"#adac92",trim:"#7a7862",floor:"#91826e"},
 {base:6,name:"Covered picnic shelter",kind:"shelter",w:11,h:4.2,wall:"#71806c",trim:"#5b6e58",floor:"#647563",out:true},
 {base:11,name:"Medication storeroom",kind:"pharmacy",w:7.2,h:3.0,wall:"#a8b3a4",trim:"#629086",floor:"#899a86"},
 {base:10,name:"Patient bathroom wing",kind:"washroom",w:6.3,h:3.1,wall:"#aab4aa",trim:"#76948c",floor:"#8a9c92"},
 {base:14,name:"Basement filing cage",kind:"cage",w:7.5,h:2.8,wall:"#8f8776",trim:"#6b6b57",floor:"#666155"},
 {base:13,name:"Staff pantry",kind:"pantry",w:7.6,h:3.0,wall:"#a39e89",trim:"#73766c",floor:"#847a6b"},
 {base:16,name:"Rare-books vault",kind:"rarebooks",w:7.4,h:4.3,wall:"#87745b",trim:"#775d42",floor:"#675644"},
 {base:17,name:"Portrait corridor",kind:"portraits",w:6.9,h:4.2,wall:"#817358",trim:"#6a4d3b",floor:"#776752"},
 {base:26,name:"Ultra-low-temperature freezer bank",kind:"freezers",w:6.5,h:3.4,wall:"#9faeaa",trim:"#6c8781",floor:"#78918a"},
 {base:22,name:"Basement plant room",kind:"plant",w:7.1,h:3.5,wall:"#777e73",trim:"#52665a",floor:"#667368"}
];
// Each profile: an architectural silhouette, not a screen effect. Offset in metres, width multiplier,
// roof height multiplier. Profiles interpolate across the room, creating bends, tapered walls and bays.
const ROUTE_SHAPES=[
 {x:[0,-.5,-1.1,-.6,-.4,.1,.85,1.3],s:[.8,.73,.68,.78,.9,.75,.86,.72],h:[1,1,.9,.9,1,1,.88,1],limit:1.2,weather:"rain"},
 {x:[0,.7,.1,0,-.45,.5,.8,-.3],s:[.68,.8,1,.86,1.07,.92,.83,1],h:[1,.84,1,1,1,.82,1,1],limit:1.75},
 {x:[0,-1.5,-2.1,-1.5,-1.1,-.6,-1.5,-2.5],s:[.6,.64,.8,.67,.63,.84,.6,.72],h:[.82,.91,1.05,.88,.95,.92,1,1],limit:1.15},
 {x:[0,.65,1.3,1.1,.75,.4,1.25,1.8],s:[.75,.61,.93,.66,.77,.82,.65,.69],h:[1,.9,1,1,.88,1,.9,1],limit:1.25},
 {x:[0,-.9,-1.7,-1.3,-1.1,-.7,-1.8,-1.1],s:[.65,.66,.74,.8,.63,.78,.68,.9],h:[.9,.9,1.1,.94,1,.92,1,1],limit:1.25,weather:"drip"},
 {x:[0,.96,.5,-.5,-.1,.1,.8,1.6],s:[.55,.69,.9,.73,.82,.62,.84,.7],h:[.88,1,.92,1,.94,1,1,1],limit:1.3},
 {x:[0,-1.8,-2.5,-1.9,-1.2,-.65,.7,1.4],s:[.95,.88,.85,.8,1,.9,1.1,.95],h:[1,1,1,1,1,1,1,1],limit:1.9,weather:"mist"},
 {x:[0,.6,1.4,1.3,1,.65,.3,-.7],s:[.57,.68,.84,.66,.75,.8,.62,.77],h:[.94,1,.88,1,.95,.9,1,1],limit:1.3},
 {x:[0,-.4,-1.4,-.9,-.2,.9,.5,-.4],s:[1,1,.85,.8,.9,1,.85,1],h:[1,1,1,1,1,1,1,1],limit:2.1,weather:"rain"},
 {x:[0,-.85,-1.1,-.8,-.45,-.2,.7,1.4],s:[.64,.57,.73,.64,.69,.88,.63,.8],h:[.9,.95,1,.87,1,.9,1,1],limit:1.15},
 {x:[0,.6,1.4,1.2,.7,.1,-1,-.3],s:[.68,.86,.83,.8,.72,.9,.87,1],h:[.9,1,1,.92,1,.96,1,1],limit:1.55},
 {x:[0,-1,-1.7,-.8,-.6,-.3,1,1.9],s:[.65,.72,.91,.65,.9,.72,.7,.8],h:[.92,.85,1,1,.85,1,1,1],limit:1.3},
 {x:[0,1.3,1.8,1.4,.9,.7,-.5,-1.1],s:[.62,.55,.75,.61,.8,.7,.55,.7],h:[1,.88,1,.90,1,.84,1,1],limit:1.1},
 {x:[0,-1.2,-1.7,-.9,-.5,.1,-.4,-1.4],s:[.64,.74,.86,.7,.75,.95,.65,.8],h:[.85,1,1,.9,1,.86,.96,1],limit:1.45},
 {x:[0,.9,1.55,.95,.5,.25,1,1.8],s:[.6,.6,.83,.58,.73,.86,.59,.72],h:[.9,1,.94,.88,1,.93,.9,1],limit:1.25},
 {x:[0,-1.3,-1.9,-1.4,-.7,-.2,1.0,2.0],s:[.8,.72,.83,.77,.91,.78,.82,1],h:[1,1,.9,1,.98,.9,1,1],limit:1.45,weather:"rain"},
 {x:[0,1.1,1.7,.8,.3,-.2,-1.6,-2],s:[.65,.74,.93,.74,.88,.9,.78,1],h:[.85,1,1,.95,1,.85,1,1],limit:1.5},
 {x:[0,-1.4,-2.0,-1.1,-.6,-.25,1.1,2],s:[.65,.7,.88,.65,.75,.88,.71,.85],h:[.86,1,1,.93,1,1,.88,1],limit:1.35},
 {x:[0,.8,1.25,.85,.3,-.2,-.7,-1.2],s:[.55,.62,.88,.78,.68,.83,.76,.92],h:[.87,.94,1,1,.88,1,1,1],limit:1.15},
 {x:[0,-.9,-1.1,-.45,-.1,.2,1.1,1.8],s:[.67,.85,.95,.77,.88,.73,.85,1],h:[.9,1,.95,.9,1,.88,1,1],limit:1.35},
 {x:[0,.5,.1,-.1,.2,.3,.7,1.1],s:[.6,.85,1.05,1.1,1,.95,1.04,1],h:[.8,.9,1,1,1,.95,1,1],limit:1.85},
 {x:[0,.8,1.3,.8,.4,0,-.8,-1.8],s:[.65,.58,.76,.67,.79,.83,.66,.72],h:[.94,.9,1,.86,1,.93,1,1],limit:1.15},
 {x:[0,-1.4,-2.1,-1.65,-1.1,-.55,-1.4,-2.2],s:[.6,.65,.74,.6,.68,.83,.63,.75],h:[.85,1,.91,.92,1,1,.9,1],limit:1.05},
 {x:[0,.7,.1,-.5,-.3,.2,.8,1.4],s:[.65,.75,1,.8,.9,.86,.78,.88],h:[.86,.9,1,1,.92,.97,1,1],limit:1.5},
 {x:[0,-.7,-1.1,-.5,-.2,.3,.8,1.5],s:[.6,.7,.89,.73,.85,.69,.82,.84],h:[.9,1,.95,1,.88,1,1,1],limit:1.35},
 {x:[0,.9,1.5,1,.55,.1,-1,-1.7],s:[.6,.72,.8,.65,.73,.87,.68,.85],h:[.9,.95,1,.9,1,.94,1,1],limit:1.2},
 {x:[0,-.9,-1.6,-1.2,-.8,-.4,.6,1.6],s:[.62,.54,.72,.6,.68,.82,.59,.73],h:[.9,.84,1,.89,.93,1,.87,1],limit:1.0},
];
// Weather is an architectural property, not an atlas/profile inheritance.
const WEATHER_BY_SCENE={
 0:{type:"rain",exposure:"covered",side:-1},
 6:{type:"mist",exposure:"open"},
 8:{type:"rain",exposure:"open"},
 15:{type:"rain",exposure:"covered",side:-1},
 30:{type:"rain",exposure:"covered",side:-1},
 31:{type:"rain",exposure:"open"},
 47:{type:"rain",exposure:"covered",side:0}
};
function weatherFor(id){return WEATHER_BY_SCENE[id]||null}
// These entrances exist only on the matching, explicitly selected branch.
const PORTALS={
 21:{type:"gate",place:"school",z:4.6,width:2.35,height:2.5,tile:0,title:"STAFF ENTRANCE",copy:"The school gate unlocks."},
 29:{type:"lift",place:"estate",z:4.6,width:1.65,height:2.15,tile:2,title:"LIFT ARRIVED",copy:"The doors open onto the machinery landing."},
 14:{type:"gate",place:"office",z:4.6,width:2.4,height:2.48,tile:4,title:"RECORDS SECURITY",copy:"The archive grille slides open."},
 26:{type:"gate",place:"lab",z:4.6,width:2.2,height:2.48,tile:6,title:"SERVICE ACCESS",copy:"The service security gate unlocks."}
};
const SHAPE_Z=[-5,1,5,8,12,17,23,32];
function roomShape(id,z){
 let a=ROUTE_SHAPES[id]||ROUTE_SHAPES[(id*7+3)%ROUTE_SHAPES.length];
 let i=0;while(i<SHAPE_Z.length-2&&z>SHAPE_Z[i+1])i++;let t=Math.max(0,Math.min(1,(z-SHAPE_Z[i])/(SHAPE_Z[i+1]-SHAPE_Z[i])));
 let extra=id>=27?((id%3)-1)*.18:0;
 let shape={x:a.x[i]+(a.x[i+1]-a.x[i])*t+extra*Math.max(0,z-3)*.14,s:(a.s[i]+(a.s[i+1]-a.s[i])*t)*(id>=27?(.88+(id%4)*.035):1),h:a.h[i]+(a.h[i+1]-a.h[i])*t,limit:a.limit,weather:weatherFor(id)?.type||null};
 if(PORTALS[id]){let blend=Math.max(0,Math.min(1,(z-5.5)/5));shape.x*=blend;shape.s=1+(shape.s-1)*blend;shape.h=1+(shape.h-1)*blend}
 return shape;
}
function appendExpansion(){
 const old=SCENES.slice();for(let v of ROOM_VARIANTS){let a=old[v.base];SCENES.push([a[0],a[1],v.name])}
 SCENES[21][2]="Staff entrance and corridor";SCENES[29][2]="Lift car and machinery vestibule";SCENES[14][2]="Records security entrance";SCENES[26][2]="Service security entrance";
 const merge=[27,30,32,33,36,38,41],boss=[28,5,8,34,37,39,20],branchA=[2,29,23,11,14,16,26],branchB=[21,22,31,10,35,17,40],detours=[[42,43],[44,45],[46,47],[48,49],[50,51],[52,53],[54,55]];
 CHAPTERS.forEach((c,i)=>{
  c.merge={...c.merge,scene:merge[i],name:SCENES[merge[i]][2]};c.boss={...c.boss,scene:boss[i],name:SCENES[boss[i]][2]};
  c.branches.forEach((b,j)=>{b.scene=(j?branchB:branchA)[i];b.room=SCENES[b.scene][2];let d=detours[i][j];b.detour={scene:d,name:SCENES[d][2],enemies:[b.enemies[0],b.enemies[b.enemies.length-1]]};b.copy += " Then: "+b.detour.name+"."});
 });
 CHAPTERS[0].branches[1].name="Through the staff entrance gate";CHAPTERS[0].branches[1].copy="Cross the outdoor entrance to the staff annex, then search the textbook room.";
 CHAPTERS[1].branches[0].copy="Ride inside the old lift up to the machinery vestibule.";
 CHAPTERS[4].branches[0].name="Through the records security gate";CHAPTERS[4].branches[0].copy="Enter the secured archive and descend to the basement filing cage.";
 CHAPTERS[6].branches[0].name="Through the service security gate";CHAPTERS[6].branches[0].copy="Enter the restricted utility corridor and freezer bank.";CHAPTERS[2].branches[1].copy="Follow the exposed storm-water channel and picnic shelter.";CHAPTERS[4].branches[1].name="Through the server room";CHAPTERS[4].branches[1].copy="Follow the humming equipment through the staff pantry.";CHAPTERS[4].branches[1].risk="Shorter encounter · tight aisles";
 // Normal mode prioritises readability and reaction time. The spider is intentionally a fragile one-hit threat.
 for(let [id,d] of Object.entries(ENEMIES)){d.speed*=d.boss?.88:.72;if(id==="spider"){d.speed=.145;d.hp=1;d.fragile=true}else if(id==="wolf"){d.speed=.075;d.hp=5}if(d.behavior==="jerk")d.speed=Math.min(d.speed,.073)}
}
appendExpansion();
const ENEMY_LOOKS={
 teacher:{coat:"#b6ad93",pants:"#3a4c47",kind:"shirt",height:.94,width:.88,gait:"tired",accessory:"tie"},
 monitor:{coat:"#527a77",pants:"#364c49",height:1.05,width:.76,gait:"march",accessory:"cap",band:"#b8a766"},
 headmaster:{coat:"#443f39",pants:"#34332e",height:1.1,width:1.04,gait:"rigid",accessory:"spectacles",band:"#ad936f"},
 neighbour:{coat:"#a78a6b",pants:"#665f4f",height:.81,width:.91,gait:"shuffle",accessory:"basket"},
 mimic:{coat:"#776f9a",pants:"#5b5760",height:1.08,width:.73,gait:"tilt",accessory:"shawl"},
 aunt:{coat:"#8e4f45",pants:"#554b42",height:.88,width:1.19,gait:"reach",accessory:"apron",band:"#b8a388"},
 caretaker:{coat:"#6d7856",pants:"#4d5441",height:.88,width:1.13,gait:"limp",accessory:"cap",kind:"shirt",band:"#aa9160"},
 wolf:{coat:"#5f594a",height:.9,width:1.25,gait:"hunch",accessory:"claws"},
 spider:{height:1,width:1.15,gait:"skitter",coat:"#69523f"},
 counsellor:{coat:"#946b4f",height:1.03,width:1.11,gait:"reach",accessory:"hood"},
 patient:{coat:"#b4c4bd",height:.86,width:.83,gait:"limp",accessory:"bandage"},
 wraith:{coat:"#8f9ebd",height:1.12,width:.68,gait:"float",accessory:"veil"},
 orderly:{coat:"#658e9a",pants:"#507275",height:1.06,width:1.13,gait:"march",accessory:"mask"},
 matron:{coat:"#dbd6b9",height:1.02,width:1.15,gait:"rigid",accessory:"nurse",band:"#a75c52"},
 clerk:{coat:"#a49b81",pants:"#4d534d",kind:"shirt",height:.94,width:.86,gait:"tired",accessory:"papers"},
 auditor:{coat:"#65778a",height:1.09,width:1.15,gait:"rigid",accessory:"clipboard"},
 manager:{coat:"#514b63",pants:"#373b45",height:1.07,width:.83,gait:"tilt",accessory:"tie",band:"#9a7c67"},
 porter:{coat:"#5f7157",pants:"#475646",height:.81,width:1.08,gait:"shuffle",accessory:"cap",kind:"shirt",band:"#b6a26a"},
 don:{coat:"#4f405d",height:1.09,width:.88,gait:"float",accessory:"academic"},
 scholar:{coat:"#756e53",height:.92,width:.78,gait:"tired",accessory:"satchel",kind:"shirt"},
 professor:{coat:"#6c574a",pants:"#4d413b",height:1.08,width:.90,gait:"rigid",accessory:"spectacles",kind:"suit"},
 host:{coat:"#c6c8ad",pants:"#5c7976",height:.94,width:.79,gait:"limp",accessory:"mask"},
 hybrid:{coat:"#628e76",height:1.17,width:.96,gait:"hunch",accessory:"claws"},
 construct:{coat:"#738b97",height:.94,width:1.32,gait:"march",accessory:"helmet"},
 supervisor:{coat:"#38434a",height:1.13,width:.79,gait:"reach",accessory:"longcoat"}
};
// Atmospheric changes follow the architecture. They are not gameplay prompts or moving props.
// Anchored environmental objects: a parked trolley, a stack of loose sheets, a mounted curtain or beacon.
const PROP_EVENTS={
 42:{type:"trolley",z:10.7,side:1,duration:1.65,variant:"sports"},
 43:{type:"paper",z:10.7,side:-1,duration:2.05},
 46:{type:"trolley",z:10.7,side:-1,duration:1.65,variant:"kitchen"},
 48:{type:"trolley",z:10.7,side:1,duration:1.65,variant:"medical"},
 54:{type:"trolley",z:10.7,side:-1,duration:1.65,variant:"lab"},
 10:{type:"curtain",z:10.3,side:-1,duration:1.8},
 36:{type:"paper",z:10.7,side:-1,duration:2.05},
 52:{type:"paper",z:10.7,side:1,duration:2.05},
 55:{type:"alarm",z:10.7,side:1,duration:2.1}
};
const INCIDENTS={blackout:{duration:1.45},thunder:{duration:1.20}};
// Only roofed rooms with lighting can lose power; thunder requires an exposed rainy location.
const SCENE_EVENTS={0:"thunder",1:"blackout",3:"blackout",5:"blackout",7:"blackout",8:"thunder",9:"blackout",12:"blackout",15:"thunder",16:"blackout",18:"blackout",19:"blackout",22:"blackout",25:"blackout",28:"blackout",30:"thunder",31:"thunder",34:"blackout",35:"blackout",37:"blackout",39:"blackout",41:"blackout",44:"blackout",47:"thunder",50:"blackout"};
function incidentFor(id){
 let type=SCENE_EVENTS[id];
 return type==="thunder"&&weatherFor(id)?.type!=="rain"?null:type||null;
}
// A gentle, irregular loss and restoration of power, rather than a rapid strobe.
function atmosphere(ev){
 if(!ev?.fired||ev.elapsed<0||ev.elapsed>=ev.duration)return {power:1,lightning:0};
 let t=ev.elapsed/ev.duration;
 const dip=(c,w)=>Math.abs(t-c)<w?Math.pow(Math.cos((t-c)/w*Math.PI/2),2):0;
 return ev.type==="blackout"?{power:1-.71*dip(.35,.32)-.27*dip(.82,.15),lightning:0}:
 ev.type==="thunder"?{power:1,lightning:.27*dip(.19,.19)}:{power:1,lightning:0};
}
const HARD_PUZZLES=[
 [
 {title:"Library return code",clue:"Four books are labelled 17, 23, 31, 41. The next label is made by continuing the pattern of differences. What number opens the drawer?",options:["49","53","55","51"],correct:1,success:"The differences increase by two: +6, +8, +10, +12. 53 opens the drawer."},
 {title:"The three teachers",clue:"The key is in one of three drawers. A: 'The key is in B.' B: 'The key is not here.' C: 'The key is not in A.' Exactly one statement is true. Which drawer?",options:["A","B","C"],correct:0,success:"If A holds the key, only B's statement is true."}
 ],
 [
 {title:"The lift's missing floor",clue:"The lift goes up five floors, down two, up four, down three, and stops at floor 12. Where did it start?",options:["6/F","8/F","10/F","4/F"],correct:1,success:"The net movement is four floors. The original floor was 8."},
 {title:"Auntie's address",clue:"A two-digit flat number has digits adding to 11. Reversing the digits makes the number 27 larger. Which is the flat?",options:["38","47","56","74"],correct:1,success:"47 reversed is 74, which is 27 greater."}
 ],
 [
 {title:"The last shuttle",clue:"Three buses leave every 12, 18 and 30 minutes. All leave together at 18:00. When will all three leave together next?",options:["19:00","19:30","20:00","21:00"],correct:3,success:"Their lowest common multiple is 180 minutes: 21:00."},
 {title:"The forest compass",clue:"Face north. Turn right, then 135° left, then 90° right, then 45° right. Which direction are you facing?",options:["North","South-east","East","South"],correct:2,success:"90 − 135 + 90 + 45 = 90 degrees, east."}
 ],
 [
 {title:"The three wards",clue:"Beds 8, 12 and 16 belong to North, East and West wards, one each. The East bed number is twice the North bed number. West is not 8. Which bed is in West?",options:["08","12","16","Cannot know"],correct:1,success:"North is 8, East 16, leaving 12 for West."},
 {title:"The observation clock",clue:"A clock loses five minutes per hour. It was set correctly at noon and now shows 15:40. What is the actual time?",options:["15:45","15:55","16:00","16:20"],correct:2,success:"Four real hours advance the faulty clock by 220 minutes."}
 ],
 [
 {title:"Paperwork order",clue:"Five approvals A, B, C, D, E are needed. C must follow A immediately. D is before A. B is after C. E is before D. Which is the only legal order?",options:["E D A C B","D E A C B","E D A B C","A C D B E"],correct:0,success:"E precedes D, D precedes A, then C must immediately follow A."},
 {title:"The locked filing cabinet",clue:"The four-digit code is formed from 2, 4, 6, 8 once each. 8 is not first. 4 is immediately before 2. 6 is before 8. 2 is last. Which code?",options:["6842","8642","6428","4862"],correct:0,success:"4 and 2 occupy the last two positions; 6 must precede 8."}
 ],
 [
 {title:"The professor's riddle",clue:"I belong to you, but everyone else uses me more often than you do. I am written on the door to the professor's study. What am I?",options:["Your shadow","Your name","Your reflection","Your key"],correct:1,success:"Your name."},
 {title:"A sequence in the library",clue:"One book is missing: 1, 2, 6, 24, 120, ?. Each number is made by multiplying the previous term by the next integer.",options:["240","360","600","720"],correct:3,success:"120 × 6 = 720."}
 ],
 [
 {title:"The sample sequence",clue:"Four coded samples A, B, C, D are on one bench. B is immediately right of C. A is not at an end. D is left of A. Which order is possible?",options:["D A C B","C B D A","A D C B","D C A B"],correct:0,success:"D A C B obeys all three constraints."},
 {title:"The dark laboratory",clue:"Five switches are labelled 1–5. The access code is the sum of the primes among those labels, multiplied by the number of non-primes. Which code?",options:["10","15","20","25"],correct:2,success:"2 + 3 + 5 = 10; 1 and 4 are non-primes. 10 × 2 = 20."}
 ]
];
