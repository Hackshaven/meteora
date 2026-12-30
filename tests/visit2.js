// One person leads another on a group tour. Needs the real server: npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit2 m:visit2
module.exports=async(p,pic,more)=>{
  const {q,idq,idp,M,see,run,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  await p.click('#logb');
  await p.click('#crew [data-c=lead]');await run(p,.5);await until('the tour starts',()=>p.isVisible('#tour'));
  await until('the other visitor is invited',()=>q.isVisible('#invite'));await shot('invite',q);await q.click('#invite button');await until('and joins',()=>q.isVisible('#tour'));
  await until('the guide sees one follower',async()=>/Leading 1 person/.test(await p.textContent('#tour')));await shot('guide');
  const title=x=>x.textContent('#tour h2');await p.click('#tnext');await p.click('#tnext');await until('both reach the same stop',async()=>await title(p)===await title(q));await run(q,6);await shot('follow',q);
  ok('a follower has no Next button',!await q.$('#tnext'));
  await p.click('#ttry');await until('the guide gives time to explore',async()=>!await q.isVisible('#tour')&&!await p.isVisible('#tour'));await run(q,.2);await until('a way back in shows',()=>q.isVisible('#tback'));await run(p,1);await shot('explore');
  await p.click('#tback');await until('the guide goes on',()=>p.isVisible('#tour'));await q.click('#tback');await until('and the follower rejoins',()=>q.isVisible('#tour'));await wait(400);
  await p.click('#tnext');await until('still together',async()=>await title(p)===await title(q));
  await p.click('#tend');await until('the end reaches everyone',async()=>!await q.isVisible('#tour')&&!(await M(q)).group);
};
