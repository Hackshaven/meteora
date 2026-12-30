// The sea around the island, from the beach, the air, the water and below it, to look at.
module.exports=async(p,shot)=>{await p.waitForTimeout(1500);await shot('start');const {ev,run,at}=await require('./helpers').setup(p);await ev(()=>meteora.G.fold(1));
  const see=async(n,x,z,yaw,pitch,s=2)=>{await at(x,z,yaw,pitch,s);await shot(n)};
  await see('storm',181,140,-1.7,.12);await see('storm2',184,125,-2.6,.2);await see('lagoon',-118,97,.9,.25);await see('north',330,-218,2.9,.15);await see('harbor',-205,-18,1.5,.2);
  await ev(()=>{const {P,G}=meteora;P.x=230;P.z=125;P.y=45;P.fly=1;P.air=1});await run(.2);for(const [n,y,q] of [['air',1.8,.5],['airback',-1.6,.4]]){await ev(([y,q])=>{meteora.P.y=45;meteora.set({yaw:y,pitch:q});meteora.run(.6)},[y,q]);await shot(n)}
  await ev(()=>{const {P}=meteora;P.fly=0;P.x=262;P.z=134;P.y=-1.3;P.air=2;meteora.set({yaw:.4,pitch:.15});meteora.run(3)});await shot('swim');await ev(()=>{meteora.P.y=-7;meteora.set({yaw:.4,pitch:-.2});meteora.run(.3)});await shot('below');
};
