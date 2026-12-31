// NOAA's WP-3D Orion, drawn from NOAA's own photos of N42RF. One unit is one meter, the nose points along +z and the wheels stand on y=0.
// It gives back the same parts as the other planes at the airfield: the props that spin, the wheels that fold away and the blurred discs.
function makeOrion(){
  const p=new THREE.Group(),NAVY='#14264f',SKY='#5fb4dc',WHITE='#f5f7f7',SILVER='#c3c9cc',GREY='#8d969a',DARK='#15181b';
  // Fuselage rings from nose to tail: z, height of the middle, half width, half height
  const RING=[[15.1,2.86,.02,.02],[14.98,2.87,.34,.33],[14.6,2.9,.72,.7],[14,2.97,1.08,1.05],[13.2,3.08,1.36,1.34],[12.2,3.2,1.56,1.56],[11.2,3.3,1.67,1.69],[10,3.36,1.73,1.76],[0,3.36,1.73,1.76],[-5,3.38,1.72,1.74],[-8,3.52,1.6,1.6],[-11,3.78,1.33,1.33],[-14,4.06,1,1],[-16.5,4.24,.74,.74],[-18.6,4.32,.64,.66],[-20,4.34,.5,.52],[-20.5,4.34,.22,.24],[-20.55,4.34,.01,.01]];
  const ring=z=>{let i=0;while(i<RING.length-2&&z<RING[i+1][0])i++;const a=RING[i],b=RING[i+1],k=clamp((a[0]-z)/(a[0]-b[0]));return a.map((v,j)=>v+(b[j]-v)*k)};
  const skin=(z,a,off=0)=>{const [,y,w,h]=ring(z);return[Math.sin(a)*(w+off),y+Math.cos(a)*(h+off),z]};
  // Paint: one canvas holds the left side, the right side and both faces of the fin, so the whole airframe is one draw
  const W=2048,H=1024,M=W/36,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const px=z=>(15.2-z)*M,py=y=>(5.5-y)*M;// a side is 36 m long and 4.5 m tall on the canvas
  const FIN={z:-9.2,y:10.6,m:44};
  function paint(){
    k.fillStyle=NAVY;k.fillRect(0,0,W,H);
    for(const side of [0,1]){k.save();k.beginPath();k.rect(0,side*256,W,256);k.clip();k.translate(0,side*256);
      k.fillStyle=WHITE;k.fillRect(0,0,W,256);
      const line=(up,to=-21)=>{k.lineTo(px(15.2),py(3.05+up));k.bezierCurveTo(px(12.6),py(3.5+up),px(10),py(3.75+up),px(6),py(3.62+up));k.bezierCurveTo(px(0),py(3.4+up),px(-6),py(3.3+up),px(-9.5),py(4.2+up));k.bezierCurveTo(px(-11),py(4.7+up),px(-12),py(5.6+up),px(-12.6),py(6.2+up));k.lineTo(px(to),py(6.2+up))};
      const band=(up,color)=>{k.fillStyle=color;k.beginPath();line(up);k.lineTo(px(-21),py(0));k.lineTo(px(15.2),py(0));k.fill()};
      band(.36,SKY);band(.24,WHITE);band(.13,NAVY);
      // The belly is bare metal behind the navy sweep
      k.fillStyle=SILVER;k.beginPath();k.moveTo(px(10.6),py(1));k.bezierCurveTo(px(8.6),py(2.6),px(7),py(3.1),px(2),py(3.05));k.bezierCurveTo(px(-4),py(2.95),px(-9),py(2.9),px(-14.5),py(2.9));k.lineTo(px(-14.5),py(1));k.fill();
      k.fillStyle=DARK;k.beginPath();k.moveTo(0,0);k.lineTo(px(13.55),0);k.quadraticCurveTo(px(13.2),py(3),px(13.55),256);k.lineTo(0,256);k.fill();
      k.fillStyle='#24343c';for(const z of [8.2,1.6,-4.6]){k.beginPath();k.ellipse(px(z),py(4.15),12,14,0,0,7);k.fill()}
      k.strokeStyle='#9aa7ad';k.lineWidth=2;k.strokeRect(px(-6.2),py(4.7),46,98);
      const text=(t,z,y,s,color)=>{k.save();k.translate(px(z),py(y));if(!side)k.scale(-1,1);k.fillStyle=color;k.font=`800 ${s}px Overpass,Arial,sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText(t,0,0);k.restore()};
      text('NOAA',5,4.42,52,NAVY);text('N42RF',-14.6,4.1,34,'#fff');k.restore();
    }
    for(const side of [0,1]){const ox=side*512,oy=512;k.save();k.translate(ox,oy);k.fillStyle=NAVY;k.fillRect(0,0,512,512);k.fillStyle=WHITE;k.fillRect(0,512-22,512,22);k.restore()}
    tex.needsUpdate=true;
  }
  paint();document.fonts&&document.fonts.load('800 52px Overpass').then(paint,()=>{});
  const P=[],U=[],I=[],shape=(pts,uvs,cols)=>{const b=P.length/3,rows=pts.length/cols;for(const q of pts)P.push(...q);for(const q of uvs)U.push(...q);for(let r=0;r<rows-1;r++)for(let i=0;i<cols-1;i++){const a=b+r*cols+i;I.push(a,a+1,a+cols,a+1,a+cols+1,a+cols)}};
  // Each side of the fuselage has its own half of the paint, so the letters read forward on both
  const Z=[];for(let i=0;i<RING.length-1;i++){const [a,b]=[RING[i][0],RING[i+1][0]],n=Math.max(1,Math.round((a-b)/2.5));for(let j=0;j<n;j++)Z.push(a+(b-a)*j/n)}Z.push(-20.55);
  for(const side of [0,1]){const N=13,pts=[],uv=[];for(const z of Z)for(let i=0;i<N;i++){const t=i/(N-1)*Math.PI,q=skin(z,side?t:t-Math.PI);pts.push(q);uv.push([px(z)/W,1-clamp(py(q[1]),2,254)/H-side*256/H])}shape(pts,uv,N)}
  const body=new THREE.BufferGeometry();
  // Fin: outline from the fillet to the tip, a little thickness, painted on both faces
  const EDGE=[[-9.2,5.0,-16.9],[-12.2,5.6,-17.1],[-13.4,6.5,-17.3],[-14.9,8.8,-17.7],[-15.6,9.9,-17.85],[-16.1,10.35,-17.7]];
  for(const side of [0,1]){const pts=[],uv=[],CH=[0,.12,.35,.7,1],TH=[0,.8,1,.55,0];for(const [f,y,b] of EDGE)CH.forEach((q,i)=>{const z=f+(b-f)*q,j=side?i:i;pts.push([(side?1:-1)*TH[j]*.19*(1-(y-5)/9),y,z]);uv.push([(side*512+(FIN.z-z)*FIN.m+20)/W,1-(512+clamp((FIN.y-y)*FIN.m*1.95,2,484))/H])});const cols=5;const b=P.length/3;for(const q of pts)P.push(...q);for(const q of uv)U.push(...q);for(let r=0;r<EDGE.length-1;r++)for(let i=0;i<cols-1;i++){const a=b+r*cols+i;side?I.push(a,a+1,a+cols,a+1,a+cols+1,a+cols):I.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}}
  body.setAttribute('position',new THREE.Float32BufferAttribute(P,3));body.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));body.setIndex(I);body.computeVertexNormals();
  // Smooth the seam where the two sides meet along the top and the belly
  {const n=body.attributes.normal,q=body.attributes.position,at={};for(let i=0;i<q.count;i++)if(Math.abs(q.getX(i))<1e-4&&q.getY(i)<5.2){const key=q.getY(i).toFixed(3)+q.getZ(i).toFixed(3);(at[key]??=[]).push(i)}for(const l of Object.values(at)){let y=0,z=0;for(const i of l){y+=n.getY(i);z+=n.getZ(i)}const d=Math.hypot(y,z)||1;for(const i of l)n.setXYZ(i,0,y/d,z/d)}}
  mesh(body,new THREE.MeshPhongMaterial({map:tex,shininess:38,specular:'#30363a'}),0,0,0,p);
  // Wings and tailplane: an airfoil drawn from root to tip. Each end is x, y, front z, back z, thickness
  const FOIL=[[0,0],[.04,.5],[.15,.9],[.35,1],[.65,.68],[1,.03],[.65,-.3],[.35,-.48],[.15,-.45],[.04,-.28],[0,0]];
  const wing=(ends,color,s)=>{const q=[],ix=[],n=FOIL.length;for(const [x,y,f,b,t] of ends)for(const [u,v] of FOIL)q.push(x*s,y+v*t,f+(b-f)*u);for(let r=0;r<ends.length-1;r++)for(let i=0;i<n-1;i++){const a=r*n+i;s>0?ix.push(a,a+1,a+n,a+1,a+n+1,a+n):ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}const e=(ends.length-1)*n;for(let i=1;i<n-2;i++)s>0?ix.push(e,e+i,e+i+1):ix.push(e,e+i+1,e+i);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,color,0,0,0,p)};
  const EN=[[-9.6,3.12],[-4.75,2.62],[4.75,2.62],[9.6,3.12]],spin=[],gear=[],disc=[];
  for(const s of [-1,1]){wing([[1,2.12,4.2,-1.8,.42],[4.75,2.5,3.75,-1.45,.36],[9.6,2.99,3.1,-.95,.26],[14.6,3.5,2.45,-.4,.16],[15.15,3.56,2,-.3,.05]],SILVER,s);wing([[.5,4.5,-14.2,-17.9,.17],[6.2,5.32,-15.9,-18.1,.09],[6.5,5.36,-16.3,-18.1,.03]],NAVY,s)}
  mesh(new THREE.CapsuleGeometry(1.45,5.2,6,16),SILVER,0,2.05,.9,p).rotation.x=Math.PI/2;
  // The lower radar sits in a wide, flat dome under the front of the cabin
  {const b=mesh(ball(1,24),'#1a1f27',0,1.38,6.5,p);b.scale.set(2.05,.62,2.7);mesh(box(.5,.5,2.4),SILVER,0,1.75,3.2,p)}
  // Cockpit glass, laid a finger's width off the skin
  const pane=(z0,z1,a0,a1,z2=z0,z3=z1)=>{const q=[],ix=[],n=4;for(let r=0;r<=n;r++)for(let i=0;i<=n;i++){const u=i/n,v=r/n,a=a0+(a1-a0)*u,f=z0+(z2-z0)*u,b=z1+(z3-z1)*u;q.push(...skin(f+(b-f)*v,a,.025))}for(let r=0;r<n;r++)for(let i=0;i<n;i++){const a=r*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setIndex(ix);g.computeVertexNormals();mesh(g,new THREE.MeshPhongMaterial({color:'#1b2a33',shininess:90,specular:'#8fb3c4',side:THREE.DoubleSide}),0,0,0,p).castShadow=false};
  pane(13.05,12.05,.03,.48);pane(13.05,12.05,-.03,-.48);pane(13,12,.54,.98,12.75,11.85);pane(13,12,-.54,-.98,12.75,11.85);pane(12.6,11.6,1.04,1.32,12.3,11.5);pane(12.6,11.6,-1.04,-1.32,12.3,11.5);
  for(const [z,h] of [[9.3,.5],[4.4,.35],[-2.4,.5]])mesh(box(.06,h,.34),GREY,0,5.1+h/2,z,p);
  // Engines sit up over the wing, with the air intake above the spinner
  const blade=()=>{const g=new THREE.Group(),h=mesh(new THREE.ConeGeometry(.36,.85,16),DARK,0,0,.3,g);h.rotation.x=Math.PI/2;for(let i=0;i<4;i++){const b=new THREE.Group();b.rotation.z=i*Math.PI/2+.4;g.add(b);for(const [r,l,w,col] of [[.55,.6,.34,DARK],[1.27,.84,.44,'#b9c0c3'],[1.76,.14,.44,'#c8402f'],[1.89,.12,.43,'#ffffff'],[2,.1,.42,'#c8402f']])mesh(box(w,l,.07),col,0,r,0,b).rotation.y=.45}fuse(g);const m=g.children.find(o=>o.isMesh);g.remove(m);return m};
  for(const [x,y] of EN){const e=new THREE.Group();e.position.set(x,y,0);p.add(e);
    const n=mesh(new THREE.LatheGeometry([[.42,0],[.6,.12],[.72,.7],[.78,1.8],[.74,3.6],[.55,5.6],[.34,7.2],[.3,7.2]].map(q=>new THREE.Vector2(...q)),18),SILVER,0,.05,6.5,e);n.rotation.x=-Math.PI/2;n.scale.set(1,1,1.12);mesh(cyl(.42,.42,.1,18),DARK,0,.05,6.48,e).rotation.x=Math.PI/2;
    const t=mesh(cyl(.3,.4,1.5,14),SILVER,0,.62,5.7,e);t.rotation.x=Math.PI/2;mesh(cyl(.23,.23,.06,14),DARK,0,.62,6.46,e).rotation.x=Math.PI/2;const x2=mesh(cyl(.27,.27,.5,12),GREY,0,.05,-.9,e);x2.rotation.x=Math.PI/2;
    const b=blade();b.position.set(x,y+.05,6.72);p.add(b);spin.push(b);
    const d=mesh(new THREE.CircleGeometry(2.05,32),lam('#cfd6d8',{transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}),x,y+.05,6.75,p);d.castShadow=false;d.visible=false;disc.push(d)}
  // Wheels come in pairs: one under the nose, one under each inner engine
  for(const [x,z,r,top] of [[0,10.7,.36,1.9],[-4.75,1.5,.52,2.3],[4.75,1.5,.52,2.3]]){const g=new THREE.Group();for(const s of [-1,1]){mesh(cyl(r,r,.27,16),'#26292b',s*.3,r,0,g).rotation.z=Math.PI/2;mesh(cyl(r*.5,r*.5,.29,12),'#cfd4d6',s*.3,r,0,g).rotation.z=Math.PI/2}mesh(cyl(.09,.11,top-r,8),'#dfe4e5',0,(top+r)/2,0,g);fuse(g);const m=g.children.find(o=>o.isMesh);g.remove(m);m.position.set(x,0,z);p.add(m);gear.push(m)}
  return{p,spin,gear,disc};
}
