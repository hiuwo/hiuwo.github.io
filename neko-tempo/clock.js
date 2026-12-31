'use strict';
// Map browser event timestamps to the music currently leaving the device.
// The manual control is a residual correction, never a second latency estimate.
function playbackClock(context,wireless){
 let latency=0,previous=-1,lastCheck=-1,frame=16.7;
 function now(stamp){
  const perf=performance.now(),audio=context.currentTime;
  if(audio!==lastCheck&&context.state==='running'){
   const output=context.getOutputTimestamp?.();
   const age=output?perf-output.performanceTime:Infinity;
   const measured=output?audio-output.contextTime-age/1000:NaN;
   const limit=wireless ? .45 : .125;
   const estimate=output?.contextTime>0&&Math.abs(age)<200&&measured>=0&&measured<=limit
    ?measured:Math.min(limit,Math.max(0,context.outputLatency||0));
   latency=lastCheck<0?estimate:latency+.10*(estimate-latency);
   lastCheck=audio
  }
  const lag=perf-stamp;
  return audio-latency-(lag>=0&&lag<250?lag/1000:0)
 }
 function lead(ms){
  const dt=ms-previous;
  if(previous>=0&&dt>=5&&dt<85)frame+=.15*(dt-frame);
  previous=ms;
  return Math.min(40,frame)/1000
 }
 return {now,lead}
}
