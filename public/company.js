// Visiting together: other people walk around as you do, you can wave to each other, and anyone can lead a group tour.
// There's no chat, and names come from the lists below, so there is nothing to moderate. src/park.mjs is the other end.
MODS.push(G=>{
  const {S,P,me,$}=G,KEY='meteora-alone',TINT=[['Coral','#ff6a3d'],['Teal','#12a594'],['Violet','#8257d8'],['Green','#4d9b2f'],['Blue','#2b7de0'],['Rose','#e0457b']],KIND=['Otter','Heron','Turtle','Seal','Puffin','Orca','Beaver','Caribou','Pelican','Dolphin','Crab','Osprey'];
  const nameOf=i=>TINT[i%6][0]+' '+KIND[i/6|0],tint=i=>TINT[i%6][1],now=()=>performance.now();
  const crowd=new THREE.Group();crowd.userData.stay=1;S.add(crowd);const all=new Map(),bodies=[];// bodies wait here to be used again
  let id=-1,ws=null,off=false,tries=0,again=0,seen=0,sent=[],sentAt=0,force=1,waved=-9,joined=0,skip=new Set(),met=0;try{off=!!localStorage.getItem(KEY)}catch{}
  // Exhibits everyone sees alike. Each one says what it shows (get), and shows what others chose (set).
  // One marked event happens once, like a tsunami, so it's sent the moment it starts
  const SH=()=>['globe','map','melt','wave','launch','storm','night','kelp','replay'].map(k=>G.shares[k]);
  // Your part in a group tour: lead is you, otherwise id is the guide you follow
  let group=null;
  const mine=[];me.g.traverse(m=>{if(m.isMesh&&m.material.color.getHexString()==='ff6a3d')mine.push(m.material)});

  /* The line to everyone else */
  const send=(...m)=>{if(ws&&ws.readyState===1&&id>=0)ws.send(JSON.stringify(m))};
  function open(){clearTimeout(again);if(off||ws||document.hidden)return;let s;try{s=new WebSocket(location.origin.replace(/^http/,'ws')+'/together')}catch{return}ws=s;seen=now();
    s.onmessage=e=>{if(s!==ws)return;seen=now();if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch{return}hear(m)};
    s.onclose=()=>{if(s===ws)shut(1)}}
  function shut(retry){const s=ws;ws=null;id=-1;if(s)try{s.close()}catch{}for(const o of [...all.values()])drop(o);if(retry&&!off){tries++;clearTimeout(again);again=setTimeout(open,Math.min(300,2**tries)*1000*(.7+Math.random()*.6))}crew()}
  setInterval(()=>{if(!ws)return;if(now()-seen>60000)return shut(1);if(ws.readyState===1)ws.send('ping')},25000);
  let nap=0;document.addEventListener('visibilitychange',()=>{clearTimeout(nap);if(document.hidden)nap=setTimeout(()=>shut(),20000);else if(!joined)return;else{for(const e of SH())e.was=0;if(!ws)open();else if(ws.readyState===1){const t=seen;ws.send('ping');nap=setTimeout(()=>{if(seen===t){shut();open()}},5000)}}});

  function hear([k,i,...v]){
    if(k==='hi'){id=i;if(v[2])G.sync(v[2]);tries=0;force=1;for(const r of v[0])place(add(r[0]),r.slice(1));paint();if(group){if(group.lead)send('g',group.stop,group.free);else if(all.has(group.id))send('f',group.id);else over('The tour has ended')}
      for(const [k,age,...s] of v[1]||[])take(k,-1,age,s);
      // The Park forgets once it's empty. If you were the only one here, what you chose has to be sent again
      if(!v[0].length)SH().forEach((e,k)=>{if(e.last&&!e.event&&!(v[1]||[]).some(r=>r[0]===k)){e.last.alone=1;e.known=null}});
      if(all.size&&!met){met=1;G.after(8,()=>all.size&&G.say(all.size===1?'Someone else is exploring too. Look for them on the round map':all.size+' other people are exploring too. Look for them on the round map',6))}return crew()}
    if(k==='+'){add(i);force=1;if(!met&&!G.tour){met=1;G.say('Another visitor just arrived',4)}return crew()}
    if(k==='x'||k==='no'){const [n,age,...s]=v;take(n,i,age,s);if(k==='no'&&!SH()[n]?.event&&now()-told>4000){told=now();G.say((i<0?'Someone':nameOf(i))+' is using this right now. Try again in a moment',4)}return}
    const o=all.get(i);if(!o)return;
    if(k==='-'){drop(o);if(group&&!group.lead&&group.id===i)over(nameOf(i)+' has left, so the tour is over');crew()}
    else if(k==='p')move(o,v);
    else if(k==='w'){o.wave=now();if(P.x&&(Math.hypot(o.x-P.x,o.z-P.z)<60||group)&&o.pose!==3&&now()-o.told>15000){o.told=now();G.say(nameOf(i)+' waved',3)}}
    else if(k==='f'){o.f=v[0];if(group&&group.lead)G.tourCtl.redraw();crew()}
    else if(k==='g')guide(o,v[0],v[1])}

  /* Shared exhibits */
  let told=-9e9;function take(k,who,age,s){const e=SH()[k];if(!e)return;e.last={who,s,at:now()-age};e.fresh=1}
  G.adopt=e=>{e.hold=1};// something changed by itself, so keep it to yourself
  // last.alone marks a choice of yours that hasn't been sent, because nobody else was here. It goes out when someone comes
  function exhibits(){const t=now();SH().forEach((e,k)=>{
    if(off||!e.near()){e.was=0;return}if(!e.was){e.was=1;if(e.last)e.fresh=1;else if(e.known===undefined){const s=e.get();if(s)e.known=e.key(s)}}
    if(e.fresh){e.fresh=0;const l=e.last;e.set(l.s,l.at,l.who>=0&&l.who!==id&&t-l.at<4000?nameOf(l.who):'');e.hold=2}
    const s=e.get();if(!s)return;const q=e.key(s);if(e.hold){const own=e.hold===2&&k===0&&s[0]&&s[0]!==e.last.s[0],wait=e.hold===2&&e.last.alone;e.hold=0;if(!own){if(!wait)e.known=q;return}}
    if(q===e.known||t-(e.sent||0)<300)return;e.last={who:id,s,at:t,alone:1};if(e.event)e.known=q;if((all.size||e.event)&&id>=0){send('x',k,...s);e.known=q;e.sent=t;e.last.alone=0}})}

  /* People */
  function add(i){let o=all.get(i);if(o)return o;const b=bodies.pop()||body(),d=document.createElement('div');d.className='who';d.textContent=nameOf(i);d.style.background=tint(i);$('signs').append(d);b.cloth.color.set(tint(i));o={i,b,d,q:[],x:0,y:0,z:0,h:0,v:0,pose:3,step:i,g:-1,free:0,f:-1,wave:-1e9,told:-1e9};all.set(i,o);return o}
  function drop(o){all.delete(o.i);skip.delete(o.i);o.d.remove();o.b.g.visible=false;bodies.push(o.b);if(o.car)crowd.remove(o.car)}
  function body(){const p=makePerson(crowd,'#fefefe');fuse(p.g,[p.la,p.ra,p.ll,p.rl,p.b]);p.g.visible=false;p.cloth=p.b.material;p.g.traverse(m=>{if(m.isMesh&&m.material.color.getHexString()==='fefefe')m.material=p.cloth});return p}
  function place(o,[x,y,z,h,pose,g,free,f]){Object.assign(o,{g,free,f});o.pose=3;move(o,[x,y,z,h,pose])}
  // People are drawn a moment late, so there is always a next place to walk toward
  const LAG=320;
  function move(o,[x,y,z,h,pose]){const t=now(),l=o.q[o.q.length-1];o.train=pose===4?[Math.min(G.rail.N-1,Math.max(0,x|0)),Math.max(0,y|0)%9]:null;if(o.train){o.q=[];o.pose=4;return}if(!l||pose===3||o.pose!==pose&&(pose>3||o.pose>3)||Math.hypot(x-l.x,y-l.y,z-l.z)>(pose>4?60:14))o.q=[{t:t-LAG,x,y,z,h}];else{if(t-l.t>600)o.q.push({...l,t:t-250});o.q.push({t,x,y,z,h});if(o.q.length>12)o.q.shift()}o.pose=pose}
  // Other people's rides are copies of yours
  const RIDE={5:()=>G.bal.g,6:()=>G.sub,7:()=>G.p3.p};function ride(o,dt,py){const k=o.pose>4&&o.pose<8?o.pose:0;if(o.ck!==k){if(o.car)crowd.remove(o.car);o.car=null;o.ck=k;if(k){const c=RIDE[k]().clone(true),cut=[];c.visible=true;c.traverse(m=>{if(m.isLight||m.type==='Object3D'&&m!==c)cut.push(m)});cut.forEach(m=>m.removeFromParent());if(k===7)c.traverse(m=>m.visible=true);if(k===6)c.children.forEach(m=>m.visible=!!m.isMesh);crowd.add(c);o.car=c}}
    const c=o.car;if(!c)return;c.visible=Math.hypot(o.x-G.cam.position.x,o.z-G.cam.position.z)<(k===6?160:1100);const up=dt>0?(o.y-py)/dt:0;o.up=mix(o.up||0,up,1-Math.exp(-dt*3));
    if(k===5){const f=clamp((o.y-8)/480),s=1+3.6*Math.pow(f,.9),[env,line,chute]=c.kids??=[G.bal.env,G.bal.line,G.bal.chute].map(m=>c.children[G.bal.g.children.indexOf(m)]),down=o.up<-2;c.position.set(o.x,o.y-.35,o.z);c.rotation.set(0,0,Math.sin(now()/770)*.05);env.visible=line.visible=!down;chute.visible=down;env.scale.setScalar(s);env.position.y=5.1+6*f+1.5*s;line.scale.y=(5+6*f)/5;line.position.y=.1+(5+6*f)/2}
    else{c.position.set(o.x,o.y,o.z);c.rotation.set(-clamp(o.up/(k===7?78:14),-.4,.4),o.h,0,'YXZ')}}
  function draw(o,dt){const g=o.b.g,t=now()-LAG,q=o.q,py=o.y;if(o.train){ride(o,dt,py);const s=G.rail.seat(...o.train,G.clock());Object.assign(o,s);g.visible=Math.hypot(o.x-G.cam.position.x,o.z-G.cam.position.z)<330;const {la,ra,ll,rl}=o.b;for(const l of [la,ra,ll,rl])l.rotation.set(0,0,0);arm(ra,o.wave);g.rotation.set(0,o.h,0);return g.position.set(o.x,o.y,o.z)}while(q.length>1&&q[1].t<=t)q.shift();const a=q[0],b=q[1];if(!a)return g.visible=false;let k=b?clamp((t-a.t)/Math.max(1,b.t-a.t)):0;const px=o.x,pz=o.z;
    if(b){o.x=mix(a.x,b.x,k);o.y=mix(a.y,b.y,k);o.z=mix(a.z,b.z,k);o.h=a.h+G.turn(a.h,b.h)*k}else{o.x=a.x;o.y=a.y;o.z=a.z;o.h=a.h}
    ride(o,dt,py);const far=Math.hypot(o.x-G.cam.position.x,o.z-G.cam.position.z);g.visible=(o.pose<3||o.pose===5||o.pose===8)&&far<330;if(!g.visible)return;
    if(o.pose===8){const {la,ra,ll,rl}=o.b;ll.rotation.x=rl.rotation.x=-1.45;la.rotation.x=ra.rotation.x=-.5;la.rotation.z=ra.rotation.z=0;arm(ra,o.wave);o.v=0;g.rotation.set(0,o.h,0);return g.position.set(o.x-.1,o.y-.27,o.z)}
    if(o.pose===5){const {la,ra,ll,rl}=o.b;la.rotation.set(Math.PI,0,0);ra.rotation.set(Math.PI,0,0);ll.rotation.x=Math.sin(now()/500)*.25;rl.rotation.x=-ll.rotation.x;g.rotation.set(0,o.h,0);return g.position.set(o.x,o.y,o.z)}
    const sp=dt>0?Math.min(24,Math.hypot(o.x-px,o.z-pz)/dt):0;o.v=mix(o.v,sp,1-Math.exp(-dt*8));let y=o.y;
    // The weather map's mountains depend on how each visitor has zoomed it, so stand on yours
    if(!o.pose&&Math.abs(o.x-MAP.x)<23&&Math.abs(o.z-MAP.z)<15)y=G.floor(o.x,o.z,o.y+1);if(o.pose===2)y+=lift(o.x,o.z,y);
    const {la,ra,ll,rl}=o.b,air=o.pose,wet=air===2,u=Math.min(1,o.v/(wet?5:12)),lean=air?(wet?.35:.1)+u*(wet?1.05:1.15):0;o.lean=mix(o.lean||0,lean,1-Math.exp(-dt*5));
    if(air){o.step+=dt*(wet?3+o.v*.6:1.5);const s=Math.sin(o.step);ll.rotation.x=wet?s*.5:.12+s*.05;rl.rotation.x=wet?-s*.5:.2-s*.05;la.rotation.x=wet?-2.2+Math.cos(o.step*.5)*1.1:mix(.3,-2.9,u);ra.rotation.x=wet?-2.2-Math.cos(o.step*.5)*1.1:.35;la.rotation.z=wet?-.3:-.25*(1-u);ra.rotation.z=wet?.3:.25*(1-u)}
    else{o.step+=o.v*dt*1.5;const s=Math.sin(o.step)*.85*Math.min(1,o.v/6);ll.rotation.x=s;rl.rotation.x=-s;la.rotation.x=-s*.9;ra.rotation.x=s*.9;la.rotation.z=ra.rotation.z=0}
    arm(ra,o.wave);const l=o.lean;g.rotation.set(l,o.h,0,'YXZ');g.position.set(o.x-Math.sin(o.h)*Math.sin(l)*1.1,y+(l>.01?.9-Math.cos(l)*.9:0),o.z-Math.cos(o.h)*Math.sin(l)*1.1)}
  const arm=(a,t)=>{const s=(now()-t)/1000;if(s<2.4){a.rotation.x=Math.PI;a.rotation.z=.25+Math.sin(s*(G.calm?4:11))*.4}};
  function paint(){for(const m of mine)m.color.set(tint(id))}
  const vq=new V();function tags(){const on=(G.mode==='walk'||G.mode==='rail')&&!G.room&&!G.camera,w=innerWidth,h=innerHeight,used=[],l=[...all.values()].map(o=>({o,m:o.b.g.visible?Math.hypot(o.x-P.x,o.z-P.z):1e9})).sort((a,b)=>a.m-b.m);
    l.forEach(({o,m},n)=>{let ok=on&&m<60&&n<8&&(!G.globe.in||G.globe.holds(o));if(ok){vq.set(o.x,o.b.g.position.y+2.7,o.z).project(G.cam);const x=(vq.x+1)/2*w,y=(1-vq.y)/2*h;ok=vq.z<1&&x>60&&x<w-60&&y>90&&y<h*.8&&!(x>w-(w>600?210:190)&&y<(w>600?230:210))&&!used.some(u=>Math.abs(u[0]-x)<104&&Math.abs(u[1]-y)<24);if(ok)used.push([x,y]);if(ok)o.d.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`}o.d.style.visibility=ok?'visible':'hidden'})}

  /* Waving */
  const wb=document.createElement('button');wb.id='wave';wb.hidden=true;wb.textContent='👋';wb.setAttribute('aria-label','Wave');wb.title='Wave (H)';$('play').append(wb);
  function wave(){if(!all.size||now()-waved<1600)return;waved=now();send('w')}G.wave=wave;
  wb.onclick=()=>{wave();$('view').focus({preventScroll:true})};
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h'&&!e.repeat&&e.target.tagName!=='INPUT'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!$('play').hidden)wave()});

  /* Group tours. tour.js flies the camera and draws the card. This keeps the group on the same stop */
  const ask=document.createElement('div');ask.id='invite';ask.hidden=true;ask.innerHTML='<button></button><button aria-label="No thanks">×</button>';$('play').append(ask);
  const guides=()=>[...all.values()].filter(o=>o.g>=0),last=()=>G.tourStops.length-1;
  ask.onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=all.get(ask.g);if(b===ask.lastChild)skip.add(ask.g);else if(o)join(o)};
  function join(o){if(o.g<0||G.tour)return;if(group&&!group.lead&&group.id===o.i)return G.startTour();if(group)return;group={id:o.i,name:nameOf(o.i),stop:Math.min(o.g,last()),free:o.free};if(!G.startTour()){group=null;return}send('f',o.i);crew()}
  function lead(){if(group||id<0)return;group={lead:1,stop:0,free:0};if(!G.startTour(0)){group=null;return}crew()}
  function guide(o,g,free){const was=o.g;o.g=g;o.free=free;crew();if(g<0)skip.delete(o.i);if(!group||group.lead||group.id!==o.i)return;if(g<0)return over(group.name+' has ended the tour');
    const moved=group.free&&!free;group.stop=Math.min(g,last());group.free=free;if(free){if(G.tour)G.tourCtl.explore();G.say(group.name+' is giving everyone time to explore here',6)}else if(G.tour)G.tourCtl.sync();else if(moved||was!==g)G.say('The tour is moving on. Rejoin when you like',5)}
  function over(t){group=null;G.tourCtl.over();G.say(t,5);crew()}
  G.company={get group(){return group},get size(){return group&&group.lead?[...all.values()].filter(o=>o.f===id).length:0},get id(){return id},
    at(n){if(group&&group.lead){group.stop=n;group.free=0;send('g',n,0)}},free(){if(group&&group.lead){group.free=1;send('g',group.stop,1)}},
    leave(){if(!group)return;if(group.lead)send('g',-1,0);else{skip.add(group.id);send('f',-1)}group=null;crew()},wave};

  /* Where it lives in the field log */
  const RIDES={4:'On the monorail',5:'On the balloon',6:'In the submarine',7:'In the P-3',8:'In the auditorium'},dist=o=>o.pose>2?RIDES[o.pose]||'On a ride':Math.round(Math.hypot(o.x-P.x,o.z-P.z))+' m';
  function html(){if(off)return'<h3>Visiting together</h3><p>You are exploring on your own. Nobody can see you.</p><button data-c="on">Explore with others</button>';if(id<0)return`<h3>Visiting together</h3><p>${joined?'Looking for other visitors…':'You will see other visitors once you are on the island.'}</p><button data-c="off">Explore on my own</button>`;
    const l=[...all.values()],g=group?[]:guides();return`<h3>Visiting together</h3><p>You are <b>${nameOf(id)}</b>. ${l.length?l.length===1?'One other person is here.':l.length+' other people are here.':'Nobody else is here right now.'}</p>`
      +g.map(o=>`<button class="go" data-c="join" data-o="${o.i}">Join ${nameOf(o.i)}'s tour</button>`).join('')+(group?`<button data-c="end">${group.lead?'End the group tour':'Leave the group tour'}</button>`:l.length?'<button data-c="lead">Lead a group tour</button>':'')
      +(l.length?'<ul>'+l.map(o=>`<li><button data-c="find" data-o="${o.i}"><i style="background:${tint(o.i)}"></i>${nameOf(o.i)}<small data-d="${o.i}">${dist(o)}</small></button></li>`).join('')+'</ul><p>Choose someone to go to them.</p>':'')+'<button data-c="off">Explore on my own</button><p>Others see where you are and this made-up name. What you change on the island, like the glacier, the globe or the weather map, changes for them too. Nothing is saved.</p>'}
  function crew(){const c=$('crew');if(c)c.innerHTML=html()}
  $('log').addEventListener('click',e=>{const b=e.target.closest('#crew button');if(!b)return;e.stopPropagation();const c=b.dataset.c,o=all.get(+b.dataset.o),shutLog=()=>$('log').hidden||$('logb').click();
    if(c==='on'||c==='off'){off=c==='off';try{off?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch{}if(off){if(group){const t=group;G.company.leave();G.tourCtl.over(t)}shut()}else{tries=0;open()}crew()}
    else if(c==='lead'){shutLog();lead()}else if(c==='join'&&o){shutLog();join(o)}else if(c==='end'){G.company.leave();G.tourCtl.over();shutLog()}else if(c==='find'&&o){shutLog();find(o)}},true);
  G.people=crowd;
  function find(o){
    // Inside the big sphere, you arrive on its platform, a few steps from them and clear of the kiosk
    if(o.pose<3&&G.globe.holds(o)){const x=o.x-SOS.x,z=o.z-SOS.z,k=Math.min(1,(BALL.w-1)/Math.max(.01,Math.hypot(x,z)));let at=[2.5,0];for(let i=0;i<8;i++){const a=i*Math.PI/4,q=[x*k+Math.cos(a)*3,z*k+Math.sin(a)*3];if(q[0]>-1&&Math.hypot(...q)<BALL.w-1){at=q;break}}
      return G.go({x:SOS.x+at[0],z:SOS.z+at[1],y:BALL.deck,look:Math.atan2(at[0]-x,at[1]-z)})}
    if(o.pose>2&&o.pose!==8)return G.say(o.train?nameOf(o.i)+' is on the monorail. Hop on at any station':nameOf(o.i)+' is on a ride. Try again in a moment',4);let at=[o.x,o.z];for(let k=0;k<8;k++){const a=o.h+k*Math.PI/4,x=o.x+Math.sin(a)*3.5,z=o.z+Math.cos(a)*3.5;if((o.pose||Math.abs(G.floor(x,z,o.y+1)-o.y)<1)&&!SOLID.some(b=>Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3])&&!HOUSE.hit(x,z,o.y)){at=[x,z];break}}
    G.go({x:at[0],z:at[1],y:o.pose?undefined:G.floor(at[0],at[1],o.y+1),look:Math.atan2(at[0]-o.x,at[1]-o.z)})}
  // For the maps
  G.others=()=>[...all.values()].filter(o=>o.pose!==3).map(o=>({x:o.x,z:o.z,c:tint(o.i)}));
  // Everyone on foot, in the air or in the water, you included. Animals keep an eye on all of them
  G.crowd=()=>[P,...[...all.values()].filter(o=>o.pose<3||o.pose===8)];
  G.where=where;G.mates=()=>({id,name:id<0?'':nameOf(id),group,all:[...all.values()].map(o=>({i:o.i,x:o.x,y:o.y,z:o.z,pose:o.pose,train:o.train,car:!!o.car&&o.car.visible,v:o.v,g:o.g,free:o.free,f:o.f,waving:now()-o.wave<2400,seen:o.b.g.visible}))});
  let clock=0;
  // A swimmer's height goes out as it would be in still water, and is put back on the waves when it's drawn. Otherwise just floating would mean telling everyone, all the time
  const OUT=[0,0,0,0,3];function where(){const m=G.mode;if(G.room)return OUT;if(m==='rail')return[...G.train,0,0,4];const swim=m==='walk'&&P.air===2,[p,h,k]=m==='walk'?[P,P.h,P.sit?8:P.air||0]:m==='balloon'?[me.g.position,me.g.rotation.y,5]:m==='sub'&&!G.robot?[G.sub.position,G.sub.rotation.y,6]:m==='fly'&&G.fl()?[G.p3.p.getWorldPosition(vq),G.p3.p.rotation.y,7]:[OUT];
    return!k&&k!==0||Math.abs(p.x)>880||Math.abs(p.z)>880?OUT:[+p.x.toFixed(1),+(swim?P.y-lift(P.x,P.z,P.y-waterAt(P.x,P.z)+stillAt(P.x,P.z)):p.y).toFixed(1),+p.z.toFixed(1),+G.turn(0,h).toFixed(2),k]}
  return{LOGHTML:()=>`<div id="crew">${html()}</div>`,tick(dt){
    if(!joined){joined=1;if(!off){P.x+=Math.random()*7-3.5;P.z+=Math.random()*7-3.5;open()}}
    const t=now(),n=all.size>0;for(const o of all.values())draw(o,dt);if(G.mode!=='fly')G.p3.p.visible=![...all.values()].some(o=>o.pose===7);tags();arm(me.ra,waved);exhibits();
    // About four times a second, and only while there is someone to see it
    if(n&&id>=0&&(t-sentAt>250||force)){const m=where();if(force||m.some((v,i)=>v!==sent[i])){send('p',...m);sent=m;sentAt=t;force=0}}
    const w=n&&!$('fly').hidden;wb.hidden=!w;document.body.classList.toggle('company',w);
    const g=!G.tour&&!group&&G.mode==='walk'&&!G.room&&!G.camera&&!G.busy&&!G.ts()&&!document.body.classList.contains('onmap')&&$('log').hidden&&$('tback').hidden?guides().find(o=>!skip.has(o.i)):null;if(ask.hidden!==!g||g&&ask.g!==g.i){ask.hidden=!g;if(g){ask.g=g.i;ask.firstChild.textContent=`Join ${nameOf(g.i)}'s tour`}}document.body.classList.toggle('invited',!!g);
    if((clock+=dt)>1){clock=0;if(!$('log').hidden)for(const e of $('log').querySelectorAll('[data-d]')){const o=all.get(+e.dataset.d);if(o)e.textContent=dist(o)}}}};
});
