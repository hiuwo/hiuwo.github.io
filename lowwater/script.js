const films={
 dinner:['Pok Fu Lam  ·  Friday, 21:10\nThe rain has closed the coast road. The last ferry leaves at eleven.','Yan: I fell asleep at my own farewell dinner. Three months of night shifts finally caught up with me.','Ma: Saved you a box of rice. No prawns. I remember what happened at the Christmas party.','Yan: Even the smell turns my stomach. Where’s Pak? He promised me a lift to the pier.'],
 clear:['Forty minutes earlier  ·  Room 401\nLea: Stay with us, Yan. You asked us to bring you here.','Yuki: The chair can only record. Tell me about the Christmas party. What happened when they brought out the prawns?','Yan: I threw up in Ma’s umbrella. He still makes me buy him a new one every Christmas.','Six weeks later  ·  Yan has had no more lapses. The lab now observes No. 39 by camera alone.'],
 supper:['Ho: Watch your step. You’re the last one out of the building.','Ho: Long night? My sister’s got a little place by the ferry stop. What do you fancy?','Yan: I think I wanna have some shrimp and crab tonight.','The next morning, Yan can recall every stone on the bottom of the tank. He cannot remember the dinner in Room 450.']}
const names={yan:'Yan',ma:'Mr Ma',pak:'Pak',lea:'Lea',yuki:'Yuki',ho:'Captain Ho',n:'',sing:'Sing'}
const goals=['Talk to Ma about Pak','Find Pak on the stairs','Take Pak to first aid in 101','Find the earlier report in 102','Compare the drawings with Yuki in 101','Check on Ma in the atrium','Take the lift to the duty log in 440','Review the recording in 401','Cross the bridge to 403','Recover the image in 404','Recreate the view in 405','Check the shipment in 422','Isolate the tank in 424','Reach the ferry via the loading court']
const plan=[[0,1],[1,2],[2,5],[5,2],[2,6],[6,7],[7,8],[8,7],[9,12],[12,13],[13,4],[4,14],[14,15],[16,17]]
function goal(){let s=S.step,r=S.room;if(r===15&&!S.won)return 'Break the grip · tap the figure';if(s===10&&r===4)return !S.blind?'Lower the blackout blind':!S.dark?'Switch off the room light':'Review the viewing arena';if(s===8&&r===8)return 'Return through 440 to the bridge';if(s===13&&r===17)return 'Speak to Captain Ho';return goals[s]}
function journal(title,body){S.notes[title]=body}
function progress(step,title,body){S.step=step;if(title)journal(title,body);save('checkpoint')}
function points(i){
 const a=[],s=S.step
 function put(x,y,name,key,id='',z=1){a.push({x,y,name,key,id,z})}
 switch(i){
 case 0:if(s===0)put(2.17,3.88,'Ma','dinner','ma');put(1,1.65,'Tea trolley','tea');put(3.61,3.23,'Farewell card','card');break
 case 1:if(s===1)put(2.83,5.35,'Pak','pak','pak');if(s===1)put(3.13,7.36,'Ma','follow','ma');if(!S.kit)put(3.89,4,'Dressings','kit');break
 case 2:if(s<7)put(2.07,3.07,'Yuki','triage','yuki');if(s>=2&&s<5)put(3.95,4.2,'Pak','rest','pak');put(5.8,1.37,'Donor table','donor');break
 case 3:if(!S.towel)put(3.94,5.8,'Clean towel','towel');put(.73,3.84,'Sink','sink');break
 case 5:put(1.32,6.74,'Incident book','book');put(3.2,3.43,'Specimens','jar');break
 case 6:if(s===5)put(4.75,4.58,'Ma','ma','ma');put(7,3.95,'Ferry notice','notice');break
 case 7:put(1.02,3.66,'Duty ledger','ledger');put(3.18,2.5,'Desk calendar','desk');break
 case 8:put(3.58,3.84,'Recording chair','chair', '',1.55);if(s===7)put(5.55,4.63,'Lea','lea','lea');break
 case 9:put(3.83,5.14,'Pak’s jacket','jacket');break
 case 10:if(!S.yuki)put(2.13,4.42,'Yuki','saveY','yuki');put(3.61,2.9,'Probe rig','probe');break
 case 11:if(!S.lea)put(5.58,4.67,'Lea','saveL','lea');if(!S.aid)put(6.88,4.68,'Dressings','aid');break
 case 12:put(3.48,3.89,'Alignment laser','optic');break
 case 13:put(2.58,1.71,'Contact sheet','image');break
 case 4:put(.88,4.52,'Blackout blind','blind');put(4.16,6.3,'Lamp switch','lamp');put(2.5,2,'Viewing arena','arena');break
 case 14:put(3.32,3.05,'Transport drum','drum');put(3.43,7.41,'Seawater','water');break
 case 15:if(S.won)put(3.01,6.47,'Covered tank','pool');break
 case 16:put(2.75,2.79,'Shuttle van','van');break
 case 17:put(3.8,3.83,'Captain Ho','ho','ho')
 }
 return a
}
function gate(i,j){
 let s=S.step
 if(s===13)return [14,16,17].includes(j)?'':'The evacuation route runs through the loading court.'
 if(j===16)return 'The storm shutters are down. The evacuation release is inside 424.'
 if([i,j].includes(1)&&[i,j].includes(4)&&s<11)return 'The blackout latch is set from inside 405.'
 if([i,j].includes(12)&&[i,j].includes(14)&&s<12)return 'The wet room is bolted on the other side.'
 if(j===15&&s<12)return 'Check the transport drum before going in.'
 if(i===15&&!S.won)return 'I have to get the cover down.'
 if(j===14&&s<11)return 'I need to find out what they saw.'
 if(j===4&&s<10||j===13&&s<9||j===9&&s<8||j===10&&s<8||j===8&&s<7||j===7&&s<6||j===6&&s<5||j===5&&s<3||j===2&&s<2||j===1&&s===0)return goal()+'.'
 return ''
}
function use(p){
 if(p.dest!=null)return travel(p)
 let s=S.step
 const tell=t=>talk('yan|'+t),done=(...a)=>()=>progress(...a)
 switch(p.key){
 case 'dinner':return talk(['ma|He left his keys in the van. I found him sitting on the stairs, soaking wet.','yan|I’ll get him. Is the first-aid post still downstairs?','ma|Anatomy hall. I’ll come with you. He didn’t seem to know who I was.'],done(1))
 case 'follow':return tell('There he is, by the steps.')
 case 'card':return tell('“Enjoy the new job. Please leave the good stapler.” Twenty signatures, all in Pak’s handwriting.')
 case 'tea':return tell('Still warm. I can taste salt on my lips even before I take a sip.')
 case 'pak':return talk(['pak|Could you stand in front of that light? Just there. Thanks.','yan|Pak, you’re shivering. How long have you been here?','pak|I was looking for somewhere small enough. That sounds stupid when I say it out loud.','ma|I’ve got his other arm. Take us down to 101.'],done(2))
 case 'kit':case 'aid':S[p.key]=true;S.med++;return tell('A sealed dressing. I’ll put it in my bag.')
 case 'towel':S.towel=true;return tell('A thick cotton towel. Big enough to keep somebody warm.')
 case 'sink':return tell('The tap water tastes normal. A moment later the salt is back.')
 case 'donor':return tell('The teaching tables are covered. Someone has cleared the far bench for first aid.')
 case 'rest':return talk('pak|Tell Ma the van’s in the loading court. He keeps asking me where I parked it.')
 case 'triage':
 if(s===2)return talk(['yuki|That’s three people with nausea and a splitting headache. Did Pak eat the seafood?','yan|He missed dinner. Who else is sick?','yuki|Ma and a student who went home on Wednesday. She drew something when she came round. Pak’s just drawn it too.','yuki|I filed her report in the archive behind us. Could you bring it here? I’ll stay with him.'],done(3,'First aid','Wednesday, a student. Friday, Ma and Pak. Pak ate nothing at the dinner.'))
 if(s===4&&!S.match)return sketches();if(s===4)return talk(['yan|Two blue bowls. Same chip out of the rim. Even the three stones are in the same place.','yuki|They’ve never met. The student said she was looking up from inside it.','pak|That’s where I was too. I can still feel the stones against my back.','yuki|Ma went to get the van. Check the atrium. I’ll take Pak upstairs with me. I want to see who else was on duty.'],done(5,'Two accounts','Both drawings show a chipped blue bowl and three stones seen from below. Neither person could explain where it was.'))
 return talk(s===3?'yuki|The book’s on the back shelf in 102.':'yuki|I’m going to 406 to get our shift sheets. Find Ma first.')
 case 'book':if(s===3)return talk(['n|Wednesday, 16:05. Student found under a desk. No fever or loss of consciousness.','n|On the back, a pencil sketch. A blue bowl with a chip in the rim. Three white stones.','yan|She’s written “Please don’t lift it up” four times.'],done(4,'Wednesday’s sketch','The student drew the view from beneath a chipped blue bowl. “Please don’t lift it up.”'));return tell('The rest of the book is years of small cuts and fainting spells.')
 case 'jar':return tell('A preserved cuttlefish. A teaching label points to its W-shaped pupil.')
 case 'ma':return talk(['ma|Yan, help me push the sofa against the glass. They’ll see us in here.','yan|Who will? Ma, that’s the reflection of the exit sign.','ma|Don’t let them lift the bowl!','n|Ma swings his spanner. In your coat is a spring-loaded pipette from the party game. Tap Ma to bounce a tip past him and draw him away. Get to the lift.'],()=>{S.tool='tip';progress(6,'The atrium','Ma recognised me until the light swept the glass. He tried to hide the room from view. Check the duty ledger in 440.');enemy('ma',4.75,4.58)})
 case 'notice':return tell('The ferry is taking stranded staff. When the alarm sounds, leave via the covered loading court.')
 case 'ledger':if(s===6&&!S.ledger)return ledger();if(s===6)return talk(['n|Monday. A trawler brought up a live octopus in a deep-water trap. Species uncertain. Intake number 39.','yan|Three months studying common octopuses. On my last week we got one I couldn’t even identify.','n|Tuesday. No. 39 opens the food box after watching one demonstration. By dusk half the department has been in to see it.','yan|The student, Ma, Pak. All signed in before they got sick. I did too. Lea was recording volunteers next door.'],done(7,'Visitors to 405','All three watched No. 39 solve a food box. Dozens of others visited and felt fine. Which visits were different?'))
 return tell('I signed in every night this week. I don’t remember Thursday.')
 case 'desk':return tell('My last shift is circled in red. Underneath, in my handwriting, “Return to the water.”')
 case 'chair':case 'lea':if(s===7)return talk(['lea|You asked me to record you yesterday. You were worried you’d been losing time.','yan|In the big chair? I thought you were still trying to build a brain–computer interface.','lea|We are. All this does is record electrical activity. I can’t tell what you’re thinking. Listen to the room microphone.','n|Thursday, 22:14. Your own voice, very softly. “There’s a crack above me. I can get one arm through.”','lea|Yuki’s in 406. I’m going to Surgery for blankets. Grab the alignment light in 403. We need it to read the old optical viewer in 404.'],done(8,'Recording · Thursday','I described the inside of the bowl the night before I saw either drawing. Yuki is in 406. Lea went to 402.'))
 return tell('A head rest, electrodes and banks of amplifiers. Yesterday I sat here for forty minutes.')
 case 'probe':return tell('A delicate probe under a microscope. The empty transport case is labelled Neuropixels.')
 case 'saveY':return talk(['yuki|I lost Pak on the bridge. Then I found myself on the floor, counting my arms. Yan, please keep talking.','yan|We used to count the ferries from the office. Remember the day we got to nine?','yuki|Eight. You counted the same one twice. Wait. I know where I am again.','yuki|You spotted the pattern in the shifts that fast? You’re sharp today. Here, look. Only people who watched through the open blind got sick.','yan|Wait in 401. If it happens to me, ask me about something only I could remember.'],()=>{S.yuki=true;journal('Yuki · safe','Direct views through the open blind match the cases. A familiar question helped Yuki come round. She is waiting in 401.');save('checkpoint')})
 case 'saveL':if(!S.towel&&!S.med)return talk('lea|I cut my hand on the cabinet. Is there a dressing in that first-aid tray?')
 return talk(['lea|My hands won’t stop shaking. I tried to crawl under the table.','yan|Here, press this against the cut. Can you walk as far as the recording suite?','lea|If we keep the blind down, yes. I’ll get the others out through the service stairs.','yan|If I come out of the tank room confused, take me to the chair. Stay with me until I know where I am.'],()=>{if(S.towel)S.towel=false;else S.med--;S.lea=true;journal('Lea · safe','Lea can lead the others out and bring me to the recording suite.');save('checkpoint')})
 case 'jacket':return tell('The pockets are full of wet pebbles.')
 case 'optic':if(s===8)return talk(['yan|A battery-powered alignment laser. This fits the viewer next door. I can also use the spot to lead Pak away from the glass.','n|Laser equipped. Tap a threat to draw its attention away.','yan|The viewer has a strip of negatives in it. Let’s see what happened before the camera went dark.'],()=>{S.tool='laser';progress(9)});return tell('The alignment cradle is empty.')
 case 'image':if(s===9&&!S.viewer)return talk(['yan|Three bolts in twelve seconds. I think I know the order.','n|A note in your handwriting is taped to the viewer. “Each time I sleep, I wake up knowing how to do something I watched it do.”'],()=>{S.viewer=true;puzzle()});if(s===9)return puzzle();return tell('The contact sheet shows No. 39 turning towards the observation window.')
 case 'blind':S.blind=!S.blind;fx('switch');return tell(S.blind?'Blind lowered. The observation glass is covered.':'Blind raised. The city lights spill across the monitor.')
 case 'lamp':S.dark=!S.dark;fx('switch');return tell(S.dark?'Room lights off.':'Room lights on.')
 case 'arena':if(s!==10)return tell('The food box is open. I remember opening it. From the inside.')
 if(!S.blind||!S.dark)return tell('Glare on the low-light replay. I need the blind down and the room lights off.')
 return talk(['n|On the recording, No. 39 presses one eye to the glass. Across the room, Pak ducks under a bench.','yan|I know what he saw. Blue over my head. Three stones under me. But there’s no bowl in this room.','yan|The original shipping drum is in 422. I never saw inside it.'],done(11,'Playback','The octopus approached the window just before Pak crouched. Was the bowl in its original shelter?'))
 case 'water':S.salt=true;return tell('I fill a jug at the sink. I can taste the water without drinking it. Too fresh. The meter agrees. How did I know?')
 case 'drum':if(s===11&&!S.salt)return tell('The liner is stiff with salt. I need some of the fresh seawater by the sink to loosen it.')
 if(s===11)return talk(['n|Beneath the transport liner lies an upturned blue bowl. A crescent is missing from the rim. Three white stones roll out.','yan|The crew transferred it through a hose. Nobody here saw the inside of that drum.','yan|That memory belonged to the octopus. It got into Pak’s head. Into mine. Now I want to get back under that bowl.','yan|I need to close the tank cover before anybody else looks in.'],done(12,'The transport drum','The drawings match the animal’s old shelter, down to the broken rim. We are remembering things that only No. 39 experienced.'))
 return tell('The stones are dry now.')
 case 'pool':return tell('The animal is alive below the opaque cover. I can hear the pumps again.')
 case 'van':return tell('The van doors are open. Everyone who could walk has gone down to the ferry.')
 case 'ho':return ask('Board the ferry?','The last crossing leaves now.',()=>movie(S.yuki&&S.lea?'clear':'supper',results))
 }}
