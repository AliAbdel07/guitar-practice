/* ---------- music theory ---------- */
const NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const PCS={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const IV={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus2:[0,2,7],sus4:[0,5,7],add9:[0,4,7,2],'5':[0,7],dim:[0,3,6],aug:[0,4,8],'6':[0,4,7,9],m6:[0,3,7,9],'9':[0,4,7,10,2],dim7:[0,3,6,9],m7b5:[0,3,6,10],m9:[0,3,7,10,2],maj9:[0,4,7,11,2]};
const QN={min:'m',M7:'maj7',ma7:'maj7','+':'aug',sus:'sus4',maj:'',M:''};
const RE=/^([A-G])([#b]?)(maj7|maj9|maj|ma7|M7|m7b5|m7|m6|m9|min|m|dim7|dim|aug|\+|sus2|sus4|sus|add9|7|9|6|5|M)?(?:\/([A-G])([#b]?))?$/;
const acc=a=>a=='#'?1:a=='b'?-1:0;
function parseChord(t){const m=RE.exec(t);if(!m)return null;let q=m[3]||'';if(q in QN)q=QN[q];return{pc:(PCS[m[1]]+acc(m[2])+12)%12,q,bass:m[4]?(PCS[m[4]]+acc(m[5])+12)%12:null}}
const cname=p=>NAMES[p.pc]+p.q+(p.bass!=null?'/'+NAMES[p.bass]:'');
function tr(t,n){const p=parseChord(t);if(!p||!n)return t;return cname({pc:(p.pc+n+120)%12,q:p.q,bass:p.bass==null?null:(p.bass+n+120)%12})}
/* every note letter has one colour, used all over the app; sharps and flats are half of each neighbour */
const LCOL={C:'#ff7a6b',D:'#ffa648',E:'#ffd640',F:'#86d96e',G:'#3fcabb',A:'#79b0ff',B:'#cf96ff'};
const PCL=['C','C D','D','D E','E','F','F G','G','G A','A','A B','B'];
const colsOf=pc=>PCL[((pc%12)+12)%12].split(' ').map(l=>LCOL[l]);
const colBg=pc=>{const c=colsOf(pc);return c[1]?`linear-gradient(105deg,${c[0]} 50%,${c[1]} 50%)`:c[0]};
const chordBg=n=>{const p=parseChord(n);return p?colBg(p.pc):'transparent'};
const OPENMIDI=[40,45,50,55,59,64];

const OPEN={C:'x32010 032010',D:'xx0232 000132',E:'022100 023100',F:'133211 134211',G:'320003 210003',A:'x02220 001230',B:'x24442 012341',Am:'x02210 002310',Bm:'x24432 013421',Cm:'x35543 013421',Dm:'xx0231 000231',Em:'022000 023000',Fm:'133111 134111',Gm:'355333 134111','F#m':'244222 134111','C#m':'x46654 013421',A7:'x02020 002030',B7:'x21202 021304',C7:'x32310 032410',D7:'xx0212 000213',E7:'020100 020100',G7:'320001 320001',Am7:'x02010 002010',Em7:'020000 020000',Dm7:'xx0211 000211',Cmaj7:'x32000 032000',Fmaj7:'xx3210 003210',Gmaj7:'320002 320001',Amaj7:'x02120 002130',Dmaj7:'xx0222 000111',Dsus2:'xx0230 000130',Dsus4:'xx0233 000134',Asus2:'x02200 001200',Asus4:'x02230 001230',Esus4:'022200 023400',Cadd9:'x32030 021030',Bb:'x13331 012341','F#':'244322 134211',Eb:'x68886 012341',Ab:'466544 134211',Gsus4:'330013 230014',Csus2:'x30010 030010'};
const SH={};
for(const k in OPEN){const p=parseChord(k);const [f,fi]=OPEN[k].split(' ');SH[p.pc+'|'+p.q]={f:[...f].map(c=>c=='x'?-1:+c),fi:[...fi].map(Number)}}
const ESH={'':[[0,2,2,1,0,0],'134211'],m:[[0,2,2,0,0,0],'134111'],'7':[[0,2,0,1,0,0],'131211'],m7:[[0,2,0,0,0,0],'131111'],sus4:[[0,2,2,2,0,0],'134411'],'5':[[0,2,2,-1,-1,-1],'134000']};
const ASH={'':[[-1,0,2,2,2,0],'012341'],m:[[-1,0,2,2,1,0],'013421'],'7':[[-1,0,2,0,2,0],'013141'],m7:[[-1,0,2,0,1,0],'013121'],maj7:[[-1,0,2,1,2,0],'013241'],sus2:[[-1,0,2,2,0,0],'013411'],sus4:[[-1,0,2,2,3,0],'012341'],'5':[[-1,0,2,2,-1,-1],'013400']};
const FALL={add9:'',6:'','9':'7',m6:'m',m9:'m7',maj9:'maj7',dim:'m',dim7:'m',m7b5:'m7',aug:''};
function shapeOf(name){
 const p=typeof name=='string'?parseChord(name):name;if(!p)return null;
 const tryQ=q=>{if(SH[p.pc+'|'+q])return SH[p.pc+'|'+q];
  let rE=(p.pc-4+12)%12||12,rA=(p.pc-9+12)%12||12;const c=[];
  if(ESH[q])c.push([rE,ESH[q]]);if(ASH[q])c.push([rA,ASH[q]]);if(!c.length)return null;
  c.sort((a,b)=>a[0]-b[0]);const [r,[t,fi]]=c[0];return{f:t.map(v=>v<0?-1:v+r),fi:[...fi].map(Number)}};
 let s=tryQ(p.q);if(s)return s;
 if(p.q in FALL){s=tryQ(FALL[p.q]);if(s)return{...s,simp:1}}
 return null;
}
function svgChord(name,o={}){
 const sh=shapeOf(name);const cls=o.cls||'';
 const label=`<div class="dn">${esc(name)}</div>`;
 if(!sh)return `<div class="dg ${cls}">${label}<div class="mut small">no diagram</div></div>`;
 const fr=sh.f.filter(v=>v>0),mx=Math.max(0,...fr),mn=fr.length?Math.min(...fr):1,base=mx>4?mn:1;
 const X=i=>14+i*10,Y=f=>16+f*13;let s=`<svg viewBox="0 0 76 86" aria-hidden="true">`;
 for(let i=0;i<=5;i++)s+=`<line class="s" x1="14" x2="64" y1="${Y(i)}" y2="${Y(i)}" style="stroke-width:${i==0&&base==1?3.2:1}"/>`;
 for(let i=0;i<6;i++)s+=`<line class="s" x1="${X(i)}" x2="${X(i)}" y1="16" y2="81"/>`;
 if(base>1)s+=`<text class="lb" x="0" y="${Y(.5)+2.5}">${base}fr</text>`;
 const bad=o.bad||[];
 let bar=null;const ones=sh.f.map((f,i)=>sh.fi[i]==1&&f>0?i:-1).filter(i=>i>=0);
 if(ones.length>1&&ones.every(i=>sh.f[i]==sh.f[ones[0]]))bar={a:ones[0],b:ones[ones.length-1],f:sh.f[ones[0]]};
 sh.f.forEach((f,i)=>{
  if(f<0)s+=`<text class="lb" x="${X(i)}" y="11" text-anchor="middle" style="font-size:8px">×</text>`;
  else if(f==0)s+=`<circle cx="${X(i)}" cy="9" r="2.7" fill="none" class="s"${bad.includes(i)?' style="stroke:var(--bad);stroke-width:2"':''}/>`;
 });
 if(bar)s+=`<rect class="dot" x="${X(bar.a)-4.3}" y="${Y(bar.f-base+.5)-4.3}" width="${X(bar.b)-X(bar.a)+8.6}" height="8.6" rx="4.3"/><text class="ft" x="${X(bar.a)}" y="${Y(bar.f-base+.5)+2.1}">1</text>`;
 sh.f.forEach((f,i)=>{if(f>0&&!(bar&&sh.fi[i]==1&&f==bar.f)){const y=Y(f-base+.5);s+=`<circle class="dot${bad.includes(i)?' bad':''}" style="${bad.includes(i)?'':`fill:${colsOf(OPENMIDI[i]+f)[0]}`}" cx="${X(i)}" cy="${y}" r="4.3"/>`+(sh.fi[i]?`<text class="ft" x="${X(i)}" y="${y+2.1}">${sh.fi[i]}</text>`:'')}
  else if(f>0&&bad.includes(i))s+=`<circle cx="${X(i)}" cy="${Y(f-base+.5)}" r="5.5" fill="none" style="stroke:var(--bad);stroke-width:1.6"/>`});
 return `<div class="dg ${cls}">${label}${s}</svg>${sh.simp?'<div class="small mut">simplified</div>':''}</div>`;
}

