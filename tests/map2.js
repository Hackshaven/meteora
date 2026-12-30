// Warnings and storms on the live map. Needs the internet. Env STORM=1 also loads the saved big storm day.
module.exports=async(p,shot)=>{const errs=[];p.on('pageerror',e=>errs.push(e.message));const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},w=f=>ev(`(()=>{const w=meteora.G.wxm,G=meteora.G;return ${f}})()`),until=async(f,s=40)=>{const t=Date.now();while(Date.now()-t<s*1000){if(await w(f))return true;await run(.2);await p.waitForTimeout(300)}return false};
  if(process.env.STORM)await ev(()=>{meteora.G.wxm.layers.storm=0});
  await at(147,-104,0,.25,2);say('map live',await until('w.live()'));say('warnings, '+await w('w.warns.length'),await until('w.warns.length>0',15));
  if(process.env.STORM){await ev(()=>{meteora.G.wxm.layers.storm=1;meteora.G.wxm.loadRadar(meteora.G.wxm.OLDSTORM)})}
  const t0=Date.now();say('radar loaded',await until('w.radar.at>0||w.radar.bad',55));console.log('took',Date.now()-t0,'ms',JSON.stringify(await w('({at:new Date(w.radar.at).toISOString(),top:w.radar.top,wet:w.radar.wet,bad:w.radar.bad,past:w.radar.past})')));
  say('storm faces',await until('w.faces[0]>0',15));console.log(await w('w.faces'));await run(.5);await shot('walk');
  await ev(()=>meteora.G.wxm.enter());await run(1);await p.waitForTimeout(800);await run(.5);await shot('over');console.log((await p.textContent('#card')).slice(0,420));
  if(await w('!!w.radar.top')){await btn('Tallest storm');await run(4);await p.waitForTimeout(2500);await run(1);await p.waitForTimeout(800);await run(.5);await shot('storm');const q=await w('[w.toX(w.radar.top.lon),w.toZ(w.radar.top.lat),w.faces]');console.log('storm at',q);await ev(()=>meteora.G.wxm.leave());await at(150+q[0]+7,-108+q[1]+7,.78,.12,1.5);await run(.5);await shot('beside')}
  console.log('errors',errs);if(errs.length)process.exitCode=1;
};
