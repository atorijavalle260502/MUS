function half(i){
  const g=S.game,soon=S.cfg.meta-g.pts[i]<=5;
  const lado=k=>'<div class="k'+k+'"><span><u class="ln1">'+nomA(k*2)+'</u><br>y '+nomA(k*2+1)+'</span><strong>'+g.pts[k]+'</strong><small>J '+g.jg[k]+(g.inf?'':' · V '+g.vc[k])+'</small></div>';
  return '<div class="half nh'+(i?' rot':'')+'" data-t="'+i+'"><div class="nsc'+(soon?' soon':'')+'">'+lado(i)+lado(1-i)+'</div>'+nbot(i,'data-t="'+i+'" ','','data-ord="1"')+'</div>';
}
function strip(i){
  const g=S.game,c=S.cfg,soon=c.meta-g.pts[i]<=5,n=Math.ceil(c.meta/5);let d='';
  for(let k=0;k<n;k++){const f=Math.max(0,Math.min(5,g.pts[i]-k*5));
    d+='<div class="grp'+(k===n-1?' last'+(soon?' soon':''):'')+'">'+[0,1,2,3,4].map(j=>'<i class="dot'+(j<f?' on':'')+'"></i>').join('')+'</div>'}
  return '<div class="strip'+(i?' rot':'')+'" style="--c:'+colF(i)+'"><div class="dots">'+d+'</div></div>';
}
const LAN=[['G','Grande'],['C','Chica'],['P','Pares'],['J','Juego']];
let pick=null,sel=null,betTmp=null;
const snap=g=>JSON.stringify({pts:g.pts,jg:g.jg,vc:g.vc,mesa:g.mesa||{}});
const LI={G:'<path d="M7 13l10 9 7-13 7 13 10-9-4 21H11z" fill="currentColor"/><rect x="11" y="37" width="26" height="4" fill="currentColor"/>',C:'<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="3.6"/><path d="M21 14h6l7 20h-5l-1.3-4h-7.4L19 34h-5zm3 6-2.300 6h4.600z" fill="currentColor" fill-rule="evenodd"/>',P:'<rect x="9" y="15" width="19" height="28" rx="3.500" fill="currentColor" transform="rotate(-22 18 29)"/><rect x="21" y="6" width="20" height="29" rx="3.500" fill="currentColor" stroke-width="2.600" style="stroke:var(--g,#1f6f46)" transform="rotate(13 31 20)"/>',J:'<rect x="11" y="4" width="26" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><text x="24" y="33" text-anchor="middle" font-size="25" font-weight="900" font-family="DM Sans,sans-serif" fill="currentColor">J</text>'};
const lanceIcon=(l,s)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 48 48" aria-hidden="true">'+LI[l]+'</svg>';
const EXIT='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>';
const NGL={G:'♛',C:'A',P:'♠',J:'J'};
const chipHTML=(l,n)=>'<div class="chip" data-chip="'+l+'"><b style="color:#1d4f7a">'+ul(n)+'</b><b class="rot" style="color:#b3392f">'+ul(n)+'</b>'+lanceIcon(l,20)+(sel===l?'<button class="del" data-del="'+l+'" aria-label="Quitar puntos">✕</button>':'')+'</div>';
let ordOpen=false;
function ordPanel(rot){
  return '<div class="mp'+(rot?' rot':'')+'"><b>¿Quién ha ganado el órdago?</b><div class="opts g1 odo">'+[0,1].map(i=>'<button data-od="'+i+'">'+pair(i)+'</button>').join('')+'<button class="ghost odb" data-od="x">‹ Atrás</button></div></div>';
}
function pickPanel(rot){
  const l=pick,nm=LAN.find(x=>x[0]===l)[1],g=S.game;
  const b=Array.from({length:19},(_,i)=>i+2).map(n=>'<button data-amt="'+n+'">'+ul(n)+'</button>').join('')+'<button class="ghost" data-amt="x" aria-label="Cancelar">✕</button>'+(g.mesa[l]?'<button class="ghost" style="grid-column:span 5" data-amt="0">Quitar</button>':'');
  return '<div class="mp'+(rot?' rot':'')+'"><b>'+nm+': ¿cuántos puntos?</b><div class="opts g5">'+b+'</div></div>';
}
function betPanel(rot){
  const l=pick,nm=LAN.find(x=>x[0]===l)[1],n=betTmp==null?2:betTmp;
  return '<div class="mp bp'+(rot?' rot':'')+'"><h3>'+lanceIcon(l,28)+'<span>'+nm+'</span></h3><div class="num">'+ul(n)+'</div><div class="row3"><button class="neg" data-bet="-1">−1</button><button data-bet="1">+1</button><button data-bet="5">+5</button></div><div class="row2b"><button class="back" data-bet="back">‹ Atrás</button><button class="ok" data-bet="x">Listo</button></div></div>';
}
function setChip(l,n){const g=S.game;g.hist.push(snap(g));g.mesa={...g.mesa};if(n)g.mesa[l]=n;else delete g.mesa[l];pick=null;save();game()}
function send(l,t){const g=S.game,n=g.mesa[l];if(!n)return;sel=null;add(t,n,l)}
function wire(){
  app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>add(+b.dataset.t,+b.dataset.n));
  app.querySelectorAll('[data-pick]').forEach(e=>e.onclick=()=>{pick=e.dataset.pick;sel=null;betTmp=S.game.mesa[pick]||2;game()});
  app.querySelectorAll('[data-bet]').forEach(b=>b.onclick=()=>{const v=b.dataset.bet,g=S.game;
    if(v==='back'){pick=null;betTmp=null;game();return}
    if(v==='x'){g.hist.push(snap(g));g.mesa={...g.mesa};g.mesa[pick]=betTmp;pick=null;betTmp=null;save();game();return}
    betTmp=Math.max(1,Math.min(60,betTmp+ +v));game()});
  app.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{const v=b.dataset.amt;if(v==='x'){pick=null;game()}else setChip(pick,+v)});
  app.querySelectorAll('[data-ord]').forEach(b=>b.onclick=()=>{ordOpen=true;game()});
  app.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{ordOpen=false;if(b.dataset.od==='x')game();else ordGana(+b.dataset.od)});
  app.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>asignar(+b.dataset.as));
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{sel=null;setChip(b.dataset.del,0)});
  app.querySelectorAll('.chip').forEach(ch=>{
    let sx,sy,mv=false,on=false;
    ch.onpointerdown=e=>{if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY;mv=false;on=true;ch.setPointerCapture(e.pointerId);ch.style.zIndex=20};
    ch.onpointermove=e=>{if(!on)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>8)mv=true;if(mv)ch.style.transform='translate('+dx+'px,'+dy+'px) scale(1.25)'};
    ch.onpointerup=e=>{
      if(!on)return;on=false;
      if(!mv){sel=sel===ch.dataset.chip?null:ch.dataset.chip;game();return}
      ch.style.visibility='hidden';
      const h=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('half'));
      ch.style.visibility='';
      if(h)send(ch.dataset.chip,+h.dataset.t);else game();
    };
    ch.onpointercancel=()=>{on=false;game()};
  });
}
function game(){
  const g=S.game;g.mesa=g.mesa||{};
  if(tapete()==='c'){clasico();pendFin();return}
  const cells=LAN.map(([l])=>'<div class="slot ns"><b class="cn" data-pick="'+l+'">'+l+'</b><b class="cn r" data-pick="'+l+'">'+l+'</b>'+(g.mesa[l]?chipHTML(l,g.mesa[l]):'<span class="plus" data-pick="'+l+'">'+lanceIcon(l,40)+'</span>')+'</div>').join('');
  app.innerHTML='<div class="table nt">'+half(1)+'<div class="mid"><div class="mesa"><button class="sm" id="b" aria-label="Ajustes">'+RAYAS+'</button>'+cells+'</div></div>'+half(0)+'</div>'+(pick?'<div class="ov gpn bet">'+betPanel(1)+betPanel(0)+'</div>':'')+(ordOpen?'<div class="ov gpn">'+ordPanel(1)+ordPanel(0)+'</div>':'');
  wire();pendFin();
  $('#b').onclick=()=>{pick=null;sel=null;game();ajustes()};
}
/* E-124 · Tapete Clásico, ajustes y asignar jugadores dentro de la partida */
const RAYAS='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
const MASP='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c0-4 3-6.2 6.5-6.2s6.500 2.2 6.500 6.2M19 6.500v6M16 9.500h6"/></svg>';
const tapete=()=>{try{return localStorage.getItem('musTapete')==='k'?'k':'c'}catch(e){return'c'}};
const hueL=s=>!!(S.game.rk&&S.game.rk.length&&!isUuid(tMio(S.game.p[s])));
const asgBtn=s=>S.game.tor||S.game.p[s]===meId()?'':'<button type="button" class="asg'+(S.game.asg&&hueL(s)?' glow':'')+'" data-as="'+s+'" aria-label="Asignar jugador">'+MASP+'</button>';
/* E-162 · hueco «con cara»: yo, cualquier asignado o un Jugador 1-4 elegido a mano (g.el); si no, persona+ */
const conCara=id=>!sinPoner(id)||((S.game&&S.game.el)||[]).includes(id);
let ELEG=[]; /* elegidos a mano de la última partida cerrada, para la revancha */
const nomA=s=>{const id=S.game.p[s],b=asgBtn(s),n=esc(fname(id));
  if(!conCara(id))return n+b;
  return n+(b?'<button type="button" class="asg av28'+(S.game.asg&&hueL(s)?' glow':'')+'" data-as="'+s+'" aria-label="Asignar jugador">'+rkAv(id,28)+'</button>':'<i class="av28">'+rkAv(id,28)+'</i>')};
function ordGana(w){const g=S.game;g.ord=[...(g.ord||[]),{w:g.p.slice(w*2,w*2+2),l:g.p.slice((1-w)*2,(1-w)*2+2)}];add(w,S.cfg.meta-g.pts[w])}

const VAL=[1,5,5,1]; /* asiento 0 abajo, 1 arriba, 2 izquierda, 3 derecha */
/* E-140 · Tapete Clásico: moneda (dibujada una vez en #mon), palos y persona+ tal cual la guía */
const MONEDA='<circle cy="1.5" r="14.5" fill="#C78A12"/><circle r="14.5" fill="#FFC93C" stroke="#C78A12" stroke-width="1"/><circle r="10.5" fill="#FFDB6E"/><g fill="none" stroke="#946500" stroke-linecap="round" stroke-linejoin="round"><circle r="9.6" stroke-width="1"/><path fill="#D69A0C" stroke="#A87400" transform="scale(.56) translate(-32 -32)" stroke-width="2.4" d="M32 30c-6-5-5-12 0-12s6 7 0 12ZM34 32c5-6 12-5 12 0s-7 6-12 0ZM32 34c6 5 5 12 0 12s-6-7 0-12ZM30 32c-5 6-12 5-12 0s7-6 12 0Z"/></g>';
const piedra='<svg class="lau" viewBox="-18 -18 36 38" aria-hidden="true"><use href="#mon"/></svg>';
const PERSONA='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2.5 20c.8-4 3.3-6 6.5-6s5.700 2 6.500 6M19 7v6M16 10h6"/></svg>';
const PALOS=['<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#F6EFDC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="21"/><path d="M32 30c-6-5-5-12 0-12s6 7 0 12ZM34 32c5-6 12-5 12 0s-7 6-12 0ZM32 34c6 5 5 12 0 12s-6-7 0-12ZM30 32c-5 6-12 5-12 0s7-6 12 0Z"/></svg>',
  '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#F6EFDC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M14 8h36c0 17-7 26-15 28v12h9v8H20v-8h9V36C21 34 14 25 14 8ZM15 16h34"/></svg>',
  '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#F6EFDC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M32 4l7 11v27H25V15ZM32 16v26M15 42h34v6H15ZM29 48v7M35 48v7"/><circle cx="32" cy="58" r="3.500"/></svg>',
  '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#F6EFDC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><g transform="rotate(-22 32 32)"><path d="M27 54L21 15C20 7 25 3 32 3s12 4 11 12l-6 39ZM26 54h12v7H26Z"/></g></svg>'];
const MONTON=[[-20,8],[2,12],[22,4],[-8,-10],[14,-13],[-29,-12],[32,-14],[3,-24]]; /* sitio de cada moneda en la alfombra: hasta 8 (×5 con 40 puntos) */
const PILA=[[207,337],[187,348],[157,353],[231,359],[209,360],[178,367],[155,374],[195,379],[217,381],[238,387],[168,392],[141,399],[251,404],[227,409],[197,397],[183,405],[158,411],[207,414],[185,426],[232,430],[144,431],[166,435],[206,436],[190,452]]; /* centros en el lienzo de 390×844; el cuadro está centrado en (195,397) */
const nPiedras=(g,s)=>VAL[s]===1?g.pts[s>>1]%5:Math.floor(g.pts[s>>1]/5);
const sinPoner=id=>{const f=S.friends.find(x=>x.id===id);return id!==meId()&&!!((f&&f.gen)||/^(?:sg|inv)[1-4]$/.test(id))};
const moneda=(x,y,u)=>'<i style="left:calc('+u+'*'+(x-18)+');top:calc('+u+'*'+(y-18)+')">'+piedra+'</i>';
function clasico(cu){ /* cu: monedas por asiento de la jugada ganadora, sin convertir ×1 en ×5 */
  const g=S.game,c=S.cfg;let r=app.querySelector('.clz');
  if(!r){
    app.innerHTML='<div class="clz"><svg width="0" height="0" style="position:absolute"><defs><g id="mon">'+MONEDA+'</g></defs></svg>'
      +[0,1,2,3].map(s=>'<div class="cm s'+s+(s>1?' rj':' az')+'" data-s="'+s+'"></div>').join('')
      +'<div class="cz"><div class="ck alto"></div><div class="cpile"><span class="cmon">'+PILA.map(([x,y])=>moneda(x-195,y-397,'1px')).join('')+'</span></div><div class="ck"></div></div><div class="cbar"><button type="button" id="cord">Órdago</button><button type="button" id="cmenu" aria-label="Ajustes">'+RAYAS+'</button></div></div>';
    r=app.querySelector('.clz');arrastre(r);
    /* --q: un punto del lienzo de la guía (390×844) en esta pantalla, ya descontadas las zonas seguras */
    const escala=()=>{const s=getComputedStyle(r),w=r.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),h=r.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom);if(w>0&&h>0)r.style.setProperty('--q',Math.min(w/374,h/747)+'px')};
    escala();new ResizeObserver(escala).observe(r);
    {const p=r.querySelector('.cpile');new ResizeObserver(()=>{const l=Math.min(p.clientWidth,p.clientHeight,150*(parseFloat(r.style.getPropertyValue('--q'))||1));p.style.setProperty('--l',l+'px');p.style.setProperty('--k',l/150)}).observe(p)}
    $('#cmenu').onclick=ajustes;
    $('#cord').onclick=()=>{const d=overlay('<h2>¿Quién ha ganado el órdago?</h2><div class="ajb">'+[0,1].map(i=>'<button type="button" class="ghost '+(i?'rj':'az')+'" data-w="'+i+'">'+pair(i)+'</button>').join('')+'<button type="button" class="cr pri" data-w="x">‹ Atrás</button></div>','aj');
      d.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{d.remove();if(b.dataset.w!=='x'&&S.game===g)ordGana(+b.dataset.w)})};
  }
  /* al asignar jugador, su avatar ocupa el sitio del botón persona+; tocarlo (o el nombre) sigue cambiándolo */
  [0,1,2,3].forEach(s=>{const m=r.querySelector('.cm.s'+s),id=g.p[s],n=Math.min(MONTON.length,cu?cu[s]:nPiedras(g,s));
    const cara=!conCara(id)&&asgBtn(s)?'<button type="button" class="cadd'+(g.asg&&hueL(s)?' glow':'')+'" data-as="'+s+'" aria-label="Asignar jugador">'+PERSONA+'</button>':'<i class="cav">'+rkAv(id,50)+'</i>';
    m.innerHTML='<div class="ci"><span class="cnm">'+cara+'<b>'+(id===meId()?'Tú':esc(fname(id)))+'</b></span><i class="cring">×'+VAL[s]+'</i>'
      +'<span class="cas">'+PALOS[s]+'</span>'+(n?'<span class="cst">'+MONTON.slice(0,n).map(([x,y])=>moneda(x,y,'var(--q)')).join('')+'</span>':'')+'</div>'});
  r.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>asignar(+b.dataset.as));
  const par=(t,v)=>'<small>'+t+' <b class="bl">'+v[0]+'</b> – <b class="rd">'+v[1]+'</b></small>';
  r.querySelectorAll('.ck').forEach(k=>k.innerHTML=(c.vacas>1&&!g.inf?par('VACAS',g.vc):'')+par('JUEGOS',g.jg)+'<strong'+(g.pts[0]>9&&g.pts[1]>9?' class="dd"':'')+'><b class="bl">'+g.pts[0]+'</b><em>–</em><b class="rd">'+g.pts[1]+'</b></strong>');
}
/* Solo arrastrar: del montón a una alfombra suma; de la alfombra al centro resta. Un toque no hace nada. Varios dedos a la vez. */
function arrastre(r){
  const D={};
  const fin=(e,ok)=>{const d=D[e.pointerId];if(!d)return;delete D[e.pointerId];if(!d.f){if(ok&&d.s!=null&&(d.n||hueL(d.s)))setTimeout(()=>asignar(d.s),30);return}d.f.remove();const g=S.game;if(!ok||!g)return;
    const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return;
    if(d.s==null){const m=el.closest('.cm');if(m)add(+m.dataset.s>>1,VAL[+m.dataset.s])}
    else if(el.closest('.cz')&&nPiedras(g,d.s)>0)add(d.s>>1,-VAL[d.s])};
  r.onpointerdown=e=>{if(e.target.closest('button'))return;const m=e.target.closest('.cm'),s=m?+m.dataset.s:null,n=!!(m&&e.target.closest('.cnm')&&asgBtn(s)); /* n: toque en avatar o nombre */
    if(m?!nPiedras(S.game,s)&&!hueL(s)&&!n:!e.target.closest('.cpile'))return;
    D[e.pointerId]={s,n,x:e.clientX,y:e.clientY};try{r.setPointerCapture(e.pointerId)}catch(x){}};
  r.onpointermove=e=>{const d=D[e.pointerId];if(!d)return;if(!d.f){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<12)return;d.f=document.createElement('i');d.f.className='cfly';d.f.innerHTML=piedra;r.appendChild(d.f)}
    d.f.style.left=e.clientX+'px';d.f.style.top=e.clientY+'px'};
  r.onpointerup=e=>fin(e,true);r.onpointercancel=e=>fin(e,false);
}

function ajustes(){
  const g=S.game,c=S.cfg;
  const d=overlay('<button type="button" class="ajx" aria-label="Cerrar">✕</button><h2>Ajustes</h2>'+segHTML('ajs',[['c','Clásico'],['k','Contador']],tapete())+'<div class="ajst"></div><div class="ajb"><button type="button" class="ghost" data-m="r">Reiniciar partida</button><button type="button" class="ghost" data-m="q">Salir al inicio</button><button type="button" class="cr pri" data-m="t">Terminar partida</button></div>','aj');
  d.querySelector('.ajx').onclick=()=>{d.remove();objetivoBajado(antes)};
  segInit(d.querySelector('.seg'),tapete(),k=>{try{localStorage.setItem('musTapete',k)}catch(e){}app.innerHTML='';game()},0);
  /* E-144: se puede bajar a lo que ya se lleva (se gana al cerrar el menú); solo se impide dejarlo en empate */
  const antes={...c},F=[['meta','Puntos',5,5,META_MAX]],de={meta:'pts',juegos:'jg',vacas:'vc'};
  if(!g.inf)F.push(['juegos','Juegos',1,1,99],['vacas','Vacas',1,1,99]);
  const pinta=()=>{const h=d.querySelector('.ajst');
    h.innerHTML=F.map(([k,l,p,lo,hi],i)=>'<div><button type="button" data-i="'+i+'" data-d="-1"'+(c[k]-p<lo||llega(g[de[k]],c[k]-p)===-2?' disabled':'')+' aria-label="Menos">−</button><span><small>'+l+'</small><b>'+c[k]+'</b></span><button type="button" data-i="'+i+'" data-d="1"'+(c[k]+p>hi?' disabled':'')+' aria-label="Más">+</button></div>').join('');
    h.querySelectorAll('button').forEach(b=>b.onclick=()=>{const [k,,p]=F[+b.dataset.i];c[k]=+c[k]+p*+b.dataset.d;save();pinta();game()})};
  pinta();
  d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const v=b.dataset.m;d.remove();
    if(v==='q'){objetivoBajado(antes);if(S.game)salirInicio();return}
    if(v==='t')endGame();
    else if(v==='r')dlg('¿Reiniciar la partida? Se borran puntos, juegos, vacas y fichas.',{cancel:1,ok:'Reiniciar'},()=>{g.pts=[0,0];g.jg=[0,0];g.vc=[0,0];g.mesa={};g.hist=[];g.pal=[0,0];g.rs=[0,0];g.pz=[0,0];g.rsf=[false,false];g.jt=[0,0];g.ord=[];delete g.fin;delete g.pre;save();game()});
    else return;
    /* si se cancela la confirmación, el menú ya está cerrado: se aplica el objetivo nuevo */
    const no=[...document.querySelectorAll('.ov #dc')].pop();if(no)no.addEventListener('click',()=>objetivoBajado(antes))});
}
async function asignar(i){
  const g=S.game;if(!g||g.tor)return;if(AUTH==='guest')return pideCuenta();const liga=!!(g.rk&&g.rk.length);
  if(liga&&!RK.raw)await cargarRankings();
  SETUP_RK=liga?g.rk.slice():[];
  const me=meId(),yo=S.friends.find(x=>x.id===me),amigos=liga?[...rkPerm()].filter(x=>x!==me).map(id=>live().find(f=>f.id===id)||{id,name:SLNOM[id]=rkNom(id)}):live().filter(f=>!f.gen&&f.id!==me),gen=liga?null:S.friends.find(f=>!f.deleted&&f.gen===i+1);
  const par=g.p[i^1];
  pickerJugador(i,g.p.slice(),{tit:'Equipo '+(i>>1?'rojo':'azul')+(isUuid(tMio(par))?' · junto a '+fname(par):''),P:progress(),yo,amigos,gen},async id=>{
    if(S.game!==g)return;const j=g.p.indexOf(id);if(j===i){g.el=[...new Set([...(g.el||[]),id])];save();game();return}
    if(liga&&j<0&&g.p[i]===me){dlg('En una partida de liga tienes que jugar tú.',{});return}
    const old=g.p,p=old.slice();if(j>=0)p[j]=p[i];p[i]=id;
    if(g.lk){const a=await pAbrirP(g,p);if(S.game!==g)return;if(pRechazo(a)){pAviso(a);return}} /* si esa persona ya está en otra partida, el hueco se queda como estaba */
    const m=x=>old.indexOf(x)<0?x:p[old.indexOf(x)];
    g.ord=(g.ord||[]).map(o=>({w:o.w.map(m),l:o.l.map(m)}));
    g.tn=['',''];
    g.p=p;g.ini=Date.now();g.el=[...new Set([...(g.el||[]),id])].filter(x=>p.includes(x));
    if(g.fin!=null&&completa(g)){finish(g.fin,0);return}save();game()});
}


/* ===== E-125 · Empezar, continuar y soltar partidas (sin pantalla de configurar: directo al tapete) ===== */
const completa=g=>g.p.every(x=>isUuid(tMio(x)));
function anularPartida(){const g=S.game;if(!g)return;if(g.lk)rpcSala('partida_cerrar',{p_j:g.lk});S.game=null;save()}
/* o: p (asientos; por defecto yo + Jugador 2-4), am (rápida), rk (ligas), tor (cruce), nm (nombres), cfg (puntos/juegos/vacas) */
async function nuevaPartida(o){
  if(S.game){tAviso('Ya tienes una partida a medias. Acábala primero.');return false}
  const gen=n=>(S.friends.find(f=>!f.deleted&&f.gen===n)||{}).id;
  const g={id:uid(),ini:Date.now(),p:o.p||[meId(),gen(2),gen(3),gen(4)],pts:[0,0],jg:[0,0],vc:[0,0],jt:[0,0],hist:[],pal:[0,0],rs:[0,0],pz:[0,0],rsf:[false,false],tn:['',''],am:o.am?1:0,rk:o.rk||[],inf:0};
  g.lk=g.id;g.el=o.el||[];if(o.tor){g.tor=o.tor;g.nm=o.nm}
  const a=await pAbrirP(g,g.p);
  if(pRechazo(a)){pAviso(a);return false}
  if(S.game)return false;
  if(o.cfg)S.cfg=o.cfg;
  S.game=g;save();go('game');return true
}
const partidaRapida=()=>nuevaPartida({am:1});
/* liga: yo y, si la liga (o la unión de las elegidas) tiene justo 4, los otros tres sentados solos; con más, huecos a asignar dentro */
function partidaLiga(ids){
  const me=meId(),otros=[...rkPerm(ids)].filter(x=>x!==me);otros.forEach(x=>{if(!S.friends.some(f=>f.id===x))SLNOM[x]=rkNom(x)});
  const gen=n=>(S.friends.find(f=>!f.deleted&&f.gen===n)||{}).id,p=[me,gen(2),gen(3),gen(4)];
  if(rkPerm(ids).size===4)otros.forEach((x,k)=>{p[k+1]=x});
  return nuevaPartida({p,rk:ids.slice()})
}
/* Continuar: antes de seguir se vuelve a comprobar que nadie del cruce o de la partida está ya en otra */
async function continuarPartida(){
  const g=S.game;if(!g)return;
  if(!g.lk||AUTH!=='user'){go('game');return}
  const a=await pAbrirP(g,g.p);if(S.game!==g)return;
  if(!pRechazo(a)){go('game');return}
  const d=overlay('<h2>'+esc(pTexto(a))+'</h2><div class="ajb"><button type="button" class="ghost" data-c="x">Cerrar</button><button type="button" class="cr pri" data-c="a">Anular partida</button></div>','aj');
  d.querySelector('[data-c="x"]').onclick=()=>d.remove();
  d.querySelector('[data-c="a"]').onclick=()=>{d.remove();anularPartida();go('home')}
}
/* Salir al inicio guarda la partida; en liga sin los 4 asignados, antes se avisa */
function salirInicio(){const g=S.game;if(g&&g.rk&&g.rk.length&&!completa(g)){avisoFaltan();return}go('home')}
function pendFin(){if(S.game&&S.game.fin!=null&&!S.game.asg)setTimeout(avisoFaltan,0)}
function avisoFaltan(){
  const g=S.game;if(!g||document.querySelector('.ov.falt'))return;
  const d=overlay('<h2>Si no se asignan los 4, la partida no cuenta</h2><div class="ajb"><button type="button" class="cr pri" data-f="a">Asignar</button><button type="button" class="ghost" data-f="s">Seguir contando</button><button type="button" class="ghost" data-f="x">Salir sin contar</button></div>','aj falt');
  d.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const v=b.dataset.f;d.remove();if(S.game!==g)return;
    if(v==='a'){g.asg=1;save();game()}
   
    else if(v==='x'){anularPartida();go('home')}
    else if(g.fin!=null&&g.pre){S.game=JSON.parse(g.pre);if(S.game.cfgAntes){Object.assign(S.cfg,S.game.cfgAntes);delete S.game.cfgAntes}save();game()} /* deshace el último punto: el final queda sin hacer */
    else{delete g.fin;save();game()}})
}

let CIERRE=null;
/* Cierra la partida: i = pareja ganadora; inc = terminada antes de tiempo (no cuenta como victoria/derrota/racha/amarracos; sí órdagos y medallas especiales) */
function finish(i,inc,pre){
  const g=S.game,c=S.cfg;
  ELEG=g.el||[];
  /* liga sin los 4 asignados: no se cierra; se avisa (asignar / seguir contando / salir sin contar) */
  if(!inc&&g.rk&&g.rk.length&&!completa(g)){g.fin=i;if(pre)g.pre=pre;save();game();return}
  if(g.lk&&!g.okk){pAbrirP(g,g.p).then(a=>{if(S.game!==g)return;
    if(pRechazo(a)){anularPartida();go('home');if(a.motivo==='contando')tAviso('Otra persona ha empezado esta partida en su móvil: la tuya no cuenta.');else pAviso(a,'la tuya no cuenta');return}
    CIERRE=rpcSala('partida_cerrar',{p_j:g.lk});g.okk=1;finish(i,inc)});return}
  const rec={id:g.id||uid(),ini:g.ini||0,t:[[g.p[0],g.p[1]],[g.p[2],g.p[3]]],w:i,cfg:c,fecha:Date.now(),o:g.ord||[],pl:g.pal||[0,0],rs:g.rs||[0,0],pz:g.pz||[0,0],jt:g.jt,vc:[...g.vc],am:g.am?1:0,tn:g.tn||['',''],inv:0,rk:g.rk||[]};
  if(g.inf){rec.inf=1;rec.jg=[...g.jg]}
  if(inc)rec.inc=1;
  if(g.tor){const t=tL().find(t=>t.id===g.tor.t),m=rkMarcRec(rec);S.game=null;save();go('home');victory(rec,i,g.fp||g.pts,true);if(!inc&&t&&m)tPon(t,g.tor.mid,i?[m.g[1],m.g[0],m.u]:[...m.g,m.u],g.tor.q);return}
  ensureClaims(progress());if(cuatroCuentas(rec)){S.hist.push(rec);subirPartida(rec).then(ok=>{if(ok)save()});rkPend(rec)}subirResumen();
  S.game=null;save();go('home');victory(rec,i,g.fp||g.pts);
}
/* Terminar partida a mano: se anula (sin resultado, sin ELO, sin ganador) y se libera a los jugadores */
function endGame(){
  dlg('¿Terminar la partida? Se anula y no cuenta.',{cancel:1,ok:'Terminar',cr:1},()=>{anularPartida();go('home')});
}
function add(i,n,rec,antes){
  const g=S.game,c=S.cfg;
  if(g.fin!=null){avisoFaltan();return}
  const pre=antes||(g.rk&&g.rk.length&&!completa(g)?JSON.stringify(g):null);
  g.hist.push(snap(g));
  let ev=null;if(rec){g.mesa={...g.mesa};delete g.mesa[rec]}
  g.pts=[...g.pts];g.pts[i]=Math.max(0,g.pts[i]+n);
  if(c.meta>=30){g.rsf=[...(g.rsf||[false,false])];[0,1].forEach(k=>{if(g.pts[k]<=5&&g.pts[1-k]>=c.meta-5)g.rsf[k]=true})}
  if(g.pts[i]>=c.meta){
    if(g.rsf&&g.rsf[i]){g.rs=[...(g.rs||[0,0])];g.rs[i]++}g.rsf=[false,false];
    if(g.pts[1-i]===0){g.pal=[...(g.pal||[0,0])];g.pal[i]++}
    if(g.jt){g.jt=[...g.jt];g.jt[i]++}
    g.fp=g.pts.map(x=>Math.min(x,c.meta));const cu=[0,1,2,3].map(s=>{const k=s>>1,x=k===i?Math.max(0,n):0,p=g.pts[k]-x;return VAL[s]===1?p%5+x%5:Math.floor(p/5)+Math.floor(x/5)});
    const vuelve=recoger(g.fp,cu);
    g.jg=[...g.jg];g.jg[i]++;g.pts=[0,0];g.mesa={};ev='j';
    if(!g.inf&&g.jg[i]>=c.juegos){sumaVaca(i);ev='v'}
    cierra(i,ev,pre);vuelve();return
  }
  save();game();
}
function sumaVaca(i){const g=S.game,c=S.cfg;
  if(g.jg[1-i]===0&&c.juegos>=3){g.pz=[...(g.pz||[0,0])];g.pz[i]++}g.vc=[...g.vc];g.vc[i]++;g.jg=[0,0]}
function cierra(i,ev,pre){const g=S.game,c=S.cfg;
  haptico(ev);
  if(!g.inf&&g.vc[i]>=c.vacas){finish(i,0,pre);return}
  save();game();
}
/* E-144 · quién ha llegado a v: -1 nadie, -2 empate, 0/1 la pareja que va por delante */
const llega=(a,v)=>Math.max(...a)<v?-1:a[0]===a[1]?-2:+(a[1]>a[0]);
/* Tras cerrar Ajustes: si se ha bajado el objetivo a lo que ya se lleva, se gana (vacas, luego juegos, luego puntos) */
function objetivoBajado(antes){
  const g=S.game,c=S.cfg;
  if(!g||g.fin!=null||!(c.meta<antes.meta||c.juegos<antes.juegos||c.vacas<antes.vacas))return false;
  /* en liga sin los 4: «Seguir contando» deja también el objetivo como estaba */
  const pre=g.rk&&g.rk.length&&!completa(g)?JSON.stringify({...g,cfgAntes:antes}):null;
  if(!g.inf){
    let i=llega(g.vc,c.vacas);if(i>=0){finish(i,0,pre);return true}
    i=llega(g.jg,c.juegos);if(i>=0){g.hist.push(snap(g));const vuelve=recoger(g.pts);sumaVaca(i);g.pts=[0,0];g.mesa={};cierra(i,'v',pre);vuelve();return true}
  }
  const i=llega(g.pts,c.meta);if(i>=0){add(i,0,null,pre);return true}
  return false;
}

/* Ajusta el contenido a la altura disponible: si no cabe, lo reduce (nunca se corta) */
function fitBox(root,boxSel,fitSel,center){
  root.querySelectorAll(boxSel).forEach(box=>{
    const f=box.querySelector(fitSel);if(!f)return;
    f.style.transform='';f.style.marginTop='';f.style.marginBottom='';
    const cs=getComputedStyle(box),av=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),need=f.offsetHeight;
    if(av>0&&need>av){const k=Math.max(.5,av/need);f.style.transform='scale('+k+')';
      if(center)f.style.marginTop=((av-need*k)/2)+'px';
      f.style.marginBottom=(-(need*(1-k)))+'px'}
  });
}
/* E-166 · pantalla final: corona y «¡GANADORES!», solo la pareja ganadora, color de su equipo */
const IC_REV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
IC_CASA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V20h-5.5v-6h-5v6H4z"/></svg>';
function victory(rec,i,fp,tor){
  const d=document.createElement('div');d.className='ov fin';
  const c=rec.cfg||{},[t,v]=+c.vacas>1?['VACAS',rec.vc]:+c.juegos>1?['JUEGOS',rec.jt]:['PUNTOS',fp];
  d.innerHTML='<h2 class="fin-tit"><svg viewBox="0 0 56 44" fill="currentColor" aria-hidden="true"><path d="M5 32L3 9l14 10L28 3l11 16 14-10-2 23z"/><rect x="5" y="36" width="46" height="7" rx="2"/></svg>¡GANADORES!</h2>'
    +'<div class="fin-car'+(i?' rj':' az')+'">'+rec.t[i].map(id=>'<div class="fin-j"><i class="fin-av">'+rkAv(id,128)+'</i><b>'+esc(fname(id))+'</b></div>').join('')+'</div>'
    +'<div class="fin-mar"><small>'+t+'</small><p><b class="az">'+v[0]+'</b><i></i><b class="rj">'+v[1]+'</b></p></div>'
    +'<div class="fin-bts">'+(tor?'':'<button type="button" class="fin-rev">'+IC_REV+'Revancha</button>')+'<button type="button" class="fin-ini">'+IC_CASA+'Inicio</button></div>';
  document.body.appendChild(d);
  d.querySelector('.fin-ini').onclick=()=>bootTo(()=>{d.remove();go('home')});
  const rv=d.querySelector('.fin-rev');
  if(rv)rv.onclick=async()=>{rv.disabled=true;
    await CIERRE; /* el servidor debe liberar la partida anterior antes de abrir la nueva */
    SETUP_RK=(rec.rk||[]).slice();
    const ok=await nuevaPartida({p:[...rec.t[0],...rec.t[1]],am:rec.am,rk:SETUP_RK.slice(),cfg:{...c},el:ELEG.slice()});
    if(ok){S.game.tn=[...rec.tn];save();d.remove()}else rv.disabled=false};
}
/* E-148 · al ganar un juego, las monedas de las alfombras vuelven al montón (sin carteles) */
function recoger(pts,cu){
  const r=app.querySelector('.clz');if(!r||matchMedia('(prefers-reduced-motion:reduce)').matches)return()=>{};
  const g=S.game,antes=g.pts;g.pts=pts;clasico(cu);g.pts=antes;
  const de=[...r.querySelectorAll('.cst i')].map(e=>e.getBoundingClientRect());
  return()=>{if(!r.isConnected||!S.game)return;const m=r.querySelector('.cpile').getBoundingClientRect();
    de.forEach((b,k)=>{const f=document.createElement('i');f.className='cfly cvuelve';f.innerHTML=piedra;
      f.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px;margin:0';r.appendChild(f);
      const x=m.left+m.width/2-b.left-b.width/2+(k*37%50-25),y=m.top+m.height/2-b.top-b.height/2+(k*53%40-20);
      f.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px)'}],{duration:550,delay:300,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'}).onfinish=()=>f.remove()})};
}

/* Pantalla de carga al volver al inicio: aparece con fundido, cambia a inicio por debajo y se retira */
function bootTo(fn){
  const de=document.documentElement;
  if(document.getElementById('boot')){fn();return}
  const b=document.createElement('div');b.id='boot';b.className='off';b.setAttribute('aria-hidden','true');
  de.classList.add('bt');document.body.appendChild(b);
  const t0=Date.now();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    b.classList.remove('off');
    setTimeout(()=>{
      try{fn()}catch(e){console.error(e)}
      setTimeout(()=>requestAnimationFrame(()=>{
        b.classList.add('off');de.classList.remove('bt');
        setTimeout(()=>{if(b.parentNode)b.parentNode.removeChild(b)},450);
      }),Math.max(0,1000-(Date.now()-t0)));
    },380);
  }));
}


/* Pie de Mi perfil: versión de la app y estado de la sincronización */
function pieVersion(host){
  host=host||document.getElementById('app');if(!host||document.getElementById('vpie'))return;
  const d=document.createElement('div');d.id='vpie';d.style.cssText='margin:6px 16px 2px;text-align:center;font-size:13px;color:#3d5a4a;line-height:1.5';
  const n=S.hist.length,p=S.hist.filter(h=>!h._cl).length;
  d.innerHTML='Versión '+VERSION+(AUTH==='user'?' · partidas: '+n+' ('+p+' sin subir)':'')+(AUTH==='user'?'<br><button type="button" id="vsy" style="display:none;margin-top:8px;padding:8px 16px;font-size:13px;border-radius:10px;border:1px solid #c9a24e;background:none;color:#e9dcb3">Sincronizar ahora</button>':'');
  host.appendChild(d);
  let tq=0,t0=0;d.addEventListener('click',e=>{if(e.target.closest('#vsy'))return;const t=Date.now();if(t-t0>3000)tq=0;t0=t;if(++tq>=5){const bb=d.querySelector('#vsy');if(bb)bb.style.display='';tq=0}});
  const b=d.querySelector('#vsy');if(b)b.onclick=async()=>{b.disabled=true;b.textContent='Sincronizando…';S.hist.forEach(h=>{delete h._err});
    await sincAmistades();await sincPartidas();await sincReclamos();b.disabled=false;
    const n2=S.hist.length,p2=S.hist.filter(h=>!h._cl).length;
    dlg('Versión '+VERSION+'. Partidas en este móvil: '+n2+'. Sin subir: '+p2+'.'+(DBG.sub?' Error al subir: '+DBG.sub+'.':'')+(DBG.baj?' Error al bajar: '+DBG.baj+'.':'')+(DBG.rcl?' Error en medallas: '+DBG.rcl+'.':'')+(!DBG.sub&&!DBG.baj&&!DBG.rcl?' Todo sincronizado.':''),{},()=>{save();draw()})}}

