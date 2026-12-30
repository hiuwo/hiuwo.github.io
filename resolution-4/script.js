// Every scene has its own staging and completion callback. Skipping runs that same callback once.
let film=null
function scene(lines,after=()=>{}){
 closeUI();clearMotion()
 film={lines,index:0,t:0,after}
}
function nextScene(skip=false){
 if(!film)return
 if(!skip&&++film.index<film.lines.length){film.t=0;return}
 const finish=film.after;film=null;finish()
}
function logNote(name,text){g.files[name]=text}
function inspect(s,name,text){
 g.done[s]=true;logNote(name,text);message(name,text)
}
function intro(){
 scene([
 ['450   /   Meeting room','My name is Kit Lau. I run the imaging lab at a marine research centre in Hong Kong. Tonight I woke up on the floor of our meeting room.','wake'],
 ['Kit','The projector was still on. I could hear myself giving the same talk I’d given to a class of eleven-year-olds this morning.','wake'],
 ['Kit   /   School visit recording','“See that little red octopus? We call her Number 39. She came up on a camera we sent down nearly three kilometres.”','animal'],
 ['Kit   /   School visit recording','“She’s the third of her kind anyone’s ever seen alive. For four months I’ve been teaching her how to open this box.”','animal'],
 ['Child   /   Recording','“Why’s she giving you the lid?”','animal'],
 ['Kit   /   Recording','“Because she knows I’ll put the crab back in. I think she’s got me trained.”','animal'],
 ['450   /   22.16','The children laugh. The film starts again. My phone is buzzing on the table.','wake']
 ],()=>{g.p.sit=0;save()})
}
function phone(){
 scene([
 ['Dispatch   /   Voice message','Kit, it’s Yan at the pier. I got your request to take 39 offshore tonight. Are you sure? The last ferry leaves in half an hour.'],
 ['Dispatch','I’ve held a place for you. If you’ve changed your mind, cancel the order at the tank before the cargo lift comes up.'],
 ['Kit','She’d never survive the trip in a transport box. I wouldn’t have signed that.'],
 ['Kit','There’s a copy of every order in the gallery. I want to see my signature.']
 ],()=>{g.done.phone=true;logNote('Dispatch message','Find the order in 405. Cancel at the tank in 413 before the ferry leaves.');save()})
}
function order(){
 scene([
 ['Transfer order   /   21.52','One live octopus, specimen 39. Destination — offshore release. The signature is mine. So is the little ink blot where my pen always catches.'],
 ['Kit','I remember sitting down to edit the school video at nine. I don’t remember getting up.'],
 ['Access log','The cargo route runs through the anatomy wing. To open it, scan the seal on the transport case in 404.'],
 ['Kit','My access pass is in the darkroom. I left it under the slide viewer.']
 ],()=>{g.done.notice=true;logNote('Cargo route','Collect the pass from the slide viewer in 401. Check the case in 404. The gold door in 405 leads to Anatomy.');save()})
}
function taste(){
 scene([
 ['Kit','The rain’s getting in. I run a fresh batch of artificial seawater through the mixer.'],
 ['Kit','Still a little thin. I adjust it again. There. Exactly right.'],
 ['Kit','I wipe my mouth on my sleeve. Then I look down at the sample bottle.'],
 ['Kit','I haven’t even taken the cap off.'],
 ['Kit','On the monitor, 39 pulls an arm away from the inlet. The taste goes with it.','animal']
 ],()=>{g.done.mix=true;save()})
}
function caseOpen(){
 scene([
 ['Case 39','The security seal is intact. Through the inspection window I can see a clean, dry towel.'],
 ['Kit','No water. No animal. Just my coat, folded up like a pillow.'],
 ['Kit','A man’s reflection moves across the glass. He’s wearing it.']
 ],()=>{
 g.done.tag=true;spawn('404',4.4,1.35)
 scene([['Kit','He raises his hand. I feel my fingers start to rise.','enemy'],['Kit','I flick a plastic tip at him with my pipette. It goes straight through his chest. For a second the whole figure flickers.','enemy'],['Mei   /   Intercom','Kit? I’m trapped in the archive, room 406. Bo went through Anatomy to the donor hall. I heard a crash and then his radio cut out.']],()=>{logNote('Case seal','Seal accepted. The gold door in 405 is open. The figures vanish when hit. Tap one to fire.');save()})
 })
}
function rescueMei(){
 scene([
 ['Mei','You got the shutter up! I’ve been trying to line those two traces up for twenty minutes. You barely looked at them.'],
 ['Kit','I could see where they’d meet. Like when you catch a ball.'],
 ['Mei','Kit, you came in here an hour ago. You pulled the shutter down on me. Then you asked how long people can breathe underwater.'],
 ['Kit','I’m sorry. The last thing I remember is the meeting room.'],
 ['Mei','All right. Let’s get a recording from before this started. Remember when you volunteered for our Neuropixels study? Your file is over at that desk. Look for the recording before she arrived on 12 May.'],
 ['Mei','I can use it to work out what’s changed. I’ll take the service stairs to 413 and meet you at the optical chair.']
 ],()=>{g.mei=g.done.mei=true;logNote('Mei’s request','Copy Kit’s own Neuropixels recording from before the Tern brought No. 39 ashore on 12 May. The archive desk is in 406.');save()})
}
function rescueBo(){
 scene([
 ['Bo','Easy. Lift the rail just a little higher. That’s it. I can get my foot out.'],
 ['Kit','What happened?'],
 ['Bo','Somebody rolled a trolley at me. I thought it was you. Then I saw you standing at the other end of the hall.'],
 ['Kit','Did you see where the other one went?'],
 ['Bo','Straight through a locked door. I’m beginning to think you and I are seeing things she wants us to see.'],
 ['Bo','I’ll take the service stairs to 413 and warm up the brain interface. With Mei and a clean recording, we might be able to give you back control.']
 ],()=>{g.bo=g.done.bo=true;logNote('Bo’s plan','Bo operates the optical chair. Mei needs a clean human recording to guide the session.');save()})
}
function recording(){
 scene([
 ['Security video   /   21.49','The footage shows me at the keyboard in 413. My left hand is gripping the desk. My right hand is filling out the transfer form.'],
 ['Kit   /   On tape','“If you can hear me, put your arm on the glass.”','animal'],
 ['Kit','She does. I rewind the tape and turn the sound up.'],
 ['Kit','I can hear the rain and the clack of the keys. My lips never move. Those words are coming from inside my head.'],
 ['Kit','I’ve spent months waiting for her to understand me. How long has she been able to answer?']
 ],()=>{g.done.log=true;logNote('Security video','No. 39 answered a question I never said aloud. She can hear my thoughts and move my hand.');save()})
}
function confrontation(){
 g.fighting=true;spawn('413',5.34,5.05,true);g.charge=12
 scene([
 ['Dispatch terminal','ORDER CANCELLED. Cargo lift returning to ground floor.'],
 ['Kit','She’s still in the tank. The lift doors are shut. So why can I feel the deck of a boat moving under my feet?','animal'],
 ['Kit','My reflection steps away from the glass. There are arms growing out of the back of my coat.','boss'],
 ['No. 39','I remember the weight of the water. There was no glass. I could go as far as I liked.','boss'],
 ['Kit','I know. I’m trying to get you home alive.'],
 ['No. 39','I have watched you open every door between here and the sea. I can do it now.','boss'],
 ['Kit','She never meant to travel in the box. She meant to travel in me.']
 ],save)
}
function cleared(){
 g.fighting=false;g.won=true;g.clean=!!(g.bo&&g.mei&&g.copy)
 g.foes={};g.target=null
 let lines=[
 ['Kit','The beam catches the eyes in my own face. The figure comes apart like a reflection in broken water.'],
 ['Kit','In the tank, 39 is curled up in her usual corner. I reach for the lift. My hand turns back towards the glass.','animal']
 ]
 if(g.clean)lines.push(
 ['Mei','Kit, come and sit down. I’ve got the Neuropixels recording we made in April. You hadn’t even met her then.','treat'],
 ['Bo','The optical brain interface is ready. Rest your hand on the arm of the chair.','treat'],
 ['Mei','Here’s what’s happening. Every time you try to move, a second group of cells fires first. That’s when she takes over.','treat'],
 ['Bo','We’ll use the light to retrain those cells to fire together the way they did in April. You tell us when it feels like your hand again.','treat'],
 ['Kit','We start with one finger. It takes six tries. Then I move it twice, just to see if I can.','treat'],
 ['Mei','That last trace matches April. I can’t find her pattern anywhere. How do you feel?','treat'],
 ['Kit','For the first time all evening I can’t taste salt.','treat'])
 else lines.push(['Kit',!g.mei?'I can’t read the two patterns on the monitor. Mei could have told me which one was mine.':!g.bo?'Mei has the chair ready, but neither of us knows how to run it without Bo.':'Mei looks through the drive twice. Without my recording from April, she can’t tell where I end and 39 begins.'],['Kit','After a minute my hand stops shaking. The ferry horn sounds. I decide that’s good enough.'])
 lines.push(['Dispatch   /   22.39','Last crossing. Take the lift to the lobby and collect the shuttle key. The van’s across the footbridge.'])
 scene(lines,()=>{g.evac=200;save()})
}
function finale(){
 g.evac=0
 let voice=g.mei?'Mei':g.bo?'Bo':'Shuttle driver'
 let end=[['North Pier   /   22.47','I hand my ticket to the deckhand and step aboard. The lights of the centre are still on above the trees.','pier']]
 if(g.clean)end.push(
 ['Bo','What happens to her now?','pier'],
 ['Kit','The research vessel’s bringing a pressure chamber tomorrow. I’ll go with her, as far as the edge of the shelf.','pier'],
 ['Mei','Will you miss knowing what she’s thinking?','pier'],
 ['Kit','I watch the lights slip behind the headland.','pier'],
 ['Kit','Yes. I think I will.','pier'])
 else end.push([voice,'There’s still time to get something to eat when we dock. What do you fancy?','pier'],['Kit','I think I wanna have some shrimp and crab tonight.','pier'])
 scene(end,results)
}
function goal(){
 let d=g.done
 return !d.phone?'Check the phone on the table':!d.notice?'Read the order in 405':!d.slide?'Find your pass in 401':!d.mix?'Restore the water in 404':!d.tag?'Inspect the case in 404':!d.spine?'Clear the way through 422':!d.log?'Watch the footage in 424':!d.gun?'Power the laser in 424':g.fighting?'Break the double':!g.won?'Cancel dispatch in 413':!d.keys?'Collect the key in the lobby':!d.van?'Cross the bridge to the van':'Board the ferry'
}
function barred(to){
 let d=g.done
 if(g.fighting)return 'The double is between you and the exit.'
 if(g.id==='413'&&to==='424')return 'The research wing has closed for the night.'
 return ({'405':!d.phone&&'My phone is still ringing.','401':!d.notice&&'Check the transfer order in the gallery first.','404':!d.slide&&'I left my pass in the darkroom.','422':!d.tag&&'I need the transport seal from 404.','424':!d.spine&&'Both figures are blocking the passage. The teaching skeleton might move them.','413':!(d.log&&d.gun)&&'Check the video and collect the laser first.',G:!g.won&&'Cancel the transfer first.',B:!d.keys&&'Take the key from reception.',F:!d.van&&'Use the key on the white van.'})[to]
}
function puzzle(title,description,values,choices,check,win){
 function show(note=''){
  menu(title,description,choices.map(([name,f])=>[name,()=>{f(values);sound('tick');show()}]).concat([['Test',()=>{
   if(!check(values)){sound('locked');return show('Try again')}
   closeUI();sound('solve');win()
  }]]))
  ui.meter=values.slice();ui.note=note
 }show()
}
function use(s){
 let id=s.id,d=g.done
 if(id==='phone')return phone()
 if(id==='diary')return inspect(id,'Field diary','12 May. The Tern brought us a deep-sea octopus today. She was the 39th animal in the survey. By lunchtime she could open a childproof lid. By dinner she was putting it back on.')
 if(id==='notice')return order()
 if(id==='tips'||id.startsWith('supply')){g.tips+=10;d[id]=true;return toast('10 pipette tips')}
 if(id==='aid'||id==='med'){g.aid+=2;d[id]=true;return toast('2 dressings')}
 if(id==='voice')return inspect(id,'Message to myself','“If you’re listening to this, find Mei in 406. Bo went to look for her through the donor hall. Don’t get on that boat until you’ve seen them both.”')
 if(id==='switch'){
 g.dark=!g.dark;sound('tick')
 if(g.dark&&!d.slide){g.seen=true;return message('Afterglow','Three marks on the viewer glow in the dark. A ring, a cross, then a ring. I’ll need the lights back on to read the keys.')}
 return toast(g.dark?'Lights off':'Lights on')
 }
 if(id==='slide'){
 if(!g.seen||g.dark)return message('Slide viewer',g.dark?'The buttons are too dark to read.':'My pass is in the locked drawer. The combination is painted in luminous ink. Try the light switch.')
 return puzzle('Slide viewer','Enter the three marks in order.',['–','–','–'],[['Ring',v=>v.push(v.shift()&&'O')],['Cross',v=>v.push(v.shift()&&'X')]],v=>v.join('')==='OXO',()=>{d.slide=true;d.switch=true;toast('Access pass · 404')})
 }
 if(id==='mix')return puzzle('Mixer','The two gauges must meet at 4. Each turn shifts one mark between them.',[1,7],[['Turn left',v=>{if(v[1]){v[0]++;v[1]--}}],['Turn right',v=>{if(v[0]){v[0]--;v[1]++}}]],v=>v[0]===4,taste)
 if(id==='tag')return d.mix?caseOpen():message('Transport case','The safety catch is locked until the seawater alarm clears.')
 if(id==='mei')return puzzle('Shutter fault','Mei is trapped. Rotate the lower row until each pair adds up to eight. The top row reads 2, 5, 7, 4.',[1,4,6,3],[['Shift left',v=>v.push(v.shift())],['Shift right',v=>v.unshift(v.pop())]],v=>v.join('')==='6314',rescueMei)
 if(id==='record'){
 if(!g.mei)return message('Archive','Mei is calling from between the servers. I should get her out first.')
 return menu('Volunteer K. Lau','No. 39 arrived on 12 May. Choose a session from before contact.',[['18 April',()=>{g.copy=d.record=true;logNote('18 April','Human reference secured.');save();message('Copy complete','I have my own Neuropixels recording from April.')}],['20 May',()=>message('Paired session','I had already been working with 39 for eight days.')]])
 }
 if(id==='class')return inspect(id,'Class photo','A row of students stands behind the skeleton. Everyone is facing the camera. On the back, someone has written “Three steps forward, then kneel.”')
 if(id==='spine')return skeleton()
 if(id==='bo')return puzzle('Trolley jack','Bo’s leg is pinned. Raise both sides to 5. The left pump raises both sides. The right raises only the right side.',[2,1],[['Left pump',v=>{v[0]++;v[1]++}],['Right pump',v=>v[1]++],['Release',v=>v.splice(0,2,2,1)]],v=>v[0]===5&&v[1]===5,rescueBo)
 if(id==='log')return recording()
 if(id==='gun')return puzzle('Beam splitter','Set both mirrors to 90°. Turning the first mirror also turns the second.',[0,270],[['Mirror A',v=>{v[0]=(v[0]+90)%360;v[1]=(v[1]+90)%360}],['Mirror B',v=>v[1]=(v[1]+90)%360]],v=>v.every(a=>a===90),()=>{d.gun=g.laser=true;g.charge=12;message('Scan laser','Tap a figure to fire. The laser recharges between shots. Switch back to the pipette in Inventory.')})
 if(id==='view')return inspect(id,'Tank log','39 is still in her tank. Every time I blink, her skin turns white.')
 if(id==='cancel'){d.cancel=true;return confrontation()}
 if(id==='keys'){d.keys=true;return toast('Shuttle key')}
 if(id==='van'){d.van=true;return scene([['Driver','Get in. The pier’s just down the ramp.'],['Kit','He waits until I fasten my belt before he pulls away. I keep both hands where I can see them.']],()=>moveTo('F','P'))}
 if(id==='board')return finale()
}
