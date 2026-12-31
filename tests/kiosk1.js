// The globe's two kiosks: the screen faces up toward whoever stands at it, with nothing in front.
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p),say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};
  // Look from a visitor's height at nine points on each screen, and see whether anything is in the way
  const r=await ev(()=>{const G=meteora.G,S=G.S,out=[],V3=THREE.Vector3;S.updateMatrixWorld(true);const ks=[];S.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===1.5&&o.geometry.parameters.height===.94)ks.push(o)});
    for(const k of ks){const c=k.getWorldPosition(new V3()),n=new V3(0,0,1).transformDirection(k.matrixWorld),eye=c.clone().add(new V3(n.x,0,n.z).setLength(2.2)).add(new V3(0,1,0));let clear=0;for(const x of [-.6,0,.6])for(const y of [-.38,0,.38]){const q=k.localToWorld(new V3(x,y,0)),d=q.clone().sub(eye),L=d.length(),root=(()=>{let a=k;while(a.parent!==S)a=a.parent;return a})(),h=new THREE.Raycaster(eye,d.normalize(),0,L+.05).intersectObject(root,true)[0];if(h&&h.object===k)clear++}out.push([+n.y.toFixed(2),clear])}return out});
  say('two kiosks, facing up, all of each screen in view '+JSON.stringify(r),r.length===2&&r.every(([n,c])=>n>.4&&c===9));
  const near=(x,z,yaw,n)=>ev(([x,z,yaw])=>{Object.assign(meteora.P,{x,z,h:yaw+Math.PI});meteora.set({yaw,pitch:.2});meteora.run(1.2);meteora.G.fold(1);meteora.run(.2)},[x,z,yaw]).then(()=>shot(n));
  await near(-18.6,5.4,1.75,'ground');await near(-19.6,9.2,.7,'side');
  await ev(()=>{const G=meteora.G;Object.assign(G.P,{x:-45,z:1.2,y:BALL.deck,h:-1.4});meteora.set({yaw:1.75,pitch:.3});meteora.run(1.2);G.fold(1);meteora.run(.2)});await shot('inside');
};
