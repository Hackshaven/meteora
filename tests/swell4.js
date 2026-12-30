// Two things a quick visit won't show: a phone slower than 8 frames a second still gets less detail, and an old reading left on the plaza board isn't used.
module.exports=async p=>{const d=new Date(Date.now()-18e5),z=n=>String(n).padStart(2,'0'),row=['99999','45.0','-130.0',d.getUTCFullYear(),z(d.getUTCMonth()+1),z(d.getUTCDate()),z(d.getUTCHours()),z(d.getUTCMinutes()),'270','15.0','18.0','6.0','12','9','270','1000','0','10','10','8','MM','MM'].join(' ');
  await p.route(/\/live\/buoys/,r=>r.fulfill({contentType:'text/plain',body:'#STN\n#text\n'+row+'\n'}));const {ev,run,at}=await require('./helpers').setup(p);const say=(n,ok)=>{console.log(ok?'ok  ':'BAD ',n);if(!ok)process.exitCode=1};
  await at(33,6,0);await p.waitForFunction(()=>meteora.G.tales.news&&meteora.G.tales.news.l.some(l=>l.b),null,{timeout:60000});await at(172,147,-2.2,.24,3);
  const ride=async(board,taken)=>{await ev(([b,m])=>{const n=meteora.G.tales.news;n.at=Date.now()-b;Object.assign(n.l.find(l=>l.b).b={...n.l.find(l=>l.b).b},{id:'board',h:12,at:Date.now()-m});meteora.G.offshore.go()},[board,taken]);await p.waitForFunction(()=>meteora.G.mode==='offshore',null,{timeout:30000});const id=await ev(()=>meteora.G.offshore.now.id);return id};
  const back=async()=>{await ev(()=>meteora.G.offshore.home());await p.waitForFunction(()=>meteora.G.mode==='walk',null,{timeout:30000});await run(.5)};
  say('uses the board while it is fresh',await ride(6e4,18e5)==='board');await back();
  say('asks again when the board is over ten minutes old',await ride(7e5,18e5)==='99999');await back();
  say('asks again when the measurement is over three hours old',await ride(6e4,11e6)==='99999');
  const step=await ev(()=>{const was=performance.now;let t=was.call(performance)+100;performance.now=()=>t+=400;let s=0;for(let i=0;i<60&&!s;i++){meteora.run(.1);s=meteora.G.offshore.step}performance.now=was;return s});say('lowers the detail at about two frames a second',step>0);
};
