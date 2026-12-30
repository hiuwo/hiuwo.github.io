const paths={bag:'M3 8H21V21H3Z M8 8V4H16V8M3 13H21M10 12V15H14V12',files:'M2 6H10L13 9H22V20H2Z M4 6V3H16L20 7',load:'M4 3H17L21 7V21H4Z M8 3V10H16V3 M8 21V14H17V21',play:'M6 3L20 12L6 21Z',back:'M20 12H3L11 4M3 12L11 20',map:'M2 5L9 2L15 6L22 3V19L15 22L9 18L2 21ZM9 2V18M15 6V22',med:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',tip:'M4 20L8 14L16 6L18 8L10 16ZM14 4L20 10M17 7L21 3M19 2L22 5',laser:'M2 14H15V20H2ZM15 17H23M19 13L22 10M19 21L22 23',note:'M5 2H15L20 7V22H5ZM8 10H17M8 14H16M8 18H13',door:'M4 21V3H17V21H4ZM13 12H15M18 12H23',audio:'M2 9H6L12 4V20L6 15H2ZM15 8Q20 12 15 16M18 5Q25 12 18 19',gear:'M2 5H22M2 12H22M2 19H22'}
const ico=i=>i?'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>':''
let handlers=[],advance,back,locked=0,subtitle,selected=0
function btn(label,fn,icon='',dis=false){let ix=handlers.push(fn)-1;return '<button '+(dis?'disabled':'')+' data-key="'+ix+'">'+ico(icon)+label+'</button>'}
ui.onclick=e=>{let b=e.target.closest('button[data-key]');if(!b||b.disabled)return;let fn=handlers[+b.dataset.key];if(fn){fx(b.textContent.match(/Back|Cancel|Resume/)?'back':'ok');fn()}}
function clear(m){mode=m;handlers=[];advance=back=null;focus=null;selected=0;stop();ui.innerHTML=''}
function panel(h,body,cancel=null,label='Resolution  /  Low water'){
 back=cancel;ui.innerHTML='<main><section><small>'+label+'</small><h2>'+h+'</h2>'+body+(cancel?btn('Cancel',cancel,'back'):'')+'</section></main>'
}
function ask(h,msg,yes,no=hud){clear('ask');panel(h,'<p>'+msg+'</p>'+btn('Confirm',yes,'play'),no)}
function read(k){try{return JSON.parse(localStorage.getItem('lw-first.'+k))}catch{return null}}
function save(k){try{localStorage.setItem('lw-first.'+k,JSON.stringify(S));return true}catch{return false}}
function restore(k){let data=read(k);reset(data);enter(true)}
function audioStart(cb){clear('sound');panel('Play with sound?','<p>Quiet music, footsteps, thunder and sudden sounds. Contains brief lightning flashes.</p>'+btn('Play with sound',()=>{sound(true);cb()},'audio')+btn('Play silently',()=>{sound(false);cb()},'play'),title)}
function title(){
 clear('title');sound(false);reset();draw()
 ui.innerHTML='<main style="background:linear-gradient(#02091320,#02090dc4 48%,#02090ef5)"><section style="margin-bottom:3vh"><small>Pok Fu Lam   /   Hong Kong</small><h1>RESOLUTION</h1><b style="display:block;letter-spacing:.46em;margin:0 0 4vh">Low water</b>'+btn('New game',()=>audioStart(()=>{reset();movie('dinner',()=>enter())}),'play')+(read('checkpoint')?btn('Continue',()=>audioStart(()=>restore('checkpoint')),'load'):'')+(read('manual')?btn('Load save',()=>audioStart(()=>restore('manual')),'load'):'')+btn('Controls',()=>controls(title),'gear')+'<a href="../games/">← Game library</a></section></main>'
}
function controls(fn){clear('controls');panel('Controls','<table>'+[['Drag anywhere','Move in screen direction. Drag further to run.'],['Tap a door or item','Walk over and interact.'],['Tap a threat','Aim and fire. Move to lower your arm.'],['Act · E / Space','Interact nearby. Hold to move forward.'],['Down + Act','Turn around.'],['Options · Esc','Pause or cancel.'],['WASD / arrows','Move. In menus use arrows and Enter.']].map(a=>'<tr><td>'+a[0]+'</td><td>'+a[1]+'</td></tr>').join('')+'</table>',fn)}
function hud(){
 clear('play')
 ui.innerHTML='<div id=top><div><b>'+places[S.room].code+' · '+places[S.room].name+'</b><br>'+goal()+(S.step>=8&&S.step<=12&&(!S.lea||!S.yuki)?'<br><small>Help · '+[!S.yuki?'406':'',!S.lea?'402':''].join(' ')+'</small>':'')+'</div>'+btn(places[S.room].code,()=>atlas(hud),'map')+'</div><div id=tip></div><footer>'+btn('Options',options)+'<small style="color:'+(S.health<3?'#fa8f76':'#98d0bf')+'">'+'▮'.repeat(S.health)+'▯'.repeat(5-S.health)+'</small><button id=act>Act <small>hold run</small></button></footer>'
 let el=$('#act')
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);act={start:now}}
 el.onpointerup=endAct;el.onpointercancel=()=>act=null;el.oncontextmenu=e=>e.preventDefault()
}
function endAct(){let a=act;act=null;if(a&&!a.turned&&now-a.start<.23)useNearest()}
function talk(lines,finish=()=>{}){
 clear('talk');let queue=[lines].flat(),ix=0
 function next(){
 if(ix>=queue.length){hud();finish();if(mode==='play')hud();return}
 let [id,line]=queue[ix++].split('|');voice=id;let o=points(S.room).find(q=>q.id===voice)||E
 if(o&&id!=='yan')focus=o
 if(S.room===14&&S.won)focus={x:4.24,y:5.4}
 locked=now+.28;handlers=[]
 ui.innerHTML='<div class=bar></div><aside><b>'+(names[id]||places[S.room].name)+'</b><p>'+line+'</p></aside><footer>'+btn('Skip…',skipTalk)+'<small>'+ix+' / '+queue.length+'</small>'+btn('Confirm',advance)+'</footer>'
 }
 function skipTalk(){ask('Skip conversation?','The investigation will continue.',()=>{ix=queue.length;next()},()=>{mode='talk';advance=step;back=skipTalk;ix--;next()})}
 function step(){if(now>=locked)next()}
 advance=step;back=skipTalk;next()
}
function movie(key,cb){
 clear('cinema');let layer=$('#cin'),v=$('video'),capt=$('#cap'),skip=$('#skip'),end=false,secs=0,start=performance.now(),manual=false
 layer.style.display='flex';v.src=key+'.mp4';v.muted=true;capt.style.whiteSpace='pre-line';capt.textContent=films[key][0]
 function done(){if(end)return;end=true;clearInterval(subtitle);v.onended=null;v.pause();layer.style.display='none';cb()}
 function requestSkip(){
 if(mode!=='cinema')return
 v.pause();layer.style.display='none';ask('Skip film?','Continue without the rest of this scene?',done,()=>{clear('cinema');layer.style.display='flex';back=requestSkip;v.play().catch(()=>manual=true);start=performance.now()})
 }
 skip.onclick=back=requestSkip
 v.onended=done;v.play().catch(()=>manual=true)
 subtitle=setInterval(()=>{if(mode!=='cinema'||end)return
 let t=performance.now();if(manual||v.error)secs+=(t-start)/1000;else secs=v.currentTime;start=t
 capt.textContent=films[key][Math.min(3,Math.floor(secs/5))];if(secs>=20)done()},90)
}
function options(){clear('options');panel('Options',btn('Inventory',bag,'bag')+btn('Files',files,'files')+btn('Save / Load',slots,'load')+btn('Resume',hud,'play')+btn('Quit',()=>ask('Return to title?','Your last checkpoint will remain.',title,options),'door')+'<div class=row>'+btn('Controls',()=>controls(options),'gear')+btn(on?'Sound on':'Silent',()=>{if(on){sound(false);options()}else ask('Enable sound?','Music and effects will play.',()=>{sound(true);options()},options)},'audio')+'</div>',null,places[S.room].name);back=hud}
function bag(msg='Choose an item.'){
 clear('bag')
 function tool(k){S.tool=k;bag(k==='tip'?'Pipette equipped. A loose tip clatters against the tiles.':'Laser equipped. A moving spot diverts attention.')}
 panel('Inventory','<div class=grid>'+btn('Dressing × '+S.med,()=>{if(S.health===5)return bag('You are unhurt.');S.health=Math.min(5,S.health+3);S.med--;bag('Dressing applied.')},'med',!S.med)+(S.step>=6?btn('Pipette'+(S.tool==='tip'?' ✓':''),()=>tool('tip'),'tip'):'')+(S.step>=9?btn('Laser'+(S.tool==='laser'?' ✓':''),()=>tool('laser'),'laser'):'')+(S.towel?btn('Towel',()=>bag('Clean cotton. Keep it for somebody who needs help.'),'bag'):'')+'</div><p>'+msg+'</p>'+btn('Resume',hud,'play'),options,'Condition · '+S.health+' / 5')
}
function slots(){clear('slots');let saved=read('manual');panel('Save / Load','<p>'+(saved?places[saved.room].name+' · '+clock(saved.seconds):'Empty slot')+'</p>'+btn('Save here',()=>ask('Save progress?',saved?'Replace the previous manual save?':'Save the current room?',()=>{let ok=save('manual');hud();say(ok?'Game saved.':'Storage unavailable.')},slots),'load',!!E)+btn('Load',()=>ask('Load save?','Unsaved progress will be lost.',()=>restore('manual'),slots),'play',!saved)+(E?'<p>Manual saving is unavailable during encounters.</p>':''),options)}
function files(){clear('files');panel('Files',btn('Floor plan',()=>atlas(files),'map')+Object.entries(S.notes).reverse().map(([k,v])=>btn(k,()=>{clear('doc');panel(k,'<p>'+v+'</p>',files,'Field notes')},'note')).join(''),options)}
const positions=[[0,0],[1,0],[1,1],[2,0],[3,0],[0,1],[1,2],[2,2],[2,3],[3,2],[3,3],[4,3],[4,2],[4,1],[3,1],[2,1],[5,1],[5,2]]
function atlas(fn){
 clear('map');let out='<div class=atlas><div style="position:relative;width:960px;height:420px"><svg style="position:absolute;width:960px;height:420px;stroke:#52777a;stroke-width:2">'
 for(let [i,[x,y]] of positions.entries())for(let d of doors(i)){let [u,v]=positions[d.dest];out+='<path d="M'+(x*155+77)+' '+(y*100+49)+'L'+(u*155+77)+' '+(v*100+49)+'"/>'}
 out+='</svg>'
 for(let [i,[x,y]] of positions.entries()){
 let r=places[i],end=[1,2,5,0,11,4,6,7,8,9,0,0,9,10,13,13,14,14][i]
 out+=btn((i===S.room?'<b>'+r.code+'</b>':'')+r.name,()=>inspect(i)).replace('<button','<button class="'+(i===S.room?'active':S.seen.includes(i)&&S.step>=end?'done':'')+'" style="left:'+(x*155+15)+'px;top:'+(y*100+20)+'px"')
 }
 panel('Floor plan',out+'</div></div><p id=legend></p>',fn,'Drag to pan · select a room')
 function inspect(i){let r=places[i];$('#legend').textContent=r.code+' · '+r.name+' — '+(S.seen.includes(i)?points(i).map(a=>a.name).join(', ')||'No items':'Unvisited')+' · To '+doors(i).map(p=>p.name).join(', ')}
 inspect(S.room);let a=$('.atlas'),[x,y]=positions[S.room];a.scrollLeft=x*155+77-a.clientWidth/2;a.scrollTop=y*100+49-a.clientHeight/2
 a.onpointerdown=e=>{if(e.pointerType!=='mouse')return;let u=e.clientX,v=e.clientY;a.onpointermove=t=>{if(!t.buttons)return;a.scrollBy(u-t.clientX,v-t.clientY);u=t.clientX;v=t.clientY}}
}
function puzzle(n=0,msg=''){
 clear('puzzle');let frames=['◯　···','◔　··','◑　·','●'],order=[2,0,3,1]
 panel('Contact sheet','<p>Each time the animal opens one latch, a bolt slides away and more of the inspection window opens. Put the four frames in order, starting with the closed window.</p><div class=grid>'+order.map(i=>btn(frames[i],()=>{fx('switch');if(i!==n)return puzzle(0,'That bolt is already open. Try again.');if(n===3)return talk(['yan|I got it right. It took me twenty minutes to work this out on Monday.','yan|The last frame shows the reflection of a second camera. I can play it back in 405.'],doneImage);puzzle(n+1)},'',i<n)).join('')+'</div><p>'+n+' / 4 · '+msg+'</p>',hud,'404 · Observation')
 function doneImage(){progress(10,'Contact sheet','The second camera in 405 recorded the window. Lower the blind and turn off the room light to see the replay.')}
}
function clock(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function results(){clear('rank');let n=+!!S.yuki+ +!!S.lea;panel(n===2?'Clear water':'A taste of home','<h1>'+(n===2?S.damage<3?'S':'A':n?'B':'C')+'</h1><p>Time　'+clock(S.seconds)+'<br>Colleagues helped　'+n+' / 2<br>Hits taken　'+S.damage+'<br>Shots　'+S.shots+'</p>'+btn('Return to title',title,'back')+'<a href="../games/">Game library</a>',null,'Resolution · Results')}
c.onpointerdown=e=>{if(mode==='talk'){advance();return}if(mode!=='play'||drag)return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}}
c.onpointermove=e=>{if(drag&&drag.id===e.pointerId){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;drag.slid||=Math.hypot(drag.dx,drag.dy)>9}}
c.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let a=drag;drag=null;if(!a.slid&&mode==='play')tap(e.clientX,e.clientY)}
c.onpointercancel=()=>drag=null
function key(e){return ({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[e.key.toLowerCase()]||e.key.toLowerCase()}
window.onkeydown=e=>{
 let k=key(e);if([' ','enter','escape','e','a','s','w','d'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(mode==='play'){
 if(k==='escape')return options()
 if(k===' '||k==='e')act={start:now}
 else if(k==='f')fire();else buttons[k]=1
 }else if(k==='escape')back?.()
 else if(mode==='talk'){if(['e',' ','enter'].includes(k))advance()}
 else if(mode!=='cinema'){
 let list=[...ui.querySelectorAll('button:not(:disabled),a')]
 if(['a','d','s','w'].includes(k)&&list.length){selected=(selected+(['w','a'].includes(k)?-1:1)+list.length)%list.length;list.forEach((b,i)=>b.classList.toggle('sel',selected===i));list[selected].scrollIntoView({block:'nearest'});fx('ok')}
 if(['enter','e',' '].includes(k))list[selected]?.click()
 }}
window.onkeyup=e=>{let k=key(e);buttons[k]=0;if(mode==='play'&&(k==='e'||k===' '))endAct()}
window.onblur=()=>{stop();if(mode==='play')options()}
window.onresize=resize;resize();title();requestAnimationFrame(loop)
function sketches(msg=''){
 clear('sketches')
 function bowl(n){
 let path=n===1?'M17 77Q18 16 76 18Q132 16 137 77Z':'M17 77Q18 16 76 18L84 33L94 20Q132 25 137 77Z'
 return '<svg style="width:100%;height:auto;background:#d6ceaf;border-radius:2px" viewBox="0 0 152 100"><path d="'+path+'" fill="#426481" stroke="#293849"/>'+[0,1,2].slice(0,n===2?2:3).map((v,i)=>'<ellipse cx="'+(51+i*22)+'" cy="'+(67-i%2*6)+'" rx="9" ry="6" fill="#f2efe5" stroke="#384449"/>').join('')+'</svg>'
 }
 panel('Two witnesses','<p>Pak drew this on a napkin. Which sketch in the incident book shows the same shelter?</p><div style="width:43%;margin:auto;transform:rotate(-5deg)">'+bowl(0)+'</div><div class=grid>'+[2,1,0].map((n,i)=>btn(bowl(n)+['Monday','Tuesday','Wednesday'][i],()=>{if(n)return sketches('Check the rim and the number of stones.');S.match=true;use({key:'triage'})})).join('')+'</div><p>'+msg+'</p>',hud,'101 · First aid')
}
function ledger(msg=''){
 clear('ledger')
 panel('Duty ledger','<p>The student went home on Wednesday. Ma and Pak fell ill today. Which room did all three visit before their symptoms began?</p><table><tr><td>Tuesday</td><td>Student　405 · 450<br>Ma　401 · 405</td></tr><tr><td>Thursday</td><td>Pak　440 · 405<br>Ma　440 · 450</td></tr><tr><td>Friday</td><td>Pak　401 · 440</td></tr></table><div class=row>'+[401,405,440,450].map(n=>btn(n,()=>{if(n!==405)return ledger('One of the three is missing.');S.ledger=true;use({key:'ledger'})})).join('')+'</div><p>'+msg+'</p>',hud,'440 · Entries')
}
