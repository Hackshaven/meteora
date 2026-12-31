// Everything you can visit. Each builder returns the parts the game animates.
const SOLID=[];// boxes you cannot walk through: x, z, half width, half depth
function gate(scene,x,z,r,name,color){
  const g=new THREE.Group();g.position.set(x,height(x,z),z);g.rotation.y=r;scene.add(g);for(const s of [-3.4,3.4]){mesh(cyl(.2,.26,5.6,8),'#f6f3ea',s,2.6,0,g);mesh(ball(.34,12),color,s,5.5,0,g)}
  const c=document.createElement('canvas');c.width=512;c.height=112;const k=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const draw=()=>{k.fillStyle=color;k.fillRect(0,0,512,112);k.strokeStyle='#fff';k.lineWidth=6;k.strokeRect(9,9,494,94);k.fillStyle='#fff';k.font='800 58px Overpass,system-ui,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(name,256,60);t.needsUpdate=true};draw();document.fonts&&document.fonts.load('800 58px Overpass').then(draw,()=>{});
  const m=new THREE.MeshLambertMaterial({map:t}),e=lam(color);mesh(box(6.4,1.4,.2),[e,e,e,e,m,m],0,4.5,0,g);
}
function makePlaza(scene){
  const y=7.07,g=new THREE.Group();g.position.set(HUB.x,0,HUB.z);scene.add(g);
  mesh(cyl(4.9,5,.16,48),'#d9dcd6',0,y+.05,0,g).castShadow=false;
  for(let i=0;i<8;i++){const s=i%2?2.4:4.4,t=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.55,.9),new THREE.Vector2(0,s),new THREE.Vector2(-.55,.9)]);const m=mesh(new THREE.ShapeGeometry(t),i%2?'#ff6a3d':'#0b3a4a',0,y+.15,0,g);m.rotation.set(-Math.PI/2,0,i*TAU/8);m.castShadow=false}
  for(let i=0;i<5;i++)for(let k=-4;k<=4;k++){const a=i*TAU/5+.3+k*.112,X=Math.cos(a),Z=Math.sin(a),b=mesh(box(1.2,.55,.9),'#b9bdb6',X*10.4,y+.28,Z*10.4,g),f=mesh(box(1.25,.7,.5),'#7d8f5a',X*11.15,y+.3,Z*11.15,g);b.rotation.y=f.rotation.y=-a+Math.PI/2;if(k%2){const w=mesh(ball(.2,8),k%4===1?'#ffd34d':'#ffffff',X*11.15,y+.78,Z*11.15,g);w.castShadow=false}}
  for(let i=0;i<5;i++){const a=i*TAU/5+.93,X=Math.cos(a)*11.5,Z=Math.sin(a)*11.5;mesh(cyl(.07,.1,3.4,8),'#4c5a5f',X,y+1.7,Z,g);mesh(ball(.34,12),new THREE.MeshBasicMaterial({color:'#fff6d8'}),X,y+3.6,Z,g)}
  gate(scene,-86,-33.4,Math.PI/2-.3,'Ice Bay','#2f7fa6');gate(scene,-158,-28,.9,'Ice Bay','#2f7fa6');gate(scene,-98,32,Math.PI/2-.7,'Coral Coast','#11846f');gate(scene,-181,8,0,'Coral Coast','#11846f');gate(scene,49,-54,.45,'Prairie Airfield','#9a6b12');gate(scene,210,-58,.3,'Prairie Airfield','#9a6b12');gate(scene,197,8,.5,'Storm Coast','#46545c');
  {const c=document.createElement('canvas');c.width=c.height=1536;const k=c.getContext('2d');k.scale(1536/152,1536/152);k.translate(84,68);k.fillStyle='#c2765b';k.fillRect(-90,-90,200,200);k.lineWidth=.06;k.strokeStyle='#98533f';for(let r=.7;r<130;r+=.7){k.beginPath();k.arc(HUB.x,HUB.z,r,0,7);k.stroke();const n=Math.max(8,Math.round(r*4.6)),o=(Math.round(r/.7)%2)*.5;if(r<112)for(let i=0;i<n;i++){const a=(i+o)/n*TAU;if(i%5===0){k.fillStyle=i%2?'#d58c7055':'#a35c4555';k.beginPath();k.arc(HUB.x,HUB.z,r+.7,a,a+TAU/n);k.arc(HUB.x,HUB.z,r,a+TAU/n,a,true);k.fill()}k.beginPath();k.moveTo(HUB.x+Math.cos(a)*r,HUB.z+Math.sin(a)*r);k.lineTo(HUB.x+Math.cos(a)*(r+.7),HUB.z+Math.sin(a)*(r+.7));k.stroke()}}
  k.lineWidth=1.3;k.strokeStyle='#ead3bf';for(const r of [6.5,14.3,26]){k.beginPath();k.arc(HUB.x,HUB.z,r,0,7);k.stroke()}k.beginPath();k.arc(SOS.x,SOS.z,27,0,7);k.stroke();k.beginPath();BRICK.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));k.closePath();k.lineWidth=2.4;k.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const s=new THREE.ShapeGeometry(new THREE.Shape(BRICK.map(([x,z])=>new THREE.Vector2(x,-z)))),uv=s.attributes.uv,ps=s.attributes.position;for(let i=0;i<ps.count;i++)uv.setXY(i,(ps.getX(i)+84)/152,1-(-ps.getY(i)+68)/152);const m=mesh(s,new THREE.MeshLambertMaterial({map:t}),0,7.05,0,scene);m.rotation.x=-Math.PI/2;m.castShadow=false}
  // Crawford Hall
  const h=new THREE.Group();h.position.set(HALL.x+3,7,HALL.z+3);scene.add(h);const tan='#d9c08c',roof='#8c8478';mesh(box(26,5,24),tan,0,2.5,0,h);mesh(box(28,.6,26),roof,0,5.2,0,h);mesh(box(14,3.4,20),tan,3,7,0,h);mesh(box(16,.6,22),roof,3,8.9,0,h);const glass=lam('#8a2433',{emissive:'#5c1220',emissiveIntensity:.6});mesh(box(.2,4,12),glass,-13.05,2.4,-4,h);for(let i=0;i<5;i++)mesh(box(.5,5,.5),'#f6f3ea',-13.3,2.5,-10+i*3,h);for(let i=0;i<4;i++)mesh(box(2.6,1.6,.1),'#40606b',-8+i*5.4,3,-12.05,h);mesh(box(.1,1.3,16),'#40606b',-4.05,7.3,0,h);SOLID.push([HALL.x+3,HALL.z+3,13.6,12.6,5.3]);fuse(g);fuse(h);
}
function makeAirfield(scene){
  const g=new THREE.Group();g.position.y=7;scene.add(g);
  const T=[112,-124];mesh(box(5,17,5),'#8a7a68',T[0],8.5,T[1],g);mesh(cyl(4.8,3.6,3.6,8),'#24404a',T[0],18.6,T[1],g);mesh(cyl(5.2,5.2,.5,8),'#f6f3ea',T[0],20.6,T[1],g);mesh(cyl(.08,.1,7,5),'#c9ced0',T[0],24,T[1],g);SOLID.push([T[0],T[1],3,3,21]);
  const plane=(x,z,r,s,props)=>{const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=r;p.scale.setScalar(s);g.add(p);const W='#f4f6f5',f=mesh(new THREE.CapsuleGeometry(1.5,17,8,18),W,0,3.4,0,p);f.rotation.x=Math.PI/2;mesh(box(3.06,.35,17),'#1d5fa8',0,3.3,0,p);const w=mesh(box(26,.32,3.2),'#dfe5e6',0,3.1,1,p);mesh(box(9,.25,2),'#dfe5e6',0,4.2,-9,p);const t=mesh(box(.3,4.6,2.8),W,0,6.4,-9,p);t.rotation.x=-.18;mesh(box(.32,1.2,2.5),'#d9532c',0,7.7,-9.3,p);
    mesh(box(2.2,.8,.8),'#24404a',0,4.3,8.6,p);const spin=[],gear=[],disc=[];for(const q of props){const e=mesh(cyl(.6,.5,4,12),W,q,3.1,2.6,p);e.rotation.x=Math.PI/2;{const d=mesh(new THREE.CircleGeometry(2.05,28),lam('#cfd6d8',{transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),q,3.1,4.75,p);d.castShadow=false;d.visible=false;disc.push(d)}spin.push(mesh(box(4,.34,.1),'#33383b',q,3.1,4.7,p),mesh(box(.34,4,.1),'#d9532c',q,3.1,4.72,p))}for(const [x,y,z] of [[-3.6,.6,1],[3.6,.6,1],[0,.4,7]]){const w=mesh(cyl(y,y,.5,12),'#2b2f31',x,y,z,p),k=mesh(box(.22,2,.22),'#aab2b5',x,y+1.2,z,p);w.rotation.z=Math.PI/2;gear.push(w,k)}return{p,spin,gear,disc}};
  const p3=makeOrion();g.add(p3.p);for(const [x,z] of [[108,-160],[120,-166],[186,-140]])plane(x,z,-.6,.42,[0]);SOLID.push([150,-150,4,9],[155.1,-140.6,.8,.8],[154.9,-151,.8,.8]);
  for(const x of [40,225]){mesh(cyl(.09,.12,7,6),'#c9ced0',x,3.5,-182,g);const s=mesh(new THREE.ConeGeometry(.8,3.6,10,1,true),lam('#ff7a2b',{side:THREE.DoubleSide}),x+1.7,6.8,-182,g);s.rotation.z=-1.4}
  for(let i=0;i<=26;i++)for(const z of [-210.5,-187.5])mesh(ball(.28,8),new THREE.MeshBasicMaterial({color:'#fff3b0'}),-34+i*12.6,.3,z,g).castShadow=false;
  // weather radar on the prairie
  const r=new THREE.Group();r.position.set(236,height(236,-160)-7,-160);g.add(r);for(let i=0;i<4;i++)mesh(cyl(.2,.3,13,6),'#c9ced0',i%2?2:-2,6.5,i>1?2:-2,r);mesh(ball(4.6,24),'#ffffff',0,16,0,r);
  p3.home=()=>{p3.p.position.set(150,0,-150);p3.p.rotation.set(0,.5,0);p3.gear.forEach(w=>w.visible=true);p3.disc.forEach(d=>d.visible=false);p3.spin.forEach(s=>s.rotation.z=.6)};fuse(g,[p3.p]);fuse(p3.p,[...p3.spin,...p3.gear,...p3.disc]);p3.home();return p3;
}
function makeGlobe(scene){
  const g=new THREE.Group();g.position.set(SOS.x,7,SOS.z);g.rotation.y=Math.PI/2;g.scale.setScalar(1.6);scene.add(g);const dome=mesh(ball(12.5,48),new THREE.MeshPhongMaterial({color:'#f3f6f7',shininess:30}),0,24.6,0,g);dome.receiveShadow=false;for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,l=mesh(cyl(.3,.4,11,8),'#ffffff',Math.cos(a)*11.9,15.2,Math.sin(a)*11.9,g);l.rotation.set(-Math.sin(a)*.12,0,Math.cos(a)*.12)}
  for(const [r,h,c] of [[14,.3,'#e9e6dc']]){const m=mesh(cyl(r,r,h,48),c,0,h/2,0,g);m.castShadow=false}
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;mesh(cyl(.38,.46,9.6,12),'#ffffff',Math.cos(a)*12.6,4.8,Math.sin(a)*12.6,g)}
  const ring=mesh(new THREE.TorusGeometry(12.6,.62,10,64),'#ffffff',0,9.9,0,g);ring.rotation.x=Math.PI/2;
  const ball2=mesh(ball(4.6,64),'#2f86b8',0,5.12,0,g);ball2.receiveShadow=false;return{ball:ball2,dome,g};// sphere.js paints it
}
const CITY={KFAR:'Fargo',KBIS:'Bismarck',KFSD:'Sioux Falls',KRAP:'Rapid City',KDEN:'Denver',KABQ:'Albuquerque',KDDC:'Dodge City',KOMA:'Omaha',KDTW:'Detroit',KIND:'Indianapolis',KOKC:'Oklahoma City',KDSM:'Des Moines',KMCI:'Kansas City',KMKE:'Milwaukee',KMSP:'Minneapolis',KPIT:'Pittsburgh',KBIL:'Billings',KBOI:'Boise',KBUF:'Buffalo',KATL:'Atlanta',KCLT:'Charlotte',KSTL:'St. Louis',KORD:'Chicago',KLIT:'Little Rock',KJAX:'Jacksonville',KSLC:'Salt Lake City',KBNA:'Nashville',KRNO:'Reno',KJFK:'New York',KDCA:'Washington',KPDX:'Portland, Oregon',KPWM:'Portland, Maine',KRDU:'Raleigh',KDFW:'Dallas',KGTF:'Great Falls',KIAH:'Houston',KELP:'El Paso',KSAT:'San Antonio',KSEA:'Seattle',KLAS:'Las Vegas',KMSY:'New Orleans',KTPA:'Tampa',KBOS:'Boston',KSFO:'San Francisco',KMIA:'Miami',KPHX:'Phoenix',KLAX:'Los Angeles',KSAN:'San Diego'};
const heat=t=>new C().setHSL(mix(.62,.02,clamp((t-10)/65)),.72,.52);
function makeMap(scene){
  const g=new THREE.Group();g.position.set(MAP.x,7,MAP.z);scene.add(g);
  const frame=new THREE.Group(),old=new THREE.Group();g.add(frame,old);// the old group is the saved map, shown until the live one is ready (weather.js)
  for(let i=0;i<7;i++){const r=mesh(new THREE.TorusGeometry(17.4,.32,6,30,Math.PI),'#f6f3ea',-24+i*8,.2,0,frame);r.rotation.y=Math.PI/2}for(const a of [0,.62,-.62,1.2,-1.2])mesh(box(48.5,.25,.25),'#f6f3ea',0,.2+Math.cos(a)*17.4,Math.sin(a)*17.4,frame);const shell=new THREE.Mesh(new THREE.CylinderGeometry(17.5,17.5,48,30,1,true,0,Math.PI),new THREE.MeshLambertMaterial({color:'#dcebf0',transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));shell.rotation.z=Math.PI/2;shell.position.y=.2;frame.add(shell);
  const pool=mesh(box(46,.4,30),'#2a7d93',0,.2,0,old);pool.castShadow=false;mesh(box(47.4,.3,31.4),'#f6f3ea',0,.1,0,g).castShadow=false;
  for(const ringPts of LAND){const s=new THREE.Shape(ringPts.map(([x,z])=>new THREE.Vector2(x,-z)));const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false}),'#e8d8a8',0,.4,0,old);m.rotation.x=-Math.PI/2;m.castShadow=false}
  const pts=[];for(const l of STATES)for(let i=1;i<l.length;i++)pts.push(l[i-1][0],.78,l[i-1][1],l[i][0],.78,l[i][1]);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));old.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#a08c5c'})));
  const clouds=[],rain=[];
  OBS.forEach(o=>{const h=.35+clamp((o.t-5)/65)*2.6;mesh(cyl(.26,.26,h,10),lam(heat(o.t)),o.x,.75+h/2,o.z,old);
    const n={BKN:3,OVC:4,VV:4,SCT:1}[o.c]||0;for(let k=0;k<n;k++)clouds.push({x:o.x+(k-1)*.62,y:4.4+(k%2)*.2,z:o.z+(k%2)*.4,s:.72-.08*Math.abs(k-1),sy:.42});
    if(/rain|snow|drizzle/i.test(o.d))for(let k=0;k<16;k++)rain.push({x:o.x+rnd()*2-1,y:rnd()*3+1,z:o.z+rnd()*1.4-.7,s:1})});
  const cm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),lam('#fff',{transparent:true,opacity:.9}),clouds.length),o=new THREE.Object3D();
  clouds.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.scale.set(p.s,p.sy,p.s);o.updateMatrix();cm.setMatrixAt(i,o.matrix)});old.add(cm);
  const rm=new THREE.InstancedMesh(box(.035,.32,.035),new THREE.MeshBasicMaterial({color:'#5fb8ff'}),rain.length);rm.frustumCulled=false;old.add(rm);
  const pin=mesh(new THREE.ConeGeometry(.3,.8,4),new THREE.MeshBasicMaterial({color:'#ff6a3d'}),0,4,0,g);pin.rotation.x=Math.PI;pin.visible=false;
  return{pin,frame,old,cloud:cm.material,tick(t){rain.forEach((p,i)=>{o.position.set(p.x,.8+((p.y-t*4)%3.2+3.2)%3.2,p.z);o.scale.set(1,1,1);o.updateMatrix();rm.setMatrixAt(i,o.matrix)});rm.instanceMatrix.needsUpdate=true},
    near(x,z){let b=null,d=3.2;for(const s of OBS){const e=Math.hypot(x-MAP.x-s.x,z-MAP.z-s.z);if(e<d){d=e;b=s}}return b}};
}
function makeBalloon(scene){
  const pad=new THREE.Group();pad.position.set(BAL.x,7,BAL.z);scene.add(pad);
  mesh(cyl(8,8,.2,40),'#d9dcd6',0,.1,0,pad).castShadow=false;const r=mesh(new THREE.TorusGeometry(6.2,.18,6,48),'#ff6a3d',0,.22,0,pad);r.rotation.x=Math.PI/2;
  const shed=new THREE.Group();shed.position.set(-13,0,3);pad.add(shed);mesh(box(5,3.4,5),'#f6f3ea',0,1.7,0,shed);const dome=mesh(ball(2.4,18),'#ffffff',0,3.6,0,shed);mesh(box(1.4,2.2,.1),'#0b3a4a',0,1.1,2.52,shed);
  const g=new THREE.Group();g.position.set(BAL.x,7.2,BAL.z);scene.add(g);
  const env=mesh(ball(1.5,28),new THREE.MeshPhongMaterial({color:'#fdf6ea',transparent:true,opacity:.86,shininess:80}),0,6.6,0,g);env.scale.y=1.12;
  const line=mesh(cyl(.025,.025,5,5),'#ffffff',0,2.6,0,g);
  const chute=mesh(new THREE.SphereGeometry(1.5,16,8,0,TAU,0,Math.PI/2),lam('#ff7a2b',{side:THREE.DoubleSide}),0,5,0,g);chute.visible=false;
  const sonde=mesh(box(.5,.6,.35),'#ffffff',.3,2.9,0,g);
  return{g,env,chute,line};
}
function makeBeach(scene){
  const g=new THREE.Group();scene.add(g);
  const house=(x,z,c,rf,r)=>{const h=new THREE.Group();h.position.set(x,height(x,z)+.5,z);h.rotation.y=r;g.add(h);mesh(box(6,3.2,5),c,0,1.9,0,h);const f=mesh(new THREE.ConeGeometry(5.1,2.6,4),rf,0,4.8,0,h);f.rotation.y=Math.PI/4;mesh(box(8,.3,8),'#caa877',0,.2,.8,h);for(const a of [-3,3])for(const b of [-2,4])mesh(cyl(.16,.16,2,6),'#8f6f4a',a,-.8,b,h);mesh(box(1.1,2,.1),'#0b3a4a',0,1.35,2.53,h);for(const a of [-1.9,1.9])mesh(box(1.1,1,.1),'#ffe9a8',a,2.1,2.53,h)};
  house(150,96,'#7cc0c4','#3f7a6c',1.45);house(153,124,'#f08a6c','#7b4b3f',1.62);house(149,139,'#f3cf6b','#8a5a34',1.5);house(152,154,'#f6f3ea','#b9563d',1.8);house(118,112,'#d9b2c4','#6b4a5c',.2);house(116,136,'#a9c48c','#4e5f45',1.6);house(98,112,'#f6f3ea','#3f6470',0);house(100,158,'#7cc0c4','#7b4b3f',3.1);
  // evacuation sign and siren
  const s=new THREE.Group();s.position.set(170,height(170,105),105);s.rotation.y=-1.3;g.add(s);mesh(cyl(.09,.09,2.2,6),'#8f979a',0,1.1,0,s);const b=mesh(box(1.9,1.3,.08),'#1d5fa8',0,2.8,0,s);const ar=mesh(new THREE.ConeGeometry(.35,.7,3),'#ffffff',0,2.8,.06,s);ar.scale.z=.1;const a2=mesh(new THREE.ConeGeometry(.35,.7,3),'#ffffff',0,2.8,-.06,s);a2.scale.z=.1;
  const t=new THREE.Group();t.position.set(138,height(138,100),100);g.add(t);mesh(cyl(.14,.2,8,8),'#c9ced0',0,4,0,t);for(const y of [7.3,8])mesh(cyl(.7,.5,.4,12),'#ff6a3d',0,y,0,t);
  const buoy=new THREE.Group();buoy.position.set(262,0,122);g.add(buoy);mesh(cyl(2.2,1.7,1,16),'#ff8a1f',0,.2,0,buoy);mesh(cyl(1.8,1.8,.3,16),'#ffffff',0,.8,0,buoy);for(let i=0;i<4;i++){const a=i*TAU/4,l=mesh(cyl(.08,.08,4.4,5),'#eef3f4',Math.cos(a)*.75,3,Math.sin(a)*.75,buoy);l.rotation.set(-Math.sin(a)*.14,0,Math.cos(a)*.14)}mesh(cyl(.5,.5,.5,10),'#ffd34d',0,5.3,0,buoy);
  const ping=mesh(new THREE.TorusGeometry(1,.09,6,40),new THREE.MeshBasicMaterial({color:'#ff6a3d',transparent:true}),0,6,0,buoy);ping.visible=false;ping.castShadow=false;
  fuse(g,[buoy]);fuse(buoy,[ping]);return{buoy,ping};
}
function makeGlacier(scene){
  const g=new THREE.Group();scene.add(g);const ice=[],m=new THREE.MeshPhongMaterial({color:'#bfe9fb',emissive:'#2f86ad',emissiveIntensity:.42,flatShading:true,shininess:50});
  for(let i=0;i<420&&ice.length<120;i++){const x=-200+rnd()*112,z=-226+rnd()*142,y0=height(x,z),pd=Math.min(...DECKS.slice(1).map(d=>segD(x,z,d[0],d[1])));if(y0>8||pd<25+rnd()*6||z>-1.15*(x+100)*.45-150&&x<-128)continue;const back=clamp((-z-120)/90),w=8+rnd()*8,h=(15+back*17)*(.75+rnd()*.45),y=Math.max(-5,y0-2);
    const geo=box(w,1,w*(.8+rnd()*.5)),p=geo.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)>0){const a=Math.sin(p.getX(k)*9+i)*.12,b=Math.sin(p.getZ(k)*7+i*2)*.12;p.setXYZ(k,p.getX(k)*(.72+a),p.getY(k)+a+b,p.getZ(k)*(.72+b))}geo.translate(0,.5,0);geo.computeVertexNormals();
    const b=mesh(geo,m,x,y,z,g);b.rotation.y=rnd()*TAU;b.scale.y=h;ice.push({b,h,k:.55+rnd()*.45})}
  const bergs=[];for(let i=0;i<9;i++){const b=mesh(new THREE.IcosahedronGeometry(1.6+rnd()*1.6,0),m,-205+rnd()*46,0,-150+rnd()*56,g);b.scale.y=.7;b.rotation.y=rnd()*6;bergs.push(b)}
  for(const [x,z] of [[-156,-131],[-148,-138],[-141,-133]]){const y=5.75;mesh(cyl(.12,.12,1.3,6),'#8f6f4a',x,y+.6,z,g)}
  return{set(v,t){for(const i of ice){const s=i.h*(1-clamp(v/i.k));i.b.visible=s>1.6;i.b.scale.y=Math.max(.05,s)}bergs.forEach((b,i)=>{const k=clamp(v*2.4-i*.12);b.visible=k>0;b.scale.set(k,k*.7,k);b.position.y=sea.y+.25*Math.sin(t+i);b.rotation.y+=.0015})}};
}
function makeDeep(scene){
  const g=new THREE.Group();scene.add(g);
  const float=[];for(const [a,b,w,y,fl] of DECKS){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=new THREE.Group();d.position.set((a[0]+b[0])/2,y-.17,(a[1]+b[1])/2);d.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);g.add(d);if(fl)float.push(d);for(let i=0;i<Math.ceil(L/1.1);i++)mesh(box(w*2-.4,.3,1),i%2?'#c69a63':'#bb8f59',0,0,-L/2+.55+i*1.1,d);for(let i=0;i<=L/6;i++)for(const s of [-1,1])mesh(cyl(.17,.17,10,6),'#8f6f4a',s*(w-.3),-3.8,-L/2+.6+i*6,d);fuse(d)}
  const hut=new THREE.Group();hut.position.set(-240,height(-240,92),93);g.add(hut);for(const a of [-2.6,2.6])for(const b of [-2,2])mesh(cyl(.14,.14,3.4,6),'#f6f3ea',a,1.7,b,hut);const hr=mesh(new THREE.ConeGeometry(4.8,2,4),'#c98a12',0,4.4,0,hut);hr.rotation.y=Math.PI/4;
  const sub=new THREE.Group();scene.add(sub);const Y=lam('#ffc21f',{emissive:'#6b4a00',emissiveIntensity:.55}),body=mesh(new THREE.CapsuleGeometry(1.35,3.4,8,20),Y,0,0,0,sub);body.rotation.x=Math.PI/2;
  mesh(cyl(.75,.9,1.1,16),Y,0,1.55,.2,sub);const win=mesh(ball(1.05,20),new THREE.MeshPhongMaterial({color:'#9fe3f2',emissive:'#2f9fc0',emissiveIntensity:.5,shininess:120}),0,0,2.45,sub);
  for(const x of [-1.55,1.55]){const s=mesh(new THREE.CapsuleGeometry(.38,3,6,12),'#e8a800',x,-.95,0,sub);s.rotation.x=Math.PI/2;mesh(ball(.24,10),new THREE.MeshBasicMaterial({color:'#fffbe0'}),x*.6,.95,2.3,sub)}
  const prop=mesh(box(1.7,.22,.1),'#33505a',0,0,-3.3,sub);const lamp=new THREE.SpotLight('#fff3d0',0,70,.62,.55,1.2);lamp.position.set(0,.6,2.6);lamp.target.position.set(0,-3.5,16);sub.add(lamp,lamp.target);
  // hydrothermal vent
  const vy=height(VENT.x,VENT.z),v=new THREE.Group();v.position.set(VENT.x,vy,VENT.z);scene.add(v);
  for(const [x,z,h,r] of [[0,0,11,1.7],[3,1.6,7.5,1.3],[-2.8,2,6,1.2],[1.2,-3,8.4,1.2]])for(let k=0;k<6;k++){const s=mesh(new THREE.DodecahedronGeometry(r*(1.5-k*.17),0),'#5a4f4b',x+Math.sin(k*2+x)*.3,k*h/6,z+Math.cos(k*3)*.3,v);s.scale.y=1.2;s.rotation.y=k}
  const glow=new THREE.PointLight('#ff7a3a',0,34,1.3);glow.position.set(0,9,3);v.add(glow);
  const smoke=[],sm=lam('#141518',{transparent:true,opacity:.62});for(let i=0;i<34;i++){const s=mesh(new THREE.IcosahedronGeometry(1,1),sm,0,0,0,v);s.castShadow=false;smoke.push(s)}
  const T=[],H=[];for(let i=0;i<110;i++){const a=rnd()*TAU,r=4.2+rnd()*4.5,x=VENT.x+Math.cos(a)*r,z=VENT.z+Math.sin(a)*r,h=1+rnd()*1.7,y=height(x,z);T.push({x,y:y+h/2-.2,z,s:1,sy:h});H.push({x,y:y+h,z,s:1})}
  scatter(scene,cyl(.12,.15,1,6),lam('#f3efe4'),T,false);scatter(scene,ball(.24,8),lam('#e0312b',{emissive:'#7a0f0a'}),H,false);
  // life in the water column
  const fish=new THREE.InstancedMesh(new THREE.ConeGeometry(.22,1,5),lam('#fff'),90);fish.frustumCulled=false;const F=[];for(let i=0;i<90;i++){F.push({r:9+rnd()*13,a:rnd()*TAU,y:-5-rnd()*12,s:.6+rnd()*.7,w:i%2});fish.setColorAt(i,new C(i%2?'#ffb347':'#cfe8f0'))}scene.add(fish);
  const jm=new THREE.MeshBasicMaterial({color:'#7fe0ff',transparent:true,opacity:.75}),jel=[];for(let i=0;i<16;i++){const j=new THREE.Group(),s=mesh(new THREE.SphereGeometry(.7,14,8,0,TAU,0,Math.PI/2),jm,0,0,0,j);s.castShadow=false;for(let k=0;k<5;k++)mesh(cyl(.025,.01,2.2,4),jm,Math.cos(k*1.26)*.4,-1.1,Math.sin(k*1.26)*.4,j).castShadow=false;j.position.set(-338-rnd()*75,-24-rnd()*18,28+rnd()*70);j.userData={y:j.position.y,p:rnd()*6};scene.add(j);jel.push(j)}
  const sn=new Float32Array(900*3);for(let i=0;i<sn.length;i+=3){sn[i]=rnd()*60-30;sn[i+1]=rnd()*40-20;sn[i+2]=rnd()*60-30}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sn,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:'#cfeaf0',size:.11,transparent:true,opacity:.7}));snow.frustumCulled=false;snow.visible=false;scene.add(snow);
  const o=new THREE.Object3D();
  return{sub,prop,lamp,glow,snow,tick(t){float.forEach(d=>{d.userData.y??=d.position.y;d.position.y=d.userData.y+sea.y});
    smoke.forEach((s,i)=>{const k=(t*.16+i/34)%1,c=[[0,0,11],[3,1.6,7.5],[1.2,-3,8.4]][i%3];s.position.set(c[0]+Math.sin(t*.7+i)*k*2.4,c[2]+k*17,c[1]+Math.cos(t*.6+i*2)*k*2.4);s.scale.setScalar(.45+k*2.7)});
    F.forEach((f,i)=>{const a=f.a+t*.22*(f.w?1:-1);o.position.set(-326+Math.cos(a)*f.r,f.y+Math.sin(t+i)*.3,74+Math.sin(a)*f.r);o.rotation.set(0,-a+(f.w?0:Math.PI),0);o.rotateX(Math.PI/2);o.scale.setScalar(f.s);o.updateMatrix();fish.setMatrixAt(i,o.matrix)});fish.instanceMatrix.needsUpdate=true;
    jel.forEach(j=>{const u=j.userData;j.position.y=u.y+Math.sin(t*.5+u.p)*2;const k=1+.13*Math.sin(t*2+u.p);j.scale.set(k,1/k,k)});}};
}
function makeExtras(scene){
  // The overpass: NOAA's first acre in Second Life sat under a highway
  const g=new THREE.Group();g.position.set(ACRE.x,7,ACRE.z);g.rotation.y=.35;scene.add(g);
  mesh(box(46,1.1,8),'#a9aca8',0,8.4,0,g);mesh(box(46,.1,7),'#454b4f',0,9,0,g);for(const z of [-3.9,3.9])mesh(box(46,1,.35),'#c8cbc6',0,9.4,z,g);for(let i=-10;i<=10;i++)mesh(box(1.1,.04,.18),'#ffd34d',i*2.2,9.07,0,g);
  for(const x of [-15,0,15]){mesh(cyl(.9,1.05,8,12),'#b9bcb7',x,4,0,g);mesh(box(1.8,.9,7.4),'#b9bcb7',x,7.6,0,g)}
  const lawn=mesh(box(11,.12,10),'#8fc05a',7.5,.08,0,g);lawn.castShadow=false;for(const [x,z] of [[2,-5],[13,-5],[2,5],[13,5]])mesh(cyl(.1,.1,1,6),'#ffffff',x,.5,z,g);
  mesh(cyl(.5,.8,1,12),'#f6f3ea',7.5,.5,0,g);const mini=mesh(ball(1.1,28),new THREE.MeshLambertMaterial({map:new THREE.TextureLoader().load(DAY,t=>{t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true})}),7.5,2.3,0,g);
  // Hurricane merry-go-round
  const m=new THREE.Group();m.position.set(SPIN.x,17,SPIN.z);scene.add(m);mesh(cyl(6.4,6.4,.4,40),'#f6f3ea',0,.2,0,m);const s=new THREE.Group();m.add(s);
  const puff=lam('#ffffff'),arm=[];for(let a=0;a<3;a++)for(let k=0;k<13;k++){const r=1.5+k*.36,t=a*TAU/3+k*.33,p=mesh(new THREE.IcosahedronGeometry(.85-k*.035,1),puff,Math.cos(t)*r,6.4+.25*Math.sin(k),Math.sin(t)*r,s);p.scale.y=.55}
  mesh(cyl(.35,.35,6.2,12),'#ff6a3d',0,3.3,0,m);
  for(let i=0;i<4;i++){const a=i*TAU/4,p=new THREE.Group();p.position.set(Math.cos(a)*4.7,2.3,Math.sin(a)*4.7);p.rotation.y=Math.PI-a;s.add(p);const f=mesh(new THREE.CapsuleGeometry(.36,1.9,5,10),'#ffffff',0,0,0,p);f.rotation.x=Math.PI/2;mesh(box(3.2,.1,.6),'#dfe5e6',0,0,.1,p);mesh(box(.1,.8,.5),'#0b7fb0',0,.55,-1.1,p);mesh(cyl(.04,.04,4,5),'#c9ced0',0,2,0,p)}
  const lh=new THREE.Group();lh.position.set(218,height(218,20),20);lh.scale.setScalar(1.5);scene.add(lh);for(let i=0;i<5;i++)mesh(cyl(2-i*.2,2.2-i*.2,3.4,18),i%2?'#d9532c':'#ffffff',0,1.4+i*3.4,0,lh);mesh(cyl(1.5,1.5,1.8,12),new THREE.MeshBasicMaterial({color:'#fff3c4'}),0,17.7,0,lh);mesh(new THREE.ConeGeometry(1.9,1.5,14),'#d9532c',0,19.3,0,lh);SOLID.push([218,20,3.3,3.3,31]);
  return{mini,spin:s};
}
// The lagoon reef: it pales as the water warms
function makeReef(scene){
  const m=lam('#ffffff',{emissive:'#ffffff',emissiveIntensity:0}),a=[],b=[],c=[];for(let i=0;i<900&&a.length<260;i++){const x=-174+rnd()*70,z=82+rnd()*96,y=height(x,z);if(y>-1.6||y<-5)continue;const o={x,y:y+.2,z,r:rnd()*6,s:.5+rnd()*.9,c:['#ff6f61','#ffb347','#c15cff','#ff4f8b','#ffe066','#35c98f'][i%6]};(i%3?i%3===1?a:b:c).push(o)}
  scatter(scene,new THREE.IcosahedronGeometry(1,1),m,a.map(o=>({...o,sy:o.s*.7})),false);scatter(scene,new THREE.ConeGeometry(.9,2,7,1,true).rotateX(Math.PI),new THREE.MeshLambertMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:0,side:THREE.DoubleSide}),b.map(o=>({...o,y:o.y+.6})),false);
  const k=scatter(scene,cyl(.12,.3,2.2,5),m,c.flatMap(o=>[-.5,0,.5].map(q=>({...o,x:o.x+q*o.s,y:o.y+.7,rz:q*.9}))),false);const mats=scene.children.filter(q=>q.isInstancedMesh).slice(-3).map(q=>q.material);
  return{set(v){for(const q of mats)q.emissiveIntensity=.62*sst(.15,.8,v)}};
}
// Weather that belongs to a place: snow over the bay, rain and a standing storm over the coast
// Rain, snow and the clouds that hang over each land. twins.js says how much of each there is
function makeWeather(scene){
  // One bank of clouds per land, in the order of CLIMATES: center, how far it reaches each way, and how low it hangs. The cloudier the place, the more of its bank is drawn
  const storm=new THREE.Group();scene.add(storm);let seed2=77;const own=()=>(seed2=seed2*16807%2147483647)/2147483647;
  const banks=[[-145,-128,85,80,72],[-185,84,85,80,76],[185,-155,165,58,70],[178,98,104,95,66],[12,28,95,88,84]].map(([cx,cz,rx,rz,y0],n)=>{const r=n===3?rnd:own,l=[];for(let i=0;i<30;i++){const a=r()*TAU,q=Math.sqrt(r()),x=cx+Math.cos(a)*q*rx,z=cz+Math.sin(a)*q*rz,s=13+r()*12;for(let k=0;k<3;k++)l.push({x:x+(k-1)*s*.8,y:y0+r()*14,z:z+(r()-.5)*s,s,sy:s*.4})}
    const m=scatter(storm,new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({emissiveIntensity:.6,fog:false,transparent:true}),l,false);m.receiveShadow=false;m.computeBoundingSphere();m.frustumCulled=true;m.at=[cx,cz,rx+25,rz+25,y0];return m});
  const PALE=new C('#eef3f5'),GREY=new C('#77858d'),DARK=new C('#525f67'),GLOW=[new C('#94a3ab'),new C('#7a8992'),new C('#3c474f')];
  // cover: 0 is a clear sky and 1 is overcast. wet: rain or snow falling from it
  const bank=(n,cover,wet)=>{const m=banks[n],c=m.material,a=sst(.3,.9,cover),b=clamp(wet*1.4);m.count=Math.round(30*clamp(cover))*3;m.visible=m.count>0;c.color.copy(PALE).lerp(GREY,a).lerp(DARK,b);c.emissive.copy(GLOW[0]).lerp(GLOW[1],a).lerp(GLOW[2],b)};
  const N=900,MORE=2700,box3=48,p=new Float32Array(MORE*3);for(let i=0;i<MORE*3;i++)p[i]=(i<N*3?rnd():own())*box3;// the rest are for a blizzard
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(p.slice(),3));const flakes=new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffffff',size:.17,transparent:true}));
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:'#cfe0e8',transparent:true}));for(const o of [flakes,rain]){o.frustumCulled=false;o.visible=false;scene.add(o)}
  // Thin a bank out while you fly through it, so you can still see where you're going
  const part=c=>{for(const m of banks){const [x,z,a,b,y]=m.at,e=Math.hypot((c.x-x)/a,(c.z-z)/b);m.material.opacity=1-.75*sst(1.25,1,e)*sst(y-28,y-10,c.y)}};
  const wrap=(v,c)=>((v-c)%box3+box3)%box3-box3/2+c;let was=0,rx=0,rz=0,sx=0,sz=0;
  // wind: meters a second toward the east and the south. How far it has carried the rain and snow is added up, so a change in the wind doesn't make them jump
  return{storm,bank,vx:0,vz:0,off:0,wind:[-6,0],tick(t,cam,snow,wet){const dt=clamp(t-was,0,.1),[wx,wz]=this.wind;was=t;rx+=wx*1.2*dt;rz+=wz*1.2*dt;sx+=wx*.5*dt;sz+=wz*.5*dt;if(this.off)snow=wet=0;flakes.visible=snow>.03;rain.visible=wet>.03;const c=cam.position;part(c);
    // Light rain is fewer drops, not just fainter ones
    if(flakes.visible){const a=sg.attributes.position,n=Math.round(N*clamp(.25+snow)+(MORE-N)*sst(.7,1,snow));sg.setDrawRange(0,n);for(let i=0;i<n;i++)a.setXYZ(i,wrap(p[i*3]+Math.sin(t*.6+i)*1.2+sx,c.x),wrap(p[i*3+1]-t*2.6,c.y),wrap(p[i*3+2]+Math.cos(t*.5+i)+sz,c.z));a.needsUpdate=true;flakes.material.opacity=Math.min(.95,.35+snow)*sst(.03,.12,snow)}
    if(rain.visible){const a=rg.attributes.position,n=Math.round(N*clamp(.2+wet)),lx=wx*1.2*1.3/34,lz=wz*1.2*1.3/34;rg.setDrawRange(0,n*2);for(let i=0;i<n;i++){const x=wrap(p[i*3]+rx,c.x),y=wrap(p[i*3+1]-t*34,c.y),z=wrap(p[i*3+2]+rz,c.z);a.setXYZ(i*2,x,y,z);a.setXYZ(i*2+1,x-lx+this.vx*.035,y+1.3,z-lz+this.vz*.035)}a.needsUpdate=true;rain.material.opacity=Math.min(.6,.18+wet*.42)*sst(.03,.12,wet)}}};
}
function makeRail(scene){
  const root=scene,R=new THREE.Group();scene.add(R);scene=R;
  const n=RAIL.length,pts=RAIL.map(([x,z],i)=>new V(x,RAILY[i],z)),curve=new THREE.CatmullRomCurve3(pts,true);const b=mesh(new THREE.TubeGeometry(curve,520,.42,6,true),'#eef0ea',0,0,0,scene);b.receiveShadow=false;
  // No posts stand on the weather map, where they'd read as weather. The pavilion's hoops carry the track across it instead
  const onMap=i=>{const [x,z]=RAIL[(i+n)%n];return Math.abs(x-MAP.x)<24.6&&Math.abs(z-MAP.z)<16.6},hang=[];
  for(let k=0;k<7;k++){const X=MAP.x-24+k*8;for(let i=0;i<n;i++){const a=RAIL[i],b=RAIL[(i+1)%n];if((a[0]-X)*(b[0]-X)>0||a[0]===b[0])continue;const t=(X-a[0])/(b[0]-a[0]),z=a[1]+(b[1]-a[1])*t,y=RAILY[i]+(RAILY[(i+1)%n]-RAILY[i])*t,d=z-MAP.z;if(Math.abs(d)>15.5)continue;const top=7.2+Math.sqrt(17.4*17.4-d*d);if(top-y>.8)hang.push({x:X,y:(y+top)/2,z,s:1,sy:top-y})}}scatter(scene,cyl(.07,.07,1,6),lam('#f6f3ea'),hang);
  const posts=[];for(let i=0;i<n;i++){const [x,z]=RAIL[i],y=height(x,z);if(onMap(i)||i%4&&!onMap(i-1)&&!onMap(i+1))continue;if(PATHS.some(p=>lineD(x,z,p.l)<p.w/2+.6))continue;posts.push({x,y:(y+RAILY[i])/2-.3,z,s:1,sy:RAILY[i]-y+.6})}scatter(scene,cyl(.28,.42,1,8),lam('#dfe2dc'),posts);
  for(const s of STOPS){const g=new THREE.Group();g.position.set(s.x,s.y,s.z);g.rotation.y=s.r;scene.add(g);const L=s.len,W='#f4f6f5',O='#ff6a3d';
    mesh(box(2.9,.3,13),'#c69a63',3,-.5,0,g);mesh(box(4,.25,14),O,3,4,0,g);for(const q of [-5.5,5.5])mesh(cyl(.13,.13,4.4,6),W,4,1.8,q,g);
    for(const q of [-5,5])for(const a of [2.2,4]){const [x,z]=s.at(a,q),d=s.y-height(x,z);mesh(cyl(.2,.24,d,8),W,a,-d/2-.6,q,g)}
    for(const q of [-1,1]){mesh(box(.1,.1,4.9),O,4.35,.65,q*4.05,g);for(const k of [1.7,4,6.3])mesh(box(.1,1,.1),W,4.35,.15,q*k,g)}for(const q of [-6.45,6.45]){mesh(box(2.7,.1,.1),O,3,.65,q,g);mesh(box(.1,1,.1),W,1.75,.15,q,g)}
    // The stairs down to the ground
    const n=Math.ceil(L/.42);for(let i=0;i<n;i++){const a=(i+.5)*L/n;mesh(box(L/n+.06,.12,2.8),i%2?'#c69a63':'#bb8f59',4.4+a,-.41-a*SLOPE,0,g)}const hy=Math.hypot(L,L*SLOPE),an=-Math.atan(SLOPE);
    for(const q of [-1.45,1.45]){const b=mesh(box(hy,.34,.12),W,4.4+L/2,-.55-L*SLOPE/2,q,g),h=mesh(box(hy,.1,.1),O,4.4+L/2,.62-L*SLOPE/2,q,g);b.rotation.z=h.rotation.z=an;for(let k=0;k<=L;k+=2.2)mesh(box(.08,1,.08),W,4.4+k,.12-k*SLOPE,q,g);for(let k=4;k<L-2;k+=5){const [x,z]=s.at(4.4+k,q),d=s.y-.7-k*SLOPE-height(x,z);if(d>.5)mesh(cyl(.13,.15,d,6),W,4.4+k,-.7-k*SLOPE-d/2,q,g)}}fuse(g)}
  // Every train runs on one timetable, worked out from the time of day, so all visitors see them in the same places without anything being sent
  const len=curve.getLength(),N=4,CARS=N*3,WAIT=6,V0=13,EASE=3,one=new THREE.Object3D(),body=[[new THREE.CapsuleGeometry(1.25,4.2,8,16).rotateX(Math.PI/2).translate(0,1.35,0),'#ff6a3d'],[new THREE.CapsuleGeometry(1.28,3.7,8,16).scale(1,1,.62).rotateX(Math.PI/2).translate(0,1.75,0),'#153f4e'],[box(1.7,.3,5).clone().translate(0,2.62,0),'#ffffff']].map(([g,c])=>{const m=new THREE.InstancedMesh(g,lam(c),CARS);m.castShadow=true;m.frustumCulled=false;root.add(m);return m});
  const legs=STOPS.map((s,i)=>({i,u:s.u+6.9/len})).sort((a,b)=>a.u-b.u);let loop=0;legs.forEach((l,i)=>{l.d=((legs[(i+1)%legs.length].u-l.u+1)%1)*len;l.t=l.d/V0+EASE;l.from=loop;loop+=WAIT+l.t});
  // Where train n is at a time in milliseconds: how far round the loop, and the station it's waiting at
  const train=(n,ms)=>{const t=(ms/1000%loop+n*loop/N)%loop,l=legs.reduce((a,b)=>b.from<=t?b:a),q=t-l.from-WAIT;if(q<=0)return{u:l.u%1,at:l.i};const a=EASE,e=l.t-q,s=q<a?V0*q*q/2/a:e<a?l.d-V0*e*e/2/a:V0*(q-a/2);return{u:(l.u+s/len)%1,at:-1}};
  return{g:R,len,N,train,set(ms){for(let n=0;n<N;n++){const {u}=train(n,ms);for(let i=0;i<3;i++){const v=u-i*6.9/len,p=railAt(v),a=railAt(v+.003);one.position.set(...p);one.lookAt(...a);one.updateMatrix();for(const m of body)m.setMatrixAt(n*3+i,one.matrix)}}for(const m of body)m.instanceMatrix.needsUpdate=true},
    // Riders stand on the roofs, up to nine to a train
    seat(n,k,ms){const v=train(n,ms).u-(k%3)*6.9/len,p=railAt(v),a=railAt(v+.004),h=Math.atan2(a[0]-p[0],a[2]-p[2]),o=[0,1.7,-1.7][k/3|0]||0;return{x:p[0]+Math.sin(h)*o,y:p[1]+2.75,z:p[2]+Math.cos(h)*o,h}}};
}
function makePerson(scene,jacket='#ff6a3d'){
  const g=new THREE.Group();scene.add(g);const skin='#c98d62',leg='#24505f';
  const b=mesh(new THREE.CapsuleGeometry(.33,.55,6,14),jacket,0,1.22,0,g);b.scale.z=.8;mesh(ball(.27,18),skin,0,1.95,0,g);const hat=mesh(new THREE.SphereGeometry(.3,16,8,0,TAU,0,Math.PI/2),'#0b3a4a',0,1.99,0,g);mesh(cyl(.3,.34,.05,16),'#0b3a4a',0,2,.12,g);mesh(box(.46,.56,.24),'#ffd34d',0,1.32,-.36,g);
  const limb=(x,y,l,r,c)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);mesh(new THREE.CapsuleGeometry(r,l,4,8),c,0,-l/2-r*.6,0,p);return p};
  return{g,b,la:limb(-.42,1.55,.5,.1,jacket),ra:limb(.42,1.55,.5,.1,jacket),ll:limb(-.17,.85,.56,.13,leg),rl:limb(.17,.85,.56,.13,leg)};
}
