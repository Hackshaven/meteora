// Opens two islands and waits until they can see each other. visit1 and visit2 start here.
exports.meet=async(p,pic,more)=>{
  // Two islands at once is a lot without a graphics card, so they draw coarsely except for pictures
  const fine=(x,on)=>x.evaluate(on=>{const R=meteora.R;R.shadowMap.enabled=!!on;R.setPixelRatio(on?1:.2);dispatchEvent(new Event('resize'));if(on)meteora.step(.01)},on),shot=async(n,x=p)=>{await fine(x,1);await pic(n,x);await fine(x,0)};
  const ok=(n,t)=>{console.log(t?'ok  ':'BAD ',n);if(!t)process.exitCode=1},wait=t=>new Promise(r=>setTimeout(r,t));
  await fine(p,0);const q=await more('d');await fine(q,0);const M=x=>x.evaluate(()=>meteora.G.mates()),run=(x,s)=>x.evaluate(s=>meteora.run(s),s);
  const until=async(n,f,t=15000)=>{const e=Date.now()+t;let r;do{r=await f();if(r)break;await wait(150)}while(Date.now()<e);ok(n,!!r);return r};
  await p.click('#go');await until('first visitor is connected',async()=>(await M(p)).id>=0);
  await q.click('#go');const idq=await until('second visitor is connected',async()=>{const m=await M(q);return m.id>=0&&m});
  const see=(x,i)=>M(x).then(m=>m.all.find(o=>o.i===i)),idp=(await M(p)).id;
  await until('they see each other',async()=>(await see(p,idq.id))?.seen&&(await see(q,idp))?.seen);
  return{q,idq,idp,M,see,run,until,ok,wait,shot};
};
