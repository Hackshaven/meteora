// Orbit at the edges: a long answer on a short screen, no video to play, the inside wall, and the field log. Needs the internet.
module.exports=async(p,shot)=>{const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};let next;
  await p.route('**/orbit/ask',r=>r.fulfill({contentType:'application/json',body:JSON.stringify(next)}));
  const {ev,run,at,btn}=await require('./helpers').setup(p),card=()=>p.textContent('#card');
  const q=async(t,a)=>{next=a;await p.fill('#orq',t);await p.press('#orq','Enter');await p.waitForFunction(()=>!/Let me think/.test(document.getElementById('card').textContent)&&!document.getElementById('orq').value,null,{timeout:15000});await p.waitForTimeout(200);await run(.3)};
  await at(-13,2,1.5,.12,.5);await ev(()=>{meteora.G.orbit.open();meteora.run(1)});
  await q('Pause it',{say:'I paused the video.',act:'pause'});say('does not claim to pause when there is no video',/no video/.test(await card())&&!/I paused/.test(await card()));
  const size=p.viewportSize();await p.setViewportSize({width:740,height:360});await q('Why? '.repeat(55),{say:'The sea is salty. '.repeat(38),act:'none'});
  const box=await ev(()=>{const c=document.getElementById('card'),r=c.getBoundingClientRect(),x=c.querySelector('.x').getBoundingClientRect();c.scrollTop=9999;const y=c.querySelector('.x').getBoundingClientRect(),g=[...c.querySelectorAll('.acts button')].pop().getBoundingClientRect();c.scrollTop=0;return{top:r.top,x:x.top,y:y.top,last:g.bottom,h:innerHeight}});
  say('a long answer fits a short screen, and its close button stays '+JSON.stringify(box),box.top>=0&&box.x>=0&&box.x<60&&box.y>=0&&box.y<60&&box.last<=box.h);await shot('short');await p.setViewportSize(size);await run(.3);
  const ID='01KQG62H0SG8E9KB0ZY5SYDQ43';await q('Show me the 2017 hurricanes',{say:'Here it is.',act:'load',id:ID,t:'Hurricane Season 2017'});for(let i=0;i<40&&!await ev(()=>!!meteora.G.globe.tv.cur);i++){await run(.2);await p.waitForTimeout(300)}
  await run(12);say('the field log waits while you talk',!await ev(()=>meteora.G.got().has('globe')));await btn('That’s all, thanks');await run(5);say('and is filled in afterwards',await ev(()=>meteora.G.got().has('globe')));
  const far=await ev(()=>{const G=meteora.G,out=[];G.card();for(const [x,z,y] of [[17.5,0,BALL.y],[-12,12,BALL.y-4],[0,-17,BALL.y+3]]){Object.assign(G.P,{x:SOS.x+x,z:SOS.z+z,y:y,fly:1,air:1,v:0,vy:0});meteora.run(.3);G.orbit.open();meteora.run(1);const g=G.orbit.g.position;out.push([G.globe.in,G.orbit.phase,+Math.hypot(g.x-SOS.x,g.y-BALL.y,g.z-SOS.z).toFixed(1)]);G.orbit.leave();meteora.run(.2)}return out});
  say('stays inside the big sphere, by its wall '+JSON.stringify(far),far.every(([i,f,d])=>i&&f==='chat'&&d<18.5));
};
