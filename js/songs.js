/* ---------- songs ---------- */
const SAMPLES=[
{id:'s1',title:'Amazing Grace',artist:'Traditional (John Newton, 1779)',capo:0,bpm:80,beats:3,tr:0,body:`[Verse 1]
G              G7         C        G
Amazing grace, how sweet the sound
G                      D
That saved a wretch like me
G            G7        C         G
I once was lost, but now am found
G         D          G
Was blind, but now I see

[Verse 2]
G                G7          C          G
'Twas grace that taught my heart to fear
G                    D
And grace my fears relieved
G                 G7          C       G
How precious did that grace appear
G         D           G
The hour I first believed`},
{id:'s2',title:'Oh! Susanna',artist:'Stephen Foster, 1848',capo:0,bpm:100,beats:4,tr:0,body:`[Verse]
C                                       G
I come from Alabama with my banjo on my knee
C                                 G        C
I'm going to Louisiana, my true love for to see

[Chorus]
F                C                 G
Oh, Susanna, oh don't you cry for me
C                                         G        C
For I come from Alabama with my banjo on my knee`},
{id:'s3',title:'House of the Rising Sun',artist:'Traditional',capo:0,bpm:76,beats:6,tr:0,body:`[Verse 1]
     Am      C       D          F
There is a house in New Orleans
     Am       C        E
They call the Rising Sun
       Am      C        D          F
And it's been the ruin of many a poor boy
     Am      E        Am
And God, I know I'm one

[Verse 2]
    Am        C        D           F
My mother was a tailor
    Am       C          E
She sewed my new blue jeans
    Am        C       D            F
My father was a gambling man
    Am       E           Am
Down in New Orleans`}];
let songs=store.get('gp.songs',null);if(!Array.isArray(songs)||!songs.length)songs=SAMPLES.map(s=>({...s}));
let curId=store.get('gp.cur','s1');if(!songs.find(s=>s.id==curId))curId=songs[0].id;
const save=()=>{store.set('gp.songs',songs);store.set('gp.cur',curId)};
const cur=()=>songs.find(s=>s.id==curId)||songs[0];

const HEAD=/^\s*[\[{(]?\s*(verse|chorus|pre-?chorus|bridge|intro|outro|solo|interlude|instrumental|refrain|tag|hook|ending|coda|break)\b[^\]})]{0,24}[\]})]?\s*:?\s*$/i;
const clean=t=>t.replace(/^[(|]+|[)|]+$/g,'');
function isChordLine(l){const t=l.trim().split(/\s+/).filter(Boolean);if(!t.length)return false;const n=t.filter(x=>parseChord(clean(x))).length;return n>0&&n>=t.length*.6}
function parseSong(body){
 const L=body.replace(/\r/g,'').replace(/\t/g,'    ').split('\n'),rows=[];
 for(let i=0;i<L.length;i++){const l=L[i];
  if(!l.trim()){rows.push({t:'blank'});continue}
  if(HEAD.test(l)){rows.push({t:'head',x:l.trim().replace(/^[\[{(]|[\]})]$|:$/g,'')});continue}
  if(/\[[A-G][^\]\s]{0,8}\]/.test(l)){const segs=[];const re=/\[([^\]]+)\]/g;let last=0,m,ch=null;
   while(m=re.exec(l)){if(!parseChord(m[1]))continue;const tx=l.slice(last,m.index);if(tx||ch)segs.push({c:ch,x:tx});ch=m[1];last=m.index+m[0].length}
   segs.push({c:ch,x:l.slice(last)});rows.push({t:'pair',segs});continue}
  if(isChordLine(l)){const pos=[];const re=/\S+/g;let m;while(m=re.exec(l))pos.push({i:m.index,c:m[0]});
   const nx=L[i+1];
   if(nx!=null&&nx.trim()&&!isChordLine(nx)&&!HEAD.test(nx)){i++;const ly=nx.padEnd(pos[pos.length-1].i+1);const segs=[];
    if(pos[0].i>0)segs.push({c:null,x:ly.slice(0,pos[0].i)});
    pos.forEach((p,k)=>segs.push({c:p.c,x:ly.slice(p.i,k+1<pos.length?pos[k+1].i:undefined)}));
    rows.push({t:'pair',segs})}
   else rows.push({t:'pair',segs:pos.map(p=>({c:p.c,x:''}))});continue}
  rows.push({t:'text',x:l})}
 return rows;
}
let seq=[],fi=0;
function chordsOf(s){const set=[];for(const r of parseSong(s.body))if(r.t=='pair')for(const g of r.segs)if(g.c){const c=clean(g.c);if(parseChord(c)){const n=tr(c,s.tr||0);if(!set.includes(n))set.push(n)}}return set}
function renderSong(){
 const s=cur();$('#sTitle').textContent=s.title||'Untitled';
 {const c=$('#sCred');c.textContent=s.cred||'';if(/^https:\/\//.test(s.src||'')){const a=document.createElement('a');a.href=s.src;a.target='_blank';a.rel='noopener';a.textContent=s.cred?' View the original page':'Original source';c.appendChild(a)}}
 $('#sMeta').textContent=[s.artist,s.capo?'Capo '+s.capo:'',s.beats?s.beats+' beats per bar':''].filter(Boolean).join(', ');
 $('#tVal').textContent=(s.tr>0?'+':'')+(s.tr||0);$('#bpm').value=s.bpm||80;
 seq=[];let h='';
 for(const r of parseSong(s.body)){
  if(r.t=='blank')h+='<div class="blank"></div>';
  else if(r.t=='head')h+=`<div class="head">${esc(r.x)}</div>`;
  else if(r.t=='text')h+=`<div class="row"><span class="seg"><span class="ly">${esc(r.x)}</span></span></div>`;
  else{h+='<div class="row">';for(const g of r.segs){let c='';if(g.c){const cc=clean(g.c);if(parseChord(cc)){const n=tr(cc,s.tr||0);c=`<b class="ch" data-i="${seq.length}" style="background:${chordBg(n)}">${esc(n)}</b>`;seq.push(n)}else c=`<b class="ch">${esc(g.c)}</b>`}
    else c='<b class="ch"></b>';h+=`<span class="seg">${c}<span class="ly">${esc(g.x)||'&nbsp;'}</span></span>`}h+='</div>'}
 }
 $('#sheet').innerHTML=h;
 const cs=chordsOf(s);$('#strip').innerHTML=cs.map(c=>svgChord(c)).join('')||'<p class="mut">No chords found yet. Tap Edit to add some.</p>';
 fi=Math.min(fi,Math.max(0,seq.length-1));if(follow)markFollow(false);
}
function renderLib(){
 const q=$('#q').value.trim().toLowerCase();
 $('#lib').innerHTML=songs.filter(s=>!q||(s.title+' '+s.artist).toLowerCase().includes(q)).map(s=>`<button class="card${s.id==curId?' cur':''}" data-song="${esc(s.id)}"><h3>${esc(s.title||'Untitled')}</h3><div class="mut small">${esc(s.artist||'')}</div><div class="chips">${chordsOf(s).slice(0,8).map(c=>`<span class="chip" style="background:${chordBg(c)}">${esc(c)}</span>`).join('')}</div></button>`).join('')||'<p class="mut">No songs match.</p>';
}

/* ---------- auto-scroll ---------- */
let scr=false,sraf=0,slast=0,sacc=0;
function stepScroll(t){if(!scr)return;const dt=slast?(t-slast)/1000:0;slast=t;sacc+=dt*(+$('#spd').value)*9;
 if(sacc>=1){const n=Math.floor(sacc);sacc-=n;const el=document.scrollingElement;const before=el.scrollTop;el.scrollTop+=n;if(el.scrollTop===before&&before>0){stopScroll();return}}
 sraf=requestAnimationFrame(stepScroll)}
function stopScroll(){scr=false;cancelAnimationFrame(sraf);$('#bScroll').classList.remove('on');$('#bScroll').textContent='Auto-scroll'}
$('#bScroll').onclick=()=>{if(scr)return stopScroll();scr=true;slast=0;sacc=0;$('#bScroll').classList.add('on');$('#bScroll').textContent='Stop scroll';sraf=requestAnimationFrame(stepScroll)};

/* ---------- play along (follow) ---------- */
let follow=false,fListen=false,hold=0,cool=0,lastT=0,fBad=0;
function markFollow(scroll=true){
 document.querySelectorAll('#sheet .ch.cur').forEach(e=>e.classList.remove('cur'));
 document.querySelectorAll('#sheet .ch[data-i]').forEach(e=>e.classList.toggle('done',+e.dataset.i<fi));
 const el=document.querySelector(`#sheet .ch[data-i="${fi}"]`);if(el){el.classList.add('cur');if(scroll)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 $('#fCur').innerHTML=seq[fi]?svgChord(seq[fi],{cls:'big'}):'';$('#fNext').innerHTML=seq[fi+1]?svgChord(seq[fi+1],{cls:'next'}):'<div class="dg next mut small">end</div>'}
function openFollow(){if(!seq.length)return;follow=true;document.body.classList.add('busy');stopScroll();$('#follow').classList.add('on');$('#bFollow').classList.add('on');markFollow();startFollowMic()}
function closeFollow(){if(follow)document.body.classList.remove('busy');follow=false;$('#follow').classList.remove('on');$('#bFollow').classList.remove('on');stopFollowMic();if(fEnd){fEnd=false;fi=0}document.querySelectorAll('#sheet .ch').forEach(e=>e.classList.remove('cur','done'))}
let fEnd=false;/* the song was played to its end, so listening again starts from the top */
async function startFollowMic(){if(fEnd)go(0);const ok=await startMic($('#eSong'));if(!ok){readout($('#fStat'),'Mic off. Tap Next as you change chords.','',true);return}
 fListen=true;$('#fMic').textContent='Stop listening';hold=0;cool=0;lastT=performance.now();listen(followTick)}
function stopFollowMic(){fListen=false;$('#fMic').textContent='Listen';unlisten()}
let fAt=0;function go(i){if(fEnd){fEnd=false;if(!fListen)$('#fMic').textContent='Listen'}fAt=performance.now();fi=Math.max(0,Math.min(seq.length-1,i));hold=0;markFollow()}
function followTick(){const now=performance.now(),dt=now-lastT;lastT=now;const name=seq[fi];if(!name)return;
 const lv=level();if(!isPlaying(lv)){readout($('#fStat'),micQuiet()?micNote():`Strum ${name}`+(cur().capo?` (capo ${cur().capo})`:''));glide($('#fMet'),0);hold=0;fBad=0;chroma();return}
 const cap=cur().capo||0,j=judge(name,cap);glide($('#fMet'),Math.min(1,j.inr/.5));if(cool>0){cool-=dt;return}
 if(j.ok){fBad=0;hold+=dt;readout($('#fStat'),`${name} sounds good`,'ok');
  if(hold>150){if(fi>=seq.length-1){readout($('#fStat'),'Song finished, nice work!','ok',true);stopFollowMic();fEnd=true;$('#fMic').textContent='Play it again';return}
   const same=seq[fi+1]==name;go(fi+1);cool=same?1100:350}}
 else if(struckAt<fAt+60){hold=0;fBad=0;readout($('#fStat'),`Now ${name}`)}/* the last chord is still ringing */
 else{hold=0;fBad+=dt;if(fBad<500)return;const h=hints(name,j,cap);readout($('#fStat'),h.out[0]||`Listening for ${name}`,'bad')}}
$('#bFollow').onclick=()=>follow?closeFollow():openFollow();
$('#fClose').onclick=closeFollow;$('#fNx').onclick=()=>go(fi+1);$('#fPrev').onclick=()=>go(fi-1);
$('#fMic').onclick=()=>fListen?stopFollowMic():startFollowMic();
$('#sheet').addEventListener('click',e=>{const c=e.target.closest('.ch[data-i]');if(!c)return;fi=+c.dataset.i;if(!follow)openFollow();else go(fi)});


/* editor */
let editId=null,delArm=false;
function openEdit(id){editId=id;delArm=false;const s=id?songs.find(x=>x.id==id):{title:'',artist:'',capo:0,bpm:80,beats:4,body:'',src:'',cred:''};$('#fUrl').value=s.src||'';$('#fCred').value=s.cred||'';$('#fPaste').value='';$('#fDet').textContent='';$('#imp').open=!id;
 $('#eHead').textContent=id?'Edit song':'Add a song';$('#fT').value=s.title;$('#fA').value=s.artist;$('#fC').value=s.capo||0;$('#fB').value=s.bpm||80;$('#fM').value=String(s.beats||4);$('#fBody').value=s.body;
 $('#fDel').style.display=id?'':'none';$('#fDel').textContent='Delete song';show('edit')}
/* import from pasted web page */
const FOOT=/^(last update|rating|print|create correction|strumming pattern|related tabs|please,? rate|x|comments?|\d+ comments?|report bad tab|welcome offer|get effects|scan to play|share|tonebridge)\b/i;
const JUNK=/^(autoscroll|speed:|transpose|simplify|download pdf|save|edit|open official|backing track|check out the tab|official version|tuning:|key:|capo:|\d+(st|nd|rd|th) fret|standard tuning|author:|difficulty:|[\d,]+ views)/i;
const tcase=t=>t.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
function importPage(url,txt){const L=txt.replace(/\r/g,'').split('\n'),all=L.join('\n'),r={};
 let host='';try{host=new URL(url).hostname.replace(/^www\.|^tabs\./,'')}catch(e){}
 const site=/ultimate-guitar/.test(host)?'Ultimate Guitar':/songsterr/.test(host)?'Songsterr':/e-chords/.test(host)?'E-Chords':/azchords/.test(host)?'AZ Chords':/chordify/.test(host)?'Chordify':host;
 for(const l of L.slice(0,40)){const m=/^\s*(.+?)\s+(?:chords|tabs?|ukulele chords|bass tabs?)\s*(?:\(ver\.? ?\d+\))?\s+by\s+(.+?)\s*(?:@.*)?$/i.exec(l);if(m){r.title=tcase(m[1].toLowerCase()).replace(/\b(Of|The|A|An|And|In|On|To)\b/g,(w,_,i)=>i?w.toLowerCase():w);r.artist=m[2].trim();break}}
 if(!r.title){const m=/\/tab\/([^/]+)\/([^/?#]+?)-(?:chords|tabs?|ukulele)/i.exec(url);if(m){r.artist=tcase(m[1]);r.title=tcase(m[2])}}
 const cap=/capo:?\s*(\d{1,2})/i.exec(all);if(cap)r.capo=+cap[1];
 const bpm=/(\d{2,3})\s*bpm/i.exec(all);if(bpm)r.bpm=+bpm[1];
 const au=/author:\s*([^\s\[]+)/i.exec(all);
 let a=L.findIndex(l=>isChordLine(l)||HEAD.test(l)||/\[[A-G][^\]\s]{0,8}\]/.test(l));
 if(a<0)return null;let b=L.length;
 for(let i=a;i<L.length;i++){const t=L[i].trim();if(FOOT.test(t)){b=i;break}
  if(i+2<L.length&&[0,1,2].every(k=>/^\S+$/.test(L[i+k].trim())&&parseChord(L[i+k].trim()))&&!L[i-1]?.trim()){b=i;break}}
 const body=L.slice(a,b).filter(l=>!JUNK.test(l.trim())).join('\n').replace(/\n{3,}/g,'\n\n').replace(/\s+$/,'').replace(/^(\s*\n)+/,'');
 r.body=body;r.src=url;
 r.cred=[site&&('From '+site),au&&('transcribed by '+au[1]),r.artist&&('song by '+r.artist+'; lyrics and music © their owners')].filter(Boolean).join(', ');
 return r}
$('#fDetect').onclick=()=>{const r=importPage($('#fUrl').value.trim(),$('#fPaste').value);
 if(!r||!r.body){$('#fDet').textContent='No chords found in that text. Make sure you copied the whole page.';return}
 if(r.title)$('#fT').value=r.title;if(r.artist)$('#fA').value=r.artist;if(r.capo!=null)$('#fC').value=r.capo;if(r.bpm)$('#fB').value=r.bpm;
 $('#fBody').value=r.body;$('#fCred').value=r.cred;const n=r.body.split('\n').length;
 $('#fDet').textContent=`Found ${r.title?'"'+r.title+'"':'a song'}${r.artist?' by '+r.artist:''}, ${n} lines${r.capo?', capo '+r.capo:''}. Check it below, then Save.`;$('#imp').open=false};
$('#bNew').onclick=()=>openEdit(null);$('#bEdit').onclick=()=>openEdit(curId);
$('#fCancel').onclick=()=>show(editId?'song':'lib');
$('#fSave').onclick=()=>{const d={title:$('#fT').value.trim()||'Untitled',artist:$('#fA').value.trim(),capo:+$('#fC').value||0,bpm:+$('#fB').value||80,beats:+$('#fM').value||4,body:$('#fBody').value,src:$('#fUrl').value.trim(),cred:$('#fCred').value.trim()};
 if(editId)Object.assign(songs.find(x=>x.id==editId),d);else{const id='u'+Date.now();songs.push({id,tr:0,...d});editId=id}
 curId=editId;fi=0;save();show('song')};
$('#fDel').onclick=()=>{if(!delArm){delArm=true;$('#fDel').textContent='Tap again to delete';return}
 songs=songs.filter(x=>x.id!=editId);if(!songs.length)songs=SAMPLES.map(s=>({...s}));curId=songs[0].id;save();show('lib')};

/* transpose & bpm */
$('#tUp').onclick=()=>{const s=cur();s.tr=(s.tr||0)+1;if(s.tr>6)s.tr-=12;save();renderSong()};
$('#tDn').onclick=()=>{const s=cur();s.tr=(s.tr||0)-1;if(s.tr<-6)s.tr+=12;save();renderSong()};
$('#bpm').onchange=()=>{const s=cur();s.bpm=Math.min(240,Math.max(30,+$('#bpm').value||80));save();if(met&&metSrc=='song')metCfg.bpm=s.bpm};


/* click track for the open song */
$('#bMet').onclick=()=>met&&metSrc=='song'?metStop():metStart('song',{bpm:cur().bpm||80,beats:cur().beats||4});
