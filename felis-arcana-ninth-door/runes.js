// All runes are one continuous path. Direction reversal allowed. Diamond and figure eight support near closure.
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
export const RUNES={
 Shadow:{color:'#b79ce7',kind:'Element',path:seq(41,t=>[.75-.59*Math.sin(t*Math.PI),.1+.8*t]),desc:'Shadow • damages and disrupts demons.'},
 Bind:{color:'#91d4bb',kind:'Behaviour',path:seq(65,t=>[.5+.39*Math.sin(t*2*Math.PI),.5+.28*Math.sin(t*4*Math.PI)]),desc:'Figure eight • immobilises the target.'},
 Fire:{color:'#f6a675',kind:'Element',path:[[.12,.83],[.50,.15],[.88,.83]],desc:'Flame • damage and burning.'},
 Projectile:{color:'#9fc9fd',kind:'Form',path:[[.10,.53],[.87,.53],[.61,.24],[.87,.53],[.61,.82]],desc:'Arrow • turns magic into a ranged bolt. Retrace the tip in one stroke.'},
 Light:{color:'#f6df9b',kind:'Element',closed:true,path:[[.5,.09],[.9,.5],[.5,.91],[.1,.5],[.5,.09]],desc:'Radiance • reveals concealed demons and breaks the Sleeper’s shield.'}
};
export function runeSvg(name){let r=RUNES[name];if(!r)return '';return '<svg viewBox="0 0 100 100" fill="none" aria-label="'+name+'"><path d="'+r.path.map((p,i)=>(i?'L':'M')+(p[0]*100).toFixed(1)+' '+(p[1]*100).toFixed(1)).join(' ')+'" stroke="'+r.color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function sample(pts,n=64){if(pts.length<2)return [];let dist=[0];for(let i=1;i<pts.length;i++)dist.push(dist[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));let total=dist.at(-1);if(total<.001)return [];let out=[],j=1;for(let i=0;i<n;i++){let x=total*i/(n-1);while(j<dist.length-1&&dist[j]<x)j++;let f=(x-dist[j-1])/(dist[j]-dist[j-1]||1);out.push([pts[j-1][0]+(pts[j][0]-pts[j-1][0])*f,pts[j-1][1]+(pts[j][1]-pts[j-1][1])*f]);}return out}
function norm(p){let x=p.map(v=>v[0]),y=p.map(v=>v[1]);let minx=Math.min(...x),maxx=Math.max(...x),miny=Math.min(...y),maxy=Math.max(...y);let w=maxx-minx,h=maxy-miny,s=Math.max(w,h)||1;return p.map(v=>[(v[0]-(minx+maxx)/2)/s,(v[1]-(miny+maxy)/2)/s])}
const templates=Object.fromEntries(Object.entries(RUNES).map(([n,r])=>[n,norm(sample(r.path))]));
const score=(a,b)=>a.reduce((s,p,i)=>s+Math.hypot(p[0]-b[i][0],p[1]-b[i][1]),0)/a.length;
export function recognize(path,known,adapt={}){
 let len=path.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0);if(len<28||path.length<4)return null;
 let q=norm(sample(path));if(!q.length)return null;let results=[];
 for(let name of known){let t=templates[name],r=RUNES[name];let best=Infinity;
 let variants=[t,[...t].reverse()];
 if(r.closed||name==='Bind')for(let k=4;k<63;k+=4){let v=[...t.slice(k,63),...t.slice(0,k),t[k]];variants.push(v,[...v].reverse())}
 // Alternate arrow variant: draw shaft then one arrowhead, continuing via tip (no second branch).
 if(name==='Projectile'){let a=norm(sample([[.1,.5],[.88,.5],[.61,.22]]));variants.push(a,[...a].reverse())}
 if(adapt[name])variants.push(norm(sample(adapt[name])));
 for(let angle of [-.22,0,.22]){let c=Math.cos(angle),s=Math.sin(angle),p=q.map(([x,y])=>[c*x-s*y,s*x+c*y]);for(let v of variants)best=Math.min(best,score(p,v))}
 results.push({name,score:best,quality:Math.max(0,Math.min(1,1-best/.28))});
 }
 results.sort((a,b)=>a.score-b.score);let r=results[0];return r&&r.score<.22&&(results.length===1||r.score<.115||results[1].score-r.score>.023)?r:null;
}
export function compile(queue){
 let names=queue.map(q=>typeof q==='string'?q:q.name),e=names.filter(n=>RUNES[n].kind==='Element'),mod=names.find(n=>RUNES[n].kind!=='Element');if(!e.length)return {error:'Begin with an elemental rune.'};if(RUNES[names[0]].kind!=='Element')return {error:'Draw the element first.'};if(names.length>2)return {error:'Two runes per spell in Chapter I.'};
 let element=e[0],second=e[1],base={Shadow:20,Fire:23,Light:17}[element],mana={Shadow:12,Fire:13,Light:12}[element],name=element==='Light'?'Reveal':element+' Burst',damage=base,range=1.65,color=RUNES[element].color,burn=element==='Fire'?4:0,bind=0,reveal=element==='Light',projectile=false;
 if(mod==='Projectile'){name=element==='Fire'?'Fireball':element==='Light'?'Radiant Bolt':'Shadow Bolt';projectile=true;range=7;damage*=1.18;mana+=4}
 if(mod==='Bind'){name=element==='Fire'?'Burning Snare':element==='Light'?'Seal':'Shadow Prison';bind=3.8;damage*=.85;range=5;mana+=4}
 if(second){mana+=10;range=2.7;damage*=1.55;if(second===element){name='Greater '+element;burn*=1.4}else if(e.includes('Fire')&&e.includes('Shadow')){name=element==='Fire'?'Black Flame':'Umbral Ember';burn=8;bind=1.2;color='#d492eb'}else if(e.includes('Light')&&e.includes('Shadow')){name=element==='Light'?'Eclipse':'Twilight';reveal=true;bind=1.6;color='#d9c3fb'}else {name=element==='Fire'?'Solar Flame':'Dawnfire';reveal=true;burn=6;color='#ffcf8d'}}
 let qual=queue.reduce((a,q)=>a+(q.quality??.5),0)/queue.length,bonus=Math.max(0,(qual-.55)/.45)*.15;
 return {name,element,second,damage:Math.round(damage*(1+bonus)),mana:Math.round(mana*(1-bonus)),range,color,burn,bind,reveal,projectile,quality:qual};
}
