// The big globe: the live Earth, and any dataset from TerraViz, with a kiosk to choose one and a screen that says what it is.
// The Worker (src/worker.mjs) answers /tv/. Where it doesn't, the globe stays on the live Earth.
MODS.push(G=>{
  const {S,P,$,esc,globe}=G,ball0=globe.ball,phone=matchMedia('(pointer:coarse)').matches,DEG=Math.PI/180;
  const CLOUDS='https://s3.dualstack.us-east-1.amazonaws.com/metadata.sosexplorer.gov/clouds_4096.jpg',HLSJS='https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.js';
  const raw=t=>{t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t},pic=(s,f)=>raw(new THREE.TextureLoader().load(s,f)),blank=raw(new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1));blank.needsUpdate=true;
  const u={...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),day:{value:pic(DAY)},night:{value:pic(NIGHT)},cloud:{value:blank},hasCloud:{value:0},glow:{value:1.25},sun:{value:new V(1,0,0)},live:{value:1},data:{value:blank},has:{value:0},lut:{value:blank},code:{value:0},box:{value:new THREE.Vector4(-180,-90,180,90)},flip:{value:0}};
  // Day, night, city lights and clouds are mixed the way TerraViz mixes them
  const paint={uniforms:u,fog:true,vertexShader:`varying vec2 vU;varying vec3 vO,vN,vE;
#include <fog_pars_vertex>
void main(){vU=uv;vO=normalize(position);vN=normalMatrix*normal;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vE=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform sampler2D day,night,cloud,data,lut;uniform float glow,hasCloud,live,has,code,flip;uniform vec3 sun;uniform vec4 box;varying vec2 vU;varying vec3 vO,vN,vE;
#include <fog_pars_fragment>
void main(){vec3 c=texture2D(day,vU).rgb;float n=live*(1.-smoothstep(-.2,.05,dot(normalize(vO),sun)));
c=c*mix(1.12,.07,n)+texture2D(night,vU).rgb*n*glow;
float k=dot(texture2D(cloud,vU).rgb,vec3(.2126,.7152,.0722)),a=pow(k,1.8)*.72*hasCloud*live;c=mix(c,vec3(1.-n*.93),mix(a,min(a*1.3,1.),n));
if(has>.5){vec2 ll=vec2(vU.x*360.-180.,vU.y*180.-90.),q=vec2(mod(ll.x-box.x,360.)/(box.z-box.x),(ll.y-box.y)/(box.w-box.y));if(flip>.5)q.y=1.-q.y;
if(q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.){vec2 e=vec2(360./(box.z-box.x),180./(box.w-box.y));
#if __VERSION__ >= 300
vec4 d=textureGrad(data,q,dFdx(vU)*e,dFdy(vU)*e);
#else
vec4 d=texture2D(data,q);
#endif
if(code>.5)d=texture2D(lut,vec2(d.r*255./256.+.5/256.,.5));c=mix(c,d.rgb,d.a);}}

#ifndef INSIDE
c*=.8+.2*clamp(dot(normalize(vN),normalize(vE))*1.6,0.,1.);
#endif
gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`};ball0.material=new THREE.ShaderMaterial(paint);ball0.castShadow=false;

  /* Inside the big sphere: the same picture, from the same textures, so a video is only loaded and decoded once.
     Seen from within, a globe's map runs backward. Turning the shell inside out front to back (scale z by -1) puts east back on the right,
     and puts whatever faces the kiosk outside straight ahead of you here. Copying the small globe's rotation then keeps the two together */
  const dome=globe.dome,shell=new THREE.Group();shell.position.copy(dome.position);shell.scale.z=-1;globe.g.add(shell);
  const inner=mesh(ball(12.4,96),new THREE.ShaderMaterial({...paint,fog:false,side:THREE.BackSide,defines:{INSIDE:1}}),0,0,0,shell);inner.castShadow=inner.receiveShadow=false;shell.visible=false;
  const deck=new THREE.Group();deck.position.set(SOS.x,BALL.deck,SOS.z);deck.visible=false;S.add(deck);
  {const glass=(o,c)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false}),flat=(g,m,y)=>{const e=mesh(g,m,0,y,0,deck);e.rotation.x=-Math.PI/2;e.castShadow=e.receiveShadow=false;return e};
    const f=flat(new THREE.CircleGeometry(BALL.w,64),glass(.2,'#bfe9f5'),0);f.material.side=THREE.DoubleSide;
    for(const q of [2.6,5.2])flat(new THREE.RingGeometry(q-.03,q+.03,64),glass(.45,'#ffffff'),.01).material.side=THREE.DoubleSide;
    const rim=flat(new THREE.TorusGeometry(BALL.w,.09,8,96),new THREE.MeshBasicMaterial({color:'#dff6ff',fog:false}),0);rim.renderOrder=1}
  globe.in=globe.eye=0;globe.shell=shell;
  const mid=new V(SOS.x,BALL.y,SOS.z),off=new V(),back=new V();
  globe.holds=p=>Math.hypot(p.x-SOS.x,p.y+1-BALL.y,p.z-SOS.z)<20;// whether somebody is in here
  // The camera stays inside with you: near the wall it comes closer instead of going through, and you're not drawn if it gets too close.
  // Looking up tips the view instead of sinking the camera through the platform
  globe.view=(f,want,yaw,pitch)=>{const p=Math.max(pitch,.14),D=want.distanceTo(f),x=Math.sin(yaw),z=Math.cos(yaw),R=18.9;back.set(x*Math.cos(p),Math.sin(p),z*Math.cos(p));off.copy(f).sub(mid);if(off.length()>R)off.setLength(R);
    const b=off.dot(back),t=Math.min(D,Math.sqrt(Math.max(0,b*b+R*R-off.lengthSq()))-b);want.copy(mid).add(off).addScaledVector(back,t);G.me.g.visible=G.cam.position.distanceTo(f)>2.4;
    f.set(want.x-x*Math.cos(pitch)*D,want.y-Math.sin(pitch)*D,want.z-z*Math.cos(pitch)*D)};
  const rise=()=>G.fade(()=>{if(G.mode!=='walk'||G.tour||G.room)return;G.drop();P.x=SOS.x+3.4;P.z=SOS.z;P.y=BALL.deck;P.fly=P.air=P.v=P.vy=0;P.h=-Math.PI/2;G.yaw=Math.PI/2;G.pitch=.1;G.jump();G.say(phone?'Drag to look all around you':'Drag to look all around you. Press F to fly',5)}),fall=()=>G.go(G.LOG.find(l=>l.id==='globe'));
  const way=()=>globe.in?['Back to the ground',fall]:['Go inside the globe',rise];
  const lit=o=>o.layers.enable(1);let crisp=0,tuck=0,atUp=0;
  function inside(){
    const r=G.mode==='walk'&&!G.room&&!G.tour&&!G.camera?Math.hypot(P.x-SOS.x,P.y+1-BALL.y,P.z-SOS.z):99,now=r<(globe.in?20.2:19.8)?1:0;
    if(now!==globe.in){globe.in=now;shell.visible=deck.visible=!!now;dome.material.colorWrite=dome.material.depthWrite=!now;document.body.classList.toggle('inball',!!now);tuck=1;refresh();if(!now)G.pitch=Math.max(G.pitch,-.35);
      if(now&&!phone&&!crisp){crisp=1;sharp(4096)}}
    if(now){shell.children[0].rotation.copy(ball0.rotation);
      if(!P.fly&&P.y<BALL.deck-.6||!P.fly&&Math.hypot(P.x-SOS.x,P.z-SOS.z)>=BALL.w){P.fly=1;G.say('Land on the glass platform, or fly out through the wall',4)}
      const a=P.x-UP.x,b=P.z-UP.z,q=Math.hypot(a,b);if(q<1.1&&q>.01&&P.y>BALL.deck-2&&P.y<BALL.deck+2){P.x=UP.x+a/q*1.1;P.z=UP.z+b/q*1.1}}
    // With the camera in here nothing outside can be seen, so the camera only draws what's on layer 1, and the shadows wait.
    // The lights are on it too, because a different number of lights would rebuild every material
    const eye=now&&G.cam.position.distanceTo(mid)<19.6?1:0;if(eye!==globe.eye){globe.eye=eye;G.cam.far=eye?60:7000;G.cam.updateProjectionMatrix();G.R.shadowMap.autoUpdate=!eye;G.cam.layers.set(eye);if(eye){S.traverse(o=>o.isLight&&o.layers.enable(1));for(const o of [shell,deck,G.me.g])o.traverse(lit)}}
    if(eye&&G.people)G.people.traverse(lit);
    // The picture is the point in here, so the card stays folded until you step up to the kiosk
    const by=now&&!P.fly&&Math.hypot(P.x-UP.x,P.z-UP.z)<2.4?1:0;if(by!==atUp){atUp=by;tuck=by?2:1}
    if(tuck&&G.cardId==='globe'){G.fold(tuck===2||!now?0:1);tuck=0}}

  /* Which way the globe faces. It stands north up, still, with the Americas toward the kiosk, until somebody turns it */
  // A place far north or south tips it, but only enough to bring the place within 35 degrees of the middle as seen from the ground, which is 18 south of level
  const HOME=-95;let spin=0,lonTo=HOME,tilt=0;const face=(lon,lat=0)=>{lonTo=lon;tilt=clamp(0,lat-17,lat+53)*DEG;spin=0},pole=lat=>{lonTo=-90;tilt=lat*DEG+.32;spin=0},free=()=>{spin=1;lonTo=null;tilt=0},hold=()=>{spin=0;lonTo=null},moved=()=>spin||lonTo!==HOME||tilt!==0;ball0.rotation.set(0,-Math.PI/2-HOME*DEG,0);
  const sunAt=d=>{const n=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5;return[23.44*Math.sin(TAU/365.25*(n-80)),(12-(d.getUTCHours()+d.getUTCMinutes()/60))*15]};
  const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  globe.turn=dt=>{const e=1-Math.exp(-dt*2.2);ball0.rotation.x+=(tilt-ball0.rotation.x)*e;if(spin)ball0.rotation.y+=dt*.12;else if(lonTo!==null)ball0.rotation.y+=angle(ball0.rotation.y,-Math.PI/2-lonTo*DEG)*e};
  // Sharper maps than the ones in art.js, once somebody is close enough to see them
  const sized=[0,0],sharp=(w=2048)=>{const B='https://terraviz.zyra-project.org/assets/basemaps/earth_';pic(B+'diffuse_'+w+'.jpg',t=>{if(w<sized[0])return t.dispose();sized[0]=w;u.day.value.dispose();u.day.value=t});pic(B+'lights_'+w+'.jpg',t=>{if(w<sized[1])return t.dispose();sized[1]=w;u.night.value.dispose();u.night.value=t;u.glow.value=1.5})};let sharpened=0;
  // A new cloud picture comes out every ten minutes
  let cloudAt=null,cloudNext=3;async function clouds(){cloudNext=G.T+600;try{const r=await fetch(CLOUDS,{cache:'no-cache'});if(!r.ok)return;const m=Date.parse(r.headers.get('Last-Modified'));if(cloudAt&&m===+cloudAt)return;const w=phone?2048:4096,b=await createImageBitmap(await r.blob(),{resizeWidth:w,resizeHeight:w/2,imageOrientation:'flipY'}),t=raw(new THREE.Texture(b));t.flipY=false;t.needsUpdate=true;if(u.cloud.value!==blank)u.cloud.value.dispose();u.cloud.value=t;u.hasCloud.value=1;cloudAt=m?new Date(m):null;refresh()}catch{}}

  /* Loading a dataset */
  let cur=null,busy='',err='',turn=0,want=1,vid=null,hls=null,dirty=1,legend=null,shown='',busyId='',rev=0,far=null;const refresh=()=>{dirty=1;if(G.cardId==='globe')G.cardId=''};
  function clear(){turn++;if(hls){hls.destroy();hls=null}if(vid){vid.pause();vid.removeAttribute('src');vid.load();vid=null}if(u.data.value!==blank)u.data.value.dispose();u.data.value=blank;u.has.value=0;u.live.value=1;cur=null;busy=busyId='';legend=null}
  function earth(){clear();err='';face(HOME);refresh()}
  const script=s=>new Promise((ok,no)=>{if(window.Hls)return ok();const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(Error('The video player did not load'));document.head.append(e)});
  const plain=s=>{const t=document.createElement('template');t.innerHTML=String(s).replace(/<(br|\/p|\/li|\/div|\/h\d)\b[^>]*>/gi,'\n\n');return t.content.textContent.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/(\*\*|__)(.+?)\1/g,'$2').split(/\n\s*\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean)};
  // Datasets that carry measurements come as shades of gray, and this strip of color says what each shade means
  function strip(s){const o=new Uint8Array(1024),p=s.stops,lo=s.dataMinLuma||0;let j=0;for(let i=0;i<256;i++){const t=i<=lo?0:(i-lo)/(255-lo);while(j<p.length-2&&p[j+1].t<t)j++;const a=p[j],b=p[j+1]||a,f=b.t>a.t?clamp((t-a.t)/(b.t-a.t)):0;for(let c=0;c<4;c++)o[i*4+c]=Math.round(a.rgba[c]+(b.rgba[c]-a.rgba[c])*f);if(i<lo||i/255<(s.transparentRange||0))o[i*4+3]=0}const t=raw(new THREE.DataTexture(o,256,1));t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;return t}
  async function load(id,title){
    clear();if(!spin)face(HOME);err='';const me=turn;busy=title;busyId=id;if(far&&far.id!==id)far=null;want=1;refresh();const mine=()=>me===turn;
    const fail=m=>{if(!mine())return;G.adopt(share);earth();err=m;G.say(m,6);refresh()};
    const ready=(tex,d)=>{if(!mine())return;busy=busyId='';cur=d;u.data.value=tex;u.code.value=d.scale?1:0;if(d.scale){if(u.lut.value!==blank)u.lut.value.dispose();u.lut.value=strip(d.scale)}const b=d.box;b?u.box.value.set(b.w,b.s,b.e,b.n):u.box.value.set(-180,-90,180,90);u.flip.value=d.flip?1:0;u.has.value=1;if(globe.in)tuck=1;u.live.value=0;if(b&&b.e-b.w<200)face((b.w+b.e)/2);
      if(far&&far.id===id){far.turn();keep();if(far.who)G.say(far.who+' loaded '+(d.title.length>60?d.title.slice(0,57)+'…':d.title),6)}else rev++;
      if(d.legend){const i=new Image;i.onload=()=>{if(mine()){legend=i;dirty=1}};i.src='/tv/legend/'+d.id}refresh();
      const log=()=>{if(cur!==d||G.got().has('globe'))return;if(G.cardId!=='globe')return G.after(3,log);G.WIN.globe[0]='The globe is yours';G.found('globe','NOAA built Science On a Sphere so anyone could stand in front of the whole planet and watch it change. You can load another dataset whenever you like.')};G.after(9,log)};
    try{
      const r=await fetch('/tv/d/'+id),d=await r.json();if(!mine())return;if(!r.ok)return fail(d.error||'That dataset did not load');d.para=plain(d.text);
      if(d.kind==='image'){const t=await new Promise((ok,no)=>new THREE.TextureLoader().load(`/tv/img/${id}?w=${phone?2048:4096}`,ok,0,no));return mine()?ready(raw(t),d):t.dispose()}
      const v=vid=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';let on=0;
      v.addEventListener('loadeddata',()=>{if(on++||!mine())return;const t=raw(new THREE.VideoTexture(v));t.generateMipmaps=false;ready(t,d)});for(const e of ['play','pause'])v.addEventListener(e,()=>mine()&&cur&&refresh());v.addEventListener('error',()=>mine()&&fail('That video did not load. The live Earth is back'));
      const cap=phone?1440:2160;
      if(d.kind==='hls'){const fit=d.sizes.filter(s=>s[0]<=cap).pop()||d.sizes[0];await script(HLSJS).catch(()=>{});if(!mine())return;
        if(window.Hls&&Hls.isSupported()){hls=new Hls({maxBufferLength:20,backBufferLength:10});hls.on(Hls.Events.ERROR,(e,x)=>{if(x.fatal)fail('That video did not load. The live Earth is back')});hls.loadSource(fit[1]);hls.attachMedia(v)}else v.src=fit[1]}
      else v.src=`/tv/mp4/${id}?w=${cap}`;
      v.play().catch(()=>{});setTimeout(()=>{if(mine()&&!cur)fail('That one is taking too long. The live Earth is back')},40000)
    }catch{fail('TerraViz did not answer. The live Earth is back')}
  }
  /* What everyone shares: the dataset, whether it plays and from when, and which way the globe faces */
  function keep(){if(!far||!vid||!(vid.duration>0))return;const t=(far.pos+(far.play?(performance.now()-far.at)/1000:0))%vid.duration;if(Math.abs(vid.currentTime-t)>1.5)vid.currentTime=t;want=far.play;if(want)vid.play().catch(()=>{});else vid.pause()}
  const mine={load:(id,t)=>{far=null;return load(id,t)},earth(){far=null;earth()}};// chosen here, not by someone else
  const share=(G.shares??={}).globe={near:()=>Math.hypot(P.x-SOS.x,P.z-SOS.z)<125&&!G.room&&(G.mode==='walk'),
    get:()=>busyId&&far&&far.id===busyId?null:[cur?cur.id:busyId,vid?want:1,cur&&vid?+vid.currentTime.toFixed(1):0,lonTo===null?-999:+lonTo.toFixed(1),+tilt.toFixed(2),spin,+(ball0.rotation.y%TAU).toFixed(2)],
    key:s=>[s[0],s[1],s[3],s[4],s[5],rev].join(),
    set([id,play,pos,lon,tl,sp,rot],at,who){const had=cur?cur.id:busyId;far={id,play,pos,at,who,turn(){spin=sp;lonTo=lon===-999?null:lon;tilt=tl;if(lonTo===null)ball0.rotation.y=rot+(sp?.12*(performance.now()-at)/1000:0)}};
      if(id!==had){if(id)load(id,(all&&all.find(d=>d.id===id)||{t:'a dataset'}).t);else{earth();if(who)G.say(who+' brought back the live Earth',5)}}if(!busyId){far.turn();keep();refresh()}}};
  /* What time it is on the globe */
  const fmt=(d,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...o}).format(d);
  // With iso, the same moment for Orbit, as 2005-08-28 or 2005-08-28T12:00Z. Nothing when the globe shows only a month, a year or a range
  function when(iso=0){
    if(!cur)return'';const a=new Date(cur.start),b=new Date(cur.end),day={year:'numeric',month:'short',day:'numeric'},to=(s,k)=>iso?k?t.toISOString().slice(0,k)+(k>10?'Z':''):'':s;let t=a;if(isNaN(a))return'';if(isNaN(b)||b<=a)return vid?'':to(fmt(a,day),10);
    if(!vid||!(vid.duration>0)||cur.movie)return to(fmt(a,{year:'numeric',month:'short'})+' to '+fmt(b,{year:'numeric',month:'short'}));
    const rate=(b-a)/864e5/vid.duration;t=new Date(+a+clamp(vid.currentTime/vid.duration)*(b-a));// days that pass each second
    if(rate>300)return to(fmt(t,{year:'numeric'}));if(rate>12)return to(fmt(t,{year:'numeric',month:'long'}));if(/T\d/.test(cur.period)&&rate<4){t.setUTCMinutes(0);return to(fmt(t,{...day,hour:'numeric'})+' UTC',16)}return to(fmt(t,day),10)}
  const credit=d=>d.credit||d.org||'NOAA Science On a Sphere catalog';
  const span=s=>{const k=/^kg/.test(s.units||''),m=!k?1:s.vmax*1e6>=1?1e6:1e9,un=(s.units||'').replace(/^kg/,m===1e6?'mg':m===1e9?'µg':'kg').replace(/ m-(\d)/,(_,n)=>'/m'+(n==='2'?'²':'³')),f=x=>+(x*m).toPrecision(3)+'';return[f(s.vmin),f(s.vmax)+(un?' '+un:'')]};
  const bar=(k,s,x,y,w,h)=>{const g=k.createLinearGradient(x,0,x+w,0),n=s.stops.length;s.stops.forEach((p,i)=>{if(n<40||i%8===0||i===n-1)g.addColorStop(clamp(p.t),`rgba(${p.rgba.slice(0,3)},${Math.max(.15,p.rgba[3]/255)})`)});k.fillStyle=g;k.fillRect(x,y,w,h)};

  /* The kiosk and the screen */
  const g=new THREE.Group();S.add(g);const fix=new THREE.Group();g.add(fix);
  const UP={x:SOS.x-4.4,z:SOS.z+3.2},KI={x:-19.3,z:7.2},SC={x:-20.2,z:-6.6},ky=height(KI.x,KI.z),desk=new THREE.Group();desk.position.set(KI.x,Math.max(ky,G.floor(KI.x,KI.z)),KI.z);desk.rotation.y=1.95;fix.add(desk);
  mesh(cyl(.55,.7,.18,24),'#0b3a4a',0,.09,0,desk);mesh(cyl(.2,.28,1.03,14),'#f4f6f5',0,.615,-.12,desk);const top=new THREE.Group();top.position.set(0,1.32,0);top.rotation.x=-.75;desk.add(top);mesh(box(.5,.5,.3),'#0b3a4a',0,0,-.16,top);// it leans back, on top of its post, so it faces whoever walks up
  mesh(box(1.7,1.12,.14),'#0b3a4a',0,0,0,top);
  const cv=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return[e.getContext('2d'),t]};
  const [kk,kt]=cv(512,320),[k,st]=cv(1024,1024);const kp=mesh(new THREE.PlaneGeometry(1.5,.94),'#fff',0,0,.08,top);kp.material=new THREE.MeshBasicMaterial({map:kt});kp.castShadow=false;
  const sg=new THREE.Group();sg.position.set(SC.x,G.floor(SC.x,SC.z),SC.z);sg.rotation.y=.75;sg.scale.setScalar(.64);fix.add(sg);for(const x of [-2.6,2.6])mesh(cyl(.16,.2,1.6,12),'#f4f6f5',x,.8,0,sg);mesh(box(7,.22,1.3),'#0b3a4a',0,.11,0,sg);mesh(box(6.9,6.9,.3),'#0b3a4a',0,4.9,0,sg);
  const sp=mesh(new THREE.PlaneGeometry(6.5,6.5),'#fff',0,4.9,.16,sg);sp.material=new THREE.MeshBasicMaterial({map:st});sp.castShadow=false;// The platform inside the big sphere has its own kiosk and screen, showing the same thing
  {const a=desk.clone(),b=sg.clone();a.position.set(UP.x-SOS.x,0,UP.z-SOS.z);b.position.set(-3.6,0,-4.4);b.rotation.y=.95;b.scale.setScalar(.34);deck.add(a,b);deck.traverse(o=>o.castShadow=false)}
  fuse(fix,[kp,sp]);
  const F=(k,s,w=600)=>k.font=`${w} ${s}px Overpass,system-ui,sans-serif`;
  function lines(k,t,x,y,w,lh,max){const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(k.measureText(n).width>w&&l){o.push(l);l=q}else l=n}o.push(l);if(o.length>max){o.length=max;o[max-1]=o[max-1].replace(/[\s,.;:]*\S*$/,'')+'…'}o.forEach((s,i)=>k.fillText(s,x,y+i*lh));return y+o.length*lh}
  function draw(){
    k.fillStyle='#0a2530';k.fillRect(0,0,1024,1024);k.fillStyle='#7fe0ff';F(k,34);k.fillText(cur?'On the globe':busy?'Loading':'On the globe, live',56,84);k.fillStyle='#fff';F(k,66,800);
    if(!cur){let y=lines(k,busy||'The Earth, right now',56,170,912,72,3);if(!busy){const d=new Date();k.fillStyle='#ffd34d';F(k,48);k.fillText(fmt(d,{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})+' UTC',56,y+10);k.fillStyle='#e6f2f5';F(k,38,400);y=lines(k,'It is night where the globe is dark, and the lights are cities.'+(u.hasCloud.value?' The clouds come from a recent satellite picture.':''),56,y+90,912,52,6);k.fillStyle='#fff';F(k,38);lines(k,'Load a dataset at the kiosk to see oceans, storms, smoke and more.',56,y+50,912,52,3);k.fillStyle='#a9c8d1';F(k,28,400);k.fillText('Earth and clouds: NASA and NOAA, by way of TerraViz',56,976)}return}
    let y=lines(k,cur.title,56,166,912,70,3);const w=when();shown=w;if(w){k.fillStyle='#ffd34d';F(k,50);k.fillText(w,56,y+14);y+=70}if(cur.notice){k.fillStyle='#ffb199';F(k,32);y=lines(k,cur.notice,56,y+14,912,42,3)+8}
    let foot=950;if(cur.scale){const [a,b]=span(cur.scale);bar(k,cur.scale,56,840,912,34);k.fillStyle='#fff';F(k,30);k.fillText(a,56,912);k.textAlign='right';k.fillText(b,968,912);k.textAlign='left';foot=820}
    else if(legend){const r=Math.min(912/legend.width,190/legend.height),h=legend.height*r;k.fillStyle='#fff';k.fillRect(48,916-h,legend.width*r+16,h+16);k.drawImage(legend,56,924-h,legend.width*r,h);foot=890-h}
    k.fillStyle='#e6f2f5';F(k,34,400);const room=Math.floor((foot-y-40)/46);if(room>0)lines(k,cur.para.join(' ')||'TerraViz has no description for this one yet.',56,y+34,912,46,room);k.fillStyle='#a9c8d1';F(k,28,400);lines(k,'Credit: '+credit(cur),56,984,912,30,1)}
  function drawKiosk(){kk.fillStyle='#0d5b73';kk.fillRect(0,0,512,320);kk.fillStyle='#fff';F(kk,50,800);kk.fillText('Load a dataset',40,90);F(kk,30,400);lines(kk,cur?cur.title:'Now showing the live Earth',40,150,432,38,3);kk.fillStyle='#ff6a3d';kk.beginPath();kk.roundRect(40,240,230,54,12);kk.fill();kk.fillStyle='#210b02';F(kk,28);kk.fillText('Touch to pick',62,276);kt.needsUpdate=true}

  /* The list, and the page about one dataset */
  const el=document.createElement('section');el.id='tv';el.hidden=true;el.setAttribute('aria-label','Datasets for the globe');document.getElementById('play').append(el);let all=null,tag='',seek='',opener=null;
  const shut=()=>{if(el.hidden)return;el.hidden=true;document.body.classList.remove('tvon');$('view').focus({preventScroll:true})};
  const TAGS=[['','All'],['Real-Time','Near real time'],['Air','Air'],['Water','Water'],['Snow and Ice','Snow and ice'],['Land','Land'],['People','People'],['Space','Space'],['Movies','Movies']];
  function rows(){const q=seek.toLowerCase().split(/\s+/).filter(Boolean),r=all.filter(d=>(!tag||d.c.includes(tag)||tag==='Real-Time'&&/real-time|forecast/i.test(d.t))&&q.every(w=>(d.t+' '+d.k+' '+d.c).toLowerCase().includes(w)));$('tvn').textContent=r.length===1?'1 dataset':r.length+' datasets';
    $('tvl').innerHTML=r.map(d=>`<li><button data-id="${esc(d.id)}">${d.th?`<img loading="lazy" alt="" src="/tv/thumb/${esc(d.id)}">`:'<i></i>'}<span>${esc(d.t)}<small>${d.v?d.c.includes('Movies')?'Movie with sound':'Moves through time':'Still picture'}</small></span></button></li>`).join('')||'<li><p>Nothing matches. Try a shorter word.</p></li>'}
  async function pick(){
    el.hidden=false;document.body.classList.add('tvon');el.innerHTML=`<header><h2 tabindex="-1">Load a dataset</h2><button id="tvx">Close</button></header><p>From TerraViz, which carries NOAA's Science On a Sphere collection.</p><input id="tvs" type="search" placeholder="Search, such as hurricane" aria-label="Search datasets" value="${esc(seek)}"><div id="tvt">${TAGS.map(([v,n])=>`<button data-tag="${v}" aria-pressed="${v===tag}">${n}</button>`).join('')}</div><small id="tvn" role="status">Asking TerraViz…</small><ul id="tvl"></ul>`;el.querySelector('h2').focus({preventScroll:true});
    $('tvs').oninput=e=>{seek=e.target.value;all&&rows()};
    try{if(!all){const r=await fetch('/tv/list');if(!r.ok)throw 0;all=(await r.json()).sort((a,b)=>b.w-a.w||a.t.localeCompare(b.t))}if($('tvl'))rows()}catch{if($('tvn'))$('tvn').textContent='TerraViz did not answer, so there is nothing to load just now. The live Earth still works.'}}
  function about(){const d=cur;if(!d)return;el.hidden=false;document.body.classList.add('tvon');
    el.innerHTML=`<header><h2 tabindex="-1">${esc(d.title)}</h2><button id="tvx">Close</button></header>${d.notice?`<p class="tvw">${esc(d.notice)}</p>`:''}${d.scale?'<canvas id="tvb" width="600" height="74" role="img" aria-label="Color scale from '+esc(span(d.scale).join(' to '))+'"></canvas>':d.legend?`<img class="tvleg" alt="Legend for ${esc(d.title)}" src="/tv/legend/${esc(d.id)}">`:''}
<div class="tvc">${vid?'<button data-do="back">Back 10 s</button><button data-do="on">Forward 10 s</button>':''}<button data-do="spin">${spin?'Hold it still':'Let it spin'}</button><button data-do="north">North Pole</button><button data-do="south">South Pole</button><button data-do="home">North up</button></div>
${d.para.map(p=>`<p>${esc(p)}</p>`).join('')||'<p>TerraViz has no description for this one yet.</p>'}<p><small>Credit: ${esc(credit(d))}${d.license?'. License: '+esc(d.license):''}${d.terms?'. '+esc(d.terms):''}</small></p><p><a href="${esc(d.page)}" target="_blank" rel="noopener">Open it in TerraViz</a></p>`;
    el.scrollTop=0;el.querySelector('h2').focus({preventScroll:true});const b=$('tvb');if(b){const k=b.getContext('2d'),[x,y]=span(d.scale);k.fillStyle='#0b3a4a';k.fillRect(0,0,600,36);bar(k,d.scale,0,0,600,36);k.fillStyle='#10303b';F(k,24);k.fillText(x,2,66);k.textAlign='right';k.fillText(y,598,66)}}
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='tvx')return shut();if('tag'in b.dataset){tag=b.dataset.tag;for(const x of $('tvt').children)x.setAttribute('aria-pressed',x===b);if(all)rows();return}if(b.dataset.id){const d=all.find(x=>x.id===b.dataset.id);shut();mine.load(d.id,d.t);return}
    const o=b.dataset.do;if(o==='back'||o==='on'){if(vid&&vid.duration){const n=vid.duration;vid.currentTime=((vid.currentTime+(o==='on'?10:-10))%n+n)%n;rev++}}else if(o==='north')pole(90);else if(o==='south')pole(-90);else if(o==='spin'){spin?hold():free()}else if(o==='home')face(HOME);
    const s=el.querySelector('[data-do=spin]');if(s)s.textContent=spin?'Hold it still':'Let it spin'};
  el.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};// arrows scroll the list, not the visitor
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!el.hidden){e.stopImmediatePropagation();shut()}},true);document.addEventListener('visibilitychange',()=>{if(vid&&document.hidden)vid.pause()});

  G.LOG.find(l=>l.id==='globe').t='See the Earth right now, then load a dataset';
  G.SPOT.globe={get n(){return cur?cur.title:'Science sphere'},get p(){return cur?cur.notice||(vid?'':'A still picture of the whole planet.'):busy?`Loading ${busy}…`:err||'This is the Earth right now. It is night where the globe is dark'+(u.hasCloud.value?', and the clouds are from a recent satellite picture.':'.')},
    html:()=>cur?`<p id="tvd">${esc(when())}</p>`:'',wire(){const p=$('card').querySelectorAll('p');p.forEach(e=>{if(!e.textContent&&e.id!=='tvd')e.remove()});const d=$('tvd');if(d)d.hidden=!d.textContent},
    a:()=>cur?[...vid?[[vid.paused?'Play':'Pause',()=>{want=vid.paused?1:0;want?vid.play().catch(()=>{}):vid.pause()}]]:[],...vid&&cur.movie?[[vid.muted?'Sound on':'Sound off',()=>{vid.muted=!vid.muted;refresh()}]]:[],['About it',about,1],['Load another',pick,1],['Live Earth',mine.earth],way()]
      :busy?[['Stop loading',mine.earth],way()]:[['Load a dataset',pick,1],['Turn to the night side',()=>{face(sunAt(new Date())[1]+180);refresh();G.after(2.6,()=>{if(!cur){G.WIN.globe[0]='City lights';G.found('globe')}})}],moved()?['Turn it back',()=>{face(HOME);refresh()}]:['Let it spin',()=>{free();refresh()}],way()]};
  G.WIN.globe[1]='The night side is a map of people: coasts, rivers and highways drawn in light. This is where it is night on Earth at this moment.';
  G.globe.tv={...mine,pick,about,pole,hold,play(on){if(!vid)return;want=on;on?vid.play().catch(()=>{}):vid.pause();refresh()},get cur(){return cur},get vid(){return vid},get busy(){return busy},when,face,free,get err(){return err}};

  let tick2=0;return{solid:[[SOS.x,SOS.z,4.4,4.4,15.6],[KI.x,KI.z,.8,.8,2],[SC.x,SC.z,1.7,1.7,5.5]],stop:shut,spots:()=>globe.in?[{id:'globe',r:1,d:0,air:1}]:[],
    tick(dt,T){inside();const d=Math.hypot(P.x-SOS.x,P.z-SOS.z),near=d<130&&!G.room;g.visible=d<260;if(T>cloudNext&&d<200)clouds();if(!sharpened&&T>2&&d<200){sharpened=1;sharp()}
      if(vid&&cur){if(near&&want&&vid.paused&&!document.hidden&&vid.readyState>1&&!vid.busy){vid.busy=1;const v=vid;v.play().catch(()=>{want=0;G.adopt(share)}).finally(()=>v.busy=0)}else if(!near&&!vid.paused)vid.pause();if(cur.movie)vid.volume=clamp(1.15-d/90)}
      if((tick2-=dt)>0)return;tick2=.4;const [a,b]=sunAt(new Date());u.sun.value.set(Math.cos(a*DEG)*Math.cos(b*DEG),Math.sin(a*DEG),-Math.cos(a*DEG)*Math.sin(b*DEG));
      if(el.hidden===false&&(G.mode!=='walk'||G.tour))shut();const w=when(),e=$('tvd');if(e&&e.textContent!==w){e.textContent=w;e.hidden=!w}
      if(g.visible&&(dirty||d<75&&(cur?w!==shown:Math.floor(Date.now()/6e4)!==shown))){shown=cur?w:Math.floor(Date.now()/6e4);draw();if(cur)shown=w;st.needsUpdate=true;if(dirty)drawKiosk();dirty=0}}};
});
