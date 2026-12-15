/* ===== (línea original 4284) ===== */
/* Efecto de hundirse al pulsar: funciona con dedo y ratón, y se alcanza a ver antes de cambiar de pantalla */
(function(){
 document.addEventListener('touchstart',function(){},{passive:true});
 function btn(e){return e.target&&e.target.closest?e.target.closest('button:not(:disabled)'):null}
 document.addEventListener('pointerdown',function(e){var b=btn(e);if(b){b.classList.add('pr');b._pt=Date.now()}},true);
 function rel(){document.querySelectorAll('button.pr').forEach(function(b){var d=Math.max(0,120-(Date.now()-(b._pt||0)));setTimeout(function(){b.classList.remove('pr')},d)})}
 ['pointerup','pointercancel','touchend','touchcancel','dragend'].forEach(function(n){document.addEventListener(n,rel,true)});
 document.addEventListener('click',function(e){
  var b=btn(e);if(!b)return;
  if(b._go){b._go=0;return}
  if(document.querySelector('#app.game'))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(b._esp)return;   /* doble toque: la pulsación solo se entrega una vez */
  b._esp=1;
  setTimeout(function(){b._esp=0;if(b.isConnected){b._go=1;b.click()}},110);
 },true);
})();
;
/* ===== (línea original 4301) ===== */
/* Desplegable propio: sustituye al selector nativo del iPhone */
(function(){
 function title(sel){var l=sel.closest('label');if(!l)return'';var n=l.firstChild;if(n&&n.nodeType===1&&n.classList.contains('lbh'))n=n.firstChild;return n&&n.nodeType===3?n.textContent.trim():''}
 function openList(sel,btn){
  var d=document.createElement('div');d.className='ov c';
  var pk=/^p[0-3]$/.test(sel.id),esc=function(t){return t.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})};
  var opts=[].map.call(sel.options,function(o,i){if(pk&&o.dataset.ph)return'';var g=pk&&o.dataset.gen,tg=pk&&o.dataset.tag;return '<button type="button" class="csopt'+(i===sel.selectedIndex?' on':'')+(g?' csgen':'')+'" data-i="'+i+'"><span>'+esc(o.text)+(g?'<small>Jugador sin la app</small>':'')+(tg?'<small class="cstag">'+tg+'</small>':'')+'</span></button>'}).join('');
  if(pk&&window.musPicker){window.musPicker(sel);return}
  if(pk){
   d.innerHTML='<div class="mp pkr"><div class="pkr-bar"><button type="button" class="csback">‹ Atrás</button><b>Escoger jugador</b></div><div class="mpi"><div class="cs-list">'+opts+'</div></div></div>';
   document.body.appendChild(d);
   d.onclick=function(e){if(e.target===d)d.remove()};
   d.querySelector('.csback').onclick=function(){d.remove()};
   d.querySelectorAll('.csopt').forEach(function(b){b.onclick=function(){sel.selectedIndex=+b.dataset.i;sel.dispatchEvent(new Event('change',{bubbles:true}));d.remove()}});
   var on0=d.querySelector('.csopt.on');if(on0)on0.scrollIntoView({block:'center'});
   return;
  }
  d.innerHTML='<div class="mp" style="max-height:min(calc(82*var(--vh)),calc(calc(100*var(--vh)) - 90px));overflow:hidden"><div class="mpi'+(sel.id==='ti'?' hasbar':'')+'">'+(title(sel)?'<b class="cs-ttl">'+title(sel)+'</b>':'')+'<div class="cs-list">'+opts+'</div></div>'+(sel.id==='ti'?'<div class="csbar"><button type="button" class="csback">‹ Atrás</button></div>':'')+'</div>';
  document.body.appendChild(d);
  d.onclick=function(e){if(e.target===d)d.remove()};
  var bk=d.querySelector('.csback');if(bk)bk.onclick=function(){d.remove()};
  d.querySelectorAll('.csopt').forEach(function(b){b.onclick=function(){sel.selectedIndex=+b.dataset.i;sel.dispatchEvent(new Event('change',{bubbles:true}));d.remove()}});
  var on=d.querySelector('.csopt.on');if(on)on.scrollIntoView({block:'center'});
 }
 function enhance(sel){
  if(sel.dataset.cs)return;sel.dataset.cs=1;
  var b=document.createElement('button');b.type='button';b.className='csel';b.setAttribute('aria-haspopup','listbox');
  var upd=function(){var o=sel.options[sel.selectedIndex];if(/^p[0-3]$/.test(sel.id)&&window.musBtn&&sel.value&&window.musBtn(sel,b))return;b.textContent=o?o.text:''};
  upd();sel.addEventListener('change',upd);
  sel.insertAdjacentElement('afterend',b);
  b.onclick=function(e){e.preventDefault();openList(sel,b)};
  var v=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
  Object.defineProperty(sel,'value',{get:function(){return v.get.call(sel)},set:function(x){v.set.call(sel,x);upd()},configurable:true});
 }
 function scan(){document.querySelectorAll('select:not([data-cs])').forEach(enhance)}
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
;
/* ===== (línea original 4340) ===== */
/* Marca la pantalla actual en <html> y si hay partida en curso (sin depender de :has) */
(function(){
 var app=document.getElementById('app'),root=document.documentElement,busy=false;
 function sync(){if(busy)return;busy=true;
  var v=(app.className||'').split(' ')[0];if(root.dataset.v!==v)root.dataset.v=v;
  var hc=app.classList.contains('home')&&!!app.querySelector('#cont');
  if(app.classList.contains('hc')!==hc)app.classList.toggle('hc',hc);
  setTimeout(function(){busy=false},0)}
 new MutationObserver(sync).observe(app,{childList:true,attributes:true,attributeFilter:['class']});sync();
})();
;
/* ===== (línea original 4495) ===== */
/* Bloqueo de orientación: donde el navegador lo permite (app instalada en Android); si no, queda el aviso de arriba */
try{if(screen.orientation&&screen.orientation.lock){screen.orientation.lock('portrait').catch(function(){})}}catch(e){}
;
/* ===== (línea original 4499) ===== */
window.__bootHide&&window.__bootHide();
;
/* ===== (línea original 5437) ===== */
/* Documentos legales: se abren dentro de la app con barra fija (Atrás + título) */
(function(){var T={'privacidad.html':'Privacidad','terminos.html':'Términos de uso','licencias.html':'Licencias'};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.plink');if(!a)return;var h=(a.getAttribute('href')||'').split('#')[0];if(!T[h])return;
e.preventDefault();var o=document.createElement('div');o.className='legal-ov';
o.innerHTML='<div class="legal-bar"><button type="button" class="legal-back">‹ Atrás</button><b>'+T[h]+'</b></div><iframe src="'+h+'" title="'+T[h]+'"></iframe>';
document.body.appendChild(o);o.querySelector('.legal-back').onclick=function(){o.remove()}},true)})();
;
/* ===== (línea original 5445) ===== */
/* Deslizar desde el borde izquierdo = «‹ Inicio / Atrás» con efecto: la pantalla sigue al dedo y detrás se ve la de destino.
   Solo en Amigos, Nueva partida, Mi perfil y Senda; nunca en portada, inicio, mesa de juego ni sala conectada, ni con una ventana abierta. */
(function(){
 var x0=0,y0=0,t0=0,lx=0,lt=0,vel=0,dx=0,W=0,vivo=false,drag=false,anim=false,SNAP=null,last='welcome',pv=null,ct=null,dim=null,sh=null,pos0='',z0='',tr0='';
 var _d=draw;
 draw=function(){ /* al salir de Inicio guardo una imagen suya para enseñarla detrás */
  if(last==='home'&&view!=='home'&&app.classList.contains('home')){try{SNAP=app.cloneNode(true)}catch(e){SNAP=null}}
  var r=_d.apply(this,arguments);last=view;return r};
 function permitido(){
  if(document.querySelector('.ov,.legal-ov'))return false;
  var v;try{v=view}catch(e){return false}
  if(['friends','torneo','torform','setup','profile','rankings','ranking','rkajustes','medallas'].indexOf(v)<0)return false;
  return !!document.querySelector('#app .top #b');
 }
 function limpiar(){
  if(pv){pv.remove();pv=null}if(dim){dim.remove();dim=null}if(sh){sh.remove();sh=null}
  app.style.transition='';app.style.transform=tr0;app.style.position=pos0;app.style.zIndex=z0;ct=null;
 }
 function mover(d){
  var p=W?Math.min(1,d/W):0;
  app.style.transform='translate3d('+d+'px,0,0)';
  var o=(1-p)*W*0.25;ct.style.transform='translate3d('+(-o)+'px,0,0)';ct.style.clipPath='inset(0 0 0 '+o+'px)';
  dim.style.opacity=(0.4*(1-p)).toFixed(3);
  sh.style.transform='translate3d('+(d-22)+'px,0,0)';
 }
 function empezar(){
  var btn=document.querySelector('#app .top #b');if(!btn){vivo=false;return}
  var r=app.getBoundingClientRect(),cs=getComputedStyle(app);W=r.width;drag=true;
  pos0=app.style.position;z0=app.style.zIndex;tr0=app.style.transform;
  /* La imagen de Inicio va como hermana de #app (mismo contenedor) para que le apliquen exactamente los mismos estilos que a la real */
  var snap=/Inicio/.test(btn.textContent)&&SNAP;
  pv=snap?SNAP.cloneNode(true):document.createElement('div');pv.setAttribute('aria-hidden','true');
  var geo='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;';
  pv.style.cssText=(snap?(SNAP.getAttribute('style')||'')+';':'')+geo+'box-sizing:border-box;margin:0;z-index:0;pointer-events:none;transform:none;transition:none;will-change:transform';
  if(!snap){pv.style.backgroundColor=cs.backgroundColor;pv.style.backgroundImage=cs.backgroundImage}
  ct=pv;
  dim=document.createElement('div');dim.setAttribute('aria-hidden','true');
  dim.style.cssText=geo+'z-index:1;pointer-events:none;background:#000;opacity:.4;will-change:opacity';
  sh=document.createElement('div');sh.setAttribute('aria-hidden','true');
  sh.style.cssText=geo.replace(/width:[^;]*;/,'width:22px;')+'z-index:1;pointer-events:none;background:linear-gradient(to left,rgba(0,0,0,.4),rgba(0,0,0,0));will-change:transform';
  app.after(pv);pv.after(dim);dim.after(sh);
  if(cs.position==='static')app.style.position='relative';
  app.style.zIndex='2';app.style.willChange='transform';mover(0);
 }
 function terminar(cancelar){
  if(!vivo)return;vivo=false;if(!drag)return;drag=false;
  var d=Math.max(0,dx),ok=!cancelar&&(d>W*0.35||(vel>0.5&&d>40));
  anim=true;var tt='transform .22s ease-out';
  app.style.transition=tt;ct.style.transition=tt;sh.style.transition=tt;dim.style.transition='opacity .22s ease-out';
  mover(ok?W:0);
  setTimeout(function(){
   app.style.willChange='';
   if(!ok){limpiar();anim=false;return}
   var b=document.querySelector('#app .top #b'),hecho=false;
   var mut=false,mo=new MutationObserver(function(){mut=true});mo.observe(app,{childList:true});
   function fin(){if(hecho)return;hecho=true;mo.disconnect();limpiar();anim=false}
   var v0=view,t1=Date.now();
   if(b)b.click();
   /* la pantalla real ya está dibujada: la dejo en su sitio por debajo y mantengo la imagen encima hasta que sus imágenes estén listas, para que no se note el cambio */
   app.style.transition='none';app.style.transform=tr0;
   if(pv&&sh){pv.style.zIndex='3';sh.style.display='none'}
   function listo(){ /* espera a que la vista cambie de verdad y a que sus imágenes estén decodificadas */
    if(!mut&&Date.now()-t1<700){requestAnimationFrame(listo);return}
    var im=[].slice.call(app.querySelectorAll('img')).map(function(i){return i.decode?i.decode().catch(function(){}):0});
    Promise.all(im).then(function(){requestAnimationFrame(function(){requestAnimationFrame(fin)})});
   }
   listo();
   setTimeout(fin,1200);
  },240);
 }
 document.addEventListener('touchstart',function(e){
  if(anim)return;vivo=false;drag=false;if(e.touches.length!==1)return;
  var t=e.touches[0];if(t.clientX>30)return;
  x0=lx=t.clientX;y0=t.clientY;t0=lt=Date.now();vel=0;dx=0;vivo=permitido();
 },{passive:true});
 document.addEventListener('touchmove',function(e){
  if(!vivo)return;var t=e.touches[0];dx=t.clientX-x0;var dy=Math.abs(t.clientY-y0);
  if(!drag){
   if(Math.abs(dx)<8&&dy<8)return;
   if(dx>0&&dx>dy*1.5)empezar();else{vivo=false;return}
   if(!drag)return;
  }
  e.preventDefault();
  var n=Date.now();if(n>lt)vel=(t.clientX-lx)/(n-lt);lx=t.clientX;lt=n;
  mover(Math.max(0,dx));
 },{passive:false});
 document.addEventListener('touchend',function(){terminar(false)},{passive:true});
 document.addEventListener('touchcancel',function(){terminar(true)},{passive:true});
})();
;
/* ===== (línea original 5678) ===== */
(function(){
 try{
 var ICO_TO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h6v7H3M9 8.500h6M3 19h12V8.500M15 13.500h6"/></svg>';
 var ROOT={home:'home',rankings:'rankings',friends:'friends'};
 var ICOH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V20h-5.5v-6h-5v6H4z"/></svg>';
 function esMio(){try{return view==='profile'&&(S.profile===S.me||S.profile===meId())}catch(e){return false}}
 function tabDe(v){if(v==='plist')return PL&&PL.mine?'me':'friends';if(v==='home')return'home';if(v==='rankings'||v==='ranking'||v==='rkajustes')return'rankings';if(v==='torneos'||v==='torneo'||v==='torform')return'torneos';if(v==='friends')return'friends';if(v==='profile')return esMio()?'me':'friends';if(v==='medallas')return'me';return null}
 function esRaiz(){return view==='home'||view==='rankings'||view==='torneos'||view==='friends'||(view==='profile'&&esMio()&&(typeof profPila==='undefined'||!profPila.length))}
 function hay(f){try{return!!f()}catch(e){return false}}
 function irPerfil(){ensureMe(function(){S.profile=S.me;profBack='home';profPila.length=0;go('profile')})}
 function pintar(){
  var app=document.getElementById('app');if(!app)return;
  var t=tabDe(view),mostrar=AUTH&&t&&view!=='welcome';
  app.classList.toggle('tabs',!!mostrar);app.classList.toggle('tabroot',!!mostrar&&esRaiz());
  var bar=document.getElementById('tabbar');
  if(!mostrar){if(bar)bar.remove();return}
  var dots={torneos:hay(function(){return tL().some(tPend)}),home:hay(function(){return INV.length}),rankings:hay(function(){return rkInv().length||rkAvisos()}),friends:hay(function(){return reqList().length||(S.avisoAm||[]).length}),me:hay(function(){return /mbadge/.test(mpBadge())})};
  var it=[['home','Inicio',ICOH],['rankings','Ligas',ICO_RK],['torneos','Torneos',ICO_TO],['friends','Amigos',ICO_FR],['me','Perfil',ICO_ME]];
  var btns=it.map(function(x){return'<button type="button" data-tab="'+x[0]+'" aria-label="'+x[1]+'">'+x[2]+'<span>'+x[1]+'</span>'+(dots[x[0]]&&x[0]!==t?'<i class="tdot"></i>':'')+'</button>'}).join('');
  if(!bar){bar=document.createElement('nav');bar.id='tabbar';bar.setAttribute('aria-label','Navegación principal');document.body.appendChild(bar)}
  var rc=app.getBoundingClientRect();bar.style.left=rc.left+'px';bar.style.width=rc.width+'px';bar.style.right='auto';bar.style.display=document.querySelector('.ov')&&view==='game'?'none':''
  var w=bar.querySelector('.tbw');
  if(!w){bar.innerHTML='<div class="tbw"><i class="tbi" aria-hidden="true"></i></div>';w=bar.querySelector('.tbw');bar._sig=''}
  if(bar._sig!==btns){bar._sig=btns;[].slice.call(w.querySelectorAll('button')).forEach(function(x){x.remove()});w.insertAdjacentHTML('beforeend',btns)}
  var ab=null;[].forEach.call(w.querySelectorAll('button'),function(x){var on=x.dataset.tab===t;x.classList.toggle('on',on);if(on){x.setAttribute('aria-current','page');ab=x}else x.removeAttribute('aria-current')});
  /* La sombra de la pestaña activa se desliza hasta la nueva pestaña (un solo elemento que cambia de sitio) */
  var ind=w.querySelector('.tbi');
  if(ind&&ab&&ab.offsetWidth){var nuevo=!ind._p;if(nuevo)ind.style.transition='none';ind.style.width=ab.offsetWidth+'px';ind.style.height=ab.offsetHeight+'px';ind.style.top=ab.offsetTop+'px';ind.style.transform='translateX('+ab.offsetLeft+'px)';ind._p=1;if(nuevo){void ind.offsetWidth;requestAnimationFrame(function(){ind.style.transition=''})}}
  bar.onclick=function(e){var b=e.target.closest('[data-tab]');if(!b)return;var k=b.dataset.tab;
   if(k==='home')go('home');else if(k==='rankings')go('rankings');else if(k==='friends')go('friends');else if(k==='torneos')go('torneos');else irPerfil();app.scrollTop=0};
  try{var th=w.offsetHeight;if(th&&bar.style.display!=='none')document.documentElement.style.setProperty('--tbh',(th+12)+'px')}catch(e){}
  if(view==='home')resumen(app);
  vacios(app);
 }
 window.musResumen=function(){var a=document.getElementById('app'),h=a.querySelector('.hsum');if(h)h.remove();resumen(a)};
  function resumen(app){
  if(app.querySelector('.hsum')||AUTH!=='user')return;
  try{var p=(progress()[meId()])||{};var men=app.querySelector('.menu');if(!men)return;
   var nl=(RK.rs||[]).filter(function(r){return rkAct(r).some(function(m){return m.user_id===S.uid})}).length;
   var d=document.createElement('div');d.className='hsum';
   d.innerHTML='<div class="elo"><b>'+rkElo(S.uid)+'</b><small>Tu ELO</small></div><div><b>'+(p.w||0)+'</b><small>Victorias</small></div><div><b>'+nl+'</b><small>'+(nl===1?'Liga':'Ligas')+'</small></div>';
   d.children[0].style.cursor='pointer';d.children[0].onclick=irPerfil;d.children[2].style.cursor='pointer';d.children[2].onclick=function(){go('rankings')};
   men.insertBefore(d,men.firstChild)}catch(e){}
 }
 function vacios(app){
  app.querySelectorAll('#list .card>span').forEach(function(s){if(s.textContent==='Aún no hay amigos.'){var c=s.parentNode;c.innerHTML='<div class="uxe"><b>Aún no tienes amigos</b><span>Busca a tus compañeros de mus por su nombre o por su Mus ID y envíales una solicitud.</span><button type="button">Buscar jugadores</button></div>';c.querySelector('button').onclick=function(){var q=document.getElementById('sbq');if(q){q.focus();q.scrollIntoView({block:'center'})}}}});
  if(view==='rankings'){var h=[].find.call(app.querySelectorAll('p,span,div'),function(e){return !e.children.length&&e.textContent.trim()==='Todavía no estás en ninguna liga.'});if(h&&!app.querySelector('.uxe')){var c=document.createElement('div');c.className='card';c.innerHTML='<div class="uxe"><b>Aún no estás en ninguna liga</b><span>Crea una con tus amigos (mínimo 4 jugadores) y llevad la clasificación y el ELO de cada temporada.</span><button type="button">Crear mi primera liga</button></div>';c.querySelector('button').onclick=function(){var b=document.getElementById('rn');if(b)b.click()};h.replaceWith(c)}}
 }
 /* Redibujar la barra tras cualquier cambio de pantalla */
 var _draw=draw;draw=function(){var r=_draw.apply(this,arguments);pintar();return r};
 var app=document.getElementById('app'),pend=false;window.addEventListener('resize',pintar);
 new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;pintar()})}).observe(app,{childList:true});

 /* Botón / gesto «atrás» del móvil */
 try{history.replaceState({mus:'base'},'');history.pushState({mus:'app'},'')}catch(e){}
 window.addEventListener('popstate',function(){
  var volver=function(){try{history.pushState({mus:'app'},'')}catch(e){}};
  var ovs=document.querySelectorAll('.ov');
  if(ovs.length){var o=ovs[ovs.length-1];var x=o.querySelector('#dc,#cx,.cr2x,[aria-label="Cerrar"],[aria-label="Cancelar"]');if(x)x.click();else o.remove();volver();return}
  if(!AUTH||view==='welcome'){history.back();return}
  if(view==='game'){volver();dlg('¿Salir de la partida? Queda guardada y podrás continuarla desde Inicio.',{cancel:1,ok:'Salir'},function(){go('home')});return}
  if(view==='home'){history.back();return} /* en Inicio, «atrás» sale de la app */
  var b=document.querySelector('#app .top>#b, #app .rkb');
  if(b&&!document.getElementById('app').classList.contains('tabroot'))b.click();else go('home');
  volver();
 });

 /* Guía de bienvenida (solo la primera vez) */
 var GUIA=[[IC_CARTAS,'Bienvenido a MUS','Lleva el marcador de tus partidas desde el móvil: pulsa «Jugar partida» y apunta los lances de cada jugada.'],
  [ICO_FR,'Juega con tus amigos','En «Amigos» busca a tus compañeros por nombre o Mus ID y consulta vuestras estadísticas.'],
  [ICO_RK,'Crea ligas y sube tu ELO','En «Ligas» organiza temporadas con tu grupo. Las partidas con los 4 jugadores con cuenta mueven tu ELO y desbloquean medallas.']];
 function guia(){
  try{if(localStorage.getItem('mus_guia_v1'))return}catch(e){return}
  if(document.querySelector('.uxt'))return;
  var i=0,d=document.createElement('div');d.className='ov c uxt';document.body.appendChild(d);
  var fin=function(){try{localStorage.setItem('mus_guia_v1','1')}catch(e){}d.remove()};
  var r=function(){var g=GUIA[i];d.innerHTML='<div class="mp"><div class="uxi">'+g[0]+'</div><h3>'+g[1]+'</h3><p>'+g[2]+'</p><div class="uxd">'+GUIA.map(function(_,k){return'<i class="'+(k===i?'on':'')+'"></i>'}).join('')+'</div><div class="row"><button class="ghost" id="dc">Saltar</button><button class="cr" id="ux1">'+(i<GUIA.length-1?'Siguiente':'¡A jugar!')+'</button></div></div>';
   d.querySelector('#dc').onclick=fin;d.querySelector('#ux1').onclick=function(){if(i<GUIA.length-1){i++;r()}else fin()}};
  r();
 }
 var _home=home;home=function(){var r=_home.apply(this,arguments);if(AUTH)setTimeout(guia,400);return r};
 pintar();
 }catch(e){console.warn('ux-mejoras',e)}
})();
;
/* ===== (línea original 5808) ===== */
(function(){
 try{
 var R=document.documentElement,A=document.getElementById('app'),HASH0=location.hash;
 var st={on:0,done:0,p:0,dl:0,dp:0,K:260,y0:null,pid:null,rdy:0,mv:0,closing:0,auto:0},cap,hint,ST=[0,.08,.16,.25],timers=[],raf=0;
 var cl=function(v){return Math.max(0,Math.min(1,v))};
 var tm=function(f,ms){var t=setTimeout(f,ms);timers.push(t);return t};
 function parts(){var h=A.querySelector('.hsum'),m=A.querySelector('.menu');
  return{ups:[].slice.call(h?h.children:[]).concat([].slice.call(m?m.querySelectorAll(':scope>button,:scope>p'):[]).concat([].slice.call(A.querySelectorAll(':scope>.wnote')))),logo:A.querySelector('.logo'),su:A.querySelector('.hsuits'),bar:document.getElementById('tabbar')}}
 function apply(p){var o=parts(),H=innerHeight;st.p=p;
  if(o.logo)o.logo.style.transform='translateY('+st.dl*(1-p)+'px)';
  if(o.su)o.su.style.transform='translateY('+st.dp*(1-p)+'px)';
  o.ups.forEach(function(e,i){var s=ST[Math.min(i,3)];e.style.transform='translateY('+(1-cl((p-s)/(1-s)))*H*.7+'px)'});
  if(o.bar)o.bar.style.transform='translateY('+(1-p)*140+'px)';
  if(hint)hint.style.opacity=(st.rdy&&!st.auto&&!st.closing)?cl(1-p*3):0}
 function measure(){var o=parts(),H=innerHeight,c=function(e){var r=e.getBoundingClientRect();return r.top+r.height/2};
  if(o.logo)o.logo.style.transform='';if(o.su)o.su.style.transform='';
  st.dl=o.logo?H*.385-c(o.logo):0;st.dp=o.su?H*.56-c(o.su):0;st.K=st.wel?Math.max(H*.3,Math.min(Math.abs(st.dp),H*.45)):H*.3}
 function remeasure(){if(!st.on||st.done||st.closing||st.y0!==null)return;measure();apply(st.p)}
 /* Cierre único y a prueba de toques: deja todo en su sitio pase lo que pase */
 function finish(){if(st.done)return;st.done=1;st.on=0;st.y0=null;st.pid=null;
  timers.forEach(clearTimeout);timers=[];if(raf)cancelAnimationFrame(raf);raf=0;
  var o=parts();[o.logo,o.su,o.bar].concat(o.ups).forEach(function(e){if(e)e.style.transform=''});
  R.classList.remove('ent','ent2','etr');if(cap)cap.remove();if(hint)hint.remove();cap=hint=null;
  window.removeEventListener('resize',remeasure);window.removeEventListener('orientationchange',remeasure)}
 /* Cierra con la animación (una sola vez; después ignora cualquier toque) */
 function close(){if(st.closing||st.done)return;st.closing=1;st.y0=null;st.pid=null;
  if(raf){cancelAnimationFrame(raf);raf=0}
  R.classList.add('etr');apply(1);tm(finish,520);tm(finish,1500)}
 /* Entrada automática (de la segunda vez en adelante): los palos bajan solos */
 function auto(){var t0=null,D=1350,from=st.p;
  var step=function(ts){if(st.done||st.closing)return;if(t0===null)t0=ts;
   var u=cl((ts-t0)/D),e=1-Math.pow(1-u,3);apply(from+(1-from)*e);
   if(u<1)raf=requestAnimationFrame(step);else{raf=0;st.closing=1;tm(finish,80)}};
  raf=requestAnimationFrame(step)}
 function start(modo){if(st.on||st.done)return;st.on=1;st.wel=modo==='welcome';st.auto=st.wel?0:1;R.classList.add('ent');
  cap=document.createElement('div');cap.id='entcap';
  document.body.appendChild(cap);
  /* Quita gestos raros (zoom con dos dedos, menú al mantener) mientras dura la entrada */
  ['contextmenu','gesturestart','gesturechange','dblclick'].forEach(function(n){cap.addEventListener(n,function(e){e.preventDefault()})});
  cap.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});
  if(st.auto){
   /* Toque en cualquier momento = saltar la animación */
   cap.addEventListener('pointerdown',function(){if(!st.done)close()});
   tm(function(){measure();apply(0);R.classList.add('ent2');
    /* Espera a que la pantalla de carga (MUS + palos) se haya ido para que se vea la animación entera */
    var w0=Date.now(),esp=function(){if(st.done||st.closing)return;var b=document.getElementById('boot');
     if(!b||b.classList.contains('off')||Date.now()-w0>4500)tm(auto,350);else tm(esp,60)};esp()},250);
  }else{
   hint=document.createElement('div');hint.id='enthint';hint.innerHTML='Desliza hacia abajo para empezar<svg viewBox="0 0 30 18" fill="none" stroke="#f0cd6e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l12 12L27 3"/></svg>';
   document.body.appendChild(hint);
   /* Solo se atiende a UN dedo; los demás se ignoran del todo */
   cap.addEventListener('pointerdown',function(e){if(!st.rdy||st.closing||st.y0!==null)return;
    st.y0=e.clientY;st.pid=e.pointerId;st.mv=0;R.classList.remove('etr');try{cap.setPointerCapture(e.pointerId)}catch(x){}});
   cap.addEventListener('pointermove',function(e){if(st.y0===null||e.pointerId!==st.pid||st.closing)return;
    var d=e.clientY-st.y0;if(Math.abs(d)>6)st.mv=1;apply(cl(d/st.K))});
   var end=function(e){if(st.y0===null||e.pointerId!==st.pid||st.closing)return;st.y0=null;st.pid=null;
    if(st.p>.35||!st.mv)close();else{R.classList.add('etr');apply(0)}};
   cap.addEventListener('pointerup',end);cap.addEventListener('pointercancel',end);cap.addEventListener('lostpointercapture',end);
   tm(function(){measure();apply(0);R.classList.add('ent2');tm(function(){st.rdy=1;apply(st.p)},1000)},250)}
  window.addEventListener('resize',remeasure);window.addEventListener('orientationchange',remeasure);
  /* Si la pantalla se vuelve a pintar (llegan datos), se recoloca con medidas nuevas */
  new MutationObserver(function(){if(st.on&&!st.done&&!st.closing&&st.y0===null&&st.rdy!==undefined)requestAnimationFrame(function(){if(st.on&&!st.done&&!st.closing&&st.y0===null)remeasure()})}).observe(A,{childList:true,subtree:true});
  /* Red de seguridad: si algo se queda atascado, a los 25 s se abre solo */
  tm(function(){if(!st.done){st.auto=1;close()}},25000)}
 var _em=enterMode;enterMode=function(m){var r=_em.apply(this,arguments);if(m==='user'&&!window.__entNo)start('user');return r};
 /* Sin sesión: antes de «Iniciar sesión / Crear perfil» sale la pantalla de deslizar */
 var sinTok=/access_token=|refresh_token=|error=|error_code=|type=(signup|recovery|magiclink|invite|email_change)/.test(HASH0);
 window.__entW=function(){if(!AUTH&&!window.__entNo&&!sinTok&&!st.on&&!st.done&&view==='welcome')start('welcome')};
 if(window.__entDone)window.__entW();
 var _w=welcome;welcome=function(){var r=_w.apply(this,arguments);if(st.on&&!st.done&&!st.closing&&st.y0===null)requestAnimationFrame(function(){if(st.on&&!st.done&&!st.closing)remeasure()});return r};
 var _ad=authDlg;authDlg=function(){window.__entNo=1;return _ad.apply(this,arguments)};
 var _h=home;home=function(){var r=_h.apply(this,arguments);if(st.on&&!st.done&&!st.closing&&st.y0===null)requestAnimationFrame(function(){if(st.on&&!st.done&&!st.closing)remeasure()});return r};
 }catch(e){console.warn('e59',e)}
})();
