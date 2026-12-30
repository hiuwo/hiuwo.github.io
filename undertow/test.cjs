const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),assert=require('assert')
const scene=createCanvas(1080,810),window={},els={},document={getElementById:id=>els[id]??={querySelectorAll:()=>[]}},requestAnimationFrame=()=>{}
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n').replace("let i=new Image;i.src=src;return i","return null")
eval('(async()=>{'+scripts+`
for(let i=0;i<7;i++)images[i]=await loadImage(stages[i][0])
function snap(i){change=0;draw();fs.writeFileSync('/tmp/run'+i+'.jpg',scene.toBuffer('image/jpeg'))}
let fails=[]
for(let r=0;r<7;r++){
 g.r=r;g.f={};play();p.x=.21;p.y=2.38;snap(r)
 let targets0=targets()
 for(let start of targets0)for(let dest of targets0){
  g.r=r;g.f={};g.foes={};g.team=[];play()
  p.x=start.x*.63;p.y=start.y>6?5.48:start.y
  if(!openAt(p.x,p.y))continue
  goal=dest
  for(let i=0;i<220&&goal;i++)advance(.023)
  if(goal)fails.push([r,start.name,dest.name,p.x,p.y])
 }
}
assert.deepEqual(fails,[]);console.log("All entrance routes clear")
function click(i=0){lock=0;select(i)}
function skip(){let i=0;while(mode=='story'&&choices.length===1&&i++<15)click()}
function go(name){let t=targets().find(t=>t.name===name);if(!t)throw Error(g.r+' '+name);goal=t;for(let i=0;i<200&&goal;i++)advance(.024);assert(!goal);skip()}
intro();skip();click();go('Research');go('Surgery');go('Jin');go('Hall');go('Optics');go('Console');click(2);click(0);click(1);skip();go('Projector');go('Mara');go('Hall');fire();go('Wet lab');fire();go('Cutters');go('Aquatics');fire();go('Tank controls');save();click(1);assert.equal(mode,'ending');load();go('Tank controls');click();skip();go('Sol');go('Wet lab');fire();go('Hall');fire();go('Lobby');go('Lift');click(1);assert.equal(mode,'ending');load();go('Tank controls');click();skip();go('Sol');go('Wet lab');fire();go('Hall');fire();go('Surgery');go('Jin');go('Hall');fire();go('Wet lab');fire();go('Neural');go('Recording chair');click(1);skip();assert(g.f.cured);go('Wet lab');go('Hall');go('Lobby');go('Lift');click(1);assert.equal(mode,'ending');console.log(g.team,mode)
})()`)
