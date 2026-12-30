// The live weather map: MapLibre draws the country, held flat and out of sight, and its picture is laid over real terrain
// on the pavilion floor. Station reports stand on top. If any of it won't load, the saved map in exhibits.js stays.
MODS.push(G=>{
  const {S,P,$,esc,map,cam}=G,phone=matchMedia('(pointer:coarse)').matches,LIB='https://cdn.jsdelivr.net/npm/maplibre-gl@6.23.1/dist/',DEM='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
  const TW=46,TD=30,Y0=.55,W=1024,H=Math.round(W*TD/TW),EARTH=40075017,HOME={lng:-96.2,lat:38.6,z:3.6},Z=[3.3,9];
  const mercX=l=>(l+180)/360,mercY=a=>.5-Math.log(Math.tan(Math.PI/4+a*Math.PI/360))/TAU,lngOf=x=>x*360-180,latOf=y=>Math.atan(Math.exp((.5-y)*TAU))*360/Math.PI-90;
  const v={...HOME},grp=new THREE.Group();grp.position.set(MAP.x,7,MAP.z);S.add(grp);grp.visible=false;
  let cx,cy,K=1,vs=3e-4,base=0,real=1;// K is table meters for the whole width of the world; vs is table meters for one real meter of height
  const toX=mx=>(mx-cx)*K,toZ=my=>(my-cy)*K;

  /* Terrain. Mountains are always drawn about as tall as you are, so how much they're stretched depends on the zoom */
  const NX=phone?120:200,NZ=Math.round(NX*TD/TW),VX=NX+3,VZ=NZ+3,hgt=new Float32Array((NX+1)*(NZ+1)),geo=new THREE.BufferGeometry(),pos=new Float32Array(VX*VZ*3),uv=new Float32Array(VX*VZ*2),idx=[];
  // The outermost ring of points is the edge of the table, dropped straight down
  for(let j=0;j<VZ;j++)for(let i=0;i<VX;i++){const a=clamp((i-1)/NX),b=clamp((j-1)/NZ),n=j*VX+i;pos[n*3]=(a-.5)*TW;pos[n*3+2]=(b-.5)*TD;pos[n*3+1]=-.15;uv[n*2]=a;uv[n*2+1]=1-b;if(i<VX-1&&j<VZ-1)idx.push(n,n+VX,n+1,n+1,n+VX,n+VX+1)}
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);
  const land=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:'#ffffff'}));land.position.y=Y0;land.frustumCulled=false;grp.add(land);
  const tiles=new Map(),pad=document.createElement('canvas'),pc=pad.getContext('2d',{willReadFrequently:true});pad.width=pad.height=256;
  function tile(z,x,y){const n=2**z;if(y<0||y>=n)return null;x=(x%n+n)%n;const k=z+'/'+x+'/'+y,t=tiles.get(k);if(t)return t.d;const o={d:null};tiles.set(k,o);
    if(tiles.size>90)for(const old of tiles.keys()){tiles.delete(old);if(tiles.size<70)break}
    fetch(`${DEM}${k}.png`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).then(b=>{pc.drawImage(b,0,0);const p=pc.getImageData(0,0,256,256).data,d=new Float32Array(65536);for(let i=0;i<65536;i++)d[i]=Math.max(0,p[i*4]*256+p[i*4+1]+p[i*4+2]/256-32768);o.d=d;dirty=1}).catch(()=>setTimeout(()=>tiles.delete(k),20000));return null}
  function elev(mx,my,z){for(;z>=2;z-=1){const n=2**z,x=mx*n,y=my*n,d=tile(z,Math.floor(x),Math.floor(y));if(!d)continue;const u=(x-Math.floor(x))*256-.5,w=(y-Math.floor(y))*256-.5,i=clamp(Math.floor(u),0,254),j=clamp(Math.floor(w),0,254),a=clamp(u-i),b=clamp(w-j),q=j*256+i;return(d[q]*(1-a)+d[q+1]*a)*(1-b)+(d[q+256]*(1-a)+d[q+257]*a)*b}return 0}
  const lift=(x,z)=>{const a=clamp(x/TW+.5)*NX,b=clamp(z/TD+.5)*NZ,i=Math.min(NX-1,a|0),j=Math.min(NZ-1,b|0),s=a-i,t=b-j,q=j*(NX+1)+i;return(hgt[q]*(1-s)+hgt[q+1]*s)*(1-t)+(hgt[q+NX+1]*(1-s)+hgt[q+NX+2]*s)*t};

  /* Everything on the table follows from where the map is centered and how far it's zoomed */
  let dirty=1,ml=null,ready=0,failed=0,skin=null,wait=0;const follow=[];
  function layout(){dirty=0;v.z=clamp(v.z,Z[0],Z[1]);v.lng=clamp(v.lng,-168,-52);v.lat=clamp(v.lat,14,71);cx=mercX(v.lng);cy=mercY(v.lat);K=TW*512*2**v.z/W;real=EARTH*Math.cos(v.lat*Math.PI/180)/K;vs=Math.max(3e-4,1/real);
    const tz=clamp(Math.floor(v.z)+(phone?0:1),2,11);let lo=1e9;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const h=elev(cx+(i/NX-.5)*TW/K,cy+(j/NZ-.5)*TD/K,tz);hgt[j*(NX+1)+i]=h;if(h<lo)lo=h}
    base=lo*sst(4.5,6,v.z);for(let n=0;n<hgt.length;n++)hgt[n]=(hgt[n]-base)*vs;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)pos[((j+1)*VX+i+1)*3+1]=hgt[j*(NX+1)+i];
    {const w=$('wxs');if(w)w.textContent=Math.max(1,Math.round(vs*real))}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();for(const f of follow)f();if(ml)ml.jumpTo({center:[v.lng,v.lat],zoom:v.z})}
  function zoomAt(dz,x=0,z=0){const mx=cx+x/K,my=cy+z/K,old=v.z;v.z=clamp(v.z+dz,Z[0],Z[1]);const k=TW*512*2**v.z/W;if(v.z===old)return;v.lng=lngOf(mx-x/k);v.lat=latOf(my-z/k);dirty=1}
  let goal=null;const flyTo=(lng,lat,z)=>goal={lng,lat,z};

  const STYLE={version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{
      earth:{type:'raster',tiles:['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],tileSize:256,maxzoom:8},
      osm:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
    layers:[{id:'bg',type:'background',paint:{'background-color':'#10395a'}},{id:'earth',type:'raster',source:'earth',paint:{'raster-saturation':.2,'raster-contrast':.05,'raster-brightness-min':.2}},
      {id:'roads',type:'line',source:'osm','source-layer':'transportation',minzoom:6,filter:['==','class','motorway'],paint:{'line-color':'#ffd9a0','line-opacity':.6,'line-width':['interpolate',['linear'],['zoom'],6,.6,9,2]}},
      {id:'states',type:'line',source:'osm','source-layer':'boundary',filter:['all',['==','admin_level',4],['!=','maritime',1]],paint:{'line-color':'#ffffff','line-opacity':.55,'line-width':['interpolate',['linear'],['zoom'],3,.9,8,2]}},
      {id:'nations',type:'line',source:'osm','source-layer':'boundary',filter:['all',['==','admin_level',2],['!=','maritime',1]],paint:{'line-color':'#ffffff','line-opacity':.95,'line-width':['interpolate',['linear'],['zoom'],3,1.8,8,3]}},
      {id:'cities',type:'symbol',source:'osm','source-layer':'place',filter:['all',['==',['get','class'],'city'],['<=',['get','rank'],['step',['zoom'],4,4.5,6,6,9]]],layout:{'text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Bold'],'text-size':['interpolate',['linear'],['zoom'],3,13,8,20],'text-offset':[0,.9],'text-max-width':8},paint:{'text-color':'#fff','text-halo-color':'#0b2a3acc','text-halo-width':1.8}}]};
  async function start(){if(ml||failed)return;failed=1;try{
      const css=document.createElement('link');css.rel='stylesheet';css.href=LIB+'maplibre-gl.css';document.head.append(css);
      const L=await import(LIB+'maplibre-gl.mjs'),box=document.createElement('div');box.id='wxmap';box.setAttribute('aria-hidden','true');box.inert=true;box.style.cssText=`position:fixed;left:-${W*2}px;top:0;width:${W}px;height:${H}px;pointer-events:none;visibility:hidden`;document.body.append(box);
      ml=new L.Map({container:box,style:STYLE,center:[v.lng,v.lat],zoom:v.z,interactive:false,attributionControl:false,pixelRatio:phone?1.25:2,fadeDuration:0,renderWorldCopies:true,canvasContextAttributes:{preserveDrawingBuffer:true,antialias:false}});
      skin=new THREE.CanvasTexture(ml.getCanvas());skin.colorSpace=THREE.SRGBColorSpace;skin.anisotropy=8;skin.generateMipmaps=!phone;if(phone)skin.minFilter=THREE.LinearFilter;
      ml.on('render',()=>{skin.needsUpdate=true});ml.on('error',e=>{ml.oops=String(e.error&&e.error.message||e.error)});ml.once('load',()=>{land.material.map=skin;land.material.needsUpdate=true;ready=1;dirty=1});failed=0}
    catch{if(ml){try{ml.remove()}catch{}ml=null}wait=G.T+60;setTimeout(()=>failed=0,60000)}}

  /* Stations: the newest report from every airport, once every few minutes */
  const CITYS=new Set(Object.keys(CITY)),MAX=phone?170:420,rod=new THREE.InstancedMesh(cyl(.24,.24,1,10),lam('#ffffff'),MAX),dum=new THREE.Object3D(),col=new C();rod.count=0;rod.frustumCulled=false;grp.add(rod);
  let all=[],shownSt=[],stAt=0,stNext=0,names={},coldest=null,sel=null,layers={temp:1};
  const F=c=>Math.round(c*9/5+32),nameOf=s=>CITY[s.id]||names[s.id]&&names[s.id][0].replace(/\s*\b(Intl|Rgnl|Muni|Fld|Arpt)\b/g,'').trim()+(names[s.id][1]?', '+names[s.id][1]:'')||s.id;
  async function unzip(r){return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()}
  async function stations(){stNext=G.T+300;try{
      if(!names.KDEN)names=await(await fetch('stations.json')).json();
      const r=await fetch('/wx/stations');if(!r.ok)throw 0;const L=(await unzip(r)).split('\n'),hd=L[0].split(',').slice(1),at=k=>hd.indexOf(k),I={id:at('station_id'),tm:at('observation_time'),la:at('latitude'),lo:at('longitude'),t:at('temp_c'),d:at('dewpoint_c'),wd:at('wind_dir_degrees'),ws:at('wind_speed_kt'),g:at('wind_gust_kt'),vis:at('visibility_statute_mi'),wx:at('wx_string'),sk:at('sky_cover')};
      const seen=new Map();for(let i=1;i<L.length;i++){const m=L[i].replace(/^("[^"]*"|[^,]*),/,'').split(','),id=m[I.id];if(!names[id]||m[I.t]==='')continue;const at=Date.parse(m[I.tm]);if(Date.now()-at>9e6||seen.has(id)&&seen.get(id).at>=at)continue;const lon=+m[I.lo],lat=+m[I.la];
        const sky=[0,1,2,3].map(k=>m[I.sk+k*2]).filter(Boolean);if(!sky.length&&/ (CLR|SKC|CAVOK|NSC)\b/.test(L[i]))sky.push('CLR');seen.set(id,{id,lon,lat,mx:mercX(lon),my:mercY(lat),t:F(+m[I.t]),d:m[I.d]===''?null:F(+m[I.d]),wd:m[I.wd],ws:+m[I.ws]||0,g:+m[I.g]||0,vis:m[I.vis],wx:m[I.wx]||'',sky,at,p:CITYS.has(id)?-1:names[id][2]??9})}
      if(seen.size<200)throw 0;all=[...seen.values()].sort((a,b)=>a.p-b.p||a.id.localeCompare(b.id));stAt=Math.max(...all.map(s=>Math.min(s.at,Date.now())));coldest=all.filter(s=>CITYS.has(s.id)).sort((a,b)=>a.t-b.t)[0]||null;if(sel)sel=all.find(s=>s.id===sel.id)||null;dirty=1}catch{stNext=G.T+60}}
  const tall=t=>.35+clamp((t+10)/110)*2.7;
  follow.push(()=>{shownSt=[];if(layers.temp){const gap=1.75,cell=new Map(),key=(i,j)=>i+'/'+j;for(const s of all){const x=toX(s.mx),z=toZ(s.my);if(Math.abs(x)>TW/2-.4||Math.abs(z)>TD/2-.4)continue;const i=Math.floor(x/gap),j=Math.floor(z/gap);let ok=1;for(let a=-1;a<2&&ok;a++)for(let b=-1;b<2;b++){const o=cell.get(key(i+a,j+b));if(o&&Math.hypot(o.x-x,o.z-z)<gap){ok=0;break}}if(!ok)continue;s.x=x;s.z=z;cell.set(key(i,j),s);shownSt.push(s);if(shownSt.length>=MAX)break}}
    shownSt.forEach((s,i)=>{const h=tall(s.t),y=Y0+lift(s.x,s.z);s.top=y+h;dum.position.set(s.x,y+h/2-.05,s.z);dum.scale.set(1,h+.1,1);dum.updateMatrix();rod.setMatrixAt(i,dum.matrix);rod.setColorAt(i,col.copy(heat(s.t)))});rod.count=shownSt.length;rod.instanceMatrix.needsUpdate=true;if(rod.instanceColor)rod.instanceColor.needsUpdate=true});
  const SKY={CLR:'Clear',SKC:'Clear',CAVOK:'Clear',NSC:'Clear',FEW:'A few clouds',SCT:'Scattered clouds',BKN:'Mostly cloudy',OVC:'Overcast',OVX:'Hidden by fog or snow',VV:'Hidden by fog or snow'},WX=[[/TS/,'Thunderstorm'],[/FZRA|FZDZ/,'Freezing rain'],[/PL/,'Sleet'],[/BLSN/,'Blowing snow'],[/\+SN/,'Heavy snow'],[/SN|SG/,'Snow'],[/\+RA/,'Heavy rain'],[/RA/,'Rain'],[/DZ/,'Drizzle'],[/FG/,'Fog'],[/BR/,'Mist'],[/HZ/,'Haze'],[/FU/,'Smoke'],[/DU|SA|DS|SS/,'Dust']];
  const skyOf=s=>(WX.find(([r])=>r.test(s.wx))||[])[1]||SKY[['OVC','OVX','VV','BKN','SCT','FEW'].find(k=>s.sky.includes(k))||s.sky[0]]||'Not reported';
  const DIR=['north','northeast','east','southeast','south','southwest','west','northwest'],windOf=s=>!s.ws?'Calm':`${Math.round(s.ws*1.151)} mph${+s.wd?' from the '+DIR[Math.round(s.wd/45)%8]:''}${s.g?', gusts to '+Math.round(s.g*1.151):''}`;
  const clock=t=>new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(t);
  const live=()=>ready&&all.length>0;
  const winCold=s=>G.found('map',`${nameOf(s)}, at ${s.t}°F. That report came in at ${clock(s.at)}, and it was the coldest of the ${all.filter(x=>CITYS.has(x.id)).length} big cities on the map.`);

  /* What the rest of the game asks the map */
  const oldNear=map.near;map.floor=(x,z)=>ready?Math.max(0,lift(x-MAP.x,z-MAP.z)):0;
  map.near=(x,z)=>{if(!live())return oldNear(x,z);let b=null,d=1.7;for(const s of shownSt){const e=Math.hypot(x-MAP.x-s.x,z-MAP.z-s.z);if(e<d){d=e;b=s}}return b};
  let coldOnce=0;map.live=s=>{if(!live())return false;if(over&&sel){map.pin.visible=true;map.pin.position.set(sel.x,sel.top+.75,sel.z)}if(over||!s){G.show([['Live weather map','Reports as of '+clock(stAt)]]);if(!over||!sel)map.pin.visible=false;return true}
    map.pin.visible=true;map.pin.position.set(s.x,s.top+.75+Math.sin(G.T*4)*.12,s.z);G.show([['Station',nameOf(s)],['Temperature',s.t+'°F'],['Sky',skyOf(s)]]);if(s===coldest&&!over&&Math.hypot(P.x-MAP.x-s.x,P.z-MAP.z-s.z)<1.5){if(!coldOnce){coldOnce=1;winCold(s)}}else if(G.cardId!=='found')coldOnce=0;return true};

  /* Standing over the map: drag to move it, pinch or scroll to zoom, tap a column to read it */
  let over=0,spot=null;const pane=document.createElement('div');pane.id='over';pane.hidden=true;pane.tabIndex=0;pane.setAttribute('role','application');pane.setAttribute('aria-label','Weather map. Arrow keys move it, plus and minus zoom.');$('play').prepend(pane);
  const keys=document.createElement('div');keys.id='ozoom';keys.hidden=true;keys.innerHTML='<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button>';$('play').append(keys);
  // Walking on the map, the same controls stay on screen, so nobody has to find the card first
  const bar=document.createElement('div');bar.id='mapbar';bar.hidden=true;bar.innerHTML='<button>Move map</button><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button>';$('play').append(bar);
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b===bar.firstChild)return enter();goal=null;zoomAt(b===bar.lastChild?-.7:.7,clamp(P.x-MAP.x,-TW/2,TW/2),clamp(P.z-MAP.z,-TD/2,TD/2));$('view').focus({preventScroll:true})};
  const barShown=()=>{const c=$('card'),on=live()&&!over&&!G.tour&&!G.busy&&!G.camera&&!$('fly').hidden&&Math.abs(P.x-MAP.x)<TW/2+6&&Math.abs(P.z-MAP.z)<TD/2+6;document.body.classList.toggle('onmap',!!on);bar.hidden=!on||!c.hidden&&!c.classList.contains('folded')};
  const eye=new V();function look(c,l,dt){const a=innerWidth/innerHeight,t=Math.tan(c.fov*Math.PI/360),d=Math.max(TD*.62/t,TW*(a<1?.36:.56)/(t*a));eye.set(MAP.x,7+d*.93,MAP.z+d*.42);c.position.lerp(eye,spot.t<.05?1:1);l.set(MAP.x,7,MAP.z+(a<1?1:1.5));map.frame.visible=G.rail.g.visible=false}
  function enter(){if(!live())return;over=1;spot={x:P.x,z:P.z,t:0};G.busy=1;G.camera=look;pane.hidden=keys.hidden=false;document.body.classList.add('over');sel=null;panel();pane.focus({preventScroll:true})}
  function leave(){if(!over)return;over=0;G.busy=0;G.camera=null;pane.hidden=keys.hidden=true;document.body.classList.remove('over');map.frame.visible=G.rail.g.visible=true;P.x=spot.x;P.z=spot.z;G.near=null;G.card();G.jump()}
  function panel(){if(!over)return;const s=sel;G.card(s?`<h2>${esc(nameOf(s))}</h2><p><b>${s.t}°F</b>, ${esc(skyOf(s).toLowerCase())}. Wind: ${esc(windOf(s).replace(/^Calm/,'calm'))}.${s.d!=null?` Dew point ${s.d}°F.`:''}${s.vis?` Visibility ${esc(s.vis.replace('+',' or more'))} miles.`:''}</p><p><small>Station ${esc(s.id)}, reported at ${clock(s.at)}</small></p>`:`<h2>Live weather map</h2><p>${phone?'Drag to move, pinch to zoom, and tap a column to read it.':'Drag to move, scroll to zoom, and click a column to read it.'}</p>${credit()}`,'',[['Step back down',leave],s?['Zoom in here',()=>{flyTo(s.lon,s.lat,Math.min(Z[1],Math.max(v.z+1.6,6)))},1]:['Whole country',()=>{sel=null;flyTo(HOME.lng,HOME.lat,HOME.z)},1]]);G.cardId='shift'}
  const credit=()=>`<p><small>Heights are stretched <span id="wxs">${Math.max(1,Math.round(vs*real))} </span> times. Not for safety decisions: use <a href="https://www.weather.gov" target="_blank" rel="noopener">weather.gov</a>. Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, OpenMapTiles, OpenFreeMap. Land: NASA.</small></p>`;
  const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),flat=new THREE.Plane(new V(0,1,0),-7.6),hit=new V(),onTable=(x,y)=>{nd.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(nd,cam);return ray.ray.intersectPlane(flat,hit)?[hit.x-MAP.x,hit.z-MAP.z]:[0,0]};
  const pts=new Map();let moved=0;
  pane.onpointerdown=e=>{pane.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;goal=null};
  pane.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const all2=[...pts.values()],n=[e.clientX,e.clientY];moved+=Math.hypot(n[0]-p[0],n[1]-p[1]);if(pts.size===2){const o=all2.find(q=>q!==p),a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(n[0]-o[0],n[1]-o[1]),m=onTable((n[0]+o[0])/2,(n[1]+o[1])/2);if(a>10&&b>10)zoomAt(Math.log2(b/a),...m)}
    const A=onTable(...p),B=onTable(...n),k=pts.size===2?.5:1;if(moved>6||pts.size>1){v.lng=lngOf(mercX(v.lng)-(B[0]-A[0])*k/K);v.lat=latOf(mercY(v.lat)-(B[1]-A[1])*k/K);dirty=1}pts.set(e.pointerId,n)};
  pane.onpointerup=pane.onpointercancel=e=>{const had=pts.delete(e.pointerId);if(had&&e.type==='pointerup'&&!pts.size&&moved<=8)tap(e.clientX,e.clientY)};
  pane.addEventListener('wheel',e=>{e.preventDefault();goal=null;zoomAt(-e.deltaY*(e.deltaMode?.05:.0022),...onTable(e.clientX,e.clientY))},{passive:false});
  pane.onkeydown=e=>{const s=.12*TW/K,k=e.key;if(k==='Escape'){leave();e.stopPropagation();return}if(k==='ArrowLeft'||k==='ArrowRight')v.lng+=(k==='ArrowRight'?1:-1)*s*360;else if(k==='ArrowUp'||k==='ArrowDown')v.lat=latOf(mercY(v.lat)+(k==='ArrowDown'?1:-1)*s);else if(k==='+'||k==='=')zoomAt(.5);else if(k==='-')zoomAt(-.5);else return;goal=null;dirty=1;e.preventDefault();e.stopPropagation()};
  keys.onclick=e=>{const b=e.target.closest('button');if(b){goal=null;zoomAt(b===keys.firstChild?.7:-.7)}};
  function tap(x,y){let b=null,d=phone?34:24;const q=new V();for(const s of shownSt)for(const f of [0,.5,1]){q.set(MAP.x+s.x,7+Y0+lift(s.x,s.z)+tall(s.t)*f,MAP.z+s.z).project(cam);const e=Math.hypot((q.x+1)/2*innerWidth-x,(1-q.y)/2*innerHeight-y);if(e<d){d=e;b=s}}sel=b;panel();if(b&&b===coldest&&!G.got().has('map')){leave();winCold(b)}}

  G.LOG.find(l=>l.id==='map').t='Find the coldest city in the country right now';
  const saved=G.SPOT.map;G.SPOT.map={get p(){return live()?'This is the country right now. Taller, redder columns are warmer. Can you find the coldest city, or zoom in on your own?':saved.p.replace('Step onto','Live reports are still loading, or out of reach. For now, step onto')},html:()=>live()?credit():'',a:()=>live()?[['Stand over the map',enter,1],['Zoom in here',()=>{const x=clamp(P.x-MAP.x,-TW/2,TW/2),z=clamp(P.z-MAP.z,-TD/2,TD/2);flyTo(lngOf(cx+x/K),latOf(cy+z/K),Math.min(Z[1],v.z+1.5))},1],...Math.abs(v.z-HOME.z)>.3?[['Whole country',()=>{flyTo(HOME.lng,HOME.lat,HOME.z);G.cardId=''},1]]:[]]:[]};
  G.wxm={v,enter,leave,flyTo,zoomAt,tap,get all(){return all},get shown(){return shownSt},get coldest(){return coldest},get ready(){return ready},get ml(){return ml},get over(){return over},lift,live,get vs(){return vs},get base(){return base},get real(){return real}};

  let was=0;return{stop:leave,tick(dt,T){barShown();const c=G.tour?cam.position:P,d=Math.hypot(c.x-MAP.x,c.z-MAP.z);if(d<110){if(!ml&&!failed&&T>wait)start();if(T>stNext)stations()}
      if(over){spot.t+=dt;P.x=spot.x;P.z=spot.z;P.v=0;if(G.mode!=='walk'||G.tour)leave()}
      if(goal){const k=1-Math.exp(-dt*3.2),a=mercX(v.lng),b=mercY(v.lat);v.z+=(goal.z-v.z)*k;v.lng=lngOf(a+(mercX(goal.lng)-a)*k);v.lat=latOf(b+(mercY(goal.lat)-b)*k);dirty=1;if(Math.abs(goal.z-v.z)<.004&&Math.abs(goal.lng-v.lng)*K/360<.02&&Math.abs(goal.lat-v.lat)*K/360<.02){goal=null;if(!over&&(G.cardId==='map'))G.cardId=''}}
      const on=live();if(on!==was){was=on;grp.visible=on;map.old.visible=!on;if(G.cardId==='map')G.cardId=''}if(dirty&&(ml||d<110)&&(on||ready||all.length)&&d<400)layout()}};
});
