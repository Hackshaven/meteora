// The map's own buttons: always there while you walk on it, never over another button. Needs the internet.
module.exports=async(p,shot)=>{const {ev,run,at}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},w=f=>ev(`(()=>{const w=meteora.G.wxm,G=meteora.G;return ${f}})()`),seen=()=>p.isVisible('#mapbar');
  const clash=()=>ev(()=>{const v=e=>e&&e.offsetParent!==null||e&&getComputedStyle(e).position==='fixed'&&e.getClientRects().length,b=document.querySelector('#mapbar').getBoundingClientRect();return['#fly','#lift','#stick','#mini','#open','#logb','#hint','#card','#dest'].filter(q=>{const e=document.querySelector(q);if(!v(e))return false;const r=e.getBoundingClientRect();return r.width&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top})});
  await at(147,-104,0,.25,2);const t=Date.now();while(Date.now()-t<40000&&!await w('w.live()')){await run(.3);await p.waitForTimeout(500)}await p.waitForTimeout(2500);await run(1);
  say('buttons show in the middle of the map',await seen());console.log('overlaps',await clash());say('nothing overlaps',!(await clash()).length);await shot('walk');
  const z=await w('w.v.z');await p.click('#mapbar button:nth-child(2)');await run(.5);say('plus zooms while walking',await w('w.v.z')>z);await p.waitForTimeout(2500);await run(1);say('still standing on the land',await ev(()=>meteora.P.y>=7.4));await shot('zoomed');
  await p.click('#mapbar button:nth-child(3)');await run(.5);say('minus zooms back',Math.abs(await w('w.v.z')-z)<.05);
  await p.click('#fly');await run(1.5);say('still there while flying, nothing overlaps',await seen()&&!(await clash()).length);console.log(await clash());await shot('fly');await p.click('#fly');await run(2);
  await p.click('#mapbar button');await run(1);say('Move map opens the view from above',await w('!!w.over')&&!await seen());await shot('over');
  const a=await w('w.v.lng'),b=p.viewportSize();await p.mouse.move(b.width*.5,b.height*.35);await p.mouse.down();await p.mouse.move(b.width*.3,b.height*.35,{steps:4});await p.mouse.up();await run(.3);say('drag moves it',await w('w.v.lng')-a>2);
  await ev(()=>meteora.G.wxm.leave());await run(.5);await at(150,-88.5,0,.22,1.5);say('card and buttons never cover each other',!(await seen())||!(await clash()).length);await ev(()=>document.querySelector('#card .x')?.click());await run(.5);say('buttons are back once the card is folded',await seen()&&!(await clash()).length);console.log(await clash());await shot('folded');
  await at(60,-20,0,.24,1.5);say('gone away from the map',!await seen());
};
