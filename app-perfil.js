/* Mus ID: código alfanumérico de 6 caracteres (provisional, derivado del id local; el definitivo lo dará el servidor) */
function musOf(f){if(!f)return'';if(!f.musId){let h=2166136261;const t=String(f.id||f.name||'');for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let o='';for(let k=0;k<6;k++){o+=A[h%32];h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h>>>3)^(h<<7)>>>0;h>>>=0}f.musId=o}return f.musId}
/* E-113 · Cartelito moderno al copiar el Mus ID y copia directa desde el perfil */
const ICO_COPIA='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/></svg>';
function musToast(id,txt,aviso){document.querySelectorAll('.mcto').forEach(x=>x.remove());const t=document.createElement('div');t.className='mcto'+(aviso?' w':'');t.setAttribute('role','status');
  t.innerHTML='<i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(aviso?'<path d="M12 6v7.500M12 18v.01"/>':'<path d="M5 12.5l4.5 4.5L19 7.5"/>')+'</svg></i><span>'+(txt||'Copiado')+'</span>'+(id?'<b>'+id+'</b>':'');
  document.body.appendChild(t);setTimeout(()=>t.remove(),aviso?2800:2000)}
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
function cancelSolDlg(id,done){dlg('¿Deseas cancelar la solicitud?',{cancel:1,no:'No',ok:'Sí, cancelar',cr:1},async()=>{if(await borrarAmigo(id)){musToast('','Solicitud cancelada');done()}})}
function userCard(u){
  const got=(S.reqIn||[]).includes(u.id),sent=(S.reqOut||[]).includes(u.id),V=vistaPerfil(u.id)||{f:u,p:blank()};
  const btn=got?'':'<button class="ubt'+(sent?' sent':'')+'" type="button" data-'+(sent?'cx':'rq')+'="'+u.id+'" aria-label="'+(sent?'Solicitud enviada':'Enviar solicitud de amistad')+'">'+(sent?ICO_SOL_OK:ICO_SOL_MAS)+'</button>';
  const elo=RK.elo&&RK.elo[u.id]!=null?rkElo(u.id):'—';
  return '<div class="card amc usr"><div class="amx"><span class="ama" data-p="'+u.id+'">'+avatarHTML(V.f||u,V.p,43)+'</span><span class="amn"><b class="amnm" data-p="'+u.id+'">'+esc(u.name)+'</b><span class="uidr"><span class="frid" data-mid="'+u.id+'" role="button" tabindex="0">#'+esc(musOf(u))+'</span>'+btn+'</span></span><span class="ame"><small>ELO</small><b>'+elo+'</b></span></div>'+(got?'<div class="usb"><button class="sgb acc" type="button" data-acc="'+u.id+'">'+ICO_SOL_OK+'Aceptar solicitud</button></div>':'')+'</div>'}
/* Menú con las solicitudes recibidas */
function reqMenu(){
  const d=rkOv('<div class="cr2h"><h2>Solicitudes de amistad</h2><button type="button" class="cr2x" id="dk" aria-label="Cerrar">'+RKX_I+'</button></div><div class="cr2b"></div>');d.classList.add('rqd');
  d.querySelector('#dk').onclick=()=>{d.remove();friends()};
  const paint=()=>{
    const L=reqList();if(!L.length){d.remove();friends();return}
    d.querySelector('.cr2b').innerHTML='<div class="rqls">'
     +L.map(u=>{const V=vistaPerfil(u.id)||{f:u,p:blank()};return '<div class="rqr"><div class="rqh"><span class="rqav">'+avatarHTML(V.f,V.p,44)+'</span><div class="rqi"><b class="frn">'+esc(u.name)+'</b><span class="frid">#'+esc(musOf(u))+'</span></div></div>'
      +'<div class="rqa"><small>¿Aceptar solicitud?</small><div class="rqb"><button type="button" class="rqy" data-ok="'+u.id+'" aria-label="Aceptar solicitud de '+esc(u.name)+'">Aceptar</button>'
      +'<button type="button" class="rqn" data-no="'+u.id+'" aria-label="Rechazar solicitud de '+esc(u.name)+'">Rechazar</button></div></div></div>'}).join('')
     +'</div>';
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
window.fitFx=l=>{const tw=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect().width},f=()=>l.querySelectorAll('.amnm').forEach(el=>{el.style.removeProperty('font-size');const bw=()=>el.getBoundingClientRect().width-2;if(tw(el)<=bw())return;const b=parseFloat(getComputedStyle(el).fontSize);let fs=Math.max(9,Math.floor(b*bw()/tw(el)*2)/2);el.style.fontSize=fs+'px';while(tw(el)>bw()&&fs>9){fs-=.5;el.style.fontSize=fs+'px'}});f();requestAnimationFrame(f);setTimeout(f,350);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(f);if(!window._fitRz){window._fitRz=1;addEventListener('resize',()=>{const x=document.querySelector('#list');if(x&&x.querySelector('.amnm'))window.fitFx(x)})}};
const AM_IC_ST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>';
var SOC_TAB='am',SOC_Q=''; /* E-118: pestaña de Social («am» Amigos | «bq» Buscar jugadores) y última búsqueda hecha */
function friends(){
  if((S.avisoAm||[]).length){app.innerHTML='';avisoAmigos(friends);return}
  const P=progress(),mid=meId();
  app.innerHTML='<div class="top"><button id="b">‹ Inicio</button><h2>Social</h2></div>'
  +segHTML('segl',[['am','Amigos'],['bq','Buscar jugadores']],SOC_TAB)+'<div id="socf"></div><div id="socb"></div>';
  fijar(app.querySelector('.top'),app.querySelector('.segl'),$('#socf'));
  const amC=f=>{const V=vistaPerfil(f.id)||{f:f,p:P[f.id]||blank(),res:null},p=V.p;return `<div class="card amc" data-f="${f.id}"><div class="amx"><span class="ama" data-p="${f.id}">${avatarHTML(V.f,p,43)}</span><span class="amn"><b class="amnm" data-p="${f.id}">${esc(f.name)}</b><span class="frid">#${musOf(f)}</span></span><span class="ame"><small>ELO</small><b>${rkElo(f.id)}</b></span></div></div>`};
  const body=()=>{
    const bq=SOC_TAB==='bq',box=$('#socb'),todos=live().filter(f=>f.id!==mid&&!f.gen);
    $('#socf').innerHTML=bq?'<form class="sbx" id="sbf" autocomplete="off"><span class="sbi" id="sbg" role="button" tabindex="0" aria-label="Buscar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></span><input id="sbq" type="search" maxlength="30" placeholder="Nombre o MUS ID" enterkeyhint="search" aria-label="Nombre o MUS ID"></form>':'';
    box.innerHTML=(bq?'':reqBtnHTML())+'<div id="list"></div>';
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
    const cd=ev.target.closest('.amc:not(.usr)');if(cd){profBack='friends';abrirPerfil(cd.dataset.f);return}
    const pr=ev.target.closest('[data-p]');if(pr){profBack='friends';abrirPerfil(pr.dataset.p)}};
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
const avFrame=(fr,inner,s,c)=>'<span class="av" style="--s:'+s+'px"><span class="ct'+(c?' '+c:'')+'">'+inner+'</span></span>'; /* E-51: sin marcos (fr se ignora) */
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
/* Emblemas de liga (Senda, rangos, versus, victoria): imagen propia. Los marcos FRAMES quedan solo para el avatar */
const EMBL=['img/emblema-liga-0.webp','img/emblema-liga-1.webp','img/emblema-liga-2.webp','img/emblema-liga-3.webp','img/emblema-liga-4.webp','img/emblema-liga-5.webp','img/emblema-liga-6.webp','img/emblema-liga-7.webp','img/emblema-liga-8.webp','img/emblema-liga-9.webp'];
const lgEmblem=(i,s)=>'<span class="av lge" style="--s:'+s+'px"><img class="le" alt="" draggable="false" src="'+EMBL[Math.max(0,Math.min(EMBL.length-1,i))]+'"></span>';
/* E-51 · Foto de perfil: va en Supabase Storage (bucket «avatares», ruta <mi id>/<marca de tiempo>.jpg) y en mi avatar solo se guarda esa marca («i»). Sin foto, sale el as */
const AV_BUCKET='avatares';
const avUrl=f=>{const v=f&&f.av,i=v&&Number.isInteger(v.i)&&v.i>0?v.i:0;return i&&isUuid(f.id)?SB_URL+'/storage/v1/object/public/'+AV_BUCKET+'/'+f.id+'/'+i+'.jpg':null};
/* E-141 · «v» = avatar de familia (avatares.js). Quien tenía un as (solo «a») lo conserva. Sin cuenta: simbolito de persona */
/* E-162 · genérico único: imagen 512×512 */
const ICO_PER='<img alt="" draggable="false" src="data:image/webp;base64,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">';
const avSinPerfil=f=>!f||!isUuid(f.id)||!!(S.gone&&S.gone[f.id]);
const avOf=(f,p)=>{const v=f&&f.av||{};return{a:ACES.includes(v.a)?v.a:'o',v:Object.prototype.hasOwnProperty.call(AVDATA,v.v)?v.v:null,u:avUrl(f)}};
const avSrc=(a,v)=>v?AVDATA[v]:AVIMG[Math.max(0,ACES.indexOf(a))];
const avImg=u=>'<img alt="" draggable="false" src="'+u+'">';
function avFalla(img,a,v){img.onerror=null;img.src=avSrc(a,v||null)} /* si la foto no carga, se ve el avatar de debajo */
const avInner=o=>o.u?'<img alt="" draggable="false" decoding="async" src="'+o.u+'" onerror="avFalla(this,\''+o.a+'\',\''+(o.v||'')+'\')">':avImg(avSrc(o.a,o.v));
const avatarHTML=(f,p,s)=>avSinPerfil(f)?avFrame(0,ICO_PER,s,'gnp'):avFrame(0,avInner(avOf(f,p)),s);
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
  /* pick = lo último elegido: null (nada, Guardar no cambia nada), 'a' (avatar) o 'i' (foto nueva) */
  const sel={mode:'a',pick:null,v:null,fam:cur.v?cur.v.split('-')[0]:AVFAM[0][0],blob:null,pu:null};
  const SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const ICI=SV+'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5.5 4 4 2.5-2.5L20 18"/></svg>';
  const ICC=SV+'<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/></svg>';
  const d=overlay('<b class="apt0">Tu avatar</b><div id="apv"></div><div class="avp"></div><div id="apf"></div><div id="apn"></div><div id="apm"></div><div class="avf"><button type="button" id="cx">Cancelar</button><button type="button" id="ok">Guardar</button></div>','avm');
  const q=x=>d.querySelector(x),msg=t=>{q('#apm').textContent=t||''};
  /* Galería: una sola foto, en cuanto la tocas sale el recorte. Cámara: «capture» abre la cámara directamente */
  const gal=document.createElement('input'),cam=document.createElement('input');
  [gal,cam].forEach(i=>{i.type='file';i.accept='image/*';i.style.display='none';d.appendChild(i)});cam.setAttribute('capture','user');
  const prev=()=>{q('#apv').innerHTML=avFrame(0,sel.pick==='a'?avImg(AVDATA[sel.v]):sel.pick==='i'?avImg(sel.pu):avInner(cur),100)};
  const marcado=()=>sel.pick==='a'?sel.v:(!sel.pick&&!cur.u?cur.v:null);
  const panel=()=>{const n=q('#apn'),t=q('#apf');msg('');n.scrollTop=0;n.className=sel.mode==='i'?'foto':'';
    if(sel.mode==='a'){
      t.innerHTML=AVFAM.map(F=>'<button type="button" data-f="'+F[0]+'" class="'+(F[0]===sel.fam?'on':'')+'">'+F[1]+'</button>').join('');
      t.querySelectorAll('button').forEach(b=>b.onclick=()=>{sel.fam=b.dataset.f;panel()});
      const F=AVFAM.find(x=>x[0]===sel.fam)||AVFAM[0];
      n.innerHTML='<div class="avg">'+F[2].map(x=>{const k=avId(F[0],x);return '<button type="button" data-v="'+k+'" class="'+(marcado()===k?'on':'')+'"><span>'+avImg(AVDATA[k])+'</span><small>'+x+'</small></button>'}).join('')+'</div>';
      n.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{sel.pick='a';sel.v=b.dataset.v;n.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('on',x===b));prev()});return}
    t.innerHTML='';
    n.innerHTML='<div class="api"><button type="button" id="apg"'+(canImg?'':' disabled')+'>'+ICI+'<span>Galería</span></button><button type="button" id="apc"'+(canImg?'':' disabled')+'>'+ICC+'<span>Tomar foto</span></button></div>';
    q('#apg').onclick=()=>gal.click();q('#apc').onclick=()=>cam.click()};
  const draw=()=>{const t=q('.avp');
    t.innerHTML=[['a','Avatares'],['i','Imagen']].map(([m,x])=>'<button type="button" data-m="'+m+'" class="'+(sel.mode===m?'on':'')+'">'+x+'</button>').join('');
    t.querySelectorAll('button').forEach(b=>b.onclick=()=>{sel.mode=b.dataset.m;draw()});
    panel();prev()};
  const onFile=async inp=>{const file=inp.files&&inp.files[0];inp.value='';if(!file)return;
    if(file.type&&!/^image\//.test(file.type)){msg('Ese archivo no es una imagen.');return}
    const r=await fotoRecortar(file);
    if(!r){msg('No se ha podido abrir esa imagen. Prueba con otra.');return}
    if(r.cancel)return;
    if(sel.pu)URL.revokeObjectURL(sel.pu);sel.blob=r.blob;sel.pu=URL.createObjectURL(r.blob);sel.pick='i';sel.mode='i';draw()};
  gal.onchange=()=>onFile(gal);cam.onchange=()=>onFile(cam);
  const close=()=>{if(sel.pu)URL.revokeObjectURL(sel.pu);d.remove()};
  draw();
  q('#cx').onclick=close;
  q('#ok').onclick=async()=>{
    if(!sel.pick){close();return}
    const B=q('#ok');let i=0;
    if(sel.pick==='i'){
      if(!canImg)return;
      B.disabled=true;B.textContent='Subiendo…';const r=await fotoSubir(sel.blob);B.disabled=false;B.textContent='Guardar';
      if(r.error){msg('No se ha podido subir la foto ('+String(r.error).slice(0,110)+').');return}i=r.i}
    const quitar=sel.pick==='a'&&!!cur.u,v=sel.pick==='a'?sel.v:(f.av&&f.av.v);
    const av={a:cur.a,f:-1};if(v)av.v=v;if(i)av.i=i;
    f.av=av;S.avPend=true;save();close();profile();
    if(i||quitar){clearTimeout(resT);subirResumenYa().then(ok=>{if(ok)fotosBorrar(i)})} /* la foto antigua se borra cuando el perfil ya apunta a la nueva */
    else subirResumen()};
}
const STAT_IMG_V='img/stat-victorias.webp?v=2';
const STAT_IMG_R='img/stat-racha.webp?v=2';
const STAT_IMG_P='img/stat-pareja.webp';
/* Tapete de la liga (el mismo de la Senda del Órdago) para el perfil: emblema, liga, título y amarracos del jugador */
function lgTapete(i,tr){const l=LEAGUES[i];
  return '<div class="nd cur" data-l="'+i+'"><div class="nt"><div class="emb">'+lgEmblem(i,68)+'</div><div class="ni"><div class="nm'+(l[0].length>9?' nmx':'')+'">'+l[0]+'</div></div></div></div>'}
/* E-136 · Ligas ganadas (cada temporada ganada, o la liga sin temporadas al finalizar) y torneos ganados; 0 = «-» */
const PFG={},pfGtxt=(u,i)=>PFG[u]&&PFG[u][i]?fmt(PFG[u][i]):'-';
async function pfGanadas(u,mine){
  if(AUTH!=='user'||!isUuid(u))return;
  try{
    let L;if(mine){await cargarRankings();L=RK.rs}else{const ids=await rkDe(u);L=ids.map(id=>RK.rs.find(r=>r.id===id)).filter(Boolean)}
    const n=rkNow(),yo=g=>!!g&&g.id===u;let lg=0;
    L.forEach(r=>{const x=r.finalizado?rkFinL(r):null;
      if(r.meses){lg+=rkTs(r).filter(t=>t.fin<=n&&yo(rkGan(r,t))).length;if(x&&x.t&&x.t.fin>n&&yo(x.g))lg++}
      else if(x&&yo(x.g))lg++});
    let T;if(mine){await tCargar();T=tL().filter(tVis)}else T=await torDe(u);
    const me=mine?[meId(),S.uid]:[u];
    PFG[u]=[lg,T.filter(t=>t.fin&&tRank(t).some(r=>r.a===1&&t.pr[r.i].some(i=>me.includes(i)))).length];
    const a=document.getElementById('pfgl'),b=document.getElementById('pfgt');
    if(a&&b&&view==='profile'&&a.dataset.u===u){a.textContent=pfGtxt(u,0);b.textContent=pfGtxt(u,1)}
  }catch(e){}
}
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
  app.innerHTML='<div class="top pf2t pf3t"><button id="b">‹ '+(profPila.length?'Atrás':profBack==='home'?'Inicio':'Social')+'</button><h2>Perfil</h2>'+(ajustes?'<button id="pgear" class="pf2g" aria-label="Ajustes">'+ICO_GEAR+'</button>':cuenta?'<button id="pdots" class="pf2g" aria-label="Más opciones">'+ICO_DOTS+'</button>':'<span class="pf2g"></span>')+'</div>'
  +'<div class="card pcard pf2c pf3h"><div class="phd"><div class="pav"><button class="avb" id="av" aria-label="Avatar"'+(mine?'':' disabled style="opacity:1"')+'>'+avatarHTML(f,p,90)+(mine?'<i class="pf2pen">'+PEN+'</i>':'')+'</button></div>'
  +'<div class="pid"><div class="pf2nr"><label class="pl1">'+(mine?'<input id="pn" class="pnm" maxlength="'+NAME_MAX+'" autocomplete="off" value="'+esc(f.name)+'">':'<div class="pnm ro">'+esc(f.name)+'</div>')+'</label></div>'
  +(mine?'<p class="pnerr" id="pnerr" role="alert"></p>':'')+'<button type="button" class="pf2id" id="pmid" aria-label="Copiar Mus ID">#'+musOf(f)+ICO_COPIA+'</button></div></div>'
  +'<div class="pf2s"><div class="pf2x pf2e"><b>'+rkElo(mine?S.uid:f.id)+'</b><small>ELO</small><span role="button" tabindex="0" class="eloq" id="eloq" aria-label="Qué es el ELO">?</span></div><div class="pf2x"><b id="pfgl" data-u="'+esc(String(mine?S.uid:f.id))+'">'+pfGtxt(mine?S.uid:f.id,0)+'</b><small>Ligas ganadas</small></div><div class="pf2x"><b id="pfgt">'+pfGtxt(mine?S.uid:f.id,1)+'</b><small>Torneos ganados</small></div></div>'
  +'</div>'
  +(mine?'':'<div class="pf2rq">'+(V.amigo?'<button class="sgb sta" type="button" data-sta="'+f.id+'">'+AM_IC_ST+'Estadísticas</button>':solBtn(f.id))+'</div>')
  +'<div class="card pf2c pf2par"><div class="fr"><b>Mejor pareja</b>'+(mates.length?'<button class="pf2v" id="ap" type="button">Ver más</button>':'')+'</div><div class="pf2by">'
  +(bm?'<div class="pf2bp"><span class="pf2bav">'+rkAv(bm.id,58)+'</span><span class="pf2bn"><b class="mnl" role="button" tabindex="0" data-pid="'+esc(bm.id)+'">'+esc(fname(bm.id))+'</b><small>'+pl(bm.g,'partida','partidas')+'</small></span><span class="pf2pc">'+Math.round(100*bm.w/bm.g)+'%</span></div>':'<span class="pf2mu">'+(mates.length?'Aún no hay victorias con ninguna pareja.':'Todavía no ha jugado con ninguna pareja.')+'</span>')+'</div></div>'
  +'<div class="card pf2c pf2ult"><div class="fr"><b>Última partida</b><button class="pf2v" id="hver" type="button" hidden>Ver más</button></div><div class="pf2by" id="hult"></div></div></div>'
  +(!V.mine&&!V.res&&!V.amigo?'<p class="wnote">Este jugador aún no ha publicado sus estadísticas.</p>':'');
  app.classList.add('pf2');
  const volver=()=>{if(profPila.length)profAtras();else go(profBack==='home'?'friends':profBack)};
  const menu=(tit,bt)=>{const aj=tit==='Ajustes';
    const d=overlay((aj?'<button type="button" class="ajpx" id="mx" aria-label="Cerrar">✕</button>':'')+'<h2 style="text-align:center">'+tit+'</h2><div class="pf2mn">'+bt.map(x=>'<button type="button" class="'+(aj?'ajo':'ghost'+(x[2]?' rj':''))+'" id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+(aj?'':'<button type="button" class="opx" id="mx" aria-label="Cerrar">✕</button>'));
    d.classList.add(aj?'ajp':'opc');d.querySelector('#mx').onclick=()=>d.remove();d.addEventListener('click',ev=>{if(ev.target===d)d.remove()});return d};
  pfGanadas(mine?S.uid:f.id,mine);
  if(ajustes){$('#pgear').onclick=()=>{const d=menu('Ajustes',[['sq','Usuarios bloqueados'],['sl','Cerrar sesión'],['sd','Eliminar cuenta',1]]);
      d.querySelector('#sq').onclick=()=>{d.remove();bloqueadosDlg()};
      d.querySelector('#sl').onclick=()=>{d.remove();dlg('¿Cerrar sesión?',{cancel:1,ok:'Cerrar sesión',cr:1},logout)};
      d.querySelector('#sd').onclick=()=>{d.remove();eliminarCuentaDlg()};
      d.querySelector('.mpi').insertAdjacentHTML('beforeend','<p class="pf2aj"><a class="plink" href="privacidad.html" target="_blank" rel="noopener">Privacidad</a> · <a class="plink" href="terminos.html" target="_blank" rel="noopener">Términos</a> · <a class="plink" href="licencias.html" target="_blank" rel="noopener">Licencias</a> · <a class="plink" href="#" id="ct">Ayuda y contacto</a></p>');
      d.querySelector('#ct').onclick=e=>{e.preventDefault();d.remove();contactoDlg()};
      pieVersion(d.querySelector('.mpi'))}}
  if(cuenta)$('#pdots').onclick=()=>{const bt=[['rd','Denunciar'],['bk','Bloquear']];if(V.amigo)bt.push(['rf','Eliminar amigo',1]);const d=menu('Opciones',bt);
    d.querySelector('#rd').onclick=()=>{d.remove();denunciarDlg(f.id,f.name,null,true,volver)};
    d.querySelector('#bk').onclick=()=>{d.remove();bloquearDlg(f.id,f.name,volver)};
    const rb=d.querySelector('#rf');if(rb)rb.onclick=()=>{d.remove();dlg('¿Eliminar a '+f.name+' de tus amigos? Las partidas que habéis jugado juntos se conservan.',{cancel:1,ok:'Eliminar',cr:1},async()=>{if(await borrarAmigo(f.id))volver()})}};
  $('#b').onclick=profAtras;
$('#pmid').onclick=()=>musCopiar(f);
  $('#eloq').onclick=()=>{const d=overlay('<h2 style="text-align:center">ELO</h2><p class="rkfn">Refleja tu nivel. Gana partidas para aumentar tu ELO, cuanto más alto sea el ELO del rival más podrás aumentarlo.</p><p class="rkfn"><b class="imp">Importante:</b> solo cuentan partidas entre cuatro jugadores con cuenta.</p><button class="cr pri" id="cx" type="button">Entendido</button>');d.querySelector('#cx').onclick=()=>d.remove()};
  $('#eloq').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.click()}};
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
     requestAnimationFrame(pfEncaja);setTimeout(pfEncaja,400);hisPinta(f.id);
  const goP=(b,d)=>{b.onclick=()=>{if(d)d.remove();abrirPerfil(b.dataset.pid,true)};b.onkeydown=e=>{if(e.key==='Enter')b.onclick()}};
  app.querySelectorAll('.mt [data-pid],.pf2bp [data-pid]').forEach(b=>goP(b));
  const ap=$('#ap');if(ap)ap.onclick=()=>{const d=overlay('<h2 style="text-align:center">Principales parejas</h2>'+mtab(mates,true)+'<button id="dk" class="cr pri">Cerrar</button>');d.querySelector('#dk').onclick=()=>d.remove();d.querySelectorAll('[data-pid]').forEach(b=>goP(b,d))};
  const cxb=$('[data-cx]');if(cxb)cxb.onclick=()=>cancelSolDlg(f.id,()=>profile());const sta=$('[data-sta]');if(sta)sta.onclick=()=>vsStats(f.id);const fs=$('#fsol');if(fs)fs.onclick=async()=>{fs.disabled=true;if(fs.dataset.k==='acc')await acceptReq(f.id);else await enviarSol(f.id);profile()};
}

/* E-146 · Perfil a la medida del hueco: --k (0 apretado, 1 holgado) es la mayor que cabe sobre la barra y, si aún sobra, --x se reparte entre las dos tarjetas de abajo.
   Sin «zoom» en las tarjetas medidas: en iPhone falsea las medidas y las dejaba demasiado recogidas */
function pfEncaja(){
  if(view!=='profile'||!app.classList.contains('pf2')||(document.activeElement&&document.activeElement.id==='pn'))return; /* con el teclado abierto no se recoloca */
  const u=app.querySelector('.pf2ult'),l=app.querySelector('.pf2l'),barra=document.querySelector('#tabbar .tbw');
  if(!u)return;
  const pon=(k,x)=>{app.style.setProperty('--k',k);app.style.setProperty('--x',x+'px')};
  app.classList.add('pfk');pon(1,0);app.scrollTop=0;
  if(!barra)return;
  const libre=()=>barra.getBoundingClientRect().top-12-u.getBoundingClientRect().bottom-(l?l.offsetHeight+(parseFloat(getComputedStyle(app).rowGap)||0):0);
  if(libre()<0){let a=0,b=1;for(let n=0;n<8;n++){const m=(a+b)/2;pon(m,0);if(libre()<0)b=m;else a=m}pon(a,0)} /* el valor exacto que se ha probado: redondear podía partir un nombre en dos líneas */
  const s=libre();if(s>4)app.style.setProperty('--x',Math.min(22,Math.floor(s/4))+'px');
}
addEventListener('resize',()=>requestAnimationFrame(pfEncaja));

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
    if(gen)h+='<button type="button" class="psr psg'+(i>1?' psgr':'')+(cur[i]===gen.id?' on':'')+'" data-id="'+gen.id+'"><span class="psgi" aria-hidden="true">'+ICO_PER+'</span><span class="psn"><b>'+esc(gen.name)+'</b><small>Jugador sin la app</small></span></button>';
    h+=mine.map(f=>row(f,where(f.id)===i)).join('')+rest(placed).map(f=>row(f,where(f.id)===i)).join('')+rest(free).map(f=>row(f,false)).join('');
    const d=document.createElement('div');d.className='ov c';
    d.innerHTML='<div class="mp pkr"><div class="pkr-bar"><button type="button" class="csback">‹ Atrás</button><b>'+(o.tit?esc(o.tit):'Escoger jugador')+'</b></div><div class="mpi"><div class="ps-list">'+h+'</div></div></div>';
    document.body.appendChild(d);
    d.onclick=e=>{if(e.target===d)d.remove()};
    d.querySelector('.csback').onclick=()=>d.remove();
    d.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{d.remove();onPick(b.dataset.id)});
    const on0=d.querySelector('.psr.on');if(on0)on0.scrollIntoView({block:'center'});
}

const col=i=>i?'var(--a)':'var(--b)',colF=i=>i?'var(--af)':'var(--bf)';
const tname=i=>i?'Equipo rojo':'Equipo azul';
const pair=i=>esc(fname(S.game.p[i*2]))+' y '+esc(fname(S.game.p[i*2+1]));
const ul=n=>String(n).replace(/[69]/g,d=>'<u class="u'+(d==='9'?' n9':'')+'">'+d+'</u>');
const pn=k=>'<small class="pn"><span>'+pair(k)+'</span></small>';
const nbot=(i,at,dis,od)=>'<div class="nb"><button class="c" '+at+'data-n="1"'+dis+'>+1</button><button class="c" '+at+'data-n="5"'+dis+'>+5</button><button class="m" '+at+'data-n="-1"'+dis+'>−1</button><button class="o" '+od+'>Órdago</button></div>';

/* E-127 · Última partida e historial */
const HIS={};
const hisLado=a=>a.map(x=>{const i=x.id===S.uid?meId():x.id;if(!S.friends.some(f=>f.id===i))SLNOM[i]=x.n||'Jugador';return i});
const hisAvs=a=>'<span class="havs">'+a.map(i=>rkAv(i,38)).join('')+'</span>',hisNom=a=>a.map(i=>esc(fname(i))).join(' y ');
const hisVieja=m=>m.t==='m'&&m.sa==null;   /* manuales de antes de E-137, sin marcador */
/* E-139 · cómo se anotó da igual: una manual es una partida de liga */
const hisPill=m=>{const k=m.t==='m'?'l':m.t;return '<span class="hpill t-'+k+'">'+(k==='r'?'<i class="hray">⚡</i> Partida rápida':esc((m.sy||(k==='t'?'🏆':rkEmoDef(m.lid)))+' '+(m.n||(k==='t'?'Torneo':'Liga')))+(m.mas?' +'+m.mas:''))+' · '+new Date(m.f).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','')+'</span>'};
const hisN=v=>v==null?'·':v;
/* E-137 · misma fila en «Última partida» y en el historial: pareja · resultado · pareja, recuadro en la ganadora */
const hisCuerpo=m=>{const l=(x,c)=>'<span class="hlado'+c+'">'+hisAvs(x)+'<small>'+hisNom(x)+'</small></span>';
  return '<div class="hult">'+l(hisLado(m.a),m.gana?' gv':'')+'<b>'+(hisVieja(m)?(m.gana?'🏆 –':'– 🏆'):hisN(m.sa)+' – '+hisN(m.sb))+(m.u==='vacas'?'<small class="hvac">(vacas)</small>':'')+'</b>'+l(hisLado(m.b),m.gana?'':' gr')+'</div>'+hisPill(m)};
async function hisPinta(id){
  const u=id===meId()?S.uid:id;
  const pinta=()=>{const c=document.getElementById('hult');if(!c||c.dataset.u&&c.dataset.u!==u)return;c.dataset.u=u;const L=HIS[u],m=L&&L[0];
    if(!m){c.innerHTML='<span class="pf2mu">'+(L?'Sin partidas todavía.':u?'Cargando…':'Sin partidas todavía.')+'</span>';return}
    c.innerHTML=hisCuerpo(m);
    const v=document.getElementById('hver');v.hidden=false;v.onclick=()=>hisVer(L);pfEncaja()};
  pinta();if(!u)return;const r=await rpcSala('historial_de',{p_user:u});
  if(Array.isArray(r)){HIS[u]=r;pinta()}else if(!HIS[u]){const c=document.getElementById('hult');if(c)c.innerHTML='<span class="pf2mu">No se ha podido cargar.</span>'}}
function hisVer(L){
  const G=[];L.forEach(m=>{const k=new Date(m.f).toLocaleDateString('es-ES',{month:'long',year:'numeric'}).replace(' de ',' '),n=k[0].toUpperCase()+k.slice(1);
    if(!G.length||G[G.length-1].n!==n)G.push({n,v:[]});G[G.length-1].v.push(m)});
  const d=overlay('<div class="htop"><button type="button" id="hx">‹ Perfil</button><h2>Historial</h2></div><div class="hwrap"><button type="button" class="hsal up" hidden></button><div class="hlist">'+G.map(g=>'<section class="h2mes"><h3>'+g.n+'</h3>'+g.v.map(m=>'<div class="h2card">'+hisCuerpo(m)+'</div>').join('')+'</section>').join('')+'</div><button type="button" class="hsal dn" hidden></button></div>','hist');
  /* saltos de mes: solo si el mes que se ve tiene más de 6 partidas */
  const box=d.querySelector('.hlist'),S_=[...box.querySelectorAll('.h2mes')],up=d.querySelector('.hsal.up'),dn=d.querySelector('.hsal.dn');
  const pos=s=>s.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop;
  const mira=()=>{let i=0;S_.forEach((s,k)=>{if(pos(s)<=box.scrollTop+60)i=k});const si=G[i].v.length>6;
    [[up,i-1,'↑ '],[dn,i+1,'']].forEach(([b,j,a])=>{b.hidden=!(si&&G[j]);if(!b.hidden){b.textContent=a+G[j].n+(a?'':' ↓');b.onclick=()=>box.scrollTo({top:pos(S_[j]),behavior:'smooth'})}})};
  if(G.length>1)S_[S_.length-1].style.minHeight=box.clientHeight+'px';
  box.addEventListener('scroll',mira,{passive:true});mira();
  d.querySelector('#hx').onclick=()=>d.remove()}
