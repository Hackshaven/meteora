// Three places the clouds meet something else: live weather behind the title, Crawford Hall's windows, and a computer whose browser only has the older WebGL
module.exports=async(p,shot)=>{const ev=(f,a)=>p.evaluate(f,a),say=(n,ok,x='')=>{console.log(ok?'ok  ':'BAD ',n,x);if(!ok)process.exitCode=1};
  const all=m=>ev(m=>{for(let i=0;i<5;i++)meteora.G.twins.set(i,{temp:12,visib:'10+',wspd:9,wdir:250,...m});meteora.G.twins.settle()},m),coast=()=>ev(()=>Math.round(meteora.G.clouds.lands[3].base));
  await all({clouds:[{cover:'OVC',base:800}]});await ev(()=>meteora.run(1));const low=await coast();await all({clouds:[{cover:'OVC',base:9000}]});await ev(()=>meteora.run(1));const high=await coast();say('live weather leaves the title\'s clouds where they are',low===high,[low,high]+'');
  await p.click('#go');await p.waitForTimeout(400);await ev(()=>meteora.run(8));say('and moves them once you\'re on the island',await coast()>high,await coast());
  // The same view from the lobby with the glass and without it. Clouds behind a window should show its tint
  await all({clouds:[{cover:'OVC',base:3100}]});
  const tint=await ev(()=>{const {G,R,S}=meteora,gl=R.getContext(),panes=[];S.traverse(o=>{if(o.isMesh&&o.material.transparent&&o.material.opacity===.2&&o.material.color.getHexString()==='a9d6e0')panes.push(o)});
    Object.assign(meteora.P,{x:64,z:52,y:7.15,v:0,vy:0,fly:0,air:0});const b=panes.map(o=>new THREE.Box3().setFromObject(o)).sort((a,b)=>b.max.z-b.min.z-a.max.z+a.min.z)[0],y=b.max.y-.8,z=b.min.z+(b.max.z-b.min.z)*.3;G.camera=(c,l)=>{c.position.set(b.max.x+3,y-1.6,z);l.set(b.max.x,y,z)};meteora.run(3);
    const look=on=>{for(const o of panes)o.visible=on;meteora.run(.001);const a=new Uint8Array(4),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;gl.readPixels(w/2,h/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);return[...a].slice(0,3)},off=look(false),on=look(true);return{panes:panes.length,off,on,d:Math.max(...on.map((v,i)=>Math.abs(v-off[i])))}});
  say('a window tints the clouds behind it',tint.panes>0&&tint.d>3,JSON.stringify(tint));await shot('window');
  await p.addInitScript(()=>{const was=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:was.call(this,k,...a)}});
  await p.reload();await p.waitForFunction('window.meteora',null,{timeout:60000});await p.click('#go');await p.waitForTimeout(400);await all({clouds:[{cover:'OVC',base:1800}],wxString:'RA',visib:4});await ev(()=>meteora.run(8));
  say('with the older WebGL the island runs without clouds',await ev(()=>!meteora.R.capabilities.isWebGL2&&!meteora.S.children.some(c=>c.renderOrder===2.5)));say('and draws without errors',await ev(()=>{const gl=meteora.R.getContext();while(gl.getError());meteora.run(.1);return gl.getError()===0&&(meteora.R.info.programs||[]).every(q=>!q.diagnostics||q.diagnostics.runnable)}));await ev(()=>{meteora.G.camera=(c,l)=>{c.position.set(40,14,40);l.set(-60,38,-60)};meteora.run(.1)});await shot('old');
};
