// OFFLINE=1 switches the live feeds off, so every story has to use its saved reading and say so.
// Opens every data story, answers it, and checks that it ends with a chart, a source and no broken numbers
const {setup}=require('./helpers');
module.exports=async(p,shot)=>{if(process.env.OFFLINE){await p.route(/gibs\.earthdata|swpc\.noaa|tidesandcurrents|gml\.noaa|www\.spc|mesonet|api\.weather\.gov|\/live\/|\/wx\//,r=>r.abort());console.log('Feeds are switched off')}
  const {ev,run}=await setup(p);await run(1);const ids=(process.env.TALES||'').split(',').filter(Boolean),all=await ev(()=>Object.keys(meteora.G.tales.T));
  for(const id of ids.length?ids:all){await ev(i=>meteora.G.tales.story(i),id);await p.waitForFunction(()=>!/Asking the instruments/.test(document.getElementById('tale').textContent),null,{timeout:60000}).catch(()=>{throw new Error(id+' never showed a reading')});
    const now=await ev(()=>document.querySelector('#tale .big')?.textContent+' | '+(document.querySelector('#tale .saved')?.textContent||'live'));if(process.env.SHOTS)await shot(id+'_a');
    const svg=p.locator('#tale .ask svg');if(await svg.count()){const b=await svg.boundingBox();await svg.click({position:{x:b.width*.5,y:b.height*.5}})}else await p.locator('#tale .ask button').last().click();
    await p.waitForSelector('#tale [data-all]',{timeout:60000}).catch(()=>{throw new Error(id+' never finished')});await p.waitForTimeout(700);
    const t=await ev(()=>document.getElementById('tale').textContent);const bad=/NaN|undefined|Infinity|\[object/.test(t)||await ev(()=>[...document.querySelectorAll('#tale svg *')].some(e=>[...e.attributes].some(a=>/NaN|undefined/.test(a.value))));
    if(bad)throw new Error(id+' has broken numbers');
    const end=await ev(()=>{const r=document.querySelector('#tale').lastElementChild;return{charts:[...r.querySelectorAll('figure')].filter(f=>f.querySelector('svg,canvas,img')).length,source:!!r.querySelector('a[href^="https://"]'),failed:/did not load\. Try again/.test(r.textContent)}});
    if(!end.charts||!end.source||end.failed)throw new Error(id+' ended without its chart or source: '+JSON.stringify(end));
    if(process.env.OFFLINE){const says=await ev(()=>!meteora.G.tales.T[meteora.G.tales.open].now||/This one is from [A-Z]\w+ .*2026|from the week of/.test(document.getElementById('tale').textContent));if(!says)throw new Error(id+' did not date its saved reading')}
    console.log(id,'ok','|',now,'|',await ev(()=>document.querySelectorAll('#tale figure').length+' charts'),await ev(()=>(document.querySelector('#tale .ask .big')||document.querySelector('#tale .ask [data-r="1"]'))?.textContent||''));
    if(process.env.SHOTS){const h=await ev(()=>document.getElementById('tale').scrollHeight),v=p.viewportSize();await p.setViewportSize({width:v.width,height:Math.min(2600,h+30)});await ev(()=>document.getElementById('tale').scrollTop=0);await p.waitForTimeout(200);await p.locator('#tale').screenshot({path:`${__dirname}/out/${v.width<600?'m':'d'}_tale_${id}.png`});await p.setViewportSize(v)}}
  await p.keyboard.press('Escape');if(await ev(()=>!document.getElementById('tale').hidden))throw new Error('Escape did not close the story');
  if(!ids.length&&await ev(()=>meteora.G.tales.seen.size)!==all.length)throw new Error('Not every story counted as done')};
