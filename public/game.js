// Movement, camera, the six stations and the field log.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').append(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.2,7000);S.fog=new THREE.Fog('#bfe0e2',140,900);
const hemi=new THREE.HemisphereLight('#dff1f6','#b59a6a',1.5),sun=new THREE.DirectionalLight('#ffe2b4',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;S.add(hemi,sun,sun.target);
makeLand(S);makeWater(S);const sky=makeSky(S);makePlants(S);const clouds=makeClouds(S);makePlaza(S);
const globe=makeGlobe(S),map=makeMap(S),bal=makeBalloon(S),beach=makeBeach(S),ice=makeGlacier(S),deep=makeDeep(S),ex=makeExtras(S),me=makePerson(S);

const P={x:0,z:22,y:7,h:Math.PI,v:0,step:0};let yaw=0,pitch=.24,mode='walk',T=0,ride=0,near=null,melt=0,meltTo=0,shake=0,dragged=0,ts=null,sv={v:0,vy:0,h:-Math.PI/2};
const DOCK=[-146,-98,12,16];sv.x=-150;sv.z=14;sv.y=-.4;
function floor(x,z){let y=height(x,z);if(x>DOCK[0]&&x<DOCK[1]+2&&z>DOCK[2]&&z<DOCK[3])y=Math.max(y,1.68);if(Math.abs(x-MAP.x)<23.7&&Math.abs(z-MAP.z)<15.7)y=Math.max(y,Math.abs(x-MAP.x)<23&&Math.abs(z-MAP.z)<15?MAP.y-.2:7.25);const d=Math.hypot(x,z+26);if(d<14)y=Math.max(y,d<7?7.8:d<11?7.55:7.3);if(Math.hypot(x,z-12)<17)y=Math.max(y,7.18);if(Math.hypot(x-62,z-52)<6.4)y=Math.max(y,6.9);if(Math.hypot(x-64,z+54)<8)y=Math.max(y,8.2);if(Math.hypot(x+44,z+26)<6)y=Math.max(y,7.75);return y}

/* Field log */
const LOG=[
 {id:'globe',n:'Science sphere',t:'See the planet by day and by night',x:0,z:-9,r:16,look:0},
 {id:'map',n:'Weather map',t:'Find the coldest city on the map',x:35,z:5,r:7,look:-Math.PI/2},
 {id:'balloon',n:'Weather balloon',t:'Ride to the edge of space',x:58,z:-47,r:9,look:-.6},
 {id:'wave',n:'Tsunami beach',t:'Feel the quake, then outrun the wave',x:4,z:79,r:12,look:Math.PI},
 {id:'ice',n:'Glacier overlook',t:'Melt the ice and watch the shore',x:-42,z:-24,r:8,look:.75},
 {id:'vent',n:'Deep dive',t:'Reach the vent on the sea floor',x:-138,z:14,r:9,look:Math.PI/2}];
const SPOT={
 globe:{p:'The planet, hanging in the open air. This is where every other exhibit begins.',a:()=>[['Show the night side',()=>{globe.set(1);found('globe')}],['Show the day side',()=>globe.set(0)]]},
 map:{p:'Step onto the country. Taller, redder columns are warmer, and the clouds and rain are where the stations reported them. Can you find the coldest city?',a:()=>[]},
 balloon:{p:'Twice a day, forecasters let go of balloons like this one all over the world. Hang on to it.',a:()=>[['Hang on',()=>{mode='balloon';ride=0;yaw=2.28;pitch=.3;setCard();say('Drag to look around')}]]},
 wave:{p:'A calm beach. An orange buoy offshore is listening for a change in pressure from the deep sea floor.',a:()=>[['Start the earthquake',quake]]},
 ice:{p:'Drag to warm the climate. Centuries pass in seconds here, and the sea is exaggerated so you can see it move.',melt:1,a:()=>[]},
 vent:{p:'The yellow submersible is ready. Follow the shelf west, then go down until the light runs out.',a:()=>[['Climb aboard',board]]},
 acre:{n:'The first acre',p:"NOAA's first patch of Second Life was a donated acre under a random highway, with a small globe on it. Everything else on this island grew from that.",a:()=>[]},
 spin:{n:'Hurricane merry-go-round',p:"The 2006 island had one of these too. It drew in more first-time visitors than the tsunami did.",a:()=>[]}};
const WIN={
 globe:['City lights','The night side is a map of people: coasts, rivers and highways drawn in light. The real Science On a Sphere shows hundreds of datasets on a globe like this one.','https://sos.noaa.gov','Science On a Sphere'],
 map:['Coldest on the map','',"https://www.weather.gov",'See the weather now'],
 balloon:['Above 99% of the air','A real balloon starts about 5 feet wide and swells to 20 or more as the pressure drops. Then it bursts, and an orange parachute brings the instruments down.','https://www.weather.gov/upperair/factsheet','How weather balloons work'],
 wave:['You outran it','You had three warnings: the shaking, the buoy and the sea pulling back. Any one of them means go to high ground now and stay there.','https://www.noaa.gov/explainers/us-tsunami-warning-system','How tsunami warnings work'],
 ice:['The shore moved','Those are the beach houses, across the island from you. Losing the whole Greenland Ice Sheet would raise the real ocean about 7.4 meters, or 23 feet. Slide back to refreeze.','https://nsidc.org/learn/parts-cryosphere/ice-sheets/why-ice-sheets-matter','Why ice sheets matter'],
 vent:['Life without sunlight','Vent water can top 400°C, but the pressure down here keeps it from boiling. Microbes live on its chemicals, and the tubeworms live on the microbes.','https://oceanexplorer.noaa.gov/edu/materials/hydrothermal-vents-fact-sheet.pdf','About hydrothermal vents']};
let got=new Set();try{got=new Set(JSON.parse(localStorage.getItem('meteora')||'[]'))}catch{}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let sayT=0,cardId='';
function say(t,s=4){$('hint').textContent=t;$('hint').hidden=!t;sayT=s}
let cine=0;function setCard(h='',cls='',acts=[]){cardId='';cine=0;const c=$('card');c.hidden=!h;c.className=cls;c.innerHTML=h;if(acts.length){const d=document.createElement('div');d.className='acts';acts.forEach(([n,f],i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='go';b.onclick=()=>{f();$('view').focus({preventScroll:true})};d.append(b)});c.append(d)}}
function found(id,p){const first=!got.has(id);got.add(id);try{localStorage.setItem('meteora',JSON.stringify([...got]))}catch{}drawLog();const w=WIN[id],all=first&&got.size===6;
  setCard(`<h2>${esc(w[0])}</h2><p>${esc(p||w[1])}</p><p><a href="${w[2]}" target="_blank" rel="noopener">${esc(w[3])}</a></p>`,'found',[[all?'What did I explore?':'Keep exploring',()=>{near=null;all?finale():setCard()}]]);cardId='found'}
function finale(){setCard('<h2>You explored Meteora</h2><p>Sky, sea, ice and the deep, all on one island. There is still something under the highway, if you have not found it.</p>','found',[['Keep exploring',()=>{near=null;setCard()}]]);cardId='found'}
function drawLog(){$('logb').textContent=`Field log ${got.size}/6`;$('log').innerHTML='<h2>Field log</h2><ol>'+LOG.map((l,i)=>`<li><button data-i="${i}" class="${got.has(l.id)?'done':''}"><i></i><span>${l.n}</span><small>${l.t}</small></button></li>`).join('')+'</ol><p>Choose one to go there.</p><button id="wipe">Start the log over</button>'}
$('logb').onclick=()=>{const o=$('log').hidden;$('log').hidden=!o;$('logb').setAttribute('aria-expanded',o)};
$('log').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='wipe'){got.clear();try{localStorage.removeItem('meteora')}catch{}drawLog();return}$('logb').click();go(LOG[b.dataset.i])};
function go(l){if(mode!=='walk'||ts)return say(ts?'Get to high ground first':'Finish this ride first');fade(()=>{if(l.id!=='ice')meltTo=0;P.x=l.x;P.z=l.z;P.h=l.look+Math.PI;yaw=l.look;pitch=.24;near=null;setCard()})}
function fade(f){$('fade').style.opacity=1;setTimeout(()=>{f();$('fade').style.opacity=0},260)}

/* Tsunami */
function quake(){setCard();ts={t:0,said:0};sea.on=1;meltTo=0;say('Earthquake! Hold on',4)}
function tickWave(dt){if(!ts){return}const t=ts.t+=dt;shake=t<4?(calm?.05:.35)*(1-t/5):0;
  const S1=[[4,'The buoy felt the pressure change'],[7,'The sea is pulling back. Run for high ground!'],[14,'Go uphill to the plaza!']];
  while(ts.said<3&&t>S1[ts.said][0])say(S1[ts.said++][1],5);
  if(!ts.safe&&!ts.hit&&t>9&&t<26&&floor(P.x,P.z)>6.6){ts.safe=1;ts.said=3;say('You made it. Turn around and watch',6)}
  beach.ping.visible=t>3.5&&t<16;const k=(t*1.1)%1;beach.ping.scale.setScalar(1+k*5);beach.ping.material.opacity=1-k;
  sea.recede=4.6*sst(5,12,t)*(1-sst(17,21,t));sea.amp=8.6*sst(9,16,t)*(1-sst(25,34,t));sea.wz=t<25?330-t*11:55;
  const w=waterAt(P.x,P.z),f=floor(P.x,P.z);
  if(!ts.hit&&t>12&&w>f+.7){ts.hit=1;fade(()=>{P.x=0;P.z=26;P.h=0;yaw=Math.PI;pitch=.3;jump=1;setCard('<h2>The wave caught you</h2><p>Fast, isn\'t it? In the deep ocean a tsunami can cross at more than 500 miles an hour. Next time, start running when the ground shakes.</p>','found',[['Watch the water drain',()=>setCard()]]);cardId='found'})}
  if(t>35){sea.on=0;sea.amp=sea.recede=0;const h=ts.hit;ts=null;if(!h)found('wave');else near=null}}

/* Submersible */
function board(){setCard();meltTo=0;mode='sub';sv={x:-166,z:14,y:-1.2,h:-Math.PI/2,v:0,vy:0};yaw=Math.PI/2;pitch=.22;$('lift').hidden=false;say('Head west past the shelf, then dive to the vent',6);document.body.classList.add('dive')}
function leave(){mode='walk';P.x=-134;P.z=14;P.h=Math.PI/2;yaw=-Math.PI/2;$('lift').hidden=true;$('read').hidden=true;document.body.classList.remove('dive');near=LOG[5]}
const depthM=y=>y>-.5?0:Math.pow(clamp(-y/60),1.7)*2500;

/* Input */
const K={},st={x:0,y:0,on:0};let up=0,dn=0;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')if(e.target.tagName!=='BUTTON'||k!==' ')e.preventDefault();K[k]=1;if(k==='e'&&!e.repeat)$('card').querySelector('.go')?.click();if(k==='escape')$('log').hidden=true});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
const stick=$('stick'),knob=stick.firstElementChild,mv=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/44,y=(e.clientY-r.top-r.height/2)/44;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st.x=x;st.y=y;knob.style.transform=`translate(${x*36}px,${y*36}px)`};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);st.on=1;mv(e)};stick.onpointermove=e=>{if(st.on)mv(e)};stick.onpointerup=stick.onpointercancel=()=>{st.on=st.x=st.y=0;knob.style.transform=''};
let ptr=null;const view=$('view');view.onpointerdown=e=>{if(ptr)return;ptr={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId);$('log').hidden=true;$('logb').setAttribute('aria-expanded',false)};
view.onpointermove=e=>{if(!ptr||e.pointerId!==ptr.id)return;yaw-=(e.clientX-ptr.x)*.005;pitch=clamp(pitch+(e.clientY-ptr.y)*.004,-.35,1.25);ptr.x=e.clientX;ptr.y=e.clientY;dragged=2.5};view.onpointerup=view.onpointercancel=()=>{ptr=null};
let zoom=8.5;view.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*(1+e.deltaY*.001),4,22)},{passive:false});
const hold=(b,f)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);f(1)};b.onpointerup=b.onpointercancel=()=>f(0);b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')f(1)};b.onkeyup=()=>f(0)};hold($('up'),v=>up=v);hold($('dn'),v=>dn=v);
document.addEventListener('contextmenu',e=>{if(!e.target.closest('a'))e.preventDefault()});

/* Signs */
const signs=LOG.map(l=>{const d=document.createElement('div');d.innerHTML=`${l.n}<small></small>`;$('signs').append(d);return{l,d,s:d.lastChild,p:new V(l.x,0,l.z)}}),q=new V();
const SY={globe:21,map:13,balloon:19,wave:10,ice:16,vent:7},SX={globe:[0,-26],map:[60,4],balloon:[64,-54],wave:[4,84],ice:[-64,-60],vent:[-150,14]};
const ventSign=document.createElement('div');ventSign.textContent='Vent';$('signs').append(ventSign);
function drawSigns(){const w=innerWidth,h=innerHeight,used=[];const put=(d,x,y,z)=>{q.set(x,y,z).project(cam);const px=(q.x+1)/2*w,py=(1-q.y)/2*h,b=d.offsetWidth/2||50;let ok=q.z<1&&px>b&&px<w-b&&py>64&&py<h*.72;if(ok&&used.some(u=>Math.abs(u[0]-px)<b+u[2]&&Math.abs(u[1]-py)<30))ok=false;if(ok)used.push([px,py,b]);d.style.visibility=ok?'visible':'hidden';if(ok)d.style.transform=`translate(${px}px,${py}px) translate(-50%,-100%)`};
  const on=mode==='walk'&&!$('play').hidden&&!cine;signs.map(s=>({s,m:Math.hypot(P.x-s.l.x,P.z-s.l.z)})).sort((a,b)=>a.m-b.m).forEach(({s,m})=>{if(!on||m<20||s.l.id==='map'&&onm){s.d.style.visibility='hidden';return}s.s.textContent=Math.round(m)+' m';s.d.className=got.has(s.l.id)?'done':'';put(s.d,SX[s.l.id][0],SY[s.l.id],SX[s.l.id][1])});
  if(mode==='sub'){const m=Math.hypot(sv.x-VENT.x,sv.z-VENT.z,sv.y+52);ventSign.textContent='Vent';put(ventSign,VENT.x,height(VENT.x,VENT.z)+15,VENT.z);if(m<14)ventSign.style.visibility='hidden'}else ventSign.style.visibility='hidden'}
const show=a=>{$('read').hidden=!a;if(a)$('read').innerHTML=a.map(([l,v])=>`<span>${l}<b>${esc(v)}</b></span>`).join('')};

/* Frame */
const cp=new V(0,40,120),ct=new V(),tmp=new V(),low=new C(),top2=new C(),A=c=>new C(c);
const COL={low:A('#bfe0e2'),top:A('#2f86b8'),hi:A('#0a2c5c'),space:A('#01030a'),w0:A('#1d8c9c'),w1:A('#04303f'),w2:A('#00060b')};
function isa(m){let t,p;if(m<11000){t=15-.0065*m;p=1013.25*Math.pow(1-.0065*m/288.15,5.2559)}else if(m<20000){t=-56.5;p=226.32*Math.exp(-(m-11000)/6341.6)}else if(m<32000){t=-56.5+(m-20000)*.001;p=54.75*Math.pow(1+(m-20000)*.001/216.65,-34.163)}else{t=-44.5+(m-32000)*.0028;p=8.68*Math.pow(1+(m-32000)*.0028/228.65,-12.201)}return[t,p]}
let sent=0;
function walk(dt,ix,iy){
  const l=Math.min(1,Math.hypot(ix,iy)),sp=8.4*l;P.v=mix(P.v,sp,1-Math.exp(-dt*10));
  if(l>.05){const a=Math.atan2(ix,iy)+yaw,d=Math.atan2(Math.sin(a-P.h),Math.cos(a-P.h));P.h+=d*(1-Math.exp(-dt*11));
    const dx=Math.sin(a)*P.v*dt,dz=Math.cos(a)*P.v*dt,can=(x,z)=>{const y=floor(x,z);if(y-floor(P.x,P.z)>Math.max(.75,P.v*dt*1.5))return false;if(!ts&&y<sea.y-.9&&y<=floor(P.x,P.z))return false;if(ts&&z>128)return false;if(Math.hypot(x-(MAP.x-23.4),0)<0)return false;return Math.abs(x)<150&&Math.abs(z)<135};
    if(can(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(can(P.x+dx,P.z))P.x+=dx;else if(can(P.x,P.z+dz))P.z+=dz;
    if(dragged<=0&&matchMedia('(pointer:coarse)').matches)yaw-=ix*dt*1.1}
  if(Math.hypot(P.x-62,P.z-52)<6.2){const a=.5*dt,x=P.x-62,z=P.z-52;P.x=62+x*Math.cos(a)+z*Math.sin(a);P.z=52+z*Math.cos(a)-x*Math.sin(a);P.h+=a;yaw+=a*.5}
  const f=floor(P.x,P.z);P.y=P.y>f?mix(P.y,f,1-Math.exp(-dt*14)):mix(P.y,f,1-Math.exp(-dt*22));
  P.step+=P.v*dt*1.5;const s=Math.sin(P.step)*.85*Math.min(1,P.v/6);me.ll.rotation.x=s;me.rl.rotation.x=-s;me.la.rotation.x=-s*.9;me.ra.rotation.x=s*.9;me.la.rotation.z=me.ra.rotation.z=0;
  me.g.position.set(P.x,P.y+Math.abs(Math.cos(P.step))*.06*Math.min(1,P.v/5),P.z);me.g.rotation.y=P.h}
function stations(){
  if(mode!=='walk'||ts||cardId==='found')return;
  const l=LOG.map(s=>({id:s.id,n:s.n,r:s.r,d:Math.hypot(P.x-s.x,P.z-s.z)}));l.push({id:'acre',r:7,d:Math.hypot(P.x+39,P.z-39.4)},{id:'spin',r:7,d:Math.hypot(P.x-62,P.z-52)});
  const c=l.filter(s=>s.d<s.r).sort((a,b)=>a.d-b.d)[0]||null,id=c?c.id:null;if(id===(near&&near.id)&&(cardId===id||!id))return;
  near=c;if(!c)return setCard();
  const s=SPOT[id];setCard(`<h2>${esc(s.n||c.n)}</h2><p>${esc(s.p)}</p>`+(s.melt?`<label for="warm">Warming<input id="warm" type="range" min="0" max="1" step="0.01" value="${meltTo}"></label>`:''),'',s.a());cardId=id;
  if(s.melt)$('warm').oninput=e=>{meltTo=+e.target.value}}
let cold=0,onm=false;
function onMap(){const on=mode==='walk'&&Math.abs(P.x-MAP.x)<24&&Math.abs(P.z-MAP.z)<16,s=on?map.near(P.x,P.z):null;onm=on;map.cloud.opacity=on?.35:.9;map.pin.visible=!!s;if(!on){if(mode==='walk')show(null);return}
  if(!s){show([['Walk to a column','…']]);return}map.pin.position.set(s.x,4.6+Math.sin(T*4)*.15,s.z);show([['City',CITY[s.id]||s.id],['Temperature',s.t+'°F'],['Sky',s.d||'Not reported']]);
  if(s===OBS[0]&&Math.hypot(P.x-MAP.x-s.x,P.z-MAP.z-s.z)<1.8){if(!cold){cold=1;found('map',`${CITY[s.id]}, at ${s.t}°F. These are real station reports from the National Weather Service, taken on the evening of December 28, 2026.`)}}else if(cardId!=='found')cold=0}
function balloon(dt){ride+=dt/(calm?26:38);const k=clamp(ride),up2=ride<1,m=up2?35000*k*k*(1.6-.6*k):35000*(1-sst(1,1.24,ride)),y=8+Math.pow(m/35000,.62)*480,far=Math.pow((y-8)/480,1.4);
  const g=bal.g;g.position.set(64+far*330,y+.2,-54-far*280);bal.env.visible=up2;bal.chute.visible=!up2;bal.env.scale.setScalar(1+3.6*k);const rope=5+6*k;bal.env.position.y=rope+.1+1.5*(1+3.6*k);bal.line.scale.y=rope/5;bal.line.position.y=.1+rope/2;bal.line.visible=up2;g.rotation.z=Math.sin(T*1.3)*.05;
  me.g.position.set(g.position.x,g.position.y+.35,g.position.z);me.g.rotation.y=yaw+Math.PI;me.la.rotation.x=me.ra.rotation.x=Math.PI;me.ll.rotation.x=Math.sin(T*2)*.25;me.rl.rotation.x=-me.ll.rotation.x;
  const [t,p]=isa(m);show([['Altitude',m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km'],['Air',Math.round(t)+'°C'],['Pressure',(p<10?p.toFixed(1):Math.round(p))+' mb']]);
  const Q=[[3000,'Most of our weather happens below here'],[8850,'Higher than Mount Everest'],[11500,'The stratosphere. The air has stopped getting colder'],[20000,'About 95% of the air is now below you'],[30000,'The balloon has swelled to many times its size']];
  if(ride<dt)sent=0;while(up2&&sent<Q.length&&m>Q[sent][0])say(Q[sent++][1],4.5);if(!up2&&sent<9){sent=9;say('Pop! The parachute is open',4)}
  if(ride>=1.25){end();yaw=-.6;pitch=.24;jump=1;found('balloon')}return m}
function end(){mode='walk';P.x=58;P.z=-47;P.y=8;P.h=-.6;bal.g.position.set(64,8.2,-54);bal.g.rotation.z=0;bal.env.visible=true;bal.chute.visible=false;bal.env.scale.set(1,1.12,1);bal.env.position.y=6.6;bal.line.visible=true;bal.line.scale.y=1;bal.line.position.y=2.6;show(null);near=LOG[2]}
function dive(dt,ix,iy){const u=(up||K.q||K[' ']?1:0)-(dn||K.z||K.shift||K.c?1:0);sv.h-=ix*dt*1.1;atVent=Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<17&&sv.y<height(VENT.x,VENT.z)+16;if(dragged<=0){const w=atVent?Math.atan2(sv.x-VENT.x,sv.z-VENT.z):sv.h+Math.PI;yaw+=Math.atan2(Math.sin(w-yaw),Math.cos(w-yaw))*(1-Math.exp(-dt*2.5))}
  sv.v=mix(sv.v,-iy*11,1-Math.exp(-dt*1.6));sv.vy=mix(sv.vy,u*8,1-Math.exp(-dt*2));const nx=clamp(sv.x+Math.sin(sv.h)*sv.v*dt,-330,-122),nz=clamp(sv.z+Math.cos(sv.h)*sv.v*dt,-120,130);
  if(height(nx,nz)+2.4<sv.y||height(nx,nz)<=height(sv.x,sv.z)){sv.x=nx;sv.z=nz}else sv.v*=.5;sv.y=clamp(sv.y+sv.vy*dt,Math.min(-1.2,height(sv.x,sv.z)+2.4),-.6);
  if(Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<6.5&&sv.y<height(VENT.x,VENT.z)+14){const a=Math.atan2(sv.x-VENT.x,sv.z-VENT.z);sv.x=VENT.x+Math.sin(a)*6.5;sv.z=VENT.z+Math.cos(a)*6.5}
  deep.sub.position.set(sv.x,sv.y,sv.z);deep.sub.rotation.set(-sv.vy*.035,sv.h,0,'YXZ');deep.prop.rotation.z+=dt*(3+Math.abs(sv.v)*2);
  const d=depthM(sv.y);show([['Depth',Math.round(d)+' m'],['Pressure',Math.round(1+d/10)+' atm'],['Zone',d<200?'Sunlight':d<1000?'Twilight':'Midnight']]);
  const at=Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<17&&sv.y<height(VENT.x,VENT.z)+16,id=at?'sample':sv.y>-2.5&&Math.hypot(sv.x+156,sv.z-14)<14&&T-sv0>6?'home':'';
  if(cardId!=='found'&&cardId!==id){if(id==='sample')setCard('<h2>A black smoker</h2><p>That is not smoke. It is seawater, heated by magma under the sea floor and black with minerals.</p>','',[['Take a reading',()=>found('vent')],['Back to the dock',()=>fade(leave)]]);
    else if(id==='home')setCard('<h2>Dock</h2><p>Climb out here, or keep exploring.</p>','',[['Climb out',()=>fade(leave)]]);else setCard();cardId=id}
  return d}
let sv0=0,atVent=false,lift=0;const board0=board;SPOT.vent.a=()=>[['Climb aboard',()=>{sv0=T;fade(()=>{board0();sv0=T})}]];
const WIN0=found;
let last=performance.now(),t0=0,slow=0,frames=0;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;step(dt)}
function step(dt){T+=dt;U.t.value=T;dragged-=dt;if(sayT>0&&(sayT-=dt)<=0)$('hint').hidden=true;
  let ix=st.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),iy=st.y+(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);const playing=!$('play').hidden;
  tickWave(dt);melt=mix(melt,meltTo,1-Math.exp(-dt*(meltTo<melt?1.6:1.1)));sea.y=melt*4.4;ice.set(melt,T);if(melt>.93&&near&&near.id==='ice'&&cardId==='ice'&&!iceWin){iceWin=1;const keep=meltTo;found('ice');meltTo=keep;cine=1;jump=1}if(melt<.5)iceWin=0;
  U.sea.value=sea.y;U.ts.value.set(sea.on,sea.recede,sea.amp,sea.wz);
  globe.ball.rotation.y+=dt*.12;ex.mini.rotation.y+=dt*.3;ex.spin.rotation.y+=dt*.5;clouds.position.x=Math.sin(T*.01)*60;map.tick(T);deep.tick(T);beach.buoy.position.y=waterAt(16,150)+.1*Math.sin(T);beach.buoy.rotation.z=Math.sin(T*.9)*.07;
  let alt=0,dep=0;me.g.visible=mode!=='sub';deep.snow.visible=mode==='sub'&&sv.y<-3;
  if(playing&&mode==='walk')walk(dt,ix,iy);else if(mode==='balloon')alt=balloon(dt);else if(mode==='sub')dep=dive(dt,ix,iy);
  if(mode!=='sub'){deep.sub.position.set(-150,-.35+sea.y+.1*Math.sin(T),17.6);deep.sub.rotation.set(0,-Math.PI/2,0);deep.lamp.intensity=0}
  document.body.classList.toggle('ride',mode==='balloon');if(playing){stations();onMap()}
  /* camera */
  if(!playing){const a=T*(calm?0:.05)+.55;cp.set(Math.sin(a)*118,46,Math.cos(a)*118+10);ct.set(0,8,0);cam.position.copy(cp)}
  else if(cine){cam.position.set(-52+Math.sin(T*.2)*4,17,112);ct.set(6,3,70);cp.copy(cam.position);jump=1}
  else{const s=mode==='sub',b=mode==='balloon',f=s?tmp.set(sv.x,sv.y+1.5,sv.z):tmp.copy(me.g.position).setY(me.g.position.y+(b?3+ride*3:1.9)),D=s?(atVent?19:13):b?13+clamp(ride)*12:zoom,pt=b?clamp(pitch+.1,-.6,.55):pitch;
    const want=new V(f.x+Math.sin(yaw)*Math.cos(pt)*D,f.y+Math.sin(pt)*D,f.z+Math.cos(yaw)*Math.cos(pt)*D);
    if(!b){const fl=s?height(want.x,want.z)+1:Math.max(height(want.x,want.z)+.7,waterAt(want.x,want.z)+.5);if(want.y<fl)want.y=fl;if(s&&sv.y<-3)want.y=Math.min(want.y,-1.1)}
    const k=b||jump?1:1-Math.exp(-dt*9);cp.lerp(want,k);ct.lerp(f,b||jump?1:1-Math.exp(-dt*14));jump=0;cam.position.copy(cp);if(shake>0){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}}
  cam.lookAt(ct);{const c=playing&&!$('card').hidden&&!(near&&near.id==='globe'&&mode==='walk'),h=innerHeight,w=innerWidth;lift+=((c?(w<h?.17:.13):0)-lift)*(1-Math.exp(-dt*5));cam.setViewOffset(w,h,0,lift*h,w,h)}
  /* light and air */
  const under=mode==='sub'&&cam.position.y<sea.y-.3,h=clamp(alt/35000);
  if(under){const a=clamp(-sv.y/22),b=clamp((-sv.y-18)/30);low.copy(COL.w0).lerp(COL.w1,a).lerp(COL.w2,b);S.fog.near=mix(8,3,b);S.fog.far=mix(105,46,b);SKY.top.value.copy(low);SKY.low.value.copy(low);SKY.glow.value=0;SKY.star.value=0;hemi.intensity=mix(1.5,.3,Math.max(a*.75,b));sun.intensity=mix(1.4,0,clamp(-sv.y/20));deep.lamp.intensity=mix(0,420,clamp((-sv.y-8)/22));deep.glow.intensity=b*380;deep.snow.position.set(cam.position.x,cam.position.y,cam.position.z)}
  else{const e=sst(0,.5,h);top2.copy(COL.top).lerp(COL.hi,sst(0,.35,h)).lerp(COL.space,sst(.3,.9,h));low.copy(COL.low).lerp(A('#7fb6d6'),e);S.fog.near=mix(140,900,e);S.fog.far=mix(900,4800,e);SKY.top.value.copy(top2);SKY.low.value.copy(low);SKY.glow.value=1;SKY.star.value=sst(.55,1,h);hemi.intensity=1.5;sun.intensity=2.6;deep.glow.intensity=0}
  S.fog.color.copy(low);U.fogC.value.copy(low);U.fogR.value.set(S.fog.near,S.fog.far);sky.position.copy(cam.position);
  const c=playing?(mode==='sub'?tmp.set(sv.x,sv.y,sv.z):me.g.position):tmp.set(0,7,0);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(U.sun.value,130);const e=playing?55:120;if(sun.shadow.camera.right!==e){Object.assign(sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e});sun.shadow.camera.updateProjectionMatrix()}
  if(quiet)return;drawSigns();R.render(S,cam);
  if(++frames===120){const f=(performance.now()-t0)/120;if(f>34){R.setPixelRatio(Math.min(devicePixelRatio,1));if(f>50)R.shadowMap.enabled=false;fit()}}if(frames===1)t0=performance.now()}
let jump=1,iceWin=0,quiet=0;
function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?68:58;cam.updateProjectionMatrix()}addEventListener('resize',fit);fit();
drawLog();$('go').disabled=false;$('go').textContent=got.size?'Go back to the island':'Step onto the island';
$('go').onclick=()=>fade(()=>{$('start').hidden=true;$('play').hidden=false;jump=1;yaw=0;view.focus({preventScroll:true});say(matchMedia('(pointer:coarse)').matches?'Use the round pad to walk. Drag anywhere to look':'Walk with W A S D or the arrow keys. Drag to look',7)});
window.meteora={P,run(s,f){quiet=1;for(let t=0;t<s;t+=.05){f&&f();step(.05)}quiet=0;step(.01)},sv:()=>sv,step,set(o){if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch;if('melt'in o)meltTo=o.melt;if('ride'in o)ride=o.ride;jump=1},state:()=>({mode,T,ride,melt,near:near&&near.id,cardId,got:[...got],ts:ts&&ts.t})};
requestAnimationFrame(frame);
}
