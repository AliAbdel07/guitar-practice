/* ---------- guided lessons ----------
   Notes are "name:beats", r is a rest, + stacks notes, ! marks a guitar chord. All tunes are public domain or written for this app. */
const ODE_N='E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2';
const BUNS='E4:1 D4:1 C4:2 E4:1 D4:1 C4:2 C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4:1 D4:1 C4:2';
const MARY='E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2 D4:1 D4:1 D4:2 E4:1 G4:1 G4:2 E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:1 C4:4';
const TWINK='C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2';
const FRERE='C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 C4:1 G3:1 C4:2 C4:1 G3:1 C4:2';
const SAINTS='r:1 C4:1 E4:1 F4:1 G4:4 r:1 C4:1 E4:1 F4:1 G4:4 r:1 C4:1 E4:1 F4:1 G4:2 E4:2 C4:2 E4:2 D4:4 r:1 E4:1 E4:1 D4:1 C4:3 C4:1 E4:2 G4:1 G4:1 F4:4 r:2 E4:1 F4:1 G4:2 E4:2 C4:2 D4:2 C4:4';
const JINGLE='E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4';
const ELISE='r:2 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1 r:.5 C4:.5 E4:.5 A4:.5 B4:1 r:.5 E4:.5 G#4:.5 B4:.5 C5:1 r:.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1 r:.5 C4:.5 E4:.5 A4:.5 B4:1 r:.5 E4:.5 C5:.5 B4:.5 A4:3';
const GREEN='r:2 A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3';
const L_=(id,t,by,bt,bpm,rh,o={})=>({id,t,by,bt,bpm,rh,...o});
const PATH={
p:[
 ['Five notes, right hand','Thumb on middle C, one finger per white key.',[
  L_('p-steps','Up and down','Warm-up',4,80,'C4:1 D4:1 E4:1 F4:1 G4:4 G4:1 F4:1 E4:1 D4:1 C4:4'),
  L_('p-buns','Hot Cross Buns','Traditional',4,80,BUNS),
  L_('p-mary','Mary Had a Little Lamb','Traditional',4,90,MARY),
  L_('p-ode','Ode to Joy','Ludwig van Beethoven',4,96,ODE_N)]],
 ['Reaching further','Your hand starts to move away from middle C.',[
  L_('p-twinkle','Twinkle, Twinkle','Traditional',4,90,TWINK),
  L_('p-frere','Frère Jacques','Traditional',4,96,FRERE),
  L_('p-saints','When the Saints Go Marching In','Traditional',4,110,SAINTS),
  L_('p-jingle','Jingle Bells','James Pierpont',4,110,JINGLE)]],
 ['Left hand','Bass clef, below middle C.',[
  L_('p-lsteps','Up and down, left hand','Warm-up',4,80,'',{lh:'C3:1 D3:1 E3:1 F3:1 G3:4 G3:1 F3:1 E3:1 D3:1 C3:4'}),
  L_('p-lmary','Mary, left hand','Traditional',4,86,'',{lh:MARY.replace(/4:/g,'3:')}),
  L_('p-canon','Canon bass line','Johann Pachelbel, moved to C',4,80,'',{lh:'C3:2 G2:2 A2:2 E2:2 F2:2 C3:2 F2:2 G2:2 C3:2 G2:2 A2:2 E2:2 F2:2 G2:2 C3:4'})]],
 ['Chords and both hands','Play stacked notes at the same moment.',[
  L_('p-chords','Your first three chords','Warm-up',4,70,'C4+E4+G4:4 C4+F4+A4:4 B3+D4+G4:4 C4+E4+G4:4 C4+E4+G4:2 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4:2'),
  L_('p-four','Four chords, hundreds of songs','Warm-up',4,76,'C4+E4+G4:4 B3+D4+G4:4 C4+E4+A4:4 C4+F4+A4:4 C4+E4+G4:2 B3+D4+G4:2 C4+E4+A4:2 C4+F4+A4:2 C4+E4+G4:4'),
  L_('p-ode2','Ode to Joy, both hands','Ludwig van Beethoven',4,80,ODE_N,{lh:'C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:2 C3:2'}),
  L_('p-twinkle2','Twinkle, both hands','Traditional',4,80,TWINK,{lh:'C3:4 F3:2 C3:2 F3:2 C3:2 G3:2 C3:2 C3:2 F3:2 C3:2 G3:2 C3:2 F3:2 C3:2 G3:2 C3:4 F3:2 C3:2 F3:2 C3:2 G3:2 C3:2'})]],
 ['Real pieces','Openings worth knowing by heart.',[
  L_('p-elise','Für Elise, opening','Ludwig van Beethoven',3,90,ELISE),
  L_('p-minuet','Minuet in G','Christian Petzold',3,96,'D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3'),
  L_('p-green','Greensleeves','Traditional',3,100,GREEN)]]],
g:[
 ['The thin strings','Numbers are frets. 0 means play the string open.',[
  L_('g-open','All six open strings','Warm-up',4,80,'E2:2 A2:2 D3:2 G3:2 B3:2 E4:2 E4:2 B3:2 G3:2 D3:2 A2:2 E2:2'),
  L_('g-first','Three notes on one string','Warm-up',4,80,'E4:1 F4:1 G4:2 G4:1 F4:1 E4:2 E4:1 G4:1 F4:1 G4:1 E4:4'),
  L_('g-buns','Hot Cross Buns','Traditional',4,80,BUNS),
  L_('g-ode','Ode to Joy','Ludwig van Beethoven',4,90,ODE_N)]],
 ['Across the strings','Tunes that move from string to string.',[
  L_('g-mary','Mary Had a Little Lamb','Traditional',4,90,MARY),
  L_('g-frere','Frère Jacques','Traditional',4,90,FRERE,{tp:-5}),
  L_('g-twinkle','Twinkle, Twinkle','Traditional',4,90,TWINK,{tp:-5}),
  L_('g-saints','When the Saints Go Marching In','Traditional',4,110,SAINTS)]],
 ['First chords','Strum once each time a chord reaches the line.',[
  L_('g-emam','Em and Am','Warm-up',4,70,'!Em:4 !Em:4 !Am:4 !Am:4 !Em:4 !Am:4 !Em:4'),
  L_('g-gem','G and Em','Warm-up',4,70,'!G:4 !Em:4 !G:4 !Em:4 !G:2 !Em:2 !G:4'),
  L_('g-gcd','G, C and D','Warm-up',4,70,'!G:4 !C:4 !D:4 !G:4 !G:2 !C:2 !D:2 !D:2 !G:4'),
  L_('g-four','C, Am, F and G','Warm-up',4,70,'!C:4 !Am:4 !F:4 !G:4 !C:2 !Am:2 !F:2 !G:2 !C:4')]],
 ['Riffs and picking','Lower strings, one note at a time.',[
  L_('g-blues','Walking blues','Written for this app',4,90,'E2:1 G#2:1 B2:1 C#3:1 D3:1 C#3:1 B2:1 G#2:1 A2:1 C#3:1 E3:1 F#3:1 G3:1 F#3:1 E3:1 C#3:1 E2:1 G#2:1 B2:1 C#3:1 B2:1 D#3:1 F#3:1 A3:1 E2:1 G#2:1 B2:1 G#2:1 E2:4'),
  L_('g-rising','House of the Rising Sun picking','Traditional',6,150,'A2:1 E3:1 A3:1 C4:1 E4:1 C4:1 C3:1 E3:1 G3:1 C4:1 E4:1 C4:1 D3:1 A3:1 D4:1 F#4:1 D4:1 A3:1 F3:1 A3:1 C4:1 E4:1 C4:1 A3:1 A2:1 E3:1 A3:1 C4:1 E4:1 C4:1 E2:1 E3:1 G#3:1 B3:1 E4:1 B3:1 A2:6')]],
 ['Real pieces','Openings worth knowing by heart.',[
  L_('g-green','Greensleeves','Traditional',3,96,GREEN,{tp:-12}),
  L_('g-elise','Für Elise, opening','Ludwig van Beethoven',3,80,ELISE,{tp:-12})]]]};
const TOK=/^([A-G])([#b]?)(\d)$/;
function parseNotes(str,hand,tp=0){let t=0;const out=[];for(const k of str.split(/\s+/).filter(Boolean)){const [n,d]=k.split(':'),dur=+d;
  if(n[0]=='!')out.push({t,d:dur,chord:n.slice(1),notes:[]});
  else if(n!='r')out.push({t,d:dur,notes:n.split('+').map(x=>{const m=TOK.exec(x);let l=LET.indexOf(m[1]),a=m[2]=='#'?1:m[2]=='b'?-1:0,o=+m[3],mi=12*(o+1)+SEMI[l]+a;
    if(tp){mi+=tp;const s=NAMES[mi%12];l=LET.indexOf(s[0]);a=s[1]=='#'?1:s[1]=='b'?-1:0;o=Math.floor(mi/12)-1}return{m:mi,l,a,o,cl:hand,d:dur}})});
  t+=dur}return{ev:out,len:t}}
function buildLesson(L){const R=parseNotes(L.rh||'','t',L.tp),H=parseNotes(L.lh||'','b'),by=new Map();
 for(const e of[...R.ev,...H.ev]){const g=by.get(e.t);if(g){g.notes.push(...e.notes);g.d=Math.max(g.d,e.d)}else by.set(e.t,{...e,notes:[...e.notes]})}
 return{groups:[...by.values()].sort((a,b)=>a.t-b.t),len:Math.max(R.len,H.len)}}
const allLessons=i=>PATH[i].flatMap(u=>u[2]);
/* a tiny drawing of the tune itself, so every lesson has its own mark */
function mark(L){const {groups,len}=buildLesson(L),W=96,H=34,ms=groups.flatMap(g=>g.chord?[]:g.notes.map(n=>n.m)),lo=Math.min(...ms),hi=Math.max(...ms),n=Math.min(len,16);let s='';
 for(const g of groups){if(g.t>=n)break;const x=g.t/n*W,w=Math.max(3,g.d/n*W-1.5);
  if(g.chord)s+=`<rect x="${x}" y="3" width="${w}" height="${H-6}" rx="4" fill="${colsOf(parseChord(g.chord).pc)[0]}"/>`;
  else for(const k of g.notes)s+=`<rect x="${x}" y="${H-7-(k.m-lo)/Math.max(5,hi-lo)*(H-8)}" width="${Math.max(3,k.d/n*W-1.5)}" height="5" rx="2.5" fill="${LCOL[LET[k.l]]}"/>`}
 return `<svg class="mark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}
const stars=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 20 20" class="${i<=n?'on':''}"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.2 5.7L10 14.7l-5.2 2.8L6 11.8l-4.3-4 5.8-.7z"/></svg>`).join('')}</span>`;
const done=()=>store.get('gp.path',{});
const mainInst=()=>store.get('gp.inst','p')=='g'?'g':'p';
const nextLesson=(i=mainInst())=>{const d=done();return allLessons(i).find(L=>!d[L.id])||allLessons(i).find(L=>d[L.id]<3)||allLessons(i)[0]};
function renderPath(){const i=mainInst(),d=done(),nx=nextLesson(i).id;document.querySelectorAll('.pickinst button').forEach(b=>{b.classList.toggle('on',b.dataset.inst==i);b.setAttribute('aria-pressed',b.dataset.inst==i)});
 $('#path').innerHTML=PATH[i].map(([t,s,Ls])=>`<div class="unit"><h2>${t}</h2><p class="mut">${s}</p><div class="rows">${Ls.map(L=>`<button data-lesson="${L.id}" class="les${L.id==nx?' nx':''}">${mark(L)}<span class="lt"><b>${L.t}</b><span>${L.by}</span></span>${L.id==nx&&!d[L.id]?'<em>Up next</em>':stars(d[L.id]||0)}</button>`).join('')}</div></div>`).join('')}
document.querySelector('.pickinst').addEventListener('click',e=>{const b=e.target.closest('[data-inst]');if(!b)return;store.set('gp.inst',b.dataset.inst);if($('#qLvl').options.length){$('#qInst').value=b.dataset.inst;$('#qInst').onchange()}renderPath()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b)openPlayer(b.dataset.lesson)});
