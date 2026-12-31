// The odd cases for the clouds: reports with several layers, an aurora over an overcast land, rain at a phone's detail, a stutter, and a clear sky
const {setup}=require('./helpers');
module.exports=async(p,shot)=>{const {ev,run}=await setup(p),say=(n,ok,x='')=>{console.log(ok?'ok  ':'BAD ',n,x);if(!ok)process.exitCode=1};
  const all=(m,s=3)=>ev(([m,s])=>{for(let i=0;i<5;i++)meteora.G.twins.set(i,{temp:12,visib:'10+',wspd:9,wdir:250,...m});meteora.G.twins.settle();meteora.run(s)},[m,s]),land=()=>ev(()=>{const l=meteora.G.clouds.lands[4];return{cover:+l.cover.toFixed(2),base:Math.round(l.base)}}),base=f=>ev(f=>Math.round(meteora.G.clouds.baseOf(f)),f);
  await all({clouds:[{cover:'FEW',base:800},{cover:'OVC',base:10000}]});let l=await land();say('a few low clouds don\'t pull an overcast down',l.cover===1&&l.base===await base(10000),JSON.stringify(l));
  await all({wxString:'+SN',temp:-4,visib:.25,cover:'OVX',clouds:[]});l=await land();say('a hidden sky is low',l.base===await base(300),JSON.stringify(l));
  await all({cover:'CLR',clouds:[]},8);const seen=()=>ev(()=>meteora.S.children.find(c=>c.renderOrder===2.5).visible);say('a clear sky draws no clouds',!await seen());
  await all({clouds:[{cover:'OVC',base:1800}],wxString:'RA',visib:4});say('clouds come back',await seen());
  await ev(()=>{meteora.G.camera=(c,l)=>{c.position.set(40,14,40);l.set(-60,38,-60)};meteora.run(.1)});await p.waitForTimeout(250);await shot('rain');await ev(()=>{meteora.G.camera=null});
  await p.waitForTimeout(4000);say('the wind the clouds feel is the one blowing',await ev(()=>{const w=meteora.G.wx.wind,c=meteora.G.clouds.downwind;return w[0]*c.x+w[1]*c.y>.95*Math.hypot(...w)}));
  // One long pause shouldn't blur them. Going underwater hides them, and that isn't a pause either
  await ev(()=>{meteora.G.clouds.level=0});await p.waitForTimeout(1500);const from=await ev(()=>meteora.G.clouds.level);await ev(()=>{const t=performance.now();while(performance.now()-t<450);});await p.waitForTimeout(800);if(process.env.GPU)say('one stutter leaves them sharp',await ev(()=>meteora.G.clouds.level)===from);
  await all({clouds:[{cover:'OVC',base:3100}]});await ev(()=>meteora.G.sky(1));await p.waitForTimeout(1500);await run(8);await ev(()=>{document.querySelector('#card').hidden=true});say('the aurora opens the sky',await ev(()=>meteora.G.clouds.sky.part>.5),await ev(()=>meteora.G.night));await p.waitForTimeout(300);await shot('aurora')};
