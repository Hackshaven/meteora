// The guided tour. Each stop flies the camera to one activity, says what it is and why it matters, and lets you drop in and try it.
MODS.push(G=>{
  const {S,P,LOG,$}=G,L=id=>LOG.find(l=>l.id===id);
  // v: where the camera looks (x, y, z), which side it stands on (radians, 0 is south), how far back and how much higher
  const STOPS=[
    {t:'Welcome to Meteora',g:'The whole island',p:'Five lands with five climates share one island. This tour stops at every activity, and you can drop in and try any of them.',w:'Change one place and the others feel it, just like the real planet.',v:[30,0,-10,.5,330,190],wide:1},
    {id:'globe',g:'Meteora Plaza',p:'A giant globe shows the Earth as it is right now, with tonight\'s city lights. Use the kiosk to load one of more than 170 datasets.',w:'NOAA invented Science On a Sphere so people could see the whole planet at once.',v:[-42,24,0,1.45,58,-6]},
    {id:'fcst',g:'Meteora Plaza',p:'The balloon, the hurricane flight, the satellite and the ocean buoy all feed one storm forecast here. Then you choose who to warn.',w:'A sharper forecast can warn one town instead of a whole coast.',v:[66,13,54,-1.15,40,9]},
    {id:'sun',g:'Meteora Plaza',p:'Start a shift on the day the Sun erupts. Decide who needs a call before the storm reaches Earth.',w:'NOAA forecasters watch the Sun around the clock for astronauts, airlines and power companies.',v:[-20,14,-114,.45,36,8]},
    {id:'rings',g:'Meteora Plaza',p:'An old pine kept a ring for every year. Slide along its rings and find the driest ten years.',w:'Trees remember droughts from long before anyone measured rain.',v:[63,12.5,-61,-1.85,21,3]},
    {id:'ice',g:'Ice Bay',p:'Drag a slider to warm the climate and watch the glacier melt. Then visit the other lands to see what changed.',w:'What happens in the Arctic does not stay there.',v:[-128,12,-160,-.35,84,26]},
    {id:'core',g:'Ice Bay',p:'Drill down through the ice and read the air trapped inside it. Each step carries the Mauna Loa line further back, for a thousand years.',w:'Ice holds real samples of old air, so we can see what was normal.',v:[-127,8,-67,-.1,25,8]},
    {id:'beaver',g:'Ice Bay',p:'One beaver family lives at the edge of the tundra. Warm things up and new ponds appear. Look for the caribou nearby too.',w:'Beavers really are spreading north, and their ponds help thaw frozen ground.',v:[-178,6,-51,-.75,27,12]},
    {id:'harbor',g:'Ice Bay',p:'Three short jobs wait here: sort a crab catch, get help for a tangled whale, and plant coral on the reef.',w:'NOAA looks after fish, whales and reefs as well as the weather.',v:[-228,5,-20,.95,44,14]},
    {id:'kelp',g:'Ice Bay',p:'Otters eat urchins, urchins eat kelp, and orcas sometimes eat otters. Add or remove one and see what happens to the rest.',w:'Take away one animal and a whole forest can disappear.',v:[-268,-8.5,-77,.75,21,4]},
    {id:'loa',g:'Coral Coast',p:'Ride up to the rim of the volcano, then replay the carbon dioxide record and watch it rise and fall with the seasons.',w:'This long record shows the planet breathing, and the air changing.',v:[-196,24,66,.75,72,20]},
    {id:'vent',g:'Coral Coast',p:'Climb into the yellow submarine and dive past the last of the sunlight to a hot vent on the sea floor.',w:'Life down there runs on chemicals instead of sunlight.',v:[-303,1,72,.9,27,9]},
    {id:'rov',g:'Coral Coast',p:'Read a sonar map, pick a shape, and send a robot down to find out what it is.',w:'It is modeled on a shipwreck a NOAA team found by surprise in 2019.',v:[-241,9,94,-.9,27,9]},
    {id:'seal',g:'Coral Coast',p:'A monk seal is asleep on the beach. Take its picture without waking it, and stay behind the white line.',w:'Fifty feet is the distance NOAA asks people to keep in Hawaii.',v:[-214,3,137,.55,24,9]},
    {id:'fish',g:'Coral Coast',p:'Slip into the lagoon and slow down. The fish get used to you and swim along, and a sea turtle passes by.',w:'A healthy reef is a crowded place.',v:[-147,-1.4,128,3.7,10,.4]},
    {id:'sat',g:'Storm Coast',p:'Count down, ride along with the rocket, and put a weather satellite into orbit.',w:'From up there, one satellite watches a storm from the day it forms.',v:[-30,24,186,-.75,62,8]},
    {id:'wave',g:'Storm Coast',p:'Feel the ground shake, watch the sea pull back, and get to high ground before the wave arrives.',w:'Shaking or a sudden low sea means go now. Do not wait to be told.',v:[186,5,117,-2.05,46,15]},
    {id:'dart',g:'Storm Coast',p:'Swim down to the sensor that feeds the orange buoy, then send a tsunami over and watch the reading jump.',w:'The deep-ocean sensors tell forecasters a wave is on its way.',v:[272,-10,130,.75,20,5]},
    {id:'flight',g:'Prairie Airfield',p:'Take a seat on the P-3 and fly through the wall of a hurricane and into the eye. It takes about two minutes.',w:'These flights measure the parts of a storm nothing else can reach.',v:[150,9,-150,-1.35,42,12]},
    {id:'tor',g:'Prairie Airfield',p:'Watch the radar as a storm crosses the prairie, and choose the moment to warn the town.',w:'Warn too late and people have no time. Warn for nothing and they may not listen again.',v:[309,8,-159,-1.05,40,11]},
    {id:'map',g:'Prairie Airfield',p:'Walk across the country as it is right now. Zoom in until the mountains reach your waist, or find the coldest city.',w:'Every forecast starts with readings like these.',v:[150,9,-108,.45,48,24]},
    {id:'echo',g:'Prairie Airfield',p:'NOAA radars scan the sky in slices. Stacked over the land, the slices turn into storms you can walk around. Find the tallest one.',w:'How tall a storm grows helps forecasters judge how dangerous it is.',v:[150,9,-108,-.5,44,20]},
    {id:'balloon',g:'Prairie Airfield',p:'Hang on to a weather balloon and ride it to the edge of space. The sky goes dark on the way up.',w:'Balloons like this go up twice a day, all over the world.',v:[84,13,-148,-1,34,8]},
    {t:'Now it is yours',g:'The whole island',p:'Walk, fly, swim or take the monorail. Someone also hid a locked chest in each land, and the first clue is back at the plaza.',w:'The best way to learn about the planet is to go and look.',v:[20,0,0,-.6,330,180],wide:1}];
  const card=document.createElement('section');card.id='tour';card.hidden=true;card.setAttribute('aria-label','Guided tour');const back=document.createElement('button');back.id='tback';back.hidden=true;back.textContent='Back to the tour';$('play').append(card,back);
  let i=-1,save=0,paused=0,k=1,dur=1,ox=0,op=0,age=0,snap=1;const a0=new V(),t0=new V(),a1=new V(),t1=new V(),off=new V();
  const esc=G.esc,ground=(x,z)=>Math.max(height(x,z)+1.6,-1e3);
  const aim=()=>{const v=STOPS[i].v,tall=innerWidth<innerHeight,d=v[4]*(tall?STOPS[i].wide?1.45:1.22:1);t1.set(v[0],v[1],v[2]);const a=v[3]+ox,e=Math.atan2(v[5],v[4])+op,q=d/Math.cos(Math.atan2(v[5],v[4]));a1.set(v[0]+Math.sin(a)*Math.cos(e)*q,v[1]+Math.sin(e)*q,v[2]+Math.cos(a)*Math.cos(e)*q);
    const wet=v[1]<-1,g=ground(a1.x,a1.z);if(a1.y<g)a1.y=g;if(wet)a1.y=Math.min(a1.y,waterAt(a1.x,a1.z)-1);else a1.y=Math.max(a1.y,waterAt(a1.x,a1.z)+1.2)};
  const put=l=>{P.x=l.x;P.z=l.z;P.fly=P.air=0;P.v=P.vy=0;P.y=l.y??G.floor(l.x,l.z,-50);P.h=l.look+Math.PI;G.near=null;G.card()};
  function fly(c,t,dt){if(snap){snap=0;k=1}age+=dt;if(!G.calm)ox+=dt*.012*Math.cos(age*.12);aim();k=Math.min(1,k+dt/dur);const e=k*k*(3-2*k);if(k>=1){c.position.copy(a1);t.copy(t1);return}
    const d=Math.hypot(a1.x-a0.x,a1.z-a0.z);c.position.lerpVectors(a0,a1,e);c.position.y+=Math.sin(e*Math.PI)*Math.min(70,d*.28);const g=ground(c.position.x,c.position.z);if(c.position.y<g)c.position.y=g;t.lerpVectors(t0,t1,sst(0,.85,e))}
  function to(n,cut){const first=i<0;if(!first&&!cut&&!G.calm){a0.copy(G.cam.position);t0.copy(G.look)}i=save=n;ox=op=0;age=0;const s=STOPS[i],l=s.id&&L(s.id);aim();const jump=()=>{put(l||{x:46,z:12,look:1.5});snap=1};
    if(first||cut||G.calm)jump();else{put(l||{x:46,z:12,look:1.5});k=0;dur=clamp(a0.distanceTo(a1)/62,1.4,4.2)}
    const done=l&&G.got().has(l.id),end=i===STOPS.length-1;card.innerHTML=`<div class="ttop"><span>Stop ${i+1} of ${STOPS.length}</span><span class="tland">${s.g}</span><button id="tend">End tour</button></div><div class="tbar"><i style="width:${(i+1)/STOPS.length*100}%"></i></div><h2 tabindex="-1">${l?l.n:s.t}${done?' <small>Done</small>':''}</h2><p>${s.p}</p><p class="twhy"><b>Why it matters:</b> ${s.w}</p><div class="tfoot"><button id="tprev"${i?'':' disabled'}>Back</button>${l?'<button id="ttry">Try it</button>':''}<button id="tnext" class="go">${end?'Start exploring':i?'Next':'Start the tour'}</button></div>`;
    card.scrollTop=0;card.querySelector('h2').focus({preventScroll:true})}
  function start(n=paused?save:0){if(G.tour)return;if(G.mode!=='walk'||G.room||G.ts()||G.busy)return G.say(G.ts()?'Get to high ground first':'Finish this first, then take the tour',4);G.stop();G.drop();G.guide&&G.guide(null);if(!$('log').hidden)$('logb').click();G.say('');G.tour=tour;paused=0;back.hidden=true;card.hidden=false;document.body.classList.add('touring');G.camera=fly;i=-1;to(n)}
  function leave(l){G.tour=null;G.camera=null;card.hidden=true;document.body.classList.remove('touring');put(l);G.yaw=l.look;G.pitch=.24;G.jump();$('view').focus({preventScroll:true});G.drawLog()}
  const tour={get wide(){return STOPS[i].wide?sst(.5,1,k):0},get lift(){const h=innerHeight;return clamp((card.offsetHeight+16)/2/h,0,.27)},drag(x,y){ox-=x*.005;op=clamp(op+y*.004,-.45,.8)}};
  const act={tend(){save=0;paused=0;leave(L('globe')&&{x:46,z:12,look:1.5});G.say('The tour is in the field log if you want it again',5)},tprev(){if(i)to(i-1)},tnext(){if(i<STOPS.length-1)return to(i+1);act.tend()},ttry(){const l=L(STOPS[i].id);G.fade(()=>{paused=1;leave(l)})}};
  card.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&act[b.id])act[b.id]()});
  back.onclick=()=>G.fade(()=>{start()});
  addEventListener('keydown',e=>{if(!G.tour||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight'&&i<STOPS.length-1)act.tnext();else if(e.key==='ArrowLeft')act.tprev();else if(e.key==='Escape')act.tend()});
  $('go2').onclick=()=>G.enter(()=>start(0));
  G.startTour=start;G.tourStops=STOPS;
  return{LOGHTML:()=>`<button id="tourgo">${save&&paused?'Back to the tour':'Take the tour'}</button>`,wipe(){save=0;paused=0},
    tick(){back.hidden=!(paused&&!G.tour&&G.mode==='walk'&&!G.room&&!G.ts()&&!G.busy&&!G.camera);document.body.classList.toggle('tpause',!back.hidden)}};
});
