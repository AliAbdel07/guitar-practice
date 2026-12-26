/* ---------- audio core ---------- */
let ac=null,mac=null,stream=null,src=null,an=null,anT=null,sink=null,fbuf,tbuf,loopFn=null,lraf=0,noise=.002,silent=0,lastF=0,playedAt=-1e9,dip=1,struckAt=-1e9; /* struckAt: when the sound last jumped up, meaning a new strum or key */
const AC=window.AudioContext||window.webkitAudioContext;
async function getAC(){if(!ac)ac=new AC();if(ac.state!='running')await soon(ac.resume());return ac}
/* on iPhone and iPad, resume() can stay pending for good, so never wait on it for long */
const soon=p=>Promise.race([p.catch(()=>{}),new Promise(s=>setTimeout(s,800))]);
const MICMSG='The microphone isn\'t available. Check that this page is allowed to use the mic (on iPhone: Settings, then Safari, then Microphone) and open the app again. Everything else works without it.';
function setSession(t){try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}}
async function startMic(errEl){
 try{
  if(!stream){if(!navigator.mediaDevices?.getUserMedia)throw new Error('none');
   if(!mac||mac.state=='closed'){mac=new AC();mac.onstatechange=()=>{if(stream&&mac.state!='running')mac.resume().catch(()=>{})}}
   mac.resume().catch(()=>{});setSession('play-and-record');
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(mac.state!='running')await soon(mac.resume());
   src=mac.createMediaStreamSource(stream);an=mac.createAnalyser();an.fftSize=16384;an.smoothingTimeConstant=0;src.connect(an);
   anT=mac.createAnalyser();anT.fftSize=4096;src.connect(anT);
   sink=mac.createGain();sink.gain.value=0;an.connect(sink);anT.connect(sink);sink.connect(mac.destination);
   fbuf=new Float32Array(an.frequencyBinCount);tbuf=new Float32Array(anT.fftSize);noise=.001;silent=0;lastF=performance.now();playedAt=-1e9;gateReset()}
  if(errEl)errEl.classList.remove('on');return true}
 catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;setSession('auto');if(errEl){errEl.textContent=MICMSG;errEl.classList.add('on')}return false}}
function listen(fn){loopFn=fn;cancelAnimationFrame(lraf);const tick=()=>{if(!loopFn)return;loopFn();lraf=requestAnimationFrame(tick)};lraf=requestAnimationFrame(tick)}
function unlisten(){loopFn=null;cancelAnimationFrame(lraf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;try{src.disconnect();sink.disconnect()}catch(e){}setSession('auto')}
 document.querySelectorAll('.mic i').forEach(e=>e.style.width='0')}
/* The quietest level that counts as room noise. iPads and iPhones send sound 10 to 30 times quieter than a laptop,
   so everything here is judged against the room, never against a fixed loudness. */
const QUIET=.0001;
/* mic level with an automatic noise floor; also updates the little mic meters */
function level(){anT.getFloatTimeDomainData(tbuf);let r=0;for(let i=0;i<tbuf.length;i++)r+=tbuf[i]*tbuf[i];r=Math.sqrt(r/tbuf.length);
 const now=performance.now(),dt=now-lastF;lastF=now;
 if(r<noise)noise=noise*.8+r*.2;else if(r<noise*1.5)noise=noise*.98+r*.02;else noise*=1.0007;noise=Math.max(QUIET,Math.min(.02,noise));
 silent=r<.00002?silent+dt:0;
 if(r>dip*1.3+QUIET*2){struckAt=now;dip=r}else dip=Math.min(dip,r);
 document.querySelectorAll('.mic i').forEach(e=>glide(e,Math.max(0,Math.min(1,(20*Math.log10((r+1e-9)/noise)-4)/36)),.3,.08));
 return r}
/* Is this an instrument? Strings and keys put their sound into a few steady, narrow pitches.
   Typing, taps and rustling spread it everywhere and die at once, so they never open the gate. */
let gOpen=false,gFor=0,gOff=0,gAt=0,gPk=[],gBuf=null;
function gateReset(){gOpen=false;gFor=gOff=0;gPk=[]}
function tonal(){an.getFloatFrequencyData(fbuf);const B=mac.sampleRate/an.fftSize,lo=Math.floor(75/B),n=Math.ceil(1500/B)-lo;if(!gBuf||gBuf.length!=n)gBuf=new Float32Array(n);const c=gBuf;let tot=0,got=0;
 for(let i=0;i<n;i++)tot+=c[i]=Math.pow(10,fbuf[lo+i]/10);if(!(tot>0))return[0,0];const pk=[];
 for(let k=0;k<8;k++){let m=0;for(let i=1;i<n;i++)if(c[i]>c[m])m=i;if(k<4)pk.push(m);for(let j=Math.max(0,m-3);j<=Math.min(n-1,m+3);j++){got+=c[j];c[j]=0}}
 const same=pk.filter(x=>gPk.some(y=>Math.abs(x-y)<=1)).length;gPk=pk;return[got/tot,same]}
/* a string or key rings evenly across a short slice of time; a click is a spike with a gap after it */
function steady(){const N=5,L=Math.floor(tbuf.length/N);let mn=9,mx=0;for(let k=0;k<N;k++){let s=0;for(let i=k*L;i<(k+1)*L;i++)s+=tbuf[i]*tbuf[i];s=Math.sqrt(s/L);mn=Math.min(mn,s);mx=Math.max(mx,s)}return mn/(mx||1)}
function isPlaying(lv){const now=performance.now(),dt=Math.min(100,now-gAt);if(dt<4)return gOpen;gAt=now;
 const loud=lv>Math.max(QUIET*3,noise*2);let good=false;if(loud){const [t,same]=tonal();good=t>(gOpen?.55:.68)&&same>=(t>.85?1:2)&&steady()>.3}
 if(good){gFor+=dt;gOff=0;if(gFor>GATE_MS)gOpen=true}else{gOff+=dt;gFor=Math.max(0,gFor-dt*2);if(!loud||gOff>150){gOpen=false;if(!loud)gFor=0}}
 if(gOpen)playedAt=now;if(!tOn&&now-playedAt<4000)practised(dt);return gOpen}
const GATE_MS=60;
const DEAD='No sound is reaching the app from the mic. Try stopping and starting again, or reload the page.';

/* chroma: how much of each of the 12 notes is sounding */
const sm=new Float32Array(12);
function chroma(){
 an.getFloatFrequencyData(fbuf);const sr=mac.sampleRate,N=an.fftSize,c=new Float32Array(12);
 const lo=Math.floor(75*N/sr),hi=Math.ceil(1300*N/sr);let top=-200;for(let i=lo;i<=hi;i++)if(fbuf[i]>top)top=fbuf[i];
 for(let i=lo;i<=hi;i++){const d=fbuf[i];if(d<top-40||!(d>fbuf[i-1]&&d>=fbuf[i+1]))continue;
  const a=fbuf[i-1],b=fbuf[i+1],den=a-2*d+b,p=den?.5*(a-b)/den:0,f=(i+p)*sr/N;
  const midi=69+12*Math.log2(f/440),r=Math.round(midi),dev=Math.abs(midi-r);if(dev>.4)continue;
  c[((r%12)+12)%12]+=Math.pow(10,d/20)*(1-dev*1.6)}
 const sum=c.reduce((a,b)=>a+b,0)||1;for(let i=0;i<12;i++)sm[i]=sm[i]*.5+c[i]/sum*.5;return sm}
function tonesOf(p){const iv=IV[p.q]||IV[''];return{iv,t:[...new Set(iv.map(x=>(p.pc+x)%12))]}}
function judge(name,cap=0){
 const p0=parseChord(name);if(!p0)return null;const p={...p0,pc:(p0.pc+cap)%12};const {iv,t}=tonesOf(p);const ch=chroma(),mx=Math.max(...ch)||1,n=[...ch].map(v=>v/mx),tot=n.reduce((a,b)=>a+b,0)||1;
 const inr=t.reduce((a,x)=>a+n[x],0)/tot,key=[p.pc,(p.pc+(iv[1]??7))%12];
 const missing=t.filter(x=>n[x]<.12),keyMiss=key.filter(x=>n[x]<.12);
 const extra=[...Array(12).keys()].filter(x=>!t.includes(x)&&n[x]>.55).sort((a,b)=>n[b]-n[a]);
 return{ok:inr>=.5&&!keyMiss.length,inr,missing,extra,n,p}}
function guess(n){let best='',bs=-1;for(let pc=0;pc<12;pc++)for(const q of['','m']){const t=IV[q].map(x=>(pc+x)%12);let dot=0,nn=0;for(let i=0;i<12;i++){nn+=n[i]*n[i];if(t.includes(i))dot+=n[i]*(i==pc?1:.8)}const sc=dot/Math.sqrt(nn*2.64||1);if(sc>bs){bs=sc;best=NAMES[pc]+q}}return best}
function strFor(name,pc,cap=0){const sh=shapeOf(name);if(!sh)return[];return sh.f.map((f,i)=>f>=0&&(OPENMIDI[i]+f+cap)%12==pc?i:-1).filter(i=>i>=0)}
function hints(name,j,cap=0){const out=[],bad=[];
 for(const pc of j.missing){const ss=strFor(name,pc,cap);ss.forEach(s=>bad.push(s));out.push(`Can't hear ${NAMES[pc]}`+(ss.length?` (string ${ss.map(s=>6-s).sort().join(' or ')}). Press firmly near the fret and keep other fingers off it.`:'.'))}
 if(j.extra.length)out.push(`Hearing ${NAMES[j.extra[0]]}, which isn't in ${name}. Check for a finger on the wrong fret or a string that should be muted.`);
 const g=tr(guess(j.n),-cap);if(g&&g!=name&&!j.ok)out.push(`It sounds closer to ${g}.`);return{out,bad:[...new Set(bad)]}}


/* ---------- instrument sounds ---------- */
const ks={};
/* plucked string (Karplus-Strong), rendered once per note */
function ksBuf(m){if(ks[m])return ks[m];const sr=ac.sampleRate,f=440*Math.pow(2,(m-69)/12),P=sr/f,N=Math.floor(P),n=Math.floor(sr*2.4),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);
 let lp=0;const ex=new Float32Array(N+2);for(let i=0;i<ex.length;i++){lp=lp*.45+(Math.random()*2-1)*.55;ex[i]=lp}
 const fr=P-N-.5+(P-N<.5?1:0),L=P-N<.5?N-1:N,a=(1-fr)/(1+fr),dec=Math.pow(.001,1/(f*(m<52?4:2.6)));let ap=0,px=0;
 for(let i=0;i<n;i++){if(i<L)d[i]=ex[i];else{const x=dec*.5*(d[i-L]+(i>L?d[i-L-1]:0)),y=a*x+px-a*ap;px=x;ap=y;d[i]=y}}
 let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.8/mx*Math.min(1,(n-i)/2000);return ks[m]=b}
function tone(m,o={}){const t=o.at||ac.currentTime+.005,v=o.vel??.5,g=ac.createGain();g.connect(ac.destination);
 if(o.inst=='p'){const f=440*Math.pow(2,(m-69)/12),D=Math.max(.5,Math.min(o.dur||1,2.5))+.4;
  g.gain.value=v*.55;[[1,1,1],[2,.42,.7],[3,.2,.5],[4,.12,.35],[5,.06,.25]].forEach(([k,a,l])=>{if(f*k>9000)return;const os=ac.createOscillator(),e=ac.createGain();os.frequency.value=f*k*(1+.0003*k*k);
   e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(a,t+.006);e.gain.exponentialRampToValueAtTime(a*.35,t+.25*l+.05);e.gain.exponentialRampToValueAtTime(.0001,t+D*l+.1);os.connect(e).connect(g);os.start(t);os.stop(t+D*l+.15)})}
 else{const s=ac.createBufferSource();s.buffer=ksBuf(m);g.gain.setValueAtTime(v,t);if(o.dur){g.gain.setValueAtTime(v,t+o.dur);g.gain.exponentialRampToValueAtTime(.0001,t+o.dur+.15)}s.connect(g);s.start(t);if(o.dur)s.stop(t+o.dur+.2)}}
function strumTone(name,up,at,vel=.35){const sh=shapeOf(name);if(!sh)return;let ms=sh.f.map((f,i)=>f<0?null:OPENMIDI[i]+f).filter(x=>x!=null);if(up)ms=ms.reverse().slice(0,4);ms.forEach((m,i)=>tone(m,{at:at+i*.012,vel:up?vel*.7:vel,dur:1.2}))}
