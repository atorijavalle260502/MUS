/* ===== Rankings (fase 2: crear, invitaciones, clasificación y participantes; puntos y temporadas llegan en la fase 3) ===== */
let RK={rs:[],ms:[],n:{},ps:[],elo:{},ts:[],sal:[],off:0},RKSEL=null,rkSubiendo=false;
const rkInv=()=>RK.ms.filter(m=>m.user_id===S.uid&&m.estado==='invitado'&&!(RK.rs.find(r=>r.id===m.liga)||{}).finalizado);
const rkNom=id=>RK.n[id]||(S.friends.find(f=>f.id===id)||{}).name||(id===S.uid?(S.friends.find(f=>f.id===meId())||{}).name:'')||'Jugador';
let RKERR=false;
async function cargarRankings(){
  if(AUTH!=='user'||!S.uid)return false;
  try{const q=await sb.rpc('liga_mis');if(q.error||!q.data){RKERR=true;return false}
    RKERR=false;const x=q.data,y=Object.assign({},x);delete y.ahora;const raw=JSON.stringify(y),oc=await cargarOcultos(),ch=raw!==RK.raw||oc;RK={rs:x.rs||[],ms:x.ms||[],n:x.n||{},ps:x.ps||[],elo:x.elo||{},ts:x.ts||[],sal:x.sal||[],off:x.ahora?x.ahora-Date.now():0,raw};rkReaplica();rkSimLoad();setTimeout(()=>{if(typeof rkRellena==='function')rkRellena()},300);return ch}catch(e){RKERR=true;return false}}
/* E-150 · Ligas y torneos terminados que cada uno quita de su pantalla (no borra nada) */
async function cargarOcultos(){try{const o=await sb.from('ocultos').select('tipo,ref');if(o.error)return false;const n=o.data.map(x=>x.tipo+':'+x.ref).sort();if(JSON.stringify(n)===JSON.stringify(S.oc||[]))return false;S.oc=n;save();return true}catch(e){return false}}
const estaOculto=(tipo,ref)=>(S.oc||[]).includes(tipo+':'+ref);
function quitarDlg(tipo,ref,nombre,done){
  const de=tipo==='liga'?'de mis ligas':'de mis torneos';
  const d=rkOvF('<div class="cr2h"><h2>Ajustes</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+RKX_I+'</button></div><div class="cr2b"><button type="button" class="cr2op red" id="oq">Quitar '+de+'</button></div>');
  d.querySelector('#cx').onclick=()=>d.remove();
  d.querySelector('#oq').onclick=()=>dlg('¿Quitar «'+nombre+'» '+de+'? Solo se oculta para ti.',{cancel:1,ok:'Quitar',cr:1},async()=>{
    let r;try{r=await sb.from('ocultos').upsert({user_id:S.uid,tipo:tipo,ref:String(ref)},{ignoreDuplicates:true})}catch(e){r={error:e}}
    if(r.error){toast('No se ha podido quitar. Revisa la conexión.',3000);return}
    S.oc=[...(S.oc||[]),tipo+':'+ref].sort();save();d.remove();done()})}
/* E-150 · ¿Qué liga? / ¿Qué torneo?: se marca una tarjeta y se confirma con Aceptar */
function elegirDlg(titulo,items,ok){
  const n=items.length,d=rkOv('<div class="cr2h"><h2>'+titulo+'</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+RKX_I+'</button></div><div class="cr2b"><div class="qg'+(n===1?' uno':n===2?' dos':n>4?' muchos':'')+'">'
    +items.map((x,i)=>'<button type="button" class="qc" data-i="'+i+'" aria-pressed="false"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></button>').join('')+'</div><div class="qb"><button type="button" id="qa">‹ Atrás</button><button type="button" id="qk" disabled>Aceptar</button></div></div>');
  d.classList.add('qsel');let sel=-1;
  const sal=document.querySelector('.ini-sal');if(sal){sal.style.visibility='hidden';new MutationObserver((m,o)=>{if(!d.isConnected){o.disconnect();if(!document.querySelector('.qsel'))sal.style.visibility=''}}).observe(document.body,{childList:true})}
  d.querySelectorAll('.qc').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;d.querySelectorAll('.qc').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});d.querySelector('#qk').disabled=false});
  d.querySelector('#cx').onclick=d.querySelector('#qa').onclick=()=>d.remove();
  d.querySelector('#qk').onclick=()=>{if(sel<0)return;d.remove();ok(sel)}}
/* Iconos «dibujados» (trazo dorado, como el trofeo del inicio) */
const rkSv=(p,s,w)=>'<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="'+(w||1.7)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const RKG={
 tr:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.6M17 6h2.5a2.5 2.5 0 0 1-2.6 3.6M12 14v3.5M8.5 20h7M10 17.5h4"/>',
 hi:'<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v3.8h3.8"/><path d="M12 7.8V12l2.8 1.8"/>',
 pe:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 13.8c2.7-.2 4.8 1.5 4.8 4.2"/>',
 pa:'<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5h6V7H9z"/><path d="M8.5 11.5h7M8.5 15h7"/>',
 ca:'<rect x="3.5" y="6" width="10" height="14" rx="2" transform="rotate(-12 8.5 13)"/><rect x="10.5" y="4" width="10" height="14" rx="2" transform="rotate(10 15.5 11)"/><circle cx="15.5" cy="11" r="1.6"/>',
 vi:'<path d="M7.5 3h9l-.7 5.5a3.8 3.8 0 0 1-7.6 0z"/><path d="M12 12.3V19M8.5 20.5h7"/>',
 da:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/>',
 me:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 4.5M15.5 10.5 18 3h-4l-2 4.5"/><path d="M10.8 13.6l1.2-1V17"/>',
 es:'<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z"/>'};
/* Partidas ya registradas sin marcador: si este móvil lo tiene, lo sube una vez */
let rkRelleno=false;
async function rkRellena(){if(rkRelleno||AUTH!=='user'||!RK.ps)return;rkRelleno=true;
  try{S.rkm=S.rkm||[];let n=0;for(const p of RK.ps){if(p.m||S.rkm.includes(p.pid)||!(p.gan.includes(S.uid)||p.per.includes(S.uid)))continue;
    const h=S.hist.find(x=>String(x.id)===String(p.pid)),m=rkMarcRec(h);if(!m)continue;
    const r=await rpcSala('liga_marcador',{p_pid:p.pid,p_g:m.g,p_u:m.u});if(r&&r.ok===false&&r.motivo==='error')break;S.rkm.push(p.pid);n++;if(n>40)break}
    if(n){save();rkRelleno=false;cargarRankings().then(ch=>{if(ch&&(view==='ranking'))ranking()})}}catch(e){}}
const rkTrI=s=>rkSv(RKG.tr,s||16,1.8);
/* E-136 · el trofeo relleno, igual en Historial y Jugadores */
const rkCopa=s=>rkSv(RKG.tr.replace('<path ','<path fill="#e9bd4a" '),s,1.8);
/* E-135 · en el Historial, el primero lleva el mismo trofeo de «Jugadores», relleno en dorado */
const hCopa=h=>h.replace(/<b class="rkps[^"]*"><i>.*?<\/i><\/b>/,'<b class="rkps hcop" role="img" aria-label="1.º">'+rkCopa(30)+'</b>').replace('class="rkf','class="rkf h1');
/* E-46 · Símbolo del ranking = emoji elegido de una lista cerrada (no se escribe: se toca en la cuadrícula) */
const RK_EMO=['🏆','🥇','👑','🎖️','🃏','♠️','♥️','♦️','♣️','🎲','🎯','🔥','⚡','⭐','💎','🍀','🦁','🐯','🐻','🦊','🐺','🦅','🦉','🐉','🐂','🐗','🍷','🍺','🍻','☕','🥃','🍕','🌮','🎸','⚽','🏀','🎮','🚀','⚓','🛡️','⚔️','🏰','🌵','🌞','🌙','🎩','🎭','🧩'];
let RKS={},RKSOK={};
const rkEmoDef=id=>RK_EMO[[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0)%RK_EMO.length];
const rkSym=id=>RKS[id]||(S.rks||{})[id]||rkEmoDef(id);
const rkIc=id=>'<span class="rkem" data-s="'+esc(id)+'">'+rkSym(id)+'</span>';
async function rkSimLoad(){
  if(AUTH!=='user'||!S.uid||!RK.rs)return;
  const ids=RK.rs.map(r=>r.id).filter(id=>!RKS[id]&&!RKSOK[id]);if(!ids.length)return;
  try{const q=await sb.rpc('liga_simbolos',{p_ids:ids});if(q.error||!q.data)return;
    ids.forEach(id=>{if(q.data[id])RKS[id]=q.data[id];else RKSOK[id]=1});
    document.querySelectorAll('.rkem[data-s]').forEach(e=>{const v=rkSym(e.dataset.s);if(e.textContent!==v)e.textContent=v})}catch(e){}}
let RKPc=null,RKPt=0;const rkProg=()=>{const n=Date.now();if(!RKPc||n-RKPt>2000){RKPc=progress();RKPt=n}return RKPc};
const rkAv=(id,z)=>{try{const k=id===S.uid?meId():id,f=S.friends.find(x=>x.id===k)||(PUB[k]&&{id:k,name:rkNom(id),av:PUB[k].av})||{id:k,name:rkNom(id)};return avatarHTML(f,rkProg()[k]||blank(),z)}catch(e){return ''}};
const rkAct=r=>RK.ms.filter(m=>m.liga===r.id&&m.estado==='activo'),rkEst=r=>r.finalizado?'Finalizada':rkSeason(r).e==='fin'?'Temporada finalizada':rkSeason(r).e==='sin'?'Sin comenzar':'Activo',rkEstC=r=>r.finalizado?' off':rkSeason(r).e==='fin'?' tf':rkSeason(r).e==='sin'?' sn':'';
const rkElo=id=>String(Math.round(+(RK.elo[id]??1000)));
/* E-165: desde f=3, puntos fijos, mínimo 5 y ELO base 1000; lo cerrado se calcula como antes */
const rkMin=v=>v>=3?5:RK_MIN;
/* Temporadas: e='cont' (ranking sin temporadas), 'sin' (aún sin comenzar), 'curso' (en marcha) o 'fin' (terminada, a la espera de la siguiente) */
const rkNow=()=>Date.now()+(RK.off||0);
const rkD=t=>new Date(t).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long'}).replace('.',''),rkDa=t=>new Date(t).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long',year:'numeric'}).replace('.','');
const rkHr=t=>new Date(t).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).replace('.','');
const rkCorta=t=>{const r=RK.rs.find(x=>x.id===t.liga);return !!(r&&r.dur_min&&r.dur_min%1440)};
const rkPer=t=>rkCorta(t)?rkHr(t.inicio)+' – '+rkHr(t.fin):rkD(t.inicio)+' – '+rkDa(t.fin-60000);
const rkDurTxt=r=>{const m=r.dur_min;if(m)return m%1440===0?(m/1440)+(m===1440?' día':' días'):m%60===0?(m/60)+(m===60?' hora':' horas'):m+(m===1?' minuto':' minutos');return r.meses+(r.meses===1?' mes':' meses')};
let RKDEL=false;
const rkTs=r=>RK.ts.filter(x=>x.liga===r.id).sort((a,b)=>a.n-b.n);
const rkSeason=r=>{if(!r.meses)return{e:'cont'};const n=rkNow(),ts=rkTs(r),c=ts.find(x=>x.inicio<=n&&n<x.fin);return c?{e:'curso',t:c}:ts.length?{e:'fin',t:ts[ts.length-1]}:{e:'sin'}};
const rkDs=t=>new Date(t).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short'}).replace('.',''),rkHs=t=>new Date(t).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).replace('.','');
const rkTempP=r=>{const s=rkSeason(r);return s.e==='curso'?'Temporada '+s.t.n+' · hasta el '+(r.dur_min&&r.dur_min%1440?rkHs(s.t.fin):rkDs(s.t.fin-60000)):rkTemp(r)};
const rkTemp=r=>{const s=rkSeason(r);return s.e==='cont'?'Liga continua':s.e==='sin'?'Temporada 1':s.e==='curso'?'Temporada '+s.t.n+' · hasta el '+(r.dur_min&&r.dur_min%1440?rkHr(s.t.fin):rkD(s.t.fin-60000)):'Temporada '+s.t.n+' · terminada'};
/* E-105 · Puntos: media corregida (4 partidas fantasma, 2 ganadas y 2 perdidas) + bonus por volumen (tope 0,40).
   Las temporadas ya terminadas al pasar a E-105 (f=1) conservan la fórmula antigua. Hacen falta RK_MIN partidas para clasificar */
const RK_MIN=3,rkF=x=>(+x).toFixed(2).replace('.',',');
const rkVer=(r,t)=>(t?t.f:r.f)||2;
/* ELO calculado solo con las partidas de ese periodo (desempate): mismo cálculo que el general */
const rkEloP=(ps,v)=>{const E={},g=i=>E[i]??(v>=3?1000:5),med=a=>a.reduce((x,i)=>x+g(i),0)/a.length;
  [...ps].sort((a,b)=>a.t-b.t||String(a.pid).localeCompare(String(b.pid))).forEach(p=>{const d=Math.round((v>=3?2000:25)*(1-1/(1+Math.pow(10,(med(p.per)-med(p.gan))/(v>=3?400:3)))))/100;
    p.gan.forEach(i=>E[i]=Math.min(v>=3?Infinity:10,g(i)+d));p.per.forEach(i=>E[i]=Math.max(0,g(i)-d))});return E};
/* «Salió»: estaba fuera de la liga al acabar el periodo (o ahora, si sigue abierto) */
const rkOut=(r,id,fin)=>RK.sal.some(a=>a.liga===r.id&&a.u===id&&a.s<=fin&&(a.v==null||a.v>fin));
const rkPts=(r,t0)=>{const s=t0?{e:'hist',t:t0}:rkSeason(r),t=s.t,ps=s.e==='sin'?[]:RK.ps.filter(p=>p.liga===r.id&&(!t||(p.t>=t.inicio&&p.t<t.fin))),h2h=(a,b)=>ps.filter(p=>p.gan.includes(a)&&p.per.includes(b)).length;
  const jug=ps.flatMap(p=>[...p.gan,...p.per]),ids=[...new Set((s.e==='fin'||s.e==='hist')?jug:[...rkAct(r).map(m=>m.user_id),...jug])],v=rkVer(r,t),E=rkEloP(ps,v),el=i=>E[i]??(v>=3?1000:5),
    fin=t?t.fin:(r.finalizado&&r.cerrada)||Infinity;
  const L=ids.map(id=>{const w=ps.filter(p=>p.gan.includes(id)).length,l=ps.filter(p=>p.per.includes(id)).length,pj=w+l;
    const pts=!pj?0:v>=3?5*Math.min(w,10)+3*Math.max(w-10,0)-2*l:v===1?3*w/pj:3*(w+2)/(pj+4)+.4*pj/(pj+15),cl=pj>=rkMin(v);
     return{id,w,l,pj,pts,pt:v>=3?String(pts):rkF(pts),cl,prov:v>=3&&!cl&&s.e!=='fin'&&s.e!=='hist',out:s.e!=='sin'&&rkOut(r,id,fin)}});
  /* E-166 · empate a puntos: directo (sumado entre todos los empatados) → % de victorias → ELO. Las temporadas antiguas no cambian */
  const igual=(a,b)=>a.cl===b.cl&&Math.abs(a.pts-b.pts)<1e-9,pv=m=>m.pj?m.w/m.pj:0;
  L.forEach(m=>m.dir=L.reduce((n,o)=>o!==m&&igual(m,o)?n+h2h(m.id,o.id)-h2h(o.id,m.id):n,0));
  return L.sort((a,b)=>(b.cl-a.cl)||(igual(a,b)?0:b.pts-a.pts)||(v>=3?b.dir-a.dir||pv(b)-pv(a):h2h(b.id,a.id)-h2h(a.id,b.id))||(v===1?el(a.id)-el(b.id):el(b.id)-el(a.id)))};
/* E-165: con 10 victorias, recordatorio antes de jugar */
function rkAviso10(ids,go){const r=RK.rs.find(x=>x.id===(ids||[])[0]);
  if(!r||S.noAv10||rkVer(r,rkSeason(r).t)<3||((rkPts(r).find(x=>x.id===S.uid)||{}).w||0)<10)return go();
  dlg('Ya llevas 10 victorias en esta temporada: ahora cada victoria suma +3.',{cancel:1,no:'No volver a mostrar',ok:'Vale'},go);
  [...document.querySelectorAll('.ov.c')].pop().querySelector('#dc').addEventListener('click',()=>{S.noAv10=1;save();go()})}
/* Gana el primer clasificado que siga dentro */
const rkGan=(r,t)=>rkPts(r,t).find(x=>x.cl&&!x.out)||null;
/* Liga finalizada: ganador de la temporada vigente o última (o de la continua), solo si clasificó */
const rkFinL=r=>{const s=rkSeason(r);return{t:s.t,g:s.e==='sin'?null:rkGan(r,s.t)}};
const rkSinG=(r,t)=>rkPts(r,t).some(x=>x.cl)?'Sin ganador.':rkPts(r,t).some(x=>x.pj)?'Nadie llegó a las '+rkMin(rkVer(r,t||rkSeason(r).t))+' partidas mínimas.':'No hubo partidas.';
const rkRow=m=>{const top=m.cl&&m.pos<=3?' p'+m.pos:'';return '<div class="rkf'+(m.id===S.uid?' me':'')+(m.cl?'':' off')+(m.out&&m.id!==S.uid?' sal':'')+'"><b class="rkps'+top+'"><i>'+(m.cl?m.pos+'.º':'—')+'</i></b>'+rkAv(m.id,38)+'<span class="rknm">'+(m.id===S.uid?'Tú':esc(rkNom(m.id)))+(m.out?' <i class="rksl">salió</i>':m.prov?' <i class="rksl">provisional</i>':'')+'</span><span class="rkpt"><b>'+m.pt+' pts</b><small>'+m.w+' V · '+m.pj+' pj.</small></span></div>'};
/* Estatus de cada miembro: recuadro de color pastel */
const rkRol=m=>{const k=m.estado==='invitado'?['i','Solicitud enviada']:m.rol==='creador'?['c','Creador']:m.rol==='organizador'?['o','Organizador']:['j','Jugador'];return '<i class="rol r-'+k[0]+'">'+k[1]+'</i>'};
/* Partidas de la temporada actual (o de la última si está terminada); sin temporadas, todas */
const rkPsT=r=>{const s=rkSeason(r);return RK.ps.filter(p=>p.liga===r.id&&(s.e==='cont'||(s.e!=='sin'&&p.t>=s.t.inicio&&p.t<s.t.fin)))};
/* Marcador: del servidor (p.m) si lo hay; si no, de la partida guardada en este móvil. Ganadores primero. vacas=1 → se cuenta en juegos; si no, en vacas */
const rkMarcRec=rec=>{if(!rec||rec.inf)return null;const c=rec.cfg||{},usaJ=(+c.vacas||3)===1,a=usaJ?rec.jt:rec.vc;
  if(!a||a.length<2||!(a[rec.w]>a[1-rec.w]))return null;return{g:[a[rec.w],a[1-rec.w]],u:usaJ?'juegos':'vacas'}};
const rkMarcLoc=p=>{try{const k=x=>x===meId()?S.uid:x,sa=a=>[...a].map(k).sort().join(),gw=sa(p.gan),gl=sa(p.per);
    const rec=S.hist.find(h=>{if(!h||!h.t||h.inc||h.am||h.w===undefined)return false;if(p.pid!==undefined&&String(h.id)===String(p.pid))return true;
      return sa(h.t[h.w])===gw&&sa(h.t[1-h.w])===gl&&Math.abs((+h.fecha||0)-p.t)<864e5});
    return rkMarcRec(rec)}catch(e){return null}};
const rkMarc=p=>{if(p.m&&Array.isArray(p.m.g)){if(p.m.u==='vacas'){const l=rkMarcLoc(p);if(l&&l.u==='juegos')return l}return p.m}return rkMarcLoc(p)};
const rkPartida=p=>{const nm=id=>id===S.uid?'Tú':esc(rkNom(id)),mi=p.gan.includes(S.uid)?'w':p.per.includes(S.uid)?'l':'n',man=String(p.pid).startsWith('man-'),m=man?(p.m&&Array.isArray(p.m.g)?p.m:null):rkMarc(p),
  fe=new Date(p.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
  const dl=RKDEL?'<button type="button" class="rkdel" data-del="'+esc(p.pid)+'" aria-label="Eliminar partida">'+rkSv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.500h7a1.500 1.500 0 0 0 1.500-1.500L18 7M9 7V4.500h6V7"/>',22,1.9)+'</button>':'';
  const fl=(ids,sc,lo)=>'<div class="rkgl'+(ids.includes(S.uid)?' mine '+(lo?'lose':'win'):(!lo&&mi==='n'?' ygold':''))+'"><span class="rknm">'+ids.map(nm).join(' y ')+'</span>'+(!lo&&(man?!m:mi==='n')?'<i class="rkgan">Ganadores</i>':'')+(man&&!m?'':'<b class="rkgs">'+sc+'</b>')+'</div>';
  if(man&&!m)return '<div class="rkgm manual s-'+mi+(RKDEL?' rkdm':'')+'">'+dl+'<div class="rkgr">'+fl(p.gan,'',false)+fl(p.per,'',true)+'<span class="rkmanl">Partida manual</span></div><div class="rkgf"><small>'+fe+'</small></div></div>';
  return '<div class="rkgm s-'+mi+(mi==='n'?' nj':'')+(RKDEL?' rkdm':'')+'">'+dl+fl(p.gan,m?m.g[0]:'',false)+fl(p.per,m?m.g[1]:'',true)
   +'<div class="rkgf"><small>'+fe+'</small>'+(m?'<small class="rku">Marcador en '+m.u+'</small>':(mi==='n'?'':'<small class="rku rkres">'+(mi==='w'?'Victoria':'Derrota')+'</small>'))+'</div></div>'};
const rkAbandonar=r=>dlg('¿Abandonar «'+r.nombre+'»? Tus resultados anteriores se conservan. Si quedan menos de 4 jugadores, la liga se da por finalizada.',{cancel:1,ok:'Abandonar',cr:1},async()=>{document.querySelectorAll('.ov.rkcr2').forEach(e=>e.remove());await rpcSala('liga_abandonar',{p_liga:r.id});await cargarRankings();go('rankings')});
const rkPlaca=(g,n,lab)=>'<div class="rkwp">'+rkAv(g.id,38)+'<span class="rkwpt"><b>'+(g.id===S.uid?'Tú':esc(rkNom(g.id)))+'</b><span>'+(lab||'Ganador temporada '+n)+'</span></span></div>';
const rkFinC=(r,u)=>{if(r.finalizado||u!==S.uid)return null;const s=rkSeason(r);if(s.e!=='fin')return null;const g=rkGan(r,s.t);return{s:s,g:g,yo:!!g&&g.id===u}};
const rkPos=L=>L.map((m,i)=>Object.assign({},m,{pos:i+1}));
/* Avisos: ranking con temporada terminada o sin comenzar; el «visto» se guarda en este móvil */
const rkAvKey=r=>{if(r.finalizado||!r.meses)return null;const s=rkSeason(r);return s.e==='sin'?r.id+':0':s.e==='fin'?r.id+':'+s.t.n:null};
const rkAviso=r=>{const k=rkAvKey(r);return !!k&&rkAct(r).some(m=>m.user_id===S.uid)&&(S.rkv||{})[r.id]!==k};
const rkAvisos=()=>RK.rs.some(rkAviso);
const rkVisto=r=>{const k=rkAvKey(r);if(k&&(S.rkv||{})[r.id]!==k){S.rkv=S.rkv||{};S.rkv[r.id]=k;save()}};
/* Rankings de otros jugadores (para su perfil): se mezclan con los míos solo para poder consultarlos */
let RKX={},RKBACK='rankings',RKD=null;
function rkReaplica(){Object.values(RKX).forEach(x=>{
  (x.rs||[]).forEach(r=>{if(!RK.rs.some(y=>y.id===r.id))RK.rs.push(Object.assign({},r,{ext:1}))});
  (x.ms||[]).forEach(m=>{if(!RK.ms.some(y=>y.liga===m.liga&&y.user_id===m.user_id))RK.ms.push(m)});
  Object.keys(x.n||{}).forEach(k=>{if(!RK.n[k])RK.n[k]=x.n[k]});
  (x.ps||[]).forEach(p=>{if(!RK.ps.some(y=>y.liga===p.liga&&y.pid===p.pid))RK.ps.push(p)});
  (x.ts||[]).forEach(t=>{if(!RK.ts.some(y=>y.liga===t.liga&&y.n===t.n))RK.ts.push(t)});
  (x.sal||[]).forEach(a=>{if(!RK.sal.some(y=>y.liga===a.liga&&y.u===a.u&&y.s===a.s))RK.sal.push(a)});
  Object.keys(x.elo||{}).forEach(k=>{if(RK.elo[k]===undefined)RK.elo[k]=x.elo[k]})})}
async function rkDe(uid){try{const q=await sb.rpc('liga_de',{p_user:uid});if(q.error||!q.data)return[];RKX[uid]=q.data;rkReaplica();rkSimLoad();return q.data.ids||[]}catch(e){return[]}}
const ICO_GEAR='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
const rkFila=r=>'<div class="rkp2" data-rk="'+r.id+'"><span class="rki">'+rkIc(r.id)+'</span><span class="rkb2"><span class="rkt"><b>'+esc(r.nombre)+'</b><i class="rkch'+rkEstC(r)+'">'+rkEst(r)+'</i></span><small class="rkts">'+rkTemp(r)+'</small></span><span class="rkg">'+rkSv('<path d="M9 5.5 15.5 12 9 18.5"/>',22,2.2)+'</span></div>';
function rkPerfilPinta(ids,mio){const el=document.getElementById('pkrl');if(!el)return;const L=ids.map(id=>RK.rs.find(r=>r.id===id)).filter(Boolean);
  el.innerHTML=L.length?[L.find(r=>!r.finalizado)||L[0]].map(rkFila).join(''):'<span style="color:var(--mute)">'+(mio?'Todavía no estás en ninguna liga.':'No hay ligas que mostrar.')+'</span>';
  el.querySelectorAll('[data-rk]').forEach(b=>b.onclick=e=>{if(e.target.closest('.rkg')){plAbrir('l',L.map(r=>r.id));return}RKSEL=b.dataset.rk;RKTAB='c';RKBACK='profile';go('ranking')})}
function rkInvitarDlg(r,after){
  /* E-71 · mismo menú que «Invitar jugadores» al crear una liga: se marcan los amigos y al pulsar «Listo» se envían las invitaciones */
  const ms=RK.ms.filter(m=>m.liga===r.id&&m.estado!=='salido'),fr=live().filter(f=>!f.gen&&f.id!==meId()&&isUuid(f.id)&&!ms.some(m=>m.user_id===f.id)),sel=[];
  const CK=rkSv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16,2.8),XI=rkSv('<path d="M6 6l12 12M18 6L6 18"/>',18,2.6);
  const e=document.createElement('div');e.className='ov c rkcr2';
  e.innerHTML='<div class="mp"><div class="mpi"><div class="cr2h"><h2>Invitar jugadores</h2><button type="button" class="cr2x" id="ix" aria-label="Cerrar">'+XI+'</button></div><div class="cr2b"><div id="il" class="cr2fl"></div><button type="button" class="cr2ok" id="ik">Enviar invitaciones</button></div></div></div>';
  document.body.appendChild(e);
  const pl=()=>{const l=e.querySelector('#il'),st=l.scrollTop;
    l.innerHTML=fr.length?fr.map(f=>{const on=sel.includes(f.id);return '<div class="cr2f'+(on?' on':'')+'">'+rkAv(f.id,40)+'<b>'+esc(f.name)+'</b><button type="button" class="cr2c'+(on?' on':'')+'" data-i="'+f.id+'">'+(on?CK+'Invitado':'Invitar')+'</button></div>'}).join(''):'<p class="cr2n">No tienes más amigos a los que invitar.</p>';
    l.scrollTop=st;
    e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=sel.indexOf(b.dataset.i);if(i>=0)sel.splice(i,1);else sel.push(b.dataset.i);pl()})};
  pl();
  e.querySelector('#ix').onclick=()=>e.remove();
  e.querySelector('#ik').onclick=async()=>{if(!sel.length){e.remove();return}
    const k=e.querySelector('#ik');k.disabled=true;
    let mal=0;for(const u of sel){const x=await rpcSala('liga_invitar',{p_liga:r.id,p_user:u});if(x&&x.ok===false)mal++}if(mal)toast('No se han podido enviar '+mal+' invitaciones.',3500);
    await cargarRankings();e.remove();after()}}
const rkPerm=ids=>{let s=null;(ids||SETUP_RK).forEach(id=>{const a=new Set(RK.ms.filter(m=>m.liga===id&&m.estado==='activo').map(m=>m.user_id===S.uid?meId():m.user_id));s=s?new Set([...s].filter(x=>a.has(x))):a});return s||new Set()};
/* Regla única (E-55): solo cuenta (ELO, estadísticas, medallas…) una partida con los 4 jugadores con cuenta; si no, solo se cuenta la partida y no se guarda nada */
function cuatroCuentas(rec){if(!rec||!Array.isArray(rec.t)||rec.t.length!==2)return false;const m=x=>x===meId()?S.uid:x;return rec.t.every(e=>Array.isArray(e)&&e.length===2&&e.every(x=>isUuid(m(x))))}
function rkPend(rec){if(!rec||rec.inc||(!rec.am&&(!rec.rk||!rec.rk.length)))return;
  const m=x=>x===meId()?S.uid:x,t=rec.t.map(e=>e.map(m)),g=t[rec.w],q=t[1-rec.w];
  if(![...g,...q].every(isUuid))return;
  S.rkp=S.rkp||[];if(!S.rkp.some(x=>x.pid===String(rec.id)))S.rkp.push({pid:String(rec.id),rk:rec.am?[]:rec.rk,g,p:q,m:rec.am?null:rkMarcRec(rec),i:rec.ini||0,f:rec.fecha||0});save();rkSubir()}
async function rkSubir(){if(AUTH!=='user'||!S.rkp||!S.rkp.length||rkSubiendo)return;rkSubiendo=true;
  try{let hubo=0;for(const x of [...S.rkp]){const o=RK.off||0,r=await rpcSala('liga_registrar',{p_pid:x.pid,p_ligas:x.rk,p_gan:x.g,p_per:x.p,p_ini:x.i?Math.round(x.i+o):null,p_fin:x.f?Math.round(x.f+o):null});if(r&&r.motivo==='red')break;if(r&&r.motivo==='error'){x.n=(x.n||0)+1;save();if(x.n<5)continue;dlg('Una partida no se ha podido sumar a la liga. Un organizador puede meterla a mano.',{})}if(x.m&&r&&r.ok!==false)await rpcSala('liga_marcador',{p_pid:x.pid,p_g:x.m.g,p_u:x.m.u});if(r&&r.motivo==='otra'){S.hist=S.hist.filter(h=>String(h.id)!==x.pid);sb.from('partidas').delete().eq('creador',S.uid).eq('local_id',x.pid).then(()=>{});pAviso(r,'esta no suma',1)} // E-169: ya se contó en otro móvil
      S.rkp=S.rkp.filter(y=>y!==x);hubo=1}
    if(hubo){save();await cargarRankings();if(view==='rankings'||view==='ranking')go(view)}}finally{rkSubiendo=false}}
async function rkElegir(cb){
  if(!RK.raw)await cargarRankings();
  const ok=RK.rs.filter(r=>!r.finalizado&&rkAct(r).length>=4&&rkAct(r).some(m=>m.user_id===S.uid));
  if(!ok.length){dlg('Necesitas estar en alguna liga activa para jugar una partida de liga.',{});return}
  const dis=r=>{const q=rkSeason(r);return q.e==='sin'?'Sin comenzar':q.e==='fin'?'Temporada terminada':''},libres=ok.filter(r=>!dis(r));
  if(!libres.length){dlg('Ninguna de tus ligas tiene una temporada en curso. Un organizador debe comenzarla para poder jugar.',{});return}
  elegirDlg('¿Qué liga?',libres.map(r=>[rkSym(r.id),r.nombre]),i=>{SETUP_RK=[libres[i].id];cb()})}
const rkMio=(r,u=S.uid)=>{const l=rkPts(r),i=l.findIndex(x=>x.id===u),m=l[i]||{pts:0,pj:0,cl:false};return '<span class="rkp"><b>'+(m.pj?m.pt:'—')+' pts</b><small class="'+(!m.pj||!m.cl?'sc':i<3?'p'+(i+1):'')+'">'+(m.pj?(m.cl?(i+1)+'.º puesto':m.prov?'Provisional':'Sin clasificar'):'Sin partidas')+'</small></span>'};
let RKTAB='c',RKPREV=null;
const invCard=(ic,n,sub,av,tot,id)=>'<div class="card inv"><div class="invh"><span class="inve">'+ic+'</span><div><div class="invt"><b>'+esc(n)+'</b><i>Invitación</i></div><small>'+sub+'</small><div class="invp">'+av.join('')+(tot>av.length?'<em>+'+(tot-av.length)+' jugadores</em>':'')+'</div></div></div><div class="invb"><button type="button" data-no="'+id+'">Rechazar</button><button type="button" data-si="'+id+'">Aceptar</button></div></div>';
const rkUlt=r=>Math.max(0,...(RK.ps||[]).filter(p=>p.liga===r.id&&(p.gan.includes(S.uid)||p.per.includes(S.uid))).map(p=>p.t));
const tPend=t=>!!(t.ro&&!t.fin&&S.trs&&S.trs[t.id]===undefined),tVis=t=>!(t.ro&&S.trs&&S.trs[t.id]===false)&&!tPend(t);
async function tResp(id,si){const{error}=await sb.from('torneos_resp').upsert({torneo_id:id,user_id:S.uid,acepta:si});if(error)return tAviso('No se ha podido responder. Revisa la conexión.');(S.trs=S.trs||{})[id]=si;save();torneos()}
const rkCard=(r,u=S.uid)=>{const fin=r.finalizado,x=fin?rkFinL(r):rkFinC(r,u),yo=fin?!!x.g&&x.g.id===u:!!(x&&x.yo),n=rkAct(r).length;
  return '<div class="card rkk lk'+(yo?' rkgold':'')+'" data-r="'+r.id+'"><span class="rki">'+rkIc(r.id)+'</span><span class="rkt"><b>'+esc(r.nombre)+'</b><i class="rkch'+rkEstC(r)+'">'+rkEst(r)+'</i><span class="rkav">'+rkAct(r).slice(0,n>5?4:5).map(m=>rkAv(m.user_id,28)).join('')+(n>5?'<em>+'+(n-4)+'</em>':'')+'</span></span>'+(fin&&yo?'<span class="rkp"><b>'+x.g.pt+' pts</b><small>GANADOR</small></span>':rkMio(r,u))+'<span class="rkg">'+rkSv('<path d="M9 5.5 15.5 12 9 18.5"/>',22,2.2)+'</span></div>'};
/* E-106 · Buscador, listas recogidas y apertura en mi fila */
const LST={},norm2=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const lstTop=t=>'<div class="lstop"><h2>'+t+'</h2><label class="lsb">'+rkSv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',18,2.4)+'<input id="lsq" type="search" maxlength="30" placeholder="Buscar" aria-label="Buscar"></label></div>';
/* E-111 · Deslizable: la pastilla se desliza hasta la opción tocada; el último toque gana y no se duplica nada */
const SEG_MS=340;
const segHTML=(cls,items,on)=>'<div class="seg '+cls+'" role="tablist"><i class="segp"></i>'+items.map(([k,h])=>'<button type="button" role="tab" data-sg="'+k+'" aria-selected="'+(k===on)+'" class="'+(k===on?'on':'')+'">'+h+'</button>').join('')+'</div>';
function segInit(root,on,fn,ms,from){
  if(!root)return;const p=root.querySelector('.segp'),B=[...root.querySelectorAll('[data-sg]')];let cur=on,tm=0;const D=ms==null?SEG_MS:ms;
  const put=(k,a)=>{const b=B.find(x=>x.dataset.sg===k);if(!b)return;p.style.transition=a?'':'none';p.style.width=b.offsetWidth+'px';p.style.transform='translateX('+b.offsetLeft+'px)';B.forEach(x=>{const o=x===b;x.classList.toggle('on',o);x.setAttribute('aria-selected',String(o))});if(!a)void p.offsetWidth};
  if(from){put(from,false);requestAnimationFrame(()=>requestAnimationFrame(()=>put(cur,true)))}else put(cur,false);
  if(!from&&document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(root.isConnected)put(cur,false)});
  B.forEach(b=>b.onclick=()=>{const k=b.dataset.sg;if(k===cur)return;cur=k;if(D===0){put(k,true);fn(k);return}put(k,true);clearTimeout(tm);tm=setTimeout(()=>{if(root.isConnected)fn(k)},D)})}
const lstSec=(k,h,n,html)=>'<section class="lsec" data-k="'+k+'" data-n="'+n+'">'+(h?'<h3 class="th3">'+h+'</h3>':'')+html+'<button type="button" class="vm"></button></section>';
const lstPanes=(k,cur,fin,vc,vf,inv,dot)=>{const t=LST[k]||(LST[k]={q:'',o:{}}),on=t.tab||'c';
  return segHTML('segl',[['c','En curso'+(dot?'<u class="segd"></u>':'')],['f',k==='t'?'Terminados':'Terminadas']],on)
    +'<div class="lpane" data-p="c"'+(on==='c'?'':' hidden')+'>'+inv+(cur.length?lstSec('c','',4,cur.join('')):vc)+'</div>'
    +'<div class="lpane" data-p="f"'+(on==='f'?'':' hidden')+'>'+(fin.length?lstSec('f','',4,fin.join('')):vf)+'</div>'};
/* E-157 · cabecera fija: agrupa arriba los bloques dados y la lista pasa por debajo */
const fijar=(...els)=>{const h=document.createElement('div');h.className='fijo';els[0].before(h);h.append(...els.filter(Boolean));return h};
function lstInit(key){const st=LST[key]||(LST[key]={q:'',o:{}}),i=$('#lsq'),no=document.createElement('p');no.className='rkn';no.hidden=true;app.appendChild(no);
  const NM={c:'En curso',f:key==='t'?'Terminados':'Terminadas'};
  const f=()=>{const q=norm2(st.q.trim()),act=st.tab||'c',cnt={c:0,f:0};
    app.querySelectorAll('.lpane').forEach(P=>{const pk=P.dataset.p;
      P.querySelectorAll('.lsec').forEach(s=>{const C=[...s.querySelectorAll('[data-r],[data-t]')],n=+s.dataset.n,ab=st.o[s.dataset.k],b=s.querySelector('.vm');let v=0;
        C.forEach((c,j)=>{c.hidden=q?!norm2(c.querySelector('b').textContent).includes(q):!ab&&j>=n;if(!c.hidden)v++});cnt[pk]+=v;s.hidden=!!q&&!v;b.hidden=!!q||C.length<=n;b.textContent=ab?'Ver menos ⌃':'Ver más ('+(C.length-n)+') ⌄'});
      P.querySelectorAll('.card.inv').forEach(c=>{c.hidden=!!q&&!norm2(c.querySelector('.invt b').textContent).includes(q);if(!c.hidden)cnt[pk]++})});
    const o=act==='c'?'f':'c';no.hidden=!q||cnt[act]>0;no.textContent=cnt[o]>0?'Solo hay coincidencias en '+NM[o]+'.':'Sin coincidencias.'};
  app.querySelectorAll('.lsec .vm').forEach(b=>b.onclick=()=>{const s=b.parentNode,k=s.dataset.k;st.o[k]=!st.o[k];f();if(!st.o[k])s.scrollIntoView({block:'start'})});
  fijar(app.querySelector('.lstop'),app.querySelector('#rn,#tn'),app.querySelector('.segl'));
  segInit(app.querySelector('.segl'),st.tab||'c',k=>{st.tab=k;app.querySelectorAll('.lpane').forEach(P=>{P.hidden=P.dataset.p!==k});f()},0);
  i.value=st.q;i.oninput=()=>{st.q=i.value;f()};f()}
const miFila=(sc,row)=>{if(!sc||!row)return;const go=()=>{const a=sc.getBoundingClientRect(),b=row.getBoundingClientRect(),v=Math.min(a.bottom,innerHeight-90);if(b.bottom>v)sc.scrollTop+=b.top-a.top-2*b.height};requestAnimationFrame(go)};
let HAB={};
/* E-80 · Ligas y torneos de un jugador */
let PL=null,PTOR=[],TBACK='torneos';
function tAbrir(id,back){TID=id;TTAB='p';TRD={};TBACK=back;go('torneo');app.scrollTop=0}
function plAbrir(tipo,lista){const mine=S.profile===S.me||S.profile===meId(),f=S.friends.find(x=>x.id===S.profile)||{};
  PL={tipo,lista,mine,nom:f.name||'',ids:mine?[meId(),S.uid]:[S.profile]};go('plist');app.scrollTop=0}
async function torDe(uid){
  const fila=r=>({...r.datos,up:1,ro:r.creador!==S.uid,fin:r.finalizado?Date.parse(r.finalizado):0});
  try{const q=await sb.rpc('torneos_de',{p_user:uid});if(!q.error&&q.data)return q.data.map(fila);
    /* sin la función en Supabase: solo los torneos que yo ya puedo ver */
    const d=await sb.from('torneos').select('id,creador,datos,finalizado');
    return (d.data||[]).filter(r=>r.creador===uid||(r.datos.pl||[]).some(p=>p.id===uid)).map(fila)}catch(e){return[]}}
async function torPerfil(f,mine){
  let L;if(mine){try{await tCargar()}catch(e){}L=tL().filter(tVis)}else L=AUTH==='user'&&isUuid(f.id)?(await torDe(f.id)).filter(t=>t.perfil!==false):[];
  const el=document.getElementById('pktr');if(!el||view!=='profile'||(!mine&&S.profile!==f.id))return;
  if(!mine)PTOR=L;
  L=[...L].sort((a,b)=>!!a.fin-!!b.fin);
  el.innerHTML=L.length?L.slice(0,1).map(t=>'<div class="rkp2" data-pt="'+t.id+'"><span class="rki"><span class="rkem">'+t.sy+'</span></span><span class="rkb2"><span class="rkt"><b>'+esc(t.n)+'</b>'+(t.fin?'':'<i class="rkch">Activo</i>')+'</span><small class="rkts">'+t.m.length+(t.m.length>1?' rondas':' ronda')+' · '+t.pr.length+' parejas</small></span><span class="rkg">'+rkSv('<path d="M9 5.5 15.5 12 9 18.5"/>',22,2.2)+'</span></div>').join('')
    :'<span style="color:var(--mute)">'+(mine?'Todavía no estás en ningún torneo.':'No hay torneos que mostrar.')+'</span>';
  el.querySelectorAll('[data-pt]').forEach(b=>b.onclick=e=>{if(e.target.closest('.rkg'))plAbrir('t',L);else tAbrir(b.dataset.pt,'profile')})}
function plist(){
  if(!PL)return go('home');
  const T=PL.tipo==='t',tit=(T?'Torneos':'Ligas'),L=T?(PL.mine?tL():PL.lista):PL.lista.map(id=>RK.rs.find(r=>r.id===id)).filter(Boolean);
  const sec=(h,l)=>l.length?'<h3 class="th3">'+h+'</h3>'+l.map(t=>tCard(t,PL.ids)).join(''):'';
  app.innerHTML='<div class="top"><button id="b">‹ Atrás</button><h2>'+(PL.mine?'Mis '+tit.toLowerCase():tit+' de '+esc(PL.nom))+'</h2></div>'
    +(T?sec('Torneos en curso',L.filter(t=>!t.fin))+sec('Torneos pasados',L.filter(t=>t.fin)):L.map(r=>rkCard(r,PL.mine?S.uid:PL.ids[0])).join(''));
  $('#b').onclick=()=>go('profile');
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tAbrir(b.dataset.t,'plist'));
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{RKSEL=b.dataset.r;RKTAB='c';RKBACK='plist';go('ranking')})}
const rkUltL=r=>Math.max(0,...(RK.ps||[]).filter(p=>p.liga===r.id).map(p=>p.t));
const rkSecs=(l,inv)=>{const fin=l.filter(r=>r.finalizado).sort((a,b)=>(b.cerrada||0)-(a.cerrada||0)),cur=l.filter(r=>!r.finalizado).sort((a,b)=>rkUltL(b)-rkUltL(a)),c=x=>x.map(r=>rkCard(r));
  return lstPanes('l',c(cur),c(fin),'<p class="rkn">'+(l.length?'No tienes ligas en curso.':'Todavía no estás en ninguna liga.')+'</p>','<p class="rkn">Aún no ha terminado ninguna.</p>',inv,!!inv)};
function rankings(){
  const mine=RK.rs.filter(r=>rkAct(r).some(m=>m.user_id===S.uid)&&!(r.finalizado&&estaOculto('liga',r.id))),inv=rkInv();
  app.innerHTML=lstTop('Mis ligas')+'<button id="rn" class="rkcr" type="button"><span class="rkpl">'+rkSv('<path d="M12 5.5v13M5.5 12h13"/>',14,2.6)+'</span>Crear nueva liga</button>'
  +(RKERR?'<div class="card"><div class="uxe mid"><b>No se han podido cargar tus ligas</b><span>Revisa tu conexión.</span><button type="button" id="rkre">Reintentar</button></div></div>':'')
  +(RKERR&&!mine.length&&!inv.length?'':rkSecs(mine,inv.map(m=>{const r=RK.rs.find(x=>x.id===m.liga)||{id:m.liga},M=RK.ms.filter(x=>x.liga===m.liga&&x.estado!=='invitado');return invCard(rkIc(r.id),r.nombre||'Liga',rkTemp(r),M.slice(0,3).map(x=>rkAv(x.user_id,28)),M.length,m.liga)}).join('')));
  $('#rn').onclick=rkNuevo;if(!(RKERR&&!mine.length&&!inv.length))lstInit('l');
  const re=$('#rkre');if(re)re.onclick=async()=>{re.disabled=true;await cargarRankings();if(view==='rankings')rankings()};
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{RKSEL=b.dataset.r;RKTAB='c';RKBACK='rankings';go('ranking')});
  const resp=(id,ok)=>async()=>{app.querySelectorAll('button').forEach(x=>x.disabled=true);const x=await rpcSala('liga_responder',{p_liga:id,p_acepta:ok});if(x&&x.ok===false)toast('No se ha podido responder. Inténtalo otra vez.');await cargarRankings();if(view==='rankings')rankings()};
  app.querySelectorAll('[data-si]').forEach(b=>b.onclick=resp(b.dataset.si,true));app.querySelectorAll('[data-no]').forEach(b=>b.onclick=resp(b.dataset.no,false));
  cargarRankings().then(ch=>{if(ch&&view==='rankings'&&!document.querySelector('.ov'))rankings()})}
function rkNuevo(){
  const amigos=live().filter(f=>!f.gen&&f.id!==meId()&&isUuid(f.id));let sel=[],conT=false,durN='1',unit='dias',pub=false,emo=RK_EMO[Math.floor(Math.random()*RK_EMO.length)];
  const CK=rkSv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16,2.8),CH=rkSv('<path d="M6 9l6 6 6-6"/>',18,2.4),XI=rkSv('<path d="M6 6l12 12M18 6L6 18"/>',18,2.6),
    UN={dias:'Días',meses:'Meses',minutos:'Minutos'},MULT={minutos:1,dias:1440},
    PEN='<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
    ov=h=>{const e=document.createElement('div');e.className='ov c rkcr2';e.innerHTML='<div class="mp"><div class="mpi">'+h+'</div></div>';document.body.appendChild(e);return e};
  const tit=(ic,t,x)=>'<div class="cr2t">'+rkSv(ic,22,1.9)+'<b>'+t+'</b>'+(x||'')+'</div>';
  const d=ov('<div class="cr2h">'+rkSv(RKG.tr,30,1.8)+'<h2>Crear liga</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+XI+'</button></div>'
   +'<div class="cr2b">'
   +'<div class="cr2s">'+tit(PEN,'Nombre de la liga')+'<div class="cr2n1"><button type="button" class="cr2sy" id="rksy" aria-label="Cambiar símbolo de la liga"><span id="rksye"></span><i class="cr2pen">'+rkSv(PEN,11,2.6)+'</i></button><input id="rkn" maxlength="30" placeholder="Ej. Liga de los amigos" autocomplete="off"></div></div>'
   +'<div class="cr2s">'+tit(RKG.pe,'Participantes','<small>(mínimo 4)</small>')+'<div class="cr2pl" id="rkpl"></div><button type="button" class="cr2inv" id="rkinv">'+rkSv('<path d="M12 5.5v13M5.5 12h13"/>',18,2.5)+'Invitar jugadores</button></div>'
   +'<div class="cr2s">'+tit('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14" r=".9" fill="currentColor"/><circle cx="12" cy="14" r=".9" fill="currentColor"/><circle cx="15.5" cy="14" r=".9" fill="currentColor"/>','Duración',help('duracion'))+'<div class="cr2r" id="rkd"></div><div id="rkm"></div></div>'
   +'<p id="rke" class="cr2e"></p><button type="button" class="cr2ok" id="ok">Crear liga</button></div>');
  const q=x=>d.querySelector(x),chip=(t,on,a)=>'<button type="button" class="cr2c'+(on?' on':'')+'" '+a+'>'+(on?CK:'')+t+'</button>';
  const pinta=()=>{
    q('#rksye').textContent=emo;
    q('#rkpl').innerHTML='<div class="cr2pp me">'+rkAv(S.uid,36)+'<b>Tú</b></div>'+sel.map(id=>'<div class="cr2pp">'+rkAv(id,36)+'<b>'+esc(rkNom(id))+'</b></div>').join('');
    q('#rkd').innerHTML=chip('Sin temporada',!conT,'data-m="0"')+chip('Con temporada',conT,'data-m="-1"');
    /* el desplegable se abre justo debajo del botón, sin saltar a otro menú */
    q('#rkm').innerHTML=conT?'<div class="cr2dr cr2un"><input id="rkdn" class="cr2dn" type="text" inputmode="numeric" maxlength="3" value="'+durN+'" aria-label="Duración de cada temporada"><div class="cr2r">'+Object.keys(UN).map(k=>chip(UN[k],unit===k,'data-n="'+k+'" aria-pressed="'+(unit===k)+'"')).join('')+'</div></div>':'';
    d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{conT=+b.dataset.m!==0;pinta()});
    d.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{unit=b.dataset.n;pinta()});
    if(q('#rkdn'))q('#rkdn').oninput=e=>{durN=e.target.value.replace(/\D/g,'').slice(0,3);e.target.value=durN}};
  q('#cx').onclick=()=>d.remove();
  /* símbolo: cuadrícula de emojis (lista cerrada, sin teclado) */
  q('#rksy').onclick=()=>{
    const e=ov('<div class="cr2h"><h2>Elige un símbolo</h2><button type="button" class="cr2x" id="ex" aria-label="Cerrar">'+XI+'</button></div><div class="cr2b"><div class="cr2eg">'+RK_EMO.map(m=>'<button type="button" class="cr2em'+(m===emo?' on':'')+'" data-sy="'+m+'">'+m+'</button>').join('')+'</div></div>');
    e.querySelector('#ex').onclick=()=>e.remove();
    e.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{emo=b.dataset.sy;e.remove();pinta()})};
  q('#rkinv').onclick=()=>{
    const e=ov('<div class="cr2h"><h2>Invitar jugadores</h2><button type="button" class="cr2x" id="ix" aria-label="Cerrar">'+XI+'</button></div><div class="cr2b"><div id="il" class="cr2fl"></div><button type="button" class="cr2ok" id="ik">Listo</button></div>');
    const pl=()=>{e.querySelector('#il').innerHTML=amigos.length?amigos.map(f=>{const on=sel.includes(f.id);return '<div class="cr2f'+(on?' on':'')+'">'+rkAv(f.id,40)+'<b>'+esc(f.name)+'</b><button type="button" class="cr2c'+(on?' on':'')+'" data-i="'+f.id+'">'+(on?CK+'Invitado':'Invitar')+'</button></div>'}).join(''):'<p class="cr2n">Necesitas amigos con cuenta para crear una liga.</p>';
      e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=sel.indexOf(b.dataset.i);if(i>=0)sel.splice(i,1);else sel.push(b.dataset.i);pl();pinta();const pp=q('#rkpl');if(pp)pp.scrollLeft=pp.scrollWidth})};
    pl();e.querySelector('#ix').onclick=e.querySelector('#ik').onclick=()=>e.remove()};
  q('#ok').onclick=async()=>{const n=q('#rkn').value.trim().replace(/\s+/g,' '),er=q('#rke'),dn=parseInt(durN,10);
    if(!n){er.textContent='Ponle un nombre a la liga.';return}
    if(nombreOfensivo(n)){er.textContent='Ese nombre no está permitido.';return}
    if(conT&&!(dn>=1)){er.textContent='Pon cuánto dura cada temporada.';return}
    if(conT&&(unit==='meses'?dn>12:dn*MULT[unit]>525600)){er.textContent='Una temporada no puede durar más de un año.';return}
    if(sel.length<3){er.textContent='Hacen falta al menos 4 participantes, contándote a ti.';return}
    q('#ok').disabled=true;const r=await rpcSala('liga_crear2',{p_nombre:n,p_invitados:[...sel],p_dur:conT?dn:null,p_unidad:conT?unit:null,p_publico:pub});
    if(r&&r.ok===false){q('#ok').disabled=false;er.textContent='No se ha podido crear. Revisa tu conexión.';return}
    if(typeof r==='string'){S.rks=S.rks||{};S.rks[r]=emo;RKS[r]=emo;save();await rpcSala('liga_simbolo_poner',{p_liga:r,p_simbolo:emo})}
    d.remove();await cargarRankings();RKSEL=r;RKTAB='c';RKBACK='rankings';go('ranking')};
  pinta()}

/* ===== E-46 · Introducir partida manual (partidas jugadas sin la app) ===== */
/* E-137 · − número + con «Juegos ⇄ Vacas» (partida manual y resultado de torneo) */
const uNom=u=>u==='vacas'?'Vacas':'Juegos';
const mstHTML=(v,i,u,cl)=>'<div class="mst'+(cl?' '+cl:'')+'"><button type="button" class="mstb" data-d="-1" data-i="'+i+'" aria-label="Quitar">−</button><span class="mstc"><button type="button" class="mstu">'+uNom(u)+' ⇄</button><strong data-v="'+i+'">'+v+'</strong></span><button type="button" class="mstb" data-d="1" data-i="'+i+'" aria-label="Sumar">+</button></div>';
function rkManual(r){
  const mem=rkAct(r).map(m=>m.user_id).sort((a,b)=>(b===S.uid)-(a===S.uid)),T=[null,null,null,null],nmo=id=>id===S.uid?'Tú':rkNom(id);
  const M=[0,0];let U='juegos';const CH=rkSv('<path d="M6 9l6 6 6-6"/>',18,2.4),XI=rkSv('<path d="M6 6l12 12M18 6L6 18"/>',18,2.6);
  const ov=h=>{const e=document.createElement('div');e.className='ov c rkcr2 rkmn';e.innerHTML='<div class="mp"><div class="mpi">'+h+'</div></div>';document.body.appendChild(e);return e};
  const slot=i=>{const id=T[i];return '<button type="button" class="mnp'+(id?' has':'')+'" data-i="'+i+'">'+(id?'<span class="pbav">'+rkAv(id,32)+'</span><span class="pbn">'+esc(nmo(id))+'</span>':'<span class="pbn ph">Elige jugador</span>')+CH+'</button>'};
  const box=(k,t,a)=>'<div class="mnt '+k+'"><b class="tt">'+t+'</b><div class="mnr">'+slot(a)+slot(a+1)+'</div>'+mstHTML(M[a/2],a/2,U)+'</div>';
  const d=ov('<div class="cr2h"><h2>Partida manual</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+XI+'</button></div><div class="cr2b"><div id="mnb" class="mnb"></div><button type="button" class="mns" id="mns" disabled>Guardar resultado</button></div>');
  const q=x=>d.querySelector(x);
  const fit=()=>d.querySelectorAll('.mnp .pbn:not(.ph)').forEach(el=>{let fs=16;el.style.fontSize=fs+'px';while(el.scrollWidth>el.clientWidth+0.5&&fs>11){fs-=.5;el.style.fontSize=fs+'px'}});
  const pinta=()=>{q('#mnb').innerHTML=box('tb','Equipo azul',0)+box('ta','Equipo rojo',2);q('#mns').disabled=!T.every(Boolean)||M[0]===M[1];
    d.querySelectorAll('.mnp').forEach(b=>b.onclick=()=>pick(+b.dataset.i));
    d.querySelectorAll('.mstb').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;M[i]=Math.min(99,Math.max(0,M[i]+ +b.dataset.d));pinta()});
    d.querySelectorAll('.mstu').forEach(b=>b.onclick=()=>{U=U==='juegos'?'vacas':'juegos';pinta()});fit()};
  const pick=i=>{
    const where=id=>T.indexOf(id);
    const row=id=>{const j=where(id),t=j<0?-1:j>>1;return '<button type="button" class="psr'+(t===0?' tb':t===1?' ta':'')+(j===i?' on':'')+'" data-id="'+id+'">'+rkAv(id,52)+'<span class="psn"><b>'+esc(nmo(id))+'</b>'+(id===S.uid||j>=0?'<small>'+[id===S.uid?'Tú':'',j>=0?(t?'Equipo rojo':'Equipo azul'):''].filter(Boolean).join(' · ')+'</small>':'')+'</span></button>'};
    const placed=mem.filter(id=>where(id)>=0&&id!==S.uid).sort((a,b)=>where(a)-where(b)),free=mem.filter(id=>where(id)<0&&id!==S.uid);
    const h=(mem.includes(S.uid)?row(S.uid):'')+placed.map(row).join('')+free.map(row).join('');
    const p=document.createElement('div');p.className='ov c';
    p.innerHTML='<div class="mp pkr"><div class="pkr-bar"><button type="button" class="csback">‹ Atrás</button><b>Escoger jugador</b></div><div class="mpi"><div class="ps-list">'+h+'</div></div></div>';
    document.body.appendChild(p);
    p.onclick=e=>{if(e.target===p)p.remove()};p.querySelector('.csback').onclick=()=>p.remove();
    p.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id,j=where(id);if(j>=0&&j!==i)T[j]=null;T[i]=id;p.remove();pinta()})};
  q('#cx').onclick=()=>d.remove();
  pinta();
  {const w=d;[q('#mns')].forEach(b=>b.onclick=async()=>{
      if(!T.every(Boolean)||M[0]===M[1])return;if(!T.includes(S.uid))return toast('No puedes guardar el resultado de una partida en la que no has jugado.',3600);
      b.disabled=true;const W=M[0]>M[1]?0:1,g=[T[2*W],T[2*W+1]],p=[T[2-2*W],T[3-2*W]];
      const arg={p_pid:'man-'+uid(),p_liga:r.id,p_gan:g,p_per:p,p_g:[M[W],M[1-W]],p_u:U};
      const guardar=async forzar=>{b.disabled=true;
      const x=await rpcSala('liga_manual',forzar?{...arg,p_forzar:true}:arg);
      if(x&&x.ok===false){w.querySelectorAll('button').forEach(y=>y.disabled=false);
        if(x.motivo==='otra'){pAviso(x);return}
        if(x.motivo==='repetida'){dlg('Ya apuntada hace '+Math.max(1,x.min)+' min',{cancel:1,cr:1,ok:'Apuntar igualmente'},()=>guardar(1));document.body.lastElementChild.style.zIndex=70;return} // por delante de la partida manual
        toast(x.motivo==='no_jugaste'?'No puedes guardar el resultado de una partida en la que no has jugado.':x.motivo==='sin_temporada'?'No hay temporada en curso en esta liga.':'No se ha podido guardar la partida. Revisa tu conexión.',3600);return}
      w.remove();d.remove();await cargarRankings();RKTAB='g';if(view==='ranking'&&RKSEL===r.id)ranking();
      toast('Partida añadida a la liga.',3000)};
      guardar()})};
  pinta()}

function ranking(){
  const r=RK.rs.find(x=>x.id===RKSEL);if(!r){go('rankings');return}
  const ms=RK.ms.filter(m=>m.liga===r.id&&m.estado!=='salido'),act=rkAct(r),yo=act.find(m=>m.user_id===S.uid),org=yo&&yo.rol!=='jugador'&&!r.finalizado,fl=r.finalizado?rkFinL(r):null;
  const sn=rkSeason(r),av=rkAviso(r);rkVisto(r);
  if(av&&sn.e==='fin')setTimeout(()=>{if(view!=='ranking'||RKSEL!==r.id)return;const g=rkGan(r,sn.t);dlg('Temporada '+sn.t.n+' terminada. '+(g?'Ganó '+(g.id===S.uid?'Tú':rkNom(g.id))+'.':'Sin ganador.'),{ok:'Vale'},()=>{})},60);
  const tag=m=>m.rol==='creador'?'Creador':m.rol==='organizador'?'Organizador':'',vac=t=>'<div class="card"><p style="margin:0;color:var(--mute)">'+t+'</p></div>';
  const tabs=[['c',rkSv(RKG.tr,28,1.6),'Tabla'],['h',rkSv(RKG.hi,28,1.6),'Historial'],['p',rkSv(RKG.pe,28,1.6),'Jugadores'],['g',rkSv(RKG.pa,28,1.6),'Partidas']];
  let body='';
  if(RKTAB!=='g'||!org)RKDEL=false;
  const CARD=(head,inner,foot)=>'<div class="card rkcard">'+(head||'')+'<div class="rkscl rkscr" data-k="'+r.id+RKTAB+'">'+inner+'</div>'+(foot||'')+'</div>';
  const PENI='<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>';
  if(RKTAB==='c'){const L=rkPts(r),pos=L.findIndex(m=>m.id===S.uid)+1,me=L[pos-1]||{pts:0,pj:0,cl:false};let foot='';if(!r.finalizado&&(sn.e==='sin'||sn.e==='fin')){const nx=sn.e==='sin'?1:sn.t.n+1;foot=org?(act.length>=4?'<button class="cr" id="rkt" type="button" style="width:100%;margin-top:10px">Comenzar temporada '+nx+'</button>':'<small style="display:block;margin-top:8px;color:var(--mute)">Hacen falta 4 participantes aceptados para comenzar (ahora hay '+act.length+').</small>'):'<div class="rkesp">'+(sn.e==='sin'?'Esperando que comience la temporada 1':'Esperando nueva temporada.')+'</div>'}
    const gf=fl?fl.g:sn.e==='fin'?rkGan(r,sn.t):null,vacio=(sn.e==='sin'||sn.e==='fin')&&!L.some(m=>m.pj),filas=vacio?'<p class="rkn0">Sin partidas todavía.</p>':rkPos(L).map(m=>{let h=rkRow(m);if(gf&&m.id===gf.id)h=h.replace('class="rkf','class="rkf rkwr').replace(/(<span class="rknm">.*?<\/span>)/,'<span class="rkcol">$1<i class="rkgan">GANADOR</i></span>');return h}).join('');
  body=CARD('<div class="rkcl"><b>Clasificación</b><span role="button" tabindex="0" class="rkq" id="rkq" aria-label="Cómo se calculan los puntos">'+rkSv('<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 2"/><circle cx="12" cy="16.9" r=".7" fill="currentColor"/>',28,1.8)+'</span></div>',filas,foot)}
  else if(RKTAB==='h'){const fin=rkTs(r).filter(x=>x.fin<=rkNow()).reverse();
    const hc=t=>{const g=rkGan(r,t),l=rkPos(rkPts(r,t)),w=g&&l.find(m=>m.id===g.id),ab=!!HAB[r.id+t.n];
      return '<div class="card hc"><div role="button" tabindex="0" data-th="'+t.n+'"><span class="hh"><i>Temporada '+t.n+'</i><b>'+rkPer(t)+'</b></span><span class="hw"'+(ab?' hidden':'')+'>'+(w?hCopa(rkRow(w)):'<span class="rkn0">'+(l.some(x=>x.pj)?'Sin ganador':'Sin partidas')+'</span>')+'</span></div><div class="hb"'+(ab?'':' hidden')+'>'+(l.length?l.map(m=>{let h=rkRow(m);if(!g||m.id!==g.id)return h;h=hCopa(h);return m.id!==S.uid?h.replace('class="rkf','class="rkf rkwr'):h}).join(''):'<p class="rkn0">No hubo partidas.</p>')+'</div></div>'};
    const em=!r.meses?'Esta liga no tiene temporadas.':fin.length?'':'Aún no hay temporadas terminadas.';
     body=em?CARD('<div class="rkcl"><b>Historial</b></div>','<p class="rkn0">'+em+'</p>'):'<div class="rkscr hist" data-k="'+r.id+'h">'+fin.map(hc).join('')+'</div>'}
  else if(RKTAB==='p'){const wins={};if(r.meses)rkTs(r).filter(x=>x.fin<=rkNow()).forEach(t=>{const g=rkGan(r,t);if(g)wins[g.id]=(wins[g.id]||0)+1});
    const puede=m=>org&&!r.finalizado&&m.user_id!==S.uid&&m.rol!=='creador'&&(m.estado==='invitado'||m.rol==='jugador'||yo.rol==='creador');
    const rows=ms.map(m=>{const inv=m.estado==='invitado';return '<div class="rkf rkfp'+(inv?' off':'')+'">'+rkAv(m.user_id,38)+'<span class="rkn2"><span class="rknm">'+(m.user_id===S.uid?'Tú':esc(rkNom(m.user_id)))+'</span>'+rkRol(m)+'</span>'+(puede(m)?'<button type="button" class="rked" data-ed="'+m.user_id+'" aria-label="Editar jugador">'+rkSv(PENI,18,2)+'</button>':'')+(inv?'':'<span class="rkel"><small>ELO</small><b>'+rkElo(m.user_id)+'</b></span>'+(r.meses?'<span class="rktr rktp"><span class="rkti">'+rkCopa(22)+'<b>'+(wins[m.user_id]||0)+'</b></span></span>':''))+'</div>'}).join('');
    body=CARD('',rows,(org&&!r.finalizado?'<button class="ghost" id="rki" type="button" style="margin-top:10px;width:100%">Invitar jugadores</button>':''))}
  else{const ps=rkPsT(r).slice().sort((a,b)=>b.t-a.t);
    const hd='<div class="rkcl rkph"><span></span><b>'+(r.meses&&sn.t?'Temporada '+sn.t.n:'Partidas')+'</b>'+(org&&ps.length?'<button type="button" class="rkdt'+(RKDEL?' on':'')+'" id="rkdt" aria-label="Eliminar partidas">'+rkSv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5h6V7"/>',20,1.9)+'</button>':'<span></span>')+'</div>';
    body=CARD(hd,ps.length?ps.map(rkPartida).join(''):'<p class="rkn0">'+(sn.e==='sin'?'La temporada aún no ha comenzado.':r.meses?'Aún no hay partidas en esta temporada.':'Aún no hay partidas.')+'</p>')}
  const prev=app.querySelector('.rkscr'),pk=prev&&prev.dataset.k,pst=prev?prev.scrollTop:0;
  app.innerHTML='<div class="rkhd"><button id="b" class="rkb" type="button" aria-label="Atrás">'+rkSv('<path d="M14.5 5.5 8 12l6.5 6.5"/>',24,2.5)+'</button><div class="rkhn">'+rkIc(r.id)+'<h2 class="rktt'+(r.nombre.length>22?' lg xl':r.nombre.length>15?' lg':'')+'" id="rktt">'+esc(r.nombre)+'</h2></div>'+(yo?'<button id="rks" class="rkb" type="button" aria-label="Ajustes de la liga">'+ICO_GEAR+'</button>':'<span class="rkb" style="visibility:hidden"></span>')+'</div><div class="rkpill'+(r.finalizado?' po':sn.e==='fin'?' pf':sn.e==='sin'?' ps':'')+'">'+(r.finalizado?'● Finalizada':sn.e==='fin'?'● Temporada '+sn.t.n+' finalizada':sn.e==='sin'?'● Sin comenzar':rkTempP(r))+'</div>'
  +(fl?(fl.g?rkPlaca(fl.g,0,'Ganador'+(fl.t?' · Temporada '+fl.t.n:'')):''):sn.e==='fin'&&rkGan(r,sn.t)?rkPlaca(rkGan(r,sn.t),sn.t.n):'')
  +(yo&&!r.finalizado&&sn.e!=='fin'?'<div class="rkbr"><button id="rkjug" type="button" class="rkjg'+(sn.e==='sin'?' ap':'')+'">Jugar partida</button><button id="rkman" type="button" class="rkin'+(sn.e==='sin'?' ap':'')+'"><span class="rkpl">'+rkSv('<path d="M12 5.5v13M5.5 12h13"/>',12,2.8)+'</span>Introducir resultado</button></div>':'')
  +segHTML('segt',tabs.map(t=>[t[0],'<span>'+t[1]+'</span>'+t[2]]),RKTAB)+body+(fl?'<p class="rksolo">Liga finalizada. Solo consulta.</p>':'');
  {const t=$('#rktt');if(t&&!t.classList.contains('lg')){let fs=30;t.style.fontSize=fs+'px';while(t.scrollWidth>t.clientWidth+0.5&&fs>17){fs-=1;t.style.fontSize=fs+'px'}}}
  $('#b').onclick=()=>go(RKBACK==='profile'||RKBACK==='plist'?RKBACK:'rankings');
  if($('#rkdt'))$('#rkdt').onclick=()=>{RKDEL=!RKDEL;ranking()};
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>dlg('¿Eliminar esta partida? Se quitarán sus puntos de la liga y se recalcularán los ELO.',{cancel:1,ok:'Eliminar',cr:1},async()=>{
    const x=await rpcSala('liga_partida_eliminar',{p_liga:r.id,p_pid:b.dataset.del});
    if(x&&x.ok===false)toast(x.motivo==='permiso'?'Solo el creador y los organizadores pueden eliminar partidas.':'No se ha podido eliminar la partida. Revisa tu conexión.',3400);
    await cargarRankings();if(view==='ranking'&&RKSEL===r.id)ranking()}));
  if(sn.e==='curso'&&sn.t.fin-rkNow()<2.16e7){const k=r.id;setTimeout(()=>{if(view==='ranking'&&RKSEL===k&&!document.querySelector('.ov'))ranking()},Math.max(500,sn.t.fin-rkNow()+800))}
  if($('#rkjug'))$('#rkjug').onclick=()=>{if(sn.e==='sin'||sn.e==='fin'){(sn.e==='sin'?toast('Sin comenzar.',2000):dlg('La temporada ha terminado. Un organizador debe comenzar la siguiente para poder añadir partidas.',{ok:'Vale'},()=>{}));return}
    if(S.game){dlg('Ya tienes una partida a medias. Termínala o abandónala antes de empezar otra.',{});return}
    if(act.length<4){dlg('Hacen falta 4 participantes aceptados para jugar una partida de liga.',{});return}
    rkAviso10([r.id],()=>partidaLiga([r.id]))};
  if($('#rkman'))$('#rkman').onclick=()=>{if(sn.e==='sin'||sn.e==='fin'){(sn.e==='sin'?toast('Sin comenzar.',2000):dlg('La temporada ha terminado. Un organizador debe comenzar la siguiente para poder añadir partidas.',{ok:'Vale'},()=>{}));return}rkManual(r)};
  segInit(app.querySelector('.segt'),RKTAB,k=>{RKPREV=RKTAB;RKTAB=k;ranking()},0,RKPREV);RKPREV=null;
  if($('#rkq'))$('#rkq').onclick=()=>{const v=rkVer(r,rkSeason(r).t),tramo=(t,n)=>'<div class="rkex"><h3>'+t+'</h3><p class="g">Victoria<b>+'+n+'</b></p><p class="p">Derrota<b>−2</b></p></div>';
    const d=overlay('<h2 style="text-align:center">¿Cómo se calculan tus puntos?</h2>'+(v>=3?tramo('Primeras 10 victorias',5)+tramo('A partir de la 11ª victoria',3)+'<p class="rkfn">Clasificas a partir de '+rkMin(v)+' partidas. Si hay empate, manda el enfrentamiento directo, después el porcentaje de victorias y después el ELO.</p>':(v===1?'<div class="rkfor"><span class="rkfl">Puntos</span><span class="rkeq">=</span><span class="rkfr"><span>Victorias × 3</span><span>Partidas jugadas</span></span></div>':'<p class="rkfn">La media se corrige por partidas jugadas y jugar más suma un pequeño bonus.</p><div class="rkfor rkf2"><span class="rkfl">Puntos</span><span class="rkeq">=</span><span class="rkfr"><span>3(v + 2)</span><span>p + 4</span></span><span class="rkfg"><span class="rkfm">+</span><span class="rkfr"><span>0,4p</span><span>p + 15</span></span></span></div>')+'<p class="rkfn">v = victorias · p = partidas</p><p class="rkfn">Hacen falta al menos <b>'+RK_MIN+' partidas jugadas</b> para entrar en la clasificación.</p>')+'<button class="cr pri" id="cx" type="button">Entendido</button>');d.querySelector('#cx').onclick=()=>d.remove()};
  {const sc=app.querySelector('.rkscr');if(sc){if(sc.dataset.k===pk)sc.scrollTop=pst;else if(RKTAB==='c')miFila(sc,sc.querySelector('.rkf.me'))}}
  if($('#rkt'))$('#rkt').onclick=()=>{const nx=sn.e==='sin'?1:sn.t.n+1;dlg('¿Comenzar la temporada '+nx+'? Durará '+rkDurTxt(r)+'.',{cancel:1,ok:'Comenzar'},async()=>{
    const x=await rpcSala('liga_comenzar_temporada',{p_liga:r.id}),MT={permiso:'Solo los organizadores pueden comenzar la temporada.',pocos:'Hacen falta 4 participantes aceptados.',en_curso:'Ya hay una temporada en curso.',finalizado:'La liga está finalizada.'};
    if(x&&x.ok===false)toast(MT[x.motivo]||'No se ha podido comenzar. Revisa tu conexión.',3400);
    await cargarRankings();if(view==='ranking'&&RKSEL===r.id)ranking()})};
  app.querySelectorAll('[data-th]').forEach(b=>{const h=b.nextElementSibling,k=r.id+b.dataset.th,tg=()=>{h.hidden=!h.hidden;HAB[k]=!h.hidden;b.querySelector('.hw').hidden=!h.hidden};b.onclick=tg;const p=h.querySelector('.h1')||h.querySelector('.rkf');if(p){p.style.cursor='pointer';p.onclick=tg}});
  if($('#rks'))$('#rks').onclick=()=>rkAjustesDlg(r);
  app.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>rkEditarDlg(r,ms.find(m=>m.user_id===b.dataset.ed)));
  if($('#rki'))$('#rki').onclick=()=>rkInvitarDlg(r,()=>{if(view==='ranking')ranking()})}

/* ===== E-47 · Ajustes del ranking: mismo menú que «Crear ranking» (sin participantes: se editan desde la pestaña Participantes) ===== */
const rkOv=h=>{const e=document.createElement('div');e.className='ov c rkcr2';e.innerHTML='<div class="mp"><div class="mpi">'+h+'</div></div>';document.body.appendChild(e);return e};
const RKX_I=rkSv('<path d="M6 6l12 12M18 6L6 18"/>',18,2.6),RKPEN='<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>';
const rkOvF=h=>{const e=rkOv(h);e.addEventListener('click',ev=>{if(ev.target===e)e.remove()});return e}; /* E-112: tocar fuera cierra */
function rkAjustesDlg(r){
  const yo=rkAct(r).find(m=>m.user_id===S.uid);if(!yo)return;
  if(r.finalizado){quitarDlg('liga',r.id,r.nombre,()=>go('rankings'));return}
  const org=yo.rol!=='jugador'&&!r.finalizado,CK=rkSv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16,2.8);
  const hdr='<div class="cr2h"><span class="cr2gi">'+ICO_GEAR+'</span><h2>Ajustes</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+RKX_I+'</button></div>';
  const AB=r.finalizado?'':'<button type="button" class="cr2ab" id="rkl">Abandonar liga</button>';
  if(!org){
    const d=rkOvF(hdr+'<div class="cr2b"><p class="cr2n">'+(r.finalizado?'Esta liga está finalizada.':'Solo los organizadores pueden cambiar los ajustes de la liga.')+'</p>'+AB+'</div>');
    d.querySelector('#cx').onclick=()=>d.remove();if(!r.finalizado)d.querySelector('#rkl').onclick=()=>rkAbandonar(r);return}
  const tuvo=rkTs(r).length>0,D={nombre:r.nombre,meses:r.meses||null,pub:!!r.publico,emo:rkSym(r.id)};
  const tit=(ic,t)=>'<div class="cr2t">'+rkSv(ic,22,1.9)+'<b>'+t+'</b></div>';
  const d=rkOvF(hdr+'<div class="cr2b">'
   +'<div class="cr2s">'+tit(RKPEN,'Nombre de la liga')+'<div class="cr2n1"><button type="button" class="cr2sy" id="rksy" aria-label="Cambiar símbolo de la liga"><span id="rksye"></span><i class="cr2pen">'+rkSv(RKPEN,11,2.6)+'</i></button><input id="rkn" maxlength="30" autocomplete="off" placeholder="Nombre de la liga"></div></div>'
   +'<div class="cr2s">'+tit('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14" r=".9" fill="currentColor"/><circle cx="12" cy="14" r=".9" fill="currentColor"/><circle cx="15.5" cy="14" r=".9" fill="currentColor"/>','Duración')+'<div class="cr2r" id="rkd"></div><div id="rkm"></div></div>'
   +'<p id="rke" class="cr2e"></p><button type="button" class="cr2ok" id="ok">Guardar cambios</button><button type="button" class="cr2fin" id="rkfin">Finalizar liga</button>'+AB+'</div>');
  const q=x=>d.querySelector(x),chip=(t,on,a)=>'<button type="button" class="cr2c'+(on?' on':'')+'" '+a+'>'+(on?CK:'')+t+'</button>';
  q('#rkn').value=D.nombre;q('#rkn').oninput=e=>{D.nombre=e.target.value};
  const pinta=()=>{
    q('#rksye').textContent=D.emo;
    if(r.dur_min){q('#rkd').innerHTML='<p class="cr2nt">Cada temporada dura '+rkDurTxt(r)+'. La duración no se puede cambiar.</p>';q('#rkm').innerHTML=''}
    else{q('#rkd').innerHTML=(tuvo?'':chip('Sin temporada',D.meses===null,'data-m="0"'))+chip('Con temporada',D.meses!==null,'data-m="-1"');
      q('#rkm').innerHTML=D.meses!==null?'<div class="cr2dr"><input id="rkdn" class="cr2dn" type="text" inputmode="numeric" maxlength="2" value="'+D.meses+'" aria-label="Meses que dura cada temporada"><div class="cr2dw"><div class="cr2st">Meses</div></div></div>'+(tuvo?'<p class="cr2nt">El cambio vale desde la próxima temporada.</p>':''):'';
      d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const v=+b.dataset.m;D.meses=v===0?null:(D.meses||3);pinta()});
      if(q('#rkdn'))q('#rkdn').oninput=e=>{const t=e.target.value.replace(/\D/g,'').slice(0,2);e.target.value=t;D.meses=t?+t:D.meses}}
  };
  pinta();
  q('#cx').onclick=()=>d.remove();q('#rkl').onclick=()=>rkAbandonar(r);q('#rkfin').onclick=()=>rkFinalizar(r,d);
  q('#rksy').onclick=()=>{
    const e=rkOv('<div class="cr2h"><h2>Elige un símbolo</h2><button type="button" class="cr2x" id="ex" aria-label="Cerrar">'+RKX_I+'</button></div><div class="cr2b"><div class="cr2eg">'+RK_EMO.map(m=>'<button type="button" class="cr2em'+(m===D.emo?' on':'')+'" data-sy="'+m+'">'+m+'</button>').join('')+'</div></div>');
    e.querySelector('#ex').onclick=()=>e.remove();
    e.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{D.emo=b.dataset.sy;e.remove();pinta()})};
  const MA={permiso:'Solo los organizadores pueden cambiar los ajustes.',finalizado:'La liga está finalizada.',nombre:'Ponle un nombre a la liga.',sin_temporadas:'Una liga que ya ha tenido temporadas no puede volver a ser continua.'};
  q('#ok').onclick=async()=>{const n=D.nombre.trim().replace(/\s+/g,' '),e=q('#rke');
    if(!n){e.textContent='Ponle un nombre a la liga.';return}
    if(nombreOfensivo(n)){e.textContent='Ese nombre no está permitido.';return}
    if(!r.dur_min&&D.meses!==null&&!(D.meses>=1&&D.meses<=12)){e.textContent='La temporada dura de 1 a 12 meses.';return}
    q('#ok').disabled=true;const x=await rpcSala('liga_ajustes',{p_liga:r.id,p_nombre:n,p_meses:D.meses,p_publico:D.pub});
    if(x&&x.ok===false){q('#ok').disabled=false;e.textContent=MA[x.motivo]||'No se ha podido guardar. Revisa tu conexión.';return}
    if(D.emo!==rkSym(r.id)){const y=await rpcSala('liga_simbolo_poner',{p_liga:r.id,p_simbolo:D.emo});
      if(y&&y.ok===false)toast('Se guardaron los ajustes, pero no se pudo cambiar el símbolo.',3600);else{S.rks=S.rks||{};S.rks[r.id]=D.emo;RKS[r.id]=D.emo;save()}}
    d.remove();await cargarRankings();toast('Cambios guardados');if(view==='ranking'&&RKSEL===r.id)ranking()}}
/* Finalizar liga (creador y organizadores). El servidor vuelve a comprobarlo todo */
function rkFinalizar(r,aj){
  const curso='Hay una partida en curso que cuenta para esta liga. Finalízala cuando termine.';
  if(S.game&&(S.game.rk||[]).includes(r.id)){toast(curso,3600);return}
  dlg('¿Finalizar «'+r.nombre+'»? La clasificación quedará congelada y ya no se podrán jugar ni añadir partidas. No se puede deshacer.',{cancel:1,ok:'Finalizar'},async()=>{
    const x=await rpcSala('liga_finalizar',{p_liga:r.id});
    if(!x||x.ok===false){const m=x&&x.motivo;toast(m==='en_curso'?curso:m==='permiso'?'Solo el creador y los organizadores pueden finalizar la liga.':'No se ha podido finalizar. Revisa tu conexión.',3600);return}
    aj.remove();await cargarRankings();RKTAB='c';if(view==='ranking'&&RKSEL===r.id)ranking()});
  const k=document.querySelectorAll('.ov.c #dk');if(k.length)k[k.length-1].classList.add('nar')}
/* Editar jugador (lápiz de la pestaña Participantes): ascender a organizador o expulsar */
function rkEditarDlg(r,m){
  if(!m)return;const id=m.user_id,inv=m.estado==='invitado';
  const d=rkOv('<div class="cr2h"><h2>Editar jugador</h2><button type="button" class="cr2x" id="cx" aria-label="Cerrar">'+RKX_I+'</button></div><div class="cr2b"><div class="cr2pj">'+rkAv(id,40)+'<span class="cr2pn"><b>'+esc(rkNom(id))+'</b>'+rkRol(m)+'</span></div>'
   +(inv?'':'<button type="button" class="cr2op blue" id="eo">'+(m.rol==='jugador'?'Ascender a organizador':'Quitar de organizador')+'</button>')
   +'<button type="button" class="cr2op red" id="ee">'+(inv?'Cancelar invitación':'Expulsar jugador')+'</button></div>');
  const tras=async x=>{d.remove();if(x&&x.ok===false)toast('No se ha podido hacer el cambio.',3000);await cargarRankings();if(view==='ranking'&&RKSEL===r.id)ranking()};
  d.querySelector('#cx').onclick=()=>d.remove();
  if(d.querySelector('#eo'))d.querySelector('#eo').onclick=async()=>{d.querySelector('#eo').disabled=true;tras(await rpcSala('liga_organizador',{p_liga:r.id,p_user:id,p_si:m.rol==='jugador'}))};
  d.querySelector('#ee').onclick=()=>dlg(inv?'¿Cancelar la invitación a '+rkNom(id)+'?':'¿Expulsar a '+rkNom(id)+' de «'+r.nombre+'»? Sus resultados anteriores se conservan. Si quedan menos de 4 jugadores, la liga se da por finalizada.',{cancel:1,ok:inv?'Cancelar invitación':'Expulsar',cr:1},async()=>{tras(await rpcSala('liga_expulsar',{p_liga:r.id,p_user:id}))})}
function rkajustes(){go('ranking')}
/* ===== Mis medallas (antes en el perfil) ===== */
function medallas(){
  const V=vistaPerfil(S.profile);if(!V){go('friends');return}
  const f=V.f,p=V.p,mine=f.id===meId();if(mine)ensureClaims();const CL=mine?((S.claim||{})[f.id]||{}):null;
  const shown=m=>CL?Math.min(lvl(p,m.id),CL[m.id]||0):lvl(p,m.id),pendF=m=>CL&&!m.soon&&lvl(p,m.id)>(CL[m.id]||0);
  app.innerHTML='<div class="top"><button id="b">‹ Atrás</button><h2>'+(mine?'Mis medallas':'Medallas')+'</h2></div>'
  +'<div class="card"><div class="hh"><b>Medallas</b></div><div class="mg">'+FAM.map(m=>'<button class="med'+(pendF(m)?' pend':'')+'" data-a="'+m.id+'">'+medal(m,shown(m),58)+'<span>'+esc(m.name)+'</span><small>'+medalLbl(m,shown(m))+'</small></button>').join('')+'</div></div>'
  +'<div class="card"><div class="hh"><b>Medallas especiales</b></div><div class="mg sp">'+SEC.map(m=>{const on=!!p.sec[m.id],pd=on&&CL&&!CL[m.id],von=on&&!pd;return '<button class="med'+(pd?' pend':'')+(on?'':' lkd')+'" data-s="'+m.id+'">'+medal(m,von?SPEC:0,62)+'<span>'+esc(m.name)+'</span><small>'+(on?'Conseguida':'Bloqueada')+'</small></button>'}).join('')+'</div></div>';
  $('#b').onclick=()=>go('profile');
  app.querySelectorAll('.mg [data-a]').forEach(b=>b.onclick=()=>medalInfo(FAM.find(m=>m.id===b.dataset.a),p,CL));
  app.querySelectorAll('.mg [data-s]').forEach(b=>b.onclick=()=>secInfo(SEC.find(m=>m.id===b.dataset.s),p,CL));
}

