/* Mus ID: código alfanumérico de 6 caracteres (provisional, derivado del id local; el definitivo lo dará el servidor) */
function musOf(f){if(!f)return'';if(!f.musId){let h=2166136261;const t=String(f.id||f.name||'');for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let o='';for(let k=0;k<6;k++){o+=A[h%32];h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h>>>3)^(h<<7)>>>0;h>>>=0}f.musId=o}return f.musId}
/* E-113 · Cartelito moderno al copiar el Mus ID y copia directa desde el perfil */
const ICO_COPIA='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/></svg>';
function musToast(id,txt){document.querySelectorAll('.mcto').forEach(x=>x.remove());const t=document.createElement('div');t.className='mcto';t.setAttribute('role','status');
  t.innerHTML='<i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>'+(txt||'Copiado')+'</span>'+(id?'<b>'+id+'</b>':'');
  document.body.appendChild(t);setTimeout(()=>t.remove(),2000)}
function musCopiar(f){const id='#'+musOf(f),ok=()=>musToast(id);
  const fb=()=>{const a=document.createElement('textarea');a.value=id;a.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(a);a.focus();a.select();try{document.execCommand('copy')}catch(e){}a.remove();ok()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(id).then(ok,fb);else fb()}
function musCopy(f,el){const id='#'+musOf(f);
  const ok=()=>musToast(id);
  const fb=()=>{const a=document.createElement('textarea');a.value=id;a.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(a);a.focus();a.select();try{document.execCommand('copy')}catch(e){}a.remove();ok()};
  const doCopy=()=>{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(id).then(ok,fb);else fb()};
  document.querySelectorAll('.mcpop').forEach(x=>x.remove());
  const pop=document.createElement('div');pop.className='mcpop';
  const b=document.createElement('button');b.type='button';b.textContent='Copiar';pop.appendChild(b);
  if(NAT.on&&NAT.plug('Share')){const b2=document.createElement('button');b2.type='button';b2.textContent='Compartir';pop.appendChild(b2);
    b2.onclick=e=>{e.stopPropagation();close();compartirNat('Añádeme en MUS: mi Mus ID es '+musOf(f))}}
  document.body.appendChild(pop);
  const r=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,bottom:innerHeight/2,width:0};
  const w=pop.offsetWidth,h=pop.offsetHeight;
  let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(innerWidth-w-8,x));
  let y=r.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);
  pop.style.left=x+'px';pop.style.top=y+'px';
  const away=e=>{if(!pop.contains(e.target))close()};
  const close=()=>{pop.remove();document.removeEventListener('pointerdown',away,true)};
  setTimeout(()=>document.addEventListener('pointerdown',away,true),0);
  b.onclick=e=>{e.stopPropagation();close();doCopy()}}
/* Búsqueda de jugadores: por nombre (sin tildes ni mayúsculas) o por Mus ID (campo f.musId, aún por asignar). */
const nrmQ=t=>String(t==null?'':t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const matchJ=(f,q)=>{q=nrmQ(q);if(!q)return true;if(nrmQ(f.name).includes(q))return true;const id=q.replace(/^(mus\s*id\s*:?\s*|#)/,'').replace(/\s/g,'');return !!id&&musOf(f).toLowerCase().includes(id)};
const ICO_RQ='<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c0-3.9 2.8-6.3 6.5-6.3s6.5 2.4 6.5 6.3z"/><path d="M18.5 7v6M15.5 10h6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none"/></svg>';
const reqBtnHTML=()=>{const n=reqList().length;return n?'<button class="rqbtn" id="rq" type="button">'+ICO_RQ+'<span>Solicitud de amistad</span><b class="rqc">'+n+'</b></button>':''};
/* Jugador que no es amigo: solo nombre, Mus ID y amarracos + botón de solicitud */
/* E-115 · Cancelar una solicitud enviada, solo si se confirma */
function cancelSolDlg(id,done){dlg('¿Deseas cancelar la solicitud?',{cancel:1,no:'No',ok:'Sí, cancelar',cr:1},async()=>{if(await borrarAmigo(id))done()})}
function userCard(u){
  const got=(S.reqIn||[]).includes(u.id),sent=(S.reqOut||[]).includes(u.id),V=vistaPerfil(u.id)||{f:u,p:blank()};
  const btn=got?'':'<button class="ubt'+(sent?' sent':'')+'" type="button" data-'+(sent?'cx':'rq')+'="'+u.id+'" aria-label="'+(sent?'Solicitud enviada':'Enviar solicitud de amistad')+'">'+(sent?ICO_SOL_OK:ICO_SOL_MAS)+'</button>';
  const elo=RK.elo&&RK.elo[u.id]!=null?rkElo(u.id):'—';
  return '<div class="card amc usr"><div class="amx"><span class="ama" data-p="'+u.id+'">'+avatarHTML(V.f||u,V.p,43)+'</span><span class="amn"><b class="amnm" data-p="'+u.id+'">'+esc(u.name)+'</b><span class="uidr"><span class="frid" data-mid="'+u.id+'" role="button" tabindex="0">#'+esc(musOf(u))+'</span>'+btn+'</span></span><span class="ame"><small>ELO</small><b>'+elo+'</b></span></div>'+(got?'<div class="usb"><button class="sgb acc" type="button" data-acc="'+u.id+'">'+ICO_SOL_OK+'Aceptar solicitud</button></div>':'')+'</div>'}
/* Menú con las solicitudes recibidas */
function reqMenu(){
  const d=overlay('');
  const paint=()=>{
    const L=reqList();if(!L.length){d.remove();friends();return}
    d.querySelector('.mpi').innerHTML='<h2 style="text-align:center">Solicitudes de amistad</h2><div class="rqls">'
     +L.map(u=>{const V=vistaPerfil(u.id)||{f:u,p:blank()};return '<div class="rqr"><div class="rqh"><span class="rqav">'+avatarHTML(V.f,V.p,44)+'</span><div class="rqi"><b class="frn">'+esc(u.name)+'</b><span class="frid">#'+esc(musOf(u))+'</span></div></div>'
      +'<div class="rqa"><small>¿Aceptar solicitud?</small><div class="rqb"><button type="button" class="rqy" data-ok="'+u.id+'" aria-label="Aceptar solicitud de '+esc(u.name)+'">Aceptar</button>'
      +'<button type="button" class="rqn" data-no="'+u.id+'" aria-label="Rechazar solicitud de '+esc(u.name)+'">Rechazar</button></div></div></div>'}).join('')
     +'</div><button id="dk" class="cr pri" type="button">Cerrar</button>';
    d.querySelector('#dk').onclick=()=>{d.remove();friends()};
    d.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{b.disabled=true;acceptReq(b.dataset.ok).then(paint)});
    d.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{b.disabled=true;rejectReq(b.dataset.no).then(paint)});
  };
  paint();
}
/* Cartel: «X ha aceptado tu solicitud. ¡Ya sois amigos!» (se muestra antes de la lista de amigos) */
function avisoAmigos(fin){
  const A=S.avisoAm||[],d=overlay('');
  d.querySelector('.mpi').innerHTML='<h2 style="text-align:center">¡Ya sois amigos!</h2><div class="rqls">'
   +A.map(u=>'<div class="rqr"><div class="rqi"><b class="frn">'+esc(u.name)+'</b><small style="color:#e9dcb3;font-size:14px;line-height:1.3">ha aceptado tu solicitud</small></div></div>').join('')
   +'</div><button id="dk" class="cr" type="button">Aceptar</button>';
  d.querySelector('#dk').onclick=()=>{S.avisoAm=[];save();d.remove();fin()}}
/* ---------- E-50: nombre de equipo compartido por la pareja ---------- */
async function cargarEquipos(){
  if(AUTH!=='user'||!S.uid)return false;
  let r;try{r=await sb.from('equipos_pareja').select('a,b,nombre')}catch(e){return false}
  if(!r||r.error||!Array.isArray(r.data))return false;
  const m={};r.data.forEach(x=>{m[[x.a,x.b].sort().join('|')]=x.nombre});S.eqp=m;save();return true}
function equipoDlg(fid){
  if(!isUuid(fid)||!S.uid)return;
  const k=[S.uid,fid].sort().join('|');
  const d=document.createElement('div');d.className='ov c';
  d.innerHTML=`<div class="mp eqd"><b>Nombre del equipo</b><p class="eqs">Cuando juegues con esta pareja, vuestro equipo se llamará así</p><input id="eqn" maxlength="${TEAM_MAX}" autocomplete="off" autocorrect="off" placeholder="Nombre del equipo" value="${esc((S.eqp||{})[k]||'')}"><p id="eqm" class="sl-msg" style="text-align:center"></p><div class="row"><button class="ghost cr2" id="eqx" type="button">Cancelar</button><button class="cr" id="eqk" type="button">Guardar</button></div></div>`;
  document.body.appendChild(d);
  const inp=d.querySelector('#eqn'),msg=t=>{d.querySelector('#eqm').textContent=t||''},busy=v=>d.querySelectorAll('button').forEach(b=>b.disabled=v);
  let tocado=false;inp.oninput=()=>{tocado=true;msg('')};
  cargarEquipos().then(ok=>{if(ok&&d.isConnected&&!tocado)inp.value=(S.eqp||{})[k]||''});
  d.querySelector('#eqx').onclick=()=>d.remove();
  d.querySelector('#eqk').onclick=async()=>{
    const v=inp.value.trim().replace(/\s+/g,' ').slice(0,TEAM_MAX);
    if(v&&nombreOfensivo(v)){msg('Ese nombre no está permitido. Elige otro.');return}
    busy(true);const r=await rpcSala('equipo_guardar',{p_con:fid,p_nombre:v});busy(false);
    if(!r||!r.ok){msg(r&&r.motivo==='nombre'?'Ese nombre no está permitido. Elige otro.':r&&r.motivo==='amistad'?'Solo puedes ponerle nombre a una pareja con un amigo.':(MSG[r&&r.motivo]||MSG.error));return}
    S.eqp=S.eqp||{};if(v)S.eqp[k]=v;else delete S.eqp[k];save();d.remove()}}
window.fitFx=l=>{const tw=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect().width},f=()=>l.querySelectorAll('.amnm').forEach(el=>{el.style.removeProperty('font-size');const bw=()=>el.getBoundingClientRect().width-2;if(tw(el)<=bw())return;const b=parseFloat(getComputedStyle(el).fontSize);let fs=Math.max(9,Math.floor(b*bw()/tw(el)*2)/2);el.style.fontSize=fs+'px';while(tw(el)>bw()&&fs>9){fs-=.5;el.style.fontSize=fs+'px'}});f();requestAnimationFrame(f);setTimeout(f,350);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(f);if(!window._fitRz){window._fitRz=1;addEventListener('resize',()=>{const x=document.querySelector('#list');if(x&&x.querySelector('.amnm'))window.fitFx(x)})}};
var AM_OPEN=null;
const AM_IC_ST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',AM_IC_EQ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18 14.4c2.2.7 3.5 2.7 3.5 5.6"/></svg>';
var SOC_TAB='am',SOC_Q=''; /* E-118: pestaña de Social («am» Amigos | «bq» Buscar jugadores) y última búsqueda hecha */
function friends(){
  if((S.avisoAm||[]).length){app.innerHTML='';avisoAmigos(friends);return}
  const P=progress(),mid=meId();
  app.innerHTML='<div class="top"><button id="b">‹ Inicio</button><h2>Social</h2></div>'
  +segHTML('segl',[['am','Amigos'],['bq','Buscar jugadores']],SOC_TAB)+'<div id="socb"></div>';
  const amC=f=>{const V=vistaPerfil(f.id)||{f:f,p:P[f.id]||blank(),res:null},p=V.p;return `<div class="card amc${AM_OPEN===f.id?' open':''}" data-f="${f.id}"><div class="amx"><span class="ama" data-p="${f.id}">${avatarHTML(V.f,p,43)}</span><span class="amn"><b class="amnm" data-p="${f.id}">${esc(f.name)}</b><span class="frid">#${musOf(f)}</span></span><span class="ame"><small>ELO</small><b>${rkElo(f.id)}</b></span></div><div class="amd"><div class="amdi"><div class="amdb"><button type="button" class="amb" data-st="${f.id}">${AM_IC_ST}Estadísticas</button><button type="button" class="amb" data-eq="${f.id}">${AM_IC_EQ}Nombre equipo</button></div></div></div></div>`};
  const body=()=>{
    const bq=SOC_TAB==='bq',box=$('#socb'),todos=live().filter(f=>f.id!==mid&&!f.gen);
    box.innerHTML=(bq?'<form class="sbx" id="sbf" autocomplete="off"><input id="sbq" type="search" placeholder="Nombre o MUS ID" enterkeyhint="search" aria-label="Nombre o MUS ID"><span class="sbi" id="sbg" role="button" tabindex="0" aria-label="Buscar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></span></form>':reqBtnHTML())+'<div id="list"></div>';
    const l=$('#list');
  const rd=q=>{
    if(!bq){l.innerHTML=todos.length?todos.map(amC).join(''):'<div class="card"><span style="color:var(--mute)">Aún no hay amigos.</span></div>';if(window.fitFx)fitFx(l);return}
    q=String(q||'').trim();
    if(!q){l.innerHTML='';return}
    const otros=usersAll().filter(u=>u.id!==mid&&!live().some(f=>f.id===u.id)&&matchJ(u,q));
    l.innerHTML=otros.map(userCard).join('')
      +(otros.length?'':'<div class="card"><span style="color:var(--mute)">Sin resultados para «'+esc(q)+'».</span></div>');
    if(window.fitFx)fitFx(l)};
  rd(bq?SOC_Q:'');
  l.onclick=ev=>{const cx=ev.target.closest('[data-cx]');if(cx){ev.stopPropagation();cancelSolDlg(cx.dataset.cx,()=>rd(SOC_Q));return}const rq=ev.target.closest('[data-rq]');if(rq){ev.stopPropagation();rq.disabled=true;enviarSol(rq.dataset.rq).then(ok=>{if(ok)musToast('','Solicitud enviada');rd(SOC_Q)});return}
    const ac=ev.target.closest('[data-acc]');if(ac){ev.stopPropagation();ac.disabled=true;acceptReq(ac.dataset.acc).then(()=>{SOC_TAB='am';SOC_Q='';friends()});return}
    const eq=ev.target.closest('[data-eq]');if(eq){ev.stopPropagation();equipoDlg(eq.dataset.eq);return}const st=ev.target.closest('[data-st]');if(st){ev.stopPropagation();vsStats(st.dataset.st);return}const pr=ev.target.closest('[data-p]');if(pr){let hueco=false;if(pr.classList.contains('amnm')){const rg=document.createRange();rg.selectNodeContents(pr);hueco=ev.clientX>rg.getBoundingClientRect().right+4}if(!hueco){profBack='friends';abrirPerfil(pr.dataset.p);return}}
    const cd=ev.target.closest('.amc:not(.usr)');if(cd){const ab=!cd.classList.contains('open');l.querySelectorAll('.amc.open').forEach(x=>x.classList.remove('open'));if(ab)cd.classList.add('open');AM_OPEN=ab?cd.dataset.f:null}};
  if(bq){
    const I=$('#sbq');I.value=SOC_Q;
    const go2=async()=>{const q=I.value.trim();SOC_Q=q;if(q)await buscarMusId(q);if(view==='friends'&&SOC_TAB==='bq')rd(q)};
    $('#sbf').onsubmit=e=>{e.preventDefault();go2()};
    $('#sbg').onclick=go2;
    $('#sbg').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go2()}};
    I.oninput=()=>{if(!I.value){SOC_Q='';rd('')}}}
    const rb=$('#rq');if(rb)rb.onclick=reqMenu};
  body();
  segInit(app.querySelector('.segl'),SOC_TAB,k=>{SOC_TAB=k;body()},0);
  $('#b').onclick=()=>go('home');
}
function vsStats(fid){
  const P=progress(),mid=meId(),me=P[mid]||blank(),z={g:0,w:0,l:0};
  const nm=esc(fname(fid));
  const row=(t,r,la,lb)=>{const pc=r.g?Math.round(100*r.w/r.g):0;
    return '<div class="vsr"><div class="vsh"><b>'+t+'</b>'+(r.g?'<span>('+pc+'% de victorias)</span>':'')+'</div>'
    +(r.g?'<div class="vsbar">'+(r.w?'<i class="vsw" style="flex:'+r.w+'">'+r.w+'</i>':'')+(r.l?'<i class="vsd" style="flex:'+r.l+'">'+r.l+'</i>':'')+'</div><div class="vsl"><span><u class="vsw"></u>'+la+'</span><span><u class="vsd"></u>'+lb+'</span></div>'
    :'<div class="vsbar vse"></div>')+'</div>'};
  const pt=me.pt[fid]||z,op=me.op[fid]||z;
  const d=overlay('<h2 style="text-align:center">Tú y '+esc(fname(fid))+'</h2>'
    +row('Como pareja',pt,'Victorias','Derrotas')+row('Como rivales',op,'Tú (victorias)',nm+' (victorias)')
    +'<button id="dk" class="cr pri">Cerrar</button>');
  d.querySelector('#dk').onclick=()=>d.remove();
}
function overlay(html,cls){const d=document.createElement('div');d.className='ov c'+(cls?' '+cls:'');d.innerHTML='<div class="mp" style="max-height:min(calc(82*var(--vh)),calc(calc(100*var(--vh)) - 90px));overflow:hidden"><div class="mpi">'+html+'</div></div>';document.body.appendChild(d);return d}
function flyMedal(d,hd,html,pend){
  const nw=hd.querySelector('.mnew');if(!nw)return;
  const r=hd.getBoundingClientRect(),f=document.createElement('div');
  f.className='mfly';f.style.left=r.left+'px';f.style.top=r.top+'px';if(hd.classList.contains('lg')){f.style.width=r.width+'px';f.style.height=r.height+'px'}f.style.setProperty('--fall','-'+Math.ceil(r.top+r.height+40)+'px');
  f.innerHTML=html;document.body.appendChild(f);d._fly=f;
  /* El modal se recoloca (al desaparecer el botón «Reclamar» o cambiar el viewport) mientras cae la medalla: la copia fija sigue al hueco real en cada fotograma */
  const track=()=>{if(!f.isConnected)return;if(!hd.isConnected){f.remove();return}const q=hd.getBoundingClientRect();f.style.left=q.left+'px';f.style.top=q.top+'px';requestAnimationFrame(track)};
  requestAnimationFrame(track);
  nw.style.animation='none';nw.style.visibility='hidden';
  setTimeout(()=>{f.remove();nw.style.visibility='';nw.style.filter='brightness(1.05) drop-shadow(0 0 9px rgba(255,210,80,.6))';if(pend)hd.classList.add('hp')},2400);
}
const destBtn=on=>'<button class="cr" id="dst" type="button"'+(on?' disabled style="opacity:.65"':'')+'>'+(on?'Destacada en tu perfil':'Destacar en mi perfil')+'</button>';
function medalInfo(m,p,CL){
  let claimed=false;const d=overlay('');
  const draw=anim=>{
    const r=p.md[m.id]||{lvl:0,t:[],w:[]},cl=CL?Math.min(r.lvl,CL[m.id]||0):r.lvl,v=m.soon?0:m.val(stat(p)),nx=m.goals[cl],pd=!m.soon&&cl<r.lvl,vv=pd?nx:Math.min(v,nx);
    const big=true,S=big?132:88,hc=big?' lg':'',nt=m.notaF?m.notaF(p):m.nota;
    const head=anim?'<div class="mhd'+hc+'"><span class="mold">'+medal(m,cl-1,S)+'</span><span class="mnew">'+medal(m,cl,S)+'</span></div>':'<div class="mhd'+hc+(pd?' hp':'')+'">'+medal(m,cl,S)+'</div>';
    const top=big?'<div class="mtop"><div class="mtl">'+head+'<b>'+medalLbl(m,cl)+'</b></div><div class="mtr"><h2>'+esc(m.name)+'</h2><div class="mph">'+esc(m.desc)+'</div>'+(m.req?'<div class="mhow"><small>Cómo se consigue</small>'+esc(m.req(nx!==undefined?nx:m.goals[m.goals.length-1]))+'</div>':'')+'</div></div>':'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">'+head+'<h2>'+esc(m.name)+'</h2><div style="color:var(--mute)">'+esc(m.desc)+'</div><b>'+medalLbl(m,cl)+'</b></div>';
    d.querySelector('.mpi').classList.add('mdet');d.querySelector('.mpi').innerHTML=top
      +(m.soon?'<div style="color:var(--mute)">Disponible en una próxima versión.</div>':(nx!==undefined?'<div><div class="bar"><i style="width:'+Math.round(100*vv/nx)+'%;background:'+TIERC[Math.max(0,cl-1)][0]+'"></i></div><div style="margin-top:4px">Siguiente nivel ('+LV[cl]+'): '+'<span style="white-space:nowrap">'+fmt(vv)+' / '+fmt(nx)+'</span></div></div>':'<div><b>¡Nivel máximo alcanzado!</b></div>'))
      +(pd?'<button class="rcl lat" data-rc="'+m.id+'"'+rclStyle(Math.max(0,cl-1))+'>Reclamar medalla</button>':'')+(CL&&cl>0&&!m.soon?destBtn(medEsDest(m.id,p)):'')+'<button id="dk" class="cr'+((pd||(CL&&cl>0&&!m.soon))?' sec':' pri')+'">Cerrar</button>'+(nt?'<div class="mnota">* '+esc(nt)+'</div>':'');
    d.querySelector('#dk').onclick=()=>{if(d._fly)d._fly.remove();d.remove();if(claimed)(view==='medallas'?medallas():profile())};
    if(anim)flyMedal(d,d.querySelector('.mhd'),medal(m,cl,big?d.querySelector('.mhd').offsetWidth:88),pd);
    const ds=d.querySelector('#dst');if(ds&&!ds.disabled)ds.onclick=()=>{medMarcar(m.id);draw(false)};
    const rc=d.querySelector('[data-rc]');
    if(rc)rc.onclick=()=>{CL[m.id]=cl+1;claimed=true;save();subirReclamos();draw(true)};
  };
  draw(false);
}
function secInfo(m,p,CL){
  let claimed=false;const d=overlay('');
  const draw=anim=>{
    const u=p.sec[m.id],pd=!!u&&!!CL&&!CL[m.id],von=!!u&&!pd;
    const head=anim?'<div class="mhd sp lg"><span class="mold">'+medal(m,0,132)+'</span><span class="mnew">'+medal(m,SPEC,132)+'</span></div>':'<div class="mhd sp lg'+(pd?' hp':'')+'">'+medal(m,von?SPEC:0,132)+'</div>';
    d.querySelector('.mpi').classList.add('mdet');d.querySelector('.mpi').innerHTML='<div class="mtop"><div class="mtl">'+head+'<b>Medalla especial</b></div><div class="mtr"><h2>'+esc(m.name)+'</h2><div class="mph">'+esc(m.desc)+'</div><div class="mhow"><small>Cómo se consigue</small>'+(u?esc(m.req):'?')+'</div></div></div>'
      +(pd?'<button class="rcl lat" data-rc="'+m.id+'"'+rclStyle(6)+'>Reclamar medalla</button>':'')+(CL&&von?destBtn(medEsDest(m.id,p)):'')+'<button id="dk" class="cr'+((pd||(CL&&von))?' sec':' pri')+'">Cerrar</button>'+(m.nota&&u?'<div class="mnota">* '+esc(m.nota)+'</div>':'');
    d.querySelector('#dk').onclick=()=>{if(d._fly)d._fly.remove();d.remove();if(claimed)(view==='medallas'?medallas():profile())};
    if(anim)flyMedal(d,d.querySelector('.mhd'),medal(m,SPEC,d.querySelector('.mhd').offsetWidth),false);
    const ds=d.querySelector('#dst');if(ds&&!ds.disabled)ds.onclick=()=>{medMarcar(m.id);draw(false)};
    const rc=d.querySelector('[data-rc]');
    if(rc)rc.onclick=()=>{CL[m.id]=1;claimed=true;save();subirReclamos();draw(true)};
  };
  draw(false);
}
const GLY=[
'<path d="M24 38V24" stroke="#1d2a44" stroke-width="3" stroke-linecap="round"/><path d="M24 27c-9 0-11-7-11-11 9 0 11 4 11 11z" fill="#bfe6a0" stroke="#1d2a44" stroke-width="1.8"/><path d="M24 24c8 0 10-6 10-10-8 0-10 5-10 10z" fill="#8fd16e" stroke="#1d2a44" stroke-width="1.8"/>',
'<path d="M8 13c6-2.5 12-1.5 16 2 4-3.5 10-4.5 16-2v22c-6-2.5-12-1.5-16 2-4-3.500-10-4.5-16-2z" fill="#f6efdc" stroke="#1d2a44" stroke-width="2" stroke-linejoin="round"/><path d="M24 15v22" stroke="#1d2a44" stroke-width="1.6"/>',
null,null,null,
'<path d="M5 24c6-11 13-14 19-14s13 3 19 14c-6 11-13 14-19 14S11 35 5 24z" fill="#fff" stroke="#1d2a44" stroke-width="2.4"/><circle cx="24" cy="24" r="8" fill="#2f6fb0" stroke="#1d2a44" stroke-width="1.8"/><circle cx="24" cy="24" r="3.4" fill="#1d2a44"/>',
null,null,
'<path d="M24 4l6 12.5 13.5 1.6-10 9.2 2.8 13.4L24 33.800 11.700 40.700l2.800-13.400-10-9.200L18 16.500z" fill="#ffe27a" stroke="#1d2a44" stroke-width="2.2" stroke-linejoin="round"/>',
null];
const glyph=i=>{const g=GLY[i];if(g)return g;
  if(i===2)return art('c');if(i===3)return '<g transform="translate(-4 -2) scale(2.100)">'+LI.P+'</g>';if(i===4)return art('e');if(i===6)return art('o');
  if(i===7)return '<g transform="scale(2)">'+TICON+'</g>';return '<g transform="scale(2)">'+LI.G+'</g>'};
const AVIMG=["img/avatar-as-oros.webp?v=3","img/avatar-as-copas.webp?v=3","img/avatar-as-espadas.webp?v=3","img/avatar-as-bastos.webp?v=3"];
const ACES=['o','c','e','b'],ACEN=['Oros','Copas','Espadas','Bastos'];
const PRUEBA_MARCOS=false; // SOLO PRUEBAS: desbloquea los 10 marcos para elegirlos. Poner false para quitarlo
const lgCap=p=>PRUEBA_MARCOS?9:p.lg;
const aceImg=k=>'<img alt="" draggable="false" src="'+AVIMG[Math.max(0,ACES.indexOf(k))]+'">';
const avFrame=(fr,inner,s)=>'<span class="av" style="--s:'+s+'px"><span class="ct">'+inner+'</span></span>'; /* E-51: sin marcos (fr se ignora) */
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
/* Emblemas de liga (Senda, rangos, versus, victoria): imagen propia. Los marcos FRAMES quedan solo para el avatar */
const EMBL=['img/emblema-liga-0.webp','img/emblema-liga-1.webp','img/emblema-liga-2.webp','img/emblema-liga-3.webp','img/emblema-liga-4.webp','img/emblema-liga-5.webp','img/emblema-liga-6.webp','img/emblema-liga-7.webp','img/emblema-liga-8.webp','img/emblema-liga-9.webp'];
const lgEmblem=(i,s)=>'<span class="av lge" style="--s:'+s+'px"><img class="le" alt="" draggable="false" src="'+EMBL[Math.max(0,Math.min(EMBL.length-1,i))]+'"></span>';
/* E-51 · Foto de perfil: va en Supabase Storage (bucket «avatares», ruta <mi id>/<marca de tiempo>.jpg) y en mi avatar solo se guarda esa marca («i»). Sin foto, sale el as */
const AV_BUCKET='avatares';
const avUrl=f=>{const v=f&&f.av,i=v&&Number.isInteger(v.i)&&v.i>0?v.i:0;return i&&isUuid(f.id)?SB_URL+'/storage/v1/object/public/'+AV_BUCKET+'/'+f.id+'/'+i+'.jpg':null};
const avOf=(f,p)=>{const v=f&&f.av||{},a=ACES.includes(v.a)?v.a:'o';return{a:a,u:avUrl(f)}};
const avInner=(a,u)=>u?'<img alt="" draggable="false" decoding="async" src="'+u+'" onerror="this.onerror=null;this.src=\''+AVIMG[Math.max(0,ACES.indexOf(a))]+'\'">':aceImg(a); /* si la foto no carga, se ve el as */
const avatarHTML=(f,p,s)=>{const v=avOf(f,p);return avFrame(0,avInner(v.a,v.u),s)};
async function fotoSubir(blob){
  if(AUTH!=='user'||!S.uid)return{error:'sesion'};
  const t=Date.now();
  try{const{error}=await sb.storage.from(AV_BUCKET).upload(S.uid+'/'+t+'.jpg',blob,{contentType:'image/jpeg',cacheControl:'31536000',upsert:false});
    if(error)return{error:errTxt(error)};return{i:t}}catch(e){return{error:'red: '+(e&&e.message||e)}}}
async function fotosBorrar(dejar){ /* borra mis fotos de Storage: todas, o todas menos la marca «dejar» */
  try{if(!S.uid)return;const B=sb.storage.from(AV_BUCKET),{data}=await B.list(S.uid,{limit:100});
    const del=(data||[]).filter(o=>o&&o.name&&(!dejar||o.name!==dejar+'.jpg')).map(o=>S.uid+'/'+o.name);
    if(del.length)await B.remove(del)}catch(e){}}
function fotoBlob(ed){return new Promise(res=>{try{ /* recorta lo que se ve dentro del círculo y lo deja en 256×256 JPEG */
  const D=256,k=ed.k0*ed.z,c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d');
  x.fillStyle='#123423';x.fillRect(0,0,D,D);x.imageSmoothingQuality='high';
  x.drawImage(ed.im,ed.w/2-(ed.V/2+ed.ox)/k,ed.h/2-(ed.V/2+ed.oy)/k,ed.V/k,ed.V/k,0,0,D,D);
  c.toBlob(b=>res(b),'image/jpeg',0.85)}catch(e){res(null)}})}
/* Recorte a pantalla grande: círculo con cuadrícula; se arrastra y se pellizca (o rueda) la foto. Devuelve {blob} | {cancel:true} | null (no se pudo abrir) */
function fotoRecortar(file){return new Promise(res=>{
  const url=URL.createObjectURL(file),im=new Image();
  const fin=v=>{try{URL.revokeObjectURL(url)}catch(e){}res(v)};
  im.onerror=()=>fin(null);
  im.onload=()=>{
    const w=im.naturalWidth,h=im.naturalHeight;if(!w||!h){fin(null);return}
    const o=document.createElement('div');o.className='crp';
    o.innerHTML='<div class="crt">Ajusta tu foto</div><div class="crs"><div class="crc"><i class="v" style="left:33.333%"></i><i class="v" style="left:66.666%"></i><i class="h" style="top:33.333%"></i><i class="h" style="top:66.666%"></i></div></div><div class="crh">Arrastra y pellizca para encajar la foto</div><div class="crb"><button type="button" class="sec" id="crx">Cancelar</button><button type="button" class="pri" id="cro">Usar foto</button></div>';
    document.body.appendChild(o);
    const st=o.querySelector('.crs'),cc=o.querySelector('.crc');
    im.draggable=false;st.insertBefore(im,cc);
    const SW=st.clientWidth,SH=st.clientHeight,V=Math.max(120,Math.round(Math.min(SW*.9,SH*.92,420)));
    cc.style.width=cc.style.height=V+'px';cc.style.margin=(-V/2)+'px 0 0 '+(-V/2)+'px';
    const ed={im:im,w:w,h:h,z:1,ox:0,oy:0,V:V,k0:V/Math.min(w,h)};
    const clamp=()=>{const k=ed.k0*ed.z,mx=Math.max(0,(w*k-V)/2),my=Math.max(0,(h*k-V)/2);ed.ox=Math.max(-mx,Math.min(mx,ed.ox));ed.oy=Math.max(-my,Math.min(my,ed.oy))};
    const place=()=>{const k=ed.k0*ed.z,W=w*k,H=h*k;im.style.width=W+'px';im.style.height=H+'px';im.style.left=(SW/2+ed.ox-W/2)+'px';im.style.top=(SH/2+ed.oy-H/2)+'px'};
    const zoom=z=>{ed.z=Math.max(1,Math.min(5,z))};
    const P=new Map();['gesturestart','gesturechange'].forEach(t=>st.addEventListener(t,e=>e.preventDefault()));
    st.addEventListener('pointerdown',e=>{try{st.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});e.preventDefault()});
    st.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;
      const nx=e.clientX,ny=e.clientY;
      if(P.size===1){ed.ox+=nx-a.x;ed.oy+=ny-a.y}
      else if(P.size===2){ /* dos dedos: zoom y desplazamiento a la vez (el punto que pellizcas sigue bajo los dedos) */
        const o=[...P].find(([k])=>k!==e.pointerId)[1],R=st.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2,
          m0x=(a.x+o.x)/2,m0y=(a.y+o.y)/2,m1x=(nx+o.x)/2,m1y=(ny+o.y)/2,d0=Math.hypot(a.x-o.x,a.y-o.y),d1=Math.hypot(nx-o.x,ny-o.y),z0=ed.z;
        if(d0>0)zoom(z0*d1/d0);const r=ed.z/z0;
        ed.ox=(m1x-cx)-(m0x-cx-ed.ox)*r;ed.oy=(m1y-cy)-(m0y-cy-ed.oy)*r}
      a.x=nx;a.y=ny;clamp();place()});
    const up=e=>{P.delete(e.pointerId)};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
    st.addEventListener('wheel',e=>{e.preventDefault();zoom(ed.z*(e.deltaY<0?1.07:.93));clamp();place()},{passive:false});
    place();
    o.querySelector('#crx').onclick=()=>{o.remove();fin({cancel:true})};
    o.querySelector('#cro').onclick=async e=>{e.target.disabled=true;const b=await fotoBlob(ed);o.remove();fin(b?{blob:b}:null)};
  };
  im.src=url})}
function pickAvatar(f,p){
  const cur=avOf(f,p),canImg=AUTH==='user'&&!!S.uid&&f.id===S.uid;
  const sel={a:cur.a,mode:cur.u?'i':'a',blob:null,pu:null};
  const SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const ICI=SV+'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5.5 4 4 2.5-2.5L20 18"/></svg>';
  const ICC=SV+'<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/></svg>';
  const CHK=SV.replace('stroke-width="2"','stroke-width="3"')+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const d=overlay('<b class="apt0">Tu avatar</b><div id="apv"></div><div class="apt"></div><div id="apn"></div><div id="apm" style="min-height:16px;font-size:12.5px;color:var(--mute);text-align:center"></div><div class="row"><button class="ghost cr2" id="cx">Cancelar</button><button id="ok" class="cr">Guardar</button></div>');
  const q=x=>d.querySelector(x),msg=t=>{q('#apm').textContent=t||''};
  /* Galería: una sola foto, en cuanto la tocas sale el recorte. Cámara: «capture» abre la cámara directamente */
  const gal=document.createElement('input'),cam=document.createElement('input');
  [gal,cam].forEach(i=>{i.type='file';i.accept='image/*';i.style.display='none';d.appendChild(i)});cam.setAttribute('capture','user');
  const prev=()=>{
    const pv=q('#apv'),im=u=>'<img alt="" draggable="false" src="'+u+'">';
    if(sel.mode==='a'){pv.innerHTML=avFrame(0,aceImg(sel.a),100);return}
    if(sel.pu){pv.innerHTML=avFrame(0,im(sel.pu),100);return}
    if(cur.u){pv.innerHTML=avFrame(0,avInner(sel.a,cur.u),100);return}
    pv.innerHTML=avFrame(0,ICI,100);pv.querySelector('.ct').classList.add('ph')};
  const panel=()=>{const n=q('#apn');msg('');
    if(sel.mode==='a'){n.innerHTML='<div class="apk">'+ACES.map((k,i)=>'<button type="button" data-a="'+k+'" class="'+(k===sel.a?'on':'')+'" aria-label="As de '+ACEN[i]+'">'+aceImg(k)+'</button>').join('')+'</div>';
      n.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sel.a=b.dataset.a;panel();prev()});return}
    n.innerHTML='<div class="api"><button type="button" id="apg"'+(canImg?'':' disabled')+'>'+ICI+'<span>Galería</span></button><button type="button" id="apc"'+(canImg?'':' disabled')+'>'+ICC+'<span>Tomar foto</span></button></div>';
    q('#apg').onclick=()=>gal.click();q('#apc').onclick=()=>cam.click()};
  const draw=()=>{const t=q('.apt');
    t.innerHTML=[['a','As'],['i','Imagen']].map(([m,x])=>'<button type="button" data-m="'+m+'" class="'+(sel.mode===m?'on':'')+'">'+(sel.mode===m?CHK:'')+x+'</button>').join('');
    t.querySelectorAll('button').forEach(b=>b.onclick=()=>{sel.mode=b.dataset.m;draw()});
    panel();prev()};
  const onFile=async inp=>{const file=inp.files&&inp.files[0];inp.value='';if(!file)return;
    if(file.type&&!/^image\//.test(file.type)){msg('Ese archivo no es una imagen.');return}
    const r=await fotoRecortar(file);
    if(!r){msg('No se ha podido abrir esa imagen. Prueba con otra.');return}
    if(r.cancel)return;
    if(sel.pu)URL.revokeObjectURL(sel.pu);sel.blob=r.blob;sel.pu=URL.createObjectURL(r.blob);sel.mode='i';draw()};
  gal.onchange=()=>onFile(gal);cam.onchange=()=>onFile(cam);
  const close=()=>{if(sel.pu)URL.revokeObjectURL(sel.pu);d.remove()};
  draw();
  q('#cx').onclick=close;
  q('#ok').onclick=async()=>{
    const B=q('#ok');let i=0;const blob=sel.mode==='i'?sel.blob:null;
    if(sel.mode==='i'){
      if(!canImg)return;
      if(!blob){if(cur.u)i=f.av.i;else{msg('Elige una foto de la galería o hazte una.');return}}
    }
    if(blob){B.disabled=true;B.textContent='Subiendo…';const r=await fotoSubir(blob);B.disabled=false;B.textContent='Guardar';
      if(r.error){msg('No se ha podido subir la foto ('+String(r.error).slice(0,110)+').');return}i=r.i}
    const quitar=sel.mode==='a'&&!!cur.u;
    f.av=i?{a:sel.a,f:-1,i:i}:{a:sel.a,f:-1};save();close();profile();
    if(blob||quitar){clearTimeout(resT);subirResumenYa().then(ok=>{if(ok)fotosBorrar(i||0)})} /* la foto antigua se borra cuando el perfil ya apunta a la nueva */
    else subirResumen()};
}
const STAT_IMG_V='img/stat-victorias.webp?v=2';
const STAT_IMG_R='img/stat-racha.webp?v=2';
const STAT_IMG_P='img/stat-pareja.webp';
/* Tapete de la liga (el mismo de la Senda del Órdago) para el perfil: emblema, liga, título y amarracos del jugador */
function lgTapete(i,tr){const l=LEAGUES[i];
  return '<div class="nd cur" data-l="'+i+'"><div class="nt"><div class="emb">'+lgEmblem(i,68)+'</div><div class="ni"><div class="nm'+(l[0].length>9?' nmx':'')+'">'+l[0]+'</div></div></div></div>'}
function profile(){
  const V=vistaPerfil(S.profile);if(!V){go('friends');return}
  const f=V.f,p=V.p,lg=p.lg,cur=LEAGUES[lg],nx=LEAGUES[lg+1];
  const real=FAM.filter(m=>!m.soon),got=real.filter(m=>effLvl(f,p,m.id)>0).length;
  const mine=f.id===meId();if(mine)ensureClaims();const CL=mine?((S.claim||{})[f.id]||{}):null; // en mi perfil se muestra el nivel reclamado; el pendiente late
  const shown=m=>CL?Math.min(lvl(p,m.id),CL[m.id]||0):lvl(p,m.id),pendF=m=>CL&&!m.soon&&lvl(p,m.id)>(CL[m.id]||0);
  const mates=matesOf(f.id,p,V.res).slice(0,8),bm=mejorDe(mates);
  const mtab=(a,rk)=>'<div class="mtw"><table class="mt"><thead><tr><th class="l">Pareja</th><th>PJ</th><th>V</th><th>D</th><th>%</th></tr></thead><tbody>'+a.map((r,n)=>'<tr><td class="l">'+(rk?'<span class="mrk">'+(n+1)+'</span>':'')+'<a class="mnl" role="button" tabindex="0" data-pid="'+esc(r.id)+'">'+esc(fname(r.id))+'</a></td><td>'+r.g+'</td><td>'+r.w+'</td><td>'+r.l+'</td><td class="mpc">'+Math.round(100*r.w/r.g)+'%</td></tr>').join('')+'</tbody></table></div>';
  /* E-111 · Perfil sin scroll: mismo diseño para el mío y el de otros; sin ligas ni torneos */
  const ICO_DOTS='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    PEN='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/></svg>',
    ajustes=mine&&profBack==='home',cuenta=!mine&&AUTH==='user'&&isUuid(f.id),pl=(n,a,b)=>n+' '+(n===1?a:b);
  const lv=m=>SEC.includes(m)?SPEC:effLvl(f,p,m.id),dm=medDest(f,p);
  const cands=[...(dm?[dm]:[]),...real.filter(m=>m!==dm&&effLvl(f,p,m.id)>0).sort((x,y)=>effLvl(f,p,y.id)-effLvl(f,p,x.id))].slice(0,4);
  const pend=mine&&pendCount(f.id)>0;
  app.innerHTML='<div class="top pf2t"><button id="b">‹ '+(profPila.length?'Atrás':profBack==='home'?'Inicio':'Social')+'</button><h2>Perfil</h2>'+(ajustes?'<button id="pgear" class="pf2g" aria-label="Ajustes">'+ICO_GEAR+'</button>':cuenta?'<button id="pdots" class="pf2g" aria-label="Más opciones">'+ICO_DOTS+'</button>':'<span class="pf2g"></span>')+'</div>'
  +'<div class="card pcard pf2c"><div class="phd"><div class="pav"><button class="avb" id="av" aria-label="Avatar"'+(mine?'':' disabled style="opacity:1"')+'>'+avatarHTML(f,p,68)+(mine?'<i class="pf2pen">'+PEN+'</i>':'')+'</button></div>'
  +'<div class="pid"><div class="pf2nr"><label class="pl1">'+(mine?'<input id="pn" class="pnm" maxlength="'+NAME_MAX+'" autocomplete="off" value="'+esc(f.name)+'">':'<div class="pnm ro">'+esc(f.name)+'</div>')+'</label></div>'
  +(mine?'<p class="pnerr" id="pnerr" role="alert"></p>':'')+'<button type="button" class="pf2id" id="pmid" aria-label="Copiar Mus ID">#'+musOf(f)+ICO_COPIA+'</button></div></div></div>'+(mine?'':'<div class="pf2rq">'+(V.amigo?'<button class="sgb sta" type="button" data-sta="'+f.id+'">'+AM_IC_ST+'Estadísticas</button>':solBtn(f.id))+'</div>')
  +'<div class="pf2s"><div class="pf2x pf2e"><b>'+rkElo(mine?S.uid:f.id)+'</b><small>ELO</small></div><div class="pf2x"><b>'+fmt(p.w)+'</b><small>'+(p.w===1?'Victoria':'Victorias')+'</small></div><div class="pf2x"><b>'+fmt(p.best)+'</b><small>Mejor racha</small></div></div>'
  +'<div class="card pf2c pf2par"><div class="fr"><b>Mejor pareja</b>'+(mates.length?'<button class="pf2v" id="ap" type="button">Ver todas</button>':'')+'</div><div class="pf2by">'
  +(bm?'<div class="pf2bp"><span class="pf2bav">'+rkAv(bm.id,58)+'</span><span class="pf2bn"><b class="mnl" role="button" tabindex="0" data-pid="'+esc(bm.id)+'">'+esc(fname(bm.id))+'</b><small>'+pl(bm.g,'partida','partidas')+'</small></span><span class="pf2pc">'+Math.round(100*bm.w/bm.g)+'%</span></div>':'<span class="pf2mu">'+(mates.length?'Aún no hay victorias con ninguna pareja.':'Todavía no ha jugado con ninguna pareja.')+'</span>')+'</div></div>'
  +'<div class="card pf2c pf2med"><div class="fr"><b>Medallas</b><button class="pf2v" id="mdall" type="button" style="position:relative">Ver todas'+(pend?'<span class="mbadge" style="top:-6px;right:-6px" aria-label="Medallas pendientes"></span>':'')+'</button></div><div class="pf2by">'
  +(cands.length?'<div class="pf2md">'+cands.map(m=>'<button type="button" class="pf2m" data-md="1">'+medal(m,lv(m),[0,88,80,70,62][cands.length])+'<small>'+esc(m.name)+'</small></button>').join('')+'</div>':'<span class="pf2mu">'+(mine?'Todavía no tienes medallas.':'Todavía no tiene medallas.')+'</span>')+'</div></div>'
  +(!V.mine&&!V.res&&!V.amigo?'<p class="wnote">Este jugador aún no ha publicado sus estadísticas.</p>':'')
  +(ajustes?'<p class="wnote pf2l"><a class="plink" href="privacidad.html" target="_blank" rel="noopener">Privacidad</a> · <a class="plink" href="terminos.html" target="_blank" rel="noopener">Términos</a> · <a class="plink" href="licencias.html" target="_blank" rel="noopener">Licencias</a> · <a class="plink" href="#" id="ct">Ayuda y contacto</a></p>':'');
  app.classList.add('pf2');
  const volver=()=>{if(profPila.length)profAtras();else go(profBack==='home'?'friends':profBack)};
  const menu=(tit,bt)=>{const d=overlay('<h2 style="text-align:center">'+tit+'</h2><div class="pf2mn">'+bt.map(x=>'<button type="button" class="ghost'+(x[2]?' rj':'')+'" id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><button id="mx" class="cr pri" type="button">Cerrar</button>');d.querySelector('#mx').onclick=()=>d.remove();d.addEventListener('click',ev=>{if(ev.target===d)d.remove()});return d};
  if(ajustes){$('#ct').onclick=e=>{e.preventDefault();contactoDlg()};
    $('#pgear').onclick=()=>{const d=menu('Ajustes',[['sq','Usuarios bloqueados'],['sl','Cerrar sesión'],['sd','Eliminar cuenta',1]]);
      d.querySelector('#sq').onclick=()=>{d.remove();bloqueadosDlg()};
      d.querySelector('#sl').onclick=()=>{d.remove();dlg('¿Cerrar sesión?',{cancel:1,ok:'Cerrar sesión',cr:1},logout)};
      d.querySelector('#sd').onclick=()=>{d.remove();eliminarCuentaDlg()};
      pieVersion(d.querySelector('.mpi'))}}
  if(cuenta)$('#pdots').onclick=()=>{const bt=[['rd','Denunciar',1],['bk','Bloquear']];if(V.amigo)bt.push(['rf','Eliminar amigo',1]);const d=menu('Opciones',bt);
    d.querySelector('#rd').onclick=()=>{d.remove();denunciarDlg(f.id,f.name,null,true,volver)};
    d.querySelector('#bk').onclick=()=>{d.remove();bloquearDlg(f.id,f.name,volver)};
    const rb=d.querySelector('#rf');if(rb)rb.onclick=()=>{d.remove();dlg('¿Eliminar a '+f.name+' de tus amigos? Las partidas que habéis jugado juntos se conservan.',{cancel:1,ok:'Eliminar',cr:1},async()=>{if(await borrarAmigo(f.id))volver()})}};
  $('#b').onclick=profAtras;
$('#pmid').onclick=()=>musCopiar(f);
  {const fit=()=>app.querySelectorAll('.nd .nm').forEach(el=>{el.style.removeProperty('font-size');let fs=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth+0.5&&fs>11){fs-=.5;el.style.setProperty('font-size',fs+'px','important')}});fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(view==='profile')fit()})}
  if(mine){const pn=$('#pn'),er=$('#pnerr');let tm=0;const msg=t=>{er.textContent=t;clearTimeout(tm);if(t)tm=setTimeout(()=>{er.textContent=''},4500)};
    pn.oninput=()=>msg('');
    pn.onchange=async()=>{const v=pn.value.trim().replace(/\s+/g,' ').slice(0,NAME_MAX);
      if(!v||v===f.name){pn.value=f.name;return}
      if(nombreVetado(v)){pn.value=f.name;msg(NOMBRE_NO);return}
      if(AUTH==='user'){pn.disabled=true;let error=null;try{({error}=await sb.from('perfiles').update({nombre:v}).eq('id',S.uid))}catch(e){error={message:'red'}}pn.disabled=false;
        if(error){pn.value=f.name;msg(nombreMalo(error)?NOMBRE_NO:'No se ha podido guardar. Revisa tu conexión.');return}}
      f.name=v;pn.value=v;save();subirResumen()}}
  if(mine)$('#av').onclick=()=>pickAvatar(f,p);
  {const go2=()=>go('medallas');$('#mdall').onclick=go2;app.querySelectorAll('[data-md]').forEach(b=>b.onclick=go2)}
  const goP=(b,d)=>{b.onclick=()=>{if(d)d.remove();abrirPerfil(b.dataset.pid,true)};b.onkeydown=e=>{if(e.key==='Enter')b.onclick()}};
  app.querySelectorAll('.mt [data-pid],.pf2bp [data-pid]').forEach(b=>goP(b));
  const ap=$('#ap');if(ap)ap.onclick=()=>{const d=overlay('<h2 style="text-align:center">Principales parejas</h2>'+mtab(mates,true)+'<button id="dk" class="cr pri">Cerrar</button>');d.querySelector('#dk').onclick=()=>d.remove();d.querySelectorAll('[data-pid]').forEach(b=>goP(b,d))};
  const cxb=$('[data-cx]');if(cxb)cxb.onclick=()=>cancelSolDlg(f.id,()=>profile());const sta=$('[data-sta]');if(sta)sta.onclick=()=>vsStats(f.id);const fs=$('#fsol');if(fs)fs.onclick=async()=>{fs.disabled=true;if(fs.dataset.k==='acc')await acceptReq(f.id);else await enviarSol(f.id);profile()};
}

/* Lista «Escoger jugador»: la usan configurar partida y la propia partida (E-124) */
function pickerJugador(i,cur,o,onPick){
    const {P,yo,amigos,gen}=o,pool=[...(yo?[yo]:[]),...amigos];
    const where=id=>cur.findIndex(v=>v===id);
    const row=(f,own)=>{const j=where(f.id),t=j<0?-1:j>>1,p=P[f.id]||blank();
      return '<button type="button" class="psr'+(t===0?' tb':t===1?' ta':'')+(own?' on':'')+'" data-id="'+f.id+'">'+avatarHTML(f,p,52)
        +'<span class="psn"><b>'+esc(f.name)+'</b>'+((yo&&f===yo)||t>=0?'<small>'+[yo&&f===yo?'Tú':'',t>=0?(t?'Equipo rojo':'Equipo azul'):''].filter(Boolean).join(' · ')+'</small>':'')+'</span>'
        +'</button>'};
    const placed=pool.filter(f=>where(f.id)>=0).sort((a,b)=>where(a.id)-where(b.id)),free=pool.filter(f=>where(f.id)<0);
    const mine=yo?[yo]:[],rest=pl=>pl.filter(f=>f!==yo);
    let h='';
    if(gen)h+='<button type="button" class="psr psg'+(i>1?' psgr':'')+(cur[i]===gen.id?' on':'')+'" data-id="'+gen.id+'"><span class="psgi" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="8" r="3.9" fill="currentColor"/><path d="M4.5 20c0-4.1 3.2-6.6 7.5-6.6s7.5 2.5 7.5 6.6z" fill="currentColor"/></svg></span><span class="psn"><b>'+esc(gen.name)+'</b><small>Jugador sin la app</small></span></button>';
    h+=mine.map(f=>row(f,where(f.id)===i)).join('')+rest(placed).map(f=>row(f,where(f.id)===i)).join('')+rest(free).map(f=>row(f,false)).join('');
    const d=document.createElement('div');d.className='ov c';
    d.innerHTML='<div class="mp pkr"><div class="pkr-bar"><button type="button" class="csback">‹ Atrás</button><b>Escoger jugador</b></div><div class="mpi"><div class="ps-list">'+h+'</div></div></div>';
    document.body.appendChild(d);
    d.onclick=e=>{if(e.target===d)d.remove()};
    d.querySelector('.csback').onclick=()=>d.remove();
    d.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{d.remove();onPick(b.dataset.id)});
    const on0=d.querySelector('.psr.on');if(on0)on0.scrollIntoView({block:'center'});
}

function setup(){
  const P=progress(),me=meId();
  const gens=[1,2,3,4].map(n=>S.friends.find(f=>!f.deleted&&f.gen===n)),amigos=live().filter(f=>!f.gen&&f.id!==me&&(!SETUP_RK.length||rkPerm().has(f.id))),yo=S.friends.find(x=>x.id===me);
  const slot=i=>{
    /* Todos los huecos se pueden cambiar: 1.º el genérico («Jugador N», sin la app), luego el perfil y luego los amigos */
    const d=gens[i],isYo=i===0&&yo,def=isYo?yo:null,list=SETUP_RK.length?[...(yo?[yo]:[]),...amigos]:[d,...(yo?[yo]:[]),...amigos];
    return '<label class="pl"><select id="p'+i+'" aria-label="Jugador">'+'<option value="" data-ph="1"'+(isYo?'':' selected')+'>Elige jugador</option>'+list.map(f=>'<option value="'+f.id+'"'+(f===d?' data-gen="1"':'')+(yo&&f===yo?' data-tag="Tú"':'')+(f===def?' selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select><div id="sb'+i+'" class="sbx"></div></label>';
  };
  const c=S.cfg;
  /* E-72 · «duelo con VS»: bloque por equipo con baldosas de jugador, ajustes con − y + (puntos de 5 en 5) */
  const tbox=(i,title)=>'<div class="tmB '+(i?'rd':'bl')+'"><b class="tt">'+title+'</b><div class="g">'+slot(i*2)+slot(i*2+1)+'</div><label class="tnb"><span class="tnl">Nombre del equipo (opcional)</span><input id="tn'+i+'" maxlength="'+TEAM_MAX+'" autocomplete="off" placeholder="✎ Nombre de equipo (opcional)"></label></div>';
  const STM='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',STP='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14M12 5v14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
  const stp=(id,lab,v,d,lo,hi)=>{const at=sg=>' class="sm" data-a="'+id+'" data-d="'+sg+d+'" data-lo="'+lo+'" data-hi="'+hi+'"';return '<div class="stB"><button type="button"'+at('-')+' aria-label="Menos">'+STM+'</button><span class="mid"><small>'+lab+'</small><b class="stn" id="'+id+'">'+v+'</b></span><button type="button"'+at('')+' aria-label="Más">'+STP+'</button></div>'};
  app.innerHTML='<div class="top"><button id="b">‹ Inicio</button><h2>Nueva partida</h2>'+'</div>'
  +tbox(0,'Tu equipo')+'<div class="vsB"><i>VS</i></div>'+tbox(1,'Equipo rival')
  +'<div class="cfgB"><div class="stg">'+stp('meta','Puntos',c.meta,5,5,META_MAX)+stp('jv','Juegos',c.juegos,1,1,99)+stp('vc','Vacas',c.vacas,1,1,99)+'</div>'
  +'<label class="infB" for="inf"><b>Partida infinita</b><input type="checkbox" id="inf">'+help('infinita')+'</label></div>'
  +'<button class="gold" id="ok" style="margin-top:auto;padding:16px">Aceptar y empezar</button>';
  const pk=p=>'';
  /* E-46: el jugador elegido se ve con su avatar y su nombre dentro del propio botón (sin marco exterior) */
  const GENIC='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><circle cx="12" cy="8" r="3.9" fill="currentColor"/><path d="M4.5 20c0-4.1 3.2-6.6 7.5-6.6s7.5 2.5 7.5 6.6z" fill="currentColor"/></svg>';
  window.musBtn=(sel,bt)=>{const f=S.friends.find(x=>x.id===sel.value);if(!f||!sel.value)return false;
    bt.innerHTML='<span class="pbav">'+(f.gen?'<span class="pbg">'+GENIC+'</span>':avatarHTML(f,P[f.id]||blank(),40))+'</span><span class="pbn">'+esc(f.name)+'</span>';return true};
  const fitN=()=>document.querySelectorAll('#app.setup .pbn').forEach(el=>{let fs=18;el.style.fontSize=fs+'px';while(el.scrollWidth>el.clientWidth+0.5&&fs>9.5){fs-=.5;el.style.fontSize=fs+'px'}});
  const chk=()=>{[0,1,2,3].forEach(i=>{const f=S.friends.find(x=>x.id===$('#p'+i).value);$('#p'+i).closest('label').classList.toggle('has',!!f);$('#sb'+i).innerHTML='';const bt=$('#p'+i).parentNode.querySelector('button.csel');if(bt&&window.musBtn){if(!window.musBtn($('#p'+i),bt)&&f===undefined)bt.textContent=$('#p'+i).options[$('#p'+i).selectedIndex].text}});fitN();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitN)};
  const tkey=i=>{const a=$('#p'+i*2).value,b=$('#p'+(i*2+1).toString()).value;return a&&b?[a,b].sort().join('|'):''};
  const eqKey=i=>{const r=x=>x===me?S.uid:x,a=r($('#p'+i*2).value),b=r($('#p'+(i*2+1)).value);return isUuid(a)&&isUuid(b)?[a,b].sort().join('|'):''};
  const fillN=i=>{const e=$('#tn'+i),sh=(S.eqp||{})[eqKey(i)],tl=e.parentNode.querySelector('.tnl');
    if(sh){e.value=sh;e.readOnly=true;e.classList.add('lk');e.dataset.m='';if(tl)tl.textContent='Nombre del equipo (fijado por la pareja)';return}
    if(e.readOnly){e.readOnly=false;e.classList.remove('lk');e.value='';e.dataset.m='';if(tl)tl.textContent='Nombre del equipo (opcional)'}
    if(e.dataset.m)return;e.value=(S.tnames||{})[tkey(i)]||''};
  [0,1].forEach(i=>{const e=$('#tn'+i);e.oninput=()=>{e.dataset.m=e.value.trim()?'1':''}});
  const chk2=()=>{chk();fillN(0);fillN(1)};
  [0,1,2,3].forEach(i=>$('#p'+i).onchange=chk2);chk2();
  if(AUTH==='user')cargarEquipos().then(ch=>{if(ch&&view==='setup')chk2()});
  window.musPicker=sel=>{const i=+sel.id.slice(1),cur=[0,1,2,3].map(k=>$('#p'+k).value);
    pickerJugador(i,cur,{P,yo,amigos,gen:SETUP_RK.length?null:gens[i]},id=>{const j=id?cur.indexOf(id):-1;
      if(j>=0&&j!==i)$('#p'+j).value='';   /* el jugador deja su hueco anterior (queda vacante) */
      sel.value=id;sel.dispatchEvent(new Event('change',{bubbles:true}))})};
  $('#b').onclick=()=>{SETUP_CONN=false;go('home')};
  if(SETUP_CONN&&!SETUP_SALA)reservarSala();
  const stLim=()=>app.querySelectorAll('.stB .sm').forEach(b=>{const v=parseInt($('#'+b.dataset.a).textContent)||0;b.disabled=+b.dataset.d<0?v<=+b.dataset.lo:v>=+b.dataset.hi});
  app.querySelectorAll('.stB .sm').forEach(b=>b.onclick=()=>{const t=$('#'+b.dataset.a),d=+b.dataset.d;let v=(parseInt(t.textContent)||+b.dataset.lo)+d;if(b.dataset.a==='meta')v=Math.round(v/5)*5;t.textContent=Math.max(+b.dataset.lo,Math.min(+b.dataset.hi,v));stLim()});stLim();
  $('#inf').onchange=()=>{const v=$('#inf').checked?'none':'';$('#jv').closest('.stB').style.display=v;$('#vc').closest('.stB').style.display=v};
  $('#ok').onclick=()=>{
    const p=[0,1,2,3].map(i=>$('#p'+i).value);
    if(p.some(x=>!x)||new Set(p).size<4){dlg('Elige cuatro jugadores distintos.',{});return}
    if(SETUP_RK.length&&!SETUP_CONN&&!p.includes(me)){dlg('En una partida de liga tienes que jugar tú.',{});return}
    const n=k=>Math.max(1,parseInt($(k).textContent)||1);
    S.cfg={meta:Math.min(META_MAX,Math.max(5,n('#meta'))),juegos:n('#jv'),vacas:n('#vc')};
    if([0,1].some(i=>nombreOfensivo($('#tn'+i).value))){dlg('Algún nombre de equipo no está permitido. Elige otro.',{});return}
S.tnames=S.tnames||{};const tn=[0,1].map(i=>{const v=$('#tn'+i).value.trim().slice(0,TEAM_MAX),k=tkey(i);if(k&&!$('#tn'+i).readOnly){if(v)S.tnames[k]=v;else delete S.tnames[k]}return v});
    if(SETUP_CONN){activarSala(p,tn);return}
    S.game={id:uid(),p,pts:[0,0],jg:[0,0],vc:[0,0],hist:[],pal:[0,0],rs:[0,0],pz:[0,0],rsf:[false,false],jt:[0,0],tn,am:SETUP_AM?1:0,rk:SETUP_RK.slice(),inf:$('#inf').checked?1:0};if(SETUP_RK.length){S.game.lk=S.game.id;pAbrir(S.game.id,p)}save();go('game');vsIntro();
  };
}

const col=i=>i?'var(--a)':'var(--b)',colF=i=>i?'var(--af)':'var(--bf)';
const tname=i=>{const t=(S.game&&S.game.tn||[])[i];return t||(i?'Equipo rojo':'Equipo azul')};
const pair=i=>esc(fname(S.game.p[i*2]))+' y '+esc(fname(S.game.p[i*2+1]));
const ul=n=>String(n).replace(/[69]/g,d=>'<u class="u'+(d==='9'?' n9':'')+'">'+d+'</u>');
const pn=k=>'<small class="pn"><span>'+pair(k)+'</span></small>';
const nbot=(i,at,dis,od)=>'<div class="nb"><button class="c" '+at+'data-n="1"'+dis+'>+1</button><button class="c" '+at+'data-n="5"'+dis+'>+5</button><button class="m" '+at+'data-n="-1"'+dis+'>−1</button><button class="o" '+od+'>Órdago</button></div>';
