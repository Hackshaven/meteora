// The little planes on the hurricane merry-go-round fly nose first, and the storm turns counterclockwise as it does north of the equator
module.exports=async(p,shot)=>{const {ev,run}=await require('./helpers').setup(p);
  const r=await ev(()=>{const m=meteora,V=THREE.Vector3,ride=m.S.children.find(o=>o.position.x===SPIN.x&&o.position.y===17&&o.position.z===SPIN.z),s=ride.children.find(o=>o.children.length>10),planes=s.children.filter(o=>o.isGroup),at=()=>{m.S.updateMatrixWorld(true);return planes.map(o=>o.getWorldPosition(new V()))};
    const a=at(),nose=planes.map(o=>new V(0,0,1).transformDirection(o.matrixWorld));m.run(.1);const b=at();return planes.map((o,i)=>({nose:+b[i].clone().sub(a[i]).normalize().dot(nose[i]).toFixed(2),left:a[i].clone().sub(ride.position).cross(b[i].clone().sub(a[i])).y>0}))});
  console.log(JSON.stringify(r));
  const d=await ev(()=>{const m=meteora,G=m.G;G.cam.position.set(SPIN.x+9,24,SPIN.z+13);G.cam.lookAt(SPIN.x,20,SPIN.z);G.cam.updateMatrixWorld();m.R.render(m.S,G.cam);return m.R.domElement.toDataURL('image/png')});require('fs').writeFileSync(require('path').join(__dirname,'out','spin1.png'),Buffer.from(d.split(',')[1],'base64'));
  if(r.length!==4||r.some(q=>q.nose<.9||!q.left))throw new Error('a plane is flying backwards');
};
