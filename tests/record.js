// Records the island to sound files in tests/out, faster or slower than real time, and measures how loud each one is.
// Run it as a scene to hear a change without a speaker: node tests/run.js d:record. ONLY=gale,reef picks some of them.
const fs=require('fs'),path=require('path');
// Plays s seconds of the island in the page and keeps the sound. before runs once in the page, first
exports.take=async(p,name,s,before,arg)=>{await p.evaluate(before||(()=>{}),arg);
  const r=await p.evaluate(async s=>{const R=32000,{G}=meteora,c=new OfflineAudioContext(2,s*R,R),v=G.sound.voice(c),B=128*25,DT=B/R,quit=window.requestAnimationFrame,real=Date.now,t0=real();let held=null;window.requestAnimationFrame=f=>{held=f;return 0};Date.now=()=>t0;v.on(1,.05);const heard=new Set();
    const go=()=>{meteora.run(DT-.01);const l=G.sound.listen(DT);for(const n in l.on)heard.add(n);for(const h of l.hit)heard.add(h[0]+'!');v.set(l)};go();for(let i=1;i*B<s*R;i++)c.suspend(i*DT).then(()=>{go();c.resume()});
    const b=await c.startRendering();Date.now=real;window.requestAnimationFrame=quit;if(held)quit.call(window,held);const L=b.getChannelData(0),Q=b.getChannelData(1),n=L.length,o=new Int16Array(n*2);let e=0,top=0,bad=0;const win=[];let w=0;
    for(let i=0;i<n;i++){for(const [k,d] of [[0,L],[1,Q]]){const x=d[i];if(!isFinite(x))bad++;top=Math.max(top,Math.abs(x));o[i*2+k]=Math.max(-1,Math.min(1,x))*32767}e+=L[i]**2;w+=L[i]**2;if(i%(R/2)===R/2-1){win.push(Math.round(10*Math.log10(w/(R/2)+1e-9)));w=0}}
    let t='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return{db:+(10*Math.log10(e/n+1e-9)).toFixed(1),top:+top.toFixed(2),bad,win,heard:[...heard],pcm:btoa(t)}},s);
  const d=Buffer.from(r.pcm,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(32000,24);h.writeUInt32LE(128000,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
  fs.writeFileSync(path.join(__dirname,'out','sound_'+name+'.wav'),Buffer.concat([h,d]));delete r.pcm;console.log(name.padEnd(9),String(r.db).padStart(6)+' dB, peak',r.top,r.heard.join(' '),'|',r.win.join(' '));return r};

const put=([x,z,y])=>{const {P}=meteora;Object.assign(P,{x,z,fly:0,air:0});P.y=y??height(x,z);meteora.set({yaw:1,pitch:.2});meteora.run(3)};
const calm=()=>{const t=meteora.G.twins;for(let i=0;i<5;i++)t.set(i,{temp:15,wspd:4,wdir:270,visib:'10+',cover:'CLR',clouds:[]});t.seas(.6,6,3);t.settle()};
exports.put=put;exports.calm=calm;
module.exports=Object.assign(async p=>{const {ev,run}=await require('./helpers').setup(p),only=(process.env.ONLY||'').split(',').filter(Boolean),at=(...a)=>ev(put,a),S=async(n,s,f)=>{if(only.length&&!only.includes(n))return;await ev(calm);await f();await exports.take(p,n,s)};
  await S('plaza',6,()=>at(20,20));await S('calmsea',10,()=>at(196,117));
  await S('surf',16,async()=>{await ev(()=>{meteora.G.twins.seas(4.3,13,10);meteora.G.twins.settle()});await at(196,117)});
  await S('gale',56,async()=>{await at(188,125);await ev(()=>meteora.G.replay.start(3))});
  await S('derecho',49,async()=>{await at(105,-100);await ev(()=>meteora.G.replay.start(2))});
  await S('blizzard',20,async()=>{await at(33,-12);await ev(()=>{meteora.G.replay.start(4);meteora.G.replay.skip(15)})});
  await S('reef',12,()=>at(-147,127,-3.4));await S('bleached',8,async()=>{await ev(()=>{meteora.set({melt:1});meteora.run(8)});await at(-147,127,1)});await ev(()=>{meteora.set({melt:0});meteora.run(8)});
  await S('kelp',16,async()=>{await at(-262,-64,-6)});
  await S('sub',14,async()=>{await ev(()=>{meteora.G.board();const s=meteora.sv();s.x=-380;s.z=64;s.y=-30;meteora.run(1);meteora.key('w',1)})});await ev(()=>{meteora.key('w',0);meteora.G.leaveSub()});
  await S('gulls',20,()=>at(-40,120));await S('rail',22,async()=>{await ev(()=>{meteora.P.x=0;meteora.P.z=0;meteora.G.near=null;meteora.G.SPOT.stop0.a()[0][1]()});await p.waitForTimeout(700);await run(1)});await ev(()=>{meteora.G.mode='walk'});
  await S('ice',10,async()=>{await at(-150,-128);await ev(()=>{meteora.set({melt:1})})});await ev(()=>{meteora.set({melt:0});meteora.run(8)});
  await S('tsunami',36,async()=>{await at(181,112);await ev(()=>meteora.G.quake())});await p.waitForTimeout(600);await run(6);
  await S('tornado',44,async()=>{await at(297,-154);await run(1);await ev(()=>{meteora.G.SPOT.tor.a()[0][1]();for(let i=0;i<10;i++)meteora.run(1);[...document.querySelectorAll('#card .acts button')][0].click()})});await ev(()=>meteora.G.stop());
  await S('rocket',22,async()=>{await at(-30,164);await ev(()=>meteora.G.SPOT.sat.a()[0][1]())});await p.waitForTimeout(700);await ev(()=>meteora.G.stop());await run(1);
  await S('offshore',16,async()=>{await at(172,147);await ev(()=>meteora.G.offshore.go());await p.waitForFunction(()=>meteora.G.mode==='offshore',null,{timeout:60000});await run(1)});await ev(()=>meteora.G.offshore.home());
  await S('balloon',52,async()=>{await at(84,-136);await ev(()=>meteora.G.SPOT.balloon.a()[0][1]())});await ev(()=>{meteora.G.mode='walk'});
  await S('p3',75,async()=>{await at(141,-138);await ev(()=>meteora.G.SPOT.flight.a()[0][1]());await p.waitForTimeout(800);await run(1)})},exports);
