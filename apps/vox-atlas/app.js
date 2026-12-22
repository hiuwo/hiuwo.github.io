'use strict';
const $=id=>document.getElementById(id), D=VoxDSP, {clamp,midi,hz,note}=D;
const REF_LABELS=['Chest-like','Head-like','Falsetto-like','Mix-like'];
const fresh=()=>({version:1,modelVersion:2,pitchGuide:'auto',discoveryHum:null,experimentalRegister:false,notes:{},comfort:[],bridges:[],refs:Object.fromEntries(REF_LABELS.map(x=>[x,[]])),registerTakes:[],rangeChecks:{},sessions:[]});
const KEY='vox-atlas-profile-v1';
let profile=fresh();
try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&p.version===1)profile={...fresh(),...p,refs:{...fresh().refs,...p.refs}}}catch(e){}
let storageError=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(profile))}catch(e){if(!storageError){storageError=true;notice('Profile could not be saved. Browser storage may be unavailable. Export your profile before leaving.')}}}
function notice(s){$('notice').textContent=s;$('notice').hidden=!s}
let view=document.getElementById('home')?'home':'range',ac=null,stream=null,analyser=null,timeData=null,freqData=null,raf=0,lastTick=0,lastFormant=0,mutedUntil=0,startingMic=false;
let cur=null,pitchTrail=[],trace=[],specRows=[],lpc=null,stableNote=null,stableTime=0,lastSave=0,lastUI=0,centers=[],cal=null,work=null,lastResult=null,recording=null,recTimer=0,recParts=[],liveClipURLs=[];
function openView(name){
 if(name==='science')name='lab';
 if(!['home','learn','finish','range','calibrate','lab','train','atlas'].includes(name))return false;
 if(name!==view&&(cal||work||recording||startingMic||guidePlaying!==null||window.VoxWelcome?.finding())){notice('Stop the current recording, exercise or guide before changing screens.');return false}
 if(name!==view&&(pendingCal||pendingRange)){notice('Review or discard the current recording before changing screens.');return false}
 view=name;document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===name));document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el.dataset.view===name);el.setAttribute('aria-selected',el.dataset.view===name)});
 window.scrollTo({top:0,behavior:'instant'});notice('');
 if(name==='atlas'){renderProfile();loadClips()}if(name==='range')renderGuidedRange();
 if(name==='calibrate'){if(!pendingCal&&!work&&!recording&&guidePlaying===null&&!guideReady('cal'))suggestCalibration();renderCalibration()}
 if(name==='train'){renderExercise();renderTraining()}
 refreshGuideButtons();renderCharts();window.VoxWelcome?.onView(name);return true
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>openView(b.dataset.view));document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>openView(b.dataset.jump));
const contexts=()=>window.AudioContext||window.webkitAudioContext;
async function ensureAudio(){const C=contexts();if(!C)throw new Error('This browser does not support Web Audio.');if(!ac||ac.state==='closed')ac=new C();if(ac.state==='suspended')await ac.resume();return ac}
async function startMic(){if(stream)return true;if(startingMic)return false;startingMic=true;$('mic').disabled=true;notice('');
try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Microphone access requires HTTPS and a supported browser.');await ensureAudio();const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});stream=s;analyser=ac.createAnalyser();analyser.fftSize=8192;analyser.smoothingTimeConstant=.08;const src=ac.createMediaStreamSource(stream);src.connect(analyser);timeData=new Float32Array(analyser.fftSize);freqData=new Float32Array(analyser.frequencyBinCount);stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(stream===s)stopMic('Microphone was disconnected.')}));$('mic').textContent='Disable mic';$('mic').classList.add('ghost');$('micStatus').innerHTML='<i></i> Mic on';$('micStatus').classList.add('live');lastTick=0;raf=requestAnimationFrame(loop);return true}catch(e){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}analyser=null;notice(e.name==='NotAllowedError'?'Microphone permission was blocked. Allow microphone access in your browser, then retry.':e.message||'Could not access microphone.');return false}finally{startingMic=false;$('mic').disabled=false;window.VoxWelcome?.refresh()}}
function stopMic(message=''){window.VoxWelcome?.cancelFinder();if(work)endExercise(false);if(cal)cancelGuided();if(recording)stopRecording();if(stream){const s=stream;stream=null;s.getTracks().forEach(t=>t.stop())}cancelAnimationFrame(raf);analyser=null;cur=null;lpc=null;trace=[];specRows=[];pitchTrail=[];stableNote=null;stableTime=0;save();$('mic').textContent='Enable mic';$('mic').classList.remove('ghost');$('micStatus').innerHTML='<i></i> Mic off';$('micStatus').classList.remove('live');updateLive();renderCharts();window.VoxWelcome?.refresh();if(message)notice(message)}
$('mic').onclick=()=>stream?stopMic():startMic();
function stats(values){if(!values.length)return {mean:0,sd:0};const mean=values.reduce((a,b)=>a+b,0)/values.length;return {mean,sd:Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/values.length)}}
function loop(t){if(!stream||!analyser)return;raf=requestAnimationFrame(loop);if(t-lastTick<65)return;const dt=lastTick?Math.min(.11,(t-lastTick)/1000):.065;lastTick=t;
 analyser.getFloatTimeDomainData(timeData);analyser.getFloatFrequencyData(freqData);
 const pp=D.pitch(timeData.subarray(timeData.length-4096),ac.sampleRate),f=pp.f, valid=!!f&&pp.period>=.75&&t>mutedUntil, m=valid?midi(f):null;
 if(valid){
  const feat=D.features(freqData,ac.sampleRate,analyser.fftSize,f,pp.period);cur={...pp,...feat,m,t};
  pitchTrail.push({m,t});pitchTrail=pitchTrail.filter(x=>t-x.t<600);
  const n=Math.round(m),c=(m-n)*100;cur.sd=pitchTrail.length>=5?stats(pitchTrail.map(x=>x.m*100)).sd:null;
  if(f<=330&&(t-lastFormant>170||!lpc)){lpc=D.lpc(timeData.subarray(timeData.length-4096),ac.sampleRate,f);lastFormant=t}if(f>330)lpc=null;cur.register=VoxRegister.features(freqData,ac.sampleRate,analyser.fftSize,f,lpc,pp.period,pp.db);
  if(n===stableNote&&Math.abs(c)<38&&cur.sd!==null&&cur.sd<35)stableTime+=dt;else{stableNote=n;stableTime=0}
  if(stableTime>=.50){profile.notes[n]=(profile.notes[n]||0)+dt}

 }else{cur=null;pitchTrail=[];stableNote=null;stableTime=0;lpc=null}
 trace.push({t,m,period:pp.period});trace=trace.filter(x=>t-x.t<12000);
 const nBins=Math.min(freqData.length,Math.floor(5000*analyser.fftSize/ac.sampleRate));
 if(t>mutedUntil){const row=new Float32Array(100);for(let k=0;k<100;k++){let lo=Math.floor(k*nBins/100),hi=Math.min(nBins,Math.floor((k+1)*nBins/100)+1),v=-110;for(let j=lo;j<hi;j++)v=Math.max(v,freqData[j]);row[k]=v}specRows.push(row)}else specRows.push(new Float32Array(100).fill(-110));if(specRows.length>180)specRows.shift();
 window.VoxWelcome?.frame(t,dt);if(cal)guidedFrame(t,dt);
 if(work)exerciseTick(t,dt);
 if(t-lastUI>95){lastUI=t;updateLive(pp);renderCharts()}
 if(t-lastSave>1800){lastSave=t;save();renderRangeValues();if(view==='atlas'||view==='range')drawRange()}
}
function updateLive(pp=null){
 const valid=!!cur; const n=valid?Math.round(cur.m):null,c=valid?Math.round((cur.m-n)*100):null;
 $('note').textContent=valid?note(n):'—';$('hz').textContent=valid?cur.f.toFixed(1)+' Hz':'— Hz';$('cents').textContent=valid?(c>0?'+':'')+c+' cents':'— cents';
 $('periodic').textContent=valid?Math.round(cur.period*100)+'%':'—';$('periodBar').style.width=valid?cur.period*100+'%':'0';$('stability').textContent=valid&&cur.sd!==null?Math.round(cur.sd)+'¢ SD':'—';
 const db=pp?.db;$('level').textContent=Number.isFinite(db)?Math.max(-99,Math.round(db))+' dBFS':'—';$('levelBar').style.width=Number.isFinite(db)?clamp((db+65)/65*100,0,100)+'%':'0';
 $('lock').textContent=valid?(Math.abs(c)<15?'In tune':c<0?'Flat':'Sharp'):stream?'Listening…':'Awaiting input';
 $('comfortable').disabled=!(valid&&stableTime>=.25);$('markBridge').disabled=!valid;
 $('brightness').textContent=valid?Math.round(cur.centroid)+' Hz':'—';$('tilt').textContent=valid&&cur.register?cur.register.raw12.toFixed(1)+' dB':'—';$('harmonic').textContent=valid&&Number.isFinite(cur.register?.slope)?cur.register.slope.toFixed(1)+' dB/oct':'—';
 const form=valid&&lpc?.formants.length>=2?lpc.formants.slice(0,2).join(' / ')+' Hz':'—';$('formants').textContent=form;
 $('scienceF0').textContent=valid?cur.f.toFixed(1)+' Hz':'—';$('sciencePeriod').textContent=valid?Math.round(cur.period*100)+'%':'—';$('scienceF').textContent=form;
 updateRegisterLive();
 document.querySelectorAll('[data-key]').forEach(k=>k.classList.toggle('active',+k.dataset.key===n));
 if(valid&&(n<keyStart||n>keyStart+35))makeKeyboard(Math.floor((n-12)/12)*12);
}
let keyStart=36;
function makeKeyboard(start=36){keyStart=start;const cont=$('keyboard');cont.replaceChildren();const blacks=[1,3,6,8,10],whites=[];for(let n=start;n<start+36;n++)if(!blacks.includes(n%12))whites.push(n);for(const n of whites){let b=document.createElement('button');b.className='key-white';b.dataset.key=n;b.textContent=n%12===0?note(n):'';b.setAttribute('aria-label','Play '+note(n));b.onclick=()=>playReference(n);cont.appendChild(b)}for(let n=start;n<start+36;n++)if(blacks.includes(n%12)){let prev=whites.indexOf(n-1);let b=document.createElement('button');b.className='key-black';b.style.left=((prev+1)/whites.length*100-1.3)+'%';b.dataset.key=n;b.setAttribute('aria-label','Play '+note(n));b.onclick=()=>playReference(n);cont.appendChild(b)}updateKeys()}
function updateKeys(){document.querySelectorAll('[data-key]').forEach(k=>k.classList.toggle('observed',(profile.notes[k.dataset.key]||0)>=.15))}
let sounding=new Set();
function silence(){for(const o of sounding)try{o.stop()}catch{}sounding.clear()}
function tone(m,length=.55,when=0){if(!ac)return;const at=ac.currentTime+when, freq=hz(m),g=ac.createGain();g.connect(ac.destination);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.12,at+.015);g.gain.exponentialRampToValueAtTime(.001,at+length);
 for(let h=1;h<=4;h++){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=freq*h;a.gain.value=[.68,.19,.085,.035][h-1];o.connect(a).connect(g);o.start(at);o.stop(at+length+.02);sounding.add(o);o.onended=()=>{sounding.delete(o);o.disconnect();a.disconnect()}}
}
async function playReference(n){if(work||cal||recording||guidePlaying!==null)return notice('Stop the current capture or guide before playing a reference tone.');try{await ensureAudio();silence();mutedUntil=performance.now()+950;tone(n,.65);$('pianoLabel').textContent='Reference: '+note(n)+' · '+hz(n).toFixed(1)+' Hz'}catch(e){notice(e.message)}}
function mark(type){if(!cur)return;const n=Math.round(cur.m);const list=profile[type];if(!list.includes(n))list.push(n);list.sort((a,b)=>a-b);save();renderRangeValues();notice(type==='comfort'?note(n)+' marked comfortable.':note(n)+' marked as a transition you noticed.')}
$('comfortable').onclick=()=>mark('comfort');$('markBridge').onclick=()=>mark('bridges');
function observed(){return Object.keys(profile.notes).map(Number).filter(n=>profile.notes[n]>=.15).sort((a,b)=>a-b)}
function rangeStr(v){return v.length?(v[0]===v.at(-1)?note(v[0]):note(v[0])+' – '+note(v.at(-1))):'—'}
function renderRangeValues(){const obs=observed();$('sideRange').textContent=rangeStr(obs);$('sideRangeHint').textContent=obs.length?obs.length+' sustained notes observed':'Enable the mic to begin.';$('rangeValue').textContent=rangeStr(obs);$('comfortValue').textContent=rangeStr(profile.comfort);$('bridgeValue').textContent=rangeStr(profile.bridges);updateKeys();window.VoxWelcome?.renderDiscovery()}
function canvas(id){const c=$(id);if(!c||!c.clientWidth||!c.clientHeight)return null;const dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);return {g,w,h}}
function gridLabel(g,s,x,y,color='#859d98'){g.fillStyle=color;g.font='10px ui-monospace,monospace';g.fillText(s,x,y)}
function drawDial(){const o=canvas('dial');if(!o)return;const{g,w,h}=o,x=w/2,y=h/2,r=Math.min(w,h)*.445;g.lineCap='round';const start=Math.PI*.76,end=Math.PI*2.24;g.lineWidth=8;g.strokeStyle='#293e41';g.beginPath();g.arc(x,y,r,start,end);g.stroke();for(let i=0;i<=40;i++){const a=start+(end-start)*i/40;g.strokeStyle=i%5===0?'#80b6a2':'#405b55';g.lineWidth=i%5===0?1.8:1;g.beginPath();g.moveTo(x+Math.cos(a)*(r-15),y+Math.sin(a)*(r-15));g.lineTo(x+Math.cos(a)*(r-(i%5===0?25:21)),y+Math.sin(a)*(r-(i%5===0?25:21)));g.stroke()}
 g.strokeStyle='#619b7d';g.lineWidth=6;g.beginPath();g.arc(x,y,r,start+(end-start)*.4,start+(end-start)*.6);g.stroke();
 if(cur){const cents=(cur.m-Math.round(cur.m))*100,a=start+(end-start)*(cents+50)/100;g.shadowBlur=12;g.shadowColor='#a4f2c8';g.fillStyle=Math.abs(cents)<15?'#b4ffd4':'#f1ba91';g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,7,0,Math.PI*2);g.fill();g.shadowBlur=0}gridLabel(g,'−50',x-r*.62,y+r*.76);gridLabel(g,'+50',x+r*.43,y+r*.76);gridLabel(g,'0',x-3,y-r+21)}
function drawTrace(id='trace',target=null){const o=canvas(id);if(!o)return;const{g,w,h}=o,pad=38,right=w-10,top=13,bottom=h-23,vals=trace.filter(x=>x.m!==null).map(x=>x.m),span=Number.isFinite(target)?[...vals,target]:vals;let mid=span.length?Math.round((Math.min(...span)+Math.max(...span))/2):57;let half=Math.max(6,span.length?Math.ceil((Math.max(...span)-Math.min(...span))/2)+1:6),lo=mid-half,hi=mid+half;const y=m=>bottom-(m-lo)/(hi-lo)*(bottom-top),now=trace.at(-1)?.t||performance.now(),px=t=>right-(now-t)/12000*(right-pad);let step=half>13?4:half>8?3:2;
 for(let n=Math.ceil(lo/step)*step;n<=hi;n+=step){g.strokeStyle='#2a3b41';g.beginPath();g.moveTo(pad,y(n));g.lineTo(right,y(n));g.stroke();gridLabel(g,note(n),4,y(n)+3)}for(let i=0;i<5;i++){let x=pad+(right-pad)*i/4;g.strokeStyle='#263a3f';g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();gridLabel(g,i===4?'now':(-12+i*3)+'s',Math.min(x,right-23),h-6)}
 if(Number.isFinite(target)){g.strokeStyle='#e8af83';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(pad,y(target));g.lineTo(right,y(target));g.stroke();g.setLineDash([]);gridLabel(g,note(target)+' target',pad+4,y(target)-5,'#f1ba91')}
 g.strokeStyle='#a4f2c8';g.lineWidth=2;g.beginPath();let pen=false;for(const row of trace){if(row.m===null){pen=false;continue}const x=px(row.t),yy=y(row.m);if(pen)g.lineTo(x,yy);else g.moveTo(x,yy);pen=true}g.stroke();if(!vals.length){g.fillStyle='#8ca7a0';g.font='12px system-ui';g.textAlign='center';g.fillText('Sing to see your pitch contour',w/2,h/2);g.textAlign='left'}}
function heat(v){const q=clamp((v+95)/70,0,1);const stops=[[17,30,35],[30,87,93],[80,178,138],[245,237,164]];const j=Math.min(2,Math.floor(q*3)),t=q*3-j;return 'rgb('+stops[j].map((a,i)=>Math.round(a+(stops[j+1][i]-a)*t)).join(',')+')'}
function drawSpec(id='spectrogram'){const o=canvas(id);if(!o)return;const{g,w,h}=o,left=33,sw=w-left-2;g.fillStyle='#111e23';g.fillRect(left,0,sw,h);let cw=sw/180;const bh=h/100;specRows.forEach((r,i)=>{const x=w-2-(specRows.length-i)*cw;for(let j=0;j<100;j++){g.fillStyle=heat(r[j]);g.fillRect(x,h-(j+1)*bh,cw+.6,bh+.6)}});for(let n=0;n<=5;n++){const y=h-n/5*h;gridLabel(g,n+'k',5,clamp(y+3,10,h-3));g.strokeStyle='#a2daca1b';g.beginPath();g.moveTo(left,y);g.lineTo(w,y);g.stroke()}if(!specRows.length){g.fillStyle='#8ca7a0';g.font='12px system-ui';g.textAlign='center';g.fillText('Microphone signal will appear here',w/2,h/2);g.textAlign='left'}}
function drawRange(id=view==='range'?'guidedRangeChart':'rangeChart'){const o=canvas(id);if(!o)return;const{g,w,h}=o,v=observed(),min=Math.min(36,...v,...profile.comfort,...profile.bridges),max=Math.max(84,...v,...profile.comfort,...profile.bridges),left=8,right=w-8,bottom=h-25,step=(right-left)/(max-min+1),maxDur=Math.max(1,...Object.values(profile.notes));
 for(let n=min;n<=max;n++){const x=left+(n-min)*step,b=profile.notes[n]||0;g.fillStyle=[1,3,6,8,10].includes(n%12)?'#22353b':'#344b51';g.fillRect(x,bottom-9,Math.max(1,step-1),9);if(b){const bh=Math.max(2,Math.sqrt(b/maxDur)*(bottom-22));g.fillStyle=profile.comfort.includes(n)?'#a4f2c8':'#548b79';g.fillRect(x,bottom-10-bh,Math.max(1,step-1),bh)}if(profile.bridges.includes(n)){g.fillStyle='#f1ba91';g.fillRect(x,bottom-4,Math.max(1,step-1),4)}if(n%12===0)gridLabel(g,note(n),x,h-8)}
 if(!v.length){g.fillStyle='#91aba3';g.font='12px system-ui';g.textAlign='center';g.fillText('Your sustained notes will build this map.',w/2,40);g.textAlign='left'}}
function drawProgress(){const o=canvas('progressChart');if(!o)return;const{g,w,h}=o,data=profile.sessions.slice(-24),left=30,right=w-10,top=16,bottom=h-22;for(let i=0;i<=4;i++){let y=bottom-(bottom-top)*i/4;g.strokeStyle='#30444a';g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();gridLabel(g,String(i*25),4,y+3)}if(!data.length){g.fillStyle='#91aba3';g.font='12px system-ui';g.textAlign='center';g.fillText('Complete and save a practice round.',w/2,h/2);g.textAlign='left';return}g.strokeStyle='#8bd7ad';g.lineWidth=2;g.beginPath();data.forEach((s,i)=>{const x=data.length===1?(right+left)/2:left+i*(right-left)/(data.length-1),y=bottom-(bottom-top)*s.score/100;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();data.forEach((s,i)=>{let x=data.length===1?(right+left)/2:left+i*(right-left)/(data.length-1),y=bottom-(bottom-top)*s.score/100;g.fillStyle='#a4f2c8';g.beginPath();g.arc(x,y,3.5,0,Math.PI*2);g.fill()})}
function drawResonance(){const o=canvas('resonance');if(!o)return;const{g,w,h}=o,L=35,R=w-10,T=11,B=h-22;for(let k=0;k<=5;k++){let x=L+(R-L)*k/5;g.strokeStyle='#30444a';g.beginPath();g.moveTo(x,T);g.lineTo(x,B);g.stroke();gridLabel(g,k+'k',x-4,h-6)}if(lpc?.envelope?.length){let a=lpc.envelope,dbs=a.map(p=>p.db),max=Math.max(...dbs),min=max-50;const X=f=>L+(R-L)*f/5000,Y=d=>B-clamp((d-min)/50,0,1)*(B-T);g.strokeStyle='#a4f2c8';g.lineWidth=2;g.beginPath();a.forEach((p,i)=>i?g.lineTo(X(p.hz),Y(p.db)):g.moveTo(X(p.hz),Y(p.db)));g.stroke();lpc.formants.forEach((f,i)=>{g.strokeStyle='#eab18e';g.beginPath();g.moveTo(X(f),T+14);g.lineTo(X(f),B);g.stroke();gridLabel(g,'F'+(i+1)+' '+f,X(f)+3,T+8,'#edc4a6')})}else{g.fillStyle='#91aba3';g.font='12px system-ui';g.textAlign='center';g.fillText('Try a sustained vowel below ~420 Hz.',w/2,h/2);g.textAlign='left'}}
function renderCharts(){window.VoxInstrument?.draw();if(view==='lab'){drawDial();drawTrace();drawSpec();drawHarmonics();drawVowelSpace('labVowels');drawResonance();drawAnatomy(performance.now())}else if(view==='atlas'){drawRange();drawProgress()}else if(view==='range'){drawRange('guidedRangeChart')}}
window.addEventListener('resize',renderCharts);
const exercises=[
 {name:'Gentle hum',tag:'FOUNDATION',desc:'Hum softly on “mm”. Keep the notes easy and connected; breathe between phrases.',p:[0,2,4,2,0],kind:'Pitch & ease'},
 {name:'Lip trill scale',tag:'WARM-UP',desc:'Use a relaxed lip trill or a gentle “oo”. Let the pitch rise without increasing volume.',p:[0,2,4,5,7,5,4,2,0],kind:'Smooth coordination'},
 {name:'NG bridge',tag:'REGISTER BRIDGE',desc:'Use the “ng” from “sing”, opening gently to “oo” if comfortable. Move through the transition rather than pushing the upper notes.',p:[0,2,4,5,4,2,0],kind:'Mixed voice exploration'},
 {name:'Descending head voice',tag:'REGISTER BRIDGE',desc:'Begin with a comfortable light, high “oo”, then descend while keeping the sensation easy. Choose a base that puts the first note within reach.',p:[7,5,4,2,0],kind:'Register connection'},
 {name:'Gentle MUM',tag:'MIX EXPLORATION',desc:'Sing “mum” at a conversational intensity. Do not chase a specific register or add pressure to match notes.',p:[0,2,4,7,4,2,0],kind:'Vowel & coordination'},
 {name:'Sustained pitch',tag:'CONTROL',desc:'Sustain one comfortable vowel without forcing. Take breaks whenever needed.',p:[0,0,0],kind:'Pitch stability'}
];
let selected=0,baseChanged=false,elapsed=0;
for(let n=84;n>=34;n--){const opt=document.createElement('option');opt.value=n;opt.textContent=note(n);$('base').append(opt)}
function recommendBase(){let p=exercises[selected].p,max=Math.max(...p),min=Math.min(...p);let safe=profile.comfort.length?profile.comfort:observed(),center=safe.length?(safe[0]+safe.at(-1))/2:55;
 if(selected===2&&profile.bridges.length)center=profile.bridges[Math.floor(profile.bridges.length/2)];
 let start=Math.round(center-(max+min)/2);
 if(safe.length>1&&safe.at(-1)-safe[0]>=max-min)start=clamp(start,safe[0]-min,safe.at(-1)-max);
 return clamp(start,34,84-max)
}
function renderExercises(){$('exerciseList').replaceChildren();exercises.forEach((e,i)=>{const b=document.createElement('button');b.className='exercise'+(i===selected?' selected':'');b.disabled=!!work;const strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=e.name;small.textContent=e.kind;b.append(strong,small);b.onclick=()=>{selected=i;baseChanged=false;lastResult=null;$('result').hidden=true;renderExercise()};$('exerciseList').append(b)})}
function renderExercise(){const e=exercises[selected];$('exerciseTitle').textContent=e.name;$('exerciseDescription').textContent=e.desc;$('difficultyTag').textContent=e.tag;if(!baseChanged&&!work)$('base').value=recommendBase();renderExercises();renderPhrase()}
function renderPhrase(){
 const base=Number($('base').value),lane=$('phrase');lane.replaceChildren();
 exercises[selected].p.forEach(n=>{const s=document.createElement('span');s.className='phrase-note';const label=document.createElement('b');label.textContent=note(base+n);s.append(label);lane.append(s)});
 drawPhrase('ready',-1,0,0);window.VoxInstrument?.sync()
}
function drawPhrase(mode,active,frac=0,count=0){
 const lane=$('phrase');lane.dataset.mode=mode;
 [...lane.children].forEach((el,i)=>{
  const current=i===active&&(mode==='listen'||mode==='sing'),done=(mode==='listen'||mode==='sing')&&i<active||mode==='complete';
  el.classList.toggle('current',current);el.classList.toggle('played',done);
  el.classList.toggle('up-next',(mode==='countdown'&&i===0)||((mode==='listen'||mode==='sing')&&i===active+1));
  el.style.setProperty('--note-fill',(done?100:current?clamp(frac,0,1)*100:0)+'%');
  if(current)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
 const arrows=$('beatCue');arrows.dataset.mode=mode;
 [...arrows.children].forEach((el,i)=>el.style.setProperty('--cue-fill',(mode==='countdown'?clamp(count-i,0,1)*100:mode==='sing'||mode==='complete'?100:0)+'%'));
 $('phraseMode').textContent=mode==='listen'?'LISTEN · REFERENCE':mode==='countdown'?'GET READY':mode==='sing'?'SING · YOUR TURN':mode==='complete'?'PHRASE COMPLETE':'NOTE SEQUENCE';
 $('phraseCue').textContent=mode==='listen'?'Follow the blue notes':mode==='countdown'?'Starts in '+Math.max(1,Math.ceil(3-count))+' beats':mode==='sing'?'Note '+(active+1)+' / '+lane.children.length:mode==='complete'?'Round finished':'Listen, then sing';
}
$('base').onchange=()=>{baseChanged=true;renderPhrase()};
function renderTraining(){const paused=!work;$('startExercise').disabled=!paused;$('stopExercise').disabled=paused;$('base').disabled=!paused;$('tempo').disabled=!paused;renderExercises();if(!work){$('phase').textContent='Ready';$('targetNote').textContent='—';$('yourNote').textContent='Your pitch: —';renderPhrase()}window.VoxInstrument?.sync()}
async function startExercise(){if(work||cal||recording||guidePlaying!==null){notice('Finish the current capture or guide first.');return}if(!await startMic())return;if(work)return;lastResult=null;$('result').hidden=true;notice('');await ensureAudio();silence();const len=Number($('tempo').value),base=Number($('base').value),notes=exercises[selected].p.map(n=>base+n);const dur=len*1000,t=performance.now()+40,demo=dur*notes.length,demoEnd=t+demo,begin=demoEnd+dur*3,finish=begin+demo;
 work={exercise:selected,base,len,notes,t,demoEnd,begin,finish,voiced:0,matched:0,total:0,errors:[],last:-1,lastPhase:'',observations:0};mutedUntil=begin-350;
 notes.forEach((n,i)=>tone(n,Math.min(.7,len*.65),i*len+.04));
 $('phase').textContent='Listen to the reference';$('targetNote').textContent=note(notes[0]);$('yourNote').textContent='Your turn comes after the phrase';renderTraining();drawPhrase('listen',0,0);refreshGuideButtons();
}
function exerciseTick(t,dt){
 if(!work)return;const a=work,dur=a.len*1000;
 if(t>=a.finish){endExercise(true);return}
 const mode=t<a.demoEnd?'listen':t<a.begin?'countdown':'sing';window.VoxWelcome?.trainingPhase(mode);
 if(mode==='countdown'){
  const count=clamp((t-a.demoEnd)/dur,0,3),remaining=Math.max(1,Math.ceil(3-count));
  $('phase').textContent='Get ready · '+remaining;$('targetNote').textContent=note(a.notes[0]);$('yourNote').textContent='Start on '+note(a.notes[0])+' when the chevrons fill';drawPhrase(mode,-1,0,count);
 }else{
  const pos=Math.max(0,(t-(mode==='listen'?a.t:a.begin))/dur),i=clamp(Math.floor(pos),0,a.notes.length-1),frac=clamp(pos-i,0,1);
  $('phase').textContent=mode==='listen'?'Listen · '+(i+1)+' / '+a.notes.length:'Your turn · '+(i+1)+' / '+a.notes.length;
  $('targetNote').textContent=note(a.notes[i]);$('yourNote').textContent=mode==='listen'?'Your turn comes after the phrase':'Your pitch: '+(cur?note(cur.m):'—');
  drawPhrase(mode,i,frac);
  if(mode==='sing'&&frac>.18&&frac<.88){a.total+=dt;if(cur){a.voiced+=dt;a.observations++;const error=Math.abs(cur.m-a.notes[i])*100;a.errors.push(error);if(error<=45)a.matched+=dt}}
 }
}
function endExercise(completed){if(!work)return;const a=work;work=null;silence();mutedUntil=performance.now()+250;renderTraining();setTimeout(refreshGuideButtons,300);
 if(!completed){$('phase').textContent='Stopped';window.VoxWelcome?.refresh();return}
 const coverage=a.total?Math.round(a.voiced/a.total*100):0,score=a.total?Math.round(a.matched/a.total*100):0,mean=a.errors.length?Math.round(stats(a.errors).mean):null;
 $('result').hidden=false;$('score').textContent=score+'%';$('coverage').textContent=coverage+'%';$('error').textContent=mean===null?'—':mean+'¢';
 $('resultHint').textContent=coverage<35?'Little voiced audio was detected. Try a quiet room, check microphone permission and repeat at an easy pitch.':score>=80?'Good target-note matching. If it felt easy, repeat once or try a neighbouring key within your comfortable range.':'Try the slower tempo or a more comfortable starting note. Focus on an easy sound, not a perfect score.';
 $('effort').value='';$('saveRound').disabled=false;
 lastResult={date:new Date().toISOString(),exercise:exercises[a.exercise].name,base:a.base,len:a.len,score,coverage,mean,effort:null};
 $('phase').textContent='Round complete';drawPhrase('complete',-1);window.VoxWelcome?.refresh();
}
$('startExercise').onclick=startExercise;$('stopExercise').onclick=()=>endExercise(false);$('repeatRound').onclick=()=>startExercise();
$('effort').onchange=()=>{if($('effort').value==='hard'){const msg='Stop for now if there was discomfort. Do not increase the range or volume. Rest and consider a qualified voice professional if discomfort persists.';$('resultHint').textContent=msg;$('repeatRound').disabled=true;$('startExercise').disabled=true}else{$('repeatRound').disabled=false;$('startExercise').disabled=false}};
$('saveRound').onclick=()=>{if(!lastResult)return;const effort=$('effort').value;if(!effort){notice('Select how the round felt before saving.');return}lastResult.effort=effort;profile.sessions.push(lastResult);profile.sessions=profile.sessions.slice(-200);save();$('saveRound').disabled=true;
 if(!window.VoxWelcome?.guided()&&effort==='easy'&&lastResult.score>=80&&profile.comfort.length>1){const max=Math.max(...exercises[selected].p);const lo=profile.comfort[0],hi=profile.comfort.at(-1),old=lastResult.base;const alternate=old+1+max<=hi?old+1:old-1>=lo?old-1:old;$('base').value=clamp(alternate,34,84-max);baseChanged=true;if(alternate!==old)$('resultHint').textContent+=' Next round is transposed one semitone within your marked comfortable range.'}
 else if(effort==='moderate'||lastResult.score<65){$('tempo').value='1.55';baseChanged=true;if(effort!=='hard')$('resultHint').textContent+=' Next round set to slow tempo.'}
 const savedRound=lastResult;renderPhrase();renderProfile();notice('Practice round saved.');lastResult=null;window.VoxWelcome?.roundSaved(savedRound);};
function renderSessions(){const data=profile.sessions.slice(-8).reverse();$('sessionCount').textContent=profile.sessions.length+' rounds';const div=$('sessions');div.replaceChildren();if(!data.length){const p=document.createElement('p');p.className='fine';p.textContent='No saved rounds yet.';div.append(p)}for(const s of data){const row=document.createElement('div');row.className='session';const x=document.createElement('div'),title=document.createElement('b'),meta=document.createElement('span'),score=document.createElement('strong');title.textContent=s.exercise+' · '+note(s.base);meta.textContent=new Date(s.date).toLocaleDateString()+' · '+s.effort+' · coverage '+s.coverage+'%';x.append(title,meta);score.textContent=s.score+'% matched';row.append(x,score);div.append(row)}}
function renderProfile(){renderRangeValues();renderAtlasCalibration();renderSessions();drawRange('rangeChart');drawProgress()}
$('export').onclick=()=>{const blob=new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='vox-atlas-profile-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let dbPromise;
function clipDB(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{if(!window.indexedDB){reject(new Error('Recording storage unavailable.'));return}const req=indexedDB.open('vox-atlas-clips',1);req.onupgradeneeded=()=>req.result.createObjectStore('clips',{keyPath:'id',autoIncrement:true});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return dbPromise}
async function txClips(mode,fn){const db=await clipDB();return new Promise((res,rej)=>{const tx=db.transaction('clips',mode);const req=fn(tx.objectStore('clips'));let data;req.onsuccess=()=>data=req.result;req.onerror=()=>rej(req.error);tx.oncomplete=()=>res(data);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
async function loadClips(){try{const clips=await txClips('readonly',s=>s.getAll());const list=$('clips');liveClipURLs.forEach(URL.revokeObjectURL);liveClipURLs=[];list.replaceChildren();if(!clips.length){const p=document.createElement('p');p.className='fine';p.textContent='No saved clips.';list.append(p)}for(const clip of clips.reverse()){const row=document.createElement('div');row.className='session';const text=document.createElement('span');text.textContent=new Date(clip.date).toLocaleString();const audio=document.createElement('audio'),url=URL.createObjectURL(clip.blob);liveClipURLs.push(url);audio.controls=true;audio.preload='metadata';audio.src=url;const d=document.createElement('button');d.className='text-button';d.textContent='Delete';d.onclick=async()=>{await txClips('readwrite',s=>s.delete(clip.id));loadClips()};row.append(text,audio,d);list.append(row)}}catch(e){$('recordStatus').textContent='Audio storage unavailable in this browser.'}}
async function startRecording(){if(guidePlaying!==null)return notice('Wait for the playing guide to finish or stop it first.');if(recording||cal||work||startingMic)return notice('Stop the current exercise or calibration first.');if(!('MediaRecorder'in window))return notice('Audio recordings are not supported by this browser.');if(!await startMic())return;try{await clipDB();recParts=[];const r=new MediaRecorder(stream);r.ondataavailable=e=>{if(e.data.size)recParts.push(e.data)};r.onstop=async()=>{try{const blob=new Blob(recParts,{type:r.mimeType||recParts[0]?.type||'audio/webm'});if(blob.size)await txClips('readwrite',s=>s.add({date:new Date().toISOString(),blob}));$('recordStatus').textContent='Clip saved on this browser.';await loadClips()}catch(e){notice('Could not save recording: '+e.message)}finally{recording=null;invalidateGuide('clip');$('finishRecording').disabled=true;refreshGuideButtons();renderCalibration()}};r.start();recording=r;invalidateGuide('clip');$('record').disabled=true;$('finishRecording').disabled=false;$('recordStatus').textContent='Recording… maximum 30 seconds.';recTimer=setTimeout(stopRecording,30000);renderCalibration()}catch(e){notice(e.message)}}
function stopRecording(){if(recording&&recording.state!=='inactive'){clearTimeout(recTimer);recording.stop();$('finishRecording').disabled=true}}
$('record').onclick=startRecording;$('finishRecording').onclick=stopRecording;
$('reset').onclick=async()=>{if(!confirm('Delete all your local Vox Atlas profile data and recordings? This cannot be undone.'))return;if(work)endExercise(false);if(cal)cancelGuided();if(recording){notice('Stop the recording and wait for it to save before clearing data.');return}stopMic();profile=fresh();if($('enableExperimental'))$('enableExperimental').checked=false;window.VoxWelcome?.reset();$('voiceGuide').value=profile.pitchGuide;clearPending();suggestCalibration();save();try{await txClips('readwrite',s=>s.clear())}catch(e){notice('Profile cleared, but recording storage could not be accessed.');renderProfile();return}lastResult=null;$('result').hidden=true;renderProfile();renderGuidedRange();renderCalibration();loadClips();updateLive();notice('Local profile and clips cleared.')};
window.addEventListener('pagehide',()=>{save();if(stream){stream.getTracks().forEach(t=>t.stop())}});
function initAtlas(){makeKeyboard();renderRangeValues();renderExercise();renderTraining();renderProfile();updateLive();renderCharts()}
