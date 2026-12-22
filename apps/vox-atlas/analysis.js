/* DSP: self-contained, no network or third-party runtime. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const midi=f=>69+12*Math.log2(f/440);
const hz=m=>440*Math.pow(2,(m-69)/12);
const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const note=m=>Number.isFinite(m)?names[((Math.round(m)%12)+12)%12]+(Math.floor(Math.round(m)/12)-1):'—';
function downsample(x,rate,target){
 const step=Math.max(1,Math.round(rate/target)), n=Math.floor(x.length/step), y=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<step;j++)s+=x[i*step+j];y[i]=s/step}
 return [y,rate/step];
}
function pitch(x,rate){
 let mean=0,ss=0;for(const a of x)mean+=a;mean/=x.length;for(const a of x)ss+=(a-mean)**2;
 const rms=Math.sqrt(ss/x.length),db=20*Math.log10(Math.max(rms,1e-8));
 if(db < -58)return {f:0,period:0,db};
 const [y,sr]=downsample(x,rate,12000), max=Math.min(Math.floor(sr/55),Math.floor(y.length/2)-2),min=Math.max(2,Math.floor(sr/1250)),len=y.length-max-1;
 if(max<=min||len<50)return {f:0,period:0,db};
 const d=new Float64Array(max+2);let cum=0;
 for(let tau=1;tau<=max;tau++){let sum=0;for(let j=0;j<len;j++){const a=y[j]-y[j+tau];sum+=a*a}cum+=sum;d[tau]=cum?sum*tau/cum:1}d[0]=1;
 let best=0;for(let tau=min;tau<max;tau++)if(d[tau]<.16){while(tau<max-1&&d[tau+1]<d[tau])tau++;best=tau;break}
 if(!best){let v=.30;for(let tau=min;tau<max;tau++)if(d[tau]<v){v=d[tau];best=tau}}
 if(!best)return {f:0,period:0,db};
 const a=d[best-1],b=d[best],c=d[best+1],den=a-2*b+c,delta=den?clamp(.5*(a-c)/den,-.5,.5):0;
 const f=sr/(best+delta),period=1-b;
 return {f:f>=55&&f<=1250?f:0,period,db};
}
function features(spec,rate,fft,f,period){
 const step=rate/fft, n=Math.min(spec.length,Math.floor(5000/step)),low=Math.max(2,Math.floor(70/step));
 let s=0,weighted=0;for(let i=low;i<n;i++){const p=10**(Math.max(spec[i],-120)/10);s+=p;weighted+=p*i*step}
 const peak=(freq)=>{let k=Math.round(freq/step),v=-120;for(let i=Math.max(1,k-1);i<=Math.min(spec.length-1,k+1);i++)v=Math.max(v,spec[i]);return v};
 return {centroid:s?weighted/s:0,h12:f?clamp(peak(f)-peak(2*f),-45,45):0,period};
}
function lpc(x,rate,f){
 if(!f||f>420)return null;
 const [y,sr]=downsample(x,rate,10000), n=y.length,p=Math.min(16,Math.round(sr/1000)+2),z=new Float64Array(n),r=new Float64Array(p+1);
 for(let i=1;i<n;i++)z[i]=(y[i]-.96*y[i-1])*(.54-.46*Math.cos(2*Math.PI*i/(n-1)));
 for(let k=0;k<=p;k++)for(let i=k;i<n;i++)r[k]+=z[i]*z[i-k];
 if(r[0]<1e-8)return null;
 let a=new Float64Array(p+1);a[0]=1;let err=r[0];
 for(let k=1;k<=p;k++){let acc=r[k];for(let j=1;j<k;j++)acc+=a[j]*r[k-j];const q=clamp(-acc/Math.max(err,1e-12),-.985,.985),b=a.slice();for(let j=1;j<k;j++)b[j]=a[j]+q*a[k-j];b[k]=q;a=b;err*=1-q*q}
 const maxHz=Math.min(5000,sr/2-100), envelope=[];for(let v=0;v<=maxHz;v+=25){let re=1,im=0;for(let j=1;j<=p;j++){const t=2*Math.PI*v*j/sr;re+=a[j]*Math.cos(t);im-=a[j]*Math.sin(t)}envelope.push({hz:v,db:-10*Math.log10(Math.max(re*re+im*im,1e-12))})}
 const peaks=[];for(let i=3;i<envelope.length-3;i++){const v=envelope[i];if(v.hz>=180&&v.hz<=3500&&v.db>envelope[i-1].db&&v.db>=envelope[i+1].db&&v.db-Math.min(envelope[i-3].db,envelope[i+3].db)>.3){if(!peaks.length||v.hz-peaks.at(-1)>180)peaks.push(v.hz)}}
 return {envelope,formants:peaks.slice(0,3)};
}
function distance(a,b){
 const c=Math.log2(Math.max(50,a.centroid)/Math.max(50,b.centroid));
 return Math.sqrt((c/.75)**2+((a.h12-b.h12)/14)**2+((a.period-b.period)/.18)**2+((a.m-b.m)/10)**2);
}
function classify(sample,refs){
 const ranked=Object.entries(refs).filter(([,r])=>r.length).map(([label,r])=>{const ds=r.map(s=>distance(sample,s)).sort((a,b)=>a-b);return [label,ds.slice(0,Math.min(3,ds.length)).reduce((a,b)=>a+b,0)/Math.min(3,ds.length)]}).sort((a,b)=>a[1]-b[1]);
 if(ranked.length<2)return {label:null,confidence:0,reason:'Calibrate at least two labels'};
 const [label,d]=ranked[0],gap=ranked[1][1]-d,confidence=clamp(1-d/4,0,1)*clamp(gap/1.25,0,1);
 return {label:d<2.4&&gap>.22?label:null,confidence,reason:d>=2.4?'Unlike your recorded examples':'References overlap'};
}
const api={clamp,midi,hz,note,pitch,features,lpc,classify};
if(typeof module!=='undefined')module.exports=api;else root.VoxDSP=api;
})(typeof window!=='undefined'?window:globalThis);
