// Captions are timed to five-second shots, independent of display orientation.
const cuts={
 briefing:[
 ['450   /   18:00     ·     KIT LAU','Four months ago a trawler brought us a deep-sea octopus. We logged her as No. 39.'],
 ['KIT','Two taps, a pause, then one. That’s her cue to open the jar for a piece of crab.'],
 ['KIT','Yesterday she reached for the right jar before I gave the cue. Eight trials in a row.'],
 ['MEI','Did you check the reflection in the window? And Kit, I ordered beef noodles. No shellfish. I remember.'],
 ['450   /   22:16','Kit wakes to the sound of the storm. The last thing he remembers is going to check the blinds.'],
 ['CHAN   /   VOICEMAIL','Kit, you asked me to hold the last ferry for you and the octopus. Is the case ready?'],
 ['KIT','We cancelled that transfer. The transport tank isn’t here yet. Where did I put my staff card?']],
 return:[
 ['NORTH PIER   /   23:04','The night team confirms that No. 39 is safe in her tank. Kit, Bo and Mei make the last sailing.'],
 ['MEI','I’ve stopped the replay. Did you feel anything when she touched the glass just now?'],
 ['KIT','Nothing. Just hungry. Think the noodle shop’s still open?'],
 ['424   /   23:12','With the link disconnected, No. 39 taps the glass twice. She waits. The third tap never comes.']],
 crossing:[
 ['NORTH PIER   /   23:04','Chan tears the ticket. “Just the one, then? What happened to the octopus?”'],
 ['CHAN','Still in her tank? Good. I was worried about the crossing. What are you having for dinner?'],
 ['KIT','I think I wanna have some shrimp and crab tonight.'],
 ['','']]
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
 v.src=name+'.mp4';resumeMovie()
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
 note('Last sailing','A deep-sea octopus, No. 39, has learned a three-tap feeding cue. Kit apparently booked a transfer he cannot remember. His staff card is in office 440. Check the transport case in 422 before the ferry sails.')
 movie('briefing',()=>save())
}
function objective(){
 if(g.escape)return ({13:'Exit through 422',12:'Return to the lift lobby',11:'Use the south stairs',14:'Descend to 1/F',15:'Enter dissection hall 101',16:g.release?'Leave for the walkway':'Release the storm shutter',17:'Cross to the car park',18:'Reach the north pier',19:'Board the last ferry'})[g.room]
 if(g.boss)return 'Break the loop · target the double'
 if(!g.badge)return 'Get your card from 440'
 if(!g.caseSeen)return 'Check the case in 422'
 if(!g.water)return 'Check the pump in 422'
 if(!g.sample)return !g.closed?'Close the blinds in 405':!g.dark?'Switch off the light in 405':'Review playback in 405'
 if(!g.scan)return 'Compare timestamps in 404'
 if(!g.laser)return 'Collect the laser in 403'
 return 'Return to 422 · enter 424'
}
function side(){return !g.badge||g.boss?'':(!g.mei?'Mei · 406  ':'')+(!g.bo?'Bo · 402':'')}
function locked(s){cue('lock');tell(s)}
function door(d){
 if(!g.badge&&[5,6,7].includes(d))return locked('Staff card required · office 440')
 if(g.escape&&((d<g.room&&g.room>=14&&d!==17)||d===7||d===13||d===12&&g.room===11))return locked('Evacuation in progress · follow the exit route')
 if(g.room===13&&!g.down)return locked('Break the feedback loop first.')
 if(d===14&&!g.escape)return locked('Check the transfer before leaving.')
 if(d===17&&!g.release)return locked('Storm shutter · release in 101')
 if(d===13){
  if(!g.water||!g.scan||!g.laser)return locked(objective())
  return menu('Enter 424?',(g.mei&&g.bo?'Mei and Bo are standing by.':'Still waiting for help · '+side())+' Once you start the shutdown, the lab wing will close.',[['Enter',()=>{g.tool=2;closePanel();transition(d)}],['Wait',closePanel]])
 }
 transition(d)
}
function arrive(d){
 if(d===4){
  enemy(-.41,2.14)
  scene([['4C   /   VISOR ONLINE','The evacuation route lights up in Kit’s headset. A man in his lab coat steps into the corridor.'],['KIT','That’s my old motion capture. I spent a month walking like that after I sprained my ankle. Why is the training programme running?','kit'],['TRAINING OVERLAY','Tap the figure to fire a pipette tip. Moving releases aim. If the tips run out, tap at close range to strike.'],['KIT','The power cut took out the corridor displays. The visor still shows where Mei and Bo are. I need to keep it on.']])
 }
 if(d===5)scene([['MEI','Watch the loose cables! My ankle’s caught under the rack. Can you take the weight off it?']])
 if(d===6){enemy(.31,1.65);scene([['BO','Over here by the trolley. My visor’s showing a man standing right in front of me. Is he on yours too?']])}
 if(d===8)enemy(-1.67,-1.48)
 if(d===9)enemy(1.4,-2.17)
 if(d===10&&g.water)tell('Adjustable blinds · rear window')
 if(d===13){
  p.x=0;p.y=-2.69;p.a=0;g.boss=true;enemy(.05,1.71,2)
  note('The second player','Kit’s hand movements selected a jar. Touches on the tank sent pulses back to his wrist. A replay had been feeding the same cues back to him for hours. No. 39 is still in the tank. The target is a composite inside the visor.')
  scene([
   ['424   /   LIVE FEED','No. 39 rests in her den. Kit’s wristband pulses twice. His fingers lift before the third pulse arrives.','sea'],
   ['KIT','There’s a delay on the screen. That’s the same clip of her arm, over and over.','kit'],
   ['SYSTEM LOG   /   20:03','Live input lost. Replaying last session. Wrist feedback still active.'],
   ['KIT','I spent months teaching her what three taps meant. How many times did I get the same lesson?','kit'],
   ['424','The visor combines Kit’s recorded silhouette with eight arm tracks. Each time he raises his hand, the figure does too.'],
   ['KIT','That’s my calibration target. If I clear it, the session ends. She stays safe.','kit']
  ],()=>save())
 }
 if(d===15)scene([['1/F   /   ANATOMY','The walkway shutter has dropped. A sign points to the emergency release inside the dissection hall.']])
}
function choose(title,body,options,right,fn,hint){
 menu(title,body,options.map((s,i)=>[s,()=>{if(i!==right){cue('lock');panel.body=hint;return}closePanel();cue('puzzle');fn()}]))
}
function office(){
 g.badge=true
 note('440 · Outbox','At 21:48 the transfer request was sent from Kit’s visor. It had already been cancelled on the office computer. Mei and Bo are still logged in at 406 and 402.')
 scene([['440','Kit finds his card under a delivery slip. The office computer shows two copies of the same booking.'],['KIT','I cancelled this at six. Someone sent it again at 9:48. From my visor.','kit'],['440   /   SESSION NOTES','Kit’s glove selects a jar in the visor. A sensor on the tank makes his wristband buzz when No. 39 touches the glass.'],
 ['KIT','The glove’s still connected. Three taps on the desk would confirm anything I had open.','kit'],
 ['STAFF TRACKER','Two unanswered calls for help. Mei in Neuropixels, 406. Bo in Surgery, 402.'],['KIT','I need to check the transport case in 422. It’s past the west corridor, by the lifts.']],()=>save())
}
function inspectCase(){
 g.caseSeen=true
 note('422 · Transport case','Empty and dry. The pump alarm and behaviour recorder both lost power at 20:03.')
 scene([['422','The seal is intact. The case is empty. A leak has spread across the floor from a split hose.'],['KIT','The pump alarm’s on. If the backup hasn’t started, she’s in trouble.']])
}
function pump(){
 choose('422 · Alarm history','The main pump stopped at 20:03. The backup controller says RUN. Which reading would tell Kit whether water is actually circulating?',['Motor power','Return flow','Room temperature'],1,()=>{
  g.water=true;note('Backup pump','Return flow is normal. The leak was on a separate line. The recorder switched to replay during the outage. Check 405 for visual cues.')
  scene([['422','The return meter is steady. A camera shows No. 39 moving in her tank. The leak is on the wash line.'],['KIT','I can taste salt. For a second I thought I’d swallowed seawater.','kit'],['422','He touches his lips. They’re dry. On the monitor a yellow label flashes REPLAY · 405.'],['KIT','I was going to check the reflection in 405. That’s the last thing I remember.']],()=>save())
 },'The motor can run even if a line is blocked. Check the water returning to the tank.')
}
function closeBlind(){
 menu('405 · Window blinds','The cue lamp is visible in the glass above the observation bay.', ['Fully open','Half lowered','Fully closed'].map((name,i)=>[name,()=>{
 closePanel();g.slats=i;g.closed=i===2;cue('knob');tell(g.closed?'Blinds closed · switch off the room light':i?'A strip of glass still reflects the lamp':'The reflection is visible again')
 }]))
}
function playback(){
 if(!g.closed||!g.dark)return tell('Close the blinds and switch off the light.')
 choose('405 · Control footage','The cue lamp casts a reflection across the observation window. Which archived trials test whether No. 39 could use it?',['Change the reward','Same task, blinds open versus closed','Compare morning and evening'],1,()=>{
  g.sample=true;g.dark=false
  note('405 · Control footage','Performance drops with the blinds closed. That suggests a visual cue. The wristband still pulses in the dark. Compare the camera and wrist records in 404.')
  scene([['405   /   BLINDS CLOSED','With the reflection hidden, her choices are close to chance. Kit switches the room light back on.'],['KIT','Mei was right. She could see which jar I was about to pick.','kit'],['405   /   21:48','On the recording Kit’s wrist twitches twice, then once. His gloved hand selects the old transfer request.','tape'],['KIT','That’s how I confirmed the booking. But was I giving her the cue, or was she giving it to me?','kit'],['405','The camera and the wristband have separate clocks. A sticker on the recorder reads “Timing reference · Laser 404”.']],()=>save())
 },'Keep the task and reward the same. Change only the view of the window.')
}
function timing(){
 choose('404 · Synchronisation','A shared flash appears at 10.0 s on camera and 10.4 s on the wrist log. The arm touches glass at camera time 12.0. The band pulses at log time 12.6. Which came first?',['Wrist pulse','Simultaneous','Arm contact'],2,()=>{
  g.scan=true;note('404 · Timing','The wrist log runs 0.4 seconds ahead. The pulse followed contact by 0.2 seconds. Timing alone cannot prove intent.')
  scene([['KIT','Her arm touched the glass first. Two tenths of a second later my band buzzed.','kit'],['404','The next three minutes of the wrist log repeat exactly, down to the millisecond.'],['KIT','That looks like a recording. I need the tracking laser in 403 to clear the visor targets. Then I can shut the link down at the tank.']],()=>save())
 },'Subtract 0.4 seconds from the wrist log. Compare 12.2 seconds with 12.0.')
}
function optics(){
 g.laser=true;g.tool=2;note('403 · Laser','The tracking handpiece controls a virtual laser in the visor. Tap a training target repeatedly. No charge limit.')
 scene([['403','Kit connects the tracking handpiece. A red line appears in his visor.'],['KIT','The simulator’s still responding. I can use this to finish the session.']])
}
function rescueMei(){
 choose('406 · Free the rack','Mei points to a heavy recording rack on castors. “It rolled off the stop when the floor shook. Don’t let it come back on me.”',['Pull on the cables','Brace it and set the brakes','Move the monitor'],1,()=>{
  g.mei=true;g.med++
  note('Mei · April recording','Mei recovered Kit’s own pre-study hand and wrist traces. The Neuropixels data are separate animal recordings. They cannot reconstruct a person’s thoughts.')
  scene([['406','Mei pulls her foot free and takes a sealed dressing from the first-aid box. She hands it to Kit.'],['MEI','You found the brake quickly. You’re unusually sharp tonight.','mei'],['KIT','I could feel the click in my hand before I reached for it.','kit'],['MEI','Let me check your old hand traces. I kept the April baseline on this machine, separate from the Neuropixels recordings. I’ll meet you at 424.','mei']],()=>save())
 },'The wheels need to stay still while Mei slides her foot out.')
}
function rescueBo(){
 if(foes().length)return tell('Clear the training target first.')
 g.bo=true;note('Bo · Controller','Bo retrieved the service controller. It can isolate the wristband from the replay. Mei has the baseline to check Kit’s recovery.')
 scene([['402','Kit clears the shared target and releases the trolley brake. Bo eases his knee free.'],['BO','I took you back to the meeting room. You kept tapping your wrist and saying you wanted to see the water.','bo'],['KIT','Why didn’t you disconnect the band?','kit'],['BO','I did. It paired itself again. I came here for the service controller. I’ll take it to 424 and cut the feed at the source.','bo']],()=>save())
}
function victory(){
 g.down=true;g.clean=!!(g.mei&&g.bo);g.en[13]=[];stop();aim=null;p.x=0;p.y=.38
 scene([['424','The figure disappears. Across the room, No. 39 lifts one arm against the glass.'],
 ...(g.clean?[
 ['BO','I’ve isolated the band. No more pulses. Kit, put your hand flat on the table.','bo'],
 ['MEI','Your fingers still twitch at the old interval. Try following my hand. I’ll keep changing the rhythm.','mei'],
 ['424   /   TWELVE MINUTES LATER','Mei compares the new trace with Kit’s April recording. This time, when she stops, so does he.'],
 ['KIT','I can still remember what the salt tasted like. I don’t taste it now.','kit']
 ]:[
 ...(g.bo?[['BO','The controller is off. Without your old recording, I can’t tell whether your movements are back to normal.','bo']]:g.mei?[['MEI','I have your old recording, but the band keeps reconnecting. Bo had the controller.','mei']]:[['424','The screen goes dark. A small blue light blinks on the wristband.']]),
 ['KIT','My hand’s steady. I think I’m fine.','kit']
 ]),
 ['PUBLIC ADDRESS','Storm surge at the seawall. Lifts suspended. Take the south stairs to the first floor and use the covered walkway.']
 ],()=>{g.escape=true;g.left=135;note('Evacuation','Leave via 422 and the south stairs. On 1/F, release the walkway shutter from dissection hall 101. Cross the bridge and car park to the pier.');save()})
}
function ending(){movie(g.clean?'return':'crossing',()=>{mode='results';stop()})}
function objects(){
 let list=[],add=(x,y,name,use,z=1)=>list.push({x,y,name,use,z})
 switch(g.room){
 case 0:if(!g.log)add(-1.67,-.99,'Phone · call log',()=>{g.log=true;scene([['PHONE','21:48 · Transfer confirmed. 22:16 · Nine missed calls from Chan. A reminder reads “Pick up staff card · 440”.']])});break
 case 2:if(!g.badge)add(-1.11,2.04,'Card · outbox',office);break
 case 3:if(!g.pack)add(-1.48,1.73,'Dressings +2',()=>{g.pack=true;g.med+=2;tell('Two dressings added')});break
 case 5:if(!g.mei)add(1.52,1.42,'Mei · rack brake',rescueMei);break
 case 6:if(!g.bo)add(-1.63,-1.95,'Bo · trolley',rescueBo);break
 case 8:if(!g.laser)add(.88,-1.4,'Tracking laser',optics,1.38);break
 case 9:if(!g.scan)add(1.06,2.45,'Clock reference',()=>g.sample?timing():tell('Retrieve the playback in 405 first.'),1.86);break
 case 10:if(!g.sample){
  add(.22,4.29,'Blind control',()=>g.water?closeBlind():tell('Check the alarm in 422 first.'),1.7)
  if(g.closed)add(3.06,-2.16,'Room light',()=>{g.dark=!g.dark;cue('puzzle');tell(g.dark?'Light off · check the playback desk':'Light on')})
  add(-2.56,3.65,'Playback desk',playback,1.65)
 }break
 case 12:if(!g.caseSeen)add(-1.83,2.56,'Case 39',inspectCase,1.36);else if(!g.water)add(3.04,.07,'Backup pump',pump,1.45);break
 case 16:if(!g.release)add(-1.78,5.66,'Shutter release',()=>{cue('knob');g.release=true;tell('Walkway open');save()});break
 case 19:add(.89,.72,'Board ferry',ending);break
 }
 return list
}
