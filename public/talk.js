// Live talks in Crawford Hall: what the audience sees and hears. host.js is the presenter's page, and src/talk.mjs introduces the two.
// The line to the talk is only open while you're in the auditorium, so nobody else uses any data on it.
MODS.push(G=>{
  const {P,$}=G,H=HOUSE,hall=G.hall,now=()=>performance.now(),hosting=G.hosting;
  const ICE=[{urls:'stun:stun.cloudflare.com:3478'}];
  let news={live:null,next:null},ws=null,next=null,quietly=0,tries=0,retry=0,asked=-1e9,pc=null,got=0,want=0,due=0,hand=0,why='',loud=0,told='',away=0,hush=0;
  // One player feeds the big screen and the sound. The other fills your own screen
  const player=()=>Object.assign(document.createElement('video'),{muted:true,autoplay:true,playsInline:true}),v=player(),big=player();big.id='bigtalk';big.hidden=true;hall.over.prepend(big);
  const tex=new THREE.VideoTexture(v);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;const W=14,T=7.875,scr=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex}));scr.position.set(33.4,5.95,12);scr.rotation.y=-Math.PI/2;scr.visible=false;hall.g.add(scr);
  const inside=()=>G.mode==='walk'&&!G.room&&!G.tour&&!G.camera&&H.part(P.x,P.z,P.y)===2,playing=()=>!!(news.live&&got),picture=()=>playing()&&!!v.videoWidth;
  const time=t=>{const d=new Date(t),s=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});return d.toDateString()===new Date().toDateString()?'Today at '+s:d.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})+', '+s};

  /* What's on. Everyone asks now and then, and people in the auditorium are told at once */
  async function ask(){asked=now();try{const r=await fetch('/talk/now');if(r.ok)hear(await r.json())}catch{}}
  const face=()=>JSON.stringify([news.live&&news.live.title,news.live&&news.live.quiet,news.next,playing(),picture(),hand,why,loud]);
  function hear(n){const was=news.live;news={live:n.live||null,next:n.next||null};
    if(news.live&&!was&&!inside())bell.hidden=hosting();if(!news.live){bell.hidden=true;if(was&&inside())G.say('The talk is over. Thanks for coming',5);hang();why='';hand=0}
    if(news.live&&news.live.v!==want&&ws){want=news.live.v;due=now()}hall.news(news);turn()}
  const bell=document.createElement('div');bell.id='bell';bell.hidden=true;bell.setAttribute('role','status');bell.innerHTML='<button>A talk is on in Crawford Hall</button><button aria-label="No thanks">×</button>';$('play').append(bell);
  bell.lastChild.onclick=()=>bell.hidden=true;bell.firstChild.onclick=()=>{bell.hidden=true;hear1();G.go({x:H.X+18.5,z:H.Z+12,y:H.Y+H.GROUND,look:-Math.PI/2})};

  /* The line, and the picture */
  const send=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))};
  function open(){if(ws||now()<retry)return;const s=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/talk/seat');want=0;
    quietly=0;s.onmessage=e=>{quietly=0;if(s!==ws||e.data==='pong')return;tries=0;const m=JSON.parse(e.data);if(m.t==='state')hear(m);else if(m.t==='offer')join(m);else if(m.t==='hand')hand=m.up;else if(m.t==='no'){why=m.retry?'':m.why;if(m.retry||/full/.test(m.why))due=now()+(m.retry?4000:30000)}};
    s.onclose=()=>{if(s===ws){ws=null;retry=now()+Math.min(60,2**++tries)*1000}}}
  function leave(){const s=ws;ws=null;if(s)s.close(1000);hang();hand=0;why=''}
  function drop(p){if(p){p.onconnectionstatechange=p.ontrack=null;p.close()}}
  function hang(){got=want=due=0;drop(next);next=null;drop(pc);pc=null;join.n=(join.n||0)+1;v.srcObject=big.srcObject=null;scr.visible=false}
  // Two pings with no answer mean the line is dead, even if the browser hasn't noticed
  setInterval(()=>{const s=ws;if(!s||s.readyState!==1)return;if(++quietly>2){s.close();return s.onclose()}s.send('ping')},25000);
  async function join(m){const n=join.n=(join.n||0)+1,s=ws,p=new RTCPeerConnection({iceServers:ICE,bundlePolicy:'max-bundle'}),ms=new MediaStream();drop(next);next=p;
    // The old picture stays up until the new one is ready
    p.ontrack=e=>{ms.addTrack(e.track);if('jitterBufferTarget'in e.receiver)try{e.receiver.jitterBufferTarget=200}catch{}};
    p.onconnectionstatechange=()=>{if(n!==join.n)return;const c=p.connectionState;if(c==='connected'){if(pc!==p)drop(pc);pc=p;next=null;got=1;due=0;why='';v.srcObject=ms;big.srcObject=ms;play()}else if(c==='failed'||c==='disconnected')due=now()+(c==='failed'?500:5000)};
    try{await p.setRemoteDescription({type:'offer',sdp:m.sdp});await p.setLocalDescription(await p.createAnswer());await new Promise(r=>{if(p.iceGatheringState==='complete')return r();p.onicegatheringstatechange=()=>p.iceGatheringState==='complete'&&r();setTimeout(r,2000)});
      if(n!==join.n||s!==ws)return drop(p);send({t:'answer',sdp:p.localDescription.sdp});due=now()+20000}catch{drop(p);if(n===join.n)due=now()+5000}}

  /* Sound. A browser only lets a page make noise after a tap, so sitting down or the button on the card starts it */
  async function play(){v.muted=!loud||hosting();if(!v.muted&&news.live)try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    // A new picture interrupts the old play(), which isn't the browser refusing to make noise
    try{await v.play()}catch(e){if(e.name==='NotAllowedError'&&!v.muted){v.muted=true;loud=0;v.play().catch(()=>{})}}big.play().catch(()=>{})}
  function hear1(on=1){if(on&&hosting())return G.say('This device is presenting, so the talk stays silent here',5);loud=on;play()}
  // This device has started presenting in another tab. This one may be hidden, where tick() doesn't run
  addEventListener('storage',e=>{if(e.key==='meteora-host'&&hosting())v.muted=true})
  addEventListener('pointerup',()=>{if(playing()&&v.paused)play()});

  function turn(){const w=v.videoWidth,h=v.videoHeight;if(!w||!news.live)return;const a=news.live.turn,s=a%180,k=Math.min(W/(s?h:w),T/(s?w:h));scr.scale.set(w*k,h*k,1);scr.rotation.z=-a*Math.PI/180;scr.visible=!!got}
  for(const e of ['resize','loadeddata','playing'])v.addEventListener(e,turn);
  function fill(){const a=news.live.turn,w=big.videoWidth||16,h=big.videoHeight||9,s=a%180,k=Math.min(innerWidth/(s?h:w),innerHeight/(s?w:h));Object.assign(big.style,{width:w*k+'px',height:h*k+'px',transform:`translate(-50%,-50%) rotate(${a}deg)`})}

  const raise=()=>{const i=G.mates().id;if(!hand&&i<0)return G.say('To raise a hand, explore with others. The field log has the button',5);send({t:'hand',who:hand?-1:i})};
  G.talk={ask,get on(){return !!news.live},get loud(){return !!(loud&&ws)},get picture(){return picture()},get state(){return{...news,got,loud,hand,why,muted:v.muted,w:v.videoWidth,h:v.videoHeight,t:v.currentTime,ws:!!ws}},time,hear1,
    // What the auditorium's card says while a talk is on or coming up
    text(){const l=news.live,n=news.next;if(l)return why?`"${l.title}" is on, but you can't join: ${why.toLowerCase()}.`:`"${l.title}" is on now.`+(playing()?!picture()?' The screen isn\'t being shared right now.':l.quiet?' The presenter\'s microphone has cut out. Hang on a moment.':loud?'':' The sound is off.'+(P.sit?'':' Sit down to hear it.'):' Connecting.');return n?`Next talk: "${n.title}". ${time(n.at)}. Until then, the screen shows NOAA's history in 13 dates.`:''},
    acts(){return playing()?[[loud?'Turn the sound off':'Turn the sound on',()=>hear1(loud?0:1)],...P.sit?[[hand?'Lower your hand':'Raise your hand',raise]]:[]]:[]}};
  return{tick(dt){const t=now(),on=inside();
    if(t-asked>(news.live||H.over(P.x,P.z,40)?45000:90000)&&!document.hidden&&!ws)ask();
    // A few seconds' grace, so stepping out and back doesn't drop the talk. A hidden page keeps listening
    if(on){away=0;bell.hidden=true;open()}else if((ws||pc)&&(away+=dt)>6)leave();if(!v.muted&&(!on||hosting()))v.muted=true;else if(on&&loud&&v.muted&&got&&!hosting()&&!hush){hush=1;play().finally(()=>setTimeout(()=>hush=0,2000))}
    if(ws&&news.live&&due&&t>due){due=t+20000;send({t:'watch'})}
    const b=!hall.over.hidden&&picture();if(big.hidden===b){big.hidden=!b;hall.over.classList.toggle('talk',b);if(b)big.play().catch(()=>{})}if(b)fill();scr.visible=picture();
    const k=face();if(k!==told){told=k;if(G.near&&G.near.id==='seat'&&G.cardId==='seat')G.near=null}}};
});
