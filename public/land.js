// The island itself: terrain, water, sky, trees. World units are metres; +x is east, +z is south.
const V=THREE.Vector3, C=THREE.Color, TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const bump=(x,z,cx,cz,a,s)=>a*Math.exp(-((x-cx)**2+(z-cz)**2)/(2*s*s));

// Flat places for things to stand on: x, z, radius, height
const PADS=[[0,12,20,7],[0,-26,17,7],[60,4,28,7],[64,-54,14,8],[-44,-26,8,7.5],[-46,42,16,7],[62,52,11,6.5],[-98,14,7,3]];
function height(x,z){
  const a=Math.atan2(z,x), R=120+9*Math.sin(3*a+1)+5*Math.sin(5*a+2), d=Math.hypot(x,z)/R;
  const south=sst(.5,.95,z/(Math.hypot(x,z)+1e-6));
  let h=mix(7,-14,sst(mix(.76,.56,south),mix(1.14,1.2,south),d));
  h+=(Math.sin(x*.07+1)*Math.cos(z*.06)+.5*Math.sin(x*.15+z*.13))*1.1*sst(1,.6,d)*(1-south*.6);
  h+=bump(x,z,-22,-88,40,17)+bump(x,z,16,-100,27,15)+bump(x,z,-58,-92,30,15)+bump(x,z,42,-92,13,13);
  h-=bump(x,z,-92,-50,20,13);
  for(const [px,pz,r,t] of PADS)h=mix(t,h,sst(r,r+12,Math.hypot(x-px,z-pz)));
  if(x<-120)h-=50*sst(-128,-185,x);
  if(x<-150)h+=1.6*Math.sin(x*.11)*Math.cos(z*.09)+1.1*Math.sin(x*.23+z*.19);
  return h;
}
const AREA={x0:-360,x1:160,z0:-190,z1:190};

// Water height, matched in the shader below
const sea={y:0,on:0,recede:0,amp:0,wz:300};
function waterAt(x,z){
  if(!sea.on)return sea.y;
  const m=1-sst(130,230,Math.abs(x)), f=z-sea.wz;
  return sea.y-sea.recede*m*sst(66,104,z)+sea.amp*m*(f<0?Math.exp(-((f/6)**2)):Math.exp(-((f/42)**2)));
}
const U={t:{value:0},sea:{value:0},ts:{value:new THREE.Vector4()},fogC:{value:new C('#bfe0e2')},fogR:{value:new THREE.Vector2(140,900)},sun:{value:new V(.45,.5,.74).normalize()},map:{value:null}};

function makeLand(scene){
  const w=AREA.x1-AREA.x0,d=AREA.z1-AREA.z0,g=new THREE.PlaneGeometry(w,d,w/2,d/2);g.rotateX(-Math.PI/2);g.translate((AREA.x0+AREA.x1)/2,0,(AREA.z0+AREA.z1)/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3),c=new C();
  for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();const n=g.attributes.normal;
  const K={deep:new C('#2c4a52'),sand:new C('#ecd29a'),wet:new C('#b99f6d'),grass:new C('#7fae4e'),dark:new C('#4f8545'),rock:new C('#8a7f76'),snow:new C('#f7fbff')};
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=n.getY(i),j=Math.sin(x*1.7+z*2.3)*.5+Math.sin(x*.31-z*.27)*.5;
    c.copy(K.deep).lerp(K.wet,sst(-9,-.6,y)).lerp(K.sand,sst(-.4,.7,y)).lerp(K.grass,sst(z>55?4.6:2.6,z>55?6:4,y+j*.5)).lerp(K.dark,sst(8,15,y+j*2)*.8);
    c.lerp(K.rock,sst(.86,.66,s)*sst(1,5,y));c.lerp(K.snow,sst(26,33,y+j*4)*sst(.35,.6,s));c.offsetHSL(0,0,j*.012);
    col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;scene.add(m);
  // The same heights as a texture, so the water can colour itself by depth and foam at the shore
  const N=512,M=384,a=new Uint16Array(N*M);
  for(let j=0;j<M;j++)for(let i=0;i<N;i++)a[j*N+i]=THREE.DataUtils.toHalfFloat(height(AREA.x0+(i+.5)/N*w,AREA.z0+(j+.5)/M*d));
  const t=new THREE.DataTexture(a,N,M,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.map.value=t;
}

function makeWater(scene){
  const g=new THREE.PlaneGeometry(2,2,200,200);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  const far=u=>{const s=Math.sign(u),a=Math.abs(u);return s*(a<.8?a/.8*260:260+((a-.8)/.2)**2*5700)};
  for(let i=0;i<p.count;i++){p.setX(i,far(p.getX(i)));p.setZ(i,far(p.getZ(i)))}
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,
  vertexShader:`uniform float t,sea;uniform vec4 ts;varying vec3 w;varying float crest;
  void main(){vec3 p=position;p.y=sea;float m=1.-smoothstep(130.,230.,abs(p.x)),f=p.z-ts.w;crest=0.;
  if(ts.x>.5){float k=f<0.?exp(-f*f/36.):exp(-f*f/1764.);p.y+=m*(ts.z*k-ts.y*smoothstep(66.,104.,p.z));crest=m*ts.z*exp(-f*f/40.)*.16;}
  p.y+=.14*sin(p.x*.13+t*1.1)*sin(p.z*.16+t*.8);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t;uniform sampler2D map;uniform vec3 fogC,sun;uniform vec2 fogR;varying vec3 w;varying float crest;
  float n(vec2 p){return sin(p.x*1.3+t*.9+sin(p.y*.9))*sin(p.y*1.1-t*.7+sin(p.x*.7));}
  void main(){vec2 q=vec2((w.x+360.)/520.,(w.z+190.)/380.);bool inside=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;
  float d=inside?w.y-texture2D(map,q).r:20.;d=min(mix(d,20.,smoothstep(.25,.48,max(abs(q.y-.5),abs(q.x-.5)*.94))),30.);
  vec3 V=normalize(cameraPosition-w);float dist=length(cameraPosition-w),k=1./(1.+dist*.02);
  vec3 N=normalize(vec3(k*(.16*cos(w.x*.5+t*1.3)+.1*n(w.xz*.7)),1.,k*(.16*cos(w.z*.45-t)+.1*n(w.zx*.6+3.))));
  if(!gl_FrontFacing)N=-N;
  vec3 c=mix(vec3(.30,.76,.74),vec3(.035,.36,.47),smoothstep(0.,7.,d));c=mix(c,vec3(.02,.22,.34),smoothstep(8.,40.,d));
  float fr=pow(1.-max(dot(N,V),0.),4.);c=mix(c,fogC*1.02,fr*.65);
  c+=pow(max(dot(reflect(-sun,N),V),0.),90.)*vec3(1.,.9,.7)*.8;
  float foam=smoothstep(.75+.35*n(w.xz*.5),.0,d-.25*sin(t*.9+w.x*.05))*.85+crest*(.7+.3*n(w.xz*1.4));
  c=mix(c,vec3(1.),clamp(foam,0.,.92));float a=mix(.62,1.,smoothstep(0.,6.,d));a=max(a,clamp(foam,0.,1.));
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

function scatter(scene,geo,mat,list,shadow=true){
  const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D(),c=new C();
  list.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(p.rx||0,p.r||0,p.rz||0);o.scale.set(p.s,p.sy||p.s,p.s);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(p.c)m.setColorAt(i,c.set(p.c))});
  m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;
}
function makePlants(scene){
  const clear=(x,z)=>PADS.every(([a,b,r])=>Math.hypot(x-a,z-b)>r+4)&&!(x+z<-66&&x+z>-150&&Math.abs((x+44)-(z+26))<26&&x<-40)&&!(Math.abs(x)<5&&z>25)&&!(Math.abs(z-14)<5&&x<-15)&&!(z>66&&Math.abs(x-12)<36);
  const pine=[],oak=[],palm=[],flower=[];
  for(let i=0;i<5200;i++){const x=-125+rnd()*245,z=-125+rnd()*235,y=height(x,z),sl=Math.abs(height(x+1,z)-y)+Math.abs(height(x,z+1)-y);
    if(!clear(x,z)||sl>1.1)continue;const s=.75+rnd()*.7,r=rnd()*TAU;
    if(y>4.5&&y<22&&z<-20&&pine.length<240)pine.push({x,y:y-.2,z,s,r,c:['#2f6a4a','#3b7a50','#27583f'][i%3]});
    else if(y>4.6&&y<10&&z>=-20&&oak.length<95&&rnd()<.35)oak.push({x,y:y-.2,z,s,r,c:['#5f9a3f','#77ab45','#4c8a45'][i%3]});
    else if(y>1.4&&y<3.6&&z>20&&palm.length<34&&rnd()<.5)palm.push({x,y:y-.2,z,s:s*1.05,r});
    else if(y>4&&y<11&&flower.length<520)flower.push({x,y:y+.18,z,s:.6+rnd()*.7,r,c:['#ffd34d','#ff8a5c','#ffffff','#c59bff'][i%4]})}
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
  const l=[];for(let i=0;i<26;i++){const a=rnd()*TAU,r=90+rnd()*620,x=Math.cos(a)*r,z=Math.sin(a)*r,y=95+rnd()*40,s=9+rnd()*13;for(let k=0;k<5;k++)l.push({x:x+(k-2)*s*.8,y:y+rnd()*s*.25,z:z+(rnd()-.5)*s,s:s*(1-.16*Math.abs(k-2)),sy:s*.42})}
  const m=scatter(scene,new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa9b5',emissiveIntensity:.55,fog:false,transparent:true,opacity:.93}),l,false);m.receiveShadow=false;return m;
}
