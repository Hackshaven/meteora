// Orbit loads a real dataset when asked, then folds away and leaves. Needs the internet.
module.exports=async(p,shot)=>{const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};let next,sent;
  await p.route('**/orbit/ask',async r=>{sent=JSON.parse(r.request().postData());await r.fulfill(typeof next==='number'?{status:next,body:'{}'}:{contentType:'application/json',body:JSON.stringify(next)})});
  const {ev,run,at,btn}=await require('./helpers').setup(p),o=f=>ev(`(()=>{const o=meteora.G.orbit;return ${f}})()`),card=()=>p.textContent('#card'),cards=()=>ev(()=>[meteora.G.cardId,document.getElementById('card').hidden]);
  await ev(()=>meteora.G.got().add('globe'));
  // Nothing may take it through a column or the globe
  await ev(()=>{const o=meteora.G.orbit;window.hit=[];window.path=s=>meteora.run(s,()=>{const r=o.at.r;let c=99;for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2;c=Math.min(c,Math.hypot(Math.cos(a)*20.2-Math.cos(o.at.a)*r,Math.sin(a)*20.2-Math.sin(o.at.a)*r))}if(c<1.25||r<7.9)hit.push([r.toFixed(1),c.toFixed(1),o.phase])})});
  await at(-13,2,1.5,.12,.5);say('starts on its ring',await o(`o.phase==='ring'&&Math.abs(o.at.r-10.5)<.5`));
  await btn('Ask Orbit');await ev(()=>path(8));say('comes when called',/Orbit/.test(await card()));await shot('hello');
  const q=async(t,a)=>{next=a;await p.fill('#orq',t);await p.press('#orq','Enter');await p.waitForFunction(()=>!/Let me think/.test(document.getElementById('card').textContent)&&!document.getElementById('orq').value,null,{timeout:15000});await p.waitForTimeout(300);await run(.3)};
  const ID='01KQG62H0SG8E9KB0ZY5SYDQ43';
  await q('Turn to Australia',{say:'Here is Australia.',act:'face',lon:133});await run(6);say('comes back down when the card shrinks, clear of the panels',await ev(()=>{const v=meteora.G.orbit.g.position.clone().project(meteora.G.cam),y=(1-v.y)/2*innerHeight;return y>document.getElementById('read').getBoundingClientRect().bottom+20&&y<document.getElementById('card').getBoundingClientRect().top}));
  await q('Show me the 2017 hurricanes',{say:'Here is the 2017 season.',act:'load',id:ID,t:'Hurricane Season 2017'});for(let i=0;i<40&&!await ev(()=>!!meteora.G.globe.tv.cur);i++){await run(.2);await p.waitForTimeout(400)}say('loads a dataset',await ev(i=>meteora.G.globe.tv.cur?.id===i,ID));await ev(()=>meteora.G.globe.tv.play(0));await q('What date is this?',{say:'It is in 2017.',act:'none'});const shows=await ev(()=>meteora.G.globe.tv.when());say('sends the date it shows, '+shows+': '+sent.at,sent.at&&new Intl.DateTimeFormat('en-US',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric',.../T/.test(sent.at)&&{hour:'numeric'}}).format(new Date(sent.at))+(/T/.test(sent.at)?' UTC':'')===shows);await run(1);await shot('loaded');
  await p.click('#card .x');await run(.5);say('closes to a small button',await p.textContent('#open')==='Orbit');await p.click('#open');await run(.3);
  await btn('That’s all, thanks');await run(1);say('leaves, and the globe’s card is back '+await cards(),(await cards())[0]==='globe'&&await o(`o.phase==='ring'`));await ev(()=>path(14));
};
