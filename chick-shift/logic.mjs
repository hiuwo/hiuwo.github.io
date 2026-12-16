// Chick Shift: pure game rules, independent of graphics, sound and input.
export const WIDTH = 430;
export const HEIGHT = 760;
export const BELT = { top: 140, bottom: 566, centre: 215, halfWidth: y => 55 + (y-140)*0.057 };
export const BASKETS = [
  { id:'keep', x:16, y:611, w:190, h:131 },
  { id:'graduate', x:224, y:611, w:190, h:131 }
];
export const basketAt = (x,y) => BASKETS.find(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h)?.id;
export const onBelt = (x,y) => y>=BELT.top && y<=BELT.bottom-10 && Math.abs(x-BELT.centre)<=BELT.halfWidth(y);
export const chickX = c => BELT.centre + c.lane*BELT.halfWidth(c.y);
export const destination = c => c.sex==='female' && c.healthy ? 'keep' : 'graduate';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class Game {
  constructor(random=Math.random){this.random=random;this.reset();}
  reset(){
    this.score=0; this.level=1; this.hearts=3; this.mistakes=0; this.baskets={keep:0,graduate:0};
    this.totals={keep:0,graduate:0}; this.correctStreak=0; this.chicks=[];this.held=null;
    this.elapsed=0;this.spawnClock=2.2;this.nextId=1;this.status='ready';this.events=[];
  }
  start(){
    this.reset();this.status='running';
    this.spawn(205);this.spawn(305);this.spawn(405);
  }
  get speed(){return Math.min(143, 32*Math.pow(1.16,this.level-1));}
  get spawnInterval(){return Math.max(.54,2.2/Math.pow(1.13,this.level-1));}
  spawn(y=BELT.top){
    const c={id:this.nextId++,sex:this.random()<.5?'female':'male',healthy:this.random()>.17,
      lane:(this.random()-.5)*1.18,y,inspected:false,revealAge:0,phase:this.random()*Math.PI*2};
    this.chicks.push(c);return c;
  }
  emit(type,detail={}){this.events.push({type,...detail});}
  takeEvents(){return this.events.splice(0);}
  advance(dt){
    if(this.status!=='running')return;
    dt=clamp(dt,0,.1);this.elapsed+=dt;
    for(const c of [...this.chicks]){
      if(c.inspected)c.revealAge+=dt;
      if(this.held===c)continue;
      c.y+=this.speed*dt;
      if(c.y>BELT.bottom){this.remove(c);this.mistake('Missed a chick');if(this.status!=='running')return;}
    }
    this.spawnClock-=dt;
    if(this.spawnClock<=0){
      this.spawn();this.spawnClock+=this.spawnInterval;
    }
  }
  pickup(c,x,y){
    if(this.status!=='running'||this.held||!this.chicks.includes(c))return false;
    this.held=c;c.dragX=x;c.dragY=y;c.heldTime=0;this.emit('pickup');return true;
  }
  move(x,y){if(this.held){this.held.dragX=x;this.held.dragY=y;}}
  inspect(){
    if(this.status!=='running'||!this.held||this.held.inspected)return false;
    this.held.inspected=true;this.held.revealAge=0;this.emit('inspect',{chick:this.held});return true;
  }
  release(x,y){
    const c=this.held;if(!c)return false;
    this.held=null;
    if(this.status!=='running')return false;
    const target=basketAt(x,y);
    if(target){
      const correct=destination(c)===target;
      this.remove(c);this.baskets[target]++;this.totals[target]++;
      if(correct){this.score++;this.correctStreak++;this.emit('correct',{target,x,y});}
      else{this.mistake(c.healthy?(c.sex==='male'?'Male chick belongs in Graduation':'Healthy female belongs in Keep'):'Unwell chick belongs in Graduation');}
      if(this.baskets[target]===10){
        this.baskets[target]=0;
        if(this.status==='running'){this.level++;this.emit('level',{target,level:this.level});}
      }
      return true;
    }
    if(onBelt(x,y)){c.y=clamp(y,BELT.top+8,BELT.bottom-10);c.lane=clamp((x-BELT.centre)/BELT.halfWidth(c.y),-.8,.8);}
    this.emit('putdown');return false;
  }
  cancel(){if(this.held){this.held=null;this.emit('putdown');}}
  remove(c){const i=this.chicks.indexOf(c);if(i!==-1)this.chicks.splice(i,1);}
  mistake(reason){
    this.correctStreak=0;this.mistakes++;this.hearts=Math.max(0,3-this.mistakes);
    this.emit('mistake',{reason,lastChance:this.mistakes===3});
    if(this.mistakes>=4)this.end('Too many mistakes');
  }
  pause(){if(this.status==='running'){this.cancel();this.status='paused';}}
  resume(){if(this.status==='paused')this.status='running';}
  end(reason='Shift ended'){if(this.status==='over')return;this.cancel();this.status='over';this.emit('over',{reason});}
}
