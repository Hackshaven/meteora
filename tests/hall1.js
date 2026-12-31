// Crawford Hall: in at the front doors, up the stairs, around the gallery, into a seat, and the forecast center.
module.exports=async(p,pic)=>{const {run}=await require('./helpers').setup(p),shot=async n=>{await run(.6);await pic(n)};const w=require('./walk'),X=56,Z=40;
  const at=v=>v.map(([a,b])=>[X+a,Z+b]),go=v=>w(p,[null,...at(v)]),see=()=>p.evaluate(()=>{const P=meteora.P;return{u:+(P.x-56).toFixed(1),v:+(P.z-40).toFixed(1),y:+(P.y-7).toFixed(2),card:document.querySelector('#card h2')?.textContent,cam:+meteora.G.cam.position.distanceTo({x:P.x,y:P.y+1.5,z:P.z}).toFixed(1)}});
  const put=(u,v,y,yaw)=>p.evaluate(([u,v,y,yaw])=>{const {P,G}=meteora;P.x=56+u;P.z=40+v;P.y=7+y;P.v=0;P.fly=0;G.yaw=yaw;G.pitch=.1;G.jump()},[u,v,y,yaw]);
  await p.evaluate(()=>{const {P,G}=meteora;P.x=26;P.z=57;P.y=G.floor(26,57,20);G.yaw=-Math.PI/2;G.pitch=.05;G.jump()});await run(1.5);await shot('front');
  console.log('in the door',await go([[-3,17],[5,17],[6.6,19.5]]),await see());await shot('lobby');
  console.log('up the stairs',await go([[13,12],[13,6.5],[4,6.5],[.8,6.5],[.8,2.5],[5.6,2.2]]),await see());await shot('gallery');
  console.log('around',await go([[13.5,2.5],[13.5,16],[13.5,31],[6.5,31.3]]),await see());await shot('gallery2');
  console.log('booth',await go([[13.6,30],[20,30],[25,27]]),await see());await shot('booth');
  await put(12,12,.15,-Math.PI/2);await run(0.9);await shot('doors');console.log('auditorium',await go([[17.5,12],[21,12]]),await see());await run(1.2);
  console.log('sealed',await p.evaluate(()=>[meteora.G.hall.inside,meteora.R?.info.render.calls]));await shot('auditorium');
  await p.evaluate(()=>meteora.G.hall.sit());await run(1.2);console.log('seated',await see(),await p.evaluate(()=>!!meteora.P.sit));await shot('seated');
  await p.evaluate(()=>meteora.G.hall.big());await run(0.4);await shot('big');console.log('keys stay with the slide',await p.evaluate(()=>{for(const key of ['w','f'])document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));meteora.run(.5);return !!meteora.P.sit&&!meteora.P.fly&&document.getElementById('fly').inert}));await p.evaluate(()=>meteora.G.hall.big(0));
  console.log('stood up and left',await go([[18,12],[13,12],[13,28],[18,30],[25,29.6]]),await see());await run(0.5);await shot('forecast');
  console.log('directions into the hall',await p.evaluate(()=>{const {P,G}=meteora;P.x=20;P.z=8;P.y=G.floor(20,8,20);const l=G.LOG.find(l=>l.id==='fcst');G.guide(l);return[l.x,l.z]}),await w(p,await p.evaluate(()=>[null,...meteora.G.route()])));
  // Follow the yellow arrows, one point after another, from each part of the second floor
  for(const [u,v,id] of [[2.2,2.2,'globe'],[25,28,'fcst'],[13.5,15,'map'],[6.5,31.3,'globe']]){await put(u,v,5.2,0);console.log('arrows from upstairs to',id,await p.evaluate(id=>{const {G,P}=meteora;let t=0;G.guide(G.LOG.find(l=>l.id===id));meteora.key('w',1);meteora.run(50,()=>{const n=G.dest()&&G.next();if(!n){meteora.key('w',0);return}t+=.05;meteora.set({yaw:Math.atan2(P.x-n[0],P.z-n[1])})});meteora.key('w',0);return G.dest()?'STUCK near '+[P.x-56|0,P.z-40|0,P.y-7|0]:'arrived in '+t.toFixed(0)+' s'},id))}
};
