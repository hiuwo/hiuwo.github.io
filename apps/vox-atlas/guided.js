'use strict';
/* Guided workflow and visualisation. All recordings, analysis, and comparisons stay local. */
const R=VoxRegister;
const descriptions={
 'Chest-like':'Use an easy, familiar spoken-like sung vowel. Do not press or increase volume.',
 'Head-like':'Use your familiar lighter, ringing head-like coordination on an easy note. Labels vary by singer.',
 'Falsetto-like':'Use a familiar light falsetto-like sound, if you know it. Do not squeeze or force air.',
 'Mix-like':'Only record if you already recognise a comfortable mix-like sound. Do not manufacture a mix by forcing the note.'
};
const palette={'Chest-like':'#f1b385','Head-like':'#74c5e9','Falsetto-like':'#c1a6ec','Mix-like':'#a5d685'};
let selectedLabel='Chest-like',pendingRange=null,pendingCal=null,reviewURL=null,captureSerial=0,guideSerial=0,guidePlaying=null,guideEnds=0,registerWindow=[],registerLive=null,liveVowel=null,latestTick=-1,lastMatchUpdate=0,anatomyDemo=null,mouthDemo=null;
let rangeChosen=false,calChosen=false;
const guideMap={range:{pitch:'rangeTarget',vowel:'rangeVowel',play:'rangePlay',capture:'rangeCapture',status:'rangeGuideStatus'},cal:{pitch:'calPitch',vowel:'calVowel',play:'calPlay',capture:'calCapture',status:'calGuideStatus'},clip:{pitch:'clipPitch',vowel:'clipVowel',play:'clipPlay',capture:'record'}};
const readyGuides={range:null,cal:null,clip:null};
function currentTarget(kind){const g=guideMap[kind];return {m:Number($(g.pitch).value),vowel:$(g.vowel).value}}
function guideKey(kind){const a=currentTarget(kind);return a.m+'-'+a.vowel+(kind==='cal'?'-'+selectedLabel:'')}
function guideReady(kind){return readyGuides[kind]===guideKey(kind)&&guidePlaying===null&&performance.now()>mutedUntil}
function invalidateGuide(kind){readyGuides[kind]=null;if(guidePlaying===kind){guideSerial++;guidePlaying=null;silence();mutedUntil=performance.now()+300}}
function refreshGuideButtons(){
 for(const kind of Object.keys(guideMap)){const g=guideMap[kind],pending=kind==='range'?!!pendingRange:kind==='cal'?!!pendingCal:false,busy=!!cal||!!work||!!recording||guidePlaying!==null||startingMic||!!window.VoxWelcome?.finding();
  $(g.play).disabled=busy||pending;$(g.capture).disabled=busy||pending;
  $(g.pitch).disabled=!!cal||!!work||!!recording||pending||!!window.VoxWelcome?.finding();$(g.vowel).disabled=$(g.pitch).disabled;
  if(g.status&&!cal){$(g.status).textContent=pending?'REVIEW':guidePlaying===kind?'GUIDE PLAYING':'READY TO RECORD'}
 }
 $('rangeCancel').disabled=cal?.kind!=='range';$('calCancel').disabled=cal?.kind!=='cal';
 $('rangeDown').disabled=$('rangeTarget').disabled||Number($('rangeTarget').value)<=34;$('rangeUp').disabled=$('rangeTarget').disabled||Number($('rangeTarget').value)>=84;
 $('calSuggest').disabled=!!cal||!!pendingCal||guidePlaying!==null||!!recording||!!work;$('voiceGuide').disabled=$('calSuggest').disabled;$('nextRegister').disabled=$('calSuggest').disabled;window.VoxWelcome?.refresh();window.VoxInstrument?.sync();
}
function fillNotes(id,defaultM){const s=$(id);for(let n=84;n>=34;n--){const o=document.createElement('option');o.value=n;o.textContent=note(n)+' · '+hz(n).toFixed(0)+' Hz';s.append(o)}s.value=clamp(defaultM,34,84)}
function centralNote(){const v=profile.comfort.length?profile.comfort:observed();return v.length?clamp(Math.round(v[Math.floor(v.length/2)]),34,84):57}
function refreshTarget(kind){let t=currentTarget(kind);if(kind==='range'){$('rangeTargetDisplay').textContent=note(t.m);$('rangeTargetHz').textContent=hz(t.m).toFixed(1)+' Hz'}else if(kind==='cal'){$('calTargetDisplay').textContent=note(t.m);$('calTargetHz').textContent=hz(t.m).toFixed(1)+' Hz'}}
function changeTarget(kind){invalidateGuide(kind);refreshTarget(kind);refreshGuideButtons();if(kind==='cal'){renderSamplePlan();window.VoxInstrument?.renderMap()}}
function vowelTone(m,key,length=1.15){
 const fk=R.vowels[key]||R.vowels.oo, f=hz(m),when=ac.currentTime+.035,g=ac.createGain();
 g.connect(ac.destination);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.11,when+.06);g.gain.setValueAtTime(.11,when+length-.16);g.gain.exponentialRampToValueAtTime(.0001,when+length);
 let parts=[];for(let k=1;k<=Math.min(20,Math.floor(5200/f));k++){let h=k*f;
 const w=(.17+1.3*Math.exp(-.5*((h-fk.f1)/150)**2)+.65*Math.exp(-.5*((h-fk.f2)/220)**2)+.2*Math.exp(-.5*((h-2900)/450)**2))/k;parts.push(w)}
 const sum=parts.reduce((a,b)=>a+b,0);parts.forEach((v,k)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*(k+1);a.gain.value=v/sum;o.connect(a).connect(g);o.start(when);o.stop(when+length+.015);sounding.add(o);o.onended=()=>{sounding.delete(o);o.disconnect();a.disconnect()}});setTimeout(()=>{try{g.disconnect()}catch{}},(length+.25)*1000)
}
async function playGuide(kind){
 if(cal||work||recording||startingMic||window.VoxWelcome?.finding())return;
 if(guidePlaying!==null)invalidateGuide(guidePlaying);
 if((kind==='range'&&pendingRange)||(kind==='cal'&&pendingCal))return;
 const token=++guideSerial,key=guideKey(kind),t=currentTarget(kind);guidePlaying=kind;readyGuides[kind]=null;refreshGuideButtons();
 try{await ensureAudio();if(token!==guideSerial)return;silence();guideEnds=performance.now()+1650;mutedUntil=guideEnds;vowelTone(t.m,t.vowel);const msg=note(t.m)+' · '+R.vowels[t.vowel].label+' guide playing…';
  if(kind==='range')$('rangeStatusText').textContent=msg;else if(kind==='cal')$('calStatus').textContent=msg;else $('recordStatus').textContent=msg;
  setTimeout(()=>{if(token!==guideSerial)return;guidePlaying=null;if(guideKey(kind)===key)readyGuides[kind]=key;const msg='Guide finished. Record when ready; keep the same comfortable note and vowel.';if(kind==='range')$('rangeStatusText').textContent=msg;else if(kind==='cal')$('calStatus').textContent=msg;else $('recordStatus').textContent=msg;refreshGuideButtons()},1710)
 }catch(e){guidePlaying=null;notice(e.message);refreshGuideButtons()}
}
function startPreview(a){if(!('MediaRecorder' in window))return;try{const r=new MediaRecorder(stream);a.parts=[];a.rec=r;r.ondataavailable=e=>{if(e.data.size)a.parts.push(e.data)};r.onstop=()=>{
  if(!pendingCal||pendingCal.id!==a.id||!a.parts.length)return;
  if(reviewURL)URL.revokeObjectURL(reviewURL);reviewURL=URL.createObjectURL(new Blob(a.parts,{type:r.mimeType||a.parts[0].type}));$('calReviewAudio').src=reviewURL;$('calReviewAudio').hidden=false
 };r.start()}catch(e){}}
function canCapture(kind){return !cal&&!work&&!recording&&!startingMic&&guidePlaying===null&&!window.VoxWelcome?.finding()&&!(kind==='cal'?pendingCal:pendingRange)}
async function startGuided(kind){if(!canCapture(kind))return;const key=guideKey(kind);if(!await startMic()){refreshGuideButtons();return}if(!canCapture(kind)||key!==guideKey(kind))return;
 const t=currentTarget(kind);cal={id:++captureSerial,kind,label:selectedLabel,target:t.m,vowel:t.vowel,started:performance.now(),seconds:0,frames:[],attempt:0,errors:[],consecutive:0};readyGuides[kind]=null;notice('');if(kind==='cal')startPreview(cal);
 const g=guideMap[kind];$(g.status).textContent='LISTENING';if(kind==='range'){$('rangeBar').style.width='0%';$('rangeStatusText').textContent='Sing now, gently. Hold the note for about two seconds.'}else{$('calBar').style.width='0%';$('calStatus').textContent='Sing now. Sustain the intended note, vowel and coordination.'}
 refreshGuideButtons();renderCalibration();
}
function guidedFrame(t,dt){if(!cal)return;const a=cal,elapsed=(t-a.started)/1000,match=cur?Math.abs((cur.m-a.target)*100):Infinity,good=!!cur&&!!cur.register&&match<=85&&cur.period>=.75&&cur.db<-3&&cur.db>-58;
 const heard=a.kind==='range'?'rangeHeard':'calHeard',qual=a.kind==='range'?'rangeMatch':'calQuality',bar=a.kind==='range'?'rangeBar':'calBar',status=a.kind==='range'?'rangeStatusText':'calStatus';
 $(heard).textContent=cur?'Your note: '+note(cur.m)+' · '+cur.f.toFixed(1)+' Hz':'Your note: —';$(qual).textContent=good?'Matched':cur?(match>85?(cur.m<a.target?'Too low':'Too high'):'Hold steady'):'Waiting…';
 if(elapsed>.12){a.attempt+=dt;if(good){a.consecutive+=dt;if(a.consecutive>=.14){a.seconds+=dt;a.frames.push(cur.register);a.errors.push(match)}}else a.consecutive=0}
 const needed=a.kind==='cal'?2.1:1.55;$(bar).style.width=clamp(a.seconds/needed*100,0,100)+'%';
 $(status).textContent=good?'Stable matched audio · '+a.seconds.toFixed(1)+' / '+needed.toFixed(1)+' s':cur?'Match '+note(a.target)+' gently, or stop and choose another note.':'Waiting for voiced audio. Try a quiet room and a comfortable tone.';
 if(a.seconds>=needed)finishGuided(true);else if(elapsed>7)finishGuided(false)
}
function stopPreview(a){if(a?.rec&&a.rec.state!=='inactive'){try{a.rec.stop()}catch{}}}
function finishGuided(success){
 if(!cal)return;const a=cal;cal=null;
 const needed=a.kind==='cal'?2.1:1.55,stat=R.aggregate(a.frames);
 const ok=success&&a.seconds>=needed-.03&&a.frames.length>=10&&Number.isFinite(stat.m);
 if(a.kind==='range'){
  $('rangeGuideStatus').textContent=ok?'REVIEW':'TRY ANOTHER NOTE';
  if(ok){pendingRange={m:a.target,date:new Date().toISOString(),error:Math.round(R.median(a.errors)),detected:stat.m,seconds:a.seconds};$('rangeResult').hidden=false;$('rangeResultTitle').textContent=note(a.target)+' captured';$('rangeResultText').textContent='Median pitch error '+pendingRange.error+'¢. How did the note feel?';$('rangeStatusText').textContent='Review and rate this note.'}
  else{$('rangeStatusText').textContent='Not enough reliable matched audio. Try another comfortable pitch or listen to the guide.';$('rangeBar').style.width='0%'}
 }else{
  if(ok){pendingCal={id:a.id,label:a.label,target:a.target,vowel:a.vowel,data:stat,date:new Date().toISOString(),seconds:a.seconds,error:Math.round(R.median(a.errors))};$('calReview').hidden=false;$('calReviewText').textContent=a.label+' · '+note(a.target)+' · '+R.vowels[a.vowel].label+' · '+a.seconds.toFixed(1)+' s of matched audio. Median pitch error '+pendingCal.error+'¢.';$('calStatus').textContent='Review, listen back if available, and accept only a correctly labelled easy take.'}
  else{$('calStatus').textContent='Not enough matched reliable audio. No sample saved. Try another pitch, use the guide if helpful or take a break.';$('calBar').style.width='0%'}
  stopPreview(a)
 }
 refreshGuideButtons();renderCalibration()
}
function cancelGuided(){if(!cal)return;const a=cal;cal=null;stopPreview(a);if(a.kind==='range'){$('rangeStatusText').textContent='Capture stopped. Nothing saved.';$('rangeBar').style.width='0%'}else{$('calStatus').textContent='Capture stopped. Nothing saved.';$('calBar').style.width='0%'}refreshGuideButtons();renderCalibration()}
function closeReview(){const audio=$('calReviewAudio');audio.pause();audio.removeAttribute('src');audio.load();audio.hidden=true;if(reviewURL){URL.revokeObjectURL(reviewURL);reviewURL=null}$('calReview').hidden=true;pendingCal=null}
function clearPending(){pendingRange=null;$('rangeResult').hidden=true;closeReview();Object.keys(readyGuides).forEach(invalidateGuide);refreshGuideButtons()}
function saveRange(feeling){if(!pendingRange)return;const r=pendingRange,n=r.m;
 if(feeling!=='discard'){profile.rangeChecks[n]={...r,feeling};profile.notes[n]=Math.max(profile.notes[n]||0,r.seconds);if(feeling==='comfortable'&&!profile.comfort.includes(n)){profile.comfort.push(n);profile.comfort.sort((a,b)=>a-b)}else if(feeling==='effort'){profile.comfort=profile.comfort.filter(x=>x!==n)}save();
 $('rangeStatusText').textContent=note(n)+' saved as '+(feeling==='comfortable'?'comfortable':'matched, with some effort')+'. '+(feeling==='comfortable'?'Choose an adjacent note only if appropriate.':'Stay within your comfortable area.')}
 else $('rangeStatusText').textContent='Guided result discarded. Other live observations may remain.';
 pendingRange=null;$('rangeResult').hidden=true;$('rangeBar').style.width='0%';renderGuidedRange();window.VoxWelcome?.rangeSaved(feeling,n);refreshGuideButtons()
}
function renderGuidedRange(){const values=Object.values(profile.rangeChecks).sort((a,b)=>a.m-b.m);$('rangeTestCount').textContent=values.length+' guided note'+(values.length===1?'':'s');$('rangeSeen').textContent=rangeStr(observed());$('rangeComfortNow').textContent=rangeStr(profile.comfort);const list=$('guidedNotes');list.replaceChildren();for(const r of values){const b=document.createElement('button');b.className='note-chip '+(r.feeling==='comfortable'?'comfort':'effort');b.textContent=note(r.m)+(r.feeling==='comfortable'?' ✓':' · effort');b.onclick=()=>{if(cal||pendingRange)return;$('rangeTarget').value=r.m;changeTarget('range');playGuide('range')};list.append(b)}if(!values.length){let p=document.createElement('span');p.className='fine';p.textContent='Your confirmed notes will appear here.';list.append(p)}renderRangeValues()}
function sameLabel(l){return profile.registerTakes.filter(x=>x.label===l)}
function labelDetail(label){const v=sameLabel(label),pitches=new Set(v.map(t=>t.target)),vowels=new Set(v.map(t=>t.vowel));return {count:v.length,pitches:pitches.size,vowels:vowels.size,ready:pitches.size>=3}}
function renderCalibration(){
 const cont=$('calibrationCards');cont.replaceChildren();
 for(const label of REF_LABELS){const d=labelDetail(label),b=document.createElement('button');b.className='cal-card v2'+(label===selectedLabel?' selected':'');b.disabled=!!cal||!!pendingCal||!!recording||!!work||guidePlaying!==null;b.setAttribute('aria-pressed',label===selectedLabel);
 const title=document.createElement('strong');title.textContent=label;const counter=document.createElement('span');counter.className='meta';counter.textContent=d.ready?d.pitches+' pitches · saved':d.pitches+' / 3 pitches';const met=document.createElement('div');met.className='meter';const fill=document.createElement('i');fill.style.width=clamp(d.pitches/3*100,0,100)+'%';met.append(fill);const detail=document.createElement('span');detail.className='meta';detail.textContent=d.pitches+' pitches · '+d.vowels+' vowels'+(d.ready?' · sampled':'');b.append(title,counter,met,detail);b.onclick=()=>{if(cal||pendingCal||work||recording||guidePlaying!==null)return;selectedLabel=label;invalidateGuide('cal');suggestCalibration();renderCalibration()};cont.append(b)
 }
 $('referenceCount').textContent=REF_LABELS.filter(l=>labelDetail(l).ready).length+' / 4 sampled';
 const count=labelDetail(selectedLabel).pitches;$('calTitle').textContent=selectedLabel+' · '+(count>=3?'extra sample':'note '+(count+1)+' of 3');$('calInstruction').textContent=descriptions[selectedLabel];
 renderPitchGuide();renderSamplePlan();
 const next=REF_LABELS.find(l=>l!==selectedLabel&&!labelDetail(l).ready);$('nextRegister').hidden=count<3||!next;$('nextRegister').textContent=next?'Next: '+next+' →':'Next register →';
 const list=$('calHistory');list.replaceChildren();const takes=sameLabel(selectedLabel).slice().reverse();if(!takes.length){const p=document.createElement('p');p.className='fine';p.textContent='No independent takes for this label yet.';list.append(p)}
 for(const t of takes.slice(0,12)){const row=document.createElement('div');row.className='session';const item=document.createElement('div'),title=document.createElement('b'),meta=document.createElement('span');title.textContent=note(t.target)+' · '+t.vowel.toUpperCase();meta.textContent=t.seconds.toFixed(1)+' s · H1−H2 '+t.data.raw12.toFixed(1)+' dB';item.append(title,meta);const remove=document.createElement('button');remove.className='text-button';remove.textContent='Remove';remove.disabled=!!cal||!!pendingCal;remove.onclick=()=>{if(confirm('Remove this calibration take?')){profile.registerTakes=profile.registerTakes.filter(z=>z.id!==t.id);save();renderCalibration();renderAtlasCalibration()}};row.append(item,remove);list.append(row)}
 refreshGuideButtons()
}
function renderAtlasCalibration(){const list=$('atlasCalSummary');list.replaceChildren();for(const l of REF_LABELS){const d=labelDetail(l),a=document.createElement('div');a.className='cal-card';const title=document.createElement('strong');title.textContent=l;const meta=document.createElement('small');meta.textContent=d.count+' takes · '+d.pitches+' pitches · '+d.vowels+' vowels';a.append(title,meta);list.append(a)}}
// Flexible practice starting points, not physiological boundaries or voice classification.
const pitchPresets={
 bass:{'Chest-like':[48,51,54],'Mix-like':[54,56,58],'Head-like':[58,60,63],'Falsetto-like':[58,62,65]},
 baritone:{'Chest-like':[51,54,57],'Mix-like':[57,59,61],'Head-like':[60,62,65],'Falsetto-like':[60,64,67]},
 tenor:{'Chest-like':[54,57,60],'Mix-like':[60,62,64],'Head-like':[63,65,68],'Falsetto-like':[63,67,69]},
 contralto:{'Chest-like':[52,55,59],'Mix-like':[59,62,65],'Head-like':[64,67,71],'Falsetto-like':[64,67,71]},
 mezzo:{'Chest-like':[55,57,60],'Mix-like':[60,64,67],'Head-like':[65,69,72],'Falsetto-like':[65,69,72]},
 soprano:{'Chest-like':[55,59,62],'Mix-like':[62,65,69],'Head-like':[67,71,74],'Falsetto-like':[67,71,74]}
};
pitchPresets.male=pitchPresets.baritone;pitchPresets.female=pitchPresets.mezzo;pitchPresets.auto=pitchPresets.male;
function presetName(){const v=profile.pitchGuide;if(v!=='auto'&&pitchPresets[v])return v;const suggestion=window.VoxWelcome?.suggestedPreset();if(suggestion&&pitchPresets[suggestion])return suggestion;const c=profile.comfort.slice().sort((a,b)=>a-b);return c.length&&R.median(c)>=61?'female':'male'}
function pitchPlan(label=selectedLabel){
 const anchors=pitchPresets[presetName()][label].slice(),lo=anchors[0],hi=anchors.at(-1),confirmed=profile.comfort;
 const n=anchors.filter(m=>confirmed.includes(m)).length,automatic=!profile.pitchGuide||profile.pitchGuide==='auto';
 return {anchors,lo,hi,context:(automatic?'Auto suggested '+(window.VoxWelcome?.suggestedPreset()?presetName().replace('mezzo','mezzo-soprano'):(presetName()==='female'?'higher':'lower'))+' practice guide. ':'')+(n?n+' suggested note'+(n===1?'':'s')+' already confirmed comfortable. ':'')+'Use the piano to adjust or skip any uncomfortable pitch.'}
}
function renderPitchGuide(){const plan=pitchPlan();$('guideRange').textContent=note(plan.lo)+' – '+note(plan.hi);$('guideRangeHint').textContent=plan.context;window.VoxInstrument?.renderMap()}
function renderSamplePlan(){
 const plan=pitchPlan(),existing=sameLabel(selectedLabel),el=$('samplePlan');el.replaceChildren();
 plan.anchors.forEach((m,i)=>{const done=existing.some(t=>t.target===m),b=document.createElement('button');b.className='sample-step'+(done?' done':'')+(m===Number($('calPitch').value)?' next':'');b.type='button';b.disabled=$('calPitch').disabled;
 const k=document.createElement('span'),n=document.createElement('strong');k.textContent=(done?'✓ ':'')+'Note '+(i+1);n.textContent=note(m)+' · AH';b.append(k,n);b.onclick=()=>{if($('calPitch').disabled)return;$('calPitch').value=m;$('calVowel').value='ah';changeTarget('cal');renderSamplePlan();playGuide('cal')};el.append(b)})
}
function suggestCalibration(){
 const {anchors}=pitchPlan(),existing=sameLabel(selectedLabel),done=new Set(existing.map(t=>t.target)),count=done.size;
 const candidates=anchors.filter(m=>!done.has(m));let m=candidates[0]??anchors[1],v='ah';
 if(count>=3){
  // Offer a repeated same-note AH contrast if another register has a recording here.
  const overlap=anchors.filter(n=>profile.registerTakes.some(t=>t.label!==selectedLabel&&t.vowel==='ah'&&t.target===n));
  if(overlap.length)m=overlap.sort((a,b)=>existing.filter(t=>t.target===a&&t.vowel==='ah').length-existing.filter(t=>t.target===b&&t.vowel==='ah').length)[0]
 }
 $('calPitch').value=m;$('calVowel').value=v;changeTarget('cal');
 $('calStatus').textContent=(count<3?'Suggested sample: ':'Optional repeat: ')+note(m)+' · '+R.vowels[v].label+'. Choose an easier note or skip if needed. Tap a piano key to hear its guide if needed.';
 renderPitchGuide();renderSamplePlan()
}
function acceptCal(){if(!pendingCal)return;
 const t={...pendingCal,id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)};
 profile.registerTakes.push(t);profile.registerTakes=profile.registerTakes.slice(-240);save();closeReview();invalidateGuide('cal');$('calBar').style.width='0%';suggestCalibration();renderCalibration();renderAtlasCalibration();notice(t.label+' sample saved. '+(labelDetail(t.label).ready?'Three pitches saved — try another familiar register.':'Try another comfortable pitch.'))
}
function updateRegisterLive(){
 const s=cur?.register;
 if(s&&cur.t!==latestTick){latestTick=cur.t;registerWindow.push(s);if(registerWindow.length>6)registerWindow.shift()}
 if(!s){registerWindow=[];registerLive=null;liveVowel=null}
 else{
  const sm=R.aggregate(registerWindow);liveVowel=R.inferVowel(sm,profile.registerTakes);registerLive=profile.experimentalRegister===true&&registerWindow.length>=5&&Math.max(...registerWindow.map(f=>f.m))-Math.min(...registerWindow.map(f=>f.m))<=.8?R.comparePaired(sm,profile.registerTakes,REF_LABELS,$('liveVowel').value||null):null;
 }
 const res=registerLive,valid=!!s,enabled=profile.experimentalRegister===true;
 $('registerPanel')?.classList.toggle('experimental-off',!enabled);
 $('register').textContent=!enabled?'Matching disabled':!valid?'Awaiting voice':res?.label?'Closest sample: '+res.label:'No reliable comparison';
 $('similarity').textContent=!enabled?'Microphone-only register recognition is unreliable. Enable only to explore acoustic similarities.':!valid?'Sing a sustained vowel you calibrated.':res?.reason||'Wait for a steady note.';
 const ctx=$('liveVowel').value,v=ctx?R.vowels[ctx].label+' (selected)':liveVowel?.key?liveVowel.label+' (approximate)':'unresolved';
 $('matchContext').textContent=enabled?'Vowel: '+v+'. A closest sample is not a register diagnosis.':'Pitch, harmonics and resonance remain available without register prediction.';
 $('anatomyRegister').textContent=enabled?(res?.label?'Sample: '+res.label:'Unresolved'):'Disabled';$('mouthVowel').textContent=liveVowel?.key?liveVowel.label:'—';$('mouthEvidence').textContent=liveVowel?.key?(liveVowel.personal?'Personal F1/F2':'Approx. F1/F2'):valid?'Unresolved':'Waiting';
 if(performance.now()-lastMatchUpdate>190||!valid){lastMatchUpdate=performance.now();const box=$('matchBars');box.replaceChildren();for(const item of (res?.ranked||[])){const line=document.createElement('div');line.className='match-line';const l=document.createElement('span'),m=document.createElement('div'),i=document.createElement('i'),n=document.createElement('strong');l.textContent=item.label;m.className='meter';i.style.width=item.similarity+'%';i.style.background=palette[item.label];m.append(i);n.textContent=item.similarity;line.append(l,m,n);box.append(line)}}
 if(view==='range'){$('rangeSeen').textContent=rangeStr(observed());$('rangeComfortNow').textContent=rangeStr(profile.comfort)}
}
function drawHarmonics(){
 const o=canvas('harmonicChart');if(!o)return;const {g,w,h}=o,L=34,B=h-26,T=12,rr=w-12,X=k=>L+(rr-L)*(k-1)/11,Y=v=>T+(B-T)*clamp(-v/60,0,1);
 for(let d=0;d>=-60;d-=15){g.strokeStyle='#2d4346';g.beginPath();g.moveTo(L,Y(d));g.lineTo(rr,Y(d));g.stroke();gridLabel(g,d+'',5,Y(d)+3)}
 for(let k=1;k<=12;k++)gridLabel(g,'H'+k,X(k)-6,h-7);
 const tracks=(registerLive?.ranked||[]).map(t=>({name:t.label,h:t.best.data.h,color:palette[t.label]}));
 if(registerWindow.length){const f=R.aggregate(registerWindow);tracks.push({name:'Your voice',h:f.h,color:'#eafff3',live:true})}
 for(const a of tracks){g.strokeStyle=a.color;g.lineWidth=a.live?2.7:1.6;g.setLineDash(a.live?[]:[4,3]);g.beginPath();a.h.forEach((v,i)=>i?g.lineTo(X(i+1),Y(v)):g.moveTo(X(i+1),Y(v)));g.stroke();g.setLineDash([]);for(let i=0;i<a.h.length;i++){g.fillStyle=a.color;g.beginPath();g.arc(X(i+1),Y(a.h[i]),a.live?2.8:2,0,Math.PI*2);g.fill()}}
 if(!tracks.length){g.fillStyle='#91aba3';g.font='12px system-ui';g.textAlign='center';g.fillText('Sing a sustained note to see its harmonic fingerprint.',w/2,h/2);g.textAlign='left'}
 const leg=$('harmonicLegend');const labels=tracks.map(a=>a.name).join('|');if(leg.dataset.labels!==labels){leg.dataset.labels=labels;leg.replaceChildren();for(const a of tracks){const s=document.createElement('span'),i=document.createElement('i');i.className='swatch';i.style.background=a.color;s.append(i,document.createTextNode(a.name));leg.append(s)}}
}
function shape(g,fill,stroke,width,fn){g.beginPath();fn(g);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}}
function anatomyText(g,s,x,y,color='#b9d1c7',size=10,align='left'){g.font=size+'px system-ui,sans-serif';g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y);g.textAlign='left'}
function leader(g,from,to,text,align='left',color='#b3cac0'){g.strokeStyle=color;g.lineWidth=.8;g.beginPath();g.moveTo(from[0],from[1]);g.lineTo(to[0],to[1]);g.stroke();anatomyText(g,text,to[0]+(align==='left'?3:-3),to[1]+3,color,10,align)}
function modelPanel(g,x,y,w,h,fn,W=250,H=245){g.save();const k=Math.min(w/W,h/H);g.translate(x+(w-W*k)/2,y+(h-H*k)/2);g.scale(k,k);fn(g);g.restore()}
function drawFoldView(g,pitchNorm,phase,voiced,lightness){
 anatomyText(g,'SUPERIOR VIEW',125,16,'#a4f2c8',11,'center');
 anatomyText(g,'Anterior',125,33,'#9cb7ae',10,'center');
 // Vocal-fold attachment geometry and paired arytenoid cartilages.
 const top=58-pitchNorm*7,bottom=174+pitchNorm*13,opening=voiced?2+4*lightness+(7+6*lightness)*(.5+.5*Math.sin(phase)):20;const bodyWidth=48-11*lightness,edgeWidth=24-8*lightness;
 shape(g,'#512d34','#b38084',1.3,p=>{p.ellipse(125,119,72,86,0,0,Math.PI*2)});
 shape(g,'#170f19','#9b626b',1,p=>{p.ellipse(125,123,47,66,0,0,Math.PI*2)});
 for(const sign of [-1,1]){
  const X=x=>125+sign*x;
  // TA/vocalis core of the fold; medial vocal ligament surface drawn separately.
  shape(g,'#a85660','#dda0a1',.8,p=>{p.moveTo(X(2),top);p.bezierCurveTo(X(24),top+10,X(bodyWidth+2),82,X(bodyWidth),bottom-8);p.quadraticCurveTo(X(bodyWidth-6),bottom+20,X(14),bottom+5);p.quadraticCurveTo(X(opening+8),120,X(2),top);p.closePath()});
  shape(g,'#efbbb5','#ffe1d8',1.1,p=>{p.moveTo(X(1),top);p.bezierCurveTo(X(opening),top+28,X(opening+2),bottom-35,X(14),bottom);p.lineTo(X(edgeWidth-1),bottom+2);p.bezierCurveTo(X(edgeWidth+2),bottom-29,X(edgeWidth),top+25,X(4),top);p.closePath()});
  shape(g,'#7d5460','#d49694',1,p=>{p.ellipse(X(21),bottom+8,13,11,sign*.15,0,Math.PI*2)});
 }
 leader(g,[90,110],[52,82],'TA body','right','#e9a1a0');leader(g,[125,127],[178,111],'Glottis','left','#bad8c4');leader(g,[141,bottom+8],[178,205],'Arytenoid','left','#c9b6bf');
 anatomyText(g,'Posterior',125,231,'#9cb7ae',10,'center')
}
function drawCTView(g,pitchNorm,voiced){
 anatomyText(g,'LATERAL VIEW',125,16,'#a4f2c8',11,'center');anatomyText(g,'Anterior ←',28,34,'#9cb7ae',10);anatomyText(g,'→ Posterior',170,34,'#9cb7ae',10)
 // Cricoid cartilage is represented as a ring section; thyroid tilts around the joint.
 shape(g,'#233a43','#92b7bb',1.7,p=>{p.moveTo(54,175);p.quadraticCurveTo(122,184,186,150);p.lineTo(196,182);p.quadraticCurveTo(128,218,53,197);p.closePath()});
 const angle=-.12-pitchNorm*.20;
 g.save();g.translate(174,154);g.rotate(angle);
 shape(g,'#375a60','#a3c7c6',1.8,p=>{p.moveTo(-123,-74);p.lineTo(-46,-105);p.lineTo(-4,-75);p.lineTo(8,-12);p.lineTo(-65,1);p.lineTo(-121,-32);p.closePath()});
 shape(g,'#5a7776',null,0,p=>{p.moveTo(-106,-73);p.lineTo(-45,-96);p.lineTo(-20,-76);p.lineTo(-84,-63);p.closePath()});
 g.restore();
 const anterior={x:174-110*Math.cos(angle)+28*Math.sin(angle),y:154-110*Math.sin(angle)-28*Math.cos(angle)};
 shape(g,'#b67a64','#f0b092',1,p=>{p.moveTo(anterior.x,anterior.y+22);p.lineTo(74,180);p.lineTo(108,185);p.lineTo(anterior.x+29,anterior.y+27);p.closePath()});
 shape(g,'#dca5a0','#ffdfc9',1.1,p=>{p.moveTo(anterior.x+5,anterior.y);p.lineTo(173,132);p.lineTo(173,140);p.lineTo(anterior.x+5,anterior.y+7);p.closePath()});
 shape(g,'#877777','#c9aaa3',1,p=>p.ellipse(175,136,11,10,0,0,Math.PI*2))
 shape(g,'#e7c8ac', '#2a3737',1,p=>p.arc(174,154,4.5,0,Math.PI*2));
 leader(g,[90,75],[20,52],'Thyroid','left');leader(g,[86,165],[23,151],'CT','left','#f1ba91');leader(g,[122,195],[150,226],'Cricoid','left');leader(g,[137,137],[186,100],'Fold','left','#f5c2b5');anatomyText(g,'Illustrative cartilage tilt',125,241,'#9cb7ae',10,'center');
}
function drawVowel(g,key,active,phase){
 const v=key||'neutral',open=v==='ah'?1:v==='oo'?.38:v==='ee'?.27:.52,round=v==='oo'?1:v==='ee'?.05:.23,front=v==='ee'?1:v==='oo'?.13:.44;
 anatomyText(g,'SAGITTAL MODEL',125,18,'#a4f2c8',11,'center');
 // Side profile faces right; simplified anatomical contours (not inferred geometry).
 const jaw=128+open*31;
 shape(g,'#514440','#d9b6a6',1.2,p=>{p.moveTo(52,36);p.bezierCurveTo(103,8,167,23,181,60);p.lineTo(202,78);p.lineTo(187,86);p.lineTo(191,103);p.quadraticCurveTo(197,111,191,115);p.lineTo(191,119+open*14);p.quadraticCurveTo(201,130+open*13,184,140+open*15);p.quadraticCurveTo(168,jaw+16,138,jaw+20);p.quadraticCurveTo(117,jaw+23,110,206);p.lineTo(74,206);p.lineTo(76,146);p.quadraticCurveTo(52,126,52,36);p.closePath()});
 // Nasal cavity and palate.
 shape(g,'#283e45','#839c97',1,p=>{p.moveTo(104,64);p.bezierCurveTo(136,45,164,65,180,82);p.lineTo(183,93);p.lineTo(136,88);p.lineTo(101,100);p.closePath()});
 shape(g,'#111e24','#c5a295',1.2,p=>{p.moveTo(92,100);p.quadraticCurveTo(131,87,188+round*6,110);p.lineTo(188+round*6,119+open*15);p.quadraticCurveTo(155,jaw+8,110,jaw-2);p.lineTo(99,193);p.lineTo(85,193);p.quadraticCurveTo(93,138,92,100);p.closePath()});
 // Tongue top moves toward palate in front-vowel schematic, or retracts in OO.
 let tx=112+front*49,ty=136-open*6-front*24;
 shape(g,'#b76a71','#e6a2a0',1.1,p=>{p.moveTo(105,jaw-4);p.quadraticCurveTo(103,ty+17,tx,ty);p.quadraticCurveTo(163+front*13,ty+9,181+round*3,122+open*14);p.quadraticCurveTo(155,jaw+8,110,jaw+1);p.closePath()});
 shape(g,'#d58c85','#f0b4a4',1,p=>{p.moveTo(185,109);p.quadraticCurveTo(199+round*14,106,196+round*13,113);p.lineTo(185,116);p.closePath();p.moveTo(185,119+open*14);p.quadraticCurveTo(200+round*13,118+open*15,195+round*13,126+open*15);p.lineTo(184,128+open*16);p.closePath()});
 shape(g,'#ebcbb7','#f0cab9',.8,p=>{p.moveTo(87,192);p.lineTo(101,192);p.lineTo(100,200);p.lineTo(87,200);p.closePath()});
 leader(g,[146,97],[193,72],'Palate','left');leader(g,[tx,ty+4],[52,127],'Tongue','right','#f2b0a5');leader(g,[150,jaw+10],[189,199],'Jaw','left');leader(g,[94,193],[23,221],'Larynx','left');
 if(active){const yy=183-((phase*14)%64);shape(g,'#b5f4cd',null,0,p=>p.arc(95,yy,2.7,0,Math.PI*2))}
 anatomyText(g,'Typical vowel configuration',125,240,'#a3bcb1',10,'center')
}
function drawLips(g,key){
 const open=key==='ah'?1:key==='oo'?.42:key==='ee'?.3:.48,round=key==='oo'?1:key==='ee'?0:.28,w=50-17*round,h=9+open*23;
 anatomyText(g,'FRONT VIEW',125,18,'#a4f2c8',11,'center');
 shape(g,'#554144','#c29e8f',1,p=>{p.ellipse(125,124,78,83,0,0,Math.PI*2)});
 shape(g,'#b87678','#f3b3a9',1.3,p=>{p.moveTo(125-w-11,130);p.bezierCurveTo(125-w*.6,130-h-16,125-12,130-h-12,125,130-h-6);p.bezierCurveTo(125+12,130-h-12,125+w*.6,130-h-16,125+w+11,130);p.bezierCurveTo(125+w*.5,130+h+16,125-w*.5,130+h+16,125-w-11,130);p.closePath()});
 shape(g,'#221622','#e3bbb4',.9,p=>p.ellipse(125,130,w,h,0,0,Math.PI*2));
 if(open>.5){shape(g,'#ba777b',null,0,p=>{p.ellipse(125,130+h*.54,w*.64,h*.31,0,0,Math.PI*2)})}
 anatomyText(g,key?R.vowels[key].label:'Neutral example',125,223,'#a4f2c8',14,'center');anatomyText(g,'Illustrative, not camera tracking',125,240,'#9cb7ae',10,'center')
}
let smoothPitch=.35,smoothKey=null,lastArt=0,smoothLight=.5;
function drawAnatomy(t){
 if(view!=='lab')return;let f=cur?.f,voiced=!!cur,demo=!voiced&&!!anatomyDemo;
 if(demo)f=anatomyDemo==='low'?130.8:392;
 const active=voiced||demo,goal=active?clamp((Math.log2(f/85))/2.6,0,1):.35;smoothPitch+=.18*(goal-smoothPitch);const style=null;const light=style==='Chest-like'?.18:style==='Falsetto-like'?.85:style==='Mix-like'?.48:.50;smoothLight+=.12*(light-smoothLight);
 const phase=t/1000*2*Math.PI*(1.6+smoothPitch*2.1);
 const a=canvas('foldAnimation');if(a){const {g,w,h}=a,wide=w>=400;const half=wide?w/2:h/2;if(wide){modelPanel(g,0,12,half,h-28,z=>drawFoldView(z,smoothPitch,phase,active,smoothLight));modelPanel(g,half,12,half,h-28,z=>drawCTView(z,smoothPitch,active));g.strokeStyle='#385251';g.beginPath();g.moveTo(half,30);g.lineTo(half,h-28);g.stroke()}else{modelPanel(g,0,7,w,half-10,z=>drawFoldView(z,smoothPitch,phase,active,smoothLight));modelPanel(g,0,half,w,half-14,z=>drawCTView(z,smoothPitch,active))}
 anatomyText(g,voiced?(style?'ILLUSTRATIVE '+style.toUpperCase()+' PATTERN':'LIVE PITCH-DRIVEN MODEL'):demo?'DEMONSTRATION · '+Math.round(f)+' Hz':'REST / NO VOICE DETECTED',w/2,h-7,'#b3dccc',10,'center')}
 const key=voiced?liveVowel?.key:mouthDemo;if(key!==smoothKey)smoothKey=key;
 const b=canvas('mouthAnimation');if(b){const {g,w,h}=b,wide=w>=400,half=wide?w/2:h/2;
 if(wide){modelPanel(g,0,12,half,h-27,z=>drawVowel(z,smoothKey,active,phase));modelPanel(g,half,12,half,h-27,z=>drawLips(z,smoothKey))}else{modelPanel(g,0,7,w,half-10,z=>drawVowel(z,smoothKey,active,phase));modelPanel(g,0,half,w,half-14,z=>drawLips(z,smoothKey))}
 anatomyText(g,voiced?(key?'ACOUSTIC VOWEL MODEL':'VOWEL UNRESOLVED'):mouthDemo?'DEMO VOWEL':'NEUTRAL EXAMPLE',w/2,h-7,'#b3dccc',10,'center')}
}
function animation(t){requestAnimationFrame(animation);if(view==='lab'&&t-lastArt>48){lastArt=t;drawAnatomy(t)}}
document.querySelectorAll('[data-anatomy]').forEach(b=>b.onclick=()=>{anatomyDemo=b.dataset.anatomy==='rest'?null:b.dataset.anatomy;drawAnatomy(performance.now())});
document.querySelectorAll('[data-mouth]').forEach(b=>b.onclick=()=>{mouthDemo=b.dataset.mouth;drawAnatomy(performance.now())});
$('rangeDown').onclick=()=>{$('rangeTarget').value=clamp(Number($('rangeTarget').value)-1,34,84);changeTarget('range');playGuide('range')};
$('rangeUp').onclick=()=>{$('rangeTarget').value=clamp(Number($('rangeTarget').value)+1,34,84);changeTarget('range');playGuide('range')};
$('rangeCapture').onclick=()=>startGuided('range');$('calCapture').onclick=()=>startGuided('cal');
$('rangeCancel').onclick=$('calCancel').onclick=cancelGuided;
$('rangeComfort').onclick=()=>saveRange('comfortable');$('rangeEffort').onclick=()=>saveRange('effort');$('rangeSkip').onclick=()=>saveRange('discard');
$('calSave').onclick=acceptCal;$('calDiscard').onclick=()=>{closeReview();invalidateGuide('cal');$('calBar').style.width='0%';$('calStatus').textContent='Sample discarded. Record again when ready.';renderCalibration()};
$('nextRegister').onclick=()=>{if(cal||pendingCal||work||recording||guidePlaying!==null)return;const next=REF_LABELS.find(l=>l!==selectedLabel&&!labelDetail(l).ready);if(next){selectedLabel=next;suggestCalibration();renderCalibration()}};
$('calSuggest').onclick=suggestCalibration;$('voiceGuide').value=pitchPresets[profile.pitchGuide]?profile.pitchGuide:'auto';$('voiceGuide').onchange=()=>{profile.pitchGuide=$('voiceGuide').value;save();suggestCalibration();renderCalibration()};$('liveVowel').onchange=updateRegisterLive;const ex=$('enableExperimental');if(ex){ex.checked=profile.experimentalRegister===true;ex.onchange=()=>{profile.experimentalRegister=ex.checked;save();registerLive=null;updateRegisterLive();renderCharts()}}
$('calReviewAudio').addEventListener('play',()=>{mutedUntil=performance.now()+Math.max(8000,($('calReviewAudio').duration||10)*1000+400)});
for(const e of ['ended','pause'])$('calReviewAudio').addEventListener(e,()=>{mutedUntil=performance.now()+300;setTimeout(refreshGuideButtons,350)});
for(const kind of Object.keys(guideMap)){const g=guideMap[kind];fillNotes(g.pitch,centralNote());$(g.pitch).onchange=()=>changeTarget(kind);$(g.vowel).onchange=()=>changeTarget(kind);$(g.play).onclick=()=>playGuide(kind);refreshTarget(kind)}
initAtlas();renderGuidedRange();suggestCalibration();renderCalibration();renderAtlasCalibration();refreshGuideButtons();requestAnimationFrame(animation);
function drawVowelSpace(id){
 const o=canvas(id);if(!o)return;const{g,w,h}=o,L=48,T=16,Rt=w-20,B=h-28;
 const X=f=>L+(Rt-L)*clamp((3200-f)/2550,0,1),Y=f=>T+(B-T)*clamp((f-150)/1000,0,1);
 for(let f=500;f<=3000;f+=500){if(f<650)continue;const x=X(f);g.strokeStyle='#30454a';g.beginPath();g.moveTo(x,T);g.lineTo(x,B);g.stroke();gridLabel(g,String(f),x-12,h-9)}
 for(let f=200;f<=1100;f+=200){const y=Y(f);g.strokeStyle='#30454a';g.beginPath();g.moveTo(L,y);g.lineTo(Rt,y);g.stroke();gridLabel(g,String(f),8,y+3)}
 gridLabel(g,'F1 ↓',5,11,'#b2cfc1');gridLabel(g,'F2 → lower',Math.max(L,w-94),h-9,'#b2cfc1');
 const vc={oo:'#a8c9ed',ah:'#efa98e',ee:'#c0a9ea'};
 for(const [key,p] of Object.entries(VoxRegister.vowels)){const x=X(p.f2),y=Y(p.f1);g.strokeStyle=vc[key];g.lineWidth=1.5;g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.moveTo(x,y-4);g.lineTo(x,y+4);g.stroke();gridLabel(g,p.label,x+6,y-7,vc[key])}
 for(const t of profile.registerTakes){const a=t.data;if(!Number.isFinite(a.f1)||!Number.isFinite(a.f2))continue;g.fillStyle=vc[t.vowel]+'aa';g.beginPath();g.arc(X(a.f2),Y(a.f1),3,0,Math.PI*2);g.fill()}
 const a=registerWindow.length?R.aggregate(registerWindow):null;if(a&&Number.isFinite(a.f1)&&Number.isFinite(a.f2)){const x=X(a.f2),y=Y(a.f1);g.strokeStyle='#e4ffef';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.stroke();g.fillStyle='#e4ffef';g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill();gridLabel(g,'Live',x+11,y+4,'#e4ffef')}
}
