export const COATS=[
 {name:'Sumi',label:'Black',file:'black',color:'#17191c'},{name:'Mikan',label:'Ginger',file:'ginger',color:'#d58b46'},{name:'Yuki',label:'White',file:'white',color:'#e5dfce'},{name:'Mii',label:'Calico',file:'calico',color:'#d6ae87'},{name:'Hachi',label:'Tuxedo',file:'tuxedo',color:'#23232b'}
];
// The suspect's anomalous observation is not the answer alone. Other inhabitants
// establish the physical or contextual rule that the disguise has broken.
const actor=(name,description,{suspect=null,height=1.65,kind='person',walk=true}={})=>({name,description,anomaly:suspect,height,kind,walk:kind==='person'&&walk});
const odd=(type,clue)=>({type,clue});
const prop=(name,description,height,suspect=null)=>actor(name,description,{kind:'prop',height,suspect});
const m=(name,style,wind,damage,window,open,extra={})=>({name,style,wind,damage,window,open,...extra});
export const LEVELS=[
{
 name:'The rain that repeats',place:'Machi shopping street',jp:'商店街の雨',yokai:'Kasa-obake',yjp:'傘おばけ',enemy:'kasa',seal:'Angle',shape:[[.18,.23],[.79,.23],[.50,.81]],
 intro:'The grocer closes, a bicycle bell rings, the shop lights flicker, and the shopping street starts again. The rain never stops. Something among the pedestrians has borrowed a familiar shape.',
 win:'The grocer leaves a warm taiyaki beside the cat. For the first time, the rain falls towards tomorrow.',loss:'A student pats you dry beneath an umbrella. The shops reopen, but a giggle remains in the rain.',escape:'A kind student lends you a tiny umbrella before the road opens.',
 puzzle:{question:'Which rule of the rainy street has this suspect broken?',correct:'Water follows gravity, even inside a kekkai.',options:['Water follows gravity, even inside a kekkai.','Shop curtains are replaced at closing time.','Everyone must leave before the school bell.'],hint:'Look at the rain itself. Someone else may have noticed how water behaves.'},
 scene:{width:3.3,wall:6.3,horizon:.43,floor:3.6,facade:7.5,fog:'#9aaeb3',light:.91},
 duel:{hp:42,player:44,evade:.28,idle:[1.15,2.25],counter:13,recover:.66,moves:[m('Canopy fold','tilt',1.02,6,.33,1.40),m('Sudden snap','snap',.66,5,.27,1.25)]},
 actors:[
 actor('Schoolboy with umbrella','“I should have left school earlier. My umbrella is soaked.”',{suspect:odd('rain','His sleeve is wet, but the drops on the umbrella briefly travel towards its crown.'),height:1.61}),
 actor('Student in yellow raincoat','“The gutter is overflowing. Watch your paws near the bakery.”',{height:1.55}),
 actor('Greengrocer','“Rain since noon. Even under the awning the gutter runs downhill, as always.”',{height:1.67}),
 actor('Delivery courier','“Last parcel. I have to return the empty crate.”',{height:1.72}),
 actor('Neighbour with violet umbrella','“The paper lanterns look pretty in the puddles, don’t they?”',{height:1.54}),
 actor('Salaryman','“The bus stop is just around the corner, if I can ever get there.”',{height:1.75}),
 prop('Paper umbrella outside the shop','A closed umbrella is propped by the shop. Water gathers at its lowest rib.',1.12,odd('rain','A small line of water creeps up the handle, then vanishes at the tip. It happens between the usual drips.')),
 prop('Shop signboard','A worn board reads SOLD OUT. Damp stains run down the wood.',.86)
 ]
},
{
 name:'The corridor without end',place:'Onsen inn',jp:'温泉宿',yokai:'Rokurokubi',yjp:'ろくろ首',enemy:'roku',seal:'Hook',shape:[[.20,.20],[.70,.20],[.78,.48],[.61,.76],[.37,.80]],
 intro:'The sandals, doors and lamps recur in exactly the same order. Each guest has a plausible reason to be here. Look at what the lamps reveal, rather than what the guests say.',
 win:'The innkeeper sets out a towel. You settle down for a luxurious, entirely dry cat nap.',loss:'A warm towel and a quiet room help you recover. A long shadow slips away behind the shoji.',escape:'You find a sunny patch on the tatami as the corridor uncurls.',
 puzzle:{question:'Why does the reflection matter here?',correct:'A shadow should follow the body that casts it.',options:['Guests cannot wear geta indoors.','A shadow should follow the body that casts it.','The guest with the towel has no room key.'],hint:'The lamp is steady, and the corridor has an unusual kind of witness.'},
 scene:{width:1.85,wall:2.9,horizon:.43,floor:2.2,facade:3.8,fog:'#b8a38c',light:.94},
 duel:{hp:50,player:44,evade:.41,idle:[.95,1.95],counter:13,recover:.58,moves:[m('Coiled reach','coil',1.04,8,.27,1.29),m('Neck flick','jab',.59,6,.23,1.1),m('Double reach','coil',.75,6,.25,1.2,{combo:[.53]})]},
 actors:[
 actor('Inn hostess','“A towel for room three? Certainly. The lamp is rather bright tonight.”',{suspect:odd('neck','For one heartbeat, the shadow above her shoulder takes longer to settle than the shoulder itself.'),height:1.62}),
 actor('Guest in ivory yukata','“Just back from the spring. The water is lovely.”',{height:1.59}),
 actor('Guest with bath basket','“My slippers have gone missing again, but these will do.”',{height:1.73}),
 actor('Bath attendant','“I have been carrying the same tray for an hour.”',{suspect:odd('neck','The hem of the shadow remains aligned with her feet. Higher up, something lengthens and then corrects itself.'),height:1.66}),
 actor('Innkeeper','“There is no breeze in this corridor. The lamps and their shadows are normally quite steady.”',{height:1.7}),
 actor('Guest in rose yukata','“I watched the light on the wall. Everything moved with its owner. Almost everything.”',{height:1.57}),
 prop('Wooden bath bucket','A folded towel sits on the bucket; the wet wood catches the lamp light.',.42),
 prop('Floor lantern','The lamp flame is enclosed and steady. Shadows fall in one direction.',.8)
 ]
},
{
 name:'Festival of borrowed faces',place:'Matsuri lane',jp:'祭りの夜',yokai:'Kitsune',yjp:'狐',enemy:'kitsune',seal:'Zigzag',shape:[[.20,.22],[.80,.38],[.22,.57],[.80,.77]],
 intro:'The last stall has closed, yet the festival repeats. A visitor tells a small, almost ordinary lie; you must find which story cannot possibly belong to this particular evening.',
 win:'A stallholder slips a warm fish-shaped cake into your paws. The lanterns finally go dark.',loss:'You hide behind a stall where a festivalgoer leaves a fish-shaped snack.',escape:'A visitor ties a ribbon gently to your collar as the festival ends.',
 puzzle:{question:'What makes the story impossible?',correct:'The goldfish stall emptied its tub before the final bell.',options:['The lanterns were made by the vendor’s family.','A fox mask must only be worn during fireworks.','The goldfish stall emptied its tub before the final bell.'],hint:'Compare what people claim to have done with the condition of the stalls.'},
 scene:{width:2.8,wall:3.2,horizon:.43,floor:3.3,facade:5.4,fog:'#ad8c7d',light:.98},
 duel:{hp:55,player:43,evade:.53,idle:[.75,1.65],counter:14,recover:.49,moves:[m('Tail sweep','tail',.78,8,.22,1.09),m('Fox dash','dash',.53,6,.20,1.04,{combo:[.48]}),m('Trickster feint','feint',.70,8,.21,1.08,{feint:.47})]},
 actors:[
 actor('Girl with blue fan','“I was here for the fireworks, but I stayed for the goldfish.”',{suspect:odd('tail','“I just scooped a live one after the last bell. The vendor gave it to me.” A flicker of a tawny shape trails behind her.'),height:1.55}),
 actor('Festival helper','“We emptied the goldfish tub before the last bell. It’s been dry ever since.”',{height:1.72}),
 actor('Visitor in yellow yukata','“The lanterns are from Kyoto, I think. I bought a pouch.”',{height:1.61}),
 actor('Vendor with headband','“The live fish went home before the bell, little friend. We only have paper ones now.”',{height:1.68}),
 actor('Visitor in violet yukata','“The festival crowds have been lovely tonight.”',{suspect:odd('tail','“I won another live goldfish just now, after the closing bell.” The back of the yukata momentarily catches the light strangely.'),height:1.63}),
 actor('Candy-apple guest','“The last bell rang ages ago. This apple is from before it.”',{height:1.64}),
 prop('Festival lantern','The red paper glows evenly in the warm evening air.',1.36),
 prop('Goldfish tub','The tub is dry. A few scales and a folded net are all that remain.',.5)
 ]
},
{
 name:'The train to nowhere',place:'Train platform',jp:'終電ホーム',yokai:'Noppera-bō',yjp:'のっぺらぼう',enemy:'noppera',seal:'Diamond',shape:[[.50,.16],[.82,.50],[.50,.83],[.18,.50],[.39,.28]],
 intro:'The same announcement repeats at the station. The timetable has stopped changing. The people are less reliable than the printed signs and conductor.',
 win:'The conductor lets you sit in the ticket booth. The destination board changes and the last train arrives.',loss:'The conductor finds you under a bench. You emerge with your ears slightly ruffled.',escape:'The station clock moves at last. A passenger leaves you a little souvenir.',
 puzzle:{question:'Which statement proves this traveller is not who they claim to be?',correct:'No northbound train can stop here tonight.',options:['No northbound train can stop here tonight.','The southbound service can only depart after midnight.','The platform clock is running a little late.'],hint:'The platform has an official notice. Some information is more trustworthy than a person’s memory.'},
 scene:{width:2.8,wall:3.2,horizon:.43,floor:3.4,facade:6.4,fog:'#9db2b6',light:.87},
 duel:{hp:60,player:43,evade:.61,idle:[.65,1.6],counter:14,recover:.43,moves:[m('Silent palm','jab',.46,8,.19,.96),m('Long hesitation','still',1.10,10,.22,1.02),m('False stillness','feint',.63,9,.19,1.0,{feint:.55}),m('Two palms','jab',.56,6,.19,.98,{combo:[.46]})]},
 actors:[
 actor('Woman in trench coat','“I’m waiting for my connection.”',{suspect:odd('face','“I got off the northbound train here just two minutes ago.” Under the tube light her features seem unusually soft.'),height:1.65}),
 actor('Railway conductor','“The northbound track is closed for engineering work. No train can stop on that side tonight.”',{height:1.72}),
 actor('Man in blue suit','“The last southbound train hasn’t left yet. I might still make it.”',{height:1.76}),
 actor('Student with backpack','“They keep announcing the southbound service. I’ve listened to it twelve times.”',{height:1.74}),
 actor('Older woman with groceries','“The notice went up yesterday. I checked before coming.”',{height:1.55}),
 actor('Passenger with shoulder bag','“I have rehearsal tomorrow morning.”',{suspect:odd('face','“I stepped off a northbound train from the city. It pulled in after the closure announcement.” Her image in the glass seems unfocused.'),height:1.6}),
 prop('Platform service notice','NORTHBOUND · Track closed all night. SOUTHBOUND · Last service delayed.',1.65),
 prop('Blue bench','A worn bench beneath the timetable. Only southbound passengers wait here.',.78)
 ]
},
{
 name:'The mountain folds back',place:'Torii hillside',jp:'山の鳥居',yokai:'Tengu',yjp:'天狗',enemy:'tengu',seal:'Wave',shape:[[.14,.58],[.30,.30],[.50,.58],[.70,.80],[.86,.45]],
 intro:'The same torii gate comes into view each time you climb. The dust and the stone steps remember things that the pilgrims have forgotten.',
 win:'At the summit, sunlight warms the stone. You find a cat-sized space between two cedar roots.',loss:'A kindly pilgrim carries you up the last few stairs. You nap beneath a cedar.',escape:'A breeze falls quiet and a pilgrim stops to admire you before the final gate appears.',
 puzzle:{question:'What physical inconsistency identifies the disguise?',correct:'The direction of the footprints contradicts the direction of travel.',options:['The direction of the footprints contradicts the direction of travel.','The pilgrims wear different coloured clothes.','The trail marker points toward the shrine.'],hint:'The steps retain traces of who has passed over them.'},
 scene:{width:2.2,wall:5.5,horizon:.43,floor:2.8,facade:6.3,fog:'#819a87',light:.87},
 duel:{hp:65,player:42,evade:.68,idle:[.65,1.4],counter:15,recover:.42,moves:[m('Mountain gust','fan',.94,11,.21,1.05),m('Fan flick','snap',.50,7,.18,.93),m('Crosswind','fan',.67,7,.20,1.00,{combo:[.43]}),m('False gust','feint',.80,10,.19,1.04,{feint:.63})]},
 actors:[
 actor('White-clad pilgrim','“I have been climbing for hours, as my sandals prove.”',{suspect:odd('reverse','A little dust shifts. The freshest prints point downhill while the pilgrim continues uphill.'),height:1.69}),
 actor('Hiker in green','“The dust is so fine that you can see exactly which way everyone has been walking.”',{height:1.63}),
 actor('Woman with walking pole','“I walked up these steps. My heel marks face away from the summit.”',{height:1.56}),
 actor('Mountain ascetic','“At each torii I count my steps. They tell a story.”',{height:1.75}),
 actor('Photographer','“The footprints were all facing uphill when I arrived. I took a photo.”',{height:1.72}),
 actor('Forester','“I’m hiking uphill to check the cedar trees.”',{suspect:odd('reverse','His boots make marks that face back towards the village, although he never turns round.'),height:1.74}),
 prop('Stone lantern','Moss covers the lantern. Fresh dust lies undisturbed at its base.',1.2),
 prop('Trail marker','An arrow points up the slope. A strip of dust preserves the direction of recent footsteps.',1.24)
 ]
},
{
 name:'Where the gate remembers',place:'Shrine backyard',jp:'社の裏庭',yokai:'Komainu spirit',yjp:'狛犬の霊',enemy:'komainu',seal:'Circle',shape:[[.50,.14],[.75,.25],[.86,.50],[.75,.75],[.50,.86],[.25,.75],[.14,.50],[.25,.25],[.38,.17]],
 intro:'The shrine’s back gate returns you to its courtyard. The last keeper has hidden itself among the offerings. The recently swept gravel can reveal a visitor who does not belong.',
 win:'The guardian bows. Six tiny bells ring together as you curl up under the sacred tree.',loss:'The old guardian opens the gate anyway. A shrine maiden provides a soft blanket.',escape:'The sacred rope stirs and the gate opens. You curl up beside the steps, having made it home.',
 puzzle:{question:'What reveals the real form of the final guardian?',correct:'Fresh animal paw marks appear beneath an apparently human or stone subject.',options:['The priest wore a ceremonial robe.','The purification basin is built from stone.','Fresh animal paw marks appear beneath an apparently human or stone subject.'],hint:'Listen to the caretaker and examine the newly swept courtyard.'},
 scene:{width:3.1,wall:4.9,horizon:.44,floor:3.8,facade:7.2,fog:'#8da8a2',light:.83},
 duel:{hp:74,player:45,evade:.76,idle:[.60,1.30],counter:15,recover:.45,moves:[m('Stone crushing paw','stomp',1.23,14,.22,1.13),m('Guardian rush','dash',.56,9,.18,.89),m('Threefold gate','stomp',.72,7,.20,1.02,{combo:[.49,.58]}),m('False bow','feint',.86,12,.19,1.08,{feint:.58})]},
 actors:[
 actor('Shrine maiden','“The yard has just been swept. Your tiny pawprints are the first.”',{height:1.62}),
 actor('Shrine priest','“Do not disturb the guardian statues. They have stood here since my grandfather’s time.”',{height:1.71}),
 actor('Caretaker with broom','“I swept the gravel before the evening prayer.”',{suspect:odd('paws','A broad four-toed impression appears where his sandal should have landed. The broom soon hides it.'),height:1.68}),
 actor('Visitor with omikuji','“I drew a small blessing. I’ll tie this fortune to the tree.”',{height:1.59}),
 actor('Visitor in sweater','“I came to give thanks, but I seem unable to leave.”',{height:1.75}),
 actor('Volunteer with basket','“I see little cat prints — and something much larger. There are no dogs here tonight.”',{height:1.55}),
 prop('Stone komainu','The old guardian statue is still and weathered.',1.23,odd('paws','The gravel directly below the pedestal carries one fresh broad paw mark. A second appears while you watch.')),
 prop('Purification basin','A wooden ladle rests on the stone. The swept gravel around it is completely smooth.',.71)
 ]
}
];
LEVELS.forEach((l,i)=>{l.puzzle.witnesses=[[2],[4,5,7],[1,7],[1,4,6],[1,2,4,7],[0,1,5,7]][i];l.actors.forEach((a,j)=>a.sprite='npc'+(i+1)+'-'+j)});
