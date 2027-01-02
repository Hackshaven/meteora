// Crawford Hall: a building you walk into. HOUSE says where its floors and walls are, and game.js asks it before anyone moves.
// Places inside are given as [east, south] in meters from the building's northwest corner.
const HOUSE=(()=>{
  const X=56,Z=40,Y=7,W=34,GROUND=.15,DECK=5.2,ROOF=11,TOP=10.4,RISE=(DECK-GROUND)/10;
  // Floors: west, east, north, south, top, thickness. The stairs are the one that slopes
  const slabs=[[0,W,0,W,GROUND,.3],[29.5,33.7,2.5,21.5,.75,.6],[0,16,0,5,DECK,.4],[11.5,16,5,29,DECK,.4],[0,16,29,W,DECK,.4],[0,1.5,5,8,DECK,.4],[16,W,24,W,DECK,.4],[-.6,W+.6,-.6,W+.6,ROOF,.6]],STAIR=[1.5,11.5,5,8];
  const step=u=>GROUND+(STAIR[1]-u)*RISE;
  // Walls: west, east, north, south, bottom, top, kind. Kind 0 also stops the camera, and so does 1, glass, once you're inside. 2 is rails and furniture
  const walls=[],wall=(...w)=>walls.push(w),t=.15;
  wall(-t,t,0,14,0,TOP,1);wall(-t,t,20,W,0,TOP,1);wall(-t,t,12,22,4.2,TOP,0);
  wall(0,W,-t,t,0,TOP,0);wall(0,W,W-t,W+t,0,TOP,0);wall(W-t,W+t,0,W,0,TOP,0);
  for(const [a,b,c,d] of [[0,10,0,TOP],[10,14,3.6,TOP],[14,28,0,TOP],[28,32,3.4,DECK],[28,32,8.6,TOP],[32,W,0,TOP]])wall(16-t,16+t,a,b,c,d,0);
  wall(16,W,24-t,24+t,0,6.2,0);wall(16,W,24-t,24+t,6.2,9.4,1);wall(16,W,24-t,24+t,9.4,TOP,0);
  const RAILS=[[1.5,11.5,5,5],[11.5,11.5,5,29],[0,11.5,29,29],[0,1.5,8,8]];for(const [a,b,c,d] of RAILS)wall(a-.08,b+.08,c-.08,d+.08,DECK,DECK+1.05,2);
  for(let u=1.5;u<11.5;u++)for(const v of [5,8])wall(u,u+1,v-.08,v+.08,0,step(u)+1.05,2);
  wall(1.42,1.58,5,8,0,DECK-.4,2);
  const ROWS=[19.4,21.2,23,24.8,26.6],COLS=[3.2,4.65,6.1,7.55,9,15,16.45,17.9,19.35,20.8],seats=ROWS.flatMap(u=>COLS.map(v=>({x:X+u,z:Z+v,y:Y+GROUND})));
  for(const u of ROWS)for(const [a,b] of [[2.5,9.7],[14.3,21.5]])wall(u-.35,u+.35,a,b,0,1.1,3);
  const DESK=[8.5,21],PILLARS=[[11.5,8.6],[11.5,16],[11.5,23.5],[11.5,29],[4,29]],CHEST=[3,31.5],PODIUM=[30.6,5];
  wall(DESK[0]-1,DESK[0]+1,DESK[1]-1.6,DESK[1]+1.6,0,1.3,2);for(const [u,v] of PILLARS)wall(u-.2,u+.2,v-.2,v+.2,0,DECK,2);wall(CHEST[0]-.9,CHEST[0]+.9,CHEST[1]-.7,CHEST[1]+.7,0,1.2,2);wall(PODIUM[0]-.4,PODIUM[0]+.4,PODIUM[1]-.5,PODIUM[1]+.5,.7,2,2);
  wall(28.8,30.1,25.9,32.1,0,1.13,2);wall(20,31,24.7,25.7,DECK,DECK+1.1,2);
  const over=(x,z,m=0)=>x>X-m&&x<X+W+m&&z>Z-m&&z<Z+W+m,on=(s,u,v)=>u>=s[0]&&u<=s[1]&&v>=s[2]&&v<=s[3];
  // The floor you'd stand on at height y, or null where the building has none
  function floor(x,z,y){if(!over(x,z,.6))return null;const u=x-X,v=z-Z,h=y-Y+1.1;let b=null;for(const s of slabs)if(on(s,u,v)&&s[4]<=h&&(b===null||s[4]>b))b=s[4];if(on(STAIR,u,v)){const s=step(u);if(s<=h&&(b===null||s>b))b=s}return b===null?over(x,z)?Y+GROUND:null:Y+b}
  // The lowest thing overhead
  function ceil(x,z,y){let b=1e9;if(over(x,z,.6)){const u=x-X,v=z-Z,h=y-Y+1.1;for(const s of slabs)if(on(s,u,v)&&s[4]>h)b=Math.min(b,s[4]-s[5])}return Y+b}
  function hit(x,z,y,pad=.4){if(!over(x,z,.6))return false;const u=x-X,v=z-Z,h=y-Y;return walls.some(w=>{const m=w[6]===3?.1:pad;return u>w[0]-m&&u<w[1]+m&&v>w[2]-m&&v<w[3]+m&&h+.35<w[5]&&h+1.9>w[4]})}
  // Going up or down can end inside a wall or on the furniture. This steps you to the nearest clear spot
  function free(p){if(!hit(p.x,p.z,p.y))return;for(let r=.1;r<3;r+=.1)for(let i=0;i<16;i++){const a=i*TAU/16,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!hit(x,z,p.y)&&floor(x,z,p.y)!==null){p.x=x;p.z=z;return}}}
  // Whether a straight line on the ground floor runs into a wall. The walking directions ask
  function cut(ax,az,bx,bz){if(!over(ax,az,4)&&!over(bx,bz,4))return false;for(let i=0;i<=8;i++)if(hit(mix(ax,bx,i/8),mix(az,bz,i/8),Y+GROUND,.8))return true;return false}
  const door={open:0},shut=(x,y,z,k)=>{const u=x-X,v=z-Z,h=y-Y,m=.3;return door.open<.6&&Math.abs(u-16)<m&&v>10&&v<14&&h<3.8||walls.some(w=>w[6]<k&&u>w[0]-m&&u<w[1]+m&&v>w[2]-m&&v<w[3]+m&&h>w[4]-m&&h<w[5]+m)||slabs.some(s=>u>s[0]-m&&u<s[1]+m&&v>s[2]-m&&v<s[3]+m&&h>s[4]-s[5]-m&&h<s[4]+m)};
  // Pulls the camera in until nothing stands between it and the person it follows
  function cam(f,w){if(!over(f.x,f.z,12)&&!over(w.x,w.z,1))return;const d=Math.hypot(w.x-f.x,w.y-f.y,w.z-f.z),n=Math.ceil(d/.2),in_=over(f.x,f.z)?2:1;for(let i=1;i<=n;i++){const k=i/n;if(shut(mix(f.x,w.x,k),mix(f.y,w.y,k),mix(f.z,w.z,k),in_)){const q=(i-1)/n;w.set(mix(f.x,w.x,q),mix(f.y,w.y,q),mix(f.z,w.z,q));return}}}
  // 0 outside, 1 in the building, 2 in the auditorium
  const part=(x,z,y)=>!over(x,z)||y>Y+TOP?0:x>X+16.2&&z<Z+24?2:1;
  // From the second floor, the way back down to the ground
  const down=(x,z,y)=>{if(!over(x,z)||y<Y+DECK-1||y>Y+TOP)return null;const booth=x>X+16,v=booth?Z+30:z;return[[x,z],...(booth?[[X+18,v],[X+14,v]]:[]),...(v>Z+8?[[X+13.7,v],[X+13.7,Z+2.5]]:[]),[X+.8,Z+2.5],[X+.8,Z+6.5],[X+13,Z+6.5],[X+13.8,Z+10]]};
  return{X,Z,Y,W,GROUND,DECK,ROOF,TOP,STAIR,RAILS,ROWS,COLS,DESK,PILLARS,CHEST,PODIUM,step,seats,over,floor,ceil,hit,free,cut,door,cam,part,down,slabs,walls};
})();

// NOAA's history in 13 dates. The gallery and the auditorium's screen both draw these. Each was checked against the page in src, and also where there's a second.
// The last page backs up its numbers but doesn't give the year.
// to: the activity on the island where that work goes on, or tale: a data story
const PAST=[
 {y:1807,n:'A survey of the coast',t:'President Jefferson signs an act to survey the coasts of the United States. The office it creates is now part of NOAA.',src:['https://nauticalcharts.noaa.gov/about/history-of-coast-survey.html','NOAA Office of Coast Survey'],to:'harbor'},
 {y:1835,n:'The first chart',t:'Bridgeport Harbor, Connecticut, is the earliest chart by the Survey that anyone has a record of. Sounding had begun only the year before.',src:['https://nauticalcharts.noaa.gov/about/history-of-coast-survey.html','NOAA Office of Coast Survey'],to:'rov'},
 {y:1854,n:'A gauge that never stopped',t:'A tide gauge starts recording at San Francisco. It begins the longest continuous tide record in the Western Hemisphere.',src:['https://www.history.noaa.gov/legacy/time1800.html','NOAA History'],tale:'battery'},
 {y:1870,n:'Weather by telegraph',t:'President Grant signs the resolution that creates a national weather service, inside the Army Signal Service.',src:['https://www.weather.gov/timeline','National Weather Service'],to:'map'},
 {y:1871,n:'Looking after the fish',t:'The U.S. Commission of Fish and Fisheries is the first federal agency for conserving a natural resource. In 1882 it launches the research ship Albatross.',src:['https://www.fisheries.noaa.gov/about-us/our-history','NOAA Fisheries'],also:['https://www.history.noaa.gov/legacy/time1800.html','NOAA History, for the Albatross'],to:'harbor'},
 {y:1894,n:'Five kites and a thermometer',t:'William Eddy sends a recording thermometer up on five kites, and takes the first temperature readings aloft.',src:['https://www.weather.gov/timeline','National Weather Service'],to:'balloon'},
 {y:1900,n:'Galveston',t:'A hurricane kills more than 6,000 people in Galveston, Texas. The Weather Bureau saw the storm coming four days ahead, but not the high water.',src:['https://www.weather.gov/timeline','National Weather Service'],to:'fcst'},
 {y:1948,n:'Watching for tsunamis',t:'The Coast and Geodetic Survey sets up the Pacific Tsunami Warning System in Honolulu.',src:['https://www.history.noaa.gov/legacy/time1900_1.html','NOAA History'],to:'wave'},
 {y:1955,n:'Stripes on the sea floor',t:'The survey ship Pioneer tows a magnetometer off the West Coast and finds magnetic stripes. They become a key to plate tectonics.',src:['https://www.history.noaa.gov/legacy/time1900_1.html','NOAA History'],to:'vent'},
 {y:1960,n:'The first weather satellite',t:'TIROS I launches on April 1. For the first time, forecasters can see the weather from above.',src:['https://www.weather.gov/timeline','National Weather Service'],to:'sat'},
 {y:1970,n:'NOAA begins',t:'On October 3 the coast survey, the weather service and the fisheries agency become parts of one new agency.',src:['https://www.noaa.gov/noaa-legal-history','NOAA Legal History']},
 {y:1975,n:'A busy year',t:'GOES-1 goes into orbit, the wreck of the USS Monitor becomes the first national marine sanctuary, and NOAA buys its first P-3.',src:['https://www.noaa.gov/noaa-timeline-1970s','NOAA timeline: 1970s'],to:'flight'},
 {y:2006,n:'An island of its own',t:'NOAA builds Meteora in Second Life. Of the first few thousand visitors, 35 percent had never heard of NOAA. This island is inspired by that one.',src:['https://www.govtech.com/archive/NOAA-Lab-Opens-3-D-Earth-Site.html','Government Technology']}];

function makeHall(scene){
  const H=HOUSE,{W,TOP,DECK,GROUND,ROOF}=H,g=new THREE.Group();g.position.set(H.X,H.Y,H.Z);scene.add(g);
  const tan='#d9c08c',cream='#efe6d2',wood='#9a6b43',dark='#23404d',gray='#8c8478',white='#f6f3ea',steel='#40606b';
  const b=(u0,u1,y0,y1,v0,v1,c,p=g)=>mesh(box(u1-u0,y1-y0,v1-v0),c,(u0+u1)/2,(y0+y1)/2,(v0+v1)/2,p);
  // Shell, floors and roof
  b(-.6,W+.6,-3,.02,-.6,W+.6,gray);b(0,16,.02,GROUND,0,W,'#d8cdb8');b(16,W,.02,GROUND,0,24,'#31505c');b(16,W,.02,GROUND,24,W,'#b9a98c');
  for(const s of H.slabs.slice(1))b(s[0],s[1],s[4]-s[5],s[4],s[2],s[3],s[4]===.75?wood:s[4]===ROOF?gray:'#cbbd9f');
  for(const w of H.walls)if(!w[6])b(w[0],w[1],w[4],w[5],w[2],w[3],w[0]>15&&w[0]<17&&w[1]<17||w[2]>23&&w[2]<25?cream:tan);
  const glass=new THREE.MeshLambertMaterial({color:'#a9d6e0',transparent:true,opacity:.2,depthWrite:false});for(const w of H.walls)if(w[6]===1){const m=b(w[0]+.1,w[1]-.1,w[4],w[5],w[2]+.1,w[3]-.1,glass);m.castShadow=false;m.renderOrder=2.6}// after the clouds (2.5), so the ones outside show its tint
  for(const v of [.2,3.5,7,10.5,13.8,20.2,23.5,27,30.5,33.8])b(-.22,.22,0,TOP,v-.13,v+.13,white);for(const y of [3.5,7])for(const [v0,v1] of [[0,12],[22,W]])b(-.12,.12,y-.08,y+.08,v0,v1,white);b(-1.8,.2,4.05,4.25,13,21,gray);
  // Stairs, rails and pillars
  for(let i=0;i<20;i++){const u=11.5-i*.5,y=H.step(u-.5);b(u-.5,u,0,y,5.08,7.92,i%2?'#c9bb9d':'#d5c8ab')}
  for(const v of [5,8]){const m=b(-5.7,5.7,-.05,.05,-.05,.05,wood);m.position.set(6.5,(GROUND+DECK)/2+1.05,v);m.rotation.z=-Math.atan2(DECK-GROUND,10);for(let u=2;u<11.5;u+=1)b(u-.03,u+.03,H.step(u),H.step(u)+1.05,v-.03,v+.03,steel)}
  for(const [a,c,d,e] of H.RAILS){b(a-.06,c+.06,DECK+1,DECK+1.1,d-.06,e+.06,wood);const n=Math.max(1,Math.round(Math.hypot(c-a,e-d)));for(let i=0;i<=n;i++){const u=mix(a,c,i/n),v=mix(d,e,i/n);b(u-.03,u+.03,DECK,DECK+1,v-.03,v+.03,steel)}}
  for(const [u,v] of H.PILLARS)mesh(cyl(.2,.2,DECK-.4,14),white,u,(DECK-.4)/2,v,g);
  // The welcome desk
  {const [u,v]=H.DESK;b(u-.8,u+.8,GROUND,1.1,v-1.4,v+1.4,dark);b(u-1,u+1,1.1,1.2,v-1.6,v+1.6,wood)}
  // Five kites like Eddy's, and a drum-shaped satellite, over the lobby
  for(let i=0;i<5;i++){const k=new THREE.Group();k.position.set(4.6+(i%2)*2.6,6.2+i*.72,10.6+i*3.5);k.rotation.set(.5,.5+i*.35,.15,'YXZ');g.add(k);const s=new THREE.Shape([[0,1.1],[.95,.35],[0,-1.2],[-.95,.35]].map(p=>new THREE.Vector2(...p))),e=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});mesh(e,['#d9532c','#f2b632','#12a594','#e9e2d0','#2b7de0'][i],0,0,0,k);const c=mesh(box(1.9,.05,.05),wood,0,.35,.05,k);c.castShadow=false;mesh(box(.05,2.3,.05),wood,0,-.05,.05,k)}
  {const s=new THREE.Group();s.position.set(8.6,8.2,25);s.rotation.z=.25;g.add(s);mesh(cyl(1,1,.95,18),'#c3ccd0',0,0,0,s);for(let i=0;i<18;i++){const a=i/18*TAU,p=mesh(box(.29,.8,.04),i%3?'#1c3557':'#2a4a78',Math.sin(a)*1.01,0,Math.cos(a)*1.01,s);p.rotation.y=a}for(let i=0;i<4;i++){const a=i/4*TAU+.4,r=mesh(cyl(.02,.02,1.2,5),steel,Math.sin(a)*1.1,-.9,Math.cos(a)*1.1,s);r.rotation.set(-Math.cos(a)*.5,0,Math.sin(a)*.5)}mesh(cyl(.01,.01,2,4),steel,0,1.4,0,s)}
  // The auditorium: dark walls, a stage, and 50 seats
  b(16.16,16.26,GROUND,TOP,.15,10,dark);b(16.16,16.26,GROUND,TOP,14,23.85,dark);b(16.16,16.26,3.6,TOP,10,14,dark);b(16.2,33.8,GROUND,TOP,.16,.26,dark);b(16.2,33.8,GROUND,6.2,23.74,23.84,dark);b(16.2,33.8,9.4,TOP,23.74,23.84,dark);b(33.74,33.84,GROUND,TOP,.2,23.8,dark);b(16.2,33.8,TOP-.12,TOP-.02,.2,23.8,'#1a2f39');
  for(let i=0;i<6;i++){const u=18+i*2.8;for(const v of [.32,23.68])b(u-.5,u+.5,2.2,2.5,v-.06,v+.06,new THREE.MeshBasicMaterial({color:'#ffd9a0'}))}
  {const back=box(.1,.62,.8),pan=box(.6,.12,.8),leg=box(.1,.42,.6),R='#a63a34';for(const s of H.seats){const u=s.x-H.X,v=s.z-H.Z;const q=mesh(back,R,u-.3,.95,v,g);q.rotation.z=.14;mesh(pan,R,u,.62,v,g);mesh(leg,'#1c2a30',u,.36,v,g)}}
  {const [u,v]=H.PODIUM;b(u-.25,u+.25,.75,1.85,v-.4,v+.4,wood);b(u-.35,u+.35,1.85,1.92,v-.5,v+.5,dark)}b(33.5,33.72,1.9,TOP-.4,4.4,19.6,'#0c161b');
  // Forecast center and broadcast booth
  b(29,30,GROUND,1.05,26,32,dark);b(28.8,30.1,1.05,1.13,25.9,32.1,wood);b(33.6,33.8,1.1,4.6,25.6,32.4,'#0b3a4a');
  b(20,31,DECK,DECK+.95,24.7,25.7,dark);for(let i=0;i<4;i++)b(21+i*2.6,22.8+i*2.6,DECK+1,DECK+1.12,24.9,25.5,'#6d8894');
  // Ceiling lights
  for(const [u,v,y] of [[4,17,TOP],[8,4,TOP],[8,28,TOP],[13.7,17,TOP],[13.7,17,DECK-.4],[8,2.5,DECK-.4],[8,31.5,DECK-.4],[25,29,DECK-.4],[25,29,TOP]])b(u-1.6,u+1.6,y-.1,y-.02,v-.2,v+.2,new THREE.MeshBasicMaterial({color:'#fff3d6'})).castShadow=false;
  // Indoor light, so the rooms don't go dark with the sky
  fuse(g);g.traverse(o=>{const m=o.material;if(m&&m.isMeshLambertMaterial&&!m.transparent){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  totalEmissiveRadiance+=diffuseColor.rgb*.24;')};m.customProgramCacheKey=()=>'hall'}});return g;
}

MODS.push(G=>{
  const {S,P,$}=G,H=HOUSE,g=makeHall(S);g.userData.stay=1;const at=(u,v)=>Math.hypot(P.x-H.X-u,P.z-H.Z-v),FONT='Overpass,system-ui,sans-serif';
  const low=()=>P.y<H.Y+3,tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},flat=(w,h,m,u,y,v,r)=>{const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:m}),u,y,v,g);o.rotation.y=r;o.castShadow=o.receiveShadow=false;return o},canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const lines=(k,t,w)=>{const o=[];let l='';for(const q of t.split(' ')){if(l&&k.measureText(l+' '+q).width>w){o.push(l);l=q}else l=l?l+' '+q:q}return[...o,l]};

  /* Slides. One is drawn to fit any box, so the same one works on the big screen, the gallery wall and a phone */
  const N=PAST.length+2,EACH=12,now=()=>Math.floor(G.W/EACH)%N;
  function slide(k,i,w,h){const tall=h>w,s=tall?Math.min(w/620,h/1150):h/720,m=54*s,p=PAST[i-1];k.fillStyle=i%2?'#0b3a4a':'#10485a';k.fillRect(0,0,w,h);k.fillStyle='#ffd34d';k.fillRect(0,0,w,12*s);k.textBaseline='alphabetic';k.textAlign='left';
    const [a,b,c,d]=p?[p.y,p.n,p.t,p.src[1]]:i?['Come and look','The gallery is upstairs','Every one of these dates has a panel on the second floor, and most of them point to a place on the island where that work goes on today.','']:['1807 to 2006','A short history of NOAA','Three old agencies, one for the coast, one for the weather and one for the fish, became one in 1970.',''];
    let y=(tall?h*.16:0)+150*s;const put=(t,size,weight,color,gap)=>{k.font=`${weight} ${size*s}px ${FONT}`;k.fillStyle=color;for(const l of lines(k,String(t),w-2*m)){k.fillText(l,m,y);y+=size*s*1.18}y+=gap*s};put(a,p?128:84,800,'#ffd34d',-34);y+=20*s;put(b,64,800,'#fff',14);put(c,44,600,'#d7e8ec',0);
    if(d){k.font=`600 ${26*s}px ${FONT}`;k.fillStyle='#8fb6c1';k.fillText('Source: '+d,m,h-34*s)}return h-y-(d?20*s:-30*s)}
  const sc=canvas(1280,720),sk=sc.getContext('2d'),st=tex(sc);let shown=-1,on={live:null,next:null};flat(14,7.875,st,33.46,5.95,12,-Math.PI/2);

  // While a talk is on, the screen behind its picture is plain, with the title on it until the picture arrives
  function card(k,w,h,t){k.fillStyle='#061a21';k.fillRect(0,0,w,h);if(!t)return;k.textAlign='left';k.textBaseline='alphabetic';k.fillStyle='#ffd34d';k.font='800 40px '+FONT;k.fillText('On now',90,200);k.fillStyle='#fff';k.font='800 84px '+FONT;lines(k,t,w-180).slice(0,4).forEach((l,i)=>k.fillText(l,90,310+i*98))}

  /* The gallery: every panel is a piece of one picture, drawn in one go */
  const PW=3.5,PH=1.97,SPOTS=PAST.map((_,i)=>i<4?[1.9+i*3.7,.3,0]:i<9?[15.7,3.6+(i-4)*5.2,-Math.PI/2]:[13.9-(i-9)*3.7,33.7,Math.PI]),ac=canvas(2048,1152),at2=tex(ac);
  const panels=()=>{const k=ac.getContext('2d');PAST.forEach((_,i)=>{k.save();k.translate(i%4*512,(i/4|0)*288);k.beginPath();k.rect(0,0,512,288);k.clip();slide(k,i+1,512,288);k.restore()});at2.needsUpdate=true};
  {const pos=[],uv=[],ix=[];SPOTS.forEach(([u,v,r],i)=>{const c=Math.cos(r),s=Math.sin(r),n=i*4;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(u+c*a*PW/2,H.DECK+2.2+b*PH/2,v-s*a*PW/2);uv.push((i%4+(a+1)/2)/4,1-((i/4|0)+(1-b)/2)/4)}ix.push(n,n+1,n+2,n,n+2,n+3);const f=mesh(box(PW+.16,PH+.16,.08),'#9a6b43',u-s*.06,H.DECK+2.2,v-c*.06,g);f.rotation.y=r});
   const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);g.add(new THREE.Mesh(q,new THREE.MeshBasicMaterial({map:at2})))}

  /* Signs: the name out front, the plaque, and what's on */
  const sign=(w,h,draw)=>{const c=canvas(w,h),k=c.getContext('2d'),t=tex(c);const go=()=>{k.clearRect(0,0,w,h);k.textAlign='center';k.textBaseline='middle';draw(k);t.needsUpdate=true};go();return{t,go}};
  const name=sign(1024,112,k=>{k.fillStyle='#0b3a4a';k.fillRect(0,0,1024,112);k.fillStyle='#fff';k.font='800 74px '+FONT;k.fillText('CRAWFORD HALL',512,60)});mesh(box(.15,1.25,10.2),'#0b3a4a',-.4,H.ROOF+.62,17,g);flat(10,1.1,name.t,-.49,H.ROOF+.62,17,-Math.PI/2);
  const plaque=sign(768,480,k=>{k.fillStyle='#7a5a2c';k.fillRect(0,0,768,480);k.strokeStyle='#e8c986';k.lineWidth=8;k.strokeRect(18,18,732,444);k.fillStyle='#ffe9b8';k.font='800 58px '+FONT;k.fillText('William H. Crawford',384,120);k.font='600 38px '+FONT;['Secretary of the Treasury, 1816 to 1825','The Treasury ran the Survey','of the Coast until 1818'].forEach((l,i)=>k.fillText(l,384,220+i*64))});flat(3.2,2,plaque.t,15.82,2.5,20,-Math.PI/2);
  const desk=sign(768,300,k=>{k.fillStyle='#fff4dc';k.fillRect(0,0,768,300);k.fillStyle='#0b3a4a';k.font='800 62px '+FONT;k.fillText("What's on",384,64);const o=on.live||on.next;if(o){k.font='800 40px '+FONT;const l=lines(k,o.title,700);k.fillText(l.length>1?l[0]+'…':l[0],384,140,700);k.font='600 38px '+FONT;k.fillText(on.live?'On now, straight ahead':G.talk.time(o.at),384,192);k.fillText('NOAA history: up the stairs',384,252);return}k.font='600 40px '+FONT;k.fillText('Auditorium: straight ahead',384,144);k.fillText('NOAA history: up the stairs',384,198);k.fillText('Forecast center: to the right',384,252)});{const m=flat(2.8,1.1,desk.t,H.DESK[0]-1.02,1.95,H.DESK[1],-Math.PI/2);mesh(box(.06,1.2,2.9),'#9a6b43',H.DESK[0]-.97,1.95,H.DESK[1],g)}
  const paint=()=>{panels();name.go();plaque.go();desk.go();shown=-1};paint();document.fonts&&document.fonts.load('800 40px Overpass').then(paint).catch(()=>{});

  /* The auditorium doors open for anyone who comes near. While they're shut, nothing outside has to be drawn */
  const leaf=[-1,1].map(s=>{const d=mesh(box(.12,3.45,2),'#9a6b43',16,1.88,12+s,g);mesh(box(.2,.5,.08),'#f2b632',0,-.2,-s*.8,d);return d});let open=0,inside=0;
  const seal=v=>{if(v===inside)return;inside=v;G.alone(v?g:null)};

  /* Sitting down */
  const free=()=>{const t=G.mates().all.filter(o=>o.pose===8);return H.seats.filter(s=>!t.some(o=>Math.hypot(o.x-s.x,o.z-s.z)<.6))},near=(x,z)=>free().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0],yours=()=>near(P.x,P.z),best=()=>near(H.X+23,H.Z+12);
  function sit(s=yours()){if(G.talk.on||!G.hosting())G.talk.hear1();/* before a talk too, so it can be heard when it starts */if(!s)return G.say('Every seat is taken. There is standing room at the back',4);P.sit=s;P.x=s.x;P.z=s.z;P.y=s.y;P.h=Math.PI/2;P.v=0;P.fly=P.air=0;{const a=H.X+33.46-s.x,b=H.Z+12-s.z;G.yaw=Math.atan2(-a,-b);G.pitch=-Math.atan2(3.7,Math.hypot(a,b)+1.5)}G.jump();G.near=null;G.card()}
  function stand(){if(!P.sit)return;P.x=P.sit.x-.9;P.sit=null;G.near=null;G.card()}
  G.hall={sit,stand,free,at,slide,g,get over(){return over},news(n){on=n;desk.go();shown=-1},get inside(){return inside},get open(){return open},big};

  /* A slide that fills your own screen */
  const over=document.createElement('div');over.id='big';over.hidden=true;over.setAttribute('role','dialog');over.setAttribute('aria-label','The auditorium screen');over.innerHTML='<canvas role="img"></canvas><button class="x" aria-label="Close">×</button>';$('play').append(over);const bc=over.firstChild;let bigs='';
  function big(on=1){over.hidden=!on;for(const c of $('play').children)if(c!==over)c.inert=!!on;bigs='';if(on)over.lastChild.focus({preventScroll:true});else $('view').focus({preventScroll:true})}
  over.lastChild.onclick=()=>big(0);// While it's up, no key reaches the island behind it
  addEventListener('keydown',e=>{if(over.hidden)return;e.stopImmediatePropagation();if(e.key==='Escape')big(0)},true);
  function fill(){const r=Math.min(devicePixelRatio,2),w=innerWidth*r|0,h=innerHeight*r|0,i=now(),key=[w,h,i].join();if(key===bigs)return;bigs=key;const land=w>h,cw=land?Math.min(w,h*16/9)|0:w,ch=land?cw*9/16|0:h;bc.width=cw;bc.height=ch;bc.style.width=cw/r+'px';bc.style.height=ch/r+'px';slide(bc.getContext('2d'),i,cw,ch);const p=PAST[i-1];bc.setAttribute('aria-label',p?`${p.y}. ${p.n}. ${p.t}`:i?'The gallery is upstairs. Every one of these dates has a panel on the second floor.':'A short history of NOAA, 1807 to 2006')}

  /* Cards */
  Object.assign(G.SPOT,{
    hall:{n:'Crawford Hall',p:'Welcome in. The auditorium is through the doors ahead, the forecast center is to the right, and the stairs on the left go up to the history of NOAA. The hall on the 2006 island had talks streaming in and out.',a:()=>[['Take a seat',()=>G.fade(()=>{stand();sit(best())})]]},
    plaque:{n:'William H. Crawford',p:'He was Secretary of the Treasury from 1816 to 1825. The Treasury ran the Survey of the Coast until 1818, when a new law stopped the work. That survey is now part of NOAA. Its first superintendent, Ferdinand Hassler, wrote that Crawford "immediately began by refusing any funds," so Hassler started the work with his own money.',html:()=>'<p><a href="https://www.usni.org/magazines/proceedings/1935/may/beginning-coast-survey" target="_blank" rel="noopener">The beginning of the Coast Survey</a></p>',a:()=>[]},
    seat:{n:'Auditorium',get p(){return G.talk.text()?G.talk.text()+(P.sit?'':' There are 50 seats.'):P.sit?'No talk is on right now, so the screen is showing NOAA\'s history in 13 dates. Walk to stand up.':'There are 50 seats. No talk is on right now, so the screen is showing NOAA\'s history in 13 dates.'},a:()=>P.sit?[...G.talk.acts(),['Fill my screen',()=>big(),1],['Stand up',stand]]:[['Take a seat',()=>sit()],...G.talk.acts(),['Fill my screen',()=>big(),1]]},
    booth:{n:'Broadcast booth',p:'You can see the whole stage from up here. It is where talks would be sent out to people who aren\'t on the island.',a:()=>[]}});
  PAST.forEach((p,i)=>G.SPOT['past'+i]={n:p.y+': '+p.n,p:p.t,html:()=>[p.src,p.also].filter(Boolean).map(([u,n])=>`<p><a href="${u}" target="_blank" rel="noopener">${G.esc(n)}</a></p>`).join(''),a:()=>{const l=G.LOG.find(l=>l.id===p.to);return l?[['See it today: '+l.n,()=>G.guide(l)]]:p.tale?[['See its data story',()=>G.tales.story(p.tale),1]]:[]}});
  const chest=makeChest(g,H.CHEST[0],H.GROUND,H.CHEST[1],1.2);
  return{big:over,wipe(){},spots(){if(!H.over(P.x,P.z)||P.y>H.Y+H.TOP)return[];
      if(low())return H.part(P.x,P.z,P.y)===2?[{id:'seat',r:9,d:P.sit?0:at(24,12)}]:[{id:'hall',r:3.6,d:at(H.DESK[0]-1.8,H.DESK[1]-1)},{id:'plaque',r:2.6,d:at(14.2,20)},{id:'hunt',r:3,d:at(...H.CHEST)}];
      return P.x>H.X+16?[{id:'booth',r:9,d:at(25,28)}]:SPOTS.map(([u,v,r],i)=>({id:'past'+i,r:2.3,d:at(u+Math.sin(r)*1.7,v+Math.cos(r)*1.7)}))},
    stop(){if(P.sit)P.sit=null;if(!over.hidden)big(0)},
    tick(dt,T){const near=H.over(P.x,P.z,90);
      if(P.sit&&(G.mode!=='walk'||Math.hypot(P.x-P.sit.x,P.z-P.sit.z)>.2)){P.sit=null;if(!over.hidden)big(0)}
      // Two people can pick a seat in the same moment. The lower number keeps it, so both devices agree
      if(P.sit){const m=G.mates();if(m.all.some(o=>o.pose===8&&o.i<m.id&&Math.hypot(o.x-P.sit.x,o.z-P.sit.z)<.3)){const s=yours();if(s){sit(s);G.say('Someone else has that seat, so here is the next one',4)}else stand()}}
      const there=G.mode==='walk'&&!G.room&&!G.tour&&!G.camera,by=G.crowd().some(o=>o.y<H.Y+3&&Math.hypot(o.x-H.X-16,o.z-H.Z-12)<4.2)||!there&&near;H.door.open=open=clamp(open+(by?1:-1)*dt*2.2);const e=open*open*(3-2*open);leaf.forEach((d,i)=>{const s=i*2-1;d.position.z=12+s*(1+e*1.9);d.visible=e<.99});
      seal(there&&H.part(P.x,P.z,P.y)===2&&open===0?1:0);
      const want=on.live?G.talk.picture?'talk':'soon':now();if(near&&shown!==want){shown=want;on.live?card(sk,1280,720,G.talk.picture?'':on.live.title):slide(sk,shown,1280,720);st.needsUpdate=true}if(!over.hidden)fill();
      chest.star.rotation.y=T*2;chest.star.position.y=2.1+Math.sin(T*2.2)*.15}};
});
