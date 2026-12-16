function audioStart(){if(!sound&&!music)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)()}if(audio.state==="suspended")audio.resume().catch(()=>{})}catch{}}
function tone(freq=110,dur=.15,volume=.04,kind="sine",end=freq,delay=0){if(!sound||!audio)return;try{let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+dur);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur)}catch{}}
function noise(dur=.14,vol=.15,cut=1400){if(!sound||!audio)return;try{let len=Math.floor(audio.sampleRate*dur),buf=audio.createBuffer(1,len,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;f.type="lowpass";f.frequency.value=cut;g.gain.value=vol;src.connect(f);f.connect(g);g.connect(audio.destination);src.start()}catch{}}
function sfx(name){if(name==="smg"){noise(.09,.23,2600);tone(170,.08,.075,"triangle",52)}else if(name==="knife"){noise(.16,.15,3800);tone(320,.09,.035,"triangle",80)}else if(name==="thunder"){noise(1.4,.32,240);tone(45,.9,.10,"sine",22)}else if(name==="lift"){tone(740,.24,.065,"sine",740);tone(480,.32,.05,"sine",480,.22);noise(.8,.1,450)}else if(name==="blackout"){noise(.18,.14,1600);tone(85,.45,.065,"triangle",20)}else if(name==="curtain"||name==="paper"){noise(.85,.08,1500)}else if(name==="trolley"||name==="gate"){noise(.7,.12,900);tone(85,.38,.03,"triangle",50)}else if(name==="pistol"){noise(.14,.30,2200);tone(140,.11,.09,"triangle",45)}else if(name==="shotgun"){noise(.28,.45,1300);tone(90,.18,.14,"triangle",28)}else if(name==="empty"){tone(190,.055,.07,"square",95)}else if(name==="hit"){tone(180,.10,.04,"triangle",62);noise(.07,.06,300)}else if(name==="kill"){tone(380,.11,.05,"sine",160);tone(600,.12,.025,"triangle",400,.08)}else if(name==="reload"){noise(.09,.12,850);tone(600,.045,.04,"square",320,.19)}else if(name==="loaded"){tone(440,.07,.05,"triangle",150);noise(.07,.10,1500)}else if(name==="hurt"){noise(.30,.20,360);tone(90,.28,.13,"sawtooth",40)}else if(name==="pickup"){tone(480,.11,.05,"triangle",680);tone(740,.12,.04,"triangle",1000,.1)}else if(name==="step"){noise(.09,.035,220);tone(50,.12,.015,"sine",25)}else if(name==="groan"){tone(rnd(57,86),.7,.032,"sawtooth",rnd(30,50));noise(.5,.06,245)}else if(name==="alarm"){tone(340,.22,.05,"square",310);tone(340,.22,.05,"square",310,.32)}else if(name==="clear"){tone(200,.18,.06,"triangle",320);tone(330,.25,.06,"triangle",450,.17)}else if(name==="explosion"){noise(.65,.46,550);tone(85,.4,.11,"triangle",28)}}
// Original procedural score. No sampled or existing compositions.
let beatIndex=0,nextMusicAt=0,musicState="",musicNodes=[];
function musicTone(freq,dur,v,kind="sine",end=freq,t=null){
 if(!music||!audio||audio.state!=="running")return;try{
 let time=t??audio.currentTime,o=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain();
 o.type=kind;o.frequency.setValueAtTime(freq,time);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),time+dur);
 f.type="lowpass";f.frequency.value=kind==="sine"?1800:900;g.gain.setValueAtTime(.0005,time);g.gain.linearRampToValueAtTime(v,time+.015);g.gain.exponentialRampToValueAtTime(.0005,time+dur);
 o.connect(f);f.connect(g);g.connect(audio.destination);o.start(time);o.stop(time+dur);musicNodes.push(o);o.onended=()=>{musicNodes=musicNodes.filter(s=>s!==o)}
 }catch{}
}
function musicNoise(dur,v,cut,t){if(!music||!audio)return;try{let n=Math.floor(audio.sampleRate*dur),buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;f.type=cut>1500?"highpass":"lowpass";f.frequency.value=cut;g.gain.value=v;src.connect(f);f.connect(g);g.connect(audio.destination);src.start(t);musicNodes.push(src);src.onended=()=>musicNodes=musicNodes.filter(x=>x!==src)}catch{}}
function stopMusic(){for(let s of musicNodes){try{s.stop()}catch{}}musicNodes=[];nextMusicAt=0;musicState=""}
function musicTick(state,chapter=0){
 if(!music||!audio||audio.state!=="running"||state==="silent"){if(musicState)stopMusic();return}
 if(musicState!==state){stopMusic();musicState=state;nextMusicAt=audio.currentTime+.035;beatIndex=0}
 const t=audio.currentTime,base=[49,51.91,46.25,43.65,55,41.20,38.89][chapter%7],combat=state==="combat",boss=state==="boss",interval=combat||boss?60/(boss?130:114)/2:1.1;
 if(nextMusicAt<t-.2)nextMusicAt=t+.03;
 while(nextMusicAt<t+.18){let i=beatIndex++,when=nextMusicAt;
  if(combat||boss){const pattern=[0,0,3,-1,0,6,3,-2,0,0,3,5,-1,3,6,-2];let note=base*Math.pow(2,pattern[i%16]/12);musicTone(note,.23,boss?.074:.052,"triangle",note*.99,when);
    if(i%4===0||i%8===5)musicTone(95,.19,.12,"sine",31,when);if(i%4===2){musicNoise(.14,.056,1050,when);musicTone(165,.09,.022,"triangle",72,when)}
    if(i%2===1)musicNoise(.065,.027,4200,when);if(i%8===0)musicTone(base*2.01,.9,.024,"sine",base*1.995,when);
    if(i%16===12)musicTone(base*3.02,.45,.021,"triangle",base*2.88,when)
  }else{if(i%4===0)musicTone(base*.5,3.8,.045,"sine",base*.495,when);if(i%4===1)musicTone(base*1.498,2.2,.019,"sine",base*1.49,when);if(i%7===2)musicTone(base*5.65,.9,.021,"triangle",base*5.62,when);if(i%11===5)musicNoise(.7,.013,320,when)}
  nextMusicAt+=interval;
 }
}
