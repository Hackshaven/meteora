// The big globe: live Earth, then a video with its controls. Needs the internet.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};const tv=f=>ev(`(()=>{const t=meteora.G.globe.tv;return ${f}})()`);
  const load=async n=>{const t=Date.now();while(Date.now()-t<25000){await run(.2);if(await tv(`!!t.cur||!!t.err`))break;await p.waitForTimeout(400)}say(n+' loads '+await tv('t.err'),await tv('!!t.cur'))};
  // Nine seconds into the first video its award would take the card's place, and a quick computer gets there before this does
  await ev(()=>meteora.G.got().add('globe'));
  await at(-13,2,1.5,.12,2);await run(4);await p.waitForTimeout(6000);await run(1);await shot('live');{const a=await ev(()=>[meteora.G.globe.ball.rotation.x,meteora.G.globe.ball.rotation.y]);await run(2);const b=await ev(()=>[meteora.G.globe.ball.rotation.x,meteora.G.globe.ball.rotation.y]);say('north up and still',a[0]===0&&b[0]===0&&Math.abs(a[1]-b[1])<1e-6)}say('card starts live',/Earth right now/.test(await p.textContent('#card')));say('clouds',/satellite/.test(await p.textContent('#card')));
  await btn('Load a dataset');await p.waitForFunction(()=>document.querySelectorAll('#tvl button').length>100,null,{timeout:20000});await p.waitForTimeout(1500);await shot('list');
  await p.fill('#tvs','hurricane season 2024');say('search',await p.locator('#tvl button').count()===1);await p.locator('#tvl button').first().click();
  await load('hurricane video');await p.waitForTimeout(3000);await run(1);await shot('video');/* A slow connection can leave the video waiting for its next piece, so give it time */const a=await tv('t.when()');for(let i=0;i<20&&a===await tv('t.when()');i++)await p.waitForTimeout(1000);say('the date moves '+a+', '+await tv('t.when()'),a!==await tv('t.when()'));
  await run(.5);await btn('Pause');await p.waitForTimeout(500);await run(1);say('pauses',await tv('t.vid.paused'));await btn('About it');await p.waitForTimeout(1200);await shot('about');await p.click('[data-do=north]');await p.click('#tvx');await run(4);await shot('north');
};
