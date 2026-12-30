// The island's sea at its highest, at night and during the tsunami, to look at.
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p);
  for(const [n,x,z,y,q,melt,night] of [['flood',181,140,-1.7,.12,1,0],['night',181,140,-1.7,.12,0,1]]){await at(x,z,y,q,1);await ev(([m,n])=>{meteora.G.shares.melt.set([m],performance.now());meteora.G.shares.night.set([n],performance.now());meteora.run(9)},[melt,night]);await shot(n)}
  await ev(()=>{meteora.G.shares.night.set([0],performance.now());meteora.run(4)});await at(172,95,-1.7,.3,1);await ev(()=>{meteora.G.quake();meteora.run(11)});await shot('pullback');await ev(()=>meteora.run(8));await shot('tsunami');
};
