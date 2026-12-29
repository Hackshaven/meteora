module.exports=async(p,shot)=>{await p.evaluate(()=>localStorage.clear());await p.click('#go');await p.waitForTimeout(400);const ev=(f,a)=>p.evaluate(f,a);
const at=(x,z,yaw,s=1.5)=>ev(([x,z,yaw,s])=>{meteora.P.x=x;meteora.P.z=z;meteora.set({yaw,pitch:.24});meteora.run(s)},[x,z,yaw,s]);
await ev(()=>meteora.run(8));await at(36,17,2.2);await shot('h0');
const A=[['12',1.6],['09',2.6],['Four',.4],['The Storm Coast.',2],['Algae',3.3]];
for(let i=0;i<5;i++){const c=await ev(i=>({x:CHESTS[i].x,z:CHESTS[i].z,r:CHESTS[i].r}),i);await at(c.x+Math.sin(c.r)*3,c.z+Math.cos(c.r)*3,c.r+.35);await shot('h'+(i+1));if(i==0){await p.fill('#ans','eleven');await p.keyboard.press('Enter');await p.keyboard.press('Enter');console.log('miss:',await p.textContent('#miss'))}
 await p.fill('#ans',A[i][0]);if(i==1)await shot('typing');await p.keyboard.press('Enter');await ev(()=>meteora.run(1.5));console.log((await p.textContent('#card')).slice(0,60));if(i==4)await shot('h6');await p.click('#card .go');await ev(()=>meteora.run(.3))}}
