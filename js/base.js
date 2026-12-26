const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* status lines that stay long enough to read: good news shows at once, anything else waits its turn */
const roS=new WeakMap();
function readout(e,t,c='',now=false){const n=performance.now(),p=roS.get(e);if(p&&p.t==t&&p.c==c&&e.textContent==t){if(c=='bad')p.at=n;return}
 if(!now&&c!='ok'&&p&&e.textContent==p.t&&n-p.at<(p.c=='bad'?2500:p.c=='ok'?600:700))return;
 roS.set(e,{t,c,at:n});e.textContent=t;e.classList.remove('ok','bad');if(c)e.classList.add(c)}
/* bars glide instead of jumping */
const barS=new WeakMap();function glide(e,v,up=.18,down=.05){const x=barS.get(e)||0,y=x+(v-x)*(v>x?up:down);barS.set(e,y);e.style.width=Math.round(y*100)+'%'}
let toastT=0;function toast(t,act){const e=$('#toast');e.textContent=t;if(act){const b=document.createElement('button');b.textContent=act[0];b.onclick=()=>{e.classList.remove('on');act[1]()};e.appendChild(b)}e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),act?12000:3500)}
/* minutes of real playing per day, kept as {"2026-12-26": seconds} */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let pracLog=store.get('gp.log',{}),pracMs=0;
const goalMin=()=>store.get('gp.goal',10);
function practised(ms){pracMs+=ms;if(pracMs>=5000)flushPrac()}
function flushPrac(){if(pracMs<1000)return;const k=dayKey(),g=goalMin()*60,a=pracLog[k]||0;pracLog[k]=a+pracMs/1000;pracMs=0;store.set('gp.log',pracLog);if(a<g&&pracLog[k]>=g)toast("That's your goal for today")}
let wake=null;
async function stayAwake(on){try{if(on){if(!wake)wake=await navigator.wakeLock.request('screen')}else if(wake){const w=wake;wake=null;await w.release()}}catch(e){wake=null}}
