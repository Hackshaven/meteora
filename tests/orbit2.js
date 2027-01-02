// Talking with Orbit: the card, and doing what an answer says. The answers are made up here; ask.mjs checks the Worker.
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
  await q('Why are hurricanes rare at the equator?',{say:'Hurricanes need the spin that comes from the Earth turning, and that effect fades to nothing at the equator. Most form at least 5 degrees away from it.',act:'offer',id:ID,t:'Hurricane Season 2017'});
  say('answers, and only offers the dataset',/fades to nothing/.test(await card())&&await p.locator('#card button',{hasText:'Show Hurricane Season 2017'}).count()===1&&!await ev(()=>!!meteora.G.globe.tv.busy));await shot('answer');
  await q('Turn to Australia',{say:'Here comes Australia.',act:'face',lon:133});await run(4);say('turns the globe',await ev(()=>Math.abs(Math.sin(meteora.G.globe.ball.rotation.y+Math.PI/2+133*Math.PI/180))<.05));const tip=()=>ev(()=>meteora.G.globe.ball.rotation.x);say('and stays upright',Math.abs(await tip())<.02);
  say('sends the talk so far',sent.h.length===1&&/equator/.test(sent.h[0][0])&&sent.last===ID);
  await q('Turn to Svalbard',{say:'Here is Svalbard.',act:'face',lon:16,lat:78});await run(4);say('tips to a place far north',Math.abs(await tip()-61*Math.PI/180)<.05);await shot('svalbard');
  await q('<img src=x onerror=alert(1)>',{say:'<b>no</b>',act:'none'});say('shows words as words',await p.locator('#card img,#card p b').count()===0);
  await q('Too many',429);say('slows down politely',/minute/.test(await card()));
  await q('hurricanes',{quiet:'spent',act:'none',offers:[{id:ID,t:'Hurricane Season 2017'}]});say('still helps when the day’s answers are used up',/midnight/.test(await card())&&await p.locator('#card button',{hasText:'Show Hurricane'}).count()===1);
};
