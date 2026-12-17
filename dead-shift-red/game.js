"use strict";
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d",{alpha:true});
const worldCanvas=$("world3d");let world=null,worldActive=false;try{world=typeof WORLD3D!=="undefined"?WORLD3D.create(worldCanvas):null;worldActive=!!world}catch(e){console.warn("Using compatibility renderer.",e)}
if(!worldActive&&worldCanvas)worldCanvas.style.display="none";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],fmt=n=>String(n).padStart(2,"0");
let audio=null,sound=true,music=true,reviewMode=false,regionTaps=0;try{reviewMode=sessionStorage.getItem("deadshift-red-review")==="1"}catch{}
let progress={unlocked:1,best:{},notes:{},sound:true,music:true};try{Object.assign(progress,JSON.parse(localStorage.getItem("deadshift-red-progress-v1")||"{}"))}catch{}
progress.unlocked=clamp(Number(progress.unlocked)||1,1,7);progress.best=progress.best||{};progress.bestHard=progress.bestHard||{};progress.notesHard=progress.notesHard||{};
 // Migrate existing Hard records only from consecutively completed Hard chapters.
 // Preserve the previous Normal unlock and scores; never derive Hard access from them.
 if(!Number.isFinite(Number(progress.unlockedHard))||Number(progress.unlockedHard)<1){let n=1;while(n<7&&progress.bestHard[n-1])n++;progress.unlockedHard=n}
 progress.unlockedHard=clamp(Math.floor(Number(progress.unlockedHard)),1,7);progress.difficulty=progress.difficulty==="hard"?"hard":"normal";progress.notes=progress.notes||{};sound=progress.sound!==false;music=progress.music!==false;
function unlockedFor(hard=progress.difficulty==="hard"){return hard?progress.unlockedHard:progress.unlocked}
function availableChapters(){return reviewMode?7:unlockedFor()}
function notesFor(hard=progress.difficulty==="hard"){return hard?progress.notesHard:progress.notes}
function save(){progress.sound=sound;progress.music=music;try{localStorage.setItem("deadshift-red-progress-v1",JSON.stringify(progress))}catch{}}
const assets={},sideCache={};for(const name of ["places1","places2","places3","enemies","portals","redmonsters","redweapons"]){let img=new Image();img.src="assets/"+name+".webp?v=2";assets[name]=img}
let W=360,H=640,playW=W,clock=0,last=0,hudTime=0,aim=null,alive=true,mode="menu",game=null,scene=0,oldScene=0,rail=0,shake=0,flash=0,hurt=0,hitSign=null,particles=[],noticeId=0,toastId=0,dialogReturn=null,dialogMood="reading";
const NORMAL_WEAPONS=[{name:"SIDEARM",capacity:8,delay:.24,reload:1.22,damage:1.1},{name:"SHOTGUN",capacity:2,delay:.72,reload:1.75,damage:2.8}];
const HARD_WEAPONS=[{name:"SMG",capacity:20,delay:.14,reload:2.40,damage:.80},{name:"KNIFE",capacity:0,delay:.59,reload:0,damage:2.8,blade:true}];let WEAPONS=NORMAL_WEAPONS,holding=false;const bests=()=>progress.difficulty==="hard"?progress.bestHard:progress.best;
const roman=["I","II","III","IV","V","VI","VII"];
function size(){H=640;W=Math.round(H*canvas.clientWidth/Math.max(1,canvas.clientHeight));W=clamp(W,230,1800);playW=Math.min(W,H*.99);canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;if(worldActive)world.resize(W,H)}
window.addEventListener("resize",size);size();
function show(id,on=true){$(id).classList.toggle("hidden",!on)}
function toast(str){$("toast").textContent=str;show("toast");let id=++toastId;setTimeout(()=>{if(id===toastId)show("toast",false)},2100)}
function notice(str,sub="",ms=1500){$("screenNotice").innerHTML=str+(sub?"<small>"+sub+"</small>":"");show("screenNotice");let id=++noticeId;setTimeout(()=>{if(id===noticeId)show("screenNotice",false)},ms)}
function btn(label,fn,kind="secondary",sub=""){const b=document.createElement("button");b.className=kind;b.innerHTML=label+(sub?"<small>"+sub+"</small>":"");b.addEventListener("click",()=>{audioStart();fn()});return b}
function modal({kicker="",title="",body="",choices=[],foot=""},returnMode="menu"){
 clearFire();mode="dialog";dialogReturn=returnMode;dialogMood=kicker==="PAUSED"?"silent":"reading";const d=$("dialog");d.innerHTML=(kicker?'<p class="eyebrow">'+kicker+'</p>':"")+'<h2>'+title+'</h2>'+body;
 const list=document.createElement("div");list.className="choices";choices.forEach(c=>list.append(btn(...c)));d.append(list);if(foot){let p=document.createElement("p");p.className="subtle";p.textContent=foot;d.append(p)}
 show("modal");d.scrollTop=0;show("toast",false);show("screenNotice",false);
}
function closeModal(){show("modal",false);mode=dialogReturn||"menu"}
function refreshSettings(){$("soundBtn").textContent="SFX "+(sound?"ON":"OFF");$("musicBtn").textContent="MUSIC "+(music?"ON":"OFF")}
function difficulty(d){progress.difficulty=d;save();menu()}
function menu(){clearFire();game=null;mode="menu";scene=CHAPTERS[unlockedFor()-1].start;rail=1;show("menu");show("modal",false);show("hud",false);show("controls",false);show("toast",false);show("screenNotice",false);particles=[];aim=null;let c=CHAPTERS[unlockedFor()-1];$("continueNum").textContent="CHAPTER "+roman[unlockedFor()-1];$("continueName").textContent=c.name;$("continueQuote").textContent=c.voice.split(". ")[0]+".";$("unlockedCount").textContent=availableChapters()+" UNLOCKED";$("continueBtn").textContent=bests()[unlockedFor()-1]?"REPLAY CHAPTER":unlockedFor()>1?"CONTINUE STORY":"BEGIN CHAPTER";$("normalBtn").classList.toggle("selected",progress.difficulty==="normal");$("hardBtn").classList.toggle("selected",progress.difficulty==="hard");$("difficultyNote").textContent=progress.difficulty==="hard"?"Separate campaign · scarce ammo · SMG & knife":"Sidearm · shotgun · standard puzzles";refreshSettings()}
function selectChapters(){modal({kicker:"MEMORY INDEX · "+progress.difficulty.toUpperCase(),title:"Where was I?",body:"<p>Clear each chapter in the selected difficulty to unlock the next. Normal and Hard have independent progress and scores.</p>",choices:[],foot:reviewMode?"Temporary chapter access — this tab only. Locked-chapter test runs do not change your saved unlocks.":"Progress and field notes are saved on this browser."},"menu");let list=$("dialog").querySelector(".choices");CHAPTERS.forEach((c,i)=>{let atlas="chapter-red",tile=i,locked=i>=availableChapters();let b=btn('<span class="chapter-art" style="background-image:url(assets/'+atlas+'.webp?v=8);background-position:'+(tile%3*50)+'% '+(Math.floor(tile/3)*50)+'%"></span><span class="chapter-copy"><span>'+roman[i]+' · '+c.name+'</span><small>'+(bests()[i]?"Best: "+bests()[i].score+" · "+bests()[i].rank:locked?"Locked memory":c.task)+'</small></span><span class="chapter-lock">'+(locked?"LOCKED":"OPEN")+"</span>",()=>startChapter(i),"chapter-row");b.disabled=locked;list.append(b)});list.append(btn("FIELD NOTES",fieldNotes),btn("BACK",()=>{closeModal();menu()}))}
function fieldNotes(){let notes=Object.entries(notesFor()).map(([id,a])=>[id,a.filter(z=>redWeak(id).includes(z))]).filter(([id,a])=>a.length),body=notes.length?notes.map(([id,regions])=>'<div class="help-row"><b>'+ENEMIES[id]?.name+'</b> · '+(ENEMIES[id]?.common?'COMMON · ':'')+regions.join(", ").toUpperCase()+'</div>').join(""):"<p>No weaknesses discovered yet. Experiment with where you shoot.</p>";modal({kicker:"OBSERVATIONS · "+progress.difficulty.toUpperCase(),title:"Field notes",body,choices:[["BACK",selectChapters]]},"menu")}
function help(){modal({kicker:"SURVIVAL GUIDE",title:"Keep moving",body:'<p>The world moves on its own. When an enemy appears, you stop. Clear each ambush, then walk around the next corner. Four areas per chapter, with short ambushes and a different route on each replay.</p><div class="help-row"><b>Shoot:</b> tap or click directly on threats. Each creature has a stable anatomical weakness, shared by its visual variants. Experiment and consult your field notes. Common enemies (Threadwalker, Wandering Wraith, Hollow and Construct) may appear in any chapter.</div><div class="help-row"><b>Protective gear:</b> Normal: use the shotgun to break helmets, vests and pads; pistol rounds can chip them away. Hard: shoot each yellow fastener to remove its plate. A protected weak point is blocked until its covering plates are removed.</div><div class="help-row"><b>Reload:</b> R or the reload button. Time it between attacks. Normal: sidearm (1), shotgun (2). Hard: hold to fire the 20-round SMG (1); knife (2) works at very close range. No emergency ammo in Hard. Solve the route puzzle to fit an SMG upgrade; faster answers give a stronger upgrade.</div><div class="help-row"><b>Heal:</b> H or medkit when injured. Tap yellow glowing supply bags before moving on. Explore branches for resources. An incorrect puzzle answer attracts enemies.</div><div class="help-row"><b>Pause:</b> Esc or Ⅱ. Portrait is recommended, but landscape and mouse play work.</div>',choices:[["BACK",()=>{closeModal();menu()}]]},"menu")}
function startChapter(i){
 if(i>=availableChapters())return;audioStart();let c=CHAPTERS[i],hard=progress.difficulty==="hard";WEAPONS=(hard?HARD_WEAPONS:NORMAL_WEAPONS).map(w=>({...w}));holding=false;game={chapter:i,c,hard,quick:0,quickUsed:0,upgrade:null,variantCounts:{},angleCounts:{},branchLeg:0,puzzleSeconds:0,qa:reviewMode&&i>=unlockedFor(hard),testNotes:{},stage:0,room:null,hp:100,weapon:0,mag:hard?[20,0]:[8,2],reserve:hard?[132+i*14,0]:[94+i*12,14+i*2],med:hard?2:3,score:0,combo:0,bestCombo:0,shots:0,hits:0,kills:0,elapsed:0,branch:null,puzzleOK:null,extra:false,enemies:[],queue:[],timer:0,spawnTimer:0,fire:0,reload:0,invuln:0,loot:null,weakCall:0,emergency:0};scene=c.start;oldScene=scene;rail=1;
 show("menu",false);show("hud");show("controls");refreshHUD();modal({kicker:"CHAPTER "+roman[i]+" · "+(hard?"HARD":"NORMAL"),title:c.name,body:'<p class="story">'+c.voice+'</p><p class="objective">'+c.echo+'</p><p><b>Objective:</b> '+c.task+'</p>',choices:[["STEP INSIDE",()=>{closeModal();advance(c.rooms[0],0)},"primary"],["RETURN TO LIBRARY",menu]]},"play")
}
let mapCache=null;
function drawRouteMap(){
 let g=game,c=$("routeMap");if(!g?.room||!c)return;
 let id=g.room.scene,mc=c.getContext("2d"),w=c.width,h=c.height;
 if(!mapCache||mapCache.id!==id){
  let path=Array.from({length:135},(_,i)=>redRail(id,i*.5)),xs=path.map(p=>p.x),ys=path.map(p=>p.z),rot=Math.max(...ys)-Math.min(...ys)>Math.max(...xs)-Math.min(...xs),coord=p=>rot?[p.z,-p.x]:[p.x,p.z],coords=path.map(coord),minX=Math.min(...coords.map(p=>p[0])),minY=Math.min(...coords.map(p=>p[1])),maxX=Math.max(...coords.map(p=>p[0])),maxY=Math.max(...coords.map(p=>p[1])),scale=Math.min((w-22)/(maxX-minX+2),(h-15)/(maxY-minY+2));
  const xy=p=>{let [a,b]=coord(p);return [w/2+(a-(minX+maxX)/2)*scale,h/2-(b-(minY+maxY)/2)*scale]};mapCache={id,path,xy}
 }
 let {path,xy}=mapCache,s=g.walkS??0;
 mc.clearRect(0,0,w,h);mc.fillStyle="#141a15df";mc.fillRect(0,0,w,h);mc.strokeStyle="#988d7077";mc.lineWidth=1;mc.strokeRect(.5,.5,w-1,h-1);
 mc.lineCap="round";mc.lineJoin="round";function trail(list,col,width){mc.strokeStyle=col;mc.lineWidth=width;mc.beginPath();list.forEach((p,i)=>{let [x,y]=xy(p);i?mc.lineTo(x,y):mc.moveTo(x,y)});mc.stroke()}
 trail(path,"#747d6260",9);trail(path,"#b4b099bb",2.4);trail(path.filter(p=>p.s<=s),"#b8c09a",3);
 for(let j=0;j<4;j++){let p=redRail(id,RED_STOPS[j]),[x,y]=xy(p);mc.beginPath();mc.arc(x,y,j===g.wave?3.4:2.5,0,Math.PI*2);mc.fillStyle=j<g.wave?"#aebd8e":j===g.wave?"#c45c49":"#5b6653";mc.fill()}
 if(redVertical(id)){let [vx,vy]=xy(redRail(id,30.25));mc.fillStyle="#d5b37d";mc.font="bold 13px Georgia";mc.fillText(RED_STAIRS_UP.has(id)||RED_LADDERS.has(id)&&!RED_LADDER_DOWN.has(id)?"↑":"↓",vx-3,vy-6)}
 let [x,y]=xy(redRail(id,s));mc.beginPath();mc.arc(x,y,3.2,0,Math.PI*2);mc.fillStyle="#e6dfbd";mc.fill();mc.strokeStyle="#7e583e";mc.lineWidth=1;mc.stroke();
}
function refreshHUD(){if(!game)return;drawRouteMap();let g=game,w=WEAPONS[g.weapon];$("chapterNum").textContent="CHAPTER "+roman[g.chapter]+" · "+(g.hard?"HARD":"NORMAL");$("chapterName").textContent=g.c.short;$("roomName").textContent=g.room?.name||"Arrival";$("objective").textContent=g.c.task;$("score").textContent=String(g.score).padStart(6,"0");$("combo").textContent="COMBO ×"+g.combo;$("health").textContent=Math.ceil(g.hp)+"%";$("healthBar").style.width=g.hp+"%";$("healthBar").style.background=g.hp<30?"#dc725c":"#acc2a8";$("health").classList.toggle("danger",g.hp<30);$("weaponName").textContent=w.name+(g.hard&&g.weapon===0&&g.upgrade?" · "+g.upgrade.label:"");$("ammo").innerHTML=w.blade?"∞ <small>MELEE</small>":fmt(g.mag[g.weapon])+' <small>/ '+fmt(g.reserve[g.weapon])+"</small>";$("medCount").textContent=g.med;$("nextWeapon").textContent=WEAPONS[1-g.weapon].name;$("healBtn").disabled=g.med<=0||g.hp>=100;$("reloadBtn").disabled=w.blade||g.reload>0||g.mag[g.weapon]>=w.capacity||!g.reserve[g.weapon];$("reloadTime").textContent=g.reload>0?g.reload.toFixed(1)+"s":"R";$("quickCount").textContent=g.quick;show("quickBtn",false);$("quickBtn").disabled=!g.quick||w.blade||g.reload>0||g.mag[0]>=w.capacity||!g.reserve[0];let step=g.stage;$("mapbar").innerHTML=Array.from({length:4},(_,k)=>'<span class="'+(k<step?"done":k===step?"current":k===2?"branch":"")+'"></span>').join("");let boss=g.enemies.find(e=>e.def.boss&&!e.dead);show("bossBar",!!boss);if(boss){$("bossLabel").textContent=boss.def.name+" · "+(boss.hp>boss.max*.5?"I":boss.hp>boss.max*.25?"II":"III");$("bossFill").style.width=100*boss.hp/boss.max+"%"}}
function advance(room,stage){
 let g=game;g.oldWalkS=g.walkS??RED_STOPS[0];oldScene=scene;scene=room.scene;rail=0;g.room=room;g.stage=stage;g.enemies=[];g.wave=0;g.waveSpawn=0;g.waves=redWaves(room,g.chapter,stage,g.hard);if(stage===3&&g.extra)g.waves[1].push(room.enemies.find(id=>!ENEMIES[id].boss)||room.enemies[0]);g.queue=[...g.waves[0]];g.leaving=false;g.entryMove=true;g.sceneChanged=oldScene!==scene;g.walkS=1;g.fromS=1;g.toS=RED_STOPS[0];g.transit=null;g.transitFired=false;g.impact=0;g.phase="moving";g.timer=0;clearFire();let type=incidentFor(scene);g.previousProp=g.prop;g.prop=PROP_EVENTS[scene]?{scene,elapsed:0,fired:false}:null;g.portal=stage===2&&g.branchLeg===0&&PORTALS[scene]?{scene,open:0,started:false}:null;g.incident=!g.portal&&type&&(stage===1||stage===3||stage===2||type==="thunder")?{type,elapsed:0,fired:false,duration:INCIDENTS[type].duration}:null;g.moveDuration=g.portal?(PORTALS[scene].type==="lift"?6.2:5.5):3.0;g.spawnTimer=0;g.loot=null;g.invuln=0;mode="play";show("modal",false);notice(room.name.toUpperCase(),"MOVING",1000);refreshHUD()
}
function chooseRoute(){let g=game;modal({kicker:"JUNCTION · CHOOSE YOUR ROUTE",title:"Which way?",body:"<p>The hallway splits. You can't take back this choice.</p>",choices:g.c.branches.map((b,i)=>[b.name,()=>{g.branch=i;g.branchLeg=0;closeModal();advance({scene:b.scene,name:b.room,enemies:b.enemies},2)},"secondary",b.copy+" · "+b.risk])},"play")}
// An upgrade is per run only. The weapon definition is cloned at chapter start.
function fitUpgrade(kind,tier){
 let g=game,w=WEAPONS[0],label,description;
 if(kind===0){let delta=[0,3,5,8][tier];w.capacity+=delta;label="EXT. MAG";description="Magazine +"+delta+" rounds ("+w.capacity+" capacity)."}
 else if(kind===1){let ratio=[0,.12,.21,.32][tier];w.reload*=1-ratio;label="FAST RELOAD";description="Reload "+Math.round(ratio*100)+"% faster."}
 else{let ratio=[0,.10,.17,.25][tier];w.damage*=1+ratio;label="HOLLOW CORE";description="Custom ammunition: +"+Math.round(ratio*100)+"% damage."}
 g.upgrade={kind,tier,label,description};return description;
}
function bossRoom(){let g=game,b=g.c.boss;advance({scene:b.scene,name:b.name,enemies:[b.type,...b.support]},3)}
function puzzle(){
 let g=game,p=g.hard?pick(HARD_PUZZLES[g.chapter]):g.c.puzzle;g.puzzle=p;g.puzzleStarted=Date.now();
 modal({kicker:g.hard?"HARD · LOCKED PASSAGE":"LOCKED PASSAGE",title:p.title,
 body:'<div class="puzzle-card">'+p.clue+'</div><div id="puzzleClock" class="puzzle-clock">00.0s</div><p>'+(g.hard?"Solve the lock to choose an SMG modification. Under 18s: full upgrade; under 35s: medium; later: minor.":"Correct within 8s: +18 rounds. Within 18s: +12. Later: +6.")+' A mistake attracts an enemy.</p>',
 choices:p.options.map((o,i)=>[o,()=>{
 let secs=(Date.now()-g.puzzleStarted)/1000;g.puzzleSeconds=secs;g.puzzleOK=i===p.correct;g.puzzleStarted=0;
 if(g.puzzleOK){g.score+=400;sfx("pickup");
 if(g.hard){let tier=secs<=18?3:secs<=35?2:1;let upgrades=[ ["EXTENDED MAGAZINE","+"+[0,3,5,8][tier]+" rounds per magazine"],["QUICK RELEASE","−"+[0,12,21,32][tier]+"% reload time"],["CUSTOM AMMUNITION","+"+[0,10,17,25][tier]+"% damage"] ];
 modal({kicker:"ACCESS GRANTED · "+secs.toFixed(1)+"s",title:"A workbench.",body:"<p>Choose one modification for the SMG. It lasts until the end of this chapter.</p>",choices:upgrades.map(([label,sub],index)=>[label,()=>{let desc=fitUpgrade(index,tier);closeModal();bossRoom();toast(desc)},"secondary",sub])},"play");return}
 let ammo=secs<=8?18:secs<=18?12:6;g.reserve[0]+=ammo;refreshHUD();
 modal({kicker:"ACCESS GRANTED",title:"The lock clicks.",body:"<p>"+p.success+"</p><p><strong>"+secs.toFixed(1)+"s · +"+ammo+" rounds</strong></p>",choices:[["CONTINUE",()=>{closeModal();bossRoom()},"primary"]]},"play")
 }else{g.extra=true;sfx("alarm");modal({kicker:"ACCESS FORCED",title:"Something heard that.",body:"<p>The mechanism jams. You force it open, but something is coming. The correct answer: "+p.options[p.correct]+".</p>",choices:[["CONTINUE",()=>{closeModal();bossRoom()},"primary"]]},"play")}
 }])},"play")
}
function reward(a){let g=game;let rounds=g.hard?Math.max(4,Math.floor((a[0]+a[1]*4)*.68)):a[0];g.reserve[0]+=rounds;if(!g.hard)g.reserve[1]+=a[1];let med=g.hard?Math.min(1,a[2]):a[2];g.med+=med;sfx("pickup");toast("SUPPLIES +"+rounds+" ROUNDS"+(!g.hard?" · +"+a[1]+" SHELLS":"")+(med?" · +"+med+" MEDKIT":""));refreshHUD()}
function resumeRail(){
 let g=game;clearFire();g.wave++;g.waveSpawn=0;g.enemies=[];g.queue=[...g.waves[g.wave]];g.fromS=RED_STOPS[g.wave-1];g.toS=RED_STOPS[g.wave];g.walkS=g.fromS;g.entryMove=false;g.sceneChanged=false;oldScene=scene;g.phase="moving";g.timer=0;g.transit=redTransit(scene,g.wave);g.transitFired=false;g.incident=null;g.moveDuration=g.transit==="ladder"?6.8:g.transit==="stairs"?5.5:g.transit==="drop"?4.8:g.transit==="steam"?4.5:4.0;rail=0;g.spawnTimer=0;show("screenNotice",false);refreshHUD();
}
function finishRoom(){let g=game;g.enemies=[];if(g.wave<3){resumeRail();return}clearFire();g.phase="clear";g.timer=0;sfx("clear");let a=g.stage===2?g.c.branches[g.branch].reward:g.stage===0?[8,1,0]:g.stage===1?[12,2,1]:null;if(a)g.loot={x:rnd(-.18,.18),y:.68,amount:[Math.round(a[0]*1.8),Math.max(2,Math.round(a[1]*1.5)),a[2]]};notice("CLEAR",a?"Tap the supply bag before moving on":"",1400)}
function exitRoom(){let g=game;if(g.loot){g.loot=null;toast("Supplies left behind")}g.enemies=[];if(g.stage===0)advance(g.c.rooms[1],1);else if(g.stage===1)chooseRoute();else if(g.stage===2)puzzle();else endChapter(true)}
function endChapter(win){let g=game;mode="dialog";let acc=g.shots?Math.round(100*g.hits/g.shots):0,rank=win?(g.hp>65&&acc>70&&g.puzzleOK?"S":g.hp>35&&acc>48?"A":"B"):"—";if(win){g.score+=Math.floor(g.hp)*8+acc*5;if(!g.qa){let record=g.hard?progress.bestHard:progress.best;if(!record[g.chapter]||g.score>record[g.chapter].score)record[g.chapter]={score:g.score,rank};if(g.hard)progress.unlockedHard=Math.min(7,Math.max(progress.unlockedHard,g.chapter+2));else progress.unlocked=Math.min(7,Math.max(progress.unlocked,g.chapter+2));save()}sfx("clear")}else sfx("hurt");const stats='<div class="summary-grid"><div><span>SCORE</span><b>'+g.score+'</b></div><div><span>ACCURACY</span><b>'+acc+'%</b></div><div><span>ELIMINATED</span><b>'+g.kills+'</b></div><div><span>TIME</span><b>'+Math.floor(g.elapsed/60)+':'+fmt(Math.floor(g.elapsed%60))+'</b></div></div>';modal({kicker:win?(g.chapter===6?"THE LAST ERRAND":"MEMORY COMPLETE"):"MEMORY INTERRUPTED",title:win?"RANK "+rank+" · "+(g.hard?"HARD":"NORMAL"):"You didn't make it.",body:(win?'<p class="story">'+g.c.finish+'</p>':'<p>Try a different route, collect supplies, and look for weak points.</p>')+stats,choices:[...(win&&g.chapter<6?[["NEXT MEMORY",()=>startChapter(g.chapter+1),"primary"]]:[]),["RETRY CHAPTER",()=>startChapter(g.chapter)],["CHAPTER SELECT",()=>{menu();selectChapters()}],["MAIN MENU",menu]]},"menu")}
function spawn(id){let d=ENEMIES[id],p=d.boss?.12:game.wave>=2?.17:.09;let used=game.enemies.filter(e=>!e.dead).map(e=>e.lane);let lanes=[-.34,.32,0,-.17,.17].sort(()=>Math.random()-.5);let lane=lanes.find(l=>used.every(u=>Math.abs(l-u)>.13))??pick(lanes);if(d.boss)lane=0;let ordinal=game.waveSpawn++||0,entry=redSite(scene,game.wave,ordinal);if(ordinal>1)entry={...entry,kind:"dark"};let variant=(game.variantCounts[id]??Math.floor(Math.random()*3))%3;game.variantCounts[id]=variant+1;let bag=game.angleCounts[id];if(!bag?.length){bag=[0,1,2,3];for(let i=3;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}game.angleCounts[id]=bag}let angle=bag.pop();let cloth=RED_CLOTH_COLORS[Math.floor(Math.random()*RED_CLOTH_COLORS.length)],gear=redGearPlan(id,game.hard,game.chapter,game.stage,game.wave);let e={id,entry,variant,angle,cloth,gear,def:d,hp:d.fragile?1:d.hp*(game.hard?(d.boss?1.68:1.52):1),max:d.fragile?1:d.hp*(game.hard?(d.boss?1.68:1.52):1),dist:.16,lane,seed:rnd(0,Math.PI*2),age:0,attack:0,hit:0,dead:false,fall:0,box:null,blink:0};game.enemies.push(e);sfx("groan");if(d.boss){sfx("alarm");notice(d.name,"UNKNOWN WEAK POINT",1400)}}
function weakness(e){return redWeak(e.id)}
function calcBox(e){if(worldActive)return world.enemyBox(e);if(e.entry&&e.age<(e.entry.kind==="hatch"?.32:.19))return {x:-100,y:-100,w:1,h:1};let z=e.dist,meta=SPRITE_META[e.def.sprite],height=H*(.15+.45*z)*e.def.size*(ENEMY_LOOKS[e.id]?.height||1);if(e.def.sprite===7)height*=.8;let width=height*(RED_SPRITES[e.id]!=null?RED_SPRITE_ASPECT[RED_SPRITES[e.id]]:meta.w/meta.h)*(ENEMY_LOOKS[e.id]?.width||1)*(e.angle==null?1:Math.cos(RED_ANGLES[e.angle])),dx=redLerp((e.entry?.side||1)*playW*.52,e.lane*playW*(.65+.35*z),redEmergence(e)),sway=Math.sin(e.age*(e.def.behavior==="jerk"?7:3.4)+e.seed)*playW*(e.def.behavior==="skitter"?.055:.018);let y=H*(.54+.22*z)+Math.sin(e.age*7+e.seed)*height*.012,x=W/2+dx+sway;return {x:x-width/2,y:y-height,w:width,h:height}}
function zone(e,x,y){let b=e.box,u=(x-b.x)/b.w,v=(y-b.y)/b.h;if(e.def.sprite===7)return v>.33&&v<.75&&u>.32&&u<.68?"chest":"leg";if(e.angle>=2)u=1-u;
 let tile=RED_SPRITES[e.id]??0;for(let g of (e.gear||[])){if(g.broken)continue;let a=redGearAnchor(tile,g.slot),dx=(u-a.u)/a.w,dy=(v-a.v)/a.h;if(Math.abs(dx)<.18&&Math.abs(dy)<.18&&g.hard)return "pin:"+g.slot;if(Math.abs(dx)<.5&&Math.abs(dy)<.5)return "gear:"+g.slot}
 return redAnatomy(tile,u,v)}
function armourHit(e,region,x,y){
 let g=game,isPin=region.startsWith("pin:"),slot=Number(region.split(":")[1]),plate=e.gear?.find(a=>a.slot===slot&&!a.broken);
 if(!plate)return false;
 let removed=false;
 if(g.hard){if(isPin){plate.broken=true;removed=true}}
 else {plate.hp-=g.weapon===1?3:1;if(plate.hp<=0){plate.broken=true;removed=true}}
 hitSign={x,y,t:.5,label:removed?"ARMOUR BROKEN":g.hard?"AIM AT YELLOW PIN":"ARMOUR",color:removed?"#f3d37d":"#c4c4b0"};
 pop(x,y,removed?"#dfbe6f":"#b4b9b1",removed?20:8);sfx(removed?"kill":"hit");if(removed){g.score+=45;e.hit=.12;e.dist=Math.max(.02,e.dist-.035);if(!redArmorBlocks(e,weakness(e)[0]))toast("WEAK POINT EXPOSED")}
 return true;
}

function pop(x,y,color,n=10){for(let i=0;i<n;i++)particles.push({x,y,vx:rnd(-75,75),vy:rnd(-95,30),t:rnd(.18,.5),c:color,s:rnd(1.5,4)})}
function damageEnemy(e,region,amount,x,y){let g=game,d=e.def;
 if(typeof region==="string"&&(region.startsWith("gear:")||region.startsWith("pin:"))&&armourHit(e,region,x,y))return;
 let weak=weakness(e).includes(region),blocked=weak&&redArmorBlocks(e,region);
 if(blocked){hitSign={x,y,t:.4,label:g.hard?"BREAK YELLOW PINS":"ARMOUR · USE SHOTGUN",color:"#dbce9b"};pop(x,y,"#b6b7a2",7);sfx("hit");return}
 let amount2=amount*(weak?2.15:g.hard?.48:0.70);if(d.behavior==="shield"&&!weak&&e.attack<=0){amount2*=.45;toast("ARMOUR · FIND AN OPENING")}if(d.behavior==="phase"&&Math.sin(e.age*4.8+e.seed)<-.45&&!weak){amount2*=.40;toast("PHASED · WAIT FOR IT TO MATERIALISE")}if(weak){let noteStore=g.qa?g.testNotes:notesFor(g.hard);let a=noteStore[e.id]||(noteStore[e.id]=[]);if(!a.includes(region)){a.push(region);if(!g.qa)save();toast("WEAK POINT DISCOVERED · "+region.toUpperCase())}g.score+=30;hitSign={x,y,t:.45,label:"WEAK POINT",color:"#f0ca9a"}}else hitSign={x,y,t:.32,label:"",color:"#e7e6d4"};e.hp-=d.fragile?e.hp:amount2;e.hit=g.hard?.08:.16;let knock=d.boss?(weak?.025:.007):(weak?.065:.023);e.dist=Math.max(.02,e.dist-knock*(g.hard?(g.weapon===1?.85:weak?.14:.06):1));if(g.hard){if(weak&&g.weapon===1)e.attack=Math.max(0,e.attack-.32);else if(weak)e.attack=Math.max(0,e.attack-.08)}else if(weak||!d.boss)e.attack=0;pop(x,y,weak?"#ddc69d":"#ad9985",weak?12:6);sfx("hit");if(e.hp<=0){e.dead=true;e.fall=0;g.kills++;g.combo++;g.bestCombo=Math.max(g.bestCombo,g.combo);g.score+=d.points+Math.min(8,g.combo)*15;sfx("kill");pop(x,y,"#96726b",17)}}
function lootBox(){let l=game?.loot;if(l&&worldActive)return world.lootBox(l);return l?{x:W/2+l.x*playW-23,y:H*l.y-22,w:46,h:43}:null}
function shoot(x,y){if(mode!=="play"||!game||game.hp<=0)return;let g=game;aim={x,y,t:.45};let l=lootBox();if(l&&x>=l.x-14&&x<=l.x+l.w+14&&y>=l.y-14&&y<=l.y+l.h+14){reward(g.loot.amount);g.loot=null;return}if(g.phase!=="combat"||(!g.queue.length&&!g.enemies.some(e=>!e.dead)))return;if(g.reload>0||g.fire>0)return;audioStart();let w=WEAPONS[g.weapon];if(!w.blade&&g.mag[g.weapon]<=0){sfx("empty");g.fire=.25;if(!g.reserve[g.weapon])holding=false;reload();return}if(!w.blade)g.mag[g.weapon]--;g.shots++;g.fire=w.delay;flash=w.blade?0:.14;shake=w.blade?2:g.weapon===1?7:3;sfx(w.blade?"knife":g.hard?"smg":g.weapon?"shotgun":"pistol");let targets=g.enemies.filter(e=>!e.dead&&e.box).sort((a,b)=>b.dist-a.dist),hit=null,actual=null;
 for(let e of targets){let b=e.box,pad=w.blade?20:g.weapon===1?13:g.hard?5:7;if((w.blade&&e.dist<.79)||x<b.x-pad||x>b.x+b.w+pad||y<b.y-pad||y>b.y+b.h+pad)continue;
 let region=worldActive?world.hitZone(e,x,y):undefined;
 if(region===null&&worldActive){let p=w.blade?12:g.weapon===1?9:4;for(let [dx,dy] of [[p,0],[-p,0],[0,p],[0,-p]]){let z=world.hitZone(e,x+dx,y+dy);if(z){region=z;break}}}
 if(region===null)continue;hit=e;actual=region||zone(e,x,y);break}
 if(hit){g.hits++;damageEnemy(hit,actual,w.damage,x,y);if(g.weapon===1&&!w.blade)targets.filter(t=>t!==hit&&Math.hypot(t.box.x+t.box.w/2-x,t.box.y+t.box.h*.38-y)<55).forEach(t=>damageEnemy(t,"chest",.65,x,y))}
 if(!hit){g.combo=0;if(w.blade)toast("KNIFE · WAIT UNTIL THEY ARE CLOSE");else pop(x,y,"#b5b8a5",7)}if(!w.blade&&!g.mag[0]&&!g.reserve[0]&&(g.hard||!g.mag[1]&&!g.reserve[1]))emergency();refreshHUD()}
function emergency(){if(!game)return;if(game.hard){holding=false;toast("OUT OF AMMO · USE THE KNIFE");return}game.emergency++;game.reserve[0]+=8;game.score=Math.max(0,game.score-300);toast("EMERGENCY AMMO · SCORE −300");sfx("pickup")}
function quickReload(){let g=game;if(mode!=="play"||!g?.hard||g.weapon!==0||!g.quick||g.reload>0||g.mag[0]>=WEAPONS[0].capacity||!g.reserve[0])return;g.quick--;g.quickUsed++;g.reload=.24;sfx("loaded");toast("QUICK RELOAD · "+g.quick+" LEFT");refreshHUD()}
function reload(){let g=game;if(mode!=="play"||!g||g.reload>0)return;let i=g.weapon,w=WEAPONS[i];if(w.blade||g.mag[i]>=w.capacity)return;if(!g.reserve[i]){sfx("empty");if(g.mag[1-i]||g.reserve[1-i])toast("NO RESERVE · SWITCH WEAPON");else emergency();return}g.reload=w.reload;sfx("reload");refreshHUD()}
function switchWeapon(i){let g=game;if(mode!=="play"||!g)return;i=i??1-g.weapon;if(i===g.weapon)return;clearFire();g.weapon=i;g.reload=0;g.fire=.24;sfx("loaded");refreshHUD()}
function heal(){let g=game;if(mode!=="play"||!g||!g.med||g.hp>=100)return;g.med--;g.hp=Math.min(100,g.hp+(g.hard?29:45));g.score=Math.max(0,g.score-50);sfx("pickup");toast("VITALS STABILISED");refreshHUD()}
function pause(){if(mode!=="play"||!game)return;modal({kicker:"PAUSED",title:"Take a breath.",body:"<p>The world will wait for now.</p>",choices:[["RESUME",closeModal,"primary"],["SFX "+(sound?"ON":"OFF")+" · TOGGLE",()=>{sound=!sound;save();closeModal();pause()}],["MUSIC "+(music?"ON":"OFF")+" · TOGGLE",()=>{music=!music;save();stopMusic();closeModal();pause()}],["RESTART CHAPTER",()=>startChapter(game.chapter)],["MAIN MENU",menu]]},"play")}
function update(dt){
 clock+=dt;flash=Math.max(0,flash-dt);hurt=Math.max(0,hurt-dt);shake=Math.max(0,shake-dt*30);if(aim)aim.t-=dt;if(hitSign)hitSign.t-=dt;particles=particles.filter(p=>(p.t-=dt)>0);for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt}
 let g=game;if(mode==="dialog"&&g?.puzzleStarted){let el=$("puzzleClock");if(el)el.textContent=((Date.now()-g.puzzleStarted)/1000).toFixed(1)+"s"}if(mode!=="play"||!g){musicTick(mode==="menu"?"menu":mode==="dialog"?dialogMood:"silent",g?.chapter??(unlockedFor()-1));return}
 g.elapsed+=dt;g.impact=Math.max(0,(g.impact||0)-dt*1.65);let activeWeather=weatherFor(g.phase==="moving"&&g.entryMove&&oldScene!==scene&&rail<.34?oldScene:scene);if(activeWeather?.type==="rain"&&Math.floor((g.elapsed-dt)*.8)!==Math.floor(g.elapsed*.8))noise(1.15,activeWeather.exposure==="covered"?.014:.025,1250);g.fire=Math.max(0,g.fire-dt);g.invuln=Math.max(0,g.invuln-dt);if(g.reload>0){g.reload-=dt;if(g.reload<=0){g.reload=0;let i=g.weapon,n=Math.min(WEAPONS[i].capacity-g.mag[i],g.reserve[i]);g.mag[i]+=n;g.reserve[i]-=n;sfx("loaded")}}
 g.timer+=dt;if(g.prop){let p=PROP_EVENTS[scene];if(g.phase!=="moving"||rail>=.41){if(!g.prop.fired){g.prop.fired=true;sfx(p.type)}g.prop.elapsed=Math.min(p.duration,g.prop.elapsed+dt)}}let boss=g.enemies.find(e=>e.def.boss&&!e.dead);musicTick(g.stage===3&&g.wave===3?"boss":g.phase==="combat"?"combat":"ambient",g.chapter,boss?1-boss.hp/boss.max:0);
 if(g.phase==="moving"){rail=clamp(g.timer/g.moveDuration,0,1);g.walkS=redTravel(g,rail);if(!g.entryMove&&g.transit&&!g.transitFired&&rail>(["ladder","drop"].includes(g.transit)?.34:.16)){g.transitFired=true;if(["scream","steam","ladder","drop"].includes(g.transit))sfx(g.transit)}if((!g.entryMove||!g.portal||rail<.34||rail>=.76)&&Math.floor((g.timer-dt)*2)!==Math.floor(g.timer*2))sfx("step");if(g.entryMove&&g.portal&&rail>=.52){let p=PORTALS[scene];g.portal.open=clamp((rail-.52)/.24,0,1);if(!g.portal.started){g.portal.started=true;sfx(p.type)}}if(g.incident&&rail>=.52){let ev=g.incident;ev.elapsed=g.timer-g.moveDuration*.52;if(!ev.fired){ev.fired=true;sfx(ev.type)}}if(g.timer>=g.moveDuration){rail=1;g.walkS=g.toS;g.incident=null;if(g.leaving){g.leaving=false;exitRoom();return}g.phase="combat";g.timer=0;g.spawnTimer=.12;show("screenNotice",false)}}
 else if(g.phase==="combat"){
  if(g.hard&&g.weapon===0&&holding&&aim&&g.fire<=0&&g.reload<=0)shoot(aim.x,aim.y);g.spawnTimer-=dt;let active=g.enemies.filter(e=>!e.dead).length,cap=g.wave===2||g.wave===3?3:2;
  if(g.queue.length&&g.spawnTimer<=0&&active<cap){spawn(g.queue.shift());g.spawnTimer=g.hard?rnd(.22,.55):rnd(.42,.82)}
  for(let e of g.enemies){e.age+=dt;e.hit=Math.max(0,e.hit-dt);if(e.dead){e.fall+=dt;continue}
   let d=e.def,speed=d.speed*(1+.055*g.stage)*(1+.018*g.chapter);if(d.behavior==="jerk")speed*=Math.sin(e.age*3+e.seed)>0?1.7:.42;if(d.behavior==="charge")speed*=Math.sin(e.age*2.3+e.seed)>.45?2.2:.6;if(d.behavior==="skitter")speed*=.45+1.40*Math.max(0,Math.sin(e.age*5.4+e.seed));speed=Math.min(speed*(g.hard?1.04:1),d.fragile?.235:g.hard?.19:.155);
   if(d.behavior==="teleport"&&e.age>1.4&&Math.floor((e.age-dt)/3.5)!==Math.floor(e.age/3.5)){e.lane=pick([-.32,0,.32]);e.blink=.4;e.dist=Math.min(.85,e.dist+.11)}e.blink=Math.max(0,e.blink-dt);
   if(redEmergence(e)<.999){e.attack=0}else if(e.dist<.94){e.dist=Math.min(.94,e.dist+speed*dt*(e.hit>0?(g.hard?.82:.28):1));if(!g.hard||e.dist<.87)e.attack=0}else{e.attack+=dt;if(e.attack>=Math.max(g.hard?.52:.65,(g.hard?.84:1.2)-g.chapter*(g.hard?.045:.06))){if(g.invuln<=0){g.hp=Math.max(0,g.hp-d.damage*(g.hard?1.48:.92));g.combo=0;g.invuln=g.hard?.43:.65;hurt=.48;shake=9;g.impact=1;g.impactDir=e.lane>=0?-1:1;sfx("hurt");if(g.hp<=0){refreshHUD();endChapter(false);return}}e.dist=g.hard?.83:.72;e.attack=0}}
   e.box=calcBox(e)
  }
  g.enemies=g.enemies.filter(e=>!e.dead||e.fall<.52);
  if(!g.queue.length&&!g.enemies.length)finishRoom();
 }else if(g.phase==="clear"&&g.timer> (g.loot?4.5:.5)){
 if(g.loot){g.loot=null;toast("Supplies left behind")}g.leaving=true;g.phase="moving";g.entryMove=false;g.sceneChanged=false;g.fromS=RED_STOPS[3];g.toS=RED_LENGTH-.25;g.timer=0;g.moveDuration=2.8;g.transit=null;g.transitFired=true;oldScene=scene;rail=0;show("screenNotice",false)
 }
 if(mode==="play"&&(hudTime+=dt)>.10){hudTime=0;refreshHUD()}
}
// Pixel-art atlases are prepared as 3×3 grids. Metadata describes the exact sprite bounds in cells.
const SPRITE_META=[{"x":60,"y":2,"w":79,"h":276},{"x":47,"y":2,"w":105,"h":276},{"x":51,"y":2,"w":97,"h":276},{"x":44,"y":2,"w":112,"h":276},{"x":56,"y":2,"w":87,"h":276},{"x":39,"y":2,"w":122,"h":276},{"x":40,"y":2,"w":120,"h":276},{"x":2,"y":98,"w":196,"h":180},{"x":56,"y":2,"w":87,"h":276}]; // Replaced during asset preparation.
function drawScene(id,zoom,pan=0,alpha=1,override=null){let [name,tile]=override||SCENES[id],im=assets[name],cacheKey=name+":"+tile;if(!im.complete||!im.naturalWidth){ctx.fillStyle="#15201b";ctx.fillRect(0,0,W,H);return}let sw=im.naturalWidth/3,sh=im.naturalHeight/3,sx=tile%3*sw,sy=Math.floor(tile/3)*sh;let vw=Math.min(W,H*.9);if(W>H*.9){let outer=Math.max(W/sw,H/sh)*zoom;let blurred=sideCache[cacheKey];if(!blurred){blurred=document.createElement("canvas");blurred.width=28;blurred.height=42;let bc=blurred.getContext("2d");bc.imageSmoothingEnabled=true;bc.imageSmoothingQuality="high";bc.drawImage(im,sx,sy,sw,sh,0,0,28,42);sideCache[cacheKey]=blurred}ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(blurred,(W-sw*outer)/2,(H-sh*outer)/2,sw*outer,sh*outer);ctx.fillStyle="#080b0aae";ctx.fillRect(0,0,W,H);ctx.restore()}let scale=Math.max(vw/sw,H/sh)*zoom,dw=sw*scale,dh=sh*scale;ctx.globalAlpha=alpha;ctx.drawImage(im,sx,sy,sw,sh,(W-dw)/2+pan,(H-dh)/2+Math.sin(clock*5)*Math.max(0,1-rail)*3,dw,dh);ctx.globalAlpha=1}
function weatherOverlay(fallback=false){let current=game?.phase==="moving"&&oldScene!==scene&&rail<.34?oldScene:scene,w=weatherFor(current),ev=game?.incident;
 if(fallback&&w?.exposure==="open"){if(w.type==="rain"){ctx.strokeStyle="#c3d8d32b";ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<100;i++){let x=(i*139.7+clock*25)%W,y=(i*87.1+clock*(380+i%4*50))%H;ctx.moveTo(x,y);ctx.lineTo(x-7,y+18+i%4*3)}ctx.stroke()}else if(w.type==="mist"){let m=ctx.createLinearGradient(0,H*.50,0,H*.8);m.addColorStop(0,"#a9c3b500");m.addColorStop(.55,"#a9c3b525");m.addColorStop(1,"#a9c3b500");ctx.fillStyle=m;ctx.fillRect(0,H*.5,W,H*.3)}}
 if(fallback&&current===scene){let a=atmosphere(ev);if(a.lightning&&w?.exposure==="open"){ctx.fillStyle="rgba(200,218,220,"+a.lightning+")";ctx.fillRect(0,0,W,H)}if(a.power<1){ctx.fillStyle="rgba(0,0,0,"+((1-a.power)*.63)+")";ctx.fillRect(0,0,W,H)}}}

function renderFallback(){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#101511";ctx.fillRect(0,0,W,H);ctx.save();if(shake)ctx.translate(rnd(-shake,shake),rnd(-shake,shake));let g=game,moving=g&&g.phase==="moving",zoom=moving?1+rail*.20:1.20;let pan=moving?Math.sin(rail*Math.PI)*W*(g?.entryMove?.022:g?.wave%2===0?-.12:.12):Math.sin(clock*.43)*W*.003;
 if(moving&&rail<.35&&oldScene!==scene){drawScene(oldScene,1.20+rail*.3,pan);ctx.fillStyle="rgba(0,0,0,"+(rail/.35*.98)+")";ctx.fillRect(0,0,W,H)}else if(moving&&g?.entryMove&&g?.portal){let p=PORTALS[scene],open=g.portal.open;drawScene(scene,1,0,1,["portals",p.tile]);if(open>0)drawScene(scene,1,0,open,["portals",p.tile+1]);if(rail>.82)drawScene(scene,1.20,0,clamp((rail-.82)/.18,0,1));if(rail<.51){ctx.fillStyle="rgba(0,0,0,"+clamp(1-(rail-.35)/.16,0,1)+")";ctx.fillRect(0,0,W,H)}}else{drawScene(scene,zoom,pan);if(moving&&rail<.65&&oldScene!==scene){ctx.fillStyle="rgba(0,0,0,"+(1-(rail-.35)/.30)+")";ctx.fillRect(0,0,W,H)}}
 weatherOverlay(true);let vign=ctx.createRadialGradient(W/2,H*.46,H*.12,W/2,H*.52,Math.max(H*.7,W*.62));vign.addColorStop(0,"#070b0710");vign.addColorStop(.55,"#05080513");vign.addColorStop(1,"#000c");ctx.fillStyle=vign;ctx.fillRect(0,0,W,H);
 if(g){let img=assets.enemies,ready=img.complete&&img.naturalWidth;for(let e of [...g.enemies].sort((a,b)=>a.dist-b.dist)){let b=calcBox(e);e.box=b;let d=e.def,meta=SPRITE_META[d.sprite];ctx.save();ctx.globalAlpha=e.dead?Math.max(0,1-e.fall/.65):d.behavior==="phase"&&Math.sin(e.age*4.8+e.seed)<-.45?.43:e.blink>0?.38:1;let x=b.x+b.w/2,y=b.y+b.h;ctx.fillStyle="#0008";ctx.beginPath();ctx.ellipse(x,y,b.w*.52,b.h*.04,0,0,Math.PI*2);ctx.fill();ctx.translate(x,y);ctx.rotate(e.dead?e.fall*1.25:Math.sin(e.age*4+e.seed)*.013);if(e.angle>=2)ctx.scale(-1,1);if(e.hit>0)ctx.filter="brightness(1.9)";else if(d.filter)ctx.filter=d.filter;
 if(RED_SPRITES[e.id]!=null&&assets.redmonsters.naturalWidth){let a=assets.redmonsters,k=RED_SPRITES[e.id],sw=a.naturalWidth/4,sh=a.naturalHeight/3;ctx.drawImage(a,k%4*sw,Math.floor(k/4)*sh,sw,sh,-b.w/2,-b.h,b.w,b.h)}else if(ready){let sw=img.naturalWidth/3,sh=img.naturalHeight/3;ctx.drawImage(img,d.sprite%3*sw+meta.x,Math.floor(d.sprite/3)*sh+meta.y,meta.w,meta.h,-b.w/2,-b.h,b.w,b.h)}else{ctx.fillStyle="#929388";ctx.fillRect(-b.w*.21,-b.h*.97,b.w*.42,b.h*.18);ctx.fillStyle="#313832";ctx.fillRect(-b.w*.39,-b.h*.78,b.w*.78,b.h*.58);ctx.fillRect(-b.w*.29,-b.h*.22,b.w*.2,b.h*.22);ctx.fillRect(b.w*.09,-b.h*.22,b.w*.2,b.h*.22)}
 ctx.restore();if(!e.dead&&e.gear?.length){let tile=RED_SPRITES[e.id]??0;for(let a of e.gear){if(a.broken)continue;let q=redGearAnchor(tile,a.slot),x=b.x+(e.angle>=2?1-q.u:q.u)*b.w,y=b.y+q.v*b.h,w=q.w*b.w,h=q.h*b.h;ctx.fillStyle="#4a4e45";ctx.strokeStyle="#9f9b83";ctx.lineWidth=1.5;ctx.fillRect(x-w*.5,y-h*.5,w,h);ctx.strokeRect(x-w*.5,y-h*.5,w,h);if(a.hard){ctx.fillStyle="#ffdc48";ctx.beginPath();ctx.arc(x,y,Math.max(3,Math.min(w,h)*.18),0,6.283);ctx.fill()}}}if(!e.dead&&e.attack>.12){ctx.strokeStyle="rgba(230,113,88,"+clamp(e.attack,0,1)+")";ctx.lineWidth=2;ctx.strokeRect(b.x+b.w*.17,b.y+b.h*.07,b.w*.66,b.h*.8);}
 }
 if(g.loot){let b=lootBox();ctx.save();ctx.shadowColor="#e0c18a";ctx.shadowBlur=14+Math.sin(clock*7)*5;ctx.fillStyle="#bb9f69";ctx.fillRect(b.x+6,b.y+7,b.w-12,b.h-12);ctx.shadowBlur=0;ctx.fillStyle="#4a4c3a";ctx.fillRect(b.x+9,b.y+10,b.w-18,b.h-18);ctx.fillStyle="#dac49c";ctx.fillRect(b.x+b.w/2-4,b.y+12,8,18);ctx.fillRect(b.x+b.w/2-9,b.y+17,18,7);ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillStyle="#e8d5aa";ctx.fillText("TAP TO COLLECT",b.x+b.w/2,b.y-7);ctx.restore()}
 if(mode==="play"||mode==="dialog"){if(assets.redweapons.naturalWidth)drawPaintedGun();else drawGun(g.weapon,g.reload,g.fire);if(aim&&aim.t>0){ctx.strokeStyle="#e1e5d7a0";ctx.lineWidth=1;let x=aim.x,y=aim.y;ctx.beginPath();ctx.moveTo(x-10,y);ctx.lineTo(x-4,y);ctx.moveTo(x+4,y);ctx.lineTo(x+10,y);ctx.moveTo(x,y-10);ctx.lineTo(x,y-4);ctx.moveTo(x,y+4);ctx.lineTo(x,y+10);ctx.stroke()}if(hitSign&&hitSign.t>0){let {x,y,color,label}=hitSign;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-7,y-7);ctx.lineTo(x-3,y-3);ctx.moveTo(x+7,y-7);ctx.lineTo(x+3,y-3);ctx.moveTo(x-7,y+7);ctx.lineTo(x-3,y+3);ctx.moveTo(x+7,y+7);ctx.lineTo(x+3,y+3);ctx.stroke();if(label){ctx.fillStyle=color;ctx.textAlign="center";ctx.font="bold 10px monospace";ctx.fillText(label,x,y-17)}}}
 }
 for(let p of particles){ctx.globalAlpha=clamp(p.t*3,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)}ctx.globalAlpha=1;ctx.restore();if(hurt>0){ctx.fillStyle="rgba(145,35,24,"+hurt*.43+")";ctx.fillRect(0,0,W,H);ctx.strokeStyle="rgba(204,66,46,"+hurt+")";ctx.lineWidth=18;ctx.strokeRect(0,0,W,H)}
}
function render(){
 if(!worldActive){renderFallback();return}
 let g=game;if(g)g.paintedGun=!!assets.redweapons.naturalWidth;try{if(!world.draw(scene,g,rail,clock,oldScene,flash,shake,aim,mode)){worldActive=false;worldCanvas.style.display="none";renderFallback();return}}catch(e){console.warn("3D rendering failed; switching to compatibility view",e);worldActive=false;worldCanvas.style.display="none";renderFallback();return}
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 if(g?.phase==="moving"&&oldScene!==scene&&rail>.17&&rail<.51){let opacity=1-Math.abs(rail-.34)/.17;ctx.fillStyle="rgba(5,9,7,"+clamp(opacity*.92,0,1)+")";ctx.fillRect(0,0,W,H)}
 weatherOverlay();let vign=ctx.createRadialGradient(W/2,H*.48,H*.20,W/2,H*.50,Math.max(H*.76,W*.65));vign.addColorStop(0,"#0000");vign.addColorStop(.67,"#0001");vign.addColorStop(1,"#0008");ctx.fillStyle=vign;ctx.fillRect(0,0,W,H);
 if(g){if(g.paintedGun)drawPaintedGun();for(let e of g.enemies){let b=e.box;if(b&&!e.dead&&e.attack>.12){let pulse=ctx.createRadialGradient(W/2,H*.52,H*.32,W/2,H*.52,H*.72);pulse.addColorStop(0,"#0000");pulse.addColorStop(1,"rgba(160,35,22,"+clamp(e.attack*.33,0,.30)+")");ctx.fillStyle=pulse;ctx.fillRect(0,0,W,H)}}
 if(g.loot){let b=lootBox();if(b){ctx.save();ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillStyle="#e9d8ab";ctx.shadowColor="#000";ctx.shadowBlur=4;ctx.fillText("TAP TO COLLECT",b.x+b.w/2,b.y-8);ctx.restore()}}
 if(aim&&aim.t>0&&mode==="play"){let x=aim.x,y=aim.y;ctx.strokeStyle="#dce7d68c";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-10,y);ctx.lineTo(x-4,y);ctx.moveTo(x+4,y);ctx.lineTo(x+10,y);ctx.moveTo(x,y-10);ctx.lineTo(x,y-4);ctx.moveTo(x,y+4);ctx.lineTo(x,y+10);ctx.stroke()}
 if(hitSign&&hitSign.t>0){let {x,y,color,label}=hitSign;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();for(let dx of [-1,1])for(let dy of [-1,1]){ctx.moveTo(x+dx*7,y+dy*7);ctx.lineTo(x+dx*3,y+dy*3)}ctx.stroke();if(label){ctx.fillStyle=color;ctx.textAlign="center";ctx.font="bold 10px monospace";ctx.fillText(label,x,y-17)}}
 }
 for(let p of particles){ctx.globalAlpha=clamp(p.t*3,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)}ctx.globalAlpha=1;
 if(hurt>0){ctx.fillStyle="rgba(145,35,24,"+hurt*.43+")";ctx.fillRect(0,0,W,H);ctx.strokeStyle="rgba(204,66,46,"+hurt+")";ctx.lineWidth=18;ctx.strokeRect(0,0,W,H)}
}
function drawPaintedGun(){
 let g=game,im=assets.redweapons;if(!g||!im.naturalWidth)return;
 let k=g.hard?g.weapon+2:g.weapon,sw=im.naturalWidth/2,sh=im.naturalHeight/2,
    sway=g.phase==="moving"?Math.sin(clock*8)*4:Math.sin(clock*2.5)*1.9,
    reload=g.reload>0?Math.sin(Math.PI*redClamp(g.reload/Math.max(.01,WEAPONS[g.weapon].reload))):0,
    recoil=g.fire>0?Math.exp(-Math.max(0,WEAPONS[g.weapon].delay-g.fire)*23):0,
    h=H*([.335,.36,.36,.36][k]),w=h*2,
    x=W*.5+Math.min(W,H*.80)*.18+sway,y=H+H*.034+reload*H*.24+recoil*6;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(x,y);ctx.filter=flash>0?"brightness(1.18) saturate(1.12)":"brightness(.88) saturate(1.10) contrast(1.05)";ctx.rotate(reload*.25-recoil*.045+(k===3?recoil*-.32:0));ctx.drawImage(im,k%2*sw,Math.floor(k/2)*sh,sw,sh,-w/2,-h,w,h);ctx.filter="none";
 if(flash>0&&k!==3){
  let muzzleX=-w/2+w*[.445,.30,.36,.4][k],muzzleY=-h+h*[.17,.16,.15,.16][k];
  let radius=H*.10*clamp(flash/.14,0,1),grad=ctx.createRadialGradient(muzzleX,muzzleY,0,muzzleX,muzzleY,radius);
  grad.addColorStop(0,"#fff9d9");grad.addColorStop(.2,"#ffdc93d9");grad.addColorStop(.58,"#e5a25d66");grad.addColorStop(1,"#dd9a3d00");ctx.fillStyle=grad;ctx.beginPath();ctx.arc(muzzleX,muzzleY,radius,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff3c8";ctx.beginPath();for(let j=0;j<12;j++){let ang=j*Math.PI/6,r=radius*(j%2?.17:.72),x1=muzzleX+Math.cos(ang)*r,y1=muzzleY+Math.sin(ang)*r;j?ctx.lineTo(x1,y1):ctx.moveTo(x1,y1)}ctx.closePath();ctx.fill()
 }
 ctx.restore();
}
function drawGun(i,reloadTime,fire){
 const x=W*.5+playW*.24,y=H*.84+(reloadTime>0?58:0)+(fire>0?Math.min(13,fire*18):0),s=H/640;
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(.21+(reloadTime>0?.25:0));
 const poly=(color,points)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(let k=1;k<points.length;k++)ctx.lineTo(...points[k]);ctx.closePath();ctx.fill()};
 // Sleeves and hands are deliberately muted, angular and seen in perspective.
 poly("#101815",[[-10,18],[15,9],[41,47],[63,118],[22,126],[-7,56]]);
 poly("#29312e",[[14,38],[28,31],[47,73],[62,118],[41,119],[21,74]]);
 poly("#555149",[[-12,-10],[10,-16],[22,-1],[21,26],[11,44],[-10,28],[-18,5]]);
 poly("#827568",[[-12,-9],[3,-15],[10,-7],[10,5],[-6,17],[-15,9]]);
 poly("#3d3832",[[8,-6],[21,-2],[21,23],[12,36],[6,29],[13,14]]);
 if(game?.hard&&i===0){poly("#323c36",[[-20,-67],[15,-67],[19,-9],[6,15],[-18,8]]);poly("#718079",[[-15,-66],[-4,-72],[8,-66],[8,-29],[-14,-22]]);poly("#222d27",[[-8,-91],[6,-91],[10,-65],[-11,-65]]);poly("#4e5d54",[[0,-12],[12,-12],[17,36],[5,45],[-4,26]]);}else if(game?.hard&&i===1){poly("#383e39",[[-13,14],[10,14],[10,-15],[-13,-15]]);poly("#bfc5bb",[[-10,-14],[9,-14],[5,-85],[-8,-64]]);poly("#697975",[[-10,-14],[0,-14],[5,-85],[-8,-64]]);}else if(i===0){
  poly("#161b1a",[[-18,-49],[-3,-56],[13,-52],[16,-5],[4,19],[-13,13],[-19,-7]]);
  poly("#303834",[[-17,-48],[-3,-54],[2,-23],[-5,1],[-17,-5]]);
  poly("#575b53",[[-15,-48],[-3,-52],[10,-48],[10,-23],[0,-13],[-14,-19]]);
  poly("#74786d",[[-13,-48],[-8,-50],[-5,-25],[-10,-21]]);
  poly("#272d29",[[1,-48],[11,-46],[12,-23],[4,-15],[1,-22]]);
  poly("#353b37",[[-9,-16],[11,-20],[13,-8],[4,0],[-10,-2]]);
  poly("#101514",[[-6,-55],[6,-55],[10,-49],[-7,-47]]);
  ctx.fillStyle="#a6a69a";ctx.fillRect(-4,-52,6,2);
  ctx.fillStyle="#111917";for(let k=0;k<4;k++)ctx.fillRect(-12,-16+k*3,5,1);
  ctx.fillStyle="#8a887b";ctx.fillRect(-17,-39,2,12);
  poly("#716455",[[-16,4],[-9,-1],[1,5],[-1,14],[-11,16],[-16,11]]);
  poly("#282c28",[[3,-6],[11,-6],[10,12],[4,18],[-2,13]]);
 }else{
  poly("#141a18",[[-19,-72],[9,-74],[15,-5],[8,23],[-14,30],[-23,-5]]);
  poly("#545a51",[[-16,-71],[-5,-73],[-1,-18],[-12,-11]]);
  poly("#2a312d",[[-5,-72],[9,-71],[13,-15],[0,-17]]);
  poly("#798078",[[-16,-69],[-13,-70],[-10,-25],[-13,-22]]);
  poly("#1f2523",[[-17,-74],[10,-74],[12,-68],[-18,-67]]);
  ctx.fillStyle="#b0b0a2";ctx.fillRect(-7,-73,4,2);
  poly("#493e32",[[-20,-15],[13,-17],[16,9],[6,22],[-17,17],[-22,4]]);
  ctx.fillStyle="#76634b";for(let k=0;k<6;k++)ctx.fillRect(-17,-10+k*4,27,2);
  poly("#827367",[[-20,0],[-8,1],[-4,9],[-13,18],[-20,14],[-23,7]]);
  poly("#423933",[[5,1],[15,2],[18,15],[11,28],[3,22]]);
 }
 // Small highlights and weathering at native pixel resolution.
 ctx.fillStyle="#b4b2a1";ctx.globalAlpha=.40;ctx.fillRect(-10,-37,2,1);ctx.fillRect(7,-29,3,1);ctx.fillRect(-12,-10,2,1);ctx.globalAlpha=1;
 if(flash>0&&!(game?.hard&&i===1)){let fy=i===0?-55:-74;ctx.translate(-1,fy);ctx.globalAlpha=flash/.14;poly("#d19b58",[[0,2],[-29,-33],[-13,-26],[-17,-63],[-1,-39],[9,-82],[15,-30],[37,-51],[22,-15],[4,5]]);poly("#f5d29a",[[0,2],[-12,-20],[-4,-17],[5,-48],[9,-18],[19,-27],[9,1]]);poly("#fff4d2",[[0,2],[-5,-12],[4,-27],[9,-7],[4,3]])}
 ctx.restore();
}
const gameShell=$("gameShell");let activeFirePointer=null;
function clearFire(e){if(e?.pointerId!=null&&activeFirePointer!==null&&e.pointerId!==activeFirePointer)return;holding=false;activeFirePointer=null}
canvas.addEventListener("pointerdown",e=>{e.preventDefault();if(mode!=="play"||e.button>0||activeFirePointer!==null)return;let b=canvas.getBoundingClientRect();activeFirePointer=e.pointerId;holding=true;try{canvas.setPointerCapture(e.pointerId)}catch{}shoot((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height)},{passive:false});
canvas.addEventListener("pointermove",e=>{if(holding&&e.pointerId!==activeFirePointer)return;if((e.pointerType==="mouse"||holding)&&mode==="play"){if(holding)e.preventDefault();let b=canvas.getBoundingClientRect();aim={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height,t:.12}}},{passive:false});
for(let type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,clearFire);
window.addEventListener("pointerup",clearFire);window.addEventListener("pointercancel",clearFire);window.addEventListener("blur",()=>clearFire());
for(let type of ["selectstart","dragstart","contextmenu"])gameShell.addEventListener(type,e=>e.preventDefault());
$("credit").onclick=()=>{if(mode!=="menu")return;if(++regionTaps<7)return;regionTaps=0;reviewMode=!reviewMode;try{if(reviewMode)sessionStorage.setItem("deadshift-red-review","1");else sessionStorage.removeItem("deadshift-red-review")}catch{}audioStart();sfx("pickup");$("unlockedCount").textContent=availableChapters()+" UNLOCKED";toast(reviewMode?"ALL SEVEN MEMORIES UNLOCKED · THIS TAB ONLY":"TEMPORARY CHAPTER ACCESS ENDED")};
$("normalBtn").onclick=()=>difficulty("normal");$("hardBtn").onclick=()=>difficulty("hard");$("quickBtn").onclick=quickReload;$("continueBtn").onclick=()=>startChapter(unlockedFor()-1);$("chaptersBtn").onclick=selectChapters;$("helpBtn").onclick=help;$("pauseBtn").onclick=pause;$("reloadBtn").onclick=reload;$("healBtn").onclick=heal;$("weaponBtn").onclick=()=>switchWeapon();$("soundBtn").onclick=()=>{sound=!sound;save();audioStart();refreshSettings()};$("musicBtn").onclick=()=>{music=!music;save();audioStart();if(!music)stopMusic();refreshSettings()};
window.addEventListener("keydown",e=>{if(e.repeat)return;switch(e.key.toLowerCase()){case "r":reload();break;case "q":quickReload();break;case "1":switchWeapon(0);break;case "2":switchWeapon(1);break;case "h":heal();break;case "escape":if(mode==="play")pause();else if(mode==="dialog"&&dialogReturn==="menu"){closeModal();menu()}break}});document.addEventListener("visibilitychange",()=>{if(document.hidden&&mode==="play")pause()});
function frame(t){let dt=Math.min(.15,Math.max(0,(t-last)/1000||0));last=t;update(dt);render();requestAnimationFrame(frame)}
menu();requestAnimationFrame(frame);
