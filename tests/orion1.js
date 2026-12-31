// The hurricane hunter from every side, parked and in the air, and what it costs to draw
module.exports=async(p,shot)=>{const {ev,run}=await require('./helpers').setup(p);
  const look=(name,x,y,z,tx,ty,tz)=>ev(([x,y,z,tx,ty,tz])=>{const m=meteora,G=m.G,q=G.p3.p;q.updateMatrixWorld(true);G.stop&&G.stop();const V=THREE.Vector3,a=q.localToWorld(new V(x,y,z)),b=q.localToWorld(new V(tx,ty,tz));G.cam.position.copy(a);G.cam.lookAt(b);G.cam.updateMatrixWorld();G.me.g.visible=false;m.R.render(m.S,G.cam);return m.R.domElement.toDataURL('image/png')},[x,y,z,tx,ty,tz]).then(d=>require('fs').writeFileSync(require('path').join(__dirname,'out','orion_'+name+'.png'),Buffer.from(d.split(',')[1],'base64')));
  await p.evaluate(()=>{meteora.G.go({x:141,z:-138,look:-.7})});await run(1);
  await look('front',12,4,30,0,3.6,2);await look('side',34,5,-1,0,4,-3);await look('rear',-20,9,-30,0,4,-3);await look('nose',7,4,20,0,3,10);await look('top',14,26,14,0,3,-1);
  await ev(()=>{const q=meteora.G.p3;q.disc.forEach(d=>d.visible=true);q.gear.forEach(w=>w.visible=false);q.p.position.set(150,95,-150);q.p.rotation.set(-.06,.5,.3,'YXZ')});
  await look('flying',22,-9,27,0,2.5,0);
  console.log(await ev(()=>{let t=0,d=0;meteora.G.p3.p.traverse(o=>{if(o.isMesh&&o.visible){d++;const g=o.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3}});return{triangles:Math.round(t),draws:d}}));
};
