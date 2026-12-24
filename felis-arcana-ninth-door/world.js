import * as T from './vendor/three.module.min.js';
export {T};
const rand=(a,b)=>a+Math.random()*(b-a);
const mats=new Map(), geos=new Map();
export function mat(color,rough=.8,em=0){const k=color+':'+rough+':'+em;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness:rough,emissive:color,emissiveIntensity:em}));return mats.get(k)}
const geo=(k,fn)=>{if(!geos.has(k))geos.set(k,fn()); return geos.get(k)};
export function mesh(g,m,p,x,y,z,sx=1,sy=1,sz=1){let o=new T.Mesh(g,m.isMaterial?m:mat(m));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=(Math.max(sx,sy,sz)>.20);o.receiveShadow=true;p.add(o);return o}
export function box(p,x,y,z,w,h,d,c){return mesh(geo('box',()=>new T.BoxGeometry(1,1,1)),c,p,x,y,z,w,h,d)}
function softGeo(){let g=new T.BoxGeometry(1,1,1,5,5,5),a=g.attributes.position;for(let i=0;i<a.count;i++){let p=new T.Vector3(a.getX(i),a.getY(i),a.getZ(i)),q=p.clone().clampScalar(-.38,.38),n=p.sub(q).normalize().multiplyScalar(.12).add(q);a.setXYZ(i,n.x,n.y,n.z)}g.computeVertexNormals();return g}
function softBox(p,x,y,z,w,h,d,c){return mesh(geo('rounded',softGeo),c,p,x,y,z,w,h,d)}
export function egg(p,x,y,z,w,h,d,c){return mesh(geo('egg',()=>new T.SphereGeometry(1,18,12)),c,p,x,y,z,w,h,d)}
export function cyl(p,x,y,z,r,h,c,r2=r){let g=geo('cyl'+(r2/r).toFixed(3),()=>new T.CylinderGeometry(r2/r,1,1,18));return mesh(g,c,p,x,y,z,r,h,r)}
export function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
export function tube(p,pts,r,c){let curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(curve,20,r,7,false),c,p,0,0,0)}
export function ring(p,x,y,z,r,c,th=.025){let m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.78,depthWrite:false});let o=mesh(geo('ring'+th,()=>new T.TorusGeometry(1,th,8,48)),m,p,x,y,z,r,r,r);o.rotation.x=-Math.PI/2;o.castShadow=false;return o}
function texture(type){let can=document.createElement('canvas');can.width=can.height=256;let c=can.getContext('2d');if(type==='wood'){c.fillStyle='#a48365';c.fillRect(0,0,256,256);for(let i=0;i<8;i++){let y=i*32;c.fillStyle=['#b69a79','#a58465','#bc9e7d','#ae8b6b'][i%4];c.fillRect(0,y,256,31);c.strokeStyle='#74583f';c.globalAlpha=.28;for(let q=0;q<14;q++){c.beginPath();let yy=y+rand(2,30);c.moveTo(0,yy);c.bezierCurveTo(80,yy+rand(-3,3),180,yy+rand(-3,3),256,yy);c.stroke()}c.globalAlpha=1;c.fillStyle='#8a6e56';c.fillRect((i%3)*74+12,y,1,31)}}else if(type==='tile'){c.fillStyle='#6f807e';c.fillRect(0,0,256,256);for(let x=0;x<4;x++)for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?'#b9c7b9':'#e2d8c4';c.fillRect(x*64+1,y*64+1,62,62)}}else {c.fillStyle='#aa7467';c.fillRect(0,0,256,256);c.strokeStyle='#e3c7a1';c.lineWidth=3;for(let i=8;i<32;i+=7)c.strokeRect(i,i,256-2*i,256-2*i);c.strokeStyle='#d5ac83';for(let x=48;x<230;x+=40)for(let y=48;y<230;y+=40){c.beginPath();c.moveTo(x,y-12);c.lineTo(x+12,y);c.lineTo(x,y+12);c.lineTo(x-12,y);c.closePath();c.stroke()}}for(let i=0;i<1400;i++){c.fillStyle=Math.random()<.5?'#ffffff09':'#301a1c0b';c.fillRect(rand(0,256),rand(0,256),rand(1,5),rand(1,2))}let t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
export function makeWorld(scene){
 const root=group(scene),decor=group(root),veil=group(root),colliders=[],climbs=[];
 const wood=texture('wood'),tile=texture('tile'),rug=texture('rug');wood.repeat.set(3,4);tile.repeat.set(2,2);
 const fm=new T.MeshStandardMaterial({map:wood,roughness:.93}),tm=new T.MeshStandardMaterial({map:tile,roughness:.8}),rm=new T.MeshStandardMaterial({map:rug,roughness:1});
 const C={wall:'#d4c4ae',trim:'#827c70',wood:'#7d624d',pink:'#b98b80',green:'#6a8778',cream:'#e7dcc0',metal:'#6a7374'};
 function floor(x,z,w,d,m){let o=mesh(new T.PlaneGeometry(w,d),m,root,x,m===fm?.012:m===rm?.032:.025,z);o.rotation.x=-Math.PI/2;o.castShadow=false;return o}
 box(root,0,-.19,0,12.2,.35,16.5,'#637278');floor(0,0,12,16,fm);floor(4,-5.75,4,4.5,tm);floor(4,-1.8,4,2.8,tm);
 floor(-2.4,-4.5,4.2,3.3,rm);floor(-2,5,4.6,3.1,rm);
 function obstacle(x,z,w,d,h=.7){colliders.push({x,z,w,d,h});}
 function wall(x,z,w,d,h=2.15){box(decor,x,h/2,z,w,h,d,C.wall);box(decor,x,.12,z,w+.02,.24,d+.02,C.trim);box(decor,x,h,z,w+.04,.1,d+.04,'#ead9bd');}
 // Rear and west walls have windows and a cutaway interior. North points towards the street.
 wall(-5.98,0,.22,16.2,1.55);wall(5.98,0,.22,16.2,.52);wall(-4.6,-7.98,2.8,.22,2.6);wall(.8,-7.98,1.7,.22,2.6);wall(4.68,-7.98,2.6,.22,2.6);
 wall(-2.1,-7.98,2.2,.22,.70);wall(-2.1,-7.98,2.2,.22,.26); // sill
 function window(x,z,w,h){box(decor,x,1.65,z,w,h,.08,mat('#577e99',.3,.16));for(let i=0;i<3;i++)box(decor,x-w/2+i*w/2,1.65,z+.06,.07,h+.12,.09,'#e4ddcb');for(let i=0;i<3;i++)box(decor,x,1.65-h/2+i*h/2,z+.06,w+.12,.07,.09,'#e4ddcb');box(decor,x,.94,z+.12,w+.3,.13,.43,'#d5d4be');for(let s of [-1,1]){for(let i=0;i<5;i++)box(decor,x+s*(w/2-.04-i*.10),1.65,z+.16,.12,h+.24,.13,i%2?'#d0be9f':'#b99c7e')} }
 window(-2.1,-7.83,2.2,1.46);window(2.55,-7.83,2,1.46);
 // Air conditioner, street railings, ledge and glimpses of neighbouring flats.
 box(decor,-4,2.15,-7.79,1.55,.5,.42,'#d8dacd');for(let i=0;i<10;i++)box(decor,-4.62+i*.14,2.03,-7.53,.065,.18,.04,'#737e79');
 box(root,-2.1,-.05,-8.45,3.2,.25,.85,'#6e7776');for(let x=-3.55;x<-.5;x+=.4)cyl(root,x,.46,-8.78,.029,.96,'#6c777a');box(root,-2.1,.95,-8.78,3.3,.055,.065,'#aeb8b7');
 for(let i=0;i<9;i++){let x=-12+i*3.2, h=rand(4,9);box(root,x,h/2-1.6,-12,2.8,h,1.7,['#657584','#7d8f99','#827f89'][i%3]);for(let yy=-.8;yy<h-1.6;yy+=.83)for(let xx=-.9;xx<=.9;xx+=.9)box(root,x+xx,yy,-11.11,.49,.45,.04,Math.random()>.5?mat('#e2b97c',1,.3):'#354b5e')}
 // Low dividing walls; openings physically clear.
 for(let x of [-4.8,4.8]){wall(x,1.5,2.3,.2,.64);obstacle(x,1.5,2.3,.18,.65)}
 wall(2,-5.7,.16,4.4,.72);obstacle(2,-5.7,.16,4.4,.72);
 wall(2,6.1,.16,3.8,.7);obstacle(2,6.1,.16,3.8,.7);
 // Sofa with seat, separate cushions, arms, framed feet.
 function sofa(x,z){const p=group(decor,x,0,z);p.rotation.y=Math.PI/2;softBox(p,0,.35,0,2.9,.3,.95,'#687e73');softBox(p,0,.85,-.39,2.9,.87,.30,'#8fa89a');for(let i=-1;i<=1;i++){softBox(p,i*.88,.56,.03,.83,.21,.84,'#9eb2a0');let b=softBox(p,i*.88,.93,-.21,.78,.65,.22,'#a6bba6');b.rotation.x=-.14}for(let s of [-1,1]){softBox(p,s*1.41,.65,.04,.24,.60,.93,'#81998b');for(let z of [-.35,.35])box(p,s*1.08,.13,z,.13,.26,.13,C.wood)}let cushion=softBox(p,.88,.83,.14,.44,.22,.45,'#d59e7c');cushion.rotation.y=.23;obstacle(x,z,1.1,3.1,.7);climbs.push({x,z,h:.8,name:'Sofa'})}sofa(-4.95,-4.6);
 function table(x,z,w=1.8,d=1.05){box(decor,x,.73,z,w,.13,d,C.wood);for(let s of [-1,1])for(let t of [-1,1])box(decor,x+s*(w/2-.13),.36,z+t*(d/2-.12),.10,.72,.10,'#66503e');climbs.push({x,z,h:.85,name:'Table'})}
 table(-2.55,-4.4,1.6,1.0);box(decor,-2.9,.83,-4.4,.37,.07,.33,'#ced1bc');box(decor,-2.9,.875,-4.4,.35,.03,.31,'#7d9b9b');cyl(decor,-2.16,.86,-4.48,.10,.19,'#e5d4be');
 // TV cabinet, television and plant.
 box(decor,.5,.42,-5.55,1.4,.82,.65,C.wood);box(decor,.5,.43,-5.18,1.27,.58,.05,'#a18b6e');for(let x of [.14,.85])box(decor,x,.45,-5.13,.13,.03,.03,'#423e3c');box(decor,.5,.99,-5.55,1.30,.73,.12,'#27353e');box(decor,.5,1.0,-5.47,1.18,.62,.03,mat('#536779',.2,.13));box(decor,.5,.67,-5.55,.28,.08,.38,'#30383e');obstacle(.5,-5.55,1.4,.65,.86);
 function plant(x,z){cyl(decor,x,.24,z,.29,.48,'#bd8c68',.22);cyl(decor,x,.49,z,.22,.06,'#4f4a36');for(let i=0;i<7;i++){let a=i*2.4;let xx=Math.cos(a)*.27,zz=Math.sin(a)*.27;tube(decor,[[x,.48,z],[x+xx*.3,.82,z+zz*.3],[x+xx,1.04,z+zz]],.022,'#567755');let e=egg(decor,x+xx,1.02,z+zz,.12,.32,.08,i%2?'#76986b':'#507b64');e.rotation.z=xx*2;e.rotation.x=zz*2}obstacle(x,z,.5,.5,.52)}
 plant(-.7,-7.1);plant(-5.2,1);
 // Feeding station: bowls, mat, toy.
 floor(-3,-1.6,1.55,.8,new T.MeshStandardMaterial({color:'#7c9fa2'}));
 function bowl(x,z,c){cyl(decor,x,.09,z,.27,.18,c,.21);cyl(decor,x,.19,z,.20,.025,'#5b4c40');for(let i=0;i<11;i++)egg(decor,x+rand(-.14,.14),.211,z+rand(-.14,.14),.041,.033,.041,'#b68b5e')}
 bowl(-3.2,-1.65,'#b58c81');cyl(decor,-2.65,.09,-1.65,.24,.18,'#c4c9c2',.20);cyl(decor,-2.65,.185,-1.65,.18,.018,mat('#729fb3',.2,.1));egg(decor,-4,.2,-2.0,.15,.15,.15,'#b7bd76');
 // Kitchen: cabinetry, tiled backsplash, sink, rice cooker, pots, fridge.
 for(let i=0;i<4;i++){let z=-7+i*.93;box(decor,5.50,.55,z,.83,1.05,.91,'#a3a99a');box(decor,5.04,.53,z,.035,.90,.79,'#d4ccae');box(decor,5.0,.79,z,.04,.045,.40,'#746d62');box(decor,5.5,1.12,z,.9,.13,.94,'#e1cdb0');obstacle(5.5,z,.95,.95,1.12)}
 box(decor,5.49,1.20,-5.15,.61,.09,.75,'#727f82');box(decor,5.49,1.253,-5.15,.48,.025,.61,'#405053');tube(decor,[[5.77,1.24,-5.2],[5.76,1.65,-5.20],[5.45,1.65,-5.20],[5.43,1.51,-5.20]],.035,'#c3c2b4');
 cyl(decor,5.48,1.32,-6.92,.28,.32,'#f2e5c9');egg(decor,5.48,1.49,-6.92,.28,.07,.28,'#c8c7c1');box(decor,5.18,1.32,-6.92,.045,.09,.17,'#666e65');
 box(decor,3.20,.93,-7.34,1.03,1.86,.96,'#c4cec8');box(decor,3.2,1.36,-6.84,.95,.87,.05,'#d7ded3');box(decor,3.2,.43,-6.84,.95,.82,.05,'#c8d2c8');box(decor,3.59,1.37,-6.8,.055,.4,.06,'#6f8583');obstacle(3.2,-7.34,1.03,.96,1.86);
 // Bathroom ceramics, floor, mirror.
 box(decor,5.35,.45,-1.8,.55,.9,.62,'#d1c4ab');egg(decor,5.10,.92,-1.8,.39,.12,.35,'#e5ded1');cyl(decor,5.10,.97,-1.8,.20,.024,'#8b9c98');box(decor,5.74,1.54,-1.8,.09,.82,.62,'#9fbacd');obstacle(5.35,-1.8,.6,.7,.9);box(decor,4.8,.6,-.65,.52,.75,.42,'#e0dacf');egg(decor,4.8,.42,-.33,.34,.26,.46,'#e8e6da');egg(decor,4.8,.64,-.31,.31,.055,.36,'#d6d8c9');
 // Bedroom bed, linens, sleeping owner.
 const bed=group(decor,-2.7,0,5.25);box(bed,0,.29,0,2.72,.5,3.16,'#8d6d54');softBox(bed,0,.64,0,2.66,.27,3.1,'#efe0cb');box(bed,0,.89,-1.52,2.8,1.60,.18,'#9a765b');softBox(bed,0,.84,.35,2.64,.23,2.2,'#8497a7');for(let i=0;i<7;i++)box(bed,-1.25+i*.415,.966,.35,.023,.008,2.16,'#aab6b7');for(let x of [-.65,.65])egg(bed,x,.91,-1.09,.54,.14,.37,'#e6d6be');
 const human=group(bed,.35,.99,-.83);egg(human,0,.13,0,.28,.22,.32,'#cfac91');egg(human,0,.25,-.09,.295,.16,.28,'#3d3532');egg(human,0,-.02,.64,.46,.23,.79,'#99a8b4');egg(human,-.41,.1,.45,.12,.1,.44,'#cfae95');obstacle(-2.7,5.25,2.72,3.16,.8);climbs.push({x:-2.7,z:5.25,h:1.03,name:'Bed'});
 box(decor,-4.75,.43,6.07,.85,.80,.9,C.wood);cyl(decor,-4.75,.9,6.07,.23,.12,'#827363');cyl(decor,-4.75,1.16,6.07,.05,.52,'#a78d68');cyl(decor,-4.75,1.47,6.07,.34,.35,mat('#ecd6aa',.8,.16),.19);obstacle(-4.75,6.07,.85,.9,.8);
 const owner=group(decor,3.9,0,-3.0);egg(owner,0,1.75,0,.25,.29,.23,'#ccab90');egg(owner,0,1.89,-.06,.265,.16,.25,'#4b3f3b');egg(owner,0,1.22,0,.34,.51,.23,'#708a91');for(let i of [-1,1]){egg(owner,i*.22,.44,0,.14,.46,.13,'#656d78');egg(owner,i*.22,.06,.08,.16,.07,.21,'#b8ad9c');let a=egg(owner,i*.39,1.25,0,.13,.38,.13,'#ccab90');a.rotation.z=-i*.22}owner.rotation.y=-.8;
 // Study: desk, stool, books, posters, shelves.
 table(4.7,6.6,1.8,.85);box(decor,4.6,1.08,6.83,.7,.47,.08,'#424f5b');box(decor,4.6,1.10,6.76,.62,.39,.025,mat('#86a5af',.5,.1));box(decor,4.65,.83,6.47,.62,.06,.24,'#d1c9b6');cyl(decor,4.75,.4,5.65,.38,.12,'#9b8480');for(let i=0;i<4;i++)box(decor,4.75+Math.cos(i*1.57)*.22,.18,5.65+Math.sin(i*1.57)*.22,.09,.36,.09,C.wood);
 box(decor,5.44,.86,3.48,.8,1.72,1.25,'#94775d');for(let y of [.23,.75,1.27,1.72]){box(decor,5.0,y,3.48,.1,.07,1.25,'#cbb197');for(let q=0;q<6;q++){let h=rand(.21,.43);box(decor,5.02,y+.07+h/2,3+q*.19,.32,h,.15,['#6e8a86','#bc8b7a','#b6ab76','#9e9eb7'][q%4])}}obstacle(5.44,3.48,.8,1.25,1.7);
 // corridor details, entrance and miniature frames.
 box(decor,-5.81,1.13,2.7,.08,2.2,1.26,'#9b8069');box(decor,-5.72,1.13,2.36,.08,.055,.13,'#d0a967');for(let z of [-.2,.67]){let o=egg(decor,-4.7,.10,z,.16,.08,.32,'#af8886');o.rotation.y=.28}
 function frame(x,z,w,h,c){box(decor,x,1.45,z,w,h,.09,'#806c55');box(decor,x,1.45,z+.06,w-.12,h-.12,.025,c);egg(decor,x,1.45,z+.10,.12,.15,.035,'#ded3a3')}
 frame(-4.5,-7.83,.75,.56,'#7f9e91');frame(.76,-7.83,.60,.78,'#b98e7f');
 // Veil decorations — genuine 3D shadow tendrils, crystals and scattered ring motifs.
 for(let i=0;i<25;i++){let x=rand(-5.6,5.6),z=rand(-7.5,7.5);let r=rand(.18,.5);let p=group(veil,x,0,z);ring(p,0,.05,0,r,'#9f78d9',.035);let crystal=mesh(geo('crystal',()=>new T.OctahedronGeometry(1)),mat('#795ba9',.4,.45),p,0,r*.7,0,r*.25,r*.9,r*.25);crystal.rotation.z=rand(-.5,.5)}
 for(let i=0;i<9;i++){let z=-6.8+i*1.7;let x=i%2?-5.65:5.65;tube(veil,[[x,.04,z],[x*.94,.45,z+.2],[x*.92,1.2,z-.12],[x*.85,1.55,z+.65]],.08,mat('#604c89',.8,.16))}
 veil.visible=false;
 // lamps, ambient lighting, warm apartment & moonlit skyline
 const hemi=new T.HemisphereLight('#f9e6cb','#5f668b',2.25),sun=new T.DirectionalLight('#ffe1bd',2.3);sun.position.set(2,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-11,right:11,top:12,bottom:-12,near:.2,far:28});sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;scene.add(hemi,sun);
 const lamp=new T.PointLight('#ffd29a',10,7,2);lamp.position.set(-4.75,1.83,6.07);scene.add(lamp);const moon=new T.DirectionalLight('#97bde9',.9);moon.position.set(-4,6,-8);scene.add(moon);
 function setVeil(active,night){veil.visible=active;human.visible=night||active;owner.visible=!night&&!active;hemi.color.set(active?'#b79ae7':night?'#99c3e9':'#f9e6cb');hemi.groundColor.set(active?'#392955':'#66718e');hemi.intensity=active?1.45:night?1.75:2.20;sun.color.set(active?'#b39ce9':night?'#a7c5f3':'#ffe0b6');sun.intensity=active?1.45:night?1.5:2.3;scene.background.set(active?'#25203d':night?'#26364a':'#71818f');lamp.intensity=active?3:10;moon.intensity=active?1.8:.9;}
 return {root,colliders,climbs,veil,setVeil,human};
}
export const COATS=[{name:'Ginger',base:'#cf8a48',cream:'#f1d5af',dark:'#9d5b32',eye:'#87bb73'},{name:'Black',base:'#343544',cream:'#565661',dark:'#262733',eye:'#e4b96c'},{name:'Calico',base:'#efe1c9',cream:'#f7ecd7',dark:'#c07846',eye:'#a5c17b'},{name:'Grey tabby',base:'#8d929e',cream:'#d6d4cc',dark:'#535963',eye:'#9ac3a2'},{name:'White',base:'#e4e0d7',cream:'#f7f0e4',dark:'#bebcba',eye:'#79b5d9'},{name:'Tuxedo',base:'#414450',cream:'#f0eadd',dark:'#292c37',eye:'#c1d291'}];
const furMats=new Map();
function furMat(coat,head=false){let k=coat+':'+head;if(furMats.has(k))return furMats.get(k);let c=COATS[coat],a=document.createElement('canvas');a.width=256;a.height=128;let q=a.getContext('2d');q.fillStyle=c.base;q.fillRect(0,0,256,128);if(coat===0||coat===3){q.fillStyle=c.dark;q.globalAlpha=.65;for(let i=0;i<6;i++){let x=i*45-10;q.beginPath();q.moveTo(x,0);q.bezierCurveTo(x-18,30,x+16,58,x+8,105);q.bezierCurveTo(x+2,65,x-28,38,x-10,0);q.fill()}q.globalAlpha=1}else if(coat===2){for(let i=0;i<8;i++){q.fillStyle=i%2?'#9c5e3f':'#60595b';q.beginPath();q.ellipse(i*41,25+(i%3)*29,21,24,0,0,Math.PI*2);q.fill()}}for(let i=0;i<1700;i++){q.strokeStyle=i%2?'#ffffff12':'#372a3411';let x=rand(0,256),y=rand(0,128);q.beginPath();q.moveTo(x,y);q.lineTo(x+rand(-1,1),y+rand(1,5));q.stroke()}let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;let m=new T.MeshStandardMaterial({map:t,roughness:.96});furMats.set(k,m);return m}
export function catModel(parent,coat=0,scale=1){
 const c=COATS[coat],p=group(parent),rig=group(p);p.scale.setScalar(scale);
 const body=egg(rig,0,.47,-.06,.25,.29,.48,furMat(coat));egg(rig,0,.47,.22,.23,.27,.24,c.cream);egg(rig,0,.44,-.31,.25,.26,.23,c.base);
 const head=group(rig,0,.70,.37);egg(head,0,.05,.02,.29,.28,.27,furMat(coat,true));egg(head,0,-.055,.19,.24,.16,.13,c.cream);
 function ear(s){let e=group(head,s*.19,.22,-.02);let cone=mesh(geo('ear',()=>new T.ConeGeometry(1,1,3)),c.base,e,0,.135,0,.145,.34,.11);cone.rotation.y=Math.PI/2;cone.rotation.z=s*-.15;let inn=mesh(geo('ear',()=>new T.ConeGeometry(1,1,3)),'#c8928e',e,0,.13,.026,.09,.23,.08);inn.rotation.y=Math.PI/2;inn.rotation.z=s*-.15;return e}
 const ears=[ear(-1),ear(1)],eyes=[];
 for(let s of [-1,1]){let eye=group(head,s*.13,.077,.229);eye.rotation.y=s*.22;egg(eye,0,0,0,.077,.085,.037,'#302e32');egg(eye,0,0,.026,.052,.066,.015,c.eye);egg(eye,0,0,.04,.019,.048,.011,'#20252b');egg(eye,-.014,.023,.049,.013,.013,.007,'#f6f0dc');eyes.push(eye);egg(head,s*.071,-.055,.278,.10,.08,.05,c.cream);for(let i=0;i<3;i++)tube(head,[[s*.14,-.06-i*.033,.275],[s*.23,-.04-i*.05,.31],[s*.36,-.025-i*.07,.34]],.007,'#d6c6b1')}
 egg(head,0,-.025,.302,.046,.034,.025,'#9b696e');tube(head,[[0,-.05,.31],[0,-.092,.313],[-.045,-.113,.298]],.009,'#6e5153');tube(head,[[0,-.092,.313],[.045,-.113,.298]],.009,'#6e5153');
 const legs=[];for(let z of [-.31,.26])for(let s of [-1,1]){let leg=group(rig,s*.17,.37,z);egg(leg,0,-.035,0,.103,.18,.112,c.base);let shin=group(leg,0,-.17,0);egg(shin,0,-.075,0,.077,.12,.08,c.base);egg(shin,0,-.17,.045,.10,.07,.13,c.cream);legs.push({leg,shin,z,s})}
 const tail=group(rig,0,.48,-.46),tail2=group(tail,0,.16,-.24),tail3=group(tail2,0,.19,-.18);tube(tail,[[0,0,0],[0,.03,-.14],[0,.16,-.24]],.073,c.base);tube(tail2,[[0,0,0],[0,.10,-.10],[0,.19,-.18]],.063,c.base);tube(tail3,[[0,0,0],[0,.13,-.10],[0,.22,-.02]],.051,c.dark);
 const lightRing=ring(p,0,.035,0,.48,'#e3c18b',.025);lightRing.visible=false;
 function animate(t,motion='idle',intensity=1){const walk=motion==='walk'||motion==='run',phase=t*(motion==='run'?12:8);rig.position.y=walk?Math.abs(Math.sin(phase))*.045:Math.sin(t*2)*.012;rig.rotation.x=motion==='pounce'?-.18:motion==='crouch'?.13:0;rig.scale.y=motion==='crouch'?.77:1;legs.forEach(({leg,shin,s,z})=>{let d=(s===1?1:-1)*(z>0?1:-1);leg.rotation.x=walk?Math.sin(phase)*.55*d:motion==='pounce'?(z>0?-.6:.5):0;shin.rotation.x=walk?Math.max(0,Math.sin(phase+.8)*.42*d):motion==='crouch'?-.4:0});tail.rotation.y=Math.sin(t*2.4)*.33;tail.rotation.x=walk?-.28:Math.sin(t*2)*.15;tail2.rotation.y=Math.sin(t*2.8+.7)*.45;tail3.rotation.y=Math.sin(t*2.4+1)*.53;head.rotation.y=motion==='sense'?Math.sin(t*3)*.35:Math.sin(t*.85)*.045;head.rotation.x=motion==='scratch'?-.22:motion==='purr'?.25:motion==='cast'?-.17:Math.sin(t*2)*.022;ears.forEach((e,i)=>e.rotation.y=Math.sin(t*2+i*2)*.12);let blink=(t%4.8)>.0&&(t%4.8)<.15;eyes.forEach(e=>e.scale.y=blink?.07:1);lightRing.visible=motion==='cast'||motion==='sense';if(motion==='sleep'){rig.scale.y=.7;head.rotation.x=.35;eyes.forEach(e=>e.scale.y=.08)}}
 return {p,rig,animate,lightRing};
}
export function demonModel(parent,type){
 const p=group(parent),rig=group(p),dark=mat('#29233f',.65,.07),purple=mat('#685383',.55,.22),eye=mat('#f2a6cb',.35,.85),legs=[];
 if(type==='Vessel'){cyl(rig,0,.35,0,.38,.59,'#b88c72',.30);ring(rig,0,.19,0,.36,'#a76e90',.04);egg(rig,0,.72,0,.32,.22,.32,dark);tube(rig,[[.24,.45,0],[.58,.6,0],[.55,.9,0],[.26,.77,0]],.065,'#cead89')}
 else if(type==='Hollow'){egg(rig,0,.76,0,.28,.55,.27,purple);egg(rig,0,.94,.21,.24,.29,.10,'#d0b9d4');for(let i=0;i<5;i++){let a=i*1.26;tube(rig,[[Math.cos(a)*.13,.52,Math.sin(a)*.13],[Math.cos(a)*.24,.22,Math.sin(a)*.24],[Math.cos(a)*.39,.02,Math.sin(a)*.39]],.055,dark)}}
 else{let big=type==='Sleeper',sk=type==='Skitter';egg(rig,0,.31,0,big?.67:sk?.28:.29,big?.6:sk?.25:.29,big?.6:.33,dark);egg(rig,0,big?1.04:.48,.12,big?.55:.26,big?.58:.25,big?.48:.27,purple);for(let s of [-1,1]){let e=mesh(geo('horn',()=>new T.ConeGeometry(1,1,5)),dark,rig,s*(big?.39:.17),big?1.68:.73,.04,big?.23:.095,big?.75:.32,big?.23:.095);e.rotation.z=s*-.42;}if(sk||big){for(let i=0;i<6;i++){let s=i%2?1:-1, z=(Math.floor(i/2)-1)*.23;let l=group(rig,s*.20,.29,z);tube(l,[[0,0,0],[s*(big?.65:.37),big?.5:.29,z*.5],[s*(big?1.06:.6),-.27,z*1.2]],big?.075:.037,dark);legs.push(l)}}else{for(let s of [-1,1])egg(rig,s*.24,.15,.06,.16,.12,.21,dark)}}
 const yy=type==='Sleeper'?1.12:type==='Hollow'?.99:type==='Vessel'?.77:.51,zz=type==='Sleeper'?.56:type==='Hollow'?.31:.34;for(let s of [-1,1]){egg(rig,s*(type==='Sleeper'?.21:.105),yy,zz,type==='Sleeper'?.095:.055,type==='Sleeper'?.14:.081,.042,eye)}
 const halo=ring(p,0,.04,0,type==='Sleeper'?1.05:.52,'#e39aab',.021);halo.visible=false;
 function animate(t,moving){rig.position.y=type==='Hollow'?.28+Math.sin(t*3)*.1:Math.sin(t*5)*.027;rig.rotation.z=Math.sin(t*3)*.055;legs.forEach((l,i)=>l.rotation.y=Math.sin(t*9+i*1.3)*(moving?.28:.06));}
 return {p,rig,halo,animate};
}
