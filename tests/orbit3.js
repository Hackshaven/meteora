// Orbit's way to the far side of the globe, under it, up inside the big sphere, and home.
module.exports=async(p,shot)=>{const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};let next,sent;
  await p.route('**/orbit/ask',async r=>{sent=JSON.parse(r.request().postData());await r.fulfill(typeof next==='number'?{status:next,body:'{}'}:{contentType:'application/json',body:JSON.stringify(next)})});
  const {ev,run,at,btn}=await require('./helpers').setup(p),o=f=>ev(`(()=>{const o=meteora.G.orbit;return ${f}})()`),card=()=>p.textContent('#card'),cards=()=>ev(()=>[meteora.G.cardId,document.getElementById('card').hidden]);
  await ev(()=>meteora.G.got().add('globe'));
  // Nothing may take it through a column or the globe
  await ev(()=>{const o=meteora.G.orbit;window.hit=[];window.path=s=>meteora.run(s,()=>{const r=o.at.r;let c=99;for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2;c=Math.min(c,Math.hypot(Math.cos(a)*20.2-Math.cos(o.at.a)*r,Math.sin(a)*20.2-Math.sin(o.at.a)*r))}if(c<1.25||r<7.9)hit.push([r.toFixed(1),c.toFixed(1),o.phase])})});
  await at(-13,2,1.5,.12,.5);say('starts on its ring',await o(`o.phase==='ring'&&Math.abs(o.at.r-10.5)<.5`));
  // From the far side, from under the globe, and up inside the big sphere
  await at(-66,-6,-1.5,.2,.5);await ev(()=>{meteora.G.orbit.open();path(14)});say('reaches the far side',await o(`o.phase==='chat'&&Math.hypot(o.g.position.x+66,o.g.position.z+6)<5`));
  await at(-32,6,1.2,.2,.5);await ev(()=>path(14));say('reaches under the sphere',await o(`o.phase==='chat'&&Math.hypot(o.g.position.x+32,o.g.position.z-6)<5`));await ev(()=>{meteora.G.orbit.leave();path(8)});
  say('never through a column or the globe '+JSON.stringify(await ev(()=>hit.slice(0,4))),await ev(()=>!hit.length));
  await ev(()=>{const G=meteora.G;Object.assign(G.P,{x:-45,z:1.2,y:BALL.deck,h:-1.4,fly:0,air:0});meteora.set({yaw:1.75,pitch:.3});meteora.run(1.2);G.orbit.open();meteora.run(1)});say('comes inside the big sphere',await o(`o.phase==='chat'&&o.at.y>43`));await shot('inside');
  await at(40,10,1.5,.2,1);say('stays behind when you walk off',await o(`o.phase==='ring'`));
};
