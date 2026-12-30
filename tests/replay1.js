// Storm replays: each storm's reports read correctly, the sign, the card and the panel all say it's a replay, and the live weather comes back after
const {setup}=require('./helpers');const fs=require('fs');
const go=lands=>async(p,shot)=>{const {ev,run}=await setup(p),must=(ok,m)=>{if(!ok)throw new Error(m)},till=async k=>{for(let i=0;i<160&&await ev(()=>meteora.G.replay.step)<k;i++)await run(.5);await run(1.2)},put=i=>ev(i=>{const s=meteora.G.twins.signs[i],{P}=meteora;P.x=s.x+Math.sin(s.r)*4.5;P.z=s.z+Math.cos(s.r)*4.5;P.y=height(P.x,P.z);meteora.set({yaw:s.r,pitch:.12});meteora.run(4)},i);
  await ev(()=>{for(let i=0;i<5;i++)meteora.G.twins.set(i,{temp:12,wspd:4,wdir:270,cover:'CLR',clouds:[]});meteora.G.twins.seas(1,7,4)});
  const all=await ev(()=>meteora.G.replay.STORMS.map(s=>({time:s.time,top:Math.round(s.top*2.23694),rows:s.rows.map(q=>[s.clock.format(q.at),q.gone?'none':q.r.mute?'no wind':Math.round(q.r.wind*2.23694)+'/'+Math.round(q.r.gust*2.23694),q.r.t,q.r.sky,q.r.cover,q.r.wet,q.r.snow,q.seaNow?q.sea.h:''].join(' '))})));
  if(lands[0]===0)for(const s of all)console.log(s.time.toFixed(1)+' s, top gust '+s.top+' mph\n  '+s.rows.join('\n  '));
  must(all.map(s=>s.top).join()==='64,94,92,83,29','The strongest gusts changed: '+all.map(s=>s.top));
  const plays=JSON.parse(fs.readFileSync(__dirname+'/../src/park.mjs','utf8').match(/PLAYS = (\[.*?\])/)[1].replace(/_/g,''));must(all.every((s,i)=>Math.abs(s.time*1000-plays[i])<1000),'PLAYS in park.mjs no longer matches the storms: '+plays);
  const PEAK=[8,9,1,10,8];for(const i of lands){await put(i);const before=await p.textContent('#card');must(/^Live from/.test(before),'No live card at sign '+i);await p.locator('#card button',{hasText:/^Replay /}).click();await run(.5);
    must(/^Replay: /.test(await p.textContent('#open')),'The card did not fold: '+await p.textContent('#open'));must(/^This is a replay, not live weather/.test(await p.textContent('#card p')),'The card did not say it was a replay');if(!i||i===3)console.log(await p.textContent('#card p'));else console.log((await p.textContent('#card p')).slice(0,240));
    await till(PEAK[i]);must(/Replay, not live/.test(await p.textContent('#read')),'The panel did not say it was a replay: '+await p.textContent('#read'));await shot('sign'+i);
    if(i===3){await ev(()=>{Object.assign(meteora.P,{x:181,z:140});meteora.set({yaw:-1.7,pitch:.12});meteora.run(1)});await shot('sea');await put(3)}
    if(i===1){await till(12);must(/Wind not reported/.test(await ev(()=>meteora.G.replay.lines(1).wind)),'Lost wind was not shown as lost');await shot('lost')}
    if(i%3){await ev(()=>meteora.G.fold(0));await p.locator('#card button',{hasText:'Back to live weather'}).click();await run(1)}else await run(72);
    must(/^Live from/.test(await p.textContent('#card'))&&!/Replay, not live/.test(await p.textContent('#read')),'Live weather did not come back at sign '+i);const w=await ev(i=>{meteora.run(6);return CLIMATES[i].now.wx},i);must(Math.abs(w-2.06)<.3,'The live wind did not come back: '+w);if(i===3){await run(40);must(await ev(()=>meteora.G.twins.size.h)<1.5,'The live sea did not come back')}}
  // Starting another storm ends the first
  await ev(()=>{const r=meteora.G.replay;r.start(1);meteora.run(1);r.start(4);meteora.run(1)});must(await ev(()=>meteora.G.replay.on===4&&!meteora.G.replay.label(1)),'Two replays ran at once');
  // Labeled on the weather map and on a tour too, and never called day at night
  await ev(()=>{const r=meteora.G.replay;r.stop();r.start(2);meteora.P.x=MAP.x;meteora.P.z=MAP.z;meteora.run(4)});must(/Replay, not live/.test(await p.textContent('#read')),'No label on the weather map: '+await p.textContent('#read'));
  must(await ev(()=>{const {G}=meteora,a=/plays by day/.test(G.replay.text(2));G.night=.9;const b=/plays by day/.test(G.replay.text(2));G.night=0;return a&&!b}),'The Norman card was wrong about day and night');
  await ev(()=>{meteora.G.startTour(3);meteora.run(1)});await p.waitForTimeout(700);await run(1);must(await p.isVisible('#renote')&&/Replay, not live, in Prairie Airfield/.test(await p.textContent('#renote')),'No label on the tour');await shot('tour');await ev(()=>{meteora.G.replay.stop();meteora.run(.5)});must(!await p.isVisible('#renote'),'The label stayed after the replay');console.log('Replays ok')};
module.exports=go([0,1]);module.exports.go=go;
