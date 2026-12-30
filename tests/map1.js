// The live weather map: loads, walks, zooms, pans, reads a station. Needs the internet.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},w=f=>ev(`(()=>{const w=meteora.G.wxm,G=meteora.G;return ${f}})()`);
  await at(150,-88.5,0,.22,2);const t=Date.now();while(Date.now()-t<40000&&!await w('w.live()')){await run(.3);await p.waitForTimeout(500)}
  say('live map loads, '+await w('w.all.length')+' stations, '+await w('w.shown.length')+' standing',await w('w.live()'));await p.waitForTimeout(3000);await run(1);await shot('walk');
  const den=await w("(s=>[s.t,s.id,s.at])(w.all.find(s=>s.id==='KDEN'))");console.log('Denver',den);
  await btn('Stand over the map');await run(1);await p.waitForTimeout(1500);await run(.5);await shot('over');say('over',await w('!!w.over'));
  const a=await w('[w.v.lng,w.v.lat]'),b=await p.viewportSize();await p.mouse.move(b.width*.5,b.height*.4);await p.mouse.down();await p.mouse.move(b.width*.35,b.height*.42,{steps:4});await p.mouse.up();await run(.3);const c=await w('[w.v.lng,w.v.lat]');say('drag moves it east '+(c[0]-a[0]).toFixed(1),c[0]-a[0]>3);
  await p.click('#ozoom button');await run(.3);say('zooms',await w('w.v.z')>3.9);
  await ev(()=>meteora.G.wxm.flyTo(-105.8,39.2,6.3));await run(4);await p.waitForTimeout(3500);await run(1);await p.waitForTimeout(1500);await run(.5);await shot('colorado');console.log('stretch',await w('w.vs*w.real'),'base',await w('w.base'),'standing',await w('w.shown.length'));
  const xy=await ev(()=>{const G=meteora.G,s=G.wxm.shown.find(s=>s.id==='KDEN'),q=new THREE.Vector3(150+s.x,s.top+7,-108+s.z).project(G.cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]});await p.mouse.click(...xy);await run(.3);say('tap reads Denver',/Denver/.test(await p.textContent('#card')));await shot('tap');
  await btn('Back to the map');await btn('Step back down');await run(.5);say('back down',await w('!w.over&&!G.busy'));await at(152,-105,.3,.25,1.5);await run(1);say('stands on the terrain, '+await ev(()=>meteora.P.y),await ev(()=>meteora.P.y>7.5));await shot('hills');
  await ev(()=>meteora.G.wxm.flyTo(-96.2,38.6,3.6));await run(4);const k=await w('[w.coldest.id,w.coldest.t,w.coldest.x,w.coldest.z]');console.log('coldest',k);await at(150+k[2],-108+k[3]+.6,0,.3,1);await run(.5);say('coldest city found',await w("G.got().has('map')"));await shot('cold');
};
