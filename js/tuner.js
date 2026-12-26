/* ---------- tuner ---------- */
const TUN={
 std:['Guitar, standard',[40,45,50,55,59,64]],half:['Guitar, half step down',[39,44,49,54,58,63]],dropd:['Guitar, drop D',[38,45,50,55,59,64]],
 dadgad:['Guitar, DADGAD',[38,45,50,55,57,62]],openg:['Guitar, open G',[38,43,50,55,59,62]],bass:['Bass',[28,33,38,43]],uke:['Ukulele',[67,60,64,69]],any:['Any note',[]]};
let tKey=store.get('gp.tuning','std');if(!TUN[tKey])tKey='std';
let tLock=-1,tOn=false,fq=[],tFrame=0,tOkMs=0,tLast=0,tMute=0,tSeen=0;
const tuned=new Set(),tStr=()=>TUN[tKey][1];
$('#tTun').innerHTML=Object.entries(TUN).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
function tRender(){$('#tTun').value=tKey;const S=tStr();$('#strs').innerHTML=S.map((m,i)=>`<button data-s="${i}" style="--c:${colBg(m)}" class="${tuned.has(i)?'tuned':''}${tLock==i?' on':''}" aria-label="Hear and tune the ${NAMES[m%12]} string${tuned.has(i)?', in tune':''}">${NAMES[m%12]}</button>`).join('');
 $('#tAuto').style.visibility=S.length?'':'hidden';$('#tAuto').classList.toggle('on',tLock<0);$('#tAuto').setAttribute('aria-pressed',tLock<0);
 $('#tAuto').textContent=tLock<0?'Finds the string for you':`Only the ${NAMES[S[tLock]%12]} string`}
function tReset(){tuned.clear();tLock=-1;fq=[];tOkMs=0;tFace(null);tRender()}
/* the disc slides toward the ring as the string gets closer, and locks in when it's right */
function tFace(m,c=0,ok=false){const d=$('#tDisc'),st=$('#tStage');d.classList.toggle('idle',m==null);st.classList.toggle('intune',ok);
 if(m==null){$('#tNote').textContent='';$('#tHz').textContent='';d.style.left='50%';st.style.removeProperty('--c');return}
 $('#tNote').textContent=NAMES[((m%12)+12)%12].replace('b','♭').replace('#','♯');st.style.setProperty('--c',colBg(m));d.style.left=50+Math.max(-50,Math.min(50,c))+'%'}
$('#tTun').onchange=e=>{tKey=e.target.value;store.set('gp.tuning',tKey);tReset()};
$('#tAuto').onclick=()=>{tLock=-1;fq=[];tRender()};
$('#strs').addEventListener('click',async e=>{const b=e.target.closest('[data-s]');if(!b)return;const i=+b.dataset.s;tLock=i;tOkMs=0;fq=[];tMute=performance.now()+1900;tRender();await getAC();tone(tStr()[i],{dur:1.8});if(tOn)$('#tMsg').textContent='Listen, then pluck it yourself'});
function yin(buf,sr,min=65){const n=buf.length;let r=0;for(let i=0;i<n;i++)r+=buf[i]*buf[i];if(Math.sqrt(r/n)<QUIET*3)return -1;
 const maxL=Math.min(Math.floor(sr/min),n>>1),minL=Math.floor(sr/2200),W=n-maxL,d=new Float32Array(maxL+1);
 for(let t=1;t<=maxL;t++){let s=0;for(let j=0;j<W;j++){const x=buf[j]-buf[j+t];s+=x*x}d[t]=s}
 let run=0,T=-1;const cm=new Float32Array(maxL+1);cm[0]=1;for(let t=1;t<=maxL;t++){run+=d[t];cm[t]=run?d[t]*t/run:1}
 for(let t=minL;t<maxL;t++)if(cm[t]<.15){while(t+1<maxL&&cm[t+1]<cm[t])t++;T=t;break}
 if(T<0)return -1;const a=cm[T-1],b=cm[T],c=cm[T+1],den=a-2*b+c,p=den?.5*(a-c)/den:0;return sr/(T+p)}
function tunerTick(){if(++tFrame%2)return;const now=performance.now(),dt=now-tLast;tLast=now;const heard=isPlaying(level());if(silent>3000)$('#tMsg').textContent='No sound from the mic';
 if(now<tMute){fq=[];return}
 const f=heard?yin(tbuf,mac.sampleRate,tKey=='bass'?36:65):-1;if(f<0||f>1100){tOkMs=0;if(tSeen&&now-tSeen>4000){tSeen=0;tFace(null);$('#tMsg').textContent='Pluck one string and let it ring'}return}
 tSeen=now;fq.push(f);if(fq.length>5)fq.shift();const fs=[...fq].sort((a,b)=>a-b)[fq.length>>1],midi=69+12*Math.log2(fs/440),S=tStr();
 let si=tLock;if(si<0&&S.length){let bd=99;S.forEach((m,i)=>{const d=Math.abs(midi-m);if(d<bd){bd=d;si=i}})}
 const tgt=si>=0?S[si]:Math.round(midi),c=Math.round((midi-tgt)*100),ok=Math.abs(c)<=5;tOkMs=ok?tOkMs+dt:0;
 tFace(tgt,c,ok);$('#tHz').textContent=`${fs.toFixed(1)} Hz`+(ok?'':`, ${Math.abs(c)} cents ${c<0?'low':'high'}`);
 const nm=NAMES[((tgt%12)+12)%12];
 if(ok){$('#tMsg').textContent=`${nm} is in tune`;if(si>=0&&tOkMs>300&&!tuned.has(si)){tuned.add(si);tRender();if(tuned.size==S.length)toast('Every string is in tune')}}
 else if(si<0)$('#tMsg').textContent=c<0?'A little low':'A little high';
 else $('#tMsg').textContent=(c<0?'Tighten':'Loosen')+(Math.abs(c)>150?' it a lot':Math.abs(c)<15?' it a tiny bit':' it')+(Math.abs(c)>500?`. That's far from ${nm}, check it's the right string`:'')}
async function startTuner(){if(!await startMic($('#eTune')))return;tOn=true;tReset();$('#bTune').textContent='Stop tuner';$('#tMsg').textContent='Pluck one string and let it ring';tLast=performance.now();listen(tunerTick)}
function stopTuner(){if(!tOn)return;tOn=false;unlisten();$('#bTune').textContent='Start tuner';tFace(null);$('#tMsg').textContent='Start the tuner, then pluck one string'}
$('#bTune').onclick=()=>tOn?stopTuner():startTuner();
