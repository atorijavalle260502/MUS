/* E-73 · Torneos (eliminación directa). Se guardan en S.tor, en este móvil */
let TID=null,TTAB='p',TRD={},TF=null;
const tL=()=>S.tor||(S.tor=[]),tG=()=>tL().find(t=>t.id===TID)||PTOR.find(t=>t.id===TID);
/* E-105 · en torneos ajenos solo actúa quien ha aceptado la invitación; tVal: meter ese resultado valida el anterior */
const tOk=t=>!t.ro||!!(S.trs&&S.trs[t.id]===true);
const tVal=(t,x)=>!x.r&&x.s.some(s=>{if(!s||typeof s!=='object')return false;const z=tAll(t).find(y=>y.i===(s.w||s.l));return !!(z&&z.r&&!tLock(t,z))});
const tAll=t=>[...t.m,...t.c].flat(),tPl=t=>tAll(t).some(x=>x.r),tDone=t=>tAll(t).every(x=>x.r);
const tMix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function tBuild(n,el){
  let P=1;while(P<n)P*=2;let o=[0];while(o.length<P/2){const L=o.length;o=o.flatMap(x=>[x,x+L])}
  const byes=new Set(o.slice(0,P-n)),seq=tMix([...Array(n).keys()]),m=[],c=[];let car=[],r1=[];
  for(let k=0;k<P/2;k++){if(byes.has(k))car.push(seq.pop());else{const x={i:'m0_'+k,s:[seq.pop(),seq.pop()]};r1.push(x);car.push({w:x.i})}}
  m.push(r1);
  while(car.length>1){const r=[];for(let i=0;i<car.length;i+=2)r.push({i:'m'+m.length+'_'+i/2,s:[car[i],car[i+1]]});m.push(r);car=r.map(x=>({w:x.i}))}
  let ct=null;
  if(el){let pool=[];const R=m.length;
    for(let k=0;k<R-1||pool.length>1;k++){
      if(k<R-1){const nw=m[k].map(x=>({l:x.i}));if(k)nw.reverse();const z=[];for(let i=0;i<Math.max(pool.length,nw.length);i++){if(pool[i])z.push(pool[i]);if(nw[i])z.push(nw[i])}pool=z}
      const r=[],next=[];if(pool.length%2)next.push(pool.pop());
      for(let i=0;i<pool.length;i+=2){const x={i:'c'+c.length+'_'+i/2,s:[pool[i],pool[i+1]]};r.push(x);next.push({w:x.i})}
      if(r.length)c.push(r);pool=next}
    ct=pool[0]??null}
  return{m,c,ct}
}
function tRes(t,s){if(typeof s==='number')return s;const x=tAll(t).find(y=>y.i===(s.w||s.l));if(!x||!x.r)return null;const w=x.r[0]>x.r[1]?0:1;return tRes(t,x.s[s.w?w:1-w])}
function tClean(t){tAll(t).forEach(x=>{if(x.r&&x.s.some((s,i)=>tRes(t,s)!==x.q[i]))delete x.r})}
const tRName=(t,k)=>{const n=1<<(t.m.length-1-k);return({1:'Final',2:'Semifinales',4:'Cuartos de final',8:'Octavos de final',16:'Dieciseisavos de final',32:'Treintaidosavos de final'})[n]||'Ronda '+(k+1)};
const tCName=(t,k)=>k===t.c.length-1?'Final de eliminados':'Ronda '+(k+1);
const tP=(t,id)=>t.pl.find(p=>p.id===id)||{id,n:'?'};
const tNm=p=>p.g||!S.friends.some(f=>f.id===p.id)?p.n:fname(p.id);
const tAv=(p,s)=>p.g?avFrame(0,ICO_PER,s,'sc'):rkAv(p.id,s);
const tDuo=(t,i,s)=>'<span class="tduo">'+t.pr[i].map(id=>tAv(tP(t,id),s)).join('')+'</span>';
const tPN=(t,i)=>t.pr[i].map(id=>esc(tNm(tP(t,id)))).join(' y ');
/* Clasificación: puesto fijado por la ronda en la que cae cada pareja */
function tRank(t){
  const R=t.pr.map((_,i)=>({i,a:0,b:0,s:'Sigue en el cuadro'}));
  const set=(i,a,b,s)=>{if(i!=null)Object.assign(R[i],{a,b,s})};
  const lose=x=>tRes(t,{l:x.i}),after=(l,k)=>l.slice(k+1).reduce((n,r)=>n+r.length,0);
  t.m.forEach((r,k)=>r.forEach(x=>{if(!x.r)return;const fin=k===t.m.length-1;
    if(fin){set(tRes(t,{w:x.i}),1,1,'Campeones');set(lose(x),2,2,'Finalistas')}
    else if(t.el)set(lose(x),0,0,'En el torneo de eliminados');
    else{const a=2+after(t.m,k);set(lose(x),a,a+r.length-1,'Cayeron en '+tRName(t,k).toLowerCase())}}));
  t.c.forEach((r,k)=>r.forEach(x=>{if(!x.r)return;const a=4+after(t.c,k);set(lose(x),a,a+r.length-1,'Eliminados · '+tCName(t,k).toLowerCase())}));
  if(t.el&&t.ct!=null){const w=tRes(t,t.ct);if(w!=null&&(tDone(t)||t.c.length&&t.c.at(-1)[0].r))set(w,3,3,'Ganan el torneo de eliminados')}
  return R.sort((x,y)=>x.a-y.a)
}
let TFO=null;
const tShuffle=()=>{const a=tMix(TF.pl.map(p=>p.id));TF.pr=[];while(a.length>1)TF.pr.push([a.pop(),a.pop()])};
const tMe=()=>meId(),tSv=p=>rkSv(p,28,1.6);
const T_X='<path d="M6 6l12 12M18 6L6 18"/>',T_PLUS='<path d="M12 5.5v13M5.5 12h13"/>';
const tCk=()=>rkSv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16,2.8);
const tChip=(t,on,a)=>'<button type="button" class="cr2c'+(on?' on':'')+'" '+a+'>'+(on?tCk():'')+t+'</button>';
const tCab=(t,id)=>'<div class="cr2h">'+rkSv(RKG.tr,30,1.8)+'<h2>'+t+'</h2><button type="button" class="cr2x" id="'+id+'" aria-label="Cerrar">'+rkSv(T_X,18,2.6)+'</button></div>';
const tIco=p=>p.g||p.id!==tMe()?tNm(p):'Tú';
/* E-79 · En qué ronda estás (torneo en curso) o dónde caíste (torneo terminado) */
function tMy(t,ids){
  const mia=t.pr.findIndex(p=>p.some(id=>(ids||[meId(),S.uid]).includes(id))),F=t.m.at(-1)[0];
  const sr=k=>tRName(t,k).replace(' de final','');
  if(mia>=0){
    if(F.r&&t.fin&&tRes(t,{w:F.i})===mia)return{gana:1};
    const juega=x=>x.s.some(s=>tRes(t,s)===mia);
    const k=t.m.findIndex(r=>r.some(x=>!x.r&&juega(x)));
    if(!t.fin&&k>=0)return{a:sr(k),c:'in'};
    if(!t.fin){const c=t.c.findIndex(r=>r.some(x=>!x.r&&juega(x)));if(c>=0)return{a:(['Final','Semifinales','Cuartos','Octavos','Dieciseisavos'][t.c.length-1-c]||'Ronda '+(c+1)),s:'Eliminados',c:'in'}}
    const out=t.m.findIndex(r=>r.some(x=>x.r&&juega(x)&&tRes(t,{l:x.i})===mia));
    if(out>=0)return{a:'Eliminado',s:sr(out),c:'out'};
  }
  if(t.fin)return{a:'Terminado',b:''};
  const k=t.m.findIndex(r=>r.some(x=>!x.r));
  return k<0?{a:'Cuadro completo'}:{a:sr(k),c:'in'};
}
const tFs={Final:17,Semifinales:13.2,Dieciseisavos:11,Treintaidosavos:10,Eliminado:14},tFp={Dieciseisavos:10.5,Treintaidosavos:9.5};
const tPos=m=>'<b class="'+(m.c||'')+'" style="font-size:'+(tFs[m.a]||(m.a.length>9?13:15))+'px">'+m.a+'</b>'+(m.s?'<em style="font-size:'+(tFp[m.s]||12.5)+'px">'+m.s+'</em>':'');
/* E-174 · cruce con rival sin ver: S.tcv guarda los vistos; la primera vez todos cuentan como vistos */
const tMios=t=>t.fin||tPend(t)||!tVis(t)||!tOk(t)?[]:tAll(t).filter(x=>{const q=x.s.map(s=>tRes(t,s));return!x.r&&!q.includes(null)&&tEn(t,q)}).map(x=>t.id+':'+x.i);
const tCru=t=>!!S.tcv&&tMios(t).some(k=>!S.tcv.includes(k)),tAvisos=()=>tL().some(t=>(!t.fin&&tPend(t))||tCru(t));
const tLeidos=L=>{const v=S.tcv||[],n=L.flatMap(tMios).filter(k=>!v.includes(k));if(n.length||!S.tcv){S.tcv=v.concat(n);save()}};
const tCard=(t,ids)=>{const n=t.pl.length,my=tMy(t,ids),R=t.m.length;
  return '<button type="button" class="card tcard'+(t.fin&&my.gana?' gold':'')+'" data-t="'+t.id+'">'+(!ids&&tCru(t)?'<i class="pdot"></i>':'')+'<span class="tcem">'+t.sy+'</span><span class="tct"><b>'+esc(t.n)+'</b></span><span class="tl2"><i class="tcst'+(t.fin?' off':'')+'">'+(t.fin?'Terminado':'Activo')+' · '+t.pr.length+' parejas · '+R+(R>1?' rondas':' ronda')+'</i></span><span class="tcavs">'+t.pl.slice(0,n>5?4:5).map(p=>p.g?tAv(p,28):rkAv(p.id===tMe()?S.uid:p.id,28)).join('')+(n>5?'<em>+'+(n-4)+'</em>':'')+'</span><span class="tcpos">'+(my.gana?'<strong class="tcwin">CAMPEÓN</strong>':tPos(my))+'</span><span class="tcgo">'+rkSv('<path d="M9 5.5 15.5 12 9 18.5"/>',22,2.4)+'</span></button>'};
const tAct=t=>Math.max(0,...[...t.m,...(t.c||[])].flat().map(x=>x.f||0));
function torneos(){
  const rs=t=>t.m.length+(t.m.length>1?' rondas':' ronda'),
    inv=tL().filter(t=>!t.fin&&tPend(t)).map(t=>invCard(t.sy,t.n,t.pr.length+' parejas · '+rs(t),t.pl.slice(0,3).map(p=>p.g?tAv(p,28):rkAv(p.id,28)),t.pl.length,t.id)).join('');
  app.innerHTML=lstTop('Mis torneos')+'<button id="tn" class="rkcr" type="button"><span class="rkpl">'+rkSv(T_PLUS,14,2.6)+'</span>Crear nuevo torneo</button>'+lstPanes('t',tL().filter(t=>!t.fin&&tVis(t)).sort((a,b)=>tAct(b)-tAct(a)).map(t=>tCard(t)),tL().filter(t=>t.fin&&tVis(t)&&!estaOculto('torneo',t.id)).sort((a,b)=>b.fin-a.fin).map(t=>tCard(t)),'<div class="card tmute">No hay torneos en curso.</div>','<div class="card tmute">Aún no ha terminado ninguno.</div>',inv,!!inv);
  lstInit('t');
  $('#tn').onclick=()=>tForm();
  app.querySelectorAll('.inv [data-si],.inv [data-no]').forEach(b=>b.onclick=async()=>{const B=b.closest('.inv').querySelectorAll('button');B.forEach(x=>x.disabled=true);try{await tResp(b.dataset.si||b.dataset.no,!!b.dataset.si)}finally{B.forEach(x=>x.disabled=false)}});
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tAbrir(b.dataset.t,'torneos')});
  tCargar();
}
/* Crear / Ajustes: mismo menú que «Crear liga» */
function tForm(old){TFO=old||null;go('torform');app.scrollTop=0}
function torform(){
  const old=TFO;
  const me={id:tMe(),n:fname(tMe())},lock=!!old&&tPl(old);
  const CF={p:30,j:3,v:1,...(old&&old.cfg)};
  const F=TF=old?{perfil:old.perfil!==false,cfg:CF,n:old.n,sy:old.sy,mode:old.mode,el:old.el,pl:[...old.pl],pr:old.pr.map(p=>[...p]),open:false,sel:null}:{perfil:true,cfg:CF,n:'',sy:'🏆',mode:'mano',el:false,pl:[me],pr:[],open:true,sel:null};
  app.innerHTML='<div class="top"><button id="b">‹ Atrás</button><h2>'+(old?'Ajustes':'Crear torneo')+'</h2></div><div class="ov c rkcr2 tpage" id="tfb"></div>';
  const d=app.querySelector('#tfb'),q=x=>d.querySelector(x),fin=v=>{if(view==='torform')go(v)};
  $('#b').onclick=()=>fin(old?'torneo':'torneos');
  const has=id=>F.pl.some(p=>p.id===id),chg=()=>{F.sel=null;F.pr=F.mode==='azar'?[]:F.pr.filter(p=>p.every(has))};
  const tit=(ic,t,x)=>'<div class="cr2t">'+rkSv(ic,22,1.9)+'<b>'+t+'</b>'+(x||'')+'</div>';
  const av=p=>p.g?tAv(p,36):rkAv(p.id===me.id?S.uid:p.id,36);
  const pinta=()=>{
    const used=new Set(F.pr.flat()),free=F.pl.filter(p=>!used.has(p.id)),body=d,sc=app.scrollTop;
    body.innerHTML='<div class="cr2s">'+tit('<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/>','Nombre del torneo')+'<div class="cr2n1"><button type="button" class="cr2sy" id="tsy" aria-label="Cambiar símbolo">'+F.sy+'</button><input id="rkn" maxlength="40" placeholder="Ej. Torneo de Navidad" autocomplete="off" value="'+esc(F.n)+'"></div></div>'
    +'<div class="cr2s">'+tit(RKG.pe,'Participantes','<small>(mínimo 4)</small>')+(old?'<button type="button" class="tfold" id="tver">Ver jugadores ('+F.pl.length+') '+(F.open?'▴':'▾')+'</button>':'')+(F.open?'<div class="cr2pl">'+F.pl.map(p=>'<div class="cr2pp'+(p.id===me.id?' me':'')+'">'+av(p)+'<b>'+esc(tIco(p))+'</b></div>').join('')+'</div>':'')+(lock?'':'<button type="button" class="cr2inv" id="tinv">'+rkSv(T_PLUS,18,2.5)+'Invitar jugadores</button>')+'</div>'
    +'<div class="cr2s">'+tit(RKG.pe,'Parejas')+'<div class="cr2r">'+tChip('A mano',F.mode==='mano','data-md="mano"'+(lock?' disabled':''))+tChip('Aleatorias',F.mode==='azar','data-md="azar"'+(lock?' disabled':''))+'</div>'
    +(F.mode==='azar'?'<p class="tmute">Las parejas se sortean al crear el torneo.</p>':
      (!lock&&free.length?'<p class="tmute">Toca dos jugadores para emparejarlos</p><div class="tcols">'+free.map(p=>'<button type="button" class="tpj'+(F.sel===p.id?' on':'')+'" data-s="'+p.id+'">'+(p.g?tAv(p,24):rkAv(p.id===me.id?S.uid:p.id,24))+'<b>'+esc(tIco(p))+'</b></button>').join('')+'</div>':'')
      +(F.pr.length?'<div class="tpares">'+F.pr.map((p,i)=>'<div class="tpb">'+tDuo(F,i,24)+'<span>'+p.map(id=>'<b>'+esc(tIco(tP(F,id)))+'</b>').join('')+'</span>'+(lock?'':'<button type="button" data-u="'+i+'" aria-label="Deshacer pareja">✕</button>')+'</div>').join('')+'</div>':''))+'</div>'
    +'<div class="cr2s">'+tit(RKG.tr,'Torneo entre eliminados',help('elim'))+'<div class="cr2r">'+tChip('Sin él',!F.el,'data-el="0"'+(lock?' disabled':''))+tChip('Generarlo',F.el,'data-el="1"'+(lock?' disabled':''))+'</div></div>'
    +'<div class="cr2s">'+tit(RKG.tr,'Puntos')+'<div class="tcfg3">'+[['p','Puntos',5],['j','Juegos',1],['v','Vacas',1]].map(([k,l,st])=>'<div><small>'+l+'</small><button type="button" data-c="'+k+'" data-d="'+-st+'">−</button><b>'+F.cfg[k]+'</b><button type="button" data-c="'+k+'" data-d="'+st+'">+</button></div>').join('')+'</div></div>'
    +(lock?'<p class="tmute">Ya hay partidas jugadas: solo puedes cambiar nombre y símbolo.</p>':'')+'<p class="cr2e" id="terr" role="alert"></p><button type="button" class="cr2ok" id="tok">'+(old?'Guardar':'Crear torneo')+'</button>'+(old?'<button type="button" class="tbtn tdel" id="tdel">Eliminar torneo</button>':'');
    app.scrollTop=sc;
    const on=(s,fn)=>d.querySelectorAll(s).forEach(e=>e.onclick=()=>{fn(e.dataset);pinta()});
    q('#rkn').oninput=e=>F.n=e.target.value;
    on('[data-c]',x=>F.cfg[x.c]=Math.max(x.c==='p'?5:1,F.cfg[x.c]+Number(x.d)));
    on('#tver',()=>F.open=!F.open);
    on('[data-md]',x=>{if(F.mode!==x.md){F.mode=x.md;F.pr=[];chg()}});
    on('[data-el]',x=>F.el=x.el==='1');
    on('[data-s]',x=>{if(F.sel&&F.sel!==x.s){F.pr.push([F.sel,x.s]);F.sel=null}else F.sel=F.sel?null:x.s});
    on('[data-u]',x=>F.pr.splice(+x.u,1));
    q('#tsy').onclick=()=>{const e=rkOv(tCab('Elige un símbolo','ex')+'<div class="cr2b"><div class="cr2eg">'+RK_EMO.map(m=>'<button type="button" class="cr2em'+(m===F.sy?' on':'')+'" data-sy="'+m+'">'+m+'</button>').join('')+'</div></div>');e.querySelector('#ex').onclick=()=>e.remove();e.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{F.sy=b.dataset.sy;e.remove();pinta()})};
    if(q('#tinv'))q('#tinv').onclick=invitar;
    q('#tok').onclick=guardar;
    const enJuego=async()=>!!(S.game&&S.game.tor&&S.game.tor.t===old.id)||!!(old.up&&await rpcSala('torneo_en_juego',{p_id:old.id})===true);
    if(old)q('#tdel').onclick=async()=>{if(await enJuego())return tAviso('Hay una partida en juego en este torneo. Termínala antes de eliminarlo.');dlg('¿Eliminar este torneo? No se puede deshacer.',{cancel:1,ok:'Eliminar',cr:1},async()=>{if(old.up&&!(await rpcSala('torneo_borrar',{p_id:old.id})).ok)return tAviso('No se ha podido eliminar. Si hay una partida en curso, espera a que termine.');S.tor=tL().filter(t=>t.id!==old.id);save();fin('torneos')})};
  };
  const invitar=()=>{
    const fr=live().filter(f=>!f.gen&&f.id!==me.id);
    const e=rkOv(tCab('Invitar jugadores','ix')+'<div class="cr2b"><div class="cr2n1"><input id="rkn" class="tg-in" maxlength="'+NAME_MAX+'" placeholder="Escribe un nombre" autocomplete="off"><button type="button" class="cr2c on" id="tga">Añadir</button></div><div id="il" class="cr2fl"></div><button type="button" class="cr2ok" id="ik">Listo</button></div>');
    const fila=(av,n,on,id)=>'<div class="cr2f'+(on?' on':'')+'">'+av+'<b>'+esc(n)+'</b>'+tChip(on?'Invitado':'Invitar',on,'data-i="'+id+'"')+'</div>';
    const lista=()=>{e.querySelector('#il').innerHTML=F.pl.filter(p=>p.g).map(p=>fila(tAv(p,40),p.n,true,p.id)).join('')+(fr.map(f=>fila(rkAv(f.id,40),f.name,has(f.id),f.id)).join('')||'<p class="cr2n">Aún no tienes amigos…</p>');
      e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const id=b.dataset.i;if(has(id))F.pl=F.pl.filter(p=>p.id!==id);else F.pl.push({id,n:fname(id)});chg();lista();pinta()})};
    e.querySelector('#tga').onclick=()=>{const i=e.querySelector('#rkn'),v=i.value.trim();if(v&&!F.pl.some(p=>p.g&&p.n.toLowerCase()===v.toLowerCase())){F.pl.push({id:'g'+uid(),n:v,g:1});i.value='';chg();lista();pinta()}};
    lista();e.querySelector('#ix').onclick=e.querySelector('#ik').onclick=()=>e.remove();
  };
  const guardar=()=>{
    const err=t=>q('#terr').textContent=t,n=F.n.trim();
    if(!n)return err('Ponle un nombre al torneo.');
    if(nombreOfensivo(n)||F.pl.some(p=>p.g&&nombreOfensivo(p.n)))return err('Ese nombre no está permitido.');
    if(!lock){if(F.pl.length<4)return err('Hacen falta al menos 4 jugadores, contándote a ti.');if(F.pl.length%2)return err('Los jugadores tienen que ser un número par.');if(F.pr.length*2!==F.pl.length){if(F.mode==='azar')tShuffle();else return err('Quedan jugadores sin pareja.')}}
    if(old){const same=JSON.stringify([old.pl,old.pr,old.el])===JSON.stringify([F.pl,F.pr,F.el]);Object.assign(old,{n,sy:F.sy,perfil:F.perfil,cfg:F.cfg});if(!lock){Object.assign(old,{mode:F.mode,el:F.el,pl:F.pl,pr:F.pr});if(!same){Object.assign(old,tBuild(F.pr.length,F.el));TRD={}}}}
    else{const t={id:'t'+uid(),n,sy:F.sy,mode:F.mode,el:F.el,pl:F.pl,pr:F.pr,perfil:F.perfil,cfg:F.cfg,...tBuild(F.pr.length,F.el)};tL().unshift(t);TID=t.id;TTAB='p';TRD={}}
    save();tPush(tL().find(t=>t.id===TID));fin('torneo')};
  pinta();
}
/* Partidas con 4 cuentas: cuentan al validar como partida sin liga (ELO y estadísticas) */
const tHash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36);
const tRec=(t,x)=>{const e=x.s.map(s=>[...t.pr[tRes(t,s)]]);return{id:'T'+t.id+'_'+x.i+'_'+tHash(String(e)),t:e,w:x.r[0]>x.r[1]?0:1,cfg:{meta:(t.cfg||{}).p||30,juegos:(t.cfg||{}).j||3,vacas:(t.cfg||{}).v||1},fecha:x.f||Date.now(),o:[],pl:[0,0],rs:[0,0],pz:[0,0],vc:[x.r[0],x.r[1]],u:x.r[2],am:1,tn:['',''],inv:0,rk:[]}};
const tValen=t=>tAll(t).filter(x=>x.r&&x.r[2]!=='np').map(x=>tRec(t,x)).filter(cuatroCuentas);
/* Supabase: el creador guarda; los jugadores con cuenta lo ven */
const tNube=()=>AUTH==='user'&&isUuid(S.uid),tMio=x=>x===meId()?S.uid:x;
const tAviso=m=>dlg(m,{ok:'Vale',cr:1},()=>{});
async function tPush(t){
  if(!tNube()||t.ro)return false;t.dirty=1;
  const datos={...t};['ro','up','dirty','fin'].forEach(k=>delete datos[k]);
  let j=JSON.stringify(datos);if(meId()!==S.uid)j=j.split('"'+meId()+'"').join('"'+S.uid+'"');
  const r=await rpcSala('torneo_guardar',{p_id:t.id,p_datos:await tMezcla(t.id,JSON.parse(j)),p_jugadores:t.pl.filter(p=>!p.g).map(p=>tMio(p.id)).filter(isUuid)});if(!r.ok)toast('Torneo sin enviar: de momento solo está en este móvil.',3500);
  if(r.ok){delete t.dirty;t.up=1;save()}return !!r.ok;
}
let tAt=0;
/* E-169 · Resultado de torneo sin red: se guarda en el móvil y se reintenta, como en ligas */
const trPoner=L=>(S.trp||[]).forEach(p=>{const t=L.find(t=>t.id===p.t),y=t&&tAll(t).find(z=>z.i===p.m);if(y&&!(y.f>p.f)){y.r=p.r;y.q=p.q;y.f=p.f}});
let trSubiendo=false;
async function trSubir(){
  if(!tNube()||!S.trp||!S.trp.length||trSubiendo)return;trSubiendo=true;
  try{let hubo=0;for(const x of [...S.trp]){
    const r=await rpcSala('torneo_resultado',{p_id:x.t,p_mid:x.m,p_r:x.r,p_q:x.q,p_hora:x.f});
    if(r.motivo==='red')break;if(r.motivo==='contando')continue;
    if(r.motivo==='error'){x.n=(x.n||0)+1;save();if(x.n<5)continue;tAviso('Un resultado de torneo no se ha podido guardar. Mételo a mano desde el torneo.')}
    S.trp=S.trp.filter(y=>y!==x);hubo=1}
    if(hubo){save();tAt=0;await tCargar();if(view==='torneo'&&!document.querySelector('.ov'))torneo()}}finally{trSubiendo=false}
}
async function tCargar(){
  if(!tNube()||Date.now()-tAt<5000)return;tAt=Date.now();
  for(const t of tL())if(!t.ro&&(t.dirty||!t.up))await tPush(t);
  const{data,error}=await sb.from('torneos').select('id,creador,datos,finalizado');if(error||!data)return;
  const q=await sb.from('torneos_resp').select('torneo_id,acepta').eq('user_id',S.uid),trs=JSON.stringify(S.trs);
  if(!q.error)S.trs=Object.fromEntries(q.data.map(r=>[r.torneo_id,r.acepta]));
  const oc=await cargarOcultos();
  const ab=await rpcSala('partidas_mias'),ab0=JSON.stringify(AB);if(Array.isArray(ab))AB=ab;
  const ids=new Set(data.map(r=>r.id)),antes=JSON.stringify(tL()),L=tL().filter(t=>ids.has(t.id)||!t.up);
  data.forEach(r=>{const i=L.findIndex(t=>t.id===r.id),n={...r.datos,up:1,ro:r.creador!==S.uid,fin:r.finalizado?Date.parse(r.finalizado):0};if(i<0)L.push(n);else if(!L[i].dirty||r.finalizado)L[i]=n});
  const aj=L.flatMap(t=>t.pl).filter(p=>!p.g&&!PUB[p.id]&&!S.friends.some(f=>f.id===p.id)).map(p=>p.id),np=Object.keys(PUB).length;if(aj.length)await cargarPub(aj); // E-142: avatar de quien no es tu amigo
  trPoner(L);S.tor=L;if(!S.tcv)tLeidos(L);if(oc||Object.keys(PUB).length!==np||JSON.stringify(L)!==antes||JSON.stringify(S.trs)!==trs||JSON.stringify(AB)!==ab0){save();if(!document.querySelector('.ov')){if(view==='torneos')torneos();else if(view==='torneo')torneo();else if(view==='home')home()}}
}
let tCerrando=false;
async function tFinal(t){
  if(tCerrando)return;tCerrando=true;
  try{
    let L;const mal='No se ha podido finalizar. Revisa la conexión y vuelve a intentarlo.';
    await trSubir();if((S.trp||[]).some(p=>p.t===t.id))return tAviso(mal);t=tG()||t; // E-169: antes, los resultados pendientes
    if(t.dirty||!t.up){if(!await tPush(t))return tAviso(mal)}else{tAt=0;await tCargar();t=tG()}
    L=tValen(t);
    const r=await rpcSala('torneo_finalizar2',{p_id:t.id,p_partidas:L.map(x=>({...x,t:x.t.map(e=>e.map(tMio))}))});
    if(!r.ok)return tAviso(mal);
    if(r.ids)L=L.filter(x=>r.ids.includes(x.id));const ids=new Set(L.map(x=>x.id));S.rkp=(S.rkp||[]).filter(y=>!ids.has(y.pid));
    S.hist=S.hist.filter(h=>!ids.has(String(h.id))).concat(L);
    t.fin=Date.now();subirResumen();save();cargarRankings();if(view==='torneo')torneo();
  }finally{tCerrando=false}
}
/* Un resultado queda validado cuando ya se ha metido el del partido que depende de él */
const T_VAL='Este resultado ya no se puede cambiar, la siguiente ronda ya se ha jugado.';
const tLock=(t,x)=>tAll(t).some(y=>y.r&&y.s.some(s=>typeof s==='object'&&s&&(s.w===x.i||s.l===x.i)));
function torneo(){
  const t=tG();if(!t)return go('torneos');
  if(!t.el&&TTAB==='e')TTAB='p';
  if(S.tcv&&tL().includes(t))tLeidos([t]);
  const all=tAll(t),done=tDone(t),n=all.filter(x=>x.r).length;
  let h='<div class="rkhd"><button id="b" class="rkb" type="button" aria-label="Atrás">'+rkSv('<path d="M14.5 5.5 8 12l6.5 6.5"/>',24,2.5)+'</button><div class="rkhn"><span class="tsym">'+t.sy+'</span><h2 class="rktt'+(t.n.length>30?' lg xl':t.n.length>15?' lg':'')+'">'+esc(t.n)+'</h2></div><button id="tcfg" class="rkb" type="button" aria-label="Ajustes del torneo">'+ICO_GEAR+'</button></div><div class="rkpill">● '+(t.fin?'Terminado':'En curso')+' · '+t.pl.length+(t.pl.length===1?' jugador':' jugadores')+'</div>';
  /* E-88: a las 24 h del último resultado se finaliza solo */
  if(done&&!t.fin&&t.up&&!t.autoF){const u=Math.max(0,...[...t.m,...(t.c||[])].flat().map(x=>x.f||0));if(u&&Date.now()-u>864e5){t.autoF=1;setTimeout(()=>tFinal(t),0)}}
  if(t.fin){h+=tRank(t).filter(r=>r.a===1).slice(0,1).map(r=>'<div class="tcamp">'+tDuo(t,r.i,76)+'<span class="tcamt"><b>'+tPN(t,r.i)+'</b><span>Ganadores</span></span></div>').join('')}
  else if(done&&!t.ro)h+='<button type="button" class="tbtn" id="tfin">Finalizar torneo</button>';
  const tabs=[['p',tSv(RKG.tr),'Principal'],t.el&&['e',tSv('<path d="M5 5l14 14M19 5 5 19M4 15l5 5M20 15l-5 5"/>'),'Eliminados'],['j',tSv(RKG.pe),'Parejas'],['c',tSv(RKG.pa),'Clasificación']].filter(Boolean);
  h+=segHTML('segt',tabs.map(a=>[a[0],'<span>'+a[1]+'</span>'+a[2]]),TTAB);
  let head='',body='';
  if(TTAB==='p'||TTAB==='e'){
    const L=TTAB==='p'?t.m:t.c;head=TTAB==='p'?'Torneo principal':'Torneo de eliminados';
    if(!L.length)body='<p class="rkn0">Con estas parejas no hace falta jugar eliminados.</p>';
    else{
      let k=TRD[TTAB];if(k==null){k=L.findIndex(r=>r.some(x=>!x.r));if(k<0)k=L.length-1}k=TRD[TTAB]=Math.min(k,L.length-1);
      const pass=TTAB==='p'&&k===0?(1<<t.m.length)-t.pr.length:0;
      body='<div class="tnav"><button type="button" data-r="-1" aria-label="Ronda anterior"'+(k?'':' disabled')+'>‹</button><span><b>'+(TTAB==='p'?tRName(t,k):tCName(t,k))+'</b><small>'+L[k].filter(x=>x.r).length+' de '+L[k].length+' jugados · Ronda '+(k+1)+' de '+L.length+(pass?' · '+pass+' con pase directo':'')+'</small></span><button type="button" data-r="1" aria-label="Ronda siguiente"'+(k<L.length-1?'':' disabled')+'>›</button></div>'
      +L[k].map(x=>{const q=x.s.map(s=>tRes(t,s));return'<div class="tm"'+(x.r&&tLock(t,x)&&!(t.ro&&!(tOk(t)&&tEn(t,q)))?' data-v tabindex="0"':'')+'>'+q.map((p,i)=>'<div class="tl'+(x.r?(x.r[i]>x.r[1-i]?' win':' out'):'')+(p!=null&&t.pr[p]&&t.pr[p].some(id=>id===meId()||id===S.uid)?' mio':'')+'">'+(p==null?'<span class="tduo"><i class="tq">?</i><i class="tq">?</i></span><span>Por decidir</span>':tDuo(t,p,30)+'<span>'+tPN(t,p)+'</span>')+(x.r?(x.r[2]!=='np'?'<strong>'+x.r[i]+'</strong>':x.r[i]>x.r[1-i]?'<strong>✓</strong>':'<small style="margin-left:auto;font-weight:800;font-size:11px;line-height:1.15;text-align:right">No<br>presentado</small>'):'')+'</div>').join('')+(q.includes(null)||t.fin||(t.ro&&!(tOk(t)&&tEn(t,q)))?(x.r&&t.fin?'<small class="tval">✓ Validado</small>':''):x.r&&tLock(t,x)?'<small class="tval">✓ Validado</small>':(()=>{const o=tOtro(t,x.i)?' off':'';return'<div class="tbr">'+(!x.r&&tEn(t,q)?'<button type="button" class="tres tjug'+o+'" data-j="'+x.i+'">Jugar partida</button>':'')+(tCuento(t,x.i)?'':'<button type="button" class="tres '+(x.r?'tcor':'tint')+o+'" data-m="'+x.i+'">'+(x.r?'Corregir resultado':'Introducir resultado')+'</button>')+'</div>'})())+'</div>'}).join('');
    }
  }else if(TTAB==='j'){head='Parejas';if(!t.ro&&t.up)setTimeout(()=>tResps(t),0);body=t.pr.map(p=>{const J=p.map(id=>tP(t,id));return'<div class="tpe"><div class="tstk">'+J.map(j=>'<i>'+(j.g?tAv(j,32):rkAv(j.id===tMe()?S.uid:j.id,32))+'</i>').join('')+'</div><div class="tnoms">'+J.map(j=>'<div><b>'+esc(tIco(j))+'</b>'+(j.g?'<small>Sin cuenta</small>':(j.id===tMe()||t.ro?'':'<small data-rsp="'+j.id+'"></small>')+'<span class="rkel"><small>ELO</small><b>'+rkElo(j.id===tMe()?S.uid:j.id)+'</b></span>')+'</div>').join('<em>y</em>')+'</div></div>'}).join('')}
  else{head=t.fin?'Clasificación':'Clasificación (provisional)';body=tRank(t).map(r=>'<div class="rkf rkfp'+(t.fin&&r.a===1?' rkwr':'')+(t.pr[r.i].includes(tMe())?' me':'')+'"><strong class="tpos p'+r.a+'"><i>'+(r.a?r.a+'º'+(r.b>r.a?'-'+r.b+'º':''):'–')+'</i></strong>'+tDuo(t,r.i,36)+'<span class="rkn2"><span class="rknm">'+tPN(t,r.i)+'</span></span></div>').join('')}
  const old=app.querySelector('.rkscr'),same=old&&old.dataset.k===TTAB,sc=same?old.scrollTop:0;
  app.innerHTML=h+'<div class="card rkcard"><div class="rkcl"><b>'+head+'</b>'+(TTAB==='e'?help('elim'):'')+'</div><div class="rkscl rkscr" data-k="'+TTAB+'">'+body+'</div></div>';
  {const x=app.querySelector('.rkscr');x.scrollTop=sc;if(!same)miFila(x,x.querySelector('.rkf.me'))}
  $('#b').onclick=()=>go(TBACK);$('#tcfg').onclick=()=>t.fin?quitarDlg('torneo',t.id,t.n,()=>go('torneos')):tForm(t);
  if(t.ro&&!t.fin)$('#tcfg').style.visibility='hidden';
  if($('#tfin'))$('#tfin').onclick=()=>dlg('¿Finalizar el torneo? Se cerrará la clasificación, se sumará el ELO y ya no se podrán cambiar resultados.',{cancel:1,ok:'Finalizar',cr:1},()=>tFinal(t));
  segInit(app.querySelector('.segt'),TTAB,k=>{TTAB=k;torneo()},120);
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{TRD[TTAB]+=+b.dataset.r;torneo()});
  app.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>tJugar(t,b.dataset.j));
  app.querySelectorAll('.tm[data-v]').forEach(b=>{b.onclick=()=>toast(T_VAL,3600);b.onkeydown=e=>{if(e.key==='Enter')b.click()}});
  app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>tOtro(t,b.dataset.m)?musToast(null,'Ya hay otro jugador contando',true):tScore(t,b.dataset.m));
}
function tScore(t,mid){
  const x=tAll(t).find(y=>y.i===mid),q=x.s.map(s=>tRes(t,s)),np=x.r&&x.r[2]==='np',v=x.r&&!np?[x.r[0],x.r[1]]:[0,0];let u=!np&&x.r&&x.r[2]||'juegos';
  const d=rkOv(tCab('Resultado','tvno')+'<div class="cr2b">'+q.map((p,i)=>'<div class="tpar">'+tDuo(t,p,30)+'<span>'+tPN(t,p)+'</span></div>'+mstHTML(v[i],i,u,'claro')).join('')+'<p class="tmute" id="tvemp" style="text-align:center;margin:0" hidden>Un empate no vale.</p><button type="button" class="cr2ok" id="tvok">Validar resultado</button>'+(t.ro?'':'<button type="button" id="tvnp" style="background:none;border:0;min-height:44px;font:800 15px \'DM Sans\',sans-serif;color:#123C26;text-decoration:underline">No se presenta una pareja</button>')+(x.r?'<button type="button" class="tbtn tdel" id="tvdel">Quitar resultado</button>':'')+'</div>');
  const ok=d.querySelector('#tvok'),chk=tocado=>{ok.disabled=v[0]===v[1];d.querySelector('#tvemp').hidden=!(ok.disabled&&(tocado||x.r&&!np))};chk();
  d.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;v[i]=Math.max(0,v[i]+ +b.dataset.d);d.querySelector('[data-v="'+i+'"]').textContent=v[i];chk(true)});
  d.querySelectorAll('.mstu').forEach(b=>b.onclick=()=>{u=u==='juegos'?'vacas':'juegos';d.querySelectorAll('.mstu').forEach(y=>y.textContent=uNom(u)+' ⇄')});
  const apply=r=>{ /* prueba en una copia y avisa si se borran resultados posteriores */
    const c=JSON.parse(JSON.stringify(t)),y=tAll(c).find(z=>z.i===mid);if(r){y.r=r;y.q=q;y.f=Date.now()}else delete y.r;tClean(c);
    const lost=tAll(t).filter(z=>z.i!==mid&&z.r).length-tAll(c).filter(z=>z.i!==mid&&z.r).length;
    const done=async()=>{d.remove();await tPon(t,mid,r,q)};
    if(r&&tVal(t,tAll(t).find(z=>z.i===mid)))dlg('Al guardar, el resultado anterior queda validado y ya no se podrá corregir.',{cancel:1,ok:'Guardar'},done);
    else if(lost>0)dlg('Este cambio borrará '+lost+(lost>1?' resultados posteriores':' resultado posterior')+'.',{cancel:1,ok:'Continuar'},done);else done()};
  ok.onclick=()=>apply([...v,u]);
  d.querySelector('#tvno').onclick=()=>d.remove();
  const bnp=d.querySelector('#tvnp'); /* E-169: la otra pareja pasa de ronda; no cuenta para el ELO */
  if(bnp)bnp.onclick=()=>{d.querySelector('.mpi').innerHTML=tCab('¿Quién no se presenta?','tvno')+'<div class="cr2b">'+q.map((p,i)=>'<button type="button" data-np="'+i+'" style="width:100%;border:0;background:#fff;border-radius:16px;padding:14px;display:flex;align-items:center;gap:12px;font:800 16px \'DM Sans\',sans-serif;color:#123C26;box-shadow:0 4px 0 rgba(0,0,0,.14);text-align:left">'+tDuo(t,p,34)+'<span>'+tPN(t,p)+'</span></button>').join('')+'</div>';
    d.querySelector('.cr2h h2').style.fontSize='19px';
    d.querySelector('#tvno').onclick=()=>d.remove();
    d.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>apply(b.dataset.np==='0'?[0,1,'np']:[1,0,'np']))};
  if(x.r)d.querySelector('#tvdel').onclick=()=>apply(null);
}
/* E-85 · Partida de torneo (local) */
const tEn=(t,q)=>q.some(p=>p!=null&&t.pr[p].some(id=>id===meId()||id===S.uid));
setInterval(()=>{if(!document.hidden&&(view==='torneo'||view==='torneos'||view==='home')&&!document.querySelector('.ov')&&!document.querySelector('.jsheet')){tAt=0;tCargar()}},15000);
async function tPon(t,mid,r,q){
  const res=await rpcSala('torneo_resultado',{p_id:t.id,p_mid:mid,p_r:r,p_q:q});
  const otros=(S.trp||[]).filter(p=>!(p.t===t.id&&p.m===mid));
  if(!res.ok&&res.motivo==='red'&&r){S.trp=otros.concat({t:t.id,m:mid,r,q,f:Date.now()+(RK.off||0)});trPoner(tL());save();if(view==='torneo')torneo();return}
  if(res.ok)S.trp=otros;
  if(!res.ok)return tAviso(res.motivo==='contando'?'Ya hay otro jugador contando.':res.motivo==='validado'?T_VAL:'No se ha podido guardar el resultado. Mételo a mano desde el torneo cuando tengas conexión.');
  const y=tAll(t).find(z=>z.i===mid);if(r){y.r=r;y.q=q;y.f=Date.now()}else delete y.r;save();tAt=0;await tCargar();if(view==='torneo')torneo();
}
/* E-125 · Partida de torneo: directa al tapete con las parejas fijadas. Un cruce lo cuenta una sola persona. */
const tOtro=(t,mid)=>AB.some(a=>a.cruce===t.id+'|'+mid&&!a.mio);
const tCuento=(t,mid)=>!!(S.game&&S.game.tor&&S.game.tor.t===t.id&&S.game.tor.mid===mid)||AB.some(a=>a.cruce===t.id+'|'+mid&&a.mio);
async function tJugar(t,mid){
  if(tOtro(t,mid))return musToast(null,'Ya hay otro jugador contando',true);
  const g0=S.game;
  if(g0)return g0.tor&&g0.tor.t===t.id&&g0.tor.mid===mid?continuarPartida():tAviso('Ya tienes una partida a medias. Acábala primero.');
  const x=tAll(t).find(y=>y.i===mid),q=x.s.map(s=>tRes(t,s)),c={p:30,j:3,v:1,...t.cfg};
  const ids=q.flatMap(p=>t.pr[p]).map(id=>id===S.uid?meId():id);
  const ir=()=>nuevaPartida({p:ids,am:0,rk:[],tor:{t:t.id,mid,q},nm:Object.fromEntries(t.pl.map(p=>[p.id===S.uid?meId():p.id,p.n])),cfg:{meta:c.p,juegos:c.j,vacas:c.v}});
  if(tVal(t,x))dlg('Al jugar esta ronda se confirmará el resultado de la anterior y no se podrá modificar.',{cancel:1,ok:'Jugar',cr:1},ir);else ir();
}
/* Cruce pendiente más reciente (el del torneo con actividad más reciente) para el aviso de Inicio */
function tSig(){
  const L=[];tL().filter(t=>!t.fin&&!tPend(t)&&tVis(t)).forEach(t=>{const x=tAll(t).find(x=>{const q=x.s.map(s=>tRes(t,s));return!x.r&&!q.includes(null)&&tOk(t)&&tEn(t,q)});if(x)L.push([t,x])});
  L.sort((a,b)=>tAct(b[0])-tAct(a[0]));return L[0]||null;
}
function tElige(){
  const L=[];tL().filter(t=>!t.fin&&!tPend(t)&&tVis(t)).forEach(t=>{const x=tAll(t).find(x=>{const q=x.s.map(s=>tRes(t,s));return!x.r&&!q.includes(null)&&tOk(t)&&tEn(t,q)});if(x)L.push([t,x.i])});
  if(!L.length)return tAviso('No tienes ningún partido de torneo pendiente con rival.');
  elegirDlg('¿Qué torneo?',L.map(([t])=>[t.sy,t.n]),i=>tJugar(...L[i]));
}
/* E-125 · Una cuenta, una partida. El servidor guarda quién cuenta cada partida: rechaza si el cruce ya lo cuenta otro o si alguna cuenta ya está en otra partida, y suelta el bloqueo tras 15 min sin señales. */
let AB=[];
const cruceDe=g=>g&&g.tor?g.tor.t+'|'+g.tor.mid:null;
const pAbrir=(j,p,cruce)=>rpcSala('partida_abrir',{p_j:j,p_jug:p.map(tMio).filter(isUuid),p_cruce:cruce||null,p_sala:null});
const pAbrirP=(g,p)=>Promise.race([pAbrir(g.lk,p,cruceDe(g)),sleep(3000).then(()=>({}))]); /* sin conexión: se sigue sin bloqueo */
const pRechazo=a=>!!a&&(a.motivo==='contando'||a.motivo==='otra');
const pTexto=a=>{if(a.motivo==='contando')return'Ya hay otro jugador contando';
  if(a.uid&&a.uid===S.uid)return'Ya estás en otra partida';
  const f=S.friends.find(x=>x.id===a.uid)||PUB[a.uid]||{};return(f.name||a.nombre||'Alguien')+' ya está en otra partida'};
/* E-169 · Aviso en banda, arriba, con el avatar de quien está ocupado */
function pAviso(a,extra,antes){
  if(a.motivo==='contando'){musToast(null,pTexto(a),true);return}
  const yo=a.uid&&a.uid===S.uid,f=S.friends.find(x=>x.id===a.uid)||PUB[a.uid]||{};
  document.querySelectorAll('.pban').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='pban';d.setAttribute('role','alert');
  d.style.cssText='position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:999;display:flex;align-items:center;gap:12px;background:#FDF8E8;color:#123C26;border-radius:22px;padding:12px 16px;box-shadow:0 6px 0 rgba(0,0,0,.22);font-family:\'DM Sans\',sans-serif';
  d.innerHTML=rkAv(a.uid,56)+'<div style="min-width:0;line-height:1.2;text-align:left"><b style="display:block;font-size:19px;font-weight:900">'+(yo?(antes?'Ya estabas en otra partida':'Ya estás en otra partida'):esc(f.name||a.nombre||'Alguien'))+'</b><span style="font-size:15px;font-weight:700">'+[yo?'':(antes?'ya estaba en otra partida':'ya está en otra partida'),extra].filter(Boolean).join(' · ')+'</span></div>';
  d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),extra?6000:3500);
}
/* Señal cada minuto (con la app a la vista): mantiene el bloqueo. Si caducó, se recupera si nadie lo cogió; si no, la partida no cuenta */
async function pLatido(){
  const g=S.game;if(!g||!g.lk||AUTH!=='user'||document.hidden)return;
  const h=JSON.stringify([g.pts,g.jg,g.vc,g.mesa]);
  if(h!==g.h){g.h=h;g.act=Date.now();save()}
  else if(Date.now()-g.act>72e5){anularPartida();go('home');tAviso('La partida se ha cerrado tras 2 horas sin actividad.');return}
  const r=await rpcSala('partida_latido',{p_j:g.lk});
  if(S.game!==g||!r||r.ok!==false||r.motivo!=='perdida')return;
  const a=await pAbrir(g.lk,g.p,cruceDe(g));
  if(S.game!==g||!pRechazo(a))return;
  if(a.motivo==='contando'){anularPartida();go('home');tAviso('Otra persona ha empezado esta partida en su móvil: la tuya no cuenta.')}
  else if(view==='game'){go('home');pAviso(a,'espera a que quede libre')}
}
setInterval(pLatido,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pLatido()});

async function tResps(t){const r=await rpcSala('torneo_respuestas',{p_id:t.id});if(!Array.isArray(r))return;
  document.querySelectorAll('[data-rsp]').forEach(el=>{const x=r.find(y=>y.u===tMio(el.dataset.rsp));el.textContent=x?(x.a?'':'Rechazado'):'Sin responder';el.className=x?(x.a?'':'rsp-n'):'rsp-p'})}

/* E-92: un resultado más reciente del servidor no se pisa con una copia antigua del móvil */
async function tMezcla(id,d){
  const s=await sb.from('torneos').select('datos').eq('id',id).maybeSingle();if(!s.data)return d;
  const lista=x=>[...(x.m||[]),...(x.c||[])].flat(),M=new Map(lista(s.data.datos).map(x=>[x.i,x]));
  lista(d).forEach(x=>{const y=M.get(x.i);if(y&&y.r&&(y.f||0)>(x.f||0)){x.r=y.r;x.q=y.q;x.f=y.f}});
  return d}
