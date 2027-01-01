// Movement, camera, the six stations and the field log.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.localClippingEnabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').append(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,1.5,7000);S.fog=new THREE.Fog('#bfe0e2',140,900);
const hemi=new THREE.HemisphereLight('#dff1f6','#b59a6a',1.5),sun=new THREE.DirectionalLight('#ffe2b4',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;S.add(hemi,sun,sun.target);
makeLand(S);makeWater(S);const sky=makeSky(S);makePlants(S);const clouds=makeClouds(S,R);makePlaza(S);const p3=makeAirfield(S),hur=makeHurricane(S);
const globe=makeGlobe(S),map=makeMap(S),bal=makeBalloon(S),beach=makeBeach(S),ice=makeGlacier(S),deep=makeDeep(S),ex=makeExtras(S),reef=makeReef(S),wx=makeWeather(S,clouds),rail=makeRail(S),me=makePerson(S);

const P={x:46,z:12,y:7,h:-1.6,v:0,step:0};let yaw=0,pitch=.24,mode='walk',T=0,ride=0,near=null,melt=0,meltTo=0,shake=0,dragged=0,ts=null,sv={v:0,vy:0,h:-Math.PI/2};
sv.x=-304;sv.z=69;sv.y=-.4;
// The island's clock, in milliseconds. company.js sets it by the server's, so trains and animals are in the same place for everyone
let skew=0,warp=0,W=0,was=0,dw=0;const clock=()=>Date.now()+skew+warp;
function floor(x,z,py=P.y){if(room)return room.floor(x,z);const hf=HOUSE.floor(x,z,py);if(hf!==null)return hf;let y=height(x,z);const up=liftAt(x,z);if(up>y&&up<py+1.1)return up;for(const [a,b,w,h,f] of DECKS)if(segD(x,z,a,b)<w&&!(P.air&&py>-40&&py<h-.6))y=Math.max(y,h+(f?sea.y:0));if(Math.abs(x-MAP.x)<23.7&&Math.abs(z-MAP.z)<15.7)y=Math.max(y,Math.abs(x-MAP.x)<23&&Math.abs(z-MAP.z)<15?MAP.y-.2+(map.floor?map.floor(x,z):0):7.25);const d=Math.hypot(x-SOS.x,z-SOS.z);if(d<22.4)y=Math.max(y,7.48);if(Math.hypot(x-HUB.x,z-HUB.z)<5)y=Math.max(y,7.2);if(Math.hypot(x-SPIN.x,z-SPIN.z)<6.4)y=Math.max(y,17.4);if(Math.hypot(x-BAL.x,z-BAL.z)<8)y=Math.max(y,7.2);return y}

/* Field log */
const LOG=[
 {id:'globe',n:'Science sphere',t:'See the planet by day and by night',x:-13,z:2,r:13,look:1.5},
 {id:'map',n:'Weather map',t:'Find the coldest city on the map',x:150,z:-90,r:7,look:0},
 {id:'balloon',n:'Weather balloon',t:'Ride to the edge of space',x:84,z:-136,r:9,look:.05},
 {id:'flight',n:'Hurricane flight',t:'Fly the P-3 through the wall and into the eye',x:141,z:-138,r:10,look:-.7},
 {id:'wave',n:'Tsunami beach',t:'Feel the quake, then outrun the wave',x:180,z:117,r:14,look:-Math.PI/2},
 {id:'ice',n:'Glacier overlook',t:'Melt the ice and watch the shore',x:-150,z:-128,r:15,look:-.75},
 {id:'vent',n:'Deep dive',t:'Reach the vent on the sea floor',x:-293,z:73.5,r:11,look:1.35}];
const SPOT={
 globe:{p:'The planet, hanging in the open air. This is where every other exhibit begins.',a:()=>[['Show the night side',()=>{globe.set(1);found('globe')}],['Show the day side',()=>globe.set(0)]]},
 map:{p:'Step onto the country. Taller, redder columns are warmer, and the clouds and rain are where the stations reported them. Can you find the coldest city?',a:()=>[]},
 balloon:{p:'Twice a day, forecasters let go of balloons like this one all over the world. Hang on to it.',a:()=>[['Hang on',()=>{mode='balloon';ride=0;yaw=2.6;pitch=.3;setCard();say('Drag to look around')}]]},
 wave:{p:'Rain is not the only danger here. An orange buoy offshore is listening for a change in pressure from the deep sea floor.',a:()=>[['Start the earthquake',quake]]},
 ice:{p:'Drag to warm the climate, then visit the other lands to see what changed. Centuries pass in seconds here, and the sea is exaggerated so you can see it move.',melt:1,a:()=>[]},
 vent:{p:'The yellow submersible is ready. Follow the shelf west, then go down until the light runs out.',a:()=>[['Climb aboard',board]]},
 acre:{n:'The first acre',p:"NOAA's first patch of Second Life was a donated acre under a random highway, with a small globe on it. Everything else on this island grew from that.",a:()=>[]},
 flight:{get p(){return 'NOAA flies P-3s like this one straight through hurricanes. There is one far offshore, and the crew has a seat for you. A real mission lasts 8 to 10 hours. This one takes about two minutes, in a storm modeled on Hurricane Helene in 2024.'+(melt>.4?' The ocean is warmer since you melted Ice Bay, so this storm is stronger. NOAA projects 1 to 10 percent stronger winds, on average, in a world 2°C warmer.':'')},a:()=>[['Take off',()=>fade(takeoff)]]},
 reef:{n:'Lagoon reef',get p(){return melt>.4?'The coral has turned pale. When water stays too warm, corals lose the algae that feed and color them. Cool Ice Bay down again and the color comes back here, though a real reef can take years.':'A healthy reef in warm, clear water. What happens in Ice Bay reaches here too: warm the planet there, then come back and look down.'},a:()=>[]},
 spin:{n:'Hurricane merry-go-round',p:"The 2006 island had one of these too. It drew in more first-time visitors than the tsunami did.",a:()=>[]}};
const WIN={
 globe:['City lights','The night side is a map of people: coasts, rivers and highways drawn in light. The real Science On a Sphere shows hundreds of datasets on a globe like this one.','https://sos.noaa.gov','Science On a Sphere'],
 map:['Coldest on the map','',"https://www.weather.gov",'See the weather now'],
 balloon:['Above 99% of the air','A real balloon starts about 5 feet wide and swells to 20 or more as the pressure drops. Then it bursts, and an orange parachute brings the instruments down.','https://www.weather.gov/upperair/factsheet','How weather balloons work'],
 flight:['Inside the eye','The sonde radioed back pressure, temperature, humidity and wind all the way to the sea. When NOAA flew into Helene, the eye measured 941 millibars at the surface. Normal is about 1,013. One NOAA flight director compares the eyewall to riding a roller coaster through a car wash. You have to cross it again to get home.','https://oceantoday.noaa.gov/hurricanehunters/','Meet the hurricane hunters'],
 wave:['You outran it','The ground shook and the sea pulled back. Either one means go to high ground now, and some tsunamis show only one of them. Then stay there. A tsunami is a series of waves, the first may not be the biggest, and flooding can go on for many hours.','https://www.noaa.gov/explainers/us-tsunami-warning-system','How tsunami warnings work'],
 ice:['The shore moved','That is the Storm Coast, on the far side of the island. The reef is paler now, too. Losing the whole Greenland Ice Sheet would raise the real ocean about 7.4 meters, or 24 feet.','https://nsidc.org/learn/parts-cryosphere/ice-sheets/why-ice-sheets-matter','Why ice sheets matter'],
 vent:['Life without sunlight','Vent water can top 400°C, but the pressure down here keeps it from boiling. Microbes live on its chemicals, and the tubeworms live on the microbes.','https://oceanexplorer.noaa.gov/edu/materials/hydrothermal-vents-fact-sheet.pdf','About hydrothermal vents']};
let got=new Set();try{got=new Set(JSON.parse(localStorage.getItem('meteora')||'[]'))}catch{}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let sayT=0,cardId='',room=null;
function say(t,s=4){$('hint').textContent=t;$('hint').hidden=!t;sayT=s}
// Every card can be closed. It folds down to a small button with its name, or goes away for good if it only had news to give
let folded=0,calmAt=[0,0,0],cardAt=[0,0,0];const hush=()=>{calmAt=[P.x,P.z,T+1]};// the card for this same spot starts folded, so one popup doesn't follow another
function fold(on=1){folded=on&&!$('card').hidden?1:0;$('card').classList.toggle('folded',!!folded);const o=$('open'),t=$('card').querySelector('h2')?.textContent||'Card';o.hidden=!folded;o.textContent=t;o.setAttribute('aria-label','Show '+t)}
function closeCard(){const c=$('card');if(c.hidden||folded)return;if(!c.classList.contains('found'))return fold();const b=[...c.querySelectorAll('.acts button')].pop();if(G.busy&&b)b.click();else{near=null;setCard()}hush()}
let cine=0;function setCard(h='',cls='',acts=[]){const was=folded&&$('open').textContent;cardId='';cine=0;cardAt=[P.x,P.z,T];const c=$('card');c.hidden=!h;c.className=cls;c.innerHTML=h;if(acts.length){const d=document.createElement('div');d.className='acts';acts.forEach(([n,f,stay],i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='go';b.onclick=()=>{f();if(cls==='found'&&c.hidden)hush();if(!stay)$('view').focus({preventScroll:true})};d.append(b)});c.append(d)}
  if(h){const x=document.createElement('button');x.className='x';x.setAttribute('aria-label','Close');x.textContent='×';x.onclick=()=>{closeCard();$('view').focus({preventScroll:true})};c.append(x)}
  fold(h&&cls!=='found'&&(T<calmAt[2]&&Math.hypot(P.x-calmAt[0],P.z-calmAt[1])<4||was&&was===c.querySelector('h2')?.textContent))}
$('open').onclick=()=>{calmAt[2]=0;fold(0)};$('hint').onclick=()=>say('');
function found(id,p){if(G.tour)return;const first=!got.has(id);got.add(id);try{localStorage.setItem('meteora',JSON.stringify([...got]))}catch{}drawLog();const w=WIN[id],all=first&&got.size===LOG.length;
  setCard(`<h2>${esc(w[0])}</h2><p>${esc(p||w[1])}</p><p><a href="${w[2]}" target="_blank" rel="noopener">${esc(w[3])}</a></p>`,'found',[[all?'What did I explore?':'Keep exploring',()=>{near=null;all?finale():setCard()}]]);cardId='found'}
function finale(){setCard('<h2>You explored Meteora</h2><p>From the Sun to the sea floor, all on one island. There is still something under the highway, if you have not found it.</p>','found',[['Keep exploring',()=>{near=null;setCard()}]]);cardId='found'}

function drawLog(){$('logb').innerHTML=`<span>Field </span>log ${got.size}/${LOG.length}`;$('log').innerHTML='<h2>Field log</h2><button class="x" id="logx" aria-label="Close">×</button><button id="mapo">Open the map</button>'+mods.map(m=>m.LOGHTML?m.LOGHTML():'').join('')+'<ol>'+LOG.map((l,i)=>`<li><button data-i="${i}" class="${got.has(l.id)?'done':''}"><i>${i+1}</i><span>${l.n}</span><small>${l.t}</small></button></li>`).join('')+'</ol><p>Choose one to find it on the map.</p><button id="wipe">Start the log over</button>'}
$('logb').onclick=()=>{const o=$('log').hidden;$('log').hidden=!o;$('logb').setAttribute('aria-expanded',o)};
$('log').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='logx')return $('logb').click();if(b.id==='tourgo'){G.startTour(b.textContent[0]==='B'?undefined:0);return}if(b.id==='taleo'){G.tales.index();return}if(b.id==='wipe'){got.clear();try{localStorage.removeItem('meteora')}catch{}mods.forEach(m=>m.wipe&&m.wipe());drawLog();return}G.openMap(LOG[b.dataset.i])};
function go(l){if(mode==='walk'&&ts&&ts.in)return say('Get to high ground first');if(G.stop)G.stop();if(mode==='fly')return fade(()=>{endFly();P.x=l.x;P.z=l.z;P.fly=P.air=0;P.y=l.y??floor(l.x,l.z,-50);P.h=l.look+Math.PI;yaw=l.look;near=null});if(mode!=='walk'||ts&&ts.in)return say(ts&&ts.in?'Get to high ground first':'Finish this ride first');fade(()=>{G.drop();P.x=l.x;P.z=l.z;P.fly=P.air=0;P.y=l.y??floor(l.x,l.z,-50);P.h=l.look+Math.PI;yaw=l.look;pitch=.24;near=null;setCard()})}
function fade(f){$('fade').style.opacity=1;setTimeout(()=>{f();$('fade').style.opacity=0},260)}

/* Tsunami */
let below=0;// whether the camera is under water
const G0={};// what everyone shares. company.js sends it
// ts.in: it's your problem. That's whoever started it, and anyone who is down at the Storm Coast. For everyone else it's something in the distance
let waves=0;const coast=()=>mode==='walk'&&!room&&!G.tour&&!G.busy&&!G.camera&&P.x>95&&P.z>50;
function quake(){const l=G.shares.wave.last,left=l&&G.mates().all.length?Math.ceil(60-(performance.now()-l.at)/1000):0;if(ts||left>0)return say(ts?'A wave is already on its way':`The sea is still settling. Try again in ${left} seconds`,4);setCard();waves++;ts={t:0,said:0,in:1,mine:1,at:G.mates().all.length?performance.now():0};sea.on=1;say('Earthquake! Hold on',4)}
G0.wave={event:1,near:()=>true,get:()=>[1],key:()=>waves,set(s,at,who){const t=(performance.now()-at)/1000;if(t>(ts?39:34)){if(ts&&ts.mine&&ts.t<30){ts=null;sea.on=sea.amp=sea.recede=0}return}ts={in:0,mine:0,...ts,t,at,said:t>9?3:0};sea.on=1;if(!coast()&&!ts.in&&!$('play').hidden&&t<9)say(`${who||'Someone'} set off a tsunami at the Storm Coast`,5)}};
function tickWave(dt){if(!ts){return}const t=ts.t=ts.at?(performance.now()-ts.at)/1000:ts.t+dt;
  if(!ts.in&&t<28&&coast()){ts.in=1;if(cardId!=='found'){near=null;setCard()}if(t<4)say('Earthquake! Hold on',4)}shake=t<4?(calm?.05:.35)*(1-t/5)*(ts.in?1:mode==='walk'||mode==='rail'?.4:0):0;
  const S1=[[4,'The buoy felt the pressure change'],[7,'The sea is pulling back. Run for high ground!'],[14,'Take the trail up the ridge!']];
  if(!ts.in);else if(P.air===2){if(ts.said<3){ts.said=3;say('Watch the sensor. The wave is on its way',5)}}else while(ts.said<3&&t>S1[ts.said][0])say(S1[ts.said++][1],5);
  if(ts.in&&!ts.safe&&!ts.hit&&t>9&&t<30&&Math.max(floor(P.x,P.z),P.fly?P.y:0)>13){ts.safe=1;ts.said=3;say('You made it. Turn around and watch',6)}
  beach.ping.visible=t>3.5&&t<16;const k=(t*1.1)%1;beach.ping.scale.setScalar(1+k*5);beach.ping.material.opacity=1-k;
  sea.recede=4.6*sst(5,12,t)*(1-sst(20,25,t));sea.amp=9*sst(9,16,t)*(1-sst(29,38,t));sea.wx=t<30?480-t*11.3:141;
  const w=stillAt(P.x,P.z),f=floor(P.x,P.z);if(P.air===2)ts.wet=1;
  if(ts.in&&mode==='walk'&&!room&&!ts.hit&&!P.air&&t>12&&w>f+.7&&P.y<w){ts.hit=1;fade(()=>{P.x=140;P.z=54;P.h=.5;yaw=-2.5;pitch=.3;jump=1;setCard('<h2>The wave caught you</h2><p>Fast, isn\'t it? In the deep ocean a tsunami can cross at more than 500 miles an hour. Next time, start running when the ground shakes.</p>','found',[['Watch the water drain',()=>setCard()]]);cardId='found'})}
  if(t>39){sea.on=0;sea.amp=sea.recede=0;const h=ts.hit||ts.wet,o=ts;ts=null;if(!o.in)return;if(!h&&(o.mine||o.safe))found('wave');else near=null}}

/* Submersible */
function board(){setCard();mode='sub';sv={x:-324,z:74,y:-1.2,h:-Math.PI/2,v:0,vy:0};yaw=Math.PI/2;pitch=.22;$('lift').hidden=false;say('Head west past the shelf, then dive to the vent',6);document.body.classList.add('dive')}
function leave(){mode='walk';P.x=-288;P.z=74.7;P.h=1.4;yaw=-1.8;$('lift').hidden=true;$('read').hidden=true;document.body.classList.remove('dive');near=LOG.find(l=>l.id==='vent')}
const depthM=y=>y>-.5?0:Math.pow(clamp(-y/60),1.7)*2500;

/* Input */
const K={},st={x:0,y:0,on:0};let up=0,dn=0;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')if(e.target.tagName!=='BUTTON'||k!==' ')e.preventDefault();K[k]=1;if(k==='e'&&!e.repeat&&!G.tour){if(folded)fold(0);else $('card').querySelector('.go')?.click()}if(k==='escape'){if(!$('log').hidden)$('log').hidden=true;else if($('map').hidden&&$('tv').hidden&&!G.tour)closeCard()}});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
const stick=$('stick'),knob=stick.firstElementChild,mv=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/44,y=(e.clientY-r.top-r.height/2)/44;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st.x=x;st.y=y;knob.style.transform=`translate(${x*36}px,${y*36}px)`};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);st.on=1;mv(e)};stick.onpointermove=e=>{if(st.on)mv(e)};stick.onpointerup=stick.onpointercancel=()=>{st.on=st.x=st.y=0;knob.style.transform=''};
let ptr=null;const view=$('view');view.onpointerdown=e=>{if(ptr)return;ptr={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId);$('log').hidden=true;$('logb').setAttribute('aria-expanded',false)};
view.onpointermove=e=>{if(!ptr||e.pointerId!==ptr.id)return;if(G.tour){G.tour.drag(e.clientX-ptr.x,e.clientY-ptr.y);ptr.x=e.clientX;ptr.y=e.clientY;return}yaw-=(e.clientX-ptr.x)*.005;pitch=clamp(pitch+(e.clientY-ptr.y)*.004,globe.in?-1.15:-.35,1.25);ptr.x=e.clientX;ptr.y=e.clientY;dragged=2.5};view.onpointerup=view.onpointercancel=()=>{ptr=null};
let zoom=8.5;view.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*(1+e.deltaY*.001),4,22)},{passive:false});
const hold=(b,f)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);f(1)};b.onpointerup=b.onpointercancel=()=>f(0);b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')f(1)};b.onkeyup=()=>f(0)};hold($('up'),v=>up=v);hold($('dn'),v=>dn=v);
document.addEventListener('contextmenu',e=>{if(!e.target.closest('a'))e.preventDefault()});

/* What the add-on files can reach */
const G={R,S,cam,P,me,hemi,sun,LOG,SPOT,WIN,K,st,calm,night:0,dark:0,space:0,busy:0,modes:{},camera:null,ride:0,deep,reef,sub:deep.sub,wx,ice,hur,globe,map,rail,bal,p3,crowd:()=>[P],robot:0,sv:()=>sv,card:setCard,fold,say,fade,show:a=>show(a),found,drawLog,go,quake,ts:()=>ts&&ts.in?ts:null,get tsunami(){return ts?ts.t:-1},clouds,get below(){return below},shares:G0,clock,sync(t){skew=t-Date.now()-warp},air:k=>air(k),get real(){return real},get land(){return CW.indexOf(Math.max(...CW))},get W(){return W},get dw(){return dw},get meltTo(){return meltTo},fl:()=>fl,get train(){return rt},mates:()=>({all:[]}),others:()=>[],setFly,turn:(a,b)=>turn(a,b),floor,got:()=>got,drop(){},jump(){jump=1},
  get mode(){return mode},set mode(v){mode=v},get yaw(){return yaw},set yaw(v){yaw=v},get pitch(){return pitch},set pitch(v){pitch=v},get near(){return near},set near(v){near=v},get cardId(){return cardId},set cardId(v){cardId=v},get room(){return room},set room(v){room=v},get melt(){return melt},get T(){return T},get dragged(){return dragged},get shake(){return shake},set shake(v){shake=v},get up(){return up},get dn(){return dn},
  // Draw nothing but o while you are somewhere the island can't be seen. The rest is only left out of the picture, so it can start and end meanwhile
  alone(o){solo=o},
  // Whether someone is presenting a talk from this device (host.js says so). Island sound could take the microphone away from them
  hosting(){try{return Date.now()-(+localStorage.getItem('meteora-host')||0)<90000}catch{return false}},
  leaveSub(){mode='walk';$('lift').hidden=true;document.body.classList.remove('dive')},board(){board();sv0=T},after(s,f){later.push([T+s,f])},$,esc,tour:null,get look(){return ct},enter};
let solo=null;const later=[],mods=MODS.map(f=>f(G));G.stop=()=>mods.forEach(m=>m.stop&&m.stop());mods.forEach(m=>m.solid&&SOLID.push(...m.solid));
/* Signs */
const signs=[...LOG,...mods.filter(m=>m.sign).map(m=>m.sign)].map(l=>{const d=document.createElement('div');d.innerHTML=`${l.n}<small></small>`;$('signs').append(d);return{l,d,s:d.lastChild,p:new V(l.x,0,l.z)}}),q=new V();
const SY={globe:70,map:29,balloon:20,flight:17,wave:14,ice:44,vent:9},SX={globe:[SOS.x,SOS.z],map:[MAP.x,MAP.z],balloon:[BAL.x,BAL.z],flight:[150,-150],wave:[178,118],ice:[-120,-160],vent:[-298,72]};
for(const s of signs)if(!SX[s.l.id]){SX[s.l.id]=[s.l.sx??s.l.x,s.l.sz??s.l.z];SY[s.l.id]=s.l.sy}
const ventSign=document.createElement('div');ventSign.textContent='Vent';$('signs').append(ventSign);
function drawSigns(){const w=innerWidth,h=innerHeight,used=[];const put=(d,x,y,z)=>{q.set(x,y,z).project(cam);const px=(q.x+1)/2*w,py=(1-q.y)/2*h,b=d.offsetWidth/2||50;let ok=q.z<1&&px>b&&px<w-b&&py>64&&py<h*.72&&!(px+b>w-(w>600?190:166)&&py<(w>600?290:262));if(ok&&used.some(u=>Math.abs(u[0]-px)<b+u[2]&&Math.abs(u[1]-py)<30))ok=false;if(ok)used.push([px,py,b]);d.style.visibility=ok?'visible':'hidden';if(ok)d.style.transform=`translate(${px}px,${py}px) translate(-50%,-100%)`};
  const on=mode==='walk'&&!room&&!uw()&&!$('play').hidden&&!cine&&!G.tour;signs.map(s=>({s,m:Math.hypot(P.x-s.l.x,P.z-s.l.z)})).sort((a,b)=>a.m-b.m).forEach(({s,m})=>{if(!on||HOUSE.part(P.x,P.z,P.y)&&s.l!==G.dest()||m<22||(G.dest()?s.l!==G.dest()&&m>70:m>150&&s.l.id!=='globe')||s.l.id==='map'&&onm){s.d.style.visibility='hidden';return}s.s.textContent=Math.round(m)+' m';s.d.className=got.has(s.l.id)?'done':'';put(s.d,SX[s.l.id][0],SY[s.l.id],SX[s.l.id][1])});
  if(mode==='sub'){const m=Math.hypot(sv.x-VENT.x,sv.z-VENT.z,sv.y+52);ventSign.textContent='Vent';put(ventSign,VENT.x,height(VENT.x,VENT.z)+15,VENT.z);if(m<14)ventSign.style.visibility='hidden'}else if(mode==='fly'&&(fl.ph==='out'||fl.ph==='home')){const o=fl.ph==='out';ventSign.textContent=o?'The eye':'Meteora';put(ventSign,o?HC.x:0,o?230:120,o?HC.z:0)}else ventSign.style.visibility='hidden'}
const uw=()=>G.tour?cam.position.y<waterAt(cam.position.x,cam.position.z)-.3:mode==='walk'&&!room&&P.y<waterAt(P.x,P.z)-2;
const show=a=>{$('read').hidden=!a;const r=a&&G.replay&&real>.5&&G.replay.label(G.land);if(r)a=[...a,['Replay, not live',r]];if(a)$('read').innerHTML=a.map(([l,v])=>`<span>${l}<b>${esc(v)}</b></span>`).join('')};

/* Frame */
const cp=new V(0,40,120),ct=new V(),tmp=new V(),low=new C(),top2=new C(),A=c=>new C(c);
const COL={low:A('#bfe0e2'),top:A('#2f86b8'),hi:A('#0a2c5c'),space:A('#01030a'),w0:A('#1d8c9c'),w1:A('#04303f'),w2:A('#00060b')};
// What the sky and air are like in each land: was is the look we chose, now is the one twins.js sets from the real place. real says how much of now you see
CLIMATES.forEach((c,i)=>{const o={low:A(c.low),top:A(c.top),sun:c.sun,far:c.far,grey:i===3?1:0,cover:i===3?1:.5,deck:i===3?1:.3,high:0,base:i===3?2000:4500,wet:i===3?.8:0,snow:i?0:1,bolt:0,wx:-6,wz:0};c.was=o;c.now={...o,low:o.low.clone(),top:o.top.clone()}});
let real=0;const bc=new C(),blend=k=>{bc.setRGB(0,0,0);CLIMATES.forEach(({was:a,now:b},i)=>{for(const q of ['r','g','b'])bc[q]+=mix(a[k][q],b[k][q],real)*CW[i]});return bc},air=k=>CLIMATES.reduce((s,{was:a,now:b},i)=>s+mix(a[k],b[k],real)*CW[i],0);
const NT=A('#050b1e'),NL=A('#16283f');
const FC={band:A('#84949d'),bandT:A('#5d6d77'),wall:A('#5f6e77'),eye:A('#d5e8ee'),eyeT:A('#2a7cc4')};
function isa(m){let t,p;if(m<11000){t=15-.0065*m;p=1013.25*Math.pow(1-.0065*m/288.15,5.2559)}else if(m<20000){t=-56.5;p=226.32*Math.exp(-(m-11000)/6341.6)}else if(m<32000){t=-56.5+(m-20000)*.001;p=54.75*Math.pow(1+(m-20000)*.001/216.65,-34.163)}else{t=-44.5+(m-32000)*.0028;p=8.68*Math.pow(1+(m-32000)*.0028/228.65,-12.201)}return[t,p]}
let sent=0;
// In the air or the water you steer the same way: push ahead, look up or down, or use Up and Down
let deepSaid=0;
function setFly(v){if(G.tour||v&&(mode!=='walk'||room))return;if(P.sit)G.hall.stand();P.fly=v?1:0;if(v){P.vy=P.air===2?13:9;P.kick=P.air===2?1.1:.45;if(!P.told){P.told=1;say(matchMedia('(pointer:coarse)').matches?'Push ahead to fly. Drag to look up or down, or use the buttons':'Space goes up, C goes down, F lands',5)}}else P.vy=Math.min(P.vy||0,0)}
$('fly').onclick=()=>{setFly(!P.fly);$('view').focus({preventScroll:true})};addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.repeat&&e.target.tagName!=='INPUT'&&!e.metaKey&&!e.ctrlKey&&!$('play').hidden)setFly(!P.fly)});
const tall=(x,z,y)=>SOLID.some(b=>Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3]&&y<Math.max(height(b[0],b[1]),0)+(b[4]||9));
// Near the surface the waves carry you up and down
function glide(dt,ix,iy){const ws=waterAt(P.x,P.z),wet=P.y<ws-.9;if(wet&&P.ws!==undefined)P.y+=clamp(ws-P.ws,-1.2,1.2)*Math.exp(Math.min(0,(P.y+1.3-P.ws)*.3));P.ws=ws;const l=Math.min(1,Math.hypot(ix,iy)),sp=(wet?8.5:globe.in?11:20)*l;P.v=mix(P.v,sp,1-Math.exp(-dt*(wet?3:4)));
  const u=(up||K.q||K[' ']?1:0)-(dn||K.z||K.shift||K.c?1:0),ahead=Math.max(0,-iy),look=pitch>.42?-(pitch-.42)*1.4:pitch<.08?Math.min(.9,(.08-pitch)*2):0;P.kick=Math.max(0,(P.kick||0)-dt);if(!P.kick)P.vy=mix(P.vy||0,u*(wet?6:12)+look*sp*ahead,1-Math.exp(-dt*4));
  if(l>.05){const a=Math.atan2(ix,iy)+yaw,d=Math.atan2(Math.sin(a-P.h),Math.cos(a-P.h));P.h+=d*(1-Math.exp(-dt*7));if(dragged<=0&&matchMedia('(pointer:coarse)').matches)yaw-=ix*dt*1.1}
  const dx=Math.sin(P.h)*P.v*dt,dz=Math.cos(P.h)*P.v*dt,can=(x,z)=>x>-545&&x<388&&Math.abs(z)<285&&floor(x,z)<P.y+1.5&&!tall(x,z,P.y)&&!HOUSE.hit(x,z,P.y);
  if(can(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(can(P.x+dx,P.z))P.x+=dx;else if(can(P.x,P.z+dz))P.z+=dz;
  // The small globe is solid. The big one above it lets you fly in and out
  {const a=P.x-SOS.x,b=P.y+1-15.2,c=P.z-SOS.z,r=Math.hypot(a,b,c);if(r<8.8&&r>.1){const k=8.8/r;P.x=SOS.x+a*k;P.y=14.2+b*k;P.z=SOS.z+c*k}}
  const f=floor(P.x,P.z),deepest=sea.y-24;let lo=f+.05;if(wet&&lo<deepest){lo=deepest;if(P.y<deepest+.6&&T>deepSaid){deepSaid=T+20;say('Too deep to swim. The yellow submarine goes all the way down',4)}}
  if(wet&&u>=0&&look*ahead>=0&&ws-P.y<2.6)P.y=mix(P.y,ws-1.3,1-Math.exp(-dt*2));
  P.y=Math.min(P.y+P.vy*dt,P.fly?Math.min(120,HOUSE.ceil(P.x,P.z,P.y)-2):Math.max(ws-1.3,lo));if(P.y<lo){P.y=mix(P.y,lo,1-Math.exp(-dt*18));if(P.y<lo-1)P.y=lo-1;if(P.fly&&!wet&&u<0){P.fly=0;P.air=0;P.vy=0}}
  HOUSE.free(P);
  const q=Math.min(1,P.v/(wet?5:12));P.lean=mix(P.lean||0,(wet?.35:.1)+q*(wet?1.05:1.15),1-Math.exp(-dt*5));P.step+=dt*(wet?3+P.v*.6:1.5);const s=Math.sin(P.step);
  me.ll.rotation.x=wet?s*.5:.12+s*.05;me.rl.rotation.x=wet?-s*.5:.2-s*.05;me.la.rotation.x=wet?-2.2+Math.cos(P.step*.5)*1.1:mix(.3,-2.9,q);me.ra.rotation.x=wet?-2.2-Math.cos(P.step*.5)*1.1:.35;me.la.rotation.z=wet?-.3:-.25*(1-q);me.ra.rotation.z=wet?.3:.25*(1-q);
  me.g.position.set(P.x-Math.sin(P.h)*Math.sin(P.lean)*1.1,P.y+.9-Math.cos(P.lean)*.9+.06*Math.sin(T*2),P.z-Math.cos(P.h)*Math.sin(P.lean)*1.1);me.g.rotation.set(P.lean-clamp(P.vy*.05,-.5,.5)*q,P.h,0,'YXZ')}
function walk(dt,ix,iy){
  // In a seat you stay put until you push to walk
  if(P.sit){if(Math.hypot(ix,iy)>.3)G.hall.stand();else{me.ll.rotation.x=me.rl.rotation.x=-1.45;me.la.rotation.x=me.ra.rotation.x=-.5;me.la.rotation.z=me.ra.rotation.z=0;me.g.rotation.set(0,P.h,0);me.g.position.set(P.x-.1,P.y-.27,P.z);return}}
  if(!room)HOUSE.free(P);
  if(room){P.fly=P.air=0}else{const ws=waterAt(P.x,P.z),g=floor(P.x,P.z);if(P.fly)P.air=1+(P.y<ws-.9);else if(stillAt(P.x,P.z)-g>(P.air?1.15:1.35)&&P.y<ws-.9)P.air=2;else P.air=0;if(P.air)return glide(dt,ix,iy);P.ws=undefined}
  P.lean=0;me.g.rotation.set(0,P.h,0);
  const l=Math.min(1,Math.hypot(ix,iy)),sp=11*l;P.v=mix(P.v,sp,1-Math.exp(-dt*10));
  if(l>.05){const a=Math.atan2(ix,iy)+yaw,d=Math.atan2(Math.sin(a-P.h),Math.cos(a-P.h));P.h+=d*(1-Math.exp(-dt*11));
    const dx=Math.sin(a)*P.v*dt,dz=Math.cos(a)*P.v*dt,can=(x,z)=>{if(room)return room.can(x,z);const y=floor(x,z);if(liftAt(P.x,P.z)>P.y-1&&P.y-y>1.3)return false;if(y-floor(P.x,P.z)>(DECKS.some(d=>segD(x,z,d[0],d[1])<d[2])?2.6:Math.max(.75,P.v*dt*1.5)))return false;if(y<sea.y-.9&&P.y-height(P.x,P.z)>1.6&&!LOG.some(l=>l.shore&&Math.hypot(P.x-l.shore[0],P.z-l.shore[1])<8))return false;if(!globe.in&&SOLID.some(b=>Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3])||HOUSE.hit(x,z,P.y))return false;return x>-545&&x<385&&Math.abs(z)<285};
    if(can(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(can(P.x+dx,P.z))P.x+=dx;else if(can(P.x,P.z+dz))P.z+=dz;
    if(dragged<=0&&matchMedia('(pointer:coarse)').matches)yaw-=ix*dt*1.1}
  if(Math.hypot(P.x-SPIN.x,P.z-SPIN.z)<6.2){const a=.5*dt,x=P.x-SPIN.x,z=P.z-SPIN.z;P.x=SPIN.x+x*Math.cos(a)+z*Math.sin(a);P.z=SPIN.z+z*Math.cos(a)-x*Math.sin(a);P.h+=a;yaw+=a*.5}
  const f=floor(P.x,P.z);if(P.y-f>2){P.vy=Math.max(-26,Math.min(P.vy||0,2)-26*dt);P.y=Math.max(f,P.y+P.vy*dt)}else P.vy=0,P.y=P.y>f?mix(P.y,f,1-Math.exp(-dt*14)):mix(P.y,f,1-Math.exp(-dt*22));
  P.step+=P.v*dt*1.5;const s=Math.sin(P.step)*.85*Math.min(1,P.v/6);me.ll.rotation.x=s;me.rl.rotation.x=-s;me.la.rotation.x=-s*.9;me.ra.rotation.x=s*.9;me.la.rotation.z=me.ra.rotation.z=0;
  me.g.position.set(P.x,P.y+Math.abs(Math.cos(P.step))*.06*Math.min(1,P.v/5),P.z);me.g.rotation.y=P.h}
STOPS.forEach((s,i)=>{SPOT['stop'+i]={n:s.n+' station',p:'The monorail loops through every land on the island.',a:()=>[['Ride the monorail',()=>fade(()=>{setCard();mode='rail';hop(s.u+6.9/rail.len);yaw=undefined;say('Drag to look around',4)})]]}});
let ru=0,rt=[0,0],railCard=-1;
// You step onto the train nearest this station, so nobody has to wait for one
function hop(u){let b=9,n=0;for(let i=0;i<rail.N;i++){const t=rail.train(i,clock()),d=Math.abs((t.u-u+1.5)%1-.5);if(d<b){b=d;n=i}}const full=new Set(G.mates().all.filter(o=>o.train&&o.train[0]===n).map(o=>o.train[1]));let k=0;while(k<8&&full.has(k))k++;rt=[n,k]}
function ride2(dt){const c=clock(),{x,y:y1,z,h}=rail.seat(rt[0],rt[1],c),y=y1-2.75;ru=rail.train(rt[0],c).u;if(yaw===undefined){yaw=h+Math.PI+.42;pitch=.42;jump=1}if(dragged<=0)yaw+=Math.atan2(Math.sin(h+Math.PI+.42-yaw),Math.cos(h+Math.PI+.42-yaw))*(1-Math.exp(-dt*1.2));me.g.position.set(x,y+2.75,z);me.g.rotation.y=h;P.x=x;P.z=z;P.y=y;P.h=h;
  const k=STOPS.findIndex(s=>{const d=((s.u+6.9/rail.len-ru)%1+1.5)%1-.5;return Math.abs(d)*rail.len<26});if(k!==railCard){railCard=k;if(k<0)setCard();else{const s=STOPS[k];setCard(`<h2>${esc(s.n)}</h2>`,'',[['Get off here',()=>fade(()=>{mode='walk';P.x=s.gx;P.z=s.gz;P.y=s.top;yaw=s.r+Math.PI+.12;P.h=s.r;pitch=.24;jump=1;railCard=-1;near={id:'stop'+k};setCard();cardId='stop'+k})]])}}}
function stations(){
  if(cardId==='found'&&mode==='walk'&&!room&&!G.busy&&T-cardAt[2]>6&&Math.hypot(P.x-cardAt[0],P.z-cardAt[1])>16)closeCard();// walked away from it
  if(mode!=='walk'||ts&&ts.in||cardId==='found'||G.busy)return;
  const high=P.air||P.y-floor(P.x,P.z)>3,l=room?room.spots():LOG.map(s=>({id:s.id,n:s.n,r:s.r,d:s.wet?Math.hypot(P.x-s.x,P.z-s.z,P.y-s.y):high||s.y&&Math.abs(P.y-s.y)>3?999:Math.hypot(P.x-s.x,P.z-s.z)}));if(!room)l.push(...mods.flatMap(m=>m.spots?m.spots():[]).filter(s=>s.air||!high),...high?[]:[{id:'acre',r:7,d:Math.hypot(P.x-41,P.z-147.4)},{id:'spin',r:7,d:Math.hypot(P.x-SPIN.x,P.z-SPIN.z)},{id:'reef',r:9,d:Math.hypot(P.x+141,P.z-114)},...STOPS.map((s,i)=>({id:'stop'+i,r:7,d:P.y>s.top-1?Math.hypot(P.x-s.gx,P.z-s.gz):99}))]);
  const c=l.filter(s=>s.d<s.r).sort((a,b)=>a.d-b.d)[0]||null,id=c?c.id:null;if(id===(near&&near.id)&&(cardId===id||!id))return;
  const keep=folded&&near&&near.id===id;near=c;if(!c)return setCard();
  const s=SPOT[id];setCard(`<h2>${esc(s.n||c.n)}</h2><p>${esc(s.p)}</p>`+(s.melt?`<label for="warm">Warming<input id="warm" type="range" min="0" max="1" step="0.01" value="${meltTo}"></label>`:'')+(s.html?s.html():''),'',s.a());cardId=id;if(s.wire)s.wire();if(keep)fold();
  if(s.melt)$('warm').oninput=e=>{meltTo=+e.target.value}}
// One climate for everyone
let warmed=-9e9;G0.melt={near:()=>true,get:()=>[+meltTo.toFixed(2)],key:s=>s[0],set([m],at,who){const d=m-meltTo;meltTo=m;if($('warm'))$('warm').value=m;const n=performance.now();if(!who&&m>.2&&n-at>4000)G.after(16,()=>say('Other visitors have warmed Ice Bay, so the sea is higher',6));else if(who&&d&&n-warmed>12000){warmed=n;say(who+(d>0?' is warming the climate. The ice is melting':' is cooling the climate. The ice is coming back'),5)}}};
/* Hurricane flight. The numbers follow Helene, September 26 and 27, 2024 (NHC report AL092024): 139 knots (160 mph) at the P-3's height, 120 knots (140 mph) at the sea and 941 mb in the eye. Full warming adds 10 percent to the wind, the top of the range NOAA's GFDL gives for 2 degrees C. The sonde's pressure falls with height as it does in warm air, 8,690 m to each factor of e */
let fl=null;
function takeoff(){setCard();mode='fly';fl={x:-14,z:-199,y:0,h:Math.PI/2,v:0,vy:0,bank:0,pit:0,ph:'roll',said:0,idle:9,sy:0,air:{eye:0,wall:0,band:0},w:0};hur.g.visible=true;p3.disc.forEach(d=>d.visible=true);p3.gear.forEach(w=>w.visible=true);yaw=-Math.PI/2;pitch=.14;dragged=0;jump=1;say('Cleared for takeoff',3)}
function endFly(){mode='walk';fl=null;hur.g.visible=hur.sonde.visible=false;p3.home();wx.vx=wx.vz=0;shake=0;P.x=141;P.z=-138;P.y=7;P.h=-.7+Math.PI;yaw=-.7;pitch=.24;jump=1;near=LOG.find(l=>l.id==='flight');setCard();show(null)}
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function fly(dt,ix,iy){const f=fl,ox=f.x-HC.x,oz=f.z-HC.z,r=Math.hypot(ox,oz),a=Math.atan2(ox,oz),peak=160+16*melt,was=f.h;
  const A1=hur.air(r,a,T);for(const k in A1)f.air[k]+=(A1[k]-f.air[k])*(1-Math.exp(-dt*3));f.w=hur.wind(r,peak);const rough=f.air.wall+f.air.band*.35;
  if(f.ph==='roll'){f.v+=13*dt;if(f.x>150){f.vy=mix(f.vy,15,1-Math.exp(-dt*1.2));f.pit=mix(f.pit,-.2,1-Math.exp(-dt*2))}if(f.y>34){f.ph='out';say(matchMedia('(pointer:coarse)').matches?'Steer with the round pad, or let the crew fly':'Steer with W A S D, or let the crew fly',6);p3.gear.forEach(w=>w.visible=false)}}
  else if(f.ph==='land'){const down=f.x<250;f.y=down?0:Math.max(0,(f.x-250)*.125);f.pit=down?mix(f.pit,0,dt*3):-.05;if(down)f.v=Math.max(3,f.v-9*dt);f.h=-Math.PI/2;f.vy=0;if(f.v<=4&&!f.busy){f.busy=1;fade(()=>{if(mode==='fly')endFly();say('Welcome home. The parking brake is set',4)})}}
  else{const goal=r<300?42:r<560?48:78;f.v=mix(f.v,goal,1-Math.exp(-dt*.8));const steer=Math.abs(ix)>.12||Math.abs(iy)>.12;f.idle=steer?0:f.idle+dt;const inEye=f.ph==='eye'||f.ph==='drop'||f.ph==='wait';
    if(Math.abs(ix)>.12&&!(inEye&&r>215))f.h-=ix*dt*.62;
    else if(f.idle>1.5||inEye){const to=inEye?a+Math.PI/2+clamp((r-140)/90,-.7,1.35):f.ph==='home'?Math.atan2(150-f.x,-199-f.z):a+Math.PI;f.h+=clamp(turn(f.h,to),-1,1)*dt*(inEye?.75:.55)}
    if(f.ph==='out'&&r>2600)f.h+=clamp(turn(f.h,a+Math.PI),-1,1)*dt;
    f.vy=mix(f.vy,Math.abs(iy)>.12?-iy*20:clamp((165-f.y)*.25,-12,14),1-Math.exp(-dt*1.6));f.pit=mix(f.pit,-f.vy*.011,1-Math.exp(-dt*2));f.y=clamp(f.y,40,260)}
  f.y=Math.max(0,f.y+f.vy*dt);f.x+=Math.sin(f.h)*f.v*dt;f.z+=Math.cos(f.h)*f.v*dt;
  if(f.ph!=='roll'&&f.ph!=='land'){const push=f.w/160*5*dt;f.x+=Math.cos(a)*push;f.z-=Math.sin(a)*push}
  const dh=turn(was,f.h)/Math.max(dt,.001);f.bank=mix(f.bank,clamp(-dh*.85,-.6,.6),1-Math.exp(-dt*3));shake=(calm?.12:.95)*rough;
  const j=calm?.15:1,by=rough*j*(Math.sin(T*5.1)*1.3+Math.sin(T*8.7)*.8),br=rough*j*(Math.sin(T*4.3)*.07+Math.sin(T*7.9)*.04);
  p3.p.position.set(f.x,f.y+by,f.z);p3.p.rotation.set(f.pit,f.h,f.bank+br,'YXZ');p3.spin.forEach(s=>s.rotation.z+=dt*(f.ph==='land'&&f.v<20?9:31));me.g.position.set(f.x,f.y+7,f.z);wx.vx=Math.sin(f.h)*f.v;wx.vz=Math.cos(f.h)*f.v;
  if(dragged<=0)yaw+=turn(yaw,f.h+Math.PI)*(1-Math.exp(-dt*2.6));
  const O=[[1500,'The first rainbands. They spiral in toward the center'],[900,'The wind climbs the closer you get'],[570,`The eyewall. Hold on! Down at the sea it blows about ${Math.round(140+14*melt)} mph`]];while(f.ph==='out'&&f.said<3&&r<O[f.said][0])say(O[f.said++][1],5);
  if(f.ph==='out'&&r<245){f.ph='eye';say('');setCard('<h2>The eye</h2><p>Quiet. Sinking air warms up and clears the clouds here, and the wind drops to almost nothing, with the strongest winds in the storm standing all around you.</p>','',[['Drop the sonde',()=>{setCard();f.ph='drop';f.sy=f.y-5;f.sx=f.x;f.sz=f.z;hur.sonde.visible=true;jump=1}]]);cardId='eye'}
  if(f.ph==='drop'){f.sy-=dt*(calm?20:15);const k=clamp(f.sy/165);hur.sonde.position.set(f.sx+Math.sin(T*.5)*3,Math.max(1,f.sy+4),f.sz+Math.cos(T*.4)*3);hur.sonde.rotation.z=Math.sin(T*1.7)*.12;const m=k*2438;show([['Sonde height',Math.round(k*8000/50)*50+' ft'],['Pressure',Math.round((941-12*melt)*Math.exp(-m/8690))+' mb'],['Wind',Math.round(5+6*k+Math.sin(T)*1.5)+' mph']]);
    if(f.sy<-1){hur.sonde.visible=false;f.ph='wait';jump=1;found('flight')}}
  else{show([['Wind',Math.round(f.ph==='roll'||f.ph==='land'?9:f.w)+' mph'],['Altitude',Math.round(f.y/165*8000/50)*50+' ft'],['Air',f.air.eye>.5?'The eye':f.air.wall>.45?'Eyewall':r<1500&&f.ph!=='land'?'Rainbands':'Clear']]);
    if(f.ph==='wait'&&cardId!=='found'){f.ph='home';say('Back through the wall. Hold on!',5)}
    if(f.ph==='home'&&r>680&&!f.busy){f.busy=1;fade(()=>{if(mode!=='fly')return;Object.assign(f,{ph:'land',x:660,z:-199,y:51,h:-Math.PI/2,v:62,vy:0,bank:0,busy:0,air:{eye:0,wall:0,band:0}});p3.gear.forEach(w=>w.visible=true);yaw=Math.PI/2;pitch=.14;jump=1;say('On final approach to Meteora',4)})}}
  hur.wall.visible=f.air.wall<.9;hur.tick(dt)}
let cold=0,onm=false,CW=[0,0,0,0,1];
function onMap(){const on=mode==='walk'&&Math.abs(P.x-MAP.x)<24&&Math.abs(P.z-MAP.z)<16,s=on?map.near(P.x,P.z):null;onm=on;map.cloud.opacity=on?.35:.9;map.pin.visible=!!s;if(room)return show(room.hud());if((on||G.busy&&G.wxm.over)&&map.live&&map.live(s))return;if(!on){if(mode==='walk'||mode==='rail'){const k=CW.indexOf(Math.max(...CW));show([['Land',CLIMATES[k].n],['Air',Math.round(CLIMATES.reduce((a,c,i)=>a+c.t*CW[i],0)+melt*(CW[0]*30+8))+'°F'],...P.air===2?[['Depth',Math.max(0,sea.y-P.y).toFixed(0)+' m']]:P.fly?[['Height',Math.max(0,P.y-sea.y).toFixed(0)+' m']]:[]])}return}
  if(!s){show([['Walk to a column','…']]);return}map.pin.position.set(s.x,4.6+Math.sin(T*4)*.15,s.z);show([['City',CITY[s.id]||s.id],['Temperature',s.t+'°F'],['Sky',s.d||'Not reported']]);
  if(s===OBS[0]&&Math.hypot(P.x-MAP.x-s.x,P.z-MAP.z-s.z)<1.8){if(!cold){cold=1;found('map',`${CITY[s.id]}, at ${s.t}°F. These are real station reports from the National Weather Service, taken on the evening of December 28, 2026.`)}}else if(cardId!=='found')cold=0}
function balloon(dt){ride+=dt/(calm?26:38);const k=clamp(ride),up2=ride<1,m=up2?35000*k*k*(1.6-.6*k):35000*(1-sst(1,1.24,ride)),y=8+Math.pow(m/35000,.62)*480,far=Math.pow((y-8)/480,1.4);
  const g=bal.g;g.position.set(BAL.x+far*300,y-.8,BAL.z-far*470);bal.env.visible=up2;bal.chute.visible=!up2;bal.env.scale.setScalar(1+3.6*k);const rope=5+6*k;bal.env.position.y=rope+.1+1.5*(1+3.6*k);bal.line.scale.y=rope/5;bal.line.position.y=.1+rope/2;bal.line.visible=up2;g.rotation.z=Math.sin(T*1.3)*.05;
  me.g.position.set(g.position.x,g.position.y+.35,g.position.z);me.g.rotation.y=yaw+Math.PI;me.la.rotation.x=me.ra.rotation.x=Math.PI;me.ll.rotation.x=Math.sin(T*2)*.25;me.rl.rotation.x=-me.ll.rotation.x;
  const [t,p]=isa(m);show([['Altitude',m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km'],['Air',Math.round(t)+'°C'],['Pressure',(p<10?p.toFixed(1):Math.round(p))+' mb']]);
  const Q=[[5600,'Half of the air is now below you'],[8850,'Higher than Mount Everest'],[11500,'The stratosphere. The air has stopped getting colder'],[20000,'About 95% of the air is now below you'],[30000,'The balloon has swelled to many times its size']];
  if(ride<dt)sent=0;while(up2&&sent<Q.length&&m>Q[sent][0])say(Q[sent++][1],4.5);if(!up2&&sent<9){sent=9;say('Pop! The parachute is open',4)}
  if(ride>=1.25){end();yaw=.05;pitch=.24;jump=1;found('balloon')}return m}
function end(){mode='walk';P.x=84;P.z=-136;P.y=7;P.h=0;bal.g.position.set(BAL.x,7.2,BAL.z);bal.g.rotation.z=0;bal.env.visible=true;bal.chute.visible=false;bal.env.scale.set(1,1.12,1);bal.env.position.y=6.6;bal.line.visible=true;bal.line.scale.y=1;bal.line.position.y=2.6;show(null);near=LOG[2]}
function dive(dt,ix,iy){const u=(up||K.q||K[' ']?1:0)-(dn||K.z||K.shift||K.c?1:0);sv.h-=ix*dt*1.1;atVent=Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<17&&sv.y<height(VENT.x,VENT.z)+16;if(dragged<=0){const w=atVent?Math.atan2(sv.x-VENT.x,sv.z-VENT.z):sv.h+Math.PI;yaw+=Math.atan2(Math.sin(w-yaw),Math.cos(w-yaw))*(1-Math.exp(-dt*2.5))}
  sv.v=mix(sv.v,-iy*11,1-Math.exp(-dt*1.6));sv.vy=mix(sv.vy,u*8,1-Math.exp(-dt*2));const nx=clamp(sv.x+Math.sin(sv.h)*sv.v*dt,-520,-302),nz=clamp(sv.z+Math.cos(sv.h)*sv.v*dt,-120,200);
  if(height(nx,nz)+2.4<sv.y||height(nx,nz)<=height(sv.x,sv.z)){sv.x=nx;sv.z=nz}else sv.v*=.5;sv.y=clamp(sv.y+sv.vy*dt,Math.min(-1.2,height(sv.x,sv.z)+2.4),-.6);
  if(Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<6.5&&sv.y<height(VENT.x,VENT.z)+14){const a=Math.atan2(sv.x-VENT.x,sv.z-VENT.z);sv.x=VENT.x+Math.sin(a)*6.5;sv.z=VENT.z+Math.cos(a)*6.5}
  deep.sub.position.set(sv.x,sv.y,sv.z);deep.sub.rotation.set(-sv.vy*.035,sv.h,0,'YXZ');deep.prop.rotation.z+=dt*(3+Math.abs(sv.v)*2);
  const d=depthM(sv.y);show([['Depth',Math.round(d)+' m'],['Pressure',Math.round(1+d/10)+' atm'],['Zone',d<200?'Sunlight':d<1000?'Twilight':'Midnight']]);
  const at=Math.hypot(sv.x-VENT.x,sv.z-VENT.z)<17&&sv.y<height(VENT.x,VENT.z)+16,mh=mods.reduce((a,m)=>a||m.dive&&m.dive(sv),null),id=mh?mh.id:at?'sample':sv.y>-2.5&&Math.hypot(sv.x+314,sv.z-73)<14&&T-sv0>6?'home':'';
  if(cardId!=='found'&&cardId!==id){if(mh)setCard(mh.h,'',mh.a);else if(id==='sample')setCard('<h2>A black smoker</h2><p>That is not smoke. It is seawater, heated by magma under the sea floor and black with minerals.</p>','',[['Take a reading',()=>found('vent')],['Back to the dock',()=>fade(leave)]]);
    else if(id==='home')setCard('<h2>Dock</h2><p>Climb out here, or keep exploring.</p>','',[['Climb out',()=>fade(leave)]]);else setCard();cardId=id}
  return d}
let sv0=0,atVent=false,lift=0;const board0=board;SPOT.vent.a=()=>[['Climb aboard',()=>{sv0=T;fade(()=>{board0();sv0=T})}]];
const WIN0=found;
let last=performance.now(),t0=0,slow=0,frames=0;
function frame(now){requestAnimationFrame(frame);let dt=clamp((now-last)/1000,0,.05);last=now;step(dt)}
function step(dt){T+=dt;U.t.value=T;if(quiet)warp+=dt*1000;{const c=clock();W=c/1000%7200;dw=clamp((c-was)/1000,0,2);was=c}dragged-=dt;if(sayT>0&&(sayT-=dt)<=0)$('hint').hidden=true;
  let ix=st.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),iy=st.y+(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);const playing=!$('play').hidden;if(G.tour)ix=iy=0;
  ISLE.tick(W);ISLE.open.value=room?.08:1;for(const m of mods)m.always&&m.always(dt);tickWave(dt);melt=mix(melt,meltTo,1-Math.exp(-dt*(meltTo<melt?1.6:1.1)));sea.y=melt*4.4;ice.set(melt,T);if(melt>.93&&near&&near.id==='ice'&&cardId==='ice'&&!iceWin){iceWin=1;const keep=meltTo;found('ice');meltTo=keep;cine=1;jump=1}if(melt<.5)iceWin=0;
  U.sea.value=sea.y;U.ts.value.set(sea.on,sea.recede,sea.amp,sea.wx);
  globe.turn(dt);ex.mini.rotation.y+=dt*.3;ex.spin.rotation.y=W*.5%TAU;map.tick(T);deep.tick(T);afloat(beach.buoy,3.4,3.4);
  {const w=mode==='walk'&&!room,a=w&&!!P.air;if(!w)P.fly=P.air=0;document.body.classList.toggle('air',a);$('fly').hidden=!w||!!G.camera||!!cine;$('fly').textContent=P.fly?'Land':'Fly';if(mode!=='sub'){$('lift').hidden=!a;if(!a)up=dn=0}$('up').textContent=mode==='sub'?'Rise':'Up';$('dn').textContent=mode==='sub'?'Dive':'Down'}
  let alt=0,dep=0;me.g.visible=mode!=='sub'&&mode!=='fly';deep.snow.visible=mode==='sub'&&sv.y<-3||uw();
  if(playing&&mode==='walk')walk(dt,ix,iy);else if(mode==='balloon')alt=balloon(dt);else if(mode==='rail')ride2(dt);else if(mode==='fly')fly(dt,ix,iy);else if(mode==='sub')dep=dive(dt,ix,iy);else if(G.modes[mode]){me.g.visible=false;alt=G.modes[mode](dt,ix,iy)||0}
  if(mode!=='sub'&&!room){deep.sub.position.set(-304.5,waterAt(-304.5,71)-.35,71);deep.sub.rotation.set(0,.22,0);deep.lamp.intensity=0}
  document.body.classList.toggle('ride',mode==='balloon'||mode==='rail'||!!G.ride);if(playing){stations();onMap();for(let i=later.length;i--;)if(T>later[i][0])later.splice(i,1)[0][1]();for(const m of mods)m.tick&&m.tick(dt,T)}
  {const fw=mode==='fly'?fl.air:null,g=fw?[0,0,.6,0,.4]:G.airs?G.airs:playing&&!room&&mode!=='balloon'&&mode!=='sub'?climate(cine?160:P.x,cine?120:P.z):[0,0,0,0,1],k=1-Math.exp(-dt*(jump?60:1.8));CW=CW.map((v,i)=>v+(g[i]-v)*k);const live=playing&&!fw&&!G.airs&&!room&&!G.space&&(mode==='walk'||mode==='rail');real+=((live?1:0)-real)*k;reef.set(melt);clouds.visible=!below&&(!fw||fw.band+fw.wall+fw.eye<.25);wx.storm.visible=true;wx.off=G.space||globe.eye||uw()||mode==='walk'&&!G.tour&&HOUSE.over(cam.position.x,cam.position.z)&&cam.position.y<HOUSE.Y+HOUSE.ROOF||mode==='sub'&&sv.y<-2;if(room||G.space||globe.eye||G.tour&&G.tour.wide>.4)clouds.visible=false;wx.wind[0]=air('wx');wx.wind[1]=air('wz');{const v=Math.hypot(...wx.wind),q=Math.min(1.5,v*.055)/Math.max(v,.01);SWAY.value.set(wx.wind[0]*q,wx.wind[1]*q,calm?0:W)}wx.tick(T,cam,air('snow')*(1-melt*.8),fw?fw.band*.7+fw.wall*1.4:air('wet')*(1+melt*.7));rail.set(clock())}
  /* camera */
  if(!playing){const a=T*(calm?0:.04)-.75;cp.set(Math.sin(a)*(innerWidth<innerHeight?400:320),innerWidth<innerHeight?190:135,Math.cos(a)*(innerWidth<innerHeight?400:320));ct.set(0,innerWidth<innerHeight?-60:-14,0);cam.position.copy(cp)}
  else if(cine){cam.position.set(212+Math.sin(T*.2)*4,16,160);ct.set(156,4,122);cp.copy(cam.position);jump=1}
  else if(G.camera){G.camera(cam,ct,dt);cp.copy(cam.position);jump=1}
  else{const s=mode==='sub',b=mode==='balloon',y3=mode==='fly',sd=y3&&fl.ph==='drop',f=sd?tmp.copy(hur.sonde.position).setY(hur.sonde.position.y+2):s?tmp.set(sv.x,sv.y+1.5,sv.z):y3?tmp.copy(me.g.position).setY(me.g.position.y+5):tmp.copy(me.g.position).setY((mode==='walk'?P.y:me.g.position.y)+(b?3+ride*3:P.air?1.1:1.9)),D=sd?13:y3?(innerWidth<innerHeight?46:38):mode==='rail'?14:s?(atVent?19:13):b?13+clamp(ride)*12:zoom,pt=b?clamp(pitch+.1,-.6,.55):pitch;
    const want=new V(f.x+Math.sin(yaw)*Math.cos(pt)*D,f.y+Math.sin(pt)*D,f.z+Math.cos(yaw)*Math.cos(pt)*D);
    if(room)room.cam(want);else if(uw()){const g=height(want.x,want.z)+.7;want.y=Math.min(Math.max(want.y,g),waterAt(want.x,want.z)-.9)}else if(!b){const fl=s?height(want.x,want.z)+1:Math.max(Math.max(...[[0,0],[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>height(want.x+a,want.z+b)))+1.5,!s&&map.floor&&Math.abs(want.x-MAP.x)<23&&Math.abs(want.z-MAP.z)<15?MAP.y+1+map.floor(want.x,want.z):-99,waterAt(want.x,want.z)+.9);if(want.y<fl)want.y=fl;if(s&&sv.y<-3)want.y=Math.min(want.y,-1.1)}
    const wall=mode==='walk'&&!room;
    // From a seat you look out over your own head
    if(P.sit&&wall){const c=Math.cos(pitch),d=[Math.sin(yaw),Math.cos(yaw)];want.set(P.x+d[0]*1.7,P.y+2.25,P.z+d[1]*1.7);f.set(want.x-d[0]*c*9,want.y-Math.sin(pitch)*9,want.z-d[1]*c*9)}else if(wall)HOUSE.cam(f,want);
    if(globe.in)globe.view(f,want,yaw,pitch);
    const k=b||jump?1:1-Math.exp(-dt*9);cp.lerp(want,k);ct.lerp(f,b||jump?1:1-Math.exp(-dt*14));jump=0;if(wall&&!P.sit)HOUSE.cam(f,cp);cam.position.copy(cp);if(shake>0){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}}
  cam.lookAt(ct);{const c=playing&&!$('card').hidden&&!folded&&!(near&&near.id==='globe'&&mode==='walk'),h=innerHeight,w=innerWidth;lift+=((G.tour?G.tour.lift:c?(w<h?.17:.13):0)-lift)*(1-Math.exp(-dt*5));cam.setViewOffset(w,h,0,lift*h,w,h)}
  // Low over the water, draw things right up to the camera, or the nearest wave is cut away
  if(mode!=='offshore'){const n=!G.camera&&mode==='walk'&&!room&&cam.position.y-waterAt(cam.position.x,cam.position.z)<4&&height(cam.position.x,cam.position.z)<sea.y||mode==='walk'&&!G.camera&&HOUSE.over(P.x,P.z,12)?.4:globe.eye?.3:1.5;if(cam.near!==n){cam.near=n;cam.updateProjectionMatrix()}}
  /* light and air */
  const swim=mode==='walk'&&!room,uy=G.tour?cam.position.y*.62:swim?P.y*.62:sv.y,under=(mode==='sub'||swim)&&cam.position.y<(swim?waterAt(cam.position.x,cam.position.z):sea.y)-.3,h=clamp(alt/35000);
  below=under;if(under){const a=clamp(-uy/22),b=clamp((-uy-18)/30);low.copy(COL.w0).lerp(COL.w1,a).lerp(COL.w2,b);S.fog.near=mix(8,3,b);S.fog.far=mix(105,46,b);SKY.top.value.copy(low);SKY.low.value.copy(low);SKY.glow.value=0;SKY.star.value=0;hemi.intensity=mix(1.5,.3,Math.max(a*.75,b));sun.intensity=mix(1.4,0,clamp(-uy/20));deep.lamp.intensity=swim?0:mix(0,420,clamp((-sv.y-8)/22));deep.glow.intensity=b*380;deep.snow.position.set(cam.position.x,cam.position.y,cam.position.z)}
  else{const e=sst(0,.5,h);top2.copy(blend('top')).lerp(COL.hi,sst(0,.35,h)).lerp(COL.space,sst(.3,.9,h));low.copy(blend('low')).lerp(A('#7fb6d6'),e);const far=air('far')*(playing&&mode!=='balloon'?1+(G.tour?G.tour.wide*1.6:0):1.7);S.fog.near=mix(far*.16,900,e);S.fog.far=mix(far,4800,e);SKY.top.value.copy(top2);SKY.low.value.copy(low);const grey=air('grey');SKY.glow.value=1-grey*.85;SKY.star.value=sst(.55,1,h);hemi.intensity=1.5-grey*.35+(G.twins?G.twins.flash()*air('bolt'):0);sun.intensity=air('sun');deep.glow.intensity=0}
  if(mode==='fly'){const w=fl.air,B=w.band*(1-w.wall),L=x=>Math.log(x);low.lerp(FC.band,B*.85).lerp(FC.wall,w.wall).lerp(FC.eye,w.eye);top2.lerp(FC.bandT,B*.9).lerp(FC.wall,w.wall).lerp(FC.eyeT,w.eye);SKY.top.value.copy(top2);SKY.low.value.copy(low);
    const far=Math.exp(mix(mix(mix(L(3000),L(950),B),L(85),w.wall),L(1900),w.eye));S.fog.near=far*mix(.14,.05,w.wall);S.fog.far=far;const d=Math.max(B*.75,w.wall);hemi.intensity=mix(1.5,.75,d);sun.intensity=mix(2.7,.25,d);SKY.glow.value=1-d;hur.lit.value=mix(.92,.62,d)+w.eye*.08}
  if(G.dark&&mode==='walk'){const n=G.dark;low.lerp(FC.band,n);top2.lerp(FC.bandT,n);SKY.top.value.copy(top2);SKY.low.value.copy(low);SKY.glow.value*=1-n;hemi.intensity*=1-.35*n;sun.intensity*=1-.8*n}
  if(G.sight){S.fog.near=G.sight*.2;S.fog.far=G.sight}// how far you can see from a boat offshore
  if(G.space){low.set('#010208');SKY.top.value.set('#010208');SKY.low.value.copy(low);SKY.glow.value=0;SKY.star.value=1;S.fog.near=2600;S.fog.far=4300;hemi.intensity=.9;sun.intensity=2}
  if(G.night>.001&&!under&&!G.space&&mode!=='fly'){const n=G.night;top2.lerp(NT,n);low.lerp(NL,n);SKY.top.value.copy(top2);SKY.low.value.copy(low);SKY.glow.value*=1-n;SKY.star.value=Math.max(SKY.star.value,n);hemi.intensity*=1-.6*n;sun.intensity*=1-.88*n}
  S.fog.color.copy(low);U.fogC.value.copy(low);U.fogR.value.set(S.fog.near,S.fog.far);sky.position.copy(cam.position);
  const c=playing?(mode==='sub'?tmp.set(sv.x,sv.y,sv.z):me.g.position):tmp.set(0,7,0);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(U.sun.value,130);const e=playing?60:330;if(sun.shadow.camera.right!==e){Object.assign(sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e});sun.shadow.camera.updateProjectionMatrix()}
  if(room&&playing)room.light();
  // In the auditorium only the hall is drawn, and the clouds aren't even worked out. Offshore the island is left out, but the weather (air) stays
  if(quiet)return;drawSigns();const shut=solo&&solo.userData.stay;if(!shut)sky2(dt);const hid=solo?S.children.filter(c=>c.visible&&c!==solo&&c!==sky&&!c.isLight&&c!==me.g&&c!==deep.sub&&c.renderOrder!==2&&c!==sun.target&&!(shut?c.userData.stay:c.userData.air)):[];for(const c of hid)c.visible=false;R.render(S,cam);for(const c of hid)c.visible=true;
  if(++frames===120){const f=(performance.now()-t0)/120;if(f>34){R.setPixelRatio(Math.min(devicePixelRatio,1));if(f>50)R.shadowMap.enabled=false;fit()}}if(frames===1)t0=performance.now()}
// The clouds over open water follow the weather around you, and each land's follow its own
function sky2(dt){const q=clouds.sky,on=$("play").hidden===false;q.cover=air('deck');q.high=air('high');q.wet=air('wet');q.base=clouds.baseOf(air('base'));q.wind=wx.wind;q.far=S.fog.far;q.part=clamp(G.night);q.back=mix(q.back,on?0:1,jump||!on?1:1-Math.exp(-dt*1.5));q.flash=G.twins?G.twins.flash():0;q.spot=Math.floor(W/7);clouds.draw(R,cam,{sun,hemi,dt,own:wx.storm.visible})}
let jump=1,iceWin=0,quiet=0;
function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?68:58;cam.updateProjectionMatrix()}addEventListener('resize',fit);fit();
// One picture from straight above becomes the map in the field log
{const o=new THREE.OrthographicCamera(-355,355,235,-235,1,600),pr=R.getPixelRatio();o.position.set(35,300,-5);o.up.set(0,0,-1);o.lookAt(35,0,-5);clouds.visible=false;S.fog.near=U.fogR.value.x=4000;S.fog.far=U.fogR.value.y=5000;sun.position.copy(U.sun.value).multiplyScalar(400);Object.assign(sun.shadow.camera,{left:-370,right:370,top:370,bottom:-370,far:900});sun.shadow.camera.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(1420,940,false);R.render(S,o);G.setChart(R.domElement.toDataURL('image/jpeg',.85));R.setPixelRatio(pr);clouds.visible=true;fit()}
drawLog();$('go').disabled=false;$('go').textContent=got.size?'Go back to the island':'Step onto the island';
function enter(f){fade(()=>{$('start').hidden=true;$('play').hidden=false;jump=1;yaw=1.5;view.focus({preventScroll:true});f&&f()})}
$('go2').disabled=false;$('go').onclick=()=>enter(()=>{say(matchMedia('(pointer:coarse)').matches?'Use the round pad to walk. Drag anywhere to look':'Walk with W A S D or the arrow keys. Drag to look',7)});
window.meteora={R,S,P,key(k,v){K[k]=v},run(s,f){quiet=1;for(let t=0;t<s;t+=.05){f&&f();step(.05)}quiet=0;step(.01)},sv:()=>sv,step,set(o){if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch;if('melt'in o)meltTo=o.melt;if('ride'in o)ride=o.ride;jump=1},fl:()=>fl,G,state:()=>({mode,T,ride,melt,near:near&&near.id,cardId,got:[...got],ts:ts&&ts.t})};
requestAnimationFrame(frame);
}
