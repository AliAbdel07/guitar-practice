/* ---------- read music ---------- */
const LET=['C','D','E','F','G','A','B'],SEMI=[0,2,4,5,7,9,11];
const nMidi=n=>12*(n.o+1)+SEMI[n.l]+(n.a||0);
const nName=n=>LET[n.l]+(n.a>0?'♯':n.a<0?'♭':'');
const nStep=(n,cl)=>n.l+7*n.o-(cl=='b'?18:30); // 0 = bottom line (E4 treble, G2 bass)
const NT=s=>{const m=/^(?:(b):)?([A-G])([#b]?)(\d)$/.exec(s);return{l:LET.indexOf(m[2]),a:m[3]=='#'?1:m[3]=='b'?-1:0,o:+m[4],cl:m[1]?'b':'t'}};
function staff(notes,o={}){
 const gap=10,base=95,Y=st=>base-st*gap/2,sp=o.sp||46,x0=o.clef===false?24:62,w=x0+notes.length*sp+10;
 let s=`<svg viewBox="0 0 ${w} 160" aria-hidden="true">`;
 for(let i=0;i<5;i++)s+=`<line x1="4" x2="${w-4}" y1="${Y(i*2)}" y2="${Y(i*2)}" stroke="currentColor" stroke-width="1"/>`;
 const cl=o.cl||'t';if(o.clef!==false)s+=`<text x="8" y="${Y(cl=='b'?6:2)}" font-size="40" fill="currentColor" font-family="Bravura">${cl=='b'?'\uE062':'\uE050'}</text>`;
 if(o.time)s+=`<text x="46" y="${Y(6)-1}" font-size="21" font-weight="800" fill="currentColor"  text-anchor="middle">${o.time[0]}</text><text x="46" y="${Y(2)-1}" font-size="21" font-weight="800" fill="currentColor"  text-anchor="middle">${o.time[1]}</text>`;
 notes.forEach((n,i)=>{const x=x0+i*sp+sp/2,st=nStep(n,cl),y=Y(st),col=n.col||'currentColor',k=n.kind||'q';
  for(let L=-2;L>=st;L-=2)s+=`<line x1="${x-11}" x2="${x+11}" y1="${Y(L)}" y2="${Y(L)}" stroke="${col}" stroke-width="1.3"/>`;
  for(let L=10;L<=st;L+=2)s+=`<line x1="${x-11}" x2="${x+11}" y1="${Y(L)}" y2="${Y(L)}" stroke="${col}" stroke-width="1.3"/>`;
  const hollow=k=='w'||k=='h';
  s+=`<ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.5" transform="rotate(-20 ${x} ${y})" fill="${hollow?'none':col}" stroke="${col}" stroke-width="${hollow?1.8:1}"/>`;
  if(k!='w'){const up=st<4,sx=up?x+5.8:x-5.8,ey=up?y-32:y+32;s+=`<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" stroke="${col}" stroke-width="1.4"/>`;
   if(k=='e')s+=up?`<path d="M${sx} ${ey} q 9 8 7 20" fill="none" stroke="${col}" stroke-width="2"/>`:`<path d="M${sx} ${ey} q 9 -8 7 -20" fill="none" stroke="${col}" stroke-width="2"/>`}
  if(n.dot)s+=`<circle cx="${x+11}" cy="${st%2?y:y-4}" r="1.8" fill="${col}"/>`;
  if(n.a)s+=`<text x="${x-20}" y="${y}" font-size="40" fill="${col}" text-anchor="middle" font-family="Bravura">${n.a>0?'\uE262':'\uE260'}</text>`;
  if(n.lab){const c=LCOL[String(n.lab)[0]];s+=`<g class="lab" data-i="${i}">${c?`<circle cx="${x}" cy="148" r="11" fill="${c}"/>`:''}<text x="${x}" y="153" font-size="14" font-weight="800" fill="${c?'#1e1c45':'currentColor'}" text-anchor="middle">${esc(n.lab)}</text></g>`}
  if(o.hit)s+=`<rect class="hit" data-i="${i}" x="${x-sp/2}" y="0" width="${sp}" height="160" fill="transparent"/>`});
 return s+'</svg>'}
function where(n){const m=nMidi(n)-12,out=[];OPENMIDI.forEach((om,i)=>{const f=m-om;if(f>=0&&f<=5)out.push({s:i,f})});return out}
function fretboard(pos){const X=f=>18+f*56,Y=s=>12+(5-s)*14;let s=`<svg viewBox="0 0 320 96" aria-hidden="true">`;
 for(let i=0;i<6;i++)s+=`<line x1="18" x2="314" y1="${Y(i)}" y2="${Y(i)}" stroke="currentColor" stroke-width="${1+ (5-i)*.0}"/><text x="2" y="${Y(i)+4}" font-size="10" fill="currentColor">${['E','A','D','G','B','e'][i]}</text>`;
 for(let f=0;f<=5;f++)s+=`<line x1="${X(f)}" x2="${X(f)}" y1="${Y(5)}" y2="${Y(0)}" stroke="currentColor" stroke-width="${f?1:4}"/>`;
 for(let f=1;f<=5;f++)s+=`<text x="${X(f)-28}" y="94" font-size="9" fill="currentColor" text-anchor="middle">${f}</text>`;
 pos.forEach(p=>{const x=p.f?X(p.f)-28:10,y=Y(p.s);s+=p.f?`<circle cx="${x}" cy="${y}" r="6" fill="var(--cue)"/>`:`<circle cx="${x+3}" cy="${y}" r="5" fill="none" stroke="var(--cue)" stroke-width="2"/>`});
 return s+'</svg>'}
function keyboard(n){const o0=Math.max(1,n.o-(n.l<3?1:0)),W=22,whites=[],blacks=[];let s='';const tgt=nMidi(n);
 for(let o=o0;o<o0+2;o++)LET.forEach((L,i)=>{const m=12*(o+1)+SEMI[i],x=((o-o0)*7+i)*W;whites.push(`<rect x="${x}" y="0" width="${W}" height="90" fill="${m==tgt?'var(--cue)':'#fff'}" stroke="#333"/>`+(m==60?`<text x="${x+W/2}" y="84" font-size="8" text-anchor="middle" fill="${m==tgt?'#fff':'#333'}">mid C</text>`:''));
  if([0,1,3,4,5].includes(i))blacks.push(`<rect x="${x+W*.68}" y="0" width="${W*.64}" height="56" fill="${m+1==tgt?'var(--cue)':'#222'}"/>`)});
 return `<svg viewBox="0 0 ${14*W} 92" aria-hidden="true">${whites.join('')}${blacks.join('')}</svg>`}
const posText=p=>p.map(x=>`string ${6-x.s} (${['low E','A','D','G','B','high E'][x.s]}) ${x.f?'fret '+x.f:'open'}`).join(', or ');
const inst=()=>$('#qInst').value;
const LESSONS_G=[
['1. The staff',`<p>Music is written on a <b>staff</b>: five lines with four spaces between them. Each line and each space is one note. The higher a note sits, the higher it sounds.</p><p>The curly sign at the start is the <b>treble clef</b>. Guitar music always uses it. (Guitar actually sounds one octave lower than written, but you don't need to think about that. Just read and play.)</p>`,()=>staff(['E4','F4','G4','A4','B4','C5','D5','E5','F5'].map(s=>({...NT(s),lab:s[0]})),{sp:36})],
['2. Lines and spaces',`<p>The notes on the <b>lines</b>, bottom to top, are <b>E G B D F</b>: "Every Good Boy Does Fine".</p><p>The notes in the <b>spaces</b>, bottom to top, spell <b>F A C E</b>.</p><p>Note names only use the letters A to G, then repeat. Going up one line or space moves one letter forward.</p>`,()=>staff(['E4','G4','B4','D5','F5'].map(s=>({...NT(s),lab:s[0]}))) + staff(['F4','A4','C5','E5'].map(s=>({...NT(s),lab:s[0]})))],
['3. Below the staff: ledger lines',`<p>Low notes go below the staff on short extra lines called <b>ledger lines</b>. Keep counting down the alphabet: under the bottom line E comes D, then C on the first ledger line, then B, A, G, F, and the low E on three ledger lines.</p><p>That's the useful part for guitar: these are your <b>open strings</b>. Learn these six shapes first.</p>`,()=>staff([['E3','6 low E'],['A3','5 A'],['D4','4 D'],['G4','3 G'],['B4','2 B'],['E5','1 high E']].map(([s,l])=>({...NT(s),lab:l.split(' ')[0]})),{sp:52})+'<p class="small mut">Numbers are string numbers: 6 is the thick low E, 1 is the thin high E.</p>'],
['4. Sharps, flats and naturals',`<p>A <b>sharp ♯</b> raises a note by one fret. A <b>flat ♭</b> lowers it by one fret. So F♯ is one fret above F, and B♭ is one fret below B.</p><p>A <b>natural ♮</b> cancels a sharp or flat. Sharps or flats placed right after the clef are the <b>key signature</b>: they apply to that note everywhere in the piece unless cancelled.</p>`,()=>staff([{...NT('F4'),lab:'F'},{...NT('F#4'),lab:'F♯'},{...NT('B4'),lab:'B'},{...NT('Bb4'),lab:'B♭'}],{sp:56})],
['5. Rhythm: how long each note lasts',`<p>The shape of a note tells you how long to hold it, counted in beats:</p><p><b>Whole note</b> (hollow, no stem) 4 beats · <b>Half note</b> (hollow with stem) 2 beats · <b>Quarter note</b> (filled with stem) 1 beat · <b>Eighth note</b> (with a flag) half a beat. A <b>dot</b> after a note adds half its value again, so a dotted half is 3 beats.</p><p>The two numbers at the start are the <b>time signature</b>. In 4/4 the top number says there are 4 beats in each bar and the bottom says a quarter note gets one beat. Count "1 2 3 4" steadily and play on the numbers.</p>`,()=>staff([{...NT('G4'),kind:'w',lab:'4'},{...NT('G4'),kind:'h',lab:'2'},{...NT('G4'),kind:'h',dot:1,lab:'3'},{...NT('G4'),kind:'q',lab:'1'},{...NT('G4'),kind:'e',lab:'½'}],{time:[4,4],sp:52})+'<p class="small mut">Numbers under the notes are beats.</p><div class="ctl"><button class="btn" id="rhy">Hear 1 bar of quarter notes then eighth notes</button></div>'],
['6. Notation vs tab',`<p><b>Tab</b> shows <i>where</i> to put your fingers (string and fret) but not how long notes last. <b>Notation</b> shows <i>which note</i> and <i>how long</i>. Many songbooks show both stacked together. Read the rhythm from the notes and the position from the tab.</p><p>Tip: 5 minutes of the quiz a day beats one long session. Say the note name out loud as you play it.</p>`,()=>''],
];
const LESSONS_P=[
['1. The staff',`<p>Music is written on a <b>staff</b>: five lines with four spaces between them. Each line and each space is one note. The higher a note sits, the higher it sounds.</p><p>Piano uses two staffs joined together, called the <b>grand staff</b>. The top one has the <b>treble clef</b> and is usually for your right hand. The bottom one has the <b>bass clef</b> and is usually for your left hand.</p>`,()=>staff(['E4','F4','G4','A4','B4','C5','D5','E5','F5'].map(s=>({...NT(s),lab:s[0]})),{sp:36})+staff(['b:G2','b:A2','b:B2','b:C3','b:D3','b:E3','b:F3','b:G3','b:A3'].map(s=>({...NT(s),lab:s[2]})),{sp:36,cl:'b'})],
['2. Treble clef notes',`<p>Treble clef <b>lines</b>, bottom to top: <b>E G B D F</b>, "Every Good Boy Does Fine". <b>Spaces</b>: <b>F A C E</b>.</p><p>Note names use the letters A to G, then repeat. Each step up a line or space moves one letter forward, which is one white key to the right on the piano.</p>`,()=>staff(['E4','G4','B4','D5','F5'].map(s=>({...NT(s),lab:s[0]})))+staff(['F4','A4','C5','E5'].map(s=>({...NT(s),lab:s[0]})))],
['3. Bass clef notes',`<p>Bass clef <b>lines</b>, bottom to top: <b>G B D F A</b>, "Good Boys Do Fine Always". <b>Spaces</b>: <b>A C E G</b>, "All Cows Eat Grass".</p><p>The two dots of the bass clef sit around the F line, which is why it's also called the F clef.</p>`,()=>staff(['b:G2','b:B2','b:D3','b:F3','b:A3'].map(s=>({...NT(s),lab:s[2]})),{cl:'b'})+staff(['b:A2','b:C3','b:E3','b:G3'].map(s=>({...NT(s),lab:s[2]})),{cl:'b'})],
['4. Middle C and ledger lines',`<p>Notes above or below a staff go on short extra lines called <b>ledger lines</b>. <b>Middle C</b> sits on one ledger line: just below the treble staff, or just above the bass staff. It's the same key either way, the C near the middle of the piano.</p><p>Use middle C as your landmark and count up or down from it.</p>`,()=>staff([{...NT('C4'),lab:'C'},{...NT('D4'),lab:'D'},{...NT('A5'),lab:'A'},{...NT('C6'),lab:'C'}],{sp:52})+staff([{...NT('b:C4'),lab:'C'},{...NT('b:B3'),lab:'B'},{...NT('b:F2'),lab:'F'},{...NT('b:E2'),lab:'E'}],{sp:52,cl:'b'})],
['5. Sharps, flats and the black keys',`<p>A <b>sharp ♯</b> means the key just to the right (usually a black key). A <b>flat ♭</b> means the key just to the left. So F♯ is the black key right of F, and B♭ is the black key left of B. A <b>natural ♮</b> cancels them.</p><p>Find C on the keyboard: it's the white key just left of each group of <b>two</b> black keys. Sharps or flats right after the clef are the <b>key signature</b> and apply all through the piece.</p>`,()=>staff([{...NT('F4'),lab:'F'},{...NT('F#4'),lab:'F♯'},{...NT('B4'),lab:'B'},{...NT('Bb4'),lab:'B♭'}],{sp:56})+'<div class="fb">'+keyboard(NT('C4'))+'</div>'],
LESSONS_G[4],
['7. Practice tips',`<p>Learn landmark notes first (middle C, treble G, bass F), then read by step: next line or space = next letter. Say note names out loud as you play. Five minutes of the quiz a day beats one long session.</p>`,()=>''],
];
function renderLessons(){const L=inst()=='p'?LESSONS_P:LESSONS_G;$('#lessons').innerHTML=L.map(([t,h,svg])=>`<div class="lesson"><h3>${t}</h3>${h}<div class="lsvg">${svg()}</div></div>`).join('');
 const b=$('#rhy');if(b)b.onclick=async()=>{await getAC();const t=ac.currentTime+.1,q=.6;for(let i=0;i<4;i++)click(t+i*q,i==0);for(let i=0;i<8;i++)click(t+4*q+i*q/2,i==0)}}
const LVL_P={1:['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5'],2:['b:E2','b:F2','b:G2','b:A2','b:B2','b:C3','b:D3','b:E3','b:F3','b:G3','b:A3','b:B3','b:C4'],3:['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5','b:E2','b:F2','b:G2','b:A2','b:B2','b:C3','b:D3','b:E3','b:F3','b:G3','b:A3','b:B3','b:C4'],4:['C4','C#4','D4','Eb4','E4','F4','F#4','G4','Ab4','A4','Bb4','B4','C5','F#5','Bb4','b:F#2','b:Bb2','b:C3','b:C#3','b:Eb3','b:E3','b:F3','b:F#3','b:G3','b:Ab3','b:A3','b:Bb3']};
const LVL=()=>inst()=='p'?LVL_P:LVL_G;
const LVLN={g:['Level 1: on the staff','Level 2: open position (ledger lines)','Level 3: with sharps and flats'],p:['Level 1: treble clef','Level 2: bass clef','Level 3: both clefs','Level 4: with sharps and flats']};
function fillLvl(){$('#qLvl').innerHTML=LVLN[inst()].map((t,i)=>`<option value="${i+1}">${t}</option>`).join('')}
let qMode='tap',qNote=null,qStreak=0,qLock=false,qOn=false,qHist=[],qFrame=0;
const LVL_G={1:['E4','F4','G4','A4','B4','C5','D5','E5','F5','G5'],2:['E3','F3','G3','A3','B3','C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5'],3:['E3','F3','F#3','G3','Ab3','A3','Bb3','B3','C4','C#4','D4','Eb4','E4','F4','F#4','G4','G#4','A4','Bb4','B4','C5','C#5','D5','Eb5','E5','F5','F#5','G5']};
function qBtns(){const acc_=String(LVL()[$('#qLvl').value]).includes('#');const names=acc_?['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']:LET;
 $('#qBtns').style.gridTemplateColumns=`repeat(${acc_?6:7},minmax(0,1fr))`;$('#qBtns').innerHTML=names.map(n=>`<button data-n="${n}">${n}</button>`).join('')}
const pcOf=n=>((SEMI[n.l]+(n.a||0))%12+12)%12;
const nameToPc=s=>(SEMI[LET.indexOf(s[0])]+(s[1]=='♯'?1:s[1]=='♭'?-1:0)+12)%12;
function nextQ(){const pool=LVL()[$('#qLvl').value];let s;do s=pool[Math.floor(Math.random()*pool.length)];while(qNote&&s==qNote.s&&pool.length>1);
 qNote={...NT(s),s};qLock=false;qHist=[];$('#qStaff').innerHTML=staff([qNote],{cl:qNote.cl});$('#qRes').textContent=qMode=='tap'?'What note is this?':'Play this note';$('#qRes').style.color='';$('#qWhere').innerHTML='';qBtns()}
function qResult(ok,msg){qLock=true;qStreak=ok?qStreak+1:0;$('#qStreak').textContent=qStreak;const best=store.get('gp.qbest',0);if(qStreak>best){store.set('gp.qbest',qStreak);$('#qBest').textContent=qStreak}
 $('#qRes').textContent=msg;$('#qRes').style.color=ok?'var(--ok)':'var(--bad)';
 $('#qStaff').innerHTML=staff([{...qNote,col:ok?'var(--ok)':'var(--bad)',lab:nName(qNote)}],{cl:qNote.cl});
 if(inst()=='p')$('#qWhere').innerHTML=nMidi(qNote)==60?'<div>That\'s middle C.</div>':'';
 else{const p=where(qNote);$('#qWhere').innerHTML=`<div>On guitar: ${posText(p)}</div><div class="fb">${fretboard(p)}</div>`}
 setTimeout(nextQ,ok?1400:2600)}
$('#qBtns').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b||qLock||qMode!='tap')return;const ok=nameToPc(b.dataset.n)==pcOf(qNote);
 b.classList.add(ok?'ok':'no');qResult(ok,ok?`Yes, ${nName(qNote)}!`:`That's ${nName(qNote)}`)});
$('#qLvl').onchange=()=>{qStreak=0;$('#qStreak').textContent=0;nextQ()};
$('#qMode').onclick=()=>{qMode=qMode=='tap'?'play':'tap';$('#qMode').textContent=qMode=='tap'?'Mode: tap the name':'Mode: play it';
 $('#qBtns').style.display=qMode=='tap'?'':'none';$('#qPlayCtl').style.display=qMode=='play'?'':'none';if(qMode=='tap')stopRead();nextQ()};
function readTick(){if(++qFrame%2)return;const lv=level();if(qLock||!isPlaying(lv)){qHist=[];if(micQuiet()&&!qLock)$('#qRes').textContent=micNote();return}
 const f=yin(tbuf,mac.sampleRate);if(f<0)return;const m=Math.round(69+12*Math.log2(f/440));qHist.push(m);if(qHist.length<4)return;qHist=qHist.slice(-4);
 if(!qHist.every(x=>x==m))return;const tgt=nMidi(qNote)-(inst()=='p'?0:12);
 if(m==tgt)qResult(true,`Yes, ${nName(qNote)}!`);
 else if((m-tgt)%12==0)qResult(true,`${nName(qNote)}, right note but ${m>tgt?'higher':'lower'} than written`);
 else qResult(false,`You played ${NAMES[(m%12+12)%12]}. This is ${nName(qNote)}`)}
async function startRead(){stopAlongM();if(!await startMic($('#eRead')))return;qOn=true;$('#qListen').textContent='Stop';$('#qListen').classList.add('on');qHist=[];listen(readTick)}
function stopRead(){if(!qOn)return;qOn=false;unlisten();$('#qListen').textContent='Listen';$('#qListen').classList.remove('on')}
$('#qListen').onclick=()=>qOn?stopRead():startRead();
$('#qInst').onchange=()=>{store.set('gp.inst',inst());fillLvl();renderLessons();qStreak=0;$('#qStreak').textContent=0;qNote=null;nextQ()};
const RANGE={t:[30,42],b:[18,30]};// diatonic numbers: treble D4(29)..A5, bass F2..C4 roughly
function melody(cl){const [lo,hi]=RANGE[cl];let d=lo+Math.floor(Math.random()*(hi-lo)),out=[];
 for(let i=0;i<8;i++){out.push(d);const jump=[-2,-1,-1,1,1,2,0,3,-3][Math.floor(Math.random()*9)];d=Math.max(lo-1,Math.min(hi,d+jump))}
 return out.map(d=>{const n={l:d%7,o:Math.floor(d/7),a:0};return{...n,lab:LET[n.l]}})}
let mLabels=true,mOn=false,mLast=0,mCool=0,mRight=0,mWrong=0,mWrongFlag=false;
let mStaves=[],mPos=0,mBad=-1;
function drawMelody(){const o={sp:40,big:1,hit:1};let k=0;
 $('#mStaff').innerHTML=mStaves.map(st=>staff(st.notes.map(n=>{const i=k++;return{...n,col:!mOn?undefined:i<mPos?'var(--ok)':i==mPos?(mBad==i?'var(--bad)':'var(--cue)'):undefined}}),{...o,cl:st.cl})).join('');
 $('#mStaff').classList.toggle('hide',!mLabels)}
function newMelody(){const c=$('#mClef').value;mStaves=c=='g'?[{cl:'t',notes:melody('t')},{cl:'b',notes:melody('b')}]:[{cl:c,notes:melody(c)}];mPos=0;mBad=-1;drawMelody();if(mOn){$('#mAlong').textContent='Stop';$('#mStat').textContent='Play the blue note'}}
const mFlat=()=>mStaves.flatMap(st=>st.notes.map(n=>({...n,cl:st.cl})));
$('#mNew').onclick=newMelody;$('#mClef').onchange=newMelody;
$('#mLab').onclick=()=>{mLabels=!mLabels;$('#mLab').textContent='Letters: '+(mLabels?'on':'off');$('#mLab').classList.toggle('on',mLabels);newMelody()};
$('#mStaff').addEventListener('click',e=>{const r=e.target.closest('rect.hit');if(!r)return;const svg=r.closest('svg');const t=svg.querySelector(`.lab[data-i="${r.dataset.i}"]`);if(t)t.classList.toggle('show')});
/* shared note listener: single notes by pitch, several notes by note content */
let hHist=[],hOk=0,hWrong=0;
const midiName=m=>NAMES[(m%12+12)%12]+(Math.floor(m/12)-1);
function hearReset(){hHist=[];hOk=0;hWrong=0}
function hearCheck(exp,dt,prev=[],ring=[]){const lv=level();if(!isPlaying(lv)){chroma();hHist=[];hOk=0;hWrong=0;return{st:'quiet'}}
 if(exp.length==1&&!ring.length){const f=yin(tbuf,mac.sampleRate);chroma();if(f<0)return{st:'listen'};const m=Math.round(69+12*Math.log2(f/440));hHist.push(m);hHist=hHist.slice(-3);
  if(hHist.length<3||!hHist.every(x=>x==m))return{st:'listen'};const t=exp[0];
  if((m-t)%12==0){hOk+=dt;hWrong=0;return hOk>50?{st:'ok',oct:m!=t?(m>t?'higher':'lower'):''}:{st:'listen'}}
  hOk=0;if(prev.some(x=>(x-m)%12==0))return{st:'listen'};hWrong+=dt;return hWrong>250?{st:'wrong',heard:m}:{st:'listen'}}
 const ch=chroma(),mx=Math.max(...ch)||1,n=[...ch].map(v=>v/mx),tot=n.reduce((a,b)=>a+b,0)||1,pcs=[...new Set(exp.map(m=>(m%12+12)%12))],all=[...new Set([...pcs,...ring.map(m=>(m%12+12)%12)])];
 /* a low piano string also sounds its own fifth and third, so those don't count against the player */
 const own=new Set(all.flatMap(p=>[p,(p+7)%12,(p+4)%12])),inr=[...own].reduce((a,p)=>a+n[p],0)/tot,top=n.indexOf(1),miss=pcs.filter(p=>n[p]<.15);
 const before=prev.map(m=>(m%12+12)%12),extra=[...Array(12).keys()].filter(p=>n[p]>.4&&!own.has(p)&&!before.includes(p)).sort((a,b)=>n[b]-n[a]);
 if(!miss.length&&inr>=.6&&!extra.length&&(all.includes(top)||inr>.8)){hOk+=dt;hWrong=0;return hOk>120?{st:'ok'}:{st:'listen'}}
 hOk=0;hWrong+=dt;return hWrong>650?{st:'wrong',miss,extra}:{st:'listen'}}
const expMidi=n=>nMidi(n)-(inst()=='p'?0:12);
function mTick(){const now=performance.now(),dt=now-mLast;mLast=now;const notes=mFlat(),cur=notes[mPos];if(!cur)return;
 if(mCool>0){mCool-=dt;level();chroma();return}
 const pv=notes[mPos-1],r=hearCheck([expMidi(cur)],dt,pv?[expMidi(pv)]:[]);
 if(r.st=='quiet'&&micQuiet())readout($('#mStat'),micNote());
 if(r.st=='ok'){mRight++;mPos++;mBad=-1;mWrongFlag=false;hearReset();const nx=notes[mPos];mCool=nx&&expMidi(nx)==expMidi(cur)?450:150;
  if(!nx){readout($('#mStat'),`Done! ${mRight} right, ${mWrong} wrong. Tap Play it again, or New melody for another.`,'ok',true);$('#mAlong').textContent='Play it again';drawMelody();return}
  readout($('#mStat'),r.oct?`Right note, but ${r.oct} than written. Next!`:'Yes! Next note','ok',true);drawMelody()}
 else if(r.st=='wrong'){if(!mWrongFlag){mWrong++;mWrongFlag=true}mBad=mPos;readout($('#mStat'),`You played ${NAMES[(r.heard%12+12)%12]}. This note is ${nName(cur)}`,'bad');drawMelody();hWrong=-400}}
async function startAlongM(){if(!await startMic($('#eRead')))return;mOn=true;mPos=0;mBad=-1;mRight=0;mWrong=0;mWrongFlag=false;hearReset();mLast=performance.now();
 $('#mAlong').textContent='Stop';$('#mAlong').classList.add('on');$('#mMic').style.display='';readout($('#mStat'),'Play the blue note','',true);drawMelody();listen(mTick)}
function stopAlongM(){if(!mOn)return;mOn=false;unlisten();$('#mAlong').textContent='Play along';$('#mAlong').classList.remove('on');$('#mMic').style.display='none';drawMelody()}
$('#mAlong').onclick=()=>{if(mOn&&mPos<mFlat().length)return stopAlongM();stopRead();startAlongM()};
function renderRead(){if(!$('#mStaff').innerHTML){$('#mClef').value=store.get('gp.inst','p')=='p'?'g':'t';newMelody()}if(!$('#qLvl').options.length){$('#qInst').value=store.get('gp.inst','p');fillLvl()}if(!$('#lessons').innerHTML)renderLessons();$('#qBest').textContent=store.get('gp.qbest',0);if(!qNote)nextQ()}
