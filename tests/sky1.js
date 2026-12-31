// The clouds under weather we choose, from the ground, from the air and from the title screen. ONLY=scattered,storm picks some of them
const {setup}=require('./helpers');
const L=(cover,base,more)=>({temp:20,visib:'10+',wspd:9,wdir:250,clouds:[{cover,base}],...more}),CLR={temp:20,visib:'10+',wspd:5,wdir:250,cover:'CLR',clouds:[]};
const SKIES={clear:CLR,few:L('FEW',4500),scattered:L('SCT',4500),broken:L('BKN',4000),overcast:L('OVC',2500),rain:L('OVC',1800,{wxString:'RA',visib:4}),storm:L('BKN',3500,{wxString:'TSRA',visib:7,wspd:16}),high:L('BKN',22000)};
module.exports=async(p,shot)=>{const only=(process.env.ONLY||'').split(',').filter(Boolean),want=n=>!only.length||only.includes(n);
  if(want('title')){await p.waitForTimeout(1200);await shot('title')}
  const {ev,run,at}=await setup(p),all=m=>ev(m=>{for(let i=0;i<5;i++)meteora.G.twins.set(i,m);meteora.G.twins.seas(1,8,6);meteora.G.twins.settle();meteora.run(3)},m);
  // From a point, toward a point. The visitor stands under the camera, so the light is that land's
  const see=async(n,c,l)=>{await ev(([c,l])=>{const {P,G}=meteora;P.fly=P.air=0;P.x=c[0];P.z=c[2];P.y=height(c[0],c[2]);G.camera=(q,t)=>{q.position.set(...c);t.set(...l)};meteora.run(4);G.fold(1);meteora.run(.1)},[c,l]);await p.waitForTimeout(250);await shot(n);await ev(()=>{meteora.G.camera=null})};
  const PLAZA=[40,14,40];
  for(const n in SKIES)if(want(n)){await all(SKIES[n]);await see(n,PLAZA,[-60,38,-60]);await see(n+'_sun',PLAZA,[100,60,120]);await see(n+'_air',[60,230,330],[0,90,0])}
  if(want('up')){await all(SKIES.scattered);await see('up',PLAZA,[20,80,20])}
  if(want('mix')){await all(CLR);await ev(m=>{meteora.G.twins.set(2,m);meteora.G.twins.settle();meteora.run(3)},SKIES.storm);await see('mix',PLAZA,[120,65,-70]);await see('mix_far',[-240,8,190],[60,85,-50]);await see('mix_side',[330,30,330],[190,120,-155])}
  if(want('tor')){await all(SKIES.few);await ev(()=>{const {P,G}=meteora;P.x=297;P.z=-154;P.y=height(297,-154);meteora.run(1)});await p.locator('#card button',{hasText:'Watch the storm'}).click();for(const [i,s] of [9,8,9].entries()){await run(s);await ev(()=>meteora.G.fold(1));await p.waitForTimeout(200);await shot('tor'+i)}
    await ev(()=>{const G=meteora.G,k=G.camera;G.camera=(c,l)=>{c.position.set(90,25,120);l.set(330,120,-180)};meteora.run(.1);});await p.waitForTimeout(250);await shot('tor_far')}
};
