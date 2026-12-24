import {LEVELS,COATS} from './levels.js?v=3';
import {EXTRAS,ACCESSORIES,WATCHES,ENDINGS,PHOTO_HINTS} from './extras.js?v=3';
LEVELS.forEach((l,i)=>{l.actors.forEach((a,j)=>a.watch=WATCHES[i][j]);EXTRAS[i].props.forEach((a,j)=>l.actors.push({...a,sprite:'prop'+(i+1)+'-'+j}));});
const COLLECTION_KEY='neko-kekkai-collection-v3', blankCollection=()=>({photos:[],accessories:[],spirits:[],endings:[],stories:[],photoWear:{},equipped:null});
let collection=blankCollection();
try{let c=JSON.parse(localStorage.getItem(COLLECTION_KEY)||'null');if(c)collection={...blankCollection(),...c}}catch{}
const saveCollection=()=>{try{localStorage.setItem(COLLECTION_KEY,JSON.stringify(collection))}catch{}};
const unlock=(key,val)=>{if(!collection[key].includes(val))collection[key].push(val);saveCollection()};
let quest={asked:false,story:false,picked:false,done:false},watchCounts=new Map(),albumTab='photos',albumLevel=0,albumCoat=0,albumReturn='menu',wardrobeReturn='menu';
const E=()=>EXTRAS[index],equipped=()=>ACCESSORIES.find(x=>x.id===collection.equipped);

const $=id=>document.getElementById(id), ui=$('ui'), canvas=$('world'), ctx=canvas.getContext('2d'), game=$('game');
const SAVE='neko-kekkai-save-v1', SETTINGS='neko-kekkai-settings-v1', mod=(n,m)=>((n%m)+m)%m, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rand=(a,b)=>a+Math.random()*(b-a);
const imgs={}; let cameraTravel=0,walkInput=0,gait=0,lastCamera=0,notes=new Map(),watched=new Set(),observeTimer=0,accusation=null;
let W=390,H=844,DPR=1,mode='menu',coat=0,index=0,results=[],route=[],target=-1,travel=0,walk=0,loops=0,attempts=3,seen=new Set(),inspected=null,lookTime=0,sealBonus=false,turns=0,streak=0,wrong=0,mute=false,assist=false,paused=false,toastTimer,sealTimer,sealUntil=0,sealPoints=[],battle=null,lastFrame=performance.now(),hitboxes=[],postcards=[],runStart=0,save=null;
let settings={};try{settings=JSON.parse(localStorage.getItem(SETTINGS)||'{}');save=JSON.parse(localStorage.getItem(SAVE)||'null')}catch{};mute=!!settings.mute;assist=!!settings.assist;coat=clamp(Number(settings.coat)||0,0,3);
const names=['noppera','komainu','kasa','roku','kitsune','tengu'];
for(let i=0;i<6;i++){
 load('bg'+i,'assets/'+(i===0?'town-road.webp':'bg'+(i+1)+'.webp'));
 load('floor'+i,'assets/floor'+(i+1)+'.webp');load('wall'+i,'assets/wall'+(i+1)+'.webp');
 for(let j=0;j<8;j++)load('npc'+(i+1)+'-'+j,'assets/npc'+(i+1)+'-'+j+'.webp');
}
for(const c of COATS){load(c.file,'assets/'+c.file+'.webp');load(c.file+'-back','assets/'+c.file+'-back.webp');load(c.file+'-slap','assets/'+c.file+'-slap.webp');load(c.file+'-dodge','assets/'+c.file+'-dodge.webp');for(let j=0;j<4;j++)load(c.file+'-walk'+j,'assets/'+c.file+'-walk'+j+'.webp')}
for(const n of names)for(const suffix of ['','-attack','-wind','-vulnerable'])load(n+suffix,'assets/'+n+suffix+'.webp');
function load(key,src){let im=new Image();im.src=src;imgs[key]=im}
let pendingAtlases=0,atlasReload=0;
function atlas(key,cols,rows,keys,trim=true){pendingAtlases++;
 const im=new Image(), src='assets/atlas/'+key+'.webp';let made=false;
 function unpack(){if(made||!ready(im))return;made=true;let cw=Math.floor(im.naturalWidth/cols),ch=Math.floor(im.naturalHeight/rows);keys.forEach((k,n)=>{
  if(!k)return;let x=Math.round(n%cols*im.naturalWidth/cols),y=Math.round(Math.floor(n/cols)*im.naturalHeight/rows),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;let g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,cw,ch,0,0,cw,ch);
  if(trim){let d=g.getImageData(0,0,cw,ch).data,minX=cw,minY=ch,maxX=-1,maxY=-1;for(let yy=0;yy<ch;yy++)for(let xx=0;xx<cw;xx++)if(d[(yy*cw+xx)*4+3]>80){minX=Math.min(minX,xx);minY=Math.min(minY,yy);maxX=Math.max(maxX,xx);maxY=Math.max(maxY,yy)}if(maxX>=0){let out=document.createElement('canvas');out.width=maxX-minX+5;out.height=maxY-minY+5;out.getContext('2d').drawImage(cv,minX,minY,maxX-minX+1,maxY-minY+1,2,2,maxX-minX+1,maxY-minY+1);cv=out}}
  cv.complete=true;cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;imgs[k]=cv;
 });pendingAtlases--;if(pendingAtlases===0&&mode==='album'){clearTimeout(atlasReload);atlasReload=setTimeout(()=>{if(mode==='album'&&!document.getElementById('photo-modal'))showAlbum()},80)}}
 im.onload=unpack;im.onerror=()=>{pendingAtlases=Math.max(0,pendingAtlases-1)};im.src=src;unpack()
}
for(let i=1;i<=6;i++){
 atlas('props'+i,4,2,Array.from({length:8},(_,j)=>'prop'+i+'-'+j));
 atlas('photo'+i,5,2,Array.from({length:10},(_,j)=>'photo'+(i-1)+'-'+j),false)
}
for(let c of COATS)atlas(c.file==='ginger'?'catposes':'poses'+c.file,5,2,Array.from({length:10},(_,j)=>c.file+'-photo'+j))
atlas('catgait',8,2,Array.from({length:16},(_,j)=>'ginger-gait'+j));
const other=['black','white','calico'];
atlas('gaitother',8,3,other.flatMap(c=>Array.from({length:8},(_,j)=>c+'-gait'+j)));
atlas('catcombat',6,2,Array.from({length:12},(_,j)=>'ginger-combat'+j));
atlas('combatother',8,3,other.flatMap(c=>Array.from({length:8},(_,j)=>c+'-combat'+j)));
const enemyAtlas=['kasa','roku','kitsune','noppera','tengu','komainu'];
atlas('enemyextra',6,2,[...enemyAtlas.map(k=>k+'-follow'),...enemyAtlas.map(k=>k+'-stagger')]);

function ready(im){return im?.complete&&im.naturalWidth>0}
function resize(){let r=game.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
function storeSettings(){try{localStorage.setItem(SETTINGS,JSON.stringify({mute,assist,coat}))}catch{}}
function checkpoint(){try{localStorage.setItem(SAVE,JSON.stringify({coat,index,results,wrong,turns,streak,runStart,assist}));save={coat,index,results,wrong,turns,streak,runStart,assist}}catch{}}
function clearSave(){try{localStorage.removeItem(SAVE)}catch{}save=null}
const bgm=new Audio('assets/bgm.mp3');bgm.loop=true;bgm.volume=.35;let audioCtx=null,sfxBuffer=null,catBuffer=null;
async function unlockAudio(){if(mute)return;try{bgm.play().catch(()=>{});if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();await audioCtx.resume();if(!sfxBuffer){const p=await fetch('assets/sfx.mp3');if(p.ok)sfxBuffer=await audioCtx.decodeAudioData(await p.arrayBuffer())}if(!catBuffer){const p=await fetch('assets/cat-voices.mp3');if(p.ok)catBuffer=await audioCtx.decodeAudioData(await p.arrayBuffer())}}catch{}}
const fxMap={step:[0,1.15],discover:[2,1.15],hit:[4,1.1],dodge:[6,1],hurt:[8,1.1],win:[10,1.15],ghost:[12,1.1]};
function fx(name){if(mute||!audioCtx||!sfxBuffer||!fxMap[name])return;try{let [start,dur]=fxMap[name],s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=sfxBuffer;g.gain.value=({step:8,hit:3.5,ghost:3,dodge:1.3,discover:.85,hurt:.65,win:.65})[name]||.7;s.connect(g).connect(audioCtx.destination);s.start(0,start,Math.min(dur,sfxBuffer.duration-start))}catch{}}
let lastCatSample=-1,lastCatNoise=0;
function catNoise(type='curious',force=false){if(mute||!audioCtx||!catBuffer)return;let now=performance.now();if(!force&&now-lastCatNoise<2100)return;let slots={hurt:[0,1,2,3,4],curious:[5,7,9],happy:[11,12,14],slap:[15,16,17,18,19]}[type]||[5,7,9];let n=Math.floor(Math.random()*slots.length),slot=slots[n];if(slot===lastCatSample)slot=slots[(n+1)%slots.length];lastCatSample=slot;lastCatNoise=now;try{let source=audioCtx.createBufferSource(),g=audioCtx.createGain();source.buffer=catBuffer;source.playbackRate.value=type==='hurt'?1:.93+Math.random()*.15;g.gain.value=type==='slap'?.9:.82;source.connect(g).connect(audioCtx.destination);let start=slot*2;source.start(0,start,Math.min(1.95,catBuffer.duration-start))}catch{}}
function toggleSound(){mute=!mute;storeSettings();if(mute)bgm.pause();else unlockAudio();document.querySelectorAll('.sound-toggle').forEach(x=>x.textContent=mute?'Sound off':'Sound on');toast(mute?'Sound muted':'Sound enabled')}
function toast(msg){let e=$('toast');e.textContent=msg;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)}
const L=()=>LEVELS[index], C=()=>COATS[coat], btn=(id,label,cls='ghost')=>'<button class="btn '+cls+'" id="'+id+'">'+label+'</button>';
function soundButton(){return '<button class="iconbtn sound-toggle" id="sound">'+(mute?'Sound off':'Sound on')+'</button>'}
function bind(id,fn){let e=$(id);if(e)e.addEventListener('click',fn)}
function soundBind(){bind('sound',toggleSound)}
function setMode(m){mode=m;inspected=null;paused=false;clearInterval(sealTimer);clearTimeout(observeTimer);accusation=null;ui.innerHTML='';hitboxes=[]}
function menu(){setMode('menu');ui.innerHTML='<div class="screen"><header class="menu-head"><div class="jp">猫結界</div><h1 class="brand">Neko<br>Kekkai</h1><div class="sub">S I X &nbsp; L O O P S</div></header><div class="panel menu-panel"><div class="kicker">Choose your companion</div><div class="coats">'+COATS.map((c,i)=>'<button class="coat '+(coat===i?'active':'')+'" data-coat="'+i+'"><img src="assets/'+c.file+'.webp" alt="">'+c.label+'</button>').join('')+'</div><p class="copy">Six impossible places. Six spirits hiding in plain sight. One very small cat.</p><div class="stack">'+(save?btn('resume',save.index>=6?'View last journey':'Continue journey','primary')+btn('start','New journey'):btn('start','Begin the journey','primary'))+'<div class="row archive-actions">'+btn('album','写真 Album')+btn('wardrobe','衣装 Wardrobe')+'</div>'+btn('how','How to play')+'</div><div class="footer" style="margin-top:10px"><a href="../games/" style="color:inherit;text-decoration:none">← Game library</a>'+soundButton()+'<span>by hiuwo</span></div></div></div>';
ui.querySelectorAll('[data-coat]').forEach(e=>e.onclick=()=>{coat=+e.dataset.coat;storeSettings();menu()});bind('start',()=>{if(save?.index<6&&!confirm('Start a new journey? Your previous journey will be replaced.'))return;unlockAudio();index=0;results=[];postcards=[];wrong=turns=streak=0;runStart=Date.now();checkpoint();startLevel()});bind('resume',()=>{unlockAudio();({coat,index,results,wrong,turns,streak,runStart,assist}=save);postcards=[];startLevel()});bind('how',help);bind('album',()=>openAlbum('menu'));bind('wardrobe',()=>openWardrobe('menu'));soundBind()}
function help(){ui.insertAdjacentHTML('beforeend','<div class="cover" id="help"><section class="panel"><div class="kicker">Field guide</div><h2 class="title">Watch. Paw. Repeat.</h2><ul class="helptext"><li><b>Walk:</b> swipe up/down, scroll, or use ↑/↓. The road loops forever.</li><li><b>Investigate:</b> tap a person or object when close enough. Compare testimony, observe small details and read the notes. Tap Wait twice on the suspect and gather at least three clues, including evidence of the local rule. Identify the suspect and explain the contradiction. Three wrong call-outs allow the spirit to escape.</li><li><b>Seal:</b> after winning a duel, trace the mark in one stroke to seal the defeated spirit. An imperfect seal still lets you advance.</li><li><b>Duel:</b> swipe left to dodge, right to slap. Time your dodge near impact. Some spirits feint or attack in combinations; counter only after the final strike. Reckless attacks leave you rigid.</li><li>Even if you lose, your journey continues. Find lost keepsakes, return them, and hear hidden stories to unlock accessories and endings. Every loop earns a photo; collect all 60 over multiple runs.</li></ul><label class="small interactive" style="display:flex;gap:9px;align-items:center;margin:12px 0"><input id="assist-opt" type="checkbox" '+(assist?'checked':'')+'> Relaxed reflex timing (larger dodge window)</label>'+btn('close-help','Ready','primary')+'</section></div>');$('assist-opt').onchange=e=>{assist=e.target.checked;storeSettings()};bind('close-help',()=>$('help').remove())}
function startLevel(){if(index>=6){finalScreen();return}setMode('intro');travel=cameraTravel=lastCamera=0;walk=walkInput=gait=0;loops=0;attempts=3;seen=new Set();notes=new Map();watched=new Set();watchCounts=new Map();quest={asked:false,story:false,picked:false,done:false};lookTime=0;sealBonus=false;let candidates=L().actors.map((a,i)=>a.anomaly?i:-1).filter(i=>i>=0);target=candidates[Math.floor(Math.random()*candidates.length)];let ids=L().actors.map((_,i)=>i);for(let i=ids.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}route=ids.map((id,i)=>({id,pos:4+i*96/ids.length,lane:i%2===0?-1:1,phase:rand(0,6.28),speed:L().actors[id].walk?rand(.32,.61):0}));ui.innerHTML='<div class="cover"><section class="panel"><div class="levelnum"><span>KEKKAI '+String(index+1).padStart(2,'0')+' / 06</span><span>'+L().jp+'</span></div><h2 class="title">'+L().name+'</h2><div class="intro-art" style="background-image:url(assets/'+(index===0?'town-road.webp':'bg'+(index+1)+'.webp')+')"></div><p class="copy">'+L().intro+'</p><div class="detail"><div><b>Find the intruder:</b> one person or object breaks a rule. Compare what you see with what others know.</div><div><b>Three chances:</b> gather evidence, then identify both the spirit and its contradiction. You may also investigate a missing keepsake from a visitor.</div></div>'+btn('enter','Enter the loop','primary')+'</section></div>';bind('enter',()=>{setMode('walk');walkUI();checkpoint();fx('ghost');catNoise('curious',true)})}
function walkUI(){ui.innerHTML='<div class="hud"><div class="hud-top"><div class="titlegroup"><div class="kicker">KEKKAI '+(index+1)+' / 6 · '+L().jp+'</div><div class="hud-title">'+L().place+'</div></div><button id="wardrobe-walk" class="iconbtn" aria-label="Wardrobe">衣</button><button id="pause" class="iconbtn">Ⅱ</button>'+soundButton()+'</div><div class="hud-meta"><span id="loop-count">Loop 1 · 0 examined</span><span class="thread" aria-label="'+attempts+' chances">'+[0,1,2].map(i=>'<i class="'+(i>=attempts?'lost':'')+'"></i>').join('')+'</span></div><div class="progress"><div id="loop-progress" style="width:0%"></div></div></div><div class="bottom" id="walk-bottom"><div class="instructions" id="walk-hint">'+(quest.done?'✓ Keepsake returned · '+E().quest.title:quest.picked?'Keepsake in your pouch. Return it to its owner.':quest.asked?'Quest: '+E().quest.title:'Swipe or scroll to walk. Tap subjects, watch and compare clues.')+'</div><div class="row"><button class="btn ghost" id="back">↓ Back</button><button class="btn ghost" id="nearby">Look nearby</button><button class="btn ghost" id="journal">Notes</button><button class="btn ghost" id="forward">↑ Walk</button></div></div>';soundBind();bind('pause',pause);bindHold('back',-1);bindHold('forward',1);bind('nearby',nearby);bind('journal',journal);bind('wardrobe-walk',()=>{if(!paused&&inspected===null)openWardrobe('walk')});updateWalkHUD()}
function bindHold(id,dir){let e=$(id);if(!e)return;let timer;const end=()=>{clearInterval(timer);timer=null};e.addEventListener('pointerdown',ev=>{e.setPointerCapture(ev.pointerId);move(dir*1.3);timer=setInterval(()=>move(dir*.65),100)});e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);e.addEventListener('lostpointercapture',end);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();move(dir*1.8)}})}
function updateWalkHUD(){if(!$('loop-count'))return;$('loop-count').textContent='Loop '+(loops+1)+' · '+seen.size+' / '+L().actors.length+' examined';$('loop-progress').style.width=(mod(cameraTravel,96)/96*100)+'%';ui.querySelectorAll('.thread i').forEach((e,i)=>e.classList.toggle('lost',i>=attempts))}
let lastStep=0;
function move(amount){if(mode!=='walk'||inspected!==null||paused)return;travel+=amount;walkInput=1}
function advanceCamera(dt){let before=cameraTravel,oldLoop=Math.floor(before/96);let delta=travel-cameraTravel;cameraTravel+=delta*(1-Math.exp(-dt*9));if(Math.abs(delta)<.015)cameraTravel=travel;let distance=cameraTravel-before;walk=Math.min(1,Math.abs(distance)/Math.max(dt,.001)/3.2);if(Math.abs(distance)>.002){gait+=Math.abs(distance)*2.2*Math.sign(distance);if(performance.now()-lastStep>400){fx('step');lastStep=performance.now();if(Math.random()<.075)catNoise('curious')}}let after=Math.floor(cameraTravel/96);if(after!==oldLoop){loops+=Math.abs(after-oldLoop);fx('ghost');toast('The road bends back to itself…')}lastCamera=cameraTravel;updateWalkHUD()}
function nearby(){if(inspected!==null||paused)return;let list=hitboxes.filter(h=>h.z<19).sort((a,b)=>a.z-b.z);if(!list.length){toast('Walk a little closer.');return}ui.insertAdjacentHTML('beforeend','<div class="cover" id="near-modal"><section class="panel"><div class="kicker">Nearby subjects</div><h2 class="title">Look closer</h2><div class="stack">'+list.map(h=>'<button class="btn ghost" data-actor="'+h.id+'">'+L().actors[h.id].name+(seen.has(h.id)?' · Examined':'')+'</button>').join('')+btn('close-near','Back')+'</div></section></div>');paused=true;ui.querySelectorAll('[data-actor]').forEach(e=>e.onclick=()=>{ $('near-modal').remove();paused=false;inspect(+e.dataset.actor)});bind('close-near',()=>{$('near-modal').remove();paused=false})}
function journal(){if(paused||inspected!==null)return;paused=true;let entries=[...notes.entries()];ui.insertAdjacentHTML('beforeend','<div class="cover" id="journal-modal"><section class="panel journal"><div class="kicker">Field notes · '+L().place+'</div><h2 class="title">Contradictions</h2><p class="copy">'+L().puzzle.hint+'</p>'+(quest.asked||quest.picked?'<p class="quest-line">'+E().quest.title+' · '+(quest.done?'Complete':quest.picked?'Return the keepsake':'Find the missing keepsake')+'</p>':'')+'<div class="note-list">'+(entries.length?entries.map(([id,n])=>'<article><b>'+L().actors[id].name+'</b><p>'+n.text+'</p>'+(n.observation?'<p class="observation">'+n.observation+'</p>':'')+(n.history?.length?'<p>'+n.history[0]+'</p>':'')+'</article>').join(''):'<p class="small">Talk to people and inspect the objects around you.</p>')+'</div>'+btn('close-journal','Back')+'</section></div>');bind('close-journal',()=>{$('journal-modal').remove();paused=false})}
function inspect(id){if(mode!=='walk'||inspected!==null||paused)return;inspected=id;travel=cameraTravel;seen.add(id);let a=L().actors[id];if(!notes.has(id))notes.set(id,{text:a.description,observation:'',history:[]});updateWalkHUD();fx('step');if(Math.random()<.65)catNoise('curious');renderInspect(id)}
function questActions(id){
 let q=E().quest;
 if(id===q.giver){if(quest.done)return '<p class="quest-line">'+q.return+'</p>'+(quest.story?'<p class="quest-line">'+q.story+'</p>':btn('quest-story',q.choice));
 let html='<div class="quest-box"><div class="kicker">小さな物語 · '+q.title+'</div>';
 if(quest.asked)html+='<p>'+q.ask+'</p>';if(quest.story)html+='<p>'+q.story+'</p>';
 html+='<div class="row quest-buttons">'+(!quest.asked?btn('quest-ask','Ask what happened'):(!quest.story?btn('quest-story',q.choice):''))+(quest.picked?btn('quest-return','Return keepsake','primary'):'')+'</div></div>';return html}
 if(id===q.item&&!quest.picked)return '<div class="quest-box"><p>'+q.pick+'</p>'+btn('quest-pick','Pick up keepsake','primary')+'</div>';
 return '';
}
function renderInspect(id){let a=L().actors[id],n=notes.get(id),count=watchCounts.get(id)||0;
 const observation=n.observation?'<p class="observation">'+n.observation+'</p>':'';
 const history=(n.history||[]).slice(-1).map(h=>'<p class="wait-note">'+h+'</p>').join('');
 $('walk-bottom').innerHTML='<section class="panel inspect"><div class="dialog-head"><div><div class="kicker">調べる · Examine '+(a.kind==='prop'?'object':'person')+'</div><h2>'+a.name+'</h2></div><button class="iconbtn" id="close-inspect" aria-label="Close">✕</button></div><p class="quote">'+n.text+'</p>'+observation+history+questActions(id)+'<div class="row">'+btn('leave','Leave')+btn('observe',count?'Wait again':'Wait & watch')+btn('accuse','Call out!','danger')+'</div></section>';
 bind('close-inspect',closeInspect);bind('leave',closeInspect);bind('observe',()=>observe(id));bind('accuse',()=>accuse(id));
 bind('quest-ask',()=>{quest.asked=true;catNoise('curious',true);renderInspect(id)});
 bind('quest-story',()=>{quest.story=true;unlock('stories',index);toast('Memory of a promise recorded.');catNoise('curious',true);renderInspect(id)});
 bind('quest-pick',()=>{quest.picked=true;fx('discover');catNoise('happy',true);toast('Keepsake picked up. Find its owner.');renderInspect(id)});
 bind('quest-return',()=>{quest.asked=true;quest.done=true;let item=ACCESSORIES[index];unlock('accessories',item.id);fx('win');catNoise('happy',true);toast('New accessory: '+item.name);renderInspect(id)});
}
function observe(id){if(inspected!==id)return;let a=L().actors[id],n=notes.get(id),count=(watchCounts.get(id)||0)+1;watchCounts.set(id,count);watched.add(id);n.history=n.history||[];
 const moment='(You waited.)…';
 if(count===1)n.history.push(moment+' '+a.watch);
 else if(id===target&&count>=2){if(!n.observation){n.observation=a.anomaly.clue;fx('discover');catNoise('curious',true)}n.history.push(moment)}
 else if(count%3===0)n.history.push('(You waited a little longer.)…');
 else n.history.push(moment);
 if(n.history.length>4)n.history.shift();renderInspect(id);
}
function closeInspect(){clearTimeout(observeTimer);inspected=null;accusation=null;walkUI()}
function accuse(id){if(mode!=='walk'||inspected!==id||accusation!==null)return;if(seen.size<3||(watchCounts.get(id)||0)<2||!L().puzzle.witnesses.some(w=>seen.has(w))){toast('Build your case first: watch this subject twice and compare at least three clues, including a rule or physical witness.');return}accusation=id;let opts=L().puzzle.options.slice();for(let k=opts.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[opts[k],opts[j]]=[opts[j],opts[k]]}ui.insertAdjacentHTML('beforeend','<div class="cover" id="reason-modal"><section class="panel"><div class="kicker">Your deduction</div><h2 class="title">'+L().actors[id].name+'</h2><p class="copy">'+L().puzzle.question+'</p><div class="stack">'+opts.map((o,i)=>'<button class="btn ghost reason-option" data-choice="'+i+'">'+o+'</button>').join('')+btn('cancel-reason','Not yet')+'</div></section></div>');ui.querySelectorAll('[data-choice]').forEach(e=>e.onclick=()=>judge(id,opts[+e.dataset.choice]));bind('cancel-reason',()=>{$('reason-modal').remove();accusation=null})}
function judge(id,reason){if(mode!=='walk'||accusation!==id)return;$('reason-modal')?.remove();accusation=null;if(id===target&&reason===L().puzzle.correct){fx('discover');catNoise('happy',true);unlock('spirits',index);startBattle()}else{attempts--;wrong++;fx('hurt');inspected=null;if(attempts<=0){finish('escaped');return}toast((id===target?'That explanation does not fit.':'The accusation does not hold.')+' '+attempts+' chances remain.');walkUI()}}
function pause(){if(mode!=='walk'&&mode!=='battle')return;paused=true;ui.insertAdjacentHTML('beforeend','<div class="cover" id="pause-modal"><section class="panel"><div class="kicker">Journey paused</div><h2 class="title">Catch your breath.</h2><div class="stack">'+btn('resume-play','Continue','primary')+btn('guide','Controls')+btn('quit','Return to title')+'</div></section></div>');bind('resume-play',()=>{$('pause-modal').remove();paused=false;lastFrame=performance.now()});bind('guide',help);bind('quit',()=>{if(confirm('Return to title? This level will restart when you continue.'))menu()})}
function sealScreen(){setMode('seal');sealPoints=[];sealUntil=performance.now()+Math.max(9000,14500-index*950);catNoise('happy',true);ui.innerHTML='<div class="cover"><section class="panel"><div class="kicker">Spirit subdued · '+L().yjp+'</div><h2 class="title">Trace the '+L().seal.toLowerCase()+'</h2><p class="copy">The spirit is vulnerable. Trace the talisman in one continuous stroke, starting at the bright dot, to seal the defeated yokai before it recovers.</p><div class="rune-board"><canvas id="rune" width="320" height="320" aria-label="Trace the glowing shape"></canvas></div><div class="small" id="seal-time">'+Math.ceil((sealUntil-performance.now())/1000)+' seconds</div><div class="progress" style="margin:6px 0 11px"><div id="seal-progress" style="width:100%"></div></div><div class="row">'+btn('seal-redo','Clear')+btn('seal-skip','Leave unsealed','ghost')+'</div></section></div>';let r=$('rune'),active=false;const coord=e=>{const b=r.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};r.onpointerdown=e=>{e.preventDefault();r.setPointerCapture(e.pointerId);active=true;sealPoints=[coord(e)];drawSeal()};r.onpointermove=e=>{if(active){sealPoints.push(coord(e));drawSeal()}};r.onpointerup=e=>{if(!active)return;active=false;sealPoints.push(coord(e));if(checkSeal(sealPoints,L().shape)){sealBonus=true;fx('discover');catNoise('happy',true);finish('won')}else{toast('The seal did not close. Try again.');drawSeal()}};r.onpointercancel=()=>{active=false};bind('seal-redo',()=>{sealPoints=[];drawSeal()});bind('seal-skip',()=>finish('won'));drawSeal();sealTimer=setInterval(()=>{if(mode!=='seal')return;let left=Math.max(0,sealUntil-performance.now());$('seal-time').textContent=Math.ceil(left/1000)+' seconds';$('seal-progress').style.width=(left/Math.max(9000,14500-index*950)*100)+'%';if(left<=0)finish('won')},100)}
function drawSeal(){let g=$('rune')?.getContext('2d');if(!g)return;g.clearRect(0,0,320,320);g.strokeStyle='#8eaa9b40';g.lineWidth=1;for(let x=40;x<320;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,320);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(320,x);g.stroke()}const line=(pts,color,width)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]*320,p[1]*320):g.moveTo(p[0]*320,p[1]*320));g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.lineWidth=width;g.stroke()};line(L().shape,'#8b4934',8);g.fillStyle='#ffe5a1';g.beginPath();g.arc(L().shape[0][0]*320,L().shape[0][1]*320,8,0,Math.PI*2);g.fill();if(sealPoints.length>1)line(sealPoints,'#29604d',6)}
function resample(p,n=30){let ds=[0];for(let i=1;i<p.length;i++)ds.push(ds[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));let total=ds.at(-1);if(total<.02)return [];let out=[],j=1;for(let i=0;i<n;i++){let d=total*i/(n-1);while(j<ds.length-1&&ds[j]<d)j++;let a=p[j-1],b=p[j],k=(d-ds[j-1])/(ds[j]-ds[j-1]||1);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}return out}
export function checkSeal(points,shape){let a=resample(points),b=resample(shape);if(a.length!==b.length||a.length<2)return false;let err=a.reduce((s,p,i)=>s+Math.hypot(p[0]-b[i][0],p[1]-b[i][1]),0)/a.length;return err<(.17-index*.006)&&Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<.25&&Math.hypot(a.at(-1)[0]-b.at(-1)[0],a.at(-1)[1]-b.at(-1)[1])<.3}
function startBattle(){setMode('battle');let d=L().duel;let hp=d.hp;
 battle={player:d.player,maxPlayer:d.player,enemy:Math.max(1,hp-4),maxEnemy:hp,phase:'idle',phaseTime:0,delay:rand(d.idle[0],d.idle[1]),wind:0,open:0,rigid:0,action:0,actionDuration:0,actionKind:'',enemyAction:0,enemyEvade:0,perfect:0,hits:0,swipes:0,message:sealBonus?'Seal weakened the spirit.':'',msgTime:2.0,flashed:0,tutorial:index===0,move:null,comboIndex:0,comboClean:true,invul:0,lastDodge:-99,clock:0,impactDone:false,visual:{},lastMove:-1,hitstop:0,hitEffect:0,hitPower:0,injury:0};
 fx('ghost');catNoise('curious',true);battleUI()}
function battleUI(){ui.innerHTML='<div class="hud duel-hud"><div class="hud-top"><div class="titlegroup"><div class="kicker">DUEL '+(index+1)+' / 6 · '+L().yjp+'</div><div class="hud-title">'+L().yokai+'</div></div></div><div class="hp-row"><div class="hpbox"><span id="player-hp-label">'+C().name+'</span><div class="hp-track"><div id="player-hp" class="hp-fill"></div></div></div><div class="hpbox"><span id="enemy-hp-label">'+L().yokai+'</span><div class="hp-track"><div id="enemy-hp" class="hp-fill enemyhp"></div></div></div></div></div><div class="duel-feedback" id="duel-feedback"><span id="battle-prompt"></span></div>'+(battle.tutorial?'<div class="duel-tutorial" id="duel-tutorial"><section class="panel"><div class="kicker">First duel</div><h2 class="title">Read the spirit.</h2><div class="gesture-demo"><span>←</span><div><b>Dodge</b><small>Swipe left just before impact.</small></div></div><div class="gesture-demo"><span>→</span><div><b>Paw strike</b><small>Swipe right when the spirit staggers.</small></div></div><p class="copy">Premature strikes leave you exposed. Some spirits feint or strike several times. Wait for the last attack before countering.</p><div class="tutorial-ready">Tap anywhere to begin.</div></section></div>':'');updateBattleHUD()}
function updateBattleHUD(){if(!battle||!$('player-hp'))return;let b=battle;$('player-hp').style.width=(b.player/b.maxPlayer*100)+'%';$('enemy-hp').style.width=(b.enemy/b.maxEnemy*100)+'%';$('player-hp-label').textContent=C().name+' · '+b.player+'/'+b.maxPlayer;$('enemy-hp-label').textContent=L().yokai+' · '+b.enemy+'/'+b.maxEnemy;let p=$('battle-prompt');if(p){p.textContent=b.msgTime>0?b.message:b.phase==='exposed'?'Counter now!':'';$('duel-feedback')?.classList.toggle('open',b.phase==='exposed')}}
function msg(s,t=1.1){battle.message=s;battle.msgTime=t}
function chooseAttack(){
 let b=battle,d=L().duel;let n=Math.floor(Math.random()*d.moves.length);if(n===b.lastMove&&d.moves.length>1)n=(n+1+Math.floor(Math.random()*(d.moves.length-1)))%d.moves.length;
 b.lastMove=n;b.move=d.moves[n];b.comboIndex=0;b.comboClean=true;b.impactDone=false;b.phaseTime=0;
 if(b.move.feint){b.phase='feint';b.wind=b.move.feint+(assist?.13:0)}else{b.phase='wind';b.wind=b.move.wind+(assist?.22:0)+rand(-.035,.07)}
}
function setIdle(b,delay){b.phase='idle';b.phaseTime=0;b.open=0;b.delay=delay??rand(...L().duel.idle);b.move=null;b.comboIndex=0}
function setAction(b,kind,duration){b.actionKind=kind;b.actionDuration=duration;b.action=duration}
function battleInput(dir){
 if(mode!=='battle'||paused||!battle||battle.tutorial)return;let b=battle,d=L().duel;if(b.finishing||b.rigid>0||b.action>0)return;b.swipes++;
 if(dir<0){setAction(b,'dodge',.36);b.invul=.38+(assist?.09:0);b.lastDodge=b.clock;fx('dodge');if(Math.random()<.28)catNoise('curious');if(b.phase==='idle'||b.phase==='feint'){b.rigid=.23;msg('Too early.',.65)}}
 else {
  setAction(b,'slap',.38);
  // Resolve at the extended-paw keyframe, not at the initial gesture.
  let counter=b.phase==='exposed'&&b.open>0,evade=clamp(d.evade+(b.phase==='wind'?.11:0)+(b.phase==='strike'?.20:0)-(b.phase==='recover'?.14:0),.12,.94);
  b.pendingStrike={counter,hit:counter||Math.random()>=evade,damage:counter?d.counter:index===0?4:index<3?3:2};
 }
 updateBattleHUD()
}
function resolveStrike(b){
 const p=b.pendingStrike;if(!p)return;b.pendingStrike=null;
 if(!p.hit){b.rigid=.79+index*.055;b.enemyEvade=.46;msg('Missed — off balance.',1);fx('dodge');if(b.phase==='idle')b.delay=Math.min(b.delay,b.phaseTime+.15);return}
 const dmg=p.damage;b.enemy=Math.max(0,b.enemy-dmg);b.hits++;b.enemyAction=p.counter?.42:.24;b.rigid=p.counter?.30:.47;fx('hit');catNoise('slap',true);b.hitstop=p.counter?.07:.04;b.hitEffect=p.counter?.50:.39;b.hitPower=dmg;msg((p.counter?'COUNTER · ':'Glancing hit · ')+dmg,p.counter?1:.8);
 if(b.enemy<=0){b.phase='exposed';b.phaseTime=0;b.open=2;b.finishing=.60;return}
 if(p.counter)setIdle(b,rand(.8,1.28))
}
function resolveImpact(b){
 let move=b.move,d=L().duel,perfectWindow=move.window+(assist?.12:0),timed=b.clock-b.lastDodge,evaded=b.invul>0,perfect=evaded&&timed<=perfectWindow+.095;
 b.impactDone=true;
 if(evaded){if(perfect){b.perfect++;streak++;turns++;msg('Perfect dodge',.78);fx('discover')}else{msg('Dodged',.7);fx('dodge')}}
 else{b.comboClean=false;b.player=Math.max(0,b.player-move.damage);b.flashed=.35;b.injury=.50;b.hitstop=.075;b.rigid=Math.max(b.rigid,.27);b.action=0;b.actionKind='';b.pendingStrike=null;msg('−'+move.damage+' HP',.85);fx('hurt');catNoise('hurt',true);if(b.player<=0){finish('lost');return}}
 b.lastImpactPerfect=perfect;
}
function updateBattle(dt){
 let b=battle;if(!b||paused||b.tutorial)return;b.hitEffect=Math.max(0,b.hitEffect-dt);b.injury=Math.max(0,b.injury-dt);if(b.hitstop>0){b.hitstop=Math.max(0,b.hitstop-dt);return}if(b.finishing){b.finishing-=dt;if(b.finishing<=0){sealScreen();return}}b.clock+=dt;b.phaseTime+=dt;b.action=Math.max(0,b.action-dt);b.rigid=Math.max(0,b.rigid-dt);b.invul=Math.max(0,b.invul-dt);b.enemyAction=Math.max(0,b.enemyAction-dt);b.enemyEvade=Math.max(0,b.enemyEvade-dt);b.msgTime=Math.max(0,b.msgTime-dt);b.flashed=Math.max(0,b.flashed-dt);
 if(b.pendingStrike&&b.actionKind==='slap'&&b.actionDuration-b.action>=.19){resolveStrike(b);if(b.finishing){updateBattleHUD();return}}
 if(b.phase==='idle'&&b.phaseTime>=b.delay)chooseAttack();
 else if(b.phase==='feint'&&b.phaseTime>=b.wind){b.phase='wind';b.phaseTime=0;b.wind=b.move.wind*.78+(assist?.24:0)}
 else if(b.phase==='wind'&&b.phaseTime>=b.wind){b.phase='strike';b.phaseTime=0;b.impactDone=false}
 else if(b.phase==='strike'){
  if(!b.impactDone&&b.phaseTime>=.105){resolveImpact(b);if(mode!=='battle')return}
  if(b.phaseTime>=.27){let combos=b.move.combo||[];
   if(b.comboIndex<combos.length){let w=combos[b.comboIndex++];b.phase='wind';b.phaseTime=0;b.wind=w+(assist?.23:0);b.impactDone=false;if(b.lastImpactPerfect)msg('Again!',.47)}
   else if(b.lastImpactPerfect&&b.comboClean){b.phase='exposed';b.phaseTime=0;b.open=b.move.open+(assist?.35:0);msg('Opening!',.75)}
   else{b.phase='recover';b.phaseTime=0}
  }
 }else if(b.phase==='exposed'){b.open=Math.max(0,b.open-dt);if(b.open<=0)setIdle(b)}
 else if(b.phase==='recover'&&b.phaseTime>=L().duel.recover)setIdle(b);
 updateBattleHUD()
}
function photoVariant(r){if(r.outcome==='escaped')return r.examined<8?0:1;if(r.outcome==='lost')return r.quest?3:2;if(!r.seal)return r.quest?5:4;let skilled=r.health>=.5;return r.quest?(skilled?9:8):(skilled?7:6)}
function finish(outcome){
 const r={index,outcome,seal:outcome==='won'&&sealBonus,examined:seen.size,attempts,perfect:battle&&outcome!=='escaped'?battle.perfect:0,health:battle&&outcome!=='escaped'?battle.player/battle.maxPlayer:0,quest:quest.done,story:quest.story};
 r.photo=photoVariant(r);results.push(r);let photoId=index*10+r.photo;if(!Object.prototype.hasOwnProperty.call(collection.photoWear,photoId))collection.photoWear[photoId]=collection.equipped;unlock('photos',photoId);if(outcome!=='escaped')unlock('spirits',index);if(outcome==='won'){fx('win');catNoise('happy',true)}else{fx('hurt');if(outcome==='lost')catNoise('hurt',true);else catNoise('curious',true)}
 setMode('postcard');let image=makePostcard(index,coat,outcome,r.photo),memory=E().photos[r.photo];postcards[index]=image;let message=outcome==='won'?L().win:outcome==='lost'?L().loss:L().escape;let state=outcome==='won'?(r.seal?'Spirit sealed':'Spirit subdued · escaped seal'):outcome==='lost'?'Spirit prevailed':'Disguise escaped';
 ui.innerHTML='<div class="cover"><section class="panel postcard-panel"><div class="kicker">思い出 '+(index+1)+' / 6 · '+state+'</div><h2 class="title">'+memory[0]+'</h2><div class="postcard"><img src="'+image+'" alt="'+memory[0]+'"><div class="postcard-cap"><span>'+L().place+' · '+C().name+'</span><span class="seal">写真 '+String(r.photo+1).padStart(2,'0')+' / 10</span></div></div><p class="copy"><b>'+memory[1]+'</b> '+message+'</p><div class="detail"><div>'+L().yokai+' · '+L().yjp+'</div><div>'+r.examined+' examined · '+r.perfect+' perfect dodges · '+(r.seal?'Sealed':'Unsealed')+'</div><div>'+(r.quest?'✓ Keepsake returned':'Keepsake not returned')+' · '+(r.story?'Story heard':'Story not heard')+'</div><div class="small">Photo added to the album in all four cat colours.</div></div>'+btn('next',index===5?'View your adventure':'On to the next loop','primary')+'</section></div>';
 index++;checkpoint();bind('next',startLevel)
}
const photoCache=new Map();
const PHOTO_POSES=[0,4,2,3,6,1,7,5,8,9],PHOTO_X=[.56,.54,.63,.61,.55,.59,.63,.56,.55,.59],PHOTO_Y=[.89,.86,.88,.86,.89,.85,.89,.89,.87,.89];
function makePostcard(i,c,outcome,variant){
 let v=Number.isInteger(variant)?variant:outcome==='won'?6:outcome==='lost'?2:0,photoId=i*10+v,worn=Object.prototype.hasOwnProperty.call(collection.photoWear,photoId)?collection.photoWear[photoId]:collection.equipped,accessory=ACCESSORIES.find(a=>a.id===worn),k=i+'-'+c+'-'+v+'-'+(worn||'none');if(photoCache.has(k))return photoCache.get(k);
 let cv=document.createElement('canvas');cv.width=640;cv.height=495;let g=cv.getContext('2d');g.fillStyle='#253830';g.fillRect(0,0,640,495);
 let bg=imgs['photo'+i+'-'+v];if(!ready(bg))bg=imgs['bg'+i];if(ready(bg))cover(g,bg,0,0,640,495,1,.5,.55);
 let pose=PHOTO_POSES[(v+i*2)%10],cat=imgs[COATS[c].file+'-photo'+pose],actual=ready(cat);if(!actual)cat=imgs[COATS[c].file];let x=640*PHOTO_X[(v+i)%10],y=495*PHOTO_Y[v],h=clamp(165+(v%4)*9,130,205),w=ready(cat)?h*cat.naturalWidth/cat.naturalHeight:h*.7;
 if(w>275){h*=275/w;w=275}g.save();g.globalAlpha=.36;g.fillStyle='#211b19';g.beginPath();g.ellipse(x,y-3,Math.max(27,w*.47),Math.max(5,h*.045),0,0,7);g.fill();g.restore();
 if(ready(cat))sprite(g,cat,x,y,h,false,1,1,0);else drawFallbackCat(g,x,y,h,COATS[c].color);
 // Keep the keepsake visible on appropriate upright portraits.
 if([0,3,7,8].includes(pose))drawAccessory(g,x,y,h,accessory,false,0);
 let vg=g.createLinearGradient(0,0,0,495);vg.addColorStop(0,'#1d161b33');vg.addColorStop(.25,'#0000');vg.addColorStop(.77,'#0000');vg.addColorStop(1,'#17120c57');g.fillStyle=vg;g.fillRect(0,0,640,495);
 g.fillStyle='#fff0cddd';g.font='bold 13px serif';g.fillText('猫結界  写真帖',17,23);g.textAlign='right';g.font='12px Georgia';g.fillText(String(i+1)+'.'+String(v+1).padStart(2,'0'),623,23);
 let data=cv.toDataURL('image/jpeg',.85);if(actual&&ready(imgs['photo'+i+'-'+v])){if(photoCache.size>45)photoCache.delete(photoCache.keys().next().value);photoCache.set(k,data)}return data
}
function finalScreen(){
 setMode('final');let won=results.filter(r=>r.outcome==='won').length,found=results.filter(r=>r.outcome!=='escaped').length,perfect=results.reduce((s,r)=>s+(r.perfect||0),0),seals=results.filter(r=>r.seal).length,quests=results.filter(r=>r.quest).length,stories=results.filter(r=>r.story).length;
 let score=won*100+found*30+seals*20+perfect*5+quests*25+stories*10,rank=won===6&&seals===6?'Keeper of the Six Gates':won>=4?'Moonlit Guardian':won>=2?'Spirit Chaser':'Brave Little Wanderer';
 unlock('endings','return');if(seals===6)unlock('endings','keeper');if(quests===6&&stories===6&&results[5]?.seal)unlock('endings','kindness');if(seals===6&&results.every(r=>r.health>=.5))unlock('endings','perfect');if(won===0)unlock('endings','wanderer');
 if(quests===6&&stories===6&&results[5]?.seal)rank='The Bell of Six Memories';checkpoint();
 ui.innerHTML='<div class="screen final-scroll" style="justify-content:center"><section class="results" id="sharecard"><div class="kicker">猫結界 · SIX LOOPS · 写真帖</div><div class="result-top"><img src="assets/'+C().file+'.webp" alt="'+C().label+' cat"><div><div class="score">'+score+'</div><div class="small">Journey score</div></div></div><h2 class="title">'+rank+'</h2><div class="stats"><div><strong>'+won+'/6</strong><small>Won</small></div><div><strong>'+seals+'/6</strong><small>Sealed</small></div><div><strong>'+quests+'/6</strong><small>Quests</small></div><div><strong>'+perfect+'</strong><small>Perfect dodges</small></div></div><div class="results-grid">'+LEVELS.map((l,i)=>{let r=results.find(x=>x.index===i),o=r?.outcome||'escaped',v=r?.photo??photoVariant(r||{outcome:'escaped',examined:0});return '<div class="memory"><img src="'+(postcards[i]||makePostcard(i,coat,o,v))+'" alt="'+EXTRAS[i].photos[v][0]+'"><span>'+(r?.seal?'印':o==='won'?'✓':o==='lost'?'♡':'·')+'</span><b>'+EXTRAS[i].photos[v][0]+'</b></div>'}).join('')+'</div><div class="small">'+C().label+' cat · '+collection.photos.length+'/60 photos collected · '+wrong+' wrong call-outs'+(assist?' · Relaxed timing':'')+'</div><div class="small">hiuwo.github.io/neko-kekkai/</div></section><div class="stack">'+btn('end-album','Open photo album · '+collection.photos.length+'/60','primary')+btn('replay','Return to title')+'</div></div>';
 bind('replay',menu);bind('end-album',()=>openAlbum('final'))
}
function drawAccessory(g,x,y,h,item,back=false,rotation=0){
 if(!item||h<15)return;g.save();let headY=y-h*(back?.65:.77),headX=x+(back?0:h*.26),scale=h*.012;g.translate(headX,headY);g.rotate(rotation);g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';g.strokeStyle='#261c19aa';g.lineWidth=1.45;g.fillStyle=item.color;
 const ellipse=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.stroke()};
 if(item.kind==='ribbon'){g.beginPath();g.moveTo(0,8);g.lineTo(-12,1);g.lineTo(-11,15);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(0,8);g.lineTo(11,1);g.lineTo(12,15);g.closePath();g.fill();g.stroke();ellipse(0,8,3.8,3.5)}
 else if(item.kind==='towel'){g.fillStyle='#e4dfce';g.beginPath();g.roundRect(-11,-10,22,13,2);g.fill();g.stroke();g.strokeStyle='#3b7890';g.lineWidth=2;g.beginPath();g.moveTo(-8,-6);g.lineTo(8,-6);g.stroke()}
 else if(item.kind==='headband'){g.strokeStyle='#f3e6d2';g.lineWidth=5;g.beginPath();g.moveTo(-11,-4);g.quadraticCurveTo(0,1,11,-4);g.stroke();g.strokeStyle='#b43137';g.lineWidth=2;g.beginPath();g.moveTo(-10,-3);g.lineTo(10,-3);g.stroke();g.strokeStyle='#e9dacf';g.lineWidth=3;g.beginPath();g.moveTo(10,-3);g.lineTo(17,3);g.stroke()}
 else if(item.kind==='cap'){g.fillStyle='#253846';g.beginPath();g.roundRect(-13,-12,26,13,3);g.fill();g.stroke();g.fillStyle='#20232b';ellipse(2,1,14,3);g.fillStyle='#caa65b';ellipse(0,-5,3,3)}
 else if(item.kind==='bell'){g.strokeStyle='#943d35';g.lineWidth=3;g.beginPath();g.moveTo(-10,5);g.quadraticCurveTo(0,10,10,5);g.stroke();g.fillStyle='#d4a344';ellipse(0,11,5,5);g.strokeStyle='#705b39';g.beginPath();g.moveTo(-3,12);g.lineTo(3,12);g.stroke()}
 else {g.strokeStyle='#ceb47e';g.lineWidth=2;g.beginPath();g.moveTo(-9,5);g.quadraticCurveTo(0,10,9,5);g.stroke();g.fillStyle=item.color;g.beginPath();g.roundRect(-4,7,8,12,2);g.fill();g.stroke();g.fillStyle='#e9d5a3';g.font='7px serif';g.textAlign='center';g.fillText('守',0,15)}
 g.restore()
}
function openWardrobe(from){
 wardrobeReturn=from;if(from==='walk'){paused=true;document.getElementById('wardrobe-modal')?.remove()}else setMode('wardrobe');
 const html='<div class="cover" id="wardrobe-modal"><section class="panel collection-panel"><div class="kicker">衣装 · Wardrobe</div><h2 class="title">Little keepsakes</h2><p class="copy">Return missing belongings to unlock wearable treasures. Equip one at a time; your choice follows you through all six gates.</p><div class="ward-list">'+['none',...ACCESSORIES.map(a=>a.id)].map(id=>{let item=ACCESSORIES.find(a=>a.id===id),available=id==='none'||collection.accessories.includes(id),active=id==='none'?!collection.equipped:collection.equipped===id;return '<button class="ward-item '+(active?'active':'')+'" data-wear="'+id+'" '+(available?'':'disabled')+'><span class="ward-mark" style="--item:'+ (item?.color||'#a3b3aa')+'">'+(item?.jp||'無')+'</span><span><b>'+(item?.name||'No accessory')+'</b><small>'+(available?(active?'Equipped':'Available'):'Unlock in loop '+(item.level+1))+'</small></span><span>'+(active?'✓':available?'＋':'🔒')+'</span></button>'}).join('')+'</div>'+btn('ward-back','Back','primary')+'</section></div>';
 if(from==='walk')ui.insertAdjacentHTML('beforeend',html);else ui.innerHTML=html;
 ui.querySelectorAll('[data-wear]').forEach(e=>e.onclick=()=>{const id=e.dataset.wear;if(id!=='none'&&!collection.accessories.includes(id))return;collection.equipped=id==='none'?null:id;saveCollection();catNoise('happy',true);openWardrobe(from)});
 bind('ward-back',()=>{if(from==='walk'){document.getElementById('wardrobe-modal')?.remove();paused=false}else menu()})
}
function openAlbum(from='menu'){albumReturn=from;albumCoat=coat;albumTab='photos';albumLevel=0;showAlbum()}
function showAlbum(){setMode('album');
 let tabs='<div class="album-tabs">'+[['photos','写真 Photos'],['spirits','妖怪 Yokai'],['endings','結末 Endings']].map(([id,label])=>'<button class="album-tab '+(albumTab===id?'active':'')+'" data-tab="'+id+'">'+label+'</button>').join('')+'</div>';
 let body='';
 if(albumTab==='photos'){
  body='<div class="album-levels">'+LEVELS.map((l,i)=>'<button data-level="'+i+'" class="'+(i===albumLevel?'active':'')+'">'+(i+1)+'</button>').join('')+'</div><div class="album-sub"><b>'+LEVELS[albumLevel].place+'</b><span>'+collection.photos.filter(v=>Math.floor(v/10)===albumLevel).length+'/10</span></div><div class="album-coats">'+COATS.map((c,i)=>'<button data-photo-coat="'+i+'" class="'+(albumCoat===i?'active':'')+'"><img src="assets/'+c.file+'.webp" alt="">'+c.label+'</button>').join('')+'</div><div class="album-grid">'+EXTRAS[albumLevel].photos.map((ph,v)=>{let unlocked=collection.photos.includes(albumLevel*10+v);return '<button class="album-photo '+(unlocked?'unlocked':'locked')+'" data-photo="'+v+'" '+(unlocked?'':'disabled')+'>'+(unlocked?'<img src="'+makePostcard(albumLevel,albumCoat,'won',v)+'" alt="'+ph[0]+'">':'<div class="locked-photo"><span>封</span><small>'+String(v+1).padStart(2,'0')+'</small></div>')+'<b>'+(unlocked?ph[0]:'Unknown memory')+'</b><small>'+(unlocked?'Tap to view':PHOTO_HINTS[v])+'</small></button>'}).join('')+'</div>'
 }else if(albumTab==='spirits')body='<div class="bio-list">'+LEVELS.map((l,i)=>{let found=collection.spirits.includes(i);return '<article class="bio-card">'+(found?'<img src="assets/'+l.enemy+'.webp" alt="'+l.yokai+'"><div><h3>'+l.yokai+' · '+l.yjp+'</h3><p>'+EXTRAS[i].bio+'</p><p class="small">'+l.place+' · '+l.duel.moves.length+' combat patterns</p></div>':'<div class="locked-spirit">封</div><div><h3>Unknown spirit '+(i+1)+'</h3><p>Find its disguise in '+l.place+'.</p></div>')+'</article>'}).join('')+'</div>';
 else body='<div class="ending-list">'+ENDINGS.map(e=>'<article class="ending-card '+(collection.endings.includes(e.id)?'unlocked':'locked')+'"><div class="ending-seal">'+(collection.endings.includes(e.id)?'印':'封')+'</div><div><h3>'+(collection.endings.includes(e.id)?e.name:'Unknown ending')+'</h3><p>'+e.desc+'</p></div></article>').join('')+'</div><div class="kicker" style="margin-top:14px">六つの記憶 · Hidden story</div><div class="fragment-list">'+EXTRAS.map((e,i)=>'<p>'+ (collection.stories.includes(i)?'✓ '+e.quest.fragment:'・ Hear the optional story in loop '+(i+1))+'</p>').join('')+'</div>';
 ui.innerHTML='<div class="cover collection-cover"><section class="panel collection-panel"><div class="album-head"><div><div class="kicker">猫結界 · COLLECTION</div><h2 class="title">Neko Shashin</h2></div><div class="album-count">'+collection.photos.length+'<small>/ 60</small></div></div>'+tabs+'<div class="album-scroll">'+body+'</div>'+btn('album-back','Back','primary')+'</section></div>';
 ui.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{albumTab=b.dataset.tab;showAlbum()});ui.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{albumLevel=+b.dataset.level;showAlbum()});ui.querySelectorAll('[data-photo-coat]').forEach(b=>b.onclick=()=>{albumCoat=+b.dataset.photoCoat;showAlbum()});ui.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>showPhoto(+b.dataset.photo));bind('album-back',()=>albumReturn==='final'?finalScreen():menu())
}
function showPhoto(v){let ph=EXTRAS[albumLevel].photos[v];if(!collection.photos.includes(albumLevel*10+v))return;let html='<div class="cover" id="photo-modal"><section class="panel"><div class="kicker">写真 '+(albumLevel+1)+' · '+String(v+1).padStart(2,'0')+'</div><h2 class="title">'+ph[0]+'</h2><div class="postcard album-full"><img src="'+makePostcard(albumLevel,albumCoat,'won',v)+'" alt="'+ph[0]+'"></div><p class="copy">'+ph[1]+'</p><div class="album-coats">'+COATS.map((c,i)=>'<button data-view-coat="'+i+'" class="'+(albumCoat===i?'active':'')+'"><img src="assets/'+c.file+'.webp" alt="">'+c.label+'</button>').join('')+'</div>'+btn('photo-back','Back to album','primary')+'</section></div>';document.getElementById('photo-modal')?.remove();ui.insertAdjacentHTML('beforeend',html);ui.querySelectorAll('[data-view-coat]').forEach(b=>b.onclick=()=>{albumCoat=+b.dataset.viewCoat;showPhoto(v)});bind('photo-back',()=>{document.getElementById('photo-modal')?.remove();showAlbum()})}
// Projection and scene composition. Screen-space sprites sit on a continuous circular route;
// perspective scaling and occlusion follow their distance from the moving camera.
function cover(g,im,x,y,w,h,zoom=1,ax=.5,ay=.5){if(!ready(im))return;let s=Math.max(w/im.naturalWidth,h/im.naturalHeight)*zoom,iw=im.naturalWidth*s,ih=im.naturalHeight*s;g.drawImage(im,x-(iw-w)*ax,y-(ih-h)*ay,iw,ih)}
function sprite(g,im,x,y,h,flip=false,sx=1,sy=1,rot=0){if(!ready(im))return {x:x-h*.3,y:y-h,w:h*.6,h};let w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(x,y);g.rotate(rot);g.scale((flip?-1:1)*sx,sy);g.drawImage(im,-w/2,-h,w,h);g.restore();return{x:x-w*sx/2,y:y-h*sy,w:w*sx,h:h*sy}}
function shadow(x,y,w,h,alpha=.32){ctx.save();ctx.translate(x,y);ctx.scale(w,h);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(.55,'rgba(0,0,0,'+(alpha*.62)+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawFallbackCat(g,x,y,h,color){g.save();g.translate(x,y);g.fillStyle=color;g.beginPath();g.ellipse(0,-h*.35,h*.28,h*.35,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(0,-h*.72,h*.24,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-h*.21,-h*.75);g.lineTo(-h*.19,-h);g.lineTo(-h*.03,-h*.83);g.moveTo(h*.21,-h*.75);g.lineTo(h*.19,-h);g.lineTo(h*.03,-h*.83);g.fill();g.restore()}
function backdrop(i,t,zoom=1){ctx.fillStyle=['#233b3a','#503d2a','#57412f','#253537','#1e3c2d','#203830'][i];ctx.fillRect(0,0,W,H);let bg=imgs['bg'+i];if(ready(bg)){ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();cover(ctx,bg,0,0,W,H,zoom,.5,.50);ctx.restore()}else{let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#142a2f');g.addColorStop(.5,'#52695e');g.addColorStop(1,'#132a28');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
function worldWeather(i,t){ctx.save();if(i===0){ctx.strokeStyle='#d4ecdf36';ctx.lineWidth=.75;for(let k=0;k<50;k++){let x=mod(k*79.23+t*81,W),y=mod(k*132.41+t*(150+k%5*40),H);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+17);ctx.stroke()}}else if(i===1||i===4||i===5){for(let k=0;k<6;k++){let y=H*(.46+k*.09)+Math.sin(t*.28+k)*15,x=mod(k*143+t*9,W+180)-90;let g=ctx.createRadialGradient(x,y,0,x,y,W*.42);g.addColorStop(0,'#c0ded41a');g.addColorStop(1,'#c0ded400');ctx.fillStyle=g;ctx.fillRect(0,y-W*.42,W,W*.84)}}else if(i===2||i===3){for(let k=0;k<12;k++){let x=mod(k*97+t*6,W),y=mod(k*75-t*5,H);ctx.fillStyle='rgba(255,204,132,'+(.14+.14*Math.sin(t+k))+')';ctx.beginPath();ctx.arc(x,y,1.4,0,7);ctx.fill()}}ctx.restore()}
// A static photograph is only the far horizon. Textured ground and storefront
// planes are ray-projected from world coordinates so their texture actually
// scrolls past the camera, in either direction, without zoom pulses.
const floorTiles=new Map();
function floorTile(i){if(floorTiles.has(i))return floorTiles.get(i);let im=imgs['floor'+i];if(!ready(im))return null;let cv=document.createElement('canvas'),tile=144;cv.width=tile*26;cv.height=tile*3;let g=cv.getContext('2d');for(let r=0;r<3;r++)for(let c=0;c<26;c++){g.save();g.translate((c+(c%2))*tile,(r+(r%2))*tile);g.scale(c%2?-1:1,r%2?-1:1);g.drawImage(im,0,0,tile,tile);g.restore()}let entry={cv,tile};floorTiles.set(i,entry);return entry}
function projectWorld(x,z,height=0,g){return {x:W*.5+g.f*x/z,y:g.horizon+g.f*(g.cam-height)/z}}
function geometry(i){let sc=LEVELS[i].scene,f=Math.max(W*.88,H*.30),cam=2.35,horizon=H*sc.horizon+(i===4?Math.sin(cameraTravel*2.7)*walk*1.7:Math.sin(gait*Math.PI)*walk*.7);return{...sc,f,cam,horizon}}
function renderRolling(i,t,g){
 backdrop(i,t,1.025);
 let horizon=g.horizon,f=g.f,cam=g.cam,maxZ=44,near=1.2,y0=Math.max(horizon+f*cam/maxZ,horizon+1),tile=floorTile(i);
 if(tile){
  let {cv,tile:ts}=tile;
  for(let y=Math.ceil(y0);y<H;y+=3){let z=f*cam/(y-horizon),zNext=f*cam/(y+3-horizon);let span=W*z/f,sw=span/g.floor*ts,sy=mod((cameraTravel+zNext)/g.floor,2)*ts,sh=clamp((z-zNext)/g.floor*ts,1,ts*.85);sw=Math.min(sw,cv.width-2);let sx=(cv.width-sw)/2;
   ctx.drawImage(cv,sx,sy,sw,sh,0,y,W,Math.min(3.3,H-y+.2));
  }
  ctx.fillStyle='rgba(8,16,19,.17)';ctx.fillRect(0,y0,W,H-y0);
 }else{let grd=ctx.createLinearGradient(0,y0,0,H);grd.addColorStop(0,'#62716a');grd.addColorStop(1,'#182522');ctx.fillStyle=grd;ctx.fillRect(0,y0,W,H-y0)}
 // Perspective edge strips: where the walking lane meets its surroundings.
 function laneStrip(x1,x2,color){let a=projectWorld(x1,maxZ,0,g),b=projectWorld(x2,maxZ,0,g),c=projectWorld(x2,near,0,g),d=projectWorld(x1,near,0,g);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fill()}
 if(i===0){laneStrip(-g.width,-g.width*.70,'#302b2969');laneStrip(g.width*.70,g.width,'#302b2969');laneStrip(-g.width*.70,-g.width*.68,'#adaca045');laneStrip(g.width*.68,g.width*.70,'#adaca045')}
 if(i===3){laneStrip(g.width*.64,g.width*.79,'#c9a644bc');laneStrip(g.width*.84,g.width,'#11191bb8')}
 if(i===4){for(let k=0;k<60;k++){let z=.8+k*.8-mod(cameraTravel,.8);if(z<1.4||z>maxZ)continue;let a=projectWorld(-g.width,z,0,g),b=projectWorld(g.width,z,0,g);ctx.fillStyle='rgba(4,8,6,'+clamp(.42-z*.007,.12,.42)+')';ctx.fillRect(a.x,a.y,b.x-a.x,Math.max(.6,4.5/z))}}
 let wall=imgs['wall'+i];if(ready(wall)){
  for(let side of [-1,1]){
   // Perspective-correct vertical wall strips; repeating physical storefronts.
   for(let q=1;q<W*.5+2;q+=3){let z=f*g.width/q;if(z>46)continue;let x=W*.5+side*q-(side===-1?3:0),yBottom=horizon+f*cam/z,yTop=horizon+f*(cam-g.wall)/z;
    let u=mod((cameraTravel+z)/g.facade+(side===1?.46:0),1),srcX=side===1?Math.floor(u*(wall.naturalWidth-1)):Math.floor((1-u)*(wall.naturalWidth-1));
    let step=Math.max(1,Math.min(wall.naturalWidth-srcX,Math.ceil(wall.naturalWidth*(f*g.width/(q*q)*3)/g.facade)));
    ctx.globalAlpha=clamp((46-z)/8,0,1);ctx.drawImage(wall,srcX,0,step,wall.naturalHeight,x,yTop,3.2,yBottom-yTop);ctx.globalAlpha=1;
    let mist=clamp((z-7)/65,0,.52);ctx.fillStyle='rgba(10,17,18,'+(side===-1?.18:.10)+')';ctx.fillRect(x,yTop,3.2,yBottom-yTop);if(mist>0){ctx.globalAlpha=mist;ctx.fillStyle=g.fog;ctx.fillRect(x,yTop,3.2,yBottom-yTop);ctx.globalAlpha=1}
   }
  }
 }
 // Torii are world-space structures, not fixed stickers.
 if(i===4){for(let k=6;k>=0;k--){let z=5+k*9-mod(cameraTravel,9);if(z<2.2||z>44)continue;let col='#6f3329',a=projectWorld(-g.width*.8,z,0,g),b=projectWorld(g.width*.8,z,0,g),at=projectWorld(-g.width*.8,z,3.5,g),bt=projectWorld(g.width*.8,z,3.5,g),w=Math.max(1,f*.19/z);ctx.globalAlpha=clamp(1-z/56,.2,.95);ctx.fillStyle=col;ctx.fillRect(a.x-w/2,at.y,w,a.y-at.y);ctx.fillRect(b.x-w/2,bt.y,w,b.y-bt.y);ctx.fillRect(at.x-w*2,at.y-w*.9,bt.x-at.x+w*4,w*1.7);ctx.fillStyle='#382c25';ctx.fillRect(at.x-w*2.3,at.y-w*1.15,bt.x-at.x+w*4.6,w*.42);ctx.fillStyle=col;ctx.fillRect(at.x-w*.5,at.y+w*3,bt.x-at.x+w,w*.8);ctx.globalAlpha=1}}
 // Blend the far static photo with the textured planes and add atmospheric depth.
 let fog=ctx.createLinearGradient(0,horizon-H*.035,0,horizon+H*.24);fog.addColorStop(0,g.fog+'00');fog.addColorStop(.22,g.fog+'40');fog.addColorStop(.56,g.fog+'18');fog.addColorStop(1,g.fog+'00');ctx.fillStyle=fog;ctx.fillRect(0,horizon-H*.035,W,H*.275);
}
function npcWalk(im,x,y,h,flip,step,t,speed,sy=1,rot=0){
 if(!ready(im))return {x:x-h*.3,y:y-h,w:h*.6,h};let w=h*im.naturalWidth/im.naturalHeight,ph=im.naturalHeight,cut=Math.floor(ph*.66),swing=Math.sin(step)*Math.min(4.8,h*.037),bob=(1-Math.cos(step*2))*.5*h*.019;
 ctx.save();ctx.translate(x,y-bob);ctx.rotate(rot);ctx.scale(flip?-1:1,sy);
 if(speed>0){
  // Upper body and two subtly articulated leg sections. The in-world motion
  // and contact shadows follow the stride rather than sliding a rigid sprite.
  let upper=h*(cut/ph),lower=h-upper,hw=im.naturalWidth/2;
  ctx.drawImage(im,0,0,im.naturalWidth,cut,-w/2+Math.sin(step)*h*.006,-h,w,upper+1);
  ctx.drawImage(im,0,cut,Math.ceil(hw),ph-cut,-w/2+swing,-lower,w/2+1,lower);
  ctx.drawImage(im,Math.floor(hw),cut,im.naturalWidth-Math.floor(hw),ph-cut,-swing,-lower,w/2+1,lower);
 }else{ctx.drawImage(im,-w/2,-h,w,h)}
 ctx.restore();return{x:x-w/2,y:y-h*sy,w,h:h*sy}
}
function drawAnomaly(a,x,y,h,t,pulse){
 if(!pulse||!a.anomaly)return;let type=a.anomaly.type;ctx.save();
 if(type==='rain'){ctx.strokeStyle='#d8f2f3a3';ctx.lineWidth=Math.max(.7,h*.007);for(let k=0;k<4;k++){let r=mod(t*1.25+k*.23,1);let dx=Math.sin(k*2.7)*h*.18,yy=y-h*(.48+r*.39);ctx.beginPath();ctx.moveTo(x+dx,yy);ctx.lineTo(x+dx+1,yy-4-h*.013);ctx.stroke()}}
 if(type==='tail'){ctx.strokeStyle='#9c754d58';ctx.lineWidth=Math.max(1,h*.025);for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x,y-h*.08);ctx.quadraticCurveTo(x-h*(.19+k*.055),y-h*(.12+k*.045),x-h*(.25+k*.08),y-h*(.22+k*.035));ctx.stroke()}}
 if(type==='face'){ctx.fillStyle='#c3cfcb45';ctx.beginPath();ctx.ellipse(x+h*.035,y-h*.85,h*.044,h*.061,0,0,7);ctx.fill()}
 if(type==='reverse'||type==='paws'){ctx.fillStyle='#171b176e';for(let k=0;k<4;k++){let xx=x+(k%2?1:-1)*h*.045,yy=y+5+k*h*.042;ctx.beginPath();ctx.ellipse(xx,yy,h*.029,h*.017,0,0,7);ctx.fill();if(type==='paws'){for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(xx+(j-1)*h*.025,yy-h*.029,h*.01,0,7);ctx.fill()}}}}
 ctx.restore()
}
function drawWalk(t){
 let i=index,g=geometry(i);renderRolling(i,t,g);hitboxes=[];
 // Additional small ambient silhouettes: fallen leaves, paper scraps and ground clutter in world space.
 for(let k=0;k<18;k++){let z=mod(3+k*5.4-cameraTravel,96);if(z<1.5||z>30)continue;let xx=(k%2?-1:1)*g.width*(.88+(k%3)*.045),q=projectWorld(xx,z,0,g),size=clamp(g.f*.035/z,1,8);ctx.save();ctx.globalAlpha=.4;ctx.fillStyle=['#b9a38b','#92856c','#e3c98c','#a6aab0','#886747','#d0bf9b'][i];ctx.translate(q.x,q.y);ctx.rotate(k*1.6);ctx.fillRect(-size,-size*.45,size*1.7,size*.9);ctx.restore()}
 let things=route.filter(s=>!(quest.picked&&s.id===E().quest.item)).map(s=>{let offset=s.speed?Math.sin(t*.32+s.phase)*s.speed*4.5:0;return {...s,z:mod(s.pos+offset-cameraTravel,96)}}).filter(s=>s.z>1.3&&s.z<47).sort((a,b)=>b.z-a.z);
 for(let s of things){let a=L().actors[s.id],z=s.z,lane=s.lane*g.width*(a.kind==='prop'?.82+(s.id%3)*.045:.63),step=t*(a.walk?5.2:1)+s.phase;
  let px=lane+(a.walk?Math.sin(t*.42+s.phase)*.19:0),p=projectWorld(px,z,0,g),x=p.x,y=p.y,h=g.f*a.height/z;if(y<g.horizon-2||y>H+150||x<-h||x>W+h)continue;
  let pulse=s.id===target&&mod(t+s.phase,5.7)>4.70,sy=pulse&&a.anomaly?.type==='neck'?1.06:1,shift=0,light=g.light;
  shadow(x,y,Math.max(3,h*.26),Math.max(1.5,h*.056),.62);
  if(pulse&&a.anomaly?.type==='neck')shadow(x+h*.18,y-h*.035,h*.43,h*.04,.44);
  // Atmosphere is depth-dependent. Surface colour temperature follows the scene.
  ctx.globalAlpha=clamp(1-(z-7)/56,.47,1);ctx.filter='brightness('+light+') saturate('+(.76+Math.max(0,12-z)*.012)+')';
  let image=imgs[a.sprite],bounds=a.walk?npcWalk(image,x,y,h,s.lane>0,step,t,s.speed,sy,Math.sin(step)*.009):sprite(ctx,image,x,y,h,false,1,sy,0);
  ctx.filter='none';ctx.globalAlpha=1;drawAnomaly(a,x,y,h,t,pulse);
  if(z<18&&x>=-5&&x<=W+5){let bw=Math.max(bounds.w,23),bh=Math.max(bounds.h,28);hitboxes.push({id:s.id,z,x:x-bw/2-9,y:y-bh-8,w:bw+18,h:bh+16});if(z<7||s.id===inspected){ctx.font='10px system-ui';let tw=Math.min(W*.46,ctx.measureText(a.name).width+10),lx=clamp(x-tw/2,3,W-tw-3),ly=Math.max(116,bounds.y-16);ctx.fillStyle='#111b1ca8';ctx.fillRect(lx,ly,tw,15);ctx.fillStyle=seen.has(s.id)?'#bac7ba':'#e1dbc9';ctx.textAlign='center';ctx.fillText(a.name,lx+tw/2,ly+10,tw-4)}}
 }
 let catZ=g.f*g.cam/(H*.815-g.horizon),catP=projectWorld(0,catZ,0,g),catH=g.f*.75/catZ,cy=catP.y-Math.abs(Math.sin(gait*Math.PI))*walk*2.8;
 shadow(W*.5,catP.y,catH*.39,catH*.105,.72);
 let frames=C().file==='ginger'?16:8,cycle=frames===16?4:2,phase=mod(gait*cycle,frames),frame=Math.floor(phase),next=mod(frame+1,frames),frac=phase-frame,back=imgs[C().file+'-back'],pose=imgs[C().file+'-gait'+frame],nextPose=imgs[C().file+'-gait'+next];
 let cat=walk>.045&&ready(pose)?pose:back;if(ready(cat)){ctx.filter='brightness('+Math.min(1.16,g.light+.12)+') saturate(.85)';let bob=walk>.045?Math.sin(gait*Math.PI/2)*walk*.025:Math.sin(t*2)*.008;sprite(ctx,cat,W*.5,cy,catH,false,1,1,bob);if(walk>.06&&ready(nextPose)&&frac>.35){ctx.globalAlpha=smooth((frac-.35)/.65);sprite(ctx,nextPose,W*.5,cy,catH,false,1,1,bob);ctx.globalAlpha=1}ctx.filter='none';drawAccessory(ctx,W*.5,cy,catH,equipped(),true,0)}else drawFallbackCat(ctx,W*.5,cy,catH,C().color);
 worldWeather(i,t)
}
function smooth(p){p=clamp(p,0,1);return p*p*(3-2*p)}
function pulse(p){return Math.sin(Math.PI*clamp(p,0,1))}
function animatedPose(slot,key,x,y,h,t,flip=false,sx=1,sy=1,rot=0,maxWidth=W*.68){
 let b=battle,im=imgs[key];if(!ready(im))return false;let v=b.visual[slot];if(!v)b.visual[slot]=v={key,prev:key,at:t};if(v.key!==key){v.prev=v.key;v.key=key;v.at=t}
 let mix=smooth((t-v.at)/.045);let old=imgs[v.prev];let heightFor=a=>Math.min(h,maxWidth*a.naturalHeight/a.naturalWidth);
 if(mix<1&&ready(old)&&v.prev!==key){ctx.globalAlpha=1-mix;sprite(ctx,old,x,y,heightFor(old),flip,sx,sy,rot);ctx.globalAlpha=mix}
 sprite(ctx,im,x,y,heightFor(im),flip,sx,sy,rot);ctx.globalAlpha=1;return true
}
function drawBattle(t){
 backdrop(index,t,1.06);ctx.fillStyle='#101a1a23';ctx.fillRect(0,0,W,H);let b=battle;if(!b)return;
 let base=H*.76,px=W*.265,ex=W*.735,ph=Math.min(H*.235,W*.41),eh=Math.min(H*.35,W*.56),pShift=0,enemyShift=0,erot=0,esx=1,esy=1,pRot=0,pSy=1,pY=base,eY=base,ek=L().enemy,pk=C().file;
 let wind=b.phase==='wind'?smooth(b.phaseTime/Math.max(b.wind,.01)):0,attack=b.phase==='strike'?pulse(b.phaseTime/.27):0,style=b.move?.style||'tilt';
 if(b.phase==='feint'){wind=pulse(b.phaseTime/Math.max(b.wind,.01))*.8;ek+='-wind';enemyShift=W*.045*wind;erot=.05*wind}
 else if(b.phase==='wind'){ek+='-wind';enemyShift=W*(style==='coil'?.014:.035)*wind;
   if(style==='stomp'){eY-=H*.018*wind;esy=1+.075*wind;esx=.96}
   else if(style==='tail'||style==='dash'){eY+=H*.005*wind;esy=1-.10*wind;erot=.07*wind}
   else if(style==='coil'){esy=1+.05*wind;erot=-.035*wind}
   else if(style==='still'){enemyShift=0;esy=1-.025*wind;erot=0}
   else if(style==='fan'){erot=-.09*wind;enemyShift=W*.062*wind}
   else{erot=.13*wind;esy=1-.04*wind}
 }else if(b.phase==='strike'){ek+=b.phaseTime>.14&&ready(imgs[ek+'-follow'])?'-follow':'-attack';switch(style){
  case 'coil':enemyShift=-W*.075*attack;esx=1+.13*attack;erot=-.05*attack;break;
  case 'dash':enemyShift=-W*.245*attack;eY-=H*.035*attack;erot=-.09*attack;break;
  case 'stomp':enemyShift=-W*.105*attack;eY-=H*.04*Math.sin(Math.PI*Math.min(1,b.phaseTime/.145));esy=1+.06*attack;break;
  case 'fan':enemyShift=-W*.09*attack;erot=-.13*attack;break;
  case 'tail':enemyShift=-W*.18*attack;erot=-.10*attack;esx=1+.095*attack;break;
  case 'jab':case 'still':enemyShift=-W*.145*attack;erot=-.02*attack;break;
  default:enemyShift=-W*.14*attack;erot=-.16*attack;eY-=H*.015*attack;break;
 }}
 else if(b.phase==='exposed'){ek+=b.phaseTime>.18&&Math.sin(b.phaseTime*6)>.05&&ready(imgs[ek+'-stagger'])?'-stagger':'-vulnerable';let stagger=Math.exp(-b.phaseTime*3.0)*Math.sin(b.phaseTime*19);enemyShift=W*.045*stagger;erot=.08*stagger+.024*Math.sin(t*5);esy=.96+.015*Math.sin(t*4);eY+=H*.008;
  // A dim ring beneath the actual staggered body, not a flashing text cue.
  ctx.strokeStyle='#e2c27c78';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(ex+enemyShift,base,eh*.35,Math.max(3,eh*.048),0,0,7);ctx.stroke();for(let k=0;k<5;k++){let a=t*1.5+k*1.256;ctx.fillStyle='#f5dc92b0';ctx.beginPath();ctx.arc(ex+enemyShift+Math.cos(a)*eh*.24,base-eh*.38+Math.sin(a)*eh*.07,1.5+Math.sin(a)*.5,0,7);ctx.fill()}}
 else if(b.phase==='recover'){ek=b.phaseTime<.16?ek+'-vulnerable':ek;enemyShift=W*.035*Math.exp(-b.phaseTime*6)}
 else{eY+=Math.sin(t*2.1)*1.3;esy=1+Math.sin(t*2.2)*.008}
 if(b.enemyEvade>0){let a=pulse(1-b.enemyEvade/.46);enemyShift+=W*.19*a;erot+=.10*a;ek=L().enemy+'-wind';}
 if(b.enemyAction>0&&b.phase!=='strike'){let a=pulse(1-b.enemyAction/.42);enemyShift+=W*.04*a;erot+=.10*a;ek=L().enemy+'-vulnerable'}
 if(b.action>0){let progress=1-b.action/Math.max(.001,b.actionDuration),a=pulse(progress);if(b.actionKind==='dodge'){let f=C().file==='ginger'?6+Math.min(5,Math.floor(progress*6)):progress<.28?1:progress<.7?5:progress<.88?6:7;pk=ready(imgs[pk+'-combat'+f])?pk+'-combat'+f:pk+'-dodge';pShift=-W*.10*a;pRot=-.09*a;pSy=1-.04*a;pY+=H*.006*a}else if(b.actionKind==='slap'){let f=C().file==='ginger'?Math.min(5,Math.floor(progress*6)):Math.min(4,Math.floor(progress*6));pk=ready(imgs[pk+'-combat'+f])?pk+'-combat'+f:pk+'-slap';pShift=W*.19*a;pRot=.055*a;pY-=H*.012*a;pSy=1+.025*a}}
 else if(b.flashed>0){pk+='-dodge';pShift=-W*.075*(b.flashed/.35);pRot=-.10*(b.flashed/.35);pSy=.94}
 else if(b.rigid>.38){pk+='-dodge';pRot=-.027+Math.sin(t*11)*.014;pSy=.97}
 else{pSy=1+Math.sin(t*2.7)*.014;pY+=Math.sin(t*2.1)*.9;let idle=pk+'-combat'+(C().file==='ginger'?5:0);if(ready(imgs[idle]))pk=idle}
 // More dramatic impact poses, smoothly eased transitions, and different path
 // lengths / recoil for the individual techniques.
 shadow(px+pShift,base,ph*.38,ph*.085,.73);shadow(ex+enemyShift,base,eh*.39,eh*.08,.63);
 if(b.flashed>0)ctx.filter='brightness(1.16) saturate(.77)';
 if(!animatedPose('cat',pk,px+pShift,pY,ph,t,false,1,pSy,pRot,W*.61))sprite(ctx,imgs[C().file],px+pShift,pY,ph);
 ctx.filter='none';let posed=imgs[pk],realHeight=ready(posed)?Math.min(ph,W*.61*posed.naturalHeight/posed.naturalWidth):ph;drawAccessory(ctx,px+pShift,pY,realHeight,equipped(),false,pRot);if(!animatedPose('enemy',ek,ex+enemyShift,eY,eh,t,false,esx,esy,erot,W*.70))sprite(ctx,imgs[L().enemy],ex+enemyShift,eY,eh);
 if(b.action>0&&b.actionKind==='slap'){
  let progress=1-b.action/b.actionDuration,alpha=pulse(progress);ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(249,226,178,'+(.62*alpha)+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(W*.48,base-ph*.48,W*.11,-.9,1.17);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,245,218,'+alpha+')';ctx.beginPath();ctx.arc(W*.49,base-ph*.51,W*.145,-.85,1.08);ctx.stroke();ctx.restore()
 }
 if(b.phase==='strike'&&attack>.12){ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(209,224,213,'+attack*.70+')';ctx.lineWidth=style==='fan'?2:4;let count=style==='fan'?4:style==='tail'?2:1;for(let k=0;k<count;k++){ctx.beginPath();ctx.arc(W*.52-k*W*.022,base-ph*(.44+k*.085),W*(.18+k*.022),2.05,4.05);ctx.stroke()}ctx.restore()}
 if(b.hitEffect>0||b.injury>0){let hit=b.hitEffect>0,remaining=hit?b.hitEffect:b.injury,pp=1-remaining/.50,xx=hit?ex+enemyShift-eh*.22:px+pShift+ph*.2,yy=base-(hit?eh*.53:ph*.58),rad=(hit?W*.18:W*.12)*(0.35+pp);ctx.save();ctx.globalAlpha=clamp(remaining*2.8,0,1);ctx.translate(xx,yy);for(let j=0;j<16;j++){let ang=j*Math.PI/8,rr=rad*(.7+((j*37)%11)/14);ctx.save();ctx.rotate(ang);ctx.fillStyle=j%3===0?'#f8ce77':'#fff0c6';ctx.beginPath();ctx.moveTo(rad*.14,-1);ctx.lineTo(rr,-2.4);ctx.lineTo(rr*.59,3.4);ctx.closePath();ctx.fill();ctx.restore()}ctx.font='900 '+Math.round(W*.085)+'px serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#48291e';ctx.fillStyle=hit?'#ffe5a0':'#f7b1a1';let label=hit?'バシッ！':'いたっ！';ctx.strokeText(label,0,-rad*.7);ctx.fillText(label,0,-rad*.7);ctx.font='bold '+Math.round(W*.065)+'px system-ui';ctx.fillText(hit?'−'+b.hitPower:'!',0,rad*.38);ctx.restore()}
 if(b.flashed>0){ctx.fillStyle='rgba(142,29,26,'+b.flashed*.4+')';ctx.fillRect(0,0,W,H)}
 worldWeather(index,t)
}
function render(t){let dt=Math.min((t-lastFrame)/1000,.075);lastFrame=t;let time=t/1000;ctx.setTransform(DPR,0,0,DPR,0,0);if(mode==='walk'){if(!paused){lookTime+=dt;if(inspected===null)advanceCamera(dt);else walk=0}drawWalk(time)}else if(mode==='battle'){updateBattle(dt);if(mode==='battle'){let k=Math.max(battle.hitEffect||0,battle.injury||0);ctx.save();if(k>.22)ctx.translate(Math.sin(time*115)*k*10,Math.cos(time*90)*k*4);drawBattle(time);ctx.restore()}}else if(mode==='menu'){backdrop(0,time,1.08);worldWeather(0,time);const im=imgs[C().file],y=H*.53;shadow(W*.5,y,Math.min(W*.22,75),12,.7);if(ready(im))sprite(ctx,im,W*.5,y,Math.min(H*.24,W*.43));else drawFallbackCat(ctx,W*.5,y,Math.min(H*.22,W*.4),C().color)}else{let n=mode==='postcard'?Math.max(0,index-1):Math.min(index,5);backdrop(n,time,1.08);worldWeather(n,time)}requestAnimationFrame(render)}
let pointer=null;
canvas.addEventListener('pointerdown',e=>{if(paused)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,total:0,swiped:false,t:performance.now(),mode};if(mode==='battle'){unlockAudio();if(battle?.tutorial){battle.tutorial=false;battle.phaseTime=0;let e=$('duel-tutorial');if(e)e.remove();pointer.tutorial=true}}});
canvas.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;let dy=e.clientY-pointer.lastY;pointer.total+=Math.abs(dy);pointer.lastY=e.clientY;if(mode==='walk'&&pointer.mode==='walk'&&pointer.total>5)move(-dy*.044);if(mode==='battle'&&!pointer.swiped&&!pointer.tutorial&&pointer.mode==='battle'){let dx=e.clientX-pointer.x,ddy=e.clientY-pointer.y;if(Math.abs(dx)>29&&Math.abs(dx)>Math.abs(ddy)*.8){pointer.swiped=true;battleInput(dx<0?-1:1)}}});
canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;let p=pointer;pointer=null;let dx=e.clientX-p.x,dy=e.clientY-p.y;if(mode==='battle'&&p.mode==='battle'&&!p.swiped&&!p.tutorial&&Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy)*.8){battleInput(dx<0?-1:1);return}if(mode==='walk'&&p.mode==='walk'&&Math.hypot(dx,dy)<13&&p.total<14&&!paused){let rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;let h=hitboxes.filter(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h).sort((a,b)=>a.z-b.z)[0];if(h)inspect(h.id);else if(Math.abs(x-W*.5)<Math.max(28,W*.09)&&Math.abs(y-H*.78)<H*.10){catNoise('curious',true)}else toast('Tap a nearby person or object to inspect.')}});
canvas.addEventListener('pointercancel',()=>pointer=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(mode==='walk')move(clamp(e.deltaY*.027,-6,6))},{passive:false});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key==='Escape'){if(inspected!==null)closeInspect();else if(mode==='walk'||mode==='battle')pause()}if(mode==='walk'){if(e.key==='ArrowUp'||e.key==='w')move(1.9);if(e.key==='ArrowDown'||e.key==='s')move(-1.9)}else if(mode==='battle'){if(!e.repeat){if(battle?.tutorial){battle.tutorial=false;$('duel-tutorial')?.remove();return}if(e.key==='ArrowLeft'||e.key==='a')battleInput(-1);if(e.key==='ArrowRight'||e.key==='d')battleInput(1)}}});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();if(mode==='battle'&&!paused)pause()}else if(!mute&&mode!=='menu')bgm.play().catch(()=>{});lastFrame=performance.now()});
menu();requestAnimationFrame(render);
