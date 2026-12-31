// Inside the big sphere: the same picture as the small globe, the right way round, a platform to stand on, and a way in and out. Needs the internet.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},phone=p.viewportSize().width<600;
  const where=()=>ev(()=>{const {P,globe}=meteora.G;return{x:P.x,y:P.y,z:P.z,fly:P.fly,air:P.air,in:globe.in,eye:globe.eye,far:meteora.G.cam.far}});
  const open=async()=>{await run(.5);if(await p.locator('#card button',{hasText:'Keep exploring'}).count())await btn('Keep exploring');await run(.5);if(await p.isVisible('#open'))await p.click('#open')};
  const load=async q=>{await open();await btn((await p.locator('#card button',{hasText:'Load another'}).count())?'Load another':'Load a dataset');await p.waitForFunction(()=>document.querySelectorAll('#tvl button').length>0,null,{timeout:20000});await p.fill('#tvs',q);await p.locator('#tvl button').first().click();const t=Date.now();while(Date.now()-t<25000&&!await ev(()=>!!meteora.G.globe.tv.cur||!!meteora.G.globe.tv.err)){await run(.2);await p.waitForTimeout(400)}say(q+' loads',await ev(()=>!!meteora.G.globe.tv.cur))};
  await at(-13,2,1.5,.12,2);await shot('outside');await btn('Go inside the globe');await run(1);await p.waitForTimeout(3500);await run(1);let w=await where();
  say('stands on the platform '+JSON.stringify(w),w.in&&w.eye&&Math.abs(w.y-43.4)<.1&&!w.air&&w.far===60);await shot('live');
  // Where a place is drawn, worked out from the shapes themselves. The middle of the map is dead ahead, and east is to its right
  const spot=lon=>ev(lon=>{const G=meteora.G,m=G.globe.shell.children[0],a=(lon+180)*Math.PI/180,v=new THREE.Vector3(-Math.cos(a),0,Math.sin(a)).multiplyScalar(12.4);m.updateWorldMatrix(true,false);v.applyMatrix4(m.matrixWorld).project(G.cam);return[v.x,v.y,v.z]},lon);
  const mid=await spot(-95),east=await spot(-75);say(`America is ahead and east is right (${mid[0].toFixed(2)}, ${east[0].toFixed(2)})`,Math.abs(mid[0])<.25&&mid[2]<1&&east[0]>mid[0]+.05);
  for(const [n,k] of [['north','w'],['south','s']]){await p.keyboard.down(k);await run(3);await p.keyboard.up(k)}w=await where();say('the edge holds you '+JSON.stringify(w),w.in&&Math.hypot(w.x+42,w.z)<=8&&Math.abs(w.y-43.4)<.1&&Math.hypot(w.x+38.6,w.z)>2);
  await ev(()=>{const G=meteora.G;G.P.x=-38.6;G.P.z=0;meteora.set({yaw:Math.PI/2,pitch:-.7});meteora.run(1.2)});await shot('up');await ev(()=>{meteora.set({yaw:-Math.PI/2,pitch:.1});meteora.run(1.2)});await shot('back');await ev(()=>{meteora.set({yaw:Math.PI/2,pitch:.1});meteora.run(1)});
  await load(phone?'hurricane season 2024':'Age of the Seafloor');await run(.5);await p.waitForTimeout(2500);await run(1);await shot('data');
  if(phone){say('one video for both',await ev(()=>{const G=meteora.G;return G.globe.shell.children[0].material.uniforms===G.globe.ball.material.uniforms||G.globe.shell.children[0].material.uniforms.data===G.globe.ball.material.uniforms.data}))}
  say('the card folds away',await p.isVisible('#open'));await open();await btn('About it');await p.click('[data-do=north]');await p.click('#tvx');await run(4);await shot('pole');
  // Out through the wall, and back in again
  await ev(()=>{meteora.G.setFly(1);meteora.set({yaw:Math.PI/2,pitch:.2})});await p.keyboard.down('w');let out=0;for(let i=0;i<12&&!out;i++){await run(.3);w=await where();if(!w.in)out=1;if(i===2)await shot('flying')}await p.keyboard.up('w');say('flies out '+JSON.stringify(w),out&&w.far===7000);await run(1);await shot('left');
  await ev(()=>{meteora.set({yaw:-Math.PI/2,pitch:.2})});await p.keyboard.down('w');for(let i=0;i<14&&!(await where()).in;i++)await run(.2);await run(.8);await p.keyboard.up('w');w=await where();say('flies in '+JSON.stringify(w),w.in);await shot('entered');
  await ev(()=>meteora.G.setFly(0));await run(3);w=await where();say('does not fall out '+JSON.stringify(w),w.in);
  await ev(()=>{const G=meteora.G;G.P.x=-44.6;G.P.z=2;meteora.run(.6)});if(await p.locator('#card button',{hasText:'Keep exploring'}).count())await btn('Keep exploring');await run(.6);say('the kiosk opens the card',await p.isVisible('#card button:has-text("Load another")'));await open();await btn('Back to the ground');await run(1);w=await where();say('back down '+JSON.stringify(w),!w.in&&!w.eye&&w.far===7000&&w.y<9);await shot('down');
  // Down onto the small globe from above: it's solid, and you slide off
  await ev(()=>{const G=meteora.G;G.P.x=-41;G.P.z=.5;G.P.y=30;G.P.fly=1;G.P.air=1;meteora.run(.2);meteora.G.K.c=1;meteora.run(6);meteora.G.K.c=0});w=await where();say('slides off the small globe '+JSON.stringify(w),Math.hypot(w.x+42,w.z)>4.4);
};
