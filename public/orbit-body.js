// Orbit, from TerraViz (https://github.com/zyra-project/terraviz, commit c5344fea270c). Copyright 2026 The Zyra Project. Apache-2.0, in orbit-license.txt beside this file. Changed for Meteora: bundled, without its Earth.
// Built by tools/orbit/build.mjs. Change it there, not here.
(()=>{var Tr=Object.create;var et=Object.defineProperty;var Sr=Object.getOwnPropertyDescriptor;var Rr=Object.getOwnPropertyNames;var yr=Object.getPrototypeOf,Mr=Object.prototype.hasOwnProperty;var vr=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(i){throw t=0,i}};var gr=(e,t,i,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let c of Rr(t))!Mr.call(e,c)&&c!==i&&et(e,c,{get:()=>t[c],enumerable:!(r=Sr(t,c))||r.enumerable});return e};var de=(e,t,i)=>(i=e!=null?Tr(yr(e)):{},gr(t||!e||!e.__esModule?et(i,"default",{value:e,enumerable:!0}):i,e));var ce=vr((Ga,tt)=>{tt.exports=window.THREE});var er=de(ce());var o=de(ce());var p=de(ce(),1);var ee={cyan:{base:"#faf5e8",accent:"#5cefd7",glow:"#a8f5e5",warm:"#f7c9d6",cool:"#c9e6e5"},green:{base:"#faf5e8",accent:"#7eef5c",glow:"#b5f5a0",warm:"#d6f0c9",cool:"#c9d6f0"},amber:{base:"#fff5e0",accent:"#efb75c",glow:"#f5d8a0",warm:"#f7d9b8",cool:"#f2e9cf"},violet:{base:"#f5f0fa",accent:"#b87cef",glow:"#d4b0f5",warm:"#e4cdf7",cool:"#f7cde0"}};var Pr=.095,Hr=.259,wr=-.966,xr=0;function Pe(e="cyan"){let t=ee[e],i={uTime:{value:0},uWarm:{value:new p.Color(t.warm)},uCool:{value:new p.Color(t.cool)},uSpan:{value:Pr},uAxis:{value:new p.Vector3(Hr,wr,xr)},uBaseColor:{value:new p.Color(t.base)},uAccentColor:{value:new p.Color(t.accent)},uGlowColor:{value:new p.Color(t.glow)}},r=new p.MeshStandardMaterial({color:16777215,roughness:.5,metalness:0});return r.onBeforeCompile=c=>{c.uniforms.uWarm=i.uWarm,c.uniforms.uCool=i.uCool,c.uniforms.uSpan=i.uSpan,c.uniforms.uAxis=i.uAxis,c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
         varying vec3 vOrbitObjPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vOrbitObjPos = position;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
         uniform vec3 uWarm;
         uniform vec3 uCool;
         uniform float uSpan;
         uniform vec3 uAxis;
         // normalMatrix is a built-in Three.js per-mesh uniform that
         // WebGLRenderer populates automatically. The stock
         // meshphysical frag shader only declares it under
         // USE_NORMALMAP_OBJECTSPACE; we don't use an object-space
         // normal map here but we DO need the matrix below to
         // transform the procedural object-space noise bump into
         // view space before projecting onto the view-space normal.
         // Declaring it here adds the uniform slot; the value is
         // auto-bound by the renderer.
         uniform mat3 normalMatrix;
         varying vec3 vOrbitObjPos;

         // Cheap 3-D value noise for procedural vinyl surface detail.
         // hash \u2192 pseudo-random [0,1] from a 3-D lattice cell; noise
         // trilinearly interpolates hash at the 8 corners of the
         // surrounding cube with smoothstep easing. Used below to
         // perturb the shading normal so the matte body reads as
         // a toy surface with tiny mold irregularities rather than
         // a perfectly smooth sphere.
         float orbitHash(vec3 p) {
           return fract(sin(dot(p, vec3(12.9898, 78.233, 45.543))) * 43758.5453);
         }
         float orbitValueNoise(vec3 p) {
           vec3 i = floor(p);
           vec3 f = fract(p);
           f = f * f * (3.0 - 2.0 * f);
           float n000 = orbitHash(i);
           float n100 = orbitHash(i + vec3(1.0, 0.0, 0.0));
           float n010 = orbitHash(i + vec3(0.0, 1.0, 0.0));
           float n110 = orbitHash(i + vec3(1.0, 1.0, 0.0));
           float n001 = orbitHash(i + vec3(0.0, 0.0, 1.0));
           float n101 = orbitHash(i + vec3(1.0, 0.0, 1.0));
           float n011 = orbitHash(i + vec3(0.0, 1.0, 1.0));
           float n111 = orbitHash(i + vec3(1.0, 1.0, 1.0));
           return mix(
             mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
             mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
             f.z);
         }`).replace("vec4 diffuseColor = vec4( diffuse, opacity );",`float orbitG = clamp(dot(vOrbitObjPos, uAxis) / uSpan * 0.5 + 0.5, 0.0, 1.0);
         float orbitGc = smoothstep(0.15, 0.85, orbitG);
         vec3 orbitGradient = mix(uCool, uWarm, orbitGc);
         vec4 diffuseColor = vec4( orbitGradient, opacity );`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
         {
           float orbitFreq = 350.0;
           vec3 orbitBumpObj = vec3(
             orbitValueNoise(vOrbitObjPos * orbitFreq) - 0.5,
             orbitValueNoise(vOrbitObjPos * orbitFreq + vec3(37.0)) - 0.5,
             orbitValueNoise(vOrbitObjPos * orbitFreq + vec3(91.0)) - 0.5
           ) * 0.05;
           vec3 orbitBump = normalMatrix * orbitBumpObj;
           orbitBump -= dot(orbitBump, normal) * normal;
           normal = normalize(normal + orbitBump);
         }`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
         {
           float orbitFres = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);
           totalEmissiveRadiance += vec3(0.08, 0.09, 0.11) * orbitFres;
         }`)},{material:r,uniforms:i}}function rt(e="cyan"){let t={uEyeColor:{value:new p.Color(723216)},uRimColor:{value:new p.Color(2038308)}};return{material:new p.ShaderMaterial({uniforms:t,transparent:!0,vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      varying vec2 vUv;
      uniform vec3 uEyeColor; uniform vec3 uRimColor;
      void main() {
        vec2 c = vUv - vec2(0.5);
        float dist = length(c);
        // Tight alpha edge (smoothstep window 0.495-0.500 = 1% of
        // radius) \u2014 the earlier 4% soft edge let the body surface
        // behind the eye-field show through where the bezel torus
        // didn't cover, producing the "inner-wedge" artifact that
        // oscillated with the body's breathing squash. The bezel
        // covers the outer silhouette from in front, so a hard
        // alpha edge under it reads cleanly without the body
        // pigment peeking through.
        float eyeMask = 1.0 - smoothstep(0.495, 0.500, dist);
        if (eyeMask < 0.01) discard;
        // Interior is deep; the outer ~30% brightens slightly to
        // suggest the socket's rim curving up toward the bezel.
        float rimFactor = smoothstep(0.32, 0.49, dist);
        vec3 color = mix(uEyeColor, uRimColor, rimFactor);
        gl_FragColor = vec4(color, eyeMask);
      }`}),uniforms:t}}var Ir=1712192,Cr=329742;function Ee(e){e.stencilWrite=!0,e.stencilRef=0,e.stencilFunc=p.NotEqualStencilFunc,e.stencilFail=p.KeepStencilOp,e.stencilZFail=p.KeepStencilOp,e.stencilZPass=p.KeepStencilOp}function at(e="cyan"){let t=new p.Color(ee[e].accent),i={uColor:{value:new p.Color(Ir)},uOpacity:{value:1}},r=new p.ShaderMaterial({uniforms:i,transparent:!0,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      varying vec2 vUv;
      uniform vec3 uColor; uniform float uOpacity;
      void main() {
        vec2 c = vUv - vec2(0.5);
        float d = length(c) * 2.0;   // 0 at center, 1 at disc edge
        if (d > 1.0) discard;
        // Soft outer edge \u2014 the last 15% of radius feathers into the
        // iris layer behind, so the pupil/iris transition reads as
        // "liquid eye" rather than two stacked stickers.
        float a = uOpacity * (1.0 - smoothstep(0.82, 1.0, d));
        gl_FragColor = vec4(uColor, a);
      }`}),c=new p.MeshBasicMaterial({color:t.clone(),transparent:!0}),n=new p.MeshBasicMaterial({color:t.clone(),transparent:!0,opacity:.35,blending:p.AdditiveBlending}),u=new p.MeshBasicMaterial({color:new p.Color(Cr),transparent:!0}),a=new p.MeshBasicMaterial({color:16777215,transparent:!0,opacity:.85,blending:p.AdditiveBlending,depthWrite:!1});return Ee(c),Ee(n),Ee(r),Ee(u),Ee(a),{irisMat:c,irisGlowMat:n,pupilFieldMat:r,pupilFieldUniforms:i,pupilDotMat:u,starMat:a}}function ot(){return new p.MeshStandardMaterial({color:1709600,roughness:.45,metalness:0})}function it(e){let t=new p.MeshBasicMaterial({colorWrite:!1,depthWrite:!1,depthTest:!1});return t.stencilWrite=!0,t.stencilRef=e,t.stencilFunc=p.AlwaysStencilFunc,t.stencilZPass=p.ReplaceStencilOp,t.stencilFail=p.KeepStencilOp,t.stencilZFail=p.KeepStencilOp,t}function Be(e,t){let i=Pe(e),r=i.material;return r.stencilWrite=!0,r.stencilRef=t,r.stencilFunc=p.EqualStencilFunc,r.stencilFail=p.KeepStencilOp,r.stencilZFail=p.KeepStencilOp,r.stencilZPass=p.KeepStencilOp,i}function nt(e){return new p.SphereGeometry(e,24,8,0,Math.PI*2,0,Math.PI*.42)}function st(e){let i=e*.42,r=new Float32Array(36);r[0]=0,r[1]=0,r[2]=0;for(let u=0;u<=10;u++){let a=u%10,b=a%2===0?e:i,h=-Math.PI/2+a/10*Math.PI*2;r[(u+1)*3]=Math.cos(h)*b,r[(u+1)*3+1]=Math.sin(h)*b,r[(u+1)*3+2]=0}let c=[];for(let u=0;u<10;u++)c.push(0,u+1,u+2);let n=new p.BufferGeometry;return n.setAttribute("position",new p.BufferAttribute(r,3)),n.setIndex(c),n}function lt(e){let i=e*.22,r=new Float32Array(30);r[0]=0,r[1]=0,r[2]=0;for(let u=0;u<=8;u++){let a=u%8,b=a%2===0?e:i,h=-Math.PI/2+a/8*Math.PI*2;r[(u+1)*3]=Math.cos(h)*b,r[(u+1)*3+1]=Math.sin(h)*b,r[(u+1)*3+2]=0}let c=[];for(let u=0;u<8;u++)c.push(0,u+1,u+2);let n=new p.BufferGeometry;return n.setAttribute("position",new p.BufferAttribute(r,3)),n.setIndex(c),n}function ct(e){let t=new p.ShaderMaterial({uniforms:{uOpacity:{value:e}},transparent:!0,depthWrite:!1,blending:p.NormalBlending,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv;
      uniform float uOpacity;
      void main() {
        // Distance from disc center, 0 at center to 1 at disc edge.
        // Mostly-solid white core with a tight 5% edge feather \u2014 the
        // inner 95% is full alpha so it fully occludes anything
        // behind it (pupil dot, iris, pupil field) and reads as a
        // single cohesive "planet" highlight rather than a glow that
        // lets the pupil dot bleed through. The outer 5% feathers
        // purely for antialiasing. An earlier 20% feather let the
        // pupil dot's near-black show through via additive blending
        // wherever the two overlapped.
        vec2 c = vUv - vec2(0.5);
        float d = length(c) * 2.0;
        if (d >= 1.0) discard;
        float alpha = smoothstep(1.0, 0.95, d);
        gl_FragColor = vec4(1.0, 1.0, 1.0, uOpacity * alpha);
      }`});return Ee(t),t}function ut(){let e={uStreakDir:{value:new p.Vector2(-.7071,.7071)}};return{material:new p.ShaderMaterial({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv;
      uniform vec2 uStreakDir;
      void main() {
        vec2 c = vUv - vec2(0.5);
        float r2 = dot(c, c);
        // Circular silhouette \u2014 anything outside the disc is clipped.
        if (r2 > 0.25) discard;
        float r = sqrt(r2) * 2.0;  // normalized 0..1 center-to-edge

        // Fake dome normal \u2014 project the fragment's (x, y) position
        // up onto a unit hemisphere to get a sphere-surface normal.
        // At center r=0 \u2192 normal=(0,0,1) (facing camera); at edge r=1
        // \u2192 normal points outward along +X/Y (grazing).
        float h = sqrt(max(0.0, 1.0 - r * r));

        // Fresnel rim. Grazing angles (small h) get brighter, head-on
        // (h ~ 1) stays near zero.
        float rim = pow(1.0 - h, 2.5);

        // Diagonal specular streak, oriented along uStreakDir. The
        // perpendicular is streakDir rotated 90 deg CCW, giving a
        // unit basis for the streak's banded footprint. A Gaussian
        // across the perp coord makes it thin; a smoothstep window
        // on the along coord places the streak at a fixed distance
        // from the disc center in the sun-facing direction.
        vec2 streakDir = uStreakDir;
        vec2 perpDir   = vec2(-streakDir.y, streakDir.x);
        float bandPerp  = dot(c, perpDir);
        float bandAlong = dot(c, streakDir);
        float streak = exp(-bandPerp * bandPerp * 600.0);
        streak *= smoothstep(0.05, 0.18, bandAlong) * smoothstep(0.42, 0.25, bandAlong);

        // Compose. Tiny flat base + rim + streak, all fixed-white.
        // Tuned for subtlety \u2014 the glass should be felt, not dominate.
        // Earlier values (rim * 0.22 + streak * 0.85) read as too
        // hot once the streak started moving with the sun, dialing
        // attention away from Orbit's face. These multipliers keep
        // the character of the reflection while letting the eye read
        // as the dominant element.
        float alpha = 0.04 + rim * 0.15 + streak * 0.55;
        gl_FragColor = vec4(vec3(1.0), alpha);
      }`}),uniforms:e}}var Ar=16766112;function pt(){let e={uColor:{value:new p.Color(Ar)},uOpacity:{value:.42}};return{material:new p.ShaderMaterial({uniforms:e,transparent:!0,depthWrite:!1,blending:p.AdditiveBlending,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        vec2 c = vUv - vec2(0.5);
        float d = length(c);
        if (d > 0.5) discard;
        float fade = 1.0 - smoothstep(0.0, 0.5, d);
        fade = pow(fade, 1.6);
        gl_FragColor = vec4(uColor, uOpacity * fade);
      }`}),uniforms:e}}function dt(e="cyan"){return Pe(e)}var He=de(ce());function Et(){let e=()=>{};return{globe:new He.Mesh,sunDir:new He.Vector3(.4,.5,.75).normalize(),addTo:e,removeFrom:e,update:e,dispose:e}}var Te={IDLE:{label:"Idle",orbitSpeed:.5,orbitRadiusScale:1,pupilSize:1,pupilBrightness:1,pupilPulse:!1,pupilJitter:0,upperLid:.28,lowerLid:.22,subMode:"orbit",trail:0,head:"none",blinkInterval:4,blinkDuration:.14},CHATTING:{label:"Chatting",orbitSpeed:.5,orbitRadiusScale:1,pupilSize:1.2,pupilBrightness:1,pupilPulse:!1,pupilJitter:0,upperLid:.28,lowerLid:.22,subMode:"orbit",trail:0,head:"none",blinkInterval:3.5,blinkDuration:.14},LISTENING:{label:"Listening",orbitSpeed:.3,orbitRadiusScale:1,pupilSize:1.15,pupilBrightness:.95,pupilPulse:!1,pupilJitter:0,upperLid:.28,lowerLid:.22,subMode:"listening",trail:0,head:"none",blinkInterval:5,blinkDuration:.14},TALKING:{label:"Talking",orbitSpeed:1.2,orbitRadiusScale:1,pupilSize:1.2,pupilBrightness:1,pupilPulse:!0,pupilJitter:0,upperLid:.22,lowerLid:.18,subMode:"figure8",trail:.55,head:"none",blinkInterval:3,blinkDuration:.14},POINTING:{label:"Pointing",orbitSpeed:.5,orbitRadiusScale:1,pupilSize:.9,pupilBrightness:1.1,pupilPulse:!1,pupilJitter:0,upperLid:.22,lowerLid:.1,subMode:"point",trail:1,head:"none",blinkInterval:5,blinkDuration:.14},PRESENTING:{label:"Presenting",orbitSpeed:.4,orbitRadiusScale:1,pupilSize:.95,pupilBrightness:1.1,pupilPulse:!1,pupilJitter:0,upperLid:.15,lowerLid:.05,subMode:"trace",trail:1,head:"none",blinkInterval:4,blinkDuration:.14},THINKING:{label:"Thinking",orbitSpeed:.2,orbitRadiusScale:.7,pupilSize:.8,pupilBrightness:.8,pupilPulse:!1,pupilJitter:.03,upperLid:.2,lowerLid:.05,subMode:"cluster",trail:0,head:"tilt",blinkInterval:3,blinkDuration:.16},CURIOUS:{label:"Curious",orbitSpeed:.6,orbitRadiusScale:1,pupilSize:1.35,pupilBrightness:1.05,pupilPulse:!1,pupilJitter:.05,upperLid:.18,lowerLid:.18,subMode:"orbit",trail:.3,head:"none",blinkInterval:3,blinkDuration:.14},HAPPY:{label:"Happy",orbitSpeed:.9,orbitRadiusScale:1.05,pupilSize:1.1,pupilBrightness:1.1,pupilPulse:!1,pupilJitter:0,upperLid:.06,lowerLid:.34,subMode:"orbit",trail:.35,head:"none",blinkInterval:2.5,blinkDuration:.14},EXCITED:{label:"Excited",orbitSpeed:2.5,orbitRadiusScale:1.3,pupilSize:1.3,pupilBrightness:1.2,pupilPulse:!1,pupilJitter:.35,upperLid:0,lowerLid:0,subMode:"burst",trail:.7,head:"none",blinkInterval:4,blinkDuration:.11},SURPRISED:{label:"Surprised",orbitSpeed:.2,orbitRadiusScale:1.3,pupilSize:.55,pupilBrightness:1.3,pupilPulse:!1,pupilJitter:.55,upperLid:0,lowerLid:0,subMode:"scatter",trail:0,head:"none",blinkInterval:0,blinkDuration:0},SLEEPY:{label:"Sleepy",orbitSpeed:.15,orbitRadiusScale:.8,pupilSize:.7,pupilBrightness:.45,pupilPulse:!1,pupilJitter:0,upperLid:.4,lowerLid:.34,subMode:"cluster",trail:0,head:"none",blinkInterval:1.5,blinkDuration:.38},SOLEMN:{label:"Solemn",orbitSpeed:.22,orbitRadiusScale:.82,pupilSize:.85,pupilBrightness:.6,pupilPulse:!1,pupilJitter:0,upperLid:.32,lowerLid:.22,subMode:"cluster",trail:0,head:"none",blinkInterval:4.5,blinkDuration:.22,pupilColor:"#7db5e8"},CONFUSED:{label:"Confused",orbitSpeed:.35,orbitRadiusScale:1.1,pupilSize:.95,pupilBrightness:.9,pupilPulse:!1,pupilJitter:.4,upperLid:.4,lowerLid:.4,subMode:"confused",trail:0,head:"tilt",blinkInterval:3.2,blinkDuration:.18,pupilColor:"#d9a85c"},YES:{label:"Yes",orbitSpeed:.5,orbitRadiusScale:.75,pupilSize:1.1,pupilBrightness:1.1,pupilPulse:!1,pupilJitter:0,upperLid:.08,lowerLid:.22,subMode:"nod",trail:0,head:"nod",blinkInterval:3,blinkDuration:.14},NO:{label:"No",orbitSpeed:.5,orbitRadiusScale:.75,pupilSize:.9,pupilBrightness:.95,pupilPulse:!1,pupilJitter:0,upperLid:.15,lowerLid:.08,subMode:"shake",trail:0,head:"shake",blinkInterval:3,blinkDuration:.14}},_r=["IDLE","CHATTING","LISTENING","TALKING","POINTING","PRESENTING","THINKING"],Dr=["CURIOUS","HAPPY","EXCITED","SURPRISED","SLEEPY","SOLEMN","CONFUSED"],Gr=["YES","NO"],Fa=[..._r,...Dr,...Gr],Br={breathRate:.8,breathAmp:.012,meltXZ:0,hopAmp:0,surpriseGasp:!1,talkPulse:!1,trailIntensity:.8,trailFadeDistance:.45},Or={IDLE:{trailFadeDistance:.65},CHATTING:{trailFadeDistance:.65},LISTENING:{trailFadeDistance:.6},SLEEPY:{breathRate:.35,breathAmp:.018,meltXZ:.025,trailIntensity:.25,trailFadeDistance:.5},SOLEMN:{breathRate:.4,breathAmp:.015,meltXZ:.018,trailIntensity:.35,trailFadeDistance:.5},THINKING:{breathRate:.55,breathAmp:.014,trailIntensity:.3,trailFadeDistance:.4},TALKING:{talkPulse:!0,trailIntensity:.95,trailFadeDistance:.35},HAPPY:{trailIntensity:.95,trailFadeDistance:.45},CURIOUS:{trailIntensity:.9,trailFadeDistance:.45},POINTING:{trailIntensity:1.1,trailFadeDistance:.4},PRESENTING:{trailIntensity:1.1,trailFadeDistance:.4},SURPRISED:{breathRate:.8,breathAmp:.004,surpriseGasp:!0,trailIntensity:.9,trailFadeDistance:.3},EXCITED:{breathRate:2.4,breathAmp:.006,hopAmp:.01,trailIntensity:1.15,trailFadeDistance:.22}};function we(e){return{...Br,...Or[e]??{}}}var B=de(ce(),1);var Y=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},Se={shrug:{label:"Shrug",duration:1.4,trailColor:"#d9a85c",compute:(e,t)=>{let r;e<.25?r=Y(e/.25):e<.75?r=1:r=Y((1-e)/.25);let c=.14*.2,n=-.14*.1,u=.14*1,a=.14*.3,b=(c+u)*.5+.14*.12,h=(n+a)*.5+.14*.35,s=r,f=1-s,d=f*f*c+2*f*s*b+s*s*u,v=f*f*n+2*f*s*h+s*s*a,S=4*r*(1-r)*.025,I=Math.sin(Y((e-.05)/.9)*Math.PI),y=-.14*I,P=Math.sin(e*Math.PI*1.8)*.08*I;return{subSpheres:[{x:d,y:v,z:S},{x:-d,y:v,z:S}],head:{pitch:y,yaw:P}}}},wave:{label:"Wave",duration:1.8,compute:(e,t)=>{let r;e<.2?r=Y(e/.2):e<.8?r=1:r=Y((1-e)/.2);let c=.14*.35,n=-.14*.15,u=.14*.85,a=.14*.55,b=(c+u)*.5+.14*.15,h=(n+a)*.5+.14*.35,s=r,f=1-s,d=f*f*c+2*f*s*b+s*s*u,v=f*f*n+2*f*s*h+s*s*a,S=Y((r-.85)/.15),I=Math.sin(e*Math.PI*6)*S*.14*.22,y=4*r*(1-r)*.015+S*.02;return{subSpheres:[{x:d+I,y:v,z:y},{x:-.14*.5,y:-.14*.2,z:-.01}]}}},beckon:{label:"Beckon",duration:1.6,compute:(e,t)=>{let r=Math.sin(Y((e-.05)/.9)*Math.PI),c=Math.sin(e*Math.PI*2),n=t.direction,u=.16,a=(.5+.5*c)*.07,b=(u+a)*r,h=c*.045*r,s=.14*.55;return{subSpheres:[{x:-n.x*s,y:-n.y*s+.01,z:-n.z*s},{x:n.x*b,y:n.y*b+.02*r+h,z:n.z*b}],head:{pitch:-n.y*.1*r,yaw:Math.atan2(n.x,-n.z)*.22*r}}}},affirm:{label:"Affirm",duration:.9,trailColor:"#efc85c",compute:(e,t)=>{let r=Math.sin(e*Math.PI)*.14,c=e<.35?Y(e/.35):e<.65?1:Y((1-e)/.35);return{subSpheres:[{x:.14*.92,y:-r*.05,z:0},{x:-.14*.92,y:-r*.05,z:0}],head:{pitch:r},pupilColor:"#efc85c",pupilFlash:c}}},tickle:{label:"Tickle",duration:1.2,trailColor:"#ff9ecb",compute:(e,t)=>{let r=Math.sin(Y((e-.05)/.9)*Math.PI),c=t.reducedMotion?4:8,n=e*Math.PI*c,u=n+Math.PI,a=.14*.65*r,b=t.reducedMotion?.05:.11,h=Math.sin(e*Math.PI*6)*b*r,s=-.06*r,f=e<.2?Y(e/.2):e<.8?1:Y((1-e)/.2);return{subSpheres:[{x:Math.cos(n)*a,y:Math.sin(n)*a*.6,z:Math.sin(n*.7)*a*.4},{x:Math.cos(u)*a,y:Math.sin(u)*a*.6,z:Math.sin(u*.7)*a*.4}],head:{pitch:s,yaw:h},pupilColor:"#ff9ecb",pupilFlash:f}}}};var ne=160,Lr=2,kr=.012,mt=.2,bt=1e4,ft="#fff0d8",Fr=new Set(["TALKING","POINTING","PRESENTING","EXCITED","HAPPY","CURIOUS","SURPRISED","CONFUSED"]);function zr(e,t,i=null){if(i){let c=Se[i];if(c.trailColor)return c.trailColor}let r=Te[e];return r.pupilColor?r.pupilColor:Fr.has(e)?ee[t].accent:ft}function Tt(e,t,i,r){return t.map(c=>{let n=new Float32Array(ne*3),u=new Float32Array(ne),a=new Float32Array(ne),b=new Float32Array(ne);for(let d=0;d<ne;d++)n[d*3]=c.position.x,n[d*3+1]=c.position.y,n[d*3+2]=c.position.z,a[d]=bt,u[d]=6+8*(.75+Math.random()*.5),b[d]=Math.random();let h=new B.BufferGeometry;h.setAttribute("position",new B.BufferAttribute(n,3)),h.setAttribute("size",new B.BufferAttribute(u,1)),h.setAttribute("travelDistance",new B.BufferAttribute(a,1)),h.setAttribute("seed",new B.BufferAttribute(b,1));let s=new B.ShaderMaterial({uniforms:{uColor:{value:new B.Color(ft)},uIntensity:{value:0},uPixelRatio:{value:r},uTime:{value:0},uHeadDistance:{value:kr},uFadeEnd:{value:.45}},transparent:!0,depthWrite:!1,blending:B.AdditiveBlending,vertexShader:`
        attribute float size;
        attribute float travelDistance;
        attribute float seed;
        uniform float uPixelRatio;
        uniform float uHeadDistance;
        varying float vTravelDistance;
        varying float vSeed;
        void main() {
          vTravelDistance = travelDistance;
          vSeed = seed;
          // Head-zone size boost \u2014 particles within uHeadDistance of
          // the sub render larger, so adjacent additive sprites
          // overlap into a continuous bright line close to the
          // satellite. Beyond the head zone, size returns to baseline
          // and the trail reads as discrete sparkles.
          float headT = clamp(travelDistance / max(0.0001, uHeadDistance), 0.0, 1.0);
          float sizeMul = mix(2.2, 1.0, headT);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * uPixelRatio * (0.35 / max(0.001, -mv.z)) * sizeMul;
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform float uTime;
        uniform float uHeadDistance;
        uniform float uFadeEnd;
        varying float vTravelDistance;
        varying float vSeed;
        void main() {
          // Distance-based alpha: solid head, quadratic taper, discard
          // beyond the visible fade range.
          if (vTravelDistance >= uFadeEnd) discard;
          float trailAlpha;
          if (vTravelDistance < uHeadDistance) {
            trailAlpha = 1.0;
          } else {
            float t = (vTravelDistance - uHeadDistance) / max(0.0001, uFadeEnd - uHeadDistance);
            trailAlpha = pow(1.0 - t, 2.5);
          }

          // Per-particle circular falloff \u2014 keeps each sprite reading
          // as a bright pointlet rather than a square sprite.
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float particleFade = 1.0 - smoothstep(0.0, 0.5, d);
          particleFade = pow(particleFade, 2.2);

          // Per-vertex twinkle \u2014 each particle pulses on its own
          // phase, so the trail doesn't strobe in unison.
          float twinkle = 0.6 + 0.4 * sin(uTime * 6.0 + vSeed * 6.2831);

          float a = trailAlpha * uIntensity * particleFade * twinkle;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor, a);
        }`}),f=new B.Points(h,s);return e.add(f),{points:f,geom:h,mat:s,positions:n,travelDistances:a,prevSubPos:c.position.clone(),currentIntensity:0,currentFadeEnd:.45,writeCounter:0,lastState:"__init",lastGestureKind:null,stateChangeTime:-mt*2}})}var ht=(e,t,i)=>e+(t-e)*i,Nr=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)};function St(e,t,i,r,c,n,u=0){let a=Te[i],b=we(i),h=zr(i,c,r);e.forEach((s,f)=>{let d=t[f],v=i!==s.lastState,S=r!==s.lastGestureKind;if(v||S){for(let M=0;M<ne;M++)s.travelDistances[M]=bt;s.geom.attributes.travelDistance.needsUpdate=!0,s.prevSubPos.copy(d.position),s.stateChangeTime=n,s.lastState=i,s.lastGestureKind=r}s.mat.uniforms.uColor.value.set(h),s.mat.uniforms.uTime.value=n,s.currentFadeEnd=ht(s.currentFadeEnd,b.trailFadeDistance,.1),s.mat.uniforms.uFadeEnd.value=s.currentFadeEnd;let I=n-s.stateChangeTime,y=Nr(I/mt),P=Math.max(u,b.trailIntensity);(a.subMode==="point"||a.subMode==="trace")&&f!==0&&(P=0),P*=y,s.currentIntensity=ht(s.currentIntensity,P,.15),s.mat.uniforms.uIntensity.value=s.currentIntensity,s.writeCounter+=1;let K=s.writeCounter>=Lr;K&&(s.writeCounter=0);let N=d.position.x-s.prevSubPos.x,V=d.position.y-s.prevSubPos.y,Z=d.position.z-s.prevSubPos.z,ae=Math.sqrt(N*N+V*V+Z*Z);s.prevSubPos.copy(d.position);let X=s.travelDistances;if(K){let M=s.positions;for(let x=ne-1;x>0;x--)M[x*3]=M[(x-1)*3],M[x*3+1]=M[(x-1)*3+1],M[x*3+2]=M[(x-1)*3+2],X[x]=X[x-1]+ae;M[0]=d.position.x,M[1]=d.position.y,M[2]=d.position.z,X[0]=0,s.geom.attributes.position.needsUpdate=!0}else for(let M=0;M<ne;M++)X[M]+=ae;s.geom.attributes.travelDistance.needsUpdate=!0})}var U=de(ce()),he={close:{label:"Close",tag:"a tabletop planet beside a companion",earthRadius:.22,earthCenter:[.38,-.01,-.6],cameraPos:[0,.02,.45],cameraTarget:[.14,-.02,-.28],fov:38,flightOut:4.2,flightBack:3.4,arcHeight:.09},continental:{label:"Continental",tag:"Orbit shrinks to a state beside a continent",earthRadius:1.1,earthCenter:[1.9,-.08,-3],cameraPos:[0,.03,1.2],cameraTarget:[.9,-.05,-1.7],fov:42,flightOut:6.5,flightBack:5,arcHeight:.55},planetary:{label:"Planetary",tag:"Orbit shrinks to a speck beside a world",earthRadius:4,earthCenter:[5,-.3,-10],cameraPos:[0,.04,2.5],cameraTarget:[2.3,-.15,-4.8],fov:45,flightOut:10.5,flightBack:7.8,arcHeight:1.6}};var Yr=new U.Vector3(0,0,0),Mt=new U.Vector3(.32,-.03,.02),Ur=new U.Vector3(-.55,-.18,.82).normalize(),Kr=new U.Vector3(-.12,.1,.99).normalize();function Vr(e,t=new U.Vector3){let i=Math.max(.09,.02*e.earthRadius);return t.set(e.earthCenter[0],e.earthCenter[1],e.earthCenter[2]),t.addScaledVector(Ur,e.earthRadius+i)}function Ie(e,t=new U.Vector3){let i=Math.max(.005,.003*e.earthRadius);return t.set(e.earthCenter[0],e.earthCenter[1],e.earthCenter[2]),t.addScaledVector(Kr,e.earthRadius+i)}function vt(){return{mode:"rest",startPos:new U.Vector3,endPos:new U.Vector3,startTime:0,duration:0,arcHeight:0}}function Xr(e,t,i,r,c,n){let u=1-c,a=u*u,b=a*u,h=c*c,s=h*c;return n.x=b*e.x+3*a*c*t.x+3*u*h*i.x+s*r.x,n.y=b*e.y+3*a*c*t.y+3*u*h*i.y+s*r.y,n.z=b*e.z+3*a*c*t.z+3*u*h*i.z+s*r.z,n}var xe=new U.Vector3,Rt=new U.Vector3,yt=new U.Vector3;function gt(e,t,i,r){if(e.mode==="out"||e.mode==="back"){let c=i-e.startTime,n=Math.min(1,Math.max(0,c/e.duration)),u=n*n*(3-2*n);xe.copy(e.startPos).lerp(e.endPos,.5),xe.y+=e.arcHeight,Rt.copy(e.startPos).lerp(xe,.55),yt.copy(e.endPos).lerp(xe,.55),Xr(e.startPos,Rt,yt,e.endPos,u,r),n>=1&&(r.copy(e.endPos),e.mode=e.mode==="out"?"atEarth":"rest")}else e.mode==="atEarth"?Vr(t,r):r.copy(Yr);return e.mode}var z=.075,Nt=.009,Yt=.11,Pt=z+Nt+.008,Ht=1.5,jr=85;function Zr(e,t){if(t>=Ht)return e;let i=e*Math.PI/180,r=2*Math.atan(Ht*Math.tan(i/2)),c=2*Math.atan(Math.tan(r/2)/t);return Math.min(c*180/Math.PI,jr)}var wt=.028,xt=.003,me=.018,Wr=.0112,qr=.0132,Jr=.0096,Qr=.0025,$r=.6,ke=z+.003,ea=z+.0036,ta=z+.004,ra=z+.0042,aa=z+.0045,oa=z+.0046,ia=z+.0048,na=z+.0053,sa=z+.0056,Ut=me+.001,Kt=.0018,la=Ut+Kt,It=1,Ct=2,ue=1,Vt=me*1.2,At=-Vt*.35,ca=+me*.55,ua=-me*.55,_t=ke,Xt=-Math.PI*.5,jt=+Math.PI*.5,pa=+Math.PI*.4,da=-Math.PI*.4,Ea=1,ha=.0034,ma=.0034,ba=.00285,Zt=1,fa=32,Ta=-.0022,Sa=-.0028,Dt=.002,Ra=.0011,ya=75e-5,Ma=1.18;function Wt(e={}){let t=e.palette??"cyan",i=e.pixelRatio??(typeof window<"u"?window.devicePixelRatio:1),r=e.scalePreset??"close",c=he[r],n=new o.Scene;n.background=new o.Color(395280);let u=new o.PerspectiveCamera(c.fov,1,.05,40);u.position.fromArray(c.cameraPos),u.lookAt(new o.Vector3().fromArray(c.cameraTarget));let a=new o.AmbientLight(16777215,.35);n.add(a);let b=new o.Group;n.add(b);let h=new o.DirectionalLight(16774888,1.6);h.position.set(.18,.3,.45),h.castShadow=!0,h.shadow.mapSize.set(512,512);let s=h.shadow.camera;s.left=-.28,s.right=.28,s.top=.28,s.bottom=-.28,s.near=.1,s.far=1.2,s.updateProjectionMatrix(),h.target=b,n.add(h);let f=pt(),d=new o.Mesh(new o.CircleGeometry(z*3.2,48),f.material);d.position.z=-z*.8,b.add(d);let v=Pe(t);v.material.polygonOffset=!0,v.material.polygonOffsetFactor=4,v.material.polygonOffsetUnits=8;let S=new o.Mesh(new o.IcosahedronGeometry(z,4),v.material);S.castShadow=!0,S.receiveShadow=!0,b.add(S);let I=rt(t),y=at(t),P=ot(),K=nt(Vt),N=ut(),V=Be(t,It),Z=Be(t,Ct),ae=st(Ra),X=lt(ya),M=Bt(b,I,y,V.material,P,K,N.material,ae,X,-wt,xt,It),x=Bt(b,I,y,Z.material,P,K,N.material,ae,X,+wt,xt,Ct),j=[M,x],C=[],g=[];for(let J=0;J<2;J++){let Me=dt(t),ie=new o.Mesh(new o.IcosahedronGeometry(Nt,2),Me.material);ie.castShadow=!0,ie.receiveShadow=!1,ie.userData.phaseOffset=J/2*Math.PI*2,ie.userData.orbitBasis=J===0?Gt(.62,0):Gt(-.87,Math.PI/2.3),n.add(ie),C.push(ie),g.push(Me)}let w=Tt(n,C,t,i),W=qt(c);W.addTo(n);let oe=new o.MeshBasicMaterial({color:new o.Color(ee[t].accent),transparent:!0,opacity:0,blending:o.AdditiveBlending}),q=new o.Mesh(new o.SphereGeometry(.0035,16,12),oe);n.add(q);let ye=new o.MeshBasicMaterial({color:new o.Color(ee[t].accent),transparent:!0,opacity:0,blending:o.AdditiveBlending}),be=new o.Mesh(new o.CircleGeometry(.012,32),ye);n.add(be),u.layers.enable(ue),a.layers.set(ue),h.layers.set(ue),b.traverse(J=>J.layers.set(ue));for(let J of C)J.layers.set(ue);return q.layers.set(ue),be.layers.set(ue),{scene:n,camera:u,head:b,body:S,bodyBundle:v,backlight:d,backlightBundle:f,eyeBundle:I,pupilMaterials:y,glassDomeBundle:N,eyeRigs:j,subSpheres:C,subBundles:g,lidBundles:[V,Z],keyLight:h,trails:w,earth:W,targetMarker:q,targetHalo:be,targetMat:oe,targetHaloMat:ye,appliedPreset:r}}function Gt(e,t){let i=Math.cos(e),r=Math.sin(e),c=Math.cos(t),n=Math.sin(t),u=new o.Vector3(i*c,r*c,n),a=new o.Vector3(-i*n,-r*n,c);return{u,v:a}}function Bt(e,t,i,r,c,n,u,a,b,h,s,f){let d=new o.Group;d.position.set(h,s,0),e.add(d);let v=new o.Mesh(new o.CircleGeometry(me,48),it(f));v.position.z=ke,v.renderOrder=-2,d.add(v);let S=new o.Mesh(new o.TorusGeometry(Ut,Kt,12,32),c);S.position.z=na,S.castShadow=!1,S.receiveShadow=!0,d.add(S);let I=new o.Mesh(new o.CircleGeometry(me,48),t.material);I.position.z=ke,d.add(I);let y=new o.Group;d.add(y);let P=new o.Mesh(new o.CircleGeometry(qr,32),i.irisGlowMat);P.position.z=ea,y.add(P);let K=new o.Mesh(new o.CircleGeometry(Wr,48),i.irisMat);K.position.z=ta,y.add(K);let N=new o.Mesh(new o.CircleGeometry(Jr,40),i.pupilFieldMat);N.position.z=ra,y.add(N);let V=[],Z=Ta,ae=Sa,X=[{geom:b,dx:-Dt,rotZ:.18},{geom:a,dx:0,rotZ:.42},{geom:b,dx:+Dt,rotZ:-.22}];for(let oe of X){let q=new o.Mesh(oe.geom,i.starMat);q.position.set(Z+oe.dx,ae,aa),q.rotation.z=oe.rotZ,y.add(q),V.push(q)}let M=new o.Mesh(new o.CircleGeometry(Qr,24),i.pupilDotMat);M.position.z=oa,y.add(M);let x=new o.Mesh(new o.CircleGeometry(ba,fa),ct(Zt));x.position.set(ha,ma,ia),y.add(x);let j=new o.Object3D;j.position.set(0,ca,_t),j.rotation.x=Xt,d.add(j);let C=new o.Mesh(n,r);C.position.set(0,At,0),C.castShadow=!1,C.receiveShadow=!0,C.renderOrder=1,j.add(C);let g=new o.Object3D;g.position.set(0,ua,_t),g.rotation.x=jt,d.add(g);let w=new o.Mesh(n,r);w.rotation.x=Math.PI,w.position.set(0,-At,0),w.castShadow=!1,w.receiveShadow=!0,w.renderOrder=1,g.add(w);let W=new o.Mesh(new o.CircleGeometry(la,48),u);return W.position.z=sa,W.renderOrder=2,d.add(W),d.scale.set(1,Ma,1),{group:d,bezel:S,pupilGroup:y,iris:K,irisGlow:P,pupilField:N,pupilDot:M,stars:V,catchPrimary:x,upperLidPivot:j,upperLid:C,lowerLidPivot:g,lowerLid:w,jitterScale:$r}}function qt(e){let t=Et(o,{radius:e.earthRadius,position:{x:e.earthCenter[0],y:e.earthCenter[1],z:e.earthCenter[2]},includeShadow:!1});return t.globe.receiveShadow=!1,t}function va(e,t){let i=he[t];e.earth.removeFrom(e.scene),e.earth.dispose(),e.earth=qt(i),e.earth.addTo(e.scene),e.camera.position.fromArray(i.cameraPos),e.camera.lookAt(new o.Vector3().fromArray(i.cameraTarget)),e.camera.fov=Zr(i.fov,e.camera.aspect),e.camera.updateProjectionMatrix(),e.appliedPreset=t}function Jt(e="cyan"){return{orbitSpeed:.5,subRadius:Yt,orbitPhaseAccum:0,eyeYaw:0,eyePitch:0,headPitch:0,headYaw:0,headRoll:0,jitterX:0,jitterY:0,jitterTargetX:0,jitterTargetY:0,jitterNextTime:0,blinkStartTime:-1,nextBlinkTime:1+Math.random()*2,wanderTargetX:0,wanderTargetY:0,wanderTimer:0,currentPupilColor:new o.Color(ee[e].accent),activeGesture:null,prevHeadPos:new o.Vector3,surpriseStart:-1,arrivalSquashStart:-1,lastStateKey:"IDLE",bodyScaleX:1,bodyScaleY:1,bodyScaleZ:1,gazeBias:0,userProximity:0,recoilZ:0}}function Qt(e,t,i){return e.activeGesture?!1:(e.activeGesture={kind:t,startTime:i},!0)}var ga=.5,R=(e,t,i)=>e+(t-e)*i,te=e=>Math.max(0,Math.min(1,e)),Ce=new o.Color,Ot=new o.Color,Lt=new o.Color,_=new o.Vector3,kt=new o.Vector3,re=new o.Vector3,Ft=new o.Vector3,Ae=new o.Vector3,Oe=new o.Vector3,se=new o.Vector3,Pa=.55,zt=.1,Ha=.5,wa=2,Le=.92,xa=-.025,Ia=.65,Ca=new Set(["CHATTING","TALKING","LISTENING"]);function $t(e,t,i){let{state:r,palette:c,scalePreset:n,flight:u,time:a,dt:b,mouseX:h,mouseY:s,reducedMotion:f}=i,d=Te[r],v=we(r),S=ee[c],I=he[n];e.appliedPreset!==n&&va(e,n);let y=gt(u,I,a,Ae),P=y==="out"||y==="back",K=Math.sin(a*.7)*.004;e.head.position.set(Ae.x,Ae.y+K,Ae.z),Oe.copy(e.head.position).project(e.camera);let N=e.camera.aspect>0?e.camera.aspect:1,V=(Oe.x-h)*N,Z=Oe.y-s,ae=Math.sqrt(V*V+Z*Z),X=te(1-(ae-zt)/(Pa-zt));t.userProximity=R(t.userProximity,X,.1);let M=te(1-(i.cursorActivityTime-Ha)/wa);t.gazeBias=R(t.gazeBias,M,.1);let x=!f&&t.userProximity>Le?(t.userProximity-Le)/(1-Le)*xa:0;t.recoilZ=R(t.recoilZ,x,.2),e.head.position.z+=t.recoilZ;let j=y==="atEarth"||y==="out"||n==="close";j?(Ie(I,Ft),re.copy(Ft)):re.copy(Mt);let C=j?I.earthRadius/.22:1;e.targetMarker.position.copy(re),e.targetHalo.position.copy(re),e.targetHalo.position.z+=5e-4;let g=null;if(t.activeGesture){let l=Se[t.activeGesture.kind],m=(a-t.activeGesture.startTime)/l.duration;m>=1?t.activeGesture=null:(kt.subVectors(re,e.head.position).normalize(),g=l.compute(m,{direction:kt,featureIsAtEarth:j,reducedMotion:f}))}e.bodyBundle.uniforms.uWarm.value.set(S.warm),e.bodyBundle.uniforms.uCool.value.set(S.cool),e.bodyBundle.uniforms.uBaseColor.value.set(S.base),e.bodyBundle.uniforms.uAccentColor.value.set(S.accent),e.bodyBundle.uniforms.uGlowColor.value.set(S.glow);for(let l of e.subBundles)l.uniforms.uWarm.value.set(S.warm),l.uniforms.uCool.value.set(S.cool);for(let l of e.lidBundles)l.uniforms.uWarm.value.set(S.warm),l.uniforms.uCool.value.set(S.cool);e.bodyBundle.uniforms.uTime.value=a,e.earth.update();let w=e.earth.sunDir,W=e.head.position;e.keyLight.position.set(W.x+w.x*.5,W.y+w.y*.5,W.z+w.z*.5);let oe=w.x*w.x+w.y*w.y;if(oe>1e-6){let l=1/Math.sqrt(oe);e.glassDomeBundle.uniforms.uStreakDir.value.set(w.x*l,w.y*l)}let q=f?Math.min(d.orbitSpeed,ga):d.orbitSpeed;t.orbitSpeed=R(t.orbitSpeed,q,.04);let ye=Yt*d.orbitRadiusScale;t.subRadius=R(t.subRadius,ye,.05),e.body.rotation.x=Math.sin(a*.5)*.05,e.body.rotation.z=Math.sin(a*.7)*.03;let be=d.pupilPulse&&!f?Math.sin(a*9)*.25+1:1,J=d.pupilBrightness*be,Me=1+t.userProximity*.15,ie=d.pupilSize*Me;for(let l of e.eyeRigs)l.pupilDot.scale.setScalar(R(l.pupilDot.scale.x,ie,.15)),l.irisGlow.scale.setScalar(l.pupilDot.scale.x*1.1);if((r==="TALKING"||r==="EXCITED"||r==="SURPRISED")&&!f){let l=1+Math.sin(a*4*Math.PI*2)*.05;for(let m of e.eyeRigs)m.catchPrimary.scale.setScalar(l)}else for(let l of e.eyeRigs)l.catchPrimary.scale.setScalar(R(l.catchPrimary.scale.x,1,.18));d.blinkInterval>0&&t.blinkStartTime<0&&a>=t.nextBlinkTime&&(t.blinkStartTime=a,t.nextBlinkTime=a+d.blinkInterval*(.65+Math.random()*.7));let _e=0;if(t.blinkStartTime>=0){let l=d.blinkDuration>0?d.blinkDuration:.14,m=(a-t.blinkStartTime)/l;if(m>=1)t.blinkStartTime=-1;else{let H=m<.5?m*2:(1-m)*2;_e=Math.sin(H*Math.PI*.5)}}let ze=0,Ne=0;r==="CONFUSED"&&!f&&(ze=Math.sin(a*12)*.03+Math.sin(a*19.3+1.1)*.02,Ne=Math.sin(a*10.5+1.7)*.03+Math.sin(a*17.1+.5)*.02);let Ye=t.userProximity*.03,tr=Math.min(Ye,d.upperLid*.5),rr=Math.min(Ye,d.lowerLid*.5),ar=Math.max(0,d.upperLid-tr)+ze,or=Math.max(0,d.lowerLid-rr)+Ne,Ue=Math.max(ar,_e),Ke=Math.max(or,_e*.35),Ve=l=>Math.sqrt(Math.max(0,l)),Xe=-t.headPitch*Ea,ir=R(Xt,pa,Ve(Ue))+Xe,nr=R(jt,da,Ve(Ke))+Xe;for(let l of e.eyeRigs)l.upperLidPivot.rotation.x=R(l.upperLidPivot.rotation.x,ir,.25),l.lowerLidPivot.rotation.x=R(l.lowerLidPivot.rotation.x,nr,.25);let sr=te((Ue-.35)/.25),lr=te((Ke-.35)/.25),pe=1-Math.max(sr,lr);Ce.set(S.accent),d.pupilColor&&(Ot.set(d.pupilColor),Ce.lerp(Ot,.65)),g&&g.pupilColor&&g.pupilFlash&&!f&&(Lt.set(g.pupilColor),Ce.lerp(Lt,g.pupilFlash)),t.currentPupilColor.lerp(Ce,.12),e.pupilMaterials.irisMat.color.copy(t.currentPupilColor),e.pupilMaterials.irisGlowMat.color.copy(t.currentPupilColor),e.pupilMaterials.irisMat.opacity=te(pe),e.pupilMaterials.irisGlowMat.opacity=te(.4*J*pe),e.pupilMaterials.pupilFieldUniforms.uOpacity.value=te(pe),e.pupilMaterials.pupilDotMat.opacity=te(pe),e.pupilMaterials.starMat.opacity=te(.85*pe);for(let l of e.eyeRigs){let m=l.catchPrimary.material;m.uniforms.uOpacity.value=Zt*te(pe)}let A=0,D=0;if(P){_.subVectors(u.endPos,e.head.position).normalize(),A=Math.atan2(_.x,_.z);let l=Math.sqrt(_.x*_.x+_.z*_.z);D=-Math.atan2(_.y,l)}else switch(r){case"CHATTING":case"TALKING":A=h*.55,D=-s*.35;break;case"LISTENING":A=h*.2,D=-s*.15+.05;break;case"POINTING":case"PRESENTING":{_.subVectors(re,e.head.position).normalize(),A=Math.atan2(_.x,_.z);let l=Math.sqrt(_.x*_.x+_.z*_.z);D=-Math.atan2(_.y,l),r==="PRESENTING"&&(A+=Math.sin(a*.9)*.06);break}case"THINKING":A=-.35,D=.3;break;case"EXCITED":A=Math.sin(a*3)*.4,D=Math.cos(a*2.3)*.25;break;case"SURPRISED":A=0,D=0;break;case"SLEEPY":A=Math.sin(a*.3)*.12,D=.18+Math.cos(a*.25)*.05;break;case"HAPPY":A=Math.sin(a*.5)*.18,D=Math.cos(a*.7)*.08;break;case"CURIOUS":A=Math.sin(a*.6)*.25,D=Math.cos(a*.4)*.15-.05;break;case"YES":case"NO":A=0,D=0;break;default:t.wanderTimer-=b,t.wanderTimer<=0&&(t.wanderTargetX=(Math.random()-.5)*.7,t.wanderTargetY=(Math.random()-.5)*.4,t.wanderTimer=2+Math.random()*2.5),A=t.wanderTargetX,D=t.wanderTargetY}if(!P&&!g&&!Ca.has(r)){let l=h*.4,m=-s*.3,H=t.gazeBias*Ia;A=R(A,l,H),D=R(D,m,H)}if(t.eyeYaw=R(t.eyeYaw,A,.14),t.eyePitch=R(t.eyePitch,D,.14),g&&g.head)t.headPitch=R(t.headPitch,0,.22),t.headYaw=R(t.headYaw,0,.22),t.headRoll=R(t.headRoll,0,.22),e.head.rotation.x=g.head.pitch??0,e.head.rotation.y=g.head.yaw??0,e.head.rotation.z=g.head.roll??0;else{let l=!P&&d.head==="nod"?Math.sin(a*5.5)*.22:0,m=!P&&d.head==="shake"?Math.sin(a*6)*.28:0,H=!P&&d.head==="tilt"?Math.sin(a*1.6)*.17:0;t.headPitch=R(t.headPitch,l,.18),t.headYaw=R(t.headYaw,m,.18),t.headRoll=R(t.headRoll,H,.1),e.head.rotation.x=t.headPitch,e.head.rotation.y=t.headYaw,e.head.rotation.z=t.headRoll}let De=f?0:d.pupilJitter;if(De>.01){if(a>=t.jitterNextTime){let l=.18-De*.13;t.jitterNextTime=a+l*(.6+Math.random()*.8);let m=.006*De;t.jitterTargetX=(Math.random()-.5)*2*m,t.jitterTargetY=(Math.random()-.5)*2*m}t.jitterX=R(t.jitterX,t.jitterTargetX,.35),t.jitterY=R(t.jitterY,t.jitterTargetY,.35)}else t.jitterX=R(t.jitterX,0,.2),t.jitterY=R(t.jitterY,0,.2);let cr=.018,ur=.013,pr=Math.sin(t.eyeYaw)*cr,dr=-Math.sin(t.eyePitch)*ur;for(let l of e.eyeRigs){let m=(pr+t.jitterX)*l.jitterScale,H=(dr+t.jitterY)*l.jitterScale;l.pupilGroup.position.x=m,l.pupilGroup.position.y=H}t.orbitPhaseAccum+=t.orbitSpeed*b;let Q=P?"orbit":d.subMode;e.subSpheres.forEach((l,m)=>{let H=t.subRadius,$=l.userData.phaseOffset,le=e.head.position;if(g){let E=g.subSpheres[m];l.position.set(le.x+E.x,le.y+E.y,le.z+E.z);return}let L=0,k=0,F=0;if(Q==="point")if(m===0){let E=a*.35%1,T=0;E<.25?T=E/.25:E<.65?T=1:E<.9&&(T=1-(E-.65)/.25),l.position.copy(le).lerp(re,T);return}else{let E=t.orbitPhaseAccum*1.8+$,T=Pt;L=Math.cos(E)*T,k=Math.sin(E*.7)*T*.3,F=Math.sin(E)*T}else if(Q==="trace")if(m===0){let E=a*.85,T=1+Math.sin(E*3)*.35,O=.055*C*T,G=.03*C*(2-T)*.6;l.position.set(re.x+Math.cos(E)*O,re.y+Math.sin(E)*G,re.z+Math.sin(E*.5)*.005*C);return}else{let E=t.orbitPhaseAccum*1+$,T=Pt;L=Math.cos(E)*T,k=Math.sin(E*.7)*T*.3,F=Math.sin(E)*T}else if(Q==="figure8"){let E=m===0?1:-1,T=t.orbitPhaseAccum*2.2*E+$,O=Math.cos(T),G=Math.sin(T),$e=1+G*G;L=H*1.2*O/$e,k=Math.sin(T*2)*.004,F=H*1.8*G*O/$e}else if(Q==="burst"){let E=a*1.3%1,T=E<.3?E/.3:1-(E-.3)/.7,O=H*(1+T*.7),G=t.orbitPhaseAccum*1.4+$;L=Math.cos(G)*O,k=Math.sin(G*.7)*O*.3,F=Math.sin(G)*O}else if(Q==="scatter"){let E=t.orbitPhaseAccum*1.2+$;L=Math.cos(E)*H,k=Math.sin(E*.7)*H*.3,F=Math.sin(E)*H}else if(Q==="listening"){let E=t.orbitPhaseAccum*1.5+$;L=(m===0?-1:1)*.018+Math.sin(E*1.3)*.004,k=-.01+Math.cos(E)*.003,F=-.08+Math.sin(E*.7)*.004}else if(Q==="cluster")if(m===0)se.set(-.032,-.048+Math.sin(a*.9)*.0015,.076+Math.sin(a*.7+1.1)*.001).applyQuaternion(e.head.quaternion),L=se.x,k=se.y,F=se.z;else{let E=t.orbitPhaseAccum*.35+$;se.set(.05+Math.cos(E)*.012,.055+Math.sin(E*.6)*.008,-.02+Math.sin(E*.9)*.015).applyQuaternion(e.head.quaternion),L=se.x,k=se.y,F=se.z}else if(Q==="confused"){let E=m===0?1.35:.72,T=t.orbitPhaseAccum*E+$,O=Math.sin(a*(m===0?.4:.55))*.25,G=Math.cos(a*(m===0?.28:.47))*.18;L=Math.cos(T)*H*(1+O),k=Math.sin(T*1.3)*H*.35+G*.025,F=Math.sin(T*.8)*H*.9}else if(Q==="nod"){let E=(m===0?-1:1)*.055,T=t.orbitPhaseAccum*.3+$;L=E+Math.sin(T)*.003,k=Math.sin(a*5.5)*.015,F=Math.cos(T)*.01}else if(Q==="shake"){let E=(m===0?-1:1)*.014;L=Math.sin(a*6)*.05,k=E,F=.02}else{let E=l.userData.orbitBasis,T=t.orbitPhaseAccum*2+$,O=Math.cos(T)*H,G=Math.sin(T)*H;L=E.u.x*O+E.v.x*G,k=E.u.y*O+E.v.y*G,F=E.u.z*O+E.v.z*G}l.position.set(le.x+L,le.y+k,le.z+F)}),St(e.trails,e.subSpheres,r,t.activeGesture?.kind??null,c,a,P?.6:0);let je=(r==="POINTING"||r==="PRESENTING")&&!P?1:0,Er=.55+Math.sin(a*3)*.15,hr=.35+Math.sin(a*2)*.2;e.targetMat.opacity=R(e.targetMat.opacity,je*Er,.12),e.targetHaloMat.opacity=R(e.targetHaloMat.opacity,je*hr,.12),e.targetMat.color.set(S.accent),e.targetHaloMat.color.set(S.accent);let mr=C*(1+Math.sin(a*2.5)*.15);e.targetHalo.scale.setScalar(mr),e.targetMarker.scale.setScalar(C);let Ze=e.head.position.x-t.prevHeadPos.x,We=e.head.position.y-t.prevHeadPos.y,qe=e.head.position.z-t.prevHeadPos.z,Je=Math.sqrt(Ze*Ze+We*We+qe*qe)/Math.max(b,1e-4);t.prevHeadPos.copy(e.head.position),r!==t.lastStateKey&&(v.surpriseGasp&&r==="SURPRISED"?t.surpriseStart=a:t.lastStateKey==="SURPRISED"&&(t.surpriseStart=-1),t.lastStateKey=r),(y==="rest"||y==="atEarth")&&t.arrivalSquashStart<0&&Je>.8&&(t.arrivalSquashStart=a);let Qe=a*v.breathRate*Math.PI*2,Ge=v.breathAmp*Math.sin(Qe),br=Qe*2,fr=v.hopAmp*Math.max(0,Math.sin(br)),ve=1+v.meltXZ-Ge*.3,fe=1+Ge+fr,ge=1+v.meltXZ-Ge*.3;if(P&&!f){let l=Math.min(Je*.08,.28);ge*=1+l,ve*=1-l*.5,fe*=1-l*.5}if(t.arrivalSquashStart>=0){let l=a-t.arrivalSquashStart;if(l>.35)t.arrivalSquashStart=-1;else{let m=Math.exp(-10*l)*Math.sin(18*l);fe*=1-.08*Math.max(0,m),ve*=1+.05*Math.max(0,m),ge*=1+.05*Math.max(0,m)}}if(t.surpriseStart>=0){let l=a-t.surpriseStart;if(l>1.2)t.surpriseStart=-1;else if(!f){let m=Math.exp(-5*l)*Math.cos(14*l);fe*=1+.12*m,ve*=1-.06*m,ge*=1-.06*m}}if(t.activeGesture?.kind==="affirm"){let l=(a-t.activeGesture.startTime)/Se.affirm.duration;l>.45&&l<.55&&(fe*=.96)}if(t.bodyScaleX=R(t.bodyScaleX,ve,.25),t.bodyScaleY=R(t.bodyScaleY,fe,.25),t.bodyScaleZ=R(t.bodyScaleZ,ge,.25),e.body.scale.set(t.bodyScaleX,t.bodyScaleY,t.bodyScaleZ),v.talkPulse&&!f){let l=1+.15*Math.sin(a*9);for(let m of e.subSpheres)m.scale.setScalar(l)}else for(let l of e.subSpheres)l.scale.setScalar(R(l.scale.x,1,.18))}var Re=he.close,Fe=Ie(Re).sub(new er.Vector3().fromArray(Re.earthCenter)),Aa=(e,t,i)=>{Re.earthCenter[0]=e-Fe.x,Re.earthCenter[1]=t-Fe.y,Re.earthCenter[2]=i-Fe.z};window.ORBIT={buildScene:Wt,createAnimationState:Jt,updateCharacter:$t,startGesture:Qt,createFlightState:vt,aim:Aa};})();
