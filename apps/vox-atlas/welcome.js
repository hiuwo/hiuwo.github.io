'use strict';
// First-session coach. Reuses the existing local audio engine, assessments and practice history.
(() => {
 let mode='home',stage='find',finder=null,startingFinder=false,confirmed=null,round=null,roundSaved=false,trainPhase='';
 const guided=()=>mode==='guided',finding=()=>!!finder||startingFinder;
 const journey=['learn','range','calibrate','lab','atlas','train'];
 // Example catalogue spans from Yale's New Harvard Dictionary of Music table.
 const ranges=[['Bass',40,60,'#8ba9df'],['Baritone',43,64,'#8ebfd7'],['Tenor',47,67,'#8ecfc4'],['Contralto / alto',53,74,'#c4d99a'],['Mezzo-soprano',57,77,'#e6c28f'],['Soprano',60,81,'#e9a5ac']];
 const area=m=>m<55?'Lower pitch area':m>65?'Higher pitch area':'Middle pitch area';
 const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(cls)e.className=cls;return e};
 function renderVoiceMap(id,withPersonal){
  const box=$(id);if(!box)return;box.replaceChildren();
  const min=34,max=84,x=n=>clamp((n-min)/(max-min)*100,0,100),hm=profile.discoveryHum?.m;
  const axis=el('div',null,'voice-map-axis');for(const n of [36,48,60,72,84]){const tick=el('span',n===60?'C4 · middle C':note(n));tick.style.left=x(n)+'%';axis.append(tick)}box.append(axis);
  for(const [label,lo,hi,color] of ranges){const row=el('div',null,'voice-map-row'),lab=el('div',null,'voice-map-label');lab.append(el('strong',label),el('small',note(lo)+' – '+note(hi)));const track=el('div',null,'voice-map-track');const bar=el('i',null,'voice-map-band');bar.style.left=x(lo)+'%';bar.style.width=(x(hi)-x(lo))+'%';bar.style.background=color;track.append(bar);if(withPersonal&&Number.isFinite(hm)){const marker=el('i',null,'voice-map-hum');marker.style.left=x(hm)+'%';marker.title='First hum: '+note(hm);track.append(marker)}row.append(lab,track);box.append(row)}
  if(withPersonal){const row=el('div',null,'voice-map-row personal-map'),lab=el('div',null,'voice-map-label'),track=el('div',null,'voice-map-track');lab.append(el('strong','Your notes'),el('small',rangeStr(profile.comfort)));
   for(const n of observed()){if(n<min||n>max)continue;const dot=el('i',null,'voice-map-dot observed');dot.style.left=x(n)+'%';dot.title=note(n)+' heard';track.append(dot)}
   for(const n of profile.comfort){if(n<min||n>max)continue;const dot=el('i',null,'voice-map-dot easy');dot.style.left=x(n)+'%';dot.title=note(n)+' comfortable';track.append(dot)}
   for(const n of profile.bridges){if(n<min||n>max)continue;const dot=el('i',null,'voice-map-dot bridge');dot.style.left=x(n)+'%';dot.title=note(n)+' felt transition';track.append(dot)}
   if(Number.isFinite(hm)){const marker=el('i',null,'voice-map-hum');marker.style.left=x(hm)+'%';track.append(marker)}
   row.append(lab,track);box.append(row);box.append(el('div','White line: first hum · Blue: observed · Green: comfortable · Orange: felt transition','voice-map-legend'))
  }
 }
 function insight(){
  const c=profile.comfort,hm=profile.discoveryHum?.m,obs=observed(),distinct=new Set(c).size;
  if(!c.length)return Number.isFinite(hm)?'Your hum sits in the '+area(hm).toLowerCase()+'. Several voice types contain this pitch. Confirm comfort, then try a few nearby notes.':'Hum first, then mark comfortable notes to see how your voice compares.';
  const lo=Math.min(...c),hi=Math.max(...c),spread=hi-lo;
  if(distinct<3||spread<5)return rangeStr(c)+' · '+distinct+' comfortable note'+(distinct===1?'':'s')+'. Try a few notes above and below your start before choosing a guide.';
  const matches=ranges.filter(r=>c.filter(n=>n>=r[1]&&n<=r[2]).length/c.length>=.8);
  return rangeStr(c)+' · '+distinct+' comfortable notes. '+(matches.length? 'Overlapping reference spans: '+matches.map(r=>r[0]).join(', ')+'. ':'Your comfortable notes extend across the example spans. ')+'Choose a guide that feels natural; voice type also depends on sustained comfort, timbre and transitions.';
 }
 let discoveryKey='';
 function renderDiscovery(){
  const key=JSON.stringify([view,profile.comfort,observed(),profile.bridges,profile.discoveryHum]);if(key===discoveryKey)return;discoveryKey=key;
  if(view==='learn')renderVoiceMap('learnVoiceMap',false);
  if(view==='range'||view==='atlas'){
   if(view==='range'){renderVoiceMap('testVoiceMap',true);const hum=profile.discoveryHum,card=$('humInsight');card.hidden=!hum;card.replaceChildren();if(hum){
    for(const [label,value] of [['Your starting pitch',note(hum.m)+' · '+Math.round(hum.hz)+' Hz'],['Pitch area',area(hum.m)],['Pitch variation',Math.round(hum.sd)+' cents SD'],['Periodicity',Math.round(hum.period*100)+'%']]){const cell=el('div',null,'hum-stat');cell.append(el('span',label),el('strong',value));card.append(cell)}
    const m=hum.m,overlap=ranges.filter(r=>m>=r[1]&&m<=r[2]).map(r=>r[0]);const hint=el('p',(overlap.length?'This pitch falls within example spans for '+overlap.join(', ')+'. ':'This pitch is outside the displayed examples. ')+(m<55?'Try the lower pitch guide first. ':m>65?'Try the higher pitch guide first. ':'This is an overlap area; either guide may suit you. ')+'A single hum does not establish your voice type.','fine');card.append(hint);
   }$('rangeInsight').textContent=insight()}
   else{renderVoiceMap('atlasVoiceMap',true);$('atlasInsight').textContent=insight()}
  }
 }
 const busy=()=>!!(cal||work||recording||startingMic||guidePlaying!==null||finding()||pendingRange||pendingCal);
 function canLeave(){if(!busy())return true;notice(pendingRange||pendingCal?'Review or discard this recording before leaving.':'Stop the current activity before leaving.');return false}
 function setMode(next){mode=next;document.body.dataset.mode=next;$('modeSwitch').textContent=next==='expert'?'← Guided home':'Expert Studio ↗'}
 function bubble(prefix,title,body){const a=$(prefix+'CoachTitle'),b=$(prefix+'CoachText');if(a.textContent!==title)a.textContent=title;if(b.textContent!==body)b.textContent=body}
 function recentComfort(){const recent=Object.values(profile.rangeChecks).filter(x=>x.feeling==='comfortable'&&profile.comfort.includes(x.m)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));return recent.length?recent[0].m:profile.comfort.length?profile.comfort[Math.floor(profile.comfort.length/2)]:null}
 function setTarget(n){$('rangeTarget').value=clamp(Math.round(n),34,84);$('rangeVowel').value='oo';changeTarget('range')}
 function showHome(){if(!canLeave())return;if(stream)stopMic();setMode('home');openView('home')}
 function expert(target='lab'){if(!canLeave())return;setMode('expert');openView(target)}
 function begin(){if(!canLeave())return;confirmed=recentComfort();round=null;roundSaved=false;trainPhase='';stage=confirmed!==null?'ready':'find';setMode('guided');if(confirmed!==null)setTarget(confirmed);$('finderHelp').textContent='Press the button, allow microphone access, and hold a relaxed hum for a moment.';openView('learn')}
 function go(name){if(!canLeave())return;if(name==='train'){if(confirmed===null)confirmed=recentComfort();if(confirmed!==null&&profile.comfort.includes(confirmed))return beginPractice();openView('range');notice('Confirm one comfortable note before guided training, or choose your own pitch in Expert Studio.');return}openView(name)}
 function tryAdjacent(dir){if(!canLeave())return;const sorted=profile.comfort.slice().sort((a,b)=>a-b);const base=sorted.length?(dir<0?sorted[0]:sorted.at(-1)):confirmed??57;const target=clamp(base+dir,34,84);if(target===base||profile.rangeChecks[target]?.feeling==='effort'){notice('That direction has reached a limit or a note you marked as effort. Stay with comfortable sounds.');return}selectManual(target)}

 function selectManual(n=recentComfort()??(profile.pitchGuide==='female'?62:profile.pitchGuide==='male'?55:57)){if(finding())return;stage='listen';setTarget(n);$('rangeStatusText').textContent='Play the tone if helpful, or record directly on “oo”, as in food.';refreshGuideButtons()}
 function findAgain(){if(!canLeave())return;stage='find';$('finderHelp').textContent='Press the button and hum gently at a pitch that feels natural.';refresh()}
 async function startFinder(){
  if(!guided()||view!=='range'||stage!=='find'||finding()||cal||work||recording||guidePlaying!==null)return;
  startingFinder=true;refresh();$('finderHelp').textContent='Waiting for microphone access…';
  const ok=await startMic();startingFinder=false;
  if(!ok){$('finderHelp').textContent='Microphone not available. Allow access, or choose a reference tone instead.';refreshGuideButtons();return}
  finder={started:performance.now(),frames:[],periods:[],seconds:0,n:null};$('finderHelp').textContent='Hum gently now. Keep the sound steady, without pushing.';refreshGuideButtons()
 }
 function finishFinder(n=null,why=''){
  finder=null;startingFinder=false;$('finderProgress').style.width='0%';$('finderSymbol').textContent='mm';$('finderLabel').textContent='HUM GENTLY';
  if(Number.isFinite(n)){selectManual(n);$('rangeStatusText').textContent='Your hum suggests '+note(n)+'. Hear this note if helpful, or record directly.'}
  else{$('finderHelp').textContent=why||'Listening stopped. Try again whenever you are ready.';refreshGuideButtons()}
 }
 function cancelFinder(){if(finder)finishFinder(null,'Listening stopped. You can try again or choose a reference tone.')}
 function frame(t,dt){
  if(!finder)return;const f=finder,valid=cur&&Number.isFinite(cur.m)&&cur.m>=33.5&&cur.m<=84.5&&cur.period>=.75&&cur.db>-58&&cur.db<-3;
  if(valid){const n=Math.round(cur.m);$('finderSymbol').textContent=note(n);$('finderLabel').textContent='HEARING YOUR HUM';
   if(f.n!==n){f.n=n;f.frames=[];f.periods=[];f.seconds=0}f.frames.push(cur.m);f.periods.push(cur.period);f.seconds+=dt;
   if(f.seconds>=.85&&f.frames.length>=8){const mean=R.median(f.frames),dev=stats(f.frames).sd;if(dev<=.45){profile.discoveryHum={m:clamp(Math.round(mean),34,84),hz:hz(mean),sd:dev*100,period:R.median(f.periods),date:new Date().toISOString()};save();finishFinder(profile.discoveryHum.m);renderDiscovery();return}f.frames=[];f.periods=[];f.seconds=0}
  }else{f.n=null;f.frames=[];f.periods=[];f.seconds=0;$('finderSymbol').textContent='mm';$('finderLabel').textContent='LISTENING…'}
  $('finderProgress').style.width=clamp(f.seconds/.85*100,0,100)+'%';
  if(t-f.started>8500)finishFinder(null,'No steady hum found yet. Try a quieter room, hum again gently, or use a reference tone.')
 }
 function rangeSaved(feeling,n){if(!guided())return;if(feeling==='comfortable'){confirmed=n;stage='ready'}else{if(confirmed===n&&feeling==='effort')confirmed=recentComfort();stage=confirmed!==null?'ready':'listen'}refresh();renderDiscovery()}
 function beginPractice(){
  if(!canLeave()||confirmed===null||!profile.comfort.includes(confirmed)){notice('Find and confirm a comfortable note first.');return}
  selected=exercises.findIndex(e=>e.name==='Sustained pitch');if(selected<0)selected=exercises.length-1;
  baseChanged=true;$('base').value=confirmed;$('tempo').value='1.55';$('result').hidden=true;lastResult=null;$('effort').value='';$('repeatRound').disabled=false;trainPhase='';round=null;roundSaved=false;openView('train')
 }
 function trainingPhase(next){if(!guided()||view!=='train'||next===trainPhase)return;trainPhase=next;refresh()}
 function roundComplete(r,saved){
  if(!guided())return;round=r;roundSaved=saved;if(stream)stopMic();openView('finish')
 }
 function roundSavedHandler(r){if(guided())roundComplete(r,true)}
 function refreshHome(){const has=profile.comfort.length||profile.sessions.length||profile.registerTakes.length;$('welcomeSaved').hidden=!has;
  $('welcomeSavedText').textContent=[profile.comfort.length?profile.comfort.length+' comfortable note'+(profile.comfort.length===1?'':'s')+' saved':'',profile.sessions.length?profile.sessions.length+' practice round'+(profile.sessions.length===1?'':'s'):'',profile.registerTakes.length?profile.registerTakes.length+' register sample'+(profile.registerTakes.length===1?'':'s'):''].filter(Boolean).join(' · ')}
 function refreshFinish(){const c=confirmed===null?'—':note(confirmed);$('finishNote').textContent=c;$('finishScore').textContent=round?round.score+'%':'—';$('finishCoverage').textContent=round?round.coverage+'%':'—';$('finishSaved').textContent=roundSaved?'Saved to your voice history. You can return to these results in My atlas.':'This practice round has not been saved.';const hard=round?.effort==='hard';$('finishRepeat').hidden=!!hard;
  bubble('finish',hard?'Take a rest for now.':'Your first steps are complete.',hard?'Stop if you felt discomfort. Come back when your voice feels comfortable again.':'Notice what felt comfortable. A steady, relaxed sound matters more than a perfect score.')}
 function refresh(){
  $('playgroundMic').textContent=stream?'Disable microphone':'Enable microphone';$('playgroundMic').disabled=startingMic; $('guideNav').hidden=!guided();if(!guided())return;
  const idx=view==='finish'?6:journey.indexOf(view)+1;
  for(let i=1;i<=6;i++){const el=$('guideStep'+i);el.classList.toggle('current',i===idx);el.classList.toggle('done',i<idx);if(i===idx)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')}
  $('guideBack').hidden=idx<=1;$('guideBack').disabled=busy();
  $('range').dataset.guidePhase=stage;
  $('finderVisual').dataset.listening=String(!!finder);$('findStart').disabled=finding();$('findStart').hidden=!!finder;$('findCancel').hidden=!finder;$('useReference').disabled=finding();
  if(view==='range'){
   drawRange('guidedRangeChart');
   if(stage==='ready'){bubble('range','You have a comfortable starting area.','Try the next lower or higher note only while it feels easy. Then continue, or calibrate later.');$('beginnerSavedNote').textContent=confirmed===null?'—':note(confirmed)}
   else if(stage==='find')bubble('range','Let’s start with your own voice.','Make a gentle “mm” sound, as if you’re saying yes. No need to know the name of your note.');
   else if(pendingRange){$('range').dataset.coach='review';bubble('range','How did that feel?','Choose Comfortable only if singing was easy. You can try a different pitch if it took some effort.');$('rangeResultText').textContent='We heard a sustained sound close to the guide. Was this note comfortable?'}
   else if(cal?.kind==='range'){$('range').dataset.coach='record';bubble('range','Sing now, on “oo”.','Copy the reference tone gently. Hold it for a moment. Stop if uncomfortable.')}
   else if(guidePlaying==='range'){$('range').dataset.coach='playing';bubble('range','Listen to the reference.','Wait for the tone to finish before you sing.')}
   else if(guideReady('range')){$('range').dataset.coach='record-ready';bubble('range','Your turn.','Press Record note and sing the same pitch on “oo”, as in food.')}
   else{$('range').dataset.coach='listen';bubble('range','Choose a comfortable note.','Tap a piano key, then record your “oo”. You can play the guide first if you want to hear the pitch.')}
  }
  if(view==='train'){
   const review=!$('result').hidden&&!work;
   $('train').dataset.coach=work?(trainPhase||'listen'):review?'review':'ready';
   $('exerciseTitle').textContent='Easy note echo';$('difficultyTag').textContent='FIRST EXERCISE';$('exerciseDescription').textContent='Repeat one comfortable pitch three times. You can take a breath between sounds.';
   $('saveRound').textContent='Save & finish →';
   if(review)bubble('train','How did the exercise feel?','Choose a comfort rating, then save. The pitch score is feedback, not a grade.');
   else if(work&&trainPhase==='countdown')bubble('train','Get ready…','Wait for all three arrows to fill. Your turn is next.');
   else if(work&&trainPhase==='sing')bubble('train','Your turn!','Hum gently or use “oo” while each green note fills.');
   else if(work)bubble('train','Listen first.','Hear the blue notes. Wait for the arrows before singing.');
   else bubble('train','Copy your own easy note.','Listen to the three blue notes. Then wait for the arrows and hum gently as the green notes fill.');
  }
  if(view==='finish')refreshFinish();renderDiscovery();window.VoxInstrument?.sync();window.VoxInstrument?.draw();
 }
 function onView(name){
  if(name==='home')refreshHome();renderDiscovery();
  if(name==='train'&&!guided()){$('saveRound').textContent='Save round'}
  if(name==='train'&&guided())trainPhase='';
  refresh()
 }
 $('startGuide').onclick=begin;$('homeExpert').onclick=()=>expert('lab');$('welcomeAtlas').onclick=()=>expert('atlas');
 $('modeSwitch').onclick=()=>mode==='expert'?showHome():expert('lab');$('guideHome').onclick=showHome;$('guideBack').onclick=()=>{const i=view==='finish'?journey.length:journey.indexOf(view);if(i>0)go(journey[i-1])};document.querySelectorAll('[data-journey]').forEach(b=>b.onclick=()=>go(b.dataset.journey));
 $('findStart').onclick=startFinder;$('findCancel').onclick=cancelFinder;$('useReference').onclick=()=>selectManual();$('findAgain').onclick=findAgain;$('checkAnother').onclick=findAgain;$('chooseAnother').onclick=()=>{if(canLeave())selectManual(confirmed??recentComfort()??57)};
 $('learnNext').onclick=()=>go('range');$('guideNext').onclick=()=>go('calibrate');$('testLower').onclick=()=>tryAdjacent(-1);$('testHigher').onclick=()=>tryAdjacent(1);$('atlasTrain').onclick=()=>guided()?go('train'):expert('train');$('playgroundMic').onclick=async()=>{if(stream)stopMic();else await startMic();refresh()};$('finishRepeat').onclick=beginPractice;$('finishHome').onclick=showHome;$('finishCalibrate').onclick=()=>expert('calibrate');$('finishExplore').onclick=()=>expert('lab');
 $('finishWithoutSaving').onclick=()=>{if(lastResult){const unsaved={...lastResult,effort:$('effort').value||null};lastResult=null;roundComplete(unsaved,false)}};
 window.VoxWelcome={guided,finding,frame,cancelFinder,rangeSaved,trainingPhase,roundSaved:roundSavedHandler,refresh,onView,renderDiscovery,reset:()=>{confirmed=null;round=null;roundSaved=false;stage='find';refreshHome()}};
 setMode('home');refreshHome();refresh()
})();
