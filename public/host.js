// The page a presenter opens from their host link, and the one that makes those links. src/talk.mjs is the other end.
// The link's secret comes after the #, which browsers never send to a server. This page sends it itself.
(()=>{'use strict';
const $=id=>document.getElementById(id),show=id=>{for(const s of ['lost','manage','host','done'])$(s).hidden=s!==id;scrollTo(0,0)},say=(t,bad)=>{$('say').textContent=t||'';$('say').hidden=!t;$('say').classList.toggle('bad',!!bad)};
const when=t=>new Date(t).toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),[,what,key]=location.hash.match(/^#(talk|manage)=([\w-]{8,128})$/)||[];
const copy=async(t,b)=>{const was=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Select the text to copy it'}setTimeout(()=>b.textContent=was,2000)};
addEventListener('hashchange',()=>location.reload());

/* Making links */
async function ask(q){const r=await fetch('/talk/manage',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(q)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'That did not work');return j}
async function manage(q={do:'list'}){say('');let j;try{j=await ask(q)}catch(e){return say(e.message,1)}
  show('manage');const name=q.title||j.talks.find(t=>t.id===q.id)?.title;$('made').hidden=!j.link;if(j.link){$('mname').textContent=`Host link for "${name}"`;$('url').textContent=`${location.origin}/host#talk=${j.link}`}
  $('gb').textContent=`Talks have used about ${j.gb} GB this month. They stop taking viewers at ${j.most} GB, before Cloudflare starts to charge.`;
  $('list').replaceChildren(...j.talks.map(t=>{const l=document.createElement('li'),p=document.createElement('p'),b=document.createElement('b'),r=document.createElement('div');b.textContent=t.title;p.append(b,document.createElement('br'),(t.live?'On now. ':'')+when(t.at));r.className='row';
    for(const [n,d,sure] of [...t.live?[['End it now','end',1]]:[],['New link','renew',t.live],['Cancel','cancel',1]]){const k=document.createElement('button');k.textContent=n;k.onclick=()=>{if(sure&&!k.sure){k.sure=1;k.textContent='Sure? Tap again';setTimeout(()=>{k.sure=0;k.textContent=n},4000);return}manage({do:d,id:t.id})};r.append(k)}l.append(p,r);return l}));
  if(!j.talks.length){const l=document.createElement('li');l.textContent='Nothing yet.';$('list').append(l)}}
$('add').onsubmit=async e=>{e.preventDefault();await manage({do:'add',title:$('title').value,at:new Date($('at').value).getTime()});if($('say').hidden)$('title').value=''};
$('copy').onclick=()=>copy($('url').textContent,$('copy'));$('send').hidden=!navigator.share;$('send').onclick=()=>navigator.share({url:$('url').textContent}).catch(()=>{});$('openit').onclick=()=>open($('url').textContent,'_blank','noopener');

/* Presenting */
const TINT=['Coral','Teal','Violet','Green','Blue','Rose'],KIND=['Otter','Heron','Turtle','Seal','Puffin','Orca','Beaver','Caribou','Pelican','Dolphin','Crab','Osprey'];// the same lists as company.js
const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600,media=navigator.mediaDevices||{};
const ICE=[{urls:'stun:stun.cloudflare.com:3478'}];
let ws=null,hi=null,live=0,quietly=0,sent=0,over=0,tries=0,pc=null,wanted=0,run=0,answer=null,log=[],most=0;
let eye=null,ear=null,snd=null,muted=0,mics=0,side=0,held=90,extra=0,told='',spoke=0,last={e:-1,at:0,still:0};
const angle=()=>screen.orientation?screen.orientation.angle:((window.orientation||0)+360)%360,send=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},on=t=>!!t&&t.readyState==='live';
const note=t=>{log.push(new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:'2-digit'})+'  '+t);if(log.length>200)log.splice(1,1)};
// iPhones film the screen as if it were held upright, so a sideways phone sends a sideways picture
const turn=()=>{const v=$('v');return((side&&v.videoHeight>v.videoWidth?360-held:0)+extra)%360},lost=()=>wanted&&!muted&&(!on(ear)||ear.muted);
function tell(){const m={t:'set',turn:turn(),quiet:lost()?1:0},k=JSON.stringify(m);if(live&&k!==told){told=k;send(m)}}

function line(){if(over)return;const s=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/talk/host');
  s.onopen=()=>{quietly=0;send({t:'hello',key})};s.onmessage=e=>{quietly=0;if(s===ws&&e.data!=='pong')hear(JSON.parse(e.data))};
  s.onclose=()=>{if(s!==ws||over)return;ws=null;if(answer){answer[1](Error('Lost the line'));answer=null}if(!hi&&tries>3)say('The hall isn\'t answering. Talks may not be set up yet.',1);setTimeout(line,Math.min(15,2**tries++)*1000)}}
// Two pings with no answer mean the line is dead, even if the browser hasn't noticed
setInterval(()=>{const s=ws;if(!s||s.readyState!==1)return;if(++quietly>2){s.close();return s.onclose()}s.send('ping')},20000);
function hear(m){
  if(m.t==='hi'){tries=0;hi=m;told='';if($('host').hidden&&$('done').hidden)show('host');$('ht').textContent=m.title;$('hw').textContent=`${when(m.at)}. This link works until ${when(m.until)}.`;say('');
    // Back after a lost line, or after this page was closed and opened again in the middle of a talk
    if(live&&!m.live)finish('The talk ended while this page was offline');else if(m.live&&!live){live=m.live;if(!pc)say('You\'re still on stage. Share your screen again to carry on.')}else if(live&&(!sent||!pc||pc.connectionState!=='connected'))publish();tell();paint()}
  else if(m.t==='answer'){if(answer&&answer[2]===m.n){answer[0](m.sdp);answer=null}}
  else if(m.t==='on'){if(!live)note('The talk started');sent=1;live=m.since;awake();told='';tell();paint()}
  else if(m.t==='room'){most=Math.max(most,m.n);$('count').textContent=m.n===1?'1 person is watching':m.n+' people are watching';
    // Hands that are still up keep their place, and the keyboard's
    const up=new Map([...$('hands').children].map(l=>[l.dataset.i,l]));for(const [i,l] of up)if(!m.hands.some(h=>h[0]===i))l.remove();for(const [i,w] of m.hands){if(up.has(i))continue;const l=document.createElement('li'),b=document.createElement('button');b.textContent=`✋ ${TINT[w%6]} ${KIND[w/6|0]}. Tap when answered`;b.onclick=()=>send({t:'seen',i});l.dataset.i=i;l.append(b);$('hands').append(l)}}
  else if(m.t==='again'){if(on(eye)){note('Sent the screen again');publish()}}
  else if(m.t==='check'){if(!sent||!pc||pc.connectionState!=='connected')publish()}
  else if(m.t==='over')finish(m.why);
  else if(m.t==='no'){if(answer){answer[1](Error(m.why));answer=null}if(m.retry||m.busy)return say(m.why+(m.busy?'. Try again when it\'s over.':'. Trying again.'),1);over=1;if(live)finish(m.why);else{stop();show('lost');say(m.why,1)}}}

// Sends the screen and sound to the relay. It's done again whenever the connection or what's shared changes
async function publish(){const n=++run;clearTimeout(publish.t);if(!on(eye))return;let p;
  try{p=new RTCPeerConnection({iceServers:ICE,bundlePolicy:'max-bundle'});const names=[['screen',eye],...on(ear)?[['voice',ear]]:[],...on(snd)?[['sound',snd]]:[]],tx=names.map(([,t])=>p.addTransceiver(t,{direction:'sendonly'}));
    // Every browser can play these two. iPhones do the first in hardware
    const caps=RTCRtpSender.getCapabilities&&RTCRtpSender.getCapabilities('video');if(caps&&tx[0].setCodecPreferences){const k=[/h264/i,/vp8/i].map(r=>caps.codecs.filter(c=>r.test(c.mimeType))),x=caps.codecs.filter(c=>/rtx|red|ulpfec/i.test(c.mimeType));if(!phone)k.reverse();try{tx[0].setCodecPreferences([...k[0],...k[1],...x])}catch{}}
    p.voice=tx[names.findIndex(x=>x[0]==='voice')]?.sender;await p.setLocalDescription(await p.createOffer());
    for(const [i,t] of tx.entries()){const q=t.sender.getParameters(),z=eye.getSettings();if(!q.encodings||!q.encodings[0])continue;Object.assign(q.encodings[0],i?{maxBitrate:names[i][0]==='voice'?40000:64000}:{maxBitrate:1450000,maxFramerate:15,scaleResolutionDownBy:Math.max(1,Math.max(z.width||0,z.height||0)/1600)});await t.sender.setParameters(q).catch(()=>{})}
    await new Promise(r=>{if(p.iceGatheringState==='complete')return r();p.onicegatheringstatechange=()=>p.iceGatheringState==='complete'&&r();setTimeout(r,2000)});
    if(n!==run)return p.close();if(!ws||ws.readyState!==1)throw Error('Lost the line');
    const sdp=await new Promise((ok,no)=>{if(answer)answer[1](Error('Replaced'));answer=[ok,no,n];setTimeout(no,15000,Error('The relay did not answer'));send({t:'publish',n,sdp:p.localDescription.sdp,tracks:tx.map((t,i)=>[t.mid,names[i][0]])})});if(n!==run)return p.close();await p.setRemoteDescription({type:'answer',sdp});
    await new Promise((ok,no)=>{const t=setTimeout(no,20000,Error('Could not reach the relay'));const f=()=>{if(p.connectionState==='connected'){clearTimeout(t);ok()}else if(/failed|closed/.test(p.connectionState)){clearTimeout(t);no(Error('Could not reach the relay'))}};p.onconnectionstatechange=f;f()});
    if(n!==run)return p.close();if(pc)pc.close();pc=p;publish.n=0;
    // The microphone may have been switched while this was connecting
    if(p.voice&&on(ear)&&p.voice.track!==ear)p.voice.replaceTrack(ear);
    p.onconnectionstatechange=()=>{if(pc!==p)return;const s=p.connectionState;clearTimeout(publish.t);if(s==='failed'||s==='disconnected'){note('Lost the connection');publish.t=setTimeout(publish,s==='failed'?500:6000)}};
    sent=0;send({t:'live',turn:turn(),quiet:lost()?1:0});say('');paint();return 1}
  catch(e){if(p)p.close();if(n!==run)return;publish.n=(publish.n||0)+1;if(live&&!over){say(e.message+'. Trying again.',1);publish.t=setTimeout(publish,Math.min(20,2**publish.n)*1000)}else say(e.message+'.',1)}}

async function share(){say('');if(!media.getDisplayMedia)return say('This browser can\'t share its screen. Use a computer, or an iPhone with iOS 27 or later.',1);
  // Once the microphone is on, other sounds should mix with it instead of taking it away
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
  if(side&&angle()%180)held=angle();let s;try{s=await media.getDisplayMedia({video:{frameRate:15},audio:!phone})}catch(e){return say(e.name==='NotAllowedError'?'Nothing was shared. Press the button to try again.':'The share didn\'t start ('+e.name+').',1)}
  const old=[eye,snd];eye=s.getVideoTracks()[0];snd=s.getAudioTracks()[0]||null;for(const t of old)if(t){t.onended=null;t.stop()}
  eye.contentHint='detail';$('v').srcObject=new MediaStream([eye]);$('v').play().catch(()=>{});const mine=eye;eye.onended=()=>{if(eye===mine){note('The screen share stopped');say('Your screen is no longer shared. Your audience can still hear you.',1);paint()}};note('Sharing the screen');paint();
  if(!on(ear))await voice();if(live)publish();paint()}

/* The microphone. An iPhone can take it away when another app or page makes a sound, so this keeps trying to get it back */
async function voice(){const n=++mics;wanted=1;mark(1);let t;try{t=(await media.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})).getAudioTracks()[0]}catch(e){if(!on(ear)&&!live)mark(0);if(!on(ear)&&!document.hidden){if(e.name==='NotAllowedError')wanted=0;say('The microphone is off. '+(e.name==='NotAllowedError'?'Allow it for this page, then press the button.':'Press the button to try again.'),1)}tell();paint();return}
  if(n!==mics||over)return t.stop();const old=ear;ear=t;if(old){old.onmute=old.onunmute=old.onended=null;old.stop()}t.enabled=!muted;last.still=0;last.e=-1;
  const gone=w=>{if(ear!==t)return;note('The microphone was '+w);tell();paint();if(lost())say('Your microphone was cut off, maybe by another app\'s sound. Trying to get it back.',1);setTimeout(rescue,4000)};t.onmute=()=>gone('paused by the device');t.onended=()=>gone('stopped');t.onunmute=()=>{if(ear===t){note('The microphone is back');say('');tell();paint()}};
  if(old){note('The microphone was restarted');say('')}if(live){if(pc&&pc.voice)await pc.voice.replaceTrack(t).catch(()=>publish());else publish()}tell();paint()}
let busy=0;async function rescue(){if(busy||over||!lost()&&last.still<15)return;busy=1;last.still=0;try{await voice()}finally{busy=0}}
setInterval(()=>lost()&&rescue(),8000);
// A microphone that hears exactly nothing for 15 seconds has been cut off, even if the browser doesn't say so
setInterval(async()=>{const v=pc&&pc.voice;if(!live||!v||muted||!on(ear))return;let e=-1;try{(await v.getStats()).forEach(s=>{if(s.type==='media-source'&&s.totalAudioEnergy!==undefined)e=s.totalAudioEnergy})}catch{}if(e<0)return;const d=e-last.e;if(last.e>=0&&d>=0){if(d>2e-5)spoke=Date.now();last.still=d===0?last.still+1:0;if(last.still===15){note('The microphone went silent');rescue()}}last.e=e;paint()},1000);

function paint(){const P=$('v').videoWidth,ok=on(eye);$('lv').hidden=!live;if(live)$('lv').textContent=`You're live, ${Math.max(0,Math.floor((Date.now()-live)/60000))} min`;$('stage').hidden=!ok;$('ss').textContent=ok?'Shared':eye?'Stopped':'Not shared yet';
  $('ms').textContent=muted?'Muted':lost()?'Cut off. Trying to get it back':!on(ear)?'Off':live&&pc&&pc.voice?Date.now()-spoke<3000?'On, and your audience can hear you':'On. It\'s quiet':'On';
  $('hold').hidden=!phone||!!live;$('hint').hidden=!side;$('share').textContent=eye?ok?'Share something else':'Share your screen again':'Share your screen';$('share').classList.toggle('go',!ok);$('start').hidden=!ok||!!live;$('mic').hidden=!eye||on(ear)&&!ear.muted;$('mute').hidden=!on(ear);$('mute').textContent=muted?'Unmute':'Mute';$('mute').setAttribute('aria-pressed',!!muted);$('turn').hidden=!ok||!phone&&!extra;$('room').hidden=!live;
  $('tip').textContent=!live?'':phone?'Open your slides now and talk. Come back to this page to answer hands or finish.':'Show your slides in the window you shared, and talk.';if(ok&&P)fit()}
function fit(){const v=$('v'),w=v.videoWidth,h=v.videoHeight,b=$('stage');if(!w||b.hidden)return;const a=turn(),s=a%180,k=Math.min(b.clientWidth/(s?h:w),innerHeight*.42/(s?w:h));b.style.height=(s?w:h)*k+'px';Object.assign(v.style,{width:w*k+'px',height:h*k+'px',transform:`translate(-50%,-50%) rotate(${a}deg)`})}
$('v').addEventListener('resize',()=>{fit();tell()});addEventListener('resize',fit);
const spun=()=>{const a=angle();if(a%180){held=a;extra=0}fit();tell()};if(screen.orientation)screen.orientation.addEventListener('change',spun);addEventListener('orientationchange',spun);
for(const [id,s] of [['up',0],['side',1]])$(id).onclick=()=>{side=s;extra=0;$('up').setAttribute('aria-pressed',!s);$('side').setAttribute('aria-pressed',!!s);spun();paint()};
$('share').onclick=share;$('mic').onclick=()=>{say('');voice()};$('turn').onclick=()=>{extra=(extra+90)%360;fit();tell();paint()};$('mute').onclick=()=>{muted=muted?0:1;if(ear)ear.enabled=!muted;last.still=0;note(muted?'Muted':'Unmuted');tell();paint()};
$('start').onclick=async()=>{const b=$('start');b.disabled=true;b.textContent='Starting';await publish();b.disabled=false;b.textContent='Start the talk'};
let sure=0;$('end').onclick=()=>{if(!sure){sure=1;$('end').textContent='End it for everyone? Tap again';setTimeout(()=>{sure=0;$('end').textContent='End the talk'},4000);return}sure=0;if(ws)send({t:'end'});else say('You\'re offline right now. The talk ends by itself if you stay away.',1)};
// A phone that dims would stop the page while you're looking at it
const awake=()=>{if(live&&!document.hidden&&navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!live)return;note(document.hidden?'Left this page':'Came back to this page');if(!document.hidden){awake();rescue();if(ws&&ws.readyState>1){tries=0}}paint()});setInterval(()=>{if(live)paint()},15000);
// Tells the island, if it's open in another tab here, to stay silent: its sound can take the microphone away
const mark=v=>{try{v?localStorage.setItem('meteora-host',Date.now()):localStorage.removeItem('meteora-host')}catch{}};setInterval(()=>(live||on(ear))&&mark(1),5000);addEventListener('pagehide',()=>mark(0));
addEventListener('beforeunload',e=>{if(live&&!over)e.preventDefault()});
function stop(){run++;mics++;clearTimeout(publish.t);if(pc)pc.close();pc=null;for(const k of [eye,ear,snd])if(k){k.onended=k.onmute=null;k.stop()}eye=ear=snd=null;wanted=0;live=0;mark(0)}
function finish(why){const t=live;stop();note('The talk ended');
  show('done');say('');$('why').textContent=(why?why+'. ':'')+`It ran for ${Math.max(1,Math.round((Date.now()-(t||Date.now()))/60000))} min, with up to ${most} watching at once.`;$('log').textContent=log.join('\n');$('again').hidden=!!over}
$('again').onclick=()=>{log=[];most=0;muted=0;show('host');paint()};$('lcopy').onclick=()=>copy($('why').textContent+'\n'+$('log').textContent,$('lcopy'));

if(what==='manage')manage();else if(what==='talk'){paint();line()}else show('lost');
window.host={get state(){return{live,turn:turn(),lost:!!lost(),pc:pc&&pc.connectionState,log}},get ear(){return ear}};
})();
