/* ===================== E-125 · Arranque y llamadas al servidor =====================
   La sala en directo (varios móviles en una misma partida) ya no existe: en la mesa se cuenta en un solo móvil.
   Este archivo conserva lo que el resto de la app sigue usando: avisos (toast), llamadas al servidor (rpcSala),
   textos de error, iconos, y el arranque de la app. */
let SETUP_RK=[]; /* ligas elegidas para la partida de liga (las leen rkPerm y asignar) */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const toast=(t,ms)=>{document.querySelectorAll('.sl-toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='sl-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),ms||2600)};
async function rpcSala(fn,args){try{const{data,error}=await sb.rpc(fn,args||{});if(error)return{ok:false,motivo:error.code?'error':'red',error};return data===null||data===undefined?{ok:true}:data}catch(e){return{ok:false,motivo:'red'}}}
const MSG={intentos:'Demasiados intentos. Espera unos minutos y vuelve a probar.',red:'No se ha podido conectar. Revisa tu conexión e inténtalo de nuevo.',error:'No se ha podido completar. Inténtalo de nuevo.',no_amigo:'Solo puedes invitar a tus amigos.',nombre:'Algún nombre de equipo no está permitido. Elige otro.',limite:'Has llegado al límite. Inténtalo más tarde.',no_existe:'No se ha podido encontrar a ese jugador.',propio:'No puedes denunciarte a ti mismo.'};

const IC_CARTAS='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="4" y="7" width="14" height="19" rx="2.5" transform="rotate(-13 11 16.5)"/><rect x="13.5" y="5" width="14" height="19" rx="2.5" transform="rotate(10 20.5 14.5)" fill="rgba(255,255,255,.14)"/><circle cx="20.5" cy="14.5" r="2.3" fill="currentColor" stroke="none"/></svg>',
IC_TROFEO='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 4.5h14v7a7 7 0 0 1-14 0z" fill="rgba(255,255,255,.14)"/><path d="M9 7.5H5v2a4.2 4.2 0 0 0 4.4 4.2M23 7.5h4v2a4.2 4.2 0 0 1-4.4 4.2"/><path d="M16 18.5v4.5M12.5 23h7v4.5h-7zM10 27.5h12"/></svg>';
const IC_CUADRO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h6v7H3M9 8.500h6M3 19h12V8.500M15 13.500h6"/></svg>';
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
entrarUsuario() // sesión recordada en este dispositivo: entra directamente, sin pedir los datos
{const d1=draw;draw=function(){d1();wakeSync()}}
