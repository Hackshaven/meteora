// The sea. SWELL is the one offshore, as high and as long as a real buoy is measuring right now, and ISLE is the one around the island.
// The graphics chip moves the surface, and the same sums here move whatever floats on it, so change both together.
// Each is a blend of waves whose lengths, headings and timing never change. set() only decides how tall each one is
// (the JONSWAP spectrum), so the sea can grow or settle smoothly, and everyone on the island's clock sees the same waves.
const swell=(N,s,lo,span,wide)=>{
  const g=9.81,LAP=7200,A=[],B=[],W=[];const r=()=>(s=s*16807%2147483647)/2147483647;
  // Each wave fits a whole number of times into the clock's two hours, so nothing jumps when it starts over
  for(let i=0;i<N;i++){const f=Math.round(lo*Math.pow(span,i/(N-1))*LAP)/LAP,w=TAU*f,k=w*w/g,a=Math.PI+(r()+r()-1)*mix(wide,1.35,i/(N-1)),dx=Math.cos(a),dz=Math.sin(a);W.push({f,w,k,dx,dz,p:r()*TAU,a:0,L:TAU/k,c:1,s:0});A.push(new THREE.Vector4());B.push(new THREE.Vector4())}
  const df=i=>(W[Math.min(N-1,i+1)].f-W[Math.max(0,i-1)].f)/(i&&i<N-1?2:1);
  const o={N,W,A,B,hs:0,steep:{value:1},foam:{value:9},top:{value:1},
    // hs: significant wave height in meters. tp: seconds between the biggest waves. wind in m/s decides how much of the sea is white
    set(hs,tp,wind){const fp=1/tp;let m=0;W.forEach((q,i)=>{const x=q.f/fp,b=Math.exp(-((x-1)**2)/(2*(x>1?.0081:.0049)));q.a=Math.sqrt(2*Math.pow(q.f,-5)*Math.exp(-1.25*Math.pow(x,-4))*Math.pow(3.3,b)*df(i));m+=q.a*q.a/2});
      let v=0;for(const q of W){q.a*=hs/4/Math.sqrt(m);v+=(q.a*q.k)**2/2}o.hs=hs;o.top.value=Math.max(.2,hs);o.steep.value=Math.sqrt(v)||1;
      // Share of the sea covered in whitecaps (Monahan and O'Muircheartaigh, 1980), turned into how steep a crest has to be to break
      const c=clamp(3.84e-6*Math.pow(wind,3.41),1e-5,.3),t=Math.sqrt(-2*Math.log(c));o.foam.value=t-(2.30753+.27061*t)/(1+.99229*t+.04481*t*t)},
    t:0,tick(t){o.t=t;W.forEach((q,i)=>{const h=(q.w*t-q.p)%TAU;q.h=h;A[i].set(q.k*q.dx,q.k*q.dz,q.a,h);B[i].set(q.dx,q.dz,Math.cos(q.w*2),Math.sin(q.w*2))})},
    // Where the bit of water that rests at x, z is now. Things that float go round with it. A long hull ignores waves shorter than itself
    at(x,z,v,hull=0){let X=0,Y=0,Z=0;for(const q of W){if(q.L<hull)continue;const h=q.k*(q.dx*x+q.dz*z)-q.h,n=Math.sin(h)*q.a;X-=q.dx*n;Z-=q.dz*n;Y+=Math.cos(h)*q.a}return v.set(x+X,Y,z+Z)},
    // Height of the surface over a fixed spot
    over(x,z){let a=x,b=z;for(let i=0;i<4;i++){o.at(a,b,tv);a+=x-tv.x;b+=z-tv.z}return o.at(a,b,tv).y}};
  const tv=new V();return o};
const SWELL=swell(24,20517,.045,8,.55),ISLE=swell(16,4711,.075,6,.8);

// Around the island. The open side, where the Storm Coast is, gets the seas a buoy off Newport, Oregon is measuring (twins.js). The waves come from
// the east, so the west side lies in the island's shelter and stays at about a foot and a half, whatever the buoy says
ISLE.open={value:1};// turns the waves down where there's a roof over the water, as in the secret cave
ISLE.side={value:new THREE.Vector3()};// how much of the sea reaches the west, how big the surf is in the east, and how fast the size of a wave may grow with the depth, since shallow water can't hold a big one
ISLE.size=(hs,tp,wind)=>{ISLE.set(hs,Math.min(tp,13),wind);ISLE.side.value.set(Math.min(1,.525/hs),clamp(hs/1.5,.5,2.2),.5/hs)};ISLE.size(1.5,7,8);
const east=(x,z)=>1-sst(185,-40,x)*sst(-900,-420,x)*sst(340,190,Math.abs(z)),SURF=TAU*925/7200;
// The sea floor's height at a spot, and the distance out from the shore, read from the table makeLand fills in. The table ends in open water, so the last 18 meters slope off to that
const bedAt=(x,z,o)=>{const {N,M,a}=SEABED,u=(x-AREA.x0)/(AREA.x1-AREA.x0)*N-.5,v=(z-AREA.z0)/(AREA.z1-AREA.z0)*M-.5;if(u<0||v<0||u>=N-1||v>=M-1){o.h=-20;o.d=60;return o}const i=u|0,j=v|0,f=u-i,g=v-j,q=(j*N+i)*2,p=q+N*2;o.h=mix(mix(a[q],a[q+2],f),mix(a[p],a[p+2],f),g);o.d=mix(mix(a[q+1],a[q+3],f),mix(a[p+1],a[p+3],f),g);const e=sst(18,0,Math.min(x-AREA.x0,AREA.x1-x,AREA.z1-Math.abs(z)));o.h=mix(o.h,-20,e);o.d=mix(o.d,60,e);return o};
// Height of the water at a spot around the island, waves and all. SHORE is the same thing for the graphics chip
const waterAt=(()=>{const b={},v=new V();return(x,z)=>{const y=stillAt(x,z);bedAt(x,z,b);const o=ISLE.open.value,l=ISLE.side.value,E=east(x,z),e=o*mix(l.x,1,E)*Math.min(sst(.4,9,y-b.h),Math.max(0,y-b.h)*l.z),d=b.d+sea.y*3.2,w=sst(-3,3,d)*(1-sst(13,34,d));let X=x,Z=z,h=0;
  if(e>.001)for(let i=0;i<3;i++){ISLE.at(X,Z,v);h=v.y*e;X=x-(v.x-X)*e;Z=z-(v.z-Z)*e}
  return y+h+(w?.5*(.35+.65*o*mix(.35,l.y,E))*(.7+.3*Math.sin(x*.083-z*.061))*w*(Math.pow(.5+.5*Math.cos(d*.34+ISLE.t*SURF+1.1*Math.sin(x*.045+z*.028)+.9*Math.sin(z*.06-x*.021)),3)-.3125):0)}})();
// How far the waves lift something that would be at height y in still water. They fade with depth
const lift=(x,z,y)=>{const s=stillAt(x,z);return(waterAt(x,z)-s)*Math.exp(Math.min(0,(y+1.3-s)*.3))};
// Rest a boat of this length and width on the water, facing the way it already does
function afloat(o,l,w,up=0){const x=o.position.x,z=o.position.z,h=o.rotation.y,s=Math.sin(h)*l/2,c=Math.cos(h)*l/2,k=w/l,f=waterAt(x+s,z+c),b=waterAt(x-s,z-c),p=waterAt(x+c*k,z-s*k),q=waterAt(x-c*k,z+s*k);o.position.y=(f+b+p+q)/4+up;o.rotation.set(-Math.atan2(f-b,l),h,Math.atan2(p-q,w)*.6,'YXZ')}

// The moving surface for the graphics chip. p: where the water rests. gap: how far apart the grid's points are there, since a wave shorter than that can't be drawn. The longest waves come first, so it stops at the first one too short. e: how much of the sea reaches this spot
const WAVES=s=>`#define N ${s.N}
  uniform vec4 A[N],B[N];uniform float steep;
  void waves(vec2 p,float gap,float e,out vec3 d,out vec3 n,out float fold,out float was){d=vec3(0.);float xx=0.,zz=0.,xz=0.,sx=0.,sz=0.,f=0.,f2=0.;
  for(int i=0;i<N;i++){float k=length(A[i].xy),l=6.2832/(k*gap);if(l<2.2)break;float a=e*A[i].z*smoothstep(2.2,5.,l),h=dot(A[i].xy,p)-A[i].w,s=sin(h)*a,c=cos(h)*a;vec2 g=B[i].xy;
    d+=vec3(-g.x*s,c,-g.y*s);s*=k;c*=k;xx+=g.x*g.x*c;zz+=g.y*g.y*c;xz+=g.x*g.y*c;sx+=g.x*s;sz+=g.y*s;f+=c;f2+=c*B[i].z-s*B[i].w;}
  fold=f/steep;was=f2/steep;n=cross(vec3(-xz,-sz,1.-zz),vec3(1.-xx,-sx,-xz));}`;

// Ripples and foam, drawn once into a small picture that repeats without a seam. Red and green are slopes, blue is foam
let ripples=null;
function rippleMap(n=256){
  if(ripples)return ripples;
  let s=5;const r=()=>(s=s*16807%2147483647)/2147483647,d=new Uint8Array(n*n*4),sx=new Float32Array(n*n),sz=new Float32Array(n*n),S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=Math.sin(i/n*TAU);
  let e=0;for(let q=0;q<44;q++){const m=3+r()*r()*34,a=(r()+r()-1)*1.5,kx=Math.round(Math.cos(a)*m)||1,kz=Math.round(Math.sin(a)*m),p=r()*n|0,k=Math.hypot(kx,kz),w=Math.pow(k,-.75);e+=w*w/2;for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const c=S[(kx*x+kz*y+p)%n+(((kx*x+kz*y+p)%n)<0?n:0)]*w/k;sx[i]+=c*kx;sz[i]+=c*kz}}
  // Foam is a net of bubbles: bright where two cells meet, at three sizes, bent a little so no edge runs straight
  const net=c=>{const l=Array.from({length:c*c},()=>[r(),r()]);return(x,y)=>{x*=c/n;y*=c/n;const i=Math.floor(x),j=Math.floor(y);let a=9,b=9;for(let v=j-1;v<j+2;v++)for(let u=i-1;u<i+2;u++){const q=l[((v%c)+c)%c*c+((u%c)+c)%c],e=Math.hypot(u+q[0]-x,v+q[1]-y);if(e<a){b=a;a=e}else if(e<b)b=e}return 1-Math.min(1,(b-a)*1.7)}},O=[5,11,24].map(net);e=Math.sqrt(e);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const p=sx[i]/e*5,q=sz[i]/e*5,f=O[0](x+p,y+q)*.4+O[1](x+q,y+p)*.35+O[2](x+p,y-q)*.25;d[i*4]=127.5+clamp(sx[i]/e/3,-1,1)*127;d[i*4+1]=127.5+clamp(sz[i]/e/3,-1,1)*127;d[i*4+2]=clamp(f*1.1)*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return ripples=t}

// Keeping it quick: if frames come slowly, set() a lower step of detail, up to the last. If a step doesn't help, take it back.
// A sample is 75 frames, or 4 seconds on a very slow phone. One long gap means the page was in the background, so start over
const pacer=(last,set)=>{let step=0,tried=0,t0=0,seen=0,fr=0,before=0;const to=i=>set(step=i);return{get step(){return step},reset(){t0=fr=before=0},tick(){
  const t=performance.now(),gap=t-seen;seen=t;if(!t0||gap>2000){t0=t;fr=0;return}if(++fr<75&&t-t0<4000)return;const ms=(t-t0)/fr;t0=t;fr=0;if(tried<0)return;
  if(before&&ms>before*.88){tried=-1;to(step-1);before=0;return}before=0;if(ms>21&&step<last){if(tried++){before=ms;to(step+1)}}else if(ms<=21)tried=Math.max(0,tried-1)}}};

// The surface travels with the camera: a step of about a meter underfoot, growing toward the horizon. y holds the step
function seaGrid(n){const g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,a=230/n*n/2*.92,far=u=>Math.sign(u)*(a*Math.abs(u)+3600*Math.pow(Math.abs(u),3.6)),gap=u=>(a+3600*3.6*Math.pow(Math.abs(u),2.6))*2/n;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,far(x),Math.max(gap(x),gap(z)),far(z))}g.deleteAttribute('normal');g.deleteAttribute('uv');return g}
function makeOcean(){
  const u={A:{value:SWELL.A},B:{value:SWELL.B},steep:SWELL.steep,foam:SWELL.foam,tall:SWELL.top,o:{value:new THREE.Vector2()},t:{value:0},rip:{value:rippleMap()},rough:{value:.1},fine:{value:1},hull:{value:new THREE.Vector4()},fogC:U.fogC,fogR:U.fogR,sun:U.sun,glow:SKY.glow,sky:SKY.top,low:SKY.low};
  const m=new THREE.Mesh(seaGrid(224),new THREE.ShaderMaterial({uniforms:u,vertexShader:`${WAVES(SWELL)}
  uniform vec2 o;varying vec3 w,n;varying vec2 q;varying float fold,was;
  void main(){vec2 p=position.xz+o;q=p;vec3 d;waves(p,position.y,1.,d,n,fold,was);w=(modelMatrix*vec4(p.x+d.x,d.y,p.y+d.z,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform float t,foam,tall,rough,fine,glow;uniform sampler2D rip;uniform vec3 fogC,sun,sky,low;uniform vec2 fogR;uniform vec4 hull;varying vec3 w,n;varying vec2 q;varying float fold,was;
  void main(){vec3 V=cameraPosition-w;float dist=length(V);V/=dist;
  vec4 a=texture2D(rip,q/23.+vec2(-t*.021,t*.006)),b=texture2D(rip,vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8)/7.3+vec2(-t*.05,-t*.03));
  vec2 s=(a.rg-.5)*1.1+(b.rg-.5)*.9;float f=a.b*.55+b.b*.45;if(fine>.5){vec4 e=texture2D(rip,vec2(q.x*.6+q.y*.8,q.y*.6-q.x*.8)/2.1+vec2(-t*.11,t*.04));float k=smoothstep(60.,8.,dist);s+=(e.rg-.5)*1.2*k;f=mix(f,f*.55+e.b*.45,k);}
  vec3 N=normalize(n);N=normalize(vec3(N.xz/N.y+s*rough*3./(1.+dist*.004),1.).xzy);
  float nv=max(dot(N,V),0.),fr=.02+.98*pow(1.-nv,5.)/(1.+rough*4.);vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 air=mix(low,sky,smoothstep(-.02,.55,R.y));
  // Sunlight comes through the thin tops of the waves, most of all when you look toward the sun
  float up=clamp(w.y/tall+.25,0.,1.2),thru=pow(max(dot(-V,normalize(vec3(sun.x,.12,sun.z))),0.),3.),lit=dot(low,vec3(.3,.5,.2));
  vec3 deep=mix(vec3(.004,.035,.055),vec3(.008,.075,.09),clamp(up,0.,1.)),body=deep*(.55+lit)+vec3(.02,.24,.21)*lit*(up*up*(.22+1.1*thru*(.3+glow))+.12*max(fold,0.)*up);
  vec3 c=mix(body,air,fr);c+=pow(max(dot(R,sun),0.),mix(420.,120.,clamp(rough*2.,0.,1.)))*vec3(1.,.88,.66)*glow*1.6;
  // White where a crest is folding over, and thinning lace where one broke a moment ago
  float now=smoothstep(-.1,.8,fold-foam+(f-.62)*3.4),old=smoothstep(-.7,1.3,was-foam+.15)*smoothstep(.5,.78,f)*.75;
  float lace=smoothstep(.62,.9,texture2D(rip,vec2(q.x/46.,q.y/13.)+vec2(-t*.004,0.)).b)*smoothstep(2.2,1.,foam)*.28*smoothstep(.45,.75,f);
  // and where the hull and the buoy push through it
  vec2 e=q-hull.xy;e=vec2(e.x*hull.w-e.y*hull.z,e.x*hull.z+e.y*hull.w);float rub=max(smoothstep(1.7,1.,length(vec2(e.x/2.9,(e.y-1.)/9.2))),smoothstep(3.4,1.5,length(q)))*smoothstep(.35,.7,f)*clamp(tall*.4,.2,.9);
  float k=clamp(max(now,max(max(old,lace),rub)),0.,.92);c=mix(c,(vec3(.62,.68,.7)+.3*glow*max(dot(N,sun),0.))*(.35+.85*lit)*(.8+.35*f),k);
  c=mix(c,fogC,smoothstep(fogR.x,fogR.y,dist));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}));m.frustumCulled=false;m.u=u;return m}

// The sea around the island. Waves shrink as the water gets shallow, then rise again as surf that rolls up the beach
function makeWater(scene){
  // A step of about a meter underfoot, and still only a few at the far side of the island, so the tsunami keeps its shape
  const grid=n=>{const g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,far=u=>{const a=Math.abs(u);return Math.sign(u)*(150*a+330*a*a+5700*Math.pow(a,14))},gap=u=>{const a=Math.abs(u);return(150+660*a+79800*Math.pow(a,13))*2/n};
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,far(x),Math.max(gap(x),gap(z)),far(z))}g.deleteAttribute('normal');g.deleteAttribute('uv');return g};
  const u={...U,A:{value:ISLE.A},B:{value:ISLE.B},steep:ISLE.steep,foam:ISLE.foam,rip:{value:rippleMap()},o:{value:new THREE.Vector2()},surf:{value:0},open:ISLE.open,side:ISLE.side,fine:{value:1},glow:SKY.glow,sky:SKY.top,low:SKY.low};
  const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,side:THREE.DoubleSide,
  vertexShader:`${WAVES(ISLE)}
  uniform float sea,surf,open;uniform vec3 side;uniform vec4 ts;uniform vec2 o;uniform sampler2D map;varying vec3 w,n;varying vec2 q;varying float fold,was,crest,e,roll,beach;
  vec2 bed(vec2 p){vec2 u=vec2((p.x+560.)/960.,(p.y+300.)/600.);float m=min(min(p.x+560.,400.-p.x),300.-abs(p.y));return mix(vec2(-20.,60.),texture2D(map,clamp(u,0.,1.)).rg,smoothstep(0.,18.,m));}
  void main(){vec2 p=position.xz+o;q=p;float y=sea,m=smoothstep(52.,94.,p.y)*(1.-smoothstep(240.,340.,p.y)),f=p.x-ts.w;crest=0.;
  if(ts.x>.5){float k=f<0.?exp(-f*f/36.):exp(-f*f/1764.);y+=m*(ts.z*k-ts.y*smoothstep(174.,216.,p.x));crest=m*ts.z*exp(-f*f/40.)*.16;}
  vec2 b=bed(p);float E=1.-(1.-smoothstep(-40.,185.,p.x))*smoothstep(-900.,-420.,p.x)*(1.-smoothstep(190.,340.,abs(p.y)));e=open*mix(side.x,1.,E)*min(smoothstep(.4,9.,y-b.x),max(0.,y-b.x)*side.z);
  vec3 d=vec3(0.);n=vec3(0.,1.,0.);fold=was=0.;if(e>.004){waves(p,position.y,e,d,n,fold,was);n/=max(n.y,.2);}
  // Surf: lines of waves that follow the shape of the shore
  float D=b.y+sea*3.2,W=smoothstep(-3.,3.,D)*(1.-smoothstep(13.,34.,D));
  roll=D*.34+surf+1.1*sin(p.x*.045+p.y*.028)+.9*sin(p.y*.06-p.x*.021);beach=(.35+.65*open*mix(.35,side.y,E))*(.7+.3*sin(p.x*.083-p.y*.061))*W;
  if(W>.001){float c=.5+.5*cos(roll),h=.5*beach;y+=h*(c*c*c-.3125);vec2 t=vec2(bed(p+vec2(2.,0.)).y,bed(p+vec2(0.,2.)).y)-b.y;n.xz+=h*3.*c*c*.5*sin(roll)*.34*t*.5;}
  w=vec3(p.x+d.x,y+d.y,p.y+d.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform float t,sea,foam,glow,fine,open;uniform sampler2D map,rip;uniform vec3 fogC,sun,sky,low;uniform vec2 fogR;varying vec3 w,n;varying vec2 q;varying float fold,was,crest,e,roll,beach;
  void main(){vec2 u=vec2((w.x+560.)/960.,(w.z+300.)/600.);bool inside=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.;
  float d=inside?w.y-texture2D(map,u).r:20.;d=min(mix(20.,d,smoothstep(0.,18.,min(min(w.x+560.,400.-w.x),300.-abs(w.z)))),30.);
  vec3 V=cameraPosition-w;float dist=length(V);V/=dist;float close=1.-smoothstep(8.,70.,dist);
  vec4 a=texture2D(rip,q/19.+vec2(-t*.02,t*.006)),b=texture2D(rip,vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8)/6.7+vec2(-t*.05,-t*.03));
  vec2 s=(a.rg-.5)*1.1+(b.rg-.5)*.9;float f=a.b*.55+b.b*.45;if(close>0.&&fine>.5){vec4 g=texture2D(rip,vec2(q.x*.6+q.y*.8,q.y*.6-q.x*.8)/2.3+vec2(-t*.1,t*.04));s+=(g.rg-.5)*1.3*close;f=mix(f,f*.6+g.b*.4,close);}
  vec3 N=normalize(n);N=normalize(vec3(N.xz/N.y+s*(.2+.16*e)/(1.+dist*.006),1.).xzy);bool under=!gl_FrontFacing;if(under)N=-N;
  float lit=dot(low,vec3(.3,.5,.2)),day=open<.5?.95:.12+.88*min(1.,lit*1.7),nv=max(dot(N,V),0.),fr=.02+.98*pow(1.-nv,5.)/1.35;
  // Turquoise over sand, blue where it's deep, and green where light comes through the top of a wave
  vec3 c=mix(vec3(.30,.76,.74),vec3(.035,.36,.47),smoothstep(0.,7.,d));c=mix(c,vec3(.015,.17,.28),smoothstep(7.,24.,d))*day;
  float up=clamp(w.y-sea,-1.,1.5)*e,thru=pow(max(dot(-V,normalize(vec3(sun.x,.12,sun.z))),0.),3.);c*=1.+.3*up;c+=vec3(.02,.24,.21)*lit*max(up,0.)*(.25+.9*thru*glow);
  if(under){fr=pow(1.-nv,4.);c=mix(c,fogC*1.02,fr*.65);}
  else{vec3 R=reflect(-V,N);R.y=abs(R.y);c=mix(c,mix(low,sky,smoothstep(-.02,.55,R.y)),fr);c+=pow(max(dot(R,sun),0.),260.)*vec3(1.,.88,.66)*glow*1.5;}
  // White: whitecaps out at sea, a line of surf with lace trailing behind it, and the wash at the water's edge
  float cap=max(smoothstep(-.1,.8,fold-foam+(f-.62)*3.4),smoothstep(-.7,1.3,was-foam+.15)*smoothstep(.5,.78,f)*.7)*smoothstep(.1,.6,e);
  float r=fract(roll/6.28318),line=smoothstep(.9,1.,r)+exp(-r*5.5)*(1.-smoothstep(.97,1.,r)),br=smoothstep(.95-.75*line,1.25-.75*line,f+.25*line)*beach*smoothstep(.05,.3,line);
  float wash=smoothstep(0.,.8,.55+.7*(f-.5)-d*1.1)*.9;
  float k=clamp(max(max(cap,br),max(wash,crest*(.6+.8*f))),0.,.92);if(under)k*=.5;
  c=mix(c,(vec3(.72,.77,.79)+.25*glow*max(dot(N,sun),0.))*day*(.85+.25*f),k);
  float al=max(mix(.3,1.,smoothstep(1.,9.,d-sea*.85)),max(k,fr));
  c=mix(c,fogC,smoothstep(fogR.x,fogR.y,dist));gl_FragColor=vec4(c,al);
  #include <colorspace_fragment>
  }`});
  const m=new THREE.Mesh(grid(250),mat);m.frustumCulled=false;m.renderOrder=2;m.detail=i=>{m.geometry.dispose();m.geometry=grid(i?150:250);u.fine.value=i?0:1};m.onBeforeRender=(R,S,c)=>{u.o.value.set(c.position.x,c.position.z);u.surf.value=ISLE.t*SURF%TAU};scene.add(m);return m;
}

MODS.push(G=>{
  const {S,P,$,me}=G,AT={x:172,z:147},X0=2e4,Z0=2e4,ft=m=>Math.round(m*3.28084),dir=new V(),a=new V(),b=new V();
  // X0, Z0: where the buoy is. It's far past anything the camera can see from the island, so the two never show up in each other's view
  // The last big sea we saved, for when the buoys don't answer
  const OLD={id:'46208',h:9.2,p:12,w:22,where:'the Pacific',saved:'December 30, 2026'};
  const water=S.children.find(c=>c.renderOrder===2),isle=pacer(1,i=>water.detail(i));
  /* On the beach: the boat that takes you out */
  const rib=new THREE.Group();rib.position.set(181,height(181,151)+.3,151);rib.rotation.set(.05,1.9,0);S.add(rib);for(const s of [-1.1,1.1]){const q=mesh(new THREE.CapsuleGeometry(.42,4.4,5,10),'#ff6a3d',s,.45,-.3,rib);q.rotation.x=Math.PI/2}{const q=mesh(new THREE.TorusGeometry(1.1,.42,8,14,Math.PI),'#ff6a3d',0,.45,2,rib);q.rotation.x=Math.PI/2}mesh(box(1.9,.2,4.8),'#33505a',0,.4,0,rib);mesh(box(.8,1,.6),'#f4f6f5',0,1,-.2,rib);mesh(box(.9,.5,.08),'#24404a',0,1.7,.05,rib);mesh(box(.6,1.1,.6),'#24404a',0,.8,-2.9,rib);fuse(rib);

  /* Offshore. Nothing here is built until the first trip */
  let O=null,sea=null,now=null,trip=0;
  function build(){const g=new THREE.Group();g.visible=false;g.position.set(X0,0,Z0);S.add(g);const w=makeOcean();g.add(w);
    // A three-meter buoy, the size many real ones are
    const by=new THREE.Group();g.add(by);mesh(cyl(1.5,1.15,.95,24),'#ffc21f',0,.1,0,by);mesh(cyl(1.52,1.52,.14,24),'#c8541f',0,.5,0,by);for(let i=0;i<3;i++){const t=i*TAU/3,l=mesh(cyl(.05,.05,3.3,6),'#ffc21f',Math.cos(t)*.52,2,Math.sin(t)*.52,by);l.rotation.set(-Math.sin(t)*.24,0,Math.cos(t)*.24);const p=mesh(box(.8,.55,.05),'#1c3a57',Math.cos(t+1)*.72,1.25,Math.sin(t+1)*.72,by);p.rotation.y=Math.PI/2-t-1}
    mesh(cyl(.34,.34,.08,12),'#f4f6f5',0,3.6,0,by);mesh(cyl(.04,.04,1.1,6),'#dfe5e6',.2,4.1,0,by);mesh(box(.7,.05,.05),'#dfe5e6',.2,4.65,0,by);const v=mesh(new THREE.ConeGeometry(.12,.4,8),'#ff6a3d',.55,4.65,0,by);v.rotation.z=-Math.PI/2;mesh(ball(.12,10),new THREE.MeshBasicMaterial({color:'#fff2a8'}),-.2,3.8,0,by);fuse(by);
    // A sixty-foot workboat, for scale. The hull is drawn rib by rib, bow at +z
    const bt=new THREE.Group();g.add(bt);{const p=[],q=[],M=18,ring=u=>{const z=-8+18*u,h=2.7*Math.pow(1-Math.pow(clamp((u-.35)/.65),2.3),.8)*(u<.1?.93+.7*u:1),k=-1.5+2.9*Math.pow(clamp((u-.7)/.3),2.2),y=1.75+1.5*u*u;return[[-h,y,z],[-h*.86,Math.max(k,-.35),z],[0,k,z],[h*.86,Math.max(k,-.35),z],[h,y,z]]};
      const put=(l,f)=>l.push(...f.flat());for(let i=0;i<M;i++){const s=ring(i/M),e=ring((i+1)/M);for(let j=0;j<4;j++)put(p,[s[j],s[j+1],e[j+1],s[j],e[j+1],e[j]]);const d=y=>[-1,1].map(k=>[s,e].map(r=>[r[4][0]*.96*k,y,r[4][2]])),[l,r]=d(1.05);put(q,[l[0],l[1],r[1],l[0],r[1],r[0]])}
      const s=ring(0);for(const [i,j,k] of [[0,2,1],[0,4,2],[4,3,2]])put(p,[s[i],s[j],s[k]]);const geo=l=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(l,3));e.computeVertexNormals();return e},hull=mesh(geo(p),lam('#c8412b',{side:THREE.DoubleSide}),0,0,0,bt);mesh(geo(q),lam('#8b9aa0',{side:THREE.DoubleSide}),0,0,0,bt);hull.receiveShadow=false}
    const W='#f4f6f5',D='#24404a';mesh(box(3.7,2.5,4.4),W,0,2.3,3.2,bt);mesh(box(3.2,1.9,3),W,0,4.4,3.4,bt);mesh(box(3.26,.75,3.06),D,0,4.65,3.4,bt);mesh(box(3.6,.16,3.6),'#c8412b',0,5.4,3.4,bt);for(const z of [2,3.4,4.6])mesh(box(3.76,.5,.6),D,0,2.8,z,bt);mesh(box(.9,1.9,.06),D,.8,2,.98,bt);mesh(cyl(.07,.1,3.6,8),'#dfe5e6',0,7.2,2.9,bt);mesh(box(1.5,.16,.24),W,0,6.6,3.1,bt);mesh(ball(.42,14),W,.9,5.85,2.6,bt);mesh(ball(.13,8),new THREE.MeshBasicMaterial({color:'#fff2a8'}),0,9.05,2.9,bt);
    for(const s of [-1,1]){for(let i=0;i<5;i++)mesh(cyl(.035,.035,1,5),'#dfe5e6',s*2.5,2.2,-7.4+i*1.8,bt);const r=mesh(cyl(.035,.035,7.3,5),'#dfe5e6',s*2.5,2.7,-3.8,bt);r.rotation.x=Math.PI/2}for(const s of [-1,1])mesh(cyl(.09,.12,3.6,8),'#ffc21f',s*1.5,2.8,-7.2,bt);const c=mesh(cyl(.08,.08,3.1,8),'#ffc21f',0,4.6,-7.2,bt);c.rotation.z=Math.PI/2;const lr=mesh(new THREE.TorusGeometry(.34,.1,8,18),'#ff6a3d',-1.1,2.4,.94,bt);lr.castShadow=false;fuse(bt);
    return{g,w,by,bt,q:new THREE.Quaternion(),bx:0,bz:0,b0:0}}
  // Real wave heights, read off the buoy the way it does it: from one time it rises through the middle line to the next
  const log={hi:0,lo:0,y:0,on:0,last:0,n:0,big:0};
  function gauge(y){if(log.y<0&&y>=0){if(log.on){log.last=log.hi-log.lo;log.n++;log.big=Math.max(log.big,log.last)}log.on=1;log.hi=log.lo=y}log.y=y;log.hi=Math.max(log.hi,y);log.lo=Math.min(log.lo,y)}

  const STEPS=[[224,9,1],[150,1.25,1],[104,1,0]],speed=pacer(2,detail);let pr=0;
  function detail(i){const [n,p,f]=STEPS[i],w=O.w;w.geometry.dispose();w.geometry=seaGrid(n);w.u.fine.value=f;G.R.setPixelRatio(Math.min(pr,p))}

  const B={x:11,z:-15,h:Math.PI/2+.35};let deck=0,mx=0,mz=0,said=0,folded=0,keepP=null,land=0;const eye=new V(),look=new V();let hot=1;
  // The plaza board stops refreshing when nobody is near it, so use its reading only while it is as fresh as the board and the feed promise
  async function reading(){const n=G.tales&&G.tales.news,q=n&&Date.now()-n.at<6e5&&n.l.find(l=>l.b&&Date.now()-l.b.at<108e5);try{return q?q.b:await G.tales.feed.waves()}catch{return OLD}}
  // A buoy that doesn't report the wind or the period gets a likely one for waves that size
  function sail(r){const p=r.p>=3?r.p:5*Math.sqrt(r.h),full=Math.sqrt(r.h*9.81/.21),young=28*(r.h/(.062*Math.pow(p,1.5)))**2/9.81,wind=r.w>=0?r.w:Math.min(full,young);now={...r,p,wind};SWELL.set(r.h,p,wind);sea=clamp((r.h-1.2)/5)}
  function go(){if(trip||G.ts())return;trip=1;G.say('Checking the buoys…',6);const free=()=>G.mode==='walk'&&!G.room&&!G.tour&&!G.busy&&!G.ts();reading().then(r=>{if(!free())return trip=0;G.fade(()=>{trip=0;if(free())out(r)})})}
  function out(r){O||=build();sail(r);keepP=[P.x,P.z];P.x=X0;P.z=Z0;G.guide(null);G.mode='offshore';G.alone(O.g);O.g.visible=true;land=S.children.find(c=>c.renderOrder===2);land.visible=false;G.airs=[0,0,0,.8*sea,1-.8*sea];G.sight=mix(2600,1500,sea);G.camera=cam;Object.assign(log,{hi:0,lo:0,y:0,on:0,last:0,n:0,big:0});
    pr=G.R.getPixelRatio();G.cam.near=.4;G.cam.updateProjectionMatrix();speed.reset();if(speed.step)detail(speed.step);O.w.u.rough.value=clamp(.05+now.wind*.009,.05,.24);deck=0;mx=-7;mz=9;hot=1;said=0;folded=0;G.yaw=-.42;G.pitch=.1;G.near=null;G.card();G.say('')}
  function home(){if(G.mode!=='offshore')return;G.alone(null);land.visible=true;O.g.visible=false;G.airs=null;G.sight=0;G.camera=null;G.mode='walk';G.R.setPixelRatio(pr);G.cam.near=1.5;G.cam.updateProjectionMatrix();[P.x,P.z]=keepP;P.y=G.floor(P.x,P.z,-50);P.v=P.vy=0;P.h=1;G.yaw=1+Math.PI;G.pitch=.24;G.jump();G.near=null;G.show(null);G.card()}
  function card(){const n=now,ago=n.at?Math.max(1,Math.round((Date.now()-n.at)/6e4)):0;
    G.card(`<h2>${ft(n.h)}-foot waves</h2><p>${n.saved?`The live reading did not load. This is the sea buoy ${G.esc(n.id)} measured on ${n.saved}.`:`Buoy ${G.esc(n.id)} in ${n.where} measured this sea ${ago<90?ago+' minute'+(ago>1?'s':''):Math.round(ago/60)+' hours'} ago.`} ${ft(n.h)} feet is the average of the biggest third, so most waves are smaller and a few are much bigger.</p>`,'',[[deck?'Back in the water':'Climb aboard',()=>G.fade(()=>{if(G.mode!=='offshore')return;deck=1-deck;hot=1;G.yaw=deck?-1.9:-.42;G.pitch=deck?.16:.1;card()}),1],['Head back',()=>G.fade(home)]]);G.cardId='offshore'}
  function cam(c,t,dt){const y=G.yaw,p=clamp(G.pitch,-.3,1),D=deck?innerWidth<innerHeight?19:15:9;a.copy(me.g.position);a.y+=deck?2.6:1.7;const k=hot?1:1-Math.exp(-dt*(G.calm?1.2:5));look.lerp(a,k);b.set(look.x+Math.sin(y)*Math.cos(p)*D,look.y+Math.sin(p)*D,look.z+Math.cos(y)*Math.cos(p)*D);eye.lerp(b,hot?1:1-Math.exp(-dt*7));hot=0;eye.y=Math.max(eye.y,SWELL.over(eye.x-X0,eye.z-Z0)+.8);c.position.copy(eye);t.copy(look);
    G.wx.storm.visible=false;O.w.u.o.value.set(eye.x-X0,eye.z-Z0)}
  G.modes.offshore=(dt,ix,iy)=>{const t=G.W;SWELL.tick(t);O.w.u.t.value=t;O.w.u.hull.value.set(B.x,B.z,Math.sin(B.h),Math.cos(B.h));
    SWELL.at(0,0,a);O.by.position.copy(a);gauge(a.y);const ex=SWELL.at(1.4,0,b).y-a.y,ez=SWELL.at(0,1.4,b).y-a.y;O.by.rotation.set(Math.atan2(-ez,1.4)*.8,.5,Math.atan2(ex,1.4)*.8,'XZY');
    // The boat rests on five points of the long waves, with its bow turned into them
    const s=Math.sin(B.h),c=Math.cos(B.h),h=(f,l)=>SWELL.at(B.x+s*f+c*l,B.z+c*f-s*l,b,15).y,f=h(7,0),r=h(-7,0),l=h(0,2.4),m=h(0,-2.4),e=1-Math.exp(-dt*4);SWELL.at(B.x,B.z,a,15);const k=O.b0?e:1;O.b0=1;O.bt.position.set(a.x,mix(O.bt.position.y,(f+r+l+m+2*a.y)/6,k),a.z);O.bt.rotation.set(mix(O.bt.rotation.x,-Math.atan2(f-r,14),k),B.h,mix(O.bt.rotation.z,Math.atan2(l-m,4.8),k),'YXZ');
    me.g.visible=true;const sw=G.W;
    if(deck){O.bt.updateMatrixWorld(true);me.g.position.set(-.6,1.05,-3.4);O.bt.localToWorld(me.g.position);me.g.quaternion.copy(O.bt.quaternion);me.la.rotation.set(-.35,0,-.35);me.ra.rotation.set(-.35,0,.35);me.ll.rotation.x=me.rl.rotation.x=0}
    else{const n=Math.min(1,Math.hypot(ix,iy));if(n>.05){const g=Math.atan2(ix,iy)+G.yaw;P.h+=G.turn(P.h,g)*(1-Math.exp(-dt*5));const nx=mx+Math.sin(g)*n*5*dt,nz=mz+Math.cos(g)*n*5*dt;if(Math.hypot(nx,nz)>2.6&&Math.hypot(nx-B.x,nz-B.z)>9.5&&Math.hypot(nx,nz)<90){mx=nx;mz=nz}}
      SWELL.at(mx,mz,a);me.g.position.set(X0+a.x,a.y-1.45,Z0+a.z);me.g.rotation.set(.12+n*.5,P.h,0,'YXZ');const q=Math.sin(sw*3);me.la.rotation.set(-.5+q*.25,0,-1.1-q*.3);me.ra.rotation.set(-.5-q*.25,0,1.1+q*.3);me.ll.rotation.x=q*.5;me.rl.rotation.x=-q*.5}
    G.show([['Buoy says',ft(now.h)+' ft'],['Last wave',log.last?ft(log.last)+' ft':'…'],['Biggest',log.big?ft(log.big)+' ft':'…']]);
    if(G.cardId!=='found'&&G.cardId!=='offshore')card();if(!folded&&(said+=dt)>11&&G.cardId==='offshore'){folded=1;G.fold()}
    if(log.n>=4&&log.big>now.h*.75&&!G.got().has('swell')&&G.cardId==='offshore'){folded=1;G.found('swell',`The biggest of the last ${log.n} waves was ${ft(log.big)} feet from trough to crest. No two are alike, because waves of many lengths cross here and pile up or cancel out. That is why a buoy reports an average of the biggest third.`)}
    speed.tick();return 0};
  G.LOG.push({id:'swell',n:'Waves offshore',t:'Ride the biggest waves any buoy is measuring',x:AT.x,z:AT.z,r:7,look:-2.2,sx:181,sz:151,sy:9});
  G.SPOT.swell={p:'Buoys measure the height of the sea all day and night. This boat goes out to the one with the biggest waves right now. Going for a swim in them is something you can only do here.',a:()=>[['Ride out to the buoy',go]]};
  G.WIN.swell=['You rode the big ones','','https://www.ndbc.noaa.gov/','See every buoy right now'];
  G.offshore={go,home,get now(){return now},log,get step(){return speed.step},isle,get O(){return O}};
  return{solid:[[181,151,2.2,2.2]],tick(){if(G.mode==='walk'&&!G.room)isle.tick();else isle.reset();rib.visible=Math.hypot(P.x-181,P.z-151)<260}}
});
