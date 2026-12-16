// Entry point: browser input, microphone, UI and the animation loop.
import {Game,WIDTH,HEIGHT,BELT,chickX,basketAt} from './logic.mjs';
import {Renderer} from './render.mjs?v=0.3.5';
import {BackgroundMusic} from './bgm.mjs?v=0.3.1';
const $=id=>document.getElementById(id);
const canvas=$('scene'), root=$('machine'), game=new Game(), renderer=new Renderer(canvas);
let activePointer=null, lastFrame=performance.now(), toastTimer=null, toastPriority=0;
let micEnabled=false, micStream=null, micContext=null, analyser=null, samples=null, micPending=false, micEpoch=0, ambient=.007, micBurst=0, micWarmup=0;
let sound=true, sfxContext=null, record=0;
let shiftMicModes=new Set();
let currentScreen='intro', aboutReturn='intro', micGuideReturn='intro';
const bgm=new BackgroundMusic(new URL('./bgm.mp3?v=0.3.1',import.meta.url));
try{record=Number(localStorage.getItem('chick-shift-highscore-v1')||0)||0;}catch{}
$('intro-best').textContent=record;
function updateHud(){
  $('score').textContent=String(game.score).padStart(3,'0');$('level').textContent=String(game.level).padStart(2,'0');
  Array.from($('hearts').children).forEach((el,i)=>el.classList.toggle('empty',i>=game.hearts));
  $('life-caption').textContent=game.hearts===0?'LAST CHANCE':game.hearts+' '+(game.hearts===1?'HEART':'HEARTS');
  $('life-caption').parentElement.classList.toggle('last',game.hearts===0);
  $('belt-label').textContent=game.status==='running'?'BELT ACTIVE':game.status==='paused'?'BELT PAUSED':'BELT READY';
  $('control-hint').textContent=micEnabled?'Hold & blow into mic':'Hold a chick to inspect';
}
function screen(which){
  currentScreen=which;
  $('overlay').classList.toggle('off',which==='play');
  for(const id of ['intro','paused','results','about','mic-guide'])$(id).classList.toggle('hidden',id!==which);
  if(which==='intro')$('intro-best').textContent=record;
}
function showToast(message,kind='',ms=1200){
  const priority=kind==='level'?2:kind==='error'?1:0;
  if(toastPriority>priority)return;
  clearTimeout(toastTimer);toastPriority=priority;const e=$('toast');e.textContent=message;e.className='toast show '+kind;
  toastTimer=setTimeout(()=>{e.classList.remove('show');toastPriority=0;},ms);
}
function clearToast(){clearTimeout(toastTimer);toastPriority=0;$('toast').className='toast';}
function audioUnlock(){
  if(!sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!sfxContext)sfxContext=new AC();if(sfxContext.state!=='running')sfxContext.resume().then(resumeBgm).catch(()=>{});bgm.prepare(sfxContext);}catch{}
}
function resumeBgm(){if(sound&&game.status==='running'&&sfxContext)bgm.play(sfxContext);}
function tone(kind){
  if(!sound||!sfxContext||sfxContext.state!=='running')return;
  const now=sfxContext.currentTime;
  const notes={pickup:[510],putdown:[290],inspect:[620,830],correct:[660,880],mistake:[220,150],level:[523,659,784,1047],over:[440,330,220]}[kind]||[];
  notes.forEach((f,i)=>{const o=sfxContext.createOscillator(),g=sfxContext.createGain();o.type=kind==='mistake'?'triangle':'sine';o.frequency.setValueAtTime(f,now+i*.075);g.gain.setValueAtTime(.001,now+i*.075);g.gain.exponentialRampToValueAtTime(.07,now+i*.075+.012);g.gain.exponentialRampToValueAtTime(.001,now+i*.075+.11);o.connect(g);g.connect(sfxContext.destination);o.start(now+i*.075);o.stop(now+i*.075+.12);});
}
async function openMic(){
  if(micPending||micEnabled)return micEnabled;
  if(!navigator.mediaDevices?.getUserMedia){showToast('Microphone unavailable — hold instead','error',2400);return false;}
  micPending=true;const epoch=++micEpoch;
  $('mic').textContent='MIC…';$('mic-start').disabled=true;$('mic-start').textContent='Waiting for permission…';
  let stream=null, context=null;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio unavailable');
    // Create/resume in the user activation, before awaiting permission.
    context=new AC();await context.resume();
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
    if(epoch!==micEpoch){stream.getTracks().forEach(t=>t.stop());context.close().catch(()=>{});return false;}
    micStream=stream;micContext=context;analyser=context.createAnalyser();analyser.fftSize=1024;
    context.createMediaStreamSource(stream).connect(analyser);samples=new Float32Array(analyser.fftSize);
    micEnabled=true;bgm.setVolume(.10);ambient=.007;micWarmup=.65;micBurst=0;$('mic').classList.add('active');$('mic').textContent='MIC ON';updateHud();
    return true;
  }catch(err){
    stream?.getTracks().forEach(t=>t.stop());context?.close().catch(()=>{});
    if(epoch===micEpoch){$('mic').textContent='MIC OFF';showToast('Microphone unavailable — hold instead','error',2400);}
    return false;
  }finally{if(epoch===micEpoch){micPending=false;$('mic-start').disabled=false;$('mic-start').textContent='START WITH MICROPHONE';}}
}
function closeMic(){
  ++micEpoch;micPending=false;micEnabled=false;bgm.setVolume(.34);micStream?.getTracks().forEach(t=>t.stop());
  micContext?.close().catch(()=>{});micStream=null;micContext=null;analyser=null;samples=null;micBurst=0;
  $('mic').classList.remove('active');$('mic').textContent='MIC OFF';$('mic-start').disabled=false;$('mic-start').textContent='START WITH MICROPHONE';updateHud();
}
function updateInspection(dt){
  const c=game.held;
  if(micEnabled&&analyser&&samples){
    analyser.getFloatTimeDomainData(samples);let sum=0;for(const a of samples)sum+=a*a;const rms=Math.sqrt(sum/samples.length);
    if(micWarmup>0||!c){ambient=ambient*.93+rms*.07;micWarmup=Math.max(0,micWarmup-dt);}
    if(game.status==='running'&&c&&!c.inspected&&micWarmup<=0){
      const threshold=Math.max(.025,ambient*2.8);
      if(rms>threshold)micBurst+=dt;else micBurst=Math.max(0,micBurst-dt*3);
      if(micBurst>.12){game.inspect();micBurst=0;}
    }else micBurst=0;
  }
  if(game.status==='running'&&c){
    c.heldTime+=dt;
    if(!micEnabled&&c.heldTime>=.58&&!c.inspected)game.inspect();
  }
  const el=$('inspection');
  if(!c||game.status!=='running'){el.className='inspection';return;}
  el.style.left=(Math.max(62,Math.min(WIDTH-62,c.dragX))/WIDTH*100)+'%';
  el.style.top=(Math.max(125,c.dragY-62)/HEIGHT*100)+'%';
  if(c.inspected&&c.revealAge>=.25){
    el.className='inspection visible '+(c.healthy?c.sex:'unwell');
    const sex=c.sex==='female'?'female':'male', label=sex.toUpperCase(), health=c.healthy?'HEALTHY':'UNWELL';
    const markup='<span class="inspection-sex"><span class="sex-symbol sex-symbol-'+sex+'" aria-hidden="true"></span><span>'+label+'</span></span><span class="smallstatus">'+health+'</span>';
    if(el.innerHTML!==markup)el.innerHTML=markup;
  }else if(c.inspected){el.className='inspection';}else{el.className='inspection visible';el.textContent=micEnabled?'Blow towards mic…':'Inspecting…';}
}
function startGame(){clearToast();audioUnlock();game.start();shiftMicModes=new Set([micEnabled?'on':'off']);bgm.reset();resumeBgm();activePointer=null;renderer.particles=[];renderer.basketAnimations={};renderer.flash=0;updateHud();screen('play');showToast('SHIFT STARTED','',1000);}
function showMicGuide(from){
  micGuideReturn=from;
  if(from==='play'){game.pause();bgm.pause();activePointer=null;clearToast();processEvents();}
  screen('mic-guide');$('mic-guide-continue').focus({preventScroll:true});
}
function finishMicGuide(useMic){
  if(currentScreen!=='mic-guide')return;
  if(!useMic)closeMic();
  if(micGuideReturn==='intro')startGame();
  else{game.resume();screen('play');audioUnlock();resumeBgm();updateHud();}
}
function processEvents(){
  for(const e of game.takeEvents()){
    renderer.emit(e);tone(e.type);
    if(e.type==='correct')showToast('+1 • CORRECT','',600);
    if(e.type==='mistake')showToast(e.lastChance?'LAST CHANCE!':e.reason,'error',1500);
    if(e.type==='level')showToast('LEVEL '+e.level+' • BELT SPEED UP','level',1800);
    if(e.type==='over'){
      const mode=shiftMicModes.size>1?'mixed':shiftMicModes.has('on')?'on':'off';
      $('final-mic-mode').textContent=mode==='mixed'?'MIC ON / OFF':mode==='on'?'MIC ON':'MIC OFF';
      $('final-mic-mode').dataset.mode=mode;
      bgm.reset();activePointer=null;closeMic();clearToast();
      const newRecord=game.score>record;if(newRecord){record=game.score;try{localStorage.setItem('chick-shift-highscore-v1',String(record));}catch{}}
      $('end-reason').textContent=e.reason;$('final-score').textContent=game.score;$('record').textContent=(newRecord?'NEW PERSONAL BEST: ':'PERSONAL BEST: ')+record;
      $('final-level').textContent=game.level;$('final-keep').textContent=game.totals.keep;$('final-grad').textContent=game.totals.graduate;screen('results');
    }
  }
  updateHud();
}
function coords(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*WIDTH,y:(e.clientY-r.top)/r.height*HEIGHT};}
canvas.addEventListener('pointerdown',e=>{
  if(game.status!=='running'||activePointer!==null||e.button>0)return; e.preventDefault();audioUnlock();resumeBgm();
  const p=coords(e);
  const candidate=game.chicks.filter(c=>Math.abs(chickX(c)-p.x)<36&&p.y>=c.y-58&&p.y<=c.y+17).sort((a,b)=>Math.hypot(chickX(a)-p.x,a.y-22-p.y)-Math.hypot(chickX(b)-p.x,b.y-22-p.y))[0];
  if(candidate&&game.pickup(candidate,p.x,p.y)){activePointer=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch{}micBurst=0;processEvents();}
});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===activePointer){const p=coords(e);game.move(Math.max(15,Math.min(WIDTH-15,p.x)),Math.max(100,Math.min(HEIGHT-8,p.y)));}});
canvas.addEventListener('pointerup',e=>{if(game.status==='running'&&sound){audioUnlock();resumeBgm();}if(e.pointerId===activePointer){const p=coords(e);game.release(p.x,p.y);activePointer=null;try{canvas.releasePointerCapture(e.pointerId);}catch{}processEvents();}});
function cancelPointer(e){if(e.pointerId===activePointer){game.cancel();activePointer=null;processEvents();}}
canvas.addEventListener('pointercancel',cancelPointer);canvas.addEventListener('lostpointercapture',cancelPointer);
function pauseGame(){if(game.status!=='running')return;game.pause();bgm.pause();activePointer=null;closeMic();clearToast();screen('paused');processEvents();}
$('start').onclick=()=>{closeMic();startGame();};
$('mic-start').onclick=async()=>{audioUnlock();const ok=await openMic();if(game.status!=='ready'||currentScreen!=='intro')return;if(ok&&micEnabled)showMicGuide('intro');else{startGame();showToast('Mic unavailable — hold to inspect','error',2400);}};
$('mic-guide-continue').onclick=()=>finishMicGuide(true);
$('mic-guide-hold').onclick=()=>finishMicGuide(false);
$('pause').onclick=pauseGame;$('resume').onclick=()=>{game.resume();screen('play');audioUnlock();resumeBgm();updateHud();};
$('end').onclick=()=>{game.end('You ended your shift.');processEvents();};
$('restart').onclick=()=>startGame();
$('menu').onclick=()=>{bgm.reset();closeMic();game.reset();game.spawn(230);game.spawn(340);game.spawn(455);game.spawn(525);updateHud();screen('intro');};
$('about-intro').onclick=()=>{if(micPending)closeMic();aboutReturn='intro';screen('about');};
$('about-results').onclick=()=>{aboutReturn='results';screen('about');};
$('about-back').onclick=()=>screen(aboutReturn);
$('mute').onclick=()=>{sound=!sound;$('mute').textContent=sound?'♪':'×';$('mute').setAttribute('aria-label',sound?'Mute sound':'Enable sound');if(sound){audioUnlock();resumeBgm();}else bgm.pause();};
$('mic').onclick=async()=>{if(micEnabled||micPending)closeMic();else if(game.status==='running'){audioUnlock();const ok=await openMic();if(ok&&micEnabled&&game.status==='running'&&currentScreen==='play')showMicGuide('play');}};
window.addEventListener('keydown',e=>{if(e.code==='Escape'){if(currentScreen==='mic-guide')finishMicGuide(false);else if(currentScreen==='about')screen(aboutReturn);else if(game.status==='running')pauseGame();else if(game.status==='paused')$('resume').click();}if(e.code==='Space'&&game.held){e.preventDefault();game.inspect();processEvents();}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(currentScreen==='mic-guide'){closeMic();screen(micGuideReturn==='intro'?'intro':'paused');}else if(game.status==='running')pauseGame();});
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
  if(game.status==='running')shiftMicModes.add(micEnabled?'on':'off');
  game.advance(dt);updateInspection(dt);processEvents();
  const hover=game.held?basketAt(game.held.dragX,game.held.dragY):null;
  renderer.draw(game,dt,hover,micEnabled?'mic':'hold');
  requestAnimationFrame(frame);
}
// A small populated title-screen diorama, independent of active gameplay.
game.spawn(230);game.spawn(340);game.spawn(455);game.spawn(525);
screen('intro');updateHud();requestAnimationFrame(frame);

