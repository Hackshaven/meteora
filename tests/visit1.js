// Two people meet, wave, find each other and part. Needs the real server: npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit1 m:visit1
module.exports=async(p,pic,more)=>{
  const {q,idq,idp,M,see,run,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  const put=(x,X,Z,h,yaw)=>x.evaluate(([X,Z,h,yaw])=>{Object.assign(meteora.P,{x:X,z:Z,h});meteora.set({yaw,pitch:.2})},[X,Z,h,yaw]);
  await put(p,46,14,Math.PI,0);await put(q,47,8,0,0);await run(p,1);
  await until('moves arrive',async()=>{const o=await see(p,idq.id);return Math.abs(o.x-47)<.3&&Math.abs(o.z-8)<.3});
  await q.click('#wave');await until('a wave arrives',async()=>(await see(p,idq.id)).waving&&/waved/.test(await p.textContent('#hint')));await wait(500);await shot('wave');
  await q.keyboard.down('w');await until('walking is smooth',async()=>{const o=await see(p,idq.id);return o.v>3&&o.v<16});await q.keyboard.up('w');
  await p.click('#logb');await shot('log');ok('the log lists the visitor',(await p.textContent('#crew')).includes(idq.name));
  await q.click('#logb');await q.click(`#crew [data-c=find][data-o="${idp}"]`);await until('go to someone',async()=>{const [a,b]=await Promise.all([p,q].map(x=>x.evaluate(()=>[meteora.P.x,meteora.P.z])));return Math.hypot(a[0]-b[0],a[1]-b[1])<6});
  await q.click('#logb');await q.click('#crew [data-c=off]');await until('exploring alone hides you',async()=>!await see(p,idq.id));ok('and them',!(await M(q)).all.length);await until('no wave button alone',async()=>!await q.isVisible('#wave'));
  await q.click('#crew [data-c=on]');const again=await until('and back',async()=>{const m=await M(q);return m.id>=0&&await see(p,m.id)&&m});await q.close();await until('leaving is noticed',async()=>!await see(p,again.id));
};
