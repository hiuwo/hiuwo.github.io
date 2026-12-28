const files={
 notes:'Kit Lau  /  Week 17\nI used to reward 39 for opening the right hatch. Now she opens it while I’m still deciding which side to light. Tomorrow we try it with the screen between us.',
 sign:'East wing    401 · 402 · 450\nSouth wing    403 · 422 · Lifts · WC\nThrough 422    423 · 424 · 413',
 blood:'The footprints end in the middle of a tile. There’s nothing on my shoe after I step through them.',
 call:'Storm shutters engaged. The animal wing has priority power. Release the circuit at the tank console in 413 to call the lift.',
 wiring:'401  /  Overhead camera\nCamera A is one count lower than camera B. A reads 11 whenever B reads 12. Use B for the trial log.',
 letter:'Recovery vessel Tern  /  03 April\nSpecimen 39 came up on the camera sled from 2,800 metres. Only two earlier sightings of this deep-sea species. Both on unmanned dives.',
 chart:'Neuropixels  /  Volunteer K. Lau\nDay 0 was recorded before the Tern docked. Keep it separate from the paired sessions. We may need a clean reference for the opto-BCI. — Mei',
 balance:'Mei’s chalk marks\nThe shutter drops every time the centrifuge trips. The release accepts the missing reading in the test series.',
 poseNote:'The instructor moves the teaching skeleton. Everyone copies it. Even the figures outside 424. Lean left, then lower to the intact brake rail. The rail on the right has sheared away.',
 consent:'Teaching collection\nEach table carries the name a donor chose to be remembered by. I read them all. For a minute I can hear nothing but the rain.',
 tag:'Under the tag the wrist is quite still. The figures by the door have no tags. They never had bodies.',
 mirror:'I count my fingers twice. Five on each hand. Why does that seem like too few?',
 call2:'Last crossing at 23.40. The shuttle will meet passengers beyond the car park. G03 has the boarding list.',
 phone:'A recording repeats. “Collect the manifest in G03. Scan the strip in Security to open the storm shutters. Passengers must leave together.”',
 directory:'G03    Print archive\nG04    Security office\nBlue doors    Atrium and footbridge',
 film:'The ink has bled through the passenger list. My name is still legible. I run a finger over the letters.',
 report:'The road down the hill has gone. The launch will take the night shift home across the channel.',
 honour:'For the men and women who gave their bodies to teach us.',
 parking:'Last shuttle to the pier. The driver has kept the engine running.',
 link:'Dive 39  /  Camera 2\nShe wrapped an arm round the lens. On deck the pilot drew the seabed behind the camera, down to the broken cable. He’d never seen that side.',
 relay:'The tank is running on its own battery. The water is clear. She’s watching my hands.',
 blind:'The water is right. I can still taste it through the glass.'
}
let film=null
function cut(lines,done=closePanel){
 closePanel();clearInput();film={lines,i:0,t:0,done};p.moving=false
}
function advance(skip=false){
 if(!film)return
 if(!skip&&++film.i<film.lines.length){film.t=0;return}
 let f=film;film=null;f.done()
}
function skip(){menu('Skip this scene?','',['Keep watching','Skip scene'].map((s,i)=>[s,()=>{closePanel();if(i)advance(true)}]),closePanel)}
function start(){
 clearInput();fade=cool=hurt=captionTime=0;wave=null;mode='play';rev=0
 p={x:-1.77,y:3.27,a:PI,hp:100,walk:0,sit:1,lean:.58}
 g={p,room:6,tool:0,tips:18,cells:7,med:2,files:[],taken:{},vis:[6],kills:0,sec:0,used:0,en:links.map(()=>[])}
 for(let [r,x,y,t] of [[3,0,3],[4,-3,2.7],[5,2,-2,1],[9,.35,1],[11,-.31,2.7,1],[1,.5,1],[2,2,-2],[16,-1,1],[18,0,-2,1]])g.en[r].push(enemy(x,y,t))
 stormIn=51+random()*28;setKit()
 cut([['450   /   22.58','I wake up with my cheek stuck to the meeting table. The projector is still running.','wake'],
 ['Kit','Seventeen weeks of late shifts. An octopus, two hatches and a little square of light. I can do the experiment in my sleep.','sea'],
 ['Kit','I remember coming here to compare our last trial. On the one-second replay we moved together. Then the storm hit.','kit'],
 ['Night service','“Landslip on the access road. Last ferry home at 23.40. The lift is on emergency power.”','wake'],
 ['Kit','The animal wing has the power. I need to get back to the tank. The projector has frozen on a message.','wake'],
 ['450   /   Access suspended','Trial mismatch. Bring the camera frame from 401 and the hand record from 402 here for review.','wake']],()=>{
  p.y=2.42;p.sit=0;delete p.lean;settle();save()
 })
}
function encounter(){
 if(g.room===3&&!g.first){
  g.first=true;cue('groan')
  cut([['East corridor','A man in a lab coat lurches out of the dark. He stops when I stop.','room'],['Kit','That’s my torn sleeve.','kit'],['Kit','The red dot from my strobe passes right through him. The last time I saw that shape was in the afterimage of the tank light.','room']])
 }
 if(g.room===7&&!g.down&&!g.boss){
  g.boss=true;g.cells+=8;g.tool=2;g.en[7]=[enemy(0,1.65,2)];save()
  cut([['413   /   Tank camera','No. 39 is still in the tank. The camera shows me standing alone.','sea'],
   ['Kit','Then who’s between me and the switch?','monster'],
   ['The double','You used to put your hand into the water. It was so easy to reach back. Just a thought at first.','monster'],
   ['Kit','My face. Her arms. This is how she sees us.','kit'],
   ['The double','I’ve spent seventeen weeks learning how to walk you to the sea. Soon I won’t need you at all.','monster']])
 }
}
function afterFight(){
 g.key=true;g.clean=!!(g.mei&&g.bo&&g.baseline);g.en.forEach(a=>a.splice(0));clearInput()
 let a=[['Kit','The last arm comes apart. Behind it the real animal blinks, unharmed. I switch the tank to battery. The lift bell rings. The service passage to 422 unlocks.','sea'],
 ['Kit','The figure’s gone. But I can still feel her inside my head, trying to make my hand press the button again.','kit']]
 if(g.clean)a.push(['422   /   Service passage','I follow the cable back to the optical chair. Bo locks the headrest. Mei slides my drive into the reader.','rig'],['Mei','I’ve got your Neuropixels recording from before she arrived. Bo, can you put it up beside the live trace?','rig'],
 ['Bo','It’s on the opto-BCI. Two sets of spikes. Every time you reach, hers gets there first.','rig'],
 ['Mei','We’ll use your old pattern to retrain the ensemble. Wait until you want to move. Take as long as you like.','train'],
 ['Kit','Four minutes pass. I keep my hand still. Then, for no reason at all, I scratch my nose.','train'],
 ['Bo','Only your pattern this time. Again. Good. There’s no trace of her left.','rig'],
 ['Kit','I go back through the passage to check the tank. For the first time in weeks I have no idea what she wants.','sea'])
 else a.push(['Kit',!g.baseline?'I check the drive. My clean recording is still on the lab server. The storm has taken it offline.':!g.bo?'I have my old recording, but Bo is the only one who can run the optical rig.':'Without Mei I can’t separate my spikes from hers. The lift bell rings again.','kit'],['Kit','My hand falls quiet. I tell myself it’s over.','room'])
 cut(a,save)
}
function ending(){
 let friend=g.mei?'Mei':g.bo?'Bo':'Driver'
 let lines=[['P1   /   Last shuttle','The shuttle creeps down the service ramp. The driver takes my bag and follows me aboard the last ferry.','pier']]
 if(g.clean)lines.push(['Mei','One more trial? Left or right?','pier'],['Kit','I walk straight past both doors and sit down on the open deck. Bo laughs so hard he spills his tea.','pier'],['Kit','For seventeen weeks, every question had two answers. I’d forgotten about the third.','pier'])
 else lines.push([friend,'What’ll you have when you get home?','pier'],['Kit','I think I wanna have some shrimp and crab tonight.','pier'],['23.40   /   Outbound','Under the rail, my fingers open and close in pairs. I watch them for a while before I remember to stop.','pier'])
 cut(lines,()=>{mode='results';menu(g.clean?'Free choice':'A table for two','RANK   '+(g.clean?(g.sec<1050?'S':'A'):'B')+'     /     '+stamp(g.sec)+'\nRescued   '+(+!!g.mei+ +!!g.bo)+' of 2     ·     Echoes   '+g.kills,[['Title screen',title],['Game library',library]],title)})
}
function objective(){
 return g.escape?'Reach the pier via the atrium':g.pass?'Scan manifest in G04':g.room<3?'Find the manifest in G03':g.key?(g.room===7?'Retrace the anatomy halls':g.room===14||g.room===15?'Return through 422':'Take the lift to G/F'):g.boss?'Break the double':!g.image?'Recover the frame in 401':!g.trace?'Read the hand trace in 402':(!g.lightDone||g.dark)?(g.dark?'Restore the lights in 450':'Darken room 450'):!g.open?'Review the trial in 450':!g.water?'Check the water in 422':!g.laser?'Collect the laser in 422':!g.pose?'Move the skeleton in 423':'Reach the tank in 413'
}
function enter({dest:r}){
 doorKind=doorStyle(g.room,r)
 if(g.key&&[10,13].includes(r))return say('Wing sealed','The storm doors have closed. The lift is running.')
 if(locked(r)){cue('lock');return say('Locked',g.boss&&!g.down?'The double blocks the door.':r===0?'The lift needs power from 413.':r===16?'Open the shutters in G04.':r===15?'Two figures are leaning on the door. Try the teaching skeleton.':objective())}
 if(r===8)return ending()
 if(r===7&&!g.down)return menu('Tank threshold','Beyond this door the wing will seal. Finish any rescues and secure your Day 0 recording now.',['Return','Enter 413'].map((s,i)=>[s,()=>{closePanel();if(i)cross(7)}]),closePanel)
 cross(r)
}
function quiz(title,text,answers,correct,done){
 function ask(){menu(title,text,[...answers.map((s,i)=>[s,()=>{if(i!==correct){cue('lock');return say('Mismatch','Check the sequence again.',ask)}closePanel();cue('puzzle');done()}]),back],closePanel)}
 ask()
}
function skeleton(){
 g.lane??=0;g.from=g.lane
 function show(){menu('Skeleton','',[...[-1,1].map(v=>[v<0?'Lean left':'Lean right',()=>{g.from=g.lane;g.lane=Math.max(-1,Math.min(1,g.lane+v));cue('puzzle');show()}]),['Lower',()=>{
 if(g.lane!==-1)return say('No contact','Only the left rail is intact.',show)
 g.pose=true;cue('lock');save();cut([['Kit','They follow the model down onto their knees. The doorway is clear.','room']])
 }],back],closePanel);panel.rig=time}
 show()
}
function interact(){
 if(panel||film||fade>0)return
 const o=near()
 if(!o){if(closest())attack();return}
 if(o.dest!=null)return enter(o)
 let id=o.id
 if(id==='cell'||id==='med'||id==='laser'){
  g.taken[o.key]=true;cue('puzzle')
  if(id==='med'){g.med++;return hint('Dressing +1')}
  if(id==='cell'){g.tips+=7;g.cells+=4;return hint('7 tips   +   4 cells')}
  if(!g.laser){g.laser=true;g.cells+=5;setKit();equip(2)}
  return say('Scan laser','The beam cuts through the copies. Freeze one with the strobe first for a stronger hit.')
 }
 if(id==='scope'&&!g.image)return quiz('Blind trial','Camera A reads 11 when B reads 12. B shows the blind opening at 18. Which frame on A shows the same event?',['16','17','18'],1,()=>{
 g.image=true;cut([['Tern   /   Specimen 39','The camera file opens with the salvage footage. An octopus clings to the sled as it rises from 2,800 metres. Only the third of her kind ever seen.','sea'],['401   /   Camera B · Frame 17','The blind is down. Her arm is already in the left hatch. So is my hand.','sea'],['Kit','The target was left. Neither of us could see it. Who copied whom?','kit']])})
 if(id==='probe'&&g.key)return say('Archive offline','Emergency power is reserved for the lift.')
 if(id==='probe'&&!g.baseline)return quiz('Hand trace','Same second, higher resolution.\n39 touches left at 120 ms. I touch left at 190 ms. How far ahead was she?',['70 ms','310 ms','She followed me'],0,()=>{
 g.trace=true;menu('Archive','Only one session fits on the portable drive. You can swap it here until the wing seals.',[['Day 0  /  Kit alone',()=>{g.baseline=true;closePanel();hint('Human reference saved')}],['Day 119  /  Paired',()=>{closePanel();hint('Paired session saved')}]],closePanel)})
 if(id==='lamp'){g.dark=!g.dark;cue('puzzle');if(!g.dark&&g.image&&g.trace){g.lightDone=true;return hint('Frame captured')}return say('450   /   Lights '+(g.dark?'off':'on'),g.dark?(g.image&&g.trace?'Two spots appear on the screen. Turn the lights back on to read the comparison.':'The projector needs both recordings before it can capture the frame.'):'The projector is waiting.')}
 if(id==='desk'&&!g.open){
 if(!g.lightDone||g.dark)return say('Projector',g.dark?'Restore the lights.':objective())
 return quiz('Trial 119','120 ms    Arm enters hatch\n190 ms    My hand follows\n260 ms    Blind opens\nWho could see through the blind?',['Both','Only 39','Neither'],2,()=>{
 g.open=true;cut([['Kit','The screen shows me keying in the target in the next room. Left. I remember saying it in my head. I kept my mouth shut.','kit'],['Kit','I never told anyone. How did she know? And why did my hand go in after hers?','sea'],['450   /   Review logged','Access restored. Two calls waiting. Mei in 403. Bo in the washroom.','room']])})}
 if(id==='blind'&&!g.water)return quiz('Seawater check','The leak has diluted the artificial seawater. Match the old gauge reading. Which pair of blocks fills the gap?\nNow  ▮▮     Target  ▮▮▮▮▮▮▮',['1 + 3','2 + 3','2 + 4'],1,()=>{
 g.water=true;cut([['Kit','I taste the artificial seawater. Too thin. I remake the batch and taste it again. Just right.','room'],['Kit','Wait. I haven’t opened the bottle. The cap is still sealed.','kit'],['Kit','I can taste the water at the other end of the pipe. She can read my thoughts. Now I can feel hers.','sea']])})
 if(id==='mei'&&!g.mei)return quiz('403   /   Trapped','Mei is behind the emergency shutter. Recover the missing reading to reset the drive.\n03     06     12     __     48',['18','24','36'],1,()=>{
 g.mei=true;cut([['Mei','Twenty-four. You had it before the display even lit. You’re sharp tonight, Kit.','mei'],['Kit','It felt like I’d done it already. Is that what she feels when she picks a hatch?','kit'],['Mei','You’re doing it too? There were two patterns in your last recording. Save Day 0 from 402. With that, I can tell which spikes belong to you.','mei'],['Mei','I’ll take the service passage to the rig in 422. Bo can run it. I’ll meet you there.','mei']],save)})
 if(id==='bo'&&!g.bo)return quiz('Washroom   /   SOS','Bo’s ankle is caught under a fallen locker. Match the jack’s repeating pulse to lift it.\nShort · Short · Long · Short · Short · ?',['Long','Short'],0,()=>{
 g.bo=true;cut([['Bo','Thanks. I can put weight on it now. Since when can you read that thing upside down?','bo'],['Kit','Since tonight. I think she’s inside my head.','kit'],['Bo','I’ll need Mei. If she can isolate your old pattern, I can use the optical chair in 422 to train it back into you. I’ll set up there.','bo']],save)})
 if(id==='bones'&&!g.pose)return say('Motion study','Through the door camera I see two more copies of myself. I tilt the skeleton. They tilt with it. The left rail could pin them down.',skeleton)
 if(id==='rotor'){g.reserve=true;g.taken[o.key]=true;g.cells+=5;return hint('5 cells')}
 if(id==='roll'){g.pass=true;return say('Last crossing','I take the passenger list. The strip at the bottom opens the shutters from G04.')}
 if(id==='gate'){if(!g.pass)return say('Scanner','Insert the ferry manifest from G03.')
 if(!g.escape){g.escape=180;cue('lock');hint('Shutters open')}return}
 if(files[id])return read(id)
 say(o.name,({probe:'Day 0 is safe on the drive.',scope:'Frame 17 saved.',desk:'Access restored.',bones:'The figures are pinned.'})[id]||objective())
}
