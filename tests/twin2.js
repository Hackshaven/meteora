// The same island under weather we choose: clear, overcast, snow, a gale with thunder and big seas, fog, and a flat calm. Then checks on odd reports
const {setup}=require('./helpers');
module.exports=async(p,shot)=>{const {ev,run,at}=await setup(p),say=(n,ok,x='')=>{console.log(ok?'ok  ':'BAD ',n,x);if(!ok)process.exitCode=1};
  const put=(i,m)=>ev(([i,m])=>meteora.G.twins.set(i,{visib:'10+',cover:'CLR',clouds:[],wspd:5,wdir:270,temp:10,...m}),[i,m]),sea=(h,t,w)=>ev(a=>meteora.G.twins.seas(...a),[h,t,w]),see=async(n,x,z,y,q)=>{await ev(()=>meteora.G.twins.settle());await at(x,z,y,q,3);await ev(()=>meteora.G.fold(1));await run(.2);await shot(n)};
  const OVC=[{cover:'OVC',base:2000}];
  // A bad number from one station is passed over, a report from hours ago isn't used, and the backup steps in
  const c=await ev(()=>{const t=meteora.G.twins,T=t.TWINS[2],n=Date.now()/1000,m=(id,h,temp,o)=>({icaoId:id,obsTime:n-h*3600,temp,wspd:9,wdir:180,...o}),L=[m('KOKC',.2,13),m('KOKC',1.2,12),m('KOUN',1.1,12),m('KOUN',2.1,11)];
    const r=(o)=>t.read({temp:10,...o},n*1000,'');return{ok:t.choose(T,[m('KOUN',.1,14),...L]),bad:t.choose(T,[m('KOUN',.1,-38),...L]),old:t.choose(T,[m('KOUN',5,14),m('KOKC',.5,13)]),none:t.choose(T,[m('KOUN',5,14)]),dead:t.choose(T,[m('KOUN',.1,null),m('KOKC',.5,13)]),
      wx:[{wxString:'-RA BR'},{wxString:'VCTS'},{wxString:'+TSRA'},{wxString:'-SN BLSN',temp:-9},{wxString:'UP',temp:-3},{wxString:'-FZRA',temp:-1},{wxString:'FZFG',visib:.25,temp:-2},{wdir:'VRB',wspd:4},{wdir:0,wspd:0,cover:'CLR',clouds:[]},{wspd:null,cover:'SKC'},{cover:null,clouds:null,wspd:9},{wxString:'-VCTSRA',wspd:9,cover:'CLR'},{wxString:'DRSN',wspd:9,cover:'CLR',temp:-9},{wxString:'-RASN'},{wxString:'SN DRSN',temp:-9}].map(o=>{const q=r({wspd:9,...o});return[q.sky,q.wet,q.snow,q.bolt,q.mute?'no wind reading':'ok'].join()}),
      gap:t.choose(T,[m('KOUN',.1,13,{wspd:null,cover:'CLR'}),m('KOUN',1.1,12,{wspd:20})])}});
  say('uses the newest good report',c.ok.t===57&&!c.ok.where);say('passes over a wrong number',c.bad.t===54,c.bad.t);say('uses the backup when the station is late',c.old.where==='Oklahoma City');say('no fresh report means none',c.none===null);say('a report with no temperature is passed over',c.dead.where==='Oklahoma City');
  ['Light rain,0.35,0,0,ok','Sky not reported,0,0,0,ok','Thunderstorm,1,0,1,ok','Blowing snow,0,0.35,0,ok','Rain or snow,0,0.35,0,ok','Freezing rain,0.35,0,0,ok','Fog,0,0,0,ok','Sky not reported,0,0,0,ok','No low clouds,0,0,0,ok','Clear sky,0,0,0,no wind reading','Sky not reported,0,0,0,ok','No low clouds,0,0,0,ok','Drifting snow,0,0,0,ok','Rain and snow,0.35,0.35,0,ok','Snow,0,0.7,0,ok'].forEach((w,i)=>say('reads '+w,c.wx[i]===w,c.wx[i]===w?'':c.wx[i]));
  say('a missing wind is said to be missing, and looks like the last one',c.gap.mute&&c.gap.wind>9);
  // Winds blow the way they should: from the south is toward -z
  await put(0,{temp:-20,wxString:'SN BLSN',wspd:28,wgst:38,wdir:250,visib:1,clouds:OVC});await put(1,{temp:27,wspd:12,wdir:180});await put(2,{temp:31,wspd:22,wgst:34,wdir:170,clouds:[{cover:'SCT',base:4000}]});await put(3,{temp:8,wxString:'+TSRA',wspd:35,wgst:52,wdir:180,visib:2,clouds:OVC});await put(4,{temp:2,wxString:'FG',wspd:0,visib:.25,clouds:OVC});await sea(9,15,24);await ev(()=>meteora.G.twins.settle());
  const w=await ev(()=>{const q=CLIMATES[1].now;return[q.wx,q.wz]});say('a south wind blows north',Math.abs(w[0])<.1&&w[1]<-5,w.map(v=>v.toFixed(1)));
  await see('snow',-140,-54,.3,.15);await see('gale',181,140,-1.7,.12);await see('gale2',150,122,2.2,.1);await see('fog',46,12,1.55,.2);await see('trade',-140,60,.4,.2);await see('windy',84,-120,2.6,.2);await see('edge',84,103,-1.6,.15);
  await ev(()=>{const {P}=meteora;P.x=60;P.z=60;P.y=100;P.fly=1;P.air=1;meteora.set({yaw:-2.4,pitch:.4});meteora.run(.4)});await shot('above');await ev(()=>{meteora.P.fly=0});
  // A quiet day everywhere
  for(let i=0;i<5;i++)await put(i,{temp:i?18:-5,wspd:0});await sea(.4,6,1);await run(1);
  await see('quiet_storm',181,140,-1.7,.12);await see('quiet_ice',-140,-54,.3,.15);
  // The reading's look goes with the land, and the drive between two lands is smooth
  await put(0,{temp:-20,wxString:'SN',clouds:OVC});await ev(()=>meteora.G.twins.settle());const s=await ev(()=>{const {P,G}=meteora,o=[];P.x=-20;P.z=-52;meteora.run(6);for(let x=-20;x>=-150;x-=5){P.x=x;P.z=-52;P.y=height(x,-52);meteora.run(1.2);o.push(+G.air('snow').toFixed(2))}return o});say('snow comes in little by little',s[0]<.05&&s[s.length-1]>.6&&s.every((v,i)=>!i||Math.abs(v-s[i-1])<.3),s.join(' '))};
