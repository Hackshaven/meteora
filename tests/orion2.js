// The hurricane hunter as a visitor sees it: at its parking spot, on the roll, climbing out and landing
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p);
  const snap=n=>ev(()=>{const m=meteora;m.R.render(m.S,m.G.cam);return m.R.domElement.toDataURL('image/png')}).then(d=>require('fs').writeFileSync(require('path').join(__dirname,'out',(p.viewportSize().width<500?'m_':'d_')+'orion2_'+n+'.png'),Buffer.from(d.split(',')[1],'base64')));
  await ev(()=>{meteora.G.stop();meteora.G.go(meteora.G.LOG.find(l=>l.id==='flight'))});await p.waitForTimeout(500);await run(1);await snap('parked');
  await p.locator('#card button',{hasText:'Take off'}).click();await p.waitForFunction('meteora.fl()');await run(3);await snap('roll');
  const low=await ev(()=>{let l=9,t=0;const b=new THREE.Box3();while(meteora.fl().ph==='roll'&&t<40){meteora.run(.5);t+=.5;b.setFromObject(meteora.G.p3.p,true);l=Math.min(l,b.min.y-7)}return +l.toFixed(2)});console.log('lowest point above the runway during takeoff',low);
  await run(2);await snap('climb');console.log('wheels up',await ev(()=>meteora.G.p3.gear.every(w=>!w.visible)));
  await ev(()=>{Object.assign(meteora.fl(),{ph:'land',x:420,z:-199,y:21,h:-Math.PI/2,v:62,vy:0,bank:0});meteora.G.p3.gear.forEach(w=>w.visible=true);meteora.set({yaw:Math.PI/2})});await run(1);await snap('land');
  await ev(()=>{let t=0;while(meteora.fl()&&t<60){meteora.run(.5);t+=.5}});await p.waitForTimeout(700);await run(1);console.log('home',await ev(()=>({fl:!!meteora.fl(),z:meteora.G.p3.p.position.z,wheels:meteora.G.p3.gear.every(w=>w.visible),discs:meteora.G.p3.disc.some(d=>d.visible)})));
};
