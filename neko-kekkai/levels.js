export const COATS=[
 {name:'Sumi',label:'Black',file:'black',color:'#17191c'},{name:'Mikan',label:'Ginger',file:'ginger',color:'#d58b46'},{name:'Yuki',label:'White',file:'white',color:'#e5dfce'},{name:'Mii',label:'Calico',file:'calico',color:'#d6ae87'}
];
const a=(name,sprite,description,anomaly=null,kind='person')=>({name,sprite,description,anomaly,kind});
export const LEVELS=[
{
 name:'The rain that repeats',place:'Machi street',jp:'町の雨',yokai:'Kasa-obake',yjp:'傘おばけ',enemy:'kasa',cue:'The umbrella tilts before it snaps shut.',attack:'Canopy snap',pattern:'tilt',seal:'Angle',shape:[[.18,.23],[.79,.23],[.50,.81]],intro:'The same school bell rings every time you pass a shuttered shop. The rain is real; the road is not. A mischievous spirit has folded the neighbourhood into a circle.',win:'The students leave a warm taiyaki beside the cat. For the first time, the rain falls towards tomorrow.',loss:'A student gently pats the cat dry beneath an umbrella. The road releases you, but a giggle remains in the rain.',escape:'The school bell rings once more. A kind student lends the cat a tiny umbrella before the road finally opens.',
 actors:[
 a('School student','student','“I forgot my maths notebook again. I hope I can still catch the bus.”'),
 a('Red umbrella','umbrella','A wet umbrella leans on a wall. Water drips naturally from the paper.',{type:'glitch',clue:'Every few seconds its handle jerks up, yet nothing touches it. The rain on its canopy rises instead of falling.'},'prop'),
 a('Office worker','commuter','“Morning already? My train is going to be late.”'),
 a('Paper lantern','lantern','A shop lantern sways gently with the breeze.',null,'prop'),
 a('Second school student','student','“Are you lost, little cat? Don’t wander into the road.”'),
 a('Abandoned umbrella','umbrella','The handle is worn smooth, and one rib has broken.',{type:'color',clue:'The red paper briefly turns a strange bruised blue, and a single round shape moves under the fabric.'},'prop'),
 a('Old neighbour','pilgrim','“This drizzle will pass. It always does.”'),
 a('Stone fox','foxstatue','A little roadside fox statue has a mossy base.',null,'prop')]
},
{
 name:'The corridor without end',place:'Onsen inn',jp:'温泉宿',yokai:'Rokurokubi',yjp:'ろくろ首',enemy:'roku',cue:'Her neck coils backwards like a spring.',attack:'Coiling reach',pattern:'coil',seal:'Hook',shape:[[.20,.20],[.70,.20],[.78,.48],[.61,.76],[.37,.80]],intro:'The bathhouse is quiet except for dripping water. Every set of slippers leads to the same corridor. Somebody here has forgotten how long a human neck should be.',win:'The innkeeper sets out a folded towel. You settle down for a luxurious, entirely dry cat nap.',loss:'A warm towel and a quiet room help you recover. Somewhere behind the shoji, a long shadow slips away.',escape:'You find a sunny patch on the tatami. An unseen guest leaves the inn as the corridor uncurls.',
 actors:[
 a('Inn attendant','attendant','“Please mind the wet floor. The family bath is at the far end.”',{type:'stretch',clue:'The attendant seems to look around corners without moving her feet. Her shadow has a neck much longer than her body.'}),
 a('Guest in yukata','festival','“The hot water is wonderful. I’m going back to my room.”'),
 a('Stone lamp','stone','The stone lantern is dry where the roof shelters it.',null,'prop'),
 a('Second inn attendant','attendant','“Another towel? I have plenty.”',{type:'stretch',clue:'For a moment her head rises vertically while her shoulders remain still. Then she smiles as if nothing happened.'}),
 a('Pilgrim','pilgrim','“I’m here for the baths. My knees aren’t what they used to be.”'),
 a('Shoji-side lantern','lantern','The warm light trembles when someone passes.',null,'prop'),
 a('Guest with bag','commuter','“My room is number seven. I just need to find it.”'),
 a('Umbrella stand','umbrella','A folded umbrella rests beside the entrance.',null,'prop')]
},
{
 name:'Festival of borrowed faces',place:'Matsuri lane',jp:'祭りの夜',yokai:'Kitsune',yjp:'狐',enemy:'kitsune',cue:'The fox lowers its ears, then its tails flare.',attack:'Tail sweep',pattern:'tail',seal:'Zigzag',shape:[[.20,.22],[.80,.38],[.22,.57],[.80,.77]],intro:'The stalls have been closing for hours, yet the lanterns never go out. Laughter comes from the same place on every circuit. A fox has borrowed a human shape.',win:'A stallholder gives you a tiny festival ribbon. Your prize is a fish-shaped snack and a seat beneath the lanterns.',loss:'You hide behind a stall, where a child leaves a little fish-shaped snack. The fox disappears into the crowd.',escape:'The lanterns finally go dark. A festival visitor ties a ribbon gently to your collar before going home.',
 actors:[
 a('Festival visitor','festival','“Did you see the fireworks? They should start any minute.”',{type:'reverse',clue:'The visitor walks backwards while facing forward. Their shadow briefly fans out into several tails.'}),
 a('Lantern seller','attendant','“All these lanterns were made by my grandmother.”'),
 a('Red lantern','lantern','The lantern rocks slowly in the summer breeze.',null,'prop'),
 a('Student at festival','student','“I’m waiting for my friends. They promised to meet here.”'),
 a('Visitor in blue yukata','festival','“The fireworks are just about to begin.”',{type:'color',clue:'A warm golden colour flickers over the visitor’s face. Their human voice is followed by an unmistakable fox-like bark.'}),
 a('Stone fox','foxstatue','A small offering of coins lies by this fox statue.',null,'prop'),
 a('Festival guest','commuter','“I’m getting water. Would you like some, kitty?”'),
 a('Paper umbrella','umbrella','A decorative parasol beside a closed booth.',null,'prop')]
},
{
 name:'The train to nowhere',place:'Train platform',jp:'終電ホーム',yokai:'Noppera-bō',yjp:'のっぺらぼう',enemy:'noppera',cue:'Its shoulders suddenly become very still.',attack:'Silent palm',pattern:'still',seal:'Diamond',shape:[[.50,.16],[.82,.50],[.50,.83],[.18,.50],[.50,.16]],intro:'The announcement says that the last train is arriving, but it has not arrived once. The passengers seem perfectly ordinary. Until you look at their faces.',win:'The stationmaster lets the cat sit in the ticket booth. At last, the destination board changes and the last train arrives.',loss:'The stationmaster finds you under a bench. You emerge when the train doors close, ears slightly ruffled.',escape:'The platform clock moves at last. A commuter leaves you a little station souvenir.',
 actors:[
 a('Late commuter','commuter','“The last train should be here any moment.”',{type:'fade',clue:'Their facial features fade into a smooth blank patch whenever the station light flickers.'}),
 a('School student','student','“My phone says the train is delayed.”'),
 a('Station light','stone','The light hums softly. Its reflection stays still.',null,'prop'),
 a('Passenger in dark coat','commuter','“I take this train every night.”',{type:'glitch',clue:'The passenger repeats exactly the same pose, then their face disappears from the glass reflection.'}),
 a('Pilgrim waiting','pilgrim','“I have plenty of time. It’s a quiet station.”'),
 a('Paper umbrella','umbrella','An umbrella has been left near the edge of a bench.',null,'prop'),
 a('Station attendant','attendant','“Please stay away from the edge, little one.”'),
 a('Standing lamp','lantern','An old station lamp buzzes quietly.',null,'prop')]
},
{
 name:'The mountain folds back',place:'Torii hillside',jp:'山の鳥居',yokai:'Tengu',yjp:'天狗',enemy:'tengu',cue:'The tengu raises its fan and leans away.',attack:'Fan gust',pattern:'fan',seal:'Wave',shape:[[.14,.58],[.30,.30],[.50,.58],[.70,.80],[.86,.45]],intro:'Up the stone steps and beneath the next torii. Up the stone steps and beneath the same torii. A mountain spirit is playing with the path.',win:'At the summit, sunlight warms the stone. You discover a perfectly cat-sized space between two cedar roots.',loss:'A kindly pilgrim carries you up the last few stairs. You nap beneath a cedar while the mountain spirit retreats.',escape:'The wind falls quiet. A pilgrim stops to admire you before the final torii comes into view.',
 actors:[
 a('Mountain pilgrim','pilgrim','“I make this climb every year.”',{type:'float',clue:'His sandals remain above the steps even when he stops. The leaves behind him move against the wind.'}),
 a('Hiker','commuter','“I think I took the wrong path. It’s getting dark.”'),
 a('Stone lantern','stone','The old stone is cold and covered in moss.',null,'prop'),
 a('Shrine visitor','miko','“The path is steep, so take your time.”'),
 a('Pilgrim with stick','pilgrim','“The wind is especially strong today.”',{type:'reverse',clue:'He walks uphill without bending his knees, and his shadow briefly looks like a bird with a long nose.'}),
 a('Fox guardian','foxstatue','A stone fox watches over the steps.',null,'prop'),
 a('Hiker in yukata','festival','“I came from the festival below.”'),
 a('Old lantern','lantern','A small light waits at the top of the steps.',null,'prop')]
},
{
 name:'Where the gate remembers',place:'Shrine backyard',jp:'社の裏庭',yokai:'Komainu spirit',yjp:'狛犬の霊',enemy:'komainu',cue:'The guardian’s stone shoulders tremble; its eyes brighten.',attack:'Stone paw',pattern:'stomp',seal:'Circle',shape:[[.50,.14],[.75,.25],[.86,.50],[.75,.75],[.50,.86],[.25,.75],[.14,.50],[.25,.25],[.50,.14]],intro:'You reach the shrine but its gate always returns you to the back courtyard. The final keeper is ancient, lonely, and waiting to see if you can notice it.',win:'The guardian bows. Six tiny bells ring together as you curl up under the sacred tree. The world can move again.',loss:'The old guardian sees your courage and opens the gate anyway. A shrine maiden offers a soft blanket.',escape:'A breeze lifts the sacred rope and the gate opens. You curl up beside the steps, having made it home.',
 actors:[
 a('Stone guardian','foxstatue','An old guardian statue looks out over the courtyard.',{type:'float',clue:'Its stone paws have risen a few centimetres. The gravel underneath contains fresh footprints.'},'prop'),
 a('Shrine maiden','miko','“The shrine is closing soon. Have you come to pray?”'),
 a('Stone lamp','stone','The votive lamp is warm, despite the cool night.',null,'prop'),
 a('Pilgrim','pilgrim','“I’ve brought a small offering. May tomorrow be peaceful.”'),
 a('Second guardian statue','foxstatue','The weathered stone has small patches of moss.',{type:'glitch',clue:'A stone tail flicks from one side to the other. The statue’s eyes gleam even when the lantern goes out.'},'prop'),
 a('Offering lantern','lantern','A light is burning for someone’s wish.',null,'prop'),
 a('Visitor','festival','“What a lovely evening. Be safe on your way home.”'),
 a('Shrine attendant','attendant','“The gate turns strange after midnight.”')]
}
];
