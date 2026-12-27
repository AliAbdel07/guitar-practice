/* ---------- strumming trainer ---------- */
const STR_P=[
 {id:'down',n:'All downs',p:'D-D-D-D-',tip:'Four even strums, one on every beat. Keep your wrist loose.'},
 {id:'eight',n:'Down up',p:'DUDUDUDU',tip:'Your hand swings down on the beat and up in between.'},
 {id:'folk',n:'Campfire',p:'D-DU-UDU',tip:'The most useful pattern there is. Your hand keeps swinging even when it misses the strings.'},
 {id:'pop',n:'Pop',p:'D-DUD-DU',tip:'Two short bursts. Listen for the gap before the last two.'},
 {id:'reggae',n:'Off beat',p:'-U-U-U-U',tip:'Only strum in between the clicks.'},
 {id:'ballad',n:'Slow song',p:'D---D-DU',tip:'Let the first strum ring for two whole beats.'}];
let stId=store.get('gp.strum','down'),stOn=false,stHearing=false,stRaf=0,stT0=0,stNext=0,stHits=[],stOffs=[],stGood=0,stTot=0,stAn=null,stLP=null,stBuf,stAvg=0,stLastOn=0,stCell=-1,stExtra=0,stWait=[],stHi=null,stHAvg=0,stHBuf=new Float32Array(512);
const stP=()=>STR_P.find(x=>x.id==stId)||STR_P[0],ST_BARS=8;
const ARW={D:'<svg viewBox="0 0 24 40" aria-label="Down"><path d="M12 3v32M4 26l8 10 8-10"/></svg>',U:'<svg viewBox="0 0 24 40" aria-label="Up"><path d="M12 37V5M4 14 12 4l8 10"/></svg>','-':'<svg viewBox="0 0 24 40" aria-label="Miss"><circle cx="12" cy="20" r="2.5"/></svg>'};
function renderStrum(){const p=stP();$('#stPick').innerHTML=STR_P.map(x=>`<button class="chip${x.id==stId?' on':''}" data-st="${x.id}" aria-pressed="${x.id==stId}">${x.n}</button>`).join('');$('#stTip').textContent=p.tip;
 $('#stArr').innerHTML=[...p.p].map((c,i)=>`<div class="ar ${c=='-'?'no':''}">${ARW[c]}<b>${i%2?'and':i/2+1}</b></div>`).join('');$('#stBpm').value=store.get('gp.strumbpm',80);$('#stBpmV').textContent=$('#stBpm').value;$('#stStat').textContent='';$('#stStat').className='stat center'}
$('#stPick').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;stopStrum();stId=b.dataset.st;store.set('gp.strum',stId);renderStrum()});
$('#stBpm').oninput=e=>{$('#stBpmV').textContent=e.target.value;store.set('gp.strumbpm',+e.target.value);if(stOn||stHearing)stopStrum()};
const stStep=()=>30/+$('#stBpm').value;
let stNodes=[];
function stHook(){stUnhook();stLP=mac.createBiquadFilter();stLP.type='lowpass';stLP.frequency.value=420;const l2=mac.createBiquadFilter();l2.type='lowpass';l2.frequency.value=420;stAn=mac.createAnalyser();stAn.fftSize=1024;src.connect(stLP).connect(l2).connect(stAn);stAn.connect(sink);const h1=mac.createBiquadFilter(),h2=mac.createBiquadFilter();h1.type=h2.type='highpass';h1.frequency.value=h2.frequency.value=3000;stHi=mac.createAnalyser();stHi.fftSize=512;src.connect(h1).connect(h2).connect(stHi);stHi.connect(sink);stBuf=new Float32Array(1024);stNodes=[stLP,l2,stAn,h1,h2,stHi]}
function stUnhook(){try{src&&stNodes.length&&src.disconnect(stNodes[0]);src&&stNodes.length&&src.disconnect(stNodes[3])}catch(e){}stNodes.forEach(n=>{try{n.disconnect()}catch(e){}});stNodes=[]}
async function startStrum(hear){stopStrum();metStop();try{await getAC()}catch(e){return}
 if(!hear){const ok=await startMic($('#eStrum'));if(ok){stHook();onMicBuild=stHook}else stAn=null}
 if(view!='strum'){unlisten();return}
 stOn=!hear;stHearing=hear;stT0=ac.currentTime+.15;stNext=0;stHits=[];stOffs=[];stGood=0;stTot=0;stExtra=0;stWait=[];stAvg=stHAvg=0;stCell=-1;$('#stGo').textContent=hear?'Play along':'Stop';$('#stHear').textContent=hear?'Stop':'Hear it';$('#stStat').className='stat center';stayAwake(true);stRaf=requestAnimationFrame(stTick)}
function stopStrum(){if(!stOn&&!stHearing)return;stOn=stHearing=false;cancelAnimationFrame(stRaf);unlisten();onMicBuild=null;stUnhook();stAn=null;stayAwake(false);flushPrac();$('#stGo').textContent='Play along';$('#stHear').textContent='Hear it';document.querySelectorAll('.ar').forEach(e=>e.classList.remove('on','ok','no2'))}
/* step 0-7 is the count-in; scoring starts at step 8 */
function stTick(){if(!stOn&&!stHearing)return;const p=stP().p,S=stStep(),now=ac.currentTime,last=8+ST_BARS*8;
 while(stNext<last&&stT0+stNext*S<now+.12){const t=stT0+stNext*S,c=p[stNext%8];if(stNext%2==0)click(Math.max(t,now),stNext%8==0);if(stHearing&&stNext>=8&&c!='-')strumTone('G',c=='U',Math.max(t,now));if(stOn&&stNext>=8&&c!='-')stHits.push({t,i:stNext%8,st:0});stNext++}
 const cell=Math.floor((now-stT0)/S),els=document.querySelectorAll('.ar');
 if(cell!=stCell&&cell>=0){stCell=cell;els.forEach((e,i)=>{e.classList.toggle('on',i==cell%8);if(cell%8==0)e.classList.remove('ok','no2')});if(cell<8)$('#stStat').textContent=cell%2?$('#stStat').textContent:String(cell/2+1);else if(cell==8)$('#stStat').textContent=stHearing?'Listen to where the strums fall':stAn?'Strum with the arrows':'Strum with the arrows. The mic is off, so nothing is scored'}
 if(stOn&&stAn&&micOn){level();stAn.getFloatTimeDomainData(stBuf);let r=0;const n=stBuf.length;for(let i=n>>1;i<n;i++)r+=stBuf[i]*stBuf[i];r=Math.sqrt(r/(n>>1));
  /* strings that are already ringing barely get louder when strummed again, so the scrape of the pick counts too */
  stHi.getFloatTimeDomainData(stHBuf);let q=0;for(const x of stHBuf)q+=x*x;q=Math.sqrt(q/512);const pick=q>stHAvg*2+QUIET;stHAvg=stHAvg*.8+q*.2;
  if((r>stAvg*1.5+Math.max(QUIET*4,noise)||pick&&r>Math.max(QUIET*5,noise*1.2))&&now-stLastOn>Math.min(.13,S*.55)){stLastOn=now;stWait.push({t:now,k:0})}stAvg=stAvg*.72+r*.28;
  /* a strum is still ringing a tenth of a second later; a key press or a tap has already died away */
  if(stWait.length){const k=steady();stWait=stWait.filter(w=>{const age=now-w.t;if(age<.09)return true;w.k=Math.max(w.k,k);if(w.k>.3){practised(250);stOnset(w.t-stT0,S,els);return false}return age<.16})}}
 for(const h of stHits)if(!h.st&&now-h.t>Math.max(S*.75+.12,.36)){h.st=2;stTot++;if(stAn&&els[h.i])els[h.i].classList.add('no2')}
 if(cell>=last)return stEnd();stRaf=requestAnimationFrame(stTick)}
function stOnset(at,S,els){if(at<7.4*S)return;/* phones and speakers add delay, so timing is measured against your own average */
 const lag=stOffs.length>3?[...stOffs].sort((a,b)=>a-b)[stOffs.length>>1]:.07;let best=null,bd=9;for(const h of stHits){if(h.st)continue;const d=at-lag-(h.t-stT0);if(Math.abs(d)<Math.abs(bd)){bd=d;best=h}}
 if(!best||Math.abs(bd)>S*.6){stExtra++;$('#stStat').textContent='Extra strum. Leave the dots silent';$('#stStat').className='stat center bad';return}
 stOffs.push(Math.max(-.05,Math.min(.25,bd+lag)));best.st=1;stTot++;const ok=Math.abs(bd)<Math.max(.055,S*.24);if(ok)stGood++;els[best.i].classList.add(ok?'ok':'no2');$('#stStat').textContent=ok?'On the beat':bd>0?'A bit late':'A bit early';$('#stStat').className='stat center '+(ok?'ok':'bad')}
function stEnd(){const h=stHearing,scored=stAn,t=stTot,g=stGood,x=stExtra;stopStrum();if(h||!scored){$('#stStat').textContent=h?'Your turn':'';return}
 const pc=Math.round(g/Math.max(1,t+x)*100);$('#stStat').textContent=`${g} of ${t} strums on time${x?`, ${x} extra`:''}. ${pc>=85?'Try it faster.':pc>=60?'Getting there.':'Slow it down and try again.'}`;$('#stStat').className='stat center '+(pc>=60?'ok':'')}
$('#stGo').onclick=()=>stOn?stopStrum():startStrum(false);$('#stHear').onclick=()=>stHearing?stopStrum():startStrum(true);
