// Leaving a story cleanly: keys let go inside it, the aurora asked for from the cave, one ending for each answer, and no old station reports
const {setup}=require('./helpers');
module.exports=async p=>{const {ev,run,at,btn}=await setup(p),must=(ok,m)=>{if(!ok)throw new Error(m)},story=id=>ev(i=>meteora.G.tales.story(i),id);
  // Hold W, open a story, let go while the story has the keyboard, then close it
  await at(33,30,0);await p.keyboard.down('w');await run(.5);await story('rings');await p.keyboard.up('w');await p.keyboard.press('Escape');await run(1);const a=await ev(()=>[meteora.P.x,meteora.P.z]);await run(1);const b=await ev(()=>[meteora.P.x,meteora.P.z]);must(Math.hypot(a[0]-b[0],a[1]-b[1])<.05,'Still walking after the key came up');console.log('Keys ok');
  // Two years in quick succession give one ending
  await story('core');await ev(()=>{const i=document.querySelector('#tale .ask input'),g=document.querySelector('#tale .ask .go');g.click();i.value=1950;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));g.click()});await p.waitForSelector('#tale [data-all]',{timeout:40000});await p.waitForTimeout(1500);
  must(await p.locator('#tale [data-all]').count()===1,'Two endings');must(await p.locator('#tale .ask .go').isEnabled(),'The button did not come back');await p.locator('#tale .ask input').fill('1950');await p.locator('#tale .ask .go').click();await p.waitForFunction(()=>/ppm in 1950/.test(document.getElementById('tale').textContent),null,{timeout:20000});await p.waitForSelector('#tale [data-all]');must(await p.locator('#tale [data-all]').count()===1,'Two endings after a second year');await p.keyboard.press('Escape');console.log('Years ok');
  // Old station reports are left out, and the list is fetched again
  await ev(async()=>{const m=meteora.G.wxm;await m.stations()});const n=await ev(()=>meteora.G.wxm.list.length);console.log('Stations',n);
  if(n){let asked=0;await p.route('**/wx/stations',r=>{asked++;return r.abort()});await ev(()=>{const d=Date.now;window.realNow=d;Date.now=()=>d()+4*36e5});await story('map');await p.waitForSelector('#tale .saved',{timeout:20000});await ev(()=>{Date.now=window.realNow});must(asked,'It did not ask for new reports');await p.unroute('**/wx/stations');await p.keyboard.press('Escape');console.log('Stations ok')}
  // The aurora, asked for from inside the cave
  await ev(()=>{const G=meteora.G;G.board();Object.assign(meteora.sv(),{x:-319,y:-12.5,z:150,v:0,vy:0})});await run(.5);await btn('Go in');await run(1);must(await ev(()=>!!meteora.G.room),'Not in the cave');
  await story('sun');await p.locator('#tale .ask button').first().click();await p.waitForSelector('#tale .do .go',{timeout:40000});await p.locator('#tale .do .go').click();await p.waitForTimeout(700);await run(8);
  must(await ev(()=>!meteora.G.room&&meteora.P.x>-200&&meteora.G.night>.9),'The cave came along to Ice Bay');await p.screenshot({path:__dirname+'/out/cave_aurora.png'});console.log('Cave ok')};
