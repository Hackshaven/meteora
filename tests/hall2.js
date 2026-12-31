// Crawford Hall's awkward corners: landing on furniture, taking off in a doorway, slides on odd screens, and an island that carries on while you're inside.
module.exports=async(p,pic)=>{const {ev}=await require('./helpers').setup(p),ok=(n,t,x='')=>{console.log(t?'ok  ':'BAD ',n,x);if(!t)process.exitCode=1};
  await ev(()=>{meteora.R.real=meteora.R.render;meteora.R.render=()=>{};window.go=s=>{for(let t=0;t<s;t+=1/60)meteora.step(1/60)};window.put=(u,v,y)=>Object.assign(meteora.P,{x:56+u,z:40+v,y:7+y,v:0,vy:0,fly:0,air:0})});
  // Every way you could face, how far you get in a second
  const free=()=>ev(()=>{const {P}=meteora,a={...P};let best=0;for(let i=0;i<4;i++){Object.assign(P,a,{v:0});meteora.set({yaw:i*Math.PI/2,pitch:.2});meteora.key('w',1);go(.6);meteora.key('w',0);best=Math.max(best,Math.hypot(P.x-a.x,P.z-a.z))}return best});
  for(const [n,u,v,y] of [['seats',21.2,6,3],['desk',8.5,21,3],['rail',11.5,15,7.5],['stair rail',6,8,6],['podium',30.6,5,4],['chest',3,31.5,3]]){await ev(([u,v,y])=>{put(u,v,y);meteora.G.setFly(1);go(.1);meteora.key('c',1);go(2.5);meteora.key('c',0)},[u,v,y]);const d=await free();ok('landing on the '+n+' leaves you free to walk',d>2,d.toFixed(1))}
  for(const [n,u,v] of [['auditorium',16,12],['front',0,17],['forecast',16,30]]){await ev(([u,v])=>{put(u,v,.15);meteora.G.setFly(1);go(2)},[u,v]);const d=await free();ok('taking off in the '+n+' doorway leaves you free to fly',d>1.5,d.toFixed(1));await ev(()=>meteora.G.setFly(0))}
  ok('the desk is solid',await ev(()=>{put(27,29,.15);meteora.set({yaw:-Math.PI/2});meteora.key('w',1);go(1.5);meteora.key('w',0);return meteora.P.x-56<28.9}));
  ok('no forecast through the wall',await ev(()=>{const out=[];for(let u=20;u<33;u+=1)for(const v of [34.6,35.2]){Object.assign(meteora.P,{x:56+u,z:40+v,v:0,vy:0});meteora.P.y=meteora.G.floor(56+u,40+v,8);go(.05);if(meteora.state().cardId==='fcst')out.push(u)}return !out.length}));
  for(const [w,h] of [[390,780],[320,568],[768,1024],[820,1080],[1024,1366],[1280,720]]){const gap=await ev(([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d');let m=1e9;for(let i=0;i<PAST.length+2;i++)m=Math.min(m,meteora.G.hall.slide(k,i,w,h));return m},[w,h]);ok(`slides fit ${w} by ${h}`,gap>0,gap|0)}
  // What gets drawn with the doors shut, and after walking out. Something that goes away meanwhile has to stay away
  const drawn=()=>ev(()=>{let n;const R=meteora.R;R.render=S=>n=S.children.filter(c=>c.visible).length;meteora.step(.01);R.render=()=>{};return n});
  await ev(()=>{const o=window.gone=new THREE.Group();meteora.S.add(o);put(8,12,.15);go(1)});const all=await drawn();await ev(()=>{put(24,13,.15);go(2)});const few=await drawn();ok('the island is left out while the doors are shut',few<all/3,[all,few].join(' to '));
  await ev(()=>{gone.visible=false;put(8,12,.15);go(2)});ok('and back when you come out',await drawn()>=all-5);ok('without what ended meanwhile',await ev(()=>!gone.visible));
};
