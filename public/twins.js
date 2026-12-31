// Live weather in every land. Each one has a twin, a real place whose latest weather report sets its sky, wind, rain and snow.
// A buoy off Newport, Oregon sets the size of the waves on the island's open side. The lands share one clock, so daylight doesn't follow the twins.
// The Worker passes the reports along as /live/lands and /live/newport. When one won't load, the sign shows a saved reading and says so.
MODS.push(G=>{
  let off=0;// how far this device's clock is from the server's, when it's badly wrong
  const {S,P,esc}=G,HOUR=36e5,FRESH=3*HOUR,NOW=()=>Date.now()+off,mph=v=>Math.round(v*2.23694),ft=m=>Math.round(m*3.28084),F=c=>Math.round(c*9/5+32);
  // In the order of CLIMATES. id: the airport that reports. alt: the one to use when that report is missing, old or looks wrong.
  // sign: where the sign stands and which way it faces. dull: the sky's colors when it's overcast. bright: a clear sky, where that isn't the look in CLIMATES. old: a saved report
  const TWINS=[
    {n:'Utqiaġvik',of:'Alaska',id:'PABR',alt:['PAWI','Wainwright, Alaska'],la:71.29,lo:-156.79,tz:'America/Anchorage',sign:[-135.5,-60,0],why:'NOAA has studied the Arctic air there since 1973.',bright:['#d3e6ee','#6aa3c6',2.4,800],dull:['#cbd8de','#8fa5b0',1.3,430],
      old:{temp:-20,wdir:290,wspd:6,visib:'10+',clouds:[{cover:'OVC',base:3100}]}},
    {n:'Key West',of:'Florida',id:'KEYW',alt:['KNQX','the naval air station beside Key West'],la:24.56,lo:-81.78,tz:'America/New_York',sign:[-152.5,49.5,3.53],why:'It sits beside a living reef, inside a NOAA marine sanctuary.',dull:['#aebfc0','#6d8893',1.2,600],
      old:{temp:16.7,wdir:360,wspd:11,visib:'10+',cover:'CLR',clouds:[]}},
    {n:'Norman',of:'Oklahoma',id:'KOUN',alt:['KOKC','Oklahoma City'],la:35.22,lo:-97.44,tz:'America/Chicago',sign:[105.5,-105,5.89],why:"It is home to NOAA's National Severe Storms Laboratory.",dull:['#b3b4a9','#717f86',1.2,650],
      old:{temp:14,wdir:170,wspd:17,visib:'10+',cover:'CLR',clouds:[]}},
    {n:'Newport',of:'Oregon',id:'KONP',alt:['K6S2','Florence, Oregon'],la:44.63,lo:-124.05,tz:'America/Los_Angeles',sign:[138,118,4.1],why:"NOAA's Pacific research ships are based there.",bright:['#c3dbe0','#3f86b4',2.6,900],dull:['#8b9ba2','#4b5e6a',1,360],
      old:{temp:6,wdir:170,wspd:12,wgst:17,visib:3,wxString:'-RA BR',clouds:[{cover:'FEW',base:2800},{cover:'SCT',base:4000}]}},
    {n:'Boulder',of:'Colorado',id:'KBDU',alt:['KBJC','Broomfield, Colorado'],la:40.01,lo:-105.27,tz:'America/Denver',sign:[33,-17,.45],why:"Several of NOAA's research labs and its Space Weather Prediction Center are there.",dull:['#a7b6ba','#64798a',1.2,600],
      old:{temp:11,wdir:40,wspd:3,visib:'10+',cover:'CLR',clouds:[]}}];
  const SAVED='December 30, 2026',OLDSEA={h:4.3,p:13,w:13,id:'46050',where:'20 nautical miles offshore',saved:1};
  const FALL=[[/TS/,'Thunderstorm'],[/FZRA|FZDZ/,'Freezing rain'],[/PL/,'Sleet'],[/RA[A-Z]*SN|SN[A-Z]*RA/,'Rain and snow'],[/BLSN/,'Blowing snow'],[/\+(SH)?SN/,'Heavy snow'],[/-(SH)?SN|SG/,'Light snow'],[/(^|[^R])SN/,'Snow'],[/DRSN/,'Drifting snow'],[/GR|GS/,'Hail'],[/\+(SH)?RA/,'Heavy rain'],[/-(SH)?RA/,'Light rain'],[/RA/,'Rain'],[/DZ/,'Drizzle'],[/UP/,'Rain or snow'],[/IC/,'Ice crystals in the air'],[/FG/,'Fog'],[/BR/,'Mist'],[/HZ/,'Haze'],[/FU/,'Smoke'],[/DU|SA|DS|SS/,'Dust']];
  const COVER={FEW:.15,SCT:.4,BKN:.75,OVC:1,OVX:1,VV:1},DIR=['north','northeast','east','southeast','south','southwest','west','northwest'];

  // Sensors fail one at a time, so a report can have a temperature but no wind or no sky. That isn't the same as calm or clear
  const windy=m=>m.wspd!=null,skied=m=>!!m.cover||!!(m.clouds&&m.clouds.length);
  // Turns an airport's report into what the land needs. Weather "in the vicinity" (VC) isn't at the airport, so it doesn't count.
  // near: other recent reports. They fill in how a missing wind or sky looks, but the sign still says it wasn't reported
  function read(m,at,where,near=[]){const wx=String(m.wxString||'').split(/\s+/).filter(w=>w&&!/^[-+]?VC/.test(w)).join(' '),cold=m.temp<=1,air=windy(m)?m:near.find(windy)||{wspd:6},up=skied(m)?m:near.find(skied)||{cover:'SCT'},wind=(+air.wspd||0)*.5144,gust=Math.max(wind,Math.min(60,(+air.wgst||0)*.5144)),vis=m.visib==null||m.visib===''?10:Math.min(10,parseFloat(m.visib)||0);
    // deck: clouds near enough to draw as clouds. high: thin ones of ice, far overhead. base: how high the layer that covers the most starts, in feet
    let cover=0,top='',deck=0,high=0,base=null;for(const c of up.clouds&&up.clouds.length?up.clouds:[up]){const n=COVER[c.cover]||0,ice=c.base>=20000,v=n*(ice?.5:1);if(v>cover){cover=v;top=c.cover}if(ice)high=Math.max(high,n);else if(n>deck){deck=n;base=c.base??null}}
    const falling=wx.replace(/DRSN/g,''),some=(r,l)=>{const w=falling.match(new RegExp(`(\\+|-)?[A-Z]*(?:${r})`));return w?w[1]==='+'?1:w[1]==='-'?.35:l:0};
    const wet=Math.max(some('RA|PL|GR|GS',.65),some('DZ',.3),cold?0:some('UP',.35)),fell=some('SN|SG',.7),thick=fell&&vis<=.25&&!/FG/.test(wx),snow=Math.max(thick?1:fell,some('IC',.15),cold?some('UP',.35):0);// snow that hides everything past a quarter mile is heavy, whatever the code says
    const least=wet>.3||snow>.3?.8:/FG/.test(wx)?.7:0;cover=Math.max(cover,least);deck=Math.max(deck,least);base??=/FG/.test(wx)||/OVX|VV/.test(top)?300:4500;// when fog or snow hides the sky, the cloud is all but on the ground
    const dir=typeof air.wdir==='number'&&wind?air.wdir:null,sky=(FALL.find(([r])=>r.test(wx))||[])[1]||(!skied(m)?'Sky not reported':!top?/SKC|CAVOK/.test(m.cover)?'Clear sky':'No low clouds':top==='FEW'?'A few clouds':top==='SCT'?'Scattered clouds':top==='BKN'?'Mostly cloudy':'Overcast');
    return{at,where,t:F(m.temp),wind,gust,dir,vis,cover,deck,high,base,wet,snow,bolt:/TS/.test(wx)?1:0,sky,mute:!windy(m),saved:!at}}
  const windOf=r=>r.mute?'Wind not reported':!r.wind?'No wind':`Wind ${r.dir==null?'from all directions':'from the '+DIR[Math.round(r.dir/45)%8]}, ${mph(r.wind)} mph${r.gust>r.wind+1?', gusts to '+mph(r.gust):''}`;
  const time=(t,tz)=>new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:tz,timeZoneName:'short'}).format(t),ago=t=>{const m=Math.max(0,Math.round((NOW()-t)/6e4));return m<1?'just now':m<90?m+(m===1?' minute ago':' minutes ago'):Math.round(m/60)+' hours ago'};
  const middle=l=>[...l].sort((a,b)=>a-b)[l.length>>1];

  /* The readings. over is a storm replay in one land, from replay.js. It covers that land's live reading and never changes it */
  let over=null;const seen=i=>over&&over.i===i?over.r:now[i],seaNow=()=>over&&over.sea||sea;
  const now=TWINS.map(()=>null);let sea=null,live=1;const next={air:0,sea:0};
  // Stations do send wrong numbers sometimes. A temperature far from what both stations have said over the last three hours is passed over
  function choose(t,l){const q=l.filter(m=>(m.icaoId===t.id||m.icaoId===t.alt[0])&&typeof m.temp==='number'&&m.obsTime*1000<NOW()+HOUR/4&&NOW()-m.obsTime*1000<FRESH).sort((a,b)=>b.obsTime-a.obsTime);if(!q.length)return null;const mid=middle(q.map(m=>m.temp)),ok=q.filter(m=>Math.abs(m.temp-mid)<=14),m=ok.find(m=>m.icaoId===t.id)||ok[0];return read(m,m.obsTime*1000,m.icaoId===t.id?'':t.alt[1],q)}
  const grab=async(u,as)=>{const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(15e3):undefined});if(!r.ok)throw new Error(r.status);const d=Date.parse(r.headers.get('date'))-Date.now();if(!isNaN(d))off=Math.abs(d)>6e5?d:0;return r[as]()};
  async function lands(){next.air=Date.now()+3e5;let l=[];try{l=await grab('/live/lands','json');if(!Array.isArray(l)||!l.length)throw 0}catch{l=[];next.air=Date.now()+6e4}if(!live)return;TWINS.forEach((t,i)=>{const r=choose(t,l);if(r)now[i]=r;else if(!now[i])now[i]=read(t.old,0,'')});changed()}
  // A buoy's line, from the wind speed on: wind, gust, wave height, seconds between waves
  const line=(p,k)=>({at:Date.UTC(p[k-6],p[k-5]-1,p[k-4],p[k-3],p[k-2]),w:p[k]==='MM'?-1:+p[k],h:p[k+2]==='MM'?0:+p[k+2],p:p[k+3]==='MM'?0:+p[k+3]}),good=b=>b.h>0&&b.h<20&&NOW()-b.at<FRESH;
  async function buoy(){next.sea=Date.now()+6e5;let b=null;
    try{const l=(await grab('/live/newport','text')).split('\n').filter(x=>/^\d/.test(x)).map(x=>x.trim().split(/\s+/)).filter(p=>p.length>9).map(p=>line(p,6)),q=l.filter(good),mid=q.length?middle(q.map(x=>x.h)):0;b=q.find(x=>x.h<mid*2&&x.h>mid/2);if(b){const near=f=>(l.find(x=>f(x)&&Math.abs(x.at-b.at)<HOUR)||b);b={...b,p:near(x=>x.p>0).p,w:near(x=>x.w>=0).w,id:'46050',where:'20 nautical miles offshore'}}}catch{}
    // Buoys break loose in winter storms, so the next ones along the coast stand in
    if(!b)try{const l=(await grab('/live/buoys','text')).split('\n').map(x=>x.trim().split(/\s+/));for(const [id,where] of [['46029','off the mouth of the Columbia River'],['46015','off Port Orford, Oregon']]){const p=l.find(p=>p[0]===id),q=p&&p.length>12&&line(p,9);if(q&&good(q)){b={...q,id,where};break}}}catch{}
    if(!live)return;if(b)sea=b;else{sea||=OLDSEA;next.sea=Date.now()+12e4}changed()}
  // Nothing on a sign is ever more than three hours old, unless it says it's a saved reading
  function expire(){let n=0;now.forEach((r,i)=>{if(r&&!r.saved&&NOW()-r.at>FRESH+HOUR/4){now[i]=read(TWINS[i].old,0,'');n=1}});if(sea&&!sea.saved&&NOW()-sea.at>FRESH+HOUR/4){sea=OLDSEA;n=1}if(n)changed()}
  // A new reading redraws the signs. The card is built again only if its own land has something new, so nobody loses their place in it
  const last=[];function changed(){drawn=-1e9;TWINS.forEach((t,i)=>{const r=now[i],k=JSON.stringify([r,i===3&&sea&&[sea.id,sea.at,sea.h]]);if(k===last[i])return;last[i]=k;if(G.near&&G.near.id==='twin'+i&&!G.busy)G.near=null})}
  document.addEventListener('visibilitychange',()=>{drawn=-1e9});

  /* From a reading to a sky. game.js mixes the lands' skies together as you cross between them */
  const aim=TWINS.map((t,i)=>{const c=CLIMATES[i],b=t.bright||[c.low,c.top,c.sun,c.far];return{b:[new C(b[0]),new C(b[1]),b[2],b[3]],d:[new C(t.dull[0]),new C(t.dull[1]),t.dull[2],t.dull[3]]}}),lo=new C(),hi=new C();
  function skies(dt,k){TWINS.forEach((t,i)=>{const r=seen(i),c=CLIMATES[i],q=c.now;
      // Where the live weather isn't shown, only the Storm Coast has its bank of clouds
      G.wx.bank(i,mix(i===3?1:0,q.deck,G.real),mix(i===3?.5:0,Math.max(q.wet,q.snow*.6),G.real),q.bolt*G.real,mix(c.was.base,q.base,G.real));if(!r)return;const {b,d}=aim[i],grey=sst(.2,1,r.cover),clear=mix(b[3],d[3],Math.max(grey*.5,r.wet,r.snow)),e=k||1-Math.exp(-dt*(over&&over.i===i?1.2:.7));
      lo.copy(b[0]).lerp(d[0],grey);hi.copy(b[1]).lerp(d[1],grey);q.low.lerp(lo,e);q.top.lerp(hi,e);
      // How far you can see. Ten miles is as far as a station reports, and the island is small, so the distance is squeezed to fit
      const to={sun:mix(b[2],d[2],grey),far:r.vis>=9?clear:Math.min(clear,mix(35,b[3],Math.pow(r.vis/10,.6))),grey,cover:r.cover,wet:r.wet,snow:r.snow,bolt:r.bolt,deck:r.deck,high:r.high,base:r.base};
      // Gusts come and go. The clock is shared, so everyone feels the same one
      const g=mix(r.wind,r.gust,Math.pow(.5+.5*Math.sin(G.W*.37+i*2)*Math.sin(G.W*.17+i),2)),a=(r.dir??270)*Math.PI/180;to.wx=-Math.sin(a)*g;to.wz=Math.cos(a)*g;
      for(const n in to)q[n]+=(to[n]-q[n])*e;c.t=r.t;})}
  // Lightning lights up the sky softly, at most once in seven seconds, and never for visitors who ask for less motion
  // strike says when, on the island's clock, and how far off it is, for the thunder in sound.js. During a storm replay there's one every time
  const strike=k=>{let r=Math.abs(Math.sin(k*91.7)*4375.5)%1;const far=r*37%1;if(over&&over.r.bolt)r/=2;return r<.5?{at:k*7+r*4,far,wait:.6+far*4}:null};
  const flash=()=>{if(G.calm)return 0;const s=strike(Math.floor(G.W/7)),t=s?G.W-s.at:-1;return t>0&&t<1?Math.exp(-t*5)*Math.min(1,t*20)*1.4:0};
  // The sea grows or settles slowly, so it never jumps
  const size={h:1.5,p:7,w:8};function seas(dt,k){const sea=seaNow();if(!sea)return;const p=sea.p>=3?sea.p:5*Math.sqrt(sea.h),w=sea.w>=0?sea.w:6*Math.sqrt(sea.h),to={h:clamp(sea.h,.3,12),p:clamp(p,3,13),w:clamp(w,0,25)};let off=0;for(const n in to)off=Math.max(off,Math.abs(to[n]-size[n]));if(off<.001)return;const e=k||1-Math.exp(-dt*(over&&over.sea?.5:.15));for(const n in to)size[n]=off<.02?to[n]:size[n]+(to[n]-size[n])*e;ISLE.size(size.h,size.p,size.w)}

  /* The signs, each with a windsock that shows the twin's wind */
  const W=640,H=440,signs=TWINS.map((t,i)=>{const [x,z,r]=t.sign,g=new THREE.Group(),c=document.createElement('canvas');c.width=W;c.height=H;const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
    g.position.set(x,Math.max(height(x,z),height(x+Math.sin(r)*3,z+Math.cos(r)*3)),z);g.rotation.y=r;for(const s of [-1.9,1.9])mesh(cyl(.11,.13,6,8),'#7a4a28',s,1.4,-.05,g);mesh(box(4.6,3.2,.16),'#7a4a28',0,2.95,0,g);const f=new THREE.Mesh(new THREE.PlaneGeometry(4.36,3),new THREE.MeshBasicMaterial({map:tx}));f.position.set(0,2.95,.09);g.add(f);mesh(cyl(.05,.05,2.4,6),'#dfe5e6',1.9,5.4,-.05,g);fuse(g,[f]);
    const sock=new THREE.Group();sock.rotation.order='YXZ';sock.position.set(1.9,6.5,-.05);for(let k=0;k<4;k++){const q=mesh(cyl(.3-k*.045,.255-k*.045,.45,10),k%2?'#fff4dc':'#ff6a3d',0,0,.3+k*.45,sock);q.rotation.x=-Math.PI/2}g.add(sock);S.add(g);return{t,i,x,z,r,g,k:c.getContext('2d'),tx,sock,said:''}});
  function fit(k,s,x,y,w,px,b=600){do k.font=`${b} ${px}px Overpass, system-ui, sans-serif`;while(k.measureText(s).width>w&&--px>14);k.fillText(s,x,y)}
  const seaLine=()=>sea?`Seas ${ft(sea.h)} ${ft(sea.h)===1?'foot':'feet'} at the buoy`:'';
  // A replay's sign is orange, so nobody takes it for the weather now
  function replayed(s){const {i,k}=s,l=G.replay.lines(i),said=JSON.stringify(l);if(said===s.said)return;s.said=said;k.fillStyle='#7a2408';k.fillRect(0,0,W,H);k.fillStyle='#ffb27a';k.fillRect(0,0,W,64);k.textBaseline='alphabetic';k.textAlign='left';k.fillStyle='#3a1000';fit(k,'REPLAY, NOT LIVE',30,46,580,38,800);
    k.fillStyle='#fff';fit(k,l.n,30,122,580,46,800);k.fillStyle='#ffe0cc';fit(k,`${l.place}, ${l.when}`,30,164,580,30);k.fillStyle='#fff';fit(k,l.wind,30,240,580,48,800);k.fillStyle='#ffe0cc';fit(k,[l.temp,l.sky].filter(Boolean).join(', ')||'Its reports stopped for 21 hours',30,296,580,34);if(l.sea)fit(k,l.sea,30,344,580,34);k.fillStyle='#ffffff33';k.fillRect(30,368,580,3);k.fillStyle='#fff';fit(k,'Real reports from that storm, sped up',30,410,580,27);s.tx.needsUpdate=true}
  function paint(s){if(over&&over.i===s.i)return replayed(s);const {t,i,k}=s,r=now[i],when=!r?'':r.saved?`Saved ${SAVED}`:`${time(r.at,t.tz)}, ${ago(r.at)}`,said=r?[r.t,r.sky,windOf(r),when,r.where,i===3?seaLine():''].join('|'):'wait';if(said===s.said)return;s.said=said;
    k.fillStyle='#0b3a4a';k.fillRect(0,0,W,H);k.fillStyle=r&&r.saved?'#ffd9c9':'#ffd34d';k.fillRect(0,0,W,10);k.textBaseline='alphabetic';k.textAlign='left';fit(k,!r?'Checking the weather in':r.saved?'Saved reading from':'Live from',30,52,580,30,800);k.fillStyle='#fff';fit(k,`${t.n}, ${t.of}`,30,102,580,46,800);if(r){
      fit(k,r.t+'°F',30,212,250,104,800);k.fillStyle='#d5e8ee';fit(k,r.sky,300,178,312,36,700);if(i===3&&sea)fit(k,seaLine()+(sea.saved&&!r.saved?' (saved)':''),300,218,312,26);
      fit(k,windOf(r),30,276,580,32);k.fillStyle='#ffffff33';k.fillRect(30,306,580,3);k.fillStyle='#fff';fit(k,(r.saved?'':'Reported ')+when,30,354,580,30);k.fillStyle='#d5e8ee';fit(k,r.saved?'The live report did not load':r.where?'Reported from '+r.where:'Real weather, on the island\'s own clock',30,400,580,25)}s.tx.needsUpdate=true}
  let drawn=-1e9;document.fonts&&document.fonts.load('800 40px Overpass').then(()=>{for(const s of signs)s.said='';drawn=-1e9}).catch(()=>{});

  /* The card beside a sign */
  // Where the sun is over the twin: how high now and how high at its best today, in degrees
  function sun(t){const d=new Date(NOW()),n=(d-Date.UTC(d.getUTCFullYear(),0,1))/864e5,b=TAU*(n-80)/365.24,dec=23.44*Math.sin(b),R=Math.PI/180,h=(d.getUTCHours()+d.getUTCMinutes()/60)*15-180+t.lo,s=Math.sin(t.la*R)*Math.sin(dec*R)+Math.cos(t.la*R)*Math.cos(dec*R)*Math.cos(h*R);return{up:Math.asin(s)/R,best:90-Math.abs(t.la-dec)}}
  const warm=i=>{const w=Math.round(G.melt*(i?8:38));return w>0?` The climate slider in Ice Bay is turned up, so the air here is ${w}°F warmer than the sign.`:''};
  function text(i){const t=TWINS[i],r=now[i],o=[`The sky, wind and air in this land follow ${t.n}, ${t.of}. ${t.why}`];if(!r)return o[0]+' Checking the latest report…';
    o.push(r.saved?`The live report did not load, so this is a saved one from ${SAVED}: ${r.t}°F. ${r.sky}. ${windOf(r)}.`:`At ${time(r.at,t.tz)} ${r.where?`the station ${/^the /.test(r.where)?'at':'in'} ${r.where} reported`:'the airport there reported'} ${r.t}°F. ${r.sky}. ${windOf(r)}.`);
    if(i===3&&sea)o.push(`Buoy ${sea.id}, ${sea.where}, ${sea.saved?`measured ${ft(sea.h)}-foot seas on ${SAVED}. That is a saved reading too`:`measured ${ft(sea.h)}-foot seas ${ago(sea.at)}`}. The waves on this side of the island follow it, and shrink in shallow water.`);
    if(warm(i))o.push(warm(i).trim());
    const u=sun(t),day=G.night>.3?'':' The lands share one clock, so it is still day here.';if(u.best<-.8)o.push('The sun does not rise there at this time of year.'+day);else if(u.up<-.8)o.push('The sun is down there now.'+day);return o.join(' ')}
  TWINS.forEach((t,i)=>{G.SPOT['twin'+i]={get n(){return G.replay.title(i)?G.replay.title(i):now[i]&&now[i].saved?'Saved weather from '+t.n:'Live from '+t.n},get p(){return over&&over.i===i?G.replay.text(i):text(i)},html:()=>over&&over.i===i?G.replay.html(i):`<p><a href="https://forecast.weather.gov/MapClick.php?lat=${t.la}&lon=${t.lo}" target="_blank" rel="noopener">See the forecast for ${esc(t.n)}</a></p>`,a:()=>G.replay.acts(i)}});

  G.twins={TWINS,now,signs,read,choose,flash,strike,get sea(){return sea},size,get over(){return over},set over(o){over=o},redraw(){drawn=-1e9},warm,
    // For tests: put any weather in a land, or any sea, and stop asking for the real ones
    hold(){live=0},set(i,m){live=0;now[i]=read(m,NOW(),'');changed()},seas(h,p,w){live=0;sea={h,p,w,at:NOW(),id:'46050',where:'20 nautical miles offshore'};changed()},settle(){skies(0,1);skies(0,1);seas(0,1)}};
  return{solid:TWINS.map(({sign:[x,z,r]})=>[x,z,.3+2*Math.abs(Math.cos(r)),.3+2*Math.abs(Math.sin(r)),7]),
    spots:()=>signs.map(s=>({id:'twin'+s.i,r:5.5,d:Math.hypot(P.x-s.x-Math.sin(s.r)*3,P.z-s.z-Math.cos(s.r)*3)})),
    // game.js calls this every frame, on the title screen too
    always(dt){const t=Date.now();if(live&&t>next.air)lands();if(live&&t>next.sea)buoy();skies(dt);seas(dt);
      if(G.T-drawn>20){drawn=G.T;if(live)expire();for(const s of signs)paint(s)}
      for(const s of signs){s.g.visible=!G.room&&Math.hypot(P.x-s.x,P.z-s.z)<190;const r=seen(s.i);if(!s.g.visible||!r)continue;const q=CLIMATES[s.i].now,v=Math.hypot(q.wx,q.wz);s.sock.rotation.y=(v>.2?Math.atan2(q.wx,q.wz):0)-s.r+Math.sin(G.W*2.3+s.i)*.08;s.sock.rotation.x=mix(1.45,.04,clamp(v/12))+Math.sin(G.W*5+s.i)*.03*Math.min(1,v/5)}}}
});
