/* ---------- lesson player ---------- */
let pl=null;
const INK='#1e1c45',cv=$('#plC'),cx=cv.getContext('2d');
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const gpos=m=>{for(let i=5;i>=0;i--){const f=m-OPENMIDI[i];if(f>=0&&f<=4)return{s:i,f}}return{s:5,f:m-64}};
function openPlayer(id){const i=id[0],Ls=allLessons(i),L=Ls.find(x=>x.id==id);if(!L)return;metStop();
 const b=buildLesson(L);pl={L,i,...b,state:'ready',mode:store.get('gp.plmode','wait'),speed:1,letters:store.get('gp.letters',true),pos:-1,idx:0,right:0,seen:0,hits:[],held:new Set(),got:new Set(),bad:{},last:performance.now(),back:document.activeElement,lo:0,colors:{}};
 pl.sharpAt=new Set(b.groups.filter(g=>g.notes.some(n=>n.a)).map(g=>g.t));pl.multi=b.groups.some(g=>g.notes.length>1);pl.grand=!!(L.rh&&L.lh);pl.clef=L.lh&&!L.rh?'b':'t';
 $('#plT').textContent=L.t;$('#player').hidden=false;document.body.classList.add('busy','modal');plReset();plInst();plUI();plSay(i=='p'?(pl.multi?'Play the notes as they reach the line':'Play each note as it reaches the line'):b.groups[0].chord?'Strum each chord as it reaches the line':'Pluck each note as it reaches the line');
 plSize();cancelAnimationFrame(pl.raf);pl.raf=requestAnimationFrame(plTick);$('#plGo').focus({preventScroll:true})}
function plReset(){pl.groups.forEach(g=>{g.st=0;g.wrong=false;g.demo=false});pl.pos=-1;pl.idx=0;pl.right=0;pl.seen=0;pl.got.clear();pl.bad={};pl.hits=[];plHear0();$('#plDone').hidden=true;plTarget()}
function plHear0(){hearReset();pl.after=performance.now();pl.trough=1;pl.ok=0;pl.last2=null}
function closePlayer(){if(!pl)return;cancelAnimationFrame(pl.raf);unlisten();stayAwake(false);const b=pl.back;pl=null;$('#player').hidden=true;document.body.classList.remove('busy','modal');flushPrac();if(view=='learn')renderPath();if(view=='today')renderToday();if(b&&b.isConnected)b.focus({preventScroll:true});else{const n=document.querySelector('.les.nx');if(n)n.focus({preventScroll:true})}}
const plSay=(t,c='',now=c!='bad')=>readout($('#plS'),t,c,now);
function plUI(){const on=pl.state=='play',dm=pl.state=='demo';$('#plGo').textContent=on?'Pause':pl.state=='pause'?'Carry on':'Start';$('#plDemo').textContent=dm?'Stop':'Show me';
 $('#plMode').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.m==pl.mode);b.setAttribute('aria-pressed',b.dataset.m==pl.mode)});$('#plSp').textContent=Math.round(pl.speed*100)+'%';
 $('#plLab').hidden=pl.i=='g';$('#plLab').classList.toggle('on',pl.letters);$('#plLab').setAttribute('aria-pressed',pl.letters);$('#plSkip').style.visibility=on&&pl.mode=='wait'?'':'hidden';
 $('#plMidi').hidden=!(pl.i=='p'&&navigator.requestMIDIAccess)||midiOn}
async function plStart(){if(pl.state=='pause'){pl.state='play';plUI();if(pl.mic&&!stream)await startMic(null);return}
 const me=pl;plReset();try{await getAC()}catch(e){}
 const ok=await startMic(null);if(pl!=me)return;pl.mic=ok;pl.state='play';pl.pos=pl.mode=='time'?-pl.L.bt:-1;pl.cnt=null;stayAwake(true);plUI();
 plSay(ok||midiOn?(pl.mode=='time'?'Listen for the count':'Your turn'):pl.i=='p'?'The mic is off. Tap the keys below, or allow the mic and start again':'The mic is off. Tap the string below, or allow the mic and start again',ok||midiOn?'':'bad');plTarget()}
async function plDemo(){if(pl.state=='demo'){pl.state='ready';plReset();plUI();plSay('Your turn. Press Start');return}unlisten();const me=pl;try{await getAC()}catch(e){return}if(pl!=me)return;plReset();pl.state='demo';pl.pos=-1;plUI();plSay('This is how it goes')}
const plBps=()=>pl.L.bpm*pl.speed/60;
const pending=()=>pl.groups[pl.idx];
function ringing(g){return pl.groups.filter(x=>x.t<g.t&&x.t+x.d>g.t+.01).flatMap(x=>x.notes.filter(n=>x.t+n.d>g.t+.01).map(n=>n.m))}
function plHit(g,ok=true){g.st=ok?1:2;pl.seen++;if(ok&&!g.wrong)pl.right++;
 if(ok){pl.hits.push({g,at:performance.now()});plSay(g.wrong?'Got it':['Yes','Good','Nice','That’s it'][pl.seen%4],'ok')}
 if(!ok||g.wrong)(g.chord?[g.chord]:g.notes.map(n=>LET[n.l]+(n.a>0?'♯':n.a<0?'♭':''))).forEach(k=>pl.bad[k]=(pl.bad[k]||0)+1);
 while(pl.idx<pl.groups.length&&pl.groups[pl.idx].st)pl.idx++;pl.got.clear();plHear0();plTarget()}
function plWrong(g,txt){g.wrong=true;plSay(txt,'bad')}
const gName=g=>g.chord||g.notes.map(n=>LET[n.l]+(n.a>0?'♯':n.a<0?'♭':'')).join(' + ');
/* keys tapped on screen or played on a connected keyboard */
function plInput(m){if(!pl||pl.state!='play')return;practised(600);const g=pending();if(!g)return;if(pl.mode=='time'&&Math.abs(g.t-pl.pos)/plBps()>.35)return;
 const pcs=g.notes.map(n=>n.m);if(!pcs.includes(m)){plWrong(g,`That was ${NAMES[m%12]}. This is ${gName(g)}`);return}
 pl.got.add(m);if(pcs.every(x=>pl.got.has(x)))plHit(g)}
function plListen(dt,now){const lv=level();if(now-pl.after<130){chroma();pl.trough=Math.max(lv,QUIET*2);return}
 const g=pending();if(!g){chroma();return}
 const prev=pl.groups[pl.idx-1];
 /* a note that is still ringing doesn't count again: the level has to jump first */
 const fresh=lv>pl.trough*1.15+QUIET*2;if(!fresh)pl.trough=Math.min(pl.trough,Math.max(lv,QUIET*2));
 const same=prev&&(g.chord?prev.chord==g.chord:!prev.chord&&g.notes.every(n=>prev.notes.some(p=>(p.m-n.m)%12==0)));
 if(fresh)pl.struck=true;if((same||prev&&g.notes.length>1)&&!pl.struck){chroma();return}
 const inWin=pl.mode=='wait'||Math.abs(g.t-pl.pos)/plBps()<.4;
 if(!inWin){chroma();hearReset();return}
 if(g.chord){if(!isPlaying(lv)){chroma();pl.ok=0;pl.no=0;return}const j=judge(g.chord);if(j.ok){pl.no=0;pl.ok+=dt;if(pl.ok>140){pl.struck=false;plHit(g)}}else{pl.ok=0;pl.no=(pl.no||0)+dt;if(pl.no>700&&pl.struck){pl.no=-900;plWrong(g,hints(g.chord,j).out[0]||`Listening for ${g.chord}`)}}return}
 const r=hearCheck(g.notes.map(n=>n.m),dt,prev?prev.notes.map(n=>n.m):[],ringing(g));
 if(r.st=='ok'){pl.struck=false;plHit(g)}
 else if(r.st=='wrong'&&(!prev||pl.struck)){hWrong=-500;plWrong(g,r.heard!=null?`That was ${NAMES[((r.heard%12)+12)%12]}. This is ${gName(g)}`:`${r.miss&&r.miss.length?`Can't hear ${r.miss.map(p=>NAMES[p]).join(' or ')} yet`:r.extra&&r.extra.length?`Heard ${NAMES[r.extra[0]]} too`:'Not clear yet'}. This is ${gName(g)}`)}}
function plTick(now){if(!pl)return;const dt=Math.min(100,now-pl.last);pl.last=now;const st=pl.state;
 if(st=='play'){if(stream)plListen(dt,now);if(!pl)return;const g=pending(),v=plBps()*dt/1000;
  if(pl.mode=='wait'){const to=g?g.t:pl.len;pl.pos=Math.min(to,pl.pos+Math.max(v,(to-pl.pos-1)*dt/160));if(!g&&pl.pos>=pl.len-.01)return plFinish()}
  else{pl.pos+=v;const c=Math.floor(pl.pos+pl.L.bt);if(pl.pos<0&&c!=pl.cnt){pl.cnt=c;if(ac)click(ac.currentTime+.01,c==0);plSay(String(c+1))}
   while(pending()&&(pl.pos-pending().t)/plBps()>.4){const m=pending();plHit(m,false);plSay(`Missed ${gName(m)}`,'bad')}
   if(pl.pos>=pl.len)return plFinish()}
  if(silent>3000&&stream)plSay('No sound is reaching the app from the mic','',false)}
 else if(st=='demo'){pl.pos+=plBps()*dt/1000;for(const g of pl.groups)if(!g.demo&&g.t<=pl.pos){g.demo=true;g.st=1;pl.hits.push({g,at:now});if(g.chord)strumTone(g.chord,false,ac.currentTime+.005,.3);else g.notes.forEach(n=>tone(n.m,{inst:pl.i,dur:n.d/plBps(),vel:.45}));pl.idx=pl.groups.indexOf(g)+1;plTarget(g)}
  if(pl.pos>=pl.len){pl.state='ready';plReset();plUI();plSay('Your turn. Press Start')}}
 plDraw(now);$('#plBar').style.width=Math.max(0,Math.min(100,pl.pos/pl.len*100))+'%';pl.raf=requestAnimationFrame(plTick)}
function plFinish(){unlisten();stayAwake(false);flushPrac();const n=pl.groups.length,acc=pl.right/n,ti=pl.mode=='time';let s=acc>=.9?3:acc>=.7?2:acc>=.4?1:0;const capd=!ti&&s==3;if(!ti)s=Math.min(2,Math.max(1,s));
 const d=done(),was=d[pl.L.id]||0;if(s>was){d[pl.L.id]=s;store.set('gp.path',d)}pl.state='ready';plUI();plDraw(performance.now());
 const Ls=allLessons(pl.i),nx=Ls[Ls.indexOf(pl.L)+1],w=Object.entries(pl.bad).sort((a,b)=>b[1]-a[1]).slice(0,4);plSay('');
 $('#plDone').innerHTML=`${stars(s)}<h2>${s==3?'Got it, in time':s==2?'Nicely played':s==1?'You got through it':'Keep at it'}</h2><p>${pl.right} of ${n} right first time.${capd?' Play it in time to earn the third star.':''}</p>${w.length?`<p>Work on ${w.map(([k])=>`<span class="chip" style="background:${chordBg(k.replace('♯','#').replace('♭','b'))}">${esc(k)}</span>`).join(' ')}</p>`:''}<div class="ctl mid">${capd?'<button class="btn pri" data-a="time">Play it in time</button>':nx?'<button class="btn pri" data-a="next">Next lesson</button>':''}<button class="btn" data-a="again">Play it again</button>${capd&&nx?'<button class="btn" data-a="next">Next lesson</button>':''}</div>`;
 $('#plDone').hidden=false;const nid=nx&&nx.id;$('#plDone').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a=='next'){const bk=pl.back;openPlayer(nid);pl.back=bk}else{if(b.dataset.a=='time'){pl.mode='time';store.set('gp.plmode','time')}plStart()}};const fb=$('#plDone .btn');if(fb)fb.focus({preventScroll:true})}

/* ---- drawing ---- */
function plSize(){if(!pl)return;const r=cv.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);pl.W=r.width;pl.H=r.height;cv.width=r.width*d;cv.height=r.height*d;cv.style.width=r.width+'px';cv.style.height=r.height+'px';cx.setTransform(d,0,0,d,0,0);pl.colors={ink:css('--ink'),line:css('--staff'),bg:css('--bg'),mut:css('--mut'),bad:css('--bad'),cue:css('--cue')}}
addEventListener('resize',plSize);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',plSize);
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function pill(x,y,w,h,cols,r){rr(x,y,w,h,r);cx.fillStyle=cols[0];cx.fill();if(cols[1]){cx.save();cx.clip();cx.fillStyle=cols[1];cx.beginPath();cx.moveTo(x+w/2+h*.15,y);cx.lineTo(x+w,y);cx.lineTo(x+w,y+h);cx.lineTo(x+w/2-h*.15,y+h);cx.fill();cx.restore()}}
function plDraw(now){const {W,H,i,colors:C}=pl;if(!W)return;cx.clearRect(0,0,W,H);const piano=i=='p';let X0=Math.max(piano?104:74,Math.min(W*.27,260)),ppb=Math.max(64,Math.min(120,W/8))*(pl.L.bt==6?.8:1)*(pl.L.id.endsWith('elise')?1.6:1);
 const xOf=t=>X0+(t-pl.pos)*ppb,g=pending();let gap,yN,top,bot;
 if(piano){const ms=pl.groups.flatMap(g=>g.notes),st=n=>nStep(n,n.cl),parts=pl.grand?['t','b']:[pl.clef];const ext=parts.map(c=>{const s=ms.filter(n=>n.cl==c).map(st);return[Math.min(-2,...s)-1,Math.max(9,...s)+1]});
  const units=ext.reduce((a,e)=>a+e[1]-e[0],0)+(pl.grand?1:0);gap=Math.min(30,H*.9/(units/2));let y=(H-units*gap/2)/2;const base={};parts.forEach((c,k)=>{y+=ext[k][1]*gap/2;base[c]=y;y-=ext[k][0]*gap/2;y+=gap/2});
  yN=n=>base[n.cl]-nStep(n,n.cl)*gap/2;top=base[parts[0]]-4*gap;bot=base[parts[parts.length-1]];cx.strokeStyle=C.line;cx.lineWidth=1.5;
  for(const c of parts)for(let k=0;k<5;k++){cx.beginPath();cx.moveTo(0,base[c]-k*gap);cx.lineTo(W,base[c]-k*gap);cx.stroke()}pl.base=base}
 else{gap=Math.min(46,H*.86/5.6);const y0=(H-gap*5)/2;yN=n=>y0+(5-gpos(n.m).s)*gap;top=y0;bot=y0+5*gap;for(let k=0;k<6;k++){cx.strokeStyle=C.line;cx.lineWidth=1+k*.5;cx.beginPath();cx.moveTo(0,y0+k*gap);cx.lineTo(W,y0+k*gap);cx.stroke()}}
 if(piano)X0=Math.max(X0,gap*2.7+38);
 /* bar lines */
 cx.strokeStyle=C.line;cx.lineWidth=1.5;for(let b=0;b<=pl.len;b+=pl.L.bt){const x=xOf(b)-9;if(x>0&&x<W){cx.beginPath();cx.moveTo(x,top);cx.lineTo(x,bot);cx.stroke()}}
 /* the line */
 cx.fillStyle=C.cue;cx.globalAlpha=.16;cx.fillRect(X0-4,top-gap*.9,Math.min(34,ppb*.5),bot-top+gap*1.8);cx.globalAlpha=1;cx.fillRect(X0-6,top-gap*.9,4,bot-top+gap*1.8);
 const F='Gabarito,system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';
 for(const q of pl.groups){const x=xOf(q.t);if(x>W+20||x+q.d*ppb<-20)continue;const cur=q==g&&pl.state=='play',a=q.st==1?.35:1;cx.globalAlpha=a;
  if(q.chord){const w=Math.max(48,q.d*ppb-12),h=bot-top+gap*.7,c=colsOf(parseChord(q.chord).pc);if(q.st==2){rr(x,top-gap*.35,w,h,16);cx.strokeStyle=C.bad;cx.lineWidth=3;cx.stroke()}else pill(x,top-gap*.35,w,h,[c[0],c[1]],16);
   cx.fillStyle=q.st==2?C.ink:INK;cx.font=`800 ${Math.min(44,w*.4)}px ${F}`;cx.fillText(q.chord,x+Math.min(w/2,60),(top+bot)/2);if(cur){rr(x-4,top-gap*.35-4,w+8,h+8,20);cx.strokeStyle=C.ink;cx.lineWidth=3;cx.stroke()}continue}
  for(const n of q.notes){const y=yN(n),h=piano?gap*.94:Math.min(gap*.82,34),w=Math.max(h,n.d*ppb-7-(piano&&pl.sharpAt.has(q.t+n.d)?gap*.75:0)),c=colsOf(n.m);
   if(piano){const s=nStep(n,n.cl);cx.strokeStyle=C.ink;cx.lineWidth=1.5;const lg=k=>{const ly=pl.base[n.cl]-k*gap/2;cx.beginPath();cx.moveTo(x-7,ly);cx.lineTo(x+h+7,ly);cx.stroke()};for(let k=-2;k>=s;k-=2)lg(k);for(let k=10;k<=s;k+=2)lg(k);
    if(n.a){cx.fillStyle=C.ink;cx.font=`${gap*2.8}px Bravura`;cx.textBaseline='alphabetic';cx.fillText(n.a>0?'\uE262':'\uE260',x-gap*.5,y);cx.textBaseline='middle'}}
   if(q.st==2){rr(x,y-h/2,w,h,h/2);cx.fillStyle=C.bg;cx.fill();cx.strokeStyle=C.bad;cx.lineWidth=3;cx.stroke()}else pill(x,y-h/2,w,h,c,h/2);
   if(cur){rr(x-3,y-h/2-3,w+6,h+6,h);cx.strokeStyle=C.ink;cx.lineWidth=3;cx.stroke()}
   if(piano?pl.letters:true){cx.fillStyle=q.st==2?C.ink:INK;cx.font=`800 ${Math.round(h*(piano?.78:.72))}px ${F}`;cx.fillText(piano?LET[n.l]:gpos(n.m).f,x+h/2,y+h*.04)}}
 }
 cx.globalAlpha=1;
 /* a ring opens out from a note you got right */
 pl.hits=pl.hits.filter(h=>now-h.at<420);if(!RM.matches)for(const h of pl.hits){const k=(now-h.at)/420;cx.globalAlpha=1-k;cx.lineWidth=5*(1-k)+1;(h.g.chord?[{m:0}]:h.g.notes).forEach(n=>{cx.strokeStyle=h.g.chord?colsOf(parseChord(h.g.chord).pc)[0]:colsOf(n.m)[0];cx.beginPath();cx.arc(X0+gap*.4,h.g.chord?(top+bot)/2:yN(n),gap*(.6+k*2.2),0,7);cx.stroke()})}
 cx.globalAlpha=1;
 /* clef and string names stay put on the left */
 const lw=piano?gap*2.7+10:34,gr=cx.createLinearGradient(lw,0,lw+22,0);gr.addColorStop(0,C.bg);gr.addColorStop(1,C.bg+'00');cx.fillStyle=C.bg;cx.fillRect(0,0,lw,H);cx.fillStyle=gr;cx.fillRect(lw,0,22,H);
 if(piano){cx.strokeStyle=C.line;cx.lineWidth=1.5;for(const c in pl.base){for(let k=0;k<5;k++){cx.beginPath();cx.moveTo(0,pl.base[c]-k*gap);cx.lineTo(lw+6,pl.base[c]-k*gap);cx.stroke()}cx.fillStyle=C.ink;cx.font=`${gap*4}px Bravura`;cx.textAlign='left';cx.textBaseline='alphabetic';cx.fillText(c=='b'?'\uE062':'\uE050',10,pl.base[c]-(c=='b'?3:1)*gap)}}
 else{cx.fillStyle=C.ink;cx.font=`700 16px ${F}`;['E','B','G','D','A','E'].forEach((s,k)=>cx.fillText(s,18,top+k*gap))}}
const RM=matchMedia('(prefers-reduced-motion:reduce)');

/* ---- keyboard and fretboard under the notes ---- */
function plInst(){const b=$('#plI');if(pl.i=='p'){const ms=pl.groups.flatMap(g=>g.notes.map(n=>n.m));let lo=Math.min(...ms),hi=Math.max(...ms);lo-=lo%12;while(hi%12!=11&&hi%12!=4)hi++;if(hi-lo<16)hi=lo+16;
  const wh=[],W=m=>SEMI.includes(m%12);for(let m=lo;m<=hi;m++)if(W(m))wh.push(m);const n=wh.length;b.className='plinst keys'+(n>18?' wide':'');
  b.innerHTML=wh.map(m=>`<button data-m="${m}" aria-label="${NAMES[m%12]}${Math.floor(m/12)-1}" style="--c:${colBg(m)}">${m==60?'<small>C</small>':''}</button>`).join('')+wh.slice(0,-1).map((m,k)=>W(m+1)?'':`<button class="bk" data-m="${m+1}" aria-label="${NAMES[(m+1)%12]}" style="--c:${colBg(m+1)};left:${(k+1)/n*100}%;width:${.6/n*100}%"></button>`).join('')}
 else if(pl.groups[0].chord){b.className='plinst chd';b.innerHTML=''}
 else{b.className='plinst fret';let h='';for(let s=5;s>=0;s--)for(let f=0;f<=4;f++)h+=`<button data-m="${OPENMIDI[s]+f}" data-p="${s}-${f}" aria-label="String ${6-s}, ${f?'fret '+f:'open'}" style="--c:${colBg(OPENMIDI[s]+f)};--w:${1+(5-s)*.5}px"><i>${NAMES[(OPENMIDI[s]+f)%12].replace('#','♯').replace('b','♭')}</i></button>`;b.innerHTML=h+[0,1,2,3,4].map(f=>`<small>${f||'open'}</small>`).join('')}
 plTarget()}
function plTarget(at){if(!pl)return;const b=$('#plI'),g=at||pending();if(b.classList.contains('chd')){const nx=pl.groups[pl.groups.indexOf(g)+1];b.innerHTML=(g?svgChord(g.chord,{cls:'big'}):'')+(nx?`<span class="mut">then</span>${svgChord(nx.chord)}`:'');return}
 b.querySelectorAll('.t').forEach(e=>e.classList.remove('t'));if(!g)return;g.notes.forEach(n=>{let e;if(pl.i=='p')e=b.querySelector(`[data-m="${n.m}"]`);else{const p=gpos(n.m);e=b.querySelector(`[data-p="${p.s}-${p.f}"]`)}if(e)e.classList.add('t')})}
$('#plI').addEventListener('pointerdown',async e=>{const b=e.target.closest('button');if(!b||!pl)return;const m=+b.dataset.m,i=pl.i;b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),160);pl.after=performance.now()+700;try{await getAC();tone(m,{inst:i,dur:.7})}catch(x){}plInput(m);if(pl)pl.after=performance.now()+700});
$('#plI').addEventListener('keydown',e=>{const b=e.target.closest('button');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();if(!e.repeat)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}});

$('#plX').onclick=closePlayer;
$('#plGo').onclick=()=>{if(pl.state=='play'){pl.state='pause';flushPrac();plSay('Paused');plUI()}else plStart()};
$('#plDemo').onclick=plDemo;$('#plSkip').onclick=()=>{const g=pending();if(g){g.wrong=true;plHit(g,false);plSay(`Skipped ${gName(g)}`)}};
$('#plMode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b||b.dataset.m==pl.mode)return;pl.mode=b.dataset.m;store.set('gp.plmode',pl.mode);if(pl.state!='demo'){pl.state='ready';unlisten();plReset();plSay(pl.mode=='time'?'The music keeps moving. Press Start for a count-in':'The music waits until you play the right note')}plUI()};
const plSpd=d=>{pl.speed=Math.max(.4,Math.min(1.5,Math.round((pl.speed+d)*10)/10));plUI()};$('#plSl').onclick=()=>plSpd(-.1);$('#plFa').onclick=()=>plSpd(.1);
$('#plLab').onclick=()=>{pl.letters=!pl.letters;store.set('gp.letters',pl.letters);plUI()};
addEventListener('keydown',e=>{if(!pl)return;if(e.key=='Escape')closePlayer();else if(e.key==' '&&!e.target.closest('button')){e.preventDefault();$('#plGo').click()}
 else if(e.key=='Tab'){const f=[...$('#player').querySelectorAll('button')].filter(b=>b.offsetParent&&!b.closest('.plinst')&&getComputedStyle(b).visibility!='hidden'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement==a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement==z){e.preventDefault();a.focus()}}});

/* ---- digital pianos over USB or Bluetooth (Chrome and Edge, not iPhone or iPad) ---- */
let midiOn=false;
$('#plMidi').onclick=async()=>{try{const a=await navigator.requestMIDIAccess(),hook=()=>{let n='';a.inputs.forEach(i=>{n=n||i.name||'your keyboard';i.onmidimessage=e=>{const [s,m,v]=e.data;if((s&240)==144&&v)plInput(m)}});midiOn=!!n;return n};
  const n=hook();a.onstatechange=()=>{hook();if(pl)plUI()};if(n)plSay(`Connected to ${n}`,'ok');else plSay('No keyboard found. Plug it in or pair it, then try again','bad');plUI()}catch(e){plSay('This browser didn’t allow a keyboard connection','bad')}};
