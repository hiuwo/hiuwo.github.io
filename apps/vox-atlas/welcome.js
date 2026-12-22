'use strict';
// First-session coach. Reuses the existing local audio engine, assessments and practice history.
(() => {
 let mode='home',stage='find',finder=null,startingFinder=false,endpointKind='low',endpointPending=null,confirmed=null,round=null,roundSaved=false,trainPhase='';
 const guided=()=>mode==='guided',finding=()=>!!finder||startingFinder||!!endpointPending;
 const journey=['learn','range','calibrate','lab','atlas','train'];
 // Example catalogue spans from Yale's New Harvard Dictionary of Music table.
 const ranges=[['Bass',40,60,'#8ba9df'],['Baritone',43,64,'#8ebfd7'],['Tenor',47,67,'#8ecfc4'],['Contralto / alto',53,74,'#c4d99a'],['Mezzo-soprano',57,77,'#e6c28f'],['Soprano',60,81,'#e9a5ac']];
 const keys=['bass','baritone','tenor','contralto','mezzo','soprano'];
 const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(cls)e.className=cls;return e};
 const endpoints=()=>profile.rangeEndpoints||{low:null,high:null};
 const axisMin=33,axisMax=88;
 const x=n=>clamp((n-axisMin)/(axisMax-axisMin)*100,0,100);
 let liveMarks=[],discoveryKey='';
 function rangeEstimate(){
  const {low,high}=endpoints();if(!low||!high)return null;
  const lo=low.m,hi=high.m;if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi-lo<7)return {narrow:true};
  // Endpoint distance against published example spans, not a trained voice-type classifier.
  const ranked=ranges.map(([label,a,b],i)=>({label,key:keys[i],distance:(Math.abs(lo-a)+Math.abs(hi-b))/2})).sort((a,b)=>a.distance-b.distance);
  const best=ranked[0],alternatives=ranked.filter(r=>r.distance<=best.distance+1.5).slice(0,3);
  return {best,alternatives,weak:best.distance>5,confident:best.distance<=5&&alternatives.length===1};
 }
 function suggestedPreset(){const e=rangeEstimate();return e?.confident?e.best.key:null}
 function insight(){
  const {low,high}=endpoints();if(!low||!high)return (low?'Low note '+note(low.m)+' saved. Now test your high note.':high?'High note '+note(high.m)+' saved. Now test your low note.':'Test your lowest and highest comfortable notes to compare your own range with these reference spans.');
  const e=rangeEstimate(),span=note(low.m)+' – '+note(high.m)+' · '+(high.m-low.m)+' semitones. ';
  if(!e||e.narrow)return span+'The measured span is narrow; there is not enough information to suggest a voice type. You can retest if it feels easy.';
  const name=e.alternatives.map(r=>r.label).join(' / ');
  return span+(e.weak?'No close reference match. Nearest examples: ':'Closest range '+(e.alternatives.length===1?'reference: ':'references: '))+name+'. '+(e.weak?'Choose a guide manually. ':e.confident?'Suggested calibration guide: '+e.best.label+'. ':'Try either of these guides, or choose manually. ')+'Range alone cannot determine voice type; tessitura, timbre, transitions and register use matter.';
 }
 function renderVoiceMap(){
  const box=$('sharedVoiceMap');box.replaceChildren();liveMarks=[];
  const {low,high}=endpoints(),estimate=rangeEstimate();
  const axis=el('div',null,'voice-map-axis');for(const n of [36,48,60,72,84]){const tick=el('span',n===60?'C4 · middle C':note(n));tick.style.left=x(n)+'%';axis.append(tick)}box.append(axis);
  function trackLive(track){const mark=el('i',null,'voice-map-live');mark.hidden=true;mark.setAttribute('aria-hidden','true');track.append(mark);liveMarks.push(mark)}
  for(const [label,lo,hi,color] of ranges){
   const near=estimate&&!estimate.narrow&&!estimate.weak&&estimate.alternatives.some(r=>r.label===label);
   const row=el('div',null,'voice-map-row'+(near?' closest-reference':'')),lab=el('div',null,'voice-map-label');lab.append(el('strong',label+(near?' · closest':'')),el('small',note(lo)+' – '+note(hi)));
   const track=el('div',null,'voice-map-track'),bar=el('i',null,'voice-map-band');bar.style.left=x(lo)+'%';bar.style.width=(x(hi)-x(lo))+'%';bar.style.background=color;track.append(bar);trackLive(track);row.append(lab,track);box.append(row)
  }
  const row=el('div',null,'voice-map-row personal-map'),lab=el('div',null,'voice-map-label'),track=el('div',null,'voice-map-track personal-track');
  lab.append(el('strong','Your tested range'),el('small',low&&high?note(low.m)+' – '+note(high.m):low?note(low.m)+' – ?':high?'? – '+note(high.m):'Not yet tested'));
  if(low&&high){const fill=el('i',null,'voice-map-personal-band');fill.style.left=x(low.m)+'%';fill.style.width=(x(high.m)-x(low.m))+'%';fill.title='Span between the two self-confirmed comfortable endpoints; intermediate notes are not all tested.';track.append(fill)}
  for(const n of observed()){if(n<axisMin||n>axisMax)continue;const dot=el('i',null,'voice-map-dot observed');dot.style.left=x(n)+'%';dot.title=note(n)+' heard';track.append(dot)}
  for(const n of profile.comfort){if(n<axisMin||n>axisMax)continue;const dot=el('i',null,'voice-map-dot easy');dot.style.left=x(n)+'%';dot.title=note(n)+' comfortable';track.append(dot)}
  for(const n of profile.bridges){if(n<axisMin||n>axisMax)continue;const dot=el('i',null,'voice-map-dot bridge');dot.style.left=x(n)+'%';dot.title=note(n)+' felt transition';track.append(dot)}
  for(const [kind,value] of [['low',low],['high',high]])if(value){const m=el('i',null,'voice-map-endpoint '+kind);m.style.left=x(value.m)+'%';m.title=kind+' endpoint: '+note(value.m);const l=el('b',note(value.m));m.append(l);track.append(m)}
  trackLive(track);row.append(lab,track);box.append(row);
  const legend=el('div',null,'voice-map-legend');for(const [cls,label] of [['live','Live pitch'],['tested','Tested low–high span'],['observed','Observed'],['easy','Comfortable'],['bridge','Transition']]){const item=el('span',null);item.append(el('i',null,'legend-dot '+cls),el('span',label));legend.append(item)}box.append(legend);
 }
 function liveRange(){
  if(!['learn','range','lab'].includes(view))return;
  const v=cur&&Number.isFinite(cur.m)?cur:null,display=v?note(v.m)+' · '+Math.round(v.f||hz(v.m))+' Hz':'—';
  $('rangeLiveNote').textContent=display;$('rangeLiveStatus').textContent=v?'LIVE':stream?'Listening…':'Mic off';
  for(const marker of liveMarks){marker.hidden=!v;if(v)marker.style.left=x(v.m)+'%'}
 }
 function renderDiscovery(){
  const hostId={learn:'learnVoiceHost',range:'testVoiceHost',lab:'playVoiceHost'}[view],panel=$('sharedVoicePanel');
  if(hostId){const host=$(hostId);if(panel.parentElement!==host)host.append(panel);panel.hidden=false}else panel.hidden=true;
  const key=JSON.stringify([profile.comfort,observed(),profile.bridges,endpoints()]);
  if(key!==discoveryKey){discoveryKey=key;renderVoiceMap();$('rangeInsight').textContent=insight();$('atlasInsight').textContent=insight();const e=endpoints();$('endpointRange').textContent=e.low&&e.high?note(e.low.m)+' – '+note(e.high.m):'—'}
  liveRange()
 }
 const busy=()=>!!(cal||work||recording||startingMic||guidePlaying!==null||finding()||pendingRange||pendingCal);
 function canLeave(){if(!busy())return true;notice(pendingRange||pendingCal?'Review or discard this recording before leaving.':'Stop the current activity before leaving.');return false}
 function setMode(next){mode=next;document.body.dataset.mode=next;$('modeSwitch').textContent=next==='expert'?'← Guided home':'Expert Studio ↗'}
 function bubble(prefix,title,body){const a=$(prefix+'CoachTitle'),b=$(prefix+'CoachText');if(a.textContent!==title)a.textContent=title;if(b.textContent!==body)b.textContent=body}
 function recentComfort(){const e=endpoints(),within=profile.comfort.filter(n=>!e.low||!e.high||n>=e.low.m&&n<=e.high.m);if(e.low&&e.high&&within.length){const mid=(e.low.m+e.high.m)/2;return within.slice().sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid)||a-b)[0]}const recent=Object.values(profile.rangeChecks).filter(x=>x.feeling==='comfortable'&&profile.comfort.includes(x.m)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));return recent.length?recent[0].m:profile.comfort.length?profile.comfort[Math.floor(profile.comfort.length/2)]:null}
 function setTarget(n){$('rangeTarget').value=clamp(Math.round(n),34,84);$('rangeVowel').value='oo';changeTarget('range')}
 function showHome(){if(!canLeave())return;if(stream)stopMic();setMode('home');openView('home')}
 function expert(target='lab'){if(!canLeave())return;setMode('expert');openView(target)}
 function begin(){if(!canLeave())return;confirmed=recentComfort();round=null;roundSaved=false;trainPhase='';stage='find';endpointKind=endpoints().low&&!endpoints().high?'high':'low';setMode('guided');openView('learn')}
 function go(name){if(!canLeave())return;if(name==='train'){confirmed=recentComfort();if(confirmed!==null&&profile.comfort.includes(confirmed))return beginPractice();openView('range');notice('Confirm one comfortable note before guided training, or choose your own pitch in Expert Studio.');return}openView(name)}
 function selectManual(n=null){if(finding())return;const e=endpoints();n=n??(e.low&&e.high?Math.round((e.low.m+e.high.m)/2):recentComfort()??57);stage='listen';setTarget(n);$('rangeStatusText').textContent='Tap a piano key to hear its guide, or record the selected note directly.';refreshGuideButtons()}
 function selectEndpoint(kind){if(finding()||cal||work||recording||guidePlaying!==null)return;stage='find';endpointKind=kind;renderEndpoint();refreshGuideButtons()}
 function findAgain(){if(!canLeave())return;stage='find';endpointKind=endpoints().low&&!endpoints().high?'high':'low';refresh();refreshGuideButtons()}
 function renderEndpoint(){
  const low=endpoints().low,high=endpoints().high,pending=endpointPending;
  $('range').dataset.guidePhase=stage;
  $('endpointLowValue').textContent=low?note(low.m)+' · '+Math.round(low.hz)+' Hz':'—';
  $('endpointHighValue').textContent=high?note(high.m)+' · '+Math.round(high.hz)+' Hz':'—';
  for(const kind of ['low','high']){const b=$(kind==='low'?'endpointLow':'endpointHigh');b.classList.toggle('selected',endpointKind===kind);b.setAttribute('aria-pressed',String(endpointKind===kind));b.disabled=finding()}
  $('endpointStep').textContent=low&&high&&!finder&&!pending?'BOTH NOTES SAVED':endpointKind==='low'?'LOW NOTE':'HIGH NOTE';
  $('endpointPrompt').textContent='Sing your '+(endpointKind==='low'?'lowest':'highest')+' comfortable note.';
  $('findStart').textContent=(endpoints()[endpointKind]?'Retest ':'Listen for ')+endpointKind+' note';$('findStart').disabled=finding();$('findStart').hidden=!!finder||!!pending;$('findCancel').hidden=!finder;
  $('useReference').disabled=finding();$('endpointReview').hidden=!pending;$('finderVisual').dataset.listening=String(!!finder);
  if(!finder&&!startingFinder&&!pending){$('finderProgress').style.width='0%';$('finderSymbol').textContent=endpoints()[endpointKind]?note(endpoints()[endpointKind].m):'—';$('finderLabel').textContent=endpoints()[endpointKind]?'SAVED NOTE':'READY';$('finderHelp').textContent=low&&high?'Both endpoints are saved. You can retest either, check an individual piano note, or continue.':'Find the '+(endpointKind==='low'?'low':'high')+' note first, then press Listen and sustain it on “oo” or “ah”. Stay at an easy volume.'}
 }
 async function startFinder(){
  if(view!=='range'||stage!=='find'||finding()||cal||work||recording||guidePlaying!==null)return;
  startingFinder=true;refresh();$('finderHelp').textContent='Waiting for microphone access…';
  const ok=await startMic();startingFinder=false;
  if(!ok){refreshGuideButtons();$('finderHelp').textContent='Microphone unavailable. Allow access to retry, or choose a piano note.';return}
  finder={kind:endpointKind,started:performance.now(),frames:[],periods:[],seconds:0,n:null};refreshGuideButtons();$('finderHelp').textContent='Sustain only your chosen '+endpointKind+' note for about one second. Keep it relaxed.';
 }
 function cancelFinder(message='Listening stopped. You can try again.'){
  if(!finder)return;finder=null;refreshGuideButtons();$('finderHelp').textContent=message
 }
 function frame(t,dt){
  if(!finder)return;const f=finder,valid=cur&&Number.isFinite(cur.m)&&cur.m>=axisMin-.5&&cur.m<=axisMax+.5&&cur.period>=.78&&cur.db>-58&&cur.db<-3;
  if(valid){const n=Math.round(cur.m);$('finderSymbol').textContent=note(n);$('finderLabel').textContent='HOLD THE NOTE';
   if(f.n!==n){f.n=n;f.frames=[];f.periods=[];f.seconds=0}f.frames.push(cur.m);f.periods.push(cur.period);f.seconds+=dt;
   if(f.seconds>=.9&&f.frames.length>=9){const mean=R.median(f.frames),dev=stats(f.frames).sd;if(dev<=.38){
    endpointPending={kind:f.kind,m:Math.round(mean),hz:hz(mean),sd:dev*100,period:R.median(f.periods),date:new Date().toISOString()};finder=null;$('finderProgress').style.width='100%';$('finderSymbol').textContent=note(endpointPending.m);$('finderLabel').textContent='NOTE CAPTURED';$('endpointReviewText').textContent=note(endpointPending.m)+' · '+Math.round(endpointPending.hz)+' Hz. Was this your '+endpointPending.kind+' note and fully comfortable?';$('finderHelp').textContent='Review the detected note before saving.';refreshGuideButtons();return
   }f.frames=[];f.periods=[];f.seconds=0}
  }else{f.n=null;f.frames=[];f.periods=[];f.seconds=0;$('finderSymbol').textContent='—';$('finderLabel').textContent='LISTENING…'}
  $('finderProgress').style.width=clamp(f.seconds/.9*100,0,100)+'%';if(t-f.started>9500)cancelFinder('No steady note found. Try again gently in a quieter room.')
 }
 function acceptEndpoint(){
  if(!endpointPending)return;const t=endpointPending,e=endpoints(),other=t.kind==='low'?e.high:e.low;
  if(other&&(t.kind==='low'?t.m>=other.m:t.m<=other.m)){$('endpointReviewText').textContent='This note is '+(t.kind==='low'?'not below your saved high note.':'not above your saved low note.')+' Please retry, or retest the other endpoint.';return}
  profile.rangeEndpoints={...e,[t.kind]:{m:t.m,hz:t.hz,sd:t.sd,period:t.period,date:t.date}};
  if(!profile.comfort.includes(t.m)){profile.comfort.push(t.m);profile.comfort.sort((a,b)=>a-b)}
  profile.notes[t.m]=Math.max(profile.notes[t.m]||0,.9);save();endpointPending=null;confirmed=recentComfort();if(t.kind==='low'&&!profile.rangeEndpoints.high)endpointKind='high';else if(t.kind==='high'&&!profile.rangeEndpoints.low)endpointKind='low';renderGuidedRange();refreshGuideButtons();notice(note(t.m)+' saved as your comfortable '+t.kind+' note.')
 }
 function retryEndpoint(){if(!endpointPending)return;endpointPending=null;refreshGuideButtons();$('finderHelp').textContent='Try again when ready. Choose a note that feels easy.'}
 function rangeSaved(feeling,n){if(feeling==='comfortable')confirmed=n;else if(confirmed===n&&feeling==='effort')confirmed=recentComfort();stage='listen';refresh();renderDiscovery()}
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
  $('playgroundMic').textContent=stream?'Disable microphone':'Enable microphone';$('playgroundMic').disabled=startingMic; $('guideNav').hidden=!guided();
  if(view==='range'){
   renderEndpoint();
   if(stage==='find')bubble('range','Find your comfortable low and high notes.','Hold a steady low note, then a steady high note. Confirm each only if it felt easy.');
   else if(pendingRange){$('range').dataset.coach='review';bubble('range','How did that feel?','Choose Comfortable only if singing was easy.');}
   else if(cal?.kind==='range'){$('range').dataset.coach='record';bubble('range','Sing now, on “oo”.','Copy the reference gently. Hold it for a moment. Stop if uncomfortable.')}
   else if(guidePlaying==='range'){$('range').dataset.coach='playing';bubble('range','Listen to the reference.','Wait for the tone to finish before you sing.')}
   else{$('range').dataset.coach='listen';bubble('range','Choose any comfortable note.','Tap a piano key to hear the tone, then record; or record the selected note directly.')}
  }
  if(!guided()){renderDiscovery();window.VoxInstrument?.sync();window.VoxInstrument?.draw();return}
  const idx=view==='finish'?6:journey.indexOf(view)+1;
  for(let i=1;i<=6;i++){const e=$('guideStep'+i);e.classList.toggle('current',i===idx);e.classList.toggle('done',i<idx);if(i===idx)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')}
  $('guideBack').hidden=idx<=1;$('guideBack').disabled=busy();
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
 $('findStart').onclick=startFinder;$('findCancel').onclick=()=>cancelFinder();$('useReference').onclick=()=>selectManual();$('findAgain').onclick=findAgain;
 $('endpointLow').onclick=()=>selectEndpoint('low');$('endpointHigh').onclick=()=>selectEndpoint('high');$('endpointAccept').onclick=acceptEndpoint;$('endpointRetry').onclick=retryEndpoint;
 $('learnNext').onclick=()=>go('range');$('guideNext').onclick=()=>go('calibrate');$('atlasTrain').onclick=()=>guided()?go('train'):expert('train');$('playgroundMic').onclick=async()=>{if(stream)stopMic();else await startMic();refresh()};$('finishRepeat').onclick=beginPractice;$('finishHome').onclick=showHome;$('finishCalibrate').onclick=()=>expert('calibrate');$('finishExplore').onclick=()=>expert('lab');
 $('finishWithoutSaving').onclick=()=>{if(lastResult){const unsaved={...lastResult,effort:$('effort').value||null};lastResult=null;roundComplete(unsaved,false)}};
 window.VoxWelcome={guided,finding,frame,cancelFinder,rangeSaved,trainingPhase,roundSaved:roundSavedHandler,refresh,onView,renderDiscovery,liveRange,suggestedPreset,reset:()=>{confirmed=null;round=null;roundSaved=false;stage='find';endpointKind='low';endpointPending=null;finder=null;startingFinder=false;discoveryKey='';refreshHome();refresh()}};
 setMode('home');refreshHome();refresh()
})();
