// Draws the island and the offshore sea at the same size and compares the time each takes. Without a graphics card only the ratio means anything.
module.exports=async(p,shot)=>{const {ev,run,at,btn}=await require('./helpers').setup(p);
  const time=n=>ev(n=>{const {R,S,G}=meteora,gl=R.getContext(),px=new Uint8Array(4),t=[];for(let i=0;i<8;i++){meteora.step(.02);const a=performance.now();R.info.reset();R.render(S,G.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);t.push(performance.now()-a)}t.sort((a,b)=>a-b);return`${n}: ${t[3].toFixed(0)} ms, ${R.info.render.calls} calls, ${R.info.render.triangles/1000|0}k triangles, ${R.domElement.width}x${R.domElement.height}`},n).then(console.log);
  await at(46,12,1.5);await time('plaza');await at(172,147,-2.2,.24,3);await time('beach');
  await btn('Ride out');await p.waitForFunction(()=>meteora.G.mode==='offshore',null,{timeout:30000});await p.waitForTimeout(500);await run(2);await time('offshore, detail step '+await ev(()=>meteora.G.offshore.step));
  // Three kinds of sea, to look at
  await ev(()=>meteora.G.fold(1));for(const [n,h,t,w,k,y] of [['calm',.8,5,4,0,-.42],['swell',3.5,14,7,.45,-2.6],['storm',9.2,12,22,1,-.42],['storm2',9.2,12,22,1,1.2]]){await ev(([h,t,w,k,y])=>{SWELL.set(h,t,w);meteora.G.airs=[0,0,0,.8*k,1-.8*k];meteora.G.offshore.O.w.u.rough.value=.05+w*.009;meteora.G.yaw=y;meteora.run(6)},[h,t,w,k,y]);await shot(n)}
};
