function half(i){
  const g=S.game,soon=S.cfg.meta-g.pts[i]<=5;
  const lado=k=>'<div class="k'+k+'"><span>'+pair(k).replace(' y ','<br>y ')+'</span><strong>'+g.pts[k]+'</strong><small>J '+g.jg[k]+(g.inf?'':' · V '+g.vc[k])+'</small></div>';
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
let menu=false;
const NGL={G:'♛',C:'A',P:'♠',J:'J'};
const chipHTML=(l,n)=>'<div class="chip" data-chip="'+l+'"><b style="color:#1d4f7a">'+ul(n)+'</b><b class="rot" style="color:#b3392f">'+ul(n)+'</b>'+lanceIcon(l,20)+(sel===l?'<button class="del" data-del="'+l+'" aria-label="Quitar puntos">✕</button>':'')+'</div>';
let ordOpen=false;
function ordPanel(rot){
  return '<div class="mp'+(rot?' rot':'')+'"><b>¿Quién ha ganado el órdago?</b><div class="opts g1 odo">'+[0,1].map(i=>'<button data-od="'+i+'">'+pair(i)+'</button>').join('')+'<button class="ghost odb" data-od="x">‹ Atrás</button></div></div>';
}
function menuPanel(rot){
  return '<div class="mp'+(rot?' rot':'')+'"><b>Partida</b><div class="opts g1"><button data-menu="r">Reiniciar partida</button><button data-menu="t">Terminar partida</button><button data-menu="q">Salir al inicio</button><button class="ghost" data-menu="x">Seguir jugando</button></div></div>';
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
  app.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{const v=b.dataset.od,g=S.game;ordOpen=false;
    if(v==='x'){game();return}
    const w=+v;g.ord=[...(g.ord||[]),{w:g.p.slice(w*2,w*2+2),l:g.p.slice((1-w)*2,(1-w)*2+2)}];add(w,S.cfg.meta-g.pts[w])});
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{sel=null;setChip(b.dataset.del,0)});
  app.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>{const v=b.dataset.menu,g=S.game;
    if(v==='x'){menu=false;game()}
    else if(v==='t'){menu=false;game();endGame()}
    else if(v==='q'){menu=false;go('home')}
    else dlg('¿Reiniciar la partida? Se borran puntos, juegos, vacas y fichas.',{cancel:1,ok:'Reiniciar'},()=>{g.pts=[0,0];g.jg=[0,0];g.vc=[0,0];g.mesa={};g.hist=[];g.pal=[0,0];g.rs=[0,0];g.pz=[0,0];g.rsf=[false,false];g.jt=[0,0];g.ord=[];menu=false;save();game()})});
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
  if(S.game&&S.game.sala){game_sala();return}
  const g=S.game;g.mesa=g.mesa||{};
  const cells=LAN.map(([l])=>'<div class="slot ns"><b class="cn" data-pick="'+l+'">'+l+'</b><b class="cn r" data-pick="'+l+'">'+l+'</b>'+(g.mesa[l]?chipHTML(l,g.mesa[l]):'<span class="plus" data-pick="'+l+'">'+lanceIcon(l,40)+'</span>')+'</div>').join('');
  app.innerHTML='<div class="table nt">'+half(1)+'<div class="mid"><div class="mesa"><button class="sm" id="b" aria-label="Menú de la partida">'+EXIT+'</button>'+cells+'</div></div>'+half(0)+'</div>'+(pick?'<div class="ov gpn bet">'+betPanel(1)+betPanel(0)+'</div>':'')+(menu?'<div class="ov gpn">'+menuPanel(1)+menuPanel(0)+'</div>':'')+(ordOpen?'<div class="ov gpn">'+ordPanel(1)+ordPanel(0)+'</div>':'');
  wire();
  $('#b').onclick=()=>{menu=true;pick=null;sel=null;game()};
}
/* Cierra la partida: i = pareja ganadora; inc = terminada antes de tiempo (no cuenta como victoria/derrota/racha/amarracos; sí órdagos y medallas especiales) */
function finish(i,inc){
  const g=S.game,c=S.cfg;
  if(g.lk&&!g.okk){if(inc)rpcSala('partida_cerrar',{p_j:g.lk});else{rpcSala('partida_cerrar',{p_j:g.lk}).then(r=>{if(r.ok||r.motivo==='red'){g.okk=1;finish(i,inc)}else{S.game=null;save();go('home');tAviso('Otra persona ha empezado esta partida en su móvil: la tuya no cuenta.')}});return}}
  const rec={id:g.id||uid(),t:[[g.p[0],g.p[1]],[g.p[2],g.p[3]]],w:i,cfg:c,fecha:Date.now(),o:g.ord||[],pl:g.pal||[0,0],rs:g.rs||[0,0],pz:g.pz||[0,0],jt:g.jt,vc:[...g.vc],am:g.am?1:0,tn:g.tn||['',''],inv:0,rk:g.rk||[]};
  if(g.inf){rec.inf=1;rec.jg=[...g.jg]}
  if(inc)rec.inc=1;
  if(g.tor){const t=tL().find(t=>t.id===g.tor.t),m=rkMarcRec(rec),A=progress();S.game=null;save();go('home');victory(rec,i,A,A);if(!inc&&t&&m)tPon(t,g.tor.mid,i?[m.g[1],m.g[0]]:[...m.g],g.tor.q);return}
  const A=progress();ensureClaims(A);if(cuatroCuentas(rec)){S.hist.push(rec);subirPartida(rec).then(ok=>{if(ok)save()});rkPend(rec)}const B=progress();subirResumen();
  S.game=null;save();go('home');victory(rec,i,A,B);
}
/* Terminar partida: gana quien va por delante (vacas, luego juegos, luego puntos) */
function endGame(){
  const g=S.game,a=[g.vc[0],g.jg[0],g.pts[0]],b=[g.vc[1],g.jg[1],g.pts[1]];
  let w=-1;for(let k=0;k<3;k++){if(a[k]!==b[k]){w=a[k]>b[k]?0:1;break}}
  if(w<0){dlg('Van empatados: todavía no hay ganador. Sigue jugando hasta que una pareja se adelante.',{cr:1});return}
  const inc=!g.inf;
  dlg('¿Terminar partida?',{cancel:1,ok:'Terminar',cr:1},()=>finish(w,inc));
}
function add(i,n,rec){
  const g=S.game,c=S.cfg;
  g.hist.push(snap(g));
  let ev=null;if(rec){g.mesa={...g.mesa};delete g.mesa[rec]}
  g.pts=[...g.pts];g.pts[i]=Math.max(0,g.pts[i]+n);
  if(c.meta>=30){g.rsf=[...(g.rsf||[false,false])];[0,1].forEach(k=>{if(g.pts[k]<=5&&g.pts[1-k]>=c.meta-5)g.rsf[k]=true})}
  if(g.pts[i]>=c.meta){
    if(g.rsf&&g.rsf[i]){g.rs=[...(g.rs||[0,0])];g.rs[i]++}g.rsf=[false,false];
    if(g.pts[1-i]===0){g.pal=[...(g.pal||[0,0])];g.pal[i]++}
    if(g.jt){g.jt=[...g.jt];g.jt[i]++}
    g.jg=[...g.jg];g.jg[i]++;g.pts=[0,0];g.mesa={};ev='j';
    if(!g.inf&&g.jg[i]>=c.juegos){if(g.jg[1-i]===0&&c.juegos>=3){g.pz=[...(g.pz||[0,0])];g.pz[i]++}g.vc=[...g.vc];g.vc[i]++;g.jg=[0,0];ev='v'}
    haptico(ev);
    if(g.inf||g.vc[i]<c.vacas)fx(ev,i);
    if(!g.inf&&g.vc[i]>=c.vacas){finish(i,0);return}
  }
  save();game();
}

function rain(box,n,loop,up){
  for(let k=0;k<n;k++){const s=document.createElement('span');s.className='drop'+(up?' up':'');
    s.style.cssText='left:'+(Math.random()*92)+'%;animation-duration:'+(2+Math.random()*1.8)+'s;animation-delay:'+(Math.random()*(loop?3:1.2))+'s;animation-iteration-count:'+(loop?'infinite':'1')+';--r:'+(k%4<2?Math.round(Math.random()*50-25):Math.round(Math.random()*720-360))+'deg';
    const z=24+Math.round(Math.random()*14);s.innerHTML='<span class="coin" style="width:'+z+'px;height:'+z+'px">'+suit(['o','c','e','b'][k%4],Math.round(z*.68))+'</span>';box.appendChild(s)}
}
function fx(k,i){
  const v=k==='v',d=document.createElement('div');d.className='fx';
  d.innerHTML='<div class="flash" style="'+(v?'top:0;height:100%':(i?'top:0':'bottom:0'))+'"></div><div class="ficha '+(v?'vaca ':'juego ')+'f'+i+'"><span class="fs a">'+suit(v?'o':'e',16)+'</span><b>'+(v?'V':'J')+'</b><em>'+(v?'Vaca':'Juego')+'</em><span class="fs z">'+suit(v?'o':'e',16)+'</span></div>';
  if(v)rain(d,26,false);
  document.body.appendChild(d);setTimeout(()=>d.remove(),v?3600:1600);
}
const VS_LOGO='escudos'; /* 'escudos' o 'esfera' */
const VS_IMG={escudos:'img/vs-escudos.webp',esfera:'img/vs-esfera.webp'};
function vsIntro(){
  const g=S.game,H=S.hist,PG=progress(),rec=pred=>{let j=0,w=0;H.forEach(h=>[0,1].forEach(i=>{if(pred(h.t[i])){j++;if(h.w===i)w++}}));return[w,j]};
  const vw=n=>n+(n===1?' victoria':' victorias'),pt=n=>n+(n===1?' partida':' partidas');
  const d=document.createElement('div');d.className='ov vsi';
  const cn=typeof SL!=='undefined'&&!!SL&&miEq()!=null,bot=cn?miEq():0;
  const player=id=>{const f=S.friends.find(x=>x.id===id)||PUB[id]||{},p=PG[id]||blank(),u=id===meId()?S.uid:id;
    return '<div class="nv-p">'+avatarHTML(f,p,(g.tn||[])[g.p.indexOf(id)>>1]?76:92)+'<b>'+esc(fname(id))+'</b>'+(isUuid(u)?'<span>'+rkElo(u)+'</span>':'')+'</div>'};
  const grp=(i,pos)=>'<div class="nv-c k'+i+' '+pos+(pos==='t'&&!cn?' rot':'')+((g.tn||[])[i]?'"><h3>'+esc(tname(i))+'</h3><div>':' sinnom"><div>')+player(g.p[i*2])+player(g.p[i*2+1])+'</div></div>';
  d.className='ov nvs';d.innerHTML=grp(1-bot,'t')+'<i class="nv-vs">VS</i>'+grp(bot,'b');
  document.body.appendChild(d);
  d.onclick=()=>{if(d.dataset.x)return;d.dataset.x=1;d.style.opacity=0;setTimeout(()=>d.remove(),400)};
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
function victory(rec,i,A,B){
  const d=document.createElement('div');d.className='ov vic';
  const nMed=id=>{const a=A[id]||blank(),b=B[id];if(!b)return 0;return FAM.filter(m=>lvl(b,m.id)>lvl(a,m.id)).length+SEC.filter(m=>b.sec[m.id]&&!a.sec[m.id]).length};
  const tile=id=>{const f=S.friends.find(x=>x.id===id)||{},a=A[id]||blank(),b=B[id]||blank(),dl=b.tr-a.tr,nm=(rec.inv||sinCuenta(id))?0:nMed(id);
    return '<div class="vk"><div class="vk-av">'+avatarHTML(f,b,64)+'</div><div class="vk-nm">'+esc(fname(id))+'</div>'
    +((rec.am||rec.inv||rec.inc)?'':'<div class="vk-d '+(dl>0?'up':dl<0?'dn':'')+'"><b>'+(dl>0?'+'+dl:dl<0?'−'+Math.abs(dl):'0')+'</b>'+trIcon(20)+'</div>')
    +(nm?'<div class="vk-md">'+(nm>1?nm+' medallas':'Medalla')+'</div>':'')+'</div>'};
  const pn=r=>{const ids=rec.t[r],won=r===i;
    return '<div class="mp vp'+(won?'':' def')+(r?' rot tjr':' taz')+'"><div class="vc-fit"><small>'+(won?lanceIcon('G',20)+'¡Victoria!':'Derrota')+'</small><div class="vg">'+ids.map(tile).join('')+'</div>'+'</div></div>'};
  d.innerHTML=pn(1)+'<div class="row vrow"><button id="vx" type="button">Volver a inicio</button></div>'+pn(0);
  document.body.appendChild(d);rain(d,34,true,i===1);
  const fit=()=>fitBox(d,'.mp.vp','.vc-fit',false);fit();window.addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  d.querySelector('#vx').onclick=()=>{window.removeEventListener('resize',fit);bootTo(()=>{d.remove();go('home')})};
}

/* Pantalla de carga al volver al inicio: aparece con fundido, cambia a inicio por debajo y se retira */
function bootTo(fn){
  const de=document.documentElement;
  if(document.getElementById('boot')){fn();return}
  const b=document.createElement('div');b.id='boot';b.className='off';b.setAttribute('aria-hidden','true');
  b.innerHTML='<div class="bs"><svg viewBox="0 0 48 48"><use href="#su-o"/></svg><svg viewBox="0 0 48 48"><use href="#su-c"/></svg><svg viewBox="0 0 48 48"><use href="#su-e"/></svg><svg viewBox="0 0 48 48"><use href="#su-b"/></svg></div>';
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
function pieVersion(){
  const host=document.getElementById('app');if(!host||document.getElementById('vpie'))return;
  const d=document.createElement('div');d.id='vpie';d.style.cssText='margin:18px 16px 28px;text-align:center;font-size:12.5px;color:#a9b8a8;line-height:1.5';
  const n=S.hist.length,p=S.hist.filter(h=>!h._cl).length;
  d.innerHTML='Versión '+VERSION+(AUTH==='user'?' · partidas: '+n+' ('+p+' sin subir)':'')+(AUTH==='user'?'<br><button type="button" id="vsy" style="display:none;margin-top:8px;padding:8px 16px;font-size:13px;border-radius:10px;border:1px solid #c9a24e;background:none;color:#e9dcb3">Sincronizar ahora</button>':'');
  host.appendChild(d);
  let tq=0,t0=0;d.addEventListener('click',e=>{if(e.target.closest('#vsy'))return;const t=Date.now();if(t-t0>3000)tq=0;t0=t;if(++tq>=5){const bb=d.querySelector('#vsy');if(bb)bb.style.display='';tq=0}});
  const b=d.querySelector('#vsy');if(b)b.onclick=async()=>{b.disabled=true;b.textContent='Sincronizando…';S.hist.forEach(h=>{delete h._err});
    await sincAmistades();await sincPartidas();await sincReclamos();b.disabled=false;
    const n2=S.hist.length,p2=S.hist.filter(h=>!h._cl).length;
    dlg('Versión '+VERSION+'. Partidas en este móvil: '+n2+'. Sin subir: '+p2+'.'+(DBG.sub?' Error al subir: '+DBG.sub+'.':'')+(DBG.baj?' Error al bajar: '+DBG.baj+'.':'')+(DBG.rcl?' Error en medallas: '+DBG.rcl+'.':'')+(!DBG.sub&&!DBG.baj&&!DBG.rcl?' Todo sincronizado.':''),{},()=>{save();draw()})}}
{const p0=profile;profile=function(){p0();pieVersion()}}
