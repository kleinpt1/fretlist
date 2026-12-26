/* Spotify sign-in (Authorization Code with PKCE, no server or secret) and the two reads Fretlist needs. */
const SP=(()=>{
 const id=FRETLIST_CONFIG.spotifyClientId.trim();
 const SCOPE='playlist-read-private playlist-read-collaborative';
 const KEY='fl_spotify',PENDING='fl_spotify_pending';
 const redirect=()=>location.origin+location.pathname.replace(/index\.html$/,'');
 const read=(k)=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const fail=(code,status)=>Object.assign(new Error('Spotify: '+code),{code,status});
 const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const random=n=>b64(crypto.getRandomValues(new Uint8Array(n)));

 async function login(ask){
  const verifier=random(64),state=random(16);write(PENDING,{verifier,state});
  const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:id,response_type:'code',redirect_uri:redirect(),scope:SCOPE,state,code_challenge_method:'S256',code_challenge:challenge,show_dialog:!!ask}));
 }
 async function token(body){
  const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(Object.assign({client_id:id},body))});
  if(!r.ok)throw fail(r.status===400||r.status===401?'signin':'token',r.status);
  const t=await r.json(),old=read(KEY)||{};
  write(KEY,{access:t.access_token,refresh:t.refresh_token||old.refresh,expires:Date.now()+(t.expires_in-60)*1000});
 }
 async function handleRedirect(){
  const q=new URLSearchParams(location.search);if(!q.has('code')&&!q.has('error'))return null;
  const p=read(PENDING);localStorage.removeItem(PENDING);history.replaceState(null,'',redirect());
  if(q.has('error'))return'denied';
  if(!p||p.state!==q.get('state'))return null;
  await token({grant_type:'authorization_code',code:q.get('code'),redirect_uri:redirect(),code_verifier:p.verifier});
  return'signed-in';
 }
 let refreshing=null;
 function refresh(){const t=read(KEY);if(!t||!t.refresh)return Promise.reject(fail('signin',401));
  return refreshing=refreshing||token({grant_type:'refresh_token',refresh_token:t.refresh}).finally(()=>{refreshing=null;});}
 async function get(path,retry=true){
  let t=read(KEY);if(!t)throw fail('signin',401);
  if(Date.now()>t.expires){await refresh();t=read(KEY);}
  const r=await fetch('https://api.spotify.com/v1'+path,{headers:{Authorization:'Bearer '+t.access}});
  if(r.status===401){if(!retry)throw fail('signin',401);await refresh();return get(path,false);}
  if(!r.ok)throw fail('api',r.status);
  return r.json();
 }
 async function all(path,limit){const out=[];for(let offset=0;;offset+=limit){const page=await get(path+'?limit='+limit+'&offset='+offset);out.push(...page.items);if(!page.next)return out;}}
 return{
  enabled:!!id,login,handleRedirect,signedIn:()=>!!read(KEY),logout:()=>{localStorage.removeItem(KEY);},
  me:async()=>(await get('/me')).id||'',
  playlists:async()=>(await all('/me/playlists',50)).filter(Boolean).map(p=>({id:p.id,name:p.name,total:(p.items||p.tracks||{}).total||0,snap:p.snapshot_id||''})),
  /* When a song was last added. New songs normally go at the end, so the last page is enough. */
  latest:async(pid,total)=>Math.max(0,...(await get('/playlists/'+encodeURIComponent(pid)+'/items?limit=50&offset='+Math.max(0,total-50))).items.map(x=>Date.parse(x&&x.added_at)||0)),
  tracks:async pid=>{const seen=new Set();return(await all('/playlists/'+encodeURIComponent(pid)+'/items',100)).map(x=>x&&(x.item||x.track))
   .filter(t=>t&&t.id&&t.type!=='episode'&&!seen.has(t.id)&&seen.add(t.id))
   .map(t=>({id:t.id,name:t.name,artist:(t.artists||[]).map(a=>a.name).join(', '),url:(t.external_urls||{}).spotify||''}));}
 };
})();
