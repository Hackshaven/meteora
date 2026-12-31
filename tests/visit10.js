// Two visitors inside the big sphere see each other and the same dataset. Needs the internet and the real server: npm run dev
module.exports=async(p,shot,more)=>{const q=await more('m'),say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},wait=ms=>p.waitForTimeout(ms);
  const until=async(n,f,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return say(n,true);await wait(300)}say(n,false)};
  for(const x of [p,q]){await x.click('#go');await wait(800)}
  const up=(x,X,Z,yaw)=>x.evaluate(([X,Z,yaw])=>{Object.assign(meteora.P,{x:X,y:BALL.deck,z:Z,h:yaw+Math.PI});meteora.set({yaw,pitch:.15})},[X,Z,yaw]);
  await up(p,-37,1,1.4);await up(q,-42,-2.5,1.7);await until('both are inside',async()=>await p.evaluate(()=>meteora.G.globe.in)&&await q.evaluate(()=>meteora.G.globe.in));
  await until('they see each other up there',()=>p.evaluate(()=>meteora.G.mates().all.some(o=>Math.abs(o.y-BALL.deck)<.3)));
  const d=await p.evaluate(async()=>(await(await fetch('/tv/list')).json()).find(d=>/hurricane season/i.test(d.t)&&/2024/.test(d.t)));await wait(5500);await p.evaluate(d=>meteora.G.globe.tv.load(d.id,d.t),d);
  await until('the other one gets the same dataset',()=>q.evaluate(id=>meteora.G.globe.tv.cur?.id===id,d.id),45000);await wait(3000);await shot('one');await shot('two',q);
  // Someone on the ground can go to a person who is flying in there, and doesn't see tags through the wall from inside
  await q.evaluate(()=>Object.assign(meteora.P,{x:-13,z:2,y:7}));await wait(1500);say('no name tag through the wall',await p.evaluate(()=>[...document.querySelectorAll('.who')].every(e=>e.style.visibility==='hidden')));
  await p.evaluate(()=>{Object.assign(meteora.P,{x:-42,z:.3,y:50,fly:1})});await wait(1500);await q.evaluate(()=>{document.querySelector('#logb').click();document.querySelector('#crew [data-c=find]').click()});await wait(1500);
  const w=await q.evaluate(()=>[meteora.G.globe.in,meteora.P.y,Math.hypot(meteora.P.x-SOS.x,meteora.P.z-SOS.z)]);say('finds a flier from the ground '+w,w[0]&&Math.abs(w[1]-43.4)<.1&&w[2]<8);await wait(1000);await shot('found',q);
};
