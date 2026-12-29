// Everything you can visit. Each builder returns the parts the game animates.
function makePlaza(scene){
  const y=7.02,g=new THREE.Group();scene.add(g);
  const disc=(r,c,h,z=12,x=0)=>{const m=mesh(cyl(r,r,.12,48),c,x,y+h,z,g);m.castShadow=false};
  disc(17,'#cf7f63',0);disc(12.6,'#e3a283',.03);disc(8,'#cf7f63',.06);disc(5,'#d9dcd6',.09);
  // compass rose, where the old plaza had its stone seal
  for(let i=0;i<8;i++){const s=i%2?2.4:4.4,t=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.55,.9),new THREE.Vector2(0,s),new THREE.Vector2(-.55,.9)]);const m=mesh(new THREE.ShapeGeometry(t),i%2?'#ff6a3d':'#0b3a4a',0,y+.17,12,g);m.rotation.set(-Math.PI/2,0,i*TAU/8);m.castShadow=false}
  for(let i=0;i<4;i++)for(let k=-3;k<=3;k++){const a=i*TAU/4+TAU/8+k*.1,b=mesh(box(1.3,.55,.8),'#b9bdb6',Math.cos(a)*10.6,y+.35,12+Math.sin(a)*10.6,g);b.rotation.y=-a+Math.PI/2}
  // paths
  const path=(x0,z0,x1,z1,w=3.2)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2);for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,i/n),e=1.2,b=mesh(box(w,.14,1.7),i%2?'#dcc79d':'#d2bb8c',x,height(x,z)+.05,z,g);b.rotation.y=Math.atan2(x1-x0,z1-z0);const dx=(x1-x0)/L,dz=(z1-z0)/L;b.rotation.x=0;b.rotateX(-Math.atan2(height(x+dx*e,z+dz*e)-height(x-dx*e,z-dz*e),2*e));b.castShadow=false}};
  path(0,28,3,74);path(16,8,34,5);path(-17,14,-92,14);path(-12,0,-40,-22);path(14,-2,54,-44);path(-14,24,-34,36);path(14,24,53,46);
}
function makeGlobe(scene){
  const g=new THREE.Group();g.position.set(0,7,-26);scene.add(g);
  for(const [r,h,c] of [[14,.3,'#e9e6dc'],[11,.55,'#f6f3ea'],[7,.8,'#e9e6dc']]){const m=mesh(cyl(r,r,h,48),c,0,h/2,0,g);m.castShadow=false}
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;mesh(cyl(.38,.46,9.6,12),'#ffffff',Math.cos(a)*12.6,4.8,Math.sin(a)*12.6,g)}
  const ring=mesh(new THREE.TorusGeometry(12.6,.62,10,64),'#ffffff',0,9.9,0,g);ring.rotation.x=Math.PI/2;
  const tex=s=>{const t=new THREE.TextureLoader().load(s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  const day=tex(DAY),night=tex(NIGHT),mat=new THREE.MeshLambertMaterial({map:day,emissive:'#fff',emissiveMap:day,emissiveIntensity:.5});
  const ball2=mesh(ball(4.6,64),mat,0,7,0,g);ball2.receiveShadow=false;ball2.rotation.x=.55;
  return{ball:ball2,set(n){mat.map=n?night:day;mat.emissiveMap=n?night:day;mat.emissiveIntensity=n?3.2:.5;ball2.rotation.y=n?-.05:.1;mat.needsUpdate=true}};
}
const MAP={x:60,z:4,y:7.75},CITY={KFAR:'Fargo',KBIS:'Bismarck',KFSD:'Sioux Falls',KRAP:'Rapid City',KDEN:'Denver',KABQ:'Albuquerque',KDDC:'Dodge City',KOMA:'Omaha',KDTW:'Detroit',KIND:'Indianapolis',KOKC:'Oklahoma City',KDSM:'Des Moines',KMCI:'Kansas City',KMKE:'Milwaukee',KMSP:'Minneapolis',KPIT:'Pittsburgh',KBIL:'Billings',KBOI:'Boise',KBUF:'Buffalo',KATL:'Atlanta',KCLT:'Charlotte',KSTL:'St. Louis',KORD:'Chicago',KLIT:'Little Rock',KJAX:'Jacksonville',KSLC:'Salt Lake City',KBNA:'Nashville',KRNO:'Reno',KJFK:'New York',KDCA:'Washington',KPDX:'Portland, Oregon',KPWM:'Portland, Maine',KRDU:'Raleigh',KDFW:'Dallas',KGTF:'Great Falls',KIAH:'Houston',KELP:'El Paso',KSAT:'San Antonio',KSEA:'Seattle',KLAS:'Las Vegas',KMSY:'New Orleans',KTPA:'Tampa',KBOS:'Boston',KSFO:'San Francisco',KMIA:'Miami',KPHX:'Phoenix',KLAX:'Los Angeles',KSAN:'San Diego'};
const heat=t=>new C().setHSL(mix(.62,.02,clamp((t-10)/65)),.72,.52);
function makeMap(scene){
  const g=new THREE.Group();g.position.set(MAP.x,7,MAP.z);scene.add(g);
  const pool=mesh(box(46,.4,30),'#2a7d93',0,.2,0,g);pool.castShadow=false;mesh(box(47.4,.3,31.4),'#f6f3ea',0,.1,0,g).castShadow=false;
  for(const ringPts of LAND){const s=new THREE.Shape(ringPts.map(([x,z])=>new THREE.Vector2(x,-z)));const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false}),'#e8d8a8',0,.4,0,g);m.rotation.x=-Math.PI/2;m.castShadow=false}
  const pts=[];for(const l of STATES)for(let i=1;i<l.length;i++)pts.push(l[i-1][0],.78,l[i-1][1],l[i][0],.78,l[i][1]);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#a08c5c'})));
  const clouds=[],rain=[];
  OBS.forEach(o=>{const h=.35+clamp((o.t-5)/65)*2.6;mesh(cyl(.26,.26,h,10),lam(heat(o.t)),o.x,.75+h/2,o.z,g);
    const n={BKN:3,OVC:4,VV:4,SCT:1}[o.c]||0;for(let k=0;k<n;k++)clouds.push({x:o.x+(k-1)*.62,y:4.4+(k%2)*.2,z:o.z+(k%2)*.4,s:.72-.08*Math.abs(k-1),sy:.42});
    if(/rain|snow|drizzle/i.test(o.d))for(let k=0;k<16;k++)rain.push({x:o.x+rnd()*2-1,y:rnd()*3+1,z:o.z+rnd()*1.4-.7,s:1})});
  const cm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),lam('#fff',{transparent:true,opacity:.9}),clouds.length),o=new THREE.Object3D();
  clouds.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.scale.set(p.s,p.sy,p.s);o.updateMatrix();cm.setMatrixAt(i,o.matrix)});g.add(cm);
  const rm=new THREE.InstancedMesh(box(.035,.32,.035),new THREE.MeshBasicMaterial({color:'#5fb8ff'}),rain.length);rm.frustumCulled=false;g.add(rm);
  const pin=mesh(new THREE.ConeGeometry(.3,.8,4),new THREE.MeshBasicMaterial({color:'#ff6a3d'}),0,4,0,g);pin.rotation.x=Math.PI;pin.visible=false;
  return{pin,cloud:cm.material,tick(t){rain.forEach((p,i)=>{o.position.set(p.x,.8+((p.y-t*4)%3.2+3.2)%3.2,p.z);o.scale.set(1,1,1);o.updateMatrix();rm.setMatrixAt(i,o.matrix)});rm.instanceMatrix.needsUpdate=true},
    near(x,z){let b=null,d=3.2;for(const s of OBS){const e=Math.hypot(x-MAP.x-s.x,z-MAP.z-s.z);if(e<d){d=e;b=s}}return b}};
}
function makeBalloon(scene){
  const pad=new THREE.Group();pad.position.set(64,8,-54);scene.add(pad);
  mesh(cyl(8,8,.2,40),'#d9dcd6',0,.1,0,pad).castShadow=false;const r=mesh(new THREE.TorusGeometry(6.2,.18,6,48),'#ff6a3d',0,.22,0,pad);r.rotation.x=Math.PI/2;
  const shed=new THREE.Group();shed.position.set(-9,0,-6);pad.add(shed);mesh(box(5,3.4,5),'#f6f3ea',0,1.7,0,shed);const dome=mesh(ball(2.4,18),'#ffffff',0,3.6,0,shed);mesh(box(1.4,2.2,.1),'#0b3a4a',0,1.1,2.52,shed);
  const g=new THREE.Group();g.position.set(64,8.2,-54);scene.add(g);
  const env=mesh(ball(1.5,28),new THREE.MeshPhongMaterial({color:'#fdf6ea',transparent:true,opacity:.86,shininess:80}),0,6.6,0,g);env.scale.y=1.12;
  const line=mesh(cyl(.025,.025,5,5),'#ffffff',0,2.6,0,g);
  const chute=mesh(new THREE.SphereGeometry(1.5,16,8,0,TAU,0,Math.PI/2),lam('#ff7a2b',{side:THREE.DoubleSide}),0,5,0,g);chute.visible=false;
  const sonde=mesh(box(.5,.6,.35),'#ffffff',.3,2.9,0,g);
  return{g,env,chute,line};
}
function makeBeach(scene){
  const g=new THREE.Group();scene.add(g);
  const house=(x,z,c,rf,r)=>{const h=new THREE.Group();h.position.set(x,height(x,z)+.5,z);h.rotation.y=r;g.add(h);mesh(box(6,3.2,5),c,0,1.9,0,h);const f=mesh(new THREE.ConeGeometry(5.1,2.6,4),rf,0,4.8,0,h);f.rotation.y=Math.PI/4;mesh(box(8,.3,8),'#caa877',0,.2,.8,h);for(const a of [-3,3])for(const b of [-2,4])mesh(cyl(.16,.16,2,6),'#8f6f4a',a,-.8,b,h);mesh(box(1.1,2,.1),'#0b3a4a',0,1.35,2.53,h);for(const a of [-1.9,1.9])mesh(box(1.1,1,.1),'#ffe9a8',a,2.1,2.53,h)};
  house(-14,77,'#f08a6c','#7b4b3f',.1);house(-25,72,'#7cc0c4','#3f6470',.35);house(26,77,'#f3cf6b','#8a5a34',-.15);house(37,71,'#f6f3ea','#b9563d',-.4);
  // evacuation sign and siren
  const s=new THREE.Group();s.position.set(7,height(7,76),76);g.add(s);mesh(cyl(.09,.09,2.2,6),'#8f979a',0,1.1,0,s);const b=mesh(box(1.9,1.3,.08),'#1d5fa8',0,2.8,0,s);const ar=mesh(new THREE.ConeGeometry(.35,.7,3),'#ffffff',0,2.8,.06,s);ar.scale.z=.1;const a2=mesh(new THREE.ConeGeometry(.35,.7,3),'#ffffff',0,2.8,-.06,s);a2.scale.z=.1;
  const t=new THREE.Group();t.position.set(-4,height(-4,70),70);g.add(t);mesh(cyl(.14,.2,8,8),'#c9ced0',0,4,0,t);for(const y of [7.3,8])mesh(cyl(.7,.5,.4,12),'#ff6a3d',0,y,0,t);
  const buoy=new THREE.Group();buoy.position.set(16,0,150);g.add(buoy);mesh(cyl(2.2,1.7,1,16),'#ff8a1f',0,.2,0,buoy);mesh(cyl(1.8,1.8,.3,16),'#ffffff',0,.8,0,buoy);for(let i=0;i<4;i++){const a=i*TAU/4,l=mesh(cyl(.08,.08,4.4,5),'#eef3f4',Math.cos(a)*.75,3,Math.sin(a)*.75,buoy);l.rotation.set(-Math.sin(a)*.14,0,Math.cos(a)*.14)}mesh(cyl(.5,.5,.5,10),'#ffd34d',0,5.3,0,buoy);
  const ping=mesh(new THREE.TorusGeometry(1,.09,6,40),new THREE.MeshBasicMaterial({color:'#ff6a3d',transparent:true}),0,6,0,buoy);ping.visible=false;ping.castShadow=false;
  return{buoy,ping};
}
function makeGlacier(scene){
  const g=new THREE.Group();scene.add(g);const ice=[],m=new THREE.MeshPhongMaterial({color:'#bfe9fb',emissive:'#2f86ad',emissiveIntensity:.28,flatShading:true,shininess:50});
  for(let i=0;i<64;i++){const u=rnd(),v=rnd(),x=-88+u*44,z=-84+v*32+u*6,front=clamp((z+84)/38);if(Math.hypot(x+44,z+26)<17)continue;const w=5+rnd()*5,h=(16-front*5)*(.7+rnd()*.5);const y=Math.max(-5,height(x,z)-2);
    const geo=box(w,1,w*(.8+rnd()*.5)),p=geo.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)>0){const a=Math.sin(p.getX(k)*9+i)*.12,b=Math.sin(p.getZ(k)*7+i*2)*.12;p.setXYZ(k,p.getX(k)*(.72+a),p.getY(k)+a+b,p.getZ(k)*(.72+b))}geo.translate(0,.5,0);geo.computeVertexNormals();
    const b=mesh(geo,m,x,y,z,g);b.rotation.y=rnd()*TAU;b.scale.y=h;ice.push({b,h,k:.55+rnd()*.45})}
  const bergs=[];for(let i=0;i<9;i++){const b=mesh(new THREE.IcosahedronGeometry(1.6+rnd()*1.6,0),m,-100-rnd()*18,0,-62+rnd()*44,g);b.scale.y=.7;b.rotation.y=rnd()*6;bergs.push(b)}
  // overlook
  const d=new THREE.Group();d.position.set(-44,7.5,-26);scene.add(d);mesh(cyl(6,6,.3,8),'#c69a63',0,.1,0,d).castShadow=false;
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;if(a>5.4||a<.9)continue;mesh(cyl(.12,.12,1.2,6),'#8f6f4a',Math.cos(a)*5.5,.8,Math.sin(a)*5.5,d)}
  return{set(v,t){for(const i of ice){const s=i.h*(1-clamp(v/i.k));i.b.visible=s>1.6;i.b.scale.y=Math.max(.05,s)}bergs.forEach((b,i)=>{const k=clamp(v*2.4-i*.12);b.visible=k>0;b.scale.set(k,k*.7,k);b.position.y=sea.y+.25*Math.sin(t+i);b.rotation.y+=.0015})}};
}
const VENT={x:-238,z:8};
function makeDeep(scene){
  const g=new THREE.Group();scene.add(g);
  mesh(box(48,.35,4),'#c69a63',-122,1.5,14,g);for(let i=0;i<7;i++)for(const s of [-1.7,1.7])mesh(cyl(.2,.2,9,6),'#8f6f4a',-101-i*7.3,-2,14+s,g);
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
  const jm=new THREE.MeshBasicMaterial({color:'#7fe0ff',transparent:true,opacity:.75}),jel=[];for(let i=0;i<16;i++){const j=new THREE.Group(),s=mesh(new THREE.SphereGeometry(.7,14,8,0,TAU,0,Math.PI/2),jm,0,0,0,j);s.castShadow=false;for(let k=0;k<5;k++)mesh(cyl(.025,.01,2.2,4),jm,Math.cos(k*1.26)*.4,-1.1,Math.sin(k*1.26)*.4,j).castShadow=false;j.position.set(-175-rnd()*75,-24-rnd()*18,-28+rnd()*70);j.userData={y:j.position.y,p:rnd()*6};scene.add(j);jel.push(j)}
  const sn=new Float32Array(900*3);for(let i=0;i<sn.length;i+=3){sn[i]=rnd()*60-30;sn[i+1]=rnd()*40-20;sn[i+2]=rnd()*60-30}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sn,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:'#cfeaf0',size:.11,transparent:true,opacity:.7}));snow.frustumCulled=false;snow.visible=false;scene.add(snow);
  const o=new THREE.Object3D();
  return{sub,prop,lamp,glow,snow,tick(t){
    smoke.forEach((s,i)=>{const k=(t*.16+i/34)%1,c=[[0,0,11],[3,1.6,7.5],[1.2,-3,8.4]][i%3];s.position.set(c[0]+Math.sin(t*.7+i)*k*2.4,c[2]+k*17,c[1]+Math.cos(t*.6+i*2)*k*2.4);s.scale.setScalar(.45+k*2.7)});
    F.forEach((f,i)=>{const a=f.a+t*.22*(f.w?1:-1);o.position.set(-160+Math.cos(a)*f.r,f.y+Math.sin(t+i)*.3,12+Math.sin(a)*f.r);o.rotation.set(0,-a+(f.w?0:Math.PI),0);o.rotateX(Math.PI/2);o.scale.setScalar(f.s);o.updateMatrix();fish.setMatrixAt(i,o.matrix)});fish.instanceMatrix.needsUpdate=true;
    jel.forEach(j=>{const u=j.userData;j.position.y=u.y+Math.sin(t*.5+u.p)*2;const k=1+.13*Math.sin(t*2+u.p);j.scale.set(k,1/k,k)});}};
}
function makeExtras(scene){
  // The overpass: NOAA's first acre in Second Life sat under a highway
  const g=new THREE.Group();g.position.set(-46,7,42);g.rotation.y=.35;scene.add(g);
  mesh(box(46,1.1,8),'#a9aca8',0,8.4,0,g);mesh(box(46,.1,7),'#454b4f',0,9,0,g);for(const z of [-3.9,3.9])mesh(box(46,1,.35),'#c8cbc6',0,9.4,z,g);for(let i=-10;i<=10;i++)mesh(box(1.1,.04,.18),'#ffd34d',i*2.2,9.07,0,g);
  for(const x of [-15,0,15]){mesh(cyl(.9,1.05,8,12),'#b9bcb7',x,4,0,g);mesh(box(1.8,.9,7.4),'#b9bcb7',x,7.6,0,g)}
  const lawn=mesh(box(11,.12,10),'#8fc05a',7.5,.08,0,g);lawn.castShadow=false;for(const [x,z] of [[2,-5],[13,-5],[2,5],[13,5]])mesh(cyl(.1,.1,1,6),'#ffffff',x,.5,z,g);
  mesh(cyl(.5,.8,1,12),'#f6f3ea',7.5,.5,0,g);const mini=mesh(ball(1.1,28),new THREE.MeshLambertMaterial({map:new THREE.TextureLoader().load(DAY,t=>{t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true})}),7.5,2.3,0,g);
  // Hurricane merry-go-round
  const m=new THREE.Group();m.position.set(62,6.5,52);scene.add(m);mesh(cyl(6.4,6.4,.4,40),'#f6f3ea',0,.2,0,m);const s=new THREE.Group();m.add(s);
  const puff=lam('#ffffff'),arm=[];for(let a=0;a<3;a++)for(let k=0;k<13;k++){const r=1.5+k*.36,t=a*TAU/3+k*.33,p=mesh(new THREE.IcosahedronGeometry(.85-k*.035,1),puff,Math.cos(t)*r,6.4+.25*Math.sin(k),Math.sin(t)*r,s);p.scale.y=.55}
  mesh(cyl(.35,.35,6.2,12),'#ff6a3d',0,3.3,0,m);
  for(let i=0;i<4;i++){const a=i*TAU/4,p=new THREE.Group();p.position.set(Math.cos(a)*4.7,2.3,Math.sin(a)*4.7);p.rotation.y=-a;s.add(p);const f=mesh(new THREE.CapsuleGeometry(.36,1.9,5,10),'#ffffff',0,0,0,p);f.rotation.x=Math.PI/2;mesh(box(3.2,.1,.6),'#dfe5e6',0,0,.1,p);mesh(box(.1,.8,.5),'#0b7fb0',0,.55,-1.1,p);mesh(cyl(.04,.04,4,5),'#c9ced0',0,2,0,p)}
  return{mini,spin:s};
}
function makePerson(scene){
  const g=new THREE.Group();scene.add(g);const jacket='#ff6a3d',skin='#c98d62',leg='#24505f';
  const b=mesh(new THREE.CapsuleGeometry(.33,.55,6,14),jacket,0,1.22,0,g);b.scale.z=.8;mesh(ball(.27,18),skin,0,1.95,0,g);const hat=mesh(new THREE.SphereGeometry(.3,16,8,0,TAU,0,Math.PI/2),'#0b3a4a',0,1.99,0,g);mesh(cyl(.3,.34,.05,16),'#0b3a4a',0,2,.12,g);mesh(box(.46,.56,.24),'#ffd34d',0,1.32,-.36,g);
  const limb=(x,y,l,r,c)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);mesh(new THREE.CapsuleGeometry(r,l,4,8),c,0,-l/2-r*.6,0,p);return p};
  return{g,la:limb(-.42,1.55,.5,.1,jacket),ra:limb(.42,1.55,.5,.1,jacket),ll:limb(-.17,.85,.56,.13,leg),rl:limb(.17,.85,.56,.13,leg)};
}
