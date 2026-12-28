const cv=document.querySelector('canvas'),c=cv.getContext('2d'),PI=Math.PI,{sin,cos,abs,hypot,random}=Math,keys={},imgs={},paper='#efe5cd',red='#ff6854',green='#8ed6c2'
for(let id in views){let im=imgs[id]=new Image;im.src=id+'.jpg'}
let time=0,g,p,rev=0,mode='title',panel=null,choice=0,fade=0,shot=0,hurt=0,reload=0,step=0,firing=0,target,checkpoint,ac,sound=true
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function word(t,x,y,size=18,k=paper,align='left',font='monospace'){c.fillStyle=k;c.textAlign=align;c.font=size+'px '+font;c.fillText(t,x,y)}
function poly(q,k){c.fillStyle=k;c.beginPath();for(let [x,y] of q)c.lineTo(x,y);c.closePath();c.fill()}
function fx(h,f,d=.12,v=.09,n=false,loop=false){
 if(!ac)return
 let u=ac.createGain(),o=n?ac.createBufferSource():ac.createOscillator(),l=ac.createBiquadFilter(),t=ac.currentTime
 if(n){let a=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),b=a.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1;o.buffer=a;o.loop=loop}
 else o.type='triangle'
 let k=n?l.frequency:o.frequency;k.value=h;k.exponentialRampToValueAtTime(f,t+d)
 u.gain.value=v;if(!loop)u.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(l);l.connect(u);u.connect(ac.destination);o.start();if(!loop)o.stop(t+d)
}
function audio(){if(!ac){try{ac=new AudioContext;fx(360,360,3,.135,true,true);fx(56,56,1,.019,false,true)}catch{}}if(sound)ac?.resume()}
function project(x,y,z){
 let a=views['r'+g.room+rev],v=a.map(row=>row[0]*x+row[1]*y+row[2]*z+row[3]),k=-426.6667/v[2]
 return [320+v[0]*k,240-v[1]*k,-v[2]]
}
function actor(o){
 let hero=o===p,dead=o.hp<=0,big=o.type==2,fast=o.type==1,scale=hero?1:big?1.39:fast?.86:1.03,a=o.a,A=cos(a),B=sin(a),t=o.walk||0,stride=sin(t)*(o.moving?.32:0),aim=hero&&keys.j,hit=o.stun>0,lean=dead?1.52:hit?-.24:hero?0:fast?.8:.28+.09*sin(time*3),faces=[]
 function v(x,y,z){let pivot=dead?0:Math.min(z,.87),Y=(y*cos(lean)+(z-pivot)*sin(lean))*scale;return project(o.x+x*A*scale+Y*B,o.y-x*B*scale+Y*A,((dead?.155:0)+pivot+(z-pivot)*cos(lean)-y*sin(lean))*scale)}
 for(let j=0;j<4;j++)poly(Array.from({length:16},(_,i)=>project(o.x+(.42-j*.05)*scale*cos(i*PI/8),o.y+(.29-j*.04)*scale*sin(i*PI/8),.013)),'#08080749')
 function part(from,to,w,w2,color,dep=1,N=6){
  let [x,y,z]=from,[X,Y,Z]=to,l=hypot(Y-y,Z-z)||1,n=(Z-z)/l,m=(y-Y)/l
  function ring([x,y,z],r){return Array.from({length:N},(_,i)=>{let b=(i+.5)*2*PI/N;return v(x+r*cos(b),y+r*sin(b)*n*dep,z+r*sin(b)*m*dep)})}
  let b=ring(from,w),d=ring(to,w2)
  function face(q,s){let rgb=[0,2,4].map((j,i)=>Math.min(255,Math.round(parseInt(color.slice(j,j+2),16)*s+(i==0&&shot>.21?47:0))))
   faces.push([q.reduce((a,h)=>a+h[2],0)/q.length,q,'rgb('+rgb+')'])}
  face(b,.47);face(d,1.16)
  for(let i=0;i<N;i++){let j=(i+1)%N;face([b[i],d[i],d[j],b[j]],.74+.33*cos((i+1)*2*PI/N+a+.65))}
 }
 function block(x,y,z,w,d,h,col){part([x,y,z-h/2],[x,y,z+h/2],w*.707,w*.707,col,d/w,4)}
 let shirt=hero?'58748a':big?'673c39':fast?'845441':'b6b4a4',skin=hero?'d89978':'a28b79',pants=hero?'323d52':'45454b',black='201d24',blood='771916',bob=dead?0:.92+abs(stride)*.14+.009*sin(time*3)
 if(dead)bob=.88
 for(let s of [-1,1]){
  let hip=[s*.112,0,bob],k=[s*.124,.055+stride*s*.54,.51+Math.max(0,s*stride)*.33],f=[s*.132,stride*s,.12+Math.max(0,-cos(t)*s)*abs(stride)*.41]
  part(hip,k,.135,.098,pants);part(k,f,.104,.078,pants);block(f[0],f[1]+.036,f[2]-.04,.17,.295,.155,black)
 }
 part([0,0,bob-.1],[0,0,bob+.045],.217,.22,hero?black:shirt,.69)
 part([0,0,bob+.04],[0,0,bob+.51],.21,.298,shirt,.6)
 if(hero){
 block(0,-.109,bob+.31,.37,.116,.38,'263344');block(0,-.177,bob+.38,.255,.023,.07,'c2bb93')
 for(let i=0;i<10;i++)block(i*.023-.105,-.193,bob+.38,.013,.01,.044,black)
 block(.2,0,bob-.058,.114,.21,.194,black);block(-.2,-.07,bob+.06,.088,.09,.2,'151d29')
 }else{
 for(let j=0;j<11;j++)block(.081*sin(j*9),.15*cos(PI*j),bob+.42-.044*j,.07,.032,.075,blood)
 if(big)for(let i=-4;i<=4;i++)part([i*.047,0,1.31],[i*.11,-.26,1.87+.2*cos(i*5)],.067,.005,'d5b899')
 }
 let h=bob+.52
 part([0,0,h-.04],[0,.04,h+.13],.089,.097,skin)
 part([0,.064,h+.06],[0,.024,h+.28],.108,.157,skin,1.12,8)
 part([0,.016,h+.215],[0,0,h+.35],.16,.115,hero?black:'4e4640',1.06,8)
 block(0,.163,h+.182,.19,.021,.035,black);block(0,.18,h+.142,.038,.045,.06,skin)
 if(hero){block(0,.115,h+.245,.288,.247,.036,'2c3847');block(0,-.094,h+.165,.24,.093,.148,black)}
 else{block(0,.176,h+.08,.128,.046,.116,blood);block(0,.204,h+.08,.09,.014,.086,'240d11')}
 for(let s of [-1,1]){
  let sh=[s*.255,0,h-.08],el=[s*.309,-.08-stride*s*.4,h-.356],hand=[s*.31,.048-stride*s,h-.618]
  if(aim){el=[s*.21,.264,h-.139];hand=[s*.042,.55,h+.01+shot*.21-reload*.32]}
  if(!hero){el=[s*.335,.24,h-.24];hand=[s*.32,.54,h-.13+.18*sin(time*3+s)+(o.wind>0?.31:0)]}
  part(sh,el,.101,.084,shirt);part(el,hand,.076,.047,hero?skin:shirt);part(hand,[hand[0],hand[1]+.067,hand[2]-.078],.063,.059,hero?black:blood)
  if(hero&&s==1){let [x,y,z]=hand;block(x,y,z,.06,.08,.17,black);block(x,y+(aim?.09:.025),z+(aim?.06:-.095),.067,aim?.28:.09,aim?.09:.28,'41434a')}
 }
 faces.sort((a,b)=>b[0]-a[0]);for(let [,q,k] of faces){poly(q,k);c.lineWidth=.49;c.strokeStyle=k;c.stroke()}
 if(hero&&shot>.22){let [x,y]=v(.04,.88,h+.1);poly(Array.from({length:18},(_,j)=>[x+cos(j*.698)*(j%2?6:24*random()),y+sin(j*.698)*(j%2?6:29*random())]),'#fff4b0')}
}
const names=['G   /  Lift lobby','LGS3   /  Seminar room','LGS4   /  Night office','4F   /  West corridor','L438   /  Acoustics','L436   /  Cold store','L437   /  Recording suite','B   /  Relay room']
const links=[[3,8,1,2],[-1,-1,-1,0],[-1,-1,0,-1],[6,0,4,5],[-1,-1,-1,3],[-1,-1,3,-1],[7,3,-1,-1],[-1,6,-1,-1]]
const pos=[[0,4.35],[0,-4.35],[-2.74,0],[2.74,0]],labels=['N','S','W','E']
const objects=[
 ['phone','ammo','directory',''],
 ['roll','med','ammo','cassette'],
 ['safe','report','med','ammo'],
 ['blood','ammo','call','med'],
 ['wiring','spool','ammo','letter'],
 ['lock','ammo','coat','med'],
 ['deck','engineer','ammo','med'],
 ['relay','ammo','line','med']]
const objNames={phone:'Intercom',ammo:'9 mm box',med:'Dressing',directory:'Directory',roll:'Attendance sheet',cassette:'Lecture tape',safe:'Key safe',report:'Duty report',blood:'Bloody print',call:'Call light',wiring:'Service diagram',spool:'Empty reel',letter:'Letter',lock:'Freezer latch',coat:'Lab coat',deck:'Tape deck',engineer:'Sound log',relay:'Main relay',line:'Extension 21'}
const files={
 phone:'“Kit? It’s Yan. I’m in the recording booth, L437. Someone outside keeps asking me to let them in.”\n\nA pause. “Kit, they’re using my voice.”',
 directory:'G   LGS3 seminar room · LGS4 night office\n4F  L438 acoustics · L437 recording suite · L436 cold store\n\nAfter hours, collect the lift key in LGS4.',
 roll:'LGS3   /   SIGN-IN SHEET\n\nDesk  2     Chan     22.16\nDesk  7     Lau      22.03\nDesk  9     Ho       22.08\n\nThe tutor has circled all three desk numbers.',
 cassette:'A lecturer speaks over the hiss. “Our brains can supply a missing word. Last week the building did it for us.”\n\nA chair drags. Someone whispers your name.',
 report:'23.10   /   Shift handover\n\nChanged the safe again. Use the three desk numbers on the LGS3 attendance sheet, earliest arrival first.\n\nThe gate stays locked during a broadcast.',
 blood:'Someone has written in the condensation.\n\nTHEY ONLY MOVE WHEN WE LISTEN\n\nBeneath it, in another hand.\n\nTHEN WHY ARE YOU STILL RUNNING',
 call:'L437 is calling all floors. The red lamp pulses in time with your heartbeat. A second pulse starts slowly catching up.',
 wiring:'L436   /   FREEZER SERVICE\n\nEach switch flips its own lamp and those immediately beside it. No wraparound.\n\nThe latch opens with ONLY THE TWO OUTSIDE LAMPS lit.',
 letter:'Kit,\nMum asked what you do on night shifts. I told her you walk me down to the bus. I didn’t tell her you wait until I get on.\n\nI notice.   — Yan',
 coat:'Yan’s coat. The pocket holds a minibus ticket and a folded note.\n\n“If I stop answering, try extension 21 in the relay room. The booth has a separate release.”',
 engineer:'EDIT NOTES   /   Restore the last clean call.\n\nFirst comes a question. Then a promise. End with the sound of the bus leaving.\n\nThe door recognises her unbroken voice. The tape is in L436. Take a reel from L438.'}
function objective(){
 return g.escape?'Get back to the ground-floor exit.':g.down?'Cut power at the west relay.':g.boss?'Stop the creature. Check extension 21.':g.open?'Enter the relay room through L437.':g.tape&&g.spool?'Restore the call on the L437 tape deck.':g.key?(!g.spool?'Search L438 for a spare reel.':'Recover the tape in L436.'):g.files.includes('roll')?'Open the key safe in LGS4.':'Check LGS3 for the night office code.'
}
function enemy(x,y,type=0){return{x,y,a:PI,hp:[3,2,14][type],type,wind:0,stun:0,walk:0}}
function start(){
 p={x:0,y:-3.6,a:0,hp:100,walk:0}
 g={p,room:0,mag:7,ammo:8,med:1,files:[],taken:{},vis:[0],kills:0,sec:0,used:0,en:[[],[],[enemy(0,3)], [enemy(-1,2),enemy(2,3.4)], [enemy(-1,2.7),enemy(-1,-3.6)], [enemy(2,-2,1),enemy(2,3)], [enemy(-1,2),enemy(1,3,1)], []]}
 rev=0;mode='play';checkpoint=null;reset();save()
 say('23.41    /    Pok Fu Lam','21 Sassoon Road · HKUMed Laboratory Block\n\nYour sister Yan just rang from L437. She’s locked in the sound booth. You signed her out two hours ago.\n\nFind the lift key. Start with the attendance sheet in LGS3.',()=>say('Night duty','Turn with A / D. W walks forward, S backs up. Hold Shift to run. Back + Run turns you around.\n\nK inspects nearby glints and doors. Hold J to aim, then tap K to fire. R reloads. I opens your case and notes. M shows the map.'))
}
function reset(){shot=hurt=reload=firing=fade=0;panel=null;for(let k in keys)keys[k]=false}
function save(){checkpoint=JSON.stringify([g,rev]);try{localStorage.deadAir21=checkpoint}catch{}}
function restore(){[g,rev]=JSON.parse(checkpoint);p=g.p;if(g.escape)g.escape=Math.max(g.escape,45);reset();mode='play'}
try{checkpoint=localStorage.deadAir21}catch{}
function menu(title,body,opts,back){choice=0;panel={title,body,opts,back};fx(650,320,.11,.04)}
function say(title,body,next){menu(title,body,[['Continue',()=>{panel=null;next?.()}]])}
function read(id,back){if(!g.files.includes(id))g.files.push(id);say(objNames[id],files[id],back)}
function journal(n=0){
 let list=g.files.slice().reverse().slice(n,n+5).map(id=>[objNames[id],()=>read(id,()=>journal(n))])
 if(g.files.length>5)list.push(['More pages',()=>journal(n+5>=g.files.length?0:n+5)])
 menu('Documents',list.length?'Most recent first':'No documents yet.',[...list,['Back',bag]],bag)
}
function closePanel(){panel=null}
const back=['Leave',closePanel]
function bag(){
 let items=[g.key&&'Lift key',g.spool&&'Spool',g.tape&&'Tape',g.open&&'Master reel',g.rescue&&"Booth open"].filter(Boolean)
 menu('Field case    /    '+(p.hp>65?'Fine':p.hp>30?'Caution':'Danger')+' '+p.hp,'9 mm     '+g.mag+' / 7      Reserve   '+g.ammo+'\n'+(items.join('  ·  ')||'No key items')+'\n\n'+objective(),[['Use dressing    × '+g.med,()=>{if(g.med&&p.hp<100){p.hp=Math.min(100,p.hp+55);g.med--;fx(260,510,.5);bag()}else fx(100,50)}],['Read documents',()=>journal()],['Floor plan',map],['Controls & sound',help],['Return',closePanel]],closePanel)
}
function help(){menu('Controls','W / S    Forward / back     A / D   Turn\nShift    Run    Shift + S    Quick turn\nJ hold   Aim    K   Inspect / fire / OK\nR        Reload     I  Case     M  Map\n\nOn touch, use ACT for K. Tap a menu line to select. Checkpoints are automatic.',[['Sound   '+(sound?'ON':'OFF'),()=>{sound=!sound;sound?ac?.resume():ac?.suspend();help()}],['Return',closePanel]],closePanel)}
function map(){menu('Laboratory Block',objective(),[['Return',closePanel]],closePanel);panel.map=true}
function points(){
 let r=g.room,out=[]
 links[r].forEach((dest,j)=>{if(dest>=0)out.push({x:pos[j][0],y:pos[j][1],name:dest==8?'Sassoon Road':names[dest],dest,j})})
 objects[r].forEach((id,j)=>{let key=r+'-'+j;if(id&&!g.taken[key])out.push({x:j%2?2.96:-2.96,y:j<2?2.98:-2.98,key,id,name:objNames[id]})})
 return out
}
const dist=o=>hypot(o.x-p.x,o.y-p.y)
function near(){return points().sort((a,b)=>dist(a)-dist(b)).find(o=>dist(o)<1.54)}
function enter(o){
 let r=o.dest
 if(r===8){if(g.escape)return ending();return say('Gate interlock','A broadcast is in progress. The entire exit grille shivers with each syllable.')}
 if(r==3&&!g.key)return say('Lift','Key required after hours. The night office is in LGS4.')
 if(r==7&&!g.open)return say('Voice lock','A red light on the tape deck blinks. PLAY MASTER TO RELEASE.')
 if(g.boss&&!g.down&&g.room==7)return say('Sealed','The broadcast has taken over the door. Stop the thing in this room.')
 let j=links[r].indexOf(g.room),[x,y]=pos[j]
 p.x=x*.78;p.y=y*.8;p.a=[PI,0,PI/2,-PI/2][j];p.moving=false
 g.room=r;rev=j==0?1:0;fade=1.12;shot=reload=0;fx(210,39,.9,.34,true);fx(88,45,1,.17)
 if(!g.vis.includes(r))g.vis.push(r)
 save()
}
function code(seq=''){
 menu('Night office    /    Key safe','LGS3 desk numbers in arrival order.\n\n                 '+seq.padEnd(3,'_').split('').join('  '),[...['2','7','9'].map(d=>['Desk '+d,()=>{let t=seq+d;if(t.length<3)return code(t)
 if(t!='792')return say('Locked','The dial springs back. Check the times in the attendance sheet.',()=>code())
 g.key=true;g.en[0].push(enemy(-1,.5));say('Lift key','A brass key and a tag marked 4F. In the lobby, something heavy falls out of the lift.')}]),['Clear',()=>code()],back],closePanel)
}
function latch(state=4){
 let line=[1,2,4,8,16].map(n=>n&state?'●':'○').join('   ')
 menu('L436    /    Magnetic latch','         '+line+'\n         1    2    3    4    5\n'+(g.files.includes('wiring')?'Light only the two ends. Adjacent lamps flip too.':'Service diagram kept in L438.'),[...[3,7,14,28,24].map((n,i)=>['Toggle '+(i+1),()=>{let v=state^n;if(v!=17)return latch(v);g.tape=true;say('A length of tape','Black tape spills from a frost-covered tin. The strip is intact. It needs an empty reel.') }]),['Reset',()=>latch()],back],closePanel)
}
function deck(seq=[]){
 if(!g.spool||!g.tape)return say('Tape deck','The feed spindle is empty. I need '+(!g.spool?'a spare reel from L438':'the tape from L436')+'.')
 let parts=['Pneumatic doors hiss shut.','“I’ll wait for you. I always do.”','“Kit, are you still downstairs?”']
 menu('Splicing block',seq.length?seq.map(i=>parts[i]).join('\n'):'Join the three fragments in order.\nCheck the sound log for the edit notes.',[...[0,1,2].filter(j=>!seq.includes(j)).map(j=>[parts[j],()=>{let t=seq.concat(j);fx(1450,80,.6,.1,true)
 if(t.length<3)return deck(t)
 if(t.join('')!='210')return say('Playback error','The last word runs backwards. A voice on the other side laughs.',()=>deck())
 g.spool=g.tape=false;g.open=true;say('Master reel','The bolt slides back. On the recording you hear the bus pull away. Then a fourth sound.\n\nYour own voice, still on the pavement, asking to be let in.')}]),['Start over',()=>deck()],back],closePanel)
}
function interact(){
 let o=near();if(!o)return fx(91,68)
 if(o.dest!=null)return enter(o)
 let {id,key}=o
 if(files[id])return read(id)
 if(id=='ammo'||id=='med'||id=='spool'){
  g.taken[key]=1;if(id=='ammo')g.ammo+=6;else if(id=='med')g.med++;else g.spool=true
  fx(590,1020,.14);return say(objNames[id],id=='ammo'?'Six rounds.':id=='med'?'A sealed pressure dressing. Use it from your case.':'An empty take-up reel. It fits the deck in L437.')
 }
 if(id=='safe')return g.key?say('Safe','Empty.'):code()
 if(id=='lock')return g.tape||g.open?say('Latch','The freezer is empty.'):latch()
 if(id=='deck')return g.open?say('Tape deck','The door to the relay room is open.'):deck()
 if(id=='line'){if(g.escape||g.rescue)return say('Extension 21','The line is dead.')
 return menu('Extension 21','“Kit, if you cut the power I can’t get out. Open the booth first.”\n\nThe manual release will also open the holding rooms on your way back.',[['Release the booth',()=>{g.rescue=true;say('Connection lost','The bolt clicks. Two quick knocks, the way Yan used to knock on your bedroom door.')}],back],closePanel)}
 if(id=='relay'){
 if(g.escape)return say('Main relay','No power.')
 if(!g.boss){g.boss=true;g.en[7]=[enemy(1,-2,2)];return say('Feedback','The cables pull tight. The thing hanging from them drops to the floor.\n\nStop it, then return to this switch.')}
 if(!g.down)return say('Feedback','The switch is live. Stop the creature first.')
 menu('End transmission?',g.rescue?'The booth is open.':'The booth will stay locked without power. Extension 21 is on the east wall.',[['Cut power',()=>{g.escape=100;for(let r of [6,3,0])g.en[r]=[enemy(.86,.38,1),...(g.rescue?[enemy(-1.3,-1)]:[])]
 say('Emergency supply   /   100 seconds','Get to the south gate in the ground-floor lobby. Run past them if you have to. The clock pauses while reading.')}],back],closePanel)
 }
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,0)}
function ending(){
 mode='end';checkpoint=null;try{localStorage.removeItem('deadAir21')}catch{}
 menu(g.rescue?'Ending A   /   Two fares':'Ending B   /   Last service',(g.rescue?'Yan is waiting at the stop. When the minibus arrives, she takes your hand. Neither of you says a word until you’re halfway down Pok Fu Lam Road.':'You make the last minibus alone. The driver hands you a phone. “Your sister,” he says. From every seat behind you, Yan asks why you didn’t wait.')+'\n\n'+stamp(g.sec)+'   ·   '+g.kills+' silenced   ·   '+g.used+' shots\n\nDEAD AIR    /    A game by hiuwo',[['Title screen',title]])
}
function die(){
 mode='end';fx(170,26,1.4,.3)
 menu('Signal lost',p.hp<=0?'It speaks with your voice now.':'The gate has sealed. The broadcast resumes.',[['Retry from doorway',restore],['Title screen',title]])
}
function loadGun(){if(reload||shot>0||!g.ammo||g.mag==7)return;reload=.85;fx(3400,230,.48,.19,true)}
function closest(){return g.en[g.room].filter(e=>e.hp>0).sort((x,y)=>dist(x)-dist(y))[0]}
function fire(){
 if(reload||shot>0)return
 let e=closest(),knife=!g.mag&&!g.ammo
 if(!g.mag&&!knife)return loadGun()
 if(!knife){g.mag--;g.used++;shot=.36;fx(4900,90,.52,.65,true);fx(144,32,.32,.35)}
 else{shot=.51;fx(620,230,.22,.3,true)}
 if(!e||knife&&dist(e)>1.95)return
 p.a=Math.atan2(e.x-p.x,e.y-p.y)
 e.hp--;e.stun=e.type==2?.11:.36;if(e.type!=2)e.wind=0;e.x+=sin(p.a)*.19;e.y+=cos(p.a)*.19
 if(e.type==2&&e.hp==7){fx(135,29,1,.32);say("Feedback surge","It tears itself free of the last cable. It’s much faster now. Run to the far end if you need room to reload.")}
 if(e.hp<=0){g.kills++;fx(110,24,.89,.24);if(e.type==2)g.down=true}
}
function clamp(o){o.x=Math.max(-2.54,Math.min(2.54,o.x));o.y=Math.max(-4.31,Math.min(4.31,o.y))}
function update(dt){
 if(mode!='play'||panel)return
 if(fade>0){if((fade-=dt)<=0)fx(400,55,.34,.35,true);return}
 g.sec+=dt;if(g.escape&&(g.escape-=dt)<=0)return die()
 shot=Math.max(0,shot-dt);hurt=Math.max(0,hurt-dt)
 if(reload>0&&(reload-=dt)<=0){let n=Math.min(g.ammo,7-g.mag);g.mag+=n;g.ammo-=n;reload=0;fx(1400,130,.16,.26,true)}
 let e=closest(),turn=(keys.d?1:0)-(keys.a?1:0),walk=(keys.w?1:0)-(keys.s?1:0)
 p.moving=!!walk&&!keys.j
 if(keys.j&&e)p.a=Math.atan2(e.x-p.x,e.y-p.y)
 else p.a+=dt*turn*2.62
 if(p.moving){
 let speed=walk<0?-1.32:keys.shift?3.7:1.85
 p.x+=dt*speed*sin(p.a);p.y+=dt*speed*cos(p.a);p.walk+=dt*abs(speed)*4.25
 if(step<p.walk){step=p.walk+3;fx(290,77,.21,.26,true)}
 }
 clamp(p)
 for(let a of g.en[g.room]){
 if(a.hp<=0)continue
 let d=dist(a),boss=a.type==2,reach=boss?1.6:1.03
 a.a=Math.atan2(p.x-a.x,p.y-a.y);a.moving=false
 if((a.stun-=dt)>0)continue
 if(a.wind>0){
 a.wind-=dt
 if(a.wind<=0){if(d<reach+.23&&hurt<=0){p.hp-=boss?34:21;hurt=1.1;fx(196,45,.4,.29);fx(800,90,.45,.26,true);if(p.hp<=0)return die()}a.stun=.82}
 }else if(d<reach){a.wind=boss?.54:.43;fx(95,52,.52,.13)}
 else {
 let speed=[.66,1.49,a.hp<=7?2.25:1.38][a.type];a.moving=true;a.walk+=dt*speed*6
 a.x+=sin(a.a)*dt*speed;a.y+=cos(a.a)*dt*speed
 }
 if(d<.5){a.x-=sin(a.a)*dt;a.y-=cos(a.a)*dt}
 clamp(a)
 }
 if(p.y<-.45&&!rev&&p.moving&&walk*cos(p.a)<0)rev=1
 if(p.y>.45&&rev&&p.moving&&walk*cos(p.a)>0)rev=0
}
function title(){mode='title';reset()}
function press(k){
 audio()
 if(mode=='title'){if(k=='w'||k=='s'){choice=checkpoint?1-choice:0;fx(330,230)}else if(k=='k'){if(choice&&checkpoint)restore();else start()}return}
 if(panel){
 if(k=='w'||k=='s'||k=='a'||k=='d'){choice=(choice+panel.opts.length+('wa'.includes(k)?-1:1))%panel.opts.length;fx(440,320,.07,.043)}
 if(k=='k')panel.opts[choice][1]()
 else if(['escape','i','m'].includes(k)&&panel?.back)panel.back()
 return
 }
 if(fade>0)return
 if(k=='i'||k=='escape')bag()
 if(k=='m')map()
 if(k=='r')loadGun()
 if((k=='s'||k=='shift')&&keys.s&&keys.shift)p.a+=PI
 if(k=='k')keys.j?fire():interact()
}
const keyname=e=>({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',' ':'k',enter:'k',e:'k',tab:'i',z:'j',x:'k'})[e.key.toLowerCase()]||e.key.toLowerCase()
onkeydown=e=>{let k=keyname(e);if(!'w a s d shift escape i j k m r'.split(' ').includes(k)||e.ctrlKey||e.metaKey)return;e.preventDefault();if(!e.repeat){keys[k]=true;press(k)}}
onkeyup=e=>keys[keyname(e)]=false
onblur=()=>{for(let k in keys)keys[k]=false;if(mode=='play'&&!panel&&fade<=0)bag()}
for(let b of document.querySelectorAll('button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.id]=true;b.className='on';press(b.id)}
 b.onlostpointercapture=()=>{keys[b.id]=false;b.className=''}
}
cv.onpointerdown=e=>{let r=cv.getBoundingClientRect(),y=(e.clientY-r.top)*480/r.height
 if(panel){let i=Math.floor((y-panel.top)/32);if(i>=0&&i<panel.opts.length)choice=i;else if(panel.opts.length>1)return}
 else if(mode=='title')choice=checkpoint&&y>381?1:0
 press('k')
}
function line(x,y,X,Y,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function titleScreen(){
 let img=imgs.r60
 rect(0,0,640,480,'black')
 if(img?.naturalWidth){c.globalAlpha=.74;c.drawImage(img,0,0,640,480);c.globalAlpha=1}
 let grad=c.createLinearGradient(0,0,0,480);grad.addColorStop(0,'#020304f9');grad.addColorStop(.36,'#00000044');grad.addColorStop(.72,'#070506a6');grad.addColorStop(1,'#020304');rect(0,0,640,480,grad)
 for(let i=0;i<640;i+=2){let n=sin(i*2.42)*sin(i*.098+time)*sin(i*.028)**6*43;rect(i,210-n,1,2*n+1,'#dc31279c')}
 word('H O N G   K O N G     /     沙 宣 道',320,103,14,'#e6c2a3','center')
 c.save();c.translate(320,237);c.scale(.96,1.31);c.textAlign='center';c.font='bold 118px Georgia,serif';c.shadowColor='#000';c.shadowBlur=15;c.fillStyle='#851910';c.fillText('DEAD AIR',2,3,595);c.fillStyle='#f6ead4';c.fillText('DEAD AIR',0,0,595);c.restore()
 for(let j=0;j<1800;j++)rect((j*71.19)%630,130+(j*3.168)%110,1+j%4,1,'#12050547')
 word('2 1    S A S S O O N    R O A D',320,282,17,'#ffc1a7','center')
 let list=checkpoint?['New game','Continue']:['Start game']
 list.forEach((s,i)=>{let y=367+i*34,k=i==choice||list.length==1?paper:'#9b9693';word(s,320,y,24,k,'center','Georgia,serif');if(k==paper){line(187,y-7,242,y-7,red);line(398,y-7,453,y-7,red)}})
 word('A  G A M E  B Y  H I U W O',320,455,11,'#9e9994','center')
}
function drawPanel(){
 let {title,body,opts,map}=panel
 rect(0,0,640,480,'#0008')
 let lines=[]
 for(let t of body.split('\n')){let s='';for(let a of t.split(' ')){if((s+a).length>49){lines.push(s);s=''}s+=a+' '}lines.push(s)}
 let h=94+lines.length*22+opts.length*32+(map?215:0),y=(480-h)/2
 rect(42,y,556,h,'#080f13f7');rect(42,y,556,2,'#879d99');rect(42,y+h-2,556,2,'#50575a')
 word(title,68,y+36,23,green,'left','Georgia,serif')
 y+=70;for(let t of lines){word(t,68,y,17);y+=22}
 if(map){
 let coords=[[178,151],[91,151],[265,151],[465,151],[378,151],[552,151],[465,88],[465,27],[178,197]]
 for(let i=0;i<8;i++){let [x,v]=coords[i];for(let j of links[i])if(j>=0&&j!=i&&!(i+j==3&&i*j==0))line(x,v+y,coords[j][0],coords[j][1]+y,'#a68966',3)}
 coords.forEach(([x,v],i)=>{let k=g.room==i;rect(x-36,y+v-16,72,32,k?'#894637':g.vis.includes(i)?'#315357':'#282e34');word(['G','LGS3','LGS4','4F','L438','L436','L437','Relay','Exit'][i],x,y+v+5,16,paper,'center')})
 word('N ↑',91,y+40);word('You',152,y+40,16,red)
 line(178,y+135,178,y+87,'#a68966',3);line(178,y+87,317,y+87,'#a68966',3);line(317,y+87,317,y+197,'#a68966',3);line(317,y+197,465,y+197,'#a68966',3);line(465,y+197,465,y+167,'#a68966',3);word('Lift',227,y+77,15,paper);y+=222
 }
 panel.top=y-5
 opts.forEach(([s],i)=>{if(i==choice)rect(60,y-5,520,30,'#304045');word((choice==i?'›  ':'   ')+s,70,y+16,17,i==choice?paper:'#a9b6b5');y+=32})
}
function scene(){
 let im=imgs['r'+g.room+rev]
 rect(0,0,640,480,'#07090a')
 if(im.naturalWidth)c.drawImage(im,0,0,640,480)
 let o=near()
 for(let b of points()){
 if(b.id&&(g.files.includes(b.id)||b.id=='safe'&&g.key||b.id=='lock'&&(g.tape||g.open)||b.id=='deck'&&g.open||b.id=='line'&&g.rescue))continue
 let [x,y,d]=project(b.x,b.y,b.id?1.11:1.58)
 if(d<4||b.j==1-rev)continue
 if(b.id){
 let X=b.x*1.075,Y=b.y
 function q(dx,dy,z){return project(X+dx,Y+dy,z)}
 function cube(w,h,k,top){
 let corners=[[-w,-.14],[w,-.14],[w,.14],[-w,.14]],f=corners.map(([i,j])=>q(i,j,1)),t=corners.map(([i,j])=>q(i,j,1+h))
 for(let i=0;i<4;i++){let j=(i+1)%4;poly([f[i],f[j],t[j],t[i]],k)}
 poly(t,top)
 }
 if(b.id=='ammo')cube(.095,.1,'#6d241c','#bc8c64')
 else if(b.id=='med'){cube(.145,.125,'#979789','#ded6bb');poly([q(-.106,-.026,1.13),q(.106,-.026,1.13),q(.106,.026,1.13),q(-.106,.026,1.13)],'#b53325');poly([q(-.028,-.102,1.13),q(.028,-.102,1.13),q(.028,.102,1.13),q(-.028,.102,1.13)],'#b53325')}
 else if(files[b.id])cube(.105,.008,'#b5ad90','#d9d2b4')
 else if(b.id!='lock'&&b.id!='relay'){cube(.152,.18,'#222326','#636050');let [u,v]=q(0,0,1.19);rect(u-2,v-1,4,2,red)}
 }
 let a=3+3*sin(time*3.5+b.y+b.x)
 if(!b.id){let [u,v]=project(b.x*1.34,b.y,1.58);word('◇',u,v,14,'#eadabaac','center');continue}
 line(x-a,y,x+a,y,'#fff7bc');line(x,y-a*1.55,x,y+a*1.55,'#fff7bc');rect(x-1,y-1,3,3,'white')
 }
 let all=[...g.en[g.room],p].sort((a,b)=>(rev?-1:1)*(b.y-a.y))
 for(let e of all)actor(e)
 if(shot>.28)rect(0,0,640,480,'#ffc88d48')
 if(closest()&&keys.j){let e=closest(),[u,v]=project(e.x,e.y,e.type==2?2.55:1.9);word('⌄',u,v,21,red,'center')}
 if(g.escape&&sin(time*6)>.2)rect(0,0,640,480,'#ff1e001f')
 if(random()<.02)rect(0,0,640,480,'#0003')
 let v=c.createRadialGradient(320,236,132,320,236,395);v.addColorStop(0,'#0000');v.addColorStop(1,hurt>.6?'#a60909df':'#000c');rect(0,0,640,480,v)
 rect(0,0,640,36,'#000b');word(names[g.room],14,24,16)
 if(g.escape)word(stamp(g.escape),320,24,20,red,'center')
 word(rev?'View S  ↓':'View N  ↑',622,24,14,green,'right')
 rect(0,441,640,39,'#000d')
 let col=p.hp>65?green:p.hp>30?'#f2b651':red
 for(let j=0;j<60;j++){let x=(j+time*48)%60;rect(14+j,462+sin(x*.4)*1.4+(x<10?sin(x*.72)*9:0),2,2,col)}
 word(p.hp>65?'Fine':p.hp>30?'Caution':'Danger',83,467,16,col)
 word(reload?'Loading':g.ammo+g.mag?'9mm  '+g.mag+' / '+g.ammo:'Melee',627,467,16,paper,'right')
 if(keys.j||o)word(keys.j?(closest()?'K   Fire':'No target'):'K   '+o.name,320,467,16,'#fff0ac','center')
 if(fade>0){
 rect(0,0,640,480,'#020202')
 let a=Math.min(1,Math.max(0,(1.05-fade)*1.5)),x=228+184*cos(a*1.55),d=40*sin(a*1.55)
 rect(221,61,198,358,'#444541');rect(228,68,184,344,'black')
 poly([[228,68],[x,68-d],[x,412+d],[228,412]],'#303430');rect(x-21*(1-a),228,11,17,'#bb995b')
 word(names[g.room],320,460,17,paper,'center')
 }
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);time+=dt;last=now;update(dt);c.imageSmoothingEnabled=false
 if(mode=='title')titleScreen();else scene()
 if(panel)drawPanel()
 for(let y=0;y<480;y+=3)rect(0,y,640,1,'#00000021')
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
