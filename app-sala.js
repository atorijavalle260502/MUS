/* ===================== MODO CONECTADO (paso 7) =====================
   Varios móviles ven y editan el mismo marcador. El servidor (funciones sala_*) ordena las acciones; las reglas del mus se aplican aquí.
   · SL = sala en vivo (no se guarda). Lo que se guarda en el móvil es S.game, que sigue la forma de una partida normal + S.game.sala.
   · Cada jugador solo suma a SU equipo. Mientras suma, su compañero espera ~1,5 s (turno que aplica el servidor).
   · Estado del servidor = SL.srv ({j,v,g,seq}); lo que ves = SL.srv + tus toques aún sin confirmar (SL.pend). */
let SL=null;                     // sala en vivo
let INV=[],invT=0;               // invitaciones pendientes y su temporizador
let SETUP_CONN=false,SETUP_SALA=null,SETUP_AM=0,SETUP_RK=[]; /* SETUP_AM=1: «Partida rápida»: cuenta para estadísticas y ELO, pero no para ninguna liga */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clon=o=>JSON.parse(JSON.stringify(o));
const PARTE0=()=>({pts:0,jg:0,vc:0,pal:0,rs:0,pz:0,jt:0,fs:0,fo:0});
const juegoVacio=()=>({eq:[PARTE0(),PARTE0()],mesa:{},ord:[]});
const LAN_SL=['G','C','P','J'],LAN_NM={G:'Grande',C:'Chica',P:'Pares',J:'Juego'};
const ICO_OJOS='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICO_LOG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const ICO_COPY='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';

/* ---------- Reglas del mus (las mismas que add() del modo local, sin pantalla ni efectos) ---------- */
function gDe(j){const e=j.eq,rf=k=>!!(e[k].fs||e[1-k].fo);
  return{pts:[e[0].pts,e[1].pts],jg:[e[0].jg,e[1].jg],vc:[e[0].vc,e[1].vc],pal:[e[0].pal,e[1].pal],rs:[e[0].rs,e[1].rs],pz:[e[0].pz,e[1].pz],jt:[e[0].jt,e[1].jt],rsf:[rf(0),rf(1)],mesa:{...(j.mesa||{})},ord:[...(j.ord||[])]}}
function jDe(g){return{eq:[0,1].map(k=>({pts:g.pts[k],jg:g.jg[k],vc:g.vc[k],pal:g.pal[k],rs:g.rs[k],pz:g.pz[k],jt:g.jt[k],fs:g.rsf[k]?1:0,fo:g.rsf[1-k]?1:0})),mesa:g.mesa,ord:g.ord}}
/* Suma n puntos al equipo i (con la ficha 'ficha' si viene de la mesa) → {j: nuevo juego, ev: null|'j'|'v', fin: se alcanzan las vacas} */
function reglasSuma(j,c,i,n,ficha){
  const g=gDe(j),meta=c.meta;let ev=null,fin=false;
  if(ficha)delete g.mesa[ficha];
  g.pts[i]=Math.max(0,g.pts[i]+n);
  if(meta>=30)[0,1].forEach(k=>{if(g.pts[k]<=5&&g.pts[1-k]>=meta-5)g.rsf[k]=true});
  if(g.pts[i]>=meta){
    if(g.rsf[i])g.rs[i]++;g.rsf=[false,false];
    if(g.pts[1-i]===0)g.pal[i]++;
    g.jt[i]++;
    g.jg[i]++;g.pts=[0,0];g.mesa={};ev='j';
    if(!c.inf&&g.jg[i]>=c.juegos){if(g.jg[1-i]===0&&c.juegos>=3)g.pz[i]++;g.vc[i]++;g.jg=[0,0];ev='v'}
    if(!c.inf&&g.vc[i]>=c.vacas)fin=true;
  }
  return{j:jDe(g),ev,fin}
}
/* Quién va por delante (vacas, luego juegos, luego puntos); -1 si empatan */
function delante(j){const g=gDe(j),a=[g.vc[0],g.jg[0],g.pts[0]],b=[g.vc[1],g.jg[1],g.pts[1]];
  for(let k=0;k<3;k++)if(a[k]!==b[k])return a[k]>b[k]?0:1;return -1}

/* ---------- Ayudas de la sala ---------- */
const miEq=()=>SL&&SL.puesto!=null?SL.puesto>>1:null;
const esJug=()=>!!SL&&SL.rol==='jugador'&&SL.puesto!=null;
const memP=p=>SL.mem.find(m=>m.puesto===p&&m.estado!=='expulsado');
const nomPuesto=p=>{const m=SL&&memP(p);return m&&m.nombre?m.nombre:'Jugador '+(p+1)};
const idPuesto=p=>{const m=SL&&memP(p);return m&&!m.anonimo?m.user_id:'sg'+(p+1)};
const toast=(t,ms)=>{document.querySelectorAll('.sl-toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='sl-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),ms||2600)};
const sbUser=async()=>{try{const{data}=await sb.auth.getSession();return data&&data.session&&data.session.user||null}catch(e){return null}};
async function rpcSala(fn,args){try{const{data,error}=await sb.rpc(fn,args||{});if(error)return{ok:false,motivo:error.code?'error':'red',error};return data===null||data===undefined?{ok:true}:data}catch(e){return{ok:false,motivo:'red'}}}
const MSG={codigo:'Ese código no existe o la sala ya no está activa.',intentos:'Demasiados intentos. Espera unos minutos y vuelve a probar.',expulsado:'El dueño te ha expulsado de esta partida.',sala_llena:'La sala está llena de espectadores.',puesto_ocupado:'Ese puesto ya está ocupado.',red:'No se ha podido conectar. Revisa tu conexión e inténtalo de nuevo.',error:'No se ha podido completar. Inténtalo de nuevo.',cerrada:'La partida ya no está disponible.',no_amigo:'Solo puedes invitar a tus amigos.',demasiadas_salas:'Ya tienes varias partidas conectadas abiertas.',nombre:'Algún nombre de equipo no está permitido. Elige otro.',limite:'Has llegado al límite. Inténtalo más tarde.',no_existe:'No se ha podido encontrar a ese jugador.',propio:'No puedes denunciarte a ti mismo.'};

/* ---------- Estado en vivo ---------- */
function nuevoSL(info,yo){
  return{id:info.id,codigo:info.codigo||'',rol:info.rol,puesto:info.puesto==null?null:+info.puesto,yo,cfg:{},duenoId:null,
    srv:{j:juegoVacio(),v:[0,0],g:0,seq:0},pend:[],mem:[],ev:[],buf:{},ok:null,lock:null,conn:'ok',pres:{},ch:null,hb:null,
    busy:false,drag:false,lastV:null,lastG:null,pick:null,menu:false,logO:false,plO:false,ordO:false,esperaO:false,ready:false,fin:false,cerrado:false,gapT:0,okMio:null}}
/* Lo que se ve: el estado del servidor + mis toques pendientes */
function vistaS(){
  let b=clon(SL.srv.j);b.ord=b.ord||[];
  for(const c of SL.pend){if(c.seq&&c.seq<=SL.srv.seq)continue;
    if(c.tipo==='juego'){b=clon(c.res)}else{b.eq[c.i]=clon(c.res.eq[c.i]);if(c.ficha)delete b.mesa[c.ficha]}}
  return b}
function limpiarPend(){SL.pend=SL.pend.filter(c=>!(c.seq&&c.seq<=SL.srv.seq))}
function espejo(){ // S.game sigue la forma de una partida normal para que Continuar, VS y demás funcionen
  if(!SL||SL.cerrado)return;const g=gDe(vistaS());
  S.game=Object.assign({},S.game&&S.game.sala&&S.game.sala.id===SL.id?S.game:{},g,{id:SL.id,sala:{id:SL.id,codigo:SL.codigo,rol:SL.rol,puesto:SL.puesto},
    p:[0,1,2,3].map(idPuesto),tn:SL.cfg.tn||['',''],am:SL.cfg.am?1:0,inf:SL.cfg.inf?1:0,hist:[]});
  save()}
function nombresSala(){SL.mem.forEach(m=>{if(!m.anonimo&&m.nombre)SLNOM[m.user_id]=m.nombre})}

/* ---------- Entrar, conectar y soltar ---------- */
async function salaEntrar(info){
  salaSoltar();const u=await sbUser();
  SL=nuevoSL(info,u&&u.id);
  const ok=await resync();
  if(!ok&&!SL)return false;
  if(SL&&!SL.cerrado){conectar()}
  return !!SL&&SL.ready}
function salaSoltar(){
  if(!SL)return;clearInterval(SL.hb);clearTimeout(SL.gapT);SL.hb=null;
  if(SL.ch){try{sb.removeChannel(SL.ch)}catch(e){}SL.ch=null}}
function conectar(){
  if(!SL||SL.cerrado)return;
  if(SL.ch){try{sb.removeChannel(SL.ch)}catch(e){}SL.ch=null}
  const id=SL.id;
  const ch=sb.channel('sala:'+id,{config:{presence:{key:(SL.puesto!=null?'p'+SL.puesto:'e'+Math.random().toString(36).slice(2,6))}}});
  ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'sala_eventos',filter:'sala=eq.'+id},p=>{if(SL&&SL.id===id&&p&&p.new)recibir(p.new)});
  ch.on('presence',{event:'sync'},()=>{if(SL&&SL.id===id){try{SL.pres=ch.presenceState()}catch(e){}pintar()}});
  ch.subscribe(async st=>{
    if(!SL||SL.id!==id||SL.ch!==ch)return;
    if(st==='SUBSCRIBED'){try{await ch.track({rol:SL.rol,puesto:SL.puesto})}catch(e){}SL.conn='ok';resync()}
    else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){SL.conn='off';pintar();reconectarLuego()}});
  SL.ch=ch;clearInterval(SL.hb);SL.hb=setInterval(latido,30000)}
function reconectarLuego(){if(!SL||SL.reT)return;SL.reT=setTimeout(async()=>{if(!SL)return;SL.reT=0;if(SL.conn==='ok')return;const ok=await resync();if(SL&&ok&&!SL.cerrado)conectar();else if(SL)reconectarLuego()},2500)}
async function latido(){
  if(!SL||SL.cerrado||document.hidden)return;
  const r=await rpcSala('sala_latido',{p_sala:SL.id});
  if(!SL)return;
  if(r.motivo==='red'){SL.conn='off';pintar();reconectarLuego();return}
  if(!r.ok){if(r.motivo==='expulsado')return salaTerminada('expulsado');if(r.motivo==='cerrada'||r.motivo==='no_miembro')return salaTerminada('cerrada');return}
  if(r.seq>SL.srv.seq&&!SL.busy)resync()}

/* Trae el estado completo (al entrar, al volver a la app y si se pierde algún evento) */
async function resync(){
  if(!SL)return false;const id=SL.id;
  try{
    const a=await sb.from('salas').select('estado,cfg,juego,v_eq,v_glob,seq,dueno,ok,codigo').eq('id',id).maybeSingle();
    const b=await sb.from('sala_miembros').select('user_id,rol,puesto,estado,nombre,anonimo').eq('sala',id);
    if(!SL||SL.id!==id)return false;
    if(a.error||b.error){SL.conn='off';pintar();return false}
    if(!a.data){salaTerminada('cerrada');return false}
    const s=a.data;
    SL.mem=(b.data||[]).filter(m=>m.estado!=='expulsado'||m.user_id===SL.yo);
    const yo=(b.data||[]).find(m=>m.user_id===SL.yo);
    if(yo){if(yo.estado==='expulsado'){salaTerminada('expulsado');return false}SL.rol=yo.rol;SL.puesto=yo.puesto==null?null:+yo.puesto}
    SL.cfg=s.cfg||{};SL.codigo=s.codigo||SL.codigo;SL.duenoId=s.dueno;nombresSala();
    if(s.seq>=SL.srv.seq){SL.srv={j:s.juego,v:s.v_eq,g:s.v_glob,seq:s.seq};Object.keys(SL.buf).forEach(k=>{if(+k<=s.seq)delete SL.buf[k]})}
    SL.ok=s.ok&&s.ok.estado?s.ok:null;
    limpiarPend();SL.conn='ok';SL.ready=true;
    if(s.estado==='terminada'){const f=await sb.from('sala_eventos').select('despues').eq('sala',id).eq('tipo','fin').maybeSingle();if(SL&&f.data&&f.data.despues)onFin(f.data.despues);else salaTerminada('cerrada');return false}
    if(s.estado==='cerrada'){salaTerminada('cerrada');return false}
    espejo();procesar();
    if(SL.ok&&SL.ok.estado==='aprobado'&&SL.ok.por===SL.puesto&&!SL.okMio)ejecutarOk(SL.ok.tipo);
    return true
  }catch(e){if(SL){SL.conn='off';pintar()}return false}}

/* Eventos que llegan por tiempo real: se aplican en orden; si falta alguno se vuelve a pedir el estado */
function recibir(row){if(!SL)return;if(row.seq>SL.srv.seq)SL.buf[row.seq]=row;procesar()}
function procesar(){
  if(!SL)return;
  while(SL.buf[SL.srv.seq+1]){const e=SL.buf[SL.srv.seq+1];delete SL.buf[e.seq];aplicarEv(e);if(!SL)return}
  Object.keys(SL.buf).forEach(k=>{if(+k<=SL.srv.seq)delete SL.buf[k]});
  clearTimeout(SL.gapT);if(Object.keys(SL.buf).length)SL.gapT=setTimeout(()=>{if(SL&&Object.keys(SL.buf).length)resync()},1500);
  limpiarPend();espejo();pintar()}
function aplicarEv(e){
  const d=e.despues||{},s=SL.srv;
  if(d.juego)s.j=d.juego;
  else{if(d.eq&&e.equipo!=null)s.j.eq[e.equipo]=d.eq;if(d.mesa)for(const[l,n]of Object.entries(d.mesa)){if(n==null)delete s.j.mesa[l];else s.j.mesa[l]=n}}
  if(d.v)s.v=d.v;if(d.g!=null)s.g=d.g;s.seq=e.seq;
  SL.ev.push(e);if(SL.ev.length>40)SL.ev.shift();
  const t=e.tipo;
  if(['suma','ficha_sumar','juego','deshacer'].includes(t)&&e.equipo===miEq()&&e.puesto!==SL.puesto){ponerLock(e.puesto,LOCK_MS)}
  if(t==='deshacer'&&e.antes&&e.antes.seq){const x=SL.ev.find(y=>y.seq===e.antes.seq);if(x)x.deshecho=true}
  if(['entra','sale','dueno','expulsion'].includes(t)){cargarMiembros();if(t==='expulsion'&&SL.rol==='jugador')setTimeout(latido,300)}
  if(t==='ok_pedido'||t==='ok_voto'){SL.ok=d.ok;if(t==='ok_pedido')avisoOk(d.ok)}
  if(t==='ok_aprobado'){SL.ok=d.ok;if(d.ok&&d.ok.por===SL.puesto&&!SL.okMio)ejecutarOk(d.ok.tipo)}
  if(t==='ok_rechazado'){SL.ok=null;SL.esperaO=false;document.querySelectorAll('#slok').forEach(x=>x.remove());if(e.puesto!==SL.puesto)toast(nomPuesto(e.puesto)+(d.cancelado?' ha cancelado la petición.':' ha dicho que no.'))}
  if(t==='reinicio'){SL.ok=null;SL.esperaO=false;SL.okMio=null;toast('Partida reiniciada.')}
  if(t==='fin')onFin(d);
  if(t==='cierre')salaTerminada('cerrada')}
async function cargarMiembros(){
  if(!SL)return;const id=SL.id;
  let b;try{b=await sb.from('sala_miembros').select('user_id,rol,puesto,estado,nombre,anonimo').eq('sala',id)}catch(e){return}
  if(!SL||SL.id!==id||b.error||!b.data)return;
  SL.mem=b.data.filter(m=>m.estado!=='expulsado'||m.user_id===SL.yo);
  const yo=b.data.find(m=>m.user_id===SL.yo);if(yo&&yo.estado!=='expulsado'){SL.rol=yo.rol;SL.puesto=yo.puesto==null?null:+yo.puesto}
  nombresSala();espejo();pintar()}
/* La sala se acabó (cierre, caducidad o expulsión): se avisa y se limpia */
function salaTerminada(motivo){
  if(!SL||SL.cerrado)return;SL.cerrado=true;salaSoltar();
  const msg=motivo==='expulsado'?'El dueño te ha expulsado de la partida.':'La partida se ha cerrado.';
  S.game=null;save();
  dlg(msg,{},()=>{SL=null;go('home')})}

/* ---------- Toques: se aplican al instante y se envían en orden; el servidor decide ---------- */
function puedeJugar(){return esJug()&&SL.ready&&SL.conn==='ok'&&!SL.cerrado&&!bloqueado()&&!acabada()}
/* E-87: con la partida ganada ya no se admiten más puntos */
function acabada(){const c=SL.cfg;return !c.inf&&gDe(vistaS()).vc.some(v=>v>=c.vacas)}
function bloqueado(){return !!(SL.lock&&SL.lock.p!==SL.puesto&&Date.now()<SL.lock.hasta)}
/* Bloqueo del compañero: máximo LOCK_MS (igual que en el servidor). Siempre se repinta al caducar, para que los botones no queden deshabilitados */
const LOCK_MS=1500;
function ponerLock(p,ms){SL.lock={p:p,hasta:Date.now()+ms};clearTimeout(SL.lockT);SL.lockT=setTimeout(()=>{if(SL)pintar()},ms+80)}
function tocar(n,ficha,re){
  if(!puedeJugar())return;
  const i=miEq(),j0=vistaS();
  if(!ficha&&n<0&&j0.eq[i].pts===0)return;
  const r=reglasSuma(j0,SL.cfg,i,n,ficha||null);
  const c={n,re,b:[j0.eq[i].pts,j0.eq[i].jg],i,tipo:r.ev?'juego':(ficha?'ficha_sumar':'suma'),res:r.j,fin:r.fin};
  if(ficha){c.ficha=ficha;c.esp=j0.mesa[ficha]}
  SL.pend.push(c);espejo();pintar();drain()}
async function drain(){
  if(!SL||SL.busy)return;SL.busy=true;
  try{while(SL){
    const c=SL.pend.find(x=>!x.seq);if(!c)break;
    const eq=c.i,base=Math.max(SL.srv.v[eq],SL.lastV?SL.lastV[eq]:0);
    const a={p_sala:SL.id,p_tipo:c.tipo,p_base:base};
    if(c.tipo==='suma')a.p_parte=c.res.eq[eq];
    else if(c.tipo==='ficha_sumar'){a.p_parte=c.res.eq[eq];a.p_ficha=c.ficha;a.p_esperada=c.esp}
    else a.p_juego=c.res;
    const r=await rpcSala('sala_accion',a);
    if(!SL)return;
    if(r.motivo==='red'){SL.conn='off';pintar();reconectarLuego();await sleep(1500);if(SL&&SL.conn==='off')await resync();continue}
    if(r.ok){c.seq=r.seq;SL.lastV=r.v;SL.lastG=r.g;esperarEco(r.seq);procesar();if(c.tipo==='juego'&&c.fin)terminarYa(true,c.res)}
    else rechazo(r)}}
  finally{if(SL)SL.busy=false}}
function esperarEco(seq){setTimeout(()=>{if(SL&&SL.srv.seq<seq)resync()},2500)}
function rechazo(r){
  if(r.juego&&r.seq>=SL.srv.seq){SL.srv={j:r.juego,v:r.v,g:r.g,seq:r.seq};Object.keys(SL.buf).forEach(k=>{if(+k<=r.seq)delete SL.buf[k]})}
  const caidos=SL.pend.filter(c=>!c.seq),a=caidos[0],s=r.juego&&a&&r.juego.eq[a.i];
  const reenvia=!!(s&&!a.re&&r.motivo!=='bloqueado'&&s.pts===a.b[0]&&s.jg===a.b[1]);
  if(reenvia)setTimeout(()=>caidos.forEach(c=>tocar(c.n,c.ficha,true)),400);
  const perdidos=reenvia?0:caidos.length;SL.pend=SL.pend.filter(c=>c.seq);SL.lastV=null;
  const m=r.motivo;if(perdidos>1)setTimeout(()=>toast('No se han sumado tus últimos '+perdidos+' toques. Mira el marcador.',3500),0);
  if(m==='bloqueado'){ponerLock(r.puesto,r.ms!=null?Math.max(100,Math.min(+r.ms,LOCK_MS)):LOCK_MS);toast(nomPuesto(r.puesto)+' está sumando…')}
  else if(m==='version')toast('Otro jugador se ha adelantado. Mira el marcador.');
  else if(m==='ficha')toast('Esa ficha ya no está.');
  else if(m==='ficha_ocupada')toast('Ya hay otra ficha en ese sitio.');
  else if(m==='no_deshacer')toast('Ya no se puede deshacer.');
  else if(m==='cerrada'||m==='sin_puesto')resync();
  else if(m==='sin_aprobacion')toast('Falta el OK de los demás.');
  else if(m!=='pendiente')toast(MSG[m]||'No se ha podido completar.');
  /* E-93: si un toque se ha perdido porque el compañero sumó a la vez, se dice claramente */
  if(perdidos===1&&(m==='bloqueado'||m==='version'))toast((m==='bloqueado'?nomPuesto(r.puesto):'Otro jugador')+' se ha adelantado: tu toque no se ha sumado.',4000);
  procesar();pintar()}
async function fichaPoner(l,n){
  if(!puedeJugar())return;const cur=vistaS().mesa[l]||null;
  const a=n?{p_sala:SL.id,p_tipo:'ficha_poner',p_ficha:l,p_esperada:cur,p_nueva:n}:{p_sala:SL.id,p_tipo:'ficha_quitar',p_ficha:l,p_esperada:cur};
  const r=await rpcSala('sala_accion',a);if(!SL)return;
  if(r.ok)esperarEco(r.seq);else rechazo(r)}
async function ordago(w){
  if(!puedeJugar())return;
  const j0=vistaS(),g=gDe(j0),r=reglasSuma(j0,SL.cfg,w,SL.cfg.meta-g.pts[w],null);
  const ids=[0,1,2,3].map(idPuesto),nj=r.j;
  nj.ord=[...(j0.ord||[]),{w:ids.slice(w*2,w*2+2),l:ids.slice((1-w)*2,(1-w)*2+2)}];
  const res=await rpcSala('sala_accion',{p_sala:SL.id,p_tipo:'ordago',p_base:Math.max(SL.srv.g,SL.lastG||0),p_juego:nj});if(!SL)return;
  if(res.ok){SL.lastV=res.v;SL.lastG=res.g;esperarEco(res.seq);if(r.fin)terminarYa(true,nj)}else rechazo(res)}
async function deshacer(seq){
  if(!puedeJugar())return;
  const r=await rpcSala('sala_accion',{p_sala:SL.id,p_tipo:'deshacer',p_esperada:seq});if(!SL)return;
  if(r.ok)esperarEco(r.seq);else rechazo(r)}
const deshacible=()=>{ // última acción de mi equipo que se puede deshacer
  if(!esJug())return null;const i=miEq();let u=null;
  for(let k=SL.ev.length-1;k>=0;k--){const e=SL.ev[k];
    if(['inicio','juego','ordago','reinicio'].includes(e.tipo))break;
    if(e.equipo===i&&['suma','ficha_sumar'].includes(e.tipo)&&!e.deshecho){u=e;break}}
  return u}

/* ---------- Terminar y reiniciar: hacen falta el OK de todos los jugadores conectados ---------- */
function okDlg(txt,yes,no){
  const d=document.createElement('div');d.className='ov c';d.id='slok';
  d.innerHTML='<div class="mp"><b></b><div class="row"><button class="ghost bl" id="okn">No</button><button class="cr" id="oky">OK</button></div></div>';
  d.querySelector('b').textContent=txt;document.body.appendChild(d);
  d.querySelector('#oky').onclick=()=>{d.remove();yes()};d.querySelector('#okn').onclick=()=>{d.remove();no()};
  setTimeout(()=>{if(d.isConnected){d.remove();toast('La petición ha caducado.')}},58000)}
function avisoOk(ok){
  if(!SL||!esJug()||!ok||ok.por===SL.puesto)return;
  document.querySelectorAll('#slok').forEach(x=>x.remove());
  okDlg(nomPuesto(ok.por)+(ok.tipo==='terminar'?' quiere terminar la partida. ¿Estás de acuerdo?':' quiere reiniciar la partida. ¿Estás de acuerdo?'),
    async()=>{const r=await rpcSala('sala_responder_ok',{p_sala:SL.id,p_si:true});if(!r.ok&&r.motivo!=='sin_peticion')toast(MSG[r.motivo]||'No se ha podido enviar tu OK.')},
    async()=>{await rpcSala('sala_responder_ok',{p_sala:SL.id,p_si:false})})}
async function pedirOk(tipo){
  if(!esJug())return;
  if(tipo==='terminar'&&delante(vistaS())<0){dlg('Van empatados: todavía no hay ganador. Sigue jugando hasta que una pareja se adelante.',{cr:1});return}
  const txt=tipo==='terminar'?'¿Terminar partida?':'¿Reiniciar la partida? Se borran puntos, juegos, vacas y fichas.';
  dlg(txt+' Hace falta el OK de los demás jugadores.',{cancel:1,ok:tipo==='terminar'?'Terminar':'Reiniciar',cr:1},async()=>{
    const r=await rpcSala('sala_pedir_ok',{p_sala:SL.id,p_tipo:tipo});if(!SL)return;
    if(!r.ok){toast(r.motivo==='pendiente'?'Ya hay una petición esperando el OK.':(MSG[r.motivo]||'No se ha podido pedir el OK.'));return}
    SL.menu=false;if(r.estado==='aprobado'){ejecutarOk(tipo)}else{SL.esperaO=tipo;pintar();setTimeout(()=>{if(SL&&SL.esperaO){SL.esperaO=false;pintar()}},61000)}})}
async function ejecutarOk(tipo){
  if(!SL||SL.okMio)return;SL.okMio=tipo;SL.esperaO=false;
  try{
    if(tipo==='reiniciar'){const r=await rpcSala('sala_reiniciar',{p_sala:SL.id,p_juego:juegoVacio()});if(r.ok)esperarEco(SL.srv.seq+1);else rechazo(r)}
    else await terminarYa(false)}
  finally{if(SL)SL.okMio=null;if(SL)pintar()}}
async function cancelarEspera(){SL.esperaO=false;pintar();rpcSala('sala_cancelar_ok',{p_sala:SL.id})}
/* Cierra la partida: natural = se han alcanzado las vacas (no hace falta OK) */
async function terminarYa(natural,jFinal){
  if(!SL||SL.terminando)return;SL.terminando=true;
  try{
    const j=jFinal||vistaS(),g=gDe(j),c=SL.cfg,ids=[0,1,2,3].map(idPuesto);
    let w=natural?(g.vc[0]>=c.vacas?0:1):delante(j);if(w<0)return;
    const rec={id:SL.id,t:[[ids[0],ids[1]],[ids[2],ids[3]]],w,cfg:{meta:c.meta,juegos:c.juegos,vacas:c.vacas},fecha:Date.now(),o:j.ord||[],pl:g.pal,rs:g.rs,pz:g.pz,jt:g.jt,vc:[...g.vc],am:c.am?1:0,rk:c.rk||[],tn:c.tn||['',''],inv:0,nn:{sg1:'Jugador 1',sg2:'Jugador 2',sg3:'Jugador 3',sg4:'Jugador 4'}};
    if(c.inf){rec.inf=1;rec.jg=[...g.jg]}
    if(!natural&&!c.inf)rec.inc=1;
    if(c.tor)rec.tor=1;
    for(let k=0;k<3;k++){
      const r=await rpcSala('sala_terminar',{p_sala:SL.id,p_rec:rec});if(!SL)return;
      if(r.ok||r.motivo==='cerrada'){esperarEco(SL.srv.seq+1);setTimeout(()=>{if(SL&&!SL.fin)resync()},1500);return}
      if(r.motivo==='red'){await sleep(1500);continue}
      toast(MSG[r.motivo]||'No se ha podido terminar la partida.');return}
    if(SL)dlg('Sin conexión: la partida aún no se ha cerrado.',{ok:'Reintentar',cr:1},()=>terminarYa(natural,jFinal));
  }finally{if(SL)SL.terminando=false}}

/* ---------- Fin de la partida: cada jugador ve la mitad de su equipo; el espectador, la del ganador ---------- */
function onFin(d){
  if(!SL||SL.fin||!d||!d.rec)return;SL.fin=true;
  const rec=d.rec,mi=miEq(),sinTr=!d.guardada||!!rec.am||!!rec.inc,sinMed=!d.guardada||!!rec.inc;
  let A=progress(),B=A;
  rpcSala('partida_cerrar',{p_j:SL.id});
  const tr=SL.cfg.tor;if(tr){const m=rkMarcRec(rec),jug=esJug();SL.cerrado=true;salaSoltar();S.game=null;save();go('home');victoriaSala(rec,mi,A,A,true,true);
    if(jug&&!rec.inc&&m){tAt=0;tCargar().then(()=>{const t=tL().find(t=>t.id===tr.t);if(t&&tOk(t))tPon(t,tr.mid,rec.w?[m.g[1],m.g[0]]:[...m.g],tr.q)})}return}
  if(AUTH==='user'&&d.guardada&&esJug()&&cuatroCuentas(rec)){
    ensureClaims(A);const h=clon(rec);delete h.nn;h.id=String(rec.id);h._cl=1;if(SL.duenoId)h._by=SL.duenoId;if(!S.hist.some(x=>String(x.id)===h.id))S.hist.push(h);rkPend(h);B=progress();
    try{subirResumen()}catch(e){}cargarPub(idsJug(h).filter(isUuid)).then(()=>{try{save()}catch(e){}})}
  SL.cerrado=true;salaSoltar();S.game=null;save();
  go('home');victoriaSala(rec,mi,A,B,sinTr,sinMed)}
function victoriaSala(rec,mi,A,B,sinTr,sinMed){
  const r=mi==null?rec.w:mi,d=document.createElement('div');d.className='ov vic one';
  const nMed=id=>{const a=A[id]||blank(),b=B[id];if(!b)return 0;return FAM.filter(m=>lvl(b,m.id)>lvl(a,m.id)).length+SEC.filter(m=>b.sec[m.id]&&!a.sec[m.id]).length};
  const tile=id=>{const f=S.friends.find(x=>x.id===id)||PUB[id]||{},a=A[id]||blank(),b=B[id]||blank(),dl=b.tr-a.tr,nm=((sinMed===undefined?sinTr:sinMed)||sinCuenta(id))?0:nMed(id);
    return '<div class="vk"><div class="vk-av">'+avatarHTML(f,b,64)+'</div><div class="vk-nm">'+esc(fname(id))+'</div>'
    +(sinTr?'':'<div class="vk-d '+(dl>0?'up':dl<0?'dn':'')+'"><b>'+(dl>0?'+'+dl:dl<0?'−'+Math.abs(dl):'0')+'</b>'+trIcon(20)+'</div>')
    +(nm?'<div class="vk-md">'+(nm>1?nm+' medallas':'Medalla')+'</div>':'')+'</div>'};
  const won=r===rec.w;
  d.innerHTML='<div class="mp vp'+(won?'':' def')+(r?' tjr':' taz')+'"><div class="vc-fit"><small>'+(rec.inc&&(rec.tor||(rec.rk&&rec.rk.length))?'Partida no contada':won?lanceIcon('G',20)+'¡Victoria!':'Derrota')+'</small><div class="vg">'+rec.t[r].map(tile).join('')+'</div>'
    +'</div></div><div class="row vrow"><button id="vx" type="button">Volver a inicio</button></div>';
  document.body.appendChild(d);if(won)rain(d,34,true,false);
  const fit=()=>fitBox(d,'.mp.vp','.vc-fit',false);fit();window.addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  d.querySelector('#vx').onclick=()=>{window.removeEventListener('resize',fit);SL=null;bootTo(()=>{d.remove();go('home')})}}

/* ---------- Pantalla de conteo conectado ---------- */
function game_sala(){
  const g=S.game;app.classList.add('sl');
  if(!SL||SL.id!==g.sala.id||!SL.ready){
    app.innerHTML='<div class="sl-wait"><div class="logo" style="font-size:44px">MUS</div><p>Conectando con la partida…</p><button class="ghost" id="slw">Salir al inicio</button></div>';
    $('#slw').onclick=()=>{salaSoltar();go('home')};
    if(!reanudando){reanudando=true;(async()=>{const ok=await salaEntrar(g.sala);reanudando=false;
      if(!ok&&(!SL||!SL.cerrado)&&view==='game'){app.innerHTML='<div class="sl-wait"><div class="logo" style="font-size:44px">MUS</div><p>No se ha podido conectar con la partida.</p><button class="gold" id="slr">Reintentar</button><button class="ghost" id="slw">Salir al inicio</button></div>';
        $('#slr').onclick=()=>draw();$('#slw').onclick=()=>{salaSoltar();go('home')}}
      else if(ok&&view==='game'){draw()}})()}
    return}
  pintar()}
let reanudando=false;
function presOn(p){if(p===SL.puesto)return SL.conn==='ok';return !!(SL.pres&&SL.pres['p'+p])}
function pintar(){
  if(!SL||SL.cerrado||SL.drag||view!=='game'||!S.game||!S.game.sala||S.game.sala.id!==SL.id||!SL.ready)return;
  const j=vistaS(),c=SL.cfg,jug=esJug(),mi=jug?miEq():1,top=jug?1-mi:0,bot=jug?mi:1;
  const eqs=Object.keys(SL.pres||{}),nEsp=eqs.filter(k=>k[0]==='e').length;
  const tbox=k=>{const p=j.eq[k],tn=(c.tn||[])[k];
    return '<div class="sl-team t'+k+(jug&&k===mi?' mine':'')+'" data-eq="'+k+'"><div class="sl-nm">'+'<small>'+esc(tn||(k?'Equipo rojo':'Equipo azul'))+'</small>'
      +[2*k,2*k+1].map(q=>'<span class="sl-pn"><i class="sl-dot'+(presOn(q)?' on':'')+'"></i><em>'+esc(nomPuesto(q))+'</em></span>').join('')+'</div>'
      +'<div class="sl-big">'+p.pts+'</div><div class="sl-jv">J '+p.jg+(c.inf?'':' · V '+p.vc)+'</div>'+'</div>'};
  const tcol=(jug&&mi===1)?'#b3392f':'#1d4f7a';
  const slot=l=>{const n=j.mesa[l];
    return '<div class="slot ns"><b class="cn"'+(jug?' data-pick="'+l+'"':'')+'>'+l+'</b>'
      +(n?'<div class="chip" data-chip="'+l+'"><b style="color:'+tcol+'">'+ul(n)+'</b>'+lanceIcon(l,20)+(jug&&SL.sel===l?'<button class="del" data-del="'+l+'" aria-label="Quitar puntos">✕</button>':'')+'</div>':'<span class="plus"'+(jug?' data-pick="'+l+'"':'')+'>'+lanceIcon(l,40)+'</span>')+'</div>'};
  const des=deshacible(),off=SL.conn!=='ok',bq=bloqueado();
  let cap='';if(off)cap='Reconectando…';else if(bq)cap=nomPuesto(SL.lock.p)+' está sumando…';
  const dis=(off||bq)?' disabled':'';
  const botones=jug?'<div class="sl-cap">'+cap+'</div>'+nbot(mi,'',dis,'id="slo"'+dis)
    :'<div class="sl-cap sl-watch">'+(off?'Reconectando…':'Estás viendo la partida · solo lectura')+'</div>';
  app.innerHTML='<div class="sl-top"><span class="sl-mus">MUS</span><span class="sl-tools">'+(jug?'<button class="sl-ib" id="sllog" aria-label="Últimas acciones">'+ICO_LOG+'</button>':'')+'<button class="sl-ib" id="slpl" aria-label="Jugadores">'+ICO_OJOS+'<em>'+nEsp+'<span class="sl-vw"> viendo</span></em></button><button class="sl-chip2" id="slcode" aria-label="Copiar código">SALA <b>'+esc(SL.codigo)+'</b>'+ICO_COPY+'</button></span></div>'
    +(off?'<div class="sl-ban">Reconectando…</div>':'')
    +tbox(top)+'<div class="mesa sl-mesa"><button class="sm" id="slx" aria-label="Menú de la partida">'+EXIT+'</button>'+LAN_SL.map(slot).join('')+'</div>'+tbox(bot)+botones
    +(SL.pick?pickSala():'')+(SL.menu?menuSala():'')+(SL.logO?logSala(des):'')+(SL.plO?jugSala():'')+(SL.ordO?ordSala():'')+(SL.esperaO?esperaSala():'');
  ligar(des)}
const pickSala=()=>{const l=SL.pick,n=SL.betTmp==null?2:SL.betTmp;
  return '<div class="ov gpn bet sala"><div class="mp bp"><h3>'+lanceIcon(l,28)+'<span>'+LAN_NM[l]+'</span></h3><div class="num">'+ul(n)+'</div><div class="row3"><button class="neg" data-bet="-1">−1</button><button data-bet="1">+1</button><button data-bet="5">+5</button></div><div class="row2b"><button class="back" data-bet="back">‹ Atrás</button><button class="ok" data-bet="x">Listo</button></div></div></div>'};
const menuSala=()=>'<div class="ov gpn sl1"><div class="mp"><b>Partida</b><div class="opts g1">'+(esJug()?'<button data-menu="r">Reiniciar partida</button><button data-menu="t">Terminar partida</button>':'<button data-menu="s">Dejar de ver la partida</button>')+'<button data-menu="q">Salir al inicio</button><button class="ghost" data-menu="x">Seguir '+(esJug()?'jugando':'viendo')+'</button></div></div></div>';
const ordSala=()=>'<div class="ov gpn sl1"><div class="mp"><b>¿Quién ha ganado el órdago?</b><div class="opts g1 odo">'+[0,1].map(i=>'<button data-od="'+i+'">'+esc(nomPuesto(2*i))+' y '+esc(nomPuesto(2*i+1))+'</button>').join('')+'<button class="ghost odb" data-od="x">‹ Atrás</button></div></div></div>';
const esperaSala=()=>{const o=(SL.ok&&SL.ok.oks)||[],f=[0,1,2,3].filter(p=>presOn(p)&&!o.includes(p)).map(p=>esc(nomPuesto(p)));return '<div class="ov c"><div class="mp"><b>Esperando el OK de</b><p class="sl-falta">'+(f.length?f.join(', '):'los demás jugadores')+'</p><div class="row"><button class="ghost bl" id="sles">Cancelar</button></div></div></div>'};
function txtEv(e){
  const n=nomPuesto(e.puesto),eq=e.equipo!=null?(SL.cfg.tn&&SL.cfg.tn[e.equipo]?SL.cfg.tn[e.equipo]:(e.equipo?'el equipo rojo':'el equipo azul')):'',d=e.despues||{},a=e.antes||{};
  const dl=(a.eq&&d.eq)?d.eq.pts-a.eq.pts:0,sg=x=>x>0?'+'+x:'−'+Math.abs(x);
  switch(e.tipo){case'suma':return n+' · '+sg(dl)+' a '+eq;case'ficha_sumar':return n+' llevó la ficha ('+sg(dl)+') a '+eq;case'ficha_poner':return n+' puso una ficha';case'ficha_quitar':return n+' quitó una ficha';
    case'juego':return n+': ¡juego para '+eq+'!';case'ordago':return n+' anotó un órdago';case'deshacer':return n+' deshizo una acción';case'reinicio':return 'Partida reiniciada';case'inicio':return 'Empieza la partida';
    case'entra':return nomPuesto(e.puesto)+' se ha conectado';case'sale':return 'Un jugador ha salido';default:return null}}
const logSala=des=>{const ls=SL.ev.map(e=>[e,txtEv(e)]).filter(x=>x[1]).slice(-10).reverse();
  return '<div class="ov c"><div class="mp"><b>Últimas acciones</b><div class="sl-log">'+(ls.length?ls.map(([e,t])=>'<p'+(e.deshecho?' class="dz"':'')+'>'+esc(t)+'</p>').join(''):'<p>Todavía no hay acciones.</p>')+'</div><div class="row">'+(des?'<button class="ghost" id="sldes">Deshacer: '+esc(txtEv(des))+'</button>':'')+'<button id="slcl">Cerrar</button></div></div></div>'};
const jugSala=()=>{const due=SL.duenoId&&SL.duenoId===SL.yo,esp=SL.mem.filter(m=>m.rol==='espectador'&&m.estado==='dentro');
  const fila=m=>'<p><i class="sl-dot'+(m.puesto!=null&&presOn(m.puesto)?' on':'')+'"></i>'+esc(m.nombre||'Jugador')+(m.user_id===SL.duenoId?' · dueño':'')+((due&&m.user_id!==SL.yo&&m.estado!=='invitado')||(due&&m.estado==='invitado')?' <button class="ghost sl-ex" data-ex="'+m.user_id+'">Expulsar</button>':'')+(m.user_id!==SL.yo?' <button class="ghost sl-ex" style="border:1.5px solid rgba(190,84,74,.7);color:#eeb0a8;background:rgba(110,28,24,.32)" data-rp="'+m.user_id+'" data-rb="'+(m.anonimo?'0':'1')+'" data-rn="'+esc(m.nombre||'Jugador')+'">Denunciar</button>':'')+'</p>';
  const jugs=[0,1,2,3].map(p=>{const m=memP(p);return m?fila(m):'<p><i class="sl-dot"></i>Jugador '+(p+1)+' · libre</p>'}).join('');
  return '<div class="ov c"><div class="mp"><b>Sala '+esc(SL.codigo)+'</b><div class="sl-log">'+jugs+(esp.length?'<p class="sl-sub">Espectadores ('+esp.length+')</p>'+(due?esp.map(fila).join(''):''):'')+'</div><div class="row"><button id="slpc">Cerrar</button></div></div></div>'};
function ligar(des){
  const q=s=>app.querySelector(s),qa=s=>app.querySelectorAll(s);
  q('#slx').onclick=()=>{SL.menu=true;pintar()};
  q('#slcode').onclick=()=>{if(compartirNat('Únete a mi partida de mus en MUS con el código '+SL.codigo))return;try{navigator.clipboard.writeText(SL.codigo)}catch(e){}toast('Código copiado: '+SL.codigo)};
  q('#slpl').onclick=()=>{SL.plO=true;cargarMiembros();pintar()};
  if(q('#sllog'))q('#sllog').onclick=()=>{SL.logO=true;pintar()};
  qa('[data-n]').forEach(b=>b.onclick=()=>tocar(+b.dataset.n));
  if(q('#slo'))q('#slo').onclick=()=>{SL.ordO=true;pintar()};
  qa('[data-pick]').forEach(e=>e.onclick=()=>{SL.pick=e.dataset.pick;SL.sel=null;SL.betTmp=vistaS().mesa[SL.pick]||2;pintar()});
  qa('[data-bet]').forEach(b=>b.onclick=()=>{const v=b.dataset.bet,l=SL.pick;
    if(v==='back'){SL.pick=null;SL.betTmp=null;pintar();return}
    if(v==='x'){const n=SL.betTmp;SL.pick=null;SL.betTmp=null;pintar();fichaPoner(l,n);return}
    SL.betTmp=Math.max(1,Math.min(60,SL.betTmp+ +v));pintar()});
  qa('[data-del]').forEach(b=>b.onclick=()=>{const l=b.dataset.del;SL.sel=null;pintar();fichaPoner(l,0)});
  qa('[data-od]').forEach(b=>b.onclick=()=>{const v=b.dataset.od;SL.ordO=false;pintar();if(v!=='x')ordago(+v)});
  qa('[data-menu]').forEach(b=>b.onclick=()=>{const v=b.dataset.menu;if(v==='x'){SL.menu=false;pintar()}else if(v==='q'){SL.menu=false;salaSoltar();go('home')}
    else if(v==='s'){SL.menu=false;pintar();dlg('¿Dejar de ver la partida?',{cancel:1,ok:'Dejar de ver',cr:1},async()=>{try{await rpcSala('sala_salir',{p_sala:SL.id})}catch(e){}salaSoltar();SL=null;S.game=null;save();go('home')})}else{SL.menu=false;pintar();pedirOk(v==='t'?'terminar':'reiniciar')}});
  if(q('#sles'))q('#sles').onclick=cancelarEspera;
  if(q('#slcl'))q('#slcl').onclick=()=>{SL.logO=false;pintar()};
  if(q('#sldes'))q('#sldes').onclick=()=>{SL.logO=false;pintar();deshacer(des.seq)};
  if(q('#slpc'))q('#slpc').onclick=()=>{SL.plO=false;pintar()};
  qa('[data-rp]').forEach(b=>b.onclick=()=>denunciarDlg(b.dataset.rp,b.dataset.rn,SL.id,b.dataset.rb==='1'));
qa('[data-ex]').forEach(b=>b.onclick=()=>{const u=b.dataset.ex;dlg('¿Expulsar a este jugador de la partida?',{cancel:1,ok:'Expulsar',cr:1},async()=>{const r=await rpcSala('sala_expulsar',{p_sala:SL.id,p_user:u});if(!r.ok)toast(MSG[r.motivo]||'No se ha podido expulsar.');else cargarMiembros()})});
  /* Fichas: se arrastran solo a MI equipo; un toque abre el cuadro para cambiar o quitar */
  qa('.chip').forEach(ch=>{
    if(!esJug())return;let sx,sy,mv=false,on=false;
    ch.onpointerdown=e=>{if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY;mv=false;on=true;SL.drag=true;ch.setPointerCapture(e.pointerId);ch.style.zIndex=20};
    ch.onpointermove=e=>{if(!on)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>8)mv=true;if(mv)ch.style.transform='translate('+dx+'px,'+dy+'px) scale(1.25)'};
    ch.onpointerup=e=>{if(!on)return;on=false;
      SL.drag=false;if(!mv){SL.sel=SL.sel===ch.dataset.chip?null:ch.dataset.chip;pintar();return}
      ch.style.visibility='hidden';const h=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('sl-team'));ch.style.visibility='';
      SL.sel=null;if(h&&h.classList.contains('mine'))tocar(vistaS().mesa[ch.dataset.chip],ch.dataset.chip);
      else{if(h)toast('Solo puedes sumar puntos a tu equipo.');pintar()}};
    ch.onpointercancel=()=>{on=false;SL.drag=false;pintar()}})}

/* ---------- Inicio: invitaciones, modo de conteo y conectarse ---------- */
function invPoll(){
  clearTimeout(invT);if(view!=='home'||AUTH!=='user'||document.hidden)return;
  const paso=async()=>{
    if(view!=='home'||AUTH!=='user')return;
    let r;try{r=await sb.rpc('sala_invitaciones')}catch(e){r={error:1}}
    if(!r.error&&Array.isArray(r.data)){const hay=r.data.length>0,antes=INV.length>0;INV=r.data;if(hay!==antes&&view==='home'){const b=$('#go');if(b){b.classList.toggle('late',hay);const dot=b.querySelector('.mbadge');if(hay&&!dot)b.insertAdjacentHTML('beforeend','<span class="mbadge" aria-label="Tienes una invitación"></span>');if(!hay&&dot)dot.remove()}}}
    invT=setTimeout(paso,15000)};
  paso()}
const IC_CARTAS='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="4" y="7" width="14" height="19" rx="2.5" transform="rotate(-13 11 16.5)"/><rect x="13.5" y="5" width="14" height="19" rx="2.5" transform="rotate(10 20.5 14.5)" fill="rgba(255,255,255,.14)"/><circle cx="20.5" cy="14.5" r="2.3" fill="currentColor" stroke="none"/></svg>',
IC_TROFEO='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 4.5h14v7a7 7 0 0 1-14 0z" fill="rgba(255,255,255,.14)"/><path d="M9 7.5H5v2a4.2 4.2 0 0 0 4.4 4.2M23 7.5h4v2a4.2 4.2 0 0 1-4.4 4.2"/><path d="M16 18.5v4.5M12.5 23h7v4.5h-7zM10 27.5h12"/></svg>',
IC_PUERTA='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="17" height="24" rx="1.5" fill="rgba(0,0,0,.35)"/><path d="M6 4l11 3.6v16.8L6 28z" fill="rgba(255,255,255,.2)"/><circle cx="14" cy="16" r="1.2" fill="currentColor" stroke="none"/><path d="M3 28.5h26"/></svg>';
const IC_CUADRO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h6v7H3M9 8.500h6M3 19h12V8.500M15 13.500h6"/></svg>';
/* E-111 · «Jugar partida»: hoja inferior con tipo de partida y modo de tanteo (se recuerda el último modo) */
const JS_MS=300;let JS_ST='closed',JS_Q=null,JS_RE=false; /* closed|opening|open|closing; JS_Q = acción pendiente mientras abre; JS_RE = reabrir al terminar de cerrar */
const jsModo=()=>{try{return localStorage.getItem('musModo')==='c'?'c':'l'}catch(e){return'l'}};
function jugarSeguir(tipo,rid,cn){
  const seguir=c=>{SETUP_CONN=c;SETUP_SALA=null;SETUP_AM=tipo==='solo'?1:0;go('setup')};
  if(tipo==='solo'){SETUP_RK=[];seguir(cn)}else if(rid){SETUP_RK=[rid];seguir(cn)}else rkElegir(()=>seguir(cn))}
function jugarDlg(){
  if(JS_ST==='closing'){JS_RE=true;return}
  if(JS_ST!=='closed')return;
  const OP=[['j1',IC_CARTAS,'Partida rápida','Solo el marcador. Cuenta para tu ELO'],['j2',IC_TROFEO,'Partida de liga','Suma puntos y ELO en tus ligas'],['j4',IC_CUADRO,'Partida de torneo','Juega tu cruce pendiente']];
  let modo=jsModo();
  const d=document.createElement('div');d.className='jsheet';
  d.innerHTML='<div class="jsb"></div><div class="jsp" role="dialog" aria-modal="true" aria-label="Jugar partida"><i class="jsg"></i><b class="jst">Jugar partida</b><h3 class="jsh">¿Qué jugamos?</h3><div class="jso">'
    +OP.map(([id,ic,t,sb])=>'<button type="button" class="jsx" id="'+id+'"><span class="slic">'+ic+'</span><span class="jsq"><b>'+t+'</b><small>'+sb+'</small></span></button>').join('')
    +'</div><h3 class="jsh">¿Cómo llevamos el tanteo?</h3>'+segHTML('segj',[['l','Un móvil'],['c','Varios móviles']],modo)
    +'<h3 class="jsh">O si tienes un código/invitación</h3><div class="jso"><button type="button" class="jsx jsj'+(INV.length?' late':'')+'" id="j3"><span class="slic">'+IC_PUERTA+'</span><span class="jsq"><b>Unirme a una sala</b></span>'+(INV.length?'<span class="mbadge" aria-label="Tienes una invitación"></span>':'')+'</button></div></div>';
  document.body.appendChild(d);document.documentElement.classList.add('jsop');
  const P=d.querySelector('.jsp');
  segInit(d.querySelector('.seg'),modo,k=>{modo=k;try{localStorage.setItem('musModo',k)}catch(e){}},0);
  /* a prueba de toques: lo que se toque mientras abre se atiende al terminar de abrir (gana el último); tocar «Jugar partida» mientras cierra reabre */
  JS_ST='opening';JS_RE=false;JS_Q=null;
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));
  setTimeout(()=>{JS_ST='open';if(JS_Q){const q=JS_Q;JS_Q=null;q()}},JS_MS+40);
  const cerrar=fn=>{
    if(JS_ST==='opening'){JS_Q=()=>cerrar(fn);return}
    if(JS_ST!=='open')return;
    JS_ST='closing';JS_RE=false;document.documentElement.classList.remove('jsop');P.style.transition='';P.style.transform='';d.classList.remove('on');
    setTimeout(()=>{d.remove();document.documentElement.classList.remove('jsop');JS_ST='closed';if(fn){JS_RE=false;fn()}else if(JS_RE){JS_RE=false;jugarDlg()}},JS_MS)};
  d.querySelector('.jsb').onclick=()=>cerrar();
  /* deslizar hacia abajo para cerrar */
  {let y0=null,dy=0;
   P.addEventListener('touchstart',e=>{if(JS_ST!=='open'||e.touches.length!==1||e.target.closest('.seg'))return;y0=e.touches[0].clientY;dy=0},{passive:true});
   P.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0){P.style.transition='none';P.style.transform='translateY('+dy+'px)'}},{passive:true});
   const fin=()=>{if(y0==null)return;const v=dy;y0=null;dy=0;P.style.transition='';if(v>80)cerrar();else P.style.transform=''};
   P.addEventListener('touchend',fin);P.addEventListener('touchcancel',fin)}
  d.querySelector('#j1').onclick=()=>cerrar(()=>jugarSeguir('solo',null,modo==='c'));
  d.querySelector('#j2').onclick=()=>cerrar(()=>jugarSeguir('rank',null,modo==='c'));
  d.querySelector('#j4').onclick=()=>cerrar(()=>tElige(modo==='c'));
  d.querySelector('#j3').onclick=()=>cerrar(()=>conectarDlg())}
function modoDlg(tipo,rid){
  const d=document.createElement('div');d.className='ov c sl-modo';
  d.innerHTML='<div class="mp"><b>¿Cómo quieres llevar el conteo?</b><div class="sl-m2"><button class="ghost sl-mb" id="m1" type="button"><span>Local</span>'+help('modoLocal')+'</button><button class="ghost sl-mb" id="m2" type="button"><span>Conectando dispositivos</span>'+help('modoConectado')+'</button></div><button class="ghost" id="m0" type="button">‹ Atrás</button></div>';
  document.body.appendChild(d);
  d.querySelector('#m0').onclick=()=>{d.remove();if(!rid)jugarDlg()};
  const ir=cn=>{d.remove();jugarSeguir(tipo,rid,cn)};
  d.querySelector('#m1').onclick=()=>ir(false);
  d.querySelector('#m2').onclick=()=>ir(true)}
function conectarDlg(){
  if(S.game){dlg('Ya tienes una partida a medias. Termínala o abandónala antes de conectarte a otra.',{});return}
  const d=document.createElement('div');d.className='ov c';const inv=INV[0];
  d.innerHTML='<div class="mp"><b>Unirme a sala</b>'+(inv?'<div class="sl-inv"><p>Tu amigo <b>'+esc(inv.de||'alguien')+'</b> te ha invitado a una partida, ¿deseas unirte?</p><div class="row"><button class="ghost bl" id="ir">Rechazar</button><button class="cr" id="ia">Unirme</button></div></div><p class="sl-or">o con un código de sala</p>':'<p class="sl-or">Escribe el código de sala que te han pasado.</p>')
    +'<input id="cc" maxlength="8" placeholder="Código de sala" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><p id="cm" class="sl-msg"></p><div class="row"><button class="ghost cr2" id="cx">‹ Atrás</button><button class="cr" id="ck">Entrar</button></div>'
    +'</div>';
  document.body.appendChild(d);
  const msg=t=>{d.querySelector('#cm').textContent=t||''},busy=v=>d.querySelectorAll('button').forEach(b=>b.disabled=v);
  d.querySelector('#cx').onclick=()=>{d.remove();jugarDlg()};
  if(inv){
    d.querySelector('#ir').onclick=async()=>{busy(true);await rpcSala('sala_rechazar',{p_sala:inv.sala});INV=INV.filter(x=>x.sala!==inv.sala);d.remove();draw()};
    d.querySelector('#ia').onclick=async()=>{busy(true);msg('');const r=await rpcSala('sala_aceptar',{p_sala:inv.sala});
      if(!r.ok){busy(false);msg(MSG[r.motivo]||MSG.error);INV=INV.filter(x=>x.sala!==inv.sala);return}
      INV=INV.filter(x=>x.sala!==inv.sala);d.remove();await entrarSala({id:inv.sala,rol:'jugador',puesto:r.puesto},true)}}
  const ir=async()=>{
    const cod=d.querySelector('#cc').value.replace(/\s/g,'').toUpperCase();if(!cod){msg('Escribe el código.');return}
    busy(true);msg('');
    let r=await rpcSala('sala_unirse',{p_codigo:cod,p_rol:'espectador',p_puesto:null});
    if(!r.ok){busy(false);msg(MSG[r.motivo]||MSG.error);return}
    d.remove();
    if(r.rol==='jugador'){await entrarSala({id:r.sala,rol:'jugador',puesto:r.puesto},true);return}
    /* No tenía sitio: puede elegir un puesto libre («¿Qué jugador eres?») o solo mirar */
    const u=await sbUser();const m=await sb.from('sala_miembros').select('puesto,estado').eq('sala',r.sala);
    const ocupados=new Set((m.data||[]).filter(x=>x.puesto!=null&&x.estado!=='expulsado').map(x=>x.puesto)),libres=[0,1,2,3].filter(p=>!ocupados.has(p));
    quienDlg(cod,r.sala,libres)};
  d.querySelector('#ck').onclick=ir;d.querySelector('#cc').onkeydown=e=>{if(e.key==='Enter')ir()}}
function quienDlg(cod,sala,libres){
  const d=document.createElement('div');d.className='ov c';
  d.innerHTML='<div class="mp"><b>¿Qué jugador eres?</b><div class="opts g1">'+libres.map(p=>'<button data-p="'+p+'">Jugador '+(p+1)+'</button>').join('')+'<button class="ghost" id="qm">Solo mirar (espectador)</button><button class="ghost" id="qx">Cancelar</button></div><p id="qmsg" class="sl-msg"></p></div>';
  document.body.appendChild(d);
  d.querySelector('#qx').onclick=()=>{d.remove();rpcSala('sala_salir',{p_sala:sala})};
  d.querySelector('#qm').onclick=async()=>{d.remove();await entrarSala({id:sala,rol:'espectador',puesto:null},false)};
  d.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{
    const r=await rpcSala('sala_unirse',{p_codigo:cod,p_rol:'jugador',p_puesto:+b.dataset.p});
    if(!r.ok){d.querySelector('#qmsg').textContent=MSG[r.motivo]||MSG.error;if(r.motivo==='puesto_ocupado')b.remove();return}
    d.remove();await entrarSala({id:r.sala,rol:'jugador',puesto:r.puesto},true)})}
async function entrarSala(info,vs){
  const ok=await salaEntrar(info);
  if(!ok){if(!SL||!SL.cerrado)dlg(MSG.red,{});return}
  go('game');if(vs&&esJug())vsIntro()}

/* ---------- Iniciar partida conectada: el código se reserva al elegir el modo y se activa al «Aceptar y empezar» ---------- */
document.addEventListener('click',e=>{const c=e.target&&e.target.closest&&e.target.closest('#slc');if(c&&SETUP_SALA&&SETUP_SALA.codigo)compartirNat('Únete a mi partida de mus en MUS con el código '+SETUP_SALA.codigo)});
async function reservarSala(){
  const chip=()=>document.getElementById('slc');
  const r=await rpcSala('sala_crear',{p_cfg:{}});
  if(!r.ok){dlg(MSG[r.motivo]||MSG.red,{},()=>{SETUP_CONN=false;go('home')});return}
  SETUP_SALA={id:r.sala,codigo:r.codigo};
  if(chip())chip().innerHTML='SALA <b>'+r.codigo+'</b>'}
async function activarSala(p,tn){
  const me=meId();
  if(!p.includes(me)){dlg('Tu perfil tiene que jugar en la partida conectada.',{});return}
  if(!SETUP_SALA){dlg('Espera un momento: se está reservando el código de sala.',{});return}
  const c=S.cfg,cfg={meta:c.meta,juegos:c.juegos,vacas:c.vacas,inf:$('#inf').checked?1:0,am:SETUP_AM?1:0,rk:SETUP_RK.slice(),tn};
  const ok=$('#ok');ok.disabled=true;
  const r=await rpcSala('sala_activar',{p_sala:SETUP_SALA.id,p_cfg:cfg,p_juego:juegoVacio(),p_puestos:p.map(id=>isUuid(id)?id:null)});
  if(!r.ok){ok.disabled=false;dlg(r.motivo==='no_config'?'La sala ha caducado. Vuelve a elegir «Conectando varios dispositivos».':(MSG[r.motivo]||MSG.red),{});return}
  const info={id:SETUP_SALA.id,codigo:SETUP_SALA.codigo,rol:'jugador',puesto:p.indexOf(me)};SETUP_CONN=false;SETUP_SALA=null;
  if(cfg.rk.length)pAbrir(info.id,p,null,info.id);
  const ok2=await salaEntrar(info);
  if(!ok2){ok.disabled=false;dlg(MSG.red,{});return}
  go('game');vsIntro()}

/* ---------- Enganches con el resto de la app ---------- */
{const d0=draw;draw=function(){if(view!=='game'){app.classList.remove('sl');salaSoltar()}if(view!=='home')clearTimeout(invT);d0();if(view==='home')invPoll()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!SL||SL.cerrado)return;latido();resync().then(ok=>{if(ok&&SL&&view==='game'&&(!SL.ch||SL.conn!=='ok'))conectar()});if(view==='home')invPoll()});
window.addEventListener('online',()=>{if(SL&&!SL.cerrado)resync().then(ok=>{if(ok&&SL)conectar()})});
window.addEventListener('offline',()=>{if(SL){SL.conn='off';pintar()}});

view='welcome';
ensureClaims(progress());pruebaReclamo();
draw();
{const h=location.hash.slice(1);if(h&&!/access_token=|refresh_token=|error=|error_code=|type=(signup|recovery|magiclink|invite|email_change)/.test(h))PEND=h} // el enlace compartido se importa al iniciar sesión
avisoEnlace();
entrarUsuario().then(function(){window.__entDone=1;if(window.__entW)window.__entW()}) // sesión recordada en este dispositivo: entra directamente, sin pedir los datos
{const d1=draw;draw=function(){d1();wakeSync()}}
