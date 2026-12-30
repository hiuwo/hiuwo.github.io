let ac,mix,noise,on=false,nextBeat=0,rumble=22,flash=0
function sound(yes){
 on=yes
 if(!yes){if(mix)mix.gain.value=0;return}
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();mix=ac.createGain();mix.connect(ac.destination)
 noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let a=noise.getChannelData(0);for(let k=0;k<a.length;k++)a[k]=Math.random()*2-1
 for(let f of [55,55.14,110.04,164.87]){let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.025;o.connect(g).connect(mix);o.start()}}
 ac.resume();mix.gain.value=.65;if(navigator.audioSession)navigator.audioSession.type='playback'
 }catch{}
}
function tone(f,d=.13,v=.08,end=f,delay=0,n=false,attack=.012){
 if(!on||!mix)return
 let a=ac.currentTime+delay,g=ac.createGain(),s=n?ac.createBufferSource():ac.createOscillator(),b=n?ac.createBiquadFilter():s
 if(n){s.buffer=noise;s.loop=true;s.connect(b)}
 b.frequency.setValueAtTime(f,a);b.frequency.exponentialRampToValueAtTime(end,a+d)
 g.gain.setValueAtTime(.00001,a);g.gain.linearRampToValueAtTime(v,a+attack);g.gain.exponentialRampToValueAtTime(.00001,a+d);b.connect(g).connect(mix);s.start(a);s.stop(a+d+.01)
}
function fx(k){
 switch(k){
 case 'wet':for(let i=0;i<5;i++)tone(480+Math.random()*1300,.25,.057,240,i*.027,true,.03);break
 case 'foot':tone(250,.17,.32,92,0,true);tone(106,.11,.047,50);break
 case 'lock':tone(540,.19,.28,110,0,true);tone(170,.12,.085,88,.13);break
 case 'knob':tone(1300,.16,.17,330,0,true);tone(186,.49,.062,86,.1);tone(400,.35,.24,76,.48,true);break
 case 'groan':tone(113,1.6,.09,61,0,false,.34);tone(227,1.3,.038,127,.16,false,.25);break
 case 'tip':tone(900,.14,.2,210,0,true);tone(1212,.07,.055,820,.13);break
 case 'laser':tone(980,.19,.086,115);break
 case 'switch':tone(2400,.12,.13,125,0,true);tone(280,.19,.055,420,.05);break
 default:tone(k==='back'?410:510,.1,.048,k==='back'?190:760)
 }}
function scoring(dt){
 flash=Math.max(0,flash-dt*2)
 if((rumble-=dt)<0){rumble=34+Math.random()*46;flash=.33;tone(185,4,.27,52,.63,true,.74);tone(89,3,.25,47,1.5,true,.48)}
 if(!on||!ac||nextBeat>ac.currentTime)return
 if(S.room===15&&!S.won){nextBeat=ac.currentTime+.43;tone(113,.28,.16,43);tone(3200,.1,.04,250,.22,true);tone(82,.2,.05,65,.22)}
 else if(S.won&&S.room!==17){tone(350,1.75,.044,629,0,false,.68);tone(629,1.7,.04,350,1.25,false,.34);nextBeat=ac.currentTime+3.5}
}
