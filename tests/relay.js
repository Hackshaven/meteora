// Stands in for Cloudflare's Realtime relay, so talks can be tested without it: a browser page that takes the presenter's
// screen and voice and passes them on. It answers the same few requests that src/talk.mjs makes.
const http=require('http');
module.exports=async(browser,port=8799)=>{const p=await browser.newPage(),seen=[];await p.goto('about:blank');
  await p.evaluate(()=>{const S=window.S={};let n=0;const full=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();pc.onicegatheringstatechange=()=>pc.iceGatheringState==='complete'&&r();setTimeout(r,1500)});
    window.api=async(method,path,b)=>{if(path==='/sessions/new'){const id='s'+ ++n;S[id]={pc:new RTCPeerConnection(),t:{}};return{sessionId:id}}
      const [,id,what]=path.match(/^\/sessions\/(\w+)\/?(.*)$/),s=S[id];if(!s)return{errorCode:'session_error'};
      if(!what)return{tracks:Object.keys(s.t).map(k=>({trackName:k,status:window.stale?'inactive':'active'}))};
      if(what==='tracks/new'&&b.sessionDescription){s.pc.ontrack=e=>{s.t[b.tracks.find(t=>t.mid===e.transceiver.mid).trackName]=e.track};await s.pc.setRemoteDescription(b.sessionDescription);await s.pc.setLocalDescription(await s.pc.createAnswer());await full(s.pc);return{sessionDescription:s.pc.localDescription.toJSON(),tracks:b.tracks}}
      if(what==='tracks/new'){const tx=b.tracks.map(t=>{const k=S[t.sessionId]?.t[t.trackName];return k?[s.pc.addTransceiver(k,{direction:'sendonly'}),t]:null});if(!tx.some(Boolean))return{tracks:[{errorCode:'not_found_track_error'}]};await s.pc.setLocalDescription(await s.pc.createOffer());await full(s.pc);return{requiresImmediateRenegotiation:true,sessionDescription:s.pc.localDescription.toJSON(),tracks:tx.map(y=>y?{...y[1],mid:y[0].mid}:{errorCode:'not_found_track_error'})}}
      if(what==='renegotiate'){await s.pc.setRemoteDescription(b.sessionDescription);return{}}
      if(what==='tracks/close'){for(const t of b.tracks)s.pc.getTransceivers().find(x=>x.mid===t.mid)?.stop();s.cut=1;return{tracks:b.tracks}}return{errorCode:'unknown'}}});
  const srv=http.createServer((q,r)=>{let t='';q.on('data',d=>t+=d).on('end',async()=>{const path=q.url.replace(/^\/apps\/\w+/,'');seen.push(q.method+' '+path);let o;try{o=await p.evaluate(([m,u,b])=>api(m,u,b),[q.method,path,t?JSON.parse(t):null])}catch(e){o={errorCode:e.message}}r.writeHead(o.errorCode?400:200,{'Content-Type':'application/json'});r.end(JSON.stringify(o))})}).listen(port,'127.0.0.1');
  return{seen,page:p,close:()=>{srv.close();return p.close()}}};
