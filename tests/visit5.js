// The island is one place: the glacier, a tsunami and the monorail are the same for both visitors. Needs the real server: npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit5 m:visit5
module.exports=async(p,pic,more)=>{
  const {q,idq,idp,M,see,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  const put=(x,X,Z,yaw=0)=>x.evaluate(([X,Z,yaw])=>{Object.assign(meteora.P,{x:X,z:Z,y:meteora.G.floor(X,Z,-50),fly:0,air:0});meteora.set({yaw,pitch:.2})},[X,Z,yaw]),hint=x=>x.textContent('#hint'),st=x=>x.evaluate(()=>meteora.state());
  await put(p,-150,-128,-.75);await until('the glacier card opens',async()=>(await st(p)).cardId==='ice');
  await p.evaluate(()=>{const w=document.querySelector('#warm');w.value=.6;w.dispatchEvent(new Event('input'))});
  await until('the ice melts for both',async()=>(await st(q)).melt>.4&&(await st(p)).melt>.4);ok('and says who',/warming the climate/.test(await hint(q)));
  await wait(5300);await put(q,-150,-124,-.75);await until('the other slider shows it',async()=>(await st(q)).cardId==='ice'&&await q.inputValue('#warm')==='0.6');
  await q.evaluate(()=>{const w=document.querySelector('#warm');w.value=0;w.dispatchEvent(new Event('input'))});await until('cooling it reaches the first visitor',async()=>await p.inputValue('#warm')==='0'&&(await st(p)).melt<.3);

  // Both trains, read at the same moment
  const spots=x=>x.evaluate(()=>[0,1,2,3].map(n=>meteora.G.rail.train(n,meteora.G.clock()).u)),L=await p.evaluate(()=>meteora.G.rail.len);
  const [a,b]=await Promise.all([spots(p),spots(q)]);ok('the trains are in the same places',a.every((u,i)=>Math.abs((u-b[i]+1.5)%1-.5)*L<6));
  await p.evaluate(()=>{const G=meteora.G;G.stop();G.SPOT.stop0.a()[0][1]()});await until('boarding',async()=>(await st(p)).mode==='rail');
  const tr=await until('the other sees them on that train',async()=>{const o=await see(q,idp),t=await p.evaluate(()=>meteora.G.train);return o.train&&o.train[0]===t[0]&&o});
  const gap=async()=>{const [o,m]=await Promise.all([see(q,idp),p.evaluate(()=>[meteora.P.x,meteora.P.z])]);return Math.hypot(o.x-m[0],o.z-m[1])};let far=0;for(let i=0;i<6;i++){await wait(400);far=Math.max(far,await gap())}ok('and in the same place on it, within '+far.toFixed(1)+' m',far<9);
  await q.evaluate(n=>{const G=meteora.G;for(let i=0;i<5;i++){const s=G.rail;}G.SPOT.stop0.a()[0][1]()});await until('the second boards',async()=>(await st(q)).mode==='rail');
  await until('two riders do not share a seat',async()=>{const [s,t]=await Promise.all([p,q].map(x=>x.evaluate(()=>meteora.G.train.join())));return s!==t});await wait(600);await shot('train',q);
  await q.evaluate(()=>{const G=meteora.G;G.mode='walk';G.card();G.near=null});await p.evaluate(()=>{const G=meteora.G;G.mode='walk';G.card();G.near=null});

  // One at the beach, one at the beach too, then one far away
  await put(p,184,117,-1.6);await put(q,-30,10);await until('at the beach',async()=>(await st(p)).cardId==='wave');await wait(800);
  await p.evaluate(()=>meteora.G.quake());await until('the wave starts for both',async()=>(await st(q)).ts>0);ok('someone far away is only told',/set off a tsunami/.test(await hint(q))&&!await q.evaluate(()=>meteora.G.ts()));
  const [x,y]=await Promise.all([st(p),st(q)]);ok('at the same moment',Math.abs(x.ts-y.ts)<.6);
  await put(q,170,120,1);await until('walking down there makes it real',()=>q.evaluate(()=>!!meteora.G.ts()));
  await until('the wave is in the same place',async()=>{const [u,v]=await Promise.all([p,q].map(z=>z.evaluate(()=>[sea.wx,sea.amp])));return u[1]>5&&Math.abs(u[0]-v[0])<9},20000);await wait(2500);await put(p,186,60,2.6);await p.evaluate(()=>{meteora.P.y=meteora.G.floor(186,60,99)});await shot('wave',p);
  await until('it catches whoever stayed',async()=>/caught you/.test(await q.textContent('#card')),30000);
  await until('and it ends for both',async()=>(await st(p)).ts===null&&(await st(q)).ts===null,30000);
  await q.evaluate(()=>meteora.G.quake());ok('the next one has to wait',/still settling/.test(await hint(q))&&(await st(q)).ts===null);
};
