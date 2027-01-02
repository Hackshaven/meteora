// Orbit's expressions: what it shows for each kind of answer, pointing at the globe, dozing off, and being tickled. Needs the internet.
module.exports=async(p,shot)=>{const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};let next;
  await p.route('**/orbit/ask',async r=>{await r.fulfill({contentType:'application/json',body:JSON.stringify(next)})});
  const {ev,run,at,btn}=await require('./helpers').setup(p);await ev(()=>meteora.G.got().add('globe'));await at(-13,2,1.5,.12,.5);
  // Every expression it goes through in so many seconds, in order
  const faces=s=>ev(s=>{const out=[];meteora.run(s,()=>{const k=meteora.G.orbit.state;if(out.at(-1)!==k)out.push(k)});return out},s);
  const q=async(t,a)=>{next=a;await p.fill('#orq',t);await p.press('#orq','Enter');await p.waitForFunction(()=>!/Let me think/.test(document.getElementById('card').textContent)&&!document.getElementById('orq').value,null,{timeout:15000});await p.evaluate(()=>document.activeElement.blur())};
  await ev(()=>{meteora.G.orbit.open();meteora.run(.1)});say('glad to be called',(await faces(1))[0]==='HAPPY');await run(7);
  const long='x '.repeat(60);let f;
  await q('a',{say:long,act:'none',mood:'plain'});f=await faces(8);say('talks, then waits '+f,f.join()==='TALKING,CHATTING');
  await q('b',{say:long,act:'none',mood:'yes'});f=await faces(8);say('nods a yes '+f,f[0]==='YES'&&f[1]==='TALKING');
  await q('c',{say:long,act:'none',mood:'unsure'});f=await faces(8);say('shrugs when unsure '+f,f[0]==='CONFUSED'&&f[1]==='TALKING');
  await q('d',{say:long,act:'none',mood:'solemn'});f=await faces(8);say('stays solemn about hard things '+f,f.join()==='SOLEMN');
  const tap=async()=>{const [x,y]=await ev(()=>{const o=meteora.G.orbit.g.position.clone().project(meteora.G.cam);return[(o.x+1)/2*innerWidth,(1-o.y)/2*innerHeight]});await p.mouse.click(x,y);await run(.1);return ev(()=>meteora.G.orbit.state)};
  say('and is not tickled then',await tap()==='SOLEMN');
  await q('e',{say:long,act:'face',lon:133,mood:'plain'});f=await faces(2);await shot('pointing');say('points at a place '+f,f[0]==='POINTING');
  say('toward the globe',await ev(()=>{const g=meteora.G.orbit.g,w=new THREE.Vector3(SOS.x,g.position.y,SOS.z).sub(g.position).normalize(),n=new THREE.Vector3(0,0,1).applyQuaternion(g.quaternion),k=meteora.G.cam.position.clone().sub(g.position).normalize();return n.dot(w)>k.dot(w)+.05}));
  await run(9);say('giggles when tickled',await tap()==='HAPPY');await run(3);
  // A few steps, then nothing, with the question box still focused as it is on a computer
  await p.focus('#orq');await ev(()=>{meteora.key('w',1);meteora.key('KeyW',1);meteora.P.v=5;meteora.run(.1);meteora.key('w',0);meteora.key('KeyW',0)});
  f=await faces(55);say('dozes off when left alone '+f,f.at(-1)==='SLEEPY');await shot('sleepy');
  await p.fill('#orq','h');f=await faces(3);say('and wakes at a word '+f,f[0]==='SURPRISED'&&f[1]==='HAPPY');
  await q('g',{say:'Here it is.',act:'load',mood:'happy',id:'01KQG62H0SG8E9KB0ZY5SYDQ43',t:'Hurricane Season 2017'});await run(2.3);say('presents while it loads',await ev(()=>meteora.G.orbit.state)==='PRESENTING');
  for(let i=0;i<40&&!await ev(()=>!!meteora.G.globe.tv.cur);i++){await run(.1);await p.waitForTimeout(300)}f=await faces(9);say('and is thrilled when it comes '+f,f.join().includes('EXCITED,PRESENTING,TALKING'));
  // A dataset opened from a hard answer isn't cheered
  await q('h',{say:'That storm killed many people.',act:'offer',mood:'solemn',id:'01KQG62H0SG8E9KB0ZY5SYDQ43',t:'Hurricane Season 2017'});await run(1);await btn('Show Hurricane');f=await faces(3);say('is not cheerful when it shows something grave '+f,!/HAPPY|EXCITED/.test(f.join())&&f.includes('PRESENTING'));
  // With less motion asked for, no nodding
  await p.emulateMedia({reducedMotion:'reduce'});await p.reload();await p.waitForFunction('window.meteora');await require('./helpers').setup(p);await ev(()=>meteora.G.got().add('globe'));await at(-13,2,1.5,.12,.5);await ev(()=>{meteora.G.orbit.open();meteora.run(8)});
  await q('i',{say:long,act:'none',mood:'yes'});f=await faces(3);say('does not nod when less motion is asked for '+f,f[0]==='TALKING');
};
