/* ---------- moving between screens ---------- */
let view='';
const TAB={today:'today',learn:'learn',read:'learn',lib:'lib',song:'lib',edit:'lib',sheet:'lib',tune:'tune',tools:'tools',metro:'tools',strum:'tools',prac:'tools'};
function show(v,push=true){if(!TAB[v])v='today';view=v;document.querySelectorAll('.v').forEach(e=>e.classList.toggle('on',e.id=='v-'+v));
 document.querySelectorAll('#nav button').forEach(b=>{const on=b.dataset.v==TAB[v];b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 if(v!='song'){stopScroll();closeFollow();if(metSrc=='song')metStop()}if(v!='metro'&&metSrc=='tool')metStop();
 if(v!='tune')stopTuner();if(v!='prac'){stopCheck();stopDrill()}if(v!='read'){stopRead();stopAlongM()}if(v!='strum')stopStrum();if(v!='tools')mcStop();if(v!='sheet'&&api){api.pause();stopAlongS()}
 ({today:renderToday,learn:renderPath,lib:renderLib,song:renderSong,prac:renderPrac,read:renderRead,sheet:initSheet,tune:tRender,tools:mcTips,metro:mtRender,strum:renderStrum}[v]||(()=>{}))();
 /* in a Home Screen app on iPhone and iPad, changing the address can bring the Allow question back */
 if(push&&!(isIOS&&isApp())&&location.hash!='#'+v)history.pushState(null,'','#'+v);window.scrollTo(0,0)}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)show(b.dataset.go)});
addEventListener('popstate',()=>{if(pl)closePlayer();const v=location.hash.slice(1);show(v=='edit'?'lib':v,false)});
$('#lib').addEventListener('click',e=>{const b=e.target.closest('[data-song]');if(b){curId=b.dataset.song;fi=0;save();show('song')}});
$('#q').addEventListener('input',renderLib);
/* give the mic back when the app goes to the background */
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(ac&&ac.state!='running')ac.resume().catch(()=>{});return}flushPrac();if(pl&&pl.state=='play'){$('#plGo').click();unlisten()}else if(!pl){stopTuner();stopCheck();stopDrill();stopRead();stopAlongM();stopStrum();mcStop();stopFollowMic();stopAlongS()}});
show(location.hash.slice(1)=='edit'?'lib':location.hash.slice(1),false);
if('serviceWorker'in navigator&&location.protocol=='https:'||location.hostname=='localhost')navigator.serviceWorker.register('sw.js').catch(()=>{});
