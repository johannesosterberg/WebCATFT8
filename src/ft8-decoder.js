/* FT8-Kern: Kodieren und Dekodieren. Läuft im Hauptfenster und im Worker.
   LDPC-Prüfmatrix aus ft8_lib (https://github.com/kgoba/ft8_lib):

MIT License

Copyright (c) 2018 Kārlis Goba

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
/* Zweite Stufe der Fehlerkorrektur (OSD): eigene Umsetzung des bekannten Verfahrens der geordneten Statistik. */
function FT8Core(){
const FS=12800,NSPS=2048,NMAX=192000,COSTAS=[3,1,4,0,6,5,2],GRAY=[0,1,3,2,5,6,4,7],BLK=[0,36,72];
const NM='4 31 59 91 92 96 153,5 32 60 93 115 146,6 24 61 94 122 151,7 33 62 95 96 143,8 25 63 83 93 96 148,6 32 64 97 126 138,5 34 65 78 98 107 154,9 35 66 99 139 146,10 36 67 100 107 126,11 37 67 87 101 139 158,12 38 68 102 105 155,13 39 69 103 149 162,8 40 70 82 104 114 145,14 41 71 88 102 123 156,15 42 59 106 123 159,1 33 72 106 107 157,16 43 73 108 141 160,17 37 74 81 109 131 154,11 44 75 110 121 166,45 55 64 111 130 161 173,8 46 71 112 119 166,18 36 76 89 113 114 143,19 38 77 104 116 163,20 47 70 92 138 165,2 48 74 113 128 160,21 45 78 83 117 121 151,22 47 58 118 127 164,16 39 62 112 134 158,23 43 79 120 131 145,19 35 59 73 110 125 161,20 36 63 94 136 161,14 31 79 98 132 164,3 44 80 124 127 169,19 46 81 117 135 167,7 49 58 90 100 105 168,12 50 61 118 119 144,13 51 64 114 118 157,24 52 76 129 148 149,25 53 69 90 101 130 156,20 46 65 80 120 140 170,21 54 77 100 140 171,35 82 133 142 171 174,14 30 83 113 125 170,4 29 68 120 134 173,1 4 52 57 86 136 152,26 51 56 91 122 137 168,52 84 110 115 145 168,7 50 81 99 132 173,23 55 67 95 172 174,26 41 77 109 141 148,2 27 41 61 62 115 133,27 40 56 124 125 126,18 49 55 124 141 167,6 33 85 108 116 156,28 48 70 85 105 129 158,9 54 63 131 147 155,22 53 68 109 121 174,3 13 48 78 95 123,31 69 133 150 155 169,12 43 66 89 97 135 159,5 39 75 102 136 167,2 54 86 101 135 164,15 56 87 108 119 171,10 44 82 91 111 144 149,23 34 71 94 127 153,11 49 88 92 142 157,29 34 87 97 147 162,30 50 60 86 137 142 162,10 53 66 84 112 128 165,22 57 85 93 140 159,28 32 72 103 132 166,28 29 84 88 117 143 150,1 26 45 80 128 147,17 27 89 103 116 153,51 57 98 163 165 172,21 37 73 138 152 169,16 47 76 130 137 154,3 24 30 72 104 139,9 40 90 106 134 151,15 58 60 74 111 150 163,18 42 79 144 146 152,25 38 65 99 122 160,17 42 75 129 170 172'.split(',').map(r=>r.split(' ').map(x=>x-1));
const MN=Array.from({length:174},()=>[]);NM.forEach((r,i)=>r.forEach((c,j)=>MN[c].push([i,j])));
/* Generator aus der Prüfmatrix H=[A|B]: Parität = B^-1 * A * Nachricht */
const GEN=(()=>{const n=83,M=NM.map(r=>{const a=new Uint8Array(174);r.forEach(c=>a[c]=1);return a});
  for(let c=0;c<n;c++){let p=c;while(!M[p][91+c])p++;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++)if(r!==c&&M[r][91+c])for(let k=0;k<174;k++)M[r][k]^=M[c][k]}
  return M.map(r=>r.slice(0,91))})();

/* ---- FFT (Zweierpotenzen, in-place) ---- */
const plans={};
function fft(re,im,inv){const n=re.length;let P=plans[n];
  if(!P){const b=Math.log2(n),rev=new Uint32Array(n),c=new Float64Array(n/2),s=new Float64Array(n/2);for(let i=0;i<n;i++)rev[i]=(rev[i>>1]>>1)|((i&1)<<(b-1));for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=Math.sin(2*Math.PI*i/n)}P=plans[n]={rev,c,s}}
  const{rev,c,s}=P;for(let i=0;i<n;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  const sg=inv?1:-1;
  for(let h=1;h<n;h<<=1){const st=n/(2*h);for(let k=0;k<h;k++){const wr=c[k*st],wi=sg*s[k*st];for(let i=k;i<n;i+=2*h){const j=i+h,xr=re[j]*wr-im[j]*wi,xi=re[j]*wi+im[j]*wr;re[j]=re[i]-xr;im[j]=im[i]-xi;re[i]+=xr;im[i]+=xi}}}}

/* ---- Nachrichten ---- */
const A0=' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-./?',A1=' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',A2=A1.slice(1),A3='0123456789',A4=' ABCDEFGHIJKLMNOPQRSTUVWXYZ',A5=A1+'/';
const NTOK=2063592,M22=4194304,H=new Map();
const bitsOf=(v,n)=>{const o=[];v=BigInt(v);for(let i=n-1;i>=0;i--)o.push(Number(v>>BigInt(i)&1n));return o};
const num=(b,i,n)=>{let v=0;for(let k=0;k<n;k++)v=v*2+b[i+k];return v};
const big=(b,i,n)=>{let v=0n;for(let k=0;k<n;k++)v=v*2n+BigInt(b[i+k]);return v};
function hash(call,m){let n=0n;for(const ch of call.padEnd(11))n=n*38n+BigInt(Math.max(0,A5.indexOf(ch)));return Number((47055833459n*n&0xffffffffffffffffn)>>BigInt(64-m))}
function learn(c){if(!c||c.length<3||c[0]==='<')return;if(H.size>9000)H.clear();for(const m of[10,12,22])H.set(m+':'+hash(c,m),c)}
const lookup=(m,h)=>{const c=H.get(m+':'+h);return c?'<'+c+'>':'<...>'};
function pack28(c){ // Standardrufzeichen ohne Zusatz
  if(c==='DE')return 0;if(c==='QRZ')return 1;if(c==='CQ')return 2;
  let m=/^CQ (\d{3})$/.exec(c);if(m)return 3+ +m[1];
  m=/^CQ ([A-Z]{1,4})$/.exec(c);if(m){let v=0;for(const ch of m[1].padStart(4))v=v*27+A4.indexOf(ch);return 1003+v}
  if(/^<.+>$/.test(c)){const r=c.slice(1,-1);learn(r);return NTOK+hash(r,22)}
  let s=c;if(/^3DA0/.test(s))s='3D0'+s.slice(4);else if(/^3X[A-Z]/.test(s))s='Q'+s.slice(2);
  if(/^[A-Z]\d[A-Z]{1,3}$/.test(s))s=' '+s;
  if(!/^[ 0-9A-Z][0-9A-Z]\d[A-Z]{0,3}$/.test(s))return null;s=s.padEnd(6);
  let v=A1.indexOf(s[0]);v=v*36+A2.indexOf(s[1]);v=v*10+ +s[2];for(let i=3;i<6;i++)v=v*27+A4.indexOf(s[i]);return NTOK+M22+v}
function unpack28(n){if(n<3)return['DE','QRZ','CQ'][n];if(n<1003)return'CQ '+String(n-3).padStart(3,'0');
  if(n<NTOK){if(n>532443)return null;let v=n-1003,s='';for(let i=0;i<4;i++){s=A4[v%27]+s;v=Math.floor(v/27)}return'CQ '+s.trim()}
  n-=NTOK;if(n<M22)return lookup(22,n);n-=M22;let s='';for(let i=0;i<3;i++){s=A4[n%27]+s;n=Math.floor(n/27)}s=A3[n%10]+s;n=Math.floor(n/10);s=A2[n%36]+s;n=Math.floor(n/36);if(n>36)return null;s=(A1[n]+s).trim();
  if(/\s/.test(s)||s.length<3)return null;if(/^3D0/.test(s))s='3DA0'+s.slice(3);else if(/^Q[A-Z]\d?/.test(s)&&/^Q[A-Z]/.test(s))s='3X'+s.slice(1);return s}
const fmtR=r=>(r<0?'-':'+')+String(Math.abs(r)).padStart(2,'0');
function pack77(text){const t=text.toUpperCase().trim().replace(/\s+/g,' ').split(' ');
  std:{let w=t.slice(),a,b;if(w[0]==='CQ'&&w.length>2&&(/^\d{3}$/.test(w[1])||(/^[A-Z]{1,4}$/.test(w[1]))))a=w.splice(0,2).join(' ');else a=w.shift();b=w.shift();if(!a||!b||w.length>2)break std;
    const suf=c=>/\/[RP]$/.test(c)?[c.slice(0,-2),c.slice(-1)]:[c,''];const[ca,sa]=suf(a),[cb,sb]=suf(b),na=pack28(ca),nb=pack28(cb);if(na===null||nb===null||nb<NTOK)break std;
    if(sa&&sb&&sa!==sb)break std;let r=0,g;if(w.length===2){if(w[0]!=='R')break std;r=1;w.shift()}const x=w[0];
    if(!x)g=32401;else if(x==='RRR')g=32402;else if(x==='RR73')g=32403;else if(x==='73')g=32404;
    else if(/^[A-R]{2}\d\d$/.test(x))g=((x.charCodeAt(0)-65)*18+x.charCodeAt(1)-65)*100+ +x.slice(2);
    else{const m=/^(R?)([+-]\d\d)$/.exec(x);if(!m)break std;if(m[1])r=1;let q=+m[2];if(q<-30||q>49)break std;g=32400+35+q}
    learn(a.replace(/[<>]/g,''));learn(b.replace(/[<>]/g,''));
    return[...bitsOf(na,28),+!!sa,...bitsOf(nb,28),+!!sb,r,...bitsOf(g,15),...bitsOf((sa||sb)==='P'?2:1,3)]}
  const f=t.join(' ');if(!f||f.length>13||[...f].some(c=>!A0.includes(c)))return null;let v=0n;for(const c of f.padStart(13))v=v*42n+BigInt(A0.indexOf(c));return[...bitsOf(v,71),0,0,0,0,0,0]}
function unpack77(b){const i3=num(b,74,3),n3=num(b,71,3);
  if(i3===1||i3===2){const s=i3===1?'/R':'/P';let a=unpack28(num(b,0,28)),c=unpack28(num(b,29,28));if(!a||!c||num(b,29,28)<NTOK)return null;
    if(b[28]&&!a.startsWith('CQ')&&a[0]!=='<')a+=s;if(b[57]&&c[0]!=='<')c+=s;const R=b[58],g=num(b,59,15);let x='';
    if(g<32400){const q=Math.floor(g/100);x=(R?'R ':'')+String.fromCharCode(65+Math.floor(q/18),65+q%18)+String(g%100).padStart(2,'0');if(R&&a.startsWith('CQ'))return null}
    else if(g===32401)x='';else if(g===32402)x='RRR';else if(g===32403)x='RR73';else if(g===32404)x='73';else{let q=g-32435;if(q>50)q-=101;if(g>32400+135)return null;x=(R?'R':'')+fmtR(q)}
    if(a.startsWith('CQ')&&g>32401)return null;learn(a);learn(c);return{text:[a,c,x].filter(Boolean).join(' '),to:a,de:c,x}}
  if(i3===4){const h=num(b,0,12),flip=b[70],r=num(b,71,2),cq=b[73];let n=big(b,12,58),s='';for(let i=0;i<11;i++){s=A5[Number(n%38n)]+s;n/=38n}s=s.trim();if(s.length<3||/\s/.test(s))return null;learn(s);
    if(cq)return{text:'CQ '+s,to:'CQ',de:s,x:''};const o=lookup(12,h),to=flip?s:o,de=flip?o:s,x=['','RRR','RR73','73'][r];return{text:[to,de,x].filter(Boolean).join(' '),to,de,x}}
  if(i3===0&&n3===0){let n=big(b,0,71),s='';for(let i=0;i<13;i++){s=A0[Number(n%42n)]+s;n/=42n}s=s.trim();return n===0n&&s?{text:s,to:'',de:'',x:''}:null}
  return null}
function crc14(b){let r=0;for(let i=0;i<96;i++){r=(r<<1)|(i<77?b[i]:0);if(r&0x4000)r^=0x6757}return r}
const tonesOf=b77=>tones91([...b77,...bitsOf(crc14(b77),14)]);
function tones91(m){const cw=[...m,...GEN.map(g=>{let p=0;for(let i=0;i<91;i++)p^=g[i]&m[i];return p})],d=[];
  for(let i=0;i<58;i++)d.push(GRAY[cw[3*i]*4+cw[3*i+1]*2+cw[3*i+2]]);return[...COSTAS,...d.slice(0,29),...COSTAS,...d.slice(29),...COSTAS]}
function encode(text){const b=pack77(text);if(!b)return null;const u=unpack77(b);return u&&{text:u.text,tones:tonesOf(b)}}

/* ---- GFSK-Phase, Abtastrate fs (fs*0.16 ganzzahlig) ---- */
const pulses={};
function erf(x){const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y}
function phase(tones,f0,fs){const n=Math.round(fs*.16),c=Math.PI*Math.sqrt(2/Math.LN2)*2;let p=pulses[n];if(!p){p=pulses[n]=new Float64Array(3*n);for(let i=0;i<3*n;i++){const t=i/n-1.5;p[i]=(erf(c*(t+.5))-erf(c*(t-.5)))/2}}
  const N=79*n,d=new Float64Array(N);for(let k=-1;k<=79;k++){const v=tones[Math.max(0,Math.min(78,k))],o=(k-1)*n;for(let i=Math.max(0,-o);i<3*n&&o+i<N;i++)d[o+i]+=v*p[i]}
  let ph=0;for(let i=0;i<N;i++){const x=d[i];d[i]=ph;ph+=2*Math.PI*(f0/fs+x/n);if(ph>6.283185307179586)ph-=6.283185307179586*Math.floor(ph/6.283185307179586)}return d}
function wave(tones,f0,fs){const d=phase(tones,f0,fs),N=d.length,o=new Float32Array(N),r=Math.round(fs*.02);for(let i=0;i<N;i++){const e=Math.min(i,N-1-i);o[i]=Math.sin(d[i])*(e<r?(1-Math.cos(Math.PI*e/r))/2:1)}return o}

/* ---- LDPC (Sum-Product) ---- */
const tov=NM.map(r=>new Float64Array(r.length)),toc=NM.map(r=>new Float64Array(r.length));
const zsum=new Float64Array(174);
function ldpc(llr){zsum.fill(0);for(const a of tov)a.fill(0);const cw=new Uint8Array(174),z=new Float64Array(174);let last=0,cnt=0;
  for(let it=0;it<=30;it++){let bad=0;for(let i=0;i<174;i++){let s=llr[i];for(const[a,b]of MN[i])s+=tov[a][b];z[i]=s;if(it>0&&it<4)zsum[i]+=s;cw[i]=s>0?1:0}
    for(const r of NM){let p=0;for(const c of r)p^=cw[c];bad+=p}
    if(!bad){const m=cw.slice(0,77);return cw.some(x=>x)&&crc14(m)===num(cw,77,14)?m:null}
    if(it){if(bad<last)cnt=0;else cnt++;if(cnt>=5&&it>=10&&bad>15)return null}last=bad;
    for(let a=0;a<83;a++){const r=NM[a],t=toc[a],v=tov[a],L=r.length;for(let j=0;j<L;j++)t[j]=Math.tanh((v[j]-z[r[j]])/2);
      for(let j=0;j<L;j++){let p=1;for(let k=0;k<L;k++)if(k!==j)p*=t[k];p=Math.max(-.9999999,Math.min(.9999999,p));v[j]=-Math.log((1+p)/(1-p))}}}
  return null}

/* ---- Zweite Stufe: geordnete Statistik (OSD) ----
   Nimmt die 91 zuverlässigsten unabhängigen Bits als richtig an, kippt davon bis zu drei und behält das Codewort, das am besten zum Empfang passt. */
const ROWS=(()=>{const g=new Uint32Array(91*6);for(let i=0;i<91;i++){g[i*6+(i>>5)]|=1<<(i&31);for(let p=0;p<83;p++)if(GEN[p][i]){const c=91+p;g[i*6+(c>>5)]|=1<<(c&31)}}return g})();
const osdG=new Uint32Array(91*6),osdR=new Uint32Array(91*3),osdT=new Float64Array(11*256);
function osd(llr,deep=40){const G=osdG,R=osdR,T=osdT;G.set(ROWS);const ab=Array.from(llr,Math.abs),ix=ab.map((_,i)=>i).sort((a,b)=>ab[b]-ab[a]),piv=[],rest=[];
  for(const c of ix){const w=c>>5,m=1<<(c&31),n=piv.length;let q=n;while(q<91&&!(G[q*6+w]&m))q++;if(n>=91||q>=91){rest.push(c);continue}
    if(q!==n)for(let j=0;j<6;j++){const t=G[q*6+j];G[q*6+j]=G[n*6+j];G[n*6+j]=t}
    for(let k=0;k<91;k++)if(k!==n&&G[k*6+w]&m)for(let j=0;j<6;j++)G[k*6+j]^=G[n*6+j];piv.push(c)}
  const cw=new Uint32Array(6);for(let k=0;k<91;k++)if(llr[piv[k]]>0)for(let j=0;j<6;j++)cw[j]^=G[k*6+j];
  R.fill(0);const W=new Float64Array(88);let d0=0;for(let i=0;i<83;i++){const c=rest[i],w=c>>5,b=c&31;for(let k=0;k<91;k++)if(G[k*6+w]>>>b&1)R[k*3+(i>>5)]|=1<<(i&31);const bad=(cw[w]>>>b&1)!==(llr[c]>0?1:0);W[i]=bad?-ab[c]:ab[c];if(bad)d0+=ab[c]}
  for(let b=0;b<11;b++){const o=b*256;T[o]=0;for(let v=1;v<256;v++){const l=31-Math.clz32(v&-v);T[o+v]=T[o+(v&v-1)]+(W[b*8+l]||0)}}
  const sum=(x,y,z)=>T[x&255]+T[256+(x>>>8&255)]+T[512+(x>>>16&255)]+T[768+(x>>>24)]+T[1024+(y&255)]+T[1280+(y>>>8&255)]+T[1536+(y>>>16&255)]+T[1792+(y>>>24)]+T[2048+(z&255)]+T[2304+(z>>>8&255)]+T[2560+(z>>>16&255)];
  let best=d0,A=-1,B=-1,C=-1;const cost=piv.map(c=>ab[c]);
  /* piv ist nach Zuverlässigkeit geordnet, das unsicherste Bit steht hinten: Sobald allein das Kippen zu teuer ist, kann abgebrochen werden. */
  for(let a=90;a>=0;a--){const ca=d0+cost[a];const x=R[a*3],y=R[a*3+1],z=R[a*3+2],d=ca+sum(x,y,z);if(d<best){best=d;A=a;B=C=-1}
    for(let b=a-1;b>=0;b--){const cb=ca+cost[b];if(cost[a]+cost[b]>=best)break;const x2=x^R[b*3],y2=y^R[b*3+1],z2=z^R[b*3+2],e=cb+sum(x2,y2,z2);if(e<best){best=e;A=a;B=b;C=-1}
      if(b<=90-deep)continue;for(let c=b-1;c>90-deep;c--){if(cost[a]+cost[b]+cost[c]>=best)break;const f=cb+cost[c]+sum(x2^R[c*3],y2^R[c*3+1],z2^R[c*3+2]);if(f<best){best=f;A=a;B=b;C=c}}}}
  for(const k of[A,B,C])if(k>=0)for(let j=0;j<6;j++)cw[j]^=G[k*6+j];return Array.from({length:91},(_,i)=>cw[i>>5]>>>(i&31)&1)}
/* ---- Dekodieren ---- */
const NF=1080,TS=512,LO=48;
function candidates(x,minSync){const nt=Math.floor((NMAX-NSPS)/TS)+1,S=new Float32Array(nt*NF),re=new Float64Array(4096),im=new Float64Array(4096);
  for(let t=0;t<nt;t+=2){re.fill(0);im.fill(0);const o=t*TS,two=t+1<nt;for(let i=0;i<NSPS;i++){re[i]=x[o+i];if(two)im[i]=x[o+TS+i]}fft(re,im);
    for(let k=1;k<NF;k++){const a=re[k],b=im[k],c=re[4096-k],d=im[4096-k];S[t*NF+k]=((a+c)**2+(b-d)**2)/4;if(two)S[(t+1)*NF+k]=((a-c)**2+(b+d)**2)/4}}
  const A=new Float32Array(nt*NF);for(let t=0;t<nt;t++)for(let k=0;k<NF-14;k++){let s=0;for(let j=0;j<7;j++)s+=S[t*NF+k+2*j];A[t*NF+k]=s}
  const c=[],T0=-25,T1=76;const row=new Float64Array(T1-T0+1);
  for(let f=LO;f<NF-16;f++){for(let t0=T0;t0<=T1;t0++){const s=[0,0,0],a=[0,0,0];for(let b=0;b<3;b++)for(let j=0;j<7;j++){const t=t0+4*(BLK[b]+j);if(t<0||t>=nt)continue;s[b]+=S[t*NF+f+2*COSTAS[j]];a[b]+=A[t*NF+f]}
      const q=(i,k)=>{let p=0,r=0;for(let b=i;b<k;b++){p+=s[b];r+=a[b]}return p/((r-p)/6+1e-30)};row[t0-T0]=Math.max(q(0,3),q(1,3),q(0,2)*.9)}
    let used=-99;for(let n=0;n<2;n++){let b=-1;for(let i=0;i<row.length;i++)if(Math.abs(i-used)>4&&(b<0||row[i]>row[b]))b=i;c.push({f:f*3.125,t:(b+T0)*.04,s:row[b]});used=b}}
  const base=c.map(x=>x.s).sort((a,b)=>a-b)[Math.floor(c.length*.4)];for(const x of c)x.s/=base;c.sort((a,b)=>b.s-a.s);
  const o=[];for(const x of c){if(x.s<minSync||o.length>=400)break;if(!o.some(y=>Math.abs(y.f-x.f)<4&&Math.abs(y.t-x.t)<.05))o.push(x)}return o}
const DF=FS/262144,TW=[0,1,2,3,4,5,6,7].map(k=>{const c=[],s=[];for(let n=0;n<32;n++){c.push(Math.cos(2*Math.PI*k*n/32));s.push(-Math.sin(2*Math.PI*k*n/32))}return{c,s}});
function baseband(X,f0){const re=new Float64Array(4096),im=new Float64Array(4096),i0=Math.round(f0/DF),lo=-Math.round(9.4/DF),hi=Math.round(53.1/DF),T=100;
  for(let k=lo;k<=hi;k++){const j=i0+k;if(j<1||j>131071)continue;const e=Math.min(k-lo,hi-k),w=e<T?(1-Math.cos(Math.PI*e/T))/2:1,m=k&4095;re[m]=X.re[j]*w;im[m]=X.im[j]*w}
  fft(re,im,true);return{re,im}}
function corr(B,o,k,d){let a=0,b=0;const{c,s}=TW[k];for(let n=0;n<32;n++){const i=o+n;if(i<0||i>4095)continue;let wr=c[n],wi=s[n];if(d){const q=-2*Math.PI*d*n/200,x=Math.cos(q),y=Math.sin(q),z=wr*x-wi*y;wi=wr*y+wi*x;wr=z}a+=B.re[i]*wr-B.im[i]*wi;b+=B.re[i]*wi+B.im[i]*wr}return[a,b]}
function sync(B,o,d){let p=0;for(const b of BLK)for(let j=0;j<7;j++){const[r,i]=corr(B,o+32*(b+j),COSTAS[j],d);p+=r*r+i*i}return p}
function peak(B,o,r,st){let b=o,m=-1;for(let i=o-r;i<=o+r;i+=st){const p=sync(B,i,0);if(p>m){m=p;b=i}}return b}
function soft(cr,ci,ns,norm){const L=new Float64Array(174),N=1<<(3*ns),nb=3*ns;
  for(let h=0;h<2;h++)for(let k=0;k<29;k+=ns){const b1=new Float64Array(nb).fill(-1),b0=new Float64Array(nb).fill(-1),s0=(h?43:7)+k;let mx=0;
    for(let v=0;v<N;v++){let a=0,b=0;for(let j=0;j<ns;j++){const s=s0+j;if(k+j>28)break;const t=GRAY[v>>(3*(ns-1-j))&7];a+=cr[s*8+t];b+=ci[s*8+t]}const m=Math.sqrt(a*a+b*b);if(m>mx)mx=m;for(let q=0;q<nb;q++)if(v>>(nb-1-q)&1){if(m>b1[q])b1[q]=m}else if(m>b0[q])b0[q]=m}
    for(let q=0;q<nb;q++){if(k+Math.floor(q/3)>28)break;L[h*87+3*k+q]=(b1[q]-b0[q])/(norm?mx||1:1)}}
  let a=0,b=0;for(const v of L){a+=v;b+=v*v}const sd=Math.sqrt(Math.max(1e-30,b/174-(a/174)**2));for(let i=0;i<174;i++)L[i]*=2.83/sd;return L}
function subtract(x,tones,f0,t0){const d=phase(tones,f0,FS),N=d.length,o=Math.round(t0*FS),ar=new Float64Array(N+1),ai=new Float64Array(N+1);
  for(let i=0;i<N;i++){const v=o+i>=0&&o+i<NMAX?x[o+i]:0;ar[i+1]=ar[i]+v*Math.cos(d[i]);ai[i+1]=ai[i]-v*Math.sin(d[i])}
  const box=(a,h)=>{const r=new Float64Array(N+1);for(let i=0;i<N;i++){const p=Math.max(0,i-h),q=Math.min(N,i+h+1);r[i+1]=r[i]+(a[q]-a[p])/(q-p)}return r};
  const br=box(ar,1100),bi=box(ai,1100),h=1100;for(let i=0;i<N;i++){const j=o+i;if(j<0||j>=NMAX)continue;const p=Math.max(0,i-h),q=Math.min(N,i+h+1),a=(br[q]-br[p])/(q-p),b=(bi[q]-bi[p])/(q-p);x[j]-=2*(a*Math.cos(d[i])-b*Math.sin(d[i]))}}
/* Rauschen je Ton neben dem Signal, aus dem Spektrum: Median in vier Fenstern links und rechts, davon das zweitkleinste. Anders als die Nachbartöne enthält das keine Reste
   des Signals selbst, sonst kämen starke Signale zu niedrig heraus. Belegte Fenster fallen so meist heraus.
   Außerhalb von 300 bis 2800 Hz dämpft der Empfangsfilter das Rauschen, dort wird nur gemessen, wenn sonst nichts bleibt. k: Zeitdehnung der Betriebsart. */
function noiseAt(X,f,len,k=1){const D=[-300,-150,60,210],inside=D.filter(d=>f+d>=300*k&&f+d+140<=2800*k),m=(inside.length>1?inside:D).map(d=>{const a=Math.max(8,Math.round((f+d)/DF)),b=Math.min(131071,a+Math.round(140/DF)),v=[];for(let j=a;j<b;j+=3)v.push(X.re[j]**2+X.im[j]**2);return v.length<99?1/0:v.sort((p,q)=>p-q)[v.length>>1]/Math.LN2}).sort((p,q)=>p-q);
  return m[1]*131072*262144/len}
/* x: 15 s bei 12800 Hz ab Slotbeginn. onHit wird für jede neue Meldung sofort gerufen. deep: am Ende auch die zweite Stufe rechnen. */
function apSets(my,dx){const std=(a,b)=>{const m=[...bitsOf(a,28),0].map((v,i)=>[i,v]);if(b!==undefined)bitsOf(b,28).forEach((v,i)=>m.push([29+i,v]),0);if(b!==undefined)m.push([57,0]);m.push([74,0],[75,0],[76,1]);return m};
  const o=[std(2)],a=my&&pack28(my),b=dx&&pack28(dx);if(a)o.push(std(a));if(a&&b)o.push(std(a,b));return o}
/* Anteil der Leistung, der in den 58 Nutzsymbolen auf den Tönen dieser Meldung liegt */
function share(pw,tones){let q=0;for(let s=7;s<72;s++){if(s>35&&s<43)continue;let t=1e-30;for(let u=0;u<8;u++)t+=pw[s*8+u];q+=pw[s*8+tones[s]]/t}return q/58}
const hard=(m,L)=>{const c=[...m,...bitsOf(crc14(m),14)];let n=0;for(let i=0;i<91;i++)n+=(L[i]>0?1:0)!==c[i];GEN.forEach((g,k)=>{let p=0;for(let i=0;i<91;i++)p^=g[i]&c[i];n+=(L[91+k]>0?1:0)!==p});return n};
function decode(input,onHit,opt={}){const{passes=3,budget=6000,my='',dx='',minSync=1.15,deep=true,minFit=.31,apFit=.28}=opt,ap=apSets(my,dx),T=Date.now(),x=new Float64Array(NMAX);for(let i=0;i<Math.min(NMAX,input.length);i++)x[i]=input[i];const out=[],seen=new Set();
  for(let p=0,osdOn=false;p<passes+2;p++){let found=0;const cand=candidates(x,minSync);if(!cand.length)break;let X=null;const spec=()=>{const re=new Float64Array(262144),im=new Float64Array(262144);re.set(x);fft(re,im);X={re,im}};spec();const subs=[];
    for(const c of cand){if(Date.now()-T>budget)break;if(subs.some(s=>Math.abs(s.f-c.f)<3.2&&Math.abs(s.t-c.t)<.06))continue;
      let B=baseband(X,c.f),o=peak(B,Math.round(c.t*200),8,1),bd=0,m=-1;for(let d=-3;d<=3;d+=.5){const q=sync(B,o,d);if(q>m){m=q;bd=d}}
      const f=c.f+bd;B=baseband(X,f);o=peak(B,o,4,1);
      const cr=new Float64Array(632),ci=new Float64Array(632),pw=new Float64Array(632);let ok=0;
      for(let s=0;s<79;s++){let bt=0;for(let t=0;t<8;t++){const[a,b]=corr(B,o+32*s,t,0),i=s*8+t;cr[i]=a;ci[i]=b;pw[i]=a*a+b*b;if(pw[i]>pw[s*8+bt])bt=t}for(const b of BLK)if(s>=b&&s<b+7&&COSTAS[s-b]===bt)ok++}
      if(ok<=6)continue;
      let msg=null,L1=null,viaOsd=false;const zs=[];for(const[ns,no]of[[1,0],[2,0],[3,0],[1,1]]){const L=soft(cr,ci,ns,no);L1=L1||L;msg=ldpc(L);zs.push(L,zsum.slice());if(msg&&hard(msg,L1)>42)msg=null;if(msg)break}
      if(!msg)for(const a of ap){const base=soft(cr,ci,2,0);let mx=0;for(const v of base)mx=Math.max(mx,Math.abs(v));const L=base.slice();for(const[i,v]of a)L[i]=(v?1.01:-1.01)*mx;msg=ldpc(L);if(msg&&(hard(msg,L1)>36||!unpack77(msg)))msg=null;if(msg)break}
      /* Zweite Stufe, erst wenn normal nichts mehr gefunden wird. Ihr Ergebnis gilt nur, wenn genug Leistung auf den vermuteten Tönen liegt
         (Rauschen: 35000 Versuche alle unter 0,32, mit angenommenem CQ oder Rufzeichen unter 0,27; echte Signale meist über 0,33). */
      if(!msg&&osdOn&&ok>=8){let best=0;const tried=new Set(),test=(L,min)=>{const m=osd(L),k=m.join('');if(tried.has(k)||crc14(m)!==num(m,77,14))return;tried.add(k);const q=share(pw,tones91(m)),b=m.slice(0,77);if(q>min&&q>best&&unpack77(b)){best=q;msg=b;viaOsd=true}};
        for(const L of zs)test(L,minFit);const base=soft(cr,ci,2,0);let mx=0;for(const v of base)mx=Math.max(mx,Math.abs(v));for(const a of ap){const L=base.slice();for(const[i,v]of a)L[i]=(v?4:-4)*mx;test(L,apFit)}}
      if(!msg)continue;const u=unpack77(msg);if(!u)continue;const tones=tonesOf([...msg]);subs.push({f:c.f,t:c.t,tones,f0:Math.round(f/DF)*DF,t0:o/200});found++;
      if(seen.has(u.text))continue;seen.add(u.text);let sg=0,nz=0;for(let s=0;s<79;s++){sg+=pw[s*8+tones[s]];nz+=pw[s*8+(tones[s]+4)%8]}
      nz=Math.min(nz,79*noiseAt(X,f,NMAX));const snr=Math.max(-30,Math.round(10*Math.log10(Math.max(1e-3,sg/(nz+1e-30)-1))-26)),r={...u,snr:Math.min(49,snr),dt:+(o/200-.5).toFixed(1),f:Math.round(f),pass:p,osd:viaOsd};out.push(r);onHit&&onHit(r)}
    if(Date.now()-T>budget||osdOn&&!found)break;if(!found||p>=passes-1){if(!deep)break;osdOn=true}for(const s of subs)subtract(x,s.tones,s.f0,s.t0)}
  return out}
return{FS,NMAX,encode,wave,decode,pack77,unpack77,learn,GEN,fmtR,standard:c=>pack28(c.replace(/\/[RP]$/,''))>=NTOK+M22}}
