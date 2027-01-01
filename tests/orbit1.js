// Orbit at the globe: it circles, comes over when somebody lingers, asks once, and goes home if ignored.
module.exports=async(p,shot)=>{const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};let next,sent;
  await p.route('**/orbit/ask',async r=>{sent=JSON.parse(r.request().postData());await r.fulfill(typeof next==='number'?{status:next,body:'{}'}:{contentType:'application/json',body:JSON.stringify(next)})});
  const {ev,run,at,btn}=await require('./helpers').setup(p),o=f=>ev(`(()=>{const o=meteora.G.orbit;return ${f}})()`),card=()=>p.textContent('#card'),cards=()=>ev(()=>[meteora.G.cardId,document.getElementById('card').hidden]);
  await ev(()=>meteora.G.got().add('globe'));
  // Nothing may take it through a column or the globe
  await ev(()=>{const o=meteora.G.orbit;window.hit=[];window.path=s=>meteora.run(s,()=>{const r=o.at.r;let c=99;for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2;c=Math.min(c,Math.hypot(Math.cos(a)*20.2-Math.cos(o.at.a)*r,Math.sin(a)*20.2-Math.sin(o.at.a)*r))}if(c<1.25||r<7.9)hit.push([r.toFixed(1),c.toFixed(1),o.phase])})});
  await at(-13,2,1.5,.12,.5);say('starts on its ring',await o(`o.phase==='ring'&&Math.abs(o.at.r-10.5)<.5`));
  await ev(()=>path(5));say('sets off for somebody who lingers',await o(`o.phase==='come'`));await shot('coming');
  await ev(()=>path(9));say('asks, '+await o('o.phase'),await o(`o.phase==='wait'`)&&await p.isVisible('#orb'));await shot('asking');say('the card does not hide it',await ev(()=>{const G=meteora.G,v=G.orbit.g.position.clone().project(G.cam);return(1-v.y)/2*innerHeight<document.getElementById('card').getBoundingClientRect().top}));
  const over=await ev(()=>{const a=document.getElementById('orb').getBoundingClientRect(),b=document.getElementById('card').getBoundingClientRect();return[a.left>=0&&a.right<=innerWidth&&a.top>=0,a.bottom<=b.top+1]});say('the bubble is on screen and off the card '+over,over.every(Boolean));
  await ev(()=>path(16));say('goes home when ignored',await o(`o.phase==='ring'`)&&!await p.isVisible('#orb'));await ev(()=>path(14));say('back on its ring, and never asks twice',await o(`o.phase==='ring'&&Math.abs(o.at.r-10.5)<.3`));
  say('never through a column or the globe '+JSON.stringify(await ev(()=>hit.slice(0,4))),await ev(()=>!hit.length));
};
