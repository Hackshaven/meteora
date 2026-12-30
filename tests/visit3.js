// The big globe is shared: datasets, pausing, facing, and taking turns. Needs the internet and the real server: npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit3 m:visit3
module.exports=async(p,pic,more)=>{
  const {q,idp,until,ok,wait,shot,fine}=await require('./visits').meet(p,pic,more);
  const tv=(x,f)=>x.evaluate(`(()=>{const t=meteora.G.globe.tv,b=meteora.G.globe.ball;return ${f}})()`),go=(x,X,Z)=>x.evaluate(([X,Z])=>{Object.assign(meteora.P,{x:X,z:Z});meteora.set({yaw:1.5,pitch:.12})},[X,Z]);
  await go(p,-13,2);await go(q,-10,6);await wait(700);
  const list=await p.evaluate(()=>fetch('/tv/list').then(r=>r.json())),vid=list.find(d=>d.v&&/hurricane season/i.test(d.t)&&/2024/.test(d.t)),still=list.find(d=>!d.v);
  await p.evaluate(d=>meteora.G.globe.tv.load(d.id,d.t),vid);
  await until('the other globe loads the same video',async()=>await tv(q,'t.cur&&t.cur.id')===vid.id&&await tv(p,'!!t.cur'),45000);
  ok('and says who chose it',/ loaded /.test(await q.textContent('#hint')));await shot('loaded',q);
  await until('at about the same moment',async()=>{const [a,b]=await Promise.all([tv(p,'t.vid.currentTime'),tv(q,'t.vid.currentTime')]);return Math.abs(a-b)<4});
  await p.evaluate(()=>meteora.G.globe.tv.face(-60));await until('the globe turns for both',async()=>Math.abs(await tv(q,'b.rotation.y')-await tv(p,'b.rotation.y'))<.05);await p.evaluate(()=>meteora.G.globe.tv.face(-80));await wait(600);await q.evaluate(()=>meteora.G.globe.tv.earth());await until('someone else has to wait their turn',async()=>/is using this right now/.test(await q.textContent('#hint')),9000);
  await until('so the video stays for both',async()=>await tv(q,'t.cur&&t.cur.id')===vid.id&&await tv(p,'t.cur&&t.cur.id')===vid.id,30000);
  await wait(5500);await q.evaluate(()=>meteora.G.SPOT.globe.a().find(a=>a[0]==='Pause')?.[1]());await until('pausing reaches the first visitor',()=>tv(p,'t.vid.paused'));
  await wait(5500);await p.evaluate(()=>meteora.G.globe.tv.face(40));await until('turning it too',async()=>Math.abs(await tv(q,'b.rotation.y')-await tv(p,'b.rotation.y'))<.05&&Math.abs(await tv(p,'Math.sin(b.rotation.y+Math.PI/2+40*Math.PI/180)'))<.05);
  const z=await more('d');await fine(z,0);await z.click('#go');await z.evaluate(()=>{Object.assign(meteora.P,{x:-13,z:-2})});await until('a latecomer sees it as well',async()=>await tv(z,'t.cur&&t.cur.id')===vid.id,30000);
  await wait(2000);await p.close();await wait(800);await q.evaluate(()=>meteora.G.globe.tv.earth());await until('the live Earth comes back for everyone',()=>tv(z,'!t.cur&&!t.busy'));
};
