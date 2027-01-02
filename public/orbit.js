// Orbit, TerraViz's guide, at the big globe. It circles the globe, drifts over when somebody lingers, asks once, and goes back if nobody answers.
// Its looks and gestures are TerraViz's own (orbit-body.js). The answers come from the Worker (src/orbit.mjs).
MODS.push(G=>{
  const O=window.ORBIT,tv=G.globe.tv;if(!O||!tv)return{};
  const {P,$,esc,calm}=G,phone=matchMedia('(pointer:coarse)').matches,SIZE=phone?5:6,STEP=TAU/12;
  // The body. TerraViz draws it 15 cm across, lit by a lamp of its own. Here the island's sun does that
  const o=O.buildScene({palette:'cyan',pixelRatio:SIZE*G.R.getPixelRatio()}),anim=O.createAnimationState('cyan'),rest=O.createFlightState(),g=new THREE.Group();
  for(const c of [...o.scene.children])if(!c.isLight&&c!==o.targetMarker&&c!==o.targetHalo)g.add(c);
  o.backlight.visible=false;g.traverse(c=>{c.layers.set(0);c.layers.enable(1);c.castShadow=c===o.body;c.frustumCulled=false});g.scale.setScalar(SIZE);g.rotation.order='YXZ';G.S.add(g);

  /* Where it is, as a distance and an angle around the globe. Twelve columns stand 20 m out, so it goes in and out through the gaps between them */
  const MID=7+5.12*1.6,RING=10.5,BALLR=8.8,WALL=20.2,INNER=17.5,at={r:RING,a:0,y:MID},spot={x:0,y:0,z:0,ok:0},top=()=>{const c=$('card');return c.hidden||c.classList.contains('folded')?innerHeight-170:c.getBoundingClientRect().top-8},v1=new V(),v2=new V();let lift=0;
  const near=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),toward=(v,w,s)=>v+clamp(w-v,-s,s),lap=()=>calm?.5:G.clock()/1000%80/80*TAU;
  const px=()=>SOS.x+Math.cos(at.a)*at.r,pz=()=>SOS.z+Math.sin(at.a)*at.r;
  // Beside the visitor and a little ahead, on the left, where it covers neither them nor the globe's screen. It stays put until they move on
  function beside(){const s=phone?1.15:2.1,f=phone?.7:1.3,sy=Math.sin(G.yaw),cy=Math.cos(G.yaw),x=P.x-cy*s-sy*f,z=P.z+sy*s-cy*f,y=P.y+2.5+lift;if(!spot.ok||Math.hypot(x-spot.x,z-spot.z)>1.7||Math.abs(y-spot.y)>.3)Object.assign(spot,{x,y,z,ok:1});return spot}
  function move(dt){
    let r=RING,a=lap(),y=MID+(calm?0:Math.sin(G.clock()/1000%21/21*TAU)*1.3);const out=phase!=='ring';
    if(out){const s=beside();a=Math.atan2(s.z-SOS.z,s.x-SOS.x);r=Math.hypot(s.x-SOS.x,s.z-SOS.z);y=s.y;
      if(G.globe.in){const h=y-BALL.y,k=Math.min(1,INNER/Math.hypot(r,h));r*=k;y=BALL.y+h*k}// no columns up there, but a wall all around
      else{r=Math.max(BALLR,r);if(Math.abs(r-WALL)<1.3)r=WALL+(r<WALL?-1.3:1.3)}}
    if(calm||Math.abs(y-at.y)>22){at.r=r;at.a=a;at.y=y;return 0}// less motion, or up inside the big sphere: be there, without the flight
    const inn=at.r<WALL,cross=inn!==r<WALL;
    if(cross){const k=Math.round(a/STEP)*STEP;
      if(Math.abs(near(at.a,k))>.03){at.a+=clamp(near(at.a,k),-1,1)*Math.min(1,dt*2.6)*(inn?1:.6);if(!inn)at.r=toward(at.r,WALL+1.6,dt*5);else at.r=toward(at.r,RING,dt*3)}
      else{at.a=k;at.r=toward(at.r,inn?WALL+1.4:WALL-1.4,dt*7);if(Math.abs(at.r-WALL)>=1.39)at.r=inn?WALL+1.4:WALL-1.4}
      if(out)at.y+=(y-at.y)*Math.min(1,dt*1.2)}
    else if(!inn){// outside the columns, straight there, sliding around them if they're in the way
      const gx=SOS.x+Math.cos(a)*r,gz=SOS.z+Math.sin(a)*r,x=px(),z=pz(),d=Math.hypot(gx-x,gz-z),s=Math.min(d,Math.min(8,.4+d*2.2)*dt);if(d>.001){const nx=x+(gx-x)/d*s-SOS.x,nz=z+(gz-z)/d*s-SOS.z;at.r=Math.max(WALL+1.3,Math.hypot(nx,nz));at.a=Math.atan2(nz,nx)}at.y+=(y-at.y)*Math.min(1,dt*2.4)}
    else{const e=Math.min(1,dt*2),d=near(at.a,a);at.a+=clamp(d*e,-.9*dt,.9*dt);at.r+=clamp((r-at.r)*e,-6*dt,6*dt);at.y+=clamp((y-at.y)*e,-4*dt,4*dt)}
    return Math.hypot(SOS.x+Math.cos(a)*r-px(),SOS.z+Math.sin(a)*r-pz(),y-at.y)}

  /* What it's doing: ring, circling. come, on its way. wait, asking. chat, talking with you */
  let phase='ring',asked=0,still=0,hx=0,hz=0,waited=0,folded=0,tuck=0,t=0,seen=null,face=0,lean=0,plan=[],till=0,rest1=0,next=20,close=0,grave=0,now='IDLE';
  const act=k=>{if(!calm)O.startGesture(anim,k,t)},feel=(...steps)=>{plan=steps;begin()};
  // Each step of a plan is an expression, how long it lasts, and a gesture to start it with
  const begin=()=>{if(plan[0]){till=t+plan[0][1];if(plan[0][2])act(plan[0][2])}},
    LEAD={happy:[['HAPPY',2,'affirm']],excited:[['EXCITED',2.2]],surprised:[['SURPRISED',1.3]],solemn:[],unsure:[['CONFUSED',2.2,'shrug']],yes:[['YES',1.9]],no:[['NO',1.9]]},
    wake=()=>{if(rest1>45)feel(...grave?[['SOLEMN',4]]:[['SURPRISED',.9],['HAPPY',1.5]]);rest1=0};
  // With less motion asked for, no nodding or shaking either: those are expressions, so act() can't stop them.
  // What an answer looks like: how it feels about it, then what it's doing with the globe, then the talking
  function play(a){const m=a.mood||'plain',talk=Math.min(9,1.5+a.say.length/28);grave=m==='solemn'?1:0;
    feel(...calm&&/^(yes|no)$/.test(m)?[]:LEAD[m]||[],...a.act==='load'?[['PRESENTING',40]]:/^(face|north|south)$/.test(a.act)?[['POINTING',4]]:[],...grave?[['SOLEMN',talk+4]]:[['TALKING',talk],...a.act==='offer'?[['CHATTING',1.7,'beckon']]:m==='happy'||m==='excited'?[['HAPPY',3]]:[]])}
  const free=()=>G.mode==='walk'&&!G.room&&!G.tour&&!G.camera&&!G.busy&&!G.ts();
  const pane=()=>['log','map','tv','tale'].some(i=>$(i)&&!$(i).hidden);
  const bub=document.createElement('div');bub.id='orb';bub.hidden=true;bub.setAttribute('role','status');document.getElementById('play').insertBefore(bub,$('log'));
  function offer(){asked=1;phase='wait';waited=0;feel(['HAPPY',3,'wave']);bub.innerHTML='<button>Any questions?</button><button aria-label="No, thanks">×</button>';const [a,b]=bub.children;a.onclick=open;b.onclick=()=>{leave();$('view').focus({preventScroll:true})}}
  function leave(){if(phase==='chat'){const f=$('card').classList.contains('folded');if(G.cardId==='orbit'){G.near=null;G.cardId='';tuck=f?1:0}stop?.abort();busy=0}phase='ring';spot.ok=0;still=0;bub.hidden=true;bub.textContent=''}
  function open(){if(!free())return G.say('Orbit can come over once you are done here',4);asked=1;if(phase!=='chat'){phase='chat';folded=0;bub.hidden=true;bub.textContent='';if(G.cardId==='found')G.card();rest1=0;feel(['HAPPY',2.5,'wave'])}G.near=null;G.cardId='';focus=!phone}

  /* Talking */
  const HI='Hi, I’m Orbit. Ask me about the Earth, or what you’d like to see on the globe.';
  // Made up when the page loads and never kept: it lets TerraViz pace one visitor without knowing who it is
  const me=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(36)).join('-');
  let said='',mine='',offers=[],hist=[],busy=0,stop=null,focus=0,draft='';
  const again=()=>{if(phase==='chat'&&G.cardId==='orbit')G.cardId=''};
  const does={load:a=>tv.load(a.id,a.t),face:a=>tv.face(a.lon,a.lat),north:()=>tv.pole(90),south:()=>tv.pole(-90),earth:()=>tv.earth(),spin:()=>tv.free(),still:()=>tv.hold(),play:()=>tv.play(1),pause:()=>tv.play(0)};
  const QUIET={spent:'I’ve answered all the questions I can for today. I’ll have more answers after midnight UTC.',off:'I can’t find the words just now.'};
  async function ask(q){
    q=q.trim().slice(0,300);if(!q||busy)return;busy=1;mine=q;draft='';rest1=0;plan=[];const last=offers[0]?.id||'';offers=[];again();const c=stop=new AbortController(),late=setTimeout(()=>c.abort(),25000);let a=null,s=0;
    try{const r=await fetch('/orbit/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,h:hist,cur:tv.cur?tv.cur.id:'',at:tv.when(1),last,v:me}),signal:c.signal});s=r.status;if(r.ok)a=await r.json()}catch{}
    clearTimeout(late);if(stop!==c||phase!=='chat')return;busy=0;focus=!phone;
    if(!a){said=s===429?'That’s a lot of questions at once. Give me a minute to catch up.':'I can’t be reached just now. The kiosk can still load any dataset.';feel(...s===429?[['SURPRISED',1.2]]:[],['CONFUSED',3,'shrug'])}
    else if(a.quiet){offers=a.offers||[];said=(QUIET[a.quiet]||QUIET.off)+(offers.length?' These datasets may help, though.':' The kiosk can still load any dataset.');a.quiet==='spent'?feel(['SLEEPY',9]):feel(['CONFUSED',3,'shrug'])}
    else if(/^(play|pause)$/.test(a.act)&&!tv.vid){said='There’s no video on the globe to play or pause just now. Ask me for one, if you like.';feel(['CONFUSED',2.5,'shrug'])}
    else{said=a.say;hist=[...hist,[q,a.say]].slice(-2);if(a.act==='offer')offers=[{id:a.id,t:a.t}];else if(does[a.act]){does[a.act](a);if(a.act==='load')offers=[]}play(a)}
    again()}
  const short=s=>s.length>34?s.slice(0,33).trimEnd()+'…':s,show=d=>{offers=offers.filter(x=>x!==d);tv.load(d.id,d.t);rest1=0;feel(...grave?[]:[['HAPPY',1,'affirm']],['PRESENTING',40]);again()};
  const send=()=>{const i=$('orq');if(i.value.trim())ask(i.value);else i.focus()};
  G.SPOT.orbit={n:'Orbit',get p(){return busy?'Let me think…':said||HI},
    html:()=>(mine?`<p id="ormine">You asked: ${esc(mine)}</p>`:'')+`<label for="orq">Your question<input id="orq" type="text" autocomplete="off" maxlength="300" enterkeyhint="send" value="${esc(draft)}"></label><small>${mine?'Orbit is an AI and can be wrong.':'Orbit is an AI and can be wrong. Your question goes to TerraViz and to an AI at Cloudflare, so leave out anything personal. Meteora doesn’t keep it.'}</small>`,
    wire(){const i=$('orq'),c=$('card');i.oninput=()=>{draft=i.value;folded=0;wake()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)send();else if(e.key==='Escape'){i.blur();G.fold(1);$('view').focus({preventScroll:true})}};i.onfocus=()=>{for(const k in G.K)G.K[k]=0;if(phone)c.classList.add('typing')};i.onblur=()=>{c.classList.remove('typing');scrollTo(0,0)};const m=$('ormine');if(m)c.querySelector('h2').after(m);if(focus&&!busy){focus=0;i.focus({preventScroll:true})}},
    a:()=>busy?[['Never mind',()=>{stop?.abort();stop=null;busy=0;said='';mine='';again()},1]]:[['Ask',send,1],...offers.map(d=>['Show '+short(d.t),()=>show(d),1]),...mine?[]:[['What am I looking at?',()=>ask('What am I looking at?'),1],['Show me hurricanes',()=>ask('Show me hurricanes'),1]],['That’s all, thanks',()=>{leave();feel(['HAPPY',3,'wave'])}]]};
  const globeCard=G.SPOT.globe,acts=globeCard.a;globeCard.a=function(){return[...acts.call(globeCard),['Ask Orbit',open,1]]};

  // Tap Orbit itself to call it over, or to tickle it once it's there
  const view=$('view');let down=null;const where=(k=0)=>{v1.copy(g.position);v1.y+=k;v1.project(G.cam);return[(v1.x+1)/2*innerWidth,(1-v1.y)/2*innerHeight,v1.z]};
  view.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
  view.addEventListener('pointerup',e=>{if(!down||!g.visible||!free()||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const [x,y,z]=where();if(z>1||Math.hypot(P.x-SOS.x,P.z-SOS.z)>60)return;const [,y2]=where(.075*SIZE);if(Math.hypot(e.clientX-x,e.clientY-y)<Math.max(26,(y-y2)*1.4)){if(phase!=='chat')open();else if(!busy&&!grave){rest1=0;feel(['HAPPY',2.4,'tickle'])}}});

  function pin(){const on=phase==='wait'&&!pane();if(bub.hidden===on)bub.hidden=!on;if(!on)return;
    let [x,y,z]=where(.075*SIZE+.25);const w=innerWidth,W=bub.offsetWidth,H=bub.offsetHeight,low=top();if(z>1){x=w/2;y=low}
    y=clamp(y,Math.min(w>600?80:130,low-H)+H,Math.max(low,H+70));const right=w-(y-H<(w>600?215:190)?(w>600?160:136):10);x=clamp(x,W/2+10,Math.max(W/2+10,right-W/2));bub.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`}
  G.orbit={get phase(){return phase},get asked(){return asked},get said(){return said},get offers(){return offers},get state(){return now},at,g,open,leave,ask};
  return{spots:()=>phase==='chat'?[{id:'orbit',r:1,d:-9,air:1}]:[],
    tick(dt,T){t+=dt;const d=Math.hypot(P.x-SOS.x,P.z-SOS.z),up=G.globe.in;
      if(phase!=='ring'&&(!free()||d>60)&&!(phase==='chat'&&G.cardId==='found'&&d<=60))leave();
      if(tuck&&G.cardId==='globe'){G.fold(1);tuck=0}
      if(phase==='ring'&&!asked&&free()&&!up&&d<31&&!P.air&&!P.fly&&G.cardId!=='found'&&!pane()){if(Math.hypot(P.x-hx,P.z-hz)>1){hx=P.x;hz=P.z;still=0}else if((still+=dt)>4)phase='come'}else still=0;
      const show=d<150&&!G.room;g.visible=show;if(!show){if(phase!=='chat')at.a=lap();return}
      const left=move(dt);
      // It rises until the card doesn't hide it, as on a phone
      if(phase==='ring')lift=0;else if(left<1.5){const [,y,z]=where(-.09*SIZE),h=top();if(z<1&&y>h&&lift<4)lift+=dt*1.6;else if(y<h-50&&lift>0)lift=Math.max(0,lift-dt*1.6)}
      if(phase==='come'){if(Math.hypot(P.x-hx,P.z-hz)>12||up||P.fly)leave();else if(left<.7)offer()}
      if(phase==='wait'&&!pane()&&(waited+=dt)>15)leave();
      if(phase==='chat'){if($('card').classList.contains('folded')&&G.cardId==='orbit'){if((folded+=dt)>30)leave()}else folded=0}
      if(tv.cur!==seen){seen=tv.cur;if(seen){if(phase==='ring')feel(['CURIOUS',3],['PRESENTING',5]);else if(grave)feel(['PRESENTING',3],['SOLEMN',5]);else if(phase==='chat'&&!busy)feel(['EXCITED',1.6],['PRESENTING',5],['TALKING',3])}}
      else if(plan[0]&&plan[0][0]==='PRESENTING'&&plan[0][1]===40&&!tv.busy&&till<t+39)feel(grave?['SOLEMN',5]:['CONFUSED',2.5,'shrug']);// it never came
      // On its own, a small change of face now and then. Left alone in a talk, it dozes off, and a word or a step wakes it
      if(phase==='ring'){const c=d<34;if(c&&!close)feel(['CURIOUS',3]);close=c;if(!plan[0]&&(next-=dt)<0){next=22+Math.random()*20;feel(Math.random()<.5?['CURIOUS',4]:['PRESENTING',5])}}
      else if(phase==='chat'){if(P.v>.05)wake();rest1+=busy||plan[0]?0:dt}
      while(plan[0]&&t>=till){plan.shift();begin()}
      const x=px(),z=pz(),e=Math.min(1,dt*(calm?60:4)),look=phase!=='ring'||d<34;g.position.set(x,at.y,z);
      // It looks at you when you're close, and otherwise where it's going. To show you something on the globe, it turns partway to it
      v2.copy(look?G.cam.position:v1.set(x-Math.sin(at.a)*5,at.y,z+Math.cos(at.a)*5)).sub(g.position);const typing=document.activeElement&&document.activeElement.id==='orq',state=now=busy?'THINKING':plan[0]?plan[0][0]:phase==='chat'?rest1>45?'SLEEPY':typing?'LISTENING':'CHATTING':phase==='wait'?'CHATTING':'IDLE',shows=state==='PRESENTING'||state==='POINTING';
      const fy=Math.atan2(v2.x,v2.z);face+=near(face,shows&&look?fy+clamp(near(fy,Math.atan2(SOS.x-x,SOS.z-z))*.5,-.7,.7):fy)*e;lean+=(clamp(-Math.atan2(v2.y,Math.hypot(v2.x,v2.z)),-.5,.5)-lean)*e;g.rotation.set(lean,face,0);
      if(shows||plan[0]&&plan[0][2]==='beckon'){v1.set(SOS.x,MID,SOS.z);g.updateMatrixWorld();g.worldToLocal(v1).setLength(.26);O.aim(v1.x,v1.y,v1.z)}
      if(d<90)O.updateCharacter(o,anim,{state,palette:'cyan',scalePreset:'close',eyeMode:'two',flight:rest,time:t,dt,mouseX:0,mouseY:0,reducedMotion:calm,cursorActivityTime:99});
      pin()}};
});
