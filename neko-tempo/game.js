'use strict';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NOTES=[
 {name:'D',key:'A',midi:62,cat:'Mochi',light:'#f3bdcf',dark:'#bd7893',fur:'#ffefde',spot:'#e2a8a1',bow:'#dd779d'},
 {name:'E',key:'S',midi:64,cat:'Mikan',light:'#f8d39a',dark:'#ca9b5b',fur:'#edb16e',spot:'#bb7956',bow:'#de9a4e'},
 {name:'F♯',key:'D',midi:66,cat:'Kuro',light:'#b8d7ee',dark:'#7aabc9',fur:'#4d495d',spot:'#6b6076',bow:'#8bb7db'},
 {name:'G',key:'F',midi:67,cat:'Sora',light:'#bfdfcb',dark:'#81b798',fur:'#b1aab7',spot:'#777183',bow:'#6ec4a1'},
 {name:'A',key:'G',midi:69,cat:'Hana',light:'#e2c9ec',dark:'#b390ca',fur:'#fff2d7',spot:'#c59377',bow:'#ba8bd5'}
];
// Melody from the public-domain Joy theme, Beethoven's Ninth Symphony (1824),
// first edition Schott, Mainz 1826, plate 2322. Theme excerpt arranged into echo phrases.
// All synth voices and accompaniment are programmed for this game; no sampled recording.
const phrase=(p,t=null,len=8)=>({notes:p.map((n,i)=>({beat:t?t[i]:i,n})),len});
const A=phrase([2,2,3,4,4,3,2,1]);
const B=phrase([0,0,1,2,2,1,1],[0,1,2,3,4,5.5,6]);
const C=phrase([0,0,1,2,1,0,0],[0,1,2,3,4,5.5,6]);
const M=phrase([1,1,2,0,1,2,3,2,0],[0,1,2,3,4,4.5,5,6,7]);
const N=phrase([1,2,3,2,1,0,1,4],[0,.5,1,2,3,4,5,6]);
const swing=(p,t,len=8)=>phrase(p,t,len);
const MODES=[
 {id:'rehearsal',name:'Rehearsal',bpm:92,perfect:.090,good:.190,guide:true,stars:'★☆☆',desc:'Learn the bells with note hints.',charts:[phrase([2,2,3,4],null,4),phrase([4,3,2,1],null,4),phrase([0,0,1,2],null,4),phrase([2,1,1],[0,1.5,2],4),A,C],glyph:'♪'},
 {id:'recital',name:'Recital',bpm:116,perfect:.065,good:.125,guide:false,stars:'★★☆',desc:'Echo by ear. No note hints.',charts:[A,B,A,C,M,N,B,C],glyph:'♫'},
 {id:'encore',name:'Night encore',bpm:148,perfect:.027,good:.064,guide:false,stars:'★★★',desc:'Syncopations, fast notes, no hints.',charts:[A,swing([0,0,1,2,2,1,1],[0,.5,1.5,3,4,5.5,6]),swing([2,2,3,4,4,3,2,1],[0,.5,1,2.5,3,4.5,6,7]),C,swing([1,1,2,0,1,2,3,2,0],[0,.5,1.5,2,3,3.5,4.5,6,7]),swing([1,2,3,2,1,0,1,4],[0,.5,1,2.5,3,4.5,5,6.5]),swing([2,2,3,4,4,3,2,1],[0,.5,1,1.5,3,4,5.5,7]),B,swing([0,0,1,2,1,0,0],[0,1.5,2,3.5,4,5.5,6]),C],glyph:'✦'}
];

const store={get(k,d){try{return JSON.parse(localStorage.getItem('nekoTempo_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('nekoTempo_'+k,JSON.stringify(v))}catch{}}};
let prefs=store.get('prefs',{muted:false,volume:.85,offset:0}),best=store.get('best',{}),selected=store.get('mode','recital');if(!MODES.some(m=>m.id===selected))selected='recital';
prefs.bluetoothMode=!!prefs.bluetoothMode;
// Previous versions stored absolute delays, sometimes copied across outputs.
prefs.trim??={};
prefs.offset=prefs.trim[prefs.bluetoothMode?'bluetooth':'standard']??0;
function saveTrim(){
 prefs.trim[prefs.bluetoothMode?'bluetooth':'standard']=prefs.offset;
 store.set('prefs',prefs)
}
const bestKey=(id,bluetooth=prefs.bluetoothMode)=>bluetooth?id+':bluetooth':id;
let screen='menu',run=null,paused=false,ctx=null,bus=null,modalKind=null,cal=null,perfStart=performance.now()/1000;
// Per-visit confirmation is deliberately not persisted in localStorage.
let audioModeConfirmed=false;
const catReact=NOTES.map(()=>({until:0,type:'',start:0}));
let audioEpoch=0,playerBuffers=[],classicSession=0,calTimer;
function audioInit(){
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio is unavailable in this browser.');try{ctx=new AC({latencyHint:0.005})}catch{ctx=new AC({latencyHint:'interactive'})}bus=ctx.createGain();bus.gain.value=prefs.muted?0:prefs.volume;bus.connect(ctx.destination);preparePlayerBuffers()}
 return ctx.resume();
}
function nextBus(){audioEpoch++;if(bus){try{bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setValueAtTime(0,ctx.currentTime);bus.disconnect()}catch{}}bus=ctx.createGain();bus.gain.value=prefs.muted?0:prefs.volume;bus.connect(ctx.destination);}
// Pre-bake the five player bells once; starting a one-shot PCM source requires
// far less main-thread work than building four oscillators and envelopes per tap.
function preparePlayerBuffers(){
 const rate=ctx.sampleRate,frames=Math.ceil(.34*rate);
 playerBuffers=NOTES.map(({midi})=>{
  const b=ctx.createBuffer(1,frames,rate),data=b.getChannelData(0),hz=440*Math.pow(2,(midi-69)/12);
  for(let i=0;i<frames;i++){
   const t=i/rate;
   const attack=Math.min(1,t/.00075),tail=Math.min(1,(frames-i)/(rate*.012));
   // Short, audible mallet transient; the pitched body is the same bell timbre.
   const fundamental=Math.sin(2*Math.PI*hz*t)*Math.exp(-t*12);
   const harmonics=.20*Math.sin(2*Math.PI*hz*2*t)*Math.exp(-t*21)+.09*Math.sin(2*Math.PI*hz*3.01*t)*Math.exp(-t*28)+.055*Math.sin(2*Math.PI*hz*4.04*t)*Math.exp(-t*42);
   data[i]=.24*(fundamental+harmonics)*attack*tail;
  }
  return b;
 });
}
function playPlayerNote(n){
 if(!ctx||!bus||prefs.muted||!playerBuffers[n])return;
 const source=ctx.createBufferSource();source.buffer=playerBuffers[n];source.connect(bus);
 source.onended=()=>{try{source.disconnect()}catch{}};
 // Start immediately, not on a scheduled beat; timing correction is scoring-only.
 source.start(0);
}
let clock;
function inputClock(stamp){return clock.now(stamp)}
function tick(time,accent,soft=false){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(accent?740:460,time);o.frequency.exponentialRampToValueAtTime(accent?350:250,time+.045);g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(soft?.035:.09,time+.003);g.gain.exponentialRampToValueAtTime(.0001,time+.075);o.connect(g);g.connect(bus);o.start(time);o.stop(time+.08)}
// Mix the backing once. No musical event depends on a canvas frame.
function prepareBacking(r){
 const rate=24000,buffer=ctx.createBuffer(1,Math.ceil((r.total+.5)*rate),rate);
 const out=buffer.getChannelData(0),samples=new Map();
 function put(t,key,volume){
  if(!samples.has(key)){
   const click=key==='strong'||key==='soft',echo=key<0;
   const hz=click?(key==='strong'?740:460):440*2**((Math.abs(key)-69)/12);
   const data=new Float32Array(Math.round(rate*(click?.08:.5)));
   for(let j=0;j<data.length;j++){
    const x=j/rate,a=2*Math.PI*hz*x;
    const wave=click?Math.sin(a*(.54+.46*Math.exp(-x*55))):Math.sin(a)+(echo?.07:.18)*Math.sin(2*a)*Math.exp(-10*x)+.055*Math.sin(3.01*a)*Math.exp(-16*x);
    data[j]=wave*Math.min(1,x/(click?.002:echo?.014:.004),(data.length-j)/100)*Math.exp(-x*(click?65:echo?19:14))
   }
   samples.set(key,data)
  }
  const a=samples.get(key),n=Math.round(t*rate);
  for(let j=0;j<a.length&&n+j<out.length;j++)out[n+j]+=a[j]*volume
 }
 for(const e of r.events){
  const t=e.time;
  if(e.kind==='tick')put(t,e.beat%4?'soft':'strong',e.beat<4?.095:.035);
  if(e.kind==='lead')put(t,NOTES[e.n].midi,.205);
  if(e.kind==='echo')put(t,-NOTES[e.n].midi,.126);
  if(e.kind==='back'){
   const root=e.beat%8<4?50:45;
   put(t,root,.065);
   if(!e.response&&e.beat%2===0){put(t+.012,root+4,.025);put(t+.016,root+7,.02)}
  }
 }
 const src=ctx.createBufferSource();src.buffer=buffer;src.connect(bus);
 r.start=ctx.currentTime+.24;
 clock=playbackClock(ctx,r.bluetooth);r.offset=prefs.offset/1000;
 src.start(r.start);r.source=src
}
function setBluetoothMode(enabled){
 const next=!!enabled;if(next!==prefs.bluetoothMode){
  prefs.offset=prefs.trim[next?'bluetooth':'standard']??0;
   prefs.bluetoothMode=next;store.set('prefs',prefs);
 }
 $('bluetoothMode').checked=prefs.bluetoothMode;
 $('bluetoothStatus').textContent=prefs.bluetoothMode?'Automatic soft echo · visual judgements only':'Normal mode · notes sound when tapped';
 renderModes();
}
function setVolume(){if(bus&&ctx)bus.gain.setTargetAtTime(prefs.muted?0:prefs.volume,ctx.currentTime,.03);$('soundBtn').textContent=prefs.muted?'♪̸':'♫';$('soundBtn').setAttribute('aria-label',prefs.muted?'Unmute sound':'Mute sound');store.set('prefs',prefs)}
function react(n,type='hit',dur=.32){const now=performance.now()/1000;catReact[n]={start:now,until:now+dur,type};}
function renderModes(){ $('modes').innerHTML=MODES.map(m=>'<button class="modeCard '+(m.id===selected?'active':'')+'" data-mode="'+m.id+'" aria-pressed="'+(m.id===selected)+'"><div class="modeTop"><span class="modeGlyph">'+m.glyph+'</span><span class="modeName">'+m.name+'</span><span class="stars">'+m.stars+'</span></div><small>'+m.desc+'</small><div class="modeMeta">'+m.bpm+' BPM · '+Math.round(m.good*1000)+' ms'+(best[bestKey(m.id)]?' · BEST '+best[bestKey(m.id)].score:'')+'</div></button>').join('');document.querySelectorAll('.modeCard').forEach(el=>el.onclick=()=>{selected=el.dataset.mode;store.set('mode',selected);renderModes()})}
function show(name){window.protectRun?.(name==='game');document.querySelector('.editions').hidden=name!=='menu';screen=name;['menu','game','results'].forEach(s=>$(s).hidden=s!==name);$('settingsBtn').hidden=name==='game'}
function stopRun(){run?.source?.stop();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});if(ctx)nextBus();run=null;paused=false;hideModal();clearPads()}
function home(){stopRun();show('menu');renderModes()}
function createRun(m,practice=false){
 const spb=60/m.bpm, charts=practice?MODES[0].charts.slice(0,4):m.charts,bluetooth=!!prefs.bluetoothMode;
 const events=[],phases=[],goals=[],visuals=[];let beat=4;
 phases.push({type:'count',start:0,end:4,round:-1});
 charts.forEach((p,i)=>{
  const start=beat;phases.push({type:'listen',start,end:start+p.len,round:i});
  p.notes.forEach(q=>{events.push({time:(start+q.beat)*spb,kind:'lead',n:q.n});visuals.push({time:(start+q.beat)*spb,n:q.n,done:false})});
  beat+=p.len;const response=beat;phases.push({type:'play',start:response,end:response+p.len,round:i});
  p.notes.forEach(q=>{
   const time=(response+q.beat)*spb;
   goals.push({time,n:q.n,status:null,round:i});
   // Bluetooth audio cannot react instantly. In this mode play a softer,
   // differently coloured echo on the music clock whether or not a tap occurs.
   if(bluetooth)events.push({time,kind:'echo',n:q.n});
  });beat+=p.len;
 });
 phases.push({type:'end',start:beat,end:beat+1.75,round:charts.length-1});
 for(let i=0;i<Math.ceil(beat+1);i++){events.push({time:i*spb,kind:'tick',beat:i});if(i>=4&&i<beat)events.push({time:i*spb,kind:'back',beat:i-4,response:phases.some(p=>p.type==='play'&&i>=p.start&&i<p.end)})}
 events.sort((a,b)=>a.time-b.time);
 return {m,practice,bluetooth,spb,charts,events,phases,goals,visuals,beat,total:(beat+1.75)*spb,start:ctx.currentTime+.24,eventIndex:0,visIndex:0,idx:0,score:0,combo:0,bestCombo:0,perfect:0,good:0,miss:0,wrong:0,extras:0,lastPhase:'',lastRound:-1,phaseObj:phases[0],lastTime:0}
}
// Both phase meters are driven by the calibrated music clock, not frame count.
function phraseTimeline(r,t){
 const phase=r.phases.find(p=>t>=p.start*r.spb&&t<p.end*r.spb)||(t<0?r.phases[0]:r.phases.at(-1));
 const round=Math.max(0,phase.round);
 const measure=type=>{
  const p=r.phases.find(x=>x.round===round&&x.type===type);
  const length=p.end-p.start,elapsed=clamp((t-p.start*r.spb)/r.spb,0,length);
  const bars=Math.ceil(length/4),bar=clamp(Math.floor((elapsed+1e-7)/4)+1,1,bars);
  const beat=clamp(Math.floor((elapsed+1e-7)%4)+1,1,4);
  const state=phase.type===type?'active':elapsed>=length-1e-7?'done':'queued';
  return {length,elapsed,bars,bar,beat,state};
 };
 return {phase,round,listen:measure('listen'),play:measure('play')};
}
function renderPhraseTimeline(r,info){
 const waiting=info.listen.state==='active'&&info.listen.length-info.listen.elapsed<=1.00001;
 for(const [name,data] of [['listen',info.listen],['play',info.play]]){
  const panel=$(name+'Panel'),measures=$(name+'Measures');
  if(r.timelineRound!==info.round||!r.timelineCells?.[name]){
   measures.innerHTML=Array.from({length:data.bars},(_,i)=>'<div class="phaseMeasure" title="Bar '+(i+1)+'" aria-hidden="true">'+Array.from({length:Math.min(4,data.length-i*4)},()=>'<span class="phaseBeat"><i></i></span>').join('')+'</div>').join('');
   r.timelineCells??={};
   r.timelineCells[name]=Array.from(measures.querySelectorAll('.phaseBeat i'));
   $(name+'Length').textContent=data.bars+' '+(data.bars===1?'bar':'bars');
  }
  panel.classList.toggle('active',data.state==='active');
  panel.classList.toggle('done',data.state==='done');
  panel.classList.toggle('next',name==='play'&&waiting);
  const status=data.state==='active'?'Bar '+data.bar+' of '+data.bars+' · Beat '+data.beat+'/4':data.state==='done'?'Complete':name==='listen'?'After count-in':waiting?'Get ready!':'After listening';
  if($(name+'Status').textContent!==status)$(name+'Status').textContent=status;
  const percent=Math.floor(data.elapsed/data.length*100);
  if(measures.getAttribute('aria-valuenow')!==String(percent))measures.setAttribute('aria-valuenow',String(percent));
  r.timelineCells[name].forEach((fill,i)=>{fill.style.width=clamp(data.elapsed-i,0,1)*100+'%';fill.parentElement.classList.toggle('current',data.state==='active'&&i===Math.min(data.length-1,Math.floor(data.elapsed+1e-7)))});
 }
 r.timelineRound=info.round;
}
function confirmAudioOutput(practice){
 showModal('audioConfirm','How are you listening?','<p>Choose your audio output for this visit.</p><button class="primary audioChoice" id="chooseSpeaker"><strong>Speakers / wired headphones</strong><small>Instant note feedback · recommended</small></button><button class="secondary audioChoice" id="chooseBluetooth"><strong>Bluetooth headphones / speakers</strong><small>Softer automatic melody · visual judgements</small></button><p class="details">Bluetooth may delay sound. You can adjust the mode or calibrate timing later in Audio &amp; timing.</p>');
 const finishChoice=bluetooth=>{
  if(audioModeConfirmed)return;
  $('chooseSpeaker').disabled=true;$('chooseBluetooth').disabled=true;
  setBluetoothMode(bluetooth);audioModeConfirmed=true;startGame(practice);
 };
 $('chooseSpeaker').onclick=()=>finishChoice(false);
 $('chooseBluetooth').onclick=()=>finishChoice(true);
}
async function startGame(practice=false){
 if(!audioModeConfirmed){confirmAudioOutput(practice);return}
 if(run)stopRun();
 const session=classicSession;try{await audioInit();if(session!==classicSession)return;nextBus()}catch(e){if(session!==classicSession)return;showModal('error','Sound unavailable','<p>'+String(e.message||e)+'</p><p>Try allowing audio, then start again.</p>');return;}
 const m=practice?MODES[0]:MODES.find(x=>x.id===selected);run=createRun(m,practice);prepareBacking(run);paused=false;show('game');hideModal();$('gameTitle').textContent='Ode to Joy';$('modeLabel').textContent=(practice?'Practice · Guided':m.name+' · '+m.bpm+' BPM')+(run.bluetooth?' · Bluetooth':'');$('instruction').textContent=run.bluetooth?'Bluetooth mode: soft echo plays automatically; taps give visual feedback.':'Use A S D F G or tap the bells.';$('score').textContent='0';$('combo').textContent='0';$('roundLabel').textContent='GET READY';$('feedback').className='feedback';$('progressFill').style.width='0%';$('meter').innerHTML=Array.from({length:10},()=>'<i class="on"></i>').join('');renderPhraseTimeline(run,phraseTimeline(run,-.24));clearPads();document.activeElement?.blur();window.scrollTo(0,0)
}
function clearPads(){document.querySelectorAll('.pad').forEach(p=>p.classList.remove('lit','guide','hit','wrong','locked'))}
const pads=$('pads');NOTES.forEach((note,i)=>{const b=document.createElement('button');b.className='pad';b.dataset.note=i;b.style.setProperty('--light',note.light);b.style.setProperty('--dark',note.dark);b.setAttribute('aria-label',note.name+' '+note.cat+' bell, key '+note.key);b.innerHTML='<span class="note">'+note.name+'</span><span class="little">'+note.cat+'</span><span class="key">'+note.key+'</span>';b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button!==0&&e.pointerType==='mouse')return;playInput(i,e.timeStamp)});b.addEventListener('click',e=>{if(e.detail===0)playInput(i,e.timeStamp)});pads.append(b)});
function flashPad(n,type='lit',ms=160){const el=pads.children[n];el.classList.remove('hit','wrong');el.classList.add('lit',type);clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('lit','hit','wrong'),ms)}
function feedback(text,bad=false){const f=$('feedback');f.textContent=text;f.className='feedback'+(bad?' bad':'');f.classList.add('pop');for(const a of f.getAnimations?.()||[])a.currentTime=0}
function updateScore(){if(!run)return;$('score').textContent=run.score.toLocaleString();$('combo').textContent=run.combo;$('meter').querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i<Math.max(0,10-Math.floor((run.miss+run.wrong+run.extras)/2))))}
function playInput(n,stamp){
 if(cal){calibrateTap(stamp);return}
 if(screen!=='game'||!run||paused)return;
 const r=run,t=inputClock(stamp)-r.start-r.offset;
 if(t<0)return;
 // Nearest unjudged target, including a small lookahead into response.
 let goal=null,diff=Infinity;
 for(const g of r.goals){if(g.status)continue;const d=Math.abs(t-g.time);if(d<=r.m.good&&d<diff){goal=g;diff=d}if(g.time>t+r.m.good)break}
 const phase=r.phases.find(p=>t>=p.start*r.spb&&t<p.end*r.spb);
 if(!goal&&phase?.type!=='play'){return}
 if(!r.bluetooth)playPlayerNote(n);react(n,'hit');flashPad(n,'lit');
 if(!goal){r.extras++;r.combo=0;feedback('EXTRA!',true);flashPad(n,'wrong');react(n,'wrong');updateScore();return}
 if(goal.n!==n){goal.status='wrong';r.wrong++;r.combo=0;feedback('WRONG NOTE',true);react(n,'wrong');flashPad(n,'wrong');updateScore();return}
 const perfect=diff<=r.m.perfect;goal.status=perfect?'perfect':'good';r[goal.status]++;r.combo++;r.bestCombo=Math.max(r.bestCombo,r.combo);r.score+=Math.round((perfect?1000:650)*(1+Math.min(20,r.combo-1)*.02));flashPad(n,'hit');react(n,'hit');
 feedback(perfect?'PERFECT!':'GOOD · '+Math.round(diff*1000)+'ms '+(t<goal.time?'EARLY':'LATE'));updateScore();
}
function playFrame(ms=performance.now()){
 if(!run||paused)return;
 const r=run,t=clock.now()-r.start,judgeT=t-r.offset,visualT=judgeT+clock.lead(ms);r.lastTime=visualT;
 while(r.visIndex<r.visuals.length&&r.visuals[r.visIndex].time<=visualT){const ev=r.visuals[r.visIndex++];if(judgeT-ev.time>.15)continue;react(ev.n,'cue',Math.min(.30,r.spb*.44));flashPad(ev.n,'lit',Math.min(170,r.spb*320))}
 for(const g of r.goals){if(g.status)continue;if(g.time>judgeT)break;if(judgeT-g.time>r.m.good+.035){g.status='miss';r.miss++;r.combo=0;feedback('MISS',true);react(g.n,'miss');updateScore()}}
 const timeline=phraseTimeline(r,visualT),phase=timeline.phase;r.phaseObj=phase;renderPhraseTimeline(r,timeline);
 if(phase.type!==r.lastPhase||phase.round!==r.lastRound){r.lastPhase=phase.type;r.lastRound=phase.round;const phaseEl=$('phase');phaseEl.className='phase '+phase.type;
  if(phase.type==='count'){phaseEl.textContent='GET READY';$('phaseSub').textContent='Feel the beat · '+timeline.listen.bars+' '+(timeline.listen.bars===1?'bar':'bars')+' to listen to'}
  if(phase.type==='listen'){phaseEl.textContent='WATCH & LISTEN'}
  if(phase.type==='play'){phaseEl.textContent='YOUR TURN!'}
  if(phase.type==='end'){phaseEl.textContent='BRAVO!';$('phaseSub').textContent='Performance complete'}
  $('roundLabel').textContent=phase.round<0?'GET READY':'PHRASE '+(phase.round+1)+' / '+r.charts.length;
  document.querySelectorAll('.pad').forEach(x=>x.classList.toggle('locked',phase.type!=='play'));
 }
 if(phase.type==='count')$('phase').textContent=judgeT<0?'GET READY':String(4-Math.floor(judgeT/r.spb));
 if(phase.type==='listen'){
  const lead=timeline.listen,left=lead.length-lead.elapsed;
  const sub=left<=1.00001?'Your turn next!':'Bar '+lead.bar+' of '+lead.bars+' · Remember the phrase';
  if($('phaseSub').textContent!==sub)$('phaseSub').textContent=sub;
 }
 if(phase.type==='play'){
  const p=timeline.play,sub='Bar '+p.bar+' of '+p.bars+' · '+(r.m.guide?'Follow the bells':r.bluetooth?'Play with the soft echo':'Echo the phrase');
  if($('phaseSub').textContent!==sub)$('phaseSub').textContent=sub;
 }
 const guide=r.m.guide&&phase.type==='play'?r.goals.find(g=>!g.status&&g.time-judgeT<.19&&g.time-judgeT>-.10):null;for(let i=0;i<5;i++)pads.children[i].classList.toggle('guide',!!guide&&guide.n===i);
 $('progressFill').style.width=clamp(visualT/r.total*100,0,100)+'%';
 if(t>r.total&&judgeT>r.total)finish()
}
function finish(){
 const r=run;if(!r)return;const accuracy=(r.perfect+.65*r.good)/Math.max(1,r.goals.length+r.extras);const pct=Math.round(accuracy*1000)/10;
 let rank=accuracy>=.98&&r.miss+r.wrong+r.extras===0?'S':accuracy>=.9?'A':accuracy>=.78?'B':accuracy>=.6?'C':'D';
 $('rank').textContent=rank;$('resultTitle').textContent=rank==='S'?'Purrfect!':rank==='A'?'Beautiful harmony!':rank==='B'?'Great rhythm!':rank==='C'?'Keep practising!':'One more try?';
 $('finalScore').textContent=r.score.toLocaleString();$('accuracy').textContent=pct+'%';$('bestCombo').textContent=r.bestCombo;
 $('breakdown').innerHTML='<span>Perfect <b>'+r.perfect+'</b></span><span>Good <b>'+r.good+'</b></span><span>Miss <b>'+r.miss+'</b></span><span>Wrong <b>'+r.wrong+'</b></span><span>Extra <b>'+r.extras+'</b></span>';
 const key=bestKey(r.m.id,r.bluetooth);let isBest=!r.practice&&(!best[key]||r.score>best[key].score);if(isBest){best[key]={score:r.score,rank,pct};store.set('best',best)}$('newBest').hidden=!isBest;
 lastPractice=r.practice;run=null;clearPads();show('results');window.scrollTo(0,0);
}
let lastPractice=false;
async function pause(){if(!run||paused)return;const current=run;paused=true;try{await ctx.suspend()}catch{return}if(!paused||run!==current)return;showModal('pause','Take a breath','<p>Your performance is paused. Resume whenever you are ready.</p><button class="primary" id="resume">Resume performance</button><button class="secondary" id="restart">Restart phrase set</button><button class="secondary" id="quit">Return to menu</button><button class="secondary" id="pauseNight">Switch to Hardcore</button>');$('resume').onclick=resume;$('restart').onclick=()=>startGame(run?.practice);$('quit').onclick=home;$('pauseNight').onclick=openNight;}
async function resume(){if(!run)return;const current=run;hideModal();try{await ctx.resume()}catch{return}if(current===run)paused=false}
function showModal(kind,title,body){modalKind=kind;$('modalTitle').textContent=title;$('modalBody').innerHTML=body;$('modalBack').hidden=false;$('closeModal').focus()}
function hideModal(){clearTimeout(calTimer);if((cal||modalKind==='bellTest')&&ctx){nextBus()}modalKind=null;$('modalBack').hidden=true;cal=null}
function closeModal(){if(modalKind==='pause'){resume();return}hideModal()}
function howTo(){showModal('help','How to play','<ol><li><strong>Listen:</strong> the five cats play the phrase. Each bell has a different pitch.</li><li><strong>Echo:</strong> when YOUR TURN appears, use the same notes at the same moment in the beat. Use A S D F G (or 1–5), or tap the bells.</li><li>The two phase bars show how many bars to listen to and how many to play. Each block is one beat; four beats make one bar. Rehearsal shows glowing hints. Recital and Night Encore do not. Wrong notes and stray taps break your combo.</li></ol><p><b>Tip:</b> practise short phrases first, then aim for S rank. Use speakers or wired headphones for the best timing. If you use Bluetooth, switch on Bluetooth mode: the softer echo plays automatically and taps are judged visually.</p><button class="primary" id="helpPractice">Try guided practice</button>');$('helpPractice').onclick=()=>startGame(true)}
function settings(){if(run&&!paused){pause();return}showModal('settings','Audio & timing','<label class="btSetting"><input type="checkbox" id="btSetting" '+(prefs.bluetoothMode?'checked':'')+'> Bluetooth mode</label><p class="details">In Bluetooth mode, the response melody always plays with a softer sound. Your taps affect only visual judgements and scores, not audio. Personal bests are kept separately.</p><label>Audio volume <span id="volTxt">'+Math.round(prefs.volume*100)+'%</span></label><input type="range" id="volume" min="0" max="100" value="'+Math.round(prefs.volume*100)+'"><label>Audio sync offset <span id="offsetTxt">'+prefs.offset+' ms</span></label><input type="range" id="offset" min="-400" max="400" step="5" value="'+prefs.offset+'"><p class="details">Bluetooth can introduce substantial sound delay. Speakers or wired headphones are recommended. Device timing is automatic. If you hear notes before the cats move, lower the offset. Raise it if you hear them late. Recalibrate if you change audio devices.</p><button class="primary" id="calibrate">Tap calibration</button><button class="secondary" id="testBells">Test my input sound</button><button class="secondary" id="resetOffset">Reset sync offset</button><button class="secondary" id="resetScores">Reset personal bests</button>');$('btSetting').onchange=e=>{setBluetoothMode(e.target.checked);settings()};$('volume').oninput=e=>{prefs.volume=+e.target.value/100;$('volTxt').textContent=e.target.value+'%';setVolume()};$('offset').oninput=e=>{prefs.offset=+e.target.value;$('offsetTxt').textContent=prefs.offset+' ms';saveTrim()};$('calibrate').onclick=startCalibration;$('testBells').onclick=showBellTest;$('resetOffset').onclick=()=>{prefs.offset=0;saveTrim();$('offset').value='0';$('offsetTxt').textContent='0 ms'};$('resetScores').onclick=()=>{if(confirm('Reset all personal bests?')){best={};store.set('best',best);renderModes();settings()}}}
async function showBellTest(){
 if(prefs.muted||prefs.volume===0){showModal('calError','Audio is muted','<p>Unmute the sound and set a comfortable volume first.</p><button class="secondary" id="backSettings">Settings</button>');$('backSettings').onclick=settings;return}
 const session=classicSession;try{await audioInit();if(session!==classicSession)return;nextBus()}catch{return}
 showModal('bellTest','Test your input sound','<p>There is no backing music here. This diagnostic deliberately plays direct tap sounds even if Bluetooth mode is enabled. Each key or touch should produce a bell immediately. Try with your speakers first, then with headphones.</p><div id="testPads" class="pads testPads"></div><p class="details">If the bell still feels delayed, the output device may be responsible. Calibration adjusts timing judgement and visual cues, not how quickly your headphones play the sound.</p><button class="secondary" id="backSettings">Back to settings</button>');
 const container=$('testPads');
 NOTES.forEach((note,i)=>{const b=document.createElement('button');b.className='pad';b.style.setProperty('--light',note.light);b.style.setProperty('--dark',note.dark);b.setAttribute('aria-label','Test '+note.name+' bell');b.innerHTML='<span class="note">'+note.name+'</span><span class="key">'+note.key+'</span>';b.onpointerdown=e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();testBell(i)};b.onclick=e=>{if(e.detail===0)testBell(i)};container.append(b)});
 $('backSettings').onclick=()=>{nextBus();settings()};
}
function testBell(i){
 if(modalKind!=='bellTest')return;playPlayerNote(i);
 const b=$('testPads').children[i];b.classList.add('lit','hit');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('lit','hit'),140);
}
async function startCalibration(){if(prefs.muted||prefs.volume===0){showModal('calError','Audio is muted','<p>Unmute the audio and set a comfortable volume before calibrating.</p><button class="secondary" id="backSettings">Settings</button>');$('backSettings').onclick=settings;return}const session=classicSession;try{await audioInit();if(session!==classicSession)return;nextBus()}catch{return}clock=playbackClock(ctx,prefs.bluetoothMode);showModal('cal','Tap calibration','<p>Listen to the first two clicks. Tap with each of the next six, using the button or SPACE.</p><button class="primary" id="calTap">TAP ON THE CLICK</button><p id="calStatus">Waiting for count-in…</p>');const start=ctx.currentTime+.8;cal={start,spb:.9,used:new Set(),errors:[]};for(let i=0;i<8;i++)tick(start+i*.9,i<2,false);$('calTap').onpointerdown=e=>{e.preventDefault();calibrateTap(e.timeStamp)};$('calTap').onclick=e=>{if(e.detail===0)calibrateTap(e.timeStamp)};const activeCal=cal;calTimer=setTimeout(()=>{if(cal!==activeCal)return;finishCalibration()},(start-ctx.currentTime+8*.9)*1000+250)}
function calibrateTap(stamp){if(!cal)return;const delta=inputClock(stamp)-cal.start,i=Math.round(delta/cal.spb);if(i<2||i>=8||cal.used.has(i)||Math.abs(delta-i*cal.spb)>.4)return;cal.used.add(i);cal.errors.push((delta-i*cal.spb)*1000);$('calStatus').textContent=cal.errors.length+' / 6 taps';if(cal.errors.length===6)finishCalibration()}
function finishCalibration(){if(!cal)return;const errors=cal.errors.sort((a,b)=>a-b);cal=null;$('calTap').onpointerdown=null;if(errors.length<3){$('calStatus').textContent='Not enough taps. Try again.';$('calTap').textContent='Retry';$('calTap').onclick=startCalibration;return}const median=(errors[Math.floor((errors.length-1)/2)]+errors[Math.ceil((errors.length-1)/2)])/2;prefs.offset=clamp(Math.round(median/5)*5,-400,400);saveTrim();$('calStatus').textContent='Saved offset: '+prefs.offset+' ms';$('calTap').textContent='Back to settings';$('calTap').onclick=settings}
$('homeBtn').onclick=()=>{if(run){pause();}else home()};$('startBtn').onclick=()=>startGame(false);$('practiceBtn').onclick=()=>startGame(true);$('retryBtn').onclick=()=>startGame(lastPractice);$('resultsHome').onclick=home;$('pauseBtn').onclick=pause;$('howBtn').onclick=howTo;$('closeModal').onclick=closeModal;$('settingsBtn').onclick=settings;$('audioHelp').onclick=settings;$('bluetoothMode').onchange=e=>setBluetoothMode(e.target.checked);$('soundBtn').onclick=()=>{prefs.muted=!prefs.muted;setVolume()};$('creditsBtn').onclick=()=>{if(run){pause();return}showModal('credits','Music & credits','<p><strong>Neko Tempo</strong> · Original game and illustrations by hiuwo.</p><p>“Ode to Joy” theme from Beethoven’s Symphony No. 9, Op. 125 (1824); public-domain first edition, Schott, Mainz (1826), plate 2322. <a href="https://imslp.org/wiki/Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)" target="_blank" rel="noopener">Score reference</a>.</p><p>Rhythmic variations, accompaniment, and bell sounds are synthesised in the browser. No commercial recordings or samples are used.</p><p>Original artwork, characters, and gameplay. Inspired by listening-and-response rhythm games.</p>')};
document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'){e.preventDefault();if(modalKind)closeModal();else if(run)pause();return}if(cal&&e.code==='Space'){e.preventDefault();calibrateTap(e.timeStamp);return}if((screen==='game'&&!paused)||modalKind==='bellTest'){let index=['KeyA','KeyS','KeyD','KeyF','KeyG'].indexOf(e.code);if(index<0)index=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);if(index>=0){e.preventDefault();if(modalKind==='bellTest')testBell(index);else playInput(index,e.timeStamp)}}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!paused)pause()});setVolume();setBluetoothMode(prefs.bluetoothMode);
// Original vector-like cartoon animation drawn to a high-DPI canvas.
const PI=Math.PI,TAU=PI*2;
function ellipse(c,x,y,rx,ry,color,stroke=null,lw=3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
function path(c,pts,fill,stroke=null,lw=3){c.beginPath();pts(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.lineCap='round';c.lineJoin='round';c.stroke()}}
function round(c,x,y,w,h,r,fill,stroke=null,lw=2){path(c,k=>{k.roundRect(x,y,w,h,r)},fill,stroke,lw)}
function line(c,x1,y1,x2,y2,col,w=2){path(c,k=>{k.moveTo(x1,y1);k.lineTo(x2,y2)},null,col,w)}
const palette={ink:'#593e59',wood:'#916376',pale:'#fff1cd'};
function petal(c,x,y,scale,rot,col='#f5c5d0'){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);path(c,k=>{k.moveTo(0,-7);k.bezierCurveTo(10,-10,12,2,0,9);k.bezierCurveTo(-9,2,-10,-9,0,-7)},col);c.restore()}
function blossom(c,x,y,s){c.save();c.translate(x,y);for(let a=0;a<5;a++){let ang=a*TAU/5;petal(c,Math.sin(ang)*s*.63,Math.cos(ang)*s*.63,s/10,ang,'#ffd4dd')}ellipse(c,0,0,s*.26,s*.26,'#ebaa6f');c.restore()}
function sparkle(c,x,y,s,col){path(c,k=>{k.moveTo(x,y-s);k.quadraticCurveTo(x+s*.18,y-s*.18,x+s,y);k.quadraticCurveTo(x+s*.18,y+s*.18,x,y+s);k.quadraticCurveTo(x-s*.18,y+s*.18,x-s,y);k.quadraticCurveTo(x-s*.18,y-s*.18,x,y-s)},col)}
function lantern(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);line(c,0,-90,0,-34,'#604b69',2);c.shadowColor='#efb66d';c.shadowBlur=20;round(c,-22,-24,44,58,16,'#ffdb94','#ad7184',2);c.shadowBlur=0;for(let i=-12;i<=12;i+=12)path(c,k=>{k.moveTo(i,-22);k.quadraticCurveTo(i*1.45,5,i,32)},null,'#dba270',1.5);round(c,-18,-30,36,7,3,'#85607b');round(c,-18,32,36,7,3,'#85607b');line(c,0,40,0,50,'#956579',2);round(c,-2,49,4,13,2,'#c96c81');c.restore()}
function background(c,w,h,time){
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#776b9d');sky.addColorStop(.46,'#a5a1c6');sky.addColorStop(1,'#efd1c9');c.fillStyle=sky;c.fillRect(0,0,w,h);
 // Moon and distant mountain silhouettes seen through the open pavilion.
 const moon=c.createRadialGradient(668,112,10,668,112,106);moon.addColorStop(0,'#fff4c2');moon.addColorStop(.56,'#f7d7bd');moon.addColorStop(1,'#f7d7bd00');c.fillStyle=moon;c.fillRect(550,0,240,230);ellipse(c,668,112,56,56,'#f7e9cc');
 for(let i=0;i<32;i++){let x=(i*137+79)%900,y=22+((i*53)%176),s=(i%5===0?2.2:1.15);ellipse(c,x,y,s,s,'#ffecd3aa')}
 path(c,k=>{k.moveTo(0,251);k.lineTo(90,172);k.lineTo(150,219);k.lineTo(275,140);k.lineTo(385,233);k.lineTo(535,176);k.lineTo(650,235);k.lineTo(783,152);k.lineTo(900,224);k.lineTo(900,320);k.lineTo(0,320);k.closePath()},'#8e83ab');
 path(c,k=>{k.moveTo(0,265);k.quadraticCurveTo(115,205,220,268);k.quadraticCurveTo(375,188,520,268);k.quadraticCurveTo(660,205,900,263);k.lineTo(900,343);k.lineTo(0,343);k.closePath()},'#a88eae');
 // Pavilion beams and shoji screens.
 c.fillStyle='#6c4c69';c.fillRect(0,0,900,15);c.fillStyle='#a36278';c.fillRect(0,15,900,9);round(c,15,0,28,344,5,'#89627b','#60485f',3);round(c,857,0,28,344,5,'#89627b','#60485f',3);
 for(let x of [76,788]){round(c,x,103,37,179,3,'#e8c6c2','#91637f',3);for(let y=133;y<278;y+=35)line(c,x,y,x+37,y,'#a27791',2);line(c,x+18,105,x+18,280,'#a27791',2)}
 // Soft swag curtains; asymmetrical cherry branches frame the stage.
 path(c,k=>{k.moveTo(0,22);k.bezierCurveTo(130,92,208,46,302,22);k.bezierCurveTo(182,119,70,107,0,117);k.closePath()},'#b96b83','#925773',2);
 path(c,k=>{k.moveTo(900,22);k.bezierCurveTo(780,92,703,45,613,22);k.bezierCurveTo(720,119,832,107,900,118);k.closePath()},'#b96b83','#925773',2);
 path(c,k=>{k.moveTo(0,20);k.bezierCurveTo(68,49,62,74,0,100)},null,'#e4a3ad',2);
 path(c,k=>{k.moveTo(900,20);k.bezierCurveTo(831,49,839,74,900,100)},null,'#e4a3ad',2);
 lantern(c,150,99,.83);lantern(c,750,100,.83);
 path(c,k=>{k.moveTo(0,223);k.bezierCurveTo(50,184,93,164,185,163);k.moveTo(44,193);k.quadraticCurveTo(72,153,110,130);k.moveTo(112,170);k.quadraticCurveTo(139,144,170,137)},null,'#795970',6);
 path(c,k=>{k.moveTo(900,239);k.bezierCurveTo(823,198,799,182,733,178);k.moveTo(850,210);k.quadraticCurveTo(815,155,784,142)},null,'#795970',6);
 [[25,215,13],[53,195,12],[73,166,10],[99,155,13],[118,133,10],[128,171,14],[157,153,10],[177,164,10],[868,219,12],[839,196,12],[810,170,13],[781,142,10],[754,175,14],[890,230,14]].forEach(v=>blossom(c,...v));
 // Elevated wooden performance deck, small gold trim and wood grain.
 path(c,k=>{k.moveTo(0,313);k.quadraticCurveTo(450,289,900,313);k.lineTo(900,440);k.quadraticCurveTo(450,469,0,440);k.closePath()},'#c8a28f','#8d6174',3);
 const floor=c.createLinearGradient(0,309,0,455);floor.addColorStop(0,'#e1b8a2');floor.addColorStop(1,'#cf9f9b');
 path(c,k=>{k.moveTo(0,313);k.quadraticCurveTo(450,291,900,313);k.lineTo(900,425);k.quadraticCurveTo(450,455,0,425);k.closePath()},floor);
 for(let i=0;i<11;i++){let x=i*90;line(c,450+(x-450)*.57,312,x,434,'#b5848d83',1.6)}
 for(let y=334;y<426;y+=21)path(c,k=>{k.moveTo(0,y);k.quadraticCurveTo(450,y+8,900,y)},null,'#b8888b65',1.4);
 path(c,k=>{k.moveTo(0,424);k.quadraticCurveTo(450,454,900,424);k.lineTo(900,446);k.quadraticCurveTo(450,476,0,446);k.closePath()},'#78556f');
 path(c,k=>{k.moveTo(0,426);k.quadraticCurveTo(450,456,900,426)},null,'#e5b983',3);
 c.fillStyle='#694961';c.fillRect(0,447,w,50);
 for(let i=0;i<16;i++){let x=i*58-10;path(c,k=>{k.moveTo(x,474);k.quadraticCurveTo(x+26,446,x+52,474)},null,'#9b7185',2)}
}
function floatingPetals(c,time){
 // Floating petals, deterministic trajectories.
 for(let i=0;i<12;i++){let x=((i*97+time*(10+i%3*4))%940)-20,y=((i*31+time*(7+i%4))%395)+6;petal(c,x,y,.45+i%3*.11,Math.sin(time+i),'#ffe0d8a0')}
}
function cat(c,x,y,s,index,t,anim=0,state='',beatPulse=0){const n=NOTES[index],outline=index===2?'#372e47':'#654858',skin=n.fur,ink=outline,spot=n.spot;
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,0,6,59,12,'#815a7760');
 const bounce=anim>0?Math.sin(Math.min(1,anim)*PI*.65)*19+3:Math.sin(t*2.5+index*.8)*2.3+beatPulse*2;
 c.translate(0,-bounce);
 const tilt=(state==='wrong'||state==='miss')?Math.sin(anim*12)*.07:Math.sin(t*1.8+index)*.018;c.rotate(tilt);
 // Long animated tail behind the body.
 const tailX=43+Math.sin(t*2+index)*8;path(c,k=>{k.moveTo(26,-19);k.bezierCurveTo(64,-20,tailX+25,-66,tailX,-77)},null,ink,18);
 path(c,k=>{k.moveTo(26,-19);k.bezierCurveTo(64,-20,tailX+25,-66,tailX,-77)},null,skin,12);
 if(index===1||index===3){for(let i=0;i<3;i++){ellipse(c,tailX+12-i*2,-58+i*12,5,3,spot)}}
 // Feet, rounded torso, fluffy lighter chest.
 ellipse(c,-23,-3,22,12,skin,ink,2.8);ellipse(c,23,-3,22,12,skin,ink,2.8);
 path(c,k=>{k.moveTo(-38,-75);k.bezierCurveTo(-46,-40,-48,-15,-31,-8);k.quadraticCurveTo(0,4,31,-8);k.bezierCurveTo(48,-15,46,-43,38,-75);k.closePath()},skin,ink,3.4);
 ellipse(c,0,-41,26,33,index===2?'#787084':index===3?'#dcd3d5':'#fff3df');
 // Head and rounded triangular ears, subtle patches.
 path(c,k=>{k.moveTo(-49,-116);k.lineTo(-47,-173);k.quadraticCurveTo(-45,-182,-36,-177);k.lineTo(-14,-157);k.quadraticCurveTo(0,-161,15,-157);k.lineTo(40,-177);k.quadraticCurveTo(47,-181,49,-171);k.lineTo(52,-118);k.bezierCurveTo(67,-95,58,-69,40,-59);k.bezierCurveTo(17,-45,-18,-45,-40,-59);k.bezierCurveTo(-61,-72,-67,-97,-49,-116);k.closePath()},skin,ink,3.6);
 path(c,k=>{k.moveTo(-44,-167);k.lineTo(-42,-135);k.lineTo(-19,-155);k.closePath()},index===2?'#bd819e':'#e9a7a9');
 path(c,k=>{k.moveTo(43,-168);k.lineTo(22,-154);k.lineTo(46,-135);k.closePath()},index===2?'#bd819e':'#e9a7a9');
 c.save();path(c,k=>{k.moveTo(-49,-116);k.lineTo(-47,-173);k.lineTo(-14,-157);k.quadraticCurveTo(0,-161,15,-157);k.lineTo(48,-178);k.lineTo(52,-118);k.bezierCurveTo(67,-95,58,-69,40,-59);k.bezierCurveTo(17,-45,-18,-45,-40,-59);k.bezierCurveTo(-61,-72,-67,-97,-49,-116);k.closePath()},null);c.clip();
 if(index===0){ellipse(c,-42,-145,22,25,'#dda6ab');ellipse(c,43,-148,19,18,'#e7b9a4')}
 if(index===4){ellipse(c,-35,-137,28,32,'#d5a181');ellipse(c,45,-144,28,26,'#655569');ellipse(c,50,-75,23,22,'#d5a181')}
 if(index===1||index===3){for(let i=-1;i<=1;i++){path(c,k=>{k.moveTo(i*14,-160);k.quadraticCurveTo(i*17,-151,i*13,-137)},null,spot,6)}for(let side of [-1,1]){path(c,k=>{k.moveTo(side*56,-113);k.lineTo(side*42,-107);k.moveTo(side*58,-100);k.lineTo(side*44,-93)},null,spot,5)}}
 c.restore();
 ellipse(c,0,-85,30,18,index===2?'#696174':index===3?'#d8cfd3':'#fff6e3');
 // Eyes blink individually, or squeeze when playing.
 let blink=Math.sin(t*1.02+index*2.5)>.993||anim>.31;
 for(let sign of [-1,1]){let xx=sign*23;if(blink){path(c,k=>{k.moveTo(xx-7,-110);k.quadraticCurveTo(xx,-116,xx+7,-110)},null,index===2?'#f6e4cc':ink,3)}else{ellipse(c,xx,-111,5.4,9,index===2?'#f5ddb7':'#4c3b53');ellipse(c,xx-1.6,-114,1.8,2.3,'#fffced')}ellipse(c,sign*39,-93,10,5,index===2?'#c47d9d':'#eda1ae');for(let j=0;j<2;j++){line(c,sign*38,-85+j*5,sign*55,-88+j*7,index===2?'#d9c7d5':'#9d7887',1.2)}}
 path(c,k=>{k.moveTo(-5,-93);k.quadraticCurveTo(0,-97,5,-93);k.quadraticCurveTo(3,-88,0,-88);k.quadraticCurveTo(-3,-88,-5,-93);k.closePath()},'#bf7d92',ink,1);
 if(anim>.25&&state!=='miss'){ellipse(c,0,-78,7,6,'#6a445c');ellipse(c,0,-76,4,2.5,'#ee9a9e')}else{path(c,k=>{k.moveTo(0,-88);k.lineTo(0,-83);k.quadraticCurveTo(-5,-77,-10,-83);k.moveTo(0,-83);k.quadraticCurveTo(5,-77,10,-83)},null,index===2?'#f0d6d4':ink,1.8)}
 // Colour-coded bow and golden charm.
 path(c,k=>{k.moveTo(-4,-59);k.quadraticCurveTo(-26,-72,-25,-53);k.quadraticCurveTo(-24,-41,-4,-52);k.moveTo(4,-59);k.quadraticCurveTo(26,-72,25,-53);k.quadraticCurveTo(24,-41,4,-52)},n.bow,ink,2.3);
 ellipse(c,0,-55,7,7,n.bow,ink,2);ellipse(c,0,-44,6,6,'#edb768','#926a68',1.6);
 // Paw, mallet, and individual bell, glow on hits.
 const lift=anim>0?Math.sin(anim*PI)*32:0;c.save();c.translate(-36,-35-lift);c.rotate(-.2-anim*.5);ellipse(c,0,0,14,21,skin,ink,2.6);line(c,-3,-3,-14,-53,'#9a746b',5);ellipse(c,-14,-55,8,8,'#fcdfa8','#9a746b',2);c.restore();
 ellipse(c,35,-29,14,19,skin,ink,2.6);
 c.save();c.translate(0,-1);round(c,-42,-12,84,16,7,'#a77a82','#725467',2);round(c,-36,-32,72,22,10,n.light,ink,2.4);round(c,-30,-30,60,10,5,'#fff8df88');ellipse(c,0,-13,8,3,n.dark);c.fillStyle='#7e5a70';c.font='900 11px Trebuchet MS, sans-serif';c.textAlign='center';c.fillText(n.name,0,-18);c.restore();
 if(anim>0&&state!=='miss'){const alpha=Math.min(1,anim*2);c.globalAlpha=alpha;for(let j=0;j<3;j++)sparkle(c,-50+j*54,-190-Math.sin(j*3+anim*5)*13,6+j*2,state==='wrong'?'#ffb3ba':'#fff0aa');c.fillStyle=n.light;c.font='bold 24px Trebuchet MS';c.fillText('♪',43,-153-anim*17);c.globalAlpha=1}
 c.restore();
}
function fitCanvas(canvas){const r=canvas.getBoundingClientRect(),d=Math.min(innerWidth<700?1.4:2,devicePixelRatio||1);if(!r.width||!r.height)return null;const w=Math.round(r.width*d),h=Math.round(r.height*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}return canvas.getContext('2d')}
let backdrop=null;
function drawBackdrop(c,t){
 if(!backdrop){
  backdrop=document.createElement('canvas');backdrop.width=1800;backdrop.height=960;
  const b=backdrop.getContext('2d');b.scale(2,2);background(b,900,480,0);
 }
 c.drawImage(backdrop,0,0,900,480);floatingPetals(c,t);
}
function drawScene(canvas,t,kind){
 const c=fitCanvas(canvas);if(!c)return;const w=canvas.width,h=canvas.height,scale=Math.min(w/900,h/480);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.fillStyle='#786c9a';c.fillRect(0,0,w,h);c.translate((w-900*scale)/2,(h-480*scale)/2);c.scale(scale,scale);drawBackdrop(c,t);
 if(kind==='results'){for(let i=0;i<30;i++){let x=(i*91+t*12)%900,y=(i*29+t*28)%470;petal(c,x,y,.55+(i%4)*.18,i+t,'#ffe9a9')}}
 let beatPulse=run&&screen==='game'?Math.exp(-Math.max(0,(run.lastTime%run.spb))*14):0;
 for(let i=0;i<5;i++){let x=150+i*150,y=391;const r=catReact[i],now=performance.now()/1000,active=now<r.until;let anim=active?1-(now-r.start)/(r.until-r.start):0;
  if(kind!=='game'){let k=Math.floor(t*2.0)%5;anim=i===k?Math.max(0,1-(t*2.0%1)):0;}
  if(kind==='results')anim=(Math.sin(t*4+i*.7)+1)*.5;
  const s=1.04+(i===2?.03:0);
  cat(c,x,y,s,i,t,anim,active?r.type:'cue',beatPulse);
  if(kind==='game'){c.font='bold 12px Trebuchet MS';c.textAlign='center';c.fillStyle='#5e3c56';c.fillText(NOTES[i].cat.toUpperCase(),x,420)}
 }
 // A few foreground blossoms at the stage edges.
 blossom(c,40,432,11);blossom(c,861,433,11);
}
// Classic shares the parent document with Hardcore. Only the visible
// game should own an animation loop or an audio context.
let classicFrame=null;
function parkClassic(){
 classicSession++;
 cancelAnimationFrame(classicFrame);classicFrame=null;
 for(const el of document.querySelectorAll('#pads button,#testPads button'))clearTimeout(el._t);
 run?.source?.stop();
 run=null;paused=false;
 bus?.disconnect();
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
 ctx=bus=clock=null;playerBuffers=[];
 hideModal();clearPads();show('menu');
 $('modalBody').replaceChildren();
 $('app').hidden=true;
 for(const canvas of [$('heroCanvas'),$('stage'),$('resultCanvas'),backdrop]){
  if(canvas)canvas.width=canvas.height=0
 }
 backdrop=null
}
function wakeClassic(){
 $('app').hidden=false;
 renderModes();window.scrollTo(0,0);
 if(classicFrame===null)classicFrame=requestAnimationFrame(loop)
}
function loop(ms){const t=ms/1000-perfStart;if(screen==='game'){playFrame(ms);if(run&&!paused)drawScene($('stage'),Math.max(0,run.lastTime),'game')}else if(screen==='menu')drawScene($('heroCanvas'),t,'menu');else drawScene($('resultCanvas'),t,'results');classicFrame=requestAnimationFrame(loop)}
classicFrame=requestAnimationFrame(loop);

