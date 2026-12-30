// The island itself: terrain, water, sky, trees. World units are metres; +x is east, +z is south.
const MODS=[];// extra lands and games add themselves here
const V=THREE.Vector3, C=THREE.Color, TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const bump=(x,z,cx,cz,a,s)=>a*Math.exp(-((x-cx)**2+(z-cz)**2)/(2*s*s));

// One island, five climates. The arrangement borrows from the 2006 island: a plaza in the middle, ridges hiding each land from the next.
const spline=(pts,closed,n)=>new THREE.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)),closed,'centripetal').getSpacedPoints(n).map(p=>[p.x,p.z]);
const COAST=spline([[-70,-216],[-36,-229],[20,-223],[90,-227],[170,-231],[250,-228],[306,-226],[352,-218],[374,-190],[368,-152],[336,-126],[296,-118],[264,-112],[240,-92],[232,-60],[240,-25],[236,5],[218,30],[202,52],[190,80],[191,114],[182,152],[152,184],[110,197],[70,190],[36,200],[-4,214],[-50,206],[-84,188],[-101,160],[-104,128],[-98,100],[-112,81],[-140,76],[-164,88],[-176,116],[-190,140],[-222,143],[-248,118],[-255,80],[-242,44],[-216,22],[-198,0],[-203,-28],[-214,-52],[-206,-76],[-176,-84],[-140,-79],[-113,-87],[-99,-108],[-93,-140],[-91,-176],[-84,-205]],true,205);
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const lineD=(x,z,l)=>{let d=1e9;for(let i=1;i<l.length;i++)d=Math.min(d,segD(x,z,l[i-1],l[i]));return d};
function shoreD(x,z){let d=1e9,c=false;for(let i=0,j=COAST.length-1;i<COAST.length;j=i++){const a=COAST[j],b=COAST[i];d=Math.min(d,segD(x,z,a,b));if((b[1]>z)!==(a[1]>z)&&x<(a[0]-b[0])*(z-b[1])/(a[1]-b[1])+b[0])c=!c}return c?d:-d}
const ICE_RIDGE=[[-78,-212],[-68,-170],[-72,-122],[-94,-84]], STORM_RIDGE=[[100,62],[135,51],[172,44],[208,30]];
const HUB={x:20,z:8},SOS={x:-42,z:0},MAP={x:150,z:-108,y:7.75},BAL={x:84,z:-148},SPIN={x:176,z:43},HALL={x:70,z:54},ACRE={x:34,z:150},VENT={x:-400,z:64},FIRE={x:-207,z:68};
// Level ground: x, z, half width, half depth, height, blend
const PADS=[[12,6,46,40,7,12],[SOS.x,SOS.z,30,30,7,12],[HALL.x,HALL.z,22,21,7,10],[MAP.x,MAP.z,26,18,7,8],[130,-150,74,26,7,12],[130,-198,168,12,7,12],[-160,-68,5,5,5.75,12],[140,52,6,6,17,15],[SPIN.x,SPIN.z,9,9,17,13],[ACRE.x,ACRE.z,24,10,7,12],[148,120,12,40,5.2,14],[-20,-108,15,13,8,11],[330,-172,30,32,6,14],[-30,184,11,11,7,12],[-193,68,4.5,4.5,30,7],[-180,-55,4.6,4.6,6.5,3],[-175,-44,4,4,6.3,3],[-187,-47,3.6,3.6,5.9,3],[-168,-48,3.6,3.6,6.8,3],[-184,-37,3.2,3.2,5.4,3],[-128,-68,7.5,6,4.8,5],[63,-61,6,5,8.9,4]];
const PONDS=[[-180,-55,5.6],[-175,-44,5],[-187,-47,4.6],[-168,-48,4.6],[-184,-37,4.2]].map(([x,z,r])=>{const p=PADS.find(p=>p[0]===x&&p[1]===z);return{x,z,r,y:p[4]}});
const padD=(x,z,p)=>Math.hypot(Math.max(Math.abs(x-p[0])-p[2],0),Math.max(Math.abs(z-p[1])-p[3],0));
// Boardwalks: from, to, half width, deck height
const DECKS=[[[-245,84],[-300,72],2.6,1.7,1],[[-138,69],[-141,122],2.3,1.7,1],[[-160,-68],[-151,-128],2.4,5.9,0],[[-151,-128],[-146,-133],5,5.9,0],[[-196,-18],[-246,-18],3.4,1.7,1]];// last number: floats with the sea
// Paths wander between neighbours instead of running out from the middle
const PATHS=[
 {w:3.8,c:'#d9c69c',p:[[-60,-26],[-88,-34],[-112,-50],[-138,-53],[-154,-60],[-160,-70]]},
 {w:3,c:'#cdbf9f',p:[[-22,34],[-25,50],[-21,64],[-15,71]]},
 {w:3.6,c:'#e8d6a4',p:[[-74,14],[-100,34],[-124,44],[-150,46],[-172,34],[-196,20],[-222,33],[-240,58],[-246,84]]},
 {w:3,c:'#e8d6a4',p:[[-132,45],[-139,57],[-138,70]]},
 {w:3,c:'#cdbf9f',p:[[-138,-53],[-168,-34],[-184,-10],[-180,14],[-172,33]]},
 {w:3.6,c:'#d6c08a',p:[[38,-34],[52,-60],[45,-90],[64,-116],[76,-128]]},
 {w:3.2,c:'#d6c08a',p:[[55,-106],[90,-98],[126,-107]]},
 {w:3.2,c:'#cdb27e',p:[[174,-98],[206,-72],[214,-36],[201,0],[186,27],[176,43],[158,51],[140,52],[127,66],[130,84],[133,100]]},
 {w:3.8,c:'#cdbf9f',p:[[20,46],[26,78],[58,98],[104,101],[130,112],[133,138],[120,162],[90,170],[66,158],[52,136],[46,126]]},
 {w:3.4,c:'#e8dcc0',p:[[131,112],[148,107],[166,112],[182,118]]},
 {w:3.4,c:'#cdbf9f',p:[[-12,-34],[-15,-58],[-20,-80],[-20,-97]]},
 {w:3.2,c:'#d6c08a',p:[[204,-148],[236,-144],[268,-154],[296,-157]]},
 {w:3.2,c:'#c9b180',p:[[-34,134],[-28,150],[-30,170]]},
 {w:3,c:'#cdbf9f',p:[[-183,-11],[-190,-16],[-199,-18]]},
 {w:3,c:'#c9b180',p:[[56,98],[48,124],[34,146],[6,152],[-34,134],[-60,98],[-88,62],[-102,37]]}].map(q=>({...q,l:spline(q.p,false,48)}));
const BRICK=spline([[58,-28],[30,-37],[-8,-33],[-34,-37],[-66,-31],[-81,0],[-66,29],[-36,37],[-14,34],[2,46],[24,51],[44,38],[62,24],[67,-4]],true,120);
// Climates blend into each other as you cross between lands
const CLIMATES=[
 {n:'Ice Bay',at:[[-150,-150],[-100,-150],[-160,-70]],t:12,low:'#d3e6ee',top:'#6aa3c6',sun:2,far:430},
 {n:'Coral Coast',at:[[-205,80],[-140,100],[-150,40],[-260,70]],t:84,low:'#bfeee2',top:'#1b8fc8',sun:3,far:900},
 {n:'Prairie Airfield',at:[[60,-165],[150,-160],[250,-180],[150,-110],[215,-70],[320,-170],[360,-180]],t:68,low:'#ecdfbd',top:'#3f8cc6',sun:3,far:1100},
 {n:'Storm Coast',at:[[165,60],[150,120],[190,130],[110,120]],t:61,low:'#8b9ba2',top:'#4b5e6a',sun:1,far:360},
 {n:'Meteora Plaza',at:[[0,10],[-40,0],[60,20],[20,130],[-50,130],[30,-50],[-40,-60]],t:66,low:'#bfe0e2',top:'#2f86b8',sun:2.6,far:900}];
function climate(x,z){const w=CLIMATES.map(c=>Math.exp(-Math.min(...c.at.map(p=>Math.hypot(x-p[0],z-p[1])))/13)),s=w.reduce((a,b)=>a+b,1e-30);return w.map(v=>v/s)}

function height(x,z){
  const d=x<-330||x>396||Math.abs(z)>290?-60:shoreD(x,z);
  let h=d>0?7*sst(-2,26,d):-15*sst(0,38,-d);
  if(d>0){h+=(Math.sin(x*.05+1)*Math.cos(z*.045)+.5*Math.sin(x*.12+z*.1))*1.7*sst(14,34,d);
    const rough=.86+.16*Math.sin(x*.13+z*.08)+.12*Math.sin(x*.31-z*.24),rise=sst(0,14,d),fd=Math.hypot(x-FIRE.x,z-FIRE.z);
    h+=48*rough*rise*Math.exp(-((lineD(x,z,ICE_RIDGE)/20)**2))+13*rough*rise*Math.exp(-((lineD(x,z,STORM_RIDGE)/22)**2));
    if(fd<36)h+=38*Math.pow(1-fd/36,1.15)*(.92+.08*Math.sin(Math.atan2(z-FIRE.z,x-FIRE.x)*9))-(fd<7?(7-fd)*2.1:0);
    h+=bump(x,z,-34,92,7,14)+bump(x,z,-60,160,8,14)+bump(x,z,16,-90,6,14)}
  else if(x>-190&&x<-90&&z>70&&z<204)h=Math.max(h,mix(-15,-3.2,sst(0,26,Math.min(x+190,-86-x,204-z))));// the lagoon stays shallow
  for(const p of PADS){const q=padD(x,z,p);if(q<p[5])h=mix(p[4],h,sst(0,p[5],q))}
  if(x<-305)h-=50*sst(-308,-368,x)*sst(290,130,Math.abs(z-40))*sst(-556,-470,x);
  if(x<-325)h+=1.6*Math.sin(x*.11)*Math.cos(z*.09)+1.1*Math.sin(x*.23+z*.19);
  return h;
}
const AREA={x0:-560,x1:400,z0:-300,z1:300};

// The monorail loops through every land
// Signposts: where they stand, then each board with the point it aims at
const POSTS=(()=>{const I='#2f7fa6',C='#11846f',A='#9a6b12',T='#46545c',M='#0b3a4a',R='#b3401d';return[
 [-119,-55.5,['Ice core camp',-126,-64,I],['Glacier overlook',-140,-58,I],['Meteora Plaza',-98,-42,M]],
 [-78,-8,['Ice Bay',-90,-34,I],['Coral Coast',-90,24,C],['Meteora Plaza',-50,2,M]],
 [33,-31,['Prairie Airfield',52,-62,A],['Space weather',-12,-37,M],['Meteora Plaza',22,-2,M],['The old pine',50,-55,A]],
 [14,45,['Storm Coast',26,80,T],['Forecast center',42,50,R],['Science sphere',-20,14,M]],
 [-7,-40,['Space weather',-16,-62,M],['Prairie Airfield',38,-35,A],['Ice Bay',-60,-28,I]],
 [-143,-45.5,['Glacier overlook',-159,-62,I],['Working waterfront',-168,-32,R],['Meteora Plaza',-112,-49,M],['Beaver ponds',-166,-52,I]],
 [-179,-14,['Working waterfront',-199,-18,R],['Ice Bay',-166,-36,I],['Coral Coast',-179,14,C],['Kelp forest',-222,-18,I]],
 [-167,39,['Mauna Loa',-196,22,C],['Deep dive',-222,36,C],['Ice Bay',-179,12,I],['Meteora Plaza',-140,47,M]],
 [-127,50,['Coral nursery',-139,60,C],['Mauna Loa',-152,47,C],['Swim with the fish',-139,95,C],['Meteora Plaza',-100,34,M]],
 [50,-108,['Weather balloon',66,-119,A],['Weather map',90,-98,A],['Meteora Plaza',46,-88,M]],
 [183,-113,['Tornado Alley',206,-148,R],['Storm Coast',204,-74,T],['Hurricane flight',141,-138,A],['Weather map',168,-107,A]],
 [139,103,['Tsunami beach',160,110,T],['Prairie Airfield',131,84,A],['Tsunami sensor',185,115,T],['Waves offshore',172,147,T],['Meteora Plaza',104,99,M]],
 [50,104,['Satellite launch',45,128,R],['Storm Coast',100,102,T],['Meteora Plaza',28,80,M]],
 [-38,139,['Satellite launch',-28,154,R],['Coral Coast',-60,98,C],['Storm Coast',6,150,T]],
 [-250,79,['Deep dive',-275,76,C],['Deep-sea expedition',-241,95,R],['Mauna Loa',-222,34,C],['Monk seal beach',-222,112,C]]]})();
const RAIL=spline([[-4,58],[-60,52],[-112,58],[-128,24],[-170,4],[-172,-36],[-138,-34],[-96,-26],[-52,-62],[6,-70],[40,-122],[104,-120],[190,-86],[224,-52],[222,-4],[188,14],[132,26],[104,64],[112,120],[70,140],[24,112]],true,260);
const RAILY=(()=>{const y=RAIL.map(([x,z])=>Math.max(height(x,z),height(x+4,z),height(x-4,z),height(x,z+4),height(x,z-4))+7);for(let k=0;k<30;k++){const o=y.slice();for(let i=0;i<y.length;i++){const n=y.length;y[i]=Math.max((o[(i+n-1)%n]+o[i]+o[(i+1)%n])/3,o[i]-.6)}}return y})();
function railAt(u){const n=RAIL.length,f=((u%1+1)%1)*n,i=Math.floor(f)%n,j=(i+1)%n,t=f-Math.floor(f);return[mix(RAIL[i][0],RAIL[j][0],t),mix(RAILY[i],RAILY[j],t),mix(RAIL[i][1],RAIL[j][1],t)]}
// Monorail stations: a platform beside the track, and stairs straight out to the ground
const SLOPE=.72,STOPS=[['Meteora Plaza',-6,50],['Coral Coast',-124,36],['Ice Bay',-134,-42],['Prairie Airfield',98,-114],['Storm Coast',108,94]].map(([n,px,pz])=>{const s={n};let d=1e9;RAIL.forEach((p,i)=>{const e=Math.hypot(p[0]-px,p[1]-pz);if(e<d){d=e;s.u=i/RAIL.length}});[s.x,s.y,s.z]=railAt(s.u);const a=railAt(s.u+.004),r=s.r=Math.atan2(a[0]-s.x,a[2]-s.z),C=Math.cos(r),N=Math.sin(r);s.at=(a,b)=>[s.x+C*a+N*b,s.z-N*a+C*b];s.top=s.y-.35;s.len=1;while(s.len<30&&s.top-s.len*SLOPE>height(...s.at(4.4+s.len,0)))s.len+=.1;[s.gx,s.gz]=s.at(3,0);s.foot=s.at(5.6+s.len,0);
  s.lift=(x,z)=>{const X=(x-s.x)*C-(z-s.z)*N,Z=(x-s.x)*N+(z-s.z)*C;return X>1.7&&X<=4.4&&Math.abs(Z)<6.4?s.top:X>4.4&&X<4.4+s.len&&Math.abs(Z)<1.35?s.top-(X-4.4)*SLOPE:-99};const [fx,fz]=s.at(5+s.len,2.6);POSTS.push([fx,fz,[n+' station',...s.at(3,2.6),'#b3401d']]);return s});
// Rooftops you can land on: centre, turn, half width, half depth, height
const ROOFS=[[ACRE.x,ACRE.z,.35,23,3.7,16.05],[HALL.x+6,HALL.z+3,0,8,11,16.2],[HALL.x+3,HALL.z+3,0,14,13,12.5]];
const liftAt=(x,z)=>{for(const [a,b,r,w,d,h] of ROOFS){const u=x-a,v=z-b;if(Math.abs(u*Math.cos(r)-v*Math.sin(r))<w&&Math.abs(u*Math.sin(r)+v*Math.cos(r))<d)return h}for(const s of STOPS)if(Math.abs(x-s.x)<36&&Math.abs(z-s.z)<36){const h=s.lift(x,z);if(h>-99)return h}return -99};
// Water height, matched in the shader below
const sea={y:0,on:0,recede:0,amp:0,wx:300};
function waterAt(x,z){
  if(!sea.on)return sea.y;
  const m=sst(52,94,z)*(1-sst(240,340,z)), f=x-sea.wx;
  return sea.y-sea.recede*m*sst(174,216,x)+sea.amp*m*(f<0?Math.exp(-((f/6)**2)):Math.exp(-((f/42)**2)));
}
const U={t:{value:0},sea:{value:0},ts:{value:new THREE.Vector4()},fogC:{value:new C('#bfe0e2')},fogR:{value:new THREE.Vector2(140,900)},sun:{value:new V(.45,.5,.74).normalize()},map:{value:null}};

// Paths, brick, road and runway are painted onto the ground, so they follow every slope
function paintGround(){
  const k=4,c=document.createElement('canvas');c.width=580*k;c.height=454*k;const g=c.getContext('2d');g.scale(k,k);g.translate(262,236);g.lineCap=g.lineJoin='round';
  const trace=l=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p))};
  for(const q of PATHS){trace(q.l);g.lineWidth=q.w+.9;g.strokeStyle=q.line?'#d8d2c2':'#b9a273';g.stroke();g.lineWidth=q.w;g.strokeStyle=q.c;g.stroke();
    if(q.line){g.setLineDash([2,2.4]);g.lineWidth=.22;g.strokeStyle='#ffd34d';g.stroke();g.setLineDash([])}
    else for(let i=0;i<300;i++){const p=q.l[Math.floor(rnd()*q.l.length)],a=rnd()*6.3,r=rnd()*q.w*.45;g.fillStyle=i%2?'#ffffff30':'#7a603030';g.beginPath();g.ellipse(p[0]+Math.cos(a)*r+(rnd()-.5)*2,p[1]+Math.sin(a)*r,.3,.2,a,0,7);g.fill()}}
  // airfield: a full-length runway, a taxiway and an apron
  g.fillStyle='#d9cfae';g.beginPath();g.roundRect(-42,-212,344,26,4);g.fill();g.fillStyle='#565b5f';g.fillRect(-36,-209,332,20);g.beginPath();g.roundRect(58,-174,144,46,6);g.fill();g.fillRect(66,-190,14,20);g.fillRect(176,-190,14,20);
  g.strokeStyle='#ffffff';g.lineWidth=.9;g.setLineDash([14,10]);g.beginPath();g.moveTo(-4,-199);g.lineTo(264,-199);g.stroke();g.setLineDash([]);for(const x of [-32,280])for(let i=0;i<8;i++){g.fillStyle='#fff';g.fillRect(x,-207.4+i*2.2,12,1.1)}
  g.save();g.fillStyle='#fff';g.font='800 9px Overpass,sans-serif';g.textAlign='center';g.textBaseline='middle';g.translate(-10,-199);g.rotate(Math.PI/2);g.fillText('09',0,0);g.restore();g.save();g.translate(270,-199);g.rotate(-Math.PI/2);g.fillStyle='#fff';g.font='800 9px Overpass,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('27',0,0);g.restore();
  g.strokeStyle='#ffd34d';g.lineWidth=.45;g.beginPath();g.moveTo(73,-192);g.lineTo(73,-170);g.quadraticCurveTo(73,-162,82,-162);g.lineTo(174,-162);g.quadraticCurveTo(183,-162,183,-170);g.lineTo(183,-192);g.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function makeLand(scene){
  const w=AREA.x1-AREA.x0,d=AREA.z1-AREA.z0,g=new THREE.PlaneGeometry(w,d,w/3,d/3);g.rotateX(-Math.PI/2);g.translate((AREA.x0+AREA.x1)/2,0,(AREA.z0+AREA.z1)/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3),c=new C();
  for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();const n=g.attributes.normal;
  const K={deep:new C('#2c4a52'),sand:new C('#ecd29a'),wet:new C('#b99f6d'),grass:new C('#7fae4e'),dark:new C('#4f8545'),rock:new C('#8a7f76'),snow:new C('#f7fbff')};
  const land=new C(),G=['#eef6fa','#4fa344','#cdb45c','#5f8259','#7fae4e'].map(k=>new C(k));
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=n.getY(i),j=Math.sin(x*1.7+z*2.3)*.5+Math.sin(x*.31-z*.27)*.5;
    c.copy(K.deep).lerp(K.wet,sst(-9,-.6,y)).lerp(K.sand,sst(-.4,.7,y));const w=climate(x,z),gr=sst(mix(2.8,5.6,w[3]*sst(80,95,z)),mix(4.4,7,w[3]*sst(80,95,z)),y+j*.5);land.setRGB(0,0,0);G.forEach((k,n)=>{land.r+=k.r*w[n];land.g+=k.g*w[n];land.b+=k.b*w[n]});c.lerp(land,gr).lerp(K.dark,sst(10,18,y+j*2)*.7*(1-w[0]));c.lerp(K.snow,w[0]*sst(1.2,3,y)*.9);
    c.lerp(K.rock,sst(.86,.66,s)*sst(1,5,y));if(x>-150&&z<-40)c.lerp(K.snow,sst(22,34,y+j*5)*sst(.35,.6,s));c.offsetHSL(0,0,j*.012);
    col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const lm=new THREE.MeshLambertMaterial({vertexColors:true}),paint={value:paintGround()};lm.onBeforeCompile=s=>{s.uniforms.paint=paint;s.vertexShader='varying vec2 pq,gp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npq=vec2((position.x+262.)/580.,1.-(position.z+236.)/454.);gp=position.xz;');s.fragmentShader='varying vec2 pq,gp;float gh(vec2 p){return fract(sin(dot(p,vec2(12.7,78.2)))*4375.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y);}uniform sampler2D paint;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(pq.x>0.&&pq.x<1.&&pq.y>0.&&pq.y<1.){vec4 k=texture2D(paint,pq);diffuseColor.rgb=mix(diffuseColor.rgb,k.rgb,k.a);}diffuseColor.rgb*=.9+.13*gn(gp*2.2)+.07*gn(gp*.35);')};
  const m=new THREE.Mesh(g,lm);m.receiveShadow=true;scene.add(m);
  // The same heights as a texture, so the water can colour itself by depth and foam at the shore
  const N=480,M=300,a=new Uint16Array(N*M);
  for(let j=0;j<M;j++)for(let i=0;i<N;i++)a[j*N+i]=THREE.DataUtils.toHalfFloat(height(AREA.x0+(i+.5)/N*w,AREA.z0+(j+.5)/M*d));
  const t=new THREE.DataTexture(a,N,M,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.map.value=t;
}

function makeWater(scene){
  const g=new THREE.PlaneGeometry(2,2,250,250);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  const far=u=>{const s=Math.sign(u),a=Math.abs(u);return s*(a<.8?a/.8*430:430+((a-.8)/.2)**2*5700)};
  for(let i=0;i<p.count;i++){p.setX(i,far(p.getX(i)));p.setZ(i,far(p.getZ(i)))}
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,
  vertexShader:`uniform float t,sea;uniform vec4 ts;varying vec3 w;varying float crest;
  void main(){vec3 p=position;p.y=sea;float m=smoothstep(52.,94.,p.z)*(1.-smoothstep(240.,340.,p.z)),f=p.x-ts.w;crest=0.;
  if(ts.x>.5){float k=f<0.?exp(-f*f/36.):exp(-f*f/1764.);p.y+=m*(ts.z*k-ts.y*smoothstep(174.,216.,p.x));crest=m*ts.z*exp(-f*f/40.)*.16;}
  p.y+=.14*sin(p.x*.13+t*1.1)*sin(p.z*.16+t*.8);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t,sea;uniform sampler2D map;uniform vec3 fogC,sun;uniform vec2 fogR;varying vec3 w;varying float crest;
  float n(vec2 p){return sin(p.x*1.3+t*.9+sin(p.y*.9))*sin(p.y*1.1-t*.7+sin(p.x*.7));}
  void main(){vec2 q=vec2((w.x+560.)/960.,(w.z+300.)/600.);bool inside=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;
  float d=inside?w.y-texture2D(map,q).r:20.;d=min(mix(d,20.,smoothstep(.43,.495,max(abs(q.y-.5),abs(q.x-.5)))),30.);
  vec3 V=normalize(cameraPosition-w);float dist=length(cameraPosition-w),k=1./(1.+dist*.02);
  vec3 N=normalize(vec3(k*(.16*cos(w.x*.5+t*1.3)+.1*n(w.xz*.7)),1.,k*(.16*cos(w.z*.45-t)+.1*n(w.zx*.6+3.))));
  if(!gl_FrontFacing)N=-N;
  vec3 c=mix(vec3(.30,.76,.74),vec3(.035,.36,.47),smoothstep(0.,7.,d));c=mix(c,vec3(.02,.22,.34),smoothstep(8.,40.,d));
  float fr=pow(1.-max(dot(N,V),0.),4.);c=mix(c,fogC*1.02,fr*.65);
  c+=pow(max(dot(reflect(-sun,N),V),0.),90.)*vec3(1.,.9,.7)*.8;
  float foam=smoothstep(.75+.35*n(w.xz*.5),.0,d-.25*sin(t*.9+w.x*.05))*.85+crest*(.7+.3*n(w.xz*1.4));
  c=mix(c,vec3(1.),clamp(foam,0.,.92));float a=mix(.3,1.,smoothstep(1.,9.,d-sea*.85));a=max(a,clamp(foam,0.,1.));
  c=mix(c,fogC,smoothstep(fogR.x,fogR.y,dist));gl_FragColor=vec4(c,max(a,fr));
  #include <colorspace_fragment>
  }`});
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=2;scene.add(m);return m;
}

const SKY={top:{value:new C('#2f86b8')},low:{value:new C('#bfe0e2')},sun:U.sun,glow:{value:1},star:{value:0}};
function makeSky(scene){
  const m=new THREE.Mesh(new THREE.SphereGeometry(5000,32,20),new THREE.ShaderMaterial({uniforms:SKY,side:THREE.BackSide,depthWrite:false,
  vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 top,low,sun;uniform float glow,star;varying vec3 d;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(d);vec3 c=mix(low,top,smoothstep(-.02,.55,n.y));float s=max(dot(n,sun),0.);
  c+=glow*(vec3(1.,.75,.45)*pow(s,14.)*.35+vec3(1.,.95,.8)*smoothstep(.9988,.9993,s));
  vec3 g=floor(n*130.);c+=star*step(.9965,h(g))*smoothstep(0.,.3,n.y);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}));m.renderOrder=-2;m.frustumCulled=false;scene.add(m);return m;
}

const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
function mesh(g,m,x=0,y=0,z=0,parent){const o=new THREE.Mesh(g,typeof m==='string'?lam(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent&&parent.add(o);return o}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), cyl=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s), ball=(r,s=20)=>new THREE.SphereGeometry(r,s,Math.ceil(s*.7));

// Join the parts of g that never move into one mesh per kind of surface, so a phone draws a building in one go
function fuse(g,keep=[]){
  const sk=new Set(keep),b={},inv=new THREE.Matrix4(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3();g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const go=o=>{if(sk.has(o)||!o.visible)return;for(const c of [...o.children])go(c);const m=o.material;if(o===g||!o.isMesh||o.isInstancedMesh||o.children.length||!m.color||m.map||m.transparent||m.wireframe||m.side||m.flatShading||m.vertexColors||!(m.isMeshLambertMaterial||m.isMeshBasicMaterial))return;const e=m.emissive&&m.emissive.getHex()?m.emissive.getHexString()+m.emissiveIntensity:'';(b[m.type+e+o.castShadow+m.fog]??=[]).push(o)};go(g);
  for(const l of Object.values(b)){if(l.length<2)continue;const P=[],Q=[],K=[];for(const o of l){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=q.attributes.position,n=q.attributes.normal,c=o.material.color;M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b)}o.removeFromParent()}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));q.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const m=l[0].material.clone();m.color.set('#fff');m.vertexColors=true;const o=new THREE.Mesh(q,m);o.castShadow=l[0].castShadow;o.receiveShadow=true;g.add(o)}
}
function scatter(scene,geo,mat,list,shadow=true){
  const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D(),c=new C();
  list.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(p.rx||0,p.r||0,p.rz||0);o.scale.set(p.s,p.sy||p.s,p.s);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(p.c)m.setColorAt(i,c.set(p.c))});
  m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;
}
function makePlants(scene){
  const lines=PATHS.map(p=>[p.l.filter((_,i)=>i%2===0),p.w]);
  const clear=(x,z)=>STOPS.every(s=>{for(let a=2;a<s.len+7;a+=3){const q=s.at(a,0);if(Math.hypot(x-q[0],z-q[1])<6)return false}return true})&&POSTS.every(p=>Math.hypot(x-p[0],z-p[1])>6)&&Math.hypot(x+193,z-66)>17&&!(Math.abs(x+114)<14&&Math.abs(z+39)<9)&&PONDS.every(p=>Math.hypot(x-p.x,z-p.z)>p.r+3)&&Math.hypot(x+126,z+66)>13&&Math.hypot(x-62,z+61)>12&&!(Math.abs(x+215)<7&&z>116&&z<150)&&!(x>268&&z<-105)&&!(Math.abs(x+30)<17&&z>150)&&!(Math.abs(x+240)<10&&Math.abs(z-94)<9)&&!(x>30&&x<60&&z>38&&z<62)&&PADS.every((p,i)=>padD(x,z,p)>(i===10?-9:3))&&lines.every(([l,w])=>lineD(x,z,l)>w/2+3.4)&&DECKS.every(d=>segD(x,z,d[0],d[1])>7)&&!(x>132&&z>92)&&lineD(x,z,RAIL)>4.5;
  const pine=[],oak=[],palm=[],flower=[],tuft=[];
  for(let i=0;i<15000;i++){const x=-256+rnd()*566,z=-226+rnd()*440,y=height(x,z);if(y<1.5)continue;const w=climate(x,z),k=w.indexOf(Math.max(...w)),f=rnd();
    if(k===0?f>.6:k===1?f>.75:k===2?f>.62:k===3?f>.5:f>.6)continue;if(!clear(x,z))continue;const sl=Math.abs(height(x+1,z)-y)+Math.abs(height(x,z+1)-y);if(sl>1.7)continue;const s=.8+rnd()*.8,r=rnd()*TAU,q=rnd();
    if(k===0){if(y>3.5&&y<34&&pine.length<330&&q<.5)pine.push({x,y:y-.2,z,s:s*1.1,r,c:['#d5e6ea','#86b0a6','#b9d3d4'][i%3]})}
    else if(k===1){if(y<4.5||q<.45){if(palm.length<170)palm.push({x,y:y-.2,z,s:s*1.15,r})}else if(oak.length<420)oak.push({x,y:y-.4,z,s:s*1.15,r,c:['#1f7a3c','#2f9a48','#157046'][i%3]})}
    else if(k===2){if(y>3&&tuft.length<1500)for(let n=0;n<4;n++)tuft.push({x:x+rnd()*3,y:height(x,z)+.25,z:z+rnd()*3,s:.7+rnd()*.8,r,c:['#e0c25a','#c9a544','#f0d987'][n%3]});if(q<.03)oak.push({x,y:y-.2,z,s,r,c:'#9aa548'})}
    else if(k===3){if(y>4&&q<.33&&pine.length<420)pine.push({x,y:y-.2,z,s:s*.9,r,rz:-.13,c:['#3d5d4f','#4b6b58','#35524a'][i%3]});else if(tuft.length<1900&&q>.6)tuft.push({x,y:y+.25,z,s:1,r,c:'#8f9a63'})}
    else if(q<.34&&y>4.4){if(oak.length<420)oak.push({x,y:y-.2,z,s,r,c:['#5f9a3f','#77ab45','#4c8a45','#d9a23a'][i%4]})}else if(y>4&&flower.length<900)flower.push({x,y:y+.18,z,s:.7+rnd()*.7,r,c:['#ffd34d','#ff8a5c','#ffffff','#c59bff'][i%4]})}
  for(const [x,z] of [[-14,-31],[4,-34],[58,-22],[60,16],[44,34],[-20,31],[2,42],[-64,31]])oak.push({x,y:6.9,z,s:1.1,r:x,c:'#6aa342'});
  scatter(scene,new THREE.ConeGeometry(.3,1,4),lam('#fff'),tuft,false);
  const up=(l,h)=>l.map(p=>({...p,y:p.y+h*p.s}));
  scatter(scene,cyl(.22,.34,2.4,6),lam('#7b5a3e'),up(pine,1).map(p=>({...p,c:0})));
  for(const [h,r,t] of [[3,1.9,3.4],[4.7,1.45,2.9],[6.2,.95,2.4]])scatter(scene,new THREE.ConeGeometry(r,t,7),lam('#fff'),up(pine,h));
  scatter(scene,cyl(.2,.34,3,6),lam('#80603f'),up(oak,1.4).map(p=>({...p,c:0})));
  scatter(scene,new THREE.IcosahedronGeometry(1.9,1),lam('#fff',{flatShading:true}),up(oak,3.9));
  scatter(scene,new THREE.IcosahedronGeometry(1.25,1),lam('#fff',{flatShading:true}),up(oak,5.2).map(p=>({...p,x:p.x+.9*p.s})));
  scatter(scene,cyl(.15,.26,6,6),lam('#a58358'),up(palm,2.9));
  const leaf=new THREE.ConeGeometry(.55,3.4,4);leaf.scale(1,1,.16);leaf.translate(0,1.6,0);const leaves=[];
  for(const p of palm)for(let k=0;k<7;k++)leaves.push({x:p.x,y:p.y+5.85*p.s,z:p.z,s:p.s,r:p.r+k/7*TAU,rz:1.75+.15*(k%2),c:k%2?'#4f9a4a':'#6bb04e'});
  leaves.forEach(l=>{l.rx=0});scatter(scene,leaf,lam('#fff',{side:THREE.DoubleSide}),leaves);
  scatter(scene,new THREE.ConeGeometry(.2,.4,5),lam('#fff'),flower,false);
}
function makeClouds(scene){
  const l=[];for(let i=0;i<34;i++){const a=rnd()*TAU,r=150+rnd()*800,x=Math.cos(a)*r,z=Math.sin(a)*r,y=95+rnd()*40,s=9+rnd()*13;for(let k=0;k<5;k++)l.push({x:x+(k-2)*s*.8,y:y+rnd()*s*.25,z:z+(rnd()-.5)*s,s:s*(1-.16*Math.abs(k-2)),sy:s*.42})}
  const m=scatter(scene,new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa9b5',emissiveIntensity:.55,fog:false,transparent:true,opacity:.93}),l,false);m.receiveShadow=false;return m;
}
