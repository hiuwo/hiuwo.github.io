const $=q=>document.querySelector(q),c=$('#world'),ctx=c.getContext('2d'),ui=$('#ui'),pics=places.map((r,i)=>{let a=new Image();a.src='p'+i+'.jpg';return a})
let S,P,E,mode='title',now=0,route=[],target,buttons={},drag,act,spin=0,hits=[],ray,trans,voice='',toast='',expiry=0,W,H,K,X,Y,frame=0,focus,shot=0,foot=0
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),bearing=(p,q)=>Math.atan2(p.x-q.x,q.y-p.y)
function reset(data){
 S=data||{room:0,step:0,p:{id:'yan',x:2.18,y:2.04,angle:0,phase:0},med:1,health:5,notes:{},seen:[0],seconds:0,damage:0,shots:0,tool:'',cleared:{}}
 P=S.p;E=null;trans=ray=null;spin=0;stop();P.aim=false;P.stride=0;focus=null
}
function stop(){buttons={};drag=act=target=null;route=[]}
function say(t){toast=t;expiry=now+2.5}
function lens(r){
 let fn=(x,y,z=0)=>{let [u,v,d]=r.m.map(a=>x*a[0]+y*a[1]+z*a[2]+a[3]);return [424+u*r.scale,384-v*r.scale,d]};fn.unit=r.scale;return fn
}
function doors(i){
 let r=places[i];return r.doors.map(([side,pos,dest])=>({x:side?(r.sign>0?r.w-.37:.37):pos,y:side?pos:r.h-.37,dest,name:places[dest].code,z:1.27,side}))
}
function free(r,x,y,b=.185){return x>b&&x<r.w-b&&y>b&&y<r.h-b&&!r.blocks.some(([u,v,w,h])=>Math.abs(x-u)<w/2+b&&Math.abs(y-v)<h/2+b)}
function path(r,o,to){
 const seen=new Set(),list=[{x:o.x,y:o.y,a:0,b:0}],q=.17
 let best=list[0],d=dist(best,to)
 for(let n=0;n<list.length;n++){
 let t=list[n],f=dist(to,t)
 if(f<d){d=f;best=t}
 if(d<.32)break
 for(let [da,db] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
 let a=t.a+da,b=t.b+db,k=a*512+b,x=o.x+q*a,y=o.y+q*b
 if(seen.has(k))continue
 seen.add(k)
 if(free(r,x,y)&&(!da||!db||free(r,t.x,y)&&free(r,x,t.y)))list.push({x,y,a,b,prev:t})
 }}
 let ret=[];while(best.prev){ret.push(best);best=best.prev}return ret.reverse()
}
function approach(o,a,dt){o.angle+=clamp(Math.atan2(sn(a-o.angle),cs(a-o.angle)),-dt*11,dt*11)}
function move(o,dx,dy,speed,dt){
 let r=places[S.room],l=Math.hypot(dx,dy);o.fast=speed>2.38
 if(l<.001){o.stride*=.6;return}
 let d=Math.min(speed*dt,l),x=o.x+d*dx/l,y=o.y+d*dy/l
 if(free(r,x,o.y))o.x=x
 if(free(r,o.x,y))o.y=y
 o.stride=Math.min(1,(o.stride||0)+dt*7);o.phase=(o.phase||0)+d*4.85
 approach(o,Math.atan2(-dx,dy),dt)
}
function reach(o){return o.dest!=null?1.46:o.id?1.42:1.62}
function useNearest(){
 if(mode!=='play')return
 let score=99,pick
 for(let a of [...points(S.room),...doors(S.room)]){
 let d=dist(P,a),dot=(P.x-a.x)*sn(P.angle)+(a.y-P.y)*cs(P.angle)
 if(d<reach(a)+.33&&(d<.86||dot+.5>d*.21)&&d-dot*.27<score){pick=a;score=d-dot*.27}
 }
 if(pick)engage(pick);else if(E)fire();else say('Nothing within reach.')
}
function engage(o){target=null;route=[];P.aim=false;P.angle=bearing(P,o);P.stride=0;fx('ok');use(o)}
function tap(x,y){
 if(E){let [u,v]=screen(E,E.id==='depth'?1.36:.95),l=places[S.room].scale*K*(E.id==='depth'?1.6:1)
 if(Math.abs(x-u)<Math.max(l*.61,25)&&Math.abs(y-v)<l*1.22)return fire()}
 let a=hits.map(p=>{let [u,v]=screen(p,p.z);return [p,Math.hypot(x-u,(y-v)*.76)]}).sort((a,b)=>a[1]-b[1])[0]
 if(!a||a[1]>Math.max(32,K*places[S.room].scale*.64))return useNearest()
 let p=a[0];if(dist(P,p)<reach(p))return engage(p)
 target=p;route=path(places[S.room],P,p)
}
function enemy(id,x,y){E={id,x,y,angle:bearing({x,y},P),hp:id==='depth'?8:2,phase:0,cool:1.3,wind:0,stun:0,trail:[],repath:0};fx('groan')}
function enter(resuming=false){
 let i=S.room;E=null;stop();P.stride=0;P.aim=false;focus=null;ray=null;spin=0
 if(!S.seen.includes(i))S.seen.push(i)
 hud()
 if(i===6&&S.step>=6&&!S.cleared.ma)enemy('ma',4.75,4.58)
 if(i===9&&!S.cleared.pak){
 enemy('pak',2.25,6.67)
 if(!resuming)talk(['pak|Put that light out! Get away from the glass!','yan|Pak, it’s me. It’s Yan.','n|Pak bolts at every flash. Move aside when he crouches, or tap him to distract him.'])
 }
 if(i===14&&S.won&&S.yuki&&S.lea&&!S.returned){
 S.returned=true
 talk(['lea|Yan? You’ve been standing here for ten minutes. We came down to find you.','yan|I can see the stones again. I don’t think I can get out on my own.','yuki|Then we’ll do what we agreed. The service lift still runs to 401. We’ll get you to the ferry afterwards.','n|Forty minutes later. You’re back beside the lift, with two friends and just enough time to make the crossing.'])
 }
 if(i===15&&!S.won){
 enemy('depth',4.98,4.44)
 if(!resuming)talk(['yan|The cover is right there. Why won’t my hands move?','n|In the glass, a man with eight arms grips the cover from below. You look past him. There’s only a small octopus in the water.','yan|I know where I am. That’s my hand on the rail. I can move it.','n|Tap the figure to break its hold. Move clear when the arms draw back.'])
 }
 if(!resuming)save('checkpoint')
}
function travel(p){
 let warning=gate(S.room,p.dest)
 if(warning){fx('lock');return say(warning)}
 function go(){stop();mode='door';ui.innerHTML='';fx('knob');trans={from:S.room,to:p.dest,t:0}}
 if(p.dest===15&&(!S.yuki||!S.lea))return ask('Enter 424?','Once you lower the cover, the evacuation shutters will close. '+(!S.yuki?'Yuki is in 406. ':'')+(!S.lea?'Lea is in 402.':''),go)
 go()
}
function arrive(){
 let i=trans.to,r=places[i],p=doors(i).find(x=>x.dest===S.room)
 S.room=i;trans=null;P.x=p.x;P.y=p.y
 let a=p.side?r.sign*Math.PI/2:Math.PI;P.angle=a
 for(let k=0;k<6;k++){let x=P.x-sn(a)*.112,y=P.y+cs(a)*.112;if(free(r,x,y)){P.x=x;P.y=y}}
 if(!free(r,P.x,P.y)){for(let n=1;n<22;n++)for(let j=0;j<24;j++){let x=p.x+n*.1*cs(j*TAU/24),y=p.y+n*.1*sn(j*TAU/24);if(!free(r,P.x,P.y)&&free(r,x,y)){P.x=x;P.y=y}}}
 enter()
}
function fire(){
 if(!E||now<shot||mode!=='play')return
 let boss=E.id==='depth',laser=S.tool==='laser'
 P.aim=true;P.angle=bearing(P,E);route=[];target=null;shot=now+(laser?.46:.55);S.shots++;fx(laser?'laser':'tip')
 ray={x:E.x,y:E.y,z:boss?1.36:.09,life:.21,laser}
 if(boss&&E.wind>0){say('Move clear of the arms!');return}
 E.hurt=.26;E.stun=boss?.08:1.28;E.wind=0;E.hp-=laser&&!boss?2:1
 if(boss&&[6,3].includes(E.hp)){E.wind=1.12;E.mark={x:P.x,y:P.y};say('Move out of the circle.')}
 if(E.hp<=0){
 let id=E.id;S.cleared[id]=true;E=null;fx('groan')
 if(boss){S.won=true;progress(13);talk(['n|The cover slides home. The reflection breaks into strips of light. Beneath the cover No. 39 retreats, unharmed.','yan|It’s dark. I want to stay here.','n|The evacuation bell rings. For a moment you can’t remember which side of the glass you’re on.'])}
 else {say(id==='ma'?'Ma drops the spanner and takes shelter.':'Pak ducks behind the bench. The bridge is clear.');save('checkpoint')}
 }}
function combat(dt){
 if(!E)return
 let e=E,boss=e.id==='depth',d=dist(P,e),range=boss?2.15:1.18
 if(P.aim)approach(P,bearing(P,e),dt)
 e.hurt=Math.max(0,(e.hurt||0)-dt);e.cool-=dt;e.repath-=dt;e.strike=Math.max(0,(e.strike||0)-dt*3)
 if((e.stun-=dt)>0){e.bend=.51;e.stride=0;return}
 e.bend=0
 if(e.wind>0){
 e.bend=.55;e.wind-=dt;e.stride=0
 if(e.wind<=0){e.strike=1;e.cool=1.6;fx('groan')
 let hit=e.mark?dist(P,e.mark)<1.31:d<range+.28;e.mark=null;if(hit){P.hurt=.47;S.health--;S.damage++;let health=$('footer small');if(health)health.textContent='▮'.repeat(Math.max(0,S.health))+'▯'.repeat(5-S.health);if(S.health<=0){mode='lost';panel('Blackout',btn('Retry from checkpoint',()=>restore('checkpoint'),'load')+btn('Title',title,'back'))}}}
 }else if(d<=range){approach(e,bearing(e,P),dt);e.stride=0;if(e.cool<0)e.wind=boss?1.24:.71}
 else{
 if(e.repath<0){e.repath=.49;e.trail=path(places[S.room],e,P)}
 let q=e.trail[0]||P;if(dist(q,e)<.09)e.trail.shift()
 move(e,q.x-e.x,q.y-e.y,boss?.71:e.id==='pak'?2.38:1.53,dt)
 }}
function tick(dt){
 if(mode==='door'){if((trans.t+=dt)>.73)arrive();return}
 if(mode!=='play')return
 scoring(dt);S.seconds+=dt;P.hurt=Math.max(0,(P.hurt||0)-dt);if(ray&&(ray.life-=dt)<0)ray=null
 let r=places[S.room],a=r.m[0],b=r.m[1],x=(buttons.d||0)-(buttons.a||0),y=(buttons.s||0)-(buttons.w||0)
 if(drag&&drag.slid){x=drag.dx/44;y=drag.dy/44}
 let l=Math.hypot(x,y),auto=act&&now-act.start>.22
 if(act&&l>.5&&y>Math.abs(x)*1.3&&!act.turned){spin=Math.PI;act.turned=true}
 if(spin>0){let n=Math.min(spin,dt*10);P.angle+=n;spin-=n;P.aim=false;return}
 if(auto||l>.08){
 target=null;route=[];P.aim=false
 if(l>.08){let f=y/(b[0]*b[0]+b[1]*b[1]);move(P,x*a[0]-f*b[0],x*a[1]-f*b[1],auto||l>1.18?3.6:1.88,dt)}
 else move(P,-sn(P.angle),cs(P.angle),2.42,dt)
 }else if(target){
 P.aim=false
 if(dist(P,target)<reach(target)){engage(target);return}
 let q=route[0];if(!q){target=null;say('No clear path.');return}
 move(P,q.x-P.x,q.y-P.y,3.48,dt);if(dist(P,q)<.064)route.shift()
 }else P.stride*=.55
 if(P.stride>.3&&now>foot){fx([14,15,16,17].includes(S.room)?'wet':'foot');foot=now+(P.fast?.245:.34)}
 combat(dt)
}
function screen(o,z){let [x,y]=lens(places[S.room])(o.x,o.y,z);return [x*K+X,y*K+Y]}
function doorFrame(){
 let {from,to,t}=trans,wood=[0,3,5].includes(to)||from===3,lift=from+to===13&&Math.min(from,to)===6,d=clamp((t-.14)*2.1,0,1),w=Math.min(W*.4,H*.28),h=w*1.42
 ctx.fillStyle='#03070a';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2)
 for(let j of [-1,1]){ctx.save();ctx.scale(j,1);ctx.translate(lift?w*d:w*d*.95,0);ctx.scale(lift?1:1-d*.95,1)
 ctx.fillStyle=wood?'#75422a':lift?'#818890':'#'+('8a4b31 166665 576c83 935735 20637e 73534a b8ab87 839195 c1914e 428478 2c648c 698f75 994337 394857 337474 d4cec0 926a48 329a99'.split(' ')[to]);ctx.fillRect(1,-h,w,h*2)
 if(wood){for(let k=0;k<22;k++){ctx.fillStyle=k%5?'#35180521':'#210f0d88';ctx.fillRect(w*k/22,-h,2,h*2)}ctx.fillStyle='#bcd1cb';ctx.fillRect(w*.44,h*.14,w*.31,6)}
 else if(!lift){ctx.fillStyle='#112935';ctx.strokeStyle='#93a0a0';ctx.lineWidth=6;ctx.beginPath();ctx.arc(w*.5,-h*.33,w*.27,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#acbdba';ctx.fillRect(.1*w,-3,6,h*.32)}
 ctx.restore()}
 ctx.textAlign='center';ctx.font='bold 18px monospace';ctx.fillStyle='#f4dfbf';ctx.fillText(places[to].code+'   '+places[to].name,0,-h-17);ctx.restore()
}
function draw(){
 let i=S.room,r=places[i],f=lens(r),a=f(P.x,P.y,.89),b=focus?f(focus.x,focus.y,1):a
 K=Math.min(Math.max(W/820,H/770),W/476,H/470)
 if(W>H)K=Math.min(W/792,H/655)
 let co=focus||E
 if(co){b=f(co.x,co.y,1);K=Math.min(K,W/(Math.abs(a[0]-b[0])+180),H/(Math.abs(a[1]-b[1])+310))}
 if(mode==='title')K=Math.max(W/650,H/498)
 X=W/2-K*clamp((a[0]+b[0])/2,Math.min(424,W/K*.46),Math.max(424,848-W/K*.46));Y=H*(mode==='talk'?.401:.51)-K*clamp((a[1]+b[1])/2,305,459)
 if(co)X=W/2-K*(a[0]+b[0])/2;else X=clamp(X,W-848*K+12,-12);if(W>848*K)X=W/2-424*K;
 if(mode==='title'){X=W/2-424*K;Y=H/2-372*K}
 ctx.fillStyle='#060c11';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(X,Y);ctx.scale(K,K)
 if(pics[i].naturalWidth)ctx.drawImage(pics[i],0,0)
 if(i===4&&S.blind){ctx.fillStyle='#0309107c';ctx.fillRect(0,0,848,768)}
 if(i===4&&S.dark){ctx.fillStyle='#02233f80';ctx.fillRect(0,0,848,768)}
 if([9,16,17].includes(i)){ctx.strokeStyle='#c2dcee4b';ctx.lineWidth=1
 for(let n=0;n<135;n++){let x=(n*109+910-now*42%900)%900,y=(n*187+now*410)%760;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke()}}
 if(i===14||i===16){let [u,v]=f(i===14?4:5,2);ctx.fillStyle='#89c6df4a';for(let n=0;n<18;n++){ctx.beginPath();ctx.ellipse(u+sn(n*13)*52,v+cs(n*5)*19,8+n,3+n*.28,.14,0,TAU);ctx.fill()}}
 if(mode==='title'){ctx.restore();return}
 let objects=points(i),cast=objects.filter(o=>o.id).map(o=>({...o,angle:bearing(o,P),sick:['pak','saveL','saveY'].includes(o.key),bend:o.key==='pak'?.63:.04}))
 if(i===9&&S.cleared.pak)cast.push({id:'pak',x:3,y:4.7,bend:.64,shield:true,angle:1.4})
 if(i===6&&S.cleared.ma)cast.push({id:'ma',x:4.4,y:2.28,bend:.6,shield:true,angle:1})
 if(i===14&&S.won&&S.yuki&&S.lea)cast.push({id:"yuki",x:3.86,y:5.83,angle:-1.6},{id:"lea",x:4.7,y:4.85,angle:-.36})
 if(i===8&&S.yuki)cast.push({id:'yuki',x:5.78,y:3.55,angle:1.64})
 if(i===8&&S.lea)cast.push({id:'lea',x:4.45,y:5.57,angle:2.7})
 if(E?.mark){let [u,v]=f(E.mark.x,E.mark.y);ctx.beginPath();ctx.ellipse(u,v,r.scale*1.31,r.scale*.7,0,0,TAU);ctx.strokeStyle='#f69768';ctx.lineWidth=2;ctx.fillStyle='#b623224d';ctx.fill();ctx.stroke()}
 if(E)cast.push(E)
 P.laser=S.tool==='laser';cast.push(P)
 cast.sort((a,b)=>f(a.x,a.y)[2]-f(b.x,b.y)[2])
 for(let o of cast){if(o.id==='depth')o={...o,angle:o.angle-.69};o.say=mode==='talk'&&voice===o.id;figure(ctx,f,o,now)}
 if(ray){let [x,y]=f(P.x,P.y,1.28),[u,v]=f(ray.x,ray.y,ray.z);ctx.strokeStyle=ray.laser?'#ff6158':'#ffebb7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 if(E){let [x,y]=f(E.x,E.y,E.id==='depth'?3.1:2.1);ctx.fillStyle=E.wind>0?'#ff5440':'#dba391';ctx.fillRect(x-23,y,46*E.hp/(E.id==='depth'?8:2),4)}
 ctx.restore()
 hits=objects.concat(doors(i))
 if(mode==='play'){
 for(let p of objects){
 if(!p.id&&r.blocks.some(([x,y,w,h,z])=>{let [u,v,d]=f(x,y,z*.58),[j,k,l]=f(p.x,p.y,p.z);return d>l+.42&&Math.abs(j-u)<r.scale*(w*.32+h*.15)&&Math.abs(k-v)<r.scale*z*.57}))continue
 let [x,y]=screen(p,p.id?2.08:p.z)
 if(p.id||p===target||dist(p,P)<1.88||target&&p.key===target.key){
 let name=p.id?names[p.id]:p.name;ctx.font='bold 12px system-ui';ctx.textAlign='center';let w=ctx.measureText(name).width+14
 ctx.fillStyle='#071115df';ctx.fillRect(x-w/2,y-13,w,19);ctx.fillStyle='#ffdaa1';ctx.fillText(name,x,y+1)
 }else if(!cast.some(o=>{let [u,v]=screen(o,1);return Math.abs(x-u)<16&&Math.abs(y-v)<32})){
 ctx.fillStyle='#ffdaa6';ctx.beginPath();ctx.arc(x,y,3+sn(now*3)*.6,0,TAU);ctx.fill()}
 }
 if($('#tip'))$('#tip').textContent=expiry>now?toast:''
 }
 if(flash>0||P.hurt>0){ctx.fillStyle=P.hurt>0?'rgba(177,21,8,'+P.hurt*.52+')':'rgba(193,222,255,'+flash+')';ctx.fillRect(0,0,W,H)}
 if(trans)doorFrame()
}
function resize(){let dpi=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*dpi;c.height=H*dpi;ctx.setTransform(dpi,0,0,dpi,0,0)}
function loop(t){let dt=Math.min(.059,(t-frame)/1000);frame=t;now+=dt;if(['title','play','talk','door'].includes(mode)){tick(dt);draw()}requestAnimationFrame(loop)}
