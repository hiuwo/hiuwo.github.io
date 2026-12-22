/* Register analysis v2. Study-informed features, not a clinical or pretrained register classifier.
   One feature vector per independently recorded take. Pitch and vowel condition comparisons,
   rather than act as proxies for a register. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=Number.isFinite;
function median(x){const a=x.filter(finite).sort((a,b)=>a-b);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:null}
function avg(a){return a.length?a.reduce((s,x)=>s+x,0)/a.length:null}
function db(p){return 10*Math.log10(Math.max(p,1e-15))}
const power=x=>10**(x/10);
function features(freq,rate,fft,f,lpc,period,level){
 if(!f||f<55)return null;
 const step=rate/fft,H=[],noise=[];
 const n=Math.min(12,Math.floor(Math.min(6000,rate/2-50)/f));
 function peak(h){const k=h/step, radius=Math.max(.8,Math.min(2.8,f/step*.18));let v=-130;for(let i=Math.max(1,Math.floor(k-radius));i<=Math.min(freq.length-1,Math.ceil(k+radius));i++)if(finite(freq[i]))v=Math.max(v,freq[i]);return v}
 for(let i=1;i<=n;i++){H.push(peak(i*f));if(i<n)noise.push(peak((i+.5)*f))}
 const hi=Math.max(...H),relative=H.map(x=>clamp(x-hi,-65,0));
 const valid=H.filter(x=>x>hi-52).length;
 const harmonicContrast=median(H.slice(0,-1).map((x,i)=>Math.max(x,H[i+1])-noise[i]));
 // Use comparable harmonic *order*, not absolute spectral centroid alone.
 const raw12=clamp(H[0]-H[1],-55,55);
 const x=[],y=[];for(let i=0;i<Math.min(8,H.length);i++){x.push(Math.log2(i+1));y.push(Math.max(H[i],hi-58))}
 const xm=avg(x),ym=avg(y),den=x.reduce((s,v)=>s+(v-xm)**2,0),slope=den?x.reduce((s,v,i)=>s+(v-xm)*(y[i]-ym),0)/den:null;
 const upper=db(H.slice(3,8).reduce((s,v)=>s+power(v),0))-db(H.slice(0,3).reduce((s,v)=>s+power(v),0));
 let f1=null,f2=null,f3=null,adjusted=null;
 if(f<=330&&lpc?.formants?.length>=2){
  const [a,b,c]=lpc.formants;
  if(a>=180&&a<=1100&&b>=650&&b<=3300&&b-a>=200){f1=a;f2=b;f3=c??null;
   if(lpc.envelope?.length){
    const at=target=>{let p=lpc.envelope;let k=Math.min(p.length-1,Math.round(target/25));return p[k]?.db};
    const d=at(f)-at(2*f);
    // Rough filter correction only; LPC is not a glottal flow measurement.
    if(finite(d)&&Math.abs(d)<=18&&f<=250)adjusted=clamp(raw12-d,-55,55);
   }
  }
 }
 return {h:relative,raw12,slope,upper:clamp(upper,-65,40),contrast:harmonicContrast,period,level,f1,f2,f3,adjusted,valid,m:69+12*Math.log2(f/440)};
}
function aggregate(frames){
 const keys=['m','raw12','slope','upper','contrast','period','level','f1','f2','f3','adjusted','valid'];
 const a={};for(const k of keys)a[k]=median(frames.map(x=>x[k]));
 a.h=Array.from({length:12},(_,i)=>median(frames.map(x=>x.h[i])));
 a.h=a.h.filter((v,i)=>v!==null&&i<12);
 return a;
}
function vowelDistance(a,b){
 if(!finite(a.f1)||!finite(a.f2)||!finite(b.f1)||!finite(b.f2))return null;
 return Math.hypot(Math.log2(a.f1/b.f1)/.48,Math.log2(a.f2/b.f2)/.45);
}
function distance(a,b){
 const values=[];
 const add=(x,y,scale,weight)=>{if(finite(x)&&finite(y))values.push([Math.min(5,Math.abs(x-y)/scale)**2,weight])};
 add(a.raw12,b.raw12,9,1.7);add(a.slope,b.slope,6,1.6);add(a.upper,b.upper,11,1.4);
 add(a.adjusted,b.adjusted,13,.5);add(a.contrast,b.contrast,14,.45);add(a.period,b.period,.15,.25);
 // Compare relative harmonic patterns without treating pitch or input level as the register.
 let n=Math.min(a.h.length,b.h.length,8),sum=0;for(let i=0;i<n;i++)sum+=(clamp(a.h[i]-b.h[i],-45,45)/15)**2;
 if(n>=3)values.push([sum/n,1.5]);
 return Math.sqrt(values.reduce((s,[x,w])=>s+x*w,0)/Math.max(.001,values.reduce((s,[x,w])=>s+w,0)));
}
const vowels={ah:{label:'AH /ɑ/',f1:730,f2:1150},oo:{label:'OO /u/',f1:330,f2:900},ee:{label:'EE /i/',f1:300,f2:2400}};
function inferVowel(sample,takes){
 if(!finite(sample?.f1)||!finite(sample?.f2))return {key:null,label:'Unresolved',personal:false,reason:'Formants unavailable or sparse harmonics'};
 const ranked=Object.entries(vowels).map(([key,proto])=>{
  const personal=takes.filter(x=>x.vowel===key&&finite(x.data.f1)&&finite(x.data.f2));
  const near=personal.sort((a,b)=>Math.abs(a.data.m-sample.m)-Math.abs(b.data.m-sample.m)).slice(0,5);
  const template=near.length>=2?{f1:median(near.map(t=>t.data.f1)),f2:median(near.map(t=>t.data.f2))}:proto;
  return {key,label:proto.label,d:vowelDistance(sample,template),personal:near.length>=2,template}
 }).sort((a,b)=>a.d-b.d);
 const top=ranked[0],gap=ranked[1].d-top.d;
 return top.d<1.65&&gap>.22?{...top,reason:top.personal?'Closest personal vowel':'Approximate reference vowel'}:{key:null,label:'Ambiguous vowel',personal:false,reason:'F1/F2 overlap or differ from references'};
}
function qualify(takes,label){return takes.filter(t=>t.label===label).length>=2}
function classify(sample,takes,labels,vowelHint=null){
 const all=labels.filter(l=>qualify(takes,l));
 if(!sample)return {label:null,reason:'Waiting for a stable voiced note',ranked:[]};
 if(all.length<2)return {label:null,reason:'Record at least 2 independent takes in two known registers',ranked:[]};
 const inferred=inferVowel(sample,takes),vv=vowelHint||(inferred.personal?inferred.key:null);
 // Restrict to comparable pitch and vowel if known; otherwise compare resonance distance.
 const ranked=all.map(label=>{
  const near=takes.filter(t=>t.label===label&&Math.abs(t.data.m-sample.m)<=4&&(!vv||t.vowel===vv)).map(t=>{
   const vd=vowelDistance(sample,t.data);
   // Large differences in vowel filter are not appropriate register comparisons.
   if(!vv&&vd!==null&&vd>2.1)return null;
   const d=distance(sample,t.data),pitchPenalty=.07*Math.abs(t.data.m-sample.m),resPenalty=vd==null?0:Math.min(.4,vd*.12);
   return {take:t,d:d+pitchPenalty+resPenalty,base:d};
  }).filter(Boolean).sort((a,b)=>a.d-b.d);
  if(!near.length)return null;
  const best=near.slice(0,Math.min(3,near.length));
  const d=best.length===1?best[0].d+.12:best.reduce((s,x,i)=>s+x.d/(i+1),0)/best.reduce((s,x,i)=>s+1/(i+1),0);
  return {label,d,near:near.length,best:best[0].take,similarity:Math.round(100*Math.exp(-.75*d*d))};
 }).filter(Boolean).sort((a,b)=>a.d-b.d);
 if(ranked.length<2)return {label:null,reason:'Need comparable pitch/vowel samples in two registers',ranked,vowel:inferred};
 const top=ranked[0],gap=ranked[1].d-top.d;
 const comparableVowel=vv||finite(sample.f1)&&finite(sample.f2)||top.best.vowel===ranked[1].best.vowel;
 const ok=top.d<1.8&&gap>.18&&sample.period>=.75&&comparableVowel;
 return {label:ok?top.label:null,reason:ok?'Closest calibrated acoustic pattern':!comparableVowel?'Choose the vowel you are singing for a fairer comparison':top.d>=1.8?'Outside your recorded examples':'Register patterns overlap',confidence:ok?clamp((gap-.1)/.8,0,1)*clamp(1-top.d/2.4,0,1):0,ranked,vowel:inferred};
}
// Experimental paired contrast: restrict comparisons to repeated recordings of one
// explicitly selected vowel on the same pitch. No pitch-derived label, no probability.
function comparePaired(sample,takes,labels,vowelHint){
 const fail=(reason,ranked=[])=>({label:null,reason,ranked});
 if(!sample||!finite(sample.m)||sample.period<.8)return fail('Waiting for a stable voiced note.');
 if(!vowelHint||!vowels[vowelHint])return fail('Select the vowel you are singing first.');
 const target=Math.round(sample.m);
 if(Math.abs(sample.m-target)>.5)return fail('Hold a steady note.');
 const groups=labels.map(label=>{
  const group=takes.filter(t=>t.label===label&&t.vowel===vowelHint&&t.target===target&&finite(t.data?.m)&&Math.abs(t.data.m-target)<=.8&&t.data.period>=.75);
  if(group.length<2)return null;
  const ref=group.map(t=>t.data),center=aggregate(ref),spread=median(ref.map(s=>distance(center,s))),d=distance(sample,center);
  const best=group.slice().sort((a,b)=>distance(sample,a.data)-distance(sample,b.data))[0];
  return {label,group,center,spread,d,best,similarity:Math.round(100*Math.exp(-.8*d*d))};
 }).filter(Boolean).sort((a,b)=>a.d-b.d);
 if(groups.length<2)return fail('Need two repeated takes in each of two labels, at this same note and vowel.');
 const top=groups[0],other=groups[1];
 if(top.spread>.75||other.spread>.75)return fail('Repeated references vary too much for a meaningful comparison.',groups);
 if(distance(top.center,other.center)<top.spread+other.spread+.65)return fail('Reference patterns overlap. No label inferred.',groups);
 if(top.d>1.0||other.d-top.d<.45)return fail('Live sound is ambiguous or outside the repeated samples.',groups);
 return {label:top.label,reason:'Closest acoustic sample among '+groups.length+' comparable labels; not register identification.',ranked:groups};
}
const api={features,aggregate,inferVowel,classify,comparePaired,qualify,distance,vowels,median};
if(typeof module!=='undefined')module.exports=api;else root.VoxRegister=api;
})(typeof window!=='undefined'?window:globalThis);
