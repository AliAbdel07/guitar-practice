/* ---------- metronome ---------- */
let met=false,mNext=0,mBeat=0,mTimer=0,metCfg={bpm:90,beats:4,sub:1},metQ=[],metRaf=0,metSrc='';
function click(t,a,soft){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=a?1500:soft?1900:950;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(soft?.1:a?.6:.35,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.07)}
function msched(){const c=metCfg;if(mNext<ac.currentTime-.3)mNext=ac.currentTime+.05;
 while(mNext<ac.currentTime+.12){const s=mBeat%c.sub,b=Math.floor(mBeat/c.sub)%c.beats;click(mNext,!s&&!b,!!s);if(!s)metQ.push([mNext,b]);mBeat++;mNext+=60/c.bpm/c.sub}}
async function metStart(src,cfg){metStop();try{await getAC()}catch(e){return}metSrc=src;Object.assign(metCfg,{sub:1},cfg);met=true;mBeat=0;metQ=[];mNext=ac.currentTime+.06;mTimer=setInterval(msched,25);metUI();metDraw()}
function metStop(){if(!met)return;met=false;clearInterval(mTimer);cancelAnimationFrame(metRaf);document.querySelectorAll('#mtBeats i').forEach(e=>e.classList.remove('on'));metUI()}
function metUI(){$('#bMet').classList.toggle('on',met&&metSrc=='song');$('#mtGo').textContent=met&&metSrc=='tool'?'Stop':'Start'}
function metDraw(){if(!met)return;while(metQ.length&&metQ[0][0]<=ac.currentTime){const b=metQ.shift()[1];document.querySelectorAll('#mtBeats i').forEach((e,i)=>e.classList.toggle('on',i==b))}metRaf=requestAnimationFrame(metDraw)}

const mtS=store.get('gp.metro',{bpm:90,beats:4,sub:1});
function mtRender(){$('#mtBpm').textContent=mtS.bpm;$('#mtR').value=mtS.bpm;$('#mtN').value=mtS.beats;$('#mtS').value=mtS.sub;
 if($('#mtBeats').children.length!=mtS.beats)$('#mtBeats').innerHTML='<i></i>'.repeat(mtS.beats);
 store.set('gp.metro',mtS);if(met&&metSrc=='tool')Object.assign(metCfg,mtS)}
const mtSet=b=>{mtS.bpm=Math.max(30,Math.min(240,Math.round(b)));mtRender()};
$('#mtDn').onclick=()=>mtSet(mtS.bpm-1);$('#mtUp').onclick=()=>mtSet(mtS.bpm+1);$('#mtR').oninput=e=>mtSet(+e.target.value);
$('#mtN').onchange=e=>{mtS.beats=+e.target.value;mtRender()};$('#mtS').onchange=e=>{mtS.sub=+e.target.value;mBeat=0;mtRender()};
$('#mtGo').onclick=()=>met&&metSrc=='tool'?metStop():metStart('tool',mtS);
let taps=[];$('#mtTap').onclick=()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);taps=taps.slice(-6);if(taps.length>1)mtSet(60000*(taps.length-1)/(n-taps[0]))};
