/* Turns a pasted chord sheet into sections of chords. Keeps chord names, section names and the capo. Drops lyrics, tab and page text.
   Runs in the browser only: pasted text is never sent anywhere. */
const ChordSheet=(()=>{
 const CHORD=/^[A-G](?:#|b)?(?:maj|min|dim|aug|m|M|\+|°)?\d{0,2}(?:\/9)?(?:(?:sus|add|maj|no|b|#)\d{0,2}){0,4}(?:\/[A-G](?:#|b)?)?$/;
 const NAMES='intro|verse|pre[- ]?chorus|post[- ]?chorus|chorus|refrain|bridge|middle 8|solo|guitar solo|outro|interlude|instrumental|hook|breakdown|break|ending|coda|riff|tag';
 const HEAD=new RegExp('^\\s*[\\[(]?\\s*((?:'+NAMES+')(?:\\s*\\d{1,2})?)\\s*(?:[(x×]\\s*x?\\d+\\s*x?\\)?)?\\s*[\\])]?\\s*(?:[:\\-]\\s*(.*)|)$','i');
 const NOISE=/^(?:[|/\\\-–—.,:*%~]+|x\d+|\d+x|\(?x\d+\)?|n\.?c\.?|\(|\))$/i;
 const clean=t=>t.replace(/♯/g,'#').replace(/♭/g,'b').replace(/^[(|{]+|[)|},.*]+$/g,'');
 const isChord=t=>CHORD.test(t);
 const title=s=>{s=s.trim().replace(/\s+/g,' ').toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1);};
 const base=s=>s.toLowerCase().replace(/[\s\d-]+/g,'');
 /* The chords on a line, or null if the line is lyrics or anything else. */
 function chordsIn(line){
  if(/^\s*[A-Ga-g][#b]?\s*[|:]?[-|].*-{3}/.test(line)||/-{5}/.test(line))return null;
  const inline=[...line.matchAll(/\[([^\]\s]{1,10})\]/g)].map(m=>clean(m[1])).filter(isChord);
  if(inline.length)return inline;
  const toks=line.replace(/\|/g,' ').split(/\s+/).filter(t=>t&&!NOISE.test(t)).map(clean).flatMap(t=>isChord(t)?[t]:/-|–/.test(t)?t.split(/[-–]/).filter(Boolean):[t]);
  if(!toks.length||!toks.every(isChord))return null;
  if(toks.join('')==='EADGBE')return null;
  return toks;
 }
 function parse(text){
  let capo=0,sections=[],cur=null,loose=[];
  String(text).replace(/\r/g,'').replace(/\u00a0/g,' ').split('\n').forEach(line=>{
   if(!line.trim())return;
   const c=line.match(/\b[Cc][Aa][Pp][Oo]\b[^\dIV]{0,12}(\d{1,2}|[IV]+)/);
   if(c){if(!capo&&!/no capo/i.test(line)){const r={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7}[c[1]];const n=r||+c[1]||0;if(n<12)capo=n;}return;}
   const h=line.match(HEAD);
   if(h){cur={name:title(h[1]),lines:[]};sections.push(cur);const rest=h[2]&&chordsIn(h[2]);if(rest)cur.lines.push(rest.join(' '));return;}
   const cs=chordsIn(line);if(!cs)return;
   (cur?cur.lines:loose).push(cs.join(' '));
  });
  /* A list of single chords above the first section is the page's chord legend, not music. */
  const music=loose.filter(l=>l.includes(' '));
  if(!sections.some(s=>s.lines.length))sections=loose.length?[{name:'Song',lines:music.length?music:[loose.join(' ')]}]:[];
  else if(music.length&&sections[0].name.toLowerCase()!=='intro')sections.unshift({name:'Intro',lines:music});
  /* "Chorus" with only lyrics under it means the same chords as last time. */
  sections.forEach((s,i)=>{if(!s.lines.length){const p=sections.slice(0,i).reverse().find(x=>x.lines.length&&base(x.name)===base(s.name));if(p)s.lines=p.lines.slice();}});
  return{capo,sections:sections.filter(s=>s.lines.length)};
 }
 return{parse,isChord:t=>isChord(clean(t.trim())),clean:t=>clean(t.trim())};
})();
