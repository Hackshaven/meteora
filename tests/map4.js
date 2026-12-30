// The monorail crosses the weather map with no posts standing on it. Needs the internet for the live map.
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p);
  const r=await ev(()=>{const out={on:0,hang:0,posts:0},m=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();meteora.G.rail.g.traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(v,q,s);const low=v.y-s.y/2,in1=Math.abs(v.x-150)<23.7&&Math.abs(v.z+108)<15.7;if(in1&&low<9)out.on++;else if(in1)out.hang++;else out.posts++}});return out});
  console.log(r);if(r.on){console.log('BAD  a post stands on the map');process.exitCode=1}else console.log('ok   no posts on the map');
  await at(147,-104,0,.25,2);const t=Date.now();while(Date.now()-t<40000&&!await ev(()=>meteora.G.wxm.live())){await run(.3);await p.waitForTimeout(500)}await p.waitForTimeout(2500);await run(1);await shot('north');
  await at(150,-88.5,0,.12,1.5);await run(.5);await shot('front');await at(112,-86,-.9,.05,1.5);await run(.5);await shot('side');
};
