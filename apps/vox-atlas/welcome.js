'use strict';
// First-session coach. Reuses the existing local audio engine, assessments and practice history.
(() => {
 let mode='home',stage='find',finder=null,startingFinder=false,confirmed=null,round=null,roundSaved=false,trainPhase='';
 const guided=()=>mode==='guided',finding=()=>!!finder||startingFinder;
 const busy=()=>!!(cal||work||recording||startingMic||guidePlaying!==null||finding()||pendingRange||pendingCal);
 function canLeave(){if(!busy())return true;notice(pendingRange||pendingCal?'Review or discard this recording before leaving.':'Stop the current activity before leaving.');return false}
 function setMode(next){mode=next;document.body.dataset.mode=next;$('modeSwitch').textContent=next==='expert'?'← Guided home':'Expert Studio ↗'}
 function bubble(prefix,title,body){const a=$(prefix+'CoachTitle'),b=$(prefix+'CoachText');if(a.textContent!==title)a.textContent=title;if(b.textContent!==body)b.textContent=body}
 function recentComfort(){const recent=Object.values(profile.rangeChecks).filter(x=>x.feeling==='comfortable'&&profile.comfort.includes(x.m)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));return recent.length?recent[0].m:profile.comfort.length?profile.comfort[Math.floor(profile.comfort.length/2)]:null}
 function setTarget(n){$('rangeTarget').value=clamp(Math.round(n),34,84);$('rangeVowel').value='oo';changeTarget('range')}
 function showHome(){if(!canLeave())return;if(stream)stopMic();setMode('home');openView('home')}
 function expert(target='lab'){if(!canLeave())return;setMode('expert');openView(target)}
 function begin(){if(!canLeave())return;confirmed=recentComfort();round=null;roundSaved=false;trainPhase='';stage=confirmed!==null?'ready':'find';setMode('guided');if(confirmed!==null)setTarget(confirmed);$('finderHelp').textContent='Press the button, allow microphone access, and hold a relaxed hum for a moment.';openView('range')}
 function selectManual(n=recentComfort()??(profile.pitchGuide==='female'?62:profile.pitchGuide==='male'?55:57)){if(finding())return;stage='listen';setTarget(n);$('rangeStatusText').textContent='Play the tone if helpful, or record directly on “oo”, as in food.';refreshGuideButtons()}
 function findAgain(){if(!canLeave())return;stage='find';$('finderHelp').textContent='Press the button and hum gently at a pitch that feels natural.';refresh()}
 async function startFinder(){
  if(!guided()||view!=='range'||stage!=='find'||finding()||cal||work||recording||guidePlaying!==null)return;
  startingFinder=true;refresh();$('finderHelp').textContent='Waiting for microphone access…';
  const ok=await startMic();startingFinder=false;
  if(!ok){$('finderHelp').textContent='Microphone not available. Allow access, or choose a reference tone instead.';refreshGuideButtons();return}
  finder={started:performance.now(),frames:[],seconds:0,n:null};$('finderHelp').textContent='Hum gently now. Keep the sound steady, without pushing.';refreshGuideButtons()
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
   if(f.n!==n){f.n=n;f.frames=[];f.seconds=0}f.frames.push(cur.m);f.seconds+=dt;
   if(f.seconds>=.85&&f.frames.length>=8){const mean=R.median(f.frames),dev=stats(f.frames).sd;if(dev<=.45){finishFinder(clamp(Math.round(mean),34,84));return}f.frames=[];f.seconds=0}
  }else{f.n=null;f.frames=[];f.seconds=0;$('finderSymbol').textContent='mm';$('finderLabel').textContent='LISTENING…'}
  $('finderProgress').style.width=clamp(f.seconds/.85*100,0,100)+'%';
  if(t-f.started>8500)finishFinder(null,'No steady hum found yet. Try a quieter room, hum again gently, or use a reference tone.')
 }
 function rangeSaved(feeling,n){if(!guided())return;if(feeling==='comfortable'){confirmed=n;stage='ready'}else{if(confirmed===n&&feeling==='effort')confirmed=null;stage='listen'}refresh()}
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
  $('guideNav').hidden=!guided();if(!guided())return;
  const idx=view==='range'?1:view==='train'?2:view==='finish'?3:0;
  for(let i=1;i<=3;i++){const el=$('guideStep'+i);el.classList.toggle('current',i===idx);el.classList.toggle('done',i<idx);if(i===idx)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')}
  $('guideBack').hidden=idx!==2;$('guideBack').disabled=busy();
  $('range').dataset.guidePhase=stage;
  $('finderVisual').dataset.listening=String(!!finder);$('findStart').disabled=finding();$('findStart').hidden=!!finder;$('findCancel').hidden=!finder;$('useReference').disabled=finding();
  if(view==='range'){
   if(stage==='ready'){bubble('range','This is your comfortable note.','Great. You can practise with it now, or check another note if you prefer.');$('beginnerSavedNote').textContent=confirmed===null?'—':note(confirmed)}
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
  if(view==='finish')refreshFinish();window.VoxInstrument?.sync();window.VoxInstrument?.draw();
 }
 function onView(name){
  if(name==='home')refreshHome();
  if(name==='train'&&!guided()){$('saveRound').textContent='Save round'}
  if(name==='train'&&guided())trainPhase='';
  refresh()
 }
 $('startGuide').onclick=begin;$('homeExpert').onclick=()=>expert('lab');$('welcomeAtlas').onclick=()=>expert('atlas');
 $('modeSwitch').onclick=()=>mode==='expert'?showHome():expert('lab');$('guideHome').onclick=showHome;$('guideBack').onclick=()=>{if(canLeave())openView('range')};
 $('findStart').onclick=startFinder;$('findCancel').onclick=cancelFinder;$('useReference').onclick=()=>selectManual();$('findAgain').onclick=findAgain;$('checkAnother').onclick=findAgain;
 $('guideNext').onclick=beginPractice;$('finishRepeat').onclick=beginPractice;$('finishHome').onclick=showHome;$('finishCalibrate').onclick=()=>expert('calibrate');$('finishExplore').onclick=()=>expert('lab');
 $('finishWithoutSaving').onclick=()=>{if(lastResult){const unsaved={...lastResult,effort:$('effort').value||null};lastResult=null;roundComplete(unsaved,false)}};
 window.VoxWelcome={guided,finding,frame,cancelFinder,rangeSaved,trainingPhase,roundSaved:roundSavedHandler,refresh,onView,reset:()=>{confirmed=null;round=null;roundSaved=false;stage='find';refreshHome()}};
 setMode('home');refreshHome();refresh()
})();
