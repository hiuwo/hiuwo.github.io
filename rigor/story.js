// Each scene ends at a playable decision. Critical evidence survives skipping.
function begin(){
 reset();mode='play'
 note('The last sailing','Kit booked a place for himself and a live octopus on the last ferry. The transport case is in Marine Stores, 404. The pressure vessel is still on the mainland.')
 scene([
 ['KIT LAU   /   LAB MEETING · 18:00','Four months ago a trawler brought us this octopus from six hundred metres down. We’ve never seen another like her. She’s number 39 in our records.','sea'],
 ['KIT','I trained her to open a jar when she hears three taps. Two together, a pause, then one more. She gets a piece of shrimp or crab.','sea'],
 ['KIT','Yesterday I put out six jars. She picked the right one every time. Even when I’d only decided which one to fill.','kit'],
 ['MEI   /   18:04','We’re ordering dinner. Beef noodles for you? I remember what happened last time you smelled the shrimp.','mei'],['KIT','Please. If I never see another prawn outside this lab I’ll die happy.','kit'],
 ['450   /   22:16','The projector is still running. Kit wakes with his cheek against the table. His phone has nine missed calls.'],
 ['CHAN   /   VOICEMAIL','Kit, I’ve got you and the octopus on the last ferry, like you asked. Do you need a hand with the case?'],
 ['KIT','I told him Friday. The pressure vessel won’t be here till Friday. She won’t survive the trip in that plastic box.','kit'],
 ['CHAN   /   VOICEMAIL','You sounded strange when you called. You kept asking if you could stand on deck and see the water.'],['KIT','I don’t remember calling him. The case is in Marine Stores. If she’s already packed, I’ve got to get her out.']
 ],()=>save())
}
function objective(){
 return g.escape?['Take the lift to P1','Cross the car park','Cross the footbridge','Board the ferry'][g.room-9]:
 g.boss?'Break the hold · fire at the double':!g.caseSeen?'Check the transport case in 404':!g.water?'Restore circulation in 404':!g.video?(g.exposed?'Turn the light back on · 401':g.dark?'Read the lightbox · 401':'Switch off the light · 401'):!g.unlocked?'Use the staff exit in 404':!g.pose?'Open the fire doors in 422':!g.laser?'Collect the laser in 424':'Check the tank in 413'
}
function side(){return !g.video||g.boss?'':(!g.mei?'Mei · 406   ':'')+(!g.bo?'Bo · 423':'')}
function locked(s){cue('lock');tell(s)}
function door(d){
 if(g.escape&&d<g.room)return locked('The fire shutters have closed.')
 if(g.room===9&&!g.down)return locked('The double blocks the lift.')
 if(d===5&&!g.video)return locked('The suite is sealed. Restore the camera feed first.')
 if(d===6&&g.room===4&&!g.video)return locked('The staff exit needs a code. Check the camera in 401.')
 if((d===7||d===8)&&!g.pose)return locked('Both brass floor switches must be held down.')
 if(d===6&&g.room===4&&!g.unlocked){
  return choose('422 · Staff exit','The keypad is still lit. Kit remembers watching his fingers on the recording. The footage is in Files.',['2 · 4 · 1','1 · 2 · 4','2 · 1 · 4'],2,()=>{g.unlocked=true;transition(6)},'The camera caught him pressing 2, then 1, then 4.')
 }
 if(d===9){
  if(!g.laser)return locked('Take the laser from the optical bench first.')
  g.tool=2
  return menu('Enter the deep sea unit?',(g.bo&&g.mei?'Mei and Bo are ready.':'Still inside: '+side().trim()+'.')+' The flood shutters will close behind you.',[['Go in',()=>{closePanel();transition(9)}],['Wait',closePanel]])
 }
 transition(d)
}
function arrive(d){
 if(d===1){
  enemy(-.32,1.48)
  scene([['LIFT LOBBY','A man in a lab coat drags one foot across the tiles. Kit raises his right hand. So does the man.'],['KIT','That’s my coat. Even the burn on the cuff.','kit'],['KIT','He flinched when I clicked the pipette. Two clicks… then one. Just like feeding time.'],['COMBAT','Tap the figure to fire a tip. Move to break aim. With no tips left, tap at close range to strike.']])
 }
 if(d===5)scene([['MEI','Kit! Over here. My foot’s caught under the rack. Help me get it off!']])
 if(d===6){
  enemy(-1,-.95,0,true);enemy(1,-.95,0,true)
  scene([['422   /   ANATOMY','Two more men with Kit’s face. Both are perfectly still.'],['KIT','Look at their hands. When the skeleton’s arm swings, both of theirs swing with it.','kit'],['KIT','The plates are behind them. If I can get them to take one step back, both fire doors should open.']])
 }
 if(d===7){enemy(0,-.18);scene([['BO','Kit, down here! Get that thing away from me!']])}
 if(d===8){enemy(-2.1,-.85);enemy(2.18,-2.75)}
 if(d===9){
  p.x=0;p.y=-2.02;p.a=0;enemy(0,1.45,2);g.boss=true
  note('413 · The tank','39 is still in her tank. She has been learning to move Kit’s body. The figures are failed attempts at moving like him.')
  scene([
   ['413   /   DEEP SEA UNIT','The octopus is curled against the glass. Three taps come from inside the tank.','sea'],
   ['KIT','I remember now. I was looking at that jar, thinking about opening it. Then I was looking out through the glass. At myself.','kit'],
   ['KIT','I could taste the water in her tank. And she could feel my hands.','sea'],['KIT','She knew which jar I’d pick because she could read my thoughts. Now she can put her own in my head.','kit'],
   ['KIT','The case was empty because she never meant to get in it. She wanted to see the sea again. She was going to use my body to do it.','kit'],
   ['413','In the glass, Kit sees his reflection unfold eight arms. It steps away from the tank. No. 39 hasn’t moved.'],
   ['KIT','All those copies of me. She’s been practising. This is what it’ll feel like when she takes over.','kit'],
   ['413','Kit can’t let go of the laser. As its beam passes over the figure, his grip eases. He takes aim.']
  ],()=>save())
 }
}
function choose(title,body,options,right,fn,hint){
 menu(title,body,options.map((s,i)=>[s,()=>{if(i!==right){cue('lock');panel.body=hint;return}closePanel();cue('puzzle');fn()}]))
}
function inspectCase(){
 g.caseSeen=true
 note('Empty case','39’s transport case is dry. The circulation feed to her tank has shut down. The mixing pump is on the left of 404.')
 scene([['404   /   MARINE STORES','The lid swings open. The foam lining is bone dry. A red light flashes on the wall pump.'],['KIT','The leak’s cut off the seawater supply to her tank. I have to get that pump moving before I go looking for her.']])
}
function pump(){
 choose('Emergency mixer','The gauge reads 30. Kit tastes salt on his lip. Too fresh. He knows it should read 35. The concentrate raises the reading by 2 per turn. The return valve lowers it by 1.',['Two turns · one return','Three turns · one return','Three turns · two returns'],1,()=>{
  g.water=true;note('Salt','The pump is back on. Kit tasted the water before he opened the sample bottle. The camera in 401 covers the staff exit.')
  scene([['KIT','There. Just right.','kit'],['404','He wipes his mouth. His glove comes away dry. The seal on the sample bottle is intact.'],['KIT','I could taste it. I still can.','kit'],['404','The pump starts. A breaker clicks and the camera above the door comes back on. A label reads “Film archive · 401”.'],['KIT','If I came through here tonight, it’ll be on that recording.']],()=>save())
 },'Aim for a gain of 5. Each turn adds 2 and each return removes 1.')
}
function lamp(){
 if(!g.water)return tell('404 · circulation alarm has priority')
 g.dark=!g.dark;cue('puzzle')
 if(!g.dark&&g.exposed){
  g.video=true;note('21:48 · Camera 4','Kit was recorded booking the ferry himself. He walked through 404 alone. He tapped his wrist twice, paused, tapped again, then keyed 214 into the door to 422. He left the case behind and went towards 413.')
  scene([['CAMERA 4   /   21:48','Kit walks in alone. He passes the case without looking at it. His left hand taps his right wrist twice. A pause. One more tap.','tape'],['KIT','That’s how I tell her to open the jar.','kit'],['CAMERA 4','His right hand keys 2, 1, 4. The staff door opens. A sign beyond it reads “422 → 413 · Deep sea unit”.','tape'],['CAMERA 4   /   AUDIO','“One passenger. One case. Can I stand on deck? I need to see the water.”','tape'],['KIT','That’s me. Chan was right. I did call him.','kit'],['KIT','Why was I giving myself her signal?','kit'],['401','With the feed restored, Kit releases the security lock on the adjoining recording suite.'],['RADIO   /   MEI','Kit? Bo’s stuck in the dissection lab, 423. I’m next door to you in 406. Can you hear me?']],()=>save())
 }else tell(g.dark?'Read the film on the lightbox':'Room lights on')
}
function filmstrip(){
 if(!g.water)return tell('The feed is down. Check Marine Stores.')
 if(!g.dark)return tell('Glare on the film · switch off the desk light')
 g.exposed=true;scene([['LIGHTBOX','A strip of negatives shows a man in Kit’s coat. Frame 21:48 catches his face.'],['KIT','That’s the frame I need. I’ll switch the lights back on and run it through the reader.']])
}
function rescueMei(){
 choose('406 · Backup drives','Kit lifts the rack just enough for Mei to slide free. She needs her backup recording before she leaves. “Look for two spikes close together and a third after a gap.”',['│    │    │','│ │        │','│        │ │'],1,()=>{
  g.mei=true;note('Mei · Before 39','Mei recovered Kit’s April Neuropixels recording from the interface trial, before the octopus arrived. She can identify Kit’s usual firing patterns.')
  scene([['406','Kit hands Mei the drive. She tests her weight on her ankle.'],['MEI','You’re sharp today. You’d already reached for the right drive before I’d finished telling you what to look for.','mei'],['KIT','I knew which one you were looking at. I don’t know how.','kit'],['MEI','Sit still a second. Your hand keeps doing that tapping thing. You never did that in the interface trials.','mei'],['MEI','I still have your April recording. If something’s changed, I’ll be able to tell. I’ll take it through the service passage to the control booth in 413.','mei']],()=>save())
 },'Look for a short gap followed by a long one.')
}
function bones(){
 choose('Articulated skeleton','The men face Kit. The plates are one pace behind them. Their eyes follow the teaching skeleton, which faces the same way they do.',['Lean forwards','Step backwards','Spread its arms'],1,()=>{
  g.pose=true;cue('knob');scene([['422','Both figures take a step back. The plates sink beneath their feet. Two locks click.'],['KIT','They can copy a movement. They can’t tell what it’s for.','kit']],()=>save())
 },'The men need to move backwards together.')
}
function rescueBo(){
 if(foes().length)return tell('Clear the aisle first.')
 g.bo=true;note('Bo · Optical interface','Bo was in 413. He saw Kit moving in time with 39. He can operate the optical interface in the tank room.')
 scene([['423','Kit releases the brake on the donor trolley. Bo pushes it clear and climbs to his feet.'],['BO','I found you in 413 earlier. You stood by her tank for half an hour. Every time she touched the glass, you moved a finger.','bo'],['KIT','Why didn’t you stop me?','kit'],['BO','I did. I walked you back to the meeting room and sat you down. Then I saw a second you in here. You can see how that went.','bo'],['BO','I’ll get the optical interface ready in 413. If Mei has your old data, we can try to get your hands back under your control.','bo']],()=>save())
}
function optics(){
 choose('424 · Scanning laser','The service label reads “Keep the beam moving.” Three heads fit the handpiece. Which one will sweep the beam across a moving figure?',['Fixed lens','Oscillating mirror','Blackout cap'],1,()=>{
  g.laser=true;g.tool=2;note('Scanning laser','Unlimited charge. Sweep the double by tapping it repeatedly. The optical interface in 413 can retrain activity if both colleagues are safe.')
  scene([['424','The beam crosses a reflection in the glass. For a moment the other Kit disappears.'],['KIT','The light breaks her concentration. Or mine. Either way, it works.','kit']],()=>save())
 },'A moving mirror changes the direction of the beam.')
}
function victory(){
 g.down=true;g.clean=g.mei&&g.bo;g.en[9]=[];stop();aim=null
 if(g.clean){p.x=-4.26;p.y=-2.47;p.a=PI;p.sit=1}
 scene(g.clean?[
  ['BO','Kit, keep looking at me. Can you lift your hand?'],['KIT','No. I can feel her trying to open something.','kit'],
  ['MEI','Here’s April, before we had her. And here’s tonight. See those cells firing together every time his hand moves?','mei'],
  ['BO','I’ll use the light to guide those cells back into their old rhythm. Mei, tell me when it matches.','bo'],
  ['413   /   OPTICAL INTERFACE','With each pulse, the two traces draw closer. Kit’s fingers slowly uncurl.'],
  ['MEI','That’s Kit’s pattern. The extra spikes are gone. Switch it off.','mei'],
  ['413','Three taps against the glass. Kit waits. His hand stays still.'],
  ['KIT','I can’t taste the water any more.','kit']
 ]:[
  ['413','The double folds in on itself. Kit can move his hands again.'],
  ...(g.mei?[['MEI','I have your recording, but Bo’s the only one who can run that chair.','mei']]:g.bo?[['BO','Without Mei’s recording I don’t know which pattern is yours.','bo']]:[['413','The interface waits for an operator. Its second screen asks for a reference recording.']]),
  ['KIT','It’s all right. I feel like myself again.','kit']
 ],()=>scene([['PUBLIC ADDRESS','Storm surge in the lower car park. Last ferry passengers, take the service lift to P1 and cross the covered bridge now.']],()=>{p.sit=0;p.x=0;p.y=0;p.a=PI;g.escape=true;g.left=100;note('Flood alarm','The lower level is flooding. Take the lift from 413 to P1, cross the car park and bridge, and board the last ferry.');tell('Flood alarm · last ferry in 100 seconds');save()}))
}
function ending(){
 let friend=g.mei?'MEI':g.bo?'BO':'CHAN'
 scene(g.clean?[
  ['NORTH PIER','Mei gets the night technician on the phone. Bo holds it between them so Kit can hear the pump humming.'],
  ['NIGHT TECHNICIAN','The pressure’s steady. She’s back in her den. Shall I give her the jar?'],
  ['KIT','Leave her be tonight. I’ll come in on Friday with the pressure vessel. We’ll take her back where we found her.','kit'],
  ['MEI','What do you want for dinner?','mei'],['KIT','Same as always. Beef noodles. No fish balls.','kit'],
  ['413   /   23:04','The night technician watches as 39 turns the lid of the jar herself.','sea']
 ]:[
  ['NORTH PIER','The deckhand takes Kit’s ticket. “Just you, then? No box?”'],
  ['KIT','She’s still in the tank. We’ve got everything we need.','kit'],
  [friend,'You hungry? We can still catch the kitchen by the bus stop.'],
  ['NORTH PIER','Kit drums his fingers on the rail. Twice together. A pause. Once more.'],
  ['KIT','I think I wanna have some shrimp and crab tonight.','kit']
 ],()=>{mode='results';stop()})
}
function objects(){
 let list=[],add=(x,y,name,use,z=1)=>list.push({x,y,name,use,z})
 switch(g.room){
 case 0:if(!g.dinner)add(0,-1.06,'Phone · call log',()=>{g.dinner=true;note('Outgoing call · 21:48','Chan, ferry skipper. Duration 1 min 39 s. Kit has no memory of making this call.');scene([['PHONE   /   OUTGOING','21:48 · Chan, ferry skipper. Duration 1 min 39 s.'],['KIT','It came from this phone. I was sure I’d left it on the table.']])});break
 case 3:if(!g.pack)add(-2,0,'Dressings +2',()=>{g.pack=true;g.med+=2;tell('Two dressings added')});break
 case 4:if(!g.caseSeen)add(0,1.9,'Case 39',inspectCase,1.4);else if(!g.water)add(-3.15,-.58,'Mixing pump',pump);break
 case 2:if(!g.video){add(-2.36,0,'Desk light',lamp);if(!g.exposed)add(.23,3.3,'Lightbox',filmstrip)}break
 case 5:if(!g.mei)add(1.35,.26,'Mei · backup drives',rescueMei);break
 case 6:if(!g.pose)add(-2.58,-3,'Skeleton',bones,1.45);break
 case 7:if(!g.bo)add(.56,-3.56,'Bo · trolley',rescueBo);break
 case 8:if(!g.laser)add(.12,-.86,'Laser',optics,1.6);break
 case 12:add(.96,.8,'Ferry',ending);break
 }
 return list
}
