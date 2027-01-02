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
   Solo en pantallas secundarias (y en Historial); nunca en las pestañas principales, la portada, la mesa de juego ni con un diálogo abierto. */
(function(){
 var x0=0,y0=0,t0=0,lx=0,lt=0,vel=0,dx=0,W=0,vivo=false,drag=false,anim=false,SNAP=null,last='welcome',pv=null,ct=null,dim=null,sh=null,pos0='',z0='',tr0='',H=null;
 var _d=draw,PILA=[],KACT='';
 /* E-172: imagen de cada pantalla al salir de ella, para enseñar detrás la de destino mientras se desliza */
 function clave(){var v=view;return v+(v==='profile'?':'+S.profile:v==='torneo'?':'+TID:v==='ranking'?':'+RKSEL:'')}
 function raiz(){return ['home','rankings','torneos','friends'].indexOf(view)>=0||(view==='profile'&&S.profile===S.me&&!(typeof profPila!=='undefined'&&profPila.length))}
 function foto(){var s=[];[app].concat([].slice.call(app.querySelectorAll('*'))).forEach(function(e,i){if(e.scrollTop||e.scrollLeft)s.push([i,e.scrollTop,e.scrollLeft])});return{n:app.cloneNode(true),s:s}}
 draw=function(){
  var k0=KACT,f=null;
  try{if(k0&&clave()!==k0&&app.firstChild&&['welcome','game','torform','setup'].indexOf(k0.split(':')[0])<0){f=foto();f.k=k0}}catch(e){} /* al salir de Inicio guardo una imagen suya para enseñarla detrás */
  if(last==='home'&&view!=='home'&&app.classList.contains('home')){try{SNAP=app.cloneNode(true)}catch(e){SNAP=null}}
  var r=_d.apply(this,arguments);last=view;
  try{var k=clave();if(k!==k0){var i=PILA.map(function(p){return p.k}).indexOf(k);if(i>=0)PILA.length=i;else if(f)PILA.push(f);if(raiz())PILA.length=0;if(PILA.length>6)PILA.shift()}KACT=k}catch(e){}
  return r};
 function historial(){var o=document.querySelectorAll('.ov');return o.length===1&&o[0].querySelector('#hx')&&!document.querySelector('.legal-ov')?o[0]:null}
 function permitido(){
  H=historial();if(H)return true;
  if(document.querySelector('.ov:not(.tpage),.legal-ov'))return false; /* .tpage es la propia página «Crear torneo» */
  var v;try{v=view}catch(e){return false}
  if(['friends','torneo','torform','setup','profile','plist','rankings','ranking','rkajustes','medallas'].indexOf(v)<0||app.classList.contains('tabroot'))return false;
  return !!document.querySelector('#app .top #b,#app .rkhd #b');
 }
 function limpiar(){
  if(pv){pv.remove();pv=null}if(dim){dim.remove();dim=null}if(sh){sh.remove();sh=null}
  app.style.transition='';app.style.transform=tr0;app.style.position=pos0;app.style.zIndex=z0;ct=null;
 }
 function mover(d){
  if(H){H.style.transform='translate3d('+d+'px,0,0)';return}
  var p=W?Math.min(1,d/W):0;
  app.style.transform='translate3d('+d+'px,0,0)';
  var o=(1-p)*W*0.25;ct.style.transform='translate3d('+(-o)+'px,0,0)';ct.style.clipPath='inset(0 0 0 '+o+'px)';
  dim.style.opacity=(0.4*(1-p)).toFixed(3);
  sh.style.transform='translate3d('+(d-22)+'px,0,0)';
 }
 function empezar(){
  if(H){W=H.offsetWidth;drag=true;H.style.animation='none';H.style.transition='none';return}
  var btn=document.querySelector('#app .top #b,#app .rkhd #b');if(!btn){vivo=false;return}
  var r=app.getBoundingClientRect(),cs=getComputedStyle(app);W=r.width;drag=true;
  pos0=app.style.position;z0=app.style.zIndex;tr0=app.style.transform;
  /* La imagen de Inicio va como hermana de #app (mismo contenedor) para que le apliquen exactamente los mismos estilos que a la real */
  var prev=PILA[PILA.length-1],img=prev&&prev.n;
  if(/Inicio/.test(btn.textContent)&&SNAP&&!(prev&&prev.k.indexOf('home')===0))img=SNAP;
  pv=img?img.cloneNode(true):document.createElement('div');pv.setAttribute('aria-hidden','true');
  var geo='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;';
  pv.style.cssText=(img?(img.getAttribute('style')||'')+';':'')+geo+'box-sizing:border-box;margin:0;z-index:0;pointer-events:none;transform:none;transition:none;will-change:transform';
  if(!img){pv.style.backgroundColor=cs.backgroundColor;pv.style.backgroundImage=cs.backgroundImage}
  ct=pv;
  dim=document.createElement('div');dim.setAttribute('aria-hidden','true');
  dim.style.cssText=geo+'z-index:1;pointer-events:none;background:#000;opacity:.4;will-change:opacity';
  sh=document.createElement('div');sh.setAttribute('aria-hidden','true');
  sh.style.cssText=geo.replace(/width:[^;]*;/,'width:22px;')+'z-index:1;pointer-events:none;background:linear-gradient(to left,rgba(0,0,0,.4),rgba(0,0,0,0));will-change:transform';
  app.after(pv);pv.after(dim);dim.after(sh);
  if(prev&&img===prev.n){var els=[pv].concat([].slice.call(pv.querySelectorAll('*')));prev.s.forEach(function(x){var e=els[x[0]];if(e){e.scrollTop=x[1];e.scrollLeft=x[2]}})}
  if(cs.position==='static')app.style.position='relative';
  app.style.zIndex='2';app.style.willChange='transform';mover(0);
 }
 function terminar(cancelar){
  if(!vivo)return;vivo=false;if(!drag)return;drag=false;
  var d=Math.max(0,dx),ok=!cancelar&&(d>W*0.35||(vel>0.5&&d>40));
  anim=true;var tt='transform .22s ease-out';
  if(H){var h=H;h.style.transition=tt;mover(ok?W:0);setTimeout(function(){if(ok){var x=h.querySelector('#hx');if(x)x.click()}else h.style.transition=h.style.transform='';H=null;anim=false},240);return}
  app.style.transition=tt;ct.style.transition=tt;sh.style.transition=tt;dim.style.transition='opacity .22s ease-out';
  mover(ok?W:0);
  setTimeout(function(){
   app.style.willChange='';
   if(!ok){limpiar();anim=false;return}
   var b=document.querySelector('#app .top #b,#app .rkhd #b'),hecho=false;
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
 function irTab(k){if(k==='home')go('home');else if(k==='rankings')go('rankings');else if(k==='friends'){SOC_TAB='am';SOC_Q='';go('friends')}else if(k==='torneos')go('torneos');else irPerfil();document.getElementById('app').scrollTop=0}
 function pintar(){
  var app=document.getElementById('app');if(!app)return;
  var t=tabDe(view),mostrar=AUTH&&t&&view!=='welcome';
  app.classList.toggle('tabs',!!mostrar);app.classList.toggle('tabroot',!!mostrar&&esRaiz());
  var bar=document.getElementById('tabbar');
  if(!mostrar){if(bar)bar.remove();return}
  var dots={torneos:hay(function(){return tL().some(tPend)}),rankings:hay(function(){return rkInv().length||rkAvisos()}),friends:hay(function(){return reqList().length||(S.avisoAm||[]).length})};
  var it=[['home','Inicio',ICOH],['rankings','Ligas',ICO_RK],['torneos','Torneos',ICO_TO],['friends','Social',ICO_FR],['me','Perfil',ICO_ME]];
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
  bar.onclick=function(e){var b=e.target.closest('[data-tab]');if(b)irTab(b.dataset.tab)};
  try{var th=w.offsetHeight;if(th&&bar.style.display!=='none')document.documentElement.style.setProperty('--tbh',(th+12)+'px')}catch(e){}
  vacios(app);
 }
 function vacios(app){
  app.querySelectorAll('#list .card>span').forEach(function(s){if(s.textContent==='Aún no hay amigos.'){var c=s.parentNode;c.innerHTML='<div class="uxe"><b>Aún no tienes amigos</b><button type="button">Buscar jugadores</button></div>';c.querySelector('button').onclick=function(){SOC_TAB='bq';friends()}}});
  if(view==='rankings'){var h=[].find.call(app.querySelectorAll('p,span,div'),function(e){return !e.children.length&&e.textContent.trim()==='Todavía no estás en ninguna liga.'});if(h&&!app.querySelector('.uxe')){var c=document.createElement('div');c.className='card';c.innerHTML='<div class="uxe mid"><b>Aún no estás en ninguna liga</b><span>Crea una con tus amigos (mínimo 4 jugadores) y llevad la clasificación de cada temporada.</span><button type="button">Crear mi primera liga</button></div>';c.querySelector('button').onclick=function(){var b=document.getElementById('rn');if(b)b.click()};h.replaceWith(c)}}
 }
 /* Redibujar la barra tras cualquier cambio de pantalla */
 var _draw=draw;draw=function(){var r=_draw.apply(this,arguments);pintar();return r};
 var app=document.getElementById('app'),pend=false;window.addEventListener('resize',pintar);
 new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;pintar()})}).observe(app,{childList:true});

 /* E-151 · Deslizar a los lados en una pestaña principal pasa a la siguiente o anterior (sin dar la vuelta).
    No actúa sobre campos de texto ni filas con scroll lateral; un diálogo abierto se cierra al cambiar (go). */
 var ORDEN=['home','rankings','torneos','friends','me'],ges=null;
 function scrollLateral(el){for(;el&&el!==document.body&&el.nodeType===1;el=el.parentNode){if(el.scrollWidth>el.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowX))return true}return false}
 function puedeTab(t){
  if(AUTH!=='user'||!app.classList.contains('tabroot')||!tabDe(view)||document.documentElement.classList.contains('ent'))return false;
  if(document.querySelector('.ov.fin,.ov.vic,.ov.uxt,.ov.auth,.ov.lgn,.legal-ov,.ini-reg,#hx,#entcap,#ini-tapa'))return false;
  if(t.closest&&t.closest('input,textarea,select,.crp,.chip'))return false;
  return !scrollLateral(t);
 }
 function entrada(dir){if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  [].forEach.call(app.children,function(c){if(c.animate)c.animate([{translate:(dir*32)+'px 0',opacity:.25},{translate:'0 0',opacity:1}],{duration:180,easing:'ease-out'})})}
 document.addEventListener('touchstart',function(e){ges=null;if(e.touches.length!==1||!puedeTab(e.target))return;var t=e.touches[0];ges={x:t.clientX,y:t.clientY,t:Date.now(),h:false}},{passive:true});
 document.addEventListener('touchmove',function(e){
  if(!ges)return;if(e.touches.length!==1){ges=null;return}
  var t=e.touches[0],dx=Math.abs(t.clientX-ges.x),dy=Math.abs(t.clientY-ges.y);
  if(!ges.h){if(dx<10&&dy<10)return;if(dx<dy*1.5){ges=null;return}ges.h=true}
  if(e.cancelable)e.preventDefault();
 },{passive:false});
 document.addEventListener('touchcancel',function(){ges=null},{passive:true});
 document.addEventListener('touchend',function(e){
  var g=ges;ges=null;if(!g||!g.h)return;
  var dx=e.changedTouches[0].clientX-g.x,a=Math.abs(dx);
  if(a<60&&!(a>35&&Date.now()-g.t<250))return;
  var dir=dx<0?1:-1,k=ORDEN[ORDEN.indexOf(tabDe(view))+dir];
  if(!k)return;irTab(k);entrada(dir);
 },{passive:true});

 /* Botón / gesto «atrás» del móvil */
 /* E-170: en iPhone no se crea historial: su gesto de borde dejaba la pantalla en blanco y volvía a Inicio */
 var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(!IOS)try{history.replaceState({mus:'base'},'');history.pushState({mus:'app'},'')}catch(e){}
 window.addEventListener('popstate',function(){
  var volver=function(){try{history.pushState({mus:'app'},'')}catch(e){}};
  var ovs=document.querySelectorAll('.ov:not(.tpage),.ini-reg'); /* .tpage es una pantalla, no un diálogo: no se borra */
  if(ovs.length){var o=ovs[ovs.length-1];var x=o.querySelector('#dc,#cx,.cr2x,[aria-label="Cerrar"],[aria-label="Cancelar"]');if(x)x.click();else o.remove();volver();return}
  if(!AUTH||view==='welcome'){history.back();return}
  if(view==='game'){volver();dlg('¿Salir de la partida? Queda guardada y podrás continuarla desde Inicio.',{cancel:1,ok:'Salir'},function(){go('home')});return}
  if(view==='home'){history.back();return} /* en Inicio, «atrás» sale de la app */
  var b=document.querySelector('#app .top>#b, #app .rkb');
  if(b&&!document.getElementById('app').classList.contains('tabroot'))b.click();else go('home');
  volver();
 });

 pintar();
 }catch(e){console.warn('ux-mejoras',e)}
})();
;
;
/* E-170 · Los nombres largos se encogen hasta caber, y los botones pequeños ganan zona de toque sin cambiar de aspecto */
(function(){
 var TZ='.rkq,.rked,.rkdt,.cr2x,.mstb,.mstu,.hq,.tnav>button,.tres,#pmid,.eloq,a.plink,#tver';
 function partido(e){for(var i=0;i<e.childNodes.length;i++){var n=e.childNodes[i];if(n.nodeType!==3)continue;var re=/\S+/g,m;while((m=re.exec(n.textContent))){var g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);var r=g.getClientRects();if(r.length>1&&r[0].top!==r[r.length-1].top)return true}}return false}
 function mal(e){return (e.clientWidth&&e.scrollWidth>e.clientWidth&&getComputedStyle(e).textOverflow==='ellipsis')||partido(e)||(e.scrollHeight>e.clientHeight+2&&getComputedStyle(e).webkitLineClamp>0)}
 function pasar(){
  var els=document.body.querySelectorAll('*');
  for(var i=0;i<els.length;i++){var e=els[i];if(!e.style||/^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT)$/.test(e.tagName))continue;
   var txt=false;for(var c=e.firstChild;c;c=c.nextSibling)if(c.nodeType===3&&c.textContent.trim()){txt=true;break}
   if(!txt)continue;
   if(e.dataset.enc!==undefined){e.style.fontSize=e.dataset.enc;delete e.dataset.enc}
   if(!mal(e))continue;
   e.dataset.enc=e.style.fontSize;var f=parseFloat(getComputedStyle(e).fontSize);
   while(f>9&&mal(e))e.style.setProperty('font-size',(--f)+'px','important')}
  document.querySelectorAll(TZ).forEach(function(e){if(e.classList.contains('tz'))return;if(getComputedStyle(e).position==='static')e.style.position='relative';e.classList.add('tz')})
 }
 var t=0,t2=0;function ya(){try{pasar()}catch(e){console.warn('encoger',e)}}
 function pide(){if(!t)t=setTimeout(function(){t=0;ya()},60);clearTimeout(t2);t2=setTimeout(ya,450)} /* segunda pasada: tras las animaciones de entrada */
 new MutationObserver(pide).observe(document.body,{childList:true,subtree:true,characterData:true});
 addEventListener('resize',pide);if(document.fonts)document.fonts.ready.then(pide);pide();
})();
