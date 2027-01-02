// Sound. Every noise is made on the spot from filtered noise and a few tones, so there's nothing to download.
// It stays off until someone taps a speaker button, and it starts off again on every visit.
// listen() works out what can be heard from the state of the island, about ten times a second. voice() turns that into sound,
// on the audio thread, so it takes almost nothing from drawing. The two are separate so a test can record the island to a file.
MODS.push(G=>{
  const {S,P,$}=G,cam=G.cam,UNDER=450;
  const MEL={x:-141,z:114},TOWN={x:343,z:-167},HORN={x:138,z:100},ICE={x:-145,z:-150},ORCA=95;

  /* From numbers to sound. ctx can be the real one or one that records to a file */
  function voice(ctx){
    const R=ctx.sampleRate,OPEN=Math.min(2e4,R*.45),now=()=>ctx.currentTime,made={};
    const make=(s,f)=>{const n=s*R|0,b=ctx.createBuffer(1,n,R),d=b.getChannelData(0);f(d,n);return b};
    // The end of a loop is faded into its start, so it repeats without a click
    const join=(d,n)=>{const k=R/4|0;for(let i=0;i<k;i++){const a=i/k;d[n-k+i]=d[n-k+i]*Math.sqrt(1-a)+d[i]*Math.sqrt(a)}return k};
    const BUF={
      white:()=>make(4,(d,n)=>{for(let i=0;i<n;i++)d[i]=Math.random()*.6-.3;join(d,n)}),
      // Brown noise has more in the low notes, like wind and surf
      brown:()=>make(7,(d,n)=>{let v=0,m=0;for(let i=0;i<n;i++){v=v*.985+(Math.random()*2-1)*.1;d[i]=v;m=Math.max(m,Math.abs(v))}for(let i=0;i<n;i++)d[i]/=m;join(d,n)}),
      // Snapping shrimp: hundreds of tiny clicks, each a thousandth of a second long
      snaps:()=>make(5,(d,n)=>{const l=R*.0012;for(let q=0;q<420;q++){const s=R/4+Math.random()*(n-R/2)|0,a=.1+.9*Math.pow(Math.random(),4);for(let i=0;i<l;i++)d[s+i]+=(Math.random()*2-1)*a*(1-i/l)}})};
    const buf=k=>made[k]??=BUF[k]();
    const filt=(type,f,q=.7)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b},vol=v=>{const g=ctx.createGain();g.gain.value=v;return g};
    // Everything above the water goes through muff, which dulls it when you're under. A limiter keeps a storm from distorting
    const master=vol(0),limit=ctx.createDynamicsCompressor(),muff=filt('lowpass',OPEN,.5),dry=vol(1),wet=vol(1);limit.threshold.value=-14;limit.ratio.value=8;limit.attack.value=.005;limit.release.value=.3;dry.connect(muff);muff.connect(master);wet.connect(master);master.connect(limit);limit.connect(ctx.destination);
    const glide=(p,v,s)=>{if(p.goal!==undefined&&Math.abs(p.goal-v)<=Math.abs(p.goal)*.01)return;p.goal=v;p.setTargetAtTime(v,now(),s)};

    // Each part returns what to start and what tone moves
    const hiss=(b,type,f,q)=>o=>{const s=ctx.createBufferSource(),k=filt(type,f,q);s.buffer=buf(b);s.loop=true;s.loopStart=b==='snaps'?0:.25;s.loopEnd=s.buffer.duration;// Safari ignores loopStart unless loopEnd is set too
      s.connect(k);k.connect(o);s.at=.25+Math.random()*3;return{on:[s],f:[[k.frequency,1]]}};
    const tone=(type,l,cut)=>o=>{const k=filt('lowpass',cut,.5);k.connect(o);const on=[],f=[];for(const [m,a] of l){const s=ctx.createOscillator(),g=vol(a);s.type=type;s.frequency.value=100*m;s.connect(g);g.connect(k);on.push(s);f.push([s.frequency,m])}return{on,f}};
    const both=(a,b)=>o=>{const p=a(o),q=b(o);return{on:[...p.on,...q.on],f:p.f}};
    const PART={
      wind:hiss('brown','bandpass',220,.5),howl:hiss('white','bandpass',500,11),
      surf:hiss('brown','lowpass',300),wash:hiss('white','bandpass',1200,.4),
      rain:hiss('white','highpass',1700),pour:hiss('brown','bandpass',420,.4),
      // Four propellers turning at 1,020 a minute with four blades each: 68 beats a second. They're never quite in step, which makes the throb
      plane:both(tone('sawtooth',[[.993,.3],[1,.3],[1.006,.3],[2.003,.12]],820),hiss('white','bandpass',1500,.8)),
      rail:both(tone('triangle',[[1,.5],[2.01,.35],[5.02,.12]],1600),hiss('brown','bandpass',500,.6)),
      sub:tone('triangle',[[1,.5],[1.5,.25],[4.02,.3],[6.03,.2]],1500),boat:tone('sawtooth',[[1,.55],[1.01,.4]],320),
      siren:tone('triangle',[[1,.7],[2,.2],[3,.12]],2200),alarm:tone('triangle',[[1,.7],[2,.2],[3,.12]],2200),
      twister:hiss('brown','lowpass',420),rocket:both(hiss('brown','lowpass',600),hiss('white','bandpass',900,.5)),
      quake:hiss('brown','lowpass',120),roar:hiss('brown','lowpass',650),
      deep:both(hiss('brown','lowpass',170),hiss('brown','bandpass',480,.8)),vent:hiss('brown','lowpass',260),snaps:hiss('snaps','highpass',2200)};
    const SEA=new Set(['sub','deep','vent','snaps']),live={};
    // A part is built the first time it can be heard, and taken down again two seconds after it can't
    function set(l){const t=now();glide(muff.frequency,l.under?UNDER:OPEN,.12);glide(dry.gain,(l.under?.5:1)*l.thin,.15);
      for(const n in PART){const q=l.on[n];let p=live[n];if(!p){if(!q||q.v<.002)continue;const g=vol(0),a=ctx.createStereoPanner?ctx.createStereoPanner():vol(1);g.connect(a);a.connect(SEA.has(n)?wet:dry);p=live[n]={g,a,...PART[n](g)};for(const [f,m] of p.f)if(q.f)f.value=q.f*m;for(const s of p.on)s.buffer?s.start(t,s.at):s.start(t)}
        const v=q?q.v:0;glide(p.g.gain,v<.002?0:v,q&&q.s||.12);if(q&&q.f)for(const [f,m] of p.f)glide(f,q.f*m,q.g||.15);if(p.a.pan)glide(p.a.pan,q?clamp(q.p||0,-.8,.8):0,.2);
        if(v>=.002)p.t=t;else if(t-p.t>2){for(const s of p.on)s.stop();p.a.disconnect();delete live[n]}}
      for(const [n,...a] of l.hit)HIT[n](...a)}

    // Things that happen once: v is how loud, p is left or right
    const out=(p,sea)=>{const a=ctx.createStereoPanner?ctx.createStereoPanner():vol(1);if(a.pan)a.pan.value=clamp(p,-.8,.8);a.connect(sea?wet:dry);return a};
    // l: [seconds from now, loudness] in order. It starts from silence and ends there
    function puff(b,type,f0,f1,l,o,q=.7){const s=ctx.createBufferSource(),k=filt(type,f0,q),g=vol(0),t=now()+.01,e=l[l.length-1][0];s.buffer=buf(b);s.loop=true;s.loopStart=.25;s.loopEnd=s.buffer.duration;s.connect(k);k.connect(g);g.connect(o);g.gain.setValueAtTime(0,t);for(const [a,v] of l)g.gain.linearRampToValueAtTime(v,t+a);k.frequency.setValueAtTime(f0,t);k.frequency.exponentialRampToValueAtTime(f1,t+e);s.start(t,.25+Math.random()*3);s.stop(t+e+.05);return s}
    function call(type,at,l,v,o){const s=ctx.createOscillator(),g=vol(0),t=now()+.01+at,e=l[l.length-1][0];s.type=type;s.connect(g);g.connect(o);s.frequency.setValueAtTime(l[0][1],t);for(const [a,f] of l.slice(1))s.frequency.exponentialRampToValueAtTime(f,t+a);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+e*.2);g.gain.linearRampToValueAtTime(v*.7,t+e*.7);g.gain.linearRampToValueAtTime(0,t+e);s.start(t);s.stop(t+e+.05);return s}
    const rnd=(a,b)=>a+Math.random()*(b-a),tidy=(s,o)=>{s.onended=()=>o.disconnect()};
    const HIT={
      // far: 0 is close, with a crack first, and 1 is a long low roll
      thunder(v,far){const o=out(rnd(-.5,.5));if(far<.5)puff('white','bandpass',2600,500,[[.01,v*(.5-far)*2.2],[.25,v*.12],[.6,0]],o);const l=[[.05+far*.5,v]];let t=.4+far*.5;for(let i=0;i<5;i++){l.push([t+=rnd(.2,.5),v*rnd(.18,.4)],[t+=rnd(.12,.4),v*rnd(.45,.85)*(1-i*.15)])}l.push([t+2.5,0]);tidy(puff('brown','lowpass',mix(900,260,far),90,l,o),o)},
      splash(v){const o=out(0);puff('white','bandpass',1500,500,[[.03,v],[.2,v*.4],[.8,0]],o);tidy(puff('brown','lowpass',500,150,[[.04,v],[1.1,0]],o),o)},
      bubbles(v){const o=out(rnd(-.4,.4),1);let t=0,s;for(let i=0;i<4+Math.random()*5;i++){const f=rnd(280,750);s=call('sine',t,[[0,f],[.05,f*1.5]],v*rnd(.3,1),o);t+=rnd(.03,.11)}tidy(s,o)},
      // Ice splitting: a snap, then a groan
      crack(v,p){const o=out(p);puff('white','bandpass',rnd(1400,3000),400,[[.004,v*3],[.05,v*.9],[.3,0]],o,1.2);tidy(puff('brown','lowpass',rnd(200,420),70,[[.02,v],[.4,v*.5],[rnd(.8,1.8),0]],o),o)},
      // Right beside you, so it's heard even where the air is too thin to carry anything else
      pop(v){const o=out(0,1);tidy(puff('white','lowpass',5000,300,[[.003,v],[.03,v*.4],[.3,0]],o),o)},
      gull(v,p){const o=out(p),n=2+Math.random()*4|0,b=rnd(820,1050);let s;for(let i=0;i<n;i++){const k=1-i*.02;s=call('sawtooth',i*.42,[[0,b*k],[.09,b*1.45*k],[.32,b*.9*k]],v*.35,o);call('sine',i*.42,[[0,b*2*k],[.09,b*2.9*k],[.32,b*1.8*k]],v*.3,o)}tidy(s,o)},
      // Orcas call in pulses, with a note that bends partway through
      orca(v,p){const o=out(p,1),b=rnd(520,900),e=rnd(.6,1.1),l=[[0,b],[e*.35,b*rnd(1.05,1.25)],[e*.6,b*rnd(1.5,2.1)],[e,b*rnd(1.2,1.8)]];call('triangle',0,l,v*.6,o);tidy(call('sawtooth',0,l.map(([t,f])=>[t,f*2.01]),v*.1,o),o)}};
    return{set,live,on(v,s=.4){glide(master.gain,v,s/3)}}}

  /* What can be heard from where the camera is */
  const right=new V(),b={},b2={};let level={},hits=[],last={k:-1,sub:0,hold:0,x:0,z:0,melt:0,pop:0,y:0,gull:3,orca:2,ice:0,bub:0,first:1};
  const put=(n,v,f,p,o)=>{if(v>.002)level[n]={v,f,p,...o}};
  // How loud something at a spot is: 1 when you're beside it and half that at r meters. side: how far left or right it is
  const from=(x,y,z,r)=>1/(1+(Math.hypot(x-cam.position.x,y-cam.position.y,z-cam.position.z)/r)**2),side=(x,z)=>{const dx=x-cam.position.x,dz=z-cam.position.z;return(dx*right.x+dz*right.z)/(Math.hypot(dx,dz)+12)*.8},faded=v=>Math.max(0,v-.015);
  function listen(dt){
    level={};hits=[];const c=cam.position,mode=G.mode,space=G.space,room=G.room,under=G.below&&!space&&!room?1:0,W=G.W,L=last;let thin=1;if(L.first)L.melt=G.melt;right.setFromMatrixColumn(cam.matrixWorld,0);
    if(space){Object.assign(L,{sub:0,melt:G.melt});return{on:level,hit:hits,under:0,thin:0}}
    if(mode==='balloon')thin=Math.exp(-5*Math.pow(clamp((c.y-8)/480),1.61));// there's less and less air to carry a sound
    const in2=mode==='walk'&&!room&&P.air===2?1:0,fl=mode==='fly'?G.fl():null,off=mode==='offshore'&&G.offshore.now;

    /* Wind and rain */
    let v=fl?4+fl.w*.27:off?off.wind:room||G.globe.eye?0:Math.hypot(...G.wx.wind)+G.dark*22;v*=.9+.1*Math.sin(W*1.9)*Math.sin(W*1.13+2);
    put('wind',Math.pow(clamp((v-1.5)/30),1.25)*1.3,140+Math.min(v,40)*13);put('howl',sst(11,34,v)*.55,330+Math.min(v,40)*13+40*Math.sin(W*.8));
    const wet=room||G.globe.eye?0:fl?fl.air.band*.7+fl.air.wall*1.4:off?0:G.air('wet')*(1+G.melt*.7),rain=sst(.02,.12,wet)*(.25+.75*clamp(wet));if(wet>.03){put('rain',rain*.3);put('pour',rain*sst(.3,1,wet)*.7)}
    // Lightning a visitor sees as a flash is heard a few seconds later. It's the same flash for everyone
    if(!room&&!fl&&!off&&!G.globe.eye&&G.air('bolt')>.1)for(let k=Math.floor(W/7)-1;k<=W/7;k++){const s=G.twins.strike(k);if(s&&k>L.k&&W>s.at+s.wait){L.k=k;if(W<s.at+s.wait+1)hits.push(['thunder',(1.3-.7*s.far)*sst(.1,.6,G.air('bolt')),s.far])}}if(L.k>W/7+1)L.k=-1;

    /* The sea */
    if(off){// Offshore the sound rises and falls as each wave passes under you
      const h=SWELL.hs,y=clamp(.5+G.me.g.position.y/Math.max(1,h));put('surf',.1+.75*Math.pow(clamp(h/11),.7)*(.45+.55*y),200+30*h);put('wash',(.02+.2*sst(5,24,off.wind))*(.4+.6*y),900);
      const O=G.offshore.O,q=O.bt.getWorldPosition(right.clone());put('boat',from(q.x,q.y,q.z,16)*.5,31,side(q.x,q.z))}
    else if(room)put('surf',.05*(1+Math.sin(W*.8)),180);
    else{// Find the nearest shore, and time the crash to the line of surf you see there
      bedAt(c.x,c.z,b);const e=5,dx=bedAt(c.x+e,c.z,b2).d-bedAt(c.x-e,c.z,b2).d,dz=bedAt(c.x,c.z+e,b2).d-bedAt(c.x,c.z-e,b2).d,n=Math.hypot(dx,dz)||1,D=b.d+sea.y*3.2-4,x=c.x-dx/n*D,z=c.z-dz/n*D,E=east(x,z),h=mix(.45,ISLE.hs,E),way=Math.hypot(D,Math.max(0,c.y-6)),open=sst(8,50,b.d);// surf gives way to the open sea on the way out. The table of distances stops at 60 meters
      const ph=4*.34+ISLE.t*SURF+1.1*Math.sin(x*.045+z*.028)+.9*Math.sin(z*.06-x*.021),r=((ph/TAU)%1+1)%1,crash=Math.exp(-r*4.5)+sst(.8,1,r),near=(1-open)/(1+Math.pow(way/(13+7*h),1.7)),big=Math.pow(clamp(h/10),.65),steady=mix(.2,.5,clamp(h/8)),pan=clamp(way/25)*side(x,z);
      put('surf',faded(big*near*(steady+(1-steady)*crash)),mix(420,190,clamp(way/90))+h*18,pan);put('wash',faded(big*near*(1-clamp(way/110))*(.12+.88*crash))*.85,1300-h*45,pan,{s:.09});
      if(open&&!under){const H=mix(.45,ISLE.hs,east(c.x,c.z)),k=open*.35*mix(.35,1,clamp(H/3))*Math.pow(clamp(H/10),.65)/(1+Math.pow(Math.max(0,c.y-4)/(8+4*H),1.7)),o=level.surf;put('surf',(o?o.v:0)+k,o?o.f:200+H*15,o?o.p:0)}}

    /* A tsunami: the ground, then the siren, then the water */
    const t=G.tsunami;if(t>=0&&!room&&!fl&&!off){if(t<4.5)put('quake',(1-t/5)*(G.ts()?1.2:.3));
      if(t>4&&t<30)put('alarm',from(HORN.x,10,HORN.z,38)*.4,415*sst(3.5,7,t)+45,side(HORN.x,HORN.z),{g:.3});
      const m=Math.abs(c.z-145)<130?1:.4,d=Math.abs(c.x-Math.max(sea.wx,150));put('roar',m*sea.amp/9/(1+(d/45)**2)*1.5,350+300*sea.amp/9)}

    /* Machines and storms */
    const planes=[];if(fl)planes.push([G.p3.p.position,fl.ph==='roll'?.8+Math.min(.2,fl.v/200):fl.ph==='land'?.85:1]);for(const o of G.mates().all)if(o.pose===7)planes.push([o,1]);
    let best=null;for(const [q,k] of planes){const g=from(q.x,q.y,q.z,fl?48:70);if(!best||g>best[0])best=[g,k,side(q.x,q.z)]}if(best)put('plane',faded(best[0])*.75,68*best[1],best[2]);
    if(!room&&!fl&&!off){let a=null;const ms=G.clock();for(let i=0;i<G.rail.N;i++){const u=G.rail.train(i,ms).u,p=railAt(u),g=from(...p,mode==='rail'?22:11);if(!a||g>a.g)a={g,p,s:((u-G.rail.train(i,ms-100).u+1.5)%1-.5)*G.rail.len*10}}put('rail',faded(a.g)*(.12+.88*clamp(a.s/13))*.4,70+a.s*13,side(a.p[0],a.p[2]),{g:.2})}
    if(mode==='sub'){const s=G.sv(),w=Math.min(1,Math.hypot(s.v,s.vy)/10);put('sub',.07+.18*w,G.robot?95+w*60:62+w*38)}
    const T=G.twister&&G.twister();if(T&&!fl&&!room){if(T.down>.02)put('twister',T.down*Math.min(1,from(T.x,8,T.z,60)*1.6)*(.85+.15*Math.sin(W*4.1)*Math.sin(W*2.7)),330+130*T.down,side(T.x,T.z));if(T.siren)put('siren',from(TOWN.x,14,TOWN.z,45)*.45,60+400*sst(0,4,T.siren),side(TOWN.x,TOWN.z),{g:.3})}
    const Q=G.rocket&&G.rocket();if(Q&&Q.on){const k=clamp((Q.p.y-7.6)/560);put('rocket',from(Q.p.x,Q.p.y,Q.p.z,mode==='launch'?90:75)*1.5*(1-sst(.12,.7,k)),mix(650,260,k),side(Q.p.x,Q.p.z))}
    if(mode==='balloon'){const g=G.bal.chute.visible;if(g&&!L.pop&&!L.first)hits.push(['pop',.5]);L.pop=g}else L.pop=0;

    /* Living things and ice */
    const rate=(G.melt-L.melt)/Math.max(dt,.01);L.melt=G.melt;if((L.ice-=dt)<0&&rate>.012&&!under&&!fl&&!off&&!room){const g=faded(from(ICE.x,8,ICE.z,75));if(g)hits.push(['crack',g*(.5+Math.random()),side(ICE.x,ICE.z)]);L.ice=.25+Math.random()*.9}
    if((L.gull-=dt)<0){L.gull=5+Math.random()*11;let a=null;if(!under&&!fl&&!off&&!room&&v<18&&G.gulls)for(const q of G.gulls()){const g=from(q.x,q.y,q.z,32);if(!a||g>a[0])a=[g,q]}if(a&&a[0]>.05)hits.push(['gull',a[0]*.28,side(a[1].x,a[1].z)])}

    /* Under water */
    // The crackle of a healthy reef is mostly snapping shrimp, and a reef that has bleached is quieter. Swimmers at the surface hear some of it, with their ears in the water
    if(under||in2)put('snaps',Math.pow(from(MEL.x,-2,MEL.z,42),1.5)*(under?.8:.3)*(1-.75*sst(.15,.8,G.melt)));
    if(under){const d=clamp((sea.y-c.y)/45);put('deep',.3+.35*d,150-50*d);put('vent',from(VENT.x,height(VENT.x,VENT.z)+6,VENT.z,16)*.55,240);
      const w=mode==='walk'?.25+clamp(P.v/8):0;if(w&&(L.bub-=dt*w)<0){L.bub=.7+Math.random()*1.6;hits.push(['bubbles',.12])}
      if((L.orca-=dt)<0){L.orca=4+Math.random()*7;const l=(G.orcas||[]).filter(g=>g.visible&&g.position.distanceTo(c)<ORCA);if(l.length){const q=l[Math.random()*l.length|0].position;hits.push(['orca',Math.min(.5,from(q.x,q.y,q.z,28)),side(q.x,q.z)])}}}
    // Being moved into or out of the water, by the map or the tour, isn't a splash
    if(L.first||G.tour||mode!=='walk'||room||Math.hypot(P.x-L.x,P.z-L.z)>8)L.hold=.35;else L.hold-=dt;if(in2!==L.sub&&L.hold<=0)hits.push(['splash',in2?.45:.2]);L.sub=in2;L.x=P.x;L.z=P.z;L.first=0;
    // Walls keep most of the weather out, and the auditorium nearly all of it
    const q=mode==='walk'&&!room&&!G.tour?[1,.4,.08][HOUSE.part(P.x,P.z,P.y)]:1;if(q<1){for(const k in level)level[k].v*=q;for(const h of hits)h[1]*=q}
    return{on:level,hit:hits,under,thin}}

  /* The switch. A phone only lets a page make sound from inside a tap, so the first tap builds everything */
  let ctx=null,V1=null,on=0,wait=0,rest=0;const btn=document.createElement('button');btn.id='snd';$('logb').before(btn);
  const label=e=>{e.textContent=on?'🔊':'🔇';e.setAttribute('aria-pressed',!!on);e.setAttribute('aria-label','Sound');e.title=on?'Turn sound off':'Turn sound on'},wake=()=>{if(on&&ctx&&!document.hidden&&ctx.state!=='running'&&!G.hosting())ctx.resume().catch(()=>{})};
  function set(v){const A=window.AudioContext||window.webkitAudioContext;if(!A)return G.say('This browser can\'t play the island\'s sound',4);if(v&&G.hosting())return G.say('This device is presenting a talk, so the island stays silent',5);on=v?1:0;clearTimeout(rest);
    // Without this an iPhone keeps the page silent while its ring switch is off
    try{if(navigator.audioSession)navigator.audioSession.type=on||G.talk.loud?'playback':'auto'}catch{}
    if(on){if(!ctx){ctx=new A();V1=voice(ctx)}wake();last.first=1;wait=1;V1.on(1,.8)}else if(ctx){V1.on(0,.3);rest=setTimeout(()=>on||ctx.suspend().catch(()=>{}),600)}
    label(btn);const t=$('tsnd');if(t)label(t)}
  const flip=()=>set(!on);btn.onclick=e=>{flip();if(e.detail)$('view').focus({preventScroll:true})};label(btn);
  // A call or a locked phone stops the sound. It comes back with the page, or with the next tap
  document.addEventListener('visibilitychange',()=>{if(ctx&&document.hidden)ctx.suspend().catch(()=>{});else wake()});addEventListener('pointerup',wake);addEventListener('keydown',wake);
  // A talk presented from another tab here needs the microphone, which this sound could take away. It comes back afterwards
  addEventListener('storage',e=>{if(e.key!=='meteora-host'||!on||!ctx)return;const h=G.hosting();try{if(navigator.audioSession)navigator.audioSession.type=h?'auto':'playback'}catch{}if(h)ctx.suspend().catch(()=>{});else wake()});
  G.sound={flip,label,set,voice,listen,get on(){return on},get ctx(){return ctx},get live(){return V1?Object.keys(V1.live):[]}};
  // While the audio is stopped nothing is added, or it would all play at once when it comes back
  return{always(dt){if(!on)return;if(ctx.state!=='running'){last.first=1;return}if((wait+=dt)<.09)return;const d=wait;wait=0;V1.set(listen(d))}}
});
