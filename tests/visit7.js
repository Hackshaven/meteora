// Two swimmers in the waves. Floating sends nothing, and each sees the other sit on the water they see themselves. Needs the real server, like visit1.
module.exports=async(p,pic,more)=>{const {q,idq,see,until,ok,wait,shot,run}=await require('./visits').meet(p,pic,more);
  const put=(x,X,Z)=>x.evaluate(([X,Z])=>{Object.assign(meteora.P,{x:X,z:Z,y:-1.3,air:2,fly:0});meteora.set({yaw:.4,pitch:.15});meteora.G.fold(1);meteora.run(1)},[X,Z]);
  await put(p,290,125);await put(q,293,121);await until('they meet in the water',async()=>{const o=await see(p,idq.id);return o&&o.pose===2&&Math.hypot(o.x-293,o.z-121)<1});await wait(1500);
  await q.evaluate(()=>{window.n=0;const s=WebSocket.prototype.send;WebSocket.prototype.send=function(m){if(/^\["p"/.test(m))n++;return s.call(this,m)}});
  let off=0;for(let i=0;i<20;i++){await wait(300);off=Math.max(off,await p.evaluate(i=>{const o=meteora.G.mates().all.find(o=>o.i===i);let g=null;meteora.S.traverse(m=>{if(m.isGroup&&m.visible&&m!==meteora.G.me.g&&m.position.distanceTo(new THREE.Vector3(o.x,m.position.y,o.z))<1.2&&Math.abs(m.position.y)<4&&m.parent.type==='Group')g??=m});return g?Math.abs(g.position.y-(waterAt(o.x,o.z)-1.3)-(.9-Math.cos(g.rotation.x)*.9)):9},idq.id))}
  ok('the other swimmer sits on the water',off<.15);console.log('largest gap',off.toFixed(2));const n=await q.evaluate(()=>n);ok('floating sends nothing',n<3);console.log('sent',n);await shot('swimmers');
};
