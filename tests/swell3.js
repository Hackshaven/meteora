// The trip out with the live feeds switched off, on a machine too slow for full detail. Also checks the walk there and what's put back afterward.
module.exports=async(p,shot)=>{await p.route(/\/live\//,r=>r.abort());const {ev,run,at,btn}=await require('./helpers').setup(p);const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};
  await at(104,101,1);await ev(()=>meteora.G.guide(meteora.G.LOG.find(l=>l.id==='swell')));await run(.5);say('there is a way to walk there',await ev(()=>!!meteora.G.route()));
  await at(172,147,-2.2,.24,3);const was=await ev(()=>[meteora.R.getPixelRatio(),meteora.G.cam.near]);await btn('Ride out');await p.waitForFunction(()=>meteora.G.mode==='offshore',null,{timeout:30000});await run(1);
  const t=await p.textContent('#card');say('says the reading is a saved one',/did not load.*December 30, 2026/.test(t));
  for(let i=0,s=0;i<50&&s<1;i++){await p.waitForTimeout(1000);s=await ev(()=>meteora.G.offshore.step)}say('lowers the detail when frames are slow',await ev(()=>meteora.G.offshore.step>0));await run(1);await shot('coarse');
  if(await p.isVisible('#open'))await p.click('#open');if(await p.isVisible('#card.found'))await btn('Keep exploring');if(await p.isVisible('#open'))await p.click('#open');await btn('Head back');await run(1);say('everything is put back',await ev(w=>meteora.G.mode==='walk'&&meteora.R.getPixelRatio()===w[0]&&meteora.G.cam.near===w[1]&&!meteora.G.airs&&!meteora.G.sight,was));
};
