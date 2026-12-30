// Live weather in the lands: what the signs say, how each land looks, and how the sky changes as you cross between them
const {setup}=require('./helpers');
module.exports=async(p,shot)=>{const {ev,run,at,card}=await setup(p);await p.waitForFunction(()=>meteora.G.twins.now.every(Boolean)&&meteora.G.twins.sea,null,{timeout:40000});await run(12);
  console.log(await ev(()=>JSON.stringify(meteora.G.twins.now.map(r=>[r.t,r.sky,r.cover,r.wet,r.snow,r.vis,+r.wind.toFixed(1),r.saved,r.where]))+' '+JSON.stringify(meteora.G.twins.sea)));
  for(let i=0;i<5;i++){await ev(i=>{const s=meteora.G.twins.signs[i],{P}=meteora;P.x=s.x+Math.sin(s.r)*4;P.z=s.z+Math.cos(s.r)*4;P.h=s.r+Math.PI;meteora.set({yaw:s.r,pitch:.12});meteora.run(4)},i);await card();await ev(()=>meteora.G.fold(1));await run(.3);await shot('sign'+i)}};
