/* ---------- today, goals, backup, install ---------- */
function weekDays(){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return[...Array(7)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return x})}
function streak(){let n=0;const d=new Date();d.setHours(12,0,0,0);if((pracLog[dayKey(d)]||0)<60)d.setDate(d.getDate()-1);while((pracLog[dayKey(d)]||0)>=60){n++;d.setDate(d.getDate()-1)}return n}
const DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function renderToday(){flushPrac();const g=goalMin(),t=dayKey(),m=Math.floor((pracLog[t]||0)/60),s=streak(),d=done();
 $('#tdHead').textContent=m>=g?'That’s today done':m?`${m} of ${g} minutes`:'Ready to play?';
 $('#tdSub').textContent=(s>1?`${s} days in a row. `:'')+(m>=g?`You played for ${m} minutes. Anything more is a bonus.`:m?`${g-m} to go today.`:`Play for ${g} minutes and today’s key fills up.`);
 /* a week of practice is an octave: Monday is C, Sunday is B */
 $('#week').innerHTML=weekDays().map((x,i)=>{const k=dayKey(x),mn=(pracLog[k]||0)/60,p=Math.min(1,mn/g),L=LET[i];return`<button data-n="${i}" class="wk${k==t?' now':''}" style="--c:${LCOL[L]};--p:${p}" aria-label="${DN[i]}, ${Math.floor(mn)} minutes"><i></i><b>${DN[i][0]}</b></button>`}).join('')+[1,2,4,5,6].map(i=>`<span class="wb" style="left:${i/7*100}%"></span>`).join('');
 const i=mainInst(),L=nextLesson(i),so=cur(),oi=i=='p'?'g':'p',O=nextLesson(oi);
 $('#tdNext').innerHTML=`<h2 class="sub">Pick up where you left off</h2><div class="rows">
  <button data-lesson="${L.id}" class="les">${mark(L)}<span class="lt"><b>${L.t}</b><span>${i=='p'?'Piano':'Guitar'} lesson</span></span>${d[L.id]?stars(d[L.id]):''}</button>
  <button data-lesson="${O.id}" class="les">${mark(O)}<span class="lt"><b>${O.t}</b><span>${oi=='p'?'Piano':'Guitar'} lesson</span></span>${d[O.id]?stars(d[O.id]):''}</button>
  <button data-go="song" class="les"><span class="mark cm">${chordsOf(so).slice(0,4).map(c=>`<i style="background:${chordBg(c)}"></i>`).join('')}</span><span class="lt"><b>${esc(so.title||'Untitled')}</b><span>${esc(so.artist||'Song')}</span></span></button></div>`;
 renderInstall()}
$('#week').addEventListener('click',async e=>{const b=e.target.closest('[data-n]');if(!b)return;try{await getAC();tone(60+SEMI[+b.dataset.n],{inst:mainInst(),dur:.8})}catch(x){}});
/* install */
let inst_=null;const standalone=isApp;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst_=e;if(view=='today')renderInstall()});addEventListener('appinstalled',()=>{inst_=null;renderInstall()});
function renderInstall(){const b=$('#install'),ios=isIOS;if(standalone()||store.get('gp.noinst',0)||!(inst_||ios)){b.hidden=true;return}
 b.hidden=false;b.innerHTML=ios?`<div><b>Put Woodshed on your Home Screen</b><p>In Safari, tap the Share button, then Add to Home Screen. It opens like any other app. If you already have songs here, save a backup in Tools first and load it in the new app, because the two keep separate songs.</p></div><button class="btn" data-x>Not now</button>`:`<div><b>Install Woodshed on this device</b><p>It gets its own icon and window, and works offline.</p></div><div class="ctl"><button class="btn pri" data-i>Install</button><button class="btn" data-x>Not now</button></div>`;
 b.onclick=async e=>{if(e.target.closest('[data-x]')){store.set('gp.noinst',1);renderInstall()}if(e.target.closest('[data-i]')&&inst_){inst_.prompt();await inst_.userChoice;inst_=null;renderInstall()}}}
/* settings and backup */
$('#sGoal').value=goalMin();$('#sGoal').onchange=e=>store.set('gp.goal',+e.target.value);
$('#bkSave').onclick=async()=>{flushPrac();const o={app:'woodshed',v:1,at:new Date().toISOString(),data:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('gp.'))o.data[k]=localStorage.getItem(k)}
 const n=`woodshed-backup-${dayKey()}.json`,f=new File([JSON.stringify(o)],n,{type:'application/json'}),say=t=>$('#bkStat').textContent=t;
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});say('Backup saved.');return}catch(e){if(e.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say(`Saved as ${n}.`)};
/* loading a backup only adds: songs already here stay, and the better score or longer day wins */
function mergeBackup(o){if(!o||o.app!='woodshed'||typeof o.data!='object')throw 0;const get=(k,d)=>{try{return o.data[k]!=null?JSON.parse(o.data[k]):d}catch(e){return d}};let added=0;
 const S=get('gp.songs',[]);if(Array.isArray(S))for(const s of S){if(!s||typeof s.body!='string')continue;if(songs.some(x=>x.title==s.title&&x.artist==s.artist&&x.body==s.body))continue;const n=v=>+v||0;
  let id=/^[\w-]{1,40}$/.test(s.id)?s.id:'u'+Date.now()+added;if(songs.some(x=>x.id==id))id='u'+Date.now()+'-'+added;songs.push({id,title:String(s.title||''),artist:String(s.artist||''),body:s.body,capo:n(s.capo),bpm:n(s.bpm)||80,beats:n(s.beats)||4,tr:n(s.tr),src:String(s.src||''),cred:String(s.cred||'')});added++}
 save();const P=get('gp.path',{}),d=done();for(const k in P)d[k]=Math.min(3,Math.max(d[k]||0,+P[k]||0));store.set('gp.path',d);
 const G=get('gp.log',{});for(const k in G)if(/^\d{4}-\d\d-\d\d$/.test(k))pracLog[k]=Math.max(pracLog[k]||0,+G[k]||0);store.set('gp.log',pracLog);
 for(const k of['gp.best','gp.qbest'])store.set(k,Math.max(store.get(k,0),+get(k,0)||0));if(!store.get('gp.sheet',null)&&o.data['gp.sheet'])store.set('gp.sheet',get('gp.sheet',null));return added}
$('#bkFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=mergeBackup(JSON.parse(await f.text()));$('#bkStat').textContent=`Backup loaded. ${n?`${n} song${n>1?'s':''} added`:'All its songs were already here'}, and your progress is up to date.`}catch(x){$('#bkStat').textContent='That file isn’t a Woodshed backup. Pick the .json file you saved from this page.'}};
addEventListener('pagehide',flushPrac);
/* mic check */
let mcOn=false,mcT=0;
function mcTips(){$('#mcTip').textContent=isApp()?(isIOS?'Apple makes Home Screen apps ask once each time you open them, and no app can turn that off. After that, Woodshed won’t ask again until you close it.':'Woodshed asks once, then keeps the mic ready while it’s open.'):isIOS?'To stop the question in Safari, open the page menu beside the address, tap Website Settings and set Microphone to Allow.':'To stop the question, set Microphone to Allow in your browser’s settings for this site. In Safari on a Mac, that’s Safari, then Settings for This Website.'}
function mcTick(){const lv=level(),h=isPlaying(lv);if(performance.now()-mcT<250)return;mcT=performance.now();readout($('#mcStat'),micQuiet()?micNote():h?'Hearing your instrument':lv>noise*2.5?'Hearing sound, but not a clear note':'The mic works. Play a note',h?'ok':'');
 const t=micTrack();$('#mcInfo').textContent=`${isIOS?'iPhone or iPad':'Computer'}, ${isApp()?'installed app':'browser'}. Mic ${t?t.readyState:'missing'}${t&&t.muted?' and muted':''}, audio ${mac.state} at ${mac.sampleRate} Hz, sound ${Math.round(20*Math.log10(lv+1e-9))} dB, room ${Math.round(20*Math.log10(noise))} dB.`}
async function mcStart(){if(!await startMic($('#eMic')))return;if(view!='tools'){unlisten();return}mcOn=true;$('#mcGo').textContent='Stop';listen(mcTick)}
function mcStop(){if(!mcOn)return;mcOn=false;unlisten();$('#mcGo').textContent='Test the mic';$('#mcStat').textContent=''}
$('#mcGo').onclick=()=>mcOn?mcStop():mcStart();
