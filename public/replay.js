// The storm switch. Beside each land's weather sign, visitors can replay a famous storm from the real place that land follows.
// Every step is a real report from that place's airport, and the Newport storm has the real seas from buoy 46050 too.
// A replay is never dressed up as live weather: the sign turns orange and says REPLAY, and so does the panel at the top of the screen.
MODS.push(G=>{
  const {S,P,esc}=G,TW=G.twins,mph=v=>Math.round(v*1.15078),ft=m=>Math.round(m*3.28084);
  /* The storms, in the order of TWINS. One line is one report: the month, day, hour and minute (UTC), then temperature (°C), wind direction, wind and gust (knots),
     miles you can see, cloud cover, and weather, as airports code them, joined with +. A dash is something the airport didn't report.
     top: the strongest gust, where a report names a higher one between readings than its own gust column (PK WND 27056/0104 in the 01:14 report from Utqiaġvik).
     Newport has two more: wave height (m) and seconds between waves. src: where the story comes from */
  const STORMS=[
    {n:'the storm of August 2000',s:'Arctic storm, 2000',y:2000,at:'the Utqiaġvik airport',step:4.6,top:56,rows:`
08101753 10 220 24 29 10 OVC -RA
08101853 7 250 23 33 2 OVC -RA+BR
08101937 4 250 36 42 5 OVC -RA+BR
08102053 3 260 32 43 7 OVC -RA
08102153 3 260 34 50 7 OVC -
08102353 1 260 45 54 6 OVC -RA+BR
08110011 1 270 43 53 8 OVC -RA
08110114 1 270 44 52 1.75 OVC RA+BR
08110245 1 270 42 55 2 OVC -RASN+BR
08110353 1 280 36 49 4 OVC -SN+BR
08110653 1 280 37 51 4 OVC -SN+BR
08110953 0 300 33 44 5 OVC -SN+BLSN
08111253 0 300 30 37 7 OVC -
08112053 -1 300 18 - 7 OVC -`,
      p:'The sea ice was out, so a west wind had open water to work with. Waves washed out a gravel seawall and tore a dredge from its anchors, and about 40 homes lost roofing or siding.',not:'The sea in Ice Bay stays calm in this replay.',src:['https://pubs.aina.ucalgary.ca/arctic/Arctic57-4-336.pdf','Storms and people in Utqiaġvik (Arctic journal)']},
    {n:'Hurricane Irma, 2017',s:'Hurricane Irma, 2017',y:2017,at:'the Key West airport',step:5,rows:`
09092253 27 30 30 46 4 OVC -RA+BR
09092353 27 30 31 54 4 OVC -RA+BR
09100153 - 20 31 58 2.5 OVC -RA
09100334 - 30 30 53 .75 VV +RA
09100531 - 40 33 59 .75 VV +RA
09100731 - 50 32 63 1.5 OVC +RA
09100953 - 40 34 57 3 OVC -RA
09101053 - 20 40 65 2.5 OVC -RA
09101107 - 20 50 70 1 OVC +RA
09101115 - 20 52 82 1.25 OVC RA
09101127 - 10 44 69 1 OVC -RA
09101130 - - - - .5 OVC -RA
09101153 - - - - .5 VV +RA
09101238 - - - - .25 VV +RA`,
      p:'Irma came ashore near Cudjoe Key, a little way up the island chain, as a category 4 hurricane. The airport lost its wind readings just after the strongest gust. Then its reports stopped for five days.',not:'The water also rose in Key West, to about 2.7 feet above the usual high tide. This replay leaves that out.',src:['https://www.nhc.noaa.gov/data/tcr/AL112017_Irma.pdf','National Hurricane Center report on Irma']},
    {n:'the Fourth of July windstorm, 2026',s:'July 4 windstorm, 2026',y:2026,at:'the Norman airport',step:7,rows:`
07050255 28 10 9 18 10 BKN -
07050315 22 310 68 80 1.75 OVC +TSRA
07050340 18 110 19 - 3 OVC +TSRA+BR
07050355 19 160 6 - 10 BKN TSRA
07050415 20 130 16 - 10 SCT -RA
07050435 19 130 8 - 10 CLR -VCTSRA
07050515 20 80 5 - 10 CLR -`,
      p:'A cluster of thunderstorms hit Norman just after 10 at night. The wind went from a breeze to 92 mph in 20 minutes, blew in straight lines rather than spinning like a tornado, and toppled trees and power poles.',not:'It happened after dark.',day:' The lands share one clock, so here it plays by day.',src:['https://www.mesonet.org/news/july-begins-with-destructive-winds-ends-in-heat-wave','Oklahoma Mesonet on the July 2026 storms']},
    {n:'the Great Coastal Gale, 2007',s:'Great Coastal Gale, 2007',y:2007,at:'the Newport airport',step:5,rows:`
12021131 8 210 27 34 4 OVC -RA 4.96 9.1
12021251 8 210 32 44 7 OVC - 4.51 9.1
12021611 8 170 14 23 10 OVC RA 7.03 10.8
12021731 8 190 22 46 3 OVC RA 7.17 10.8
12021811 9 190 34 48 10 OVC -RA 7.88 10.8
12021852 11 200 41 54 10 OVC - 7.88 10.8
12021934 11 200 48 71 7 OVC -RA 9.97 12.1
12022032 12 200 50 72 10 OVC -RA 9.25 12.1
12022131 12 200 47 60 7 OVC RA 10.76 12.1
12030300 x x x x x x x 8.97 12.1
12030500 x x x x x x x 12.07 13.8
12031931 16 210 31 45 2 OVC -RA - -
12032131 14 210 36 53 2 OVC -DZ - -
12040431 13 210 29 39 4 OVC BR - -`,
      p:'Three storms in a row battered this coast for three days. The airport went silent for most of a day, and the buoy went silent too. The National Weather Service says the buoy reached 48-foot seas before that.',not:'The waves shrink in shallow water here, as they do at a real beach.',src:['https://www.weather.gov/media/publications/assessments/pac_nw08.pdf','National Weather Service report on the storms']},
    {n:'the March 2003 blizzard',s:'March 2003 blizzard',place:'Broomfield',y:2003,at:'the Broomfield airport, near Boulder,',step:5,rows:`
03171747 6 300 8 - 10 OVC -RA
03172345 5 10 20 - 2 VV -SHRA
03180345 3 350 20 25 10 OVC -
03181255 1 350 20 25 .5 VV -SN+FG
03181455 0 350 20 25 .125 VV BLSN
03181750 0 360 20 - .75 VV -SN+BLSN
03182050 0 350 15 20 .125 VV BLSN
03182345 0 350 15 25 .25 VV SN+BLSN
03190150 0 350 15 20 .125 VV SN+BLSN
03190445 0 350 15 - .125 VV SN+BLSN
03191450 0 360 12 - .25 VV SN+BLSN
03191753 0 360 11 - 1 VV -SN+BLSN
03192250 2 180 3 - 10 OVC -`,
      p:'It began as rain, then snowed for most of two days. Boulder got 22.5 inches, Broomfield 31, and parts of the foothills more than 7 feet. It also helped end a long drought.',not:'Snow does not pile up on the island, so picture it to your knees.',src:['https://www.weather.gov/media/bou/March03Snowstorm.pdf','National Weather Service on the 2003 blizzard']}];
  // Turns a line into what twins.js draws. Something that wasn't reported keeps its last look, and the sign says it's missing
  STORMS.forEach((s,i)=>{const tz=TW.TWINS[i].tz,seen=[];let t=15,sea=null;s.date=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:tz});s.clock=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:tz,timeZoneName:'short'});
    s.rows=s.rows.trim().split('\n').map(l=>{const [w,temp,dir,spd,gst,vis,sky,wx,h,p]=l.split(' '),n=v=>v==='-'||v===undefined?null:+v,at=Date.UTC(s.y,w.slice(0,2)-1,w.slice(2,4),w.slice(4,6),w.slice(6)),gone=temp==='x';let r;
      if(gone)r={...s.last};else{const m={temp:n(temp)??t,wdir:n(dir),wspd:n(spd),wgst:n(gst),visib:n(vis),cover:sky,wxString:wx==='-'?'':wx.replace(/\+(?=.)/g,(c,k)=>k?' ':c)};t=m.temp;r=TW.read(m,at,'',seen);seen.unshift(m);r.cold=n(temp)===null}
      s.last=r;const now=h!==undefined&&n(h)!==null;if(now)sea={h:n(h),p:n(p),w:r.wind};return{at,r:{...r,at},gone,sea,seaNow:now}});
    s.top=s.top?s.top*.5144:Math.max(...s.rows.map(q=>q.gone||q.r.mute?0:q.r.gust));s.time=s.rows.length*s.step});

  /* Playing one. el is the seconds since it began, for whoever started it, so everyone here sees the same step */
  let on=-1,el=0,step=-1,turn=0,mine=0;const card=()=>{if(G.near&&/^twin/.test(G.near.id)&&!G.busy){G.near=null;return 1}};
  const here=i=>G.land===i&&G.mode==='walk'&&!G.room;
  function put(i,age=0){on=i;el=age;step=-1;TW.over=null;tick();TW.redraw();card()}
  function tick(){if(on<0)return;const s=STORMS[on],k=Math.floor(el/s.step);if(k>=s.rows.length){const i=on;put(-1);G.adopt(share);if(here(i))G.say(`The replay is over. This is ${TW.TWINS[i].n}'s live weather again`,5);return}
    if(k===step)return;step=Math.max(0,k);const q=s.rows[step];TW.over={i:on,r:q.r,sea:q.sea,q,s};TW.redraw()}
  function start(i){turn++;mine=1;put(i);shut=1;G.say(`Replaying ${STORMS[i].n}. This is not happening now`,6)}
  function stop(){turn++;put(-1)}
  let shut=0;// fold the card once it's built again, so the storm isn't hidden behind it
  const share=G.shares.replay={near:()=>!G.space,get:()=>[on,on<0?0:Math.round(el*10)/10],key:()=>on+':'+turn,set([i,e],at,who){mine=share.last.who===G.company.id?1:0;const age=(performance.now()-at)/1000+e;if(i>=0&&age>=STORMS[i].time)i=-1;if(i===on&&(i<0||Math.abs(age-el)<2))return;put(i,age);if(who&&here(i))G.say(`${who||'Someone'} is replaying ${STORMS[i].n}. This is not happening now`,6)}};

  /* What the sign and the card say */
  // Whoever started a storm is the one who can stop it, while they're here
  const theirs=()=>!mine&&share.last&&G.mates().all.some(o=>o.i===share.last.who);
  const windOf=q=>q.gone?'No report from the airport':q.r.mute?'Wind not reported':`Wind ${mph(q.r.wind/.5144)} mph${q.r.gust>q.r.wind+1?`, gusts ${mph(q.r.gust/.5144)}`:''}`;
  const seaOf=q=>q.seaNow?`Seas ${ft(q.sea.h)} feet at the buoy`:'Buoy not reporting',skyOf=q=>q.gone?'':q.r.sky;
  G.replay={STORMS,start,stop,get on(){return on},get step(){return step},skip(s){el+=s},
    label:i=>on===i&&i>=0?STORMS[i].s:'',
    title:i=>on===i?'Replay: '+STORMS[i].s:'',
    acts:i=>on===i?theirs()?[]:[['Back to live weather',stop]]:[['Replay '+STORMS[i].n,()=>start(i)]],
    text(i){const s=STORMS[i];return`This is a replay, not live weather. It is ${s.n.replace(/, \d+$/,'')}, starting on ${s.date.format(s.rows[0].at)}. Each step is a real report from ${s.at.replace(/,$/,'')}${i===3?' and buoy 46050':''}, and ${Math.round((s.rows[s.rows.length-1].at-s.rows[0].at)/36e5)} hours pass in about ${Math.round(s.time)} seconds. ${s.p} The strongest gust in these reports is ${mph(s.top/.5144)} mph. ${s.not}${s.day&&G.night<=.3?s.day:''}${TW.warm(i)}`},
    html:i=>`<p><a href="${STORMS[i].src[0]}" target="_blank" rel="noopener">${esc(STORMS[i].src[1])}</a></p>`,
    // Lines for the sign: where, when, wind, sky, sea
    lines(i){const q=STORMS[i].rows[Math.max(0,step)];return{n:STORMS[i].s,place:STORMS[i].place||TW.TWINS[i].n,gone:q.gone,when:STORMS[i].clock.format(q.at),wind:windOf(q),sky:skyOf(q),sea:i===3?seaOf(q):'',temp:q.gone||q.r.cold?'':q.r.t+'°F'}}};
  // On a tour the panel is hidden, so a line at the top says a replay is on. Elsewhere hints move down to make room for the panel's extra line
  const note=document.createElement('div');note.id='renote';note.setAttribute('role','status');note.hidden=true;document.body.append(note);let tagged=0,high=0,said='';
  // The panel can also need more than one line on a phone, and then they move down the same way
  const panel=G.$('read');new ResizeObserver(()=>{const h=panel.offsetHeight;if(h!==high)document.body.style.setProperty('--hud',(high=h)+'px')}).observe(panel);
  return{always(){const tag=here(on)||G.mode==='rail'&&G.land===on||high>62?1:0;if(tag!==tagged)document.body.classList.toggle('replay',!!(tagged=tag));
    const w=on>=0&&G.tour?`Replay, not live, in ${CLIMATES[on].n}: ${STORMS[on].s}`:'';if(w!==said){note.textContent=said=w;note.hidden=!w}if(on>=0)el+=G.dw;tick();if(shut&&G.near&&G.near.id==='twin'+on&&G.cardId===G.near.id){shut=0;G.fold(1)}else if(shut&&on<0)shut=0}}
});
