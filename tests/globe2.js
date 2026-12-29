// The big globe: a regional forecast, a picture, the screen, and back to the live Earth. Needs the internet.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};const tv=f=>ev(`(()=>{const t=meteora.G.globe.tv;return ${f}})()`);
  const load=async n=>{const t=Date.now();while(Date.now()-t<25000){await run(.2);if(await tv(`!!t.cur||!!t.err`))break;await p.waitForTimeout(400)}say(n+' loads '+await tv('t.err'),await tv('!!t.cur'))};
  await at(-13,2,1.5,.12,2);await run(1);let first=1;
  for(const [n,q] of [['smoke','RRFS Smoke'],['picture','Age of the Seafloor']]){await run(.5);await btn(first?'Load a dataset':'Load another');first=0;await p.waitForFunction(()=>document.querySelectorAll('#tvl button').length>0,null,{timeout:20000});await p.fill('#tvs',q);await p.locator('#tvl button').first().click();await load(n);await tv('t.vid&&(t.vid.currentTime=25)');await run(4);await p.waitForTimeout(3000);await run(1);await shot(n)}
  await at(-15.5,-1.8,.75,.1,1);await p.waitForTimeout(600);await run(1);await shot('screen');await at(-13,2,1.5,.12,2);await run(1);await btn('Keep exploring').catch(()=>{});await run(1.2);if(await p.isVisible('#open'))await p.click('#open');await btn('Live Earth');await run(1);say('back to live',await tv('!t.cur')&&/right now/.test(await p.textContent('#card')));
  await btn('Turn to the night side');await run(3.2);await shot('night');say('finds the globe',await ev(()=>meteora.G.got().has('globe')));
};
