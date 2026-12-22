'use strict';
// Shared keyboard and live plots: keep the existing selects as internal accessible fallback.
(() => {
 const black=new Set([1,3,6,8,10]),pickers=[];
 for(const root of document.querySelectorAll('[data-piano]')){
  const id=root.dataset.piano,select=$(id);if(!select)continue;
  const header=document.createElement('div');header.className='piano-header';
  const label=document.createElement('span');label.textContent=id==='base'?'Starting note':'Choose a note';
  const value=document.createElement('strong');header.append(label,value);
  const scroll=document.createElement('div');scroll.className='piano-scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label','Piano keyboard. Scroll for more notes.');
  const keys=document.createElement('div');keys.className='piano-keys';scroll.append(keys);
  const low=34,high=84,whites=[];for(let n=low;n<=high;n++)if(!black.has(n%12))whites.push(n);
  // A black key at the left edge has its own partial leading slot.
  const leading=black.has(low%12)?.55:0,unit=34,offset=leading*unit;keys.style.width=(whites.length*unit+offset)+'px';
  const buttons=new Map();
  for(let n=low;n<=high;n++){
   const b=document.createElement('button');b.type='button';const dark=black.has(n%12);
   b.className='select-key '+(dark?'black':'white');b.dataset.midi=n;b.setAttribute('aria-label','Play and select '+note(n));b.setAttribute('aria-pressed','false');b.title=note(n)+' · '+Math.round(hz(n))+' Hz';
   const whiteIndex=whites.indexOf(n);const prev=whites.filter(x=>x<n).length-1;
   if(dark){b.style.left=(prev<0?0:offset+(prev+1)*unit-10)+'px';b.style.width='20px'}
   else{b.style.left=(offset+whiteIndex*unit)+'px';b.style.width=unit+'px'}
   const txt=document.createElement('span');txt.textContent=dark?note(n):note(n);b.append(txt);
   b.onclick=()=>{if(select.disabled)return;select.value=String(n);select.onchange?.();sync(true);draw();const kind={rangeTarget:'range',calPitch:'cal',clipPitch:'clip'}[id];if(kind)playGuide(kind);else playReference(n)};
   keys.append(b);buttons.set(n,b)
  }
  const hint=document.createElement('div');hint.className='piano-hint';hint.textContent='Tap a key to hear and select · swipe for other octaves';
  root.append(header,scroll,hint);root.dataset.ready='true';select.closest('label')?.classList.add('piano-replaced');
  pickers.push({root,id,select,value,scroll,buttons,last:null,open:false});
 }
 function sync(force=false){
  for(const p of pickers){
   const n=Number(p.select.value),shown=p.root.getClientRects().length>0;
   p.value.textContent=Number.isFinite(n)?note(n):'—';
   for(const [m,b] of p.buttons){const active=m===n;b.classList.toggle('chosen',active);b.disabled=p.select.disabled;b.setAttribute('aria-pressed',String(active))}
   if(shown&&(force||n!==p.last||!p.open)){const b=p.buttons.get(n);if(b)p.scroll.scrollLeft=b.offsetLeft-p.scroll.clientWidth/2+b.offsetWidth/2}
   p.last=n;p.open=shown;
  }
  if($('samplePlan'))for(const b of $('samplePlan').querySelectorAll('button'))b.disabled=$('calPitch').disabled;
 }
 function textEl(tag,text,cls){const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x}
 function renderMap(){
  const host=$('registerMap');if(!host)return;host.replaceChildren();
  const order=['Chest-like','Mix-like','Head-like','Falsetto-like'],plans=order.map(l=>({label:l,...pitchPlan(l)})),target=Number($('calPitch').value),notes=plans.flatMap(x=>x.anchors);
  const low=Math.max(34,Math.floor((Math.min(...notes,target)-1)/6)*6),high=Math.min(84,Math.ceil((Math.max(...notes,target)+1)/6)*6),toX=n=>clamp((n-low)/(high-low)*100,0,100);
  const head=document.createElement('div');head.className='register-map-heading';head.append(textEl('strong','Suggested register areas'),textEl('small','LOWER → HIGHER'));host.append(head);
  const axis=document.createElement('div');axis.className='register-map-axis';for(let n=Math.ceil(low/6)*6;n<=high;n+=6){const t=textEl('span',note(n));t.style.left=toX(n)+'%';axis.append(t)}host.append(axis);
  for(const plan of plans){
   const row=document.createElement('div');row.className='register-map-row'+(plan.label===selectedLabel?' chosen':'');
   const lab=document.createElement('div');lab.className='register-map-label';lab.append(textEl('strong',plan.label.replace('-like','')),textEl('small',plan.anchors.map(note).join(' · ')));const track=document.createElement('div');track.className='register-map-track';
   const band=document.createElement('div');band.className='register-map-band';band.style.left=toX(plan.lo-1)+'%';band.style.width=(toX(plan.hi+1)-toX(plan.lo-1))+'%';band.style.background=palette[plan.label];track.append(band);
   for(const n of plan.anchors){const dot=document.createElement('i');dot.className='register-map-dot';dot.style.left=toX(n)+'%';dot.style.background=palette[plan.label];dot.title=note(n);track.append(dot)}
   if(plan.label===selectedLabel){const mark=document.createElement('i');mark.className='register-map-target';mark.style.left=toX(target)+'%';mark.title='Selected '+note(target);track.append(mark)}
   row.append(lab,track);host.append(row)
  }
  const c=profile.comfort.filter(n=>n>=low&&n<=high);if(c.length){const row=document.createElement('div');row.className='register-map-row';const lab=document.createElement('div');lab.className='register-map-label';lab.append(textEl('strong','Your easy notes'),textEl('small',rangeStr(profile.comfort)));const track=document.createElement('div');track.className='register-map-track';for(const n of c){const dot=document.createElement('i');dot.className='register-map-dot comfort';dot.style.left=toX(n)+'%';track.append(dot)}row.append(lab,track);host.append(row)}
  host.append(textEl('p','Dots = suggested samples; white marker = current pitch. Overlap is normal. These are not your actual register boundaries.','fine'))
 }
 function scopeHost(){
  if(view==='calibrate')return $('calScope');
  if(view==='train')return $('trainScope');
  if(view==='atlas')return $('clipScope');
  if(view==='range'){
   const phase=$('range').dataset.guidePhase;if(phase==='find')return $('finderScope');
   return $('rangeScope');
  }return null
 }
 function draw(){
  const n=cur?Math.round(cur.m):null;
  for(const p of pickers)if(p.open)for(const [m,b] of p.buttons)b.classList.toggle('heard',m===n);
  const scope=$('liveScope'),host=scopeHost();if(!scope)return;
  if(!host){scope.hidden=true;return}
  if(scope.parentElement!==host)host.append(scope);scope.hidden=false;
  let target=null;if(view==='calibrate')target=Number($('calPitch').value);
  else if(view==='range'&&host.id!=='finderScope')target=Number($('rangeTarget').value);
  else if(view==='train'&&work){const i=clamp(Math.floor((performance.now()-work.begin)/(work.len*1000)),0,work.notes.length-1);target=work.notes[i]}
  else if(view==='train')target=Number($('base').value);else if(view==='atlas')target=Number($('clipPitch').value);
  const readout=$('scopeReadout');readout.textContent=cur?note(cur.m)+' · '+Math.round(cur.f)+' Hz'+(target!==null?' · '+(Math.round((cur.m-target)*100)>0?'+':'')+Math.round((cur.m-target)*100)+'¢ from target':''):stream?'Listening…':'Mic off';
  drawTrace('scopeTrace',target);drawSpec('scopeSpec')
 }
 window.VoxInstrument={sync,draw,renderMap};sync(true);renderMap();draw();
 // Keys become visible after navigation/coach steps. Scroll the selected key into the view.
 window.addEventListener('resize',()=>sync(true));
})();
