/* ===================== E-125 · Arranque, hoja «Jugar partida» y llamadas al servidor =====================
   La sala en directo (varios móviles en una misma partida) ya no existe: en la mesa se cuenta en un solo móvil.
   Este archivo conserva lo que el resto de la app sigue usando: avisos (toast), llamadas al servidor (rpcSala),
   textos de error, iconos, la hoja «Jugar partida» y el arranque de la app. */
let SETUP_RK=[]; /* ligas elegidas para la partida de liga (las leen rkPerm y asignar) */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const toast=(t,ms)=>{document.querySelectorAll('.sl-toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='sl-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),ms||2600)};
async function rpcSala(fn,args){try{const{data,error}=await sb.rpc(fn,args||{});if(error)return{ok:false,motivo:error.code?'error':'red',error};return data===null||data===undefined?{ok:true}:data}catch(e){return{ok:false,motivo:'red'}}}
const MSG={intentos:'Demasiados intentos. Espera unos minutos y vuelve a probar.',red:'No se ha podido conectar. Revisa tu conexión e inténtalo de nuevo.',error:'No se ha podido completar. Inténtalo de nuevo.',no_amigo:'Solo puedes invitar a tus amigos.',nombre:'Algún nombre de equipo no está permitido. Elige otro.',limite:'Has llegado al límite. Inténtalo más tarde.',no_existe:'No se ha podido encontrar a ese jugador.',propio:'No puedes denunciarte a ti mismo.'};

const IC_CARTAS='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="4" y="7" width="14" height="19" rx="2.5" transform="rotate(-13 11 16.5)"/><rect x="13.5" y="5" width="14" height="19" rx="2.5" transform="rotate(10 20.5 14.5)" fill="rgba(255,255,255,.14)"/><circle cx="20.5" cy="14.5" r="2.3" fill="currentColor" stroke="none"/></svg>',
IC_TROFEO='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 4.5h14v7a7 7 0 0 1-14 0z" fill="rgba(255,255,255,.14)"/><path d="M9 7.5H5v2a4.2 4.2 0 0 0 4.4 4.2M23 7.5h4v2a4.2 4.2 0 0 1-4.4 4.2"/><path d="M16 18.5v4.5M12.5 23h7v4.5h-7zM10 27.5h12"/></svg>';
const IC_CUADRO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h6v7H3M9 8.500h6M3 19h12V8.500M15 13.500h6"/></svg>';
/* «Jugar partida»: hoja inferior con tres filas (rápida, liga y torneo); cada una lleva directa al tapete */
const JS_MS=300;let JS_ST='closed',JS_Q=null,JS_RE=false; /* closed|opening|open|closing; JS_Q = acción pendiente mientras abre; JS_RE = reabrir al terminar de cerrar */
function jugarDlg(){
  if(JS_ST==='closing'){JS_RE=true;return}
  if(JS_ST!=='closed')return;
  const OP=[['j1',IC_CARTAS,'Partida rápida','Solo el marcador'+(AUTH==='guest'?'':'. Cuenta para tu ELO')],['j2',IC_TROFEO,'Partida de liga','Suma puntos y ELO en tus ligas'],['j4',IC_CUADRO,'Partida de torneo','Juega tu cruce pendiente']];
  const d=document.createElement('div');d.className='jsheet';
  d.innerHTML='<div class="jsb"></div><div class="jsp" role="dialog" aria-modal="true" aria-label="Jugar partida"><i class="jsg"></i><b class="jst">Jugar partida</b><div class="jso">'
    +OP.map(([id,ic,t,sb])=>'<button type="button" class="jsx" id="'+id+'"><span class="slic">'+ic+'</span><span class="jsq"><b>'+t+'</b><small>'+sb+'</small></span></button>').join('')
    +'</div></div>';
  document.body.appendChild(d);document.documentElement.classList.add('jsop');
  const P=d.querySelector('.jsp');
  /* a prueba de toques: lo que se toque mientras abre se atiende al terminar de abrir (gana el último); tocar «Jugar partida» mientras cierra reabre */
  JS_ST='opening';JS_RE=false;JS_Q=null;
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));
  setTimeout(()=>{JS_ST='open';if(JS_Q){const q=JS_Q;JS_Q=null;q()}},JS_MS+40);
  const cerrar=fn=>{
    if(JS_ST==='opening'){JS_Q=()=>cerrar(fn);return}
    if(JS_ST!=='open')return;
    JS_ST='closing';JS_RE=false;P.style.transition='';P.style.transform='';d.classList.remove('on');
    setTimeout(()=>{d.remove();document.documentElement.classList.remove('jsop');JS_ST='closed';if(fn){JS_RE=false;fn()}else if(JS_RE){JS_RE=false;jugarDlg()}},JS_MS)};
  d.querySelector('.jsb').onclick=()=>cerrar();
  /* deslizar hacia abajo para cerrar */
  {let y0=null,dy=0;
   P.addEventListener('touchstart',e=>{if(JS_ST!=='open'||e.touches.length!==1)return;y0=e.touches[0].clientY;dy=0},{passive:true});
   P.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0){P.style.transition='none';P.style.transform='translateY('+dy+'px)'}},{passive:true});
   const fin=()=>{if(y0==null)return;const v=dy;y0=null;dy=0;P.style.transition='';if(v>80)cerrar();else P.style.transform=''};
   P.addEventListener('touchend',fin);P.addEventListener('touchcancel',fin)}
  d.querySelector('#j1').onclick=()=>cerrar(()=>partidaRapida());
  d.querySelector('#j2').onclick=()=>cerrar(()=>{if(AUTH==='guest')return pideCuenta();if(S.game){tAviso('Ya tienes una partida a medias. Acábala primero.');return}rkElegir(()=>partidaLiga(SETUP_RK.slice()))});
  d.querySelector('#j4').onclick=()=>cerrar(()=>AUTH==='guest'?pideCuenta():tElige())}

/* ---------- E-129 · sin cuenta: solo Inicio y partida rápida ---------- */
function pideCuenta(){const d=overlay('<p class="pct">Para esto tienes que iniciar sesión o crear una cuenta.</p><button type="button" class="gold" id="pc">Crear perfil</button><button type="button" class="ghost" id="pl">Iniciar sesión</button><button type="button" class="ghost" id="cx">Ahora no</button>','c pcta');
  const st=(id,o)=>{const e=d.querySelector(id);for(const k in o)e.style.setProperty(k,o[k],'important')},base={width:'100%',height:'46px','min-height':'46px',padding:'0','margin':'10px 0 0',border:'0','border-radius':'14px','font-size':'17px','text-shadow':'none','text-decoration':'none'};
  st('#pc',{...base,background:'linear-gradient(#f6d06a,#eebc4e)',color:'#123C26','box-shadow':'0 3px 0 #b88a2a'});
  st('#pl',{...base,background:'#fffdf5',color:'#123C26','box-shadow':'0 3px 0 #d9cda8'});
  st('#cx',{...base,background:'transparent',color:'#123C26','box-shadow':'none',border:'2px solid rgba(18,60,38,.2)'});
  d.querySelector('#pc').onclick=()=>{d.remove();crearPerfil()};d.querySelector('#pl').onclick=()=>{d.remove();login()};d.querySelector('#cx').onclick=()=>d.remove()}
{const g1=go;go=function(v){if(AUTH==='guest'&&!['home','game','welcome'].includes(v))return pideCuenta();return g1.apply(this,arguments)};
 const d0=draw;draw=function(){document.documentElement.classList.toggle('gst',AUTH==='guest');return d0.apply(this,arguments)}}

/* ---------- Arranque ---------- */
if(S.game&&S.game.sala){S.game=null;save()} /* una partida conectada guardada de versiones anteriores ya no se puede continuar */
view='welcome';
ensureClaims(progress());pruebaReclamo();
draw();
{const h=location.hash.slice(1);if(h&&!/access_token=|refresh_token=|error=|error_code=|type=(signup|recovery|magiclink|invite|email_change)/.test(h))PEND=h} // el enlace compartido se importa al iniciar sesión
avisoEnlace();
entrarUsuario().then(function(){window.__entDone=1;if(window.__entW)window.__entW()}) // sesión recordada en este dispositivo: entra directamente, sin pedir los datos
{const d1=draw;draw=function(){d1();wakeSync()}}
