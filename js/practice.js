/* ---------- practice ---------- */
const BEGIN=['C','D','E','G','A','Am','Dm','Em','E7','A7','D7','G7','B7','C7','Am7','Em7','Dm7','Cmaj7','Fmaj7','Dsus2','Dsus4','Asus2','Asus4','Cadd9','F','Bm','B','Bb','F#m','C#m','Gm','Cm'];
let drillSet=store.get('gp.drill',['G','C','D','Em']);
function renderPrac(){
 $('#dlib').innerHTML=BEGIN.map(c=>`<button class="dg" data-c="${c}" aria-label="Check ${c}">${svgChord(c)}</button>`).join('');
 renderCheckDia([]);renderDrillSel();$('#dBest').textContent=store.get('gp.best',0)}
function renderCheckDia(bad){const n=$('#cName').value.trim();$('#cDia').innerHTML=parseChord(n)?svgChord(n,{cls:'big',bad}):'<div class="mut">Type a chord like G, Am or F#m</div>'}
$('#dlib').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;$('#cName').value=b.dataset.c;renderCheckDia([]);resetCheck();window.scrollTo({top:0,behavior:'smooth'})});
$('#cName').addEventListener('input',()=>{renderCheckDia([]);resetCheck()});
$('#bRand').onclick=()=>{let c;do c=BEGIN[Math.floor(Math.random()*20)];while(c==$('#cName').value);$('#cName').value=c;renderCheckDia([]);resetCheck()};
let cOn=false,cHold=0,cLast=0,cGood=0,cBad=0,cSaid=0;
function resetCheck(){cHold=0;cGood=0;cBad=0;cSaid=0;$('#cRes').textContent=cOn?'Listening…':'Strum when ready';$('#cRes').style.color='';$('#cHints').innerHTML='';$('#cMet').style.width='0'}
function checkTick(){const now=performance.now(),dt=now-cLast;cLast=now;const name=$('#cName').value.trim();if(!parseChord(name))return;
 const lv=level();if(!isPlaying(lv)){chroma();cBad=0;cHold=0;glide($('#cMet'),0);if(cGood>0)cGood-=dt;if(cGood<=0&&performance.now()-cSaid>2500){$('#cRes').textContent=micQuiet()?'One moment':'Listening… strum '+name;$('#cRes').style.color='';$('#cHints').innerHTML=micQuiet()?`<li>${esc(micNote())}</li>`:''}return}
 const j=judge(name);glide($('#cMet'),Math.min(1,j.inr/.5));
 if(j.ok){cBad=0;cHold+=dt;if(cHold>200){$('#cRes').textContent=`Yes! That's ${name}`;$('#cRes').style.color='var(--ok)';$('#cHints').innerHTML='';renderCheckDia([]);cGood=1500}}
 else{cHold=0;cBad+=dt;if(cGood>0){cGood-=dt;return}if(cBad<500||performance.now()-cSaid<2500)return;cSaid=performance.now();const h=hints(name,j);$('#cRes').textContent='Not quite';$('#cRes').style.color='var(--bad)';
  $('#cHints').innerHTML=h.out.map(x=>`<li>${esc(x)}</li>`).join('');renderCheckDia(h.bad)}}
async function startCheck(){stopDrill();if(!await startMic($('#ePrac')))return;if(view!='prac'){unlisten();return}cOn=true;$('#bCheck').textContent='Stop';$('#bCheck').classList.add('on');resetCheck();cLast=performance.now();listen(checkTick)}
function stopCheck(){if(!cOn)return;cOn=false;unlisten();$('#bCheck').textContent='Listen';$('#bCheck').classList.remove('on');resetCheck()}
$('#bCheck').onclick=()=>cOn?stopCheck():startCheck();

const DPOOL=['G','C','D','Em','Am','A','E','Dm','F','Cadd9','D7','G7','A7','E7','Bm'];
function renderDrillSel(){$('#dSel').innerHTML=DPOOL.map(c=>`<button class="chip${drillSet.includes(c)?' on':''}" data-d="${c}" aria-pressed="${drillSet.includes(c)}">${c}</button>`).join('');
 $('#dDia').innerHTML=svgChord(drillSet[0]||'G',{cls:'big'})}
$('#dSel').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b||dOn)return;const c=b.dataset.d;
 drillSet=drillSet.includes(c)?drillSet.filter(x=>x!=c):[...drillSet,c];store.set('gp.drill',drillSet);renderDrillSel()});
let dOn=false,dEnd=0,dCnt=0,dTar='',dHold=0,dLast=0,dCool=0,dBad=0;
let dAt=0;function nextTarget(){dAt=performance.now();const opts=drillSet.filter(c=>c!=dTar);dTar=opts[Math.floor(Math.random()*opts.length)]||drillSet[0];$('#dDia').innerHTML=svgChord(dTar,{cls:'big'})}
function drillTick(){const now=performance.now(),dt=now-dLast;dLast=now;const left=Math.max(0,Math.ceil((dEnd-now)/1000));$('#dTime').textContent=left;
 if(left<=0){const best=store.get('gp.best',0);if(dCnt>best){store.set('gp.best',dCnt);$('#dBest').textContent=dCnt}$('#dStat').textContent=`Time! ${dCnt} clean changes${dCnt>best?', a new best':''}.`;$('#dStat').className='stat ok';stopDrill(true);return}
 const lv=level();if(!isPlaying(lv)){chroma();dHold=0;dBad=0;if(micQuiet())readout($('#dStat'),micNote());return}const j=judge(dTar);if(dCool>0){dCool-=dt;return}
 if(j.ok){dHold+=dt;if(dHold>200){dCnt++;$('#dCount').textContent=dCnt;dHold=0;dCool=300;nextTarget();dBad=0;readout($('#dStat'),'Clean! Next one','ok')}}
 else if(struckAt<dAt+60){dHold=0;dBad=0}else{dHold=0;dBad+=dt;if(dBad>500)readout($('#dStat'),hints(dTar,j).out[0]||'','bad')}}
async function startDrill(){if(drillSet.length<2){$('#dStat').textContent='Pick at least two chords';$('#dStat').className='stat bad';return}
 stopCheck();if(!await startMic($('#ePrac')))return;if(view!='prac'){unlisten();return}dOn=true;dCnt=0;dTar='';$('#dCount').textContent=0;$('#dStat').textContent='';nextTarget();dEnd=performance.now()+60000;dLast=performance.now();
 $('#bDrill').textContent='Stop drill';$('#bDrill').classList.add('on');listen(drillTick)}
function stopDrill(keep){if(!dOn)return;dOn=false;unlisten();$('#bDrill').textContent='Start drill';$('#bDrill').classList.remove('on');if(!keep)$('#dTime').textContent='60'}
$('#bDrill').onclick=()=>dOn?stopDrill():startDrill();

