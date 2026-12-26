/* ---------- sheet music (alphaTab) ---------- */
const ATCDN=new URL('vendor/alphatab/',document.baseURI).href;
const ODE=`\\title "Ode to Joy"
\\subtitle "Ludwig van Beethoven (public domain)"
\\tempo 100
.
\\track "Melody"
\\staff {score tabs}
\\lyrics "E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C"
:4 0.1 0.1 1.1 3.1 | 3.1 1.1 0.1 3.2 | 1.2 1.2 3.2 0.1 | 0.1.4{d} 3.2.8 3.2.2 |
0.1.4 0.1 1.1 3.1 | 3.1 1.1 0.1 3.2 | 1.2 1.2 3.2 0.1 | 3.2.4{d} 1.2.8 1.2.2`;
let api=null,atP=null,shTitle='',shLoop=false,shMet=false,shCnt=false;
function loadAT(){return atP||(atP=new Promise((res,rej)=>{const s=document.createElement('script');s.src=ATCDN+'alphaTab.min.js';s.onload=res;s.onerror=()=>{atP=null;rej()};document.head.appendChild(s)}))}
const shSay=t=>$('#shStat').textContent=t;
function shOpen(name,buf){if(/\.(tex|txt)$/i.test(name))api.tex(new TextDecoder().decode(buf));else api.load(new Uint8Array(buf))}
async function initSheet(){if(api)return;shSay('Loading the music engine…');
 try{await loadAT()}catch(e){shSay('Could not load the music engine. Connect to the internet once and open this page again.');return}
 if(!$('#shView').dataset.set){$('#shView').value=store.get('gp.inst','p')=='p'?'Score':'Default';$('#shView').dataset.set=1}
 api=new alphaTab.AlphaTabApi($('#at'),{core:{fontDirectory:ATCDN+'font/'},display:{staveProfile:alphaTab.StaveProfile[$('#shView').value],scale:innerWidth<600?.75:1},
  player:{enablePlayer:true,enableCursor:true,enableUserInteraction:true,soundFont:ATCDN+'soundfont/sonivox.sf2',scrollOffsetY:-140}});
 api.scoreLoaded.on(sc=>{shTitle=[sc.title,sc.artist,sc.copyright&&('© '+sc.copyright.replace(/^©\s*/,'')),sc.tab&&('transcribed by '+sc.tab)].filter(Boolean).join(', ');shSay(shTitle||'Loaded');
  $('#shTrack').innerHTML=sc.tracks.map((t,i)=>`<option value="${i}">${esc(t.name||'Part '+(i+1))}</option>`).join('');$('#shTrack').style.display=sc.tracks.length>1?'':'none'});
 api.soundFontLoad.on(e=>{if(e.total)shSay(`Loading instrument sounds… ${Math.round(e.loaded/e.total*100)}%`)});
 api.playerReady.on(()=>{$('#shPlay').disabled=false;$('#shAlong').disabled=false;$('#shStop').disabled=false;shSay(shTitle||'Ready')});
 api.playerStateChanged.on(e=>{$('#shPlay').textContent=e.state==1?'Pause':'Play';$('#shPlay').classList.toggle('on',e.state==1)});
 api.beatMouseDown.on(beat=>{if(!shHear||!beat)return;const mb=beat.voice.bar.masterBar,st=mb.start,en=st+mb.calculateDuration();
  shBarPlay=true;shBarGo=false;api.stop();api.playbackRange={startTick:st,endTick:en};api.tickPosition=st;setTimeout(()=>api.play(),30);shSay(`Playing bar ${mb.index+1}`)});
 api.playerStateChanged.on(e=>{if(e.state==1&&shBarPlay)shBarGo=true;if(e.state==0&&shBarPlay&&shBarGo){shBarPlay=false;shBarGo=false;api.playbackRange=null;saCool=700;if(saOn)saShow();shSay(shTitle||'Ready')}});
 api.error.on(e=>shSay('Could not open that file. '+((e&&e.message)||'')));
 const last=store.get('gp.sheet',null);
 if(last&&last.d){try{const bin=atob(last.d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);shOpen(last.n,u.buffer);return}catch(e){}}
 api.tex(ODE)}
$('#shFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';if(!api)await initSheet();if(!api)return;
 const buf=await f.arrayBuffer();shSay('Opening '+f.name+'…');shOpen(f.name,buf);
 if(buf.byteLength<1500000){let b='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));store.set('gp.sheet',{n:f.name,d:btoa(b)})}});
$('#shSample').onclick=()=>{if(!api)return;try{localStorage.removeItem('gp.sheet')}catch(e){}api.tex(ODE)};
$('#shPlay').onclick=()=>{if(!api)return;stopAlongS();if(shBarPlay){shBarPlay=false;api.playbackRange=null}api.playPause()};
$('#shStop').onclick=()=>api&&api.stop();
$('#shSpd').oninput=()=>{const v=+$('#shSpd').value;$('#shSpdV').textContent=v+'%';if(api)api.playbackSpeed=v/100};
$('#shLoop').onclick=()=>{shLoop=!shLoop;$('#shLoop').classList.toggle('on',shLoop);if(api)api.isLooping=shLoop};
$('#shMet').onclick=()=>{shMet=!shMet;$('#shMet').classList.toggle('on',shMet);if(api)api.metronomeVolume=shMet?1:0};
$('#shCount').onclick=()=>{shCnt=!shCnt;$('#shCount').classList.toggle('on',shCnt);if(api)api.countInVolume=shCnt?1:0};
$('#shView').onchange=()=>{if(!api)return;api.settings.display.staveProfile=alphaTab.StaveProfile[$('#shView').value];api.updateSettings();api.render()};
let shHear=false,shBarPlay=false,shBarGo=false;
$('#shHear').onclick=()=>{shHear=!shHear;$('#shHear').classList.toggle('on',shHear);$('#shHear').setAttribute('aria-pressed',shHear);shSay(shHear?'Tap any bar to hear it':(shTitle||'Ready'))};
let saOn=false,saSeq=[],saPos=0,saLast=0,saCool=0,saRight=0,saWrong=0,saFlag=false;
function buildSeq(){const tr=(api.tracks&&api.tracks[0])||api.score.tracks[0],map=new Map();
 for(const st of tr.staves)for(const bar of st.bars)for(const v of bar.voices)for(const b of v.beats){if(b.isRest)continue;
  const ns=b.notes.filter(n=>!n.isTieDestination&&!n.isDead).map(n=>n.realValue);if(!ns.length)continue;
  const t=b.absolutePlaybackStart;if(!map.has(t))map.set(t,new Set());ns.forEach(m=>map.get(t).add(m))}
 return [...map.entries()].sort((a,b)=>a[0]-b[0]).map(([t,s])=>({t,m:[...s].sort((a,b)=>a-b)}))}
function saShow(){const e=saSeq[saPos];if(!e)return;api.tickPosition=e.t;
 setTimeout(()=>{const c=document.querySelector('.at-cursor-beat');if(c){const r=c.getBoundingClientRect();if(r.top<120||r.bottom>innerHeight-60)c.scrollIntoView({block:'center',behavior:'smooth'})}},60);
 $('#shScore').textContent=`Note ${saPos+1} of ${saSeq.length}. ${saRight} right, ${saWrong} wrong`}
function saTick(){const now=performance.now(),dt=now-saLast;saLast=now;const e=saSeq[saPos];if(!e)return;
 if(shBarPlay){level();chroma();hearReset();$('#shAS').textContent='Listen to the bar, then play it';$('#shAS').className='stat';return}
 if(saCool>0){saCool-=dt;level();chroma();return}
 const r=hearCheck(e.m,dt,saSeq[saPos-1]?saSeq[saPos-1].m:[]),names=e.m.map(midiName).join(' + ');
 if(r.st=='quiet'){$('#shAS').textContent=silent>3000?'No sound from the mic':`Play ${names}`;$('#shAS').className='stat';return}
 if(r.st=='ok'){saRight++;saFlag=false;saPos++;hearReset();const nx=saSeq[saPos];
  if(!nx){$('#shAS').textContent=`Finished! ${saRight} right, ${saWrong} wrong.`;$('#shAS').className='stat ok';stopAlongS(true);return}
  saCool=nx.m.join()==e.m.join()?450:120;$('#shAS').textContent=r.oct?`Right note, but ${r.oct} than written`:'Yes!';$('#shAS').className='stat ok';saShow()}
 else if(r.st=='wrong'){if(!saFlag){saWrong++;saFlag=true}
  $('#shAS').textContent=r.heard!=null?`You played ${midiName(r.heard)}. Expected ${names}`:`Missing ${r.miss.map(p=>NAMES[p]).join(', ')}. Expected ${names}`;$('#shAS').className='stat bad';hWrong=-500;saShow()}}
async function startAlongS(){if(!api||!api.score)return;api.stop();saSeq=buildSeq();if(!saSeq.length){shSay('No notes found to play along with.');return}
 if(!await startMic($('#eSheet')))return;saOn=true;saPos=0;saRight=0;saWrong=0;saFlag=false;hearReset();saLast=performance.now();
 $('#shAlongBox').style.display='';$('#shAlong').textContent='Stop play along';$('#shAlong').classList.add('on');saShow();listen(saTick)}
function stopAlongS(keep){if(!saOn)return;saOn=false;unlisten();$('#shAlong').textContent='Play along';$('#shAlong').classList.remove('on');if(!keep)$('#shAlongBox').style.display='none'}
$('#shAlong').onclick=()=>saOn?stopAlongS():startAlongS();
$('#shTrack').onchange=()=>{if(api&&api.score)api.renderTracks([api.score.tracks[+$('#shTrack').value]])};