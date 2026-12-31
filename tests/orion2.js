// The hurricane hunter as a visitor sees it: at its parking spot, on the roll, climbing out and landing
const must=(ok,what)=>{console.log(ok?'ok  ':'FAIL',what);if(!ok)throw new Error(what)};
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p);
  const snap=n=>ev(()=>{const m=meteora;m.R.render(m.S,m.G.cam);return m.R.domElement.toDataURL('image/png')}).then(d=>require('fs').writeFileSync(require('path').join(__dirname,'out',(p.viewportSize().width<500?'m_':'d_')+'orion2_'+n+'.png'),Buffer.from(d.split(',')[1],'base64')));
  await ev(()=>{meteora.G.stop();meteora.G.go(meteora.G.LOG.find(l=>l.id==='flight'))});await p.waitForTimeout(500);await run(1);await snap('parked');
  const past=await ev(()=>{const m=meteora,P=m.P,x=P.x,z=P.z,out=[];for(const at of [-140.6,-151]){P.x=160;P.z=at;m.set({yaw:Math.PI/2});m.key('w',1);m.run(2.5);m.key('w',0);out.push([+P.x.toFixed(1),+P.z.toFixed(1)])}P.x=x;P.z=z;m.run(.5);return out});must(past.every(q=>q[0]>155.3&&q[0]<158),'the wheels stop someone walking into them '+JSON.stringify(past));
  await p.locator('#card button',{hasText:'Take off'}).click();await p.waitForFunction('meteora.fl()');await run(3);await snap('roll');
  const low=await ev(()=>{let l=9,t=0;const b=new THREE.Box3();while(meteora.fl().ph==='roll'&&t<40){meteora.run(.5);t+=.5;b.setFromObject(meteora.G.p3.p,true);l=Math.min(l,b.min.y-7)}return +l.toFixed(2)});must(low>-.05,'nothing dips into the runway on takeoff, lowest '+low);
  await run(2);await snap('climb');must(await ev(()=>meteora.G.p3.gear.every(w=>!w.visible)),'the wheels fold away');
  await ev(()=>{Object.assign(meteora.fl(),{ph:'land',x:420,z:-199,y:21,h:-Math.PI/2,v:62,vy:0,bank:0});meteora.G.p3.gear.forEach(w=>w.visible=true);meteora.set({yaw:Math.PI/2})});await run(1);await snap('land');
  const down=await ev(()=>{let l=9,t=0;const b=new THREE.Box3();while(meteora.fl()&&meteora.fl().v>8&&t<60){meteora.run(.5);t+=.5;b.setFromObject(meteora.G.p3.p,true);l=Math.min(l,b.min.y-7)}return +l.toFixed(2)});must(down>-.05,'nothing dips into the runway on landing, lowest '+down);
  await ev(()=>{let t=0;while(meteora.fl()&&t<60){meteora.run(.5);t+=.5}});await p.waitForTimeout(700);await run(1);
  const h=await ev(()=>({fl:!!meteora.fl(),z:meteora.G.p3.p.position.z,wheels:meteora.G.p3.gear.every(w=>w.visible),discs:meteora.G.p3.disc.some(d=>d.visible)}));must(!h.fl&&h.z===-150&&h.wheels&&!h.discs,'it parks again with its wheels down and props still');
};
