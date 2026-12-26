/* ---------- Music helpers ---------- */
const NOTES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const IDX={C:0,'B#':0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,Fb:4,F:5,'E#':5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11,Cb:11};
function parseChord(c){const m=String(c).match(/^([A-G](?:#|b)?)([^\/]*)(?:\/([A-G](?:#|b)?))?$/);return m?{root:m[1],q:m[2],bass:m[3]||''}:null;}
function tpNote(n,s){return NOTES[(IDX[n]+s+120)%12];}
function transposeChord(c,s){if(!s)return c;const p=parseChord(c);if(!p)return c;return tpNote(p.root,s)+p.q+(p.bass?'/'+tpNote(p.bass,s):'');}

const SHAPES={C:'x32010',D:'xx0232',E:'022100',G:'320003',A:'x02220',Am:'x02210',Em:'022000',Dm:'xx0231',F:'133211',Bm:'x24432','F#m':'244222',Bb:'x13331',
 E7:'020100',A7:'x02020',D7:'xx0212',G7:'320001',C7:'x32310',B7:'x21202',Em7:'022033',Am7:'x02010',Dm7:'xx0211',
 Dsus4:'xx0233',Dsus2:'xx0230',Asus4:'x02230',Asus2:'x02200',A7sus4:'x02033',Esus4:'022200',Cadd9:'x32033',Cmaj7:'x32000',Fmaj7:'xx3210',Gmaj7:'320002',
 'D/F#':'200232','G/B':'x20003','C/G':'332010'};
const ESH={'':[0,2,2,1,0,0],m:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],sus4:[0,2,2,2,0,0]};
const ASH={'':[null,0,2,2,2,0],m:[null,0,2,2,1,0],'7':[null,0,2,0,2,0],m7:[null,0,2,0,1,0],maj7:[null,0,2,1,2,0],sus4:[null,0,2,2,3,0],sus2:[null,0,2,2,0,0]};
function parseShape(s){return s.split('').map(c=>c==='x'?'x':+c);}
function normQ(q){
 if(q===''||q==='maj')return '';
 if(q==='m7'||q==='min7')return 'm7';
 if(q==='maj7'||q==='M7')return 'maj7';
 if(q==='sus4'||q==='sus')return 'sus4';
 if(q==='sus2')return 'sus2';
 if(q.startsWith('7'))return '7';
 if(q.startsWith('m')&&!q.startsWith('maj'))return 'm';
 return '';
}
function shapeFor(name){
 if(SHAPES[name])return parseShape(SHAPES[name]);
 const p=parseChord(name); if(!p)return null;
 if(SHAPES[p.root+p.q])return parseShape(SHAPES[p.root+p.q]);
 const q=normQ(p.q);
 if(SHAPES[p.root+q])return parseShape(SHAPES[p.root+q]);
 const r=IDX[p.root];
 const ef=((r-4+12)%12)||12, af=((r-9+12)%12)||12;
 const useE=!!ESH[q]&&(!ASH[q]||ef<=af);
 const off=useE?ESH[q]:ASH[q]; const base=useE?ef:af;
 return off.map(o=>o===null?'x':o+base);
}
function diagramSVG(frets,w){
 w=w||64;
 if(!frets)return '<div style="width:'+w+'px;height:'+Math.round(w*1.2)+'px;display:grid;place-items:center;color:#8a94a6;font-size:11px">no diagram</div>';
 const nums=frets.filter(f=>f!=='x'&&f>0);
 const max=nums.length?Math.max(...nums):0,min=nums.length?Math.min(...nums):0;
 const start=max<=4?1:min; const rows=Math.max(4,max-start+1);
 const W=68,x0=9,dx=9.2,y0=18,dy=13,H=y0+rows*dy+6;
 let s='<svg viewBox="0 0 '+W+' '+H+'" width="'+w+'" height="'+Math.round(w*H/W)+'" aria-hidden="true">';
 for(let i=0;i<6;i++){const x=x0+i*dx;s+='<line x1="'+x+'" y1="'+y0+'" x2="'+x+'" y2="'+(y0+rows*dy)+'" stroke="#3a4252" stroke-width="1"/>';}
 for(let r=0;r<=rows;r++){const y=y0+r*dy,nut=(r===0&&start===1);s+='<line x1="'+x0+'" y1="'+y+'" x2="'+(x0+5*dx)+'" y2="'+y+'" stroke="'+(nut?'#f1f4f8':'#3a4252')+'" stroke-width="'+(nut?3:1)+'"/>';}
 if(start>1)s+='<text x="'+(x0+5*dx+3)+'" y="'+(y0+dy*0.5+3)+'" font-size="8" fill="#8a94a6" font-family="Inter,sans-serif">'+start+'</text>';
 frets.forEach((f,i)=>{const x=x0+i*dx;
  if(f==='x')s+='<text x="'+x+'" y="'+(y0-5)+'" font-size="9" text-anchor="middle" fill="#8a94a6" font-family="Inter,sans-serif">×</text>';
  else if(f===0)s+='<circle cx="'+x+'" cy="'+(y0-8)+'" r="2.6" fill="none" stroke="#8a94a6" stroke-width="1"/>';
  else s+='<circle cx="'+x+'" cy="'+(y0+(f-start+0.5)*dy)+'" r="3.7" fill="#4da3ff"/>';});
 return s+'</svg>';
}



/* ---------- Icons ---------- */
function ic(p,s){s=s||20;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
const IC={search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 6l-6 6 6 6"/>',check:'<path d="M5 12l5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',next:'<path d="M9 6l6 6-6 6"/>'};
const PLAY='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>';

/* ---------- Data ---------- */
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const FRESH=()=>({signedIn:false,sets:[],custom:{},userSongs:[],remote:{},prefs:{},tracks:{},playlists:[]});
let D=store.get('fl_data',FRESH());if(!D.remote)D.remote={};if(!D.prefs)D.prefs={};if(!D.tracks)D.tracks={};if(!D.playlists)D.playlists=[];D.sets.forEach(st=>{st.origin=st.origin||{};st.hidden=st.hidden||[];st.isNew=st.isNew||{};});
function save(){store.set('fl_data',D);}
const active=()=>!!(D.guest||(SP.enabled?SP.signedIn():D.signedIn));
const S={view:active()?'home':'welcome',setId:null,songId:null,queue:[],qi:0,transpose:0,size:22,scroll:0,target:null,pending:null,from:'home',editFor:null,q:''};

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
const LIVE=SP.enabled;
let SPOTIFY=LIVE?(D.playlists||[]):DEMO_PLAYLISTS;
/* Spotify titles carry version tags ("Houdini - RAC Remix"). Split them off so chords can be matched to the song. */
function splitTitle(raw){const i=raw.indexOf(' - ');return i>0?{title:raw.slice(0,i).trim(),ver:raw.slice(i+3).trim()}:{title:raw,ver:''};}
const titleKeys=t=>[norm(t),norm(t.replace(/\([^)]*\)|\[[^\]]*\]/g,' '))].filter(Boolean);
const matchCache={};
function matchSong(t){
 const k=t.title+'|'+t.artist;if(k in matchCache)return matchCache[k];
 const keys=titleKeys(t.title),artists=t.artist.split(', ').map(norm).filter(Boolean);
 return matchCache[k]=CATALOG.find(c=>{const a=norm(c.artist);return titleKeys(c.title).some(x=>keys.includes(x))&&artists.some(x=>a.includes(x)||x.includes(a));})||null;
}
function trackSong(t){
 const m=matchSong(t);const s=m?Object.assign({},m,t):Object.assign({},t);
 if(s.sections&&!s.orig&&/remix|mix|live|edit/i.test(t.ver))s.orig='Chords from the original';
 return s;
}
function getSong(id){if(D.tracks[id])return trackSong(D.tracks[id]);return catalogSong(id);}
function catalogSong(id){return CATALOG.find(s=>s.id===id)||D.userSongs.find(s=>s.id===id);}
function chordsOf(s){if(!s)return null;const c=D.custom[s.id];if(c)return c.sections;return s.sections||null;}
function songMeta(s){const c=D.custom[s.id]||{};return{key:s.key||'',capo:(c.sections?c.capo:s.capo)||0,level:s.level||(c.sections?'Custom':''),strum:s.strum||''};}
function getSet(id){return D.sets.find(x=>x.id===id);}
function status(set,id){if(Date.now()-(set.added[id]||0)<1500)return'finding';return chordsOf(getSong(id))?'ready':'soon';}
function anyFinding(set){return set.songs.some(id=>status(set,id)==='finding');}
const ARTC=['#2d5bd1','#7a4fd6','#c2466e','#cf7a26','#24877a','#3f76a6','#a8483a','#5b67cf','#3d8b4f','#9c4d86','#2b6f9e','#8a5a2b'];
function hash(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;}

const TINTS=['#1b3566','#4a2a1c','#123f3b','#33265e','#5a2440','#2a4a1c','#1f3f5a','#4a3a12'];
function cover(set,size,fs){return '<div class="cover" style="width:'+size+'px;height:'+size+'px;background:'+TINTS[hash(set.id+set.name)%TINTS.length]+'"><span style="font-size:'+fs+'px">'+esc(set.name)+'</span></div>';}
const SPOTI='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 9c4-1.5 8-1 12 1M7 13c3-1 6-.6 9 .8M8 16.5c2-.6 4-.4 6 .5"/></svg>';
const SHUF='<path d="M4 7h3c4 0 6 10 10 10h3M4 17h3c1.5 0 2.7-1.4 3.7-3.2M14 9.2C15 7.6 16 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/>';
const MORE='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const HOMEI='<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>';

function origin(set,id){return set.origin[id]||(set.source==='spotify'?'spotify':'you');}
function ago(ts){if(!ts)return'never';const m=Math.round((Date.now()-ts)/60000);return m<1?'just now':m<60?m+' min ago':Math.round(m/60)+' hr ago';}
let undoT=null;function undoToast(msg,fn){S.undoFn=fn;document.getElementById('undomsg').textContent=msg;const u=document.getElementById('undo');u.classList.add('show');clearTimeout(undoT);undoT=setTimeout(()=>{u.classList.remove('show');S.undoFn=null;},5000);}
let wake=null;async function wakeOn(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}}catch(e){wake=null;}}
function wakeOff(){try{if(wake)wake.release();}catch(e){}wake=null;}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.view==='song')wakeOn();});


function loadPrefs(){const p=D.prefs[S.songId]||{};S.transpose=p.tp||0;S.size=p.size||22;}
function savePrefs(){D.prefs[S.songId]={tp:S.transpose,size:S.size};save();}
function chordText(secs){return secs.map(s=>'['+s.name+']\n'+s.lines.join('\n')).join('\n');}
function readyCount(set){return set.songs.filter(id=>status(set,id)==='ready').length;}
function readyText(set){
 const n=set.songs.length;if(!n)return '<span>No songs yet</span>';
 const f=set.songs.filter(id=>status(set,id)==='finding').length;
 if(f)return '<span class="rdy find">Finding chords for '+f+' song'+(f>1?'s':'')+'…</span>';
 const r=readyCount(set);
 if(r===n)return '<span class="rdy">'+ic(IC.check,13)+'All '+n+' ready to play</span>';
 return '<span class="rdy">'+r+' of '+n+' ready to play</span>';
}
function srcText(set){return set.source==='spotify'?'<span style="display:inline-flex;align-items:center;gap:3px">'+SPOTI+'Spotify</span>':'<span>My set</span>';}
const SAMPLE=['heavensdoor','standbyme','threebirds','letitbe','wonderwall','wagonwheel'];
function vWelcome(){
 return '<div class="welcome"><div class="big hf"><span>Fret</span>list</div><p class="lead">Play the songs you already love.</p>'+
 (S.notice?'<div class="notice" role="status">'+esc(S.notice)+'</div>':'')+
 '<div class="steps"><div class="step"><b>1</b>Pick songs from your Spotify playlists</div><div class="step"><b>2</b>Add chords once by pasting a chord sheet</div><div class="step"><b>3</b>Play them anytime, one after another</div></div>'+
 '<button class="btn white block" data-act="signin">Continue with Spotify</button><button class="btn ghost block" style="margin-top:10px" data-act="sample">'+(D.sets.length?'Open my saved sets':'Try a sample set')+'</button><p class="foot">'+(LIVE?'Spotify sign-in is invite-only for now. Anyone can try the sample. Fretlist only reads your playlists and never changes them.':'Demo mode: sign-in is simulated, with a copy of one real playlist.')+'</p></div>';
}

function plPreview(p){return (p.songs||[]).slice(0,3).map(id=>esc((getSong(id)||{}).title||'')).join(' · ');}
function plTotal(p){return p.songs?p.songs.length:p.total;}
function plOf(set){return SPOTIFY.find(p=>p.id===set.spId);}
/* ---------- Live Spotify ---------- */
function storeTracks(list){list.forEach(t=>{const v=splitTitle(t.name);D.tracks[t.id]={id:t.id,title:v.title,ver:v.ver,artist:t.artist,url:t.url};});return list.map(t=>t.id);}
async function loadPlaylists(){const old=D.playlists;D.playlists=(await SP.playlists()).map(p=>{const o=old.find(x=>x.id===p.id)||{};return Object.assign(p,{songs:o.songs||null,songsSnap:o.songsSnap,latest:o.latest||0,latestSnap:o.latestSnap});}).sort((a,b)=>b.latest-a.latest);SPOTIFY=D.playlists;save();}
/* Finds the playlists you added songs to most recently and loads their songs ahead of time.
   Spotify doesn't give playlist dates, so this looks at when songs were added. Unchanged playlists are not checked again. */
const RECENT=3,CHECK=20;
async function loadRecent(){
 const list=D.playlists,todo=list.slice(0,CHECK).filter(p=>p.total&&(!p.latestSnap||p.latestSnap!==p.snap));
 const one=async p=>{try{p.latest=await SP.latest(p.id,p.total);}catch(e){if(e.code==='signin'||e.status===429)throw e;p.latest=0;}p.latestSnap=p.snap;};
 for(let i=0;i<todo.length;i+=4)await Promise.all(todo.slice(i,i+4).map(one));
 list.sort((a,b)=>b.latest-a.latest);D.recent=list.filter(p=>p.latest).slice(0,RECENT).map(p=>p.id);save();
 for(const id of D.recent)await loadPlaylist(id);
}
function recentPlaylists(){return (D.recent||[]).map(id=>SPOTIFY.find(p=>p.id===id)).filter(p=>p&&p.songs&&!D.sets.some(s=>s.spId===p.id));}
async function loadPlaylist(id,force){const p=SPOTIFY.find(x=>x.id===id);if(!force&&p.songs&&p.snap&&p.songsSnap===p.snap)return p;p.songs=storeTracks(await SP.tracks(id));p.songsSnap=p.snap;save();return p;}
/* One way: Spotify to Fretlist. Songs saved in Spotify since the last sync join the set. Songs you skipped or hid stay out. */
async function syncSet(set,force){
 const before=D.remote[set.spId]||[];const p=plOf(set);if(!p)return null;
 const now=(await loadPlaylist(set.spId,force)).songs;let added=0,removed=0;
 now.forEach(x=>{if(!before.includes(x)&&!set.songs.includes(x)&&!set.hidden.includes(x)){set.songs.push(x);set.added[x]=0;set.origin[x]='spotify';set.isNew[x]=true;added++;}});
 set.songs=set.songs.filter(x=>{const keep=origin(set,x)==='you'||now.includes(x);if(!keep)removed++;return keep;});
 set.lastSync=Date.now();save();return{added,removed};
}
async function syncAll(){
 await loadPlaylists();const base=JSON.parse(JSON.stringify(D.remote));
 for(const set of D.sets.filter(s=>s.source==='spotify')){if(base[set.spId])D.remote[set.spId]=base[set.spId];await syncSet(set);}
 D.sets.forEach(s=>{const p=plOf(s);if(p&&p.songs)D.remote[s.spId]=p.songs.slice();});save();
}
function spotifyError(e){
 if(e&&e.code==='signin'){SP.logout();go('welcome');S.notice='Your Spotify session ended. Sign in again to sync. Your sets are safe.';render();return;}
 if(e&&e.status===403&&!D.playlists.length){SP.logout();S.notice='This Spotify account isn\u2019t on the invite list yet. You can still try a sample set.';go(D.guest?'home':'welcome');if(D.guest)toast('This Spotify account isn\u2019t on the invite list yet.');return;}
 toast(e&&e.status===403?'Spotify said no. Is this account added to the app\u2019s user list?':e&&e.status===429?'Spotify is busy. Try again in a minute.':'Couldn\u2019t reach Spotify. Try again.');
}
/* Signing out puts everything away under that Spotify account. Signing in to the same account brings it back.
   'unknown' means the account name was never loaded, so the next sign-in picks it up. */
const AWAY='fl_away';
function putAway(){const away=store.get(AWAY,{});away[D.owner||'unknown']=D;store.set(AWAY,away);D=FRESH();save();SPOTIFY=LIVE?D.playlists:DEMO_PLAYLISTS;Object.assign(S,{setId:null,songId:null,queue:[],target:null,q:'',draft:null,fill:null,songFrom:'',justSaved:''});store.set(FILL,null);}
function bringBack(owner){
 if(D.owner&&owner&&D.owner!==owner)putAway();
 const away=store.get(AWAY,{}),key=away[owner]?owner:away.unknown?'unknown':'';
 if(key){const now=D,b=Object.assign(FRESH(),away[key]);
  b.sets=b.sets.concat(now.sets.filter(s=>!b.sets.some(x=>x.id===s.id||(s.name==='Sample set'&&x.name===s.name))));
  b.custom=Object.assign({},now.custom,b.custom);b.userSongs=b.userSongs.concat(now.userSongs.filter(s=>!b.userSongs.some(x=>x.id===s.id)));
  D=b;SPOTIFY=LIVE?D.playlists:DEMO_PLAYLISTS;delete away[key];store.set(AWAY,away);}
 D.owner=owner||D.owner||'';D.signedIn=true;D.guest=false;save();
}
async function boot(){
 if(!LIVE){if(S.view==='home'&&resumeFill())S.view='paste';render();navInit();return;}
 try{const r=await SP.handleRedirect();
  if(r==='denied'){S.view=D.guest?'home':'welcome';render();navInit();toast('Spotify sign-in was cancelled.');return;}
  if(!SP.signedIn()&&!D.signedIn&&D.sets.some(s=>s.source==='spotify'))putAway(); /* signed out before sets were hidden */
  if(!SP.signedIn()){S.view=D.guest?(resumeFill()?'paste':'home'):'welcome';render();navInit();return;}
  if(r==='signed-in'||!D.owner){if(r==='signed-in'){S.view='connecting';render();navInit();}let me='';try{me=await SP.me();}catch(e){if(e.code==='signin'||e.status===403)throw e;}if(r==='signed-in')bringBack(me);else{D.owner=me;}}
  D.signedIn=true;D.guest=false;save();
  if(r==='signed-in'||!D.sets.length){S.view='connecting';render();navInit();await syncAll();await loadRecent();go(D.sets.length?'home':'onboard');}
  else{S.view=resumeFill()?'paste':'home';render();navInit();await syncAll();if(S.view==='home')render();await loadRecent();if(S.view==='home')render();}
 }catch(e){if(S.view==='connecting')go(D.sets.length?'home':'welcome');spotifyError(e);}
}
function pickList(){const p=SPOTIFY.find(x=>x.id===S.pickPl);if(!p)return[];const st=S.pickSet?getSet(S.pickSet):null;return p.songs.filter(id=>!st||!st.songs.includes(id));}
function pickCount(){return pickList().filter(id=>S.picked[id]).length;}
function pickLabel(){const n=pickCount();return n?(S.pickSet?'Add ':'Make a set with ')+n+' song'+(n>1?'s':''):'Pick at least one song';}
function openPicker(plId,setId){S.pickPl=plId;S.pickSet=setId||null;S.pickBack=S.view;S.pickReady=false;S.pickMode='';S.sugErr='';S.showSkip=false;S.picked={};if(!setId)SPOTIFY.find(x=>x.id===plId).songs.forEach(id=>{if(chordsOf(getSong(id)))S.picked[id]=true;});go('picker');}
function pickRow(id,why){const s=getSong(id),on=!!S.picked[id],r=!!chordsOf(s);return '<button class="setrow" style="padding:11px 14px" data-act="picksong" data-id="'+esc(id)+'" aria-pressed="'+on+'"><span style="flex:1;min-width:0"><span style="display:block;font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(s.title)+'</span><span class="songs" style="display:block">'+esc(s.artist)+(s.ver?' · '+esc(s.ver):'')+'</span>'+(why?'<span class="why">'+esc(why)+'</span>':'')+'</span>'+(r?'<span class="badge ready">Chords</span>':s.tab?'<span class="badge soon">Better as tab</span>':'')+'<span class="iconbtn '+(on?'on':'')+'" aria-hidden="true">'+ic(on?IC.check:IC.plus,18)+'</span></button>';}
function vPicker(){
 const p=SPOTIFY.find(x=>x.id===S.pickPl);if(!p)return vHome();if(S.pickMode==='ai')return vSuggested(p);
 const all=pickList();const ready=all.filter(id=>chordsOf(getSong(id)));const list=S.pickReady?ready:all;
 let h='<button class="back" data-act="pickback">'+ic(IC.back,18)+'Back</button><h1 class="title">Which songs do you want to play?</h1><p class="hint">'+(S.pickSet?'These songs from '+esc(p.name)+' aren’t in your set yet.':esc(p.name)+' has '+p.songs.length+' songs. '+(ready.length?'The ones with chords are already picked. For any others, you\u2019ll paste a chord sheet next.':'None have chords yet. Pick the ones you want to play, then paste a chord sheet for each.'))+'</p>';
 if(S.sugErr)h+='<div class="needcard" role="status"><div><b>Suggestions didn\u2019t load</b><span>'+esc(S.sugErr)+'</span></div><button data-act="suggest">Try again</button></div>';
 else if(Suggest.on()&&all.length>3)h+='<button class="sugcard" data-act="suggest">'+ic('<path d="M4 7h9M4 12h6M4 17h9"/><path d="M15 13l3 3 4-6"/>',26)+'<span><b>Suggest songs for guitar</b><span>AI sorts the list. You choose.</span></span>'+ic(IC.next,20)+'</button>';
 h+='<div class="seg"><button class="'+(S.pickReady?'':'on')+'" data-act="pickfilter" data-v="all">All '+all.length+'</button><button class="'+(S.pickReady?'on':'')+'" data-act="pickfilter" data-v="ready">With chords '+ready.length+'</button></div>';
 if(!list.length)return h+'<div class="card empty" style="margin-top:16px"><h3>Nothing left here</h3><p class="hint">Every song with chords is already in your set.</p></div>';
 return h+'<div class="card" style="margin-top:16px">'+list.map(id=>pickRow(id)).join('')+'</div>';
}
/* ---------- AI suggestions ---------- */
const LEVELS=[['beginner','Beginner','Open chords like G, C and D'],['comfortable','Comfortable','Chord changes are easy, barre chords are okay'],['advanced','Advanced','Give me anything']];
const levelName=()=>(LEVELS.find(l=>l[0]===D.level)||['','Not set'])[1];
function sugFor(plId){const c=D.sug&&D.sug[plId];return c&&c.level===D.level?c.map:{};}
function vSuggested(p){
 const map=sugFor(p.id),all=pickList(),of=g=>all.filter(id=>(map[id]||{g:'maybe'}).g===g),great=of('great'),maybe=of('maybe'),skip=of('skip');
 let h='<button class="back" data-act="picklist">'+ic(IC.back,18)+'Full list</button><h1 class="title">'+(great.length?great.length+' song'+(great.length>1?'s look':' looks')+' great on guitar':'No clear winners here')+'</h1><p class="hint">'+(great.length?'These are AI suggestions from '+esc(p.name)+', so change anything you like.':'AI didn\u2019t find an easy fit in '+esc(p.name)+'. You can still pick any song.')+'</p>';
 if(great.length)h+='<h2 class="stepname">Great on guitar</h2><div class="card">'+great.map(id=>pickRow(id)).join('')+'</div>';
 if(maybe.length)h+='<h2 class="stepname">Could work</h2><div class="card">'+maybe.map(id=>pickRow(id,(map[id]||{}).why||'Not checked')).join('')+'</div>';
 if(skip.length)h+='<div class="card" style="margin-top:24px"><button class="setrow" data-act="showskip" aria-expanded="'+!!S.showSkip+'"><span style="flex:1"><span style="display:block;font-weight:700;font-size:16px">Probably skip</span><span class="songs" style="display:block">'+skip.length+' song'+(skip.length>1?'s':'')+' that need more than a guitar</span></span><span class="pickword">'+(S.showSkip?'Hide':'Show')+'</span></button>'+(S.showSkip?skip.map(id=>pickRow(id)).join(''):'')+'</div>';
 return h;
}
function vLevel(){
 const pick=S.levelPick||D.level||'comfortable',acct=S.levelFrom==='home';
 return '<button class="back" data-act="levelback">'+ic(IC.back,18)+'Back</button><h1 class="title" style="margin-top:14px">How do you play?</h1><p class="hint">'+(acct?'This changes which songs we suggest.':'We\u2019ll only ask once. You can change it in Account.')+'</p><div style="display:grid;gap:12px;margin-top:22px">'+
 LEVELS.map(([k,n,d])=>'<button class="level" data-act="levelpick" data-v="'+k+'" aria-pressed="'+(pick===k)+'"><span><b>'+n+'</b><span>'+d+'</span></span>'+(pick===k?ic(IC.check,24):'')+'</button>').join('')+'</div>'+
 (acct?'':'<p class="hint" style="margin-top:28px;text-align:center">We send only the song titles, artists and your level to '+(Suggest.where()==='claude'?'Claude. It uses your Claude plan.':'an AI service.')+'</p>')+
 '<button class="btn block" style="margin-top:'+(acct?28:8)+'px" data-act="levelsave">'+(acct?'Save':'Suggest songs')+'</button>';
}
function vSorting(){return '<div class="sorting"><div class="strings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><h1 class="title">Checking '+S.sortCount+' song'+(S.sortCount>1?'s':'')+'</h1><p class="hint" role="status">Looking for ones that work with just a guitar. This can take up to a minute.</p><button class="btn ghost block" style="margin-top:28px" data-act="sortcancel">Pick them myself</button></div>';}
let sorting=null;
async function suggest(){
 const plId=S.pickPl,p=SPOTIFY.find(x=>x.id===plId);if(!p)return;if(sorting){sorting.abort();sorting=null;}S.sugErr='';
 if(!D.level){S.levelFrom='picker';S.levelPick='';go('level');return;}
 const have=sugFor(plId),need=pickList().filter(id=>!have[id]).map(getSong).filter(Boolean);
 const show=()=>{S.pickMode='ai';S.showSkip=false;const m=sugFor(plId);S.picked={};pickList().forEach(id=>{if((m[id]||{}).g==='great')S.picked[id]=true;});go('picker');};
 if(!need.length){show();return;}
 S.sortCount=need.length;const mine=sorting=new AbortController();go('sorting');
 try{const got=await Suggest.run(need,D.level,mine.signal);
  D.sug=D.sug||{};D.sug[plId]={level:D.level,map:Object.assign({},have,got)};save();
  if(sorting===mine&&S.view==='sorting'){sorting=null;show();}
 }catch(e){if(sorting===mine&&S.view==='sorting'&&!mine.signal.aborted){sorting=null;S.pickMode='';
   S.sugErr=e&&e.code==='rate_limited'?'You\u2019ve hit a usage limit. Try again later, or pick songs below.':e&&(e.code==='not_granted'||e.code==='consent_denied')?'AI wasn\u2019t allowed. You can still pick songs below.':'You can still pick songs below.';go('picker');}}
 finally{if(sorting===mine)sorting=null;}
}
/* How often people agree with the AI: what they kept, and what they added that it missed. */
function noteSuggestions(plId,chosen){const m=sugFor(plId),great=pickList().filter(id=>(m[id]||{}).g==='great');(D.sugLog=D.sugLog||[]).push({suggested:great.length,kept:great.filter(id=>chosen.includes(id)).length,added:chosen.filter(id=>!great.includes(id)).length});}
function sugScore(){const t={suggested:0,kept:0,added:0};(D.sugLog||[]).forEach(x=>{t.suggested+=x.suggested;t.kept+=x.kept;t.added+=x.added;});return t;}
function vOnboard(){
 let h='<div style="padding-top:10px"><span class="badge ready">Connected to Spotify</span><h1 class="title" style="margin-top:14px">Start with a playlist</h1><p class="hint">Next, you’ll pick the songs you want to play on guitar.</p></div>';
 if(!SPOTIFY.length)h+='<div class="card empty"><h3>No playlists found</h3><p class="hint">Make a playlist in Spotify, then come back.</p></div>';
 h+='<div class="card" style="margin-top:14px">'+SPOTIFY.map(p=>{return '<button class="setrow" data-act="follow" data-id="'+p.id+'">'+cover({id:p.id,name:p.name},56,10)+'<div style="flex:1;min-width:0"><div class="nm">'+esc(p.name)+'</div><div class="songs">'+plPreview(p)+'</div><div class="st">'+plTotal(p)+' songs</div></div><span aria-hidden="true" style="color:var(--muted);font-size:22px">›</span></button>';}).join('')+'</div>';
 h+='<div style="display:flex;flex-direction:column;gap:10px;margin-top:18px"><button class="btn ghost block" data-act="skiponboard">Skip, I’ll start a set myself</button></div>';
 return h;
}
function vDone(){
 const st=getSet(S.setId);
 return '<div class="connecting" style="text-align:center"><div style="width:72px;height:72px;border-radius:36px;background:rgba(77,163,255,.14);color:var(--accent);display:grid;place-items:center">'+ic(IC.check,34)+'</div><h1 class="hf" style="font-size:30px;margin:4px 0 0;color:var(--text)">Set complete</h1><div>You played '+S.queue.length+' song'+(S.queue.length>1?'s':'')+(st?' from '+esc(st.name):'')+'.</div>'+
 '<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px;margin-top:10px"><button class="btn block" data-act="replay">'+PLAY+'Play again</button><button class="btn ghost block" data-act="toset">Back to set</button></div></div>';
}
function vConnecting(){return '<div class="connecting"><div class="spinner"></div><div>Connecting to Spotify…</div></div>';}
function header(){
 return '<div class="top"><div class="logo hf"><span>Fret</span>list</div><div style="display:flex;gap:8px"><button class="iconbtn" data-act="search" aria-label="Search songs">'+ic(IC.search)+'</button><button class="avatar" data-act="account" aria-label="Account">You</button></div></div>';
}
function vHome(){
 let h=header()+'<h1 class="title">Your sets</h1>';
 const f=S.filter||'all';
 h+='<div class="seg">'+[['all','All'],['mine','Mine'],['spotify','Spotify']].map(([k,l])=>'<button class="'+(f===k?'on':'')+'" data-act="filter" data-v="'+k+'">'+l+'</button>').join('')+'</div>';
 const list=D.sets.filter(st=>f==='all'||(f==='mine'?st.source!=='spotify':st.source==='spotify'));
 if(list.length){
  h+='<div class="card" style="margin-top:16px">'+list.map(st=>{const names=st.songs.slice(0,3).map(id=>(getSong(id)||{}).title).filter(Boolean).join(' · ');
   return '<button class="setrow" data-act="openset" data-id="'+st.id+'">'+cover(st,60,11)+'<div style="flex:1;min-width:0"><div class="nm">'+esc(st.name)+'</div><div class="songs">'+(names?esc(names):'Add some songs')+'</div><div class="st">'+readyText(st)+'<span>·</span>'+srcText(st)+'</div></div><span aria-hidden="true" style="color:var(--muted);font-size:22px">›</span></button>';}).join('')+'</div>';
 } else h+='<div class="card empty" style="margin-top:16px"><h3>'+(f==='all'?'Start your first set':'No sets here yet')+'</h3><p class="hint">Pick songs from a Spotify playlist, or start a set from scratch.</p></div>';
 const rec=f==='mine'||(LIVE&&!SP.signedIn())?[]:recentPlaylists();
 if(rec.length)h+='<div class="sectionlabel"><span>Recent in Spotify</span></div><div class="card">'+rec.map(p=>{const n=p.songs.filter(id=>chordsOf(getSong(id))).length;return '<button class="setrow" data-act="follow" data-id="'+esc(p.id)+'">'+cover(p,60,11)+'<div style="flex:1;min-width:0"><div class="nm">'+esc(p.name)+'</div><div class="songs">'+plPreview(p)+'</div><div class="st">'+p.songs.length+' songs'+(n?' · '+n+' with chords':'')+'</div></div><span class="pickword">Pick songs</span></button>';}).join('')+'</div>';
 h+='<div class="bigrow"><button class="btn" style="flex:1" data-act="newset">'+ic(IC.plus,18)+'New set</button><button class="btn ghost" style="flex:1" data-act="followsheet">Add from Spotify</button></div>';
 return h;
}
function songRow(set,id,i){
 const s=getSong(id);if(!s)return'';const st=status(set,id);
 const tags=(set.source==='spotify'&&origin(set,id)==='you'?'<span class="tag you">Added by you</span>':'')+(set.isNew[id]?'<span class="tag new">New</span>':'');
 const num='<span class="num">'+(i+1)+'</span>';
 if(S.edit){
  return '<div class="srow">'+num+'<div style="flex:1;min-width:0"><span class="t">'+esc(s.title)+tags+'</span><span class="a">'+esc(s.artist)+'</span></div>'+
  '<button class="editbtn" data-act="mvup" data-id="'+esc(id)+'" aria-label="Move '+esc(s.title)+' up" '+(i===0?'disabled':'')+'>'+ic('<path d="M6 15l6-6 6 6"/>',18)+'</button>'+
  '<button class="editbtn" data-act="mvdown" data-id="'+esc(id)+'" aria-label="Move '+esc(s.title)+' down" '+(i===set.songs.length-1?'disabled':'')+'>'+ic('<path d="M6 9l6 6 6-6"/>',18)+'</button>'+
  '<button class="xbtn" data-act="rmsong" data-id="'+esc(id)+'" aria-label="Remove '+esc(s.title)+'">'+ic(IC.x,18)+'</button></div>';}
 if(st==='ready'){const m=songMeta(s);const meta=[m.capo?'Capo '+m.capo:(m.key||''),m.level,s.ver].filter(Boolean).join(' · ');
  return '<div class="srow">'+num+'<button class="open" data-act="opensong" data-id="'+esc(id)+'"><span style="flex:1;min-width:0"><span class="t">'+esc(s.title)+tags+'</span><span class="a">'+esc(s.artist)+(meta?' · '+esc(meta):'')+'</span></span><span class="miniplay">'+PLAY.replace('18','16').replace('18','16')+'</span></button></div>';}
 if(st==='finding')return '<div class="srow">'+num+'<div style="flex:1;min-width:0"><span class="t">'+esc(s.title)+tags+'</span><span class="a">'+esc(s.artist)+'</span></div><span class="badge finding">Finding chords…</span></div>';
 return '<div class="srow dim">'+num+'<button class="open" data-act="opensong" data-id="'+esc(id)+'"><span style="flex:1;min-width:0"><span class="t">'+esc(s.title)+tags+'</span><span class="a">'+esc(s.artist)+(s.tab?' · Better as tab':'')+'</span></span></button><button class="btn small ghost" data-act="addchordsfor" data-id="'+esc(id)+'">Add chords</button></div>';
}
function vSet(){
 const st=getSet(S.setId);if(!st)return vHome();const r=readyCount(st);
 let h='<div class="navtop"><button class="back" data-act="home">'+ic(IC.back,18)+'Sets</button><div style="display:flex;gap:4px;align-items:center">'+(st.songs.length?'<button class="textbtn" data-act="toggleedit">'+(S.edit?'Done':'Edit')+'</button>':'')+'<button class="iconbtn" style="border:0;background:transparent" data-act="setmenu" aria-label="Set options">'+MORE+'</button></div></div>';
 const mine=st.songs.filter(id=>origin(st,id)==='you').length;
 h+='<div style="display:flex;gap:16px;align-items:flex-end;margin-top:8px">'+cover(st,112,18)+'<div style="min-width:0"><h1 class="hf" style="font-size:26px;line-height:1.1;margin:0;letter-spacing:-.02em">'+esc(st.name)+'</h1>'+
  (st.source==='spotify'?'<div class="syncline">'+SPOTI+'From Spotify · '+(LIVE?'synced '+ago(st.lastSync):'demo copy')+(mine?' · '+mine+' added by you':'')+'</div>':'')+'<div style="font-size:14px;margin-top:6px">'+readyText(st)+'</div></div></div>';
 if(S.edit){
  h+='<div class="hint" style="margin:16px 2px 10px">Reorder with the arrows. '+(st.source==='spotify'?'Removing a Spotify song hides it here; it stays in Spotify.':'Removing a song takes it out of this set.')+'</div>';
 } else {
  h+='<div class="bigrow"><button class="btn" style="flex:2" data-act="playset">'+PLAY+'Play set</button><button class="btn ghost" style="width:52px;padding:0" data-act="shuffle" aria-label="Shuffle">'+ic(SHUF,18)+'</button><button class="btn ghost" style="flex:1" data-act="addsongs">'+ic(IC.plus,16)+'Add</button></div>';
  if(r&&r<st.songs.length)h+='<div style="font-size:12px;color:var(--muted);margin:0 2px 10px">Play set goes through the '+r+' ready song'+(r>1?'s':'')+' in order.</div>';
 }
 const need=S.edit||anyFinding(st)?0:needsChords(st).length;
 if(need)h+='<div class="needcard"><div><b>'+need+' song'+(need>1?'s need':' needs')+' chords</b><span>Paste a chord sheet for '+(need>1?'each one':'it')+'.</span></div><button data-act="fillstart">Start</button></div>';
 if(st.songs.length)h+='<div class="card" style="margin-top:6px">'+st.songs.map((id,i)=>songRow(st,id,i)).join('')+'</div>';
 else h+='<div class="card empty" style="margin-top:6px"><h3>Add your first song</h3><p class="hint">Search for songs you love. Fretlist finds the chords.</p><button class="btn" data-act="addsongs" style="margin-top:10px">Search songs</button></div>';
 const pl=plOf(st);if(pl&&pl.songs&&!S.edit){const left=pl.songs.filter(x=>!st.songs.includes(x)).length;if(left)h+='<button class="btn ghost block" style="margin-top:14px" data-act="pickmore">'+ic(IC.plus,16)+'Pick from '+left+' more in '+esc(pl.name)+'</button>';}
 if(st.hidden.length)h+='<p class="hint" style="text-align:center;margin-top:14px">'+st.hidden.length+' Spotify song'+(st.hidden.length>1?'s':'')+' hidden · <button class="textbtn" style="padding:4px" data-act="restore">Restore</button></p>';
 return h;
}
function vSearch(){
 const st=S.target?getSet(S.target):null;
 let h='<h1 class="title" style="margin-bottom:14px">'+(st?'Add to '+esc(st.name):'Search')+'</h1>';
 h+='<div class="searchrow"><div class="searchbox">'+ic(IC.search,18)+'<input id="q" type="search" placeholder="Songs or artists" autocomplete="off" value="'+esc(S.q)+'" style="padding-right:44px"><button class="clearq" id="clearq" data-act="clearq" aria-label="Clear search" style="'+(S.q?'':'display:none')+'">'+ic(IC.x,16)+'</button></div><button class="textbtn" data-act="cancelsearch">Cancel</button></div><div id="results">'+results()+'</div>';
 return h;
}
function results(){
 const q=norm(S.q);const st=S.target?getSet(S.target):null;
 const tracks=Object.values(D.tracks).map(trackSong);const taken=new Set(Object.values(D.tracks).map(matchSong).filter(Boolean).map(s=>s.id));
 const pool=(LIVE?tracks.concat(CATALOG.filter(s=>s.sections&&!taken.has(s.id))):CATALOG).concat(D.userSongs);let list,label;
 if(!q){list=pool.filter(s=>chordsOf(s));label='Ready to play';}
 else{list=pool.filter(s=>norm(s.title+' '+s.artist).includes(q)).sort((a,b)=>(norm(b.title).startsWith(q)?1:0)-(norm(a.title).startsWith(q)?1:0));label='Songs';}
 const seen=new Set();list=list.filter(s=>{const k=norm(s.title)+'|'+norm(s.artist)+'|'+(s.ver||'');return !seen.has(k)&&seen.add(k);});
 let h='<div class="sectionlabel"><span>'+label+'</span></div>';
 if(list.length){h+='<div class="card">'+list.slice(0,30).map(s=>{const inSet=st&&st.songs.includes(s.id);const ready=!!chordsOf(s);
  return '<div class="srow"><button class="open" data-act="searchplay" data-id="'+esc(s.id)+'"><span style="flex:1;min-width:0"><span class="t">'+esc(s.title)+'</span><span class="a">'+esc(s.artist)+(ready?'':s.tab?' \u00b7 Better as tab':' \u00b7 Needs chords')+'</span></span>'+(ready?'<span class="miniplay">'+PLAY+'</span>':'')+'</button>'+'<button class="iconbtn '+(inSet?'on':'')+'" data-act="addsong" data-id="'+esc(s.id)+'" aria-label="'+(inSet?'Added':'Add '+esc(s.title))+'">'+ic(inSet?IC.check:IC.plus,18)+'</button></div>';}).join('')+'</div>';}
 else h+='<div class="card empty"><h3>No matches for “'+esc(S.q)+'”</h3><p class="hint">You can add the song yourself.</p><button class="btn" data-act="newsong" style="margin-top:10px">Add it with chords</button></div>';
 return h;
}
function vMissing(){
 const s=getSong(S.songId);if(!s)return vHome();
 return '<button class="back" data-act="toset">'+ic(IC.back,18)+'Back</button><div style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:40px 10px">'+
 '<h1 class="hf" style="font-size:28px;margin:0 0 4px">'+esc(s.title)+'</h1><div style="color:var(--muted)">'+esc(s.artist)+'</div>'+
 '<span class="badge soon" style="margin-top:16px">'+(s.tab?'Better as tab':'Chords coming soon')+'</span><p class="hint" style="max-width:360px">'+(s.tab?'This one is more about the notes than the chords, so a chord chart won’t give you much. You can still add chords if you want to strum along.':'We’re still finding chords for this one. Know them? Add them and the song is ready to play.')+'</p>'+
 '<button class="btn block" style="max-width:360px;margin-top:8px" data-act="editchords">Add chords</button>'+
 '<a class="btn ghost block" style="max-width:360px;margin-top:10px;text-decoration:none" href="https://www.google.com/search?q='+encodeURIComponent(s.title+' '+s.artist+' chords')+'" target="_blank" rel="noopener">Look up chords online ↗</a></div>';
}
/* ---------- Paste chords: look up, paste, check, next song ---------- */
function needsChords(st){return st.songs.filter(id=>{const s=getSong(id);return s&&!s.tab&&!chordsOf(s);});}
const FILL='fl_fill';
function saveFill(){store.set(FILL,S.fill?Object.assign({at:Date.now(),songId:S.songId},S.fill):null);}
function startFill(setId,id){if(setId)S.songFrom='';const st=getSet(setId);let ids=st?needsChords(st):[];if(id){const i=ids.indexOf(id);ids=i<0?[id]:ids.slice(i).concat(ids.slice(0,i));}
 if(!ids.length)return;S.fill={setId:st?setId:null,ids,i:0};S.setId=S.fill.setId;S.songId=ids[0];S.draft=null;S.justSaved='';saveFill();go('paste');}
/* Phones often reload a tab after you visit another one, so pick up where you left off. */
function resumeFill(){const f=store.get(FILL,null);if(!f||Date.now()-f.at>36e5||!getSong(f.songId)||(f.setId&&!getSet(f.setId)))return false;
 S.fill={setId:f.setId,ids:f.ids,i:f.i};S.setId=f.setId;S.songId=f.songId;S.draft=null;S.justSaved='';return true;}
function nextFill(){const f=S.fill;if(!f)return null;for(let i=f.i+1;i<f.ids.length;i++)if(getSong(f.ids[i])&&!chordsOf(getSong(f.ids[i])))return i;return null;}
function endFill(){const id=S.fill&&S.fill.setId;S.fill=null;S.draft=null;store.set(FILL,null);if(id&&getSet(id)){S.setId=id;go('set');}else go(S.songFrom==='search'?'search':'home');}
function advanceFill(){const n=nextFill();if(n==null){endFill();return false;}S.fill.i=n;S.songId=S.fill.ids[n];S.draft=null;saveFill();go('paste');return true;}
function fillTop(act,label){const f=S.fill;return '<div class="navtop"><button class="back" data-act="'+act+'">'+ic(IC.back,18)+label+'</button>'+(f&&f.ids.length>1?'<span class="fillcount">Song '+(f.i+1)+' of '+f.ids.length+'</span>':'')+'</div>';}
function vPaste(){
 const s=getSong(S.songId);if(!s)return vHome();const st=S.fill&&S.fill.setId?getSet(S.fill.setId):null;
 return fillTop('fillexit',st?esc(st.name):'Back')+(S.justSaved?'<div class="savednote" role="status">'+ic(IC.check,20)+'<span>'+esc(S.justSaved)+'</span></div>':'')+
 '<div class="songhead"><h1 class="hf">'+esc(s.title)+'</h1><div class="by">'+esc(s.artist)+'</div></div>'+
 '<h2 class="stepname">1. Find a chord sheet and copy it</h2><a class="btn ghost block" style="text-decoration:none" href="https://www.google.com/search?q='+encodeURIComponent(s.title+' '+s.artist.split(', ')[0]+' guitar chords')+'" target="_blank" rel="noopener">'+ic(IC.search,18)+'Look up chords</a>'+
 '<label class="stepname" for="sheettext">2. Paste it here</label><p class="hint" style="margin:0 0 12px">Copy the whole page if that\u2019s easier. We keep the chords and drop the rest.</p>'+
 '<textarea id="sheettext" placeholder="Paste the chord sheet" autocapitalize="off" autocorrect="off" spellcheck="false">'+esc(S.draft?S.draft.text:'')+'</textarea><div class="err" id="paste_err" role="alert"></div>'+
 '<button class="btn block" id="pastebtn" data-act="pastego">'+(S.draft&&S.draft.text?'Get the chords':'Paste')+'</button>'+
 '<button class="textbtn" style="display:block;margin:8px auto 0;color:var(--muted)" data-act="fillskip">'+(nextFill()!=null?'Skip this song':'Finish later')+'</button>';
}
function readSheet(text){
 const r=ChordSheet.parse(text);
 if(!r.sections.length){S.draft={text};const e=document.getElementById('paste_err');if(e)e.textContent=text.trim()?'We couldn\u2019t find any chords in that. Copy the part of the page with the chord names above the words.':'Paste a chord sheet first.';return;}
 S.draft={text,capo:r.capo,sections:r.sections};go('check');
}
function vCheck(){
 const s=getSong(S.songId),d=S.draft;if(!s||!d||!d.sections)return vPaste();
 const uniq=new Set(d.sections.flatMap(x=>x.lines.join(' ').split(' '))).size,n=d.sections.length;
 let h=fillTop('repaste','Paste again')+'<div class="songhead"><h1 class="hf">'+esc(s.title)+'</h1><div class="by">We found '+uniq+' chord'+(uniq>1?'s':'')+' in '+n+' section'+(n>1?'s':'')+'. Look right?</div></div>';
 h+='<div class="caporow"><span>Capo</span><div><button data-act="dcapo" data-d="-1" aria-label="Capo down">\u2212</button><b aria-live="polite">'+(d.capo?'Fret '+d.capo:'None')+'</b><button data-act="dcapo" data-d="1" aria-label="Capo up">+</button></div></div>';
 d.sections.forEach((sec,i)=>{h+='<div class="sec"><h2 style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><span>'+esc(sec.name)+'</span><button class="xbtn" data-act="dsec" data-i="'+i+'" aria-label="Remove '+esc(sec.name)+'">'+ic(IC.x,16)+'</button></h2>';
  sec.lines.forEach((l,j)=>{h+='<div class="bars" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+l.split(' ').map((c,k)=>'<button class="chip hf" style="font-size:20px" data-act="dchord" data-i="'+i+'" data-j="'+j+'" data-k="'+k+'" aria-label="Change '+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';});h+='</div>';});
 return h+'<p class="hint" style="margin-top:18px">Tap a chord to change it. Lyrics were dropped.</p>';
}
function saveDraft(){const s=getSong(S.songId);D.custom[s.id]={capo:S.draft.capo,sections:S.draft.sections};delete D.prefs[s.id];save();return s;}
function dropChord(i,j,k){const secs=S.draft.sections,cs=secs[i].lines[j].split(' ');cs.splice(k,1);if(cs.length)secs[i].lines[j]=cs.join(' ');else secs[i].lines.splice(j,1);if(!secs[i].lines.length)secs.splice(i,1);}
function vAdd(){
 const s=S.editFor?getSong(S.editFor):null;
 let h='<button class="back" data-act="addback">'+ic(IC.back,18)+'Back</button><div class="songhead"><h1 class="hf">'+(s?(chordsOf(s)?'Edit chords':'Add chords'):'Add a song')+'</h1><div class="by">'+(s?esc(s.title)+' · '+esc(s.artist):'Type just the chord names. No lyrics needed.')+'</div></div>';
 if(!s)h+='<label for="f_title">Song title</label><input id="f_title" value="'+esc(S.q)+'"><label for="f_artist">Artist</label><input id="f_artist">';
 const ex=s?chordsOf(s):null;const capo0=s?songMeta(s).capo:0;
 h+='<label for="f_capo">Capo (0 if none)</label><input id="f_capo" type="number" min="0" max="11" inputmode="numeric" value="'+capo0+'">'+
 '<label for="f_chords">Chords: one row of bars per line, [Section] in brackets</label><textarea id="f_chords" placeholder="[Verse]&#10;C G Am F&#10;[Chorus]&#10;F G C C">'+(ex?esc(chordText(ex)):'')+'</textarea>'+
 (s&&D.custom[s.id]&&s.sections?'<button class="textbtn" data-act="revertchords" style="margin-top:6px">Reset to Fretlist’s chords</button>':'')+
 '<div class="err" id="f_err"></div><button class="btn block" style="margin-top:12px" data-act="savechords">Save</button>';
 return h;
}
function songChords(secs){const out=[];secs.forEach(sec=>sec.lines.forEach(l=>l.split(/\s+/).filter(Boolean).forEach(c=>{const t=transposeChord(c,S.transpose);if(!out.includes(t))out.push(t);})));return out;}
function keyLabel(){const t=S.transpose;return t?Math.abs(t)+(t>0?' up':' down'):'Original';}
function vSong(){
 const s=getSong(S.songId);const secs=chordsOf(s);if(!s||!secs)return vHome();
 const m=songMeta(s),st=getSet(S.setId);
 let h='<div class="navtop"><button class="back" data-act="toset">'+ic(IC.back,18)+'<span class="clip">'+(st?esc(st.name):'Back')+'</span></button></div><div class="songhead playhead"><h1 class="hf">'+esc(s.title)+'</h1><div class="by">'+esc(s.artist)+'</div></div>';
 h+='<div class="toolbar"><span class="capo">'+(m.capo?'Capo '+m.capo:'No capo')+(S.transpose?' \u00b7 Key '+keyLabel():'')+'</span><button class="scrollbtn '+(S.scroll?'on':'')+'" data-act="scroll" id="scrollbtn">Scroll: '+SPEEDNAMES[S.scroll]+'</button><button class="scrollbtn" data-act="songmenu">Options</button></div>';
 if(D.shapes)h+='<div class="strip">'+songChords(secs).map(c=>'<button class="dg" data-act="chord" data-c="'+esc(c)+'"><div class="n">'+esc(c)+'</div>'+diagramSVG(shapeFor(c),52)+'</button>').join('')+'</div>';
 secs.forEach((sec,i)=>{h+='<div class="sec"'+(i?'':' style="margin-top:4px"')+'><h2>'+esc(sec.name)+'</h2>';
  sec.lines.forEach(l=>{const cs=l.split(/\s+/).filter(Boolean);const cols=Math.min(Math.max(cs.length,4),6);
   h+='<div class="bars" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))">'+cs.map(c=>{const t=transposeChord(c,S.transpose);return '<button class="chip hf" data-act="chord" data-c="'+esc(t)+'">'+esc(t)+'</button>';}).join('')+'</div>';});
  h+='</div>';});
 h+='<p class="foot">Tap any chord to see how to play it.'+(s.draft&&!D.custom[s.id]?' These chords are simplified'+(s.orig?' and come from the original song':'')+', so check them by ear.':'')+'</p>';
 return h;
}
function songSheet(){
 const s=getSong(S.songId),m=songMeta(s);
 const step=(name,val,act,d)=>'<div class="caporow"><span>'+name+'</span><div><button data-act="'+act+'" data-d="-'+d+'" aria-label="'+name+' down">\u2212</button><b aria-live="polite">'+val+'</b><button data-act="'+act+'" data-d="'+d+'" aria-label="'+name+' up">+</button></div></div>';
 const about=[m.level==='Custom'?'Your chords':m.level,m.strum?'Strum: '+m.strum:''].filter(Boolean).join(' \u00b7 ');
 openSheet('<h3>'+esc(s.title)+'</h3>'+(about?'<p class="hint" style="margin-top:0">'+esc(about)+'</p>':'')+step('Key',keyLabel(),'tp',1)+step('Text size',S.size,'size',2)+
  '<div style="margin-top:8px"><button class="pick" data-act="shapes" aria-pressed="'+!!D.shapes+'"><span style="font-weight:600">'+(D.shapes?'Hide':'Show')+' chord shapes</span></button><button class="pick" data-act="editsongchords"><span style="font-weight:600">Edit chords</span></button>'+
  '<a class="pick linkpick" href="https://www.google.com/search?q='+encodeURIComponent(s.title+' '+s.artist+' lyrics')+'" target="_blank" rel="noopener">Look up lyrics \u2197</a>'+(s.url?'<a class="pick linkpick" href="'+esc(s.url)+'" target="_blank" rel="noopener">Open in Spotify \u2197</a>':'')+
  (S.transpose||S.size!==22?'<button class="pick" data-act="resetprefs"><span style="font-weight:600">Reset key and size</span></button>':'')+'</div>');
}
function refreshSheet(act,d){render();songSheet();const b=document.querySelector('#sheet [data-act="'+act+'"][data-d="'+d+'"]');if(b)b.focus({preventScroll:true});}
function queueBar(){
 const el=document.getElementById('queuebar');
 if(S.view!=='song'||S.queue.length<2){el.innerHTML='';return;}
 const nxt=getSong(S.queue[S.qi+1]);const st=getSet(S.setId);
 el.innerHTML='<div class="queuebar"><div class="in"><button class="btn ghost" data-act="prev" '+(S.qi===0?'style="opacity:.4"':'')+' aria-label="Previous song">'+ic(IC.back,18)+'</button><div class="mid"><b>'+(nxt?'Next: '+esc(nxt.title):'Last song')+'</b>Song '+(S.qi+1)+' of '+S.queue.length+' ready'+(st?' · '+esc(st.name):'')+'</div>'+(nxt?'<button class="btn" data-act="next" aria-label="Next song">'+ic(IC.next,18)+'</button>':'<button class="btn" data-act="finish">Finish</button>')+'</div></div>';
}
function tabBar(){
 const el=document.getElementById('tabbar');
 if(S.view==='check'&&S.draft&&S.draft.sections){const n=nextFill();el.innerHTML='<div class="donebar"><div class="in" style="display:grid;gap:8px"><button class="btn block" data-act="'+(n==null?'saveplay':'savenext')+'"><span class="clip">'+(n==null?'Save and play':'Save, then do '+esc(getSong(S.fill.ids[n]).title))+'</span></button><button class="btn ghost block" data-act="'+(n==null?'savenext':'saveplay')+'">'+(n==null?'Save and go to set':'Save and play this one')+'</button></div></div>';return;}
 if(S.view==='picker'){el.innerHTML='<div class="donebar"><div class="in"><button class="btn block" id="pickdone" data-act="pickdone">'+pickLabel()+'</button></div></div>';return;}
 if(S.view==='search'&&S.target){const n=S.addedCount||0;el.innerHTML='<div class="donebar"><div class="in"><button class="btn block" data-act="searchback">'+(n?'Done · '+n+' added':'Done')+'</button></div></div>';return;}
 if(!['home','search','set'].includes(S.view)){el.innerHTML='';return;}
 const homeOn=S.view!=='search';
 let h='';
 const L=D.last&&getSet(D.last.setId)&&getSong(D.last.songId);
 if(L&&S.view==='home'){const st=getSet(D.last.setId),s=getSong(D.last.songId);
  h+='<div class="nowbar"><div style="flex:1;min-width:0"><div style="font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(s.title)+'</div><div style="font-size:12px;color:var(--muted);margin-top:2px">Continue · '+esc(st.name)+'</div></div><button class="playcirc" data-act="resume" aria-label="Resume playing">'+PLAY+'</button></div>';}
 h+='<nav class="tabbar" aria-label="Main"><div class="in"><button class="'+(homeOn?'on':'')+'" data-act="home">'+ic(HOMEI,22)+'Home</button><button class="'+(homeOn?'':'on')+'" data-act="search">'+ic(IC.search,22)+'Search</button></div></nav>';
 el.innerHTML=h;
}
const SPEEDS=[0,0.3,0.6,1.1],SPEEDNAMES=['Off','Slow','Medium','Fast'];
function render(){
 document.documentElement.style.setProperty('--chip',S.size+'px');
 const v={level:vLevel,sorting:vSorting,paste:vPaste,check:vCheck,picker:vPicker,onboard:vOnboard,done:vDone,welcome:vWelcome,connecting:vConnecting,home:vHome,set:vSet,search:vSearch,missing:vMissing,add:vAdd,song:vSong}[S.view]||vHome;
 document.getElementById('app').innerHTML=v();queueBar();tabBar();
 if(S.view==='search'){const q=document.getElementById('q');if(q&&S.focus){q.focus();S.focus=false;}}
}
/* ---------- Back button and back swipe ---------- */
const NAVKEYS=['view','setId','songId','queue','qi','target','pickPl','pickSet','pickBack','pickReady','picked','pickMode','levelFrom','songFrom','editFor','editBack'];
const PASSING=['connecting','level','sorting','picker','check','add','done'];
const nav={id:Math.random().toString(36).slice(2),stack:[],i:0,skip:0};
const navKey=s=>['home','welcome','onboard','connecting'].includes(s.view)?'root':s.view+(['set','song','paste','picker'].includes(s.view)?':'+(s.view==='picker'?s.pickPl:s.setId):'');
function navSnap(){const s={};NAVKEYS.forEach(k=>s[k]=S[k]);return s;}
function navInit(){nav.stack=[{view:'home'}];nav.i=0;try{history.replaceState({n:nav.id,i:0},'');}catch(e){}if(navKey(S)!=='root')navTo();else nav.stack[0]=navSnap();}
function navTo(){
 const s=navSnap(),k=navKey(s);let j=nav.i;while(j>=0&&navKey(nav.stack[j])!==k)j--;
 if(j>=0){const by=nav.i-j;nav.i=j;nav.stack[j]=s;if(by){nav.skip++;history.go(-by);}return;}
 if(nav.i>0&&PASSING.includes(nav.stack[nav.i].view)){nav.stack[nav.i]=s;return;}
 nav.stack.length=++nav.i;nav.stack.push(s);try{history.pushState({n:nav.id,i:nav.i},'');}catch(e){}
}
addEventListener('popstate',e=>{
 if(nav.skip){nav.skip--;return;}
 const st=e.state,ok=st&&st.n===nav.id&&nav.stack[st.i];
 if(ok&&st.i<nav.i&&document.getElementById('sheet').classList.contains('show')){closeSheet();nav.stack.length=nav.i+1;history.pushState({n:nav.id,i:nav.i},'');return;}
 if(!ok){nav.stack=[{view:'home'}];nav.i=0;history.replaceState({n:nav.id,i:0},'');}else nav.i=st.i;
 const s=nav.stack[nav.i];leave(s.view);NAVKEYS.forEach(k=>{if(k in s)S[k]=s[k];});
 if(navKey(S)==='root')S.view=!active()?'welcome':S.view==='onboard'&&!D.sets.length?'onboard':'home';
 if((S.view==='set'||(S.view==='song'&&S.setId))&&!getSet(S.setId))S.view='home';
 if(S.view==='song'&&!chordsOf(getSong(S.songId)))S.view='home';
 enter();
});
function go(v){leave(v);S.view=v;navTo();enter();}
function leave(v){stopScroll();if(S.view==='set'&&v!=='set'){S.edit=false;const st=getSet(S.setId);if(st){st.isNew={};save();}}}
function enter(){const v=S.view;if(v==='song'){wakeOn();loadPrefs();}else wakeOff();if(v==='song'&&S.setId&&getSet(S.setId)){D.last={setId:S.setId,songId:S.songId};save();}render();document.getElementById('sc').scrollTop=0;}

/* ---------- Actions ---------- */
let toastT;
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2200);}
function openSheet(html){document.getElementById('sheetpanel').innerHTML=html;document.getElementById('sheet').classList.add('show');}
function closeSheet(){document.getElementById('sheet').classList.remove('show');}
function newSetSheet(){openSheet('<h3>New set</h3><p class="hint">Name it for the moment: a gig, a jam, a campfire.</p><input id="setname" placeholder="Friday jam" maxlength="40"><div class="err" id="set_err"></div><button class="btn block" style="margin-top:12px" data-act="createset">Create set</button>');setTimeout(()=>{const i=document.getElementById('setname');if(i)i.focus();},50);}
function addToSet(set,id){if(set.songs.includes(id)){toast('Already in '+set.name);return false;}set.songs.push(id);set.added[id]=Date.now();set.origin[id]='you';set.hidden=set.hidden.filter(x=>x!==id);save();return true;}
function parseChordText(txt){
 const sections=[];let cur=null;const bad=[];
 txt.split('\n').forEach(raw=>{const l=raw.trim();if(!l)return;const m=l.match(/^\[(.+)\]$/);
  if(m){cur={name:m[1].trim(),lines:[]};sections.push(cur);return;}
  const toks=l.split(/\s+/).filter(t=>!['|','||','-','/'].includes(t)).map(t=>t.replace(/^\||\|$/g,'')).filter(Boolean);
  toks.forEach(t=>{if(!parseChord(t))bad.push(t);});
  if(!cur){cur={name:'Song',lines:[]};sections.push(cur);}
  if(toks.length)cur.lines.push(toks.join(' '));});
 return{sections:sections.filter(s=>s.lines.length),bad};
}
function playFrom(set,id){S.songFrom='';
 S.queue=set.songs.filter(x=>status(set,x)==='ready');
 if(!S.queue.length){toast('No songs are ready yet');return;}
 S.qi=id?Math.max(0,S.queue.indexOf(id)):0;S.songId=S.queue[S.qi];go('song');const skip=set.songs.length-S.queue.length;if(!id&&skip)toast('Skipping '+skip+' song'+(skip>1?'s':'')+' without chords yet');
}
let raf=null,acc=0;
function stopScroll(){S.scroll=0;if(raf)cancelAnimationFrame(raf);raf=null;}
function tick(){
 if(S.view!=='song'||!S.scroll){raf=null;return;}
 acc+=SPEEDS[S.scroll];
 if(acc>=1){const px=Math.floor(acc);acc-=px;const SC=document.getElementById('sc');SC.scrollTop+=px;
  if(SC.scrollTop+SC.clientHeight>=SC.scrollHeight-2){stopScroll();const b=document.getElementById('scrollbtn');if(b){b.classList.remove('on');b.textContent='Scroll: Off';}return;}}
 raf=requestAnimationFrame(tick);
}

document.addEventListener('input',e=>{if(e.target.id==='sheettext'){document.getElementById('pastebtn').textContent=e.target.value.trim()?'Get the chords':'Paste';document.getElementById('paste_err').textContent='';}
 if(e.target.id==='q'){S.q=e.target.value;document.getElementById('results').innerHTML=results();const c=document.getElementById('clearq');if(c)c.style.display=S.q?'':'none';}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='chordname'){e.preventDefault();document.querySelector('[data-act="chordsave"]').click();}
 if(e.key==='Enter'&&e.target.id==='setname'){e.preventDefault();document.querySelector('[data-act="createset"]').click();}});
document.getElementById('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet();});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;const id=el.dataset.id;
 switch(a){

  case 'filter':S.filter=el.dataset.v;render();break;
  case 'followsheet':{if(LIVE&&!SP.signedIn()){openSheet('<h3>Connect Spotify</h3><p class="hint">Sign in to add songs from your playlists. Sign-in is invite-only for now.</p><button class="btn block" style="margin-top:12px" data-act="signin">Continue with Spotify</button>');break;}const avail=SPOTIFY.filter(p=>!D.sets.some(st=>st.spId===p.id));
   openSheet('<h3>Add from Spotify</h3><p class="hint">Choose a playlist, then pick the songs you want to play.</p>'+(avail.length?avail.map(p=>'<div class="pick"><div style="flex:1;min-width:0"><div style="font-weight:600">'+esc(p.name)+'</div><div style="font-size:13px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+plPreview(p)+'</div></div><button class="btn small" data-act="follow" data-id="'+p.id+'">Pick songs</button></div>').join(''):'<p class="hint">All your Spotify playlists are already here.</p>'));break;}
  case 'setmenu':{const st=getSet(S.setId);const sp=st.source==='spotify';openSheet('<h3>'+esc(st.name)+'</h3><div style="margin-top:8px">'+
   '<button class="pick" data-act="renamesheet"><span style="font-weight:600">Rename set</span></button>'+
   (sp?'<button class="pick" data-act="pickmore"><span style="font-weight:600">Pick more songs</span></button>':'')+
   (sp&&LIVE?'<button class="pick" data-act="syncnow"><span style="font-weight:600">Sync now</span><span style="margin-left:auto;color:var(--muted);font-size:13px">Last synced '+ago(st.lastSync)+'</span></button>':'')+
   '<button class="pick" data-act="confirmdel"><span style="font-weight:600;color:#ff8a7a">'+(sp?'Remove from Fretlist':'Delete set')+'</span></button></div>');break;}
  case 'shuffle':{const set=getSet(S.setId);const q=set.songs.filter(x=>status(set,x)==='ready');if(!q.length){toast('No songs are ready yet');break;}for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}S.queue=q;S.qi=0;S.songId=q[0];go('song');break;}
  case 'addchordsfor':startFill(S.setId,id);break;
  case 'fillstart':startFill(S.setId);break;
  case 'fillexit':endFill();break;
  case 'fillskip':S.justSaved='';advanceFill();break;
  case 'pastego':{const box=document.getElementById('sheettext');if(box.value.trim()){readSheet(box.value);break;}
   const manual=()=>{box.focus();toast('Press and hold in the box, then tap Paste');};
   if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(t=>{if(S.view!=='paste')return;if(!t.trim()){document.getElementById('paste_err').textContent='Nothing copied yet. Copy a chord sheet, then come back.';return;}box.value=t;document.getElementById('pastebtn').textContent='Get the chords';readSheet(t);}).catch(manual);else manual();break;}
  case 'repaste':S.draft={text:''};go('paste');break;
  case 'dcapo':S.draft.capo=Math.max(0,Math.min(11,S.draft.capo+ +el.dataset.d));render();break;
  case 'dsec':{const i=+el.dataset.i,gone=S.draft.sections.splice(i,1)[0],d=S.draft;if(!d.sections.length){d.sections.push(gone);toast('Keep at least one section');break;}render();undoToast('Removed '+gone.name,()=>{d.sections.splice(i,0,gone);if(S.view==='check')render();});break;}
  case 'dchord':{const {i,j,k}=el.dataset,c=S.draft.sections[i].lines[j].split(' ')[k];S.chordAt=[+i,+j,+k];
   openSheet('<h3>Change chord</h3><label for="chordname">Chord name</label><input id="chordname" value="'+esc(c)+'" maxlength="12" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="err" id="chord_err" role="alert"></div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn ghost" style="flex:1" data-act="chorddel">Remove</button><button class="btn" style="flex:1" data-act="chordsave">Save</button></div>');
   setTimeout(()=>{const x=document.getElementById('chordname');if(x){x.focus();x.select();}},50);break;}
  case 'chordsave':{const v=document.getElementById('chordname').value;if(!ChordSheet.isChord(v)){document.getElementById('chord_err').textContent='Use a chord name like C, Am, F#m, G7 or D/F#.';break;}
   const [i,j,k]=S.chordAt,cs=S.draft.sections[i].lines[j].split(' ');cs[k]=ChordSheet.clean(v);S.draft.sections[i].lines[j]=cs.join(' ');closeSheet();render();break;}
  case 'chorddel':{const [i,j,k]=S.chordAt,d=S.draft;if(d.sections.length===1&&d.sections[0].lines.join(' ').split(' ').length===1){document.getElementById('chord_err').textContent='This is the only chord left.';break;}dropChord(i,j,k);closeSheet();render();break;}
  case 'savenext':{const s=saveDraft(),st=S.fill.setId&&getSet(S.fill.setId);S.justSaved=s.title+' is ready.'+(st?' '+readyCount(st)+' of '+st.songs.length+' done.':'');if(!advanceFill())toast(s.title+' is ready to play');break;}
  case 'saveplay':{const s=saveDraft(),st=S.fill&&S.fill.setId&&getSet(S.fill.setId);S.fill=null;S.draft=null;store.set(FILL,null);if(st&&st.songs.includes(s.id)){S.setId=st.id;playFrom(st,s.id);}else{S.queue=[s.id];S.qi=0;S.songId=s.id;go('song');}break;}
  case 'resume':{const set=getSet(D.last.setId);S.setId=set.id;playFrom(set,D.last.songId);break;}

  case 'pickmore':{closeSheet();const st=getSet(S.setId);if(!plOf(st)){toast('That playlist isn\u2019t in your Spotify any more');break;}openPicker(st.spId,st.id);break;}
  case 'suggest':suggest();break;
  case 'picklist':S.pickMode='';render();document.getElementById('sc').scrollTop=0;break;
  case 'showskip':S.showSkip=!S.showSkip;render();break;
  case 'levelpick':S.levelPick=el.dataset.v;render();break;
  case 'levelback':S.levelPick='';go(S.levelFrom==='home'?'home':'picker');break;
  case 'levelsave':D.level=S.levelPick||D.level||'comfortable';S.levelPick='';save();if(S.levelFrom==='home'){go('home');toast('Saved');}else suggest();break;
  case 'levelopen':closeSheet();S.levelFrom='home';S.levelPick='';go('level');break;
  case 'sortcancel':if(sorting){sorting.abort();sorting=null;}go('picker');break;
  case 'pickback':if(S.pickSet){S.setId=S.pickSet;go('set');}else go(S.pickBack==='onboard'?'onboard':'home');break;
  case 'pickfilter':S.pickReady=el.dataset.v==='ready';render();break;
  case 'picksong':{const on=S.picked[id]=!S.picked[id];el.setAttribute('aria-pressed',on);const m=el.querySelector('.iconbtn');m.classList.toggle('on',on);m.innerHTML=ic(on?IC.check:IC.plus,18);document.getElementById('pickdone').textContent=pickLabel();break;}
  case 'pickdone':{const ids=pickList().filter(x=>S.picked[x]);if(!ids.length){toast('Pick at least one song');break;}
   if(S.pickMode==='ai')noteSuggestions(S.pickPl,ids);
   const p=SPOTIFY.find(x=>x.id===S.pickPl);const now=Date.now();let set=S.pickSet?getSet(S.pickSet):null;
   if(!set){D.remote[p.id]=p.songs.slice();set={id:'s'+now,name:p.name,source:'spotify',spId:p.id,songs:[],added:{},origin:{},hidden:[],isNew:{},lastSync:now};D.sets.unshift(set);}
   ids.forEach((sid,i)=>{set.songs.push(sid);set.added[sid]=LIVE?0:now+Math.min(i*250,3000);set.origin[sid]='spotify';});set.hidden=set.hidden.filter(x=>!ids.includes(x));
   save();S.setId=set.id;go('set');toast('Added '+ids.length+' song'+(ids.length>1?'s':''));break;}
  case 'skiponboard':go('home');break;
  case 'finish':go('done');break;
  case 'replay':{const set=getSet(S.setId);if(set)playFrom(set);else go('home');break;}
  case 'songmenu':songSheet();break;
  case 'shapes':D.shapes=!D.shapes;save();closeSheet();render();break;
  case 'editsongchords':closeSheet();S.editFor=S.songId;S.editBack='song';go('add');break;
  case 'resetprefs':closeSheet();delete D.prefs[S.songId];save();S.transpose=0;S.size=22;render();break;
  case 'revertchords':delete D.custom[S.editFor];save();S.editFor=null;go('song');toast('Back to Fretlist’s chords');break;
  case 'signin':closeSheet();S.notice='';if(LIVE){SP.login(Object.keys(store.get(AWAY,{})).length>0).catch(spotifyError);break;}S.view='connecting';render();setTimeout(()=>{bringBack('demo');S.pick={};go(D.sets.length?'home':'onboard');},1100);break;
  case 'sample':{S.notice='';D.guest=true;if(D.sets.length){save();go('home');break;}
   const set={id:'s'+Date.now(),name:'Sample set',source:'mine',songs:SAMPLE.slice(),added:{},origin:{},hidden:[],isNew:{}};D.sets.unshift(set);save();S.setId=set.id;go('set');break;}
  case 'account':{const on=LIVE?SP.signedIn():D.signedIn;
   openSheet('<h3>Account</h3><p class="hint">'+(on?(LIVE?'Connected to Spotify.':'Demo mode.'):'Not connected to Spotify.')+' Your sets and chords are saved in this browser, so they won\u2019t show up on another device.</p><div style="margin-top:6px"><button class="pick" data-act="'+(on?'signout':'signin')+'"><span style="font-weight:600">'+(on?'Sign out':'Connect Spotify')+'</span>'+(on?'<span class="picknote">Hides your sets until you sign in</span>':'')+'</button>'+
    (Suggest.on()?'<button class="pick" data-act="levelopen"><span style="font-weight:600">Playing level</span><span class="picknote">'+levelName()+'</span></button>':'')+
    (D.sugLog&&D.sugLog.length?(t=>'<div class="pick"><span><span style="font-weight:600">AI suggestions</span><span class="songs" style="display:block;font-size:13px;color:var(--muted);margin-top:3px">You kept '+t.kept+' of '+t.suggested+' and added '+t.added+' it missed</span></span></div>')(sugScore()):'')+
    (D.sets.length||Object.keys(D.custom).length?'<button class="pick" data-act="wipeask"><span style="font-weight:600;color:#ff8a7a">Delete all sets and chords</span></button>':'')+'</div>');break;}
  case 'signout':SP.logout();putAway();closeSheet();S.notice='';go('welcome');nav.stack=[navSnap()];toast('Signed out. Sign back in to get your sets back.');break;
  case 'wipeask':{const n=D.sets.length,c=Object.keys(D.custom).length;openSheet('<h3>Delete everything?</h3><p class="hint">This deletes '+n+' set'+(n===1?'':'s')+' and the chords you added for '+c+' song'+(c===1?'':'s')+'. You can\u2019t undo it. Your Spotify playlists stay as they are.</p><div style="display:flex;gap:10px;margin-top:12px"><button class="btn ghost" style="flex:1" data-act="closesheet">Cancel</button><button class="btn" style="flex:1;background:#ff8a7a;color:#2a0b06" data-act="wipe">Delete</button></div>');break;}
  case 'wipe':{const k=D;D=Object.assign(FRESH(),{signedIn:k.signedIn,shapes:k.shapes,level:k.level,guest:k.guest,playlists:k.playlists,tracks:k.tracks,recent:k.recent||[]});SPOTIFY=LIVE?D.playlists:DEMO_PLAYLISTS;S.fill=null;S.setId=null;store.set(FILL,null);save();closeSheet();go('home');toast('Deleted');break;}
  case 'home':go('home');break;
  case 'openset':S.setId=id;go('set');break;
  case 'follow':closeSheet();if(!LIVE){openPicker(id);break;}
   {const from=S.view;S.view='connecting';render();loadPlaylist(id).then(()=>{S.view=from;openPicker(id);}).catch(e=>{go(from);spotifyError(e);});}break;
  case 'newset':S.pending=null;newSetSheet();break;
  case 'createset':{const i=document.getElementById('setname');const name=(i.value||'').trim();if(!name){document.getElementById('set_err').textContent='Give your set a name.';break;}
   const set={id:'s'+Date.now(),name,source:'mine',songs:[],added:{},origin:{},hidden:[],isNew:{}};D.sets.unshift(set);
   if(S.pending){addToSet(set,S.pending);S.pending=null;closeSheet();S.setId=set.id;go('set');toast('Added to '+name);}
   else{save();closeSheet();S.setId=set.id;S.target=set.id;S.q='';S.focus=true;go('search');}break;}
  case 'addsongs':S.addedCount=0;S.target=S.setId;S.q='';S.focus=true;go('search');break;
  case 'search':S.addedCount=0;S.target=null;S.q='';S.focus=true;go('search');break;
  case 'searchplay':{const s=getSong(id);if(!S.target)S.setId=null;S.songFrom='search';
   if(chordsOf(s)){S.queue=[id];S.qi=0;S.songId=id;S.setId=null;go('song');}else if(s.tab){S.songId=id;go('missing');}else startFill(null,id);break;}
  case 'searchback':if(S.target){S.setId=S.target;go('set');}else go('home');break;
  case 'addsong':{
   if(S.target){const set=getSet(S.target);if(addToSet(set,id)){S.addedCount=(S.addedCount||0)+1;toast('Added to '+set.name);document.getElementById('results').innerHTML=results();tabBar();}}
   else{S.pending=id;const s=getSong(id);openSheet('<h3>Add to a set</h3><p class="hint">'+esc(s.title)+' · '+esc(s.artist)+'</p><div>'+D.sets.map(st=>'<button class="pick" data-act="pickset" data-id="'+st.id+'">'+cover(st,48,9)+'<span style="font-weight:600">'+esc(st.name)+'</span></button>').join('')+'<button class="pick" data-act="pickset" data-id="__new"><div style="width:48px;height:48px;border-radius:12px;border:2px dashed var(--line);display:grid;place-items:center;color:var(--accent)">'+ic(IC.plus,20)+'</div><span style="font-weight:600;color:var(--accent)">New set</span></button></div>');}
   break;}
  case 'pickset':{if(id==='__new'){newSetSheet();break;}const set=getSet(id);addToSet(set,S.pending);S.pending=null;closeSheet();toast('Added to '+set.name);break;}
  case 'newsong':S.editFor=null;go('add');break;
  case 'opensong':{const set=getSet(S.setId);const st=status(set,id);if(st==='finding'){toast('Still finding chords…');break;}
   if(st==='ready')playFrom(set,id);else if(getSong(id).tab){S.songFrom='';S.songId=id;go('missing');}else startFill(S.setId,id);break;}
  case 'rmsong':{const set=getSet(S.setId);const idx=set.songs.indexOf(id);const snap=JSON.stringify(set);const s=getSong(id);
   set.songs.splice(idx,1);if(set.source==='spotify'&&origin(set,id)==='spotify'&&!set.hidden.includes(id))set.hidden.push(id);
   save();render();undoToast('Removed '+s.title,()=>{Object.assign(set,JSON.parse(snap));save();render();});break;}
  case 'undo':{document.getElementById('undo').classList.remove('show');if(S.undoFn){const f=S.undoFn;S.undoFn=null;f();}break;}
  case 'mvup':case 'mvdown':{const set=getSet(S.setId);const i=set.songs.indexOf(id);const j=a==='mvup'?i-1:i+1;if(j<0||j>=set.songs.length)break;[set.songs[i],set.songs[j]]=[set.songs[j],set.songs[i]];save();render();break;}
  case 'toggleedit':S.edit=!S.edit;render();break;
  case 'restore':{const set=getSet(S.setId);const remote=D.remote[set.spId]||[];set.hidden.forEach(x=>{if(remote.includes(x)&&!set.songs.includes(x)){set.songs.push(x);set.added[x]=0;}});const n=set.hidden.length;set.hidden=[];save();render();toast('Restored '+n+' song'+(n>1?'s':''));break;}
  case 'clearq':{S.q='';const q=document.getElementById('q');q.value='';q.focus();document.getElementById('results').innerHTML=results();document.getElementById('clearq').style.display='none';break;}
  case 'cancelsearch':S.q='';if(S.target){S.setId=S.target;go('set');}else go('home');break;
  case 'renamesheet':{const st=getSet(S.setId);openSheet('<h3>Rename set</h3>'+(st.source==='spotify'?'<p class="hint">Only changes the name in Fretlist. Spotify keeps its own name.</p>':'')+'<input id="rename" maxlength="40" value="'+esc(st.name)+'"><div class="err" id="ren_err"></div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn ghost" style="flex:1" data-act="closesheet">Cancel</button><button class="btn" style="flex:1" data-act="dorename">Save</button></div>');setTimeout(()=>{const i=document.getElementById('rename');if(i){i.focus();i.select();}},50);break;}
  case 'dorename':{const v=document.getElementById('rename').value.trim();if(!v){document.getElementById('ren_err').textContent='Give your set a name.';break;}getSet(S.setId).name=v;save();closeSheet();render();toast('Renamed');break;}
  case 'confirmdel':{const st=getSet(S.setId);const sp=st.source==='spotify';openSheet('<h3>'+(sp?'Remove ':'Delete ')+esc(st.name)+'?</h3><p class="hint">'+(sp?'It leaves Fretlist. The playlist stays in your Spotify.':'This removes the set and its song order. Chords you added stay in your songbook.')+'</p><div style="display:flex;gap:10px;margin-top:12px"><button class="btn ghost" style="flex:1" data-act="closesheet">Cancel</button><button class="btn" style="flex:1;background:#ff8a7a;color:#2a0b06" data-act="delset">'+(sp?'Remove':'Delete')+'</button></div>');break;}
  case 'closesheet':closeSheet();break;
  case 'syncnow':{const set=getSet(S.setId);closeSheet();toast('Syncing\u2026');
   syncSet(set,true).then(r=>{if(!r){toast('That playlist isn\u2019t in your Spotify any more');return;}D.remote[set.spId]=plOf(set).songs.slice();save();if(S.view==='set')render();toast(r.added||r.removed?'Synced: '+r.added+' new, '+r.removed+' removed':'Already up to date');}).catch(spotifyError);break;}
  case 'delset':{closeSheet();const i=D.sets.findIndex(x=>x.id===S.setId);const snap=D.sets[i];D.sets.splice(i,1);if(D.last&&D.last.setId===snap.id)D.last=null;save();go('home');undoToast((snap.source==='spotify'?'Removed ':'Deleted ')+snap.name,()=>{D.sets.splice(i,0,snap);save();render();});break;}
  case 'playset':playFrom(getSet(S.setId));break;
  case 'toset':if(S.songFrom==='search')go('search');else if(getSet(S.setId))go('set');else go('home');break;
  case 'editchords':startFill(S.songFrom==='search'?null:S.setId,S.songId);break;
  case 'addback':if(S.editBack==='song'){S.editBack=null;S.editFor=null;go('song');}else if(S.editFor){S.editFor=null;go(getSet(S.setId)?'set':'home');}else go('search');break;
  case 'savechords':{
   const err=document.getElementById('f_err');const capo=Math.max(0,Math.min(11,parseInt(document.getElementById('f_capo').value,10)||0));
   const r=parseChordText(document.getElementById('f_chords').value);
   let title='',artist='';
   if(!S.editFor){title=document.getElementById('f_title').value.trim();artist=document.getElementById('f_artist').value.trim();if(!title){err.textContent='Give the song a title.';break;}}
   if(r.bad.length){const p=ChordSheet.parse(document.getElementById('f_chords').value);if(p.sections.length&&r.bad.length>3){r.sections=p.sections;r.bad=[];}}
   if(!r.sections.length){err.textContent='Add at least one line of chords.';break;}
   if(r.bad.length){err.textContent='Didn’t recognise: '+r.bad.slice(0,5).join(', ')+'. Use names like C, Am, F#m, G7, D/F#.';break;}
   let sid=S.editFor;const fromSong=S.editBack==='song';S.editBack=null;
   if(!sid){sid='u'+Date.now();D.userSongs.push({id:sid,title,artist:artist||'Unknown artist'});
    const set=S.target?getSet(S.target):null;if(set){set.songs.push(sid);set.added[sid]=0;}}
   D.custom[sid]={capo,sections:r.sections};save();S.editFor=null;if(fromSong){go('song');toast('Chords updated');break;}
   const set=getSet(S.target||S.setId);
   if(set&&set.songs.includes(sid)){S.setId=set.id;playFrom(set,sid);}else{S.queue=[sid];S.qi=0;S.songId=sid;go('song');}
   toast('Chords saved. Ready to play');break;}
  case 'prev':if(S.qi>0){S.qi--;S.songId=S.queue[S.qi];go('song');}break;
  case 'next':if(S.qi<S.queue.length-1){S.qi++;S.songId=S.queue[S.qi];go('song');}break;
  case 'tp':S.transpose=Math.max(-11,Math.min(11,S.transpose+ +el.dataset.d));savePrefs();refreshSheet('tp',el.dataset.d);break;
  case 'size':S.size=Math.max(14,Math.min(40,S.size+ +el.dataset.d));savePrefs();refreshSheet('size',el.dataset.d);break;
  case 'scroll':S.scroll=(S.scroll+1)%SPEEDS.length;el.classList.toggle('on',!!S.scroll);el.textContent='Scroll: '+SPEEDNAMES[S.scroll];if(S.scroll&&!raf){acc=0;raf=requestAnimationFrame(tick);}break;
  case 'chord':{const c=el.dataset.c,f=shapeFor(c);openSheet('<div class="big">'+esc(c)+'</div><div style="text-align:center">'+diagramSVG(f,150)+'</div>'+(f?'<div class="frets">'+f.join(' ')+'</div>':'')+'<p class="hint" style="text-align:center;margin-top:14px">Low E string on the left · tap outside to close</p>');break;}
 }
});
let wasFinding=false;
setInterval(()=>{if(S.view!=='set')return;const st=getSet(S.setId);if(!st)return;const f=anyFinding(st);if(f||wasFinding)render();wasFinding=f;},300);
boot();
Suggest.ready.then(on=>{if(on&&S.view==='picker')render();});
