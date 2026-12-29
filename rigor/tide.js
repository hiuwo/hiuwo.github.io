const cv=document.querySelector('canvas'),c=cv.getContext('2d'),{sin,cos,hypot,PI,abs,random}=Math
const views={},imgs={},clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function photo(key,url){let i=imgs[key]=new Image();i.src=url}
rooms.forEach((r,i)=>{views['r'+i+'0']=r.cam;photo('r'+i+'0','deck'+i+'.jpg')})
photo('doors','doors.jpg');photo('sea','abyss.jpg')
let g,p,time=0,mode='title',film,panel,fade=0,wave,rev=0,ac,sound=false,cheat=false,keys={},drag,hold=null,aim,target,step=0,gate,hit=0,lastSave,notice='',until=0
const slot='resolution.harbour.6'
function reset(){
 g={room:0,p:{x:0,y:-2.11,a:PI,hp:100,walk:0},en:rooms.map(()=>[]),tool:0,tips:12,med:2,notes:[],elapsed:0,seen:[0]}
 p=g.p;film=panel=gate=aim=wave=null;fade=hit=until=0;stop()
}
reset()
function project(x,y,z=0){let v=rooms[g.room].cam.map(row=>row[0]*x+row[1]*y+row[2]*z+row[3]),k=-426.6667/v[2];return [320+v[0]*k,240-v[1]*k,-v[2]]}
function save(manual=false){
 lastSave=JSON.stringify(g)
 try{localStorage.setItem(slot,lastSave);if(manual)tell('Progress saved')}catch{if(manual)tell('Saved for this session only')}
}
function read(){try{return lastSave||localStorage.getItem(slot)}catch{return lastSave}}
function restore(){let data=read();if(!data)return tell('No saved game');reset();g=JSON.parse(data);p=g.p;mode='play'}
function tell(s){notice=s;until=time+2.8}
function stop(){drag=hold=target=null;keys={};if(p)p.moving=false}
function menu(title,body,opts,back=closePanel){stop();panel={title,body,opts,back,i:0}}
function closePanel(){panel=null;stop();if(film?.movie)resumeMovie()}
function cancel(){cue('back');if(panel)panel.back();else if(film)skip();else if(!gate&&mode==='play')options()}
function beat(){
 let text=film.lines[film.i][1]
 if(!/three taps|Three taps|drums his fingers|taps his right wrist/.test(text))return
 let ref=film
 for(let t of [40,234,831])setTimeout(()=>{if(film===ref&&sound&&!document.hidden){fx(714,380,.09,.11);fx(1850,390,.067,.057,true)}},t)
}
function scene(lines,end=()=>{}){stop();panel=null;film={lines,i:0,start:time,end};beat()}
function finish(){if(film.movie)film.movie.pause();let fn=film.end;film=null;panel=null;fn()}
function next(){if(film.movie){resumeMovie();return}if(time-film.start<.38)return;if(++film.i>=film.lines.length)finish();else{film.start=time;beat()}}
function skip(){film.movie?.pause();menu('Skip scene?',film.lines.map(l=>l[0]).includes('LOG')?'The evidence will be kept in Files.':'The story will continue from the next playable moment.',[['Keep watching',closePanel],['Skip',finish]])}
function note(title,txt){g.notes.push([title,txt])}
function blocked(x,y,r=.26){
 let R=rooms[g.room]
 return abs(x)>R.w-.34||y>R.h-.49||y< -R.h+.52||R.blocks.some(([a,b,w,h])=>abs(x-a)<w/2+r&&abs(y-b)<h/2+r)
}
function clear(a,b){let n=Math.ceil(dist(a,b)*10);for(let j=1;j<n;j++)if(blocked(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,0))return false;return true}
function move(o,x,y){
 if(!blocked(o.x+x,o.y))o.x+=x
 if(!blocked(o.x,o.y+y))o.y+=y
}
function exits(){
 let r=rooms[g.room]
 return r.doors.map(([a,v,d])=>({x:a?a*(r.w-.58):v,y:a?v:r.h-.64,wall:a,d,name:rooms[d].tag+' · '+rooms[d].title,z:1.24}))
}
function items(){return [...objects(),...exits()]}
function near(q){return dist(p,q)<(q.d!=null?1.83:1.68)}
function act(q){
 if(p.pivot)return
 if(!q&&aim?.hp>0&&clear(p,aim))return shoot(aim)
 q??=items().filter(o=>near(o)&&((o.x-p.x)*sin(p.a)+(o.y-p.y)*cos(p.a)>-.58||dist(p,o)<.95)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(!q){let e=foes().sort((a,b)=>dist(p,a)-dist(p,b))[0];if(e)shoot(e);return}
 if(!near(q)){return travel(q)}
 p.a=Math.atan2(q.x-p.x,q.y-p.y);stop();aim=null
 if(q.d!=null)door(q.d);else q.use()
}
// Short paths to tapped fixtures. Dragging takes control immediately.
function travel(q){
 let queue=[{x:p.x,y:p.y,path:[]}],seen=new Set()
 for(let i=0;i<queue.length&&i<3200;i++){
  let a=queue[i];if(dist(a,q)<1.1){target={path:a.path,q};return}
  for(let [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   let x=a.x+dx*.25,y=a.y+dy*.25,key=Math.round(x*4)+','+Math.round(y*4)
   if(seen.has(key)||blocked(x,y)||blocked((x+a.x)/2,(y+a.y)/2))continue
   seen.add(key);queue.push({x,y,path:[...a.path,{x,y}]})
  }
 }
}
function turn(){if(!p.pivot){p.pivot={t:0,from:p.a};aim=target=null;hold=null}}
function transition(d){
 gate={from:g.room,d,t:0};fade=1;stop();aim=wave=null;cue((g.room===14&&d===15)?'lift':'knob')
}
function enter(d){
 let prev=g.room;g.room=d
 let q=exits().find(o=>o.d===prev)
 p.x=q.x-q.wall*.59;p.y=q.y-(q.wall?0:.52);p.a=q.wall?-q.wall*PI/2:PI;p.walk=0
 if(blocked(p.x,p.y)){p.x=q.x;p.y=q.y}
 gate=null;fade=0
 if(g.escape&&d===15&&!g.lower){g.lower=true;save()}
 if(!g.seen.includes(d)){g.seen.push(d);arrive(d)}
}
function foes(){return g.en[g.room].filter(o=>o.hp>0&&!o.dummy)}
function enemy(x,y,type=0,dummy=false){let o={x,y,type,dummy,hp:type===2?18:3,a:PI,walk:0,cool:1.4};g.en[g.room].push(o);return o}
function aiming(){return aim?.hp>0}
function shoot(o){
 if(o.dummy)return tell('They’re watching the skeleton.')
 if(wave||p.pivot)return
 target=null;aim=o;p.a=Math.atan2(o.x-p.x,o.y-p.y)
 if(!clear(p,o))return tell('Line of sight blocked')
 let laser=g.tool===2
 if(!laser&&!g.tips&&dist(p,o)>1.62)return tell('No tips · strike at close range')
 let force=laser?2:1
 if(!laser&&g.tips)g.tips--
 wave={n:g.tool,age:0,x:o.x,y:o.y,z:o.type===2?1.99:1.23}
 fx(laser?1550:620,laser?190:77,.29,.17);fx(2200,130,.2,.13,true)
 o.hp-=force;o.stun=o.type===2?.08:.45
 if(o.hp<=0){aim=null;if(o.type===2)victory();else cue('groan')}
}
function running(){return !!(keys.ShiftLeft||keys.ShiftRight||hold!=null&&time-hold>.27||drag?.len>43||target)}
function tick(dt){
 weather(dt)
 if(panel||film||mode!=='play')return
 if(gate){gate.t+=dt;if(gate.t>.81)enter(gate.d);return}
 hit=Math.max(0,hit-dt);g.elapsed+=dt
 if(wave&&(wave.age+=dt)>.36)wave=null
 if(g.escape&&(g.left-=dt)<=0)return fail('The ferry has left.')
 let x=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),y=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 if(drag?.len>7){x=drag.dx;y=-drag.dy}
 if(x||y){
  let [u,v]=project(p.x,p.y),[a,b]=project(p.x+.1,p.y),[d,e]=project(p.x,p.y+.1)
  ;[x,y]=[x*(v-e)-y*(d-u),y*(a-u)+x*(b-v)];target=null
 }else if(target){
  let a=target.path[0]
  if(!a){let q=target.q;target=null;return act(q)}
  x=a.x-p.x;y=a.y-p.y
  if(hypot(x,y)<.13){target.path.shift();return}
 }else if(hold!=null&&time-hold>.27){x=sin(p.a);y=cos(p.a)}
 let len=hypot(x,y),speed=running()?3.7:1.97
 p.moving=false
 if(p.pivot){let f=clamp((p.pivot.t+=dt)/.44,0,1);p.a=p.pivot.from+PI*f*f*(3-2*f);if(f===1)p.pivot=null}
 else if(len){
  aim=null;let a=Math.atan2(x,y),da=a-p.a;p.a+=clamp(Math.atan2(sin(da),cos(da)),-dt*15,dt*15)
  let before={...p};move(p,speed*dt*x/len,speed*dt*y/len)
  let ds=dist(p,before);p.moving=ds>.001;p.walk+=ds*5.1
  if((step+=ds)>.77){step=0;cue(running()?'run':'step');if(wet())splashes.push([p.x,p.y,time])}
  if(target){target.idle=p.moving?0:(target.idle||0)+dt;if(target.idle>.16){let q=target.q;target=null;if(near(q))act(q);else travel(q)}}
 }
 for(let o of foes()){
  let d=dist(p,o),big=o.type===2;o.cool-=dt;o.stun=(o.stun||0)-dt;o.a=Math.atan2(p.x-o.x,p.y-o.y)
  o.moving=d>(big?1.57:.94)&&o.stun<=0
  if(o.moving){let s=dt*(big?.84:1.12);move(o,s*sin(o.a),s*cos(o.a));o.walk+=s*5}
  else if(o.cool<=0&&o.stun<=0&&clear(p,o)){o.cool=big?1.7:1.35;p.hp-=big?26:13;hit=.43;cue('groan');if(p.hp<=0)return fail('Kit lost consciousness.')}
 }
}
function fail(msg){menu(msg,'',[['Retry from save',restore],['Title',title]],()=>{})}
function title(){reset();mode='title'}
