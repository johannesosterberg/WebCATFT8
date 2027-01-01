/* ================= FT8 ================= */
const C=FT8Core(),SLOT=15000;
const DIAL=[['160 m',1840],['80 m',3573],['60 m',5357],['40 m',7074],['30 m',10136],['20 m',14074],['17 m',18100],['15 m',21074],['12 m',24915],['10 m',28074],['6 m',50313],['4 m',70154],['2 m',144174],['70 cm',432174]];
const me=store('ft8me')||{call:'',grid:''};let qsos=store('ft8log')||[];
const ft={on:false,cq:false,dx:'',dxGrid:'',next:null,par:0,tries:0,rs:'',rr:'',txf:1500,sent:-1,t0:0,logged:false,final:0,info:''};
const strip=c=>(c||'').replace(/[<>]/g,''),dialHz=()=>link&&freq(0)?freq(0):$('ftBand').value*1000;
const myOk=()=>C.standard(me.call)&&/^[A-R]{2}\d\d$/.test(me.grid);
const utc=(t,s)=>new Date(t).toISOString().slice(11,s?19:16);

/* --- Land aus dem Rufzeichen: ITU-Präfixe, längster Treffer gewinnt. "DA-DR" ist ein Bereich im letzten Zeichen,
   "?H6" steht für die US-Anfänge A, K, N, W, bei "?P" ohne A, denn AP ist Pakistan. --- */
const LAND=(()=>{const m=new Map(),T=`DE DA-DR Y2-Y9|AT OE|CH HB HE|LI HB0 HB3Y HE0|FR F TK TM TH TO-TQ TV HW-HY|MC 3A|IT I|SM T7|VA HV|ES EA-EH AM-AO|PT CT CR CS CU CQ|AD C3|BE ON-OT|NL PA-PI|LU LX|DK OZ OU OV 5P 5Q|FO OW OY|GL OX XP|NO LA-LN JW JX 3Y|SE SA-SM 7S 8S|FI OF-OJ|AX OH0 OF0 OG0 OI0|IS TF|GB G M 2 ZC4 VP-VQ ZN ZO|IM GD GT MD MT 2D|JE GJ GH MJ MH 2J|GG GU GP MU MP 2U|IE EI EJ|PL SN-SR HF 3Z|CZ OK OL|SK OM|HU HA HG|SI S5|HR 9A|BA E7|RS YT YU|ME 4O|MK Z3|XK Z6|AL ZA|GR SV-SZ J4|BG LZ|RO YO-YR|MD ER|UA UR-UZ U5 EM-EO|BY EU-EW|LT LY|LV YL|EE ES|RU R U|TR TA-TC YM|CY 5B C4 H2 P3|MT 9H|GI ZB ZG|GE 4L|AM EK|AZ 4J 4K|KZ UN-UQ|UZ UJ-UM|TM EZ|TJ EY|KG EX|MN JT-JV|
US K N W AA-AL|PR ?P3 ?P4|VI ?P2|GU ?H2|MP ?H0|AS ?H8|CA VA-VG VO VX VY CF-CK CY CZ XJ-XO|MX XA-XI 4A-4C 6D-6J|BM VP9|CU CL CM CO T4|DO HI|HT HH 4V|JM 6Y|BS C6|BB 8P|TT 9Y 9Z|KY ZF|TC VP5 VQ5|VG VP2V|AI VP2E|MS VP2M|AG V2|KN V4|DM J7|LC J6|VC J8|GD J3|GP FG|MQ FM|BL FJ|MF FS|PM FP|AW P4|CW PJ2|BQ PJ4 PJ5 PJ6|SX PJ7 PJ8 PJ0|BZ V3|GT TG TD|SV YS HU|HN HQ HR|NI YN HT H6 H7|CR TI TE|PA HO HP H3 H8 H9 3E 3F|
CO HJ HK 5J 5K|VE YV-YY 4M|GY 8R|SR PZ|GF FY|BR PP-PY ZV-ZZ|EC HC HD|PE OA-OC 4T|BO CP|PY ZP|UY CV-CX|AR LO-LW AY AZ L1-L9|CL CA-CE XQ XR 3G|FK VP8|
JP JA-JS 7J-7N 8J-8N|KR HL DS DT D7-D9 6K-6N|KP HM P5-P9|CN B 3H-3U XS|TW BM-BQ BU-BX|HK VR|MO XX9|PH DU-DZ 4D-4I|VN XV 3W|TH HS E2|LA XW|KH XU|MM XY XZ|MY 9M 9W|SG 9V S6|BN V8|ID YB-YH 7A-7I 8A-8I PK-PO|TL 4W|IN AT-AW VT-VW 8T-8Y|LK 4P-4S|BD S2 S3|NP 9N|BT A5|MV 8Q|PK AP-AS 6P-6S|AF YA T6|IR EP EQ 9B-9D|IQ YI HN|SY YK 6C|LB OD|IL 4X 4Z|PS E4|JO JY|SA HZ 7Z 8Z|KW 9K|BH A9|QA A7|AE A6|OM A4|YE 7O|
AU VH-VN VZ AX|NZ ZK-ZM|CK E5|NU E6|TK ZK3|FJ 3D2|PG P2|SB H4|VU YJ|NC FK|PF FO|WF FW TW|WS 5W|TO A3|TV T2|KI T3|NR C2|FM V6|MH V7|PW T8|PN VP6|
MA CN 5C-5G|DZ 7R 7T-7Y|TN 3V TS|LY 5A|EG SU SS 6A 6B|SD ST 6T 6U|SS Z8|EH S0|MR 5T|ML TZ|NE 5U|TD TT|SN 6V 6W|GM C5|GW J5|GN 3X|SL 9L|LR EL A8 5L 5M 6Z D5|CI TU|BF XT|GH 9G|TG 5V|BJ TY|NG 5N 5O|CM TJ|CF TL|GQ 3C|GA TR|CG TN|CD 9O-9T|AO D2 D3|CV D4|ST S9|ET ET 9E 9F|ER E3|DJ J2|SO T5 6O|KE 5Y 5Z|UG 5X|TZ 5H 5I|RW 9X|BI 9U|MZ C8 C9|ZM 9I 9J|ZW Z2|MW 7Q|NA V5|BW A2 8O|ZA ZR-ZU S4 S8 H5 V9|LS 7P|SZ 3DA|MG 5R 5S 6X|MU 3B|RE FR|YT FH|KM D6|SC S7|SH ZD|TF FT|UN 4U`;
  for(const e of T.replace(/\n/g,'').split('|')){const[c,...ps]=e.split(' ');for(const p of ps){const[a,b]=p.split('-');if(b)for(let i=a.charCodeAt(a.length-1);i<=b.charCodeAt(b.length-1);i++)m.set(a.slice(0,-1)+String.fromCharCode(i),c);else if(p[0]==='?')for(const x of p[1]==='P'?'KNW':'AKNW')m.set(x+p.slice(1),c);else m.set(p,c)}}return m})();
function land(call){let c=strip(call);if(!/^[A-Z0-9/]{3,}$/.test(c)||!/\d/.test(c))return'';
  if(c.includes('/')){const p=c.split('/').filter(x=>x&&!/^(\d|P|M|MM|AM|A|R|QRP|QRPP|LH|LGT)$/.test(x));if(/\/(MM|AM)$/.test(c))return'';c=p.sort((a,b)=>a.length-b.length)[0]||''}
  for(let n=Math.min(4,c.length);n;n--){const x=LAND.get(c.slice(0,n));if(x)return x}return''}
/* Windows zeichnet Flaggen nur als Buchstaben, dort genügt das Kürzel. */
const noFlag=/Windows/.test(navigator.userAgent),landName=(()=>{try{const d={de:new Intl.DisplayNames(['de'],{type:'region'}),en:new Intl.DisplayNames(['en'],{type:'region'})};return c=>d[L10N.lang].of(c)}catch{return c=>c}})();
const landTxt=call=>{const c=land(call);return c?(noFlag?'':String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ')+c:''};

/* --- Aufnahme: Ringpuffer mit Zeitbezug --- */
const RING=256000,ring=new Float32Array(RING);let total=0,base=null,late=0;
function capture(a){for(let i=0;i<a.length;i++)ring[(total+i)%RING]=a[i];total+=a.length;const b=clk()-total/12.8;
  if(base===null||b<base){base=b;late=0}else{if(b-base>300)late++;else late=0;if(late>15){base=b;late=0}else base+=.01}}
function slice(t0){const o=new Float32Array(192000),s=Math.round((t0-base)*12.8);for(let i=0;i<192000;i++){const k=s+i;if(k>=0&&k<total&&k>=total-RING)o[i]=ring[k%RING]}return o}
async function tap(ctx,node,mute){total=0;base=null;
  try{const u=URL.createObjectURL(new Blob(["registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}return true}})"],{type:'text/javascript'}));
    await ctx.audioWorklet.addModule(u);const n=new AudioWorkletNode(ctx,'tap',{channelCount:1,channelCountMode:'explicit'});n.port.onmessage=e=>capture(e.data);node.connect(n).connect(mute)}
  catch{const n=ctx.createScriptProcessor(1024,1,1);n.onaudioprocess=e=>capture(e.inputBuffer.getChannelData(0));node.connect(n).connect(mute);ctx.keep=n}}

/* --- Dekodieren --- Je Durchgang zwei Läufe (kurz vor Schluss und mit dem vollständigen Ton), jeder in einem eigenen Worker, damit keiner auf den anderen wartet. */
const decs=[1,2].map(()=>blobWorker(FT8Core+';const C=FT8Core();onmessage=e=>{const{x,slot,opt,run}=e.data,t=Date.now();C.decode(x,hit=>postMessage({hit,slot}),opt);postMessage({done:Date.now()-t,slot,run})}'));
let bandNow='',bandSlot=0;
/* Neues Band: Sendefreigabe zurücknehmen, sie muss bewusst neu gesetzt werden. Die SWR-Messung wechselt selbst und stellt zurück. */
function bandDisarm(){if(sw.on||!$('arm').checked)return;disarm();$('armF').checked=$('armS').checked=false;const t='Band gewechselt. Setze „Senden freigeben“ neu, wenn du hier senden willst.';say(t);swSay(t);draw()}
/* Bandwechsel in der App oder am Gerät: Liste leeren, denn die alten Stationen sind hier nicht erreichbar. */
function checkBand(slot,p){if(link&&!freq(0))return;const hz=dialHz(),b=bandOf(hz).replace(/(\d)(c?m)$/,'$1 $2')||(hz/1e6).toFixed(1).replace('.',',')+' MHz';if(b===bandNow)return;
  const first=!bandNow;bandNow=b;$('ftRowsBand').textContent='('+b+')';const o=DIAL.find(x=>x[0]===b);if(o)$('ftBand').value=o[1];loadLvl();if(first)return;
  bandSlot=p<700?slot:slot+1;heard.clear();for(const t of [...$('ftRows').tBodies])t.remove();$('ftStat').textContent='Band gewechselt, Meldungen ab dem nächsten Durchgang';if(ft.on)stopFt('Band gewechselt, Senden gestoppt.');bandDisarm();zeigBaender(true);zeigBetrieb()}
let runs={},heard=new Map(),dts=[];
function startRun(slot,run){const x=slice(slot*SLOT);decs[run-1].postMessage({x,slot,run,opt:{my:me.call,dx:ft.dx}},[x.buffer])}
for(const w of decs)w.onmessage=e=>{const m=e.data;if(!wf||m.slot<bandSlot)return; // Durchgänge vom vorigen Band verwerfen

  if(m.hit){const s=heard.get(m.slot)||heard.set(m.slot,new Map()).get(m.slot);if(s.has(m.hit.text))return;s.set(m.hit.text,m.hit);if(heard.size>40)heard.delete(heard.keys().next().value);addRow(m.hit,m.slot);merkBand(strip(m.hit.de),gridOf(m.hit),m.slot*SLOT,m.hit.snr);callBeep(m.hit,m.slot);onHit(m.hit,m.slot);return}
  const n=(heard.get(m.slot)||new Map()).size;$('ftStat').textContent=`${n} Meldungen, dekodiert in ${(m.done/1000).toFixed(1).replace('.',',')} s`;
  zeigBetrieb();
  if(m.run===2){dts=[...(heard.get(m.slot)||new Map()).values()].map(d=>d.dt).sort((a,b)=>a-b);const md=dts[dts.length>>1];clkWarn(dts.length>=4&&Math.abs(md)>.7?md:null)}};
/* Entfernung zwischen den Mitten zweier Felder, deshalb nur ungefähr. Das Feld wird gemerkt: Im QSO sendet eine Station später nur noch Rapporte. */
const ctr=g=>/^[A-R]{2}\d\d$/.test(g||'')?[(g.charCodeAt(1)-65)*10-90+ +g[3]+.5,(g.charCodeAt(0)-65)*20-180+g[2]*2+1]:null;
/*@@gemeinsam/feldkarte.js@@*/
const kmTxt=(g,my=me.grid)=>{const a=ctr(my),b=ctr(g);if(!a||!b)return'';const r=Math.PI/180,h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2,d=12742*Math.asin(Math.min(1,Math.sqrt(h))),s=d<1000?10:100;return d<100?'< 100':String(Math.round(d/s)*s)};
const grids=new Map(),gridIn=x=>x==='RR73'?'':/^(?:R )?([A-R]{2}\d\d)$/.exec(x||'')?.[1]||'';
function gridOf(d){const c=strip(d.de),g=gridIn(d.x);if(!c||c==='...')return'';if(g){grids.delete(c);grids.set(c,g);if(grids.size>3000)grids.delete(grids.keys().next().value)}return g||grids.get(c)||''}
const drawKm=()=>{for(const e of $('ftRows').querySelectorAll('td[data-g]'))e.textContent=kmTxt(e.dataset.g);zeigBaender();netzFeld();drawFt()};
function addRow(d,slot){let g=$('ftRows').querySelector(`[data-slot="${slot}"]`);
  if(!g){g=mk('tbody');g.dataset.slot=slot;g.append(mk('tr',{className:'slot'},mk('td',{colSpan:4,textContent:utc(slot*SLOT,1)+' UTC'+(bandNow?'  ·  '+bandNow:'')})));$('ftRows').tHead.after(g);while($('ftRows').tBodies.length>40)$('ftRows').lastChild.remove()}
  const mine=me.call&&strip(d.to)===me.call,cq=d.to.startsWith('CQ'),zl=cq?'':land(d.to),b=mk('button',{textContent:d.text,onclick:()=>answer(d,slot)}),g0=gridOf(d),km=mk('td',{className:'km',textContent:kmTxt(g0),title:g0});if(g0)km.dataset.g=g0;
  if(!d.de||d.de[0]==='<'||strip(d.de)===me.call)b.disabled=true;
  const tr=mk('tr',{className:(cq?'cq ':'')+(mine?'mine ':'')+(qsos.some(q=>q.call===strip(d.de))?'worked':'')},mk('td',{textContent:d.snr}),mk('td',{textContent:d.dt.toFixed(1)}),mk('td',{textContent:d.f}),mk('td',{className:'land',textContent:landTxt(d.de),title:land(d.de)?landName(land(d.de)):''}),mk('td',{className:'land ziel',textContent:zl?'→ '+landTxt(d.to):'',title:zl?strip(d.to)+', '+landName(zl):''}),mk('td',{},feldLink(g0)),km,mk('td',{},b));g.append(tr)}

/* --- QSO-Automatik --- */
const say=t=>{ft.info=RN(t);drawFt()};
function setNext(x,final=0){const t=`${ft.dx} ${me.call} ${x}`;if(!C.pack77(t))return stopFt('Diese Meldung lässt sich nicht kodieren.');if(ft.next!==t)ft.tries=0;ft.next=t;ft.final=final;drawFt()}
function begin2(){if(sw.on){say('Die SWR-Messung läuft noch.');return false}
  if(!myOk()){say('Trage zuerst dein Rufzeichen und dein Feld (z. B. JO62) ein.');$('myCall').focus();return false}
  if(!wf){say('Starte zuerst den Empfang.');return false}if(!link){say('Zum Senden muss das Funkgerät verbunden sein.');return false}
  if(!$('arm').checked){say('Setze zuerst das Häkchen bei „Senden freigeben“.');return false}
  if(!$('ftOut').value){say('Wähle unter „Senden an“ den USB-Ausgang des FTX-1.');return false}return true}
function answer(d,slot){if(!begin2())return;const dx=strip(d.de);if(!C.standard(dx)){say('Sonderrufzeichen wie '+dx+' kann das Programm lesen, aber noch nicht anrufen.');return}
  if(keyed==='ft8')release();Object.assign(ft,{on:true,cq:false,dx,dxGrid:grids.get(dx)||'',par:(slot+1)%2,tries:0,rs:'',rr:'',t0:clk(),logged:false,next:null,wait:0,info:''});
  if(/^[A-R]{2}\d\d$/.test(d.x)&&d.x!=='RR73')ft.dxGrid=d.x;ft.seen=null;
  if(strip(d.to)===me.call)advance(d,slot);else setNext(me.grid)}
const maxTry=()=>ft.cq&&!ft.dx?+$('cqMax').value:6; // Rufe ohne Antwort, dann ist Schluss
/* par: beim automatischen Weiterrufen dieselben Durchgänge behalten, die Hörpause bleibt so an ihrem Platz. */
function callCQ(par){if(!begin2())return false;const s=Math.floor(clk()/SLOT),p=clk()%SLOT;Object.assign(ft,{on:true,cq:true,dx:'',dxGrid:'',next:`CQ ${me.call} ${me.grid}`,par:par??(p<1500?s:s+1)%2,tries:0,rs:'',rr:'',logged:false,final:0,wait:0,info:''});drawFt();return true}
/* Ende eines QSOs. Kam es durch eigenes CQ zustande, ruft die App auf Wunsch weiter, höchstens 60 Minuten nach dem Klick auf „CQ rufen“. */
let cqT0=0,lastQ={};
function qsoEnd(t,stop=t){const go=ft.cq&&ft.dx&&$('cqAgain').checked,par=ft.par;stopFt(stop);if(!go)return;if(clk()-cqT0>36e5)return say(t+' Nach 60 Minuten endet das automatische Rufen.');if(callCQ(par))say(t+' Rufe wieder CQ.')}
function advance(d,slot){const x=d.x;ft.par=(slot+1)%2;ft.wait=0;
  if(x==='73'){logQso();return qsoEnd('QSO mit '+ft.dx+' beendet.')}
  if(x==='RR73'||x==='RRR'){logQso();return setNext('73',2)}
  if(/^R[+-]\d\d$/.test(x)){ft.rr=x.slice(1);if(!ft.rs)ft.rs=C.fmtR(d.snr);return setNext('RR73',1)}
  if(!ft.rs)ft.rs=C.fmtR(d.snr);
  if(/^[+-]\d\d$/.test(x)){ft.rr=x;return setNext('R'+ft.rs)}
  if(/^[A-R]{2}\d\d$/.test(x))ft.dxGrid=x;setNext(ft.rs)}
function onHit(d,slot){if(!ft.on||!d.de)return;const de=strip(d.de),to=strip(d.to);
  if(to===me.call){if(ft.cq&&!ft.dx){if(!C.standard(de)||/73$|^RRR$/.test(d.x))return;Object.assign(ft,{dx:de,dxGrid:grids.get(de)||'',t0:clk(),rs:'',rr:'',logged:de===lastQ.call&&clk()-lastQ.t<3e5&&/^R[+-]/.test(d.x)})}
    if(de===ft.dx)advance(d,slot)}
  else if(de===ft.dx&&!to.startsWith('CQ')&&to&&!ft.logged&&!ft.rr&&to!=='...')qsoEnd(ft.dx+' arbeitet gerade mit '+to+'.')}
function stopFt(t){if(keyed==='ft8')release();ft.on=false;ft.next=null;ft.wait=0;say(t||'Gestoppt.')}
function logQso(){if(ft.logged||!ft.dx)return;ft.logged=true;lastQ={call:ft.dx,t:clk()};qsos.unshift({call:ft.dx,grid:ft.dxGrid,rs:ft.rs,rr:ft.rr,f:dialHz()+ft.txf,t0:ft.t0,t1:clk(),my:me.call,mg:me.grid});store('ft8log',qsos);drawLog()}

/* --- Senden --- */
let outCtx=null;
async function openOut(){if(!outCtx)outCtx=new AudioContext({sampleRate:48000});const id=$('ftOut').value==='default'?'':$('ftOut').value;if(outCtx.sinkId!==undefined&&outCtx.sinkId!==id)await outCtx.setSinkId(id);else if(outCtx.sinkId===undefined)throw new Error('Dieser Browser kann den Ausgang nicht wählen.');await outCtx.resume()}
async function transmit(slot){ft.sent=slot;const text=ft.next,final=ft.final,e=C.encode(text);if(!e)return stopFt('Meldung nicht kodierbar.');
  const myLink=link;
  try{await openOut()}
  catch(x){return stopFt('Der Sendeton lässt sich nicht ausgeben: '+x.message)}
  const bad=await rigCheck();if(!ft.on||ft.next!==text)return;if(bad)return stopFt(bad);
  if(!ft.on||ft.next!==text||!$('arm').checked||link!==myLink||keyed)return;
  const w=C.wave(e.tones,ft.txf,48000),buf=outCtx.createBuffer(1,w.length,48000);buf.copyToChannel(w,0);const src=outCtx.createBufferSource(),g=outCtx.createGain();src.buffer=buf;g.gain.value=$('ftLvl').value/100;src.connect(g).connect(outCtx.destination);
  for(const k of['RM4','RM5','RM6','RI'])delete st[k];keyed='ft8';txSrc=src;txGain=g;send('TX1;');pttTimer=setTimeout(()=>stopFt('Senden nach Zeitlimit beendet.'),14600);
  const p=clk()-slot*SLOT,start=Math.max(500,p+120);src.start(outCtx.currentTime+(start-p)/1000,(start-500)/1000);al.t=clk()+(start-p)+900;
  src.onended=()=>{if(txSrc!==src)return;txSrc=null;release();ft.tries++;
    if(final===2)return qsoEnd('QSO mit '+ft.dx+' beendet.');
    if(final===1){logQso();ft.next=null;ft.wait=slot+(ft.cq&&$('cqAgain').checked?2:3);return say('RR73 gesendet, warte auf 73.')}
    if(ft.tries>=maxTry())ft.dx?qsoEnd(ft.dx+' antwortet nicht.',ft.dx+' antwortet nicht, Senden gestoppt.'):stopFt(ft.tries>1?`Nach ${ft.tries} CQ-Rufen ohne Antwort gestoppt.`:'Keine Antwort auf deinen CQ-Ruf.');drawFt()};
  addTx(text,slot);drawFt()}
let txGain=null;
function addTx(t,slot){const b=$('ftSent');b.prepend(mk('div',{textContent:utc(slot*SLOT,1)+'  '+t}));while(b.children.length>12)b.lastChild.remove()}

/* --- Prüfung vor dem Senden --- Frequenz, DATA-U, Senden auf MAIN und Split frisch vom Gerät lesen, bei Abweichung stellen und nachlesen.
   Läuft kurz vor dem Durchgang, damit der Sendebeginn nicht wartet. Rückgabe: '' oder der Grund, nicht zu senden. */
const ask=q=>new Promise(res=>{const t=setTimeout(()=>res('timeout'),2500);sets.set('ask'+q,{set:'',read:q,cb:r=>{clearTimeout(t);res(r)}})});
const wantHz=()=>$('ftBand').value*1000,rigGood=()=>freq(0)===wantHz()&&mode(0)==='C'&&st.FT!=='1'&&st.ST!=='1';
const rig={t:0,L:null,p:null};
function rigCheck(){if(rig.L===link&&clk()-rig.t<2500&&rigGood())return Promise.resolve('');return rig.p??=rigFix().finally(()=>{rig.p=null})}
async function rigFix(){const L=link,w=wantHz(),read=async()=>{for(const k of['FA','MD0','FT','ST'])delete hold[k];const r=await Promise.all(['FA;','MD0;','FT;','ST;'].map(ask));return link===L&&r.every(x=>x==='ok')};
  if(!L)return 'Das Funkgerät ist nicht verbunden.';if(!await read())return 'Das FTX-1 antwortet nicht, deshalb wird nicht gesendet.';
  const b=bandOf(freq(0));if(b&&b!==bandOf(w))return 'Das FTX-1 steht auf einem anderen Band, deshalb wird nicht gesendet.';
  if(!rigGood()){const was=fmt(freq(0))+' '+(MODES[mode(0)]||'');await keepSnap();if(link!==L||wantHz()!==w)return 'Band gewechselt, Senden gestoppt.';
    if(st.FT==='1')put('FT','FT0;','FT;','0');if(st.ST==='1')put('ST','ST0;','ST;','0');if(freq(0)!==w)setFreq(0,w);if(mode(0)!=='C')put('MD0','MD0C;','MD0;','C');
    if(!await read()||!rigGood())return 'Das FTX-1 lässt sich nicht auf '+fmt(w)+' DATA-U stellen, deshalb wird nicht gesendet.';note('Das FTX-1 stand auf '+was+' und wurde vor dem Senden auf '+fmt(w)+' DATA-U gestellt.')}
  rig.t=clk();rig.L=L;return ''}

/* --- Rufton: wenn mich eine andere Station als die laufende Gegenstation ruft, höchstens einmal je Durchgang --- */
let beepCtx=null,beepSlot=-1;
function callBeep(d,slot){if(!me.call||strip(d.to)!==me.call||beepSlot===slot||ft.on&&strip(d.de)===ft.dx||/73$|^RRR$/.test(d.x||''))return;beepSlot=slot;beep()}
function beep(){if(!$('ftBeep').checked||keyed)return;beepCtx??=new AudioContext();beepCtx.resume();const o=beepCtx.createOscillator(),g=beepCtx.createGain(),t=beepCtx.currentTime;o.frequency.value=880;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(beepCtx.destination);o.start(t);o.stop(t+.35)}
/* --- Wach halten: solange empfangen wird und die Seite sichtbar ist. Lehnt der Browser ab, neuer Versuch nach 30 s. --- */
let wake=null,wakeT=0;
async function keepAwake(){const want=!!wf&&$('wakeOn').checked&&!document.hidden;if(!navigator.wakeLock||want===!!wake||performance.now()<wakeT)return;wakeT=performance.now()+30000;
  try{if(want){const w=await navigator.wakeLock.request('screen');w.onrelease=()=>{if(wake===w)wake=null};wake=w}else{const w=wake;wake=null;await w.release()}wakeT=0}catch{}}

/* --- Takt: aus einem Worker, damit er auch im Hintergrund-Tab läuft --- */
function tick(){const now=clk(),slot=Math.floor(now/SLOT),p=now%SLOT;keepAwake();
  $('ftUtc').textContent=utc(now,1);$('ftProg').style.width=p/150+'%';$('ftProg').className=keyed==='ft8'?'tx':'';
  checkBand(slot,p);
  if(keyed==='ft8'&&txSrc){if(st.RI==='1'){stopFt('Senden gestoppt: Das FTX-1 meldet zu hohes SWR.');note('Das FTX-1 meldet zu hohes SWR. Prüfe Antenne, Kabel und Tuner, bevor du wieder sendest.');return}autoLevel(now)}
  if(wf){if(runs.slot!==slot)runs={slot,n:0,skip:ft.sent===slot||(wf.since>slot*SLOT+3000)};if(ft.sent===slot)runs.skip=true;if(slot<bandSlot)runs.skip=true;
    if(!runs.skip){if(runs.n===0&&p>=13400){runs.n=1;startRun(slot,1)}else if(runs.n===1&&p>=14700){runs.n=2;startRun(slot,2)}}}
  if(wf)zones();
  if(ft.on&&!wf)return stopFt('Empfang beendet.');
  if(ft.on&&!$('arm').checked)return stopFt('Senden ist nicht mehr freigegeben.');
  if(ft.wait&&slot>=ft.wait)return qsoEnd('QSO mit '+ft.dx+' beendet.');
  if(ft.on&&!keyed&&SLOT-p<1000&&(slot+1)%2===ft.par&&link)rigCheck();
  if(ft.on&&ft.next&&slot%2===ft.par&&ft.sent!==slot&&p<2500&&!keyed)transmit(slot)}
blobWorker('setInterval(()=>postMessage(0),50)').onmessage=tick;

/* --- Zeitabgleich --- */
function zeitNeu(d){bandSlot+=Math.round(d/SLOT);cqT0+=d;if(lastQ.t)lastQ.t+=d;rig.t+=d;dts=[];clkWarn(null)}
/*@@gemeinsam/zeitabgleich.js@@*/


/* --- Anzeige --- */
/* Übliche Nachbar-Betriebsarten (kHz): FT4 belegt etwa 200 bis 3000 Hz, JS8 etwa 500 bis 2500 Hz darüber */
const OTHER=[['FT4',200,3000,[3575,7047.5,10140,14080,18104,21140,24919,28180,50318,144170]],['JS8',500,2500,[1842,3578,7078,10130,14078,18104,21078,24922,28078,50318,144178]]];
/* Unter dem Wasserfall: üblicher FT8-Bereich und je Station der letzten 30 s ihr Platz (50 Hz). Wandert mit, wenn am Gerät gedreht wird. */
function zones(){zeigRufe();const d=link?freq(0):wantHz(),s=link?sense():1,now=Math.floor(clk()/SLOT),R=[...heard].filter(([k])=>now-k<=2),g=[d,s,ft.dx,...R.map(([k,m])=>k+':'+m.size)].join();if(g===zones.g)return;zones.g=g;
  const o=DIAL.find(([,k])=>Math.abs(k*1000-d)<4000),U=[],Z=[];
  const seg=(a,b,cls,t,tip,min=60)=>{let x=(a-d)*s,y=(b-d)*s;if(x>y)[x,y]=[y,x];x=Math.max(0,x);y=Math.min(WF_MAX,y);if(y-x<min)return;const e=mk('span',{className:cls,textContent:t,title:tip});e.style.left=(s<0?1-y/WF_MAX:x/WF_MAX)*100+'%';e.style.width=(y-x)/WF_MAX*100+'%';U.push(e)};
  const line=f=>{const t=(f-d)*s;if(t<0||t>WF_MAX)return;const e=mk('span');e.style.left=(s<0?1-t/WF_MAX:t/WF_MAX)*100+'%';Z.push(e)};
  if(s&&d&&o){const j=o[1]*1000;seg(j+200,j+3000,'js','FT8','Üblicher FT8-Bereich, 200 bis 3000 Hz');line(j+200);line(j+3000);
    for(const[n,a,b,L]of OTHER)for(const k of L)seg(k*1000+a,k*1000+b,'ot',n,'Hier senden auch '+n+'-Stationen, diese App kann sie nicht lesen')}
  if(s&&d)for(const[,m]of R)for(const h of m.values())seg(d+h.f*s,d+(h.f+50)*s,'st'+(me.call&&strip(h.to)===me.call?' me':h.to.startsWith('CQ')?' cq':''),'',h.text+'  ('+h.f+' Hz)',5);
  $('wfUse').replaceChildren(...U);$('wfZone').replaceChildren(...Z)}
function drawFt(){const tx=keyed==='ft8';feldZeile($('ftDx'),ft.dx||(ft.cq&&ft.on?'CQ-Ruf läuft':'Keine Gegenstation'),ft.dx?ft.dxGrid:'',ft.dx?[landTxt(ft.dx),kmTxt(ft.dxGrid)&&'≈ '+kmTxt(ft.dxGrid)+' km'].filter(Boolean).join('  '):'');
  $('ftNext').textContent=ft.next?(tx?'Sendet: ':'Als Nächstes: ')+ft.next+(ft.tries||ft.cq&&!ft.dx?`  (Versuch ${Math.min(ft.tries+1,maxTry())} von ${maxTry()})`:''):'';$('ftInfo').textContent=ft.info;
  $('ftNext').classList.toggle('live',tx);$('ftStop').disabled=!ft.on;$('ftCq').classList.toggle('on',ft.on&&ft.cq);$('ftTxf').value!==''+ft.txf&&document.activeElement!==$('ftTxf')&&($('ftTxf').value=ft.txf);
  $('ftRig').textContent=link&&freq(0)?`${rigName}: ${fmt(freq(0))} ${MODES[mode(0)]||''}`+(rigGood()?'':`, sendet auf ${fmt(wantHz())} DATA-U`):'';
  $('armF').checked=$('arm').checked;$('armF').disabled=!link;const x=$('wfTx');x.style.left=(sense()<0?1-ft.txf/WF_MAX:ft.txf/WF_MAX)*100+'%';x.style.width=50/WF_MAX*100+'%'}
function drawLog(){$('ftLog').replaceChildren(...qsos.slice(0,50).map(q=>mk('div',{},`${new Date(q.t1).toISOString().slice(0,10)} ${utc(q.t1)}  ${landTxt(q.call)} ${q.call} `,feldLink(q.grid),`  ${q.rs}/${q.rr}${kmTxt(q.grid,q.mg)&&'  ≈ '+kmTxt(q.grid,q.mg)+' km'}`)));$('ftAdif').disabled=!qsos.length;$('ftCount').textContent=qsos.length}
const bandOf=f=>{const m=f/1e6;return[[1.8,2,'160m'],[3.5,4,'80m'],[5,5.5,'60m'],[7,7.3,'40m'],[10,10.2,'30m'],[14,14.4,'20m'],[18,18.2,'17m'],[21,21.5,'15m'],[24.8,25,'12m'],[28,29.7,'10m'],[50,54,'6m'],[70,71,'4m'],[144,148,'2m'],[420,450,'70cm']].find(b=>m>=b[0]&&m<=b[1])?.[2]||''};
$('ftAdif').onclick=()=>{const f=(k,v)=>v?`<${k}:${String(v).length}>${v} `:'',D=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,''),Z=t=>new Date(t).toISOString().slice(11,19).replace(/:/g,'');
  const s='FT8 im Browser\n<EOH>\n'+qsos.map(q=>f('CALL',q.call)+f('GRIDSQUARE',q.grid)+f('MODE','FT8')+f('RST_SENT',q.rs)+f('RST_RCVD',q.rr)+f('QSO_DATE',D(q.t0))+f('TIME_ON',Z(q.t0))+f('QSO_DATE_OFF',D(q.t1))+f('TIME_OFF',Z(q.t1))+f('BAND',bandOf(q.f))+f('FREQ',(q.f/1e6).toFixed(6))+f('STATION_CALLSIGN',q.my)+f('MY_GRIDSQUARE',q.mg)+'<EOR>').join('\n')+'\n';
  const a=mk('a',{href:URL.createObjectURL(new Blob([s])),download:'ft8-log.adi'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
/* ADIF laden: QSOs aus einer anderen Fassung dieser App oder einem anderen Logprogramm übernehmen. Nur FT8, und jedes QSO nur einmal: gleiches Rufzeichen, gleiches Band, Beginn höchstens zwei Minuten auseinander. */
function adifLesen(t){const L=[];if(/<eoh>/i.test(t))t=t.replace(/^[\s\S]*?<eoh>/i,'');
  for(const r of t.split(/<eor>/i)){const q={},re=/<([a-z_]+):(\d+)(?::[a-z])?>/gi;for(let m;m=re.exec(r);){q[m[1].toUpperCase()]=r.substr(re.lastIndex,+m[2]).trim();re.lastIndex+=+m[2]}if(q.CALL)L.push(q)}return L}
const adifZeit=(d,z)=>/^\d{8}$/.test(d||'')&&/^\d{4}(\d\d)?$/.test(z||'')?Date.UTC(+d.slice(0,4),d.slice(4,6)-1,+d.slice(6),+z.slice(0,2),+z.slice(2,4),+z.slice(4)||0):NaN;
function adifLaden(t){let neu=0,da=0,weg=0;const sauber=(s,re)=>(s=String(s||'').toUpperCase(),re.test(s)?s:'');
  for(const q of adifLesen(t)){const call=sauber(q.CALL,/^(?=.*\d)(?=.*[A-Z])[A-Z\d/]{3,13}$/),t0=adifZeit(q.QSO_DATE,q.TIME_ON),b=(q.BAND||'').toLowerCase(),f=Math.round(q.FREQ*1e6)||1000*(DIAL.find(([n])=>n.replace(' ','')===b)?.[1]||0),fertig=adifZeit(q.QSO_DATE_OFF||q.QSO_DATE,q.TIME_OFF);
    if(!call||!f||Number.isNaN(t0)||(q.SUBMODE||q.MODE||'').toUpperCase()!=='FT8'){weg++;continue}
    if(qsos.some(x=>x.call===call&&bandOf(x.f)===bandOf(f)&&Math.abs(x.t0-t0)<=12e4)){da++;continue}
    qsos.push({call,grid:sauber((q.GRIDSQUARE||'').slice(0,4),/^[A-R]{2}\d\d$/),rs:sauber(q.RST_SENT,/^[-+\d]{1,4}$/),rr:sauber(q.RST_RCVD,/^[-+\d]{1,4}$/),f,t0,t1:fertig>=t0?fertig:t0,my:sauber(q.STATION_CALLSIGN,/^[A-Z\d/]{3,13}$/),mg:sauber((q.MY_GRIDSQUARE||'').slice(0,4),/^[A-R]{2}\d\d$/)});neu++}
  if(neu){qsos.sort((a,b)=>b.t1-a.t1);store('ft8log',qsos);drawLog();zeigBaender()}
  $('ftLadInfo').textContent=neu+da+weg?[`${neu} QSO übernommen`,da?`${da} schon vorhanden`:'',weg?`${weg} ausgelassen, kein FT8 oder unvollständig`:''].filter(Boolean).join(' · '):'In dieser Datei steht kein QSO im ADIF-Format.'}
$('ftLad').onclick=()=>$('ftDatei').click();$('ftDatei').onchange=async()=>{const d=$('ftDatei').files[0];$('ftDatei').value='';if(d)adifLaden(await d.text())};
$('ftBand').append(...DIAL.map(([n,k])=>mk('option',{value:k,textContent:`${n}  ${(k/1000).toFixed(3).replace('.',',')} MHz`})));$('ftBand').value=store('ft8band')||14074;
async function tuneBand(){store('ft8band',+$('ftBand').value);if(ft.on)stopFt('Band gewechselt, Senden gestoppt.');if(bandOf($('ftBand').value*1000)!==bandOf(dialHz()))bandDisarm();const L=link;if(!L)return;await keepSnap();if(link!==L)return;if(st.FT==='1')put('FT','FT0;','FT;','0');if(st.ST==='1')put('ST','ST0;','ST;','0');setFreq(0,$('ftBand').value*1000);put('MD0','MD0C;','MD0;','C')}
$('ftBand').onchange=tuneBand;
/*@@gemeinsam/einrichten.js@@*/
$('ftHelpGo').onclick()};S.push(()=>{$('rigSel').disabled=!!link||$('connect').disabled});
$('ftHelpGo').onclick=()=>{const h=$('ftHelp').hidden=!$('ftHelp').hidden;$('ftHelpGo').setAttribute('aria-expanded',!h);$('ftHelpGo').classList.toggle('on',!h)};
for(const[id,k]of[['myCall','call'],['myGrid','grid']]){$(id).value=me[k];$(id).oninput=()=>{me[k]=$(id).value.trim().toUpperCase().slice(0,k==='grid'?4:11);store('ft8me',me);if(k==='grid')drawKm();if(ft.on)stopFt('Eigene Daten geändert, Senden gestoppt.')};$(id).onchange=()=>$(id).value=me[k]}
/* Locator aus dem Standort. Gespeichert wird nur das vierstellige Feld, nicht die Koordinaten. */
const locator=(lat,lon)=>{const x=Math.min(359.999,Math.max(0,lon+180)),y=Math.min(179.999,Math.max(0,lat+90)),L=n=>String.fromCharCode(65+n);return L(Math.floor(x/20))+L(Math.floor(y/10))+Math.floor(x%20/2)+Math.floor(y%10)};
$('gridGo').onclick=()=>{const b=$('gridGo'),say=t=>$('gridInfo').textContent=t;if(!navigator.geolocation)return say('Dieser Browser kann den Standort nicht ermitteln.');b.disabled=true;say('Standort wird ermittelt …');
  navigator.geolocation.getCurrentPosition(p=>{b.disabled=false;const g=locator(p.coords.latitude,p.coords.longitude);if(g===me.grid)return say('Dein Feld '+g+' stimmt schon.');$('myGrid').value=g;$('myGrid').oninput();say('Dein Feld ist '+g+'.')},
    e=>{b.disabled=false;say(e.code===1?'Der Standort ist nicht freigegeben. Erlaube ihn in Chrome für diese Seite und in den macOS-Einstellungen unter „Datenschutz & Sicherheit“, „Ortungsdienste“ für Google Chrome.':'Der Standort war nicht zu ermitteln. Prüfe, ob WLAN und Ortungsdienste an sind, oder trag das Feld von Hand ein.')},{timeout:15000,maximumAge:600000})};
const setTxf=v=>{v=Math.round(v);if(v>=200&&v<=2900){ft.txf=v;drawFt()}};
$('ftTxf').onchange=()=>{setTxf(+$('ftTxf').value);$('ftTxf').value=ft.txf};
$('wfFall').onclick=e=>{const r=$('wfFall').getBoundingClientRect();if(keyed)return;setTxf(toneAt((e.clientX-r.left)/r.width)-25)};
/*@@gemeinsam/pegelautomatik.js@@*/
$('armF').onchange=()=>{$('arm').checked=$('armF').checked;if(!$('arm').checked)swStop('Messung gestoppt, Senden ist nicht mehr freigegeben.');$('arm').onchange();ft.info='';drawFt()};
$('cqMax').append(...[1,3,5,10,15,20,30].map(n=>mk('option',{value:n,textContent:n>1?`${n}-mal (${String(n/2).replace('.',',')} Minuten)`:'nur einmal'})));$('cqMax').value=store('ft8cq')||10;$('cqMax').value||($('cqMax').value=10);$('cqMax').onchange=()=>{store('ft8cq',+$('cqMax').value);drawFt()};
const opt=store('ft8opt')||{};for(const[k,def]of[['ftBeep',true],['cqAgain',false],['wakeOn',true],['utcAuto',true],['wfCalls',true]]){$(k).checked=opt[k]??def;$(k).onchange=()=>{opt[k]=$(k).checked;store('ft8opt',opt);if(k==='ftBeep')beep();if(k==='utcAuto')utcNext=0}}
$('clkInfo').textContent=opt.utcAuto===false?'Abweichung von UTC nicht gemessen':'Abweichung von UTC wird gemessen …';
/*@@wasserfall-rufzeichen.js@@*/
/* --- Übersicht über die Bänder und wer mich hört --- */
const FENSTER=10;
/*@@gemeinsam/baender.js@@*/
/*@@gemeinsam/pskreporter.js@@*/
/*@@gemeinsam/bandbetrieb.js@@*/
/*@@gemeinsam/wer-hoert-mich.js@@*/
$('ftCq').onclick=()=>{cqT0=clk();callCQ()};$('ftStop').onclick=()=>stopFt();
$('ftOnlyCq').onchange=()=>$('ftRows').classList.toggle('only',$('ftOnlyCq').checked);
leistung($('pwF'));$('mAlc').append(MTR.RM4.el);$('mPo').append(MTR.RM5.el,MTR.RM6.el);
/*@@gemeinsam/tonausgang.js@@*/
/*@@gemeinsam/schnellwahl.js@@*/
/*@@gemeinsam/swr-messung.js@@*/
/* --- Erklärungen zum Anklicken --- */
const TIPS=[
 [$('ftBand').parentElement,'Band','Stellt das Funkgerät auf die übliche FT8-Frequenz dieses Bands und auf DATA-U. Tagsüber gehen meist 20 bis 10 m gut, abends und nachts eher 80 bis 30 m. Steht das Gerät woanders, stellt die App es vor dem Senden darauf zurück.',1],
 [$('wfTip'),'Wasserfall',()=>'Klick in den Wasserfall legt den Sendeton fest (rot). Die kleinen Balken darunter zeigen belegte Plätze: grün ruft CQ, rot ruft dich. Orange: Dort senden auch FT4- oder JS8-Stationen, die diese App nicht lesen kann.'+(rigName==='FTX-1'?' Die Frequenzen gelten für MAIN.':'')],
 [$('wfCon').parentElement,'Kontrast','Höher macht schwache Signale im Wasserfall deutlicher. Auf den Empfang hat das keinen Einfluss.',1],
 [$('wfCalls').parentElement,'Rufzeichen im Wasserfall','Zeigt an jedem Signal, wer es ist. Der Strich am Schild markiert die Tonhöhe. Hell: sendet in diesem Durchgang. Blass: hört gerade. Grün ruft CQ, Rot ruft dich, Orange ist deine Gegenstation. Ein neues Signal bekommt sein Schild am Ende des Durchgangs, wenn es dekodiert ist.'],
 [$('ftRowsBand').parentElement,'Meldungen','dB: Signalstärke, −20 ist sehr schwach, +5 stark. DT: Zeitabweichung in Sekunden, sollte nahe 0 liegen. Hz: Tonhöhe im Wasserfall. Land: Herkunft laut Rufzeichen des Absenders. Ziel: Land der Station, die gerade angefunkt wird. In der Meldung steht ihr Rufzeichen vorne, der Absender dahinter. Grün sind CQ-Rufe, Rot ist an dich gerichtet, Durchgestrichen steht schon im Log.'],
 [document.querySelector('label[for=myGrid]'),'Mein Feld','Dein Standort als vierstelliger Locator, zum Beispiel JO62 für Berlin. Das Symbol daneben ermittelt ihn über den Standort deines Computers. Er wird beim Anrufen mitgesendet.',1],
 [$('armF').parentElement,'Senden freigeben','Ohne dieses Häkchen sendet die App nie. Häkchen weg stoppt eine laufende Sendung sofort. Bei jedem Bandwechsel geht es von selbst aus.'],
 [$('ftStop').parentElement,'CQ rufen','Ruft allgemein und führt das QSO mit der ersten Antwort automatisch zu Ende. Wie oft höchstens gerufen wird, stellst du darunter ein.'],
 [$('cqMax').parentElement,'CQ rufen, höchstens','So oft ruft die App ohne Antwort, dann hört sie auf. Ein Ruf dauert mit der Pause danach 30 Sekunden. Bleib so lange am Gerät. Meldet sich jemand, endet das Rufen und das QSO beginnt.',1],
 [$('cqAgain').parentElement,'Weiter CQ rufen','Hat jemand auf dein CQ geantwortet und ist das QSO zu Ende, ruft die App von selbst wieder CQ. Auch dann, wenn die Gegenstation nicht mehr antwortet. Nach 60 Minuten ist Schluss, Stopp geht jederzeit. Bleib dabei am Gerät.'],
 [$('utcAuto').parentElement,'Uhr','FT8 braucht eine Uhr, die auf etwa eine halbe Sekunde stimmt. Die App fragt beim Öffnen und beim Empfang danach stündlich die genaue Uhrzeit im Internet ab, am eigenen Computer bei time.akamai.com. Ausgeglichen wird nur die Uhr der App, die Uhr des Computers bleibt, wie sie ist.'],
 [$('ftBeep').parentElement,'Rufton','Kurzer Ton aus den Lautsprechern des Computers, wenn dich eine Station ruft. Die laufende Gegenstation löst ihn nicht aus.'],
 [$('wakeOn').parentElement,'Wach halten','Bildschirm und Computer gehen nicht in den Ruhezustand, solange der Empfang läuft und diese Seite sichtbar ist.'],
 [$('ftTxf').parentElement,'Tonhöhe','Deine Position im Wasserfall. Such dir eine freie Lücke, am einfachsten per Klick in den Wasserfall.',1],
 [$('ftLvl').parentElement,'Tonpegel','Wie laut der FT8-Ton ins Funkgerät geht. Zu leise: wenig Leistung. Zu laut: verzerrtes Signal, das andere stört.',1],
 [$('ftAuto').parentElement,'Automatisch einpegeln','Stellt den Tonpegel während deiner normalen Sendungen anhand von Leistung und ALC ein und merkt ihn sich je Band. Verschiebst du den Regler von Hand, schaltet sich die Automatik aus.'],
 [MTR.RM4.el.firstChild,'ALC','Die Übersteuerungsbremse des Funkgeräts. Bei FT8 soll sie kaum ausschlagen, sonst ist der Ton zu laut.'],
 [$('pwF').querySelector('label'),'Sendeleistung','Die Obergrenze in Watt. FT8 sendet 13 Sekunden am Stück, deshalb lieber moderat. Oft reichen wenige Watt.',1],
 [MTR.RM5.el.firstChild,'Sendet','Zeigt, ob wirklich Leistung aus dem Funkgerät kommt. Bleibt der Balken beim Senden leer, prüfe „Senden an“. Wie viel Watt es höchstens sind, legst du mit dem Regler Sendeleistung fest.'],
 [MTR.RM6.el.firstChild,'SWR','Wie gut die Antenne passt: 1,0 ist ideal, bis 2 gut, über 3 solltest du nicht senden. Der Wert ist ungefähr umgerechnet, genau ist die Anzeige am Funkgerät. Meldet das Gerät ein zu hohes SWR, stoppt die App das Senden.'],
 [$('wfDev').parentElement,'Empfang von','Hier muss das „USB Audio Device“ stehen, das ist der Ton aus dem Funkgerät.',1],
 [$('ftOut').parentElement,'Senden an','Auch hier gehört das „USB Audio Device“ hin. Sonst kommt der FT8-Ton aus den Lautsprechern statt ins Funkgerät.',1],
 [$('qSsb').parentElement.previousElementSibling,'Schnellwahl','SSB und FT8 stellen Frequenz und Betriebsart passend zum Band ein. „Stand vor FT8“ holt die Einstellungen zurück, die vor FT8 galten.'],
 [$('swHead'),'SWR-Messreihe','Sendet an vielen Stellen im Band einen kurzen Ton mit der gewählten kleinen Leistung und zeichnet daraus die SWR-Kurve deiner Antenne. Das wird wirklich ausgesendet: Hör vorher, ob das Band frei ist, und nenne dein Rufzeichen. Danach stellt die App Frequenz, Betriebsart und Leistung zurück. Die Werte sind ungefähr, die Lage des besten Punkts ist aussagekräftiger als die genaue Zahl.'],
 [$('ftCount').parentElement,'Log','Fertige QSOs landen hier von selbst und bleiben in diesem Browser gespeichert. Mit „ADIF speichern“ nimmst du sie in andere Logprogramme mit. „ADIF laden“ übernimmt FT8-QSOs aus einer Datei, zum Beispiel wenn du den Browser oder den Computer wechselst. Doppelte erkennt die App.']];
let tipBtn=null;const tip=$('tip'),hideTip=()=>{if(tipBtn){tipBtn.setAttribute('aria-expanded','false');tipBtn=null;tip.hidden=true}};
for(const[el,name,text,inText]of TIPS){const b=mk('button',{type:'button',className:'q',textContent:'?'});b.setAttribute('aria-label','Erklärung: '+name);b.setAttribute('aria-expanded','false');
  b.onclick=e=>{e.preventDefault();e.stopPropagation();if(tipBtn===b)return hideTip();hideTip();tipBtn=b;b.setAttribute('aria-expanded','true');tip.replaceChildren(mk('b',{textContent:name}),typeof text==='function'?text():text);tip.hidden=false;
    const q=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,x=Math.max(12,Math.min(document.documentElement.clientWidth-w-12,q.left-20)),below=q.bottom+8+h<innerHeight||q.top<h+16;tip.style.left=x+scrollX+'px';tip.style.top=(below?q.bottom+8:q.top-h-8)+scrollY+'px'};
  if(inText)[...el.childNodes].find(n=>n.nodeType===3&&n.data.trim()).after(b);else el.append(b)}
addEventListener('click',e=>{if(!tip.contains(e.target))hideTip()});addEventListener('keydown',e=>{if(e.key==='Escape'&&tipBtn){const b=tipBtn;hideTip();b.focus()}});
if(location.protocol==='file:')note('Bitte öffne die App unter „johannesosterberg.github.io/WebCATFT8“ oder starte sie mit „WebCATFT8 starten.command“. Nur dann merkt sich Chrome die Mikrofon-Erlaubnis, die auch für den Tonausgang nötig ist.');
S.push(drawFt);drawLog();drawFt();draw();
rigPlan();if(rigInfo(store('rig')))keepRig(store('rig'));else if(store('rig')!=='FTX-1')keepRig(OFFEN);else $('rigSel').value='FTX-1';
L10N.start();netzStart();
