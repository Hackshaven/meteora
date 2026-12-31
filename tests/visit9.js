// Two people in the auditorium: they see each other sit, and can't take the same seat. Needs npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit9 m:visit9
module.exports=async(p,pic,more)=>{
  const {q,idq,idp,see,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  const put=(x,u,v)=>x.evaluate(([u,v])=>{Object.assign(meteora.P,{x:56+u,z:40+v,y:7.15,fly:0,air:0,vy:0});meteora.set({yaw:-Math.PI/2,pitch:.1})},[u,v]),seat=x=>x.evaluate(()=>{const s=meteora.P.sit;return s&&[s.x,s.z].join()});
  await put(p,20,12);await put(q,20.4,12);await wait(600);
  await p.evaluate(()=>meteora.G.hall.sit());await until('sitting is seen',async()=>{const o=await see(q,idp);return o.pose===8&&o.seen});
  ok('one seat is taken',await q.evaluate(()=>meteora.G.hall.free().length)===49);await q.evaluate(()=>meteora.G.hall.sit());ok('a different seat',await seat(q)&&await seat(p)!==await seat(q));
  await until('both are seated',async()=>(await see(p,idq.id)).pose===8);await wait(400);ok('people stay visible with the doors shut',(await see(p,idq.id)).seen&&await p.evaluate(()=>meteora.G.hall.inside)===1);
  const want=await seat(p);await q.evaluate(w=>{const [x,z]=w.split(',').map(Number);meteora.G.hall.sit({x,z,y:7.15})},want);await until('two in one seat sort themselves out',async()=>{const a=await seat(p),b=await seat(q);return a&&b&&a!==b&&(a===want||b===want)});
  await q.evaluate(()=>{const G=meteora.G;G.hall.stand();Object.assign(meteora.P,{x:86,z:51,y:7.75});meteora.set({yaw:Math.PI/2,pitch:.1})});await wait(900);await shot('seated',q);
  await until('standing up is seen',async()=>(await see(p,idq.id)).pose===0);ok('and the seat is free',await p.evaluate(()=>meteora.G.hall.free().length)===50);
};
