// Every card can be closed, folds to its name, comes back, and doesn't stack or stick.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1},card=()=>p.isVisible('#card'),pill=()=>p.isVisible('#open'),x=()=>p.click('#card .x');
  await at(180,117,-1.5);await run(1);const name=await p.textContent('#card h2');await shot('open');await x();await run(1);say(name+' folds',!await card()&&await pill());await shot('folded');
  await ev(()=>{meteora.G.cardId=''});await run(1);say('stays folded when it refreshes',!await card()&&await pill());
  await p.click('#open');say('opens again',await card()&&!await pill());await x();
  await at(34,90,0);await run(1);say('gone after walking away',!await card()&&!await pill());
  await at(180,117,-1.5);await run(1);say('back on the next visit',await card());
  await ev(()=>meteora.G.found('wave'));await x();await run(.5);say('closing news leaves the place folded',!await card()&&await pill());
  await ev(()=>meteora.G.found('wave'));await run(7);say('news waits while you stand there',await card());await ev(()=>{meteora.P.x-=60});await run(1);say('news goes when you leave',!/wave|Wave/.test(await card()?await p.textContent('#card'):''));
  await at(180,117,-1.5);await run(1);await p.keyboard.press('Escape');await run(.3);say('Escape closes',!await card());await p.keyboard.press('e');say('E opens',await card());
  await p.click('#logb');await shot('log');await p.click('#logx');say('field log closes',!await p.isVisible('#log'));
  await ev(()=>{meteora.G.SPOT.fcst.a()[0][1]()});await run(.5);await x();say('a quiz folds and can be finished',await pill());await p.click('#open');say('quiz is back',/Which town/.test(await p.textContent('#card')));
};
