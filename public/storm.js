// The hurricane, far offshore. It only exists while you are flying toward it.
const HC={x:2300,z:350};
function makeHurricane(scene){
  const g=new THREE.Group();g.position.set(HC.x,0,HC.z);g.visible=false;scene.add(g);
  const noise=`float h3(vec3 p){return fract(sin(dot(p,vec3(12.7,78.2,37.4)))*4375.5);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
  float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.29+n3(p*4.3)*.16;}
  vec3 spin(vec3 p,float a){return vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));}`;
  const uni={t:U.t,fogC:U.fogC,fogR:U.fogR,sun:U.sun,lit:{value:1}};
  // Eyewall: a leaning ring of cloud, wider at the top like a stadium
  const prof=[[256,-90],[252,50],[258,120],[284,190],[336,255],[410,315],[500,362],[590,385],[690,372],[660,320],[560,250],[460,170],[405,80],[395,-90]].map(p=>new THREE.Vector2(...p));
  const pts=new THREE.SplineCurve(prof).getPoints(56);
  const wall=new THREE.Mesh(new THREE.LatheGeometry(pts,150),new THREE.ShaderMaterial({uniforms:uni,side:THREE.DoubleSide,
    vertexShader:`uniform float t;varying vec3 p0,w,nn;${noise}
    void main(){p0=position;float k=fb(spin(position,t*.05)*.013);vec3 q=position+normal*(k-.5)*52.;nn=normalize(normal);vec4 m=modelMatrix*vec4(q,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
    fragmentShader:`uniform float t,lit;uniform vec3 fogC,sun;uniform vec2 fogR;varying vec3 p0,w,nn;${noise}
    void main(){vec3 q=spin(p0,t*.05+p0.y*.0009);float a=fb(q*vec3(.02,.03,.02)),b=fb(q*vec3(.02,.03,.02)+sun*.55);
    float s=clamp(.55+(a-b)*2.6+a*.35-.1,0.,1.);s*=mix(.5,1.,smoothstep(0.,260.,p0.y));vec3 c=mix(vec3(.30,.36,.41),vec3(1.,.985,.95),s)*lit;
    c=mix(c,fogC,smoothstep(fogR.x,fogR.y,length(cameraPosition-w)));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));wall.frustumCulled=false;g.add(wall);
  // High cloud spreading out over the bands
  const top=new THREE.Mesh(new THREE.RingGeometry(585,1700,120,14),new THREE.ShaderMaterial({uniforms:uni,side:THREE.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 p0,w;void main(){p0=vec3(position.x,0.,position.y);vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
    fragmentShader:`uniform float t,lit;uniform vec3 fogC;uniform vec2 fogR;varying vec3 p0,w;${noise}
    void main(){float r=length(p0.xz),k=fb(spin(p0,t*.02+log(r)*2.2)*vec3(.007));float a=smoothstep(1700.,800.,r)*smoothstep(.25,.6,k+.35*smoothstep(1300.,600.,r));
    vec3 c=mix(vec3(.5,.56,.6),vec3(.93,.95,.96),k)*lit;c=mix(c,fogC,smoothstep(fogR.x,fogR.y,length(cameraPosition-w)));gl_FragColor=vec4(c,a*.92);
    #include <colorspace_fragment>
    }`}));top.rotation.x=-Math.PI/2;top.position.y=378;top.frustumCulled=false;g.add(top);
  // Rainbands spiral inward, counterclockwise, as they do north of the equator. Soft cards that face the camera.
  const pos=[],par=[];for(let a=0;a<5;a++)for(let i=0;i<54;i++){const th=a*TAU/5+i*.07,r=1500*Math.exp(-i*.0215);for(let k=0;k<3;k++){const q=r+(rnd()-.5)*120,h=th+(rnd()-.5)*.09;pos.push(Math.cos(h)*q,25+rnd()*rnd()*300,-Math.sin(h)*q);par.push(60+rnd()*75,rnd()*40,.55+rnd()*.45)}}
  const bg=new THREE.InstancedBufferGeometry(),q0=new THREE.PlaneGeometry(2,2);bg.index=q0.index;bg.setAttribute('position',q0.attributes.position);bg.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(pos),3));bg.setAttribute('k',new THREE.InstancedBufferAttribute(new Float32Array(par),3));bg.instanceCount=pos.length/3;
  const bands=new THREE.Mesh(bg,new THREE.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 o,k;varying vec2 v;varying vec3 kk;varying float d,y;void main(){v=position.xy;kk=k;vec4 m=viewMatrix*modelMatrix*vec4(o,1.);d=-m.z;y=o.y+v.y*k.x*.6;m.xy+=position.xy*vec2(k.x,k.x*.66);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform float t,lit;uniform vec3 fogC;uniform vec2 fogR;varying vec2 v;varying vec3 kk;varying float d,y;${noise}
    void main(){float r=length(v);if(r>1.)discard;float n=fb(vec3(v*2.3,kk.y+t*.03)),a=smoothstep(.08,.5,(1.-r)*1.15+(n-.5)*1.1-.1);
    a*=kk.z*.85*smoothstep(12.,95.,d);if(a<.01)discard;vec3 c=mix(vec3(.42,.49,.54),vec3(.95,.96,.96),clamp(.5+v.y*.4+(n-.5)*1.3+y*.0008,0.,1.))*lit;c=mix(c,fogC,smoothstep(fogR.x,fogR.y,d));gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }`}));bands.frustumCulled=false;bands.renderOrder=2;g.add(bands);
  // Dropsonde and its parachute
  const s=new THREE.Group();s.visible=false;scene.add(s);const tube=mesh(cyl(.32,.32,2,14),'#f4f6f5',0,0,0,s);mesh(cyl(.33,.33,.4,14),'#ff6a3d',0,-.8,0,s);const ch=mesh(new THREE.SphereGeometry(1.5,16,8,0,TAU,0,Math.PI/2),lam('#ff7a2b',{side:THREE.DoubleSide}),0,3.6,0,s);ch.scale.y=.8;for(let i=0;i<4;i++){const a=i*TAU/4,c=mesh(cyl(.02,.02,3,4),'#ffffff',Math.cos(a)*.7,2.3,Math.sin(a)*.7,s);c.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45)}
  return{g,wall,sonde:s,lit:uni.lit,tick(dt){bands.rotation.y+=dt*.022},
    // How much of each kind of air is at distance r from the center
    air(r,a,t){const eye=sst(300,250,r),wall=sst(560,430,r)*(1-eye),band=sst(1500,900,r)*(1-eye)*(.62+.38*Math.sin(a*5+r*.012+t*.1));return{eye,wall,band}},
    wind(r,peak){return r<250?4+10*(r/250):r<340?mix(14,peak,sst(250,340,r)):peak*Math.pow(340/r,.62)}};
}
