// Rides and events: the balloon, the submarine, the P-3, a launch, a storm, the aurora, the kelp forest and the seal. Needs npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit6 m:visit6
module.exports=async(p,pic,more)=>{
  const {q,idq,idp,M,see,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  const put=(x,X,Z,yaw=0,y)=>x.evaluate(([X,Z,yaw,y])=>{Object.assign(meteora.P,{x:X,z:Z,y:y??meteora.G.floor(X,Z,-50),fly:0,air:0,vy:0});meteora.set({yaw,pitch:.1})},[X,Z,yaw,y]),hint=x=>x.textContent('#hint'),st=x=>x.evaluate(()=>meteora.state()),press=(x,id,n)=>x.evaluate(([id,n])=>{const G=meteora.G;G.near={id};G.SPOT[id].a().find(b=>b[0]===n)[1]()},[id,n]);
  const walk=x=>x.evaluate(()=>{const G=meteora.G;G.stop();G.mode='walk';G.near=null;G.card()});
  // A picture of something, from a spot nearby
  const look=async(n,find,dx,dy,dz)=>{await q.evaluate(([f,dx,dy,dz])=>{const G=meteora.G,o=eval(f);G.camera=(c,l)=>{l.set(o().x,o().y,o().z);c.position.set(l.x+dx,l.y+dy,l.z+dz)}},[find,dx,dy,dz]);await shot(n,q);await q.evaluate(()=>{meteora.G.camera=null;meteora.G.jump()})},mate=`()=>G.mates().all.find(o=>o.i===${idp})`;

  await put(q,84,-120);await put(p,84,-132);await wait(500);await press(p,'balloon','Hang on');
  await until('a balloon rider is seen going up',async()=>{const o=await see(q,idp);return o.pose===5&&o.car&&o.y>14&&o.seen});await look('balloon',mate,9,3,16);
  await p.evaluate(()=>meteora.set({ride:1.24}));await until('and is back on the ground after',async()=>(await see(q,idp)).pose===0,20000);
  await put(q,-290,74,1.4);await p.evaluate(()=>{const G=meteora.G;G.near=null;G.card();G.board()});await until('a submarine is seen',async()=>{const o=await see(q,idp);return o.pose===6&&o.car});await look('sub',mate,9,3,-12);
  await p.evaluate(()=>{const G=meteora.G;G.leaveSub();G.near=null;G.card()});
  await put(q,100,-180,-1.2);await press(p,'flight','Take off');await until('the P-3 is seen taking off',async()=>{const o=await see(q,idp);return o.pose===7&&o.car},20000);ok('and is not parked too',!await q.evaluate(()=>meteora.G.p3.p.visible));await wait(1500);await look('plane',mate,30,9,-26);
  await p.evaluate(()=>{meteora.G.go({x:46,z:12,look:0})});await until('and parks again',()=>q.evaluate(()=>meteora.G.p3.p.visible));

  await put(q,-30,150);await press(p,'sat','Start the countdown');await until('a launch is announced',async()=>/launching a rocket/.test(await hint(q)));await wait(6500);await look('launch','()=>({x:-30,y:30,z:186})',30,-10,-60);
  ok('the rocket is up for both',(await Promise.all([p,q].map(x=>x.evaluate(()=>{let y=0;meteora.S.children.forEach(o=>{if(o.position.x>-31&&o.position.x<-29&&o.position.z===186&&o.type==='Group'&&o.position.y>7.5)y=Math.max(y,o.position.y)});return y})))).every(y=>y>9));
  await p.evaluate(()=>meteora.G.stop());

  await put(q,300,-140,-.75);await put(p,297,-154);await wait(400);await press(p,'tor','Watch the storm');await until('a storm is seen by others',async()=>/storm is coming/.test(await hint(q)));
  await press(q,'tor','Watch the storm');ok('one shift at a time',/on shift for this storm/.test(await hint(q)));await until('the sky darkens',()=>q.evaluate(()=>meteora.G.dark>.3),20000);await wait(3000);
  await p.click('#card .acts button');await until('the warning is heard',async()=>/sirens are on/.test(await hint(q)));await wait(9500);await shot('storm',q);await until('the storm ends for both',async()=>(await q.evaluate(()=>meteora.G.dark))<.05&&!await p.evaluate(()=>meteora.G.busy),40000);await walk(p);
  await until('and the next shift is open',async()=>{await press(q,'tor','Watch the storm');return q.evaluate(()=>!!meteora.G.busy)});await walk(q);

  await p.evaluate(()=>{const G=meteora.G;G.shares.night.set([1],performance.now(),'');G.shares.night.known=0});await until('the aurora comes out for all',async()=>await q.evaluate(()=>meteora.G.night>.8)&&/aurora is out/.test(await hint(q)));await put(q,-148,-80);await wait(1500);await look('aurora','()=>({x:-156,y:54,z:-190})',8,-39,110);
  await wait(5200);await press(q,'sun','Bring back the day');await until('and either can bring back the day',()=>p.evaluate(()=>meteora.G.night<.3));

  for(const x of [p,q])await put(x,x===p?-262:-259,-64,.35,-6);await until('both are in the forest',async()=>(await st(p)).cardId==='kelp'&&(await st(q)).cardId==='kelp');await wait(600);
  await press(p,'kelp','Add otters');const eco=x=>x.evaluate(()=>({...meteora.G.eco}));await until('otters arrive for both',async()=>{const [a,b]=await Promise.all([eco(p),eco(q)]);return a.o>.2&&Math.abs(a.o-b.o)<.05&&Math.abs(a.y-b.y)<1});await wait(4000);
  {const [a,b]=await Promise.all([eco(p),eco(q)]);ok('and the forests stay in step',Math.abs(a.k-b.k)<.06&&Math.abs(a.u-b.u)<.06&&Math.abs(a.o-b.o)<.06)}

  await put(p,-216,112);await put(q,-190,125);await wait(900);await put(q,-214,128);await until('someone else can wake the seal',async()=>/woke the seal/.test(await hint(p)));await look('seal','()=>({x:-213,y:1,z:146})',14,7,-16);
};
