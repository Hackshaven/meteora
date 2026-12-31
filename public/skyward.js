// The areas that look up: space weather, the volcano's air, and a satellite.
const DAYTEX=()=>{const t=new THREE.TextureLoader().load(DAY);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const EARTH=DAYTEX();
const NOISE=`float h3(vec3 p){return fract(sin(dot(p,vec3(12.7,78.2,37.4)))*4375.5);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.29+n3(p*4.3)*.16;}`;
const SUNP={x:-20,z:-108};
MODS.push(G=>{
  const S=G.S,g=new THREE.Group();g.position.set(SUNP.x,8,SUNP.z);S.add(g);
  mesh(cyl(14,14.4,.3,48),'#e4e6e0',0,.02,0,g).castShadow=false;
  // The observatory: a white dome, open at the slit
  const b=new THREE.Group();b.position.set(0,0,-8.6);g.add(b);mesh(cyl(5,5.2,3.6,28),'#f6f3ea',0,1.8,0,b);mesh(cyl(5.3,5.3,.4,28),'#0b3a4a',0,3.7,0,b);mesh(new THREE.SphereGeometry(5,28,14,.35,TAU-.7,0,Math.PI/2),lam('#ffffff',{side:THREE.DoubleSide}),0,3.8,0,b);const tel=mesh(cyl(.7,.8,6,16),'#24404a',2.6,6.6,0,b);tel.rotation.z=-.9;mesh(box(1.6,2.4,.2),'#24404a',0,1.2,5.05,b);
  // A model of the trip from Sun to Earth
  const su={f:{value:0},t:U.t},sunM=mesh(ball(2.3,36),new THREE.ShaderMaterial({uniforms:su,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,f;varying vec3 p;${NOISE}
    void main(){vec3 q=normalize(p);float a=t*.12;q=vec3(q.x*cos(a)-q.z*sin(a),q.y,q.x*sin(a)+q.z*cos(a));float n=fb(q*5.+t*.05);vec3 c=mix(vec3(.95,.33,.03),vec3(1.,.86,.35),smoothstep(.3,.7,n));float s=smoothstep(.19,.13,min(length(q-normalize(vec3(.8,.3,.5))),length(q-normalize(vec3(-.6,-.25,.75)))));c=mix(c,vec3(.25,.06,.01),s);c+=f*vec3(1.,.95,.8);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}),-10,3.6,1,g);sunM.castShadow=false;mesh(cyl(.35,.6,1.6,14),'#0b3a4a',-10,.8,1,g);
  const ear=mesh(ball(.75,28),new THREE.MeshLambertMaterial({map:EARTH,emissive:'#ffffff',emissiveMap:EARTH,emissiveIntensity:.8}),10,3.6,1,g);mesh(cyl(.25,.5,2.6,14),'#0b3a4a',10,1.3,1,g);const rail=mesh(cyl(.05,.05,17,6),'#8fa3a8',.4,3.6,1,g);rail.rotation.z=Math.PI/2;
  for(let i=1;i<8;i++)mesh(ball(.12,8),'#ffffff',-7.7+i*2.1,3.6,1,g).castShadow=false;
  const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},flash=mesh(new THREE.RingGeometry(.6,1.5,40),new THREE.MeshBasicMaterial({color:'#fff3b0',side:THREE.DoubleSide,...add}),0,3.6,1,g);flash.rotation.y=Math.PI/2;
  const parts=new THREE.InstancedMesh(ball(.1,6),new THREE.MeshBasicMaterial({color:'#7fe0ff'}),60),po=new THREE.Object3D();parts.position.set(0,3.6,1);parts.frustumCulled=false;g.add(parts);
  const cme=mesh(new THREE.SphereGeometry(1,30,18,Math.PI*.75,Math.PI*.5,Math.PI*.25,Math.PI*.5),new THREE.MeshBasicMaterial({color:'#ff8a3d',side:THREE.DoubleSide,opacity:.6,...add}),0,3.6,1,g);for(const o of [flash,parts,cme]){o.visible=false;o.castShadow=o.receiveShadow=false}
  mesh(box(3.4,1,1),'#24404a',0,.7,8.2,g);const scr=mesh(box(3,.9,.08),new THREE.MeshBasicMaterial({color:'#ffb347'}),0,1.35,8,g);scr.rotation.x=.5;
  // Aurora over Ice Bay
  const au={t:U.t,k:{value:0}},aur=new THREE.Group();aur.visible=false;S.add(aur);
  for(let c=0;c<4;c++){const N=130,pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){const u=i/N,x=mix(-420,120,u),z=-250-c*45+34*Math.sin(u*7+c*1.7)+16*Math.sin(u*17+c);pos.push(x,48+c*8,z,x+9,140+c*14,z-14);uv.push(u*9+c*3.1,0,u*9+c*3.1,1);if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);
    const m=new THREE.Mesh(q,new THREE.ShaderMaterial({uniforms:au,side:THREE.DoubleSide,...add,vertexShader:`uniform float t;varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=6.*sin(uv.x*2.+t*.5);p.x+=5.*sin(uv.x*1.3-t*.3);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float t,k;varying vec2 v;${NOISE}
      void main(){float r=n3(vec3(v.x*9.,t*.35,0.))*.6+n3(vec3(v.x*26.,t*.6,3.))*.4,w=smoothstep(.25,.75,n3(vec3(v.x*.9-t*.06,t*.05,7.)));float a=smoothstep(0.,.07,v.y)*pow(1.-v.y,1.5)*(.3+1.15*r*r)*(.25+w);
      vec3 c=mix(vec3(.18,1.,.5),vec3(.55,.25,1.),smoothstep(.3,.85,v.y));c=mix(c,vec3(1.,.35,.65),smoothstep(.09,0.,v.y)*.5);gl_FragColor=vec4(c*a*k*1.25,a*k);
      #include <colorspace_fragment>
      }`}));m.frustumCulled=false;aur.add(m)}
  let w=null,night=0,nightT=0,mine=0;const WHO={astro:'Astronauts',air:'Airlines on polar routes',grid:'Power grid operators'};
  G.LOG.push({id:'sun',n:'Space weather',t:'Warn the world before a solar storm hits',x:-20,z:-96.5,r:9,look:0,sx:-20,sz:-116,sy:22});
  G.SPOT.sun={get p(){return night?'The storm has arrived, and the aurora is out over Ice Bay.':'The Sun is quiet for now. When it erupts, trouble travels to Earth at three different speeds, and people need to hear from you first.'},a:()=>night?[['Bring back the day',()=>{night=mine=0;G.camera=null;G.near=null}]]:[['Start your shift',start]]};
  G.WIN.sun=['Everyone got the call','Light beat you here, as it always does. The particles took under an hour and the cloud of solar gas took about two days, so you had time. That cloud is what lights this aurora over Ice Bay. It lasts a couple of minutes, so look up.','https://www.swpc.noaa.gov','See the space weather now'];
  G.shares.night={near:()=>true,get:()=>[night],key:s=>s[0],set([n],at,who){const age=(performance.now()-at)/1000;if(n&&age>145)n=0;if(n===night)return;night=n;nightT=age;if(who&&!G.space)G.say(n?who+' finished a space weather shift. The aurora is out over Ice Bay':who+' brought back the day',6)}};
  // Tonight's real aurora, from the data story. It is only in this visitor's sky, so it isn't shared
  let real=0,realT=0;G.sky=k=>{if(G.ts()||G.mode!=='walk'){G.say(G.ts()?'Get to high ground first':'Finish this ride first',4);return 0}G.stop();realT=T0+100;G.fade(()=>{G.drop();real=k;Object.assign(G.P,{x:-157,z:-84,y:5.9,h:Math.PI,fly:0,air:0});G.yaw=.12;G.pitch=-.12;G.jump();G.night=1;G.near=null;G.card()});return 1};let T0=0;
  const clock=()=>{const t=w.t;if(t<1.5)return'8 minutes';if(t<14)return Math.round(mix(8,40,(t-1.5)/12.5))+' minutes';const h=mix(.7,42,((t-14)/16)**1.6);return h<2?h.toFixed(1)+' hours':Math.round(h)+' hours'};
  function start(){G.busy=1;w={t:0,call:null,ct:0,done:{},p:0};G.yaw=0;G.pitch=.26;G.jump();draw()}
  function draw(){const left=Object.keys(WHO).filter(k=>!w.done[k]&&k!==w.call);
    G.card(`<h2>Solar flare!</h2><p>${w.t<14?'Its light took 8 minutes to get here, so nobody can be warned about the flash. Fast particles come next, then a slow cloud of solar gas. Call people in the right order.':'The particles are here. The cloud is still on its way.'}</p><p><b id="clk"></b></p>`,'',left.map(k=>[WHO[k],()=>{if(!w||w.call)return;w.call=k;w.ct=3.2;draw()},1]));G.cardId='shift';
    if(w.call)G.$('card').querySelectorAll('.acts button').forEach(q=>q.disabled=true)}
  function finish(){const d=w.done,ok=d.astro&&d.air&&d.grid;G.busy=0;night=mine=1;nightT=0;w=null;G.fade(()=>{Object.assign(G.P,{x:-157,z:-84,y:5.9,h:Math.PI});G.yaw=.12;G.pitch=.02;G.jump();G.camera=(c,l)=>{c.position.set(-148,15,-80);l.set(-156,54,-190)};G.night=1;G.near={id:'sky'};
    if(ok)G.found('sun');else{const r=[['astro','Astronauts','moved to a shielded part of the station','were caught outside their shelter'],['air','Airlines','rerouted away from the pole','lost radio over the pole'],['grid','Grid operators','were ready for the surge','were surprised by currents in their lines']];
      G.card('<h2>The storm is here</h2><p>'+r.map(([k,n,a,b])=>`<b>${n}</b> ${d[k]?a:b}.`).join(' ')+'</p><p>The fastest trouble needs the first call.</p>','found',[['Try again',()=>{night=0;G.camera=null;G.fade(()=>{G.P.x=-20;G.P.z=-95;start()})}],['Watch the sky',()=>{G.near=null;G.card()}]]);G.cardId='found'}})}
  return{sign:null,spots:()=>[],solid:[[-20,-116.6,5.4,5.4],[-30,-107,1,1],[-10,-107,.8,.8],[-20,-99.8,1.9,.7]],stop(){if(mine&&G.camera)G.camera=null;mine=0;if(w){w=null;G.busy=0;G.card()}},
    tick(dt,T){g.visible=Math.hypot(G.P.x-SUNP.x,G.P.z-SUNP.z)<420;if(mine&&G.camera&&!w&&G.mode==='walk'&&G.cardId!=='found'&&G.near===null){G.camera=null;mine=0;G.jump()}su.f.value*=Math.exp(-dt*1.1);ear.rotation.y+=dt*.2;
      if(w){const slow=w.call||Object.keys(w.done).length<3?1:2.4;w.t+=dt*slow;if(!w.f){w.f=1;su.f.value=2.2}
        if(w.call&&(w.ct-=dt)<=0){w.done[w.call]=1;G.say(WHO[w.call]+' warned',2.5);w.call=null;if(Object.keys(w.done).length<3)draw();else G.card('<h2>All calls made</h2><p>Now you wait for the cloud.</p><p><b id="clk"></b></p>'),G.cardId='shift'}
        if(!w.p&&w.t>14){w.p=1;const d=w.done;G.say(d.astro&&d.air?'Particles arriving. Everyone up high is ready':'Particles arriving. Someone up high was not warned',4);const a=d.astro,b=d.air;w.late={astro:!a,air:!b};if(Object.keys(d).length<3&&!w.call)draw()}
        const c=document.getElementById('clk');if(c)c.textContent=(w.call?`Calling ${WHO[w.call].toLowerCase()}. `:'')+'Since the flare: '+clock();
        flash.visible=w.t<1.6;flash.position.x=mix(-7.5,9.5,w.t/1.6);parts.visible=w.t>2&&w.t<20;for(let i=0;i<60;i++){const k=(w.t-2)/12-(i%12)*.03;po.position.set(mix(-7.6,9.3,clamp(k)),Math.sin(i*5.1)*(.3+k*.5),Math.cos(i*3.3)*(.3+k*.5));po.scale.setScalar(k>0&&k<1?1:.001);po.updateMatrix();parts.setMatrixAt(i,po.matrix)}parts.instanceMatrix.needsUpdate=true;
        const k=clamp((w.t-3)/27);cme.visible=w.t>3;cme.position.x=mix(-9.6,3.6,k);cme.scale.setScalar(mix(2.4,6,k));cme.rotation.y=Math.PI;cme.material.opacity=.55*(1-k*.4);
        if(w.t>=30){for(const q in w.late||{})if(w.late[q])w.done[q]=0;finish()}}
      else flash.visible=parts.visible=cme.visible=false;
      if(night&&(nightT+=G.dw)>150){night=0;const n=G.shares.night;G.adopt(n);if(n.last)n.last.s=[0];G.say('The storm has passed. Good morning',4)}
      T0=T;if(real&&T>realT){real=0;if(!night)G.say('Back to daylight',3)}G.night+=((night||real?1:0)-G.night)*(1-Math.exp(-dt*(G.calm?4:1.1)));au.k.value=G.night*(night||!real?1:real);aur.visible=G.night>.02&&G.mode!=='sub'&&!G.room}};
});

// Mauna Loa. The readings are in co2.js
MODS.push(G=>{
  const S=G.S,g=new THREE.Group(),T0={x:-193,z:68};g.position.set(T0.x,30,T0.z);S.add(g);
  mesh(box(5,2.4,3),'#f6f3ea',-1,1.2,-2.4,g);mesh(box(5.4,.25,3.4),'#1d5fa8',-1,2.5,-2.4,g);const d=mesh(ball(1.1,18),'#ffffff',-2.2,3.1,-2.4,g);const m=mesh(cyl(.12,.2,11,8),'#c9ced0',3,5.5,-2.6,g);for(let i=1;i<6;i++)mesh(box(1,.08,.08),'#c9ced0',3,i*2,-2.6,g);const inl=mesh(new THREE.ConeGeometry(.4,.6,10,1,true),lam('#d9532c',{side:THREE.DoubleSide}),3,11.2,-2.6,g);for(const a of [-4,4])for(const b of [-4,4])mesh(cyl(.07,.07,1.1,6),'#f6f3ea',a,.55,b,g);
  const base={x:-205,z:25.5},s=new THREE.Group();s.position.set(base.x,height(base.x,base.z),base.z);S.add(s);mesh(cyl(.1,.12,2.2,7),'#7a4a28',0,1.1,0,s);mesh(box(2.6,1,.12),'#1d5fa8',0,2.3,0,s);for(const q of [-1,1]){const t=mesh(new THREE.CircleGeometry(.42,3,Math.PI/2),'#ffffff',0,2.22,q*.075,s);t.scale.x=1.9;if(q<0)t.rotation.y=Math.PI}
  const END=2026,MON=['January','February','March','April','May','June','July','August','September','October','November','December'];let yr=1959,one=0,saw=0,seen=0;
  G.LOG.push({id:'loa',n:'Mauna Loa station',t:'Climb the volcano and read the air',x:base.x+4,z:base.z-4,r:7,look:Math.PI,sx:-207,sz:68,sy:50});
  G.SPOT.loa={p:'The real station sits on Mauna Loa in Hawaii, 11,141 feet up, clear of local pollution and plants. Ours is up on the rim.',a:()=>[['Ride up to the rim',()=>G.fade(()=>{G.P.x=T0.x+1;G.P.z=T0.z+2.4;G.P.y=30;G.P.h=Math.PI;G.yaw=.5;G.pitch=.2;G.jump();G.near=null;G.card()})]]};
  // A year's readings, with its highest and lowest months
  const year=y=>{const v=MON.map((_,m)=>mlo(y,m)).filter(q=>q),hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v));return{v,hi,lo}};
  const F='600 22px Overpass,system-ui,sans-serif',line=(k,p,c,w)=>{k.strokeStyle=c;k.lineWidth=w;k.lineJoin=k.lineCap='round';k.beginPath();p.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.stroke()},dot=(k,x,y)=>{k.fillStyle='#fff';k.beginPath();k.arc(x,y,9,0,7);k.fill()};
  function every(k,W,H){const X=y=>58+(y-1959)/68*(W-80),Y=v=>H-40-(v-272)/166*(H-56);k.fillStyle='#cfe6ec';for(const v of [300,350,400]){line(k,[[58,Y(v)],[W-20,Y(v)]],'#ffffff30',2);k.fillText(v,10,Y(v)+7)}
    k.setLineDash([8,8]);line(k,[[58,Y(280)],[W-20,Y(280)]],'#7fe0ff',2);k.setLineDash([]);k.fillStyle='#7fe0ff';k.fillText('280 before the Industrial Revolution',W-396,Y(280)-9);k.fillStyle='#cfe6ec';for(const y of [1960,1980,2000,2020])k.fillText(y,X(y)-24,H-10);
    const p=[];for(let y=1959;y<=yr;y++)year(y).v.forEach((v,m)=>p.push([X(y+(m+.5)/12),Y(v)]));line(k,p,'#ff8a5c',3.5);dot(k,...p[p.length-1])}
  function single(k,W,H){const {v,hi,lo}=year(yr),c=(v[hi]+v[lo])/2,X=m=>84+m/11*(W-124),Y=q=>H/2-6-(q-c)*(H-120)/9;k.fillStyle='#7ed95726';k.fillRect(X(4),8,X(8)-X(4),H-48);k.fillStyle='#a9e88f';k.textAlign='center';k.fillText('Northern plants growing',X(6),34);k.textAlign='left';
    for(let q=Math.ceil(c-5);q<=c+5;q++)if(q%2===0&&Y(q)>44&&Y(q)<H-44){line(k,[[70,Y(q)],[W-20,Y(q)]],'#ffffff30',2);k.fillStyle='#cfe6ec';k.fillText(q,18,Y(q)+7)}
    k.fillStyle='#cfe6ec';k.textAlign='center';MON.forEach((n,m)=>k.fillText(n[0],X(m),H-10));k.textAlign='left';line(k,v.map((q,m)=>[X(m),Y(q)]),'#ff8a5c',6);dot(k,X(hi),Y(v[hi]));dot(k,X(lo),Y(v[lo]))}
  const paint=()=>{const c=document.getElementById('kee');if(!c)return;const k=c.getContext('2d'),W=720,H=300,{v,hi,lo}=year(yr);k.clearRect(0,0,W,H);k.font=F;(one?single:every)(k,W,H);c.setAttribute('aria-label',one?`Carbon dioxide month by month in ${yr}. It peaks in ${MON[hi]}, falls while northern plants grow, and is lowest in ${MON[lo]}`:'Carbon dioxide at Mauna Loa every month since 1959. It rises and falls each year while climbing from 316 parts per million to 429');
    document.getElementById('ppm').textContent=one?`${yr}: ${v[hi].toFixed(1)} in ${MON[hi]}, down to ${v[lo].toFixed(1)} in ${MON[lo]}`:yr>=END?`${MON[v.length-1]} ${yr}: ${v[v.length-1].toFixed(1)} parts per million`:`${yr}: ${CO2[yr-1959].toFixed(1)} parts per million on average`;
    document.querySelectorAll('.kv button').forEach((b,i)=>b.setAttribute('aria-pressed',i===one))};
  const check=()=>{if(seen||yr<END)return;if(!saw)return G.say('Now choose One year to see why the line wiggles',5);seen=1;G.after(one?4:1,()=>{if(G.cardId==='loatop')G.found('loa');else seen=0})};
  G.SPOT.loatop={n:'Air at the rim',p:'This tube draws in clean air and measures its carbon dioxide. The line wiggles because northern plants take carbon dioxide in as they grow, then give it back in fall and winter. Drag to replay the record.',html:()=>`<div class="kv" role="group" aria-label="View"><button>Every year</button><button>One year</button></div><canvas id="kee" width="720" height="300" role="img"></canvas><label for="yr"><span id="ppm"></span><input id="yr" type="range" min="1959" max="${END}" step="1" value="${yr}" aria-label="Year"></label>`,wire(){paint();const i=document.getElementById('yr');i.oninput=()=>{yr=+i.value;paint()};i.onchange=check;document.querySelectorAll('.kv button').forEach((b,n)=>b.onclick=()=>{one=n;if(n)saw=1;paint();check()})},a:()=>[['Ride back down',()=>G.fade(()=>{G.P.x=base.x+4;G.P.z=base.z-4;G.P.y=0;G.yaw=Math.PI;G.jump();G.near=null;seen=0;G.card()})]]};
  G.WIN.loa=['The planet breathes, and the curve climbs','Each year the line peaks around May, falls while northern plants grow, and bottoms out around September. Burning coal, oil and gas lifts the whole wave higher. The air now holds half again as much carbon dioxide as before the Industrial Revolution, and it traps heat. Scripps began this record in 1958, and NOAA has measured alongside since 1974.','https://gml.noaa.gov/ccgg/trends/','See today\'s reading'];
  return{solid:[[T0.x-1,T0.z-2.4,2.7,1.7]],spots:()=>[{id:'loatop',r:6,d:Math.hypot(G.P.x-T0.x,G.P.z-T0.z)}],tick(){g.visible=s.visible=Math.hypot(G.P.x-T0.x,G.P.z-T0.z)<420}};
});

// Satellite launch, then the view from 22,236 miles up
const PAD39={x:-30,z:186};
MODS.push(G=>{
  const S=G.S,g=new THREE.Group();g.position.set(PAD39.x,7,PAD39.z);S.add(g);mesh(cyl(9,9.6,.6,32),'#a9aca8',0,.3,0,g);mesh(cyl(3.4,3.4,.7,24),'#565b5f',0,.4,0,g);
  for(let i=0;i<8;i++){mesh(box(2.2,.25,2.2),'#c0503a',-6.4,2+i*2.7,0,g);for(const a of [-1,1])for(const b of [-1,1])mesh(box(.2,2.7,.2),'#c0503a',-6.4+a,2+i*2.7-1.3,b,g)}mesh(box(4,.3,.8),'#c0503a',-3.6,17,0,g);fuse(g);
  const r=new THREE.Group();S.add(r);const W='#f4f6f5',core=new THREE.Group(),bo=[];r.add(core);mesh(cyl(1.15,1.15,14,20),W,0,8,0,core);mesh(cyl(1.16,1.16,2.2,20),'#0b3a4a',0,11.4,0,core);mesh(cyl(1.45,1.15,1,20),W,0,15.5,0,core);const fair=[];for(const s of [0,1]){const f=mesh(new THREE.CylinderGeometry(1.45,1.45,3,14,1,true,s*Math.PI,Math.PI),lam(W,{side:THREE.DoubleSide}),0,17.5,0,r),n=mesh(new THREE.SphereGeometry(1.45,14,8,s*Math.PI-Math.PI/2+Math.PI/2*0,Math.PI,0,Math.PI/2),lam(W,{side:THREE.DoubleSide}),0,1.5,0,f);n.scale.y=1.7;n.rotation.y=Math.PI/2;fair.push(f)}
  for(const s of [-1.75,1.75]){const b=mesh(cyl(.6,.6,9,14),W,s,5.2,0,r);mesh(new THREE.ConeGeometry(.6,1.5,14),'#d9532c',0,5.2,0,b);bo.push(b)}mesh(cyl(.5,.9,1.1,14),'#33383b',0,.6,0,core);
  const sat=new THREE.Group();sat.position.set(0,17.4,0);r.add(sat);mesh(box(1,1.6,1),'#d9a63c',0,0,0,sat);const pan=mesh(box(.08,1.5,.9),'#1d3f86',.7,0,0,sat);
  const fl=mesh(new THREE.ConeGeometry(1,7,16,1,true),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.9}),0,-3.2,0,r);fl.rotation.x=Math.PI;fl.visible=false;fl.castShadow=false;
  const sm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),lam('#f3f3f0',{emissive:'#8c9296',emissiveIntensity:.5}),70),so=new THREE.Object3D(),puff=[];sm.frustumCulled=false;sm.visible=false;S.add(sm);
  const home=()=>{r.position.set(PAD39.x,7.6,PAD39.z);r.rotation.set(0,0,0);r.visible=true;fl.visible=sm.visible=false;puff.length=0;bo.forEach((b,i)=>{b.position.set(i?1.75:-1.75,5.2,0);b.rotation.set(0,0,0)});core.position.y=0;fair.forEach(f=>{f.position.set(0,17.5,0);f.rotation.set(0,0,0);f.visible=true})};home();
  // The planet from orbit
  const E=new THREE.Group(),RE=300,EY=4600;E.position.set(0,EY,0);E.visible=false;S.add(E);const at=(la,lo,k=1)=>{la*=Math.PI/180;lo*=Math.PI/180;const x=Math.cos(la)*Math.cos(lo),z=-Math.cos(la)*Math.sin(lo),a=-Math.PI/12;return new V(x*Math.cos(a)+z*Math.sin(a),Math.sin(la),-x*Math.sin(a)+z*Math.cos(a)).multiplyScalar(RE*k)};
  let made=0;const TG=[{id:'h',la:24,lo:-63,n:'A hurricane in the Atlantic. You can follow it from here all day and all night',s:46},{id:'f',la:39.5,lo:-120,n:'Wildfire smoke. The hot spot under it shows firefighters where the flames are',s:34},{id:'l',la:35,lo:-96,n:'Lightning. This satellite maps the flashes inside a storm as they happen',s:30}];
  const kind={h:0,f:1,l:2};function build(){made=1;const e=mesh(ball(RE,72),new THREE.MeshLambertMaterial({map:EARTH,emissive:'#ffffff',emissiveMap:EARTH,emissiveIntensity:.45,fog:false}),0,0,0,E);e.rotation.y=-Math.PI/12;e.castShadow=e.receiveShadow=false;
    // Clouds are baked once into a picture, which is far lighter than drawing noise on every frame
    const cw=640,ch=320,cc=document.createElement('canvas');cc.width=cw;cc.height=ch;const ck=cc.getContext('2d'),ci=ck.createImageData(cw,ch),hs=(x,y,z)=>{const v=Math.sin(x*12.7+y*78.2+z*37.4)*4375.5;return v-Math.floor(v)},vn=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let f=x-a,g=y-b,h=z-c;f*=f*(3-2*f);g*=g*(3-2*g);h*=h*(3-2*h);return mix(mix(mix(hs(a,b,c),hs(a+1,b,c),f),mix(hs(a,b+1,c),hs(a+1,b+1,c),f),g),mix(mix(hs(a,b,c+1),hs(a+1,b,c+1),f),mix(hs(a,b+1,c+1),hs(a+1,b+1,c+1),f),g),h)},vf=(x,y,z)=>vn(x,y,z)*.55+vn(x*2.1,y*2.1,z*2.1)*.29+vn(x*4.3,y*4.3,z*4.3)*.16;
    for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const u=x/cw*TAU,v=y/ch*Math.PI,a=Math.cos(u)*Math.sin(v)*3.4+9,b=Math.cos(v)*6.5+9,c=Math.sin(u)*Math.sin(v)*3.4+9,w=vf(a*1.7,b*1.7,c*1.7)*1.4,k=vf(a+w,b+w,c+w),q=(y*cw+x)*4;ci.data[q]=ci.data[q+1]=ci.data[q+2]=255;ci.data[q+3]=205*sst(.56,.8,k)}ck.putImageData(ci,0,0);const ct=new THREE.CanvasTexture(cc);ct.wrapS=THREE.RepeatWrapping;
    const cl=mesh(ball(RE*1.006,64),new THREE.ShaderMaterial({uniforms:{t:U.t,m:{value:ct}},transparent:true,depthWrite:false,vertexShader:`varying vec2 v;varying vec3 n;void main(){v=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t;uniform sampler2D m;varying vec2 v;varying vec3 n;void main(){float a=texture2D(m,v+vec2(t*.0006,0.)).a,r=pow(1.-max(n.z,0.),3.);gl_FragColor=vec4(mix(vec3(1.),vec3(.45,.75,1.),r),max(a,r*.6));
      #include <colorspace_fragment>
      }`}),0,0,0,E);cl.castShadow=cl.receiveShadow=false;cl.renderOrder=3;
    for(const q of TG){const m=mesh(new THREE.PlaneGeometry(q.s*2,q.s*2),new THREE.ShaderMaterial({uniforms:{t:U.t,on:q.on={value:0}},transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,on;varying vec2 v;${NOISE}
      void main(){float r=length(v),a=0.;vec3 c=vec3(1.);
      #if K==0
      float th=atan(v.y,v.x)+log(r+.02)*2.6-t*.12;float arm=.5+.5*sin(th*3.);a=smoothstep(1.,.35,r)*mix(arm*n3(vec3(v*9.,1.))*1.7,1.,smoothstep(.55,.2,r))*smoothstep(.045,.085,r);c=vec3(mix(.86,1.,n3(vec3(v*14.,2.))));
      #elif K==1
      vec2 q=v-vec2(-.55,-.1);float d=q.x;float w=.05+d*.36;a=smoothstep(w,0.,abs(q.y-.12*sin(d*4.+t*.1)))*smoothstep(0.,.04,d)*smoothstep(1.5,.5,d)*(.45+.7*fb(vec3(v*6.-vec2(t*.1,0.),1.)));c=vec3(.72,.62,.5);float f=smoothstep(.055,.02,length(q));c=mix(c,vec3(1.,.35,.05),f);a=max(a,f*(.75+.25*sin(t*7.)));
      #else
      a=smoothstep(.95,.3,r+.5*(fb(vec3(v*3.5,4.))-.5))*.95;c=vec3(.93);vec2 k=floor(v*4.+2.);float s=step(.93,h3(vec3(k,floor(t*3.))));c=mix(c,vec3(1.,.9,.35),s*.9*smoothstep(.75,.1,length(fract(v*4.+2.)-.5)));
      #endif
      gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
      }`.replace(/^/,`#define K ${kind[q.id]}\n`)}),0,0,0,E);const p=at(q.la,q.lo,1.014);m.position.copy(p);m.lookAt(E.position.clone().add(p.clone().multiplyScalar(2)));m.renderOrder=4;m.castShadow=m.receiveShadow=false;q.p=p}}
  const ret=document.createElement('div');ret.id='ret';ret.hidden=true;G.$('play').append(ret);
  let t=0,ax=0,ay=0,dw=0,hit=new Set(),said=0;
  G.LOG.push({id:'sat',n:'Satellite launch',t:'Put a weather satellite in orbit and use it',x:-30,z:164,r:11,look:Math.PI,sx:-30,sz:186,sy:32});
  G.SPOT.sat={p:'A new weather satellite is folded up in the nose of this rocket. It is going to a spot 22,236 miles above the equator, where one orbit takes one day, so it never leaves its spot.',a:()=>[['Start the countdown',()=>{home();G.card();G.mode='launch';G.ride=1;t=-3.6;said=0;rl=0;gone++;G.camera=chase}],[G.got().has('sat')?'Skip to orbit':'',()=>G.fade(orbit)]].filter(q=>q[0])};
  G.WIN.sat=['Eyes on the planet','From here one satellite can take a picture of the whole disk every 10 minutes. The first in this family went up in October 1975.','https://www.nesdis.noaa.gov/our-satellites/currently-flying/geostationary-satellites','Meet the satellites'];
  const chase=(cam,ct)=>{const up=clamp((r.position.y-20)/300);cam.position.set(PAD39.x+mix(20,30,up),mix(13,r.position.y-6,sst(0,.25,up)),PAD39.z+mix(36,34,up));ct.set(r.position.x,r.position.y+9,r.position.z)};
  // Others near the pad see the rocket go too
  let rl=0,gone=0;G.shares.launch={event:1,near:()=>!G.space,get:()=>[1],key:()=>gone,set(s,at,who){if(performance.now()-at>20000)return;home();rl=at;if(who&&G.mode==='walk'&&Math.hypot(G.P.x-PAD39.x,G.P.z-PAD39.z)<260)G.say(who+' is launching a rocket',4)}};
  G.rocket=()=>({p:r.position,on:fl.visible&&r.visible});
  function rise(t,dt){const k=clamp(t/19),y=t<0?0:560*Math.pow(k,1.9);r.position.set(PAD39.x+(t<0?0:(G.calm?0:Math.sin(t*30)*.04*(1-k))),7.6+y,PAD39.z);fl.visible=t>-.6;fl.scale.set(1,1+.25*Math.sin(t*40),1);
    if(t>-.6&&t<9&&puff.length<70)puff.push({x:r.position.x+(Math.random()-.5)*(t<2?14:3),y:t<2?8.5+Math.random()*2:r.position.y-4,z:r.position.z+(Math.random()-.5)*(t<2?14:3),s:.6});sm.visible=true;for(let i=0;i<70;i++){const p=puff[i];if(p)p.s+=dt*1.5;so.position.set(p?p.x:0,p?p.y:-90,p?p.z:0);so.scale.setScalar(p?Math.min(p.s,5):.001);so.updateMatrix();sm.setMatrixAt(i,so.matrix)}sm.instanceMatrix.needsUpdate=true;
    if(t>9.5)bo.forEach((b,i)=>{const q=t-9.5;b.position.x=(i?1:-1)*(1.75+q*3);b.position.y=5.2-q*q*4;b.rotation.z=(i?-1:1)*q*.5});if(t>13.5)fair.forEach((f,i)=>{const q=t-13.5;f.position.z=(i?1:-1)*q*4;f.position.y=17.5-q*q*2;f.rotation.x=(i?1:-1)*q*.7});
    return k}
  G.modes.launch=dt=>{t+=dt;const k=rise(t,dt);
    const Q=[[-3.6,'3'],[-2.4,'2'],[-1.2,'1'],[0,'Liftoff!'],[9.5,'The side boosters fall away'],[13.5,'The nose opens. There is no air left to push on it']];while(said<Q.length&&t>=Q[said][0])say(Q[said++][1]);function say(s){G.say(s,s.length<3?1.1:3.6)}
    const mi=t<0?0:k*k*120;G.show([['Altitude',mi<10?mi.toFixed(1)+' mi':Math.round(mi)+' mi'],['Speed',Math.round(t<0?0:k*9000/50)*50+' mph']]);
    if(t>18.4&&said<99){said=99;G.fade(orbit)}return 38000*sst(.12,.72,k)};
  function orbit(){if(!made)build();home();r.visible=false;G.alone(E);E.visible=true;G.P.z=999;G.mode='orbit';G.ride=0;G.space=1;ax=0;ay=.05;dw=0;hit=new Set();ret.hidden=false;G.card();G.camera=look;G.yaw=0;G.pitch=.1;yaw0=0;pit0=.1;G.say('Steer to center the ring on a storm, some smoke and some lightning',7)}
  let yaw0=0,pit0=0;const aim=new V();const look=(cam,ct)=>{cam.position.set(0,EY,700);ct.copy(E.position).add(aim)};
  G.modes.orbit=(dt,ix,iy)=>{ax=clamp(ax+ix*dt*.42+(yaw0-G.yaw)*.8,-.96,.96);ay=clamp(ay-iy*dt*.42-(G.pitch-pit0)*-.8,-.8,.9);yaw0=G.yaw;pit0=G.pitch=clamp(G.pitch,-.3,1.2);const l=Math.hypot(ax,ay);if(l>.97){ax*=.97/l;ay*=.97/l}aim.set(ax*RE,ay*RE,Math.sqrt(Math.max(0,1-ax*ax-ay*ay))*RE);
    let on=null;for(const q of TG)if(!hit.has(q.id)&&aim.distanceTo(q.p)<30)on=q;ret.className=on?'on':'';dw=on?dw+dt:0;if(on&&dw>.7){hit.add(on.id);dw=0;G.say(on.n,6);if(hit.size===3)G.after(4.5,()=>{if(G.mode==='orbit')G.found('sat')})}
    if(hit.size===3&&G.got().has('sat')&&G.cardId!=='found'&&G.near===null&&!leaving&&done){leaving=1;G.fade(land)}if(G.cardId==='found')done=1;
    G.show([['Altitude','22,236 mi'],['Spotted',hit.size+' of 3']]);return 36000};
  let leaving=0,done=0;function land(){G.alone(null);E.visible=false;ret.hidden=true;G.camera=null;G.mode='walk';G.ride=0;G.space=0;home();G.P.x=-30;G.P.z=170;G.yaw=Math.PI;G.pitch=.1;G.jump();G.near=null;G.show(null);leaving=done=0;G.card()}
  G.aimAt=()=>TG.map(q=>[q.id,q.p.x/RE,q.p.y/RE,ax,ay]);return{solid:[[PAD39.x,PAD39.z,9.5,9.5]],stop(){if(G.mode==='launch'||G.mode==='orbit')land()},tick(dt){g.visible=G.mode==='launch'||Math.hypot(G.P.x-PAD39.x,G.P.z-PAD39.z)<420;if(G.mode!=='launch'&&G.mode!=='orbit'){r.visible=g.visible;if(rl){const q=(performance.now()-rl)/1000-3.6;if(q>19){rl=0;home()}else{rise(q,dt);g.visible=r.visible=!G.space}}}}};
});
