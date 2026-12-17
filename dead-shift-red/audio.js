// Independent volume buses. Peak limiter keeps the louder music and gunfire clean.
let audioMixContext=null,sfxOutput=null,musicOutput=null,masterLimiter=null;
function setupAudioMix(){
 if(!audio||audioMixContext===audio)return;
 sfxOutput=audio.createGain();sfxOutput.gain.value=1.5;
 musicOutput=audio.createGain();musicOutput.gain.value=3;
 let output=audio.destination;
 if(audio.createDynamicsCompressor){masterLimiter=audio.createDynamicsCompressor();masterLimiter.threshold.value=-6;masterLimiter.knee.value=9;masterLimiter.ratio.value=6;masterLimiter.attack.value=.004;masterLimiter.release.value=.16;masterLimiter.connect(audio.destination);output=masterLimiter}
 sfxOutput.connect(output);musicOutput.connect(output);audioMixContext=audio;
}
function audioStart(){if(!sound&&!music)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)()}setupAudioMix();if(audio.state==="suspended")audio.resume().catch(()=>{})}catch{}}
function tone(freq=110,dur=.15,volume=.04,kind="sine",end=freq,delay=0){if(!sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+dur);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(sfxOutput||audio.destination);o.start(t);o.stop(t+dur)}catch{}}
function noise(dur=.14,vol=.15,cut=1400,delay=0){if(!sound||!audio)return;try{let len=Math.floor(audio.sampleRate*dur),buf=audio.createBuffer(1,len,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;f.type="lowpass";f.frequency.value=cut;g.gain.value=vol;src.connect(f);f.connect(g);g.connect(sfxOutput||audio.destination);src.start(audio.currentTime+delay)}catch{}}
function sfx(name){if(name==="scream"){tone(580,.57,.042,"triangle",240);tone(930,.43,.026,"sine",380,.08);noise(.58,.044,2100,.05)}else if(name==="steam"){noise(1.45,.072,2000)}else if(name==="ladder"){for(let i=0;i<5;i++)tone(130,.12,.025,"triangle",65,i*.39)}else if(name==="drop"){noise(.47,.085,630,.9);tone(80,.29,.065,"sine",25,1.18)}else if(name==="smg"){noise(.09,.23,2600);tone(170,.08,.075,"triangle",52)}else if(name==="knife"){noise(.16,.15,3800);tone(320,.09,.035,"triangle",80)}else if(name==="thunder"){noise(1.2,.17,240);tone(45,.9,.065,"sine",22)}else if(name==="lift"){tone(740,.24,.065,"sine",740);tone(480,.32,.05,"sine",480,.22);noise(.8,.1,450)}else if(name==="blackout"){noise(.18,.045,1600);tone(85,.45,.022,"triangle",20)}else if(name==="trolley"){noise(1.05,.042,600);tone(82,.42,.012,"triangle",52,.35)}else if(name==="paper"){noise(.56,.045,1900);noise(.35,.031,2300,.28)}else if(name==="curtain"){noise(.68,.026,1150)}else if(name==="alarm"){tone(285,.10,.018,"sine",275)}else if(name==="gate"){noise(.7,.12,900);tone(85,.38,.03,"triangle",50)}else if(name==="pistol"){noise(.14,.30,2200);tone(140,.11,.09,"triangle",45)}else if(name==="shotgun"){noise(.28,.45,1300);tone(90,.18,.14,"triangle",28)}else if(name==="empty"){tone(190,.055,.07,"square",95)}else if(name==="hit"){tone(180,.10,.04,"triangle",62);noise(.07,.06,300)}else if(name==="kill"){tone(380,.11,.05,"sine",160);tone(600,.12,.025,"triangle",400,.08)}else if(name==="reload"){noise(.09,.12,850);tone(600,.045,.04,"square",320,.19)}else if(name==="loaded"){tone(440,.07,.05,"triangle",150);noise(.07,.10,1500)}else if(name==="hurt"){noise(.30,.20,360);tone(90,.28,.13,"sawtooth",40)}else if(name==="pickup"){tone(480,.11,.05,"triangle",680);tone(740,.12,.04,"triangle",1000,.1)}else if(name==="step"){noise(.09,.035,220);tone(50,.12,.015,"sine",25)}else if(name==="groan"){tone(rnd(57,86),.7,.032,"sawtooth",rnd(30,50));noise(.5,.06,245)}else if(name==="clear"){tone(200,.18,.06,"triangle",320);tone(330,.25,.06,"triangle",450,.17)}else if(name==="explosion"){noise(.65,.46,550);tone(85,.4,.11,"triangle",28)}}
// DEAD SHIFT: seven original algorithmic compositions with four arrangements each.
// All instruments are generated in Web Audio; no downloads or existing game music.
const SCORE=[
 // SCHOOL: detuned school-bell arpeggios, restless breakbeat, low piano
 {root:45,tempo:104,boss:144,slow:51,meter:16,bass:[0,0,-1,0,3,null,2,0,0,7,6,3,-1,null,2,0],motif:[12,15,19,18,14,13,12,7],harm:[0,3,-1,6],kick:[0,3,8,11],snare:[4,12],lead:"triangle",cut:1900,drum:1200,texture:"bell"},
 // ESTATE: malfunctioning lift chime, rubbery bass and uneven metallic percussion
 {root:43,tempo:111,boss:151,slow:47,meter:16,bass:[0,-5,0,null,1,0,-2,0,5,3,1,null,0,-5,1,0],motif:[19,13,18,12,17,12,10,13],harm:[0,1,-2,-5],kick:[0,6,8,14],snare:[4,10,12],lead:"sine",cut:2400,drum:1800,texture:"glass"},
 // CAMP: uneven 6/8, hollow wooden drums and a dislocated descending whistle
 {root:40,tempo:116,boss:156,slow:54,meter:12,bass:[0,0,7,0,null,5,3,0,-2,7,5,0],motif:[24,19,17,15,14,10,12,7],harm:[0,-5,3,-2],kick:[0,3,6,9],snare:[4,10],lead:"sine",cut:1050,drum:650,texture:"wood"},
 // HOSPITAL: cold organ dyads, spaced heart-like bass and clinical ticks
 {root:47,tempo:98,boss:140,slow:45,meter:16,bass:[0,null,0,1,-5,null,-5,0,6,null,1,0,-2,null,1,0],motif:[12,13,18,17,15,13,11,12],harm:[0,1,6,-2],kick:[0,2,8,10],snare:[4,12],lead:"triangle",cut:1000,drum:2300,texture:"organ"},
 // OFFICE: a clipped, industrial synth ostinato and mechanical syncopation
 {root:42,tempo:124,boss:164,slow:56,meter:16,bass:[0,0,2,-1,0,6,5,-1,0,3,2,7,0,6,2,-1],motif:[12,14,11,18,17,14,19,11],harm:[0,-1,6,2],kick:[0,4,7,8,12,15],snare:[4,12],lead:"square",cut:850,drum:1900,texture:"machine"},
 // UNIVERSITY: a haunted triple-time chamber melody, distant low organ
 {root:44,tempo:105,boss:147,slow:49,meter:12,bass:[0,7,12,3,7,10,-2,5,9,0,6,3],motif:[19,15,12,13,17,20,18,14],harm:[0,3,-2,1],kick:[0,6,9],snare:[3,9],lead:"triangle",cut:1500,drum:850,texture:"chamber"},
 // LAB: tense arpeggiated electronica, oscillating voltage-like synth and big kick
 {root:38,tempo:132,boss:170,slow:52,meter:16,bass:[0,12,0,1,6,0,7,-1,0,13,7,6,-2,10,1,0],motif:[12,18,19,13,24,20,17,11],harm:[0,6,1,-2],kick:[0,4,6,8,12,14],snare:[4,12],lead:"sawtooth",cut:1200,drum:1550,texture:"pulse"}
];
let beatIndex=0,nextMusicAt=0,musicState="",musicNodes=[],musicBus=null,scoreNoise=null;
const hz=m=>440*Math.pow(2,(m-69)/12);
function musicTone(freq,dur,v,kind="sine",end=freq,t=null,cut=1400,attack=.014){
 if(!music||!audio||audio.state!=="running"||!musicBus)return;try{
  let time=t??audio.currentTime,o=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain(),bus=musicBus;
  o.type=kind;o.frequency.setValueAtTime(freq,time);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),time+dur);
  f.type="lowpass";f.frequency.value=cut;f.Q.value=.65;g.gain.setValueAtTime(.0005,time);g.gain.linearRampToValueAtTime(v,time+Math.min(attack,dur*.4));g.gain.exponentialRampToValueAtTime(.0005,time+dur);
  o.connect(f);f.connect(g);g.connect(bus);o.start(time);o.stop(time+dur);musicNodes.push(o);
  o.onended=()=>{musicNodes=musicNodes.filter(s=>s!==o);o.disconnect();f.disconnect();g.disconnect()}
 }catch(e){console.debug("Music voice unavailable",e.message)}
}
function musicNoise(dur,v,cut,t,filter="highpass"){
 if(!music||!audio||!musicBus)return;try{
  if(!scoreNoise||scoreNoise.sampleRate!==audio.sampleRate){let n=Math.ceil(audio.sampleRate*2),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;scoreNoise=b}
  let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=scoreNoise;f.type=filter;f.frequency.value=cut;f.Q.value=.65;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  src.connect(f);f.connect(g);g.connect(musicBus);src.start(t,Math.random()*.3,dur);musicNodes.push(src);src.onended=()=>{musicNodes=musicNodes.filter(x=>x!==src);src.disconnect();f.disconnect();g.disconnect()}
 }catch(e){console.debug("Music percussion unavailable",e.message)}
}
function stopMusic(fade=.13){
 let nodes=musicNodes,bus=musicBus;musicNodes=[];musicBus=null;nextMusicAt=0;musicState="";if(!audio)return;let t=audio.currentTime;
 if(bus){try{bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(Math.max(.0005,bus.gain.value),t);bus.gain.exponentialRampToValueAtTime(.0005,t+fade)}catch{}}
 for(let s of nodes){try{s.stop(t+fade+.02)}catch{}}
 if(bus)setTimeout(()=>{try{bus.disconnect()}catch{}},(fade+.10)*1000)
}
function openScore(state,chapter){
 stopMusic(.22);musicState=state+":"+chapter;nextMusicAt=audio.currentTime+.035;beatIndex=0;musicBus=audio.createGain();musicBus.gain.setValueAtTime(.001,audio.currentTime);musicBus.gain.linearRampToValueAtTime(.72,audio.currentTime+.33);setupAudioMix();musicBus.connect(musicOutput||audio.destination);let room=redScoreRoom();if(room)musicBus.connect(room);
}
function motifVoice(theme,note,t,dur,vol,quiet=false){
 let f=hz(note),cut=theme.cut;
 if(theme.texture==="bell"||theme.texture==="glass"){musicTone(f,dur,vol,"sine",f*.998,t,cut,.016);musicTone(f*2.01,dur*.61,vol*.29,"sine",f*2.005,t,cut*1.4,.009);musicTone(f*2.77,dur*.37,vol*.12,"sine",f*2.74,t,cut*1.3)}
 else if(theme.texture==="wood"){musicTone(f,dur,vol,"sine",f*.98,t,cut,.045);musicTone(f*.5,dur*.45,vol*.39,"triangle",f*.49,t,850,.022)}
 else if(theme.texture==="organ"||theme.texture==="chamber"){musicTone(f,dur,vol,theme.lead,f*.998,t,cut,quiet?.16:.045);musicTone(f*1.5,dur*.9,vol*.21,"sine",f*1.498,t,cut,.10);musicTone(f*2,dur*.7,vol*.12,"sine",f*1.997,t,cut,.05)}
 else {musicTone(f,dur,vol,quiet?"triangle":theme.lead,f*.995,t,cut,quiet?.095:.012);musicTone(f*1.006,dur*.73,vol*.30,"triangle",f*1.001,t,cut,.025)}
 // A quiet, electronically generated echo; no sampled or external audio.
 if(quiet)musicTone(f,dur*.75,vol*.16,"sine",f*.997,t+.28,cut,.06)
}
function musicTick(state,chapter=0,pressure=0){
 if(!music||!audio||audio.state!=="running"||state==="silent"){if(musicState)stopMusic();return}
 chapter=Math.max(0,Math.min(6,chapter|0));const key=state+":"+chapter,theme=SCORE[chapter];if(musicState!==key||!musicBus)openScore(state,chapter);
 const t=audio.currentTime,boss=state==="boss",combat=state==="combat",reading=state==="reading"||state==="menu",action=boss||combat;
 const bpm=boss?theme.boss+Math.round(pressure*12):combat?theme.tempo:reading?theme.slow:theme.slow+14;
 const step=60/bpm/(action?4:1),m=theme.meter;
 if(nextMusicAt<t-.3)nextMusicAt=t+.035;
 while(nextMusicAt<t+.18){
   let i=beatIndex++,when=nextMusicAt,j=i%m,bar=Math.floor(i/m),h=theme.harm[bar%theme.harm.length],base=theme.root;
   if(action){
    // Distinct basslines, rhythms and time signatures; boss arrangements double the
    // percussion density and move the chapter motif into a tense, high register.
    let n=theme.bass[j%theme.bass.length];if(n!==null){let f=hz(base+n+(bar%4===3?h:0));musicTone(f,step*(boss?.94:1.33),boss?.061:.046,theme.texture==="machine"||theme.texture==="pulse"?"sawtooth":"triangle",f*.985,when,boss?720:580);if(boss&&(j%2===0))musicTone(f*.5,step*1.6,.038,"sine",f*.49,when,320)}
    if(theme.kick.includes(j)||boss&&(j%4===0||j===m-1||j===m-3)){musicTone(102,boss?.15:.19,boss?.125:.098,"sine",30,when,350);if(boss)musicNoise(.045,.018,900,when,"lowpass")}
    if(theme.snare.includes(j)||boss&&j%4===2){musicNoise(boss?.115:.13,boss?.066:.047,theme.drum,when,"bandpass");musicTone(chapter===2?115:175,.075,.024,"triangle",75,when,750)}
    if(j%2===1||boss){musicNoise(boss?.052:.038,boss?.027:.016,5100+(chapter%3)*500,when)}
    if(j%(boss?2:4)===0){let a=theme.motif[(Math.floor(i/(boss?2:4))+bar)%theme.motif.length];motifVoice(theme,base+a+(boss?12:0),when,step*(boss?2.8:3.3),boss?.034:.024)}
    if(j===0){let f=hz(base+h+12);musicTone(f,step*m*.88,boss?.027:.020,"triangle",f*.998,when,520,.12);if(boss)musicTone(hz(base+h+18),step*m*.74,.017,"sine",hz(base+h+18)*1.003,when,1100,.20)}
    if(boss&&j===m-2)musicTone(hz(base+theme.motif[bar%8]+12),step*2,.025,"triangle",hz(base+theme.motif[(bar+1)%8]+12),when,1600)
   }else{
    // Sparse half-speed reading/intro versions. Held, dissonant dyads, delayed
    // music-box or organ fragments, and no combat drums.
    let q=i%8,c=theme.harm[Math.floor(i/8)%4];
    if(q===0){let f=hz(base-12+c);musicTone(f,step*7.8,reading?.040:.034,"sine",f*.998,when,500,.7);musicTone(hz(base+c+6),step*6.4,.016,"triangle",hz(base+c+6)*.998,when,650,.65)}
    if(q===0||q===3||(!reading&&q===5)||q===7){let idx=(Math.floor(i/8)*3+(q===0?0:q===3?1:q===5?2:3))%8;motifVoice(theme,base+theme.motif[idx],when,step*(q===7?1.65:2.7),reading?.033:.025,true)}
    if(q===4){let f=hz(base+c+19);musicTone(f,step*3.4,.012,"sine",f*.995,when,900,.65)}
    if(q===6)musicNoise(Math.min(.9,step*.8),.009,theme.texture==="glass"?1800:380,when,"lowpass")
   }
   redScoreLayer(theme,i,when,step,state,chapter,pressure);nextMusicAt+=step;
 }
}

// RED v0.3 — spatial, cinematic score. A short, original room impulse
// response gives the synth instruments natural tails; gunfire stays dry.
let redReverb=null,redRoomContext=null;
function redScoreRoom(){
 if(!audio||!audio.createConvolver)return null;
 if(redRoomContext===audio&&redReverb)return redReverb;
 let n=Math.floor(audio.sampleRate*2.25),imp=audio.createBuffer(2,n,audio.sampleRate);
 for(let c=0;c<2;c++){let samples=imp.getChannelData(c),seed=421+c*131;for(let i=0;i<n;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;let t=i/audio.sampleRate;
  samples[i]=(seed/4294967296*2-1)*Math.exp(-t*3.9)*(.18+.8*Math.min(1,t/.045));
 }}
 redReverb=audio.createConvolver();redReverb.buffer=imp;redReverb.normalize=true;redRoomContext=audio;
 let wet=audio.createGain(),filter=audio.createBiquadFilter();wet.gain.value=.22;filter.type="lowpass";filter.frequency.value=2800;redReverb.connect(filter);filter.connect(wet);wet.connect(musicOutput||audio.destination);return redReverb
}
function redPad(note,when,dur,vol,bright=false){
 let f=hz(note);
 // Bowed, slowly beating partials. The slight detuning is intentional.
 musicTone(f,dur,vol,"triangle",f*.998,when,bright?1200:620,Math.min(1.1,dur*.31));
 musicTone(f*1.003,dur*.92,vol*.40,"sawtooth",f*.999,when+.04,bright?880:410,Math.min(.9,dur*.27));
 musicTone(f*.501,dur*.95,vol*.32,"sine",f*.499,when+.06,370,.65)
}
function redScoreLayer(theme,i,when,step,state,chapter,pressure){
 let action=state==="combat"||state==="boss",boss=state==="boss",m=theme.meter,j=i%m,bar=Math.floor(i/m),base=theme.root,root=theme.harm[bar%4];
 if(action){
   if(j===0){redPad(base+root+7,when,step*m*1.32,boss?.027:.016,boss);redPad(base+root+13,when+.10,step*m*.90,boss?.018:.011,boss)}
   if(j===0||j===m/2&&boss){musicTone(47,step*3.3,boss?.077:.042,"sine",25,when,280,.012);musicNoise(step*.7,.021,300,when,"lowpass")}
   if(j===m-1&&bar%2===1){musicNoise(step*1.15,boss?.031:.016,2200,when,"bandpass");musicTone(hz(base+31),step*1.7,.012,"triangle",hz(base+24),when,1800,.035)}
   // Chapter-specific acoustic colours remain over the new breakbeat and urgent boss drive.
   if(chapter===0&&j===m-3&&bar%2===0)motifVoice(theme,base+29,when,step*3,.026);
   if(chapter===1&&j===3)musicTone(hz(base+18),step*1.5,.023,"sine",hz(base+17),when,1500,.012);
   if(chapter===2&&(j===2||j===8))musicTone(132,step*.8,.036,"triangle",70,when,470);
   if(chapter===3&&j===1&&bar%4===2)redPad(base+24,when,step*m*.70,.022,true);
   if(chapter===4&&j%4===3)musicNoise(step*.5,.026,910,when,"bandpass");
   if(chapter===5&&j===6)redPad(base+19,when,step*m*.68,.018);
   if(chapter===6&&j%4===1)musicTone(hz(base+24+j%7),step*.6,.019,"sine",hz(base+22+j%7),when,2100);
   if(boss&&j%4===2)musicTone(hz(base+7),step*1.35,.024+pressure*.012,"sawtooth",hz(base+6),when,570,.013)
 }else{
   let q=i%8,root=theme.harm[Math.floor(i/8)%4];
   if(q===0){redPad(base+root,when,step*7.4,.022);redPad(base+root+13,when+.25,step*6.6,.016);}
   if(q===3)redPad(base+root+18,when,step*3.9,.011,true);
   if(q===5&&chapter===2)musicNoise(Math.min(1.5,step*1.55),.012,580,when,"lowpass");
   if(q===6&&chapter===6)musicTone(hz(base+29),step*1.2,.010,"sine",hz(base+28),when,900,.22)
 }
}
