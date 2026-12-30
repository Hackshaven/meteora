// A storm replay is shared: both visitors see the same step, one at a time, and it ends for both. Needs npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit8
module.exports=async(p,pic,more)=>{const {q,idp,until,ok,wait,shot}=await require('./visits').meet(p,pic,more),put=(x,i)=>x.evaluate(i=>{const s=meteora.G.twins.signs[i],{P}=meteora;Object.assign(P,{x:s.x+Math.sin(s.r)*4.5,z:s.z+Math.cos(s.r)*4.5,fly:0,air:0,vy:0});P.y=height(P.x,P.z);meteora.set({yaw:s.r,pitch:.1})},i),on=x=>x.evaluate(()=>[meteora.G.replay.on,meteora.G.replay.step]),go=(x,i)=>x.evaluate(i=>meteora.G.replay.start(i),i),hint=x=>x.textContent('#hint');
  await put(p,1);await put(q,1);await wait(2500);await go(p,1);await until('the other visitor sees the storm',async()=>(await on(q))[0]===1);ok('and hears that it is a replay',/is replaying Hurricane Irma, 2017\. This is not happening now/.test(await hint(q)));
  await wait(6000);const [a,b]=[await on(p),await on(q)];ok('both are at the same step '+a+' '+b,a[0]===1&&b[0]===1&&Math.abs(a[1]-b[1])<=1&&a[1]>=1);await shot('irma',q);
  await wait(4200);await go(q,3);await until('one storm at a time',async()=>(await on(q))[0]===1);ok('and it is still the first one here',(await on(p))[0]===1);ok('and it picks up at the right step '+await on(p)+' '+await on(q),Math.abs((await on(p))[1]-(await on(q))[1])<=1);
  await p.evaluate(()=>meteora.G.replay.stop());await until('stopping it stops it for both',async()=>(await on(q))[0]===-1);
  await wait(400);await go(q,4);await until('then someone else can start one',async()=>(await on(p))[0]===4);
  // Someone who arrives in the middle joins in the middle
  await wait(5500);await p.reload();await p.waitForFunction('window.meteora',null,{timeout:60000});await p.evaluate(()=>{meteora.R.render=()=>{}});await p.click('#go');await until('someone who arrives late sees it too',async()=>(await on(p))[0]===4&&(await on(p))[1]>=1);
  await q.evaluate(()=>meteora.G.replay.stop());await until('and it ends for them too',async()=>(await on(p))[0]===-1)};
