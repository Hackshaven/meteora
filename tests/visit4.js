// The weather map is shared: where it is, its layers and the storm replay. Needs the internet and the real server: npm run dev, then
//   BASE_URL=http://localhost:8787/ node tests/run.js d:visit4 m:visit4
module.exports=async(p,pic,more)=>{
  const {q,until,ok,wait,shot}=await require('./visits').meet(p,pic,more);
  const w=(x,f)=>x.evaluate(`(()=>{const w=meteora.G.wxm;return ${f}})()`),go=(x,X,Z)=>x.evaluate(([X,Z])=>{Object.assign(meteora.P,{x:X,z:Z,y:8});meteora.set({yaw:0,pitch:.3})},[X,Z]);
  await go(p,147,-104);await go(q,152,-106);await until('both maps are live',async()=>await w(p,'w.live()')&&await w(q,'w.live()'),45000);await wait(500);
  const same=async()=>{const [a,b]=await Promise.all([p,q].map(x=>w(x,'[w.v.lng,w.v.lat,w.v.z]')));return a.every((v,i)=>Math.abs(v-b[i])<.05)&&a};
  await p.evaluate(()=>meteora.G.wxm.flyTo(-105,39.8,6));await until('flying to Denver moves both',async()=>{const a=await same();return a&&Math.abs(a[0]+105)<.1&&Math.abs(a[2]-6)<.05},20000);
  ok('and says who',/is changing the map/.test(await q.textContent('#hint')));await wait(1500);await shot('denver',q);
  const still=await same();await wait(2500);const later=await same();ok('nothing echoes back and forth',still&&later&&still.join()===later.join());
  await wait(3000);await q.evaluate(()=>{meteora.G.SPOT.map;meteora.G.wxm.layers.temp=0});await until('turning a layer off reaches the first visitor',async()=>!await w(p,'w.layers.temp'));ok('and leaves the others on',await w(p,'w.layers.warn'));
  await until('storms are loaded on both',async()=>await w(p,'w.radar.at>0')&&await w(q,'w.radar.at>0'),40000);await wait(5200);
  await p.evaluate(()=>{meteora.G.wxm.startReel()});await until('the replay starts on both',async()=>await w(q,'!!w.reel'));await until('and plays',async()=>await w(p,'w.reel&&w.reel.ready')&&await w(q,'w.reel&&w.reel.ready'),45000);await shot('replay',q);
  await p.evaluate(()=>{const s=document.querySelector('#reelbar input');s.value=2;s.dispatchEvent(new Event('input'))});await until('stopping it on one step reaches the other',()=>w(q,'w.reel&&!w.reel.play&&w.reel.i===2'));
  await p.evaluate(()=>meteora.G.wxm.stopReel());await until('and so does ending it',async()=>!await w(q,'w.reel'));
};
