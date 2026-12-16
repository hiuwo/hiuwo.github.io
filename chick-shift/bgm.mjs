// Original music, with a one-off opening and a sample-aligned repeating section.
export class BackgroundMusic {
  constructor(url,loopStart=3.2){
    this.loopStart=loopStart;
    this.offset=0; this.volume=.34; this.epoch=0; this.starting=false; this.source=null; this.gain=null;
    this.bytes=fetch(url).then(r=>{if(!r.ok)throw Error('Music unavailable');return r.arrayBuffer();}).catch(()=>null);
  }
  prepare(context){
    if(!context)return Promise.resolve(null);
    if(!this.loadPromise){
      this.loadPromise=this.bytes.then(bytes=>bytes?context.decodeAudioData(bytes):null)
        .then(buffer=>(this.buffer=buffer)).catch(()=>null);
    }
    return this.loadPromise;
  }
  wrap(offset){
    const end=this.buffer?Math.min(28.8,this.buffer.duration):0;
    if(!end||offset<end)return Math.max(0,offset);
    const span=end-this.loopStart;
    return span>0?this.loopStart+(offset-this.loopStart)%span:0;
  }
  async play(context){
    if(!context||this.source||this.starting)return;
    this.starting=true;
    const epoch=++this.epoch;
    const buffer=await this.prepare(context);
    if(epoch!==this.epoch)return;
    this.starting=false;
    if(!buffer||this.source)return;
    try{
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=buffer;source.loop=true;source.loopStart=this.loopStart;source.loopEnd=Math.min(28.8,buffer.duration);
      gain.gain.value=this.volume;source.connect(gain);gain.connect(context.destination);
      this.offset=this.wrap(this.offset);this.anchor=context.currentTime;this.context=context;
      this.source=source;this.gain=gain;source.start(0,this.offset);
    }catch{this.source=null;this.gain=null;}
  }
  pause(){
    ++this.epoch; this.starting=false; // Also cancels any outstanding asynchronous start.
    if(!this.source)return;
    this.offset=this.wrap(this.offset+Math.max(0,this.context.currentTime-this.anchor));
    try{this.source.stop();this.source.disconnect();this.gain.disconnect();}catch{}
    this.source=null;this.gain=null;
  }
  reset(){this.pause();this.offset=0;}
  setVolume(value){
    this.volume=value;
    if(this.gain)this.gain.gain.setTargetAtTime(value,this.context.currentTime,.035);
  }
}
