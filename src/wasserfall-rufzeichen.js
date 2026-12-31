/* ---------- Rufzeichen im Wasserfall ----------
   Zu jeder Station der letzten drei Durchgänge steht ihr Rufzeichen an ihrer Tonhöhe, der Strich am Rand des Schilds markiert die Stelle.
   Der Wasserfall zeigt nur etwa 12 Sekunden, deshalb bleiben die Schilder stehen, statt mitzulaufen. Fast alle senden in jedem zweiten Durchgang: Hell ist, wer jetzt dran ist, blasser, wer gerade hört.
   Damit nichts springt, behält jede Station ihre Zeile, solange dort Platz ist. */
const ruf={zeile:new Map(),g:''},RUFH=16;
function zeigRufe(){const B=$('wfFall').clientWidth,s=link?sense():1,now=Math.floor(clk()/SLOT),R=[...heard].filter(([k])=>now-k<=2),g=$('wfCalls').checked&&wf&&B&&s?[now,B,s,ft.dx,me.call,...R.map(([k,m])=>k+':'+m.size)].join():'';
  if(g===ruf.g)return;ruf.g=g;if(!g)return $('wfRuf').replaceChildren();
  const L=new Map();for(const[k,m]of R)for(const h of m.values()){const c=strip(h.de);if(c===me.call||!/^(?=.*\d)(?=.*[A-Z])[A-Z\d/]{3,11}$/.test(c)||L.get(c)?.k>k)continue;
    L.set(c,{c,k,x:(s<0?1-(h.f+25)/WF_MAX:(h.f+25)/WF_MAX)*B,art:me.call&&strip(h.to)===me.call?'me':c===ft.dx?'dx':h.to.startsWith('CQ')?'cq':''})}
  sp.font='600 12px system-ui,sans-serif';const reihen=Array.from({length:Math.floor(200/RUFH)},()=>[]),rang=e=>e.art==='me'||e.art==='dx'?0:ruf.zeile.has(e.c)?1:2,neu=new Map(),E=[];
  for(const e of[...L.values()].sort((a,b)=>rang(a)-rang(b)||a.x-b.x)){const w=sp.measureText(e.c).width+9,links=e.x+w>B,a=links?e.x-w:e.x,b=a+w,frei=z=>reihen[z]?.every(([p,q])=>b+3<=p||a>=q+3);
    let z=ruf.zeile.get(e.c);if(!frei(z))z=reihen.findIndex((_,i)=>frei(i));if(z<0)continue;reihen[z].push([a,b]);neu.set(e.c,z);
    const el=mk('span',{className:e.art+(links?' links':'')+((now-e.k)%2?' hoert':''),textContent:e.c});el.style.cssText=`left:${a.toFixed(1)}px;top:${z*RUFH+1}px;width:${w.toFixed(1)}px`;E.push(el)}
  ruf.zeile=neu;$('wfRuf').replaceChildren(...E)}
