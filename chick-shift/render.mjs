// Canvas art: original faceted, toy-like scenery and characters.
// Everything is drawn at a logical 430×760 resolution, then scaled for display.
import {BELT,BASKETS,chickX} from './logic.mjs';
const TAU=Math.PI*2;
function poly(ctx,points,fill,stroke=null,width=1){
  ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function rect(ctx,x,y,w,h,fill,r=0,stroke=null){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function ellipse(ctx,x,y,rx,ry,fill,angle=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fillStyle=fill;ctx.fill();}
function line(ctx,x1,y1,x2,y2,color,w=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
function text(ctx,t,x,y,size,color,align='center',weight=800){ctx.font=weight+' '+size+'px Trebuchet MS, system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(t,x,y);}

function drawSexSymbol(ctx,sex,x,y,size,color){
  ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/24,size/24);
  ctx.strokeStyle=color;ctx.lineWidth=2.8;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  if(sex==='female'){
    ctx.arc(12,7.2,5.45,0,TAU);
    ctx.moveTo(12,12.65);ctx.lineTo(12,22);
    ctx.moveTo(8,17.5);ctx.lineTo(16,17.5);
  }else{
    ctx.arc(7.2,16.8,5.45,0,TAU);
    ctx.moveTo(11.05,12.95);ctx.lineTo(21.4,2.6);
    ctx.moveTo(14.7,2.6);ctx.lineTo(21.4,2.6);ctx.lineTo(21.4,9.3);
  }
  ctx.stroke();ctx.restore();
}
function shadow(ctx,x,y,rx,ry,alpha=.18){ellipse(ctx,x,y,rx,ry,'rgba(40,48,31,'+alpha+')');}
function screw(ctx,x,y,r=2.5){ellipse(ctx,x,y,r,r,'#677a66');line(ctx,x-r*.65,y+r*.27,x+r*.65,y-r*.27,'#bac7ad',.8);}
function crate(ctx,x,y,w,h,base='#b7a37d'){
  shadow(ctx,x+w*.55,y+h+6,w*.52,8,.17);
  poly(ctx,[[x,y+6],[x+w-7,y+6],[x+w,y+h],[x+6,y+h]],base);
  poly(ctx,[[x+6,y+h],[x+w,y+h],[x+w,y+h-9],[x+7,y+h-9]],'#927e5b');
  poly(ctx,[[x,y+6],[x+10,y],[x+w-10,y],[x+w-7,y+6]],'#e3d3a6');
  rect(ctx,x+12,y+8,w-24,h-23,'#927e5b',2);
  for(let i=0;i<3;i++)line(ctx,x+14,y+10+i*7,x+w-14,y+10+i*7,'#aa946e',2);
}
function plant(ctx,x,y,scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  shadow(ctx,0,11,18,6,.16);
  poly(ctx,[[-13,-6],[13,-6],[10,12],[-10,12]],'#b57c52');
  poly(ctx,[[-13,-6],[1,-6],[0,12],[-10,12]],'#cc9461');
  ellipse(ctx,0,-6,13,4,'#815a42');
  line(ctx,0,-10,0,-34,'#426b45',2);
  poly(ctx,[[0,-13],[-17,-22],[-16,-30],[-6,-27]],'#78a065');
  poly(ctx,[[0,-17],[14,-28],[19,-26],[10,-17]],'#527e4e');
  poly(ctx,[[0,-26],[-6,-38],[0,-42],[6,-34]],'#91b576');
  ctx.restore();
}
function bolt(ctx,x,y){ellipse(ctx,x,y,4,3,'#52685b');line(ctx,x-2,y,x+2,y,'#98a58e',1);}
function environment(ctx){
  const grad=ctx.createLinearGradient(0,0,430,760);grad.addColorStop(0,'#d2dcc1');grad.addColorStop(.5,'#f1e6c5');grad.addColorStop(1,'#d4cca8');ctx.fillStyle=grad;ctx.fillRect(0,0,430,760);
  // Perspective floor tiles, warm sunlight, and skirting.
  for(let y=104,i=0;y<760;y+=46+(y-104)*.045,i++){
    line(ctx,0,y,430,y,'#b3b59555',1);
    for(let j=-4;j<=4;j++){const step=46+(y-100)*.085;const next=step+4;line(ctx,215+(j+i%2*.5)*step,y,215+(j+i%2*.5)*next,Math.min(760,y+46+(y-104)*.045),'#b3b59545',1);}
  }
  poly(ctx,[[0,155],[155,108],[430,253],[430,331],[0,192]],'#fff9d82e');
  poly(ctx,[[0,330],[0,384],[430,570],[430,532]],'#fff9d828');
  rect(ctx,0,86,430,15,'#aabda2');rect(ctx,0,86,430,5,'#d1dfc0');
  // Side details of the small sorting workroom.
  crate(ctx,15,152,63,54);crate(ctx,26,138,56,41,'#b9aa83');
  crate(ctx,357,174,55,46,'#af9d76');
  plant(ctx,388,141,.9);
  plant(ctx,38,508,1.06);plant(ctx,391,515,.84);
  // Floor safety strips.
  for(let y=238;y<539;y+=18){
    poly(ctx,[[82-(y-238)*.035,y],[90-(y-238)*.035,y],[83-(y-238)*.035,y+9],[76-(y-238)*.035,y+9]],'#c3a7655e');
    poly(ctx,[[340+(y-238)*.035,y],[348+(y-238)*.035,y],[355+(y-238)*.035,y+9],[347+(y-238)*.035,y+9]],'#c3a7655e');
  }
  // Little equipment box on the right.
  shadow(ctx,374,383,27,7);
  poly(ctx,[[349,313],[390,313],[398,371],[351,371]],'#a9b7a2');
  poly(ctx,[[349,313],[358,304],[395,304],[390,313]],'#d5e1c5');
  poly(ctx,[[390,313],[395,304],[402,362],[398,371]],'#798d7b');
  rect(ctx,355,323,32,23,'#475d53',3);rect(ctx,359,327,24,14,'#b8caaa',2);
  text(ctx,'ON',371,334,9,'#415a43');
  ellipse(ctx,365,356,4,4,'#c68b57');ellipse(ctx,378,356,4,4,'#6c9967');
  // Small bucket and feed sack, top-left.
  shadow(ctx,32,272,22,6);
  poly(ctx,[[20,236],[43,235],[47,269],[16,269]],'#c6b48e');
  poly(ctx,[[20,236],[28,234],[30,269],[16,269]],'#b6a37f');
  poly(ctx,[[20,236],[43,235],[39,242],[21,242]],'#e2d4a9');
  line(ctx,20,238,42,237,'#987e5c',1.5);
  text(ctx,'FEED',32,255,8,'#89734d');
}
function conveyor(ctx,offset,active){
  const top=132,bottom=BELT.bottom,tl=145,tr=285,bl=115,br=315;
  // Cast shadow, chassis sides and legs.
  poly(ctx,[[tl+7,top+9],[tr+14,top+12],[br+21,bottom+16],[bl+15,bottom+16]],'#6a75532c');
  for(const [x,y] of [[146,191],[274,191],[123,552],[298,552]]){
    poly(ctx,[[x,y],[x+13,y],[x+11,y+27],[x-2,y+28]],'#627b6c');
    poly(ctx,[[x+11,y],[x+16,y+2],[x+14,y+28],[x+11,y+27]],'#465e52');
  }
  poly(ctx,[[tl,top],[tr,top],[br,bottom],[bl,bottom]],'#36564c');
  poly(ctx,[[tl,top],[bl,bottom],[bl-2,bottom+10],[tl-2,top+10]],'#6b8d7b');
  poly(ctx,[[tr,top],[br,bottom],[br+1,bottom+10],[tr+2,top+9]],'#466658');
  poly(ctx,[[bl,bottom],[br,bottom],[br,bottom+11],[bl,bottom+11]],'#688775');
  // Clip the moving rubber slats to the belt face.
  ctx.save();
  const left=y=>156-(y-top)*.066;
  const right=y=>274+(y-top)*.066;
  ctx.beginPath();ctx.moveTo(156,top);ctx.lineTo(274,top);ctx.lineTo(304,bottom);ctx.lineTo(126,bottom);ctx.closePath();ctx.clip();
  let g=ctx.createLinearGradient(126,0,304,0);g.addColorStop(0,'#4b625c');g.addColorStop(.5,'#697c71');g.addColorStop(1,'#465e55');ctx.fillStyle=g;ctx.fillRect(100,top,230,bottom-top);
  for(let y=top-30+(offset%25);y<bottom+25;y+=25){
    const l=left(y),r=right(y);
    poly(ctx,[[l,y],[r,y],[r+1,y+20],[l-1,y+20]],'#778a7b');
    line(ctx,l,y+1,r,y+1,'#a0ad92',1.5);
    line(ctx,l,y+21,r,y+21,'#384e45',3);
    line(ctx,l+4,y+6,r-4,y+6,'#899b85',.7);
  }
  // Timing stripe and direction arrows in muted rubber.
  for(let y=top+22+(offset%100);y<bottom;y+=100){
    poly(ctx,[[209,y],[221,y],[221,y+8],[227,y+8],[215,y+20],[203,y+8],[209,y+8]],'#c1ce9b2e');
  }
  ctx.restore();
  // Rails and bolt heads.
  poly(ctx,[[141,top],[156,top],[126,bottom],[111,bottom]],'#adbfaa');
  poly(ctx,[[141,top],[147,top],[117,bottom],[111,bottom]],'#dce3c7');
  poly(ctx,[[274,top],[289,top],[319,bottom],[304,bottom]],'#9eb39f');
  poly(ctx,[[280,top],[289,top],[319,bottom],[311,bottom]],'#728d7e');
  for(let y=171;y<bottom-10;y+=70){screw(ctx,149-(y-top)*.066,y,2.6);screw(ctx,281+(y-top)*.066,y,2.6);}
  // Loading machine with dark opening, dimensional cap and warning bands.
  poly(ctx,[[143,101],[287,101],[298,140],[132,140]],'#708d78');
  poly(ctx,[[143,101],[151,94],[279,94],[287,101]],'#d6e0c2');
  poly(ctx,[[132,140],[298,140],[298,151],[132,151]],'#48685a');
  rect(ctx,165,112,100,29,'#293e35',5);
  poly(ctx,[[165,112],[265,112],[257,119],[173,119]],'#8fa58c');
  rect(ctx,186,96,58,14,'#ecdfb6',3);
  text(ctx,'HATCHERY',215,103,8,'#4b654c', 'center', 1000);
  ellipse(ctx,150,121,3.3,3.3,active?'#a7df83':'#9ba38f');
  bolt(ctx,279,121);
  // Bottom roller and end warning.
  poly(ctx,[[121,bottom-8],[309,bottom-8],[315,bottom],[115,bottom]],'#c2cba7');
  rect(ctx,134,bottom-8,162,6,'#b79a57',2);
  for(let x=137;x<295;x+=15)poly(ctx,[[x,bottom-8],[x+6,bottom-8],[x+2,bottom-2],[x-4,bottom-2]],'#526750');
}
// Faceted egg-shaped chick. Every chick is a consistent original model.
export function drawChick(ctx,x,y,s,c,clock,lift=false,small=false){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const healthy=c.healthy!==false;
  const wobble=clock*(lift?11:7)+c.phase;
  const jump=small?0:Math.sin(wobble*1.08)*(lift?2.0:1.25);
  // Each chick shifts weight from foot to foot; a held chick squirms a bit more.
  const sway=small?0:Math.sin(wobble)*(lift?2.4:1.5);
  const tilt=small?0:Math.sin(wobble)*(lift?.09:.052);
  const age=c.revealAge||0;
  const flutter=c.inspected ? 1-Math.pow(1-Math.min(1,age/.36),3) : 0;
  const burst=c.inspected?Math.max(0,1-age/.72):0;
  if(!small)shadow(ctx,0,6,18+(lift?5:0),5.5,lift?.12:.24);
  ctx.translate(sway,-(lift?20:0)+jump);ctx.rotate(tilt);
  const body=healthy?['#fbc94f','#e9a93c','#ffde66','#f1b548','#d59431']:['#dacb83','#b6ac6b','#e9df9c','#cec082','#a99a61'];
  // Feet, tail and angular body.
  poly(ctx,[[-8,0],[-13,4],[-8,6],[-2,3],[-2,-2]],'#c6813b');
  poly(ctx,[[6,0],[12,4],[8,6],[2,3],[2,-2]],'#dc9946');
  poly(ctx,[[-13,-15],[-23,-17],[-19,-8],[-10,-5]],body[1]);
  poly(ctx,[[-18,-19],[-10,-28],[4,-30],[16,-22],[20,-9],[12,1],[-3,4],[-15,-3],[-19,-11]],body[0]);
  poly(ctx,[[-18,-19],[-10,-28],[4,-30],[2,-16],[-9,-12]],body[2]);
  poly(ctx,[[4,-30],[16,-22],[20,-9],[10,-11],[2,-16]],body[3]);
  poly(ctx,[[20,-9],[12,1],[-3,4],[0,-6],[10,-11]],body[1]);
  poly(ctx,[[-18,-19],[-9,-12],[0,-6],[-3,4],[-15,-3],[-19,-11]],body[3]);
  // Tiny wing flutter, with a stronger movement when the chick is lifted or blown.
  const wingSwing=small?0:Math.sin(wobble*1.3)*(lift?.16:.045);
  ctx.save();ctx.translate(-13,-13);ctx.rotate(wingSwing+burst*.44);
  poly(ctx,[[-2,-1],[6,-2],[10,5],[5,13],[-2,8],[-5,4]],body[1]);
  poly(ctx,[[-2,-1],[6,-2],[5,5],[-2,8],[-5,4]],body[2]);ctx.restore();
  ctx.save();ctx.translate(15,-13);ctx.rotate(-wingSwing-burst*.44);
  poly(ctx,[[0,-1],[5,1],[4,8],[-3,12],[-5,6]],body[1]);ctx.restore();

  // A family-friendly sex emblem lives beneath two little feather tufts.
  // The blow pushes the tufts apart; only a stylised symbol is exposed.
  if(c.inspected&&!small){
    const reveal=Math.min(1,age/.26);
    ctx.save();ctx.globalAlpha=reveal;const colour=c.sex==='female'?'#c6688b':'#4b82a4';
    ellipse(ctx,0,-5,7.6,7.4,'#fff5d7');ellipse(ctx,0,-5,6.3,6.2,colour);
    drawSexSymbol(ctx,c.sex,0,-5.1,10.6,'#fff9e8');
    ctx.restore();
  }
  // Individual feather panels move outwards and fold back against the belly.
  if(!small){
    const spacing=flutter*9;
    ctx.save();ctx.translate(-spacing,-4+flutter*2);ctx.rotate(-flutter*.32);
    poly(ctx,[[-12,-7],[-4,-8],[2,-5],[1,1],[-3,5],[-8,4],[-12,-1]],body[2]);
    poly(ctx,[[-12,-7],[-4,-8],[2,-5],[-3,-1],[-11,-1]],body[0]);
    poly(ctx,[[-11,-1],[-3,-1],[1,1],[-3,5],[-8,4]],body[3]);ctx.restore();
    ctx.save();ctx.translate(spacing,-4+flutter*2);ctx.rotate(flutter*.32);
    poly(ctx,[[12,-7],[4,-8],[-2,-5],[-1,1],[3,5],[8,4],[12,-1]],body[2]);
    poly(ctx,[[12,-7],[4,-8],[-2,-5],[3,-1],[11,-1]],body[0]);
    poly(ctx,[[11,-1],[3,-1],[-1,1],[3,5],[8,4]],body[3]);ctx.restore();
  }
  // Head is taller than a body, with cheeks and polygon highlights.
  const hy=healthy?-29:-25;
  ctx.save();ctx.translate(healthy?0:2,hy);if(!healthy)ctx.rotate(.14);
  poly(ctx,[[-16,-3],[-12,-15],[-2,-20],[10,-16],[17,-8],[18,4],[11,12],[-2,14],[-13,9]],body[0]);
  poly(ctx,[[-16,-3],[-12,-15],[-2,-20],[1,-5],[-7,3]],body[2]);
  poly(ctx,[[-2,-20],[10,-16],[17,-8],[8,-4],[1,-5]],'#f8d56b');
  poly(ctx,[[17,-8],[18,4],[11,12],[6,5],[8,-4]],body[3]);
  poly(ctx,[[-13,9],[-7,3],[6,5],[11,12],[-2,14]],body[1]);
  poly(ctx,[[-4,-17],[-6,-25],[-1,-24],[3,-19],[7,-25],[10,-20],[9,-16]],body[2]);
  // Cheek facets and beak.
  ellipse(ctx,-10,4,3.8,2.4,healthy?'#eca15a':'#c3a474');
  ellipse(ctx,10,4,3.5,2.3,healthy?'#eda05b':'#c3a474');
  const blink=!small && (Math.sin(clock*.83+c.phase*3)>.989);
  if(blink||!healthy){line(ctx,-8,-2,-3,-1,'#54462e',1.8);line(ctx,5,-1,10,-2,'#54462e',1.8);}
  else{ellipse(ctx,-5.7,-2.8,2.8,3.6,'#3d392a');ellipse(ctx,7.0,-2.6,2.7,3.5,'#3d392a');ellipse(ctx,-6.3,-3.8,.9,1.1,'#fff8d8');ellipse(ctx,6.4,-3.7,.9,1.1,'#fff8d8');}
  poly(ctx,[[-4,1],[5,1],[2,7],[-1,8]],'#c6782f');
  poly(ctx,[[-4,1],[1,-1],[5,1],[1,4]],'#f3a84a');
  ctx.restore();
  if(!small&&burst>0){
    ctx.save();ctx.globalAlpha=burst*.75;
    ctx.lineWidth=1.4;ctx.lineCap='round';ctx.strokeStyle='#fffbe8';
    for(let j=0;j<3;j++){
      const bend=1-burst, dx=9*bend;
      ctx.beginPath();ctx.moveTo(-15-j*4-dx,-10+j*6);
      ctx.quadraticCurveTo(-24-j*4-dx,-13+j*6,-32-j*4-dx,-9+j*6);ctx.stroke();
      ctx.beginPath();ctx.moveTo(15+j*4+dx,-10+j*6);
      ctx.quadraticCurveTo(24+j*4+dx,-13+j*6,32+j*4+dx,-9+j*6);ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
function basket(ctx,b,count,hover,animation,clock){
  const x=b.x,y=b.y,w=b.w,h=b.h,keep=b.id==='keep';
  const wood=keep?['#719e76','#92bd87','#537b5b','#bed29b']:['#b48d70','#d2b18f','#86644f','#e3c5a0'];
  const lift=animation?Math.sin(Math.min(1,animation/.65)*Math.PI)*-10:0;
  ctx.save();ctx.translate(0,lift);
  if(hover){rect(ctx,x-4,y-5,w+8,h+9,'#fff3bf77',15,'#fff9d6');}
  shadow(ctx,x+w/2,y+h-3,w*.47,10,.24);
  poly(ctx,[[x+5,y+30],[x+w-5,y+30],[x+w-12,y+h-8],[x+12,y+h-8]],wood[0]);
  poly(ctx,[[x+5,y+30],[x+19,y+39],[x+25,y+h-8],[x+12,y+h-8]],wood[2]);
  poly(ctx,[[x+w-5,y+30],[x+w-12,y+h-8],[x+w-22,y+h-8],[x+w-19,y+39]],wood[2]);
  poly(ctx,[[x+3,y+27],[x+17,y+6],[x+w-17,y+6],[x+w-3,y+27],[x+w-16,y+61],[x+16,y+61]],wood[1]);
  poly(ctx,[[x+17,y+12],[x+w-17,y+12],[x+w-11,y+29],[x+w-23,y+55],[x+23,y+55],[x+11,y+29]],'#4f5b43');
  poly(ctx,[[x+23,y+45],[x+w-23,y+45],[x+w-23,y+55],[x+23,y+55]],'#8b805f');
  // Each contained chick appears at a consistent place; later ones overlap.
  const n=Math.min(count,10);
  ctx.save();ctx.beginPath();ctx.moveTo(x+17,y+10);ctx.lineTo(x+w-17,y+10);ctx.lineTo(x+w-11,y+28);ctx.lineTo(x+w-23,y+57);ctx.lineTo(x+23,y+57);ctx.lineTo(x+11,y+29);ctx.closePath();ctx.clip();
  for(let i=0;i<n;i++){
    const row=Math.floor(i/5),col=i%5;drawChick(ctx,x+30+col*32+(row?4:0),y+34+row*21,.57,{healthy:true,phase:i},clock,false,true);
  }
  ctx.restore();
  poly(ctx,[[x+16,y+55],[x+w-16,y+55],[x+w-12,y+h-8],[x+12,y+h-8]],wood[0]);
  poly(ctx,[[x+12,y+h-17],[x+w-12,y+h-17],[x+w-12,y+h-8],[x+12,y+h-8]],wood[2]);
  line(ctx,x+14,y+63,x+w-14,y+63,wood[3],3);
  for(let j=1;j<7;j++){let xx=x+21+j*(w-42)/7;line(ctx,xx,y+67,xx+1,y+h-19,wood[2]+'66',1);}
  rect(ctx,x+23,y+69,w-46,42,'#f9edcc',7,'#a28c64');
  text(ctx,keep?'KEEP':'GRADUATION',x+w/2,y+81,keep?15:13,'#485a40','center',1000);
  text(ctx,count+' / 10',x+w/2,y+98,11,'#786e51','center',900);
  ctx.restore();
}
export class Renderer{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.offset=0;this.clock=0;this.particles=[];this.basketAnimations={};this.flash=0;}
  emit(event){
    if(event.type==='correct'){
      for(let i=0;i<7;i++){this.particles.push({x:event.x,y:event.y-12,vx:(Math.random()-.5)*95,vy:-45-Math.random()*55,life:.65,age:0,color:['#ffe17c','#fff6d6','#b4dd99'][i%3]});}
    }
    if(event.type==='inspect'){
      const c=event.chick, originX=c.dragX, originY=c.dragY-29;
      for(let i=0;i<8;i++){
        const direction=i<4?-1:1;
        this.particles.push({kind:'feather',x:originX+direction*8,y:originY,
          vx:direction*(32+Math.random()*65),vy:-25-Math.random()*60,
          life:.68+Math.random()*.28,age:0,color:['#fff1b0','#ffdc6d','#e8b54d'][i%3],
          angle:Math.random()*Math.PI,spin:direction*(3+Math.random()*4)});
      }
    }
    if(event.type==='level')this.basketAnimations[event.target]=.65;
    if(event.type==='mistake')this.flash=.25;
  }
  draw(game,dt,hover,pointerMode){
    const ctx=this.ctx;ctx.setTransform(this.canvas.width/430,0,0,this.canvas.height/760,0,0);
    this.clock+=dt;if(game.status==='running')this.offset+=game.speed*dt;
    environment(ctx);conveyor(ctx,this.offset,game.status==='running');
    // Draw by vertical depth: farther birds first.
    const chicks=game.chicks.filter(c=>c!==game.held).sort((a,b)=>a.y-b.y);
    for(const c of chicks){
      const x=chickX(c),s=.75+(c.y-BELT.top)*.0008;
      drawChick(ctx,x,c.y,s,c,this.clock);
      if(c.inspected&&c.revealAge>.25){rect(ctx,x-10,c.y-53*s,20,16,'#f8efd3',5,'#9ba989');if(c.healthy)drawSexSymbol(ctx,c.sex,x,c.y-53*s+8,11.5,c.sex==='female'?'#a55c78':'#527d92');else text(ctx,'!',x,c.y-53*s+8,13,'#a16b39');}
    }
    for(const b of BASKETS){const anim=this.basketAnimations[b.id]||0;if(game.status==='running')this.basketAnimations[b.id]=Math.max(0,anim-dt);basket(ctx,b,game.baskets[b.id],hover===b.id,anim,this.clock);}
    if(game.held){const c=game.held;const s=1.25;drawChick(ctx,c.dragX,c.dragY,s,c,this.clock,true);if(!c.inspected&&pointerMode==='hold'){
      ctx.lineCap='round';ctx.lineWidth=3;ctx.strokeStyle='#ebf2c9';ctx.beginPath();ctx.arc(c.dragX,c.dragY-25,30,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,c.heldTime/.58));ctx.stroke();
    }}
    this.particles=this.particles.filter(p=>p.age<p.life);
    for(const p of this.particles){
      p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.kind==='feather'?52:135)*dt;
      ctx.globalAlpha=Math.max(0,1-p.age/p.life);
      if(p.kind==='feather'){
        p.angle+=p.spin*dt;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
        poly(ctx,[[-2,-6],[2,-7],[5,-2],[2,5],[-2,8],[-4,2]],p.color);
        line(ctx,-2,6,1,-5,'#fff6cf',.8);ctx.restore();
      }else poly(ctx,[[p.x,p.y-4],[p.x+4,p.y],[p.x,p.y+4],[p.x-4,p.y]],p.color);
      ctx.globalAlpha=1;
    }
    if(this.flash>0){this.flash=Math.max(0,this.flash-dt);ctx.strokeStyle='rgba(188,77,61,'+(this.flash*2)+')';ctx.lineWidth=15;ctx.strokeRect(0,0,430,760);}
  }
}
