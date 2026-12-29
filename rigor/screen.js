let W,H,k,ox,oy,buttons=[],screenItems=[],pan,chart,ts=0,menuActive=false
const mint='#a6e4d7',gold='#eabe82',white='#efede4',dim='#98aaad',black='#03090e',mid=()=>W/2
function size(){let ratio=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*ratio);cv.height=Math.round(innerHeight*ratio);let s=Math.min(cv.width,cv.height)/440;W=cv.width/s;H=cv.height/s;c.setTransform(s,0,0,s,0,0)}
size();window.onresize=size
function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function frame(x,y,w,h,t){c.strokeStyle=t;c.lineWidth=1;c.strokeRect(x,y,w,h)}
function line(x,y,u,v,t,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=t;c.stroke()}
function poly(q,t){c.beginPath();for(let a of q)c.lineTo(a[0],a[1]);c.fillStyle=t;c.fill()}
function txt(s,x,y,n=15,t=white,align='left',font='sans-serif',max=W){c.fillStyle=t;c.textAlign=align;c.textBaseline='middle';c.font=n+'px '+font;c.fillText(s,x,y,max)}
function wrap(str,w,n=17){let rows=[],row='';c.font=n+'px sans-serif';for(let word of str.split(' ')){if(c.measureText(row+' '+word).width>w){rows.push(row);row=''}row+=(row?' ':'')+word}if(row)rows.push(row);return rows}
function btn(x,y,w,h,s,fn,on=false){
 rect(x,y,w,h,on?'#244747e8':'#081319dd');frame(x,y,w,h,on?mint:'#68838791')
 txt(s,x+w/2,y+h/2,15,on?mint:white,'center','sans-serif',w-9);buttons.push({x,y,w,h,fn})
}
function cover(img,x,y,w,h){if(!img?.naturalWidth)return;let f=Math.max(w/img.width,h/img.height);c.drawImage(img,(img.width-w/f)/2,(img.height-h/f)/2,w/f,h/f,x,y,w,h)}
function shade(){let a=c.createRadialGradient(W*.5,H*.45,50,W*.5,H*.46,hypot(W,H)*.56);a.addColorStop(0,'#02080a00');a.addColorStop(1,'#000408e6');rect(0,0,W,H,a)}
function options(){
 menu('Options','',[
 ['▥    Inventory',inventory],['▤    Files',files],['▣    Save / Load',()=>menu('Save / Load','One slot · checkpoints save automatically.',[['Save now',()=>{save(true);closePanel()}],['Load checkpoint',()=>confirmLoad(options)]],options)],['▷    Resume',closePanel],['×    Quit',()=>menu('Return to title?','Progress since your last save will be lost.',[['Resume',closePanel],['Quit to title',title]],options)]])
}
function inventory(){
 let weapon=(tool)=>{g.tool=tool;closePanel()}
 menu('Inventory','Health   '+p.hp+' / 100    ·    '+(g.tool?'Alignment laser':'Pipette')+' equipped',[
 ['✚    Dressing × '+g.med,()=>{if(!g.med||p.hp===100)return tell(g.med?'Already at full health':'No dressings left');p.hp=Math.min(100,p.hp+46);g.med--;inventory()}],
 ['⌁    Pipette · '+g.tips+' tips',()=>weapon(0)],...(g.laser?[['✧    Laser · ∞',()=>weapon(2)]]:[]),...(g.mei?[['▦    Choice cards',()=>entry(g.notes.find(v=>v[0].startsWith('Mei')),inventory)]]:[])],options)
 panel.grid=true
}
function entry(o,back){menu(o[0],o[1],[['Back',back]],back)}
function journal(i=0){let a=g.notes;menu('Documents · '+(i+1)+' / '+a.length,a[i][0]+'   /   '+a[i][1],[['Earlier',()=>journal((i+a.length-1)%a.length)],['Later',()=>journal((i+1)%a.length)]],files)}
function files(){menu('Files','',[['⌖    Floor plan',mapOpen],['▤    Documents',()=>journal(g.notes.length-1)],['☷    Controls',()=>controls(files)]],options)}
function controls(back){menu('Controls','',[['Sound · '+(sound?'on':'off'),()=>{allowSound(!sound);controls(back)}]],back);panel.table=true}
function confirmLoad(back){menu('Load saved game?','Replace the current session with your last save.',[['Load',restore],['Cancel',back]],back)}
function sheet(){
 let a=panel,w=Math.min(500,W-44),x=(W-w)/2,grid=a.grid,rows=grid?Math.ceil(a.opts.length/2):a.opts.length,b=wrap(a.body,w,16),h=rows>4?45:grid?85:50
 rect(0,0,W,H,'#050e14f5')
 for(let y=0;y<H;y+=4)rect(0,y,W,1,'#84c5d509')
 if(a.map)return drawMap()
 let y=(H-(rows*h+b.length*22+(a.table?211:0)+92))/2
 txt('R  /  39      '+(mode==='play'?rooms[g.room].tag:'RESOLUTION'),x,y,12,mint,'left','monospace');y+=32
 txt(a.title,x,y,28,white,'left','Georgia',w);y+=25
 for(let r of b){txt(r,x,y,16,dim);y+=22}
 if(a.table){
  for(let row of [['Move','Drag anywhere · WASD'],['Run','Drag farther or hold Act'],['Use item / door','Tap it or face it + E'],['Turn around','Drag back + Act'],['Fire','Tap enemy · move to release'],['Options','Menu · Esc']]){
   line(x,y,x+w,y,'#446062');txt(row[0],x,y+16,15,mint);txt(row[1],x+141,y+16,15,white,'left','sans-serif',w-142);y+=34
  }
 }
 y+=8
 a.opts.forEach(([s,f],i)=>{let X=x+(grid?i%2*(w/2+4):0),Y=y+(grid?Math.floor(i/2):i)*h,B=grid?w/2-4:w
 btn(X,Y,B,h-6,grid?'':a.title==='Options'?s.slice(1).trim():s,()=>{cue('ok');f()},a.i===i)
 if(a.title==='Options')icon(i,X+31,Y+19,mint);if(grid){icon([5,6,7,8][i],X+B/2,Y+24,gold);txt(s.slice(1).trim(),X+B/2,Y+58,15,white,'center')}
 })
 btn(x,H-49,w*.45,38,'Cancel',cancel);btn(x+.55*w,H-49,w*.45,38,'Confirm',confirmBtn,true)
}
function confirmBtn(){if(panel){if(!panel.map){cue('ok');panel.opts[panel.i][1]()}}else if(film)next();else act()}
const plan=[[7,1],[6,1],[6,0],[6,2],[5,1],[5,0],[5,2],[3.5,1],[4,0],[3,-1],[3,0],[2,1],[1,1],[0,1],[2,2],[2,3.5],[1,3.5],[1.5,4.5],[2.5,4.5],[3.5,4.5],[4,2]]
function done(i){return [g.seen.includes(1),g.badge,g.badge,g.pack,g.sample,g.mei,g.bo,g.scan,g.laser,g.scan,g.sample,g.down,g.water,g.down,g.lower,g.release,g.release,g.seen.includes(18),g.seen.includes(19),false,g.chair][i]}
function mapOpen(sel=g.room){menu('','',[],files);panel.map=true;chart={sel,x:W/2-plan[sel][0]*120,y:H/2-plan[sel][1]*86-30}}
function chartDraw(x,y,s,selected){
 let mini=s<1,b=s*101,h=s*56
 function point(i){return [x+plan[i][0]*120*s,y+plan[i][1]*86*s]}
 rooms.forEach((r,i)=>{for(let [,,j]of r.doors)line(...point(i),...point(j),'#728687',mini?1:3)})
 rooms.forEach((r,i)=>{let [u,v]=point(i),on=i===selected
 rect(u-b/2,v-h/2,b,h,done(i)?'#363c40':g.seen.includes(i)?'#21504d':'#152531')
 if(on){c.globalAlpha=.14+.07*sin(time*3);rect(u-b/2,v-h/2,b,h,mint);c.globalAlpha=1}
 frame(u-b/2,v-h/2,b,h,on?mint:'#667578')
 if(!mini){txt(r.tag,u,v-9,15,on?mint:white,'center');txt(r.title,u,v+10,12,dim,'center','sans-serif',96)}
 if(i===g.room)rect(u-2,v+(mini?-2:18),4,4,gold)
 })
}
function icon(i,x,y,t){
 c.save();c.translate(x,y)
 let l=(...pts)=>{for(let j=2;j<pts.length;j+=2)line(pts[j-2],pts[j-1],pts[j],pts[j+1],t,1.8)}
 if(i===0){frame(-11,-6,22,14,t);frame(-5,-10,10,4,t);l(-11,0,11,0);rect(-2,-2,4,5,t)}
 if(i===1){l(-11,8,-11,-9,-4,-9,0,-5,11,-5,11,8,-11,8);l(-10,-1,10,-1)}
 if(i===2){frame(-9,-9,18,18,t);frame(-5,-9,10,6,t);frame(-6,1,12,8,t);rect(1,-8,2,4,t)}
 if(i===3)poly([[-6,-9],[9,0],[-6,9]],t)
 if(i===4){l(-2,-10,-9,-10,-9,10,-2,10);l(-3,0,11,0,5,-6);l(11,0,5,6)}
 if(i===5){frame(-13,-10,26,20,t);rect(-2,-7,4,14,t);rect(-7,-2,14,4,t)}
 if(i===6){c.rotate(.8);frame(-3,-11,6,16,t);l(0,5,0,14);l(-5,-12,5,-12)}
 if(i===7){frame(-13,-6,16,10,t);l(-10,4,-11,10,-7,10,-5,4);l(4,0,17,0);l(10,-4,13,-7)}
 if(i===8){frame(-13,-9,26,18,t);l(-12,0,-6,0,-4,-5,-1,5,2,-3,5,0,12,0)}
 c.restore()
}
function drawMap(){
 let {x,y,sel}=chart;chartDraw(x,y,1,sel);txt('4/F    LABORATORIES',x+425,y-94,13,mint);txt('1/F    ANATOMY',x+315,y+295,13,gold)
 rect(0,0,W,55,black);txt('FLOOR PLAN    /    Drag to pan · tap a room',23,27,15,mint)
 rect(0,H-124,W,124,black)
 let data=['Handwritten note','To 450, office & washroom','Staff card · duty sheet','Spare dressings','To 401, 402 & 406','Mei · rack brakes','Bo · emergency trolley','To behaviour & lasers','Alignment laser','Camera clocks','Blinds · playback desk','Stairs · tank wing','Transport case · pump','No. 39 · holding tank','Between 4/F and 1/F','Anatomy · storm shutter','Manual shutter release','Covered footbridge','Access to North pier','Last ferry','Recording chair · paper log']
 txt(rooms[sel].tag+'    '+rooms[sel].title,25,H-103,18);txt(data[sel],25,H-78,15,dim)
 btn(22,H-53,139,40,'Cancel',files);btn(W-161,H-53,139,40,'Centre on Kit',()=>mapOpen())
}
function home(){
 let x=mid(),result=mode==='results'
 cover(imgs.sea,0,0,W,H);shade();rect(0,0,W,H,'#0610144d')
 txt(result?'REPORT    /    '+(g.clean?'RELEASE':'PASSAGE'):'H I U W O     /     0 3 9',x,H*.15,14,mint,'center','monospace')
 txt(result?'Rank  '+(g.clean?'S':g.bo||g.mei?'A':'B'):'R E S O L U T I O N',x,H*.254,Math.min(57,W/10.8),white,'center','Georgia')
 if(result)txt(Math.floor(g.elapsed/60)+' min    ·    '+(+!!g.bo + +!!g.mei)+' / 2 rescued',x,H*.35,17,gold,'center')
 let choices=result?[['Title screen',title]]:[['New game',()=>permission?begin():askAudio(begin)],...(read()?[['Continue',()=>permission?restore():askAudio(restore)]]:[]),['Controls',()=>permission?controls(closePanel):askAudio(()=>controls(closePanel))]]
 choices.push(['Return to Games',()=>location.href='/games/'])
 choices.forEach(([s,f],i)=>btn(x-139,H*.83-(choices.length-1-i)*49,278,42,s,f,i===0))
}
function transitionShot(){
 let {t,d,from}=gate,im=d===20?imgs.entry:imgs.doors
 rect(0,0,W,H,'black');if(!im.naturalWidth)return
 let hh=Math.min(H*.77,W*1.1),ww=hh*.76,f=clamp((t-.12)*1.65,0,.997),wood=d<=3&&d!==1||from<=3&&from!==1
 let u=(d%5)*256+30,v=d===20?18:Math.floor(d/5)*294+18
 for(let j=0;j<(wood?1:2);j++){
  let part=wood?1:.5
  for(let n=0;n<80;n++){
   let r=n/80,s=Math.sin(f*1.57),grow=1+.29*r*s,sw=ww*part*grow*cos(f*1.57),x=mid()+(j?1:-1)*(ww/2-r*sw)
   c.drawImage(im,u+(j?196-(n+1)*196*part/80:n*196*part/80),v,196*part/80,258,x-(j?sw/80:0),H/2-hh*grow/2,sw/80*grow+1,hh*grow)
  }
 }
 rect(0,0,W,H,'rgba(0,0,0,'+f*f+')')
}
function people(){
 let out=[],who=film?.lines[film.i]?.[0]||''
 function npc(npc,x,y){out.push({x,y,npc,hp:1,a:Math.atan2(p.x-x,p.y-y),speaking:who===npc.toUpperCase()})}
 if(g.room===5&&(!g.mei||film))npc('mei',1.52,1.42)
 if(g.room===6&&(!g.bo||film))npc('bo',-1.63,-1.95)
 if(g.room===13&&g.down&&film){if(g.mei)npc('mei',-1.14,1.54);if(g.bo)npc('bo',1.45,1.1)}
 if(g.room===19){npc('chan',2.6,.36);if(g.mei)npc('mei',-1,.25);if(g.bo)npc('bo',-.08,.23)}
 return out
}
function blinds(){
 if(g.slats){
  let bottom=g.slats===2?1.2:2.38
  let a=[[-2.44,3.55],[2.48,3.55],[2.48,bottom],[-2.44,bottom]].map(([x,z])=>project(x,4.51,z))
  poly(a,'#28303b')
  for(let j=0;j<11*g.slats;j++){let z=3.53-j*.106;line(...project(-2.44,4.49,z).slice(0,2),...project(2.48,4.49,z).slice(0,2),'#596171')}
 }
 if(g.dark)rect(0,0,640,480,'#0111289a')
}
function world(){
 if(film?.movie)return showMovie()
 let im=imgs['r'+g.room+'0'],[u,v]=project(p.x,p.y,.8),R=rooms[g.room],shot=film?.lines[film.i]?.[2],age=film?time-film.start:0
 cover(im,0,0,W,H);rect(0,0,W,H,'#030a10df')
 k=Math.min(Math.max(W/640,H/480),W/465,H/356)
 let focus=shot==='chair'?301:shot==='tape'?298:320+Math.sign(u-320)*Math.max(0,abs(u-320)-69);ox=W>=640*k?(W-640*k)/2:clamp(W/2-focus*k,W-640*k,0);oy=H>=480*k?(H-480*k)/2:clamp(H/2-v*k,H-480*k,0)
 c.save();c.translate(ox,oy);c.scale(k,k);c.beginPath();c.rect(0,0,640,480);c.clip()
 if(im.naturalWidth)c.drawImage(im,0,0,640,480)
 flood()
 if(g.room===10)blinds()
 let en=g.en[g.room]
 p.speaking=film?.lines[film.i][0]==='KIT'
 if(shot==='chair'){
  drawCast([{x:-.62,y:-.31,npc:'kit',a:PI+.07*sin(time),hp:100,sit:.36}])
  rect(0,0,640,480,'#34526533')
 }else drawCast([...en,...people(),p])
 if(wave&&wave.age<.19)line(...project(p.x,p.y,1.18).slice(0,2),...project(wave.x,wave.y,wave.z).slice(0,2),wave.n?'#ff5037':'#f0eadd',2)
 if(flash>0)lightning()
 if(shot==='tape'&&imgs.r100.naturalWidth){
  c.drawImage(imgs.r100,0,0,640,480);drawCast([{x:-.88,y:-1.38,a:PI+.19,hp:100,npc:'kit',trace:-cos(age*2.14)}])
  rect(0,0,640,480,'#23494c66')
 }
 c.restore();shade()
 if(shot==='sea'){cover(imgs.sea,0,0,W,H);shade()}
 if(['kit','bo','mei'].includes(shot)){
  rect(0,0,W,H,'#06161b77')
  depth.fill(1e5);pixels.data.fill(0);actor({x:0,y:.18,portrait:shot,a:PI+(shot==='mei'?-.31:.32)+.06*sin(time),hp:100,speaking:true})
  ink.putImageData(pixels,0,0);let f=Math.min(W/410,H/444);c.drawImage(cast,mid()-320*f,H*.46-240*f,640*f,480*f)
 }
 if(film){if(shot==='tape'){
  let X=mid()+Math.min(W*.26,151),Y=H*.37
  rect(X-65,Y-52,130,104,'#07202bf5');frame(X-65,Y-52,130,104,'#96a9a9')
  txt('TANK   /   39',X,Y-37,11,mint,'center','monospace')
  let x=X,y=Y+49
  for(let j=1;j<=34;j++){let t=j/34,a=X-42*t*cos((age+.2)*2.14)+6*sin(5*t+age*3),b=Y+49-72*t;line(x,y,a,b,'#bf8661',17-14*t);if(j%3===0)line(a+3,b,a+4,b+1,'#f0d2aa',3);x=a;y=b}
  for(let y=0;y<H;y+=4)rect(0,y,W,1,'#000a0d55');txt('●   CAM 405     19:52:'+String(21+Math.floor(age)%38).padStart(2,'0'),23,H*.16,15,mint,'left','monospace')}return cinema()}
 if(gate)return transitionShot()
 if(panel)return
 screenItems=items().map(o=>{let [x,y]=project(o.x,o.y,o.z);return {...o,u:ox+x*k,v:oy+y*k}})
 for(let q of screenItems){
  if(q.d!=null&&q.wall){
   let a=project(q.x,q.y,2.91),x=clamp(ox+a[0]*k,24,W-24),y=clamp(oy+a[1]*k+(g.room===4&&q.d===20?-17:g.room===4&&q.d===6?12:0),74,H-88)
   rect(x-21,y-10,42,20,'#0b171df0');txt(rooms[q.d].tag,x,y,13,white,'center')
   buttons.push({x:x-22,y:y-15,w:44,h:30,fn:()=>act(q)})
  }
  if(q.d==null){let x=q.u,y=q.v,a=4+sin(time*4);if(hypot(x-ox-u*k,y-oy-v*k)<16)continue;poly([[x-a,y],[x,y-a],[x+a,y],[x,y+a]],gold)}
 }
 let nearObj=screenItems.filter(near).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(nearObj&&(nearObj.d==null||dist(p,nearObj)<.51)){let w=194,x=clamp(nearObj.u,w/2+5,W-w/2-5),y=clamp(nearObj.v+42,80,H-85);rect(x-w/2,y-13,w,26,'#051012e0');txt(nearObj.name,x,y,14,gold,'center')}
 if(hit>0)rect(0,0,W,H,'rgba(196,26,14,'+hit*.66+')')
 rect(0,0,W,57,'#02080bd9');txt(objective(),15,18,17,white,'left','sans-serif',W-151)
 txt(g.escape?'FERRY    '+Math.ceil(g.left)+' s':R.tag+'   /   '+R.title,15,41,13,mint)
 if(side())txt(side(),190,41,12,gold,'left','sans-serif',W-315)
 chartDraw(W-105,14,.098,g.room)
 buttons.push({x:W-132,y:0,w:132,h:56,fn:mapOpen})
 if(g.room===13&&g.boss&&!g.down&&en.length){rect(0,57,W,4,'#290e0b');rect(0,57,W*en[0].hp/18,4,'#c64d37')}
 btn(14,H-62,91,48,'☰   Options',options)
 btn(W-126,H-65,112,52,hold!=null?'Run':'Act / Run','hold',true)
 let bw=Math.min(210,W-270),x=mid()-bw/2-14
 rect(x-7,H-54,bw+14,40,'#031014e6');txt(g.tool?'LASER    ∞':'TIPS   '+g.tips,x,H-40,13,mint);txt('HP  '+p.hp,x+bw,H-40,13,white,'right')
 rect(x,H-28,bw,4,'#344542');rect(x,H-28,bw*p.hp/100,4,p.hp>35?mint:'#ee7157')
}
function cinema(){
 let [who,s]=film.lines[film.i],w=Math.min(W-46,710),rows=wrap(s,w,18),h=Math.max(H*.18,rows.length*23+77)
 rect(0,0,W,H*.1,'black');rect(0,H-h,W,h,'black')
 txt(who,(W-w)/2,H-h+19,13,gold,'left','monospace')
 rows.forEach((r,i)=>txt(r,mid(),H-h+45+i*23,18,white,'center'))
 btn(W-88,4,79,33,'Skip',skip);txt('Confirm   ▸',W-24,H-20,14,mint,'right')
}
function render(now){
 let dt=clamp((now-ts)/1000,0,.047);ts=now;time+=dt;buttons=[]
 tick(dt);rect(0,0,W,H,black)
 if(mode==='play')world();else home()
 if(panel){buttons=[];sheet()}
 if(until>time&&!film){rect(0,H-111,W,34,black);txt(notice,mid(),H-94,15,gold,'center','sans-serif',W-14)}
 requestAnimationFrame(render)
}
function point(e){return [e.clientX/innerWidth*W,e.clientY/innerHeight*H]}
function backwards(){return drag?.len>7&&(drag.dx*sin(p.a)-drag.dy*cos(p.a))<-.58*drag.len||(keys.KeyS||keys.ArrowDown)&&cos(p.a)>.55}
function press(){if(backwards()){turn();drag=null}else hold=time}
function release(){if(hold!=null&&time-hold<.27)act();hold=null}
function tap(x,y){
 let list=g.en[g.room].filter(o=>o.hp>0&&!o.dummy).map(o=>{let [u,v,d]=project(o.x,o.y,o.type===2?1.47:.92);return {o,r:hypot((x-ox-u*k)*1.5,y-oy-v*k)/Math.max(34,k*480/d*(o.type===2?1.65:1))}}).sort((a,b)=>a.r-b.r)
 if(list[0]?.r<1)return shoot(list[0].o)
 let score=q=>hypot(x-q.u,(y-q.v)*.73),q=screenItems.slice().sort((a,b)=>score(a)-score(b))[0]
 if(q&&score(q)<Math.max(37,47*k))return act(q)
 act()
}
let finger
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);let [x,y]=point(e),b=buttons.find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
 if(gate)return
 if(b){if(b.fn==='hold'){finger=e.pointerId;press()}else b.fn();return}
 if(panel){if(panel.map)pan={x,y,a:chart.x,b:chart.y};return}
 if(film)return next()
 if(mode==='play')drag={id:e.pointerId,x,y,len:0}
}
cv.onpointermove=e=>{
 let [x,y]=point(e)
 if(pan&&panel?.map){chart.x=pan.a+x-pan.x;chart.y=pan.b+y-pan.y}
 if(drag?.id===e.pointerId){drag.dx=x-drag.x;drag.dy=y-drag.y;drag.len=hypot(drag.dx,drag.dy);if(drag.len>7){drag.moved=true;if(hold!=null&&backwards()){turn();drag=null}}}
}
cv.onpointerup=e=>{
 let [x,y]=point(e)
 if(pan&&panel?.map&&hypot(x-pan.x,y-pan.y)<8)plan.forEach(([a,b],i)=>{if(abs(x-chart.x-a*120)<52&&abs(y-chart.y-b*86)<32)chart.sel=i})
 pan=null
 if(e.pointerId===finger){finger=null;release()}
 if(drag?.id===e.pointerId){let d=drag;drag=null;if(!d.moved&&!panel&&!film&&!gate)tap(x,y)}
}
cv.onpointercancel=window.onblur=()=>{pan=null;stop()}
window.onkeydown=e=>{
 if(e.repeat||gate)return
 let key=e.code
 if(key==='Escape')return cancel()
 if(panel){if(panel.map)return;if(key.startsWith('Arrow')){panel.i=(panel.i+panel.opts.length+(['ArrowUp','ArrowLeft'].includes(key)?-1:1))%panel.opts.length;cue('ok')}else if(['Enter','KeyE','Space'].includes(key))confirmBtn();return}
 if(film){if(['Enter','KeyE','Space'].includes(key))next();return}
 if(mode!=='play'){if(key==='Enter')buttons[0]?.fn();return}
 keys[key]=1;if(key==='KeyE'||key==='Space')press()
}
window.onkeyup=e=>{delete keys[e.code];if(['Space','KeyE'].includes(e.code))release()}
requestAnimationFrame(render)
