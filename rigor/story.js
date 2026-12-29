// Five seconds per shot. Each film also has a text-only fallback.
const cuts={
 briefing:[
 ['450   /   18:00     ·     KIT LAU','Four months ago a deep-sea trawler brought us an octopus we couldn’t identify. We call her No. 39.'],
 ['KIT','Two taps, a pause, then one. That’s when she can open the jar and take the crab.'],
 ['KIT','Yesterday she picked the right jar eight times running. I hadn’t even reached for it yet.'],
 ['MEI','Could she see your reflection? Try the blinds. Oh, and I got you beef noodles. No shellfish, I promise.'],
 ['450   /   22:16','Kit wakes at the meeting table. He remembers drawing the blinds. After that, nothing.'],
 ['LAB BOOK   /   20:16','There’s a message on the last page, in his own handwriting.'],
 ['KIT','I was due in the recording chair tonight. If I made it to 401, there’ll be a log.'],
 ['KIT','First I need my staff card. I left it in my office.']],
 return:[
 ['401   /   BEFORE EVACUATION','Bo shuffles the cards beside the empty chair. Halfway through, Kit changes his mind. This time he can.'],
 ['NORTH PIER','All three make the last ferry. Back in 424, the lids are locked and the water is circulating.'],
 ['MEI','You’ve been staring at the sea for ten minutes. Do you still want to go home?'],
 ['KIT','Yes. My flat. A bowl of beef noodles. And about fourteen hours of sleep.'],
 ['424','In the dark, No. 39 touches the glass twice. She waits. No one answers.']],
 crossing:[
 ['NORTH PIER','Kit can taste the salt again. This time he puts it down to the spray.'],
 ['CHAN','Mind the step, Kit. You look like you’ve been up all night.'],
 ['CHAN','There’s a place by the bus stop that stays open late. What do you fancy?'],
 ['KIT','I think I wanna have some shrimp and crab tonight.'],['','']]
}
function resumeMovie(){
 let f=film
 if(!f?.movie||f.fallback)return
 f.blocked=false
 try{f.movie.play()?.catch(()=>{if(film===f&&!panel)f.blocked=true})}catch{f.fallback=true}
}
function movie(name,end){
 let v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto'
 scene(cuts[name],end)
 let f=film;f.movie=v;f.name=name;f.clock=0;f.prev=time
 v.onended=()=>{if(film===f&&!panel)finish()}
 v.onerror=()=>{if(film===f)f.fallback=true}
 v.src=name+'7.mp4';resumeMovie()
}
function showMovie(){
 let f=film,v=f.movie
 rect(0,0,W,H,'#010508')
 if(!panel&&f.fallback)f.clock+=Math.min(.08,time-f.prev)
 f.prev=time
 let t=f.fallback?f.clock:v.currentTime
 if(!f.fallback&&v.readyState<2&&time-f.start>9&&!panel){v.pause();f.fallback=true;f.clock=t}
 if(t>=f.lines.length*5&&!panel){finish();return}
 f.i=Math.min(f.lines.length-1,Math.floor(t/5))
 let [who,words]=f.lines[f.i],width=Math.min(W,(H-106)*16/9),height=width*9/16,y=Math.max(0,(H-height-105)/2)
 if(f.fallback)cover(imgs[f.name==='briefing'?'r00':'r190'],mid()-width/2,y,width,height)
 else if(v.readyState>=2)c.drawImage(v,mid()-width/2,y,width,height)
 else txt('Loading film…',mid(),H*.4,17,mint,'center')
 if(f.blocked&&!f.fallback)btn(mid()-76,H*.43,152,45,'Play film',resumeMovie,true)
 let w=Math.min(W-40,700)
 txt(who,mid(),y+height+19,13,gold,'center','monospace')
 wrap(words,w,17).forEach((r,i)=>txt(r,mid(),y+height+44+i*21,17,white,'center'))
 btn(W-85,9,73,33,'Skip',skip)
}
function begin(){
 reset();mode='play'
 note('450 · Last page','No. 39 is a rare deep-sea octopus. Her feeding cue is two taps, a pause, then one. Kit woke with no memory of writing “Take me home. Last ferry.” at 20:16. His card is in 440. Check the recording log in 401.')
 movie('briefing',()=>save())
}
function objective(){
 if(g.escape)return ({13:'Leave through 422',12:'Return to the lift lobby',11:'Use the south stairs',14:'Descend to 1/F',15:'Enter dissection hall 101',16:g.release?'Leave for the walkway':'Release the storm shutter',17:'Cross to the car park',18:'Reach the north pier',19:'Board the last ferry'})[g.room]
 if(g.boss)return 'Fight the double · spare No. 39'
 if(!g.badge)return 'Get your card from 440'
 if(!g.chair)return 'Check the recording chair · 401'
 if(!g.caseSeen)return 'Inspect the case in 422'
 if(!g.water)return 'Check the pump in 422'
 if(!g.sample)return !g.closed?'Close the blinds in 405':!g.dark?'Switch off the light in 405':'Compare the trials in 405'
 if(!g.scan)return 'Check camera timing in 404'
 if(!g.laser)return 'Collect the laser in 403'
 return 'Return through 422 to 424'
}
function side(){return !g.badge||g.boss?'':(!g.mei?'Mei · 406  ':'')+(!g.bo?'Bo · 402':'')}
function locked(s){cue('lock');tell(s)}
function door(d){
 if(!g.badge&&[5,6,7,20].includes(d))return locked('Staff card required · office 440')
 if(d===7&&!g.chair)return locked('Check the missing hours in 401 first.')
 if(g.escape&&((d<g.room&&g.room>=14&&d!==17)||d===7||d===13||d===12&&g.room===11))return locked('Storm doors closed · follow the exit route')
 if(g.room===13&&!g.down)return locked('The double blocks the way out.')
 if(d===14&&!g.escape)return locked('Find out what happened to No. 39 first.')
 if(d===17&&!g.release)return locked('Storm shutter · release in 101')
 if(d===13){
  if(!g.water||!g.scan||!g.laser)return locked(objective())
  return menu('Enter 424?',(g.mei&&g.bo?'Mei and Bo will meet you inside.':'Still waiting for help · '+side())+' The storm shutters will soon close. This is your last chance to go back for anyone.',[['Enter',()=>{g.tool=2;closePanel();transition(d)}],['Wait',closePanel]])
 }
 transition(d)
}
function arrive(d){
 if(d===4){
  enemy(-.41,2.14)
  scene([['4C   /   CENTRAL CORRIDOR','Somebody in a lab coat is blocking the corridor. Kit steps left. The man steps left.'],['KIT','That’s my face.','kit'],['4C','Kit presses the pipette plunger. The tip passes straight through the man. For a second his outline breaks apart.'],['COMBAT','Tap a figure to fire a tip. Move to release aim. When the tips run out, tap at close range to strike.']])
 }
 if(d===5)scene([['MEI','Kit! Over here. The rack rolled when the water came under the door. My foot’s caught.']])
 if(d===6){enemy(.31,1.65);scene([['BO','My knee’s wedged under this trolley. Who are you looking at? There’s nobody else in here.']])}
 if(d===8)enemy(-1.67,-1.48)
 if(d===9)enemy(1.4,-2.17)
 if(d===10&&g.water)tell('Adjustable blinds · rear window')
 if(d===13){
  p.x=0;p.y=-2.69;p.a=0;g.boss=true;enemy(.05,1.71,2)
  note('424 · The other side','Kit remembers seeing himself from inside the tank. No. 39 can put her own desires into his mind and move his hands. The double is how he sees the struggle for control. The real octopus is still in the water.')
  scene([
   ['424   /   OCTOPUS TANKS','Kit sees a man through a thick pane of glass. The man is holding a laser. He has Kit’s face.','sea'],
   ['KIT','That’s me. I’m looking at myself from inside her tank.','kit'],
   ['424','The room tilts back into place. His free hand is already undoing the latch. He pulls it away.'],
   ['KIT','I remember writing that note. I wanted the sea so badly I couldn’t think about anything else.','kit'],
   ['KIT','“Take me home.” Those were her words. She put them in my head.','sea'],
   ['KIT','That’s why I drew the jar from underneath. She was already looking through my eyes. And I was looking through hers.','kit'],
   ['424','The man steps out of the glass. Eight arms reach from his coat. Inside the tank, the real octopus has barely moved.'],
   ['KIT','I can’t let her move my hands again.','kit']
  ],()=>save())
 }
 if(d===15)scene([['1/F   /   ANATOMY','The walkway shutter has dropped. A sign points to the emergency release inside the dissection hall.']])
}
function choose(title,body,options,right,fn,hint){
 menu(title,body,options.map((s,i)=>[s,()=>{if(i!==right){cue('lock');panel.body=hint;return}closePanel();cue('puzzle');fn()}]))
}
function office(){
 g.badge=true
 note('440 · Duty sheet','Mei signed into 406. Bo is covering surgery in 402. Neither has signed out. Kit volunteered to sit in the large neural recording chair in 401 tonight.')
 scene([['440','His staff card is under a cold bowl of beef noodles. A note from Mei reads “I checked twice. No shrimp.”'],['KIT','Even the smell usually puts me off dinner. Why am I disappointed?','kit'],['440','Water is seeping under the door. The duty sheet shows two colleagues still in the east wing. Mei in 406. Bo in 402.'],['KIT','I’ll check the session log in 401. Someone must have seen me there.']],()=>save())
}
function chair(){
 choose('401 · Paper log','The note is dated 20:16. Bo wrote “20:42 · Kit seated. 20:49 · Session ended.” What can Kit establish from these times?',['Recording began 26 minutes earlier','The note came 26 minutes earlier','The note came 33 minutes later'],1,readLog,'Recording began at 20:42, twenty-six minutes after the note.')
}
function readLog(){
 g.chair=true
 note('401 · Recording log','20:16 · Kit wrote the note. 20:42 · He sat in the chair. 20:49 · Recording ended. The machine measures neural activity. It cannot read words or alter thoughts. A witness saw Kit heading for the case in 422.')
 scene([['401   /   HUMAN RECORDINGS','Kit recognises the tear in the left armrest. He has spent dozens of evenings in this chair.','chair'],
 ['KIT','One day we hope to build a brain–computer interface. Right now all we can do is record neural activity.','kit'],
 ['401   /   PAPER LOG','Bo’s last entry reads “Stopped early. Kit kept asking for the transport case. Followed him to 422.”'],
 ['KIT','I wrote that note at 8:16. Whatever happened had already started before I sat down.','kit'],
 ['401','On the reverse of the sheet, Kit has drawn the underside of a feeding jar. His own hand is reaching down towards it.'],
 ['KIT','I’ve never seen the jar from that angle. She has.','kit']],()=>save())
}
function inspectCase(){
 g.caseSeen=true
 note('422 · Empty case','The lining is dry. A damaged wash line has flooded the floor. Check the backup pump before leaving.')
 scene([['422','The case is empty. Its foam lining is dry. A split hose has flooded the floor and the main pump has stopped.'],['KIT','If the backup hasn’t started, she’s in trouble.']])
}
function pump(){
 choose('422 · Pump check','The main pump is off. The backup motor is running. Which reading shows whether water is reaching the tank and coming back?',['Motor power','Return flow','Room temperature'],1,()=>{
  g.water=true;note('422 · Salt','Return flow is normal. Kit tasted salt before he broke the seal on the sample. His last clear memory is the discussion about reflections in 405.')
  scene([['422','The return flow is steady. Only the wash line is leaking. Kit picks up a sealed sample of artificial seawater.'],['KIT','Too salty.','kit'],['422','He runs his thumb round the unbroken seal. His mouth is dry.'],['KIT','I could taste it. Just like I could see the bottom of that jar.','kit'],['KIT','Mei thought the window was giving the game away. I need to see those trials in 405.']],()=>save())
 },'Motor power alone cannot rule out a blocked line. Check the return flow.')
}
function closeBlind(){
 menu('405 · Window blinds','The cue lamp is visible in the glass above the observation bay.', ['Fully open','Half lowered','Fully closed'].map((name,i)=>[name,()=>{
 closePanel();g.slats=i;g.closed=i===2;cue('knob');tell(g.closed?'Blinds closed · switch off the room light':i?'A strip of glass still reflects the lamp':'The reflection is visible again')
 }]))
}
function playback(){
 if(!g.closed||!g.dark)return tell('Close the blinds and switch off the light.')
 choose('405 · Control trials','Kit found a reflection of the cue lamp. Which two sets of recordings would best test whether the reflection helped No. 39?',['Different food rewards','Same task, blinds open versus closed','Morning versus evening'],1,()=>{
  g.sample=true;g.dark=false
  note('405 · The choice','No. 39 chose the correct jar in 8 of 10 trials with the blinds open and 9 of 10 with them closed. During the break Kit copied her movements without looking at her. Compare both camera clocks in 404.')
  scene([['405   /   TRIAL SHEET','Blinds open, eight correct out of ten. Blinds closed, nine out of ten. Kit turns the light back on.'],['KIT','That reflection can’t explain all of it. What happened during the break?','kit'],['405   /   19:52','Kit stands with his back to the tank. His hand reaches left, then right, then left. On the second recording an arm traces the same path.','tape'],['KIT','There was no food out. I wasn’t asking her to do anything. Which of us moved first?','kit'],['405','The two cameras have separate clocks. A label on the drives reads “Timing check · Laser lab 404”.']],()=>save())
 },'Keep the task and reward the same. Change only the view of the window.')
}
function timing(){
 choose('404 · Camera clocks','A flash appears at 10.0 s on the tank camera and 10.4 s on the room camera. Her arm moves at 12.0 on the tank camera. Kit moves at 12.6 on the room camera. Who moved first?',['Kit','Simultaneous','No. 39'],2,()=>{
  g.scan=true;note('404 · Two tenths','After correcting the clock offset, No. 39 moved first. Kit followed 0.2 seconds later. The same order appears on all three turns. That establishes the sequence. It does not explain how.')
  scene([['KIT','She moved first. All three times. I was facing the wall.','kit'],['404','In the black glass of the optical enclosure Kit sees his double again. A line of light from next door cuts through its face. It vanishes.'],['KIT','The beam breaks up the image. I’ll take the alignment laser from 403 before I go in there.']],()=>save())
 },'Subtract 0.4 seconds from the room clock. Compare 12.2 seconds with 12.0.')
}
function optics(){
 g.laser=true;g.tool=2;note('403 · Alignment laser','Tap the double to fire. The beam breaks up the image Kit sees. The octopus stays in the tank.')
 scene([['403','Kit takes the alignment laser. The man in the glass has gone.'],['KIT','If she can make me see things, what else has she made me do?','kit']],()=>save())
}
function rescueMei(){
 choose('406 · Recording rack','Mei points to the castors. “The whole thing rolls the moment you let go. I need a second to get my foot out.”',['Pull on the cables','Brace it and set the brakes','Move the monitor'],1,()=>{
  g.mei=true;g.med++
  note('Mei · Choice cards','Mei knows the rules of a test Kit used before No. 39 arrived. Kit chooses privately and changes his mind only when he wants to. Bo kept the original cards.')
  scene([['406','Mei pulls her foot free and hands Kit a spare dressing.'],['MEI','You’re sharp tonight. Earlier you sorted a whole tray of trial cards before I’d even explained the rule.','mei'],['KIT','I can’t remember doing that.','kit'],['MEI','You kept picking the jar with the crab. You hate crab. Remember our old choice test? Bo still has the cards. I’ll meet you in the tank room.','mei']],()=>save())
 },'Stop the wheels rolling while Mei slides her foot out.')
}
function rescueBo(){
 if(foes().length)return tell('Get past the double first.')
 g.bo=true;note('Bo · Witness','Bo followed Kit to the tank and walked him back to 450. He saw that Kit’s hand stopped copying No. 39 when he blocked Kit’s view. He has the original choice cards.')
 scene([['402','Kit swings the trolley clear. Bo straightens his knee and digs a dog-eared pack of cards out of his coat.'],['BO','I followed you to the tank. You were reaching for the lid. When I stood between you and the glass, your hand dropped.','bo'],['KIT','How did I get back to 450?','kit'],['BO','I walked you there. I thought you were exhausted. I came back for these cards and the trolley slipped.','bo'],['BO','I’ll bring them to 424. Mei knows the test better than I do.','bo']],()=>save())
}
function victory(){
 g.down=true;g.clean=!!(g.mei&&g.bo);g.en[13]=[];stop();aim=null;p.x=0;p.y=.38
 scene([['424','The double crumples. Kit finds his hand on the latch again. The lid is still shut.'],
 ...(g.clean?[
 ['BO','Kit, look at me. I’m going to stand here so you can’t see the tank.'],
 ['424','Bo blocks the glass. Mei deals two cards onto the bench. A crab and a bowl of noodles.'],
 ['MEI','Pick one in your head. Don’t show me. Now change your mind.','mei'],
 ['KIT','I can’t. Every time I try, all I see is the crab.','kit'],
 ['MEI','Then forget the cards. Think of the first thing you’d do if you were home. Take your time.','mei'],
 ['KIT','I’d put the kettle on. The switch sticks. You have to hold it down.','kit'],
 ['424','He feels a little plastic switch under his thumb. The salt taste goes. He turns both cards face down.'],
 ['KIT','I don’t want either of them yet. I want a cup of tea.','kit'],
 ['MEI','That sounds like you. We’ll stop at 401 on the way out and try again away from the tank.','mei']
 ]:[
 ...(g.bo?[['BO','I can block the glass, but I don’t know how Mei checked whether you were choosing for yourself.','bo']]:g.mei?[['MEI','Your hand’s still moving. Come away from the tank, Kit.','mei']]:[['424','Kit shuts his eyes and waits for the taste of salt to fade.']]),
 ['KIT','It’s over. I’m just hungry.','kit']
 ]),
 ['SOUTH EXIT','Water is coming under the doors. The lifts have stopped. The route to the ferry runs through the first-floor anatomy wing.']
 ],()=>{g.escape=true;g.left=135;note('Evacuation','Leave via 422 and the south stairs. On 1/F, release the walkway shutter from dissection hall 101. Cross the bridge and car park to the pier.');save()})
}
function ending(){movie(g.clean?'return':'crossing',()=>{mode='results';stop()})}
function objects(){
 let list=[],add=(x,y,name,use,z=1)=>list.push({x,y,name,use,z})
 switch(g.room){
 case 0:if(!g.log)add(-1.67,-.99,'Kit’s notebook',()=>{g.log=true;scene([['450','“Take me home. Last ferry.” Below it Kit has written “Card · 440” in a different pen.']])});break
 case 2:if(!g.badge)add(-1.11,2.04,'Staff card',office);break
 case 3:if(!g.pack)add(-1.48,1.73,'Dressings +2',()=>{g.pack=true;g.med+=2;tell('Two dressings added')});break
 case 5:if(!g.mei)add(1.52,1.42,'Mei · rack brake',rescueMei);break
 case 6:if(!g.bo)add(-1.63,-1.95,'Bo · trolley',rescueBo);break
 case 8:if(!g.laser)add(.88,-1.4,'Alignment laser',optics,1.38);break
 case 9:if(!g.scan)add(1.06,2.45,'Camera clocks',()=>g.sample?timing():tell('Retrieve the playback in 405 first.'),1.86);break
 case 10:if(!g.sample){
  add(.22,4.29,'Blind control',()=>g.water?closeBlind():tell('Check the alarm in 422 first.'),1.7)
  if(g.closed)add(3.06,-2.16,'Room light',()=>{g.dark=!g.dark;cue('puzzle');tell(g.dark?'Light off · check the playback desk':'Light on')})
  add(-2.56,3.65,'Playback desk',playback,1.65)
 }break
 case 12:if(!g.caseSeen)add(-1.83,2.56,'Case 39',inspectCase,1.36);else if(!g.water)add(3.04,.07,'Backup pump',pump,1.45);break
 case 16:if(!g.release)add(-1.78,5.66,'Shutter release',()=>{cue('knob');g.release=true;tell('Walkway open');save()});break
 case 20:if(!g.chair)add(-.62,-1.43,'Recording chair',chair,1.27);break
 case 19:add(.89,.72,'Board ferry',ending);break
 }
 return list
}
