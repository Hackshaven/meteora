// The live weather stays off the title screen, and the cards are true when the sky is dark or the wind isn't reported
const {setup}=require('./helpers');
module.exports=async(p,shot)=>{const must=(ok,m)=>{if(!ok)throw new Error(m)},banks=()=>p.evaluate(()=>meteora.G.wx.storm.children.map(m=>m.visible?m.count:0).join()),GREY={temp:8,wspd:5,wdir:270,visib:'10+',clouds:[{cover:'OVC',base:2000}]},CLEAR={temp:8,wspd:null,visib:'10+',cover:'CLR',clouds:[]};
  const all=m=>p.evaluate(m=>{for(let i=0;i<5;i++)meteora.G.twins.set(i,m);meteora.G.twins.settle()},m);
  await all(GREY);await p.evaluate(()=>meteora.run(2));must(await banks()==='0,0,0,90,0','Overcast lands changed the title screen: '+await banks());await shot('title');await all(CLEAR);await p.evaluate(()=>meteora.run(1));must(await banks()==='0,0,0,90,0','Clear lands changed the title screen');
  const {ev,run}=await setup(p);await run(8);await all(CLEAR);await run(1);must(await banks()==='0,0,0,0,0','Clouds stayed on a clear day: '+await banks());await all(GREY);await run(6);must(await banks()==='90,90,90,90,90','An overcast island is missing clouds: '+await banks());
  await all(CLEAR);const card=async i=>{await ev(i=>{const s=meteora.G.twins.signs[i],{P}=meteora;P.x=s.x+Math.sin(s.r)*4;P.z=s.z+Math.cos(s.r)*4;meteora.set({yaw:s.r,pitch:.12});meteora.run(4)},i);return p.textContent('#card')};
  must(/No low clouds\. Wind not reported\./.test(await card(4)),'The card did not say the wind was missing');await ev(()=>meteora.G.fold(1));await run(.3);await shot('nowind');
  // A new reading somewhere else leaves the card alone
  const same=()=>p.locator('#card h2[data-same]').count();await ev(()=>{document.querySelector('#card h2').dataset.same=1;meteora.G.twins.set(1,{temp:20,wspd:3,cover:'CLR',clouds:[]});meteora.run(1)});must(await same(),"Another land's reading rebuilt the card");
  await ev(()=>{meteora.G.twins.set(4,{temp:20,wspd:3,cover:'CLR',clouds:[]});meteora.run(1)});must(!await same()&&/68°F/.test(await p.textContent('#card')),'The card did not update');
  const [day,dark]=await ev(()=>{const {G}=meteora,a=G.SPOT.twin0.p;G.night=.9;const b=G.SPOT.twin0.p;G.night=0;return[a,b]});must(!/still day/.test(dark),'The card said it was day at night');console.log(day);console.log('Title, cards and clouds ok')};
