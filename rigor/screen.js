let W,H,hits=[],mapPan,last=performance.now(),lastTap=0
const mint='#8ce4d0',cream='#fff1d2',muted='#96b3bb',gold='#f6b65f',red='#ef6960',dark='#071419'
function fill(x,y,w,h,k){C.fillStyle=k;C.fillRect(x,y,w,h)}
function stroke(x,y,X,Y,k,w=1){C.strokeStyle=k;C.lineWidth=w;C.beginPath();C.moveTo(x,y);C.lineTo(X,Y);C.stroke()}
function circle(x,y,r,k){C.fillStyle=k;C.beginPath();C.arc(x,y,r,0,TAU);C.fill()}
function text(str,x,y,size=17,k=cream,align='left',font='monospace',limit=W){
 C.font=size+'px '+font;C.textAlign=align;C.fillStyle=k;C.fillText(str,x,y,limit)
}
function wrap(str,x,y,w,size,k=cream){
 C.font=size+'px Arial'
 for(let row of str.split('\n')){
 let l=''
 for(let a of row.split(' ')){
 let n=l?l+' '+a:a
 if(l&&C.measureText(n).width>w){text(l,x,y,size,k,'left','Arial');l=a;y+=size*1.32}else l=n
 }
 text(l,x,y,size,k,'left','Arial');y+=size*1.32
 }return y
}
function rain(){for(let i=0;i<145;i++){
 let x=((i*127.26-clock*132)%W+W)%W,y=(i*88.47+clock*420)%H;stroke(x,y,x-4,y+14,'#bcdbf443')
}}
function button(str,x,y,w,h,fn,selected=false){
 fill(x,y,w,h,selected?'#295257':'#0b2029ea');fill(x,y,w,1,selected?mint:'#32505a')
 text(str,x+w/2,y+h*.5+6,17,selected?cream:mint,'center','monospace',w-10)
 hits.push({x,y,w,h,fn})
}
function closeUI(){ui=null;mapPan=null;clearMotion()}
function menu(title,body,opts,back=closeUI){closeUI();ui={title,body,opts,back,i:0}}
function message(t,s,back=closeUI){menu(t,s,[['Continue',back]],back)}
function offer(fn){if(asked)return fn()
 menu('Sound','This game includes low ambient sound, thunder and combat effects. You can change this in Files.',[['Play with sound',()=>{audio(true);fn()}],['Play silently',()=>{audio(false);fn()}]],home)}
function library(){location.href='../games/'}
function home(){
 if(music){music.pause();music.volume=0}
 film=transition=null;g=null
 menu('Resolution','',[...(autoSave?[['Continue',()=>offer(()=>loadGame(autoSave))]]:[]),['New game',()=>offer(fresh)],['Controls',()=>offer(()=>guide(home))],['Game library',library]],()=>{})
 ui.home=true
}
function options(){
 menu('Options',rooms[g.id].title+'     /     '+stamp(g.seconds),[['Inventory',bag],['Files',files],['Save / Load',slots],['Resume',closeUI],['Quit',()=>menu('Leave game?','Your last checkpoint will be kept.',[['Resume',closeUI],['Quit to title',home]],options)]])
}
function files(){menu('Files',goal(),[['Map',mapOpen],['Documents',()=>docs(0)],['Controls',()=>guide(files)],['Sound  /  '+(audioOn?'On':'Off'),()=>{audio(!audioOn);files()}],['Back',options]],options)}
function docs(n){
 let a=Object.keys(g.files),t=a[n]
 menu(t||'Documents',g.files[t]||'Inspected records will appear here.',[...(a.length>1?[['Next document',()=>docs((n+1)%a.length)]]:[]),['Back',files]],files)
}
function bag(){
 let equip=l=>{g.laser=l;closeUI();toast(l?'Laser equipped':'Pipette equipped')}
 menu('Inventory',g.p.hp+' HP     /     '+(g.copy?'April recording on drive':'')+'\n'+(g.done.slide?'Access pass    ':'')+(g.done.keys?'Van key':''),[
 ['Pipette   × '+g.tips,()=>equip(false)],
 ...(g.done.gun?[['Laser   × '+g.charge,()=>equip(true)]]:[]),
 ['Dressing   × '+g.aid,()=>{if(g.aid&&g.p.hp<100){g.p.hp=min(100,g.p.hp+55);g.aid--;sound('solve');bag()}else message('Dressing',!g.aid?'No dressings left.':'Already at full health.',bag)}],
 ['Back',options]],options)
}
function slots(){menu('Save / Load',manual?'Manual slot   /   '+rooms[JSON.parse(manual).id].title:'Manual slot empty',[
 ['Save manually',()=>message('Manual save',save(true)?'Saved on this device.':'Saved for this tab only.',slots)],
 ...(manual?[['Load manual',()=>loadGame(manual)]]:[]),['Retry checkpoint',()=>loadGame(autoSave)],['Back',options]],options)}
function lost(s){menu(s,'',[['Retry checkpoint',()=>loadGame(autoSave)],['Title screen',home]],()=>loadGame(autoSave))}
function results(){g.p.move=false;menu(g.clean?'A mind of my own':'Room for two','RANK   '+(g.clean?(g.seconds<840?'S':'A'):'B')+'     /     '+stamp(g.seconds)+'\nRescued   '+(+!!g.bo+ +!!g.mei)+' of 2',[['Title screen',home],['Game library',library]],home)}
function guide(back){menu('Controls','',[['Back',back]],back);ui.guide=true}
function skipMenu(){menu('Skip this scene?','',[['Keep watching',closeUI],['Skip scene',()=>{closeUI();nextScene(true)}]])}
function stamp(t){return floor(t/60)+':'+String(floor(t)%60).padStart(2,'0')}
function skeleton(){
 function show(){
  menu('Skeleton','',[['Rotate',()=>{g.angle=(g.angle+1)%4;show()}],['Step',()=>{g.steps=clamp(g.steps+[1,0,-1,0][g.angle],0,3);g.pulse=clock;show()}],['Kneel',()=>{
   if(g.steps===3){g.done.spine=true;sound('solve');scene([['Kit','Both figures drop to their knees on the plates. The lock on the blue door clicks open.']]);return}
   toast('Stand on both plates first')
  }]])
  ui.rig=true
 }show()
}
function mapOpen(){
 menu('Campus','',[['Back',files]],files)
 ui.map=true;ui.room=g.id;centreMap()
}
function centreMap(){let r=rooms[ui.room];ui.x=W/2-169*r.x;ui.y=(H-81)/2-114*r.y}
function mapRender(){
 city();fill(0,0,W,H,'#051216c9')
 const xy=r=>[ui.x+r.x*169,ui.y+r.y*114]
 for(let r of Object.values(rooms))for(let o of r.doors)stroke(...xy(r),...xy(rooms[o.to]),'#659496',3)
 for(let r of Object.values(rooms)){
  let [x,y]=xy(r),sel=ui.room===r.id
  let done=g.visited[r.id]&&!available(r.id).some(s=>['phone','notice','slide','mix','tag','spine','log','gun','cancel','keys','van','board'].includes(s.id))
  if(sel){C.globalAlpha=.76+.14*sin(clock*3);fill(x-72,y-42,144,84,mint);C.globalAlpha=1}
  fill(x-69,y-39,138,78,done?'#344045':g.visited[r.id]?'#195257':'#122630')
  text(r.id,x,y-4,18,sel?cream:muted,'center')
  text(r.title,x,y+18,14,cream,'center','Arial',128)
  if(g.id===r.id)circle(x-52,y-24,5,mint)
  if(available(r.id).some(s=>s.id==='mei'||s.id==='bo'))circle(x+53,y-24,4,gold)
 }
 fill(0,0,W,57,dark);text('CAMPUS   /   Drag',16,35,16,mint)
 button('Locate',W-206,6,100,45,()=>{ui.room=g.id;centreMap()});button('Back',W-100,6,91,45,files)
 fill(0,H-146,W,146,dark);text(ui.room+'    '+rooms[ui.room].title,19,H-114,18,mint)
 wrap(available(ui.room).map(a=>a.label).join('   /   ')||'No remaining items',19,H-86,W-38,17)
 text('Grey · Cleared     Gold · Rescue',19,H-18,14,muted)
}
function titleArt(){
 if(frameKey!=='cover'){
  frameKey='cover';place=rooms['413'];nx=field.width=920;ny=field.height=800;off=386;buf=pen.createImageData(nx,ny);px=new Uint32Array(buf.data.buffer);Z=new Float32Array(nx*ny);Z.fill(-999)
 }
 Z.fill(-999);px.fill(0);octopus(1.6,4.4,1.8,4.65)
 pen.putImageData(buf,0,0)
 let k=min(W/610,H/620)
 C.drawImage(field,W*.62-400*k,H*.49-348*k,920*k,800*k)
}
function icon(s,x,y){
 let k=mint,l=gold
 if(s==='Inventory'){fill(x-7,y-13,14,6,l);fill(x-14,y-8,28,18,k);fill(x-14,y,28,2,dark);fill(x-3,y-2,6,6,l)}
 else if(['Files','Documents'].includes(s)){fill(x-12,y-10,11,6,l);fill(x-12,y-6,25,16,l);fill(x-9,y-4,20,11,cream)}
 else if(s==='Resume') {C.beginPath();C.moveTo(x-7,y-10);C.lineTo(x+10,y);C.lineTo(x-7,y+10);C.fillStyle=k;C.fill()}
 else if(s==='Save / Load'){fill(x-11,y-11,22,22,k);fill(x-6,y-11,12,9,dark);fill(x-6,y+4,12,7,cream)}
 else if(s.startsWith('Dressing')){fill(x-12,y-9,24,18,cream);fill(x-2,y-6,4,12,red);fill(x-6,y-2,12,4,red)}
 else if(s.startsWith('Pipette')){stroke(x+6,y-10,x-6,y+7,k,7);stroke(x-6,y+7,x-9,y+13,gold,2)}
 else if(s.startsWith('Laser')){fill(x-12,y-6,18,9,cream);fill(x-9,y+2,6,8,k);fill(x+6,y-3,9,2,red)}
 else if(s==='Quit'||s==='Back'){fill(x-10,y-11,13,22,k);fill(x-7,y-7,10,18,dark);text('›',x+3,y+6,21,gold)}
 else {for(let j=-1;j<=1;j++)fill(x-10,y+j*7,19,2,j?k:l)}
}
function screenUI(){
 if(ui.map)return mapRender()
 let {home:front,opts,title,body}=ui
 if(ui.rig){
  viewRoom('422',{x:4.1,y:9.3,z:1},'plates')
  fill(0,0,W,80,dark);text('422    /    '+['Facing plates','Facing right','Facing away','Facing left'][g.angle],19,27,16,mint)
  text('Move the pair onto both plates.',19,56,17)
  button('Cancel',W-101,6,96,42,closeUI)
  opts.forEach(([s,f],i)=>button(s,6+i*(W-12)/3,H-67,(W-12)/3-4,56,f,i===ui.i))
  if(toastT>0)text(toastText,W/2,H-87,18,gold,'center')
  return
 }
 city();if(front)titleArt()
 let gr=C.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#03090df9');gr.addColorStop(.5,front?'#04141a22':'#0a212bdc');gr.addColorStop(1,'#02080eff');C.fillStyle=gr;C.fillRect(0,0,W,H)
 for(let j=0;j<84;j++)circle((j*58.87+sin(clock*.25+j)*14)%W,((j*97.66-clock*6)%H+H)%H,1+(j%2)*.6,'#9edaca40')
 let w=min(570,W*.87),x=front?W*.068:(W-w)/2,h=min(H*.098,67),y=H-h*opts.length-min(H*.06,59)
 if(front){
 text('H I U W O     /     0 4',x,43,14,mint)
 text('Resolution',x,H*.257,min(W*.174,H*.191),cream,'left','Georgia, serif')
 stroke(x,H*.29,x+84,H*.29,gold,2)
 text('HONG KONG     •     22.16',x,H*.29+30,14,cream)
 w=min(w,300)
 }else{
 text('R E S O L U T I O N',x,36,14,mint)
 if(!ui.title.includes('own')&&ui.title!=='Room for two')button('Cancel',x+w-101,7,100,44,ui.back)
 text(title,x,ui.meter&&H<565?83:101,39,cream,'left','Georgia,serif',w)
 let b=wrap(body,x,ui.meter&&H<565?122:140,w,H>560?20:17,muted)
 if(ui.meter){
  let t=(b+y)/2-10
  ui.meter.forEach((a,i)=>{let p=x+i*w/ui.meter.length,l=w/ui.meter.length-5;fill(p,t-26,l,47,'#112b36');text(a,p+l/2,t+6,24,mint,'center')})
  if(ui.note)text(ui.note,x+w,95,14,gold,'right')
 }
 if(ui.guide){
  let r=[['Drag','Move in screen direction'],['Drag further','Run'],['Tap nearby','Inspect or open a door'],['Tap a figure','Shoot and stay aimed'],['Hold Act','Run forward'],['Move back + Act','Turn round'],['Tap map','Pan and inspect rooms'],['WASD · K · R','Move · Act · Turn'],['Esc · M','Options · Map']]
  r.forEach(([a,d],i)=>{let v=142+i*min(55,(y-132)/r.length);text(a,x,v,16,mint);text(d,x+w*.39,v,16,cream,'left','Arial',w*.61);stroke(x,v+9,x+w,v+9,'#24414b')})
 }
 }
 opts.forEach(([s,fn],i)=>{
 let f=ui.i===i,t=y+i*h
 fill(x,t,w,h-5,f?'#1b404ae8':'#05151df2');fill(x,t,f?4:1,h-5,f?gold:'#335861')
 if(!front)icon(s,x+29,t+h/2-3)
 text(s,x+(front?21:57),t+h/2+4,20,cream,'left','Arial',w-93);text('›',x+w-25,t+h/2+5,24,f?gold:mint)
 hits.push({x,y:t,w,h,fn})
 })
}
function filmView(){
 let [label,dialog,shot]=film.lines[film.index],r=g.id,p=g.p,focus={x:p.x,y:p.y,z:.84}
 if(shot==='animal'){r='413';focus={x:5.13,y:2.84,z:1.01}}
 if(shot==='wake'){focus={x:3.72,y:4.31,z:.7};g.p.sit=max(0,1-.5*film.t-film.index)}
 if(shot==='boss'||shot==='enemy'){let e=hostiles()[0];if(e)focus={x:e.x,y:e.y,z:e.big?1.65:1}}
 if(shot==='treat')focus={x:1.78,y:5.85,z:1.09}
 if(shot==='pier'){focus={x:6.7,y:3,z:.94};let a=min(1,film.t/2+film.index)
 Object.assign(g.p,{x:6.73,y:4.49-a*1.62,a:film.index?(g.mei||!g.bo?1.32:-1.32):PI,move:a<1,walk:a*9})}
 if(!shot)for(let s of available())if(['mei','bo'].includes(s.id)&&dist(p,s)<2.2)focus={x:(p.x+s.x)/2,y:(p.y+s.y)/2,z:.84}
 viewRoom(r,focus,shot||'talk')
 let b=max(148,H*.21),x=W*.06
 fill(0,0,W,max(54,H*.095),'#010405');fill(0,H-b,W,b,'#010405')
 text(label,x,H-b+27,16,gold,'left','monospace',W-x*2)
 wrap(dialog,x,H-b+53,W-2*x,H<560?17:19)
 text('Continue   ›',W-x,H-13,14,mint,'right')
 button('Skip',W-91,7,84,41,skipMenu)
}
function radar(){
 let r=rooms[g.id],k=79/max(r.w,r.h),x=W-101,y=83
 fill(x-5,y-5,92,92,'#031019e6')
 x+=(82-k*r.w)/2;y+=(82-k*r.h)/2
 fill(x,y,r.w*k,r.h*k,'#2f5057')
 for(let b of r.blocks)fill(x+(b.x-b.w/2)*k,y+(b.y-b.h/2)*k,b.w*k,b.h*k,'#142835')
 for(let o of r.doors)fill(x+o.x*k-3,y+o.y*k-3,7,7,barred(o.to)?red:mint)
 for(let s of available())circle(x+s.x*k,y+s.y*k,2.5,gold)
 let p=g.p;circle(x+p.x*k,y+p.y*k,4,'white');stroke(x+p.x*k,y+p.y*k,x+p.x*k+8*sin(p.a),y+p.y*k+8*cos(p.a),cream,2)
 hits.push({x:W-111,y:74,w:110,h:102,fn:mapOpen})
}
function gameView(){
 viewRoom(g.id,g.p)
 if(transition)return
 fill(0,0,W,68,'#041319e8')
 text(g.id+'    /    '+rooms[g.id].title,16,26,15,mint)
 text(goal(),16,52,19,cream,'left','Arial',W-144)
 button('Options',W-112,10,101,47,options)
 radar()
 if(g.done.tag&&!g.won&&!g.fighting){
 let s=[!g.mei?'Mei 406':'',!g.bo?'Bo 423':'',!g.copy?'Archive 406':''].filter(Boolean).join('   ')
 if(s){fill(0,69,280,28,'#03121aa9');text(s,16,89,14,'#a7c7db')}
 }
 if(g.evac)text(stamp(g.evac),18,103,23,gold)
 if(g.fighting){fill(14,85,183,8,dark);fill(14,85,183*hostiles()[0].hp/26,8,red)}
 let y=H-71
 fill(0,y,W,71,'#041319eb')
 text('HP '+g.p.hp,17,y+26,17,cream);fill(17,y+39,75,6,'#2e3e46');fill(17,y+39,g.p.hp*.75,6,g.p.hp<45?red:mint)
 icon(g.laser?'Laser':'Pipette',128,y+34)
 text(g.laser?'LASER':'TIPS',152,y+27,14,muted);text(g.laser?g.charge:g.tips,152,y+49,17)
 hits.push({x:0,y,w:211,h:71,fn:bag})
 button('Turn',W-221,y+8,83,55,turn)
 button(g.target?'Fire':'Act / Run',W-132,y+8,119,55,'act',true)
 if(toastT>0){fill(W/2-157,y-55,314,42,dark);text(toastText,W/2,y-28,16,gold,'center')}
}
function run(fn){sound(ui?.back===fn?'back':'tick');fn();hits=[]}
function begin(id){
 if(keys.s||stick&&stick.dy>15)return turn()
 act={id,t:clock}
}
function release(id){if(act?.id===id){if(clock-act.t<=.2)interact();act=null}}
function coord(e){let b=V.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}
V.onpointerdown=e=>{
 V.setPointerCapture?.(e.pointerId)
 let {x,y}=coord(e)
 let h=hits.find(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h)
 if(h){if(h.fn==='act')begin(e.pointerId);else run(h.fn);return}
 if(ui){if(ui.map)mapPan={x,y,X:ui.x,Y:ui.y};return}
 if(film){if(film.t>.24)nextScene();return}
 if(!transition&&!stick)stick={x,y,dx:0,dy:0,id:e.pointerId}
}
V.onpointermove=e=>{
 let {x,y}=coord(e)
 if(mapPan&&ui?.map){ui.x=clamp(mapPan.X+x-mapPan.x,-338,W+169);ui.y=clamp(mapPan.Y+y-mapPan.y,-430,H-80)}
 if(stick&&stick.id===e.pointerId){
 stick.dx=x-stick.x;stick.dy=y-stick.y
 if(hypot(stick.dx,stick.dy)>8)stick.moved=true
 }
}
V.onpointerup=e=>{
 let {x,y}=coord(e)
 if(mapPan&&ui?.map){
  if(hypot(x-mapPan.x,y-mapPan.y)<12)for(let r of Object.values(rooms))if(abs(x-ui.x-r.x*169)<73&&abs(y-ui.y-r.y*114)<42)ui.room=r.id
  mapPan=null
 }
 if(stick&&stick.id===e.pointerId){
 let tap=!stick.moved;stick=null;if(tap)interact({x,y})
 }
 release(e.pointerId)
}
V.onpointercancel=()=>{mapPan=null;clearMotion()}
function keyOf(e){let a=e.key.toLowerCase();return ({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',escape:'i',enter:'k',' ':'k'})[a]||a}
window.onkeydown=e=>{
 if(e.repeat)return
 let k=keyOf(e)
 if(ui){
 if(k==='i')return run(ui.back)
 if(k==='k')return run(ui.opts[ui.i][1])
 if('wsad'.includes(k)){ui.i=(ui.i+ui.opts.length+('wa'.includes(k)?-1:1))%ui.opts.length;sound('tick')}
 return
 }
 if(film){if(k==='i')skipMenu();else if(k==='k'&&film.t>.21)nextScene();return}
 if(transition)return
 keys[k]=true
 if(k==='k')begin('k')
 if(k==='s'&&act)turn()
 if(k==='r')turn()
 if(k==='i')options()
 if(k==='m')mapOpen()
}
window.onkeyup=e=>{let k=keyOf(e);keys[k]=false;if(k==='k')release('k')}
document.onvisibilitychange=()=>{
 clearMotion()
 if(document.hidden){if(g&&!film&&!ui&&!transition)options();ctx?.suspend();music?.pause()}
 else if(audioOn)audio(true)
}
function frame(t){
 let dt=clamp((t-last)/1000,0,.06);last=t;clock+=dt
 let k=480/min(innerWidth,innerHeight)
 W=Math.round(innerWidth*k);H=Math.round(innerHeight*k)
 if(V.width!==W||V.height!==H){V.width=W;V.height=H;if(ui?.map)centreMap()}
 hits=[];update(dt)
 if(ui)screenUI();else if(film)filmView();else gameView()
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
