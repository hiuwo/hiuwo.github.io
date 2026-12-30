// Coordinates in metres. Wall openings and their interaction points share a single definition.
const rooms={},palette={jade:0x258c7e,wine:0xb73638,gold:0xe79728,indigo:0x416cc0,wood:0x975c34,ivory:0xe1ddd1}
function room(id,title,w,h,x,y,ambient,props){
 rooms[id]={id,title,w,h,x,y,ambient,props,doors:[],stations:[],blocks:props.filter(a=>!a[5]).map(([_,x,y,w,h])=>({x,y,w,h}))}
}
room('450','Meeting room',8,6,0,0,0x94c4ce,[
 ['table',4.5,3.45,3.6,1.46],['cabinet',1,1.42,1.2,1.95],['plant',7.36,5.2,.8,.8],['projector',4.3,.37,2.7,.58]])
room('405','Transfer gallery',11,7,0,1,0x79c1cb,[
 ['aquarium',5.5,3.9,3.15,1.6],['bench',1.75,5.88,2.5,.7],['plant',9.7,5.9,.85,.85],['cabinet',10.5,3.6,.72,2.1]])
room('401','Darkroom',7,7,-1,1,0xc07571,[
 ['optic',3.3,3.9,2.35,1.7],['desk',1.67,.48,2.54,.9],['locker',6.5,4.88,.74,2.3],['sink',.56,5.83,.94,1.73]])
room('404','Seawater lab',10,7,1,1,0x76bdc6,[
 ['tank',2.1,3.45,2.3,1.48],['tank',6.28,3.45,2.3,1.48],['drain',4.6,5.52,7,.22,1],['console',9.5,4.8,.8,2.6]])
room('WC','Washroom',6.6,6,1,0,0xe2ae85,[
 ['sink',1.5,.46,2.62,.8],['locker',6,2.1,1,3.38],['bench',3.8,4.8,2.5,.62]])
room('406','Signal archive',7.8,7.8,2,1,0x91addf,[
 ['server',1.65,3,.92,3.75],['server',4.2,2.13,.92,3.35],['desk',6.94,5.9,1.3,2.6],['crate',1.78,6.93,1.54,.84]])
room('422','Movement theatre',8,13,0,2,0xb8c999,[
 ['model',1.33,3.2,1.5,1.6],['bench',6.93,3.33,.8,3],['bench',1.18,8.4,.8,3.8],['bench',6.93,8.4,.8,3.8],['pad',2.68,10.65,1.45,1.65,1],['pad',4.95,10.65,1.45,1.65,1]])
room('423','Donor hall',7.6,11,-1,2,0xbab7b1,[
 ...[3,6.25,9.5].flatMap(y=>[1.65,5.88].map(x=>['body',x,y,2.43,1.13])),['console',1.33,.44,2.26,.76]])
room('424','Laser theatre',9,7.5,0,3,0x9796d8,[
 ['optic',4.52,3.66,3.7,1.46],['desk',.6,5.75,1,2.28],['crate',7.9,6.36,1.18,1.16]])
room('413','Deep sea unit',11,9,1,3,0x6ab7c4,[
 ['habitat',5.18,1.61,3.8,2.7],['chair',1.36,5.36,1.44,1.56],['console',9.47,6.3,1.5,1.42],['drain',5.96,7.72,6,.23,1]])
room('G','Harbour lobby',13,9,2,3,0xb6c8db,[
 ['reception',6.5,4.2,4.4,1.88],['bench',3,7.2,3.2,.86],['bench',9.5,7.2,3.2,.86],['plant',1.23,4,1.1,1.1],['plant',11.81,4,1.1,1.1]])
room('B','Footbridge',5.4,13,2,4,0x92afcc,[['crate',1.03,5,1.36,1.5],['crate',4.15,9.5,1.53,1.9]])
room('P','Car park',12,9,1,4,0xb5aca7,[['car',3,4.16,2.16,4.4],['car',8.64,5.6,2.16,4.4],['pillar',5.45,1.79,.78,.78],['pillar',5.45,7.61,.78,.78]])
room('F','Ferry pier',11,7,0,4,0xb4cbde,[['boat',6.75,1.39,7.5,2.42],['crate',1.4,5.64,1.4,1.5],['bench',9.64,6,2.1,.74]])
function passage(a,u,b,v,tone){
 for(const [r,s,d] of [[a,u,b],[b,v,a]]){
  if(!s)continue
  rooms[r].doors.push({x:s<0?.16:s,y:s<0?-s:.16,side:s<0,to:d,tone,label:rooms[d].id})
 }
}
passage('450',6.53,'405',1.86,'wine')
passage('405',4.56,'401',4.94,'indigo')
passage('405',7.18,'404',1.58,'jade')
passage('405',9.72,'422',1.47,'gold')
passage('404',4.91,'WC',4.03,'wood')
passage('404',8.34,'406',6.12,'indigo')
passage('422',4,'423',5.1,'ivory')
passage('422',-11.46,'424',2.24,'indigo')
passage('424',7.18,'413',1.47,'jade')
passage('413',9.16,'G',2.19,'ivory')
passage('G',10.85,'B',1.32,'indigo')
passage('B',-11.4,'P',1.42,'gold')
passage('P',10.43,'F',1.32,'jade')
function station(r,id,label,x,y,type='screen'){rooms[r].stations.push({x,y,id,label,type})}
station('450','phone','Kit’s phone',3.32,4.19,'phone')
station('450','diary','Research diary',1.58,1.61,'paper')
station('405','notice','Transfer order',7.05,3.91,'paper')
station('405','tips','Pipette tips',1.6,5.52,'box')
station('401','switch','Room lights',1.73,.93,'switch')
station('401','slide','Slide viewer',3.3,4.75)
station('404','mix','Salinity gauge',2.1,4.19)
station('404','tag','Transport case',6.28,4.19,'box')
station('404','supply','Tip refill',9.1,5.55,'box')
station('WC','aid','Medical bag',3.8,5.11,'bag')
station('WC','voice','Voicemail',1.55,.86,'phone')
station('406','mei','Mei',3.1,2.4,'mei')
station('406','record','Human recordings',6.29,5.9)
station('422','spine','Skeleton controls',1.33,4.01,'switch')
station('422','class','Class photo',6.5,8.35,'paper')
station('423','bo','Bo',3.96,8.08,'bo')
station('423','supplyB','Tip refill',1.36,.82,'box')
station('424','gun','Beam splitter',4.5,4.4)
station('424','log','Security video',1.1,5.78,'phone')
station('413','cancel','Dispatch terminal',8.72,6.3)
station('413','view','Observation glass',5.18,2.96,'paper')
station('G','keys','Van key',6.5,5.14,'box')
station('G','med','Dressing',9.5,6.78,'bag')
station('P','van','Shuttle van',7.56,5.64,'switch')
station('F','board','Board ferry',6.75,2.61,'switch')
