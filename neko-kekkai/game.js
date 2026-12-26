import {locale,T,localise} from './locale.js?v=16.1';
import {LEVELS,COATS} from './levels.js?v=11';
import {EXTRAS,ACCESSORIES,WATCHES,ENDINGS,PHOTO_HINTS} from './extras.js?v=11';
COATS.push({name:'Gin',label:'Grey tabby',file:'ginger',silver:true,color:'#998e81'});
LEVELS.forEach((l,i)=>{l.actors.forEach((a,j)=>a.watch=WATCHES[i][j]);EXTRAS[i].props.forEach((a,j)=>l.actors.push({...a,sprite:'prop'+(i+1)+'-'+j}));});
localise(LEVELS,EXTRAS,ACCESSORIES,ENDINGS,PHOTO_HINTS);
const COLLECTION_KEY='neko-kekkai-collection-v3', blankCollection=()=>({photos:[],accessories:[],spirits:[],endings:[],stories:[],photoWear:{},equipped:null});
let collection=blankCollection(),developerMode=false,devTaps=0,walkDirection=1,menuStamp=performance.now();
try{let c=JSON.parse(localStorage.getItem(COLLECTION_KEY)||'null');if(c)collection={...blankCollection(),...c}}catch{}
const saveCollection=()=>{try{localStorage.setItem(COLLECTION_KEY,JSON.stringify(collection))}catch{}};
const unlock=(key,val)=>{if(!collection[key].includes(val))collection[key].push(val);saveCollection()};
let quest=freshQuest(),watchCounts=new Map(),albumTab='photos',albumLevel=0,albumCoat=0,albumReturn='menu',wardrobeReturn='menu';
const E=()=>EXTRAS[index],equipped=()=>ACCESSORIES.find(x=>x.id===collection.equipped);

const $=id=>document.getElementById(id), ui=$('ui'), canvas=$('world'), ctx=canvas.getContext('2d'), game=$('game');
const SAVE='neko-kekkai-save-v1', SETTINGS='neko-kekkai-settings-v1', mod=(n,m)=>((n%m)+m)%m, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rand=(a,b)=>a+Math.random()*(b-a);
const imgs={}; let cameraTravel=0,walkInput=0,gait=0,lastCamera=0,notes=new Map(),watched=new Set(),observeTimer=0,accusation=null;
let W=390,H=844,DPR=1,mode='menu',coat=0,index=0,results=[],route=[],target=-1,travel=0,walk=0,loops=0,attempts=3,seen=new Set(),inspected=null,lookTime=0,sealBonus=false,turns=0,streak=0,wrong=0,mute=false,assist=false,paused=false,toastTimer,sealTimer,sealUntil=0,sealPoints=[],battle=null,lastFrame=performance.now(),hitboxes=[],postcards=[],runStart=0,save=null;
let settings={};try{settings=JSON.parse(localStorage.getItem(SETTINGS)||'{}');save=JSON.parse(localStorage.getItem(SAVE)||'null')}catch{};mute=!!settings.mute;assist=!!settings.assist;coat=clamp(Number(settings.coat)||0,0,COATS.length-1);
const names=['noppera','komainu','kasa','roku','kitsune','tengu'];
const loadedLevels=new Set(),loadedCats=new Set(),loadedAtlases=new Set();
function levelAssets(i){
 if(loadedLevels.has(i))return;for(const old of [...loadedLevels]){if(old===0||old===i)continue;loadedLevels.delete(old);loadedAtlases.delete('v6/stride'+old);for(let j=0;j<48;j++)delete imgs['stride'+old+'-'+j];for(let j=0;j<32;j++)delete imgs['local'+old+'-'+j];for(let j=0;j<6;j++)delete imgs['enemyanim'+(old*6+j)];loadedAtlases.delete('v5/n'+old);loadedAtlases.delete('v7/b'+old);delete imgs['floor'+old];delete imgs['wall'+old];delete imgs['bg'+old];for(let j=0;j<8;j++){delete imgs['npc'+(old+1)+'-'+j];delete imgs['prop'+(old+1)+'-'+j]}for(let j=0;j<24;j++)delete imgs['npcwalk'+old+'-'+j];loadedAtlases.delete('props'+(old+1));loadedAtlases.delete('v4-npcs'+old);floorTiles.delete(old)}loadedLevels.add(i);
 if(i===2)load('booth','assets/v12/stall.webp');
 if(i===3)load('dusk','assets/v8/dusk.webp');
 load('wall'+i,'assets/wall'+(i+1)+'.webp');
 atlas('v6/stride'+i,8,6,Array.from({length:48},(_,j)=>'stride'+i+'-'+j));
 load('bg'+i,'assets/v5/map'+i+'.webp');
 atlas('v5/n'+i,8,4,Array.from({length:32},(_,j)=>'local'+i+'-'+j));
 atlas('v7/b'+i,3,2,Array.from({length:6},(_,j)=>'enemyanim'+(i*6+j)));
 for(let j=0;j<8;j++)load('npc'+(i+1)+'-'+j,i===5&&j===6?'assets/v13/npc6-6.webp':'assets/npc'+(i+1)+'-'+j+'.webp');
 atlas('props'+(i+1),4,2,Array.from({length:8},(_,j)=>'prop'+(i+1)+'-'+j));
 atlas('v4-npcs'+i,4,6,Array.from({length:24},(_,j)=>'npcwalk'+i+'-'+j));
 load(LEVELS[i].enemy,'assets/'+LEVELS[i].enemy+'.webp');load('floor'+i,'assets/floor'+(i+1)+'.webp');
}
// Pigment and markings are baked once for each articulated pose. Keep alpha
// identical so neckwear and hats still follow the original motion landmarks.
const silverCache=new WeakMap();
function fur(im,key=''){
 if(!C().silver||!ready(im))return im;
 if(silverCache.has(im))return silverCache.get(im);
 const out=document.createElement('canvas'),w=out.width=im.naturalWidth,h=out.height=im.naturalHeight;
 const g=out.getContext('2d');g.drawImage(im,0,0);
 const pixels=g.getImageData(0,0,w,h),p=pixels.data;
 const front=key.includes('front'),rear=key.includes('rear'),sat=v=>Math.min(1,Math.max(0,v));
 const spot=(x,y)=>sat(1-x*x-y*y);
 for(let y=0;y<h;y++){
  const v=y/h;
  let lo=0,hi=w-1;
  while(lo<hi&&p[4*(y*w+lo)+3]<96)lo++;
  while(hi>lo&&p[4*(y*w+hi)+3]<96)hi--;
  for(let x=lo;x<=hi;x++){
   const j=4*(y*w+x);if(!p[j+3])continue;
   const r=p[j],a=p[j+1],b=p[j+2],u=(x-(lo+hi)/2)/Math.max(1,hi-lo),d=Math.abs(u);
   // Separate the strongly pigmented stripes from grey underfur and pale guard hairs.
   const pigment=sat(((r-b)/(r+30)-.31)*2.8);
   let light=.27*r+.6*a+.13*b,base=clamp(151+1.13*(light-154)-pigment*47,15,246);
   let warm=.46+.42*sat((base-65)/90),rose=sat((b-a+4)/35)*sat((r-a)/70)*.58,eye=0;
   if(rear&&v>.2&&v<.535){
    const spine=sat(1-d*8)*sat((.535-v)*14);
    const arc=(v+.11*d+.045*d*d)*14;
    const bars=sat((Math.cos(6.283*arc)-.44)*1.8)*sat(1-Math.abs(d-.28)*4)*sat((v-.23)*23)*sat((.54-v)*14);
    base*=1-.35*spine-.44*bars*(.4+.6*pigment)
   }
   if(front&&v>.29&&v<.65){
    eye=spot((d-.177)/.084,(v-.455)/.023)*sat((light-42)/36);
    rose=Math.max(rose,spot(u/.072,(v-.522)/.021),.52*spot((d-.39)/.11,(v-.352)/.05));
    warm+=spot(u/.33,(v-.49)/.09);
    base+=25*spot(u/.26,(v-.55)/.044);
    base*=1-.36*sat(1-Math.abs(v+.126*d*d-.604)*85);
   }
   const mid=sat((base-23)/92)*sat((254-base)/60);
   p[j]=base+mid*(10*warm+rose*54-eye*17);
   p[j+1]=base+mid*(eye*36-rose*11);
   p[j+2]=base-mid*(12*warm+eye*42+rose*10)
  }
 }
 g.putImageData(pixels,0,0);out.naturalWidth=w;out.naturalHeight=h;out.complete=true;
 silverCache.set(im,out);return out
}
function catAssets(c){if(loadedCats.has(c))return;loadedCats.add(c);if(c==='tuxedo')return;load(c+'-back','assets/'+c+'-back.webp');load(c+'-slap','assets/'+c+'-slap.webp');load(c+'-dodge','assets/'+c+'-dodge.webp');}
for(const c of COATS)load(c.file,'assets/'+c.file+'.webp');
function load(key,src){if(imgs[key])return;let im=new Image();im.src=src;imgs[key]=im}
let pendingAtlases=0,atlasReload=0;
// Share the black cat's skeleton exactly. Apply the tuxedo coat once on load,
// following each paw separately as it lifts above the ground.
function tuxedoCoat(cv,front){
 const w=cv.width,h=cv.height,g=cv.getContext('2d'),frame=g.getImageData(0,0,w,h),d=frame.data;
 const soles=[0,0];
 for(let y=h-1;y>h*.68;y--)for(let x=0;x<w;x++){
  let side=+(x>=w/2);
  if(!soles[side]&&d[(y*w+x)*4+3]>120)soles[side]=y
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=4*(y*w+x);if(!d[j+3])continue;
  let u=x/w-.5,v=y/h,fur=(d[j+1]-27)/480+.008*Math.sin(x*4.67+y*.38);
  let paw=(y-soles[+(u>=0)])/h+.065;
  let bib=.255-Math.abs(u)-Math.abs(v-.515)*1.62;
  let muzzle=.105-Math.abs(u)-Math.abs(v-.423)*3.8;
  let mask=clamp(.5+Math.max(paw*2.2,front?Math.max(bib,muzzle):-1)*24+fur*15,0,1);
  if(mask<=0)continue;
  let light=clamp(167+(d[j+1]-20)*2.1-65*Math.abs(u)+29*Math.cos(7*u),115,241);
  for(let k=0;k<3;k++)d[j+k]+=(light-k*4-d[j+k])*mask
 }
 g.putImageData(frame,0,0)
}
// The neighbour's violet canopy lost its crown during background removal.
// Build the silk panels once per pose, aligned with the handle and lower rim.
function violetCanopy(g,step){
 const cx=[112,105,97,90][step],rim=[26,27,27,28][step];
 g.save();g.translate(cx,rim);g.clearRect(-60,-30,120,29);
 g.fillStyle='#312336';g.fillRect(-3,-25,1.6,7);
 const ribs=[[-52,17],[-38,7],[-13,2],[14,2],[39,7],[52,14]];
 function rib(i,reverse){
  const [x,y]=ribs[i],cx=x*.63-2,cy=-20+Math.abs(x)*.025;
  if(reverse)g.quadraticCurveTo(cx,cy,-2,-19);
  else g.quadraticCurveTo(cx,cy,x,y)
 }
 for(let i=0;i<5;i++){
  let [x,y]=ribs[i],[u,v]=ribs[i+1];
  g.beginPath();g.moveTo(-2,-19);rib(i,false);
  g.quadraticCurveTo((x+u)/2,(y+v)/2-2,u,v);rib(i+1,true);g.closePath();
  let silk=g.createLinearGradient(0,-19,0,12);
  silk.addColorStop(0,'#c6a4df');silk.addColorStop(.48,['#8857a5','#aa77c0','#9258a9','#76418f','#62377c'][i]);silk.addColorStop(1,'#52245f');
  g.fillStyle=silk;g.fill();g.strokeStyle='#562862';g.lineWidth=.65;g.stroke();
  g.save();g.clip();g.fillStyle='#f2d2ed94';
  for(let j=0;j<3;j++){
   const a=x+(u-x)*(.24+.25*j),b=(y+v)/2-5-(j===1?4:0);
   for(let k=0;k<5;k++){g.beginPath();g.arc(a+1.45*Math.cos(k*1.257),b+1.45*Math.sin(k*1.257),.82,0,7);g.fill()}
  }
  g.restore()
 }
 g.restore()
}
function atlas(key,cols,rows,keys,trim=true){if(loadedAtlases.has(key))return;loadedAtlases.add(key);pendingAtlases++;
 const im=new Image(), src=(/^v[5678]\//.test(key)?'assets/':'assets/atlas/')+key+'.webp';let made=false;
 function unpack(){if(made||!ready(im))return;made=true;let cw=Math.floor(im.naturalWidth/cols),ch=Math.floor(im.naturalHeight/rows);keys.forEach((k,n)=>{
  if(!k)return;let x=Math.round(n%cols*im.naturalWidth/cols),y=Math.round(Math.floor(n/cols)*im.naturalHeight/rows),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;let g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,cw,ch,0,0,cw,ch);if(key==='combatother'&&n%8===4)g.clearRect(0,0,cw*.08,ch);if(key==='v4-accessories'&&n>=3&&n<=5)g.clearRect(0,0,cw,Math.floor(ch*.28));
  if(key==="v4-npcs0"&&n>=16&&n<20)violetCanopy(g,n-16);
  if(key==='combatother'){
   let frame=g.getImageData(0,0,cw,ch),p=frame.data;
   for(let j=0;j<p.length;j+=4)if(Math.min(p[j],p[j+2])-p[j+1]>42)p[j+3]=0;
   g.putImageData(frame,0,0)
  }
  if(trim){let d=g.getImageData(0,0,cw,ch).data,minX=cw,minY=ch,maxX=-1,maxY=-1;for(let yy=0;yy<ch;yy++)for(let xx=0;xx<cw;xx++)if(d[(yy*cw+xx)*4+3]>80){minX=Math.min(minX,xx);minY=Math.min(minY,yy);maxX=Math.max(maxX,xx);maxY=Math.max(maxY,yy)}if(maxX>=0){let out=document.createElement('canvas');out.width=maxX-minX+5;out.height=maxY-minY+5;out.getContext('2d').drawImage(cv,minX,minY,maxX-minX+1,maxY-minY+1,2,2,maxX-minX+1,maxY-minY+1);cv=out}}
  if(k.startsWith('tuxedo-')&&(k.includes('rear')||k.includes('front')))tuxedoCoat(cv,n>=8);
  cv.complete=true;cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;imgs[k]=cv;
 });pendingAtlases--;if(pendingAtlases===0&&mode==='album'){clearTimeout(atlasReload);atlasReload=setTimeout(()=>{if(mode==='album'&&albumTab==='photos'&&!document.getElementById('photo-modal'))showAlbum()},80)}}
 im.onload=unpack;im.onerror=()=>{pendingAtlases=Math.max(0,pendingAtlases-1)};im.src=['combatother','catcombat','v7/duel','v4-hurt-other','v4-battlehurt'].includes(key)?'assets/v13/'+key.split('/').pop()+'.webp':key==='tux-walk'?'assets/atlas/v4-walk-black.webp':src;unpack()
}
function sharedAssets(){
 let c=C().file;catAssets(c);
 atlas('catcombat',6,2,Array.from({length:12},(_,j)=>'ginger-combat'+j));
 const other=['black','white','calico'];
 atlas('combatother',8,3,other.flatMap(c=>Array.from({length:8},(_,j)=>c+'-combat'+j)));
 for(let n=0;n<2;n++)atlas(n?'v8/station':'v8/market',4,3,Array.from({length:12},(_,j)=>'clutter'+(12*n+j)));
 atlas('v4-accessories',3,6,Array.from({length:18},(_,j)=>'wear'+j));
 if(c==='tuxedo'){
 atlas('tux-walk',4,4,Array.from({length:16},(_,j)=>'tuxedo-'+(j<8?'rear':'front')+j%8));
 atlas('v7/duel',4,3,Array.from({length:12},(_,j)=>'tuxedo-'+(j<8?'combat'+j:'hurt'+(j-8))))
 }else if(c==='ginger'){
  atlas('v4-rearwalk',4,4,Array.from({length:16},(_,j)=>'ginger-rear'+j));
  atlas('v4-frontwalk',4,4,Array.from({length:16},(_,j)=>'ginger-front'+j));
  atlas('v4-battlehurt',4,4,Array.from({length:16},(_,j)=>'ginger-hurt'+j))
 }else{
  atlas('v4-walk-'+c,4,4,[...Array.from({length:8},(_,j)=>c+'-rear'+j),...Array.from({length:8},(_,j)=>c+'-front'+j)]);
  atlas('v4-hurt-other',4,3,other.flatMap(c=>Array.from({length:4},(_,j)=>c+'-hurt'+j)))
 }
}
for(let i=0;i<6;i++)load('menu'+i,'assets/v4/menu'+i+'.webp');
levelAssets(0);
function ready(im){return im?.complete&&im.naturalWidth>0}
function resize(){let r=game.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(devicePixelRatio||1,1.35);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
function storeSettings(){try{localStorage.setItem(SETTINGS,JSON.stringify({mute,assist,coat}))}catch{}}
function checkpoint(){
 const active=['walk','fishing','battle','reveal','seal'].includes(mode);
 const side=active?{level:index,quest,route,target}:null;
 save={coat,index,results,wrong,turns,streak,runStart,assist,side};
 try{localStorage.setItem(SAVE,JSON.stringify(save))}catch{}
}
function clearSave(){try{localStorage.removeItem(SAVE)}catch{}save=null}
const bgm=new Audio();bgm.loop=true;bgm.volume=.48;bgm.preload='none';let audioCtx=null,sfxBuffer=null,catBuffer=null,newCatBuffer=null,audioLoading=null,audioScene=-1,audioWanted=false;
function playMusic(){if(mode==="reveal"||mute||!audioWanted||document.hidden)return;try{let p=bgm.play();p?.catch(()=>{})}catch{}}
function selectMusic(i){if(audioScene!==i){audioScene=i;bgm.src=i===13?'assets/v16/menu.mp3':i>=7?'assets/v10/duel'+(i-6)+'.mp3':i===6?'assets/v5/end.mp3':'assets/v4/scene'+(i+1)+'.mp3';bgm.volume=i>=7?.43:.48;bgm.loop=true}playMusic()}
function unlockAudio(){
 audioWanted=true;if(mute)return;
 if(audioScene<0)selectMusic(13);else playMusic();
 try{if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC()}if(!audioCtx)return;if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
 if(!audioLoading){const decode=async(path)=>{const r=await fetch(path);return r.ok?audioCtx.decodeAudioData(await r.arrayBuffer()):null};audioLoading=Promise.allSettled([decode('assets/sfx.mp3').then(b=>sfxBuffer=b),decode('assets/cat-voices.mp3').then(b=>catBuffer=b),decode('assets/v4/cats.mp3').then(b=>newCatBuffer=b)])}
 }catch{}
}
function firstSound(){
 if(!mute&&(!audioWanted||bgm.paused||audioCtx?.state==='suspended'))unlockAudio()
}
for(const event of ['pointerdown','touchend','click','keydown'])document.addEventListener(event,firstSound,{capture:true,passive:true});
const fxMap={step:[0,1.15],discover:[2,1.15],hit:[4,1.1],dodge:[6,1],hurt:[8,1.1],win:[10,1.15],ghost:[12,1.1]};
function fx(name){if(mute||!audioCtx||!sfxBuffer||!fxMap[name])return;try{let [start,dur]=fxMap[name],s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=sfxBuffer;g.gain.value=({step:1.35,hit:3.5,ghost:3,dodge:1.3,discover:.85,hurt:.65,win:.65})[name]||.7;s.connect(g).connect(audioCtx.destination);s.start(0,start,Math.min(dur,sfxBuffer.duration-start))}catch{}}
let lastCatSample=-1,lastCatNoise=-Infinity,voice;
function catNoise(type,force=false){
 if(mute||!audioCtx)return;
 const hurt=type==='hurt',talk=type==='talk',now=performance.now();
 if(mode==='walk'&&!['purr','talk','happy'].includes(type))return;
 if(now-lastCatNoise<(hurt?450:force?1100:2800))return;
 const buffer=hurt?catBuffer:newCatBuffer;if(!buffer)return;
 let pool=hurt?[0,1,2,3,4]:talk?[2,3]:[0,1];
 pool=pool.filter(n=>n!==lastCatSample);let slot=pool[Math.floor(Math.random()*pool.length)];
 try{
 const source=audioCtx.createBufferSource(),gain=audioCtx.createGain(),at=audioCtx.currentTime;
 const duration=hurt?1.45:talk?1.7:2.6,volume=hurt?.42:talk?.30:.39;
 source.buffer=buffer;source.playbackRate.value=(hurt?.94:.88)+Math.random()*.045;
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.06);gain.gain.setValueAtTime(volume,at+duration-.28);gain.gain.linearRampToValueAtTime(0,at+duration);
 source.connect(gain).connect(audioCtx.destination);
 voice?.stop();source.start(at,slot*(hurt?2:4));source.stop(at+duration);voice=source;lastCatSample=slot;lastCatNoise=now
 }catch{}
}
function toggleSound(){mute=!mute;storeSettings();if(mute){bgm.pause();voice?.stop()}else unlockAudio();document.querySelectorAll('.sound-toggle').forEach(x=>x.textContent=mute?T('Sound off'):T('Sound on'));toast(mute?T('Sound muted'):T('Sound enabled'))}
function toast(msg){let e=$('toast');e.textContent=msg;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)}
const L=()=>LEVELS[index], C=()=>COATS[coat], btn=(id,label,cls='ghost')=>'<button class="btn '+cls+'" id="'+id+'">'+label+'</button>';
function soundButton(){return '<button class="iconbtn sound-toggle" id="sound">'+(mute?T('Sound off'):T('Sound on'))+'</button>'}
function bind(id,fn){let e=$(id);if(e)e.addEventListener('click',fn)}
function soundBind(){bind('sound',toggleSound)}
function setMode(m){mode=m;inspected=null;paused=false;clearInterval(sealTimer);clearTimeout(observeTimer);accusation=null;ui.innerHTML='';hitboxes=[]}
function resetProgress(){if(!confirm(T('Reset all saved journeys, photographs, accessories and endings on this device?')))return;clearSave();collection=blankCollection();saveCollection();developerMode=false;devTaps=0;results=[];index=0;menu();toast(T('Progress reset.'))}
function enableDeveloper(){developerMode=true;collection.photos=Array.from({length:60},(_,i)=>i);collection.accessories=ACCESSORIES.map(a=>a.id);collection.spirits=LEVELS.map((_,i)=>i);collection.endings=ENDINGS.map(e=>e.id);collection.stories=LEVELS.map((_,i)=>i);saveCollection();menu();toast(T('Developer mode · All collections unlocked'))}
function beginJourney(n=0){unlockAudio();index=n;results=[];postcards=[];wrong=turns=streak=0;runStart=Date.now();checkpoint();startLevel()}
function menu(){setMode('menu');selectMusic(13);menuStamp=performance.now();ui.innerHTML=T('<div class="screen landing"><select id="locale" class="locale" aria-label="Language"><option value="en">English</option><option value="zh-Hant">繁體中文</option><option value="ja">日本語</option></select><span class="build-number">v16.1</span><header class="menu-head"><div class="jp">猫結界</div><h1 class="brand">Neko Kekkai</h1></header><div class="tape-mark"><span>● REC</span><span id="tape-scene">商店街</span></div><div class="panel menu-panel"><div class="stack">')+btn('play',save?T('Play / Continue'):T('Play'),'primary')+'<div class="row archive-actions">'+btn('album',collectionTitle())+btn('wardrobe',T('衣装 Closet'))+'</div>'+(developerMode?btn('test-level',T('Developer · Select level'),'danger'):'')+'<div class="row">'+btn('how',T('How to play'))+btn('reset',T('Reset progress'))+T('</div></div><div class="footer"><a href="../games/" style="color:inherit;text-decoration:none">← Games</a>')+soundButton()+T('<button id="credit" class="credit">by hiuwo</button></div></div></div>');
 $('locale').value=locale;$('locale').onchange=e=>{localStorage.setItem('neko-language',e.target.value);location.reload()};
 bind('play',()=>{unlockAudio();chooseCat()});bind('how',help);bind('album',()=>openAlbum('menu'));bind('wardrobe',()=>openWardrobe('menu'));bind('reset',resetProgress);bind('credit',()=>{if(++devTaps>=6&&!developerMode)enableDeveloper()});bind('test-level',()=>{unlockAudio();chooseCat(true)});soundBind()
}
function portrait(i,closet=false){
 if(COATS[i].silver)return '<img class="pose gin-pose" src="assets/v17/'+(closet?'loaf':'gin')+'.webp" alt="Gin">'
 return '<span class="pose" style="background-position:'+i*25+'% '+(closet?100:0)+'%"></span>'
}
function chooseCat(test=false){setMode('choose');sharedAssets();ui.innerHTML=T('<div class="screen choice-screen"><header class="menu-head"><div class="jp">猫結界</div><h1 class="brand">Choose your cat</h1></header>')+(test?'':'<div class="choose-preview">'+portrait(coat)+'</div>')+'<div class="panel menu-panel"><div class="coats">'+COATS.map((c,i)=>'<button class="coat '+(coat===i?'active':'')+'" data-coat="'+i+'">'+portrait(i)+''+c.name+'</button>').join('')+'</div><div class="stack">'+(test?LEVELS.map((l,i)=>btn('test-'+i,(i+1)+' · '+l.place,'ghost')).join(''):(save?btn('resume',save.index>=6?T('View last journey'):T('Continue journey'),'primary')+btn('start',T('New journey')):btn('start',T('Begin the journey'),'primary')))+btn('title-back',T('Back'))+'</div></div></div>';
 ui.querySelectorAll('[data-coat]').forEach(e=>e.onclick=()=>{coat=+e.dataset.coat;storeSettings();sharedAssets();chooseCat(test)});bind('start',()=>{if(save?.index<6&&!confirm(T('Start a new journey? Your previous journey will be replaced.')))return;beginJourney(0)});bind('resume',()=>{unlockAudio();({index,results,wrong,turns,streak,runStart,assist}=save);postcards=[];startLevel(save.side)});LEVELS.forEach((_,i)=>bind('test-'+i,()=>beginJourney(i)));bind('title-back',menu)
}
function help(){ui.insertAdjacentHTML('beforeend',T('<div class="cover" id="help"><section class="panel"><div class="kicker">Field guide</div><h2 class="title">Watch. Paw. Repeat.</h2><ul class="helptext"><li><b>Walk:</b> swipe up/down, scroll, or use ↑/↓. The road loops forever.</li><li><b>Investigate:</b> tap a person or object when close enough. Compare testimony, observe small details and read the notes. The unusual clue appears immediately as you inspect the true suspect. Call out the subject that breaks a rule. Three wrong call-outs allow the spirit to escape.</li><li><b>Seal:</b> after winning a duel, trace the mark in one stroke to seal the defeated spirit. An imperfect seal still lets you advance.</li><li><b>Duel:</b> swipe left to dodge, right to slap. Time your dodge near impact. Some spirits feint or attack in combinations. A perfect dodge interrupts the combo and creates an opening. Reckless attacks leave you rigid.</li><li>Even if you lose, your journey continues. Help a neighbour in each loop and hear their story to unlock accessories and endings. Every loop earns a photo; collect all 60 over multiple runs.</li></ul><label class="small interactive" style="display:flex;gap:9px;align-items:center;margin:12px 0"><input id="assist-opt" type="checkbox" ')+(assist?'checked':'')+T('> Easy mode · longer dodges and gentler fishing</label>')+btn('close-help',T('Ready'),'primary')+'</section></div>');$('assist-opt').onchange=e=>{assist=e.target.checked;storeSettings()};bind('close-help',()=>$('help').remove())}
function startLevel(savedSide=null){if(index>=6){finalScreen();return}levelAssets(index);sharedAssets();selectMusic(index);setMode('intro');walkDirection=1;travel=cameraTravel=lastCamera=0;walk=walkInput=gait=0;loops=0;attempts=3;seen=new Set();notes=new Map();watched=new Set();watchCounts=new Map();quest=freshQuest();lookTime=0;sealBonus=false;let candidates=L().actors.map((a,i)=>a.anomaly&&!questRole(i)?i:-1).filter(i=>i>=0);target=candidates[Math.floor(Math.random()*candidates.length)];let ids=L().actors.map((_,i)=>i);for(let i=ids.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}route=ids.map((id,i)=>({id,pos:4+i*96/ids.length,lane:i%2===0?-1:1,phase:rand(0,6.28),speed:L().actors[id].walk?rand(.32,.61):0}));
 if(savedSide?.level===index&&savedSide.route?.length===ids.length&&savedSide.quest?.taken&&candidates.includes(savedSide.target)){
  quest={...freshQuest(),...savedSide.quest};route=savedSide.route;target=savedSide.target;
  if(!savedSide.quest.contacts){if(quest.asked)quest.contacts.push(E().quest.giver);if(index===2&&quest.witness)quest.contacts.push(5);if(quest.stall)quest.contacts.push(3);if(quest.plaque)quest.contacts.push(0)}
  for(const id of [...quest.contacts,...quest.taken])seen.add(id);
  if(quest.playing){quest.playing=false;quest.failed=true}
 }
 if(index===2){
  const spot=route.find(s=>s.id===7);
  for(let s of route)if([7,12,14,3].includes(s.id)){s.pos=spot.pos;s.lane=-1;s.speed=0}
 }
 ui.innerHTML=T('<div class="cover"><section class="panel"><div class="levelnum"><span>KEKKAI ')+String(index+1).padStart(2,'0')+' / 06</span><span>'+L().jp+'</span></div><h2 class="title">'+L().name+'</h2><div class="intro-art" style="background-image:url(assets/v5/map'+index+'.webp'+')"></div><p class="copy">'+L().intro+T('</p><div class="detail"><div><b>Find the intruder:</b> one person or object breaks a rule. Compare what you see with what others know.</div><div><b>Three chances:</b> spot the impossible detail, then call out the suspect. Optional story · Talk to the ')+L().actors[E().quest.giver].name.toLowerCase()+T(' before calling out the spirit.</div></div>')+btn('enter',T('Enter the loop'),'primary')+'</section></div>';bind('enter',()=>{setMode('walk');walkUI();checkpoint();fx('ghost')})}
function walkUI(){ui.innerHTML=T('<div class="hud"><div class="hud-top"><div class="titlegroup"><div class="kicker">KEKKAI ')+(index+1)+' / 6 · '+L().jp+'</div><div class="hud-title">'+L().place+T('</div></div><button id="wardrobe-walk" class="iconbtn" aria-label="Wardrobe">衣</button><button id="pause" class="iconbtn">Ⅱ</button>')+soundButton()+T('</div><div class="hud-meta"><span id="loop-count">Loop 1 · 0 examined</span><span class="thread" aria-label="')+attempts+T(' chances">')+[0,1,2].map(i=>'<i class="'+(i>=attempts?'lost':'')+'"></i>').join('')+'</span></div><div class="progress"><div id="loop-progress" style="width:0%"></div></div></div><div class="bottom" id="walk-bottom"><div class="instructions" id="walk-hint">'+(objective()||(index===0&&seen.size===0?T('Swipe or scroll to walk · Tap something unusual.'):''))+'</div></div>';soundBind();bind('pause',pause);bindHold('back',-1);bindHold('forward',1);bind('nearby',nearby);bind('journal',journal);bind('wardrobe-walk',()=>{if(!paused&&inspected===null)openWardrobe('walk')});updateWalkHUD()}
function bindHold(id,dir){let e=$(id);if(!e)return;let timer;const end=()=>{clearInterval(timer);timer=null};e.addEventListener('pointerdown',ev=>{e.setPointerCapture(ev.pointerId);move(dir*1.3);timer=setInterval(()=>move(dir*.65),100)});e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);e.addEventListener('lostpointercapture',end);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();move(dir*1.8)}})}
let lastHUD=0;function updateWalkHUD(){if(!$('loop-count'))return;$('loop-count').textContent=T('Loop ')+(loops+1)+(locale==='en'?' · ':T(' · loop '))+seen.size+' / '+L().actors.length+T(' examined');$('loop-progress').style.width=(mod(cameraTravel,96)/96*100)+'%';ui.querySelectorAll('.thread i').forEach((e,i)=>e.classList.toggle('lost',i>=attempts))}
let lastStep=0;
function move(amount){if(mode!=='walk'||paused)return;if(inspected!==null)closeInspect();travel+=amount;walkInput=1;if(Math.abs(amount)>.015)walkDirection=amount>0?1:-1}
function advanceCamera(dt){let before=cameraTravel,oldLoop=Math.floor(before/96);let delta=travel-cameraTravel;cameraTravel+=delta*(1-Math.exp(-dt*9));if(Math.abs(delta)<.015)cameraTravel=travel;let distance=cameraTravel-before;walk=Math.min(1,Math.abs(distance)/Math.max(dt,.001)/3.2);if(Math.abs(distance)>.002){gait+=Math.abs(distance)*1.35;if(performance.now()-lastStep>400){fx('step');lastStep=performance.now();}}let after=Math.floor(cameraTravel/96);if(after!==oldLoop){loops+=Math.abs(after-oldLoop);fx('ghost');toast(T('The road bends back to itself…'))}lastCamera=cameraTravel;if(performance.now()-lastHUD>120){lastHUD=performance.now();updateWalkHUD()}}
function nearby(){if(inspected!==null||paused)return;let list=hitboxes.filter(h=>h.z<19).sort((a,b)=>a.z-b.z);if(!list.length){toast(T('Walk a little closer.'));return}ui.insertAdjacentHTML('beforeend',T('<div class="cover" id="near-modal"><section class="panel"><div class="kicker">Nearby subjects</div><h2 class="title">Look closer</h2><div class="stack">')+list.map(h=>'<button class="btn ghost" data-actor="'+h.id+'">'+L().actors[h.id].name+(seen.has(h.id)?T(' · Examined'):'')+'</button>').join('')+btn('close-near',T('Back'))+'</div></section></div>');paused=true;ui.querySelectorAll('[data-actor]').forEach(e=>e.onclick=()=>{ $('near-modal').remove();paused=false;inspect(+e.dataset.actor)});bind('close-near',()=>{$('near-modal').remove();paused=false})}
function journal(){if(paused||inspected!==null)return;paused=true;let entries=[...notes.entries()];ui.insertAdjacentHTML('beforeend',T('<div class="cover" id="journal-modal"><section class="panel journal"><div class="kicker">Field notes · ')+L().place+T('</div><h2 class="title">Contradictions</h2><p class="copy">')+L().puzzle.hint+'</p>'+(objective()?'<p class="quest-line">'+objective()+'</p>':'')+'<div class="note-list">'+(entries.length?entries.map(([id,n])=>'<article><b>'+L().actors[id].name+'</b><p>'+n.text+'</p>'+(n.observation?'<p class="observation">'+n.observation+'</p>':'')+(n.history?.length?'<p>'+n.history[0]+'</p>':'')+'</article>').join(''):T('<p class="small">Talk to people and inspect the objects around you.</p>'))+'</div>'+btn('close-journal',T('Back'))+'</section></div>');bind('close-journal',()=>{$('journal-modal').remove();paused=false})}
function inspect(id){if(quest.taken.includes(id)||mode!=='walk'||inspected!==null||paused)return;inspected=id;travel=cameraTravel;seen.add(id);if(questRole(id)&&L().actors[id].kind==="person"&&!quest.contacts.includes(id)){quest.contacts.push(id);checkpoint()}searchKeys(id);let a=L().actors[id];if(!notes.has(id))notes.set(id,{text:spokenLine(id,a.description),observation:'',history:[]});updateWalkHUD();if(a.kind==='person')catNoise('talk');let n=notes.get(id);n.observation=id===target?a.anomaly.clue:'';if(id===target)fx('discover');renderInspect(id)}
const keySites={8:T('A brass key slips out from under the left sandal.'),10:T('The teapot rattles. A brass key lies beneath the saucer.'),13:T('A key is caught in the cuff of a clean yukata.')};
const supplies=[9,11,15];
const questReceiver=()=>index===3?3:E().quest.giver;
const protectedRoles=[[2,14],[4,8,10,13],[1,3,5,7,12,14],[1,3,14],[3,9,11,15],[0,4,8]];
function questRole(id){return protectedRoles[index].includes(id)}
function freshQuest(){return {contacts:[],failed:false,playing:false,won:false,asked:false,story:false,done:false,taken:[],searched:[],witness:false,stall:false,checked:false,plaque:false,wished:false}}
function objective(){
 const q=E().quest;
 if(quest.failed)return T('Quest closed · Start a new journey to try again.');
 if(quest.done)return '✓ '+q.title;
 if(!quest.asked&&!quest.taken.length)return '';
 const person=L().actors[q.giver].name;
 const line=(en,zh,ja)=>locale==='ja'?ja:locale==='zh-Hant'?zh:en;
 if(!quest.asked)return line('Find out who needs this.','問問誰需要這件東西。','持ち主を探そう。');
 if(index===3&&quest.checked)return line('Find the owner.','找到失主。','落とし主を探そう。');
 if(canFinishQuest())return line('Report back · '+person,'回去找'+person+'。',person+'に報告しよう。');
 switch(index){
 case 0:return line('Find the lost item · '+person,'幫'+person+'找回失物。',person+'の頼み物を探そう。');
 case 1:case 4:{
  const count=index===1?quest.searched.length:quest.taken.length;
  return line('Find the three items requested by the '+person.toLowerCase()+'.','找齊'+person+'要的三件物品。',person+'に頼まれた物を三つ探そう。')+' · '+count+'/3'
 }
 case 2:return quest.won?line('Claim your prize.','領取獎品。','景品を受け取ろう。'):quest.stall?line('Complete the challenge.','完成挑戰。','挑戦を成功させよう。'):line('Trace the missing keepsake · '+person,'幫'+person+'追查失物的下落。',person+'の探し物の手掛かりを追おう。');
 case 3:return quest.taken.length?line('Have your find checked.','找人核對失物。','拾った物を確認してもらおう。'):line('Find the missing half · '+person,'幫'+person+'找到另一半。',person+'が探す片割れを見つけよう。');
 case 5:return quest.story?line('Make a wish for the '+person.toLowerCase()+'.','替'+person+'許願。',person+'のために願い事をしよう。'):line('Learn what the '+person.toLowerCase()+' hopes for.','聽聽'+person+'的心願。',person+'の願いを聞こう。');
 }
}
function canFinishQuest(){
 return [quest.taken.includes(14),quest.searched.length===3,quest.taken.includes(14),quest.checked,supplies.every(id=>quest.taken.includes(id)),quest.wished][index]
}
// The hand-in line belongs to the reward moment. Later visits reflect the result.
const afterQuest=[
 {2:['The little girl came back for her purse. She counted every coin, then asked if you like sweet potatoes.','小女孩拿回錢包了。她把硬幣逐個數了一遍，還問你愛不愛吃番薯。','あの子、お財布を取りに来たよ。小銭を一枚ずつ数えてから、猫ちゃんは焼き芋が好きかなって。']},
 {4:['Hear that jingle? All three keys are on one ring again. Thank you, little detective.','聽到叮噹聲嗎？三把鑰匙又串在一起了。謝謝你，小偵探。','ほら、ちりんと鳴ったでしょう？　鍵は三本とも一つの輪に戻したよ。ありがとう、小さな名探偵さん。']},
 {1:['My sister tied the ribbon in her hair this time. She says you can have the best spot for the fireworks.','妹妹這次把絲帶綁在頭髮上了。她說要把看煙花的最佳位置留給你。','妹、今度はリボンを髪に結んだよ。花火が一番よく見える場所は猫ちゃんに譲るってさ。'],
  3:['Three fish and a ribbon in one night! I’ve never had a champion with whiskers before.','一晚撈到三條魚，還贏回了絲帶！長着鬍鬚的小冠軍，我還是第一次見呢。','一晩で金魚三匹にリボンまで！　ひげの生えた名人はうちじゃ初めてだよ。'],
  5:['I saw her skipping past with that ribbon in her hair. I’m glad I told you about the stall.','剛才看見她蹦蹦跳跳地走過，頭髮上就綁着那條絲帶。幸好我告訴了你攤位的事。','さっきあの子、髪にあのリボンをつけて、スキップしてたよ。屋台のこと、教えてよかった。']},
 {1:['The student showed me the little moon on the ticket. All aboard, thanks to you.','學生給我看了車票上的小月牙。多虧你，大家都可以上車了。','あの子が切符の三日月を見せてくれたよ。おかげで全員そろった。出発進行！'],
  3:['My ticket’s zipped inside my backpack now. I’ll tell Dad a cat helped me get home.','車票放進背包，拉鏈也拉好了。我要告訴爸爸，是一隻貓幫我回家的。','切符はリュックに入れて、ちゃんとチャックも閉めたよ。猫のおかげで帰れたって、お父さんに話すね。']},
 {3:['That first sip of water tasted wonderful. When I ring the bell at the summit, one chime will be for you.','第一口水真甜。到了山頂，我會為你多搖一下鈴。','水のひと口目がうまかったよ。頂上に着いたら、君の分も一度、鈴を鳴らそう。']},
 {0:['I hung the plaque where it will stay dry. Even the tiny paw print is safe under the eaves.','我把繪馬掛在淋不到雨的地方了。屋簷下，連小小的爪印也能好好留下來。','絵馬は雨の当たらない所に掛けました。軒下なら、小さな足跡も消えませんよ。'],
  4:['Thank you for remembering her. I’ll leave the porch light on and put out both bowls tonight.','謝謝你惦記着牠。今晚我會亮着門燈，照樣擺好兩個碗。','あの子のこと、覚えていてくれてありがとう。今夜も玄関の灯りをつけて、お皿を二つ並べるね。']}
];
function spokenLine(id,original){
 const lines=quest.done&&afterQuest[index][id];
 if(!lines)return original;
 const line=lines[locale==='ja'?2:locale==='zh-Hant'?1:0];
 return locale==='en'?'“'+line+'”':'「'+line+'」'
}
function questFocus(id){
 return !quest.done&&questRole(id)&&L().actors[id].kind==='person'&&quest.contacts.includes(id)
}
function searchKeys(id){
 if(index!==1||!quest.asked||!keySites[id]||quest.searched.includes(id))return;
 quest.searched.push(id);fx('discover');checkpoint()
}
// Build the dialogue and its available actions from the same state.
function questDialogue(id){
 if(quest.done){
  const q=E().quest;
  if(id===q.giver&&!quest.story)return {
   html:'<div class="row">'+btn('task-0',q.choice,'ghost')+'</div>',
   actions:[{label:q.choice,fn:()=>{quest.story=true;unlock('stories',index);catNoise('purr',true);return q.story}}]
  };
  return {html:'',actions:[]}
 }
 if(quest.failed)return {html:questRole(id)?'<p class="quest-line">'+objective()+'</p>':'',actions:[]};
 const q=E().quest,lines=[],actions=[];
 const add=(label,fn)=>actions.push({label,fn});
 const respond=(field)=>{quest[field]=true;catNoise('talk')};
 if(id===q.giver){
  if(!quest.asked&&!quest.done)add(T('Ask what happened'),()=>respond('asked'));
  else if(!quest.done&&!quest.checked&&!canFinishQuest())lines.push(q.ask);
  if(quest.story)lines.push(q.story);
  else if(quest.asked)add(q.choice,()=>{quest.story=true;unlock('stories',index);catNoise('purr',true)});
 }
 if(id===questReceiver()&&canFinishQuest()){
   if(index===3)lines.push(T('“A ticket? Mine had a little moon punched out of it. I’ve checked every pocket twice.”'));
   add([T('Return the purse'),T('Return the three keys'),T('Give back the ribbon'),T('Hand over the ticket'),T('Deliver the hiking gear'),T('Tell them about the plaque')][index],()=>{
    quest.done=quest.asked=true;
    for(const [key,note] of notes)note.text=spokenLine(key,note.text);
    let item=ACCESSORIES[index];unlock('accessories',item.id);fx('win');catNoise('happy',true);toast(T('New accessory · ')+item.name)
   })
 }
 if(!quest.done){
  const take=()=>{quest.taken.push(id);fx('discover');closeInspect();toast(L().actors[id].name+T(' collected'))};
  if((index===0||index===3)&&id===14)add(index===0?T('Pick up the purse'):T('Pick up the ticket'),take);
  if(index===1&&quest.searched.includes(id))lines.push(keySites[id]+' · '+quest.searched.length+T('/3 keys'));
  if(index===2&&quest.asked&&!quest.taken.length){
   if(id===5){
    if(!quest.witness)add(T('Did you see a red ribbon?'),()=>respond('witness'));
    else lines.push(T('“It slipped off her sleeve when she leaned over the goldfish tub. The vendor in the headband fished it out.”'))
   }
   if(id===3&&quest.witness){
    if(quest.won){
     lines.push(T('“Not a single fold out of place! Here’s the ribbon. Take it back to the festival helper.”'));
     add(T('Collect the ribbon'),()=>{quest.taken.push(14);fx('discover');toast(T('Ribbon collected'))})
    }else if(!quest.stall)add(T('Ask for the ribbon'),()=>respond('stall'));
    else lines.push(T('“I hung it on the prize hook. Catch the three paper fish in the dry tub and I’ll give it back.”'))
   }
   if(id===7&&quest.stall&&!quest.won)add(T('Play paper goldfish'),openFishGame);
   if(id===14)lines.push(quest.won?T('The vendor is waiting to hand you the ribbon.'):quest.stall?T('The ribbon is the prize at the dry goldfish tub.'):T('Only the stall keeper can take it off the hook.'))
  }
  if(index===3&&id===1&&quest.taken.length){
   if(!quest.checked)add(T('Match the ticket halves'),()=>{quest.asked=true;respond('checked')});
   else lines.push(T('“See how the two halves make a moon? It belongs to the student with the backpack. Take it over before the train comes.”'))
  }
  if(index===4&&quest.asked&&supplies.includes(id))add(T('Pack the ')+L().actors[id].name.toLowerCase(),take);
  if(index===5&&quest.story&&!quest.wished){
   if(id===0){
    if(!quest.plaque)add(T('Where can I leave a wish?'),()=>respond('plaque'));
    else lines.push(T('“Write it on a wooden ema. You’ll see the other wishes hanging from the plaque stand.”'))
   }
   if(id===8&&quest.plaque){
    lines.push(T('What did the visitor hope for? Choose once. A wrong wish closes this quest for the journey.'));
    add(T('May the storm pass'),lockQuest);
    add(T('May the tabby find her way home'),()=>{quest.wished=true;fx('discover')});
    add(T('May the harvest be plentiful'),lockQuest)
   }
  }
  if(index===5&&id===8&&quest.wished)lines.push(T('The cedar plaque swings gently. A small paw print dries beside your wish.'))
 }
 if(!lines.length&&!actions.length)return {html:'',actions};
 const choices=index===5&&id===8&&actions.length===3;
 const html=T('<div class="quest-box"><div class="kicker">小さな物語 · ')+q.title+'</div>'+lines.map(s=>'<p>'+s+'</p>').join('')+'<div class="row quest-buttons '+(choices?'wish-choice':'')+'" >'+actions.map((a,j)=>btn('task-'+j,a.label,!choices&&j===actions.length-1?'primary':'ghost')).join('')+'</div></div>';
 return {html,actions}
}
function lockQuest(){
 quest.failed=true;quest.playing=false;checkpoint();fx('ghost')
}
function openFishGame(){
 if(mode!=='walk'||index!==2||inspected!==7||!quest.stall||quest.taken.length||quest.failed||quest.won)return;
 setMode('fishing');
 const icon='<svg viewBox="0 0 90 58" aria-hidden="true"><path fill="#bb3424" d="M5 5L39 27 6 54 15 29Z"/><path fill="#f9aa47" d="M25 29L49 3 85 27 54 52Z"/><path fill="#ffdfae" d="M25 29L60 27 54 52Z"/><path fill="#ed5836" d="M49 3L60 27 85 27ZM54 52L60 27 85 27Z"/><circle cx="68" cy="24" r="4" fill="#2f1820" stroke="#fff4cd"/></svg>';
 let live=false,held=null,caught=0,nets=assist?5:3,seconds=assist?24:12,deadline=0,last=0;
 const fish=[0,1,2].map(i=>({i,x:0,y:0,done:false}));
 ui.innerHTML=T('<div class="cover"><section class="panel fish-panel"><div class="kicker">金魚すくい</div><h2 class="title">One last scoop</h2><p id="scoop-status" aria-live="polite">Press a fish, drag it slowly to the bowl on the right and release. Rush or drop it and the paper net tears.</p><div class="fish-meter"><span id="catch-count"></span><span id="nets"></span><span id="seconds"></span></div><div class="dry-tub" id="tub"><div id="bowl"></div>')+fish.map(f=>'<span class="paper" id="paper'+f.i+'">'+icon+'</span>').join('')+T('<div id="scoop"></div></div><div id="fish-controls"><p class="fish-warning">One attempt per journey. Losing or leaving after you start closes this quest.</p><div class="row">')+btn('fish-back',T('Back'))+btn('cast',T('Start'),'primary')+'</div></div></section></div>';
 const tub=$('tub'),net=$('scoop'),status=$('scoop-status'),controls=$('fish-controls');
 const leave=()=>{setMode('walk');walkUI()};
 bind('fish-back',leave);
 function meter(){
  $('catch-count').textContent='🐟 '+caught+'/3';$('nets').textContent='◯ × '+nets;
  $('seconds').textContent=seconds+T(' s')
 }
 function finishGame(win){
  if(!live)return;
  live=false;held=null;net.hidden=true;quest.playing=false;
  if(win){quest.won=true;checkpoint();fx('win');status.textContent=T('You caught all three! Ask the vendor for the ribbon.')}
  else{lockQuest();status.textContent=T('The stall has closed. Start a new journey to try this quest again.')}
  controls.innerHTML=btn('fish-exit',T('Return to the festival'),'primary');bind('fish-exit',leave)
 }
 function place(f){let el=$('paper'+f.i);el.style.left=f.x+'%';el.style.top=f.y+'%'}
 function swim(t){
  for(let f of fish)if(!f.done&&held?.fish!==f){
   let a=t*(assist?.92:1.77)*(1+.17*f.i)+f.i*2.07;
   f.x=34+24*Math.sin(a);f.y=20+30*f.i+9*Math.sin(a*1.42);
   place(f);$('paper'+f.i).style.transform='translate(-50%,-50%) scaleX('+(Math.cos(a)>0?1:-1)+')'
  }
 }
 function tick(now){
  if(!live||mode!=='fishing')return;
  if(now>=deadline){seconds=0;meter();finishGame(false);return}
  if(now-last>=25){last=now;seconds=Math.ceil((deadline-now)/1000);meter();swim((now-deadline)/1000)}
  requestAnimationFrame(tick)
 }
 function tear(){
  if(!held)return;
  held=null;net.hidden=true;nets--;meter();fx('dodge');status.textContent=T('The net tore. Move slowly and release over the bowl.');
  if(!nets)finishGame(false)
 }
 function point(e){
  const b=tub.getBoundingClientRect();return {x:(e.clientX-b.left)*100/b.width,y:(e.clientY-b.top)*100/b.height}
 }
 tub.onpointerdown=e=>{
  if(!live||held)return;e.preventDefault();
  const {x,y}=point(e),dist=f=>Math.hypot(x-f.x,(y-f.y)*.86);
  const f=fish.filter(f=>!f.done&&dist(f)<(assist?15:11)).sort((a,b)=>dist(a)-dist(b))[0];
  if(!f)return;
  tub.setPointerCapture(e.pointerId);held={id:e.pointerId,fish:f,x,y,time:e.timeStamp,stress:0};
  net.hidden=false;net.style.left=x+'%';net.style.top=y+'%';net.classList.remove('strain')
 };
 function drag(e){
  if(!live||!held||held.id!==e.pointerId)return;
  let {x,y}=point(e),dt=Math.max(0,e.timeStamp-held.time)/1000;
  let d=Math.hypot(x-held.x,y-held.y);
  // A small movement allowance absorbs touch jitter, never bank idle time.
  held.stress=Math.max(0,held.stress+d-(assist?126:65)*Math.min(.09,dt));
  net.classList.toggle('strain',held.stress>(assist?12:6));
  if(held.stress>(assist?25:13)||x<0||x>100||y<0||y>100){tear();return}
  Object.assign(held,{x,y,time:e.timeStamp});Object.assign(held.fish,{x,y});place(held.fish);
  net.style.left=x+'%';net.style.top=y+'%'
 }
 tub.onpointermove=drag;
 tub.onpointerup=e=>{
  if(!held||e.pointerId!==held.id)return;
  if(performance.now()>=deadline){finishGame(false);return}
  drag(e);if(!held)return;
  if(Math.hypot(held.x-83,(held.y-50)*.86)>(assist?17:13)){tear();return}
  const f=held.fish;f.done=true;held=null;net.hidden=true;f.x=80+caught*3;f.y=43+caught*7;place(f);$('paper'+f.i).classList.add('landed');
  caught++;meter();fx('discover');status.textContent=T('Gently now…');
  if(caught===3)finishGame(true)
 };
 tub.onpointercancel=tub.onlostpointercapture=e=>{if(held?.id===e.pointerId)tear()};
 net.hidden=true;meter();swim(0);
 bind('cast',()=>{
  if(live||mode!=='fishing')return;
  live=quest.playing=true;checkpoint();deadline=performance.now()+seconds*1000;
  controls.innerHTML=btn('forfeit',T('Give up'));bind('forfeit',()=>{if(confirm(T('Give up this quest for the rest of this journey?')))finishGame(false)});
  requestAnimationFrame(tick)
 })
}
function renderInspect(id,reply=''){const dialogue=reply?{html:'',actions:[]}:questDialogue(id);let a=L().actors[id],n=notes.get(id),count=watchCounts.get(id)||0;
 const observation=n.observation?'<p class="observation">'+n.observation+'</p>':'';
 const history=(n.history||[]).slice(-1).map(h=>'<p class="wait-note">'+h+'</p>').join('');
 $('walk-bottom').innerHTML=T('<section class="panel inspect"><div class="dialog-head"><div><div class="kicker">調べる · Examine ')+(a.kind==='prop'?T('object'):T('person'))+'</div><h2>'+a.name+T('</h2></div><button class="iconbtn" id="close-inspect" aria-label="Close">✕</button></div><p class="quote">')+(reply||n.text)+'</p>'+observation+history+dialogue.html+'<div class="row">'+btn('leave',T('Leave'))+(questRole(id)?'':btn('accuse',T('Call out!'),'danger'))+'</div></section>';
 bind('close-inspect',closeInspect);bind('leave',closeInspect);bind('observe',()=>observe(id));if(!questRole(id))bind('accuse',()=>accuse(id));
 dialogue.actions.forEach((a,j)=>bind('task-'+j,()=>{
  if(inspected!==id||mode!=='walk'||paused)return;
  const wasDone=quest.done,reply=a.fn();checkpoint();
  if(mode==='walk'&&inspected===id)renderInspect(id,!wasDone&&quest.done?E().quest.finish:wasDone?reply:null)
 }))
}
function observe(id){if(inspected!==id)return;let a=L().actors[id],n=notes.get(id),count=(watchCounts.get(id)||0)+1;watchCounts.set(id,count);watched.add(id);n.history=n.history||[];
 const moment=T('(You waited.)…');
 if(count===1)n.history.push(moment+' '+a.watch);
 else if(id===target&&count>=2){if(!n.observation){n.observation=a.anomaly.clue;fx('discover')}n.history.push(moment)}
 else if(count%3===0)n.history.push(T('(You waited a little longer.)…'));
 else n.history.push(moment);
 if(n.history.length>4)n.history.shift();renderInspect(id);
}
function closeInspect(){clearTimeout(observeTimer);inspected=null;accusation=null;walkUI()}
function accuse(id){if(questRole(id)||mode!=='walk'||inspected!==id)return;accusation=id;judge(id)}
function judge(id){if(questRole(id)||mode!=='walk'||accusation!==id)return;accusation=null;if(id===target){unlock('spirits',index);revealSpirit()}else{attempts--;wrong++;fx('dodge');inspected=null;if(attempts<=0){finish('escaped');return}toast(T('That was harmless. ')+attempts+T(' chances remain.'));walkUI()}}
function pause(){if(mode!=='walk'&&mode!=='battle')return;paused=true;ui.insertAdjacentHTML('beforeend',T('<div class="cover" id="pause-modal"><section class="panel"><div class="kicker">Journey paused</div><h2 class="title">Catch your breath.</h2><div class="stack">')+btn('resume-play',T('Continue'),'primary')+btn('guide',T('Controls'))+btn('closet-pause',T('Closet'))+btn('quit',T('Return to title'))+'</div></section></div>');bind('resume-play',()=>{$('pause-modal').remove();paused=false;lastFrame=performance.now()});bind('guide',help);bind('closet-pause',()=>openWardrobe(mode==='battle'?'battle':'walk'));bind('quit',()=>{if(confirm(T('Return to title? Your side quest is saved. The investigation will restart.')))menu()})}
function sealScreen(){setMode('seal');selectMusic(index);sealPoints=[];sealUntil=performance.now()+Math.max(9000,14500-index*950);catNoise('happy',true);ui.innerHTML=T('<div class="cover"><section class="panel"><div class="kicker">Spirit subdued · ')+L().yjp+T('</div><h2 class="title">Trace the ')+L().seal.toLowerCase()+T('</h2><p class="copy">The spirit is vulnerable. Trace the talisman in one continuous stroke, in either direction between the two marked ends, to seal the defeated yokai before it recovers.</p><div class="rune-board"><canvas id="rune" width="320" height="320" aria-label="Trace the glowing shape"></canvas></div><div class="small" id="seal-time">')+Math.ceil((sealUntil-performance.now())/1000)+T(' seconds</div><div class="progress" style="margin:6px 0 11px"><div id="seal-progress" style="width:100%"></div></div><div class="row">')+btn('seal-redo',T('Clear'))+btn('seal-skip',T('Leave unsealed'),'ghost')+'</div></section></div>';let r=$('rune'),active=false;const coord=e=>{const b=r.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};r.onpointerdown=e=>{e.preventDefault();r.setPointerCapture(e.pointerId);active=true;sealPoints=[coord(e)];drawSeal()};r.onpointermove=e=>{if(active){sealPoints.push(coord(e));drawSeal()}};r.onpointerup=e=>{if(!active)return;active=false;sealPoints.push(coord(e));if(checkSeal(sealPoints,L().shape)){sealBonus=true;fx('discover');finish('won')}else{toast(T('The seal did not close. Try again.'));drawSeal()}};r.onpointercancel=()=>{active=false};bind('seal-redo',()=>{sealPoints=[];drawSeal()});bind('seal-skip',()=>finish('won'));drawSeal();sealTimer=setInterval(()=>{if(mode!=='seal')return;let left=Math.max(0,sealUntil-performance.now());$('seal-time').textContent=Math.ceil(left/1000)+T(' seconds');$('seal-progress').style.width=(left/Math.max(9000,14500-index*950)*100)+'%';if(left<=0)finish('won')},100)}
function drawSeal(){let g=$('rune')?.getContext('2d');if(!g)return;g.clearRect(0,0,320,320);g.strokeStyle='#8eaa9b40';g.lineWidth=1;for(let x=40;x<320;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,320);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(320,x);g.stroke()}const line=(pts,color,width)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]*320,p[1]*320):g.moveTo(p[0]*320,p[1]*320));g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.lineWidth=width;g.stroke()};line(L().shape,'#8b4934',8);g.fillStyle='#ffe5a1';g.beginPath();g.arc(L().shape[0][0]*320,L().shape[0][1]*320,8,0,Math.PI*2);g.fill();g.strokeStyle='#82ba9f';g.lineWidth=3;g.beginPath();g.arc(L().shape.at(-1)[0]*320,L().shape.at(-1)[1]*320,8,0,Math.PI*2);g.stroke();if(sealPoints.length>1)line(sealPoints,'#29604d',6)}
function resample(p,n=30){let ds=[0];for(let i=1;i<p.length;i++)ds.push(ds[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));let total=ds.at(-1);if(total<.02)return [];let out=[],j=1;for(let i=0;i<n;i++){let d=total*i/(n-1);while(j<ds.length-1&&ds[j]<d)j++;let a=p[j-1],b=p[j],k=(d-ds[j-1])/(ds[j]-ds[j-1]||1);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}return out}
export function checkSeal(points,shape){let a=resample(points);if(a.length<2)return false;return [shape,[...shape].reverse()].some(path=>{let b=resample(path);if(b.length!==a.length)return false;let err=a.reduce((s,p,i)=>s+Math.hypot(p[0]-b[i][0],p[1]-b[i][1]),0)/a.length;return err<(.125-index*.003)&&Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<.19&&Math.hypot(a.at(-1)[0]-b.at(-1)[0],a.at(-1)[1]-b.at(-1)[1])<.20})}
const challenges=[
 T('One eye, one leg, and I still caught you in the rain.'),
 T('My feet are asleep in room eight. My head heard you coming.'),
 T('I borrowed a festival mask. Then I borrowed the face beneath it.'),
 T('Look at me, little cat. Which part of my face do you remember?'),
 T('One beat of my wings and every path leads back to me.'),
 T('For a hundred winters I’ve guarded this gate. What makes you think you may pass?')
];
function revealSpirit(){
 setMode('reveal');bgm.pause();voice?.stop();
 // Prepare the next source in silence, even if the page regains focus.
 selectMusic(7+index);bgm.preload='auto';
 ui.innerHTML='<div class="cover encounter"><button id="challenge" class="challenge">'+
  '<span class="spirit-quote"><b>'+(locale==='en'?L().yjp+'　':'')+L().yokai+'</b>“'+challenges[index]+'”</span>'+
  '<img src="assets/'+L().enemy+T('.webp" alt=""><span class="duel-cue">Tap to duel　◆</span></button></div>');
 bind('challenge',()=>{if(mode==='reveal')startBattle()})
}
function startBattle(){setMode('battle');selectMusic(7+index);let d=L().duel;let hp=d.hp;
 battle={player:d.player,maxPlayer:d.player,enemy:Math.max(1,hp-4),maxEnemy:hp,phase:'idle',phaseTime:0,delay:rand(d.idle[0],d.idle[1]),wind:0,open:0,rigid:0,action:0,actionDuration:0,actionKind:'',enemyAction:0,enemyEvade:0,perfect:0,hits:0,swipes:0,message:sealBonus?T('Seal weakened the spirit.'):'',msgTime:2.0,flashed:0,tutorial:0,lesson:results.some(r=>r.outcome==='won'||r.outcome==='lost')?'':'watch',move:null,comboIndex:0,comboClean:true,invul:0,lastDodge:-99,clock:0,impactDone:false,visual:{},lastMove:-1,hitstop:0,hitEffect:0,hitPower:0,injury:0};
 fx('ghost');battleUI()}
function battleUI(){ui.innerHTML=T('<div class="hud duel-hud"><div class="hud-top"><div class="titlegroup"><div class="kicker">DUEL ')+(index+1)+' / 6 · '+L().yjp+'</div><div class="hud-title">'+L().yokai+'</div></div><button class="iconbtn" id="pause">Ⅱ</button>'+soundButton()+'</div><div class="hp-row"><div class="hpbox"><span id="player-hp-label">'+C().name+'</span><div class="hp-track"><div id="player-hp" class="hp-fill"></div></div></div><div class="hpbox"><span id="enemy-hp-label">'+L().yokai+'</span><div class="hp-track"><div id="enemy-hp" class="hp-fill enemyhp"></div></div></div></div></div><div class="duel-feedback" id="duel-feedback"><span id="battle-prompt"></span></div>'+ '<div id="lesson" aria-live="polite"></div>' ;bind('pause',pause);soundBind();updateBattleHUD()}
function updateBattleHUD(){if(!battle||!$('player-hp'))return;let b=battle;$('player-hp').style.width=(b.player/b.maxPlayer*100)+'%';$('enemy-hp').style.width=(b.enemy/b.maxEnemy*100)+'%';$('player-hp-label').textContent=C().name+' · '+b.player+'/'+b.maxPlayer;$('enemy-hp-label').textContent=L().yokai+' · '+b.enemy+'/'+b.maxEnemy;let p=$('battle-prompt');if(p){p.textContent=b.msgTime>0?b.message:b.phase==='exposed'?T('Counter now!'):'';$('duel-feedback')?.classList.toggle('open',b.phase==='exposed')}}
function msg(s,t=1.1){battle.message=s;battle.msgTime=t}
function chooseAttack(){
 let b=battle,d=L().duel;let n=Math.floor(Math.random()*d.moves.length);if(n===b.lastMove&&d.moves.length>1)n=(n+1+Math.floor(Math.random()*(d.moves.length-1)))%d.moves.length;
 b.lastMove=n;b.move=d.moves[n];b.comboIndex=0;b.comboClean=true;b.impactDone=false;b.phaseTime=0;
 if(b.move.feint){b.phase='feint';b.wind=b.move.feint+(assist?.13:0)}else{b.phase='wind';b.wind=b.move.wind+(assist?.22:0)+rand(-.035,.07)}
}
function setIdle(b,delay){b.phase='idle';b.phaseTime=0;b.open=0;b.delay=delay??rand(...L().duel.idle);b.move=null;b.comboIndex=0}
function setAction(b,kind,duration){b.actionKind=kind;b.actionDuration=duration;b.action=duration}
// Freeze simulation time while leaving the canvas free to receive gestures.
function coach(b,dir){
 b.tutorial=dir;b.freezeAt=performance.now()/1000;
 const dodge=dir<0;
 const title=dodge?tr15('Swipe left to evade','向左滑動閃避','左にスワイプして回避'):tr15('Swipe right to counter','向右滑動反擊','右にスワイプして反撃');
 const hint=dodge?tr15('Dodge just before the blow lands.','趁攻擊快要命中時閃開。','攻撃が当たる直前にかわそう。'):tr15('The spirit is staggered. Strike now!','妖怪失去平衡了，趁現在出爪！','妖怪がよろけた。今がチャンス！');
 $('duel-feedback').hidden=true;
 $('lesson').innerHTML='<small>'+tr15('First duel','初次對決','初めての対決')+' · '+(dodge?'1':'2')+'/2</small><strong>'+title+'</strong><span>'+hint+'</span><i>'+(dodge?'←':'→')+'</i>'
}
function battleInput(dir){
 if(mode!=='battle'||paused||!battle)return;let b=battle,d=L().duel;
 if(b.lesson){
  if(b.tutorial!==dir)return;
  $('lesson').innerHTML='';$('duel-feedback').hidden=false;b.tutorial=0;
  b.lesson=dir<0?'dodging':'counter';lastFrame=performance.now()
 }
 if(b.finishing||b.rigid>0||b.action>0)return;b.swipes++;
 if(dir<0){setAction(b,'dodge',.36);b.invul=.38+(assist?.09:0);b.lastDodge=b.clock;fx('dodge');if(b.phase==='idle'||b.phase==='feint'){b.rigid=.23;msg(T('Too early.'),.65)}}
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
 if(!p.hit){b.rigid=.79+index*.055;b.stumble=b.rigid;b.enemyEvade=.46;msg(T('Missed — off balance.'),1);fx('dodge');if(b.phase==='idle')b.delay=Math.min(b.delay,b.phaseTime+.15);return}
 const dmg=p.damage;b.enemy=Math.max(0,b.enemy-dmg);b.hits++;b.enemyAction=p.counter?.42:.24;b.rigid=p.counter?.30:.47;fx('hit');b.hitstop=p.counter?.07:.04;b.hitEffect=p.counter?.50:.39;b.hitPower=dmg;msg((p.counter?T('COUNTER · '):T('Glancing hit · '))+dmg,p.counter?1:.8);
 if(b.enemy<=0){b.move=null;b.phase='exposed';b.phaseTime=0;b.open=2;b.finishing=.60;return}
 if(p.counter)setIdle(b,rand(.8,1.28));
 if(b.lesson==='counter'){
  b.lesson='';b.review=3.1;$('duel-feedback').hidden=true;
  $('lesson').innerHTML='<span>'+tr15('Nice counter! Review the moves in Ⅱ → Controls.','反擊成功！按 Ⅱ → 操作設定 可重溫招式。','反撃成功！ Ⅱ → 操作設定でいつでも復習できます。')+'</span>';
  b.delay=Math.max(b.delay,3.4)
 }
}
function resolveImpact(b){
 let move=b.move,d=L().duel,perfectWindow=move.window+(assist?.12:0),timed=b.clock-b.lastDodge,evaded=b.invul>0,perfect=evaded&&timed<=perfectWindow+.095;
 b.impactDone=true;
 if(evaded){if(perfect){b.perfect++;streak++;turns++;msg(T('Perfect dodge'),.78)}else{msg(T('Dodged'),.7);fx('dodge')}}
 else{b.comboClean=false;b.player=Math.max(0,b.player-move.damage);b.flashed=.35;b.injury=.58;b.stumble=.58;b.hitstop=.075;b.rigid=Math.max(b.rigid,.58);b.action=0;b.actionKind='';b.pendingStrike=null;msg('−'+move.damage+T(' HP'),.85);fx('hurt');catNoise('hurt',true);if(b.player<=0){finish('lost');return}}
 b.lastImpactPerfect=perfect;
}
function updateBattle(dt){
 let b=battle;if(!b||paused||b.tutorial)return;if(b.review>0&&(b.review-=dt)<=0){$('lesson').innerHTML='';$('duel-feedback').hidden=false}
 b.hitEffect=Math.max(0,b.hitEffect-dt);b.injury=Math.max(0,b.injury-dt);b.stumble=Math.max(0,(b.stumble||0)-dt);if(b.hitstop>0){b.hitstop=Math.max(0,b.hitstop-dt);return}if(b.finishing){b.finishing-=dt;if(b.finishing<=0){sealScreen();return}}b.clock+=dt;b.phaseTime+=dt;b.action=Math.max(0,b.action-dt);b.rigid=Math.max(0,b.rigid-dt);b.invul=Math.max(0,b.invul-dt);b.enemyAction=Math.max(0,b.enemyAction-dt);b.enemyEvade=Math.max(0,b.enemyEvade-dt);b.msgTime=Math.max(0,b.msgTime-dt);b.flashed=Math.max(0,b.flashed-dt);
 if(b.pendingStrike&&b.actionKind==='slap'&&b.actionDuration-b.action>=.19){resolveStrike(b);if(b.finishing){updateBattleHUD();return}}
 if(b.phase==='idle'&&b.phaseTime>=b.delay)chooseAttack();
 else if(b.phase==='feint'&&b.phaseTime>=b.wind){b.phase='wind';b.phaseTime=0;b.wind=b.move.wind*.78+(assist?.24:0)}
 else if(b.phase==='wind'&&b.phaseTime>=b.wind){b.phase='strike';b.phaseTime=0;b.impactDone=false}
 else if(b.phase==='strike'){
  if(b.lesson==='watch'&&b.phaseTime>=.045){b.phaseTime=.045;coach(b,-1);return}
  if(!b.impactDone&&b.phaseTime>=.105){resolveImpact(b);if(mode!=='battle')return}
  if(b.phaseTime>=.27){let combos=b.move.combo||[];
   if(b.lastImpactPerfect){b.phase='exposed';b.phaseTime=0;b.open=b.move.open+(assist?.35:0);msg(T('Perfect dodge · Counter!'),.9);fx('discover')}
   else if(b.comboIndex<combos.length){let w=combos[b.comboIndex++];b.phase='wind';b.phaseTime=0;b.wind=w+(assist?.23:0);b.impactDone=false;if(b.lastImpactPerfect)msg(T('Again!'),.47)}
   
   else{b.phase='recover';b.phaseTime=0}
  }
 }else if(b.phase==='exposed'){if(b.lesson==='dodging'&&b.action===0&&b.phaseTime>=.19){coach(b,1);return}b.open=Math.max(0,b.open-dt);if(b.open<=0)setIdle(b)}
 else if(b.phase==='recover'&&b.phaseTime>=L().duel.recover)setIdle(b);
 updateBattleHUD()
}
function photoVariant(r){if(r.outcome==='escaped')return r.examined<8?0:1;if(r.outcome==='lost')return r.quest?3:2;if(!r.seal)return r.quest?5:4;let skilled=r.health>=.5;return r.quest?(skilled?9:8):(skilled?7:6)}
function finish(outcome){
 if(audioScene>=7)selectMusic(index);
 const r={index,outcome,seal:outcome==='won'&&sealBonus,examined:seen.size,attempts,perfect:battle&&outcome!=='escaped'?battle.perfect:0,health:battle&&outcome!=='escaped'?battle.player/battle.maxPlayer:0,quest:quest.done,story:quest.story};
 r.photo=photoVariant(r);results.push(r);let photoId=index*10+r.photo;if(!Object.prototype.hasOwnProperty.call(collection.photoWear,photoId))collection.photoWear[photoId]=collection.equipped;unlock('photos',photoId);if(outcome!=='escaped')unlock('spirits',index);if(outcome==='won'){fx('win');catNoise('happy',true)}else if(outcome==='escaped')fx('ghost')
 setMode('postcard');let image=makePostcard(index,coat,outcome,r.photo),memory=E().photos[r.photo];postcards[index]=image;let message=outcome==='won'?L().win:outcome==='lost'?L().loss:L().escape;let state=outcome==='won'?(r.seal?T('Spirit sealed'):T('Spirit subdued · escaped seal')):outcome==='lost'?T('Spirit prevailed'):T('Disguise escaped');
 ui.innerHTML='<div class="cover"><section class="panel postcard-panel"><div class="kicker">思い出 '+(index+1)+' / 6</div><h2 class="title outcome '+outcome+'">'+(outcome==='won'?T('VICTORY'):outcome==='lost'?T('DEFEATED'):T('YOKAI ESCAPED'))+'</h2><div class="outcome-sub">'+state+'</div><div class="postcard"><img src="'+image+'" alt="'+memory[0]+'"><div class="postcard-cap"><span>'+L().place+' · '+memory[0]+'</span><span class="seal">写真 '+String(r.photo+1).padStart(2,'0')+' / 10</span></div></div><p class="copy outcome-story">'+message+' <small>'+memory[1]+'</small></p><div class="detail"><div>'+L().yokai+' · '+L().yjp+'</div><div>'+r.examined+T(' examined · ')+r.perfect+T(' perfect dodges · ')+(r.seal?T('Sealed'):T('Unsealed'))+'</div><div>'+(r.quest?'✓ '+E().quest.title:quest.failed?T('Side quest failed'):T('Side quest unfinished'))+' · '+(r.story?T('Story heard'):T('Story not heard'))+T('</div><div class="small">Photo added to the album.</div></div>')+btn('next',index===5?T('View your adventure'):T('On to the next loop'),'primary')+'</section></div>';
 index++;checkpoint();bind('next',startLevel)
}
function makePostcard(i,c,outcome,variant){let v=Number.isInteger(variant)?variant:outcome==='won'?6:outcome==='lost'?2:0;return 'assets/v4/photo'+i+'-'+v+'.webp'}
function finalScreen(review=false){
 setMode('final');let won=results.filter(r=>r.outcome==='won').length,found=results.filter(r=>r.outcome!=='escaped').length,perfect=results.reduce((s,r)=>s+(r.perfect||0),0),seals=results.filter(r=>r.seal).length,quests=results.filter(r=>r.quest).length,stories=results.filter(r=>r.story).length;
 let score=won*100+found*30+seals*20+perfect*5+quests*25+stories*10,rank=won===6&&seals===6?T('Keeper of the Six Gates'):won>=4?T('Moonlit Guardian'):won>=2?T('Spirit Chaser'):T('Brave Little Wanderer');
 unlock('endings','return');if(seals===6)unlock('endings','keeper');if(quests===6&&stories===6&&results[5]?.seal)unlock('endings','kindness');if(seals===6&&results.every(r=>r.health>=.5))unlock('endings','perfect');if(won===0)unlock('endings','wanderer');
 if(quests===6&&stories===6&&results[5]?.seal)rank=T('The Bell of Six Memories');checkpoint();
 if(!review){
 setMode('dusk');
 const finds=collection.photos.length, lost=found-won;
 let line=seals===6?T('All six gates are quiet. I can hear you purring from here.'):won===0?(lost?T('Those paws took a beating today. Come sleep on my coat.'):T('They all slipped away. At least you knew the way home.')):score>=780?T('You made the long road home feel safe again.'):lost>won?T('You kept getting back up. I saw every time.'):seals?T('Even the wind sounds different with ')+seals+(seals===1?T(' gate closed.'):T(' gates closed.')):T('You chased them off, little one. Tomorrow we’ll mend the seals.');
 line+=quests===6?T(' Six neighbours came by to thank you.'):stories>=3?T(' You’ve brought back pieces of a day I thought I’d forgotten.'):finds===60?T(' The album’s full. We’ll need another.'):collection.accessories.length?T(' Leave your treasures by the door.'):T(' I’ve kept your supper warm.');
 ui.innerHTML=T('<div class="cover dusk"><section class="panel"><div class="kicker">ただいま　/　Home at dusk</div><p class="lastline">“')+line+'”</p>'+btn('day',T('Look back on the day'),'primary')+'</section></div>';
 bind('day',()=>{unlockAudio();finalScreen(true)});return
 }
 selectMusic(6);
 ui.innerHTML=T('<div class="screen final-scroll" style="justify-content:center"><section class="results" id="sharecard"><div class="kicker">猫結界 · 写真帖</div><div class="result-top"><img src="assets/')+(C().silver?'v17/gin':C().file)+'.webp" alt="'+C().name+T(' cat"><div><div class="score">')+score+T('</div><div class="small">Journey score</div></div></div><h2 class="title">')+rank+'</h2><div class="stats"><div><strong>'+won+T('/6</strong><small>Won</small></div><div><strong>')+seals+T('/6</strong><small>Sealed</small></div><div><strong>')+quests+T('/6</strong><small>Quests</small></div><div><strong>')+perfect+T('</strong><small>Perfect dodges</small></div></div><div class="results-grid">')+LEVELS.map((l,i)=>{let r=results.find(x=>x.index===i),o=r?.outcome||'escaped',v=r?.photo??photoVariant(r||{outcome:'escaped',examined:0});if(!r)return '<div class="memory missing"><div class="locked-photo">未</div><b>'+l.place+'</b></div>';return '<div class="memory"><img src="'+(postcards[i]||makePostcard(i,coat,o,v))+'" alt="'+EXTRAS[i].photos[v][0]+'"><span>'+(r?.seal?'印':o==='won'?'✓':o==='lost'?'♡':'·')+'</span><b>'+EXTRAS[i].photos[v][0]+'</b></div>'}).join('')+'</div><div class="small">'+C().name+' · '+collection.photos.length+T('/60 photos collected · ')+wrong+T(' wrong call-outs')+(assist?T(' · Relaxed timing'):'')+'</div><div class="small">hiuwo.github.io/neko-kekkai/</div></section><div class="stack">'+btn('end-album',collectionTitle()+' · '+collection.photos.length+'/60','primary')+btn('replay',T('Return to title'))+'</div></div>';
 bind('replay',menu);bind('end-album',()=>openAlbum('final'))
}
const necks=new WeakMap();
function neckwear(g,cat,item,x,y,h,back){
 let key=item.level,fit=necks.get(cat);
 if(!fit){
 let w=cat.width,H=cat.height,data=cat.getContext('2d').getImageData(0,0,w,H).data;
 function profile(v){
 let l=w,r=-1,row=Math.round(v*H);
 for(let a=0;a<w;a++)if(data[(row*w+a)*4+3]>120){l=Math.min(l,a);r=a}
 return [(l+r-w)/2/H,(r-l)/H]
 }
 let yy=back?.213:[.462,.627,.578,.634,.462,.627][coat];
 let [cx,size]=profile(yy);
 fit={cx,size,yy};necks.set(cat,fit)
 }
 let {cx,size,yy}=fit;
 if(!size||size<.08)return;
 let w=size*h*.98,thick=w*(key===5?.048:.099),swing=Math.sin(gait*Math.PI*2)*.085*walk;
 g.save();g.translate(x+cx*h,y-(1-yy)*h);
 // Only the near arc of the band is visible around the neck.
 g.beginPath();g.moveTo(-w*.5,-w*.05);g.quadraticCurveTo(0,w*.165,w*.5,-w*.05);
 g.lineWidth=thick+1;g.strokeStyle='#280d0ac4';g.stroke();
 let band=g.createLinearGradient(-w/2,0,w/2,0);
 for(let [v,col] of [[0,'#431017'],[.22,'#a0171e'],[.45,'#de4831'],[.74,'#b3231c'],[1,'#44111b']])band.addColorStop(v,col);
 g.strokeStyle=band;g.lineWidth=thick;g.stroke();g.translate(0,w*.048);g.rotate(swing);
 let piece=back?(key===0?0:-1):key===4?13:key===5?16:-1;
 let im=imgs['wear'+piece];
 if(ready(im)){
 let src=piece===0?[0,0,1,1,.79]:piece===13?[.34,.46,.32,.54,.32]:[.28,.30,.44,.70,.38];
 let [u,v,a,b,k]=src,iw=im.width,ih=im.height,dw=w*k,dh=dw*b*ih/(a*iw);
 g.shadowColor='#140b0790';g.shadowOffsetY=1;g.shadowBlur=1.6;
 g.drawImage(im,u*iw,v*ih,a*iw,b*ih,-dw/2,piece===0?-dh*.31:-dh*.11,dw,dh)
 }
 g.restore()
}
const landmarks=new WeakMap();
function drawAccessory(g,x,y,h,item,back=false,rotation=0,cat=null){
 if(!item||h<15||!cat?.getContext)return;
 if([0,4,5].includes(item.level))return neckwear(g,cat,item,x,y,h,back);
 const im=imgs['wear'+(item.level*3+(back?0:1))];if(!ready(im))return;
 let fit=landmarks.get(cat);
 if(!fit){
 const w=cat.width,H=cat.height,d=cat.getContext('2d').getImageData(0,0,w,H).data;
 function span(y){let l=w,r=-1;for(let j=0;j<w;j++)if(d[4*(Math.floor(y*H)*w+j)+3]>115){l=Math.min(l,j);r=j}return [(l+r-w)/2/H,(r-l)/H]}
 let crown=back?.064:({ginger:.32,white:.32,black:.23,calico:.36,tuxedo:.23}[C().file]);
 let [cx,width]=span(crown+.055),[nx,nw]=span(crown+(back?.14:.22));
 fit={crown,cx,width,nx,nw};landmarks.set(cat,fit)
 }
 let {crown,cx,width,nx,nw}=fit,hat=item.level>0&&item.level<4;
 let scale=hat?clamp(width,.17,.34)*[1,.92,1.06,1.16][item.level]:clamp(nw,.15,.31)*1.03;
 let ax=hat?cx:nx,ay=crown+(hat?(item.level===2?.048:.015):(back?.147:C().file==='ginger'?.29:.26));
 let height=scale*im.naturalHeight/im.naturalWidth;
 g.save();g.translate(x,y);g.rotate(rotation);g.translate(ax*h,(ay-1)*h);g.shadowColor='#110b09aa';g.shadowBlur=h*.019;g.shadowOffsetY=h*.009;
 g.drawImage(im,-scale*h/2,-height*h*(hat?.66:back?.39:.24),scale*h,height*h);g.restore()
}
function openWardrobe(from){
 sharedAssets();wardrobeReturn=from;if(from==='walk'||from==='battle'){paused=true;document.getElementById('wardrobe-modal')?.remove()}else setMode('wardrobe');
 const html=T('<div class="cover" id="wardrobe-modal"><section class="panel collection-panel"><div class="kicker">衣装 · Wardrobe</div><h2 class="title">Closet</h2><div class="coats">')+COATS.map((c,i)=>'<button class="coat '+(coat===i?'active':'')+'" data-closet-coat="'+i+'">'+portrait(i,true)+''+c.name+'</button>').join('')+'</div><div class="ward-list">'+['none',...ACCESSORIES.map(a=>a.id)].map(id=>{let item=ACCESSORIES.find(a=>a.id===id),available=id==='none'||collection.accessories.includes(id),active=id==='none'?!collection.equipped:collection.equipped===id;return '<button class="ward-item '+(active?'active':'')+'" data-wear="'+id+'" '+(available?'':'disabled')+'><span class="ward-mark" style="--item:'+ (item?.color||'#a3b3aa')+'">'+(item?.jp||'無')+'</span><span><b>'+(item?.name||T('No accessory'))+'</b><small>'+(available?(active?T('Equipped'):T('Available')):T('Unlock in loop ')+(item.level+1))+'</small></span><span>'+(active?'✓':available?'＋':'🔒')+'</span></button>'}).join('')+'</div>'+btn('ward-back',T('Back'),'primary')+'</section></div>';
 if(from==='walk'||from==='battle')ui.insertAdjacentHTML('beforeend',html);else ui.innerHTML=html;
 ui.querySelectorAll('[data-closet-coat]').forEach(b=>b.onclick=()=>{coat=+b.dataset.closetCoat;storeSettings();sharedAssets();if(mode==='walk'||mode==='battle')checkpoint();openWardrobe(from)});ui.querySelectorAll('[data-wear]').forEach(e=>e.onclick=()=>{const id=e.dataset.wear;if(id!=='none'&&!collection.accessories.includes(id))return;collection.equipped=id==='none'?null:id;saveCollection();openWardrobe(from)});
 bind('ward-back',()=>{if(from==='walk'||from==='battle'){document.getElementById('wardrobe-modal')?.remove();paused=!!document.getElementById('pause-modal')}else menu()})
}
const tr15=(en,zh,ja)=>locale==='ja'?ja:locale==='zh-Hant'?zh:en;
const collectionTitle=()=>tr15('蒐集 · Collection','蒐集 · 收藏','蒐集');
const glossaryTitle=()=>tr15('Glossary','用語表','用語集');
const vocabulary=`#The cats|貓咪與名字|猫と名前
Neko|猫|Cat. In Neko Kekkai, the one who can break the spell has four paws.|貓。遊戲裏，能破除結界的是一隻貓。|猫のこと。この物語で結界を解けるのは一匹の猫。
Sumi|墨|Black ink used in calligraphy. Sumi’s coat looks like a fresh brushstroke.|書法用的墨。Sumi 的黑毛像剛落筆的墨痕。|書道で使う墨。ひと筆引いたような黒い毛並みから。
Mikan|みかん|A mandarin orange. A citrus name for the ginger cat.|蜜柑。橘貓的毛色像熟透的果皮。|果物のみかん。熟した皮の色に似た茶トラの名前。
Yuki|雪|Snow. Here the name refers to Yuki’s white fur.|雪。這裏取白雪之意，配襯一身白毛。|降り積もる雪のように真っ白な毛並みから。
Mii|ミイ|A nickname that echoes a kitten’s tiny mew. The Japanese word for a calico cat is mike-neko (三毛猫).|暱稱來自小貓細細的叫聲。三色貓的日文是三毛猫（mike-neko）。|子猫の「ミー」という鳴き声から付けた愛称。毛色は三毛。
Gin|銀|Silver. Gin’s warm grey coat and charcoal stripes catch the light like brushed silver. A grey tabby is called saba-tora (サバトラ).|銀。Gin 的暖灰毛色和炭黑條紋在光下泛着銀光。灰虎斑貓的日文是「サバトラ」。|温かみのある銀灰色の毛並みと黒い縞模様から付けた名前。灰色の地に黒い縞がある猫はサバトラと呼ばれる。
Hachi|八|Eight. The tuxedo cat’s facial markings suggest the two strokes of 八, a pattern called hachiware (ハチワレ).|八。黑白貓額頭的分色像「八」字，日文叫 hachiware（ハチワレ）。|数字の八。額の毛色が八の字に分かれる「ハチワレ」にちなんだ名前。
#Spirits and boundaries|妖怪與結界|妖怪と結界
Kekkai|結界|A boundary marking off a special or protected space. In this story it bends each path into a loop.|劃分特殊或受保護空間的界線。故事裏，結界令道路首尾相接。|特別な場所を区切る境界。この物語では道の先と始まりをつないでしまう。
Neko Kekkai|猫結界|The game’s title pairs “cat” with “spiritual boundary”. The looping spell is part of this story.|遊戲名把「貓」和「結界」合在一起。循環的法術是故事設定。|「猫」と「結界」を合わせたゲームの題名。道が繰り返すのは物語独自の設定。
Yōkai|妖怪|A broad name for strange beings and uncanny happenings in Japanese folklore.|日本民間故事中，神奇生物與怪異現象的統稱。|民間伝承に登場する不思議な存在や怪異の総称。
Kasa-obake|傘おばけ|An umbrella come to life. Kasa means umbrella and obake is a supernatural apparition.|化成妖怪的傘。Kasa 是傘，obake 是鬼怪。|傘が化けたおばけ。一本足で跳ねる姿がよく描かれる。
Rokurokubi|ろくろ首|A figure who looks human until their neck stretches to an impossible length. Kubi means neck.|外貌如常人，脖子卻能伸得極長的妖怪。Kubi 是頸。|普段は人の姿で、夜になると首が長く伸びると伝わる妖怪。
Kitsune|狐|Fox. In folktales, some foxes take human form or play tricks on travellers.|狐狸。傳說裏有些狐狸會化成人形，捉弄旅人。|動物のキツネ。昔話では人に化けたり旅人を惑わせたりする。
Noppera-bō|のっぺらぼう|A figure with a smooth, blank face where you expect eyes, nose and mouth.|無臉妖怪。臉上一片平滑，沒有眼、鼻和嘴。|目も鼻も口もなく、顔がつるりとした妖怪。
Tengu|天狗|A mountain being often pictured with wings and either a long nose or a bird’s beak.|山中的神秘存在，常有雙翼、長鼻或鳥喙。|山にすむとされ、翼と長い鼻、または鳥のくちばしを持つ姿で描かれる。
Komainu|狛犬|Paired guardian figures at shrine entrances. Komainu no rei (狛犬の霊) is the guardian spirit imagined for this game.|神社入口常見的成對守護像。「狛犬の霊」是遊戲虛構的守護靈。|神社の入口などを守る一対の像。「狛犬の霊」はこの物語のために生まれた守り手。
#Around town|街道與旅館|町と宿
Machi|町|A town or neighbourhood. The first loop winds through a shopping street.|城鎮或街區。第一個循環發生在商店街。|人が暮らす町や地区。最初の舞台は町の商店街。
Shōtengai no ame|商店街の雨|Rain on the shopping street. A shōtengai is a street lined with local shops.|商店街的雨。Shōtengai 是小店林立的街道。|店が軒を連ねる商店街に降る雨。最初の道の風景。
Kyōto|京都|A former capital of Japan. Its name means “capital city”.|日本古都，名字有首都之意。|かつて都が置かれた町。京も都も「みやこ」を表す。
Salaryman|サラリーマン|A Japanese expression for a salaried company employee, usually a male office worker.|日本常用的外來語，多指受薪的男性公司職員。|会社から給料を受け取って働く人、特に男性会社員を指す和製英語。
Shūden hōmu|終電ホーム|The platform for the last train of the night. Shūden means the final train of the day.|尾班車的月台。Shūden 是當日最後一班列車。|その日最後の電車を待つ駅のホーム。
Onsen|温泉|A natural hot spring or a place to bathe in its water. An onsen-yado (温泉宿) is a hot-spring inn.|天然溫泉，也可指泡湯的地方。温泉宿是溫泉旅館。|地中から湧く温泉やその入浴施設。温泉宿は温泉に入れる宿。
Ryokan|旅館|A Japanese-style inn, often with tatami rooms and bedding laid out at night.|日式旅館，常有榻榻米客房，晚上會鋪好被褥。|畳の部屋や布団など、和風のしつらえで客を迎える宿。
Yukata|浴衣|A light, informal robe worn after bathing or at summer festivals.|輕便的日式單衣，常在泡湯後或夏祭時穿。|湯上がりや夏祭りに着る、裏地のない気軽な和服。
Geta|下駄|Wooden sandals with a fabric thong and often raised supports underneath.|以布帶固定的木屐，底部常有突起的屐齒。|木の台に鼻緒をすげた履物。底に歯が付くものが多い。
Tatami|畳|Floor mats traditionally covered with woven rushes.|傳統以燈心草編織表面的地墊，即榻榻米。|い草などで編んだ表を張り、和室の床に敷くもの。
Shōji|障子|A sliding lattice screen covered with translucent paper that softens daylight.|木格上糊了透光紙的拉門，能柔化日光。|格子に紙などを張り、光を柔らかく通す引き戸。
Futon|布団|Japanese bedding. The lower mattress can be folded away to free up the room by day.|日式被褥。白天可以把床墊摺起收好，騰出房間。|敷布団や掛け布団などの寝具。畳んでしまえば昼間は部屋を広く使える。
#Festival and food|祭典與美食|祭りと食べ物
Matsuri|祭り|A festival, often a community celebration connected with a shrine. Matsuri no yoru (祭りの夜) means festival night.|祭典，常是與神社有關的社區慶典。「祭りの夜」是祭典之夜。|地域の人々が集まる祭礼。神社にゆかりのあるものも多い。「祭りの夜」はその晩。
Kingyo-sukui|金魚すくい|A festival game of scooping goldfish into a bowl. This stall uses paper fish.|祭典攤位的撈金魚遊戲。這個攤位用的是紙魚。|金魚をすくって器に移す縁日遊び。この店では紙の金魚を使う。
Poi|ポイ|The little paper scoop used for goldfish. Move gently so the wet paper holds.|撈金魚的小紙網。動作要輕，濕紙才不會破。|金魚すくいの紙のすくい網。ぬれた紙を破らないよう、そっと動かす。
Taiko|太鼓|A drum. At festivals, its beat can guide a procession or dance.|鼓。祭典中鼓聲可為巡遊或舞蹈打拍子。|打って音を出す楽器。祭りでは行列や踊りの拍子を取る。
Takoyaki|たこ焼き|Round savoury batter bites cooked with pieces of octopus.|用麵糊包着章魚粒烤成的小丸子。|生地にタコの切り身を入れ、丸く焼いた食べ物。
Taiyaki|たい焼き|A fish-shaped cake, often filled with sweet red bean paste. The fish is the shape.|鯛魚形的糕點，常包紅豆餡。名字來自外形。|鯛の形に焼いた菓子。中にはあんこなどが入る。
Daikon|大根|A long white radish, often simmered, grated or pickled.|白蘿蔔，常用來燉煮、磨成泥或醃漬。|白く長い根菜。煮物や大根おろし、漬物などに使う。
Bentō|弁当|A packed meal in a box, handy for a train journey.|放在盒裏、方便攜帶的便當，適合旅途享用。|持ち歩けるように箱などに詰めた食事。列車の旅のお供にも。
Sake|酒|In Japanese, sake can mean alcohol generally. The flask at the inn holds Japanese rice wine, or nihonshu.|日語的「酒」泛指酒類。旅館酒壺裏裝的是米釀的日本酒。|酒類全般を指す言葉。宿の徳利に入っているのは米から造った日本酒。
#Shrines and keepsakes|神社與紀念品|神社と記念品
Shintō|神道|Japanese religious traditions centred on kami, sacred presences honoured at shrines.|日本的宗教傳統，以敬奉神靈為中心，神社是祭祀場所。|神々を祭り、自然や暮らしの中で祈りを捧げる日本の信仰。
Kami|神|A deity or sacred presence, sometimes associated with a particular mountain, tree or place.|神祇或神聖的存在，有時與特定山林、樹木或地方相連。|山や木、土地などにゆかりを持つこともある、信仰の対象。
Jinja / Yashiro|神社・社|A shrine where kami are honoured. Yashiro no uraniwa (社の裏庭) means the garden behind the shrine.|供奉神明的場所。「社の裏庭」就是神社後院。|神々を祭る場所。「社の裏庭」はお社の裏にある庭。
Torii|鳥居|A gate marking the approach to sacred ground. Yama no torii (山の鳥居) means mountain torii.|標示通往神聖範圍的門。「山の鳥居」就是山上的鳥居。|神域への入口を示す門。「山の鳥居」は山道に立つ鳥居。
Miko|巫女|A shrine attendant who assists with ceremonies and other duties, often in white and red.|協助神社儀式與日常事務的人員，常穿白衣紅袴。|祭りや社務を手伝う人。白衣に緋袴の姿がよく知られる。
Omamori|お守り|A protective charm from a shrine or temple, often carried in a small brocade pouch.|神社或寺院的護身符，常裝在小錦囊裏隨身攜帶。|神社や寺で授かり、身につけて加護を願うもの。小さな袋に入ったものも多い。
Omikuji|おみくじ|A written fortune drawn at a shrine or temple. You may see them tied to designated racks.|神社或寺院抽到的籤文，有些人會把籤紙綁在指定的架上。|神社や寺で引く、運勢や助言が書かれたくじ。専用の場所に結ぶこともある。
Ema|絵馬|A wooden plaque for a wish or a message of thanks, usually hung on a rack.|寫上願望或謝意的小木牌，通常掛在繪馬架上。|願い事や感謝を書いて奉納する木の札。絵馬掛けに掛ける。
Shimenawa|注連縄|A sacred rope marking a special place or object, sometimes wrapped around a tree.|標示神聖場所或物件的繩索，有時會繫在神木上。|神聖な場所や物を示す縄。御神木に張られることもある。
Shide|紙垂|Folded zigzag paper streamers often hung from a sacred rope.|折成鋸齒形的紙條，常掛在注連繩上。|独特の形に折り、しめ縄などに下げる紙。
Chōzuya|手水舎|A place to rinse your hands and mouth before approaching a shrine.|參拜前洗手漱口的地方。|参拝の前に手を洗い、口をすすいで清める場所。
Ame no musubi|雨の結び|“Rain knot”, the game’s poetic name for the ribbon from the rainy street.|「雨之結」，遊戲為雨中商店街的絲帶取的名字。|雨の商店街でもらうリボンに付けた、この物語の呼び名。
Tenugui|手拭い|A thin cotton hand towel. The cat wears one folded on its head at the inn.|薄棉手巾。貓咪在旅館把它摺好頂在頭上。|薄い木綿の手拭き。宿では猫が畳んで頭にのせる。
Hachimaki|鉢巻|A cloth headband tied around the forehead, often seen at festivals.|綁在額頭上的布頭巾，祭典中常見。|額に巻いて結ぶ細長い布。祭りでもおなじみ。
Ekichōbō|駅長帽|The stationmaster’s peaked cap, here made small enough for two pointed ears.|站長的有簷制服帽，遊戲裏是給貓耳朵戴的小尺寸。|駅長のかぶるつば付きの帽子。ここでは猫の耳に合わせた小さなもの。
Suzu|鈴|A small jingling bell, like the one carried up the mountain.|輕輕搖動便會響的小鈴，像登山時帶上的那一個。|振ると澄んだ音がする小さな鈴。山道でもらえる記念品。
#Words on screen|畫面上的日語|画面の言葉
Shūshū|蒐集|An old-fashioned spelling of 収集, meaning to collect. Here you can revisit your photos, yōkai records and endings.|「収集」的古雅寫法，意指搜集。這裏可以重溫貓咪照片、妖怪記錄和結局。|「収集」の古風な書き方。写真や妖怪の記録、物語の結末を集めて見返す場所。
Shashin / Shashinchō|写真・写真帖|A photograph and a photo album. Neko shashin means cat photos.|照片和相簿。Neko shashin 就是貓咪照片。|写真と、それをまとめるアルバム。猫写真は猫の日常を写したもの。
Ishō|衣装|An outfit. The single character 衣 marks the closet shortcut.|衣裝。「衣」是衣櫃的快捷鍵。|身に着けるもの。「衣」は着替え画面への近道。
Shiraberu|調べる|To examine something closely, as when you tap a curious object.|仔細調查，例如點按一件可疑物品。|気になる物をよく見て確かめること。
Chiisana monogatari|小さな物語|A little story. This heading introduces someone’s side quest.|小故事。這個標題表示人物的支線任務。|短い物語。道で出会う人の頼み事に付く見出し。
Omoide|思い出|A memory, like the moment captured at the end of a level.|回憶，例如每關結束時照片留下的一刻。|心に残る出来事。各章の最後に写真に残るひとこま。
Muttsu no kioku|六つの記憶|Six memories. Each optional conversation adds a piece of the hidden story.|六段記憶。額外對話會補上隱藏故事的片段。|六つの思い出。寄り道の会話で隠された物語が少しずつ分かる。
Ketsumatsu|結末|How a story ends. The collection records the endings you have found.|故事的結局。收藏頁會記下你達成的結局。|物語の終わり。出会った結末はコレクションに残る。
Tadaima|ただいま|“I’m home!” A familiar greeting when returning home.|「我回來了！」回家時常說的招呼。|家に帰ったときの挨拶。
In / Fū|印・封|A stamp and a seal. These mark a recorded ending and one still sealed away.|印記和封印，分別表示已取得和仍未解鎖的結局。|印は記録済みの結末、封はまだ開かれていない結末の目印。
Mi / Mu|未・無|未 means “not yet”, for an undiscovered photo. 無 means “none”, for no accessory.|「未」指尚未取得的照片，「無」指沒有佩戴飾物。|「未」は未入手の写真、「無」は飾りを付けていない状態。
Bashi!|バシッ！|The sharp smack of a well-placed paw.|貓掌拍下去的清脆一聲「啪！」|猫の手が勢いよく当たった音。
Ita!|いたっ！|“Ouch!” A short cry when a slap lands.|「痛！」挨了一掌時的叫聲。|一発もらって思わず出る「痛い！」の短い言い方。`.split('\n').map(row=>row.split('|'));
function normalTerm(s){
 return s.toLowerCase().normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s・！!\-\/]/g,'').replaceAll('onamori','omamori').replaceAll('matsuti','matsuri')
}
function glossaryRows(query=''){
 const search=normalTerm(query);
 let title='',html='',count=0;
 for(const row of vocabulary){
  const [name,jp,...definitions]=row;
  if(name.startsWith('#')){title=tr15(name.slice(1),jp,definitions[0]);continue}
  if(search&&!row.some(v=>normalTerm(v).includes(search)))continue;
  if(title){html+='<h3>'+title+'</h3>';title=''}
  html+='<article><b>'+name+'</b> <span lang="ja">'+jp+'</span><p>'+tr15(...definitions)+'</p></article>';
  count++
 }
 return {count,html:html||'<p>'+tr15('No matching terms. Try a shorter spelling.','找不到詞語，試試輸入較短的字詞。','該当する言葉がありません。短い語で検索してください。')+'</p>'}
}

function openAlbum(from='menu'){albumReturn=from;albumCoat=coat;albumTab='photos';albumLevel=0;showAlbum()}
function showAlbum(){setMode('album');
 let tabs='<div class="album-tabs">'+[['photos',T('写真 Photos')],['spirits',T('妖怪 Yokai')],['endings',T('結末 Endings')],['glossary',glossaryTitle()]].map(([id,label])=>'<button class="album-tab '+(albumTab===id?'active':'')+'" data-tab="'+id+'">'+label+'</button>').join('')+'</div>';
 let body='';
 if(albumTab==='photos'){
  body='<div class="album-levels">'+LEVELS.map((l,i)=>'<button data-level="'+i+'" class="'+(i===albumLevel?'active':'')+'">'+(i+1)+'</button>').join('')+'</div><div class="album-sub"><b>'+LEVELS[albumLevel].place+'</b><span>'+collection.photos.filter(v=>Math.floor(v/10)===albumLevel).length+'/10</span></div><div class="album-grid">'+EXTRAS[albumLevel].photos.map((ph,v)=>{let unlocked=collection.photos.includes(albumLevel*10+v);return '<button class="album-photo '+(unlocked?'unlocked':'locked')+'" data-photo="'+v+'" '+(unlocked?'':'disabled')+'>'+(unlocked?'<img src="'+makePostcard(albumLevel,albumCoat,'won',v)+'" alt="'+ph[0]+'">':'<div class="locked-photo"><span>封</span><small>'+String(v+1).padStart(2,'0')+'</small></div>')+'<b>'+(unlocked?ph[0]:T('Unknown memory'))+'</b><small>'+(unlocked?T('Tap to view'):PHOTO_HINTS[v])+'</small></button>'}).join('')+'</div>'
 }else if(albumTab==='spirits')body='<div class="bio-list">'+LEVELS.map((l,i)=>{let found=collection.spirits.includes(i);return '<article class="bio-card">'+(found?'<img src="assets/'+l.enemy+'.webp" alt="'+l.yokai+'"><div><h3>'+l.yokai+(locale==='en'?' · '+l.yjp:'')+'</h3><p>'+EXTRAS[i].bio+'</p><p class="small">'+l.place+' · '+l.duel.moves.length+T(' combat patterns</p></div>'):T('<div class="locked-spirit">封</div><div><h3>Unknown spirit ')+(i+1)+T('</h3><p>Find its disguise in ')+l.place+'.</p></div>')+'</article>'}).join('')+'</div>';
 else if(albumTab==='endings')body='<div class="ending-list">'+ENDINGS.map(e=>'<article class="ending-card '+(collection.endings.includes(e.id)?'unlocked':'locked')+'"><div class="ending-seal">'+(collection.endings.includes(e.id)?'印':'封')+'</div><div><h3>'+(collection.endings.includes(e.id)?e.name:T('Unknown ending'))+'</h3><p>'+e.desc+'</p></div></article>').join('')+T('</div><div class="kicker" style="margin-top:14px">六つの記憶 · Hidden story</div><div class="fragment-list">')+EXTRAS.map((e,i)=>'<p>'+ (collection.stories.includes(i)?'✓ '+e.quest.fragment:T('・ Hear the optional story in loop ')+(i+1))+'</p>').join('')+'</div>';
 const words=albumTab==='glossary',rows=words?glossaryRows():null;
 const prompt=tr15('Search Japanese or romanised terms','搜尋日文、中文或羅馬字','日本語・ローマ字で検索');
 ui.innerHTML='<div class="cover collection-cover"><section class="panel collection-panel"><div class="album-head"><div><div class="kicker">猫結界</div><h2 class="title">'+(words?glossaryTitle():collectionTitle())+'</h2></div><div class="album-count">'+(words?'<small id="word-count" aria-live="polite">'+rows.count+'</small>':collection.photos.length+'<small>/ 60</small>')+'</div></div>'+tabs+(words?'<input id="term-search" type="search" autocomplete="off" spellcheck="false" aria-label="'+prompt+'" placeholder="'+prompt+'"><div class="album-scroll lexicon" id="terms">'+rows.html:'<div class="album-scroll">'+body)+'</div>'+btn('album-back',T('Back'),'primary')+'</section></div>';
 if(words)$('term-search').oninput=e=>{
  const result=glossaryRows(e.target.value);
  $('terms').innerHTML=result.html;$('terms').scrollTop=0;$('word-count').textContent=result.count
 };

 ui.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{albumTab=b.dataset.tab;showAlbum()});ui.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{albumLevel=+b.dataset.level;showAlbum()});ui.querySelectorAll('[data-photo-coat]').forEach(b=>b.onclick=()=>{albumCoat=+b.dataset.photoCoat;showAlbum()});ui.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>showPhoto(+b.dataset.photo));bind('album-back',()=>albumReturn==='final'?finalScreen(true):menu())
}
function showPhoto(v){let ph=EXTRAS[albumLevel].photos[v];if(!collection.photos.includes(albumLevel*10+v))return;let html='<div class="cover" id="photo-modal"><section class="panel"><div class="kicker">写真 '+(albumLevel+1)+' · '+String(v+1).padStart(2,'0')+'</div><h2 class="title">'+ph[0]+'</h2><div class="postcard album-full"><img src="'+makePostcard(albumLevel,albumCoat,'won',v)+'" alt="'+ph[0]+'"></div><p class="copy">'+ph[1]+'</p>'+btn('photo-back',T('Back to album'),'primary')+'</section></div>';document.getElementById('photo-modal')?.remove();ui.insertAdjacentHTML('beforeend',html);ui.querySelectorAll('[data-view-coat]').forEach(b=>b.onclick=()=>{albumCoat=+b.dataset.viewCoat;showPhoto(v)});bind('photo-back',()=>{document.getElementById('photo-modal')?.remove();showAlbum()})}
// Projection and scene composition. Screen-space sprites sit on a continuous circular route;
// perspective scaling and occlusion follow their distance from the moving camera.
function cover(g,im,x,y,w,h,zoom=1,ax=.5,ay=.5){if(!ready(im))return;let s=Math.max(w/im.naturalWidth,h/im.naturalHeight)*zoom,iw=im.naturalWidth*s,ih=im.naturalHeight*s;g.drawImage(im,x-(iw-w)*ax,y-(ih-h)*ay,iw,ih)}
function sprite(g,im,x,y,h,flip=false,sx=1,sy=1,rot=0){if(!ready(im))return {x:x-h*.3,y:y-h,w:h*.6,h};let w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(x,y);g.rotate(rot);g.scale((flip?-1:1)*sx,sy);g.drawImage(im,-w/2,-h,w,h);g.restore();return{x:x-w*sx/2,y:y-h*sy,w:w*sx,h:h*sy}}
let shadowTexture=null;
function shadow(x,y,w,h,alpha=.32){if(!shadowTexture){shadowTexture=document.createElement('canvas');shadowTexture.width=64;shadowTexture.height=64;let g=shadowTexture.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'#000');grad.addColorStop(.55,'#0009');grad.addColorStop(1,'#0000');g.fillStyle=grad;g.fillRect(0,0,64,64)}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(shadowTexture,x-w,y-h,w*2,h*2);ctx.restore()}
function drawFallbackCat(g,x,y,h,color){g.save();g.translate(x,y);g.fillStyle=color;g.beginPath();g.ellipse(0,-h*.35,h*.28,h*.35,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(0,-h*.72,h*.24,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-h*.21,-h*.75);g.lineTo(-h*.19,-h);g.lineTo(-h*.03,-h*.83);g.moveTo(h*.21,-h*.75);g.lineTo(h*.19,-h);g.lineTo(h*.03,-h*.83);g.fill();g.restore()}
function backdrop(i,t,zoom=1){ctx.fillStyle=['#233b3a','#503d2a','#57412f','#253537','#1e3c2d','#203830'][i];ctx.fillRect(0,0,W,H);let bg=imgs['bg'+i];if(ready(bg)){ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();cover(ctx,bg,0,0,W,H,zoom,.5,.50);ctx.restore()}else{let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#142a2f');g.addColorStop(.5,'#52695e');g.addColorStop(1,'#132a28');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
function worldWeather(i,t){ctx.save();if(i===0){ctx.strokeStyle='#d4ecdf36';ctx.lineWidth=.75;for(let k=0;k<32;k++){let x=mod(k*79.23,W),y=mod(k*132.41+t*(150+k%5*40),H);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+17);ctx.stroke()}}else if(i===1||i===4||i===5){for(let k=0;k<3;k++){let y=H*(.46+k*.09)+Math.sin(t*.28+k)*15,x=mod(k*143+t*9,W+180)-90;let g=ctx.createRadialGradient(x,y,0,x,y,W*.42);g.addColorStop(0,'#c0ded41a');g.addColorStop(1,'#c0ded400');ctx.fillStyle=g;ctx.fillRect(0,y-W*.42,W,W*.84)}}else if(i===2||i===3){for(let k=0;k<12;k++){let x=mod(k*97+t*6,W),y=mod(k*75-t*5,H);ctx.fillStyle='rgba(255,204,132,'+(.14+.14*Math.sin(t+k))+')';ctx.beginPath();ctx.arc(x,y,1.4,0,7);ctx.fill()}}ctx.restore()}
// Metres along the loop are shared by the camera, ground, buildings and actors.
const floorTiles=new Map();
function floorTile(i){
 if(floorTiles.has(i))return floorTiles.get(i);
 let im=imgs['floor'+i];if(!ready(im))return null;
 let cv=document.createElement('canvas'),tile=224;cv.width=tile*4;cv.height=tile*3;let g=cv.getContext('2d');
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){g.save();g.translate((c+c%2)*tile,(r+r%2)*tile);g.scale(c%2?-1:1,r%2?-1:1);if(i===3)g.drawImage(im,0,im.naturalHeight*.14,im.naturalWidth,im.naturalHeight*.86,0,0,tile,tile);else g.drawImage(im,0,0,tile,tile);g.restore()}
 floorTiles.set(i,cv);return cv
}
function projectWorld(x,z,height=0,g){return {x:W*.5+g.f*(x-g.eye)/z,y:g.horizon+g.f*(g.cam-height)/z}}
function geometry(i){
 let sc=LEVELS[i].scene;
 return {...sc,width:[2.48,1.64,2.35,2.55,2.18,2.55][i],wall:[6,3.3,3.9,3.8,6.8,5.2][i],facade:[6,4,4,6,8,6][i],floor:[4,3,4,4,3,4][i],
 f:Math.max(W*.98,H*.44),cam:2.08,eye:(i===3?.045:.095)*Math.sin(cameraTravel*Math.PI/8),horizon:H*[.393,.426,.43,.433,.36,.414][i]+Math.sin(gait*Math.PI*2)*walk*1.25}
}
// The deck hides the near ends of sleepers. Project the track in metres
// below the deck and clip its entire surface to the sightline over the lip.
const platformEdge=1.76;
function railway(g){
 const edge=platformEdge,far=49,bedY=-1.36,sleeperY=-1.24,railY=-1.08;
 const first=edge+1.22,last=first+1.067,outer=last+.65;
 function strip(l,r,z0,z1,h,color){
  let pts=[projectWorld(l,z0,h,g),projectWorld(r,z0,h,g),projectWorld(r,z1,h,g),projectWorld(l,z1,h,g)];
  ctx.fillStyle=color;ctx.beginPath();for(let p of pts)ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill()
 }
 const a=projectWorld(edge,far,0,g),rightY=(x,h)=>g.horizon+(g.cam-h)*W*.5/(x-g.eye);
 const bottom=rightY(edge,0),depth=g.cam-bedY;
 ctx.save();ctx.beginPath();ctx.moveTo(W/2,g.horizon);ctx.lineTo(W,bottom);ctx.lineTo(W,rightY(outer,bedY));ctx.clip();
 let bed=ctx.createLinearGradient(0,a.y,0,bottom);
 bed.addColorStop(0,'#695957');bed.addColorStop(1,'#292322');
 ctx.fillStyle=bed;ctx.fillRect(0,g.horizon,W,bottom-g.horizon);
 const gravel=floorTile(0);
 if(gravel){
  ctx.globalAlpha=.52;
  for(let y=Math.floor(a.y)+5;y<bottom;y+=2){
   let z=g.f*depth/(y-g.horizon),near=g.f*depth/(y+2-g.horizon);
   ctx.drawImage(gravel,0,mod(-(cameraTravel+z)/3,2)*224,380,Math.min(220,Math.max(1,(z-near)*224/3)),W/2-g.eye*g.f/z,y,5.09*g.f/z,2.2)
  }
  ctx.globalAlpha=1
 }
 const start=g.f*(edge-g.eye)/(W/2);
 for(let j=0;j<64;j++){
  let z=1+mod(j*.75-cameraTravel,48);
  if(z<start)continue;
  strip(first-.52,last+.44,z-.09,z+.28,bedY,'#191618');
  strip(first-.52,last+.44,z,z+.24,sleeperY,'#594641');
  strip(first-.52,last+.44,z+.19,z+.22,sleeperY,'#907364');
  for(let r of [first,last])strip(r-.17,r+.17,z+.03,z+.21,sleeperY,'#2c2423');
 }
 for(let r of [first,last]){
  strip(r-.09,r+.09,1,far,sleeperY,'#21191a');
  strip(r-.04,r+.055,1,far,railY-.06,'#984d2a');
  strip(r-.035,r+.045,1,far,railY,'#c5aca1');strip(r-.03,r,1,far,railY,'#ffdec1')
 }
 // The overhanging coping casts a shadow into the cutting.
 for(let k=0;k<7;k++)strip(edge,edge+1.22+.062*k,1,far,bedY,'#100d152c');
 ctx.restore();
 strip(edge-.21,edge,1,far,0,'#968878');strip(edge-.035,edge,1,far,0,'#f1d5af');
 strip(edge-.59,edge-.32,1,far,0,'#ca922b');
 for(let j=0;j<80;j++){
  let z=1+mod(j*.6-cameraTravel,48);
  strip(edge-.61,edge,z,z+.022,0,'#473430aa');
  for(let k=0;k<3;k++)strip(edge-.56+k*.08,edge-.52+k*.08,z+.06,z+.56,0,'#ffdc745e')
 }
}
function renderRolling(i,t,g){
 if(i===3&&ready(imgs.dusk)){
  let im=imgs.dusk,h=Math.max(H,W*.5/.433*im.naturalHeight/im.naturalWidth),w=h*im.naturalWidth/im.naturalHeight;
  ctx.drawImage(im,W/2-.433*w,g.horizon-.52*h,w,h)
 }else backdrop(i,t,1.012);
 let {horizon:Y,f,cam,width:w,wall:wh}=g,mid=W/2,ground=floorTile(i),wall=imgs['wall'+i],far=34;
 // Inverse perspective mapping. The top edge of every strip is farther away.
 if(ground){
 if(i===3){
  ctx.save();ctx.beginPath();ctx.moveTo(0,Y);ctx.lineTo(mid,Y);
  ctx.lineTo(mid+(H-Y)*(platformEdge-g.eye)/cam+1,H);ctx.lineTo(0,H);ctx.clip()
 }
 for(let y=Math.floor(Y+f*cam/far);y<H;y+=2){
 let z=f*cam/(y-Y),near=f*cam/(y+2-Y),span=Math.min(W*z/f,2*w+.08),sw=224*span/g.floor,dx=span*f/z;
 ctx.globalAlpha=clamp((far-z)/18,0,1);
 ctx.drawImage(ground,336-sw/2+(dx>=W?g.eye*224/g.floor:0),mod(-(cameraTravel+z)/g.floor,2)*224,sw,clamp((z-near)*224/g.floor,.7,220),mid-dx/2-(dx<W?g.eye*f/z:0),y,dx,2.32)
 }
 ctx.globalAlpha=1;if(i===3)ctx.restore()
 }
 if(ready(wall))for(let side of i===3?[-1]:[-1,1]){
 let dist=w-side*g.eye;
 for(let q=Math.floor(f*dist/far);q<mid+2;q+=2){
 let z=f*dist/(q+1),x=mid+(side===1?q:-q-2),top=Y+(cam-wh)*f/z,bot=Y+cam*f/z;
 let u=mod((cameraTravel+z)/g.facade+(side===1?.47:0),2),sx=1-Math.abs(1-u),du=Math.min(.15,2*z/(q+1)/g.facade);
 ctx.globalAlpha=clamp((far-z)/17,0,1);
 ctx.drawImage(wall,clamp(sx-du/2,0,1-du)*384,0,Math.max(1,du*384),384,x,top,2.32,bot-top+1.5);
 }
 ctx.globalAlpha=1
 }
 // A contact strip at each kerb. The two edges recede to the same horizon.
 for(let side of i===3?[-1]:[-1,1]){
 let a=projectWorld(side*w,far,0,g),b=projectWorld(side*w,1,0,g),c=projectWorld(side*(w-.28),1,0,g);
 ctx.fillStyle='#08091166';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.fill()
 }
 if(i===3)railway(g);
 const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#0a101a9c');shade.addColorStop(.4,'#08122210');shade.addColorStop(1,'#070f1a54');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
}
function architecture(i,z,g){
 let s=g.f/z,w=g.width*(i===4?.88:.985),a=projectWorld(-w,z,0,g),b=projectWorld(w,z,0,g);
 ctx.save();ctx.globalAlpha=clamp((29-z)/13,0,.96);
 function beam(x,y,width,height,color){ctx.fillStyle=color;ctx.fillRect(x,a.y-y*s,width*s,height*s)}
 if(i===4||i===1||i===3){
 let h=i===4?3.85:3.16;
 for(let x of i===3?[a.x]:[a.x,b.x]){
 beam(x-s*.09,h,.18,h,i===4?'#8c2c19':i===1?'#382016':'#41413b');
 beam(x-s*.09,h,.05,h,'#130e1266');beam(x-s*.12,.45,.24,.45,'#222125')
 }
 beam(a.x-s*.26,h,i===3?w+.61:2*w+.52,.19,i===4?'#af391d':'#251a14');
 beam(a.x-s*.3,h+.08,i===3?w+.69:2*w+.6,.1,'#151518')
 if(i===3)beam(a.x+.32*s,h-.2,1.2,.04,'#f1d9b2');
 if(i===4)beam(a.x-s*.15,h-.46,2*w+.3,.12,'#882516')
 }
 if(i===2){
 ctx.strokeStyle='#1e1615';ctx.lineWidth=Math.max(1,.016*s);ctx.beginPath();
 for(let k=0;k<=16;k++){let u=k/16;ctx.lineTo(a.x+u*(b.x-a.x),a.y-s*(3.58-.46*Math.sin(u*Math.PI)))}ctx.stroke();
 for(let k=1;k<10;k++){let u=k/10,x=a.x+u*(b.x-a.x),y=a.y-s*(3.46-.46*Math.sin(u*Math.PI));
 let light=ctx.createRadialGradient(x,y,0,x,y,.22*s);light.addColorStop(0,'#fff3af');light.addColorStop(.48,'#f04b1e');light.addColorStop(.55,'#ff590540');light.addColorStop(1,'#ff520000');ctx.fillStyle=light;ctx.fillRect(x-.22*s,y-.22*s,.44*s,.44*s)}
 }
 ctx.restore()
}
const litSprites=new WeakMap();
function lit(im,i){
 let out=litSprites.get(im);if(out)return out;
 out=document.createElement('canvas');out.width=im.naturalWidth;out.height=im.naturalHeight;let c=out.getContext('2d');
 c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';
 let grad=c.createLinearGradient(0,0,0,out.height);grad.addColorStop(0,['#9fb9d219','#ffab492c','#ff742430','#ffbc7622','#94aa8015','#768ce330'][i]);grad.addColorStop(1,['#07152864','#32120564','#230b226e','#15182a58','#0718126f','#04142a80'][i]);c.fillStyle=grad;c.fillRect(0,0,out.width,out.height);
 out.complete=true;out.naturalWidth=out.width;out.naturalHeight=out.height;litSprites.set(im,out);return out
}
function drawAnomaly(a,x,y,h,t,pulse){
 if(!pulse||!a.anomaly)return;let type=a.anomaly.type;ctx.save();
 if(type==='rain'){ctx.strokeStyle='#d8f2f3a3';ctx.lineWidth=Math.max(.7,h*.007);for(let k=0;k<4;k++){let r=mod(t*1.25+k*.23,1);let dx=Math.sin(k*2.7)*h*.18,yy=y-h*(.48+r*.39);ctx.beginPath();ctx.moveTo(x+dx,yy);ctx.lineTo(x+dx+1,yy-4-h*.013);ctx.stroke()}}
 if(type==='tail'){ctx.strokeStyle='#9c754d58';ctx.lineWidth=Math.max(1,h*.025);for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x,y-h*.08);ctx.quadraticCurveTo(x-h*(.19+k*.055),y-h*(.12+k*.045),x-h*(.25+k*.08),y-h*(.22+k*.035));ctx.stroke()}}
 if(type==='face'){ctx.fillStyle='#c3cfcb45';ctx.beginPath();ctx.ellipse(x+h*.035,y-h*.85,h*.044,h*.061,0,0,7);ctx.fill()}
 if(type==='reverse'||type==='paws'){ctx.fillStyle='#171b176e';for(let k=0;k<4;k++){let xx=x+(k%2?1:-1)*h*.045,yy=y+5+k*h*.042;ctx.beginPath();ctx.ellipse(xx,yy,h*.029,h*.017,0,0,7);ctx.fill();if(type==='paws'){for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(xx+(j-1)*h*.025,yy-h*.029,h*.01,0,7);ctx.fill()}}}}
 ctx.restore()
}
function drawBooth(z,g){
 const p=projectWorld(-1.32,z,0,g),h=g.f*1.92/z;
 const x=p.x-h*.5,y=p.y-h;
 if(x+h<0||y>H)return;
 ctx.save();ctx.globalAlpha=smooth((30-z)/15);
 shadow(p.x,p.y,h*.62,h*.06,.69);
 ctx.drawImage(lit(imgs.booth,2),x,y,h,h);
 function part(id,u,v,w,b){
  if(z>=18)return;
  const l=x+h*u,t=y+h*v;
  hitboxes.push({id,z,x:l,y:t,w:w*h,h:b*h});
  if(questFocus(id)&&z<11){
   ctx.fillStyle='#ffd380';ctx.font='bold 13px serif';ctx.textAlign='center';
   ctx.fillText('◆',l+w*h/2,t+9)
  }
 }
 if(!quest.taken.includes(14)){
  ctx.fillStyle='#271714';ctx.fillRect(x+.397*h,y+.398*h,.012*h,.05*h);
  sprite(ctx,imgs['prop3-6'],x+.404*h,y+.562*h,h*.133);
  part(14,.24,.37,.32,.21)
 }
 part(12,.745,.44,.255,.25);
 part(7,.22,.58,.525,.37);
 const vendor=imgs['npc3-3'];
 if(ready(vendor)){
  let vx=x+1.04*h;
  shadow(vx,p.y,h*.14,h*.027,.67);
  sprite(ctx,lit(vendor,2),vx,p.y,h*.875);
  part(3,.9,.08,.32,.92);
  if(z<(questFocus(3)?11:8)){
   ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillStyle='#100e13db';
   ctx.fillRect(vx-h*.27,y-.02*h, h*.54,15);
   ctx.fillStyle=questFocus(3)?'#ffce74':'#f4dfc4';
   ctx.fillText(L().actors[3].name,vx,y-.02*h+11,h*.53)
  }
 }
 ctx.restore()
}

let streetTime=0;function drawWalk(t){
 t=streetTime;
 let i=index,g=geometry(i);renderRolling(i,t,g);hitboxes=[];
 // A few walkers in the centre, with groups of bystanders at the shops.
 let decor=Array.from({length:32},(_,j)=>({id:-1,pos:j*3+.25,lane:j%4<2?-1:1,phase:j*1.37,decor:'person',variant:j,local:(j%2)*16+(j>>1),speed:0}));
 for(let k=0;k<24;k++)decor.push({id:-1,pos:k*4+1.62,lane:k%2?-1:1,phase:k,decor:'prop',variant:(k+Math.floor(k/4))%4});
 for(let k=0;k<(i===3?20:12);k++)decor.push({id:-1,pos:3+k*(i===3?4.8:8),lane:k%2?-1:1,phase:k*.76,decor:'person',variant:k,row:k%6,local:k,away:k%6>=3,speed:.94+k%3*.074});
 if([1,2,4].includes(i))for(let k=0;k<12;k++)decor.push({id:-1,pos:4+8*k,decor:'beam'});
 // Keep collected slots in the spacing checks so scenery never fills a vacated spot.
 let things=[...route,...decor].map(s=>{
 let offset=s.speed?(s.away?1:-1)*t*(s.id>=0?.74:s.speed):0;
 return {...s,z:mod(s.pos+offset-cameraTravel,96)}
 }).filter(s=>s.z>1.12&&s.z<30).sort((a,b)=>b.z-a.z);
 for(let s of things){
  if(quest.taken.includes(s.id))continue;
  if(i===2){
   if(s.id===7&&ready(imgs.booth)){drawBooth(s.z,g);continue}
   if([12,14,3].includes(s.id)&&ready(imgs.booth))continue;
   if(s.id<0&&s.lane<0&&s.decor!=='beam'&&things.some(o=>o.id===7&&Math.abs(o.z-s.z)<2.35))continue
  }
  if(i===5&&s.id<0&&!s.speed&&things.some(o=>o.id===6&&s.lane===o.lane&&Math.abs(o.z-s.z)<4.6))continue;
  if(i===3&&s.decor==='person'&&!s.speed&&things.some(o=>o!==s&&Math.abs(o.z-s.z)<1.2&&(o.speed&&s.lane===o.lane||s.lane<0&&o.decor==='prop')))continue;
  if(s.decor==='person'&&!s.speed&&things.some(o=>o!==s&&o.lane===s.lane&&Math.abs(o.z-s.z)<.94&&(o.id>=0||o.decor==='prop')))continue;
  if(s.decor==='beam'){architecture(i,s.z,g);continue}let ambient=s.id<0,a=ambient?{kind:s.decor,walk:!!s.speed,height:s.decor==='person'?1.60:([[1.30,1.05,1.75,.82],[1.35,.60,.60,1.10],[2.10,.65,1.05,1.30],[.78,1.85,1.10,.82],[.65,.84,1.32,.54],[1.70,1.10,1.25,.65]][i][s.variant]),sprite:s.decor==='person'?'local'+i+'-'+s.local:'clutter'+(i*4+s.variant)}:L().actors[s.id],z=s.z,lane=s.lane*g.width*(a.kind==='prop'?(ambient?.80:.66):(!a.walk?.70:ambient?.36+s.variant%3*.048:.51));
  if(i===3){
   if(ambient&&a.kind==='prop'&&things.some(o=>o.id>=0&&L().actors[o.id].kind==='prop'&&Math.abs(o.z-z)<1.9))continue;
   if(a.kind==='prop')lane=ambient?-1.90:-1.22;
   else if(!a.walk)lane=lane>0?.99:-1.42;
   else if(lane>0)lane=s.away?.94:.55;
   else {
    lane=s.away?-1.02:-.58;
    if(s.away){
     let clearance=Math.min(2,...things.filter(o=>o.id>=0&&L().actors[o.id].kind==="prop").map(o=>Math.abs(z-o.z)));
     lane+=.37*smooth(1-clearance/2)
    }
   }
  }
  if(i===5){
   const statue=things.find(o=>o.id===6);
   if(s.id===6)lane=s.lane*g.width*.55;
   else if(statue&&s.lane===statue.lane&&a.walk)lane*=1-.76*smooth(1-Math.abs(statue.z-z)/4.6)
  }
  let px=lane+(a.walk?Math.sin(t*.8+s.phase)*.045:0),p=projectWorld(px,z,0,g),x=p.x,y=p.y,h=g.f*a.height/z;
  if(y-h>H||x<-h||x>W+h)continue;
  let pulse=s.id===target&&mod(t+s.phase,5.7)>4.70,sy=pulse&&a.anomaly?.type==='neck'?1.06:1,shift=0,light=g.light;
  let frame=Math.floor(mod(t*(ambient?s.speed:.74)*8/1.34+s.phase,8));
  let pose=a.walk?(ambient?imgs['stride'+i+'-'+(s.row*8+frame)]:imgs['npcwalk'+i+'-'+(s.id*4+Math.floor(frame/2))]):null;
  let image=i===3&&[7,10].includes(s.id)?imgs[s.id===7?'clutter12':'clutter14']:ready(pose)?pose:imgs[a.sprite];if(!ready(image))continue;
  image=lit(image,i);
  let prop=a.kind==='prop',width=image.naturalWidth/image.naturalHeight*h;
  let post=!ambient&&i===3&&s.id===11;
  if(post){h*=.64;width*=.64}
  if(prop){let max=g.width*g.f/z*(ambient?.58:.68);if(width>max){h*=max/width;width=max}}
  const guardian=i===5&&s.id===6, mirror=prop&&(guardian?lane<0:lane>0), angled=!guardian&&prop&&!ambient&&!post&&!(i===3&&[7,10].includes(s.id));
  let yaw=angled?(i===3&&s.id===8?.31:Math.min(.28,.075+1.35/z)):0;
  if(i===3&&prop&&(ambient?s.variant===0:s.id===7)){h*=1.38;width*=1.38}
  let opacity=smooth((30-z)/15)*(ambient&&a.walk?smooth((z-1.42)/.55):1);
  if(opacity<.01)continue;
  if(post){
   let base=x-width*.39,unit=g.f/z;
   shadow(base,y,.28*unit,.048*unit,.75*opacity);
   ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle='#252227';ctx.fillRect(base-.05*unit,y-1.97*unit,.10*unit,1.97*unit);ctx.fillStyle='#826b4c';ctx.fillRect(base-.042*unit,y-1.97*unit,.019*unit,1.97*unit);ctx.restore();y-=1.82*unit
  }
  let contact=post?0:prop?width*.65:h*.19;
  if(!post){shadow(x,y,contact*1.42,h*.065,.56*opacity);shadow(x,y-h*.008,contact,h*.026,.84*opacity)}
  if((i===0||i===1)&&z<15){ctx.save();ctx.globalAlpha=.12*opacity;ctx.translate(x,y);ctx.scale(mirror?-1:1,-.47);ctx.drawImage(image,-width/2,-h,width,h);ctx.restore()}
  ctx.globalAlpha=opacity;
  // Foreshorten the interactive objects towards the vanishing point.
  if(angled){
   ctx.save();ctx.translate(x,y);ctx.transform(1-yaw,0-(mirror?-1:1)*yaw*.52,0,1,0,0);ctx.translate(-x,-y)
  }
  let bounds=sprite(ctx,image,x,y,h,mirror,1,sy,0);
  if(angled)ctx.restore();
  ctx.filter='none';ctx.globalAlpha=1;drawAnomaly(a,x,y,h,t,pulse);
  if(!ambient&&z<18&&x>=-5&&x<=W+5){let bw=Math.max(bounds.w,23),bh=Math.max(bounds.h,28);hitboxes.push({id:s.id,z,x:x-bw/2-9,y:y-bh-8,w:bw+18,h:bh+16});let focus=questFocus(s.id);if(z<(focus?11:7)||s.id===inspected){ctx.font='10px system-ui';let label=focus?'◆ '+a.name:a.name,tw=Math.min(W*.46,ctx.measureText(label).width+10),lx=clamp(x-tw/2,3,W-tw-3),ly=Math.max(116,bounds.y-16);ctx.fillStyle='#111b1ca8';ctx.fillRect(lx,ly,tw,15);ctx.fillStyle=focus?'#ffd380':seen.has(s.id)?'#bac7ba':'#e1dbc9';ctx.textAlign='center';ctx.fillText(label,lx+tw/2,ly+10,tw-4)}}
 }
 let catZ=g.f*g.cam/(H*.815-g.horizon),catP=projectWorld(0,catZ,0,g),catH=g.f*.80/catZ,cy=catP.y-Math.abs(Math.sin(gait*Math.PI))*walk*2.8;
 shadow(W*.5,catP.y,catH*.39,catH*.105,.72);
 let frames=C().file==='ginger'&&walkDirection===1||C().file==='ginger'&&walkDirection===-1?16:8,phase=mod(gait*frames,frames),frame=Math.floor(phase),back=imgs[C().file+(walkDirection>0?'-back':'')],pose=imgs[C().file+(walkDirection>0?'-rear':'-front')+frame];
 let cat=fur(ready(pose)?pose:back,walkDirection>0?"rear":"front");if(ready(cat)){sprite(ctx,cat,W*.5,cy,catH,false,1,1,0);drawAccessory(ctx,W*.5,cy,catH,equipped(),walkDirection>0,0,cat)}else drawFallbackCat(ctx,W*.5,cy,catH,C().color);
 worldWeather(i,t)
}
function smooth(p){p=clamp(p,0,1);return p*p*(3-2*p)}
function pulse(p){return Math.sin(Math.PI*clamp(p,0,1))}
// Coordinates in each trimmed frame, as percentages. Crown, nape, chin.
// Negative crown Y hides headwear when the head is behind the shoulders.
const upright=[82,12,64,26,86,34],reach=[70,14,53,27,72,40],recoil=[30,9,24,29,46,33];
const standard=[upright,[86,14,72,32,88,46],[67,13,53,26,72,36],[74,13,57,25,73,37],[77,14,60,26,77,41],[64,59,49,54,67,62],[73,9,59,27,82,30],upright,reach,recoil,[71,35,58,41,72,60],[82,39,70,51,84,56]];
const combatFit={
 black:standard,
 white:[...standard.slice(0,8),[67,28,53,36,68,42],[29,26,25,36,42,40],[73,54,61,57,73,69],[81,43,71,54,85,58]],
 calico:[...standard.slice(0,8),[68,29,54,36,69,42],[28,24,24,33,41,39],[72,58,60,57,72,69],[82,44,71,54,84,59]],
 tuxedo:[[77,12,57,27,80,36],[77,13,57,28,80,37],[77,13,58,27,79,39],[61,14,48,31,65,40],[76,18,62,33,80,47],[17,15,36,27,18,40],[81,28,65,41,80,62],[81,12,66,24,84,32],[77,10,57,24,82,32],[39,9,24,25,61,36],[26,10,17,28,48,37],[22,9,14,25,39,32]],
 ginger:[[81,18,67,37,84,51],[81,13,66,30,84,42],[79,13,65,30,81,39],[73,13,60,31,74,40],[70,13,57,29,70,37],[82,13,69,30,84,41],[82,13,68,31,84,41],[80,22,65,35,82,50],[65,35,52,42,68,60],[70,43,55,49,72,68],[80,22,64,35,83,52],[82,13,68,31,84,41],
 [84,14,71,23,85,33],[81,12,67,24,87,32],[70,9,54,22,78,29],[61,9,49,23,69,28],[56,9,43,22,64,29],[59,9,47,22,66,29],[73,11,58,24,76,35],[76,14,59,25,77,38],[80,19,64,30,81,43],[80,20,64,31,81,45],[80,20,64,31,81,45],[80,20,64,31,81,45],[80,19,64,30,81,43],[81,15,67,26,84,38],[81,13,68,24,84,35],[81,13,68,24,84,35]]
};
function battleWear(g,x,y,h,sy,angle,key,item,swing){
 const m=/^(\w+)-(combat|hurt)(\d+)$/.exec(key),cat=imgs[key];
 if(!m||!item||!ready(cat))return;
 let [,name,type,num]=m,n=+num+(type==='hurt'?(name==='ginger'?12:8):0);
 let [cx,cy,l,t,r,b]=combatFit[name][n],w=h*cat.width/cat.height;
 let unit=Math.min(h*.33,Math.abs(l-r)*w*.015),k=item.level;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(1,sy);g.translate(-w/2,-h);
 const left=l*w/100,right=r*w/100,top=t*h/100,bot=b*h/100;
 g.shadowColor='#150d0b99';g.shadowBlur=1.25;g.shadowOffsetY=1;
 if(k>0&&k<4){
  let im=imgs['wear'+(3*k+2)];
  if(ready(im)){
   g.translate(cx*w/100,cy*h/100);if(l>r||(type==='hurt'&&name==='tuxedo'&&num>0))g.scale(-1,1);
   g.rotate(clamp((b-t-8)*.023,-.24,.24));
   let a=unit*[0,.97,1.13,1.28][k],d=a*im.height/im.width;
   g.drawImage(im,-a*.51,-d*[0,.72,.38,.78][k],a,d)
  }
 }else{
  let cord=g.createLinearGradient(left,top,right,bot);
  for(let [v,c] of [[0,'#520919'],[.45,'#df4631'],[1,'#761724']])cord.addColorStop(v,c);
  g.beginPath();g.moveTo(left,top);g.quadraticCurveTo(left+(right-left)*.2,bot,right,bot);
  g.lineCap='round';g.lineWidth=unit*(k===5?.051:.092);g.strokeStyle=cord;g.stroke();
  let im=imgs['wear'+(k===0?0:k===4?13:16)];
  if(ready(im)){
   let [u,v,a,d,size]=k===0?[0,0,1,1,.62]:k===4?[.34,.46,.32,.54,.32]:[.28,.30,.44,.70,.32];
   let dw=unit*size,dh=dw*d*im.height/(a*im.width);
   // A raised foreleg conceals the pendant during the extension.
   if(k&&type==='combat'&&((name==='ginger'&&[2,3,4].includes(n))||n===3)){
    g.beginPath();g.rect(0,0,w,bot+dh*.36);g.clip()
   }
   g.translate(k?right:left,k?bot:top);g.rotate(k?swing-angle:-.28);
   g.drawImage(im,u*im.width,v*im.height,a*im.width,d*im.height,-dw/2,-dh*(k?.09:.31),dw,dh)
  }
 }
 g.restore()
}
// All strikes extend at 190 ms. Only the choreography varies by coat.
const catMoves=[
 {idle:0,slap:[0,1,2,3,3,4,4,7],evade:[1,5,5,6,7],rate:2.9,duck:.7,snap:2,retreat:.113,reach:.20,tilt:-.07,turn:.08,squash:-.10,drop:.02,jump:.07},
 {idle:5,slap:[0,1,2,3,4,4,3,2,1,5],evade:[6,7,8,9,10,11],rate:2.55,duck:1,snap:1.25,retreat:.08,reach:.18,tilt:-.03,turn:.04,squash:-.04,drop:.01,jump:.015},
 {idle:7,slap:[0,2,2,3,3,3,2,0],evade:[1,6,6,6,1,7],rate:2.26,duck:1.3,snap:1.8,retreat:.145,reach:.205,tilt:-.14,turn:.03,squash:.03,drop:-.108,jump:.13},
 {idle:0,slap:[1,1,2,3,3,4,1,0],evade:[1,1,5,5,5,1,7],rate:3.18,duck:1.8,snap:2.4,retreat:.075,reach:.215,tilt:.04,turn:.1,squash:-.17,drop:.016,jump:.035},
 {idle:0,slap:[0,1,1,3,3,2,4,7],evade:[4,5,5,6,6,7],rate:2.74,duck:.92,snap:1.5,retreat:.114,reach:.19,tilt:-.12,turn:.055,squash:-.075,drop:-.04,jump:.085},
 {idle:5,slap:[5,0,1,3,4,4,2,1,0,5],evade:[6,7,8,9,9,10,11],rate:2.36,duck:1.14,snap:1.65,retreat:.092,reach:.202,tilt:-.055,turn:.071,squash:-.055,drop:.015,jump:.048}
];
function drawBattle(t){
 backdrop(index,t,1.22);ctx.fillStyle='#101a1a23';ctx.fillRect(0,0,W,H);let b=battle;if(!b)return;
 let base=Math.min(H*.735,H-88),px=W*.257,ex=W*.73,ph=Math.min(H*.21,W*[.365,.321,.365,.32,.34,.365][index]),eh=Math.min(H*.465,Math.max(88,base-125),ph*[1.76,3.12,1.49,3.06,2.45,1.61][index]),pShift=0,enemyShift=0,erot=0,esx=1,esy=1,pRot=0,pSy=1,pY=base,eY=base,ek=L().enemy,pk=C().file;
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
 let frameEnemy=b.phase==='wind'||b.phase==='feint'?1:b.phase==='strike'?(b.phaseTime<.135?2:3):b.phase==='exposed'?4:b.phase==='recover'?5:0;
 if(b.enemyEvade>0){let a=pulse(1-b.enemyEvade/.46);enemyShift+=W*.10*a;erot+=.10*a;frameEnemy=1}
 if(b.enemyAction>0&&b.phase!=='strike'){let a=pulse(1-b.enemyAction/.42);enemyShift+=W*.04*a;erot+=.10*a;frameEnemy=4}
 ek='enemyanim'+(index*6+frameEnemy);
 const flair=catMoves[coat];
 let swing=.036*Math.sin(t*flair.rate);
 if(b.action>0){
  let p=clamp(1-b.action/b.actionDuration,0,.999),dodge=b.actionKind==='dodge';
  let frames=dodge?flair.evade:flair.slap,f=frames[Math.floor(p*frames.length)];
  let a=Math.pow(pulse(p),dodge?flair.duck:flair.snap);
  pk=ready(imgs[pk+'-combat'+f])?pk+'-combat'+f:pk;
  pShift=W*(dodge?-flair.retreat:flair.reach)*a;
  pRot=(dodge?flair.tilt:flair.turn)*a;
  pSy=1+(dodge?flair.squash:.025)*a;
  pY+=ph*(dodge?flair.drop:-flair.jump)*a;
  swing=(dodge?-1:1)*Math.sin(2*Math.PI*p)*.34
 }else if(b.stumble>0||b.flashed>0||b.rigid>.38){
  let p=clamp(1-(b.stumble||b.rigid)/.58,0,.999),f=Math.floor(p*(C().file==='ginger'?16:4));
  if(ready(imgs[pk+'-hurt'+f]))pk+='-hurt'+f;
  pShift=-W*flair.retreat*(1-p);pRot=-.1*Math.sin(p*Math.PI);pSy=.94+.06*p;swing=-.3*Math.sin(2*Math.PI*p)
 }else{
  pSy=1+Math.sin(t*flair.rate)*.014;pY+=Math.sin(t*flair.rate)*.9;
  let idle=pk+'-combat'+flair.idle;if(ready(imgs[idle]))pk=idle
 }
 // Keep the entire rotated silhouette inside the camera, including hit shake.
 const pad=Math.max(12,W*.04);
 function fit(key,x,y,height,limit,sx,sy,angle){
  let im=imgs[key],ratio=ready(im)?im.naturalWidth/im.naturalHeight:1;
  let h=Math.min(height,W*limit/(ratio*sx)),half=h*ratio*sx/2,lean=h*sy*Math.sin(angle);
  return {x:clamp(x,pad+half-Math.min(0,lean),W-pad-half-Math.max(0,lean)),h,half}
 }
 let striking=b.action>0&&b.actionKind==='slap',moving=b.phase==='strike';
 let c=fit(pk,px+pShift,pY,ph,striking?.59:.46,1,pSy,pRot);
 let e=fit(ek,ex+enemyShift,eY,eh,moving?.68:.50,esx,esy,erot);
 px=c.x-pShift;ex=e.x-enemyShift;ph=c.h;eh=e.h;
 shadow(c.x,base,c.half*.96,ph*.084,.77);shadow(e.x,base,e.half*.95,eh*.065,.68);
 sprite(ctx,imgs[ek],e.x,eY,eh,false,esx,esy,erot);
 if(b.flashed>0)ctx.filter='brightness(1.16) saturate(.77)';
 ctx.save();
 if(coat===0||coat===4){ctx.shadowColor='#ffdfad99';ctx.shadowBlur=Math.min(W*.018,8)}
 sprite(ctx,fur(ready(imgs[pk])?imgs[pk]:imgs[C().file],pk),c.x,pY,ph,false,1,pSy,pRot);ctx.restore();
 ctx.filter='none';battleWear(ctx,c.x,pY,ph,pSy,pRot,pk,equipped(),swing);
 if(b.action>0&&b.actionKind==='slap'){
  let progress=1-b.action/b.actionDuration,alpha=pulse(progress);ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(249,226,178,'+(.62*alpha)+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(W*.48,base-ph*.48,W*.11,-.9,1.17);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,245,218,'+alpha+')';ctx.beginPath();ctx.arc(W*.49,base-ph*.51,W*.145,-.85,1.08);ctx.stroke();ctx.restore()
 }
 if(b.phase==='strike'&&attack>.12){ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(209,224,213,'+attack*.70+')';ctx.lineWidth=style==='fan'?2:4;let count=style==='fan'?4:style==='tail'?2:1;for(let k=0;k<count;k++){ctx.beginPath();ctx.arc(W*.52-k*W*.022,base-ph*(.44+k*.085),W*(.18+k*.022),2.05,4.05);ctx.stroke()}ctx.restore()}
 if(b.hitEffect>0||b.injury>0){let hit=b.hitEffect>0,remaining=hit?b.hitEffect:b.injury,pp=1-remaining/.50,xx=hit?ex+enemyShift-eh*.22:px+pShift+ph*.2,yy=base-(hit?eh*.82:ph*1.15),rad=(hit?W*.18:W*.12)*(0.35+pp);ctx.save();ctx.globalAlpha=clamp(remaining*2.8,0,1);ctx.translate(xx,yy);for(let j=0;j<16;j++){let ang=j*Math.PI/8,rr=rad*(.7+((j*37)%11)/14);ctx.save();ctx.rotate(ang);ctx.fillStyle=j%3===0?'#f8ce77':'#fff0c6';ctx.beginPath();ctx.moveTo(rad*.14,-1);ctx.lineTo(rr,-2.4);ctx.lineTo(rr*.59,3.4);ctx.closePath();ctx.fill();ctx.restore()}ctx.font='900 '+Math.round(W*.085)+'px serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#48291e';ctx.fillStyle=hit?'#ffe5a0':'#f7b1a1';let label=hit?'バシッ！':'いたっ！';ctx.strokeText(label,0,-rad*.7);ctx.fillText(label,0,-rad*.7);ctx.font='bold '+Math.round(W*.065)+'px system-ui';ctx.fillText(hit?'−'+b.hitPower:'!',0,rad*.38);ctx.restore()}
 if(b.flashed>0){ctx.fillStyle='rgba(142,29,26,'+b.flashed*.4+')';ctx.fillRect(0,0,W,H)}
 worldWeather(index,t)
}
function drawMenu(t,select=false){let elapsed=(performance.now()-menuStamp)/1000,slot=Math.floor(elapsed/4.2)%6;let im=imgs['menu'+slot];if(ready(im))cover(ctx,im,0,0,W,H,1.025+.018*Math.sin(elapsed*.23),.5,.5);else backdrop(0,t,1.03);ctx.fillStyle='#0c151a24';ctx.fillRect(0,0,W,H);ctx.fillStyle='#05090c17';for(let y=0;y<H;y+=5)ctx.fillRect(0,y,W,1);let label=$('tape-scene');if(label&&label.textContent!==LEVELS[slot].jp)label.textContent=LEVELS[slot].jp;if(select){let cat=imgs[C().file],y=H*.41;shadow(W*.5,y,Math.min(W*.22,75),12,.65);if(ready(cat))sprite(ctx,cat,W*.5,y,Math.min(H*.22,W*.36))}}
let lastDraw=0;
function render(t){requestAnimationFrame(render);if(document.hidden)return;let active=mode==='walk'||mode==='battle',fps=mode==='battle'?(paused||battle?.tutorial?8:50):mode==='walk'?(paused?10:30):mode==='menu'||mode==='choose'?12:5;if(t-lastDraw<1000/fps-2)return;lastDraw=t;let dt=Math.min((t-lastFrame)/1000,.075);lastFrame=t;let time=t/1000;ctx.setTransform(DPR,0,0,DPR,0,0);if(mode==='walk'){if(!paused){if(inspected===null)streetTime+=dt;lookTime+=dt;advanceCamera(dt)}drawWalk(time)}else if(mode==='battle'){updateBattle(dt);if(mode==='battle'){let k=Math.max(battle.hitEffect||0,battle.injury||0);ctx.save();if(k>.22)ctx.translate(Math.sin(time*115)*k*10,Math.cos(time*90)*k*4);drawBattle(battle.tutorial?battle.freezeAt:time);ctx.restore()}}else if(mode==='menu'||mode==='choose'){drawMenu(time,false)}else{let n=mode==='postcard'?Math.max(0,index-1):Math.min(index,5);backdrop(n,time,1.04)}}
let pointer=null;
canvas.addEventListener('pointerdown',e=>{if(paused)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,total:0,swiped:false,t:performance.now(),mode};if(mode==='battle'){unlockAudio();}});
canvas.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;let dy=e.clientY-pointer.lastY;pointer.total+=Math.abs(dy);pointer.lastY=e.clientY;if(mode==='walk'&&pointer.mode==='walk'&&pointer.total>5)move(-dy*.044);if(mode==='battle'&&!pointer.swiped&&pointer.mode==='battle'){let dx=e.clientX-pointer.x,ddy=e.clientY-pointer.y;if(Math.abs(dx)>29&&Math.abs(dx)>Math.abs(ddy)*.8){pointer.swiped=true;battleInput(dx<0?-1:1)}}});
canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;let p=pointer;pointer=null;let dx=e.clientX-p.x,dy=e.clientY-p.y;if(mode==='battle'&&p.mode==='battle'&&!p.swiped&&Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy)*.8){battleInput(dx<0?-1:1);return}if(mode==='walk'&&p.mode==='walk'&&Math.hypot(dx,dy)<13&&p.total<14&&!paused){let rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;if(inspected!==null){closeInspect();return}let h=hitboxes.filter(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h).sort((a,b)=>a.z-b.z)[0];if(h)inspect(h.id);else if(Math.abs(x-W*.5)<Math.max(28,W*.09)&&Math.abs(y-H*.74)<H*.09){catNoise('purr',true)}}});
canvas.addEventListener('pointercancel',()=>pointer=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(mode==='walk')move(clamp(e.deltaY*.027,-6,6))},{passive:false});
addEventListener('keydown',e=>{if(e.target?.id==='term-search')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(mode==='reveal'&&!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();startBattle();return}if(e.key==='Escape'){if(inspected!==null)closeInspect();else if(mode==='walk'||mode==='battle')pause()}if(mode==='walk'){if(e.key==='ArrowUp'||e.key==='w')move(1.9);if(e.key==='ArrowDown'||e.key==='s')move(-1.9)}else if(mode==='battle'){if(!e.repeat){if(e.key==='ArrowLeft'||e.key==='a')battleInput(-1);if(e.key==='ArrowRight'||e.key==='d')battleInput(1)}}});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();if(mode==='battle'&&!paused)pause()}else if(!mute)playMusic();lastFrame=performance.now()});
menu();requestAnimationFrame(render);