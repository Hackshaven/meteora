// The sky's clouds. They have real depth: each frame, a ray from every other pixel is followed through them, adding up how much light each bit of cloud sends back.
//   1. draw() turns the weather into a chart of the sky from above: where there's cloud, how low it starts, how tall it grows, where it rains
//   2. MARCH follows the rays through that chart into a small picture, carving the edges with a block of 3D noise
//   3. The picture is laid over the island, behind whatever is nearer than the clouds
// The amount and height of the clouds come from the reports in twins.js, which don't say what kind they are. Broken cover is drawn as cumulus, with flat bases where rising air reaches its dew point. A full
// cover is a gray sheet, thicker when it rains. A thunderstorm is a tower with an anvil, where the air stops rising and spreads out downwind.
function makeClouds(scene,R){
  // The land and trees were placed with numbers drawn after the old clouds took theirs. Drawing the same amount keeps everything where it was
  for(let i=0;i<34*14;i++)rnd();
  const SPAN=2600,N=384,phone=matchMedia('(pointer:coarse)').matches,TOP=322;
  // Where each land's clouds are centered, in the order of CLIMATES
  const AT=[[-145,-128],[-185,84],[185,-155],[178,98],[12,28]];

  const lands=AT.map(([x,z])=>({x,z,cover:0,wet:0,storm:0,base:112})),cell={x:0,z:0,on:0,wall:0,turn:0},sky={cover:.5,wet:0,base:112,wind:[-6,0],high:0,far:900,flash:0,back:0,part:0};
  // Where a base this many feet up sits above the island. Heights are squeezed, but a low ceiling still looks lower than a high one
  const baseOf=ft=>84+58*Math.sqrt(clamp((ft??4500)/12000));
  // A browser with only the older WebGL can't draw these. The island still works there, with the light and rain of the weather but no clouds
  if(!R.capabilities.isWebGL2)return{lands,cell,sky,baseOf,draw(){},downwind:new THREE.Vector2(-1,0),level:0,visible:false};

  /* A block of billowy noise that repeats: r is large lumps, g is small ones */
  function lumps(n){const a=new Uint8Array(n*n*n*2);let s=4711;const r=()=>(s=s*16807%2147483647)/2147483647;
    const cells=f=>{const p=new Float32Array(f*f*f*3);for(let i=0;i<p.length;i++)p[i]=r();return(x,y,z)=>{x*=f;y*=f;z*=f;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let d=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=(((Z+k+f)%f*f+(Y+j+f)%f)*f+(X+i+f)%f)*3,u=X+i+p[q]-x,v=Y+j+p[q+1]-y,w=Z+k+p[q+2]-z,e=u*u+v*v+w*w;if(e<d)d=e}return 1-Math.min(1,Math.sqrt(d))}};
    const A=cells(4),B=cells(8),D=cells(16);let o=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n,v=(y+.5)/n,w=(z+.5)/n,b=B(u,v,w),d=D(u,v,w);a[o++]=255*(A(u,v,w)*.6+b*.28+d*.12);a[o++]=255*(b*.45+d*.55)}
    const t=new THREE.Data3DTexture(a,n,n,n);t.format=THREE.RGFormat;t.unpackAlignment=1;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t}

  const v4=n=>({value:Array.from({length:n},()=>new THREE.Vector4())}),two=(w,h,f)=>{const t=new THREE.WebGLMultipleRenderTargets(w,h,2,{depthBuffer:false});t.texture.forEach((q,i)=>{q.minFilter=q.magFilter=f[i];q.generateMipmaps=false});return t},LIN=THREE.LinearFilter;
  const chart=two(N,N,[LIN,LIN]);let pic=two(4,4,[LIN,THREE.NearestFilter]);
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.Scene(),eye=new THREE.Camera();quad.frustumCulled=false;flat.add(quad);
  const pass=(uniforms,fragmentShader)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms,depthTest:false,depthWrite:false,vertexShader:'out vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp sampler3D;in vec2 v;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;\n`+fragmentShader});

  // land: x, z, cover, rain. more: base, storm, how much it counts. sea: the same for the open water around the island
  const cu={mid:{value:new THREE.Vector2()},land:v4(5),more:v4(5),sea:{value:new THREE.Vector4()},off:{value:new THREE.Vector2()},t:U.t,wind:{value:new THREE.Vector2(-1,0)},cell:{value:new THREE.Vector4()},turn:{value:new THREE.Vector2()}};
  const CHART=pass(cu,`uniform vec2 mid,off,wind,turn;uniform vec4 land[5],more[5],sea,cell;uniform float t;
  vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1.,0.)).x,f.x),mix(h2(i+vec2(0.,1.)).x,h2(i+1.).x,f.x),f.y);}
  float fb(vec2 p){return vn(p)*.55+vn(p*2.03+7.)*.29+vn(p*4.1+3.)*.16;}
  float cell1(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.38*sin(t*.012+6.283*o);vec2 r=g+o-f;d=min(d,dot(r,r));}return 1.-min(1.,sqrt(d));}
  void main(){vec2 p=mid+v*${(SPAN/2).toFixed(1)},q=p-off;float s=.1,c=sea.x*s,w=sea.y*s,b=sea.z*s;
    for(int i=0;i<5;i++){vec2 d=p-land[i].xy;float a=exp(-dot(d,d)/12800.)*more[i].z;s+=a;c+=land[i].z*a;w+=land[i].w*a;b+=more[i].x*a;}c/=s;w/=s;b/=s;
    // Cumulus: rounded cells, gathered into groups. The share of the sky they fill follows the cover
    vec2 e=q+18.*vec2(vn(q*.021),vn(q*.021+40.));float n=.62*cell1(e/118.)+.38*fb(q/210.+t*.002),lev=LEVEL;
    float k=clamp((n-lev)/.2,0.,1.)*smoothstep(.02,.08,c),big=.65+.6*vn(q/150.+11.),T=(8.+76.*big*pow(k,.65))*smoothstep(0.,.1,k);
    // A full cover: one sheet, lumpy underneath
    float sheet=smoothstep(.77,.98,c+.12*w),l=fb(q/75.+t*.004);k=mix(k,1.,sheet);T=mix(T,34.+22.*l+85.*w,sheet);b+=sheet*(l-.5)*16.-w*8.;
    float rain=w*smoothstep(.5,.9,c)*(.55+.9*(fb(q/60.)-.3)),anvil=0.,dark=sheet*(.35+.65*w);
    // Thunderstorms: a tower and its anvil
    for(int i=0;i<5;i++){float a=more[i].y;if(a<.01)continue;vec2 d=p-land[i].xy;float r=length(d)/80.,z=1.-r+(fb(d/30.+t*.01)-.5)*.75;z=clamp(z,0.,1.)*a;
      if(z>.01){float u=(${TOP}.-b)*pow(z,.3);T=max(T,u*smoothstep(0.,.12,z));k=max(k,smoothstep(0.,.25,z));dark=max(dark,z);}
      rain=max(rain,a*smoothstep(.75,.25,r+.35*(fb(d/18.)-.5)));vec2 g=d-wind*70.;float x=dot(g,wind)/190.,y=dot(g,vec2(-wind.y,wind.x))/125.;anvil=max(anvil,a*smoothstep(1.,.1,length(vec2(x,y))+.5*(fb(g/70.)-.5)));}
    // The storm over Tornado Alley turns as one. Under it the base is low and grooved, with a wall cloud where the funnel comes down
    if(cell.z>.01){vec2 d=p-cell.xy;float r=length(d);if(r<260.){float ca=cos(turn.x),sa=sin(turn.x);vec2 g=vec2(ca*d.x-sa*d.y,sa*d.x+ca*d.y);float z=clamp(1.15-r/64.+(fb(g/26.)-.5)*.5,0.,1.)*cell.z;
      if(z>.01){float th=atan(g.y,g.x);k=max(k*.3,smoothstep(0.,.3,z));b=mix(b,47.+4.*sin(th*2.+log(r+4.)*7.)*smoothstep(8.,24.,r)*smoothstep(64.,40.,r)+(1.-z)*9.,smoothstep(0.,.05,z));b-=cell.w*18.*smoothstep(27.,15.,r+7.*(fb(g/9.)-.5));T=max(T,(${TOP}.-b)*pow(z,.32)*smoothstep(0.,.1,z));dark=max(dark,z);}
      // Its rain falls to the northeast, clear of the rising air
      vec2 f=d-vec2(48.,-58.);rain=max(rain,cell.z*smoothstep(1.,.45,length(f)/46.+.5*(fb(d/14.)-.5)));vec2 a=d-vec2(70.,-40.);anvil=max(anvil,cell.z*smoothstep(1.,.1,length(a/vec2(200.,140.))+.5*(fb(a/70.)-.5)));}}
    o0=vec4(k,T/${TOP}.,(b-20.)/160.,n);o1=vec4(anvil,rain,dark,1.);}`.replace('LEVEL',()=>`texLevel(c)`).replace('void main(){',()=>`// How high the noise has to be for a cloud, so that the clouds fill this share of the sky. Measured, and checked by sky2 in tests/
  float texLevel(float c){${LEVELS.map(([a,l],i)=>i?`if(c<=${a.toFixed(3)})return mix(${LEVELS[i-1][1].toFixed(4)},${l.toFixed(4)},(c-${LEVELS[i-1][0].toFixed(3)})/${(a-LEVELS[i-1][0]).toFixed(3)});`:'').join('')}return ${LEVELS[LEVELS.length-1][1].toFixed(4)};}
  void main(){`));

  const mu={chart:{value:chart.texture[0]},extra:{value:chart.texture[1]},lump:{value:lumps(64)},mid:cu.mid,off:cu.off,t:U.t,sun:U.sun,eye:{value:new V()},inv:{value:new THREE.Matrix4()},sunC:{value:new C()},skyC:{value:new C()},gndC:{value:new C()},low:SKY.low,top:SKY.top,far:{value:900},lo:{value:0},hi:{value:TOP},wet:{value:0},bolt:{value:new THREE.Vector4()},high:{value:0},wind:cu.wind,turn:cu.turn,cell:cu.cell,steps:{value:90},near:{value:new V(14,95,.12)}};
  const MARCH=pass(mu,`uniform sampler2D chart,extra;uniform sampler3D lump;uniform vec2 mid,off,wind,turn;uniform vec3 sun,eye,sunC,skyC,gndC,low,top;uniform mat4 inv;uniform float t,far,lo,hi,wet,high,steps;uniform vec3 near;uniform vec4 bolt,cell;
  vec4 C0;
  vec3 local(vec3 p){vec3 q=vec3(p.x-off.x,p.y-t*.5,p.z-off.y);if(cell.z>.01){vec2 d=p.xz-cell.xy;if(dot(d,d)<5200.){float c=cos(turn.x),s=sin(turn.x);q.xz=vec2(c*d.x-s*d.y,s*d.x+c*d.y);}}return q;}
  // How thick the cloud is at p, from 0 to 1. fine: carve the small lumps too
  float dens(vec3 p,float lod,bool fine){
    // Bend the chart a little on the way up, so the sides of a tower bulge instead of falling straight down
    vec2 uv=(p.xz-mid+(.35*smoothstep(60.,130.,p.y)+.65*smoothstep(130.,190.,p.y))*vec2(11.*sin(p.y*.075+p.z*.035)+5.*sin(p.y*.17+p.x*.05),11.*sin(p.y*.083+p.x*.03+2.)+5.*sin(p.y*.15+p.z*.06)))/${SPAN}.+.5;C0=textureLod(chart,uv,0.);float b=C0.z*160.+20.,T=C0.y*${TOP}.,d=0.,y=p.y-b;
    if(p.y>232.){float a=textureLod(extra,uv,0.).x;if(a>.01){float z=(p.y-(294.-60.*a))/(10.+64.*a);if(z>0.&&z<1.){vec3 q=vec3(p.x-off.x,p.y*1.6,p.z-off.y);float n=textureLod(lump,q/150.,lod).r;d=clamp(min(1.,a*2.2)*smoothstep(0.,.25,z)*smoothstep(1.,.72,z)-(1.-n)*.62,0.,1.)*1.5;}}}
    if(C0.x>.004&&y>0.&&y<T){float z=y/T,tall=smoothstep(110.,170.,T),s=min(1.,C0.x*1.7)*smoothstep(0.,min(.3,5./T),z)*(1.-smoothstep(mix(.45,.9,tall),1.,z));vec3 q=local(p);float n=smoothstep(.12,.74,textureLod(lump,q/112.,lod).r),k=s-(1.-n)*mix(.3,mix(.95,.66,tall),min(1.,z*2.2));
      if(fine&&k>0.&&k<.5)k-=(1.-textureLod(lump,q/43.,lod).g)*.42*(1.-2.*k);d=max(d,clamp(k*4.5,0.,1.));}
    return d;}
  float ph(float c,float g){return(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
  void main(){vec4 a=inv*vec4(v,1.,1.);vec3 r=normalize(a.xyz/a.w-eye);float y=abs(r.y)<1e-4?1e-4:r.y,t0=(lo-eye.y)/y,t1=(hi-eye.y)/y,tn=max(0.,min(t0,t1)),tf=min(max(t0,t1),1500.);
    vec3 L=vec3(0.);float T=1.,W=0.,D=0.;vec3 air=mix(low,top,smoothstep(-.02,.55,r.y));
    if(tf>tn&&max(t0,t1)>0.){float c=dot(r,sun),P=.78+.3*ph(c,.62)*.35+.12*ph(c,-.25),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),st=max(4.,tn*.014),x=tn+st*j;bool out1=true;
      for(float i=0.;i<steps;i++){if(x>tf||T<.015)break;vec3 p=eye+r*x;float lod=log2(max(1.,x/260.)),d=dens(p,lod,true);
        // At the edge of a cloud, step back and find where it starts, so its outline is crisp
        if(d>.003&&out1){out1=false;float u=x-st,w=x;for(int k=0;k<4;k++){float m=.5*(u+w);if(dens(eye+r*m,lod,true)>.003)w=m;else u=m;}x=max(tn,w)+.6;p=eye+r*x;d=dens(p,lod,true);}else if(d<=.003)out1=true;st=max(4.,x*.014);
        float b=C0.z*160.+20.,H=C0.y*${TOP}.;
        // Longer steps through the open air and rain under the clouds, or a low ray would run out before it reaches them
        if(d<=.003&&p.y<b-4.)st=max(st,r.y>0.?min(36.,(b-4.-p.y)/r.y*.25):min(36.,12.+x*.05));
        if(cell.z>.01&&p.y<60.&&distance(p.xz,cell.xy)<75.)st=min(st,7.);
        if(d>.003){d*=mix(near.z,1.,smoothstep(near.x,near.y,x));float s=0.,l=7.,q=0.;for(int k=0;k<5;k++){q+=l;s+=dens(p+sun*(q-l*.5),lod+1.,false)*l;l*=1.75;}
          s*=.06;
          float z=clamp((p.y-b)/max(H,20.),0.,1.),over=max(0.,b+H-p.y),lit=(exp(-s)*.62+exp(-s*.28)*.3+exp(-s*.07)*.13)*P;
          float am=mix(.5,1.,z)*mix(1.,.2,1.-exp(-over*.0085));vec3 e=sunC*lit+skyC*am+gndC*(1.-z)*exp(-(p.y-b)*.03);
          vec3 f=(p-bolt.xyz)/85.;e+=vec3(.75,.82,1.)*bolt.w*exp(-dot(f,f));
          float g=exp(-d*.13*st),m=T*(1.-g),h=1.-exp(-x*x/(far*far));L+=m*mix(e,air,h);W+=m;D+=m*x;T*=g;}
        // Rain under a cloud looks like gray streaks from far away
        else if(wet>.02&&p.y<b){float R=textureLod(extra,(p.xz-mid)/${SPAN}.+.5,0.).y;if(R>.02){vec2 u=p.xz-wind*(p.y*.35);float n=textureLod(lump,vec3(u.x/62.,p.y/900.-t*.03,u.y/62.),lod).r,g=exp(-R*n*n*.02*st*smoothstep(45.,130.,x)*smoothstep(b,b-14.,p.y)),m=T*(1.-g),h=1.-exp(-x*x/(far*far));L+=m*mix(skyC*.5+sunC*.05,air,h);W+=m;D+=m*x;T*=g;}else st*=1.7;}
        else if(d<=0.&&C0.x<.004)st*=1.7;
        x+=st;}}
    float A=1.-T;D=W>.001?D/W:3000.;
    // Thin, high ice clouds, combed out by the wind
    if(high>.01&&r.y>.03){vec2 u=(eye+r*(620./r.y)).xz-off*.5,w=vec2(dot(u,wind),dot(u,vec2(-wind.y,wind.x)));w.y+=60.*textureLod(lump,vec3(w/1900.,.3),0.).r;float n=textureLod(lump,vec3(w.x/2600.,w.y/520.,.7),0.).r,m=textureLod(lump,vec3(w.x/900.,w.y/130.,.2),0.).g,e=smoothstep(.62-.3*high,.95-.2*high,n+.3*(m-.5))*(.3+.6*m)*smoothstep(.03,.25,r.y)*min(1.,high*1.6)*T;L+=(sunC*.75+skyC*.45)*e;A+=e;if(W<.001)D=2900.;}
    A=min(A,1.);vec3 c=A>.0005?L/A:vec3(0.);c=min(c,vec3(1.));c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));o0=vec4(c*A,A);float z=clamp(D/3000.,0.,1.)*255.;o1=vec4(floor(z)/255.,fract(z),0.,1.);}`);

  // The picture is laid over the island at the clouds' own distance, so a tree or a peak in front of them stays sharp
  const lay=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{pic:{value:null},dep:{value:null},px:{value:new THREE.Vector2()},pj:{value:new THREE.Vector4()},inv:mu.inv,eye:mu.eye,fwd:{value:new V()}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'out vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`precision highp float;in vec2 v;out vec4 o;uniform sampler2D pic,dep;uniform vec2 px;uniform vec4 pj;uniform mat4 inv;uniform vec3 eye,fwd;
    void main(){vec2 u=v*.5+.5;vec4 c=(texture(pic,u+px*vec2(.5,.5))+texture(pic,u+px*vec2(-.5,.5))+texture(pic,u+px*vec2(.5,-.5))+texture(pic,u-px*.5))*.25;if(c.a<.004)discard;vec4 a=inv*vec4(v,1.,1.);vec2 d=texture(dep,u).rg;
    float z=max(pj.z*1.02,(d.r+d.g/255.)*3000.*dot(normalize(a.xyz/a.w-eye),fwd));gl_FragDepth=clamp(.5*(pj.x*-z+pj.y)/z+.5,0.,.999999);o=c;}`}));
  lay.frustumCulled=false;lay.renderOrder=2.5;lay.userData.air=1;lay.castShadow=lay.receiveShadow=false;scene.add(lay);

  /* Weather in, picture out */
  const buf=new THREE.Vector2(),dir=new V(1,0,0);let level=0,late=0,then=0,bad=0,good=0,rose=0,some=true;let show=true;const SIZE=[1,.6,.3];
  // back: 1 keeps clouds away from the camera, so they don't cover the words on the title screen
  // Clouds get blurrier before they make the island stutter. A phone saving power draws 30 times a second, and that isn't stuttering. now: the time in milliseconds
  // One long pause, such as a dataset loading, doesn't count for much. After 20 quick seconds they sharpen again, but only twice, so they don't flicker
  function pace(now){const d=now-then;then=now;if(d>1500||d<=0)return;late=mix(late,Math.min(d,60),.08);bad=late>37?bad+d:0;good=late<22?good+d:0;if(bad>2500&&level<SIZE.length-1){level++;bad=late=0}else if(good>2e4&&level&&rose<2){level--;rose++;good=0}}
  function draw(R,cam,{sun,hemi,dt,own=1}){if(!show){then=0;return}
    const [wx,wz]=sky.wind,v=Math.hypot(wx,wz);cu.off.value.x+=wx*.55*dt;cu.off.value.y+=wz*.55*dt;if(v>.5){const w=cu.wind.value,a=Math.atan2(w.y,w.x),d=Math.atan2(wz,wx)-a,b=a+Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*.6));w.set(Math.cos(b),Math.sin(b))}
    const cell2=SPAN/N;cu.mid.value.set(Math.round(cam.position.x/cell2)*cell2,Math.round(cam.position.z/cell2)*cell2);
    // part: 1 opens the sky for the aurora, which is far above every cloud. With no clouds at all there's nothing to draw
    const open=1-.85*sky.part;some=cell.on>.01||(own&&lands.some(l=>l.cover*open>.02||l.storm>.01))||sky.cover*open>.02||sky.high*open>.01;lay.visible=some;if(!some){then=0;return}
    let storm=0,wet=sky.cover>.5?sky.wet:0,lo=sky.base,hi=sky.base+130;lands.forEach((l,i)=>{const s=own?l.storm*open:0;cu.land.value[i].set(l.x,l.z,l.cover*open,l.wet*open);cu.more.value[i].set(l.base,s,own?1:0,0);if(own){storm=Math.max(storm,s);wet=Math.max(wet,l.wet,s);lo=Math.min(lo,l.base);hi=Math.max(hi,l.base+150)}});
    cu.sea.value.set(sky.cover*open,sky.wet*open,sky.base,0);cu.cell.value.set(cell.x,cell.z,cell.on,cell.wall);cu.turn.value.set(cell.turn,0);if(cell.on>.01){storm=1;wet=1;lo=30}
    if(storm>.01)hi=TOP;mu.lo.value=wet>.02?0:lo-18;mu.hi.value=Math.min(TOP,hi);mu.wet.value=wet;mu.high.value=sky.high*open;mu.far.value=sky.far*1.35;mu.near.value.set(mix(14,300,sky.back),mix(95,520,sky.back),.12*(1-sky.back));
    mu.sunC.value.copy(sun.color).lerp(WHITE,.55).multiplyScalar(sun.intensity/2.6*.92);const h=Math.min(hemi.intensity,1.6)/1.5;mu.skyC.value.copy(SKY.low.value).lerp(SKY.top.value,.25).lerp(COOL,.45).multiplyScalar(h*.7);mu.gndC.value.copy(hemi.groundColor).multiplyScalar(h*.12);
    let b=-1;if(sky.flash>.01){lands.forEach((l,i)=>{if(own&&l.storm>.2&&(b<0||l.storm>lands[b].storm))b=i});if(b>=0)mu.bolt.value.set(lands[b].x+25*Math.sin(sky.spot*9),190+60*Math.sin(sky.spot*5),lands[b].z+25*Math.cos(sky.spot*7),sky.flash*lands[b].storm*1.1)}if(b<0)mu.bolt.value.w=0;
    cam.updateMatrixWorld();mu.eye.value.copy(cam.position);mu.inv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();mu.steps.value=phone||level?76:100;
    R.getDrawingBufferSize(buf);const most=(phone?26e4:52e4)*SIZE[level],k=Math.min(.5,Math.sqrt(most/(buf.x*buf.y))),w=Math.max(8,Math.round(buf.x*k)),hh=Math.max(8,Math.round(buf.y*k));if(pic.width!==w||pic.height!==hh)pic.setSize(w,hh);
    const e=cam.projectionMatrix.elements,q=lay.material.uniforms;q.pic.value=pic.texture[0];q.dep.value=pic.texture[1];q.px.value.set(1/w,1/hh);q.pj.value.set(e[10],e[14],cam.near,0);cam.getWorldDirection(q.fwd.value);
    const was=R.getRenderTarget();quad.material=CHART;R.setRenderTarget(chart);R.render(flat,eye);quad.material=MARCH;R.setRenderTarget(pic);R.render(flat,eye);R.setRenderTarget(was);pace(performance.now())}
  const WHITE=new C('#fff'),COOL=new C('#c3d0dc');
  return{lands,cell,sky,draw,baseOf,chart,downwind:cu.wind.value,get level(){return level},set level(v){level=v},get visible(){return show},set visible(v){show=v;lay.visible=v&&some}}
}
// Cover, and how high the noise has to be to give it
const LEVELS=[[0,.85],[.05,.729],[.15,.662],[.25,.619],[.4,.564],[.6,.494],[.75,.439],[.9,.36],[1,.28]];
