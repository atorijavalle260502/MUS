const ASES=['img/as-oros.webp?v=3','img/as-copas.webp?v=3','img/as-espadas.webp?v=3','img/as-bastos.webp?v=3'];
const HELP={medallas:'Premios por tus logros. Suben de nivel según avanzas.',especiales:'Medallas ocultas que se logran con hazañas concretas.',infinita:'Jugad hasta que os canseis.',modoLocal:'Ambos equipos cuentan en ese dispositivo.',modoConectado:'Cada jugador cuenta en su móvil.',jpSala:'Con un código o una invitación.'};
const help=k=>'<span class="hq" role="button" tabindex="0" data-help="'+k+'" aria-label="Ayuda">?</span>';
(function(){let pop=null;const close=()=>{if(pop){pop.remove();pop=null}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.hq');
  if(b){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const same=pop&&pop._b===b;close();if(same)return;
    pop=document.createElement('div');pop.className='hpop';pop.textContent=HELP[b.dataset.help]||'';pop._b=b;document.body.appendChild(pop);
    const r=b.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,vw=document.documentElement.clientWidth,vh=window.innerHeight;
    const x=Math.min(vw-w-10,Math.max(10,r.left+r.width/2-w/2)),dn=r.bottom+12+h<vh-10,y=dn?r.bottom+12:r.top-12-h;
    pop.style.left=x+'px';pop.style.top=y+'px';pop.style.setProperty('--ax',(r.left+r.width/2-x)+'px');pop.classList.add(dn?'dn':'up');return}
  close()},true);
document.addEventListener('scroll',close,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();const b=e.target.closest&&e.target.closest('.hq');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();b.click()}});
})();
const KEY='mus-v3';
const NAME_MAX=14,TEAM_MAX=18,META_MAX=40; // longitudes máximas: nombre de jugador/perfil, nombre de equipo y puntos por juego

let S={friends:[],hist:[],cfg:{meta:30,juegos:3,vacas:1},game:null};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
S.hist.forEach((h,i)=>{if(!h.id)h.id='h'+h.fecha+'x'+i});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s), app=$('#app');
const PUB={}; // perfiles de otras personas traídos de la nube (no se guardan)
const SLNOM={}; // nombres de los jugadores de una sala conectada (id → nombre)
const fname=id=>(S.game&&S.game.nm&&S.game.nm[id])||fname0(id),fname0=id=>{const f=S.friends.find(x=>x.id===id);if(f)return f.name;if(SLNOM[id])return SLNOM[id];if(typeof RK!=='undefined'&&RK.n&&RK.n[id])return RK.n[id];{const sg=/^sg([1-4])$/.exec(id);if(sg)return 'Jugador '+sg[1]}if(S.ext&&S.ext[id])return S.ext[id];if(PUB[id]&&PUB[id].name)return PUB[id].name;const m=/^inv([1-4])$/.exec(id);return m?((S.invNames&&S.invNames[id])||'Jugador '+m[1]):'(borrado)'}; // inv1..inv4: jugadores del modo invitado (no son amigos)
const live=()=>S.friends.filter(f=>!f.deleted);
{const c=S.cfg||{};if(!S.cfg||(+c.meta===40&&+c.juegos===3&&+c.vacas===3))S.cfg={meta:30,juegos:3,vacas:1};
{let t=S.friends.find(f=>!f.deleted&&f.id===S.me)||S.friends.find(f=>!f.deleted&&f.name==='Yo');
if(!t){t={id:'fj'+Date.now().toString(36)+'t',name:'Yo',medals:[]};S.friends.unshift(t)}
S.me=t.id}
/* Jugadores genéricos (Jugador 2, 3 y 4): puestos por defecto en las partidas con sesión. No son amigos: no salen en Amigos (f.gen = su número) */
[1,2,3,4].forEach(n=>{const nm='Jugador '+n;let g=S.friends.find(f=>!f.deleted&&f.gen===n)||S.friends.find(f=>!f.deleted&&!f.gen&&f.name===nm);if(!g){g={id:'fj'+Date.now().toString(36)+n,name:nm};S.friends.push(g)}g.gen=n});
/* SOLO PRUEBAS: amigos de ejemplo con partidas contra el perfil (pareja y rival) para ver niveles, victorias y derrotas. Se crea una sola vez. Poner false para quitarlo */
const PRUEBA_AMIGOS=false;
if(PRUEBA_AMIGOS&&!S.seedAm){
  const T={Hugo:[12,3,5,4],Crespo:[8,6,7,5],Valls:[4,9,3,10],Godoy:[2,2,1,3],'Álvaro':[6,5,6,6],Alberto:[3,1,2,2],'Ángela':[9,2,4,3],Patri:[1,4,5,1]};
  const nm=Object.keys(T),me=S.me,id={};
  nm.forEach(n=>{let f=S.friends.find(x=>!x.deleted&&!x.gen&&x.name.toLowerCase()===n.toLowerCase());if(!f){f={id:'fa_'+n.toLowerCase().replace(/[^a-z]/g,''),name:n,medals:[]};S.friends.push(f)}id[n]=f.id});
  const G=[];let day=0;
  const oth=(n,k)=>{const r=nm.filter(x=>x!==n);return[r[k%r.length],r[(k+3)%r.length]]};
  nm.forEach((n,ni)=>{const [wp,lp,wr,lr]=T[n];
    for(let k=0;k<wp+lp;k++){const [a,b]=oth(n,k+ni);G.push({t:[[me,id[n]],[id[a],id[b]]],w:k<wp?0:1,k:k*7+ni})}
    for(let k=0;k<wr+lr;k++){const [a,b]=oth(n,k+ni+1);G.push({t:[[me,id[a]],[id[n],id[b]]],w:k<wr?0:1,k:k*5+ni})}});
  G.sort((x,y)=>x.k-y.k);
  const t0=Date.now()-G.length*86400000/2;
  G.forEach((g,i)=>S.hist.push({id:'seed'+i,t:g.t,w:g.w,cfg:{meta:30,juegos:3,vacas:1},fecha:t0+i*43200000,o:[]}));
  S.seedAm=1;
}
S.friends.forEach(f=>{delete f.coins;delete f.cards;if(!Array.isArray(f.medals))f.medals=[]});if(!S.medV71){S.friends.forEach(f=>{f.medals=[]});S.medV71=1}delete S.bet;delete S.shopBuyer;
try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* ===== Solicitudes de amistad (simuladas en este dispositivo; con la base de datos se sustituirán por llamadas al servidor) =====
   S.users  = otros jugadores que NO son amigos (id, name, musId, tr)
   S.reqIn  = ids de jugadores que te han enviado solicitud
   S.reqOut = ids de jugadores a los que se la has enviado */
const PRUEBA_SOLICITUDES=false; // SOLO PRUEBAS: crea jugadores de ejemplo y 2 solicitudes recibidas (una sola vez). Poner false para quitarlo
S.users=S.users||[];S.reqIn=S.reqIn||[];S.reqOut=S.reqOut||[];
if(PRUEBA_SOLICITUDES&&!S.seedSol){
  [['Marta','K7M2QX',420],['Nacho','R4T9WB',1310],['Lucía','H8D3NZ',95],['Dani','X2P6VC',2150],['Sergio','M5J7YA',640],['Irene','T9C4EF',30]]
   .forEach(([n,m,t])=>S.users.push({id:'u_'+n.toLowerCase().replace(/[^a-z]/g,''),name:n,musId:m,tr:t}));
  S.reqIn=['u_marta','u_nacho'];S.seedSol=1;save();
}
const reqList=()=>(S.reqIn||[]).map(id=>(S.users||[]).find(u=>u.id===id)).filter(Boolean);
async function acceptReq(id){
  if(isUuid(id)){const{error}=await sb.from('amistades').update({estado:'aceptada'}).eq('de',id).eq('a',S.uid);if(error){cloudErr();return}await sincAmistades();return}
  const u=(S.users||[]).find(x=>x.id===id);if(!u)return;
  if(!S.friends.some(f=>f.id===id))S.friends.push({id:u.id,name:u.name,musId:u.musId,medals:[]});
  S.users=S.users.filter(x=>x.id!==id);S.reqIn=S.reqIn.filter(x=>x!==id);S.reqOut=(S.reqOut||[]).filter(x=>x!==id);save()}
async function rejectReq(id){
  if(isUuid(id)){const{error}=await sb.from('amistades').delete().eq('de',id).eq('a',S.uid);if(error){cloudErr();return}await sincAmistades();return}
  S.reqIn=(S.reqIn||[]).filter(x=>x!==id);save()}
const SV={"o": "<circle cx=\"24\" cy=\"24\" r=\"21.5\" fill=\"#e8b83a\" stroke=\"#1d2a44\" stroke-width=\"2.2\"/><circle cx=\"24\" cy=\"24\" r=\"17.4\" fill=\"#f6d869\" stroke=\"#1d2a44\" stroke-width=\"1.3\"/><circle cx=\"24\" cy=\"24\" r=\"11.6\" fill=\"none\" stroke=\"#b5801a\" stroke-width=\"2.4\" stroke-dasharray=\"2.3 2.7\"/><circle cx=\"24\" cy=\"24\" r=\"6.2\" fill=\"#e8b83a\" stroke=\"#1d2a44\" stroke-width=\"1.6\"/>", "c": "<path d=\"M9.6 7.6H38.4C38.4 19.4 32.8 25.4 24 25.4S9.6 19.4 9.6 7.6Z\" fill=\"#c1403a\" stroke=\"#1d2a44\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n<path d=\"M11.2 13.6C18 17.4 30 17.4 36.8 13.6\" fill=\"none\" stroke=\"#f1c24a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>\n<ellipse cx=\"24\" cy=\"7.6\" rx=\"14.4\" ry=\"3.3\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"2\"/>\n<path d=\"M21.2 25 H26.8 L26.2 36.6 H21.8Z\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"2\" stroke-linejoin=\"round\"/>\n<ellipse cx=\"24\" cy=\"30.4\" rx=\"5.8\" ry=\"2.4\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"1.9\"/>\n<path d=\"M12.4 44C12.4 39.4 17.4 36.4 24 36.4S35.6 39.4 35.6 44Z\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>", "e": "<path d=\"M24 1.8C25.6 6.6 27.2 11 27.2 16.6V32H20.8V16.6C20.8 11 22.4 6.6 24 1.8Z\" fill=\"#d9e0ea\" stroke=\"#1d2a44\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n<path d=\"M24 9V29\" stroke=\"#8c97a8\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n<path d=\"M11 30.6C13.6 35.8 20 35.4 24 33.6 28 35.4 34.4 35.8 37 30.6\" fill=\"none\" stroke=\"#1d2a44\" stroke-width=\"6.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M11 30.6C13.6 35.8 20 35.4 24 33.6 28 35.4 34.4 35.8 37 30.6\" fill=\"none\" stroke=\"#f1c24a\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<rect x=\"21.9\" y=\"34.4\" width=\"4.2\" height=\"8\" rx=\"1.2\" fill=\"#9a6428\" stroke=\"#1d2a44\" stroke-width=\"2\"/>\n<circle cx=\"24\" cy=\"44.6\" r=\"2.6\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"2\"/>", "b": "<g transform=\"translate(24 0) scale(1.12 1) translate(-24 0)\"><clipPath id=\"CPID\"><path d=\"M24 2.2C26.2 10 29.6 20 31.2 29.6 32.4 38 29.2 46 24 46 18.8 46 15.6 38 16.8 29.6 18.4 20 21.8 10 24 2.2Z\"/></clipPath>\n<path d=\"M24 2.2C26.2 10 29.6 20 31.2 29.6 32.4 38 29.2 46 24 46 18.8 46 15.6 38 16.8 29.6 18.4 20 21.8 10 24 2.2Z\" fill=\"#b07a40\"/>\n<g clip-path=\"url(#CPID)\"><path d=\"M12 21L36 14V21L12 28Z\" fill=\"#f1c24a\" stroke=\"#1d2a44\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M12 34.4L36 27.4V34.4L12 41.4Z\" fill=\"#c1403a\" stroke=\"#1d2a44\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></g>\n<path d=\"M24 2.2C26.2 10 29.6 20 31.2 29.6 32.4 38 29.2 46 24 46 18.8 46 15.6 38 16.8 29.6 18.4 20 21.8 10 24 2.2Z\" fill=\"none\" stroke=\"#1d2a44\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n<path d=\"M22 12C21 19 19.6 25 19.4 31\" fill=\"none\" stroke=\"#d9a468\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n<path d=\"M26.8 14.6C29.4 12 33 12 34.8 13.8 32.8 16.2 29.4 16.6 27 15.8Z\" fill=\"#6aa23c\" stroke=\"#1d2a44\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n<path d=\"M20.6 24.6C18 22.4 14.6 22.6 12.8 24.4 14.8 26.8 18.2 27.2 20.6 26.4Z\" fill=\"#6aa23c\" stroke=\"#1d2a44\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/></g>"};
const SUITSVG={o:'<use href="#su-o"/>',c:'<use href="#su-c"/>',e:'<use href="#su-e"/>',b:'<use href="#su-b"/>'};
const art=k=>SUITSVG[k];


const corners=(h,a)=>[['tl','o',0],['tr','c',0],['bl','e',0],['br','b',0]].map(([p,k,r])=>'<svg class="cn4 '+p+'" style="width:'+h+'px;height:'+h+'px" viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(24 24)'+(r?' rotate('+r+') scale(.9)':'')+' translate(-24 -24)">'+art(k)+'</g></svg>').join('');
const fan=()=>'<div class="fan">'+['oros','copas','espadas','bastos'].map((n,i)=>'<div class="ac"><img alt="As de '+n+'" draggable="false" src="'+ASES[i]+'"></div>').join('')+'</div>';
const suit=(k,s)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 48 48" aria-hidden="true">'+art(k)+'</svg>';
const suits=s=>'<span style="display:inline-flex;gap:12px">'+['o','c','e','b'].map(k=>suit(k,s)).join('')+'</span>';
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const LEAGUES=[['Marco I',0],['Marco II',5],['Marco III',10],['Marco IV',20],['Marco V',35],['Marco VI',50],['Marco VII',75],['Marco VIII',100],['Marco IX',150],['Marco X',250]]; /* ya no son ligas: marcos de avatar; el 2º número = victorias para desbloquear */
const LCOL=['#9a7b5a','#6f9a68','#4a9ccf','#3f6fd0','#8a5cd0','#d0703a','#c0392b','#c89a2b','#2cb0a4','#e8b81c'];
const lgOf=t=>{let k=0;LEAGUES.forEach((l,i)=>{if(t>=l[1])k=i});return k};
const IND=[0,0,3,5,7,10,12],PAR=[0,0,2,4,6,8,10],bon=(T,n)=>T[Math.min(n,6)]||0;
const TICON='<path d="M7 3h10v6a5 5 0 0 1-10 0z" fill="#e0b04a" stroke="#7a5a10" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6" fill="none" stroke="#7a5a10" stroke-width="1.5"/><path d="M12 14v4M8 21h8M9 18h6" stroke="#7a5a10" stroke-width="2" stroke-linecap="round"/>';
const AMARRACO_IMG='img/amarraco.webp';
const trIcon=s=>'<img class="amr" src="'+AMARRACO_IMG+'" width="'+s+'" height="'+s+'" alt="" aria-hidden="true" draggable="false" style="flex:0 0 auto;display:inline-block;vertical-align:middle;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45)) drop-shadow(0 0 3px rgba(255,214,110,.55))">';
const lgBadge=(i,s)=>lgEmblem(i,Math.round(s*1.7));
const rankHTML=(p,s)=>'<span class="rk">'+lgBadge(p.lg,s)+'<span>'+LEAGUES[p.lg][0]+'</span><span class="tr">'+trIcon(s-4)+fmt(p.tr)+'</span></span>';
const LV=['Bronce','Plata','Oro','Rubí','Diamante','Leyenda'],SPEC=7;
const FAM=[
{id:'rc',name:'Rachas',desc:'Qué alguien me pare',goals:[2,3,5,6,8,10],val:s=>s.best,req:g=>'Gana '+g+' partidas seguidas'},
{id:'vw',name:'Victorias',desc:'Cada victoria cuenta.',goals:[3,10,25,50,100,150],val:s=>s.w,req:g=>'Gana '+g+' partidas'},
{id:'pr',name:'Parejas',desc:'Juntos somos imparables',goals:[3,8,20,35,60,90],val:s=>s.pairW,req:g=>'Gana '+g+' partidas con la misma pareja*',notaF:p=>parejaNota(p)},
{id:'od',name:'Órdagos',desc:'Todo o nada',goals:[1,3,8,15,30,50],val:s=>s.ord,req:g=>'Gana '+g+(g>1?' órdagos':' órdago')},
{id:'vd',name:'Verdugo',desc:'No es nada personal',goals:[3,8,20,40,75,110],val:s=>s.oppW,req:g=>'Vence '+g+' veces al mismo rival'},
{id:'paz',name:'Palizón',desc:'Nunca hubo opción',goals:[1,3,6,12,20,35],val:s=>s.paz,req:g=>'Gana '+g+(g>1?' vacas':' vaca')+' dejando al rival en 0 juegos*',nota:'Mínimo 3 juegos en la vaca'},
{id:'rev',name:'Revancha',desc:'Lo que sube, baja',goals:[2,5,10,20,40,60],val:s=>s.rev,req:g=>'Gana '+g+(g>1?' veces':' vez')+' a la pareja que te ganó la partida anterior'},
{id:'soc',name:'Social',desc:'Cuantos más, mejor',goals:[1,3,5,8,12,15],val:s=>s.soc,req:g=>'Ten '+g+(g>1?' amigos':' amigo')+' en la biblioteca'}];
const VER_PISTAS=false; // true = modo recordatorio (se ve cómo se consigue cada medalla especial); false = versión final (solo huecos vacíos)
const SEC=[
{id:'prim',name:'Primera partida',desc:'El comienzo de todo gran jugador',req:'Gana tu primera partida'},
{id:'noct',name:'Noctámbulo',desc:'Las mejores partidas son de madrugada.',req:'Gana una partida entre las 00:00 y las 08:00'},
{id:'res',name:'Resurrección',desc:'No estaba muerto',req:'Gana un juego yendo con 5 puntos o menos y el rival a 5 puntos o menos de ganar*',nota:'El juego debe ser de 30 puntos como mínimo'},
{id:'pal',name:'¿Hay rival?',desc:'Así me aburro',req:'Gana un juego dejando al rival en 0 puntos'},
{id:'rom',name:'Rompe rachas',desc:'Para que os relajéis',req:'Gana a una pareja que llevaba 5 o más victorias seguidas'}];
const lvl=(p,k)=>(p.md[k]||{lvl:0}).lvl;
/* Especial conseguida (en mi perfil, además reclamada) */
const secOk=(f,p,id)=>{if(!p.sec[id])return false;if(f&&f.id===meId())return !!(((S.claim||{})[f.id]||{})[id]);return true};
const featured=(f,p)=>[...new Set((f.medals||[]).map(id=>String(id).replace(/\d+$/,'')))].map(id=>FAM.find(m=>m.id===id)||SEC.find(m=>m.id===id)).filter(m=>m&&(SEC.includes(m)?secOk(f,p,m.id):effLvl(f,p,m.id)>0)).slice(0,4);
const fmedal=(f,p,m,s)=>SEC.includes(m)?medal(m,SPEC,s):medal(m,effLvl(f,p,m.id),s);
/* E-71 · Medalla del perfil: la que el jugador destaca (f.medals[0]) o, si no ha elegido, la más alta que tenga (entre las normales; si no tiene ninguna, una especial) */
const medAuto=(f,p)=>{let b=null,bl=0;FAM.forEach(m=>{if(m.soon)return;const l=effLvl(f,p,m.id);if(l>bl){bl=l;b=m}});return b||SEC.find(m=>secOk(f,p,m.id))||null};
const medDest=(f,p)=>{const id=String((f.medals||[])[0]||'').replace(/\d+$/,''),m=id?(FAM.find(x=>x.id===id)||SEC.find(x=>x.id===id)):null;
  if(m&&!m.soon&&(SEC.includes(m)?secOk(f,p,m.id):effLvl(f,p,m.id)>0))return m;return medAuto(f,p)};
const medEsDest=(id,p)=>{const yo=S.friends.find(x=>x.id===meId()),d=yo&&medDest(yo,p);return !!d&&d.id===id};
const medMarcar=id=>{const yo=S.friends.find(x=>x.id===meId());if(!yo)return;yo.medals=[id];save();subirResumen()};
function medPerfil(f,p,mine){
  const dm=medDest(f,p),pend=mine&&pendCount(f.id)>0,
    bd=pend?'<span class="mbadge" style="top:-7px;right:-7px" aria-label="Medallas pendientes"></span>':'',
    ch='<span class="rkg" style="position:relative">'+rkSv('<path d="M9 5.5 15.5 12 9 18.5"/>',22,2.2)+bd+'</span>';
  if(dm){const sp=SEC.includes(dm),l=sp?SPEC:effLvl(f,p,dm.id),how=String(sp?dm.req:dm.req(dm.goals[l-1])).replace(/\*+$/,'');
    return '<div class="rkp2 mdp" id="mdrow" role="button" tabindex="0" style="position:relative"><span class="rki">'+medal(dm,l,52)+'</span><span class="rkb2"><span class="rkt"><b>'+esc(dm.name)+'</b></span><small class="rkts">'+esc(how)+'</small></span>'+ch+'</div>'}
  if(mine)return '<div class="rkp2 mdp" id="mdrow" role="button" tabindex="0" style="position:relative"><span class="rkb2"><span class="rkt"><b>Todavía no tienes medallas</b></span><small class="rkts">Toca para ver cómo conseguirlas</small></span>'+ch+'</div>';
  return '<span style="color:var(--mute)">Todavía no tiene medallas.</span>'}
const blank=()=>({tr:0,floor:0,lg:0,peak:0,streak:0,best:0,bestPair:0,w:0,l:0,g:0,pt:{},op:{},people:new Set(),days:{},ord:0,md:{},sec:{},paz:0,rev:0,soc:0,prev:null,last:null});
const mx=(o,k)=>Math.max(0,...Object.values(o).map(r=>r[k]));
const stat=p=>p._st||({w:p.w,best:p.best,pair:p.bestPair,peak:p.peak,people:p.people.size,partners:Object.keys(p.pt).length,oppG:mx(p.op,'g'),oppW:mx(p.op,'w'),pairW:mx(p.pt,'w'),paz:p.paz,rev:p.rev,soc:p.soc,day:Math.max(0,...Object.values(p.days)),ord:p.ord});
const PRUEBA_TROFEOS=false; // SOLO PRUEBAS: da 3.500 amarracos al Jugador 1 (todas las ligas desbloqueadas). Poner false para quitarlo
const PRUEBA_LIGAS=false; // SOLO PRUEBAS: reparte ligas distintas entre los jugadores (Jugador 1 Maestro, 2 Veterano, 3 Leyenda, 4 Aprendiz...). Poner false para quitarlo
const PRUEBA_MEDALLAS=false; // SOLO PRUEBAS: da medallas de todos los niveles al Jugador 1. Poner false para quitarlo
function progress(hist){
  const H=(hist||S.hist).map((h,i)=>[h,i]).sort((a,b)=>a[0].fecha-b[0].fecha||a[1]-b[1]).map(x=>x[0]),P={},pairs={};
  const get=id=>P[id]||(P[id]=blank());
  H.forEach(h=>{
    const day=new Date(h.fecha).toDateString();
    const keys=[0,1].map(i=>[...h.t[i]].sort().join('|')),pre=keys.map(k=>(pairs[k]||{s:0}).s);
    const ps=[0,1].map(i=>{const r=pairs[keys[i]]||(pairs[keys[i]]={s:0});if(!h.inc)r.s=h.w===i?r.s+1:0;return r});
    [0,1].forEach(i=>{const win=h.w===i;
      h.t[i].forEach(id=>{
        const p=get(id),mate=h.t[i].find(x=>x!==id);
        if(!h.inc){p.g++;win?p.w++:p.l++}
        if(!h.inc){const pm=p.pt[mate]||(p.pt[mate]={g:0,w:0,l:0});pm.g++;win?pm.w++:pm.l++}p.people.add(mate);
        h.t[1-i].forEach(o=>{p.people.add(o);if(!h.inc){const r=p.op[o]||(p.op[o]={g:0,w:0,l:0});r.g++;win?r.w++:r.l++}});
        p.days[day]=(p.days[day]||0)+1;
        (h.o||[]).forEach(e=>{if((e.w||[]).includes(id))p.ord++});
        let d=-15,bi=0,bp=0;if(!h.inc){
        if(win){p.streak++;bi=bon(IND,p.streak);bp=bon(PAR,ps[i].s);d=25+bi+bp;p.best=Math.max(p.best,p.streak);p.bestPair=Math.max(p.bestPair,ps[i].s)}else p.streak=0;
        p.lg=Math.max(p.lg,lgOf(p.w));
        p.last={d,bi,bp,win}}
        const un=k=>{if(!p.sec[k])p.sec[k]={t:h.fecha}},ok=keys[1-i];
        if(win&&!h.inc){if(new Date(h.fecha).getHours()<8)un('noct');if(p.prev&&!p.prev.win&&p.prev.opp===ok)p.rev++;if(pre[1-i]>=5)un('rom')}
        if(!h.inc)p.prev={win,opp:ok};
        if(win&&!h.inc)un('prim');if(h.pl&&h.pl[i]>0)un('pal');if(h.rs&&h.rs[i]>0)un('res');if(h.pz&&h.pz[i]>0)p.paz+=h.pz[i];
        const st=stat(p);
        FAM.forEach(m=>{if(m.soon)return;const v=m.val(st),r=p.md[m.id]||(p.md[m.id]={lvl:0,t:[],w:[]});while(r.lvl<m.goals.length&&v>=m.goals[r.lvl]){r.t.push(h.fecha);r.w.push(m.id==='pr'?mate:null);r.lvl++}});
      })})});
  {const nF=live().filter(f=>!f.gen&&f.id!==S.me).length,mS=FAM.find(x=>x.id==='soc');
    live().forEach(f=>{const q=get(f.id);q.soc=nF;f.since=f.since||Date.now();const r=q.md.soc||(q.md.soc={lvl:0,t:[],w:[]});
      while(r.lvl<mS.goals.length&&nF>=mS.goals[r.lvl]){r.t.push(f.since);r.w.push(null);r.lvl++}})}
  if(PRUEBA_MEDALLAS){const _t=live().find(f=>f.name==='Tori')||live()[0];
    if(_t){const q=get(_t.id);
      FAM.forEach(m=>{const n=m.goals.length;q.md[m.id]={lvl:n,t:Array(n).fill(Date.now()),w:Array(n).fill(null)}});
      SEC.forEach(m=>{q.sec[m.id]={t:Date.now()}})}}
  if(PRUEBA_TROFEOS){const _u=live().find(f=>f.name==='Tori')||live()[0];
    if(_u){const q=get(_u.id);q.tr=Math.max(q.tr,3500);q.peak=Math.max(q.peak,q.tr);q.lg=lgOf(q.tr);q.floor=LEAGUES[q.lg][1]}}
  if(PRUEBA_LIGAS){const _T=[1500,800,2400,150,450,1100,3100,260];live().forEach((f,i)=>{const q=get(f.id);q.tr=Math.max(q.tr,_T[i%_T.length]);q.peak=Math.max(q.peak,q.tr);q.lg=lgOf(q.tr);q.floor=LEAGUES[q.lg][1]})}
  return P;
}
const TIERC=[['#b8793f','#7a4a1c'],['#c3cad4','#6d7684'],['#e8b83a','#8a5f12'],['#e2675a','#8c2a20'],['#58c4e8','#1f6a8a'],['#a77be0','#4b2a86'],['#3fc79a','#17604a']];
const MG={
rc:'<path d="M12 1.500c1 4.500 6 6.500 6 12a6 6 0 0 1-12 0c0-2.300 1-3.700 2.200-4.800.2 2 1 3 2.300 3.300-.6-4.300-.5-7.300 1.500-10.500z" fill="#e2632b" stroke="#1d2a44" stroke-width="1.400" stroke-linejoin="round"/><path d="M12 22a3 3 0 0 1-3-3c0-2 2-3 3-5 1 2 3 3 3 5a3 3 0 0 1-3 3z" fill="#ffd54a"/>',
vw:TICON,
pr:'<circle cx="8.500" cy="12" r="6" fill="none" stroke="#1d2a44" stroke-width="2.600"/><circle cx="15.500" cy="12" r="6" fill="none" stroke="#1d2a44" stroke-width="2.600"/>',
od:'<rect x="5.500" y="2.500" width="13" height="19" rx="2.500" fill="#f6efdc" stroke="#1d2a44" stroke-width="1.700"/><text x="12" y="17.500" text-anchor="middle" font-size="15" font-weight="900" font-family="Literata,Georgia,serif" fill="#b3392f">!</text>',
fi:'<path d="M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 6-8 11-8 11z" fill="#d9453b" stroke="#1d2a44" stroke-width="1.500" stroke-linejoin="round"/>',
prim:'<rect x="5.5" y="2.5" width="13" height="19" rx="2.5" fill="#f6efdc" stroke="#1d2a44" stroke-width="1.7"/><circle cx="12" cy="13" r="4.2" fill="#ffd54a" stroke="#1d2a44" stroke-width="1.4"/><path d="M19 1.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#ffd54a" stroke="#1d2a44" stroke-width="1" stroke-linejoin="round"/>',
noct:'<path d="M16 3a9.500 9.500 0 1 0 5 16.500A8 8 0 0 1 16 3z" fill="#ffe27a" stroke="#1d2a44" stroke-width="1.400" stroke-linejoin="round"/>',
rev:'<path d="M4 9h13l-3-3M20 15H7l3 3" fill="none" stroke="#1d2a44" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
rom:'<path d="M13 1.500L5 13h6l-1 9.500L19 10h-6.500z" fill="#ffd54a" stroke="#1d2a44" stroke-width="1.400" stroke-linejoin="round"/>',
vd:'<path d="M12 1.500l2.200 3.300V14h-4.400V4.800z" fill="#d9e0ea" stroke="#1d2a44" stroke-width="1.400" stroke-linejoin="round"/><path d="M6 15h12M12 15v7" stroke="#1d2a44" stroke-width="2.600" stroke-linecap="round"/>',
paz:'<path d="M12 2l2.900 6.300 6.800.7-5.100 4.600 1.500 6.700L12 16.800 5.900 20.300l1.500-6.700L2.300 9l6.800-.7z" fill="#ffd54a" stroke="#1d2a44" stroke-width="1.400" stroke-linejoin="round"/>',
pal:'<text x="12" y="18.500" text-anchor="middle" font-size="19" font-weight="900" font-family="Literata,Georgia,serif" fill="#1d2a44">0</text>',
xrem:'<path d="M4.500 12a7.500 7.500 0 1 1 2.700 5.800" fill="none" stroke="#1d2a44" stroke-width="2.600" stroke-linecap="round"/><path d="M2.500 8.500l2.500 4.500 4.200-3" fill="none" stroke="#1d2a44" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'};
const medalSVG=(m,l,s)=>{const c=TIERC[Math.max(0,l-1)];
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 48 48" aria-hidden="true" style="flex:0 0 auto'+(l?'':';filter:grayscale(1) brightness(.7);opacity:.5')+'"><path d="M15 30l-4 16 9-4 4 5 4-5 9 4-4-16z" fill="'+c[1]+'"/><circle cx="24" cy="21" r="18" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="2.5"/><circle cx="24" cy="21" r="14" fill="rgba(255,255,255,.22)" stroke="'+c[1]+'" stroke-width="1.400" stroke-dasharray="2 2"/><g transform="translate(24 21) scale(.84) translate(-12 -12)">'+MG[m.id]+'</g></svg>'};
const MPOS=[[49.73, 58.95, 42.76], [49.9, 53.71, 40.63], [49.79, 60.99, 38.92], [50.04, 56.08, 38.3], [49.86, 55.94, 39.02], [49.73, 55.47, 32.01]],MSYM=['rc','vw','pr','od','vd','soc','paz','rev'];
/* Medallas especiales con marco propio (escudo con dragones): el símbolo va DEBAJO del marco y se coloca en su hueco central */
const SPECIMG={prim:'left:28%;top:30.8%;width:44%;height:44%',noct:'left:28%;top:30.8%;width:44%;height:44%',res:'left:28%;top:30.8%;width:44%;height:44%',pal:'left:28%;top:30.8%;width:44%;height:44%',rom:'left:28%;top:30.8%;width:44%;height:44%'};
const medal=(m,l,s)=>{
  if(SPECIMG[m.id])return '<span class="mdl'+(l?'':' off')+'" style="width:'+s+'px;height:'+s+'px" aria-hidden="true"><i class="ms-'+m.id+'" style="'+SPECIMG[m.id]+'"></i><i class="mf mfS"></i></span>';
  if(!MSYM.includes(m.id))return medalSVG(m,l,s);
  const t=Math.min(6,Math.max(1,l)),p=MPOS[t-1];
  return '<span class="mdl'+(l?'':' off')+'" style="width:'+s+'px;height:'+s+'px" aria-hidden="true"><i class="ms-'+m.id+'" style="left:'+(p[0]-p[2]/2)+'%;top:'+(p[1]-p[2]/2)+'%;width:'+p[2]+'%;height:'+p[2]+'%"></i><i class="mf mf'+t+'"></i></span>'};
/* Botón «Reclamar medalla»: un tono por nivel (Bronce, Plata, Oro, Rubí, Diamante, Leyenda, Especial) que destaca sobre el fondo azul */
const RCLC=[['#cf8a4a','#94582a','#6b3c15','#fff3df','0 1px 1px rgba(0,0,0,.6)','#e8bd55'],
['#e3e8f0','#aab3c2','#7a8494','#14203a','0 1px 0 rgba(255,255,255,.55)','#e8bd55'],
['#f5cf55','#d9a01c','#a8730b','#2a1c05','0 1px 0 rgba(255,240,170,.6)','#fff1b8'],
['#dd4455','#aa1a2e','#7a0f1f','#fff3d1','0 1px 1px rgba(0,0,0,.6)','#e8bd55'],
['#69d4f2','#2e9fca','#1b6f94','#05243a','0 1px 0 rgba(255,255,255,.45)','#e8bd55'],
['#b890ec','#8153c8','#56299c','#ffffff','0 1px 1px rgba(0,0,0,.6)','#e8bd55'],
['#46d6a6','#22a077','#156548','#04281d','0 1px 0 rgba(255,255,255,.4)','#e8bd55']];
const rclStyle=i=>{const c=RCLC[Math.min(6,Math.max(0,i))];return ' style="--b1:'+c[0]+';--b2:'+c[1]+';--b3:'+c[2]+';--tx:'+c[3]+';--ts:'+c[4]+';--bd:'+c[5]+'"'};
const medalLbl=(m,l)=>l>=SPEC?'Especial':l?LV[l-1]:(m.soon?'Próximamente':'Sin conseguir');
const dFmt=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
let view='welcome',AUTH=null,PEND=null; // AUTH: null (sin sesión) | 'user' (con sesión)
function go(v){if(typeof LST!=='undefined')Object.values(LST).forEach(t=>{t.q=''}); /* E-114: los buscadores de ligas y torneos se vacían al cambiar de pantalla */
  const tb=document.getElementById('tabbar');if(tb&&getComputedStyle(tb).display!=='none')document.querySelectorAll('.ov.c:not(.vic):not(.uxt):not(.tpage)').forEach(e=>e.remove()); /* E-112: con la barra visible, los menús pequeños se cierran al cambiar de pantalla */
  view=v;draw();
  if(v==='friends'&&AUTH==='user')sincAmistades().then(c=>{if(c&&view==='friends'&&!document.querySelector('.ov'))draw()}).catch(()=>{})}

const LINK='https://claude.ai/artifact/FoGPeowTnPteSYA5siL7xE';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/')))));
const cfgOf=c=>({meta:Math.min(META_MAX,+(c||{}).meta||40),juegos:+(c||{}).juegos||3,vacas:+(c||{}).vacas||3});
function showLink(url){
  const d=document.createElement('div');d.className='ov c';
  d.innerHTML='<div class="mp"><textarea id="dl" rows="5"></textarea><div class="row"><button class="ghost" id="dc">Cerrar</button><button id="dk">Copiar texto</button></div></div>';
  const t=d.querySelector('#dl');t.value=url;t.onfocus=()=>t.select();document.body.appendChild(d);
  d.querySelector('#dc').onclick=()=>d.remove();
  d.querySelector('#dk').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(url)}catch(x){t.focus();t.select();try{document.execCommand('copy')}catch(y){}}b.textContent='¡Copiado!'};
}
function sendMsg(o){showLink(LINK+'#'+enc(o))}
const oe=e=>[...e.w,...e.l].map(fname);
function shareResult(r){sendMsg({k:'r',i:r.id,n:[...r.t[0],...r.t[1]].map(fname),w:r.w,c:r.cfg,f:r.fecha,x:(r.o||[]).map(oe)},'Resultado de la partida de mus:')}
function importBackup(o){
  const names=(o.a||[]).map(x=>String(x).slice(0,16)),del=new Set(o.d||[]);
  const rows=(o.h||[]).filter(r=>Array.isArray(r)&&r.length>=10&&r.slice(0,4).every(i=>names[i]!==undefined));
  const have=new Set(S.hist.map(h=>h.id)),nr=rows.filter(r=>!have.has(String(r[6])));
  const nf=names.filter(n=>!S.friends.some(f=>f.name.toLowerCase()===n.toLowerCase())).length;
  if(!nr.length&&!nf){dlg('Esta copia no trae nada nuevo: ya lo tienes todo.',{});return}
  dlg('¿Restaurar la copia? Se añadirán '+nr.length+' partidas y '+nf+' amigos nuevos. No se borra nada de lo que ya tienes.',{cancel:1,ok:'Restaurar'},()=>{
    const ids=names.map((n,i)=>{let f=S.friends.find(x=>x.name.toLowerCase()===n.toLowerCase());if(!f){f={id:'f'+uid(),name:n,deleted:del.has(i),medals:Array.isArray(((o.v||[])[i]||[])[0])?o.v[i][0].filter(x=>typeof x==='string').slice(0,4):[]};S.friends.push(f)}return f.id});
    nr.forEach(r=>S.hist.push({id:String(r[6]),t:[[ids[r[0]],ids[r[1]]],[ids[r[2]],ids[r[3]]]],w:r[4]===1?1:0,cfg:cfgOf({meta:r[7],juegos:r[8],vacas:r[9]}),fecha:+r[5]||Date.now(),o:(Array.isArray(r[10])?r[10]:[]).filter(e=>Array.isArray(e)&&e.length===4&&e.every(i=>ids[i]!==undefined)).map(e=>({w:[ids[e[0]],ids[e[1]]],l:[ids[e[2]],ids[e[3]]]}))}));
    save();go('home')});
}
const ordIn=x=>(Array.isArray(x)?x:[]).filter(e=>Array.isArray(e)&&e.length===4).map(e=>{const d=e.map(friendId);return{w:[d[0],d[1]],l:[d[2],d[3]]}});
function friendId(n){n=String(n).trim().slice(0,NAME_MAX)||'Jugador';let f=S.friends.find(x=>x.name.toLowerCase()===n.toLowerCase());if(!f){f={id:'f'+uid(),name:n,medals:[]};S.friends.push(f)}else f.deleted=false;return f.id}
function tryImport(t,auto){
  let o;try{o=dec(String(t).trim().split(/\s+/).pop().split('#').pop())}catch(e){}
  if(o&&o.k==='b'){importBackup(o);return}
  if(!o||!o.k||!Array.isArray(o.n)||o.n.length!==4){if(!auto)dlg('El código no es válido.',{});return}
  S.seen=S.seen||[];const key=o.k+o.i;
  if(auto&&S.seen.includes(key))return;
  const mark=()=>{S.seen=[...S.seen,key].slice(-30)},nm=o.n.map(x=>String(x).slice(0,16));
  if(o.k==='r'){
    const w=o.w===1?1:0;
    if(S.hist.some(h=>h.id===o.i)){mark();save();dlg('Este resultado ya estaba en tu historial.',{});return}
    dlg('¿Añadir este resultado al historial? Ganan '+nm[w*2]+' y '+nm[w*2+1]+'.',{cancel:1,ok:'Añadir'},()=>{
      const d=nm.map(friendId),rc={id:o.i,t:[[d[0],d[1]],[d[2],d[3]]],w,cfg:cfgOf(o.c),fecha:+o.f||Date.now(),o:ordIn(o.x)};S.hist.push(rc);mark();save();go('home')});
  }else if(o.k==='p'&&o.s){
    dlg('Te han pasado una partida: '+nm[0]+' y '+nm[1]+' contra '+nm[2]+' y '+nm[3]+'.'+(S.game?' Sustituirá la partida que tienes ahora.':''),{cancel:1,ok:'Cargar'},()=>{
      const d=nm.map(friendId),n2=a=>[0,1].map(i=>+(a||[])[i]||0),mesa={};
      ['G','C','P','J'].forEach(l=>{const v=+(o.s.mesa||{})[l];if(v>0)mesa[l]=v});
      S.cfg=cfgOf(o.c);S.game={id:String(o.i),p:d,pts:n2(o.s.pts),jg:n2(o.s.jg),vc:n2(o.s.vc),mesa,hist:[],ord:ordIn(o.x),am:o.a?1:0,tn:Array.isArray(o.tn)?o.tn.slice(0,2).map(x=>String(x).slice(0,TEAM_MAX)):['','']};mark();save();go('game')});
  }
}
function dlg(text,o,cb){
  const d=document.createElement('div');d.className='ov c';
  d.innerHTML='<div class="mp"><b></b>'+(o.input!==undefined?(o.area?'<textarea id="dl" rows="7"></textarea>':'<input id="dl">'):'')+'<div class="row">'+(o.cancel?'<button class="ghost'+(o.cr?' cr2':'')+'" id="dc">'+(o.no||'Cancelar')+'</button>':'')+'<button id="dk"'+(o.cr?' class="cr"':'')+'>'+(o.ok||'Aceptar')+'</button></div></div>';
  d.querySelector('b').textContent=text;
  const inp=d.querySelector('#dl');if(inp)inp.value=o.input;
  document.body.appendChild(d);
  const close=v=>{d.remove();if(v&&cb)cb(inp?inp.value:true)};
  d.querySelector('#dk').onclick=()=>close(true);
  const c=d.querySelector('#dc');if(c)c.onclick=()=>close(false);
}
/* ===== Acceso: sesión o invitado ===== */
const PLK='<svg class="plk" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9.5" rx="2.2" fill="currentColor" fill-opacity=".25"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
/* ===== Cuentas (diseño listo para la base de datos) =====
   Todo el acceso pasa por el objeto API. Hoy SIMULA el servidor en este dispositivo (SIMULAR=true) para poder ver y probar el diseño;
   cuando llegue la base de datos solo hay que sustituir los cuatro métodos de API (registrar, entrar, recuperar, salir) y poner SIMULAR=false */
const SIMULAR=false; // SOLO PRUEBAS: cuentas simuladas en este dispositivo y botón de «confirmar correo» sin correo real. Poner false al conectar la base de datos
const KEY_SES='mus-sesion'; // solo una marca de «sesión iniciada» en este dispositivo (sin correo ni contraseña)
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,PASS_MIN=6;
const SB_URL='https://ksxrjrnecjilntkefltm.supabase.co',SB_KEY='sb_publishable_J121b3gCkI5P1UI5my-k-Q_R5dwTOea'; // claves públicas: la seguridad la ponen las reglas (RLS) de la base de datos
const HASH0=location.hash,SEARCH0=location.search; // se guardan antes de que la librería lea (y borre) los datos del enlace del correo
/* ===== E-21 · Bloque 4: funciones nativas SOLO si la app va empaquetada con Capacitor. En la PWA/navegador NAT.on es false y todo sigue como siempre ===== */
const WEB_BASE='https://atorijavalle260502.github.io/MUS/'; // la web pública (privacidad, términos, soporte y destino de los correos)
const NAT=(()=>{let on=false;try{const C=window.Capacitor;on=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform())}catch(e){}
  return{on,plug:n=>{try{const P=window.Capacitor&&window.Capacitor.Plugins;return on&&P&&P[n]||null}catch(e){return null}}}})();
const APP_URL=NAT.on?WEB_BASE:location.protocol==='https:'?location.origin+location.pathname.replace(/[^\/]*$/,''):undefined; // a dónde vuelve el enlace del correo (la propia app, p. ej. https://…github.io/MUS/); debe estar en «Redirect URLs» de Supabase
/* Vibración: en la app, motor háptico nativo (iOS no tiene navigator.vibrate); en la PWA, como siempre */
function haptico(ev){
  try{const H=NAT.plug('Haptics');
    if(H){if(ev==='v')H.notification({type:'SUCCESS'});else H.impact({style:'HEAVY'});return}}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate(ev==='v'?[120,60,120,60,200]:200)}catch(e){}}
/* Compartir con la hoja nativa (solo en la app). Devuelve true si la ha lanzado */
function compartirNat(texto){const Sh=NAT.plug('Share');if(!Sh)return false;try{const r=Sh.share({text:texto});if(r&&r.catch)r.catch(()=>{});return true}catch(e){return false}}
/* Pantalla siempre encendida mientras hay una partida en pantalla (solo en la app) */
let WAKE_ON=false;
function wakeSync(){const K=NAT.plug('KeepAwake');if(!K)return;const want=view==='game'&&document.visibilityState!=='hidden';if(want===WAKE_ON)return;WAKE_ON=want;
  try{const r=want?K.keepAwake():K.allowSleep();if(r&&r.catch)r.catch(()=>{WAKE_ON=!want})}catch(e){WAKE_ON=!want}}
document.addEventListener('visibilitychange',()=>{WAKE_ON=false;wakeSync()});
/* Enlaces: en la app abren la web pública en el navegador del sistema (Safari integrado), no dentro de la app */
function abrirWeb(h){const u=/^https?:/i.test(h)?h:WEB_BASE+h.replace(/^\.?\//,'');const B=NAT.plug('Browser');
  try{if(B){const r=B.open({url:u});if(r&&r.catch)r.catch(()=>{});return}}catch(e){}
  try{window.open(u,'_blank','noopener')}catch(e){location.href=u}}
document.addEventListener('click',e=>{if(!NAT.on)return;const a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;
  const h=a.getAttribute('href')||'';if(/^(privacidad|terminos|soporte|licencias|confirmar)\.html(#.*)?$/i.test(h)||/^https?:/i.test(h)){e.preventDefault();abrirWeb(h)}},true);
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const errAuth=e=>{const m=String((e&&e.message)||''),c=String((e&&e.code)||'');
  if(/invalid login|invalid_credentials/i.test(m+c))return'Correo o contraseña incorrectos.';
  if(/already registered|user_already_exists/i.test(m+c))return'Ya existe un perfil con ese correo.';
  if(/weak_password|at least/i.test(m+c))return'La contraseña debe tener al menos '+PASS_MIN+' caracteres.';
  if(/rate.?limit/i.test(m+c))return'Se han enviado demasiados correos. Espera un rato e inténtalo de nuevo.';
  return'No se ha podido completar. Revisa tu conexión e inténtalo de nuevo.'};
const API={
  /* Crea la cuenta y envía el correo de confirmación → {ok} | {error} */
  async registrar(email,pw){try{const{data,error}=await sb.auth.signUp({email,password:pw,options:APP_URL?{emailRedirectTo:APP_URL}:{}});
    if(error)return{error:errAuth(error)};
    if(data&&data.user&&Array.isArray(data.user.identities)&&!data.user.identities.length)return{error:'Ya existe un perfil con ese correo.'};
    return{ok:true}}catch(e){return{error:errAuth(e)}}},
  /* Comprueba correo y contraseña → {ok} | {error} | {pendiente:true} (correo sin confirmar) */
  async entrar(email,pw){try{const{error}=await sb.auth.signInWithPassword({email,password:pw});
    if(error){if(/not confirmed|email_not_confirmed/i.test(String(error.message)+String(error.code)))return{pendiente:true};return{error:errAuth(error)}}
    return{ok:true}}catch(e){return{error:errAuth(e)}}},
  /* Recuperar contraseña. Primero pregunta a la base de datos (función estado_correo) si el correo tiene perfil:
     → {noexiste:true}      no hay perfil con ese correo (no se envía nada)
     → {sinconfirmar:true}  el perfil existe pero el correo no está confirmado (se reenvía el correo de confirmación)
     → {ok:true}            se ha enviado el enlace para elegir otra contraseña
     → {error}              fallo de conexión o del servidor */
  async recuperar(email){try{
    const{data:est,error:e1}=await sb.rpc('estado_correo',{p_email:email});
    if(e1)return{error:errAuth(e1)};
    if(est==='no')return{noexiste:true};
    if(est==='sin_confirmar'){try{await sb.auth.resend({type:'signup',email,options:APP_URL?{emailRedirectTo:APP_URL}:{}})}catch(e){}return{sinconfirmar:true}}
    const{error}=await sb.auth.resetPasswordForEmail(email,APP_URL?{redirectTo:APP_URL}:{});
    if(error)return{error:errAuth(error)};
    return{ok:true}}catch(e){return{error:errAuth(e)}}},
  async salir(){try{await sb.auth.signOut()}catch(e){}},
  /* Borra mi cuenta con la función SQL eliminar_mi_cuenta() (solo borra a quien la llama) → {ok} | {error} */
  async eliminarCuenta(){try{await fotosBorrar();const{error}=await sb.rpc('eliminar_mi_cuenta');if(error)return{error:errTxt(error)};return{ok:true}}catch(e){return{error:'Excepción: '+(e&&e.message||e)}}},
  async confirmarSim(email){}
};
/* Sesión recordada en este dispositivo: al abrir la app entra sola. Solo se guarda que hay sesión, ningún dato escrito. Con la base de datos se guardará el token de sesión */
const sesionGuardada=()=>false; // la sesión la guarda la librería de Supabase
const recordarSesion=()=>{};
const olvidarSesion=()=>{API.salir()};

/* Ventana de acceso: modo 'in' (Iniciar sesión) o 'up' (Crear perfil); mismo menú con correo, contraseña y Aceptar */
function authDlg(modo,prefill){
  window.__entNo=1; /* quien inicia sesión entra a Inicio sin animación */
  const up=modo==='up',d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>'+(up?'Crear perfil':'Iniciar sesión')+'</b>'
   +'<label class="alb" for="ae">Correo electrónico</label><input id="ae" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="nombre@correo.com">'
   +'<label class="alb" for="ap">Contraseña</label><input id="ap" type="password" autocomplete="'+(up?'new-password':'current-password')+'" placeholder="'+(up&&!SIMULAR?'Mínimo '+PASS_MIN+' caracteres':'Tu contraseña')+'">'
   +(up?'<label class="alb" for="ap2">Repetir contraseña</label><input id="ap2" type="password" autocomplete="new-password" placeholder="Escríbela otra vez">':'')
+(up?'<label class="alb" for="at" style="display:flex!important;flex-direction:row!important;text-align:left;gap:10px;align-items:flex-start;margin-top:12px;font-size:14px;line-height:1.35"><input id="at" type="checkbox" style="width:22px;height:22px;flex:0 0 auto;margin:1px 0 0"><span>He leído y acepto los <a class="plink" href="terminos.html" target="_blank" rel="noopener">Términos de uso y normas</a> y la <a class="plink" href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a>.</span></label>':'')
   +(up?'':'<button type="button" class="alk" id="af" style="background:none">¿Has olvidado tu contraseña?</button>')
   +(up?'':'<button type="button" class="alk" id="an" style="background:none">¿No tienes perfil? Crear perfil</button>')
   +'<p class="aerr" id="aer" role="alert"></p>'
   +'<div class="row"><button class="ghost cr2" id="dc">Cancelar</button><button id="dk" class="cr">Aceptar</button></div></div>';
  document.body.appendChild(d);
  const E=d.querySelector('#ae'),P=d.querySelector('#ap'),R=d.querySelector('#aer'),K=d.querySelector('#dk');
  const P2=d.querySelector('#ap2'),T=d.querySelector('#at');
  if(prefill)E.value=prefill;ojoPass(P);if(P2)ojoPass(P2);
  const err=t=>{R.textContent=t||''},close=()=>d.remove();
  d.querySelector('#dc').onclick=close;
  const N=d.querySelector('#an');if(N)N.onclick=()=>{const m=E.value.trim();close();authDlg('up',m)};
  const F=d.querySelector('#af');if(F)F.onclick=()=>{const m=E.value.trim().toLowerCase();close();recuperarDlg(m)};
  const enviar=async()=>{
    const m=E.value.trim().toLowerCase(),p=P.value;err('');
if(up&&!T.checked){err('Para crear tu perfil, acepta los términos y la política de privacidad.');return}
    if(!SIMULAR){ // en la simulación vale cualquier cosa
      if(!EMAIL_RE.test(m)){err('Escribe un correo electrónico válido.');E.focus();return}
      if(!p){err('Escribe tu contraseña.');P.focus();return}
      if(up&&p.length<PASS_MIN){err('La contraseña debe tener al menos '+PASS_MIN+' caracteres.');P.focus();return}
      if(up&&!P2.value){err('Repite la contraseña.');P2.focus();return}
      if(up&&P2.value!==p){err('Las contraseñas no coinciden.');P2.focus();return}}
    K.disabled=true;
    const r=await (up?API.registrar(m,p):API.entrar(m,p));
    K.disabled=false;
    if(r.error){err(r.error);return}
    close();
    if(up)return confirmarDlg(m);
    if(r.pendiente)return confirmarDlg(m,true);
    await entrarUsuario();
  };
  K.onclick=enviar;
  [E,P,P2].filter(Boolean).forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enviar()}}));
}
/* Aviso de «revisa tu correo»: la cuenta no se activa hasta confirmar el correo */
function confirmarDlg(m,reintento){
  const d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>'+(reintento?'Falta confirmar tu correo':'Confirma tu correo')+'</b>'
   +'<p class="atx"></p>'
   +(SIMULAR?'<p class="asim">Solo pruebas: aún no hay servidor de correo.</p><button type="button" id="ac" class="ghost cr2">Simular que he confirmado</button>':'')
   +'<div class="row"><button id="dk" class="cr">Aceptar</button></div></div>';
  const ps=reintento
    ?['Tu perfil todavía no está activado. Abre el correo que enviamos a '+m+' y pulsa el enlace.','Se abre una página con un botón «Aceptar»: púlsalo para confirmar. Después vuelve a la app e inicia sesión.','¿No lo encuentras? Mira en la carpeta de spam.']
    :['Te hemos enviado un correo a '+m+' para activar tu perfil.','Abre el enlace: se abre una página con un botón «Aceptar». Púlsalo para confirmar y después vuelve a la app e inicia sesión.','¿No te llega? Mira en la carpeta de spam.'];
  const box=d.querySelector('.atx'),pad=box.parentNode;
  ps.forEach(t=>{const e=document.createElement('p');e.className='atx just';e.textContent=t;pad.insertBefore(e,box)});box.remove();
  document.body.appendChild(d);
  d.querySelector('#dk').onclick=()=>d.remove();
  const c=d.querySelector('#ac');if(c)c.onclick=async()=>{await API.confirmarSim(m);d.remove();dlg('Correo confirmado. Ya puedes iniciar sesión.',{ok:'Iniciar sesión'},()=>authDlg('in',m))};
}
/* Ayuda y contacto (guía 1.2 de Apple: contacto publicado dentro de la app) */
const CONTACTO='contadordemus26@gmail.com';
function contactoDlg(){
const d=document.createElement('div');d.className='ov c auth';
d.innerHTML='<div class="mp"><b>Ayuda y contacto</b><p class="atx just">¿Tienes una duda, un problema o quieres avisar de un nombre o un comportamiento inadecuado? Escríbenos y lo revisaremos lo antes posible.</p><p class="atx" id="cmail" style="font-weight:700;user-select:all;-webkit-user-select:all"></p>'
+'<button type="button" class="alk" id="cm">Abrir el correo</button><p class="aerr" id="aer" style="color:#a9d6ff"></p>'
+'<div class="row"><button class="ghost cr2" id="dc">Cerrar</button><button id="dk" class="cr">Copiar correo</button></div></div>';
document.body.appendChild(d);d.querySelector('#cmail').textContent=CONTACTO;
const R=d.querySelector('#aer');
d.querySelector('#dc').onclick=()=>d.remove();
d.querySelector('#cm').onclick=()=>{location.href='mailto:'+CONTACTO+'?subject='+encodeURIComponent('MUS · ayuda')};
d.querySelector('#dk').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(CONTACTO);ok=true}catch(e){}
if(!ok){try{const r=document.createRange();r.selectNodeContents(d.querySelector('#cmail'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);ok=document.execCommand('copy')}catch(e){}}
R.textContent=ok?'Correo copiado.':'Mantén pulsado el correo para copiarlo.'}}
/* Denunciar a un jugador (guía 1.2 de Apple: mecanismo de denuncia). Lo recibe el responsable; no se avisa al denunciado */
function denunciarDlg(uid,nombre,sala,bloq,despues){
const d=document.createElement('div');d.className='ov c auth';
const fs='width:100%;box-sizing:border-box;margin-top:8px;padding:11px 12px;border:1px solid rgba(200,160,80,.5);border-radius:10px;background:rgba(0,0,0,.3);color:#eae2cc;font:16px Literata,Georgia,serif';
d.innerHTML='<div class="mp"><b>Denunciar</b><p class="atx just">¿Qué ocurre con <b id="dn"></b>?</p>'
+'<select id="dm" style="'+fs+'"><option value="">Selecciona motivo</option><option value="nombre">Nombre ofensivo o inadecuado</option><option value="foto">Foto de perfil inadecuada</option><option value="comportamiento">Comportamiento abusivo o acoso</option><option value="otro">Otro motivo</option></select>'
+'<textarea id="dd" rows="3" maxlength="300" placeholder="Detalles (opcional)" style="'+fs+';resize:none"></textarea>'
+(bloq?'<label class="alb" for="db" style="display:flex!important;flex-direction:row!important;text-align:left;gap:10px;align-items:center;margin-top:12px;font-size:15px"><input id="db" type="checkbox" style="width:22px;height:22px;flex:0 0 auto;margin:0"><span>Bloquear también a este jugador</span></label>':'')
+'<p class="aerr" id="aer" role="alert"></p><div class="row"><button class="ghost cr2" id="dc">Cancelar</button><button id="dk" class="cr">Enviar</button></div></div>';
document.body.appendChild(d);d.querySelector('#dn').textContent=nombre||'este jugador';
const R=d.querySelector('#aer'),K=d.querySelector('#dk');
d.querySelector('#dm').addEventListener('change',()=>{R.textContent=''});
d.querySelector('#dc').onclick=()=>d.remove();
K.onclick=async()=>{R.textContent='';const mot=d.querySelector('#dm').value;if(!mot){R.textContent='Selecciona un motivo.';return}K.disabled=true;
const r=await rpcSala('denunciar',{p_usuario:uid,p_motivo:mot,p_detalle:d.querySelector('#dd').value.trim().slice(0,300),p_sala:sala||null});
K.disabled=false;
if(r.ok){const bq=bloq&&d.querySelector('#db')&&d.querySelector('#db').checked;let bok=false;
if(bq){const rb=await rpcSala('bloquear',{p_usuario:uid});bok=!!rb.ok;if(bok)await sincAmistades()}
d.remove();toast(bq?(bok?'Gracias. Aviso enviado y usuario bloqueado.':'Aviso enviado, pero no se ha podido bloquear. Inténtalo desde su perfil.'):'Gracias. Revisaremos tu aviso lo antes posible.',3800);if(bok&&despues)despues()}else R.textContent=MSG[r.motivo]||MSG.error}}
/* Bloquear (guía 1.2 de Apple): dejáis de veros (amistad, perfil, búsquedas y partidas conectadas). No se avisa a la otra persona */
function bloquearDlg(uid,nombre,despues){
dlg('¿Bloquear a '+(nombre||'este jugador')+'? Dejaréis de ser amigos si lo erais y no podréis encontraros: ni perfiles, ni búsquedas, ni partidas conectadas juntos. No se le avisa. Puedes desbloquear en Mi perfil.',{cancel:1,ok:'Bloquear',cr:1},async()=>{
const r=await rpcSala('bloquear',{p_usuario:uid});
if(r.ok){await sincAmistades();try{await cargarRankings();tAt=0;await tCargar()}catch(e){}toast('Usuario bloqueado.',3000);if(despues)despues()}else toast(MSG[r.motivo]||MSG.error,3500)})}
/* Mi perfil → Usuarios bloqueados: lista con botón para desbloquear */
async function bloqueadosDlg(){
const d=document.createElement('div');d.className='ov c auth';
d.innerHTML='<div class="mp"><b>Usuarios bloqueados</b><div id="bl" class="atx" style="max-height:48vh;overflow:auto;text-align:left">Cargando…</div><div class="row"><button class="ghost cr2 pri" id="dc">Cerrar</button></div></div>';
document.body.appendChild(d);d.querySelector('#dc').onclick=()=>d.remove();
const B=d.querySelector('#bl');
const pinta=async()=>{let q;try{q=await sb.rpc('mis_bloqueados')}catch(e){q={error:1}}
if(q.error||!Array.isArray(q.data)){B.textContent='No se ha podido cargar la lista. Inténtalo de nuevo.';return}
if(!q.data.length){B.textContent='No has bloqueado a nadie. Para bloquear a alguien, abre su perfil: el botón está al final.';return}
B.innerHTML=q.data.map(u=>'<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin:8px 0"><span class="bn" data-i="'+esc(u.id)+'"></span><button type="button" class="ghost sl-ex" data-ub="'+esc(u.id)+'">Desbloquear</button></div>').join('');
B.querySelectorAll('.bn').forEach((e,i)=>e.textContent=q.data[i].nombre||'Jugador');
B.querySelectorAll('[data-ub]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await rpcSala('desbloquear',{p_usuario:b.dataset.ub});if(r.ok){toast('Usuario desbloqueado.',2500);pinta()}else{b.disabled=false;toast(MSG[r.motivo]||MSG.error,3000)}})};
pinta()}
/* Recuperar contraseña: pide el correo y avisa sin revelar si la cuenta existe */
function recuperarDlg(prefill){
  const d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>Recuperar contraseña</b><p class="atx">Escribe tu correo electrónico y te enviaremos un enlace para elegir una contraseña nueva.</p>'
   +'<label class="alb" for="ae">Correo electrónico</label><input id="ae" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="nombre@correo.com">'
   +'<p class="aerr" id="aer" role="alert"></p>'
   +'<div class="row"><button class="ghost cr2" id="dc">Cancelar</button><button id="dk" class="cr">Enviar enlace</button></div></div>';
  document.body.appendChild(d);
  const E=d.querySelector('#ae'),R=d.querySelector('#aer'),K=d.querySelector('#dk');if(prefill)E.value=prefill;
  d.querySelector('#dc').onclick=()=>d.remove();
  const enviar=async()=>{const m=E.value.trim().toLowerCase();R.textContent='';
    if(!SIMULAR&&!EMAIL_RE.test(m)){R.textContent='Escribe un correo electrónico válido.';E.focus();return}
    K.disabled=true;const r=await API.recuperar(m);K.disabled=false;
    if(r.error){R.textContent=r.error;return}
    if(r.noexiste){R.textContent='No hay ningún perfil con ese correo. Revisa que lo hayas escrito bien o que sea el que usaste al registrarte.';E.focus();return}
    d.remove();
    if(r.sinconfirmar)return confirmarDlg(m,true);
    dlg('Te hemos enviado un correo a '+m+' con el enlace para cambiar la contraseña. Si no lo ves, mira en la carpeta de spam.',{},()=>{})};
  K.onclick=enviar;E.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enviar()}});
}
/* Punto único de inicio de sesión: abre el menú de acceso. Lo usan la portada, el invitado y los avisos de secciones bloqueadas */
function login(){authDlg('in')}
function crearPerfil(){authDlg('up')}
/* ===== Ojo para ver/ocultar la contraseña ===== */
const ICO_OJO='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const ICO_OJO_X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M3.5 3.5l17 17"/></svg>';
function ojoPass(I){const w=document.createElement('span');w.className='pw';I.parentNode.insertBefore(w,I);w.appendChild(I);
  const b=document.createElement('button');b.type='button';b.className='pwe';b.setAttribute('aria-label','Mostrar contraseña');b.innerHTML=ICO_OJO;w.appendChild(b);
  b.onpointerdown=e=>e.preventDefault(); // no quita el foco del campo (el teclado del móvil sigue abierto)
  b.onclick=()=>{const ver=I.type==='password';I.type=ver?'text':'password';b.innerHTML=ver?ICO_OJO_X:ICO_OJO;b.setAttribute('aria-label',ver?'Ocultar contraseña':'Mostrar contraseña');I.focus()}}
/* ===== Perfil en la nube (fase A) ===== */
const cloudErr=()=>dlg('No se ha podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',{},()=>{});
/* Pide el nombre de perfil la primera vez (no se puede cancelar; se puede cambiar luego en Mi perfil; es único, sin distinguir mayúsculas) */
function nombreDlg(){return new Promise(res=>{
  const d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>Elige tu nombre de perfil</b><p class="atx">Es el nombre que verán los demás jugadores y no puede repetirse. Podrás cambiarlo después en Mi perfil.</p>'
   +'<label class="alb" for="nm">Nombre</label><input id="nm" maxlength="'+NAME_MAX+'" autocomplete="off" placeholder="Tu nombre">'
   +'<p class="aerr" id="aer" role="alert"></p><div class="row"><button id="dk" class="cr">Aceptar</button></div></div>';
  document.body.appendChild(d);
  const I=d.querySelector('#nm'),R=d.querySelector('#aer'),K=d.querySelector('#dk');I.focus();
  const ok=async()=>{const v=I.value.trim().replace(/\s+/g,' ').slice(0,NAME_MAX);if(!v){R.textContent='Escribe un nombre.';return}if(nombreVetado(v)){R.textContent=NOMBRE_NO;return}
    K.disabled=true;const{error}=await sb.from('perfiles').update({nombre:v}).eq('id',(await sb.auth.getUser()).data.user.id);
    K.disabled=false;if(error){R.textContent=nombreMalo(error)?NOMBRE_NO:'No se ha podido guardar. Inténtalo de nuevo.';return}
    d.remove();res(v)};
  K.onclick=ok;I.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ok()}})})}
/* Sustituye el id local de mi perfil por el de la cuenta en todos los datos */
function adoptarId(viejo,nuevo){if(!viejo||viejo===nuevo)return;S=JSON.parse(JSON.stringify(S).split('"'+viejo+'"').join('"'+nuevo+'"'))}
/* Carga el perfil de la nube y lo hace «mi perfil» en este dispositivo */
async function prepararPerfil(user){
  if(S.uid&&S.uid!==user.id){try{localStorage.removeItem(KEY)}catch(e){}location.reload();return false} // otra cuenta en este dispositivo: empieza limpio
  const{data:p,error}=await sb.from('perfiles').select('nombre,mus_id,avatar').eq('id',user.id).maybeSingle();
  if(error||!p)return S.uid===user.id?true:(cloudErr(),false); // sin conexión: si ya conocíamos la cuenta, se entra con los datos del dispositivo
  let nombre=p.nombre;if(!nombre)nombre=await nombreDlg();
  const me=S.friends.find(f=>f.id===S.me);adoptarId(me&&me.id,user.id);S.me=user.id;
  const mi=S.friends.find(f=>f.id===user.id);mi.name=nombre;mi.musId=p.mus_id;S.uid=user.id;
   if(p.avatar&&!S.avPend)mi.av=p.avatar; /* E-141: el avatar vuelve al cerrar sesión o cambiar de móvil (salvo un cambio de aquí aún sin subir) */
   if(!p.nombre&&!mi.av){mi.av={a:'o',f:-1,v:AVIDS[Math.floor(Math.random()*AVIDS.length)]};S.avPend=true;subirResumen()} /* E-141: perfil nuevo = un avatar cualquiera */
   save();return true}
let entrando=false;
async function entrarUsuario(){if(entrando)return;entrando=true;
  try{const{data}=await sb.auth.getSession(),u=data&&data.session&&data.session.user;
    if(!u||u.is_anonymous){return}
    if(await prepararPerfil(u)){enterMode('user');refrescarAmigos()}}
  catch(e){cloudErr()}finally{entrando=false}}
/* Enlace del correo gastado o caducado (otp_expired): hay que avisar con calma, porque la cuenta suele haber quedado confirmada de todos modos */
function avisoEnlace(){
  const q=new URLSearchParams((HASH0||'').replace(/^#/,'')+'&'+(SEARCH0||'').replace(/^\?/,''));
  if(q.get('type')==='signup'&&!(q.get('error')||q.get('error_code'))){ // correo confirmado: el enlace se abre en el navegador, no en la app del icono
    setTimeout(()=>dlg('¡Correo confirmado! Tu perfil ya está activo. Ahora cierra esta pestaña, abre la app desde el icono de tu pantalla de inicio e inicia sesión con tu correo y contraseña.',{ok:'Entendido'}),600);return}
  if(!(q.get('error')||q.get('error_code')))return;
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  setTimeout(()=>dlg('Este enlace ya se ha usado o ha caducado. No te preocupes: si ya lo abriste antes, tu perfil está activado y puedes iniciar sesión. Si no, crea el perfil o pide la contraseña de nuevo para recibir otro correo.',{ok:'Iniciar sesión'},()=>authDlg('in')),400)}
/* Cambiar contraseña (tras pulsar el enlace del correo de recuperación) */
function nuevaPassDlg(){
  const d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>Elige una contraseña nueva</b><label class="alb" for="np">Contraseña nueva</label><input id="np" type="password" autocomplete="new-password" placeholder="Mínimo '+PASS_MIN+' caracteres">'
   +'<p class="aerr" id="aer" role="alert"></p><div class="row"><button id="dk" class="cr">Guardar</button></div></div>';
  document.body.appendChild(d);
  const I=d.querySelector('#np'),R=d.querySelector('#aer'),K=d.querySelector('#dk');ojoPass(I);
  const ok=async()=>{if(I.value.length<PASS_MIN){R.textContent='La contraseña debe tener al menos '+PASS_MIN+' caracteres.';return}
    K.disabled=true;const{error}=await sb.auth.updateUser({password:I.value});K.disabled=false;
    if(error&&!/same_password|different from the old/i.test(String(error.code||'')+String(error.message||''))){R.textContent=errAuth(error);return} // si pone la misma contraseña que ya tenía, no es un error: se da por hecho
    d.remove();dlg('Contraseña cambiada.',{},()=>{});entrarUsuario()};
  K.onclick=ok;I.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ok()}})}
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')setTimeout(nuevaPassDlg,0)});
/* ===== Amistades en la nube (fase C) ===== */
const isUuid=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(x));
let BUSQ=[]; // resultados de búsqueda por Mus ID (no se guardan)
const usersAll=()=>{const s=S.users||[];return s.concat(BUSQ.filter(b=>!s.some(u=>u.id===b.id)))};
/* Envía una solicitud de amistad */
async function enviarSol(id){
  try{const{error}=await sb.from('amistades').insert({de:S.uid,a:id});
    if(error&&error.code!=='23505'){cloudErr();return}}catch(e){cloudErr();return}
  await sincAmistades();return true}
/* Elimina la amistad con un jugador (la regla de la base de datos deja borrarla a cualquiera de los dos). Las partidas jugadas juntos se conservan */
async function borrarAmigo(id){
  try{const{error}=await sb.from('amistades').delete().or('and(de.eq.'+S.uid+',a.eq.'+id+'),and(de.eq.'+id+',a.eq.'+S.uid+')');
    if(error){cloudErr();return false}}catch(e){cloudErr();return false}
  await sincAmistades();return true}
/* Trae de la nube las solicitudes y los amigos; devuelve true si algo ha cambiado */
async function sincAmistades(){
  if(AUTH!=='user'||!S.uid)return false;
  const antes=JSON.stringify([S.reqIn,S.reqOut,live().map(f=>f.id+'|'+f.name+'|'+f.musId)]);
  try{
    const{data:rows,error}=await sb.from('amistades').select('de,a,estado');if(error||!rows)return false;
    const otros=[...new Set(rows.map(r=>r.de===S.uid?r.a:r.de))];let pf=[];
    if(otros.length){pf=await traerPerfiles(otros);if(!pf)return false;const faltan=[];pf.forEach(r=>{const x=PUB[r.id];if(x&&x.res)idsPareja(x.res).forEach(i=>{if(!PUB[i]&&!S.friends.some(f=>f.id===i))faltan.push(i)})});if(faltan.length)await cargarPub(faltan)}
    const por=Object.fromEntries(pf.map(p=>[p.id,p])),acept=new Set(),prevOut=new Set(S.reqOut||[]);
    S.users=[];S.reqIn=[];S.reqOut=[];
    rows.forEach(r=>{const o=r.de===S.uid?r.a:r.de,p=por[o];if(!p)return;const nom=p.nombre||'Jugador';
      if(r.estado==='aceptada'){acept.add(o);
        if(prevOut.has(o)){S.avisoAm=S.avisoAm||[];if(!S.avisoAm.some(x=>x.id===o))S.avisoAm.push({id:o,name:nom})} // te han aceptado la solicitud que enviaste
        let f=S.friends.find(x=>x.id===o);
        if(!f){f={id:o,name:nom,musId:p.mus_id,medals:[]};S.friends.push(f)}else{f.deleted=false;f.name=nom;f.musId=p.mus_id}if(PUB[o]&&PUB[o].av)f.av=PUB[o].av}
      else{S.users.push({id:o,name:nom,musId:p.mus_id,tr:(PUB[o]&&PUB[o].res&&PUB[o].res.tr)||0});(r.de===S.uid?S.reqOut:S.reqIn).push(o)}});
    S.friends.forEach(f=>{if(isUuid(f.id)&&f.id!==S.uid&&!acept.has(f.id))f.deleted=true});
    /* ¿Alguno de esos ya no tiene perfil? Entonces su cuenta se eliminó (no solo la amistad) */
    const cand=[...new Set([...S.friends.filter(f=>f.deleted).map(f=>f.id),...Object.keys(S.ext||{}).filter(isUuid)])].filter(id=>id!==S.uid).slice(0,100);
    if(cand.length){const q=await sb.rpc('perfiles_existentes',{p_ids:cand});if(!q.error&&Array.isArray(q.data)){const vivos=new Set(q.data.map(x=>typeof x==='string'?x:Object.values(x)[0]));S.gone=S.gone||{};cand.forEach(id=>{if(vivos.has(id))delete S.gone[id];else S.gone[id]=1})}}
    BUSQ=BUSQ.filter(b=>!rows.some(r=>r.estado==='aceptada'&&(r.de===b.id||r.a===b.id)));
    save();
  }catch(e){return false}
  return antes!==JSON.stringify([S.reqIn,S.reqOut,live().map(f=>f.id+'|'+f.name+'|'+f.musId)])}
/* ===== Partidas en la nube (fase B) ===== */
const idsJug=h=>[...new Set([...h.t[0],...h.t[1]])];
/* Jugador de una cuenta eliminada: sus partidas siguen contando, pero no aparece en las tablas de parejas */
/* Hueco de la mesa («Jugador 1-4»: hoy Carlos, mañana Pepe…): no es una pareja real y no sale en las tablas de parejas */
const hueco=id=>{const f=S.friends.find(x=>x.id===id);if(f&&f.gen)return true;if(!f&&/^(.*_)?inv[1-4]$/.test(String(id)))return true;return !f&&!isUuid(id)&&/^Jugador [1-4]$/.test(fname(id))};
const sinCuenta=id=>hueco(id)||/^sg[1-4]$/.test(String(id));
const oculto=id=>gone(id)||hueco(id);
const gone=id=>/(^|_)del_[0-9a-f]{8}$/.test(String(id))||!!(S.gone&&S.gone[id]);
const VERSION='E-153';let DBG={sub:null,baj:null,rcl:null,n:0}; // DBG: último error de sincronización (se enseña en Mi perfil)
/* ===== Perfiles públicos (fase I) ===== */
const RESERVADO=/^(yo|invitado|jugador( ?[1-4])?|jugador eliminado)$/i; // mismos nombres que bloquea la base de datos
const NOMBRE_NO='Nombre no disponible';
/* Filtro de nombres ofensivos (guía 1.2 de Apple). MISMA lista y normalización que la fase M del SQL: el servidor es el que manda; esto avisa antes y cubre los nombres que solo viven en el móvil */
const VET_P=["puta", "puto", "putas", "putos", "putita", "zorra", "coño", "polla", "pollas", "verga", "capullo", "imbecil", "mongolo", "joder", "bastardo", "nazi", "nazis", "shit", "cunt", "slut", "rape", "fag"]; // coinciden con una palabra entera
const VET_C=["hijoputa", "cabron", "hijodeputa", "gilipollas", "mierda", "follar", "maricon", "negrata", "sudaca", "subnormal", "retrasado", "pedofil", "pederast", "violador", "hitler", "fuck", "nigger", "nigga", "faggot", "whore", "bitch", "asshole", "dickhead"]; // coinciden aunque vayan dentro de otra palabra
const nomNorm=(t,k)=>{let x=String(t==null?'':t).toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'ñ');
x=x.replace(/[01345@$7!]/g,c=>({'0':'o','1':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t','!':'i'})[c]).replace(/[^a-zñ]+/g,' ').trim();
return x.replace(/(.)\1{2,}/g,k===1?'$1':'$1$1')};
const nombreOfensivo=t=>{for(const k of [1,2]){const n=nomNorm(t,k),c=n.replace(/ /g,'');if(!c)continue;const ps=n.split(' ');
if(VET_C.some(w=>c.includes(nomNorm(w,2)))||VET_P.some(w=>{const q=nomNorm(w,2);return q===c||ps.includes(q)}))return true}return false};
const nombreVetado=v=>RESERVADO.test(v)||nombreOfensivo(v);
const nombreMalo=e=>!!e&&(e.code==='23505'||e.code==='23514'||/perfiles_nombre/.test(String(e.message||'')));
/* Puntuación de una pareja: límite inferior de Wilson con z = 1,28 (≈ 90 % a una cara). Pondera el % de victorias por el nº de partidas */
const WZ=1.2816;
const wilson=(w,g)=>{if(!g)return 0;const p=w/g,z=WZ*WZ;return Math.max(0,(p+z/(2*g)-WZ*Math.sqrt((p*(1-p)+z/(4*g))/g))/(1+z/g))};
const cmpMate=(a,b)=>wilson(b.w,b.g)-wilson(a.w,a.g)||b.g-a.g||b.w-a.w;
/* Parejas de mejor a peor, solo amigos, sin «Jugador 1-4» ni cuentas eliminadas. De otra persona se usan sus parejas publicadas */
function matesOf(id,p,res){
  if(res&&res.v)return(res.bp||[]).map(([i,g,w])=>({id:i,g:g,w:w,l:g-w})).filter(r=>r.g>0&&!oculto(r.id)).sort(cmpMate);
  const amigos=new Set(live().filter(f=>!f.gen&&f.id!==id).map(f=>f.id));
  return Object.entries(p.pt).filter(([i,r])=>amigos.has(i)&&!oculto(i)&&r.g>0).map(([i,r])=>({id:i,g:r.g,w:r.w,l:r.l})).sort(cmpMate)}
const mejorDe=a=>a.length&&a[0].w>0?a[0]:null;
/* Nota de la medalla de Parejas: con quién se está consiguiendo */
function parejaNota(p){
  let id=null,w=0,nm='';
  if(p._pm){id=p._pm[0];w=+p._pm[1]||0;nm=p._pm[2]||''}
  else{const e=Object.entries(p.pt).sort((a,b)=>b[1].w-a[1].w||b[1].g-a[1].g)[0];if(e){id=e[0];w=e[1].w}}
  if(!w)return'Cuenta la pareja con la que más victorias se acumulan';
  const n=id?fname(id):'',nombre=(n&&n!=='(borrado)')?n:(nm||'una pareja que ya no está');
  return'Ahora mismo, con '+nombre+' ('+w+(w===1?' victoria':' victorias')+')'}
/* Datos publicados de otras personas */
const PUB_COLS='id,nombre,mus_id,avatar,destacadas,resumen';
function guardarPub(r){PUB[r.id]={id:r.id,name:r.nombre||'Jugador',musId:r.mus_id,av:r.avatar||null,medals:Array.isArray(r.destacadas)?r.destacadas:[],res:(r.resumen&&typeof r.resumen==='object'&&r.resumen.v)?r.resumen:null}}
async function traerPerfiles(ids){
  try{let r=await sb.from('perfiles').select(PUB_COLS).in('id',ids);
    if(r.error)r=await sb.from('perfiles').select('id,nombre,mus_id').in('id',ids); // por si la fase I aún no está pegada
    if(r.error||!r.data)return null;r.data.forEach(guardarPub);return r.data}catch(e){return null}}
async function cargarPub(ids){ids=[...new Set(ids)].filter(i=>isUuid(i)&&i!==S.uid);for(let k=0;k<ids.length;k+=80)await traerPerfiles(ids.slice(k,k+80))}
const idsPareja=r=>r?(r.bp||[]).map(x=>x[0]).concat(r.pm&&r.pm[0]?[r.pm[0]]:[]):[]; // ids de las parejas publicadas (para poder poner sus nombres)
/* Perfil publicado → el mismo formato que calcula progress() para que el perfil se dibuje igual */
function pPub(res){const p=blank();p.tr=+res.tr||0;p.peak=+res.pk||p.tr;p.w=+res.w||0;p.lg=lgOf(p.w);p.l=+res.l||0;p.best=+res.b||0;p._st=res.st||{};p._pm=res.pm||null;
  Object.entries(res.md||{}).forEach(([k,n])=>{p.md[k]={lvl:+n||0,t:[],w:[]}});(res.sec||[]).forEach(k=>{p.sec[k]={t:0}});return p}
/* Qué se enseña de una persona: yo y los amigos sin datos publicados salen del historial de este móvil; el resto, de lo que ha publicado */
function vistaPerfil(id){
  const fr=S.friends.find(x=>x.id===id),pub=PUB[id],res=pub&&pub.res?pub.res:null,mine=id===meId(),amigo=!!fr&&!fr.deleted;
  if(mine||(amigo&&!res)){if(!fr)return null;return{f:fr,p:progress()[id]||blank(),mine:mine,amigo:true,res:null}}
  if(!pub)return null;
  const f=Object.assign({},amigo?fr:{},{id:id,name:pub.name||(fr&&fr.name)||'Jugador',musId:pub.musId,av:pub.av||(fr&&fr.av)||null,medals:pub.medals||[]});
  return{f:f,p:res?pPub(res):blank(),mine:false,amigo:amigo,res:res}}
const profPila=[]; // perfiles por los que se ha ido pasando (para «Atrás»)
function profAtras(){const a=profPila.pop();if(a){S.profile=a.id;profBack=a.back;go('profile')}else go(profBack)}
async function abrirPerfil(id,desde){
  if(desde)profPila.push({id:S.profile,back:profBack});else profPila.length=0;
  await cargarPub([id]);{const pb=PUB[id];if(pb&&pb.res)await cargarPub(idsPareja(pb.res).filter(i=>!PUB[i]))}
  const fr=S.friends.find(x=>x.id===id&&!x.deleted);
  if(id!==meId()&&!fr&&!PUB[id]){if(desde)profPila.pop();dlg('Este perfil ya no existe.',{},()=>{});return}
  S.profile=id;if(desde)profBack='perfil';go('profile');app.scrollTop=0;requestAnimationFrame(()=>{app.scrollTop=0;window.scrollTo(0,0)})}
const ICO_SOL_MAS='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c0-3.5 2.8-5.8 6.2-5.8s6.2 2.3 6.2 5.8"/><path d="M19 8v6M16 11h6"/></svg>',ICO_SOL_OK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c0-3.5 2.8-5.8 6.2-5.8s6.2 2.3 6.2 5.8"/><path d="M16 11.5l2.3 2.3L22 9.5"/></svg>';
const solBtn=id=>{const got=(S.reqIn||[]).includes(id),sent=(S.reqOut||[]).includes(id);
  return got?'<button class="sgb acc" type="button" id="fsol" data-k="acc">'+ICO_SOL_OK+'Aceptar solicitud</button>':sent?'<button class="sgb sent" type="button" data-cx="'+id+'">'+ICO_SOL_OK+'Solicitud enviada</button>':'<button class="sgb" type="button" id="fsol" data-k="env">'+ICO_SOL_MAS+'Enviar solicitud de amistad</button>'};
/* Búsqueda: por Mus ID exacto y/o por nombre (contiene el texto, sin distinguir mayúsculas, máx. 20) */
async function buscarMusId(q){
  if(AUTH!=='user')return;q=String(q||'').trim();if(!q)return;
  const soloId=/^(#|mus\s*id)/i.test(q),id=q.toUpperCase().replace(/^(MUS\s*ID\s*:?\s*|#)/,'').replace(/\s/g,'');
  const add=r=>{if(!r||r.id===S.uid||live().some(f=>f.id===r.id))return;const b=PUB[r.id];BUSQ=BUSQ.filter(x=>x.id!==r.id);BUSQ.push({id:r.id,name:r.nombre||'Jugador',musId:r.mus_id,tr:(b&&b.res&&b.res.tr)||0})};
  try{
    if(/^[A-Z0-9]{6}$/.test(id)){const{data:filas,error}=await sb.rpc('buscar_por_mus_id',{p_mus_id:id});const d=filas&&filas[0];if(!error&&d){await cargarPub([d.id]);add(d)}}
    if(!soloId){const pat='%'+q.replace(/[\\%_]/g,'\\$&')+'%';
      const{data,error}=await sb.from('perfiles').select(PUB_COLS).ilike('nombre',pat).limit(20);
      if(!error&&data)data.forEach(r=>{guardarPub(r);add(r)})}
  }catch(e){}}
/* Publica mi resumen (amarracos, liga, victorias, medallas reclamadas, mejores parejas), avatar y destacadas para que los demás vean mi perfil */
function resumenMio(){
  const P=progress(),id=meId(),p=P[id]||blank();ensureClaims(P);const CL=(S.claim||{})[id]||{},md={},sec=[];
  FAM.forEach(m=>{if(m.soon)return;const n=Math.min(lvl(p,m.id),CL[m.id]||0);if(n)md[m.id]=n});
  SEC.forEach(m=>{if(p.sec[m.id]&&CL[m.id])sec.push(m.id)});
  const e=Object.entries(p.pt).sort((a,b)=>b[1].w-a[1].w||b[1].g-a[1].g)[0];
  const pm=e&&e[1].w>0?[e[0],e[1].w,String(fname(e[0])).slice(0,NAME_MAX)]:null;
  const bp=matesOf(id,p,null).filter(r=>isUuid(r.id)).slice(0,8).map(r=>[r.id,r.g,r.w]);
  return{v:1,tr:p.tr,lg:p.lg,pk:p.peak,w:p.w,l:p.l,b:p.best,st:stat(p),md:md,sec:sec,pm:pm,bp:bp}}
let resSig='',resT=null;
const avSubir=v=>{if(!v||!(ACES.includes(v.a)||v.v))return null;const o={a:ACES.includes(v.a)?v.a:'o',f:-1};
  if(/^[a-z]+-[a-z]+$/.test(v.v||''))o.v=v.v;if(Number.isInteger(v.i)&&v.i>0)o.i=v.i;return o};
const avSubido=(me,av)=>{if(S.avPend&&JSON.stringify(avSubir(me.av))===JSON.stringify(av)){delete S.avPend;save()}};
async function subirResumenYa(){
  if(AUTH!=='user'||!S.uid||BORRANDO)return false;
  try{const me=S.friends.find(f=>f.id===S.me);if(!me)return false;
    const res=resumenMio(),av=avSubir(me.av),dest=(me.medals||[]).slice(0,4);
    const sig=JSON.stringify([res,av,dest]);if(sig===resSig){avSubido(me,av);return true}
    const up={resumen:res,destacadas:dest};if(av)up.avatar=av; /* E-141: nunca se sube vacío, borraría el guardado */
    const{error}=await sb.from('perfiles').update(up).eq('id',S.uid);
    if(!error){resSig=sig;avSubido(me,av);return true}else DBG.res=errTxt(error)}catch(e){}return false}
function subirResumen(){clearTimeout(resT);resT=setTimeout(subirResumenYa,1500)}
/* Sube una partida (una sola vez). Devuelve true si queda guardada en la nube */
async function subirPartida(h){
  if(AUTH!=='user'||!S.uid||h._cl)return false;
  if(h._err&&Date.now()-h._err<300000)return false; // tras un rechazo, reintenta pasados 5 minutos
  try{const c=JSON.parse(JSON.stringify(h));delete c._cl;delete c._by;delete c._err;
    const ids=idsJug(h),nn={};ids.filter(x=>!isUuid(x)).forEach(x=>nn[x]=fname(x));c.nn=nn;
    const row={local_id:String(h.id),creador:S.uid,jugadores:ids.filter(isUuid),datos:c,fecha:new Date(h.fecha).toISOString()};
    const{error}=await sb.from('partidas').upsert(row,{onConflict:'creador,local_id',ignoreDuplicates:true});
    if(!error){h._cl=1;delete h._err;DBG.sub=null;return true}
    DBG.sub=(error.code?error.code+': ':'')+(error.message||'error');if(error.code)h._err=Date.now(); // con código = la base de datos la ha rechazado; sin código = fallo de conexión
  }catch(e){DBG.sub='Excepción: '+(e&&e.message||e)}
  return false}
/* Sube las pendientes y baja las que faltan (las tuyas en otros dispositivos y las de tus amigos); true si llega algo nuevo */
async function sincPartidas(){
  if(AUTH!=='user'||!S.uid)return false;
  try{
    let subidas=0;for(const h of S.hist.slice())if(await subirPartida(h))subidas++;
    const{data,error}=await sb.from('partidas').select('local_id,creador,datos').order('fecha',{ascending:false}).limit(1000);
    if(error||!data){DBG.baj=error?((error.code?error.code+': ':'')+(error.message||'error')):'sin datos';return false}
    DBG.baj=null;const have=new Set(S.hist.map(h=>String(h.id))),nuevos=data.filter(r=>r&&r.datos&&r.datos.t&&!have.has(String(r.local_id)));
    S.ext=S.ext||{};const desc=new Set();
    nuevos.forEach(r=>idsJug(r.datos).forEach(id=>{if(isUuid(id)&&id!==S.uid&&!S.friends.some(f=>f.id===id)&&!S.ext[id])desc.add(id)}));
    if(desc.size){const q=await sb.from('perfiles').select('id,nombre').in('id',[...desc]);(q.data||[]).forEach(p=>{S.ext[p.id]=p.nombre||'Jugador'})}
    nuevos.forEach(r=>{let h=JSON.parse(JSON.stringify(r.datos));const pref='e'+String(r.creador||'x').slice(0,8)+'_',nn=h.nn||{};delete h.nn;
      let txt=JSON.stringify(h);
      idsJug(h).forEach(id=>{if(!isUuid(id)){const nid=pref+id;txt=txt.split('"'+id+'"').join('"'+nid+'"');S.ext[nid]=nn[id]||'Jugador'}});
      h=JSON.parse(txt);h.id=String(r.local_id);h._cl=1;h._by=r.creador;S.hist.push(h)});
    if(nuevos.length||subidas)save();
    return nuevos.length>0
  }catch(e){DBG.baj='Excepción: '+(e&&e.message||e);return false}}
/* ===== Medallas reclamadas en la nube (fase D) ===== */
const errTxt=e=>(e&&e.code?e.code+': ':'')+((e&&e.message)||'error');
/* Guarda en la nube lo que he reclamado (S.claim de mi perfil). Sin upsert: la tabla solo deja modificar «datos» y «actualizado» */
async function subirReclamosYa(){
  if(AUTH!=='user'||!S.uid)return false;
  try{const datos=Object.assign({},((S.claim||{})[S.me])||{}),ahora=new Date().toISOString();
    let r=await sb.from('reclamos').update({datos,actualizado:ahora}).eq('user_id',S.uid).select('user_id');
    if(!r.error&&(!r.data||!r.data.length))r=await sb.from('reclamos').insert({user_id:S.uid,datos});
    DBG.rcl=r.error?errTxt(r.error):null;return !r.error}
  catch(e){DBG.rcl='Excepción: '+(e&&e.message||e);return false}}
let rclT=null;
function subirReclamos(){clearTimeout(rclT);rclT=setTimeout(subirReclamosYa,500);subirResumen()}
/* Une lo reclamado aquí y en la nube (se queda el nivel más alto de cada medalla: reclamar no se deshace). true si cambia algo en este móvil */
async function sincReclamos(){return;
  if(AUTH!=='user'||!S.uid)return false;
  try{const{data,error}=await sb.from('reclamos').select('datos').eq('user_id',S.uid).maybeSingle();
    if(error){DBG.rcl=errTxt(error);return false}
    const nube=(data&&data.datos)||{};S.claim=S.claim||{};const loc=S.claim[S.me]=S.claim[S.me]||{};
    let local=false,subir=!data;
    Object.keys(nube).forEach(k=>{const v=+nube[k]||0;if(v>(+loc[k]||0)){loc[k]=v;local=true}});
    Object.keys(loc).forEach(k=>{if((+loc[k]||0)>(+nube[k]||0))subir=true});
    if(local)save();
    if(subir)await subirReclamosYa();else DBG.rcl=null;
    return local
  }catch(e){DBG.rcl='Excepción: '+(e&&e.message||e);return false}}
/* Sincroniza amistades y partidas; repinta la pantalla si cambia algo y se está viendo Inicio, Amigos, Perfil o Senda */
let BORRANDO=false; // true mientras se elimina la cuenta: nada se sincroniza ni se guarda
async function refrescarAmigos(){if(AUTH!=='user'||BORRANDO)return;const a=await sincAmistades(),b=await sincPartidas(),c=await sincReclamos(),rk=await cargarRankings();rkSubir();subirResumen();
  const primera=!LG_LISTO;LG_LISTO=true;
  if((a||b||c||rk||(primera&&ligaPend()))&&['home','friends','profile','rankings','ranking'].includes(view)&&!document.querySelector('.ov'))draw()}
setInterval(()=>{if(document.visibilityState==='visible')refrescarAmigos()},45000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refrescarAmigos()});
function logout(){olvidarSesion();AUTH=null;go('welcome')}
/* Eliminar cuenta: pide escribir ELIMINAR; borra en la nube (SQL) y después deja este móvil limpio */
function eliminarCuentaDlg(){
  const d=document.createElement('div');d.className='ov c auth';
  d.innerHTML='<div class="mp"><b>¿Eliminar tu cuenta?</b>'
   +'<p class="atx just">Se borrarán para siempre tu perfil, tus amistades y los datos guardados en este móvil.</p>'
   +'<p class="atx just">Las partidas compartidas con amigos se conservan sin tu nombre; las que solo eran tuyas se borran.</p>'
   +'<p class="atx just">Esta acción no se puede deshacer.</p>'
   +'<label class="alb" for="ec">Escribe ELIMINAR para confirmar</label><input id="ec" autocomplete="off" autocapitalize="characters" spellcheck="false">'
   +'<p class="aerr" id="aer" role="alert"></p><div class="row"><button class="ghost cr2" id="dc">Cancelar</button><button id="dk" class="cr">Eliminar</button></div></div>';
  document.body.appendChild(d);
  const I=d.querySelector('#ec'),R=d.querySelector('#aer'),K=d.querySelector('#dk'),C=d.querySelector('#dc');
  C.onclick=()=>d.remove();
  const ok=async()=>{
    if(I.value.trim().toUpperCase()!=='ELIMINAR'){R.textContent='Escribe la palabra ELIMINAR para confirmar.';return}
    R.textContent='';K.disabled=true;C.disabled=true;K.textContent='Eliminando…';BORRANDO=true;
    const r=await API.eliminarCuenta();
    if(r.error){BORRANDO=false;K.disabled=false;C.disabled=false;K.textContent='Eliminar';R.textContent='No se ha podido eliminar la cuenta. Revisa tu conexión e inténtalo de nuevo.';return}
    try{await sb.auth.signOut({scope:'local'})}catch(e){}
    try{localStorage.removeItem(KEY)}catch(e){}
    location.reload()};
  K.onclick=ok;I.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ok()}})}
function enterMode(m){
  AUTH=m;
  /* Restos del antiguo modo invitado guardados en el móvil: se descartan */
  if(S.game&&S.game.guest)S.game=null;
  if(S.pk){if(!S.game&&S.pk.user)S.game=S.pk.user;delete S.pk}
  delete S.invNames;
  save();go('home');
  if(PEND){const h=PEND;PEND=null;tryImport(h,true)}
}
function welcome(){
  app.classList.add('wel');
  app.innerHTML='<img class="wlogo" src="mus-logo.png?v=148" alt="MUS">'+fan()
  +'<div class="menu"><button class="gold" style="width:100%" id="cp">Crear perfil</button><button class="ghost" style="width:100%;background:var(--card)" id="li">Iniciar sesión</button><div class="hjb"><div class="wsep">o</div><button class="wguest" id="gs">Jugar sin cuenta</button></div>'
  +'</div><p class="wnote"><a class="plink" href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a> · <a class="plink" href="terminos.html" target="_blank" rel="noopener">Términos</a> · <a class="plink" href="licencias.html" target="_blank" rel="noopener">Licencias</a> · <a class="plink" href="#" id="ct">Ayuda y contacto</a></p>';
  $('#ct').onclick=e=>{e.preventDefault();contactoDlg()};$('#li').onclick=login;$('#cp').onclick=crearPerfil;{const k=$('#cp');k.style.setProperty('background','linear-gradient(#f6d06a,#eebc4e)','important');k.style.setProperty('color','#123C26','important')}$('#gs').onclick=()=>enterMode('guest');
}
function draw(){if(!AUTH)view='welcome';document.documentElement.classList.toggle('vini',view==='home');if(view!=='home'&&(INI.st===1||INI.st===2))iniFin();app.className=view==='welcome'?'home':view==='plist'?'friends rks plist'+(PL&&PL.tipo==='t'?' torneos':''):view==='torneo'?'friends rks rkfix torneo':view==='torneos'?'friends rks torneos':view==='torform'?'friends rks torform':view==='torform'?'friends rks torform':view==='ranking'?'friends rks rkfix':view==='rankings'||view==='rkajustes'?'friends rks':view==='medallas'?'profile':view;({plist,torneos,torneo,torform,welcome,home,friends,game,profile,rankings,ranking,rkajustes,medallas})[view]()}

const RANKS=[1,2,3,4,5,6,7,10,11,12],SN={o:'oros',c:'copas',e:'espadas',b:'bastos'};
const ensureMe=cb=>{if(!live().some(f=>f.id===S.me)){S.me=(live()[0]||{}).id;save()}cb()};
const PRUEBA_RECLAMO=false; // SOLO PRUEBAS: al abrir la app deja medallas del Jugador 1 pendientes de reclamar (se repite en cada recarga). Poner false para quitarlo
/* ===== Medallas: lo reclamado se guarda por jugador (S.claim[id][medalla] = nivel reclamado; especiales: 1) ===== */
const meId=()=>live().some(f=>f.id===S.me)?S.me:(live()[0]||{}).id;
function ensureClaims(P){return;
  S.claim=S.claim||{};let ch=0;P=P||progress();
  if(!S.mig3){S.claim={};S.mig3=1;ch=1}
  if(!S.mig2){Object.values(S.claim).forEach(c=>{delete c.fi;delete c.xrem;delete c.paz});S.mig2=1;ch=1}
  live().forEach(f=>{if(S.claim[f.id])return;const p=P[f.id]||blank(),c={};
    FAM.forEach(m=>{if(m.soon)return;const n=lvl(p,m.id);if(n)c[m.id]=n});
    SEC.forEach(m=>{if(p.sec[m.id])c[m.id]=1});
    S.claim[f.id]=c;ch=1});
  if(ch)save();
}
function pruebaReclamo(){
  if(!PRUEBA_RECLAMO)return;const t=live().find(f=>f.id===meId())||live()[0];
  if(t){S.claim=S.claim||{};const c={};FAM.forEach(m=>{c[m.id]=m.goals.length});SEC.forEach(m=>{c[m.id]=1});S.claim[t.id]=c;save()}
}
/* Nivel que se muestra: en mi perfil, el reclamado; en el de los demás, el conseguido */
function effLvl(f,p,id){const n=lvl(p,id);if(!f||f.id!==meId())return n;return Math.min(n,((S.claim||{})[f.id]||{})[id]||0)}
function pendCount(id,P){
  const p=(P||progress())[id]||blank(),c=(S.claim||{})[id]||{};let n=0;
  FAM.forEach(m=>{if(!m.soon)n+=Math.max(0,lvl(p,m.id)-(c[m.id]||0))});
  SEC.forEach(m=>{if(p.sec[m.id]&&!c[m.id])n++});
  return n;
}
function mpBadge(){
  const P=progress();ensureClaims(P);const n=pendCount(meId(),P);
  return n?'<span class="mbadge" aria-label="'+n+(n===1?' medalla pendiente':' medallas pendientes')+'"></span>':'';
}
let profBack='home';
const ICO_ME='<svg class="hico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="8" r="3.9" fill="currentColor"/><path d="M4.5 20c0-4.1 3.2-6.6 7.5-6.6s7.5 2.5 7.5 6.6z" fill="currentColor"/></svg>';
const ICO_FR='<svg class="hico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="9" cy="8" r="3.4" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor"/><path d="M2.5 19.5c0-3.7 2.9-6 6.5-6s6.5 2.3 6.5 6z" fill="currentColor"/><path d="M16.2 13.3c3.1-.2 5.3 1.6 5.3 4.7v1.5h-3.9c0-2.4-.6-4.4-1.4-6.2z" fill="currentColor"/></svg>';
const ICO_AMR='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-width="1.7"/><circle cx="12" cy="12" r="7.3" stroke-width=".9" opacity=".7"/><path d="M7.8 16.4V8l4.2 5.6L16.2 8v8.4M6.4 16.4h2.9M14.7 16.4h2.9" stroke-width="1.6"/></svg>';
/* ===== Subida de liga: el botón de la Senda late con un punto y, al entrar, salen «¡Liga alcanzada!» y «¡Marco desbloqueado!» ===== */
function ligaAct(){const id=meId(),q=id&&progress()[id];return q?q.lg:null}
let LG_LISTO=false; /* true cuando ya se ha sincronizado con la nube en esta sesión: antes, la liga calculada puede ser menor que la real */
function ligaPend(){return false} /* sin ligas: ya no hay aviso de subida */
function ligaAlcanzada(){
  const lg=ligaAct();if(lg==null||!ligaPend())return;
  const f=S.friends.find(x=>x.id===meId())||{},ace=avOf(f,progress()[f.id]||blank()).a;
  const mk=(titulo,cuerpo,botones)=>{const d=document.createElement('div');d.className='ov c lgn';d.innerHTML='<div class="mp"><div class="mpi"><h2 class="lgn-t">'+titulo+'</h2>'+cuerpo+'<div class="row">'+botones+'</div></div></div>';document.body.appendChild(d);return d};
  /* detrás: el marco desbloqueado; delante: la liga alcanzada */
  const m=mk('¡Marco desbloqueado!','<div class="lgn-b">'+avFrame(lg,aceImg(ace),150)+'<div class="lgn-n">Marco de '+esc(LEAGUES[lg][0])+'</div></div>','<button class="ghost cr2" id="lgp">Ir a mi perfil</button><button id="lga2" class="cr">Aceptar</button>');
  const l=mk('¡Liga alcanzada!','<div class="plg lgn-b">'+lgTapete(lg,0)+'</div>','<button id="lga1" class="cr">Aceptar</button>');
  {const fit=()=>l.querySelectorAll('.nd .nm').forEach(el=>{el.style.removeProperty('font-size');let fs=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth+0.5&&fs>11){fs-=.5;el.style.setProperty('font-size',fs+'px','important')}});fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit)}
  const visto=()=>{S.lgVisto=lg;save();const b=document.getElementById('sd');if(b){b.classList.remove('late');const dt=b.querySelector('.mbadge');if(dt)dt.remove()}};
  l.querySelector('#lga1').onclick=()=>{visto();l.remove()};
  m.querySelector('#lga2').onclick=()=>m.remove();
  m.querySelector('#lgp').onclick=()=>{m.remove();l.remove();S.profile=S.me;profBack='home';profPila.length=0;go('profile')};
}
/* Amarracos bajo «Senda del Órdago»: barra hacia la siguiente liga y cifra */
function sdProg(){
  const id=meId(),q=id&&progress()[id];if(!q)return'';
  const t=q.tr||0,k=lgOf(t),nx=LEAGUES[k+1],pct=nx?Math.max(0,Math.min(100,(t-LEAGUES[k][1])/(nx[1]-LEAGUES[k][1])*100)):100;
  return '<span class="sdp"><span class="sdb"><em style="width:'+pct.toFixed(1)+'%"></em></span><span class="sdn">'+trIcon(25)+'<b>'+fmt(t)+'</b></span></span>';
}
const ICO_RK='<svg class="hico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.500 2.500 0 0 0 2.600 3.600M17 6h2.500a2.500 2.500 0 0 1-2.600 3.600M12 14v3.500M8.500 20h7M10 17.500h4"/></svg>';
/* ===== E-138 · Inicio: MUS, saludo y hoja fija con los tres modos ===== */
const INI={st:0,t0:0}; /* entrada animada (solo al abrir la app): 0 sin empezar, 1 esperando a la carga, 2 en marcha, 3 hecha */
const iniQuieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function iniFin(){if(INI.st===3)return;INI.st=3;document.documentElement.classList.remove('ini-in');const e=app.querySelector('.ini');if(e)e.classList.remove('wait','anim')}
function iniEsperar(){const w0=Date.now(),t=()=>{if(INI.st!==1)return;const b=document.getElementById('boot');
    if(((b&&!b.classList.contains('off'))||document.getElementById('ini-tapa'))&&Date.now()-w0<6000)return setTimeout(t,40);
    if(b)b.remove();document.documentElement.classList.remove('bt'); /* mismo verde: se quita sin fundido para que la animación se vea entera */
    INI.st=2;INI.t0=Date.now();const e=app.querySelector('.ini');if(e){e.style.setProperty('--el','0ms');e.classList.remove('wait');e.classList.add('anim')}setTimeout(iniFin,1750)};
  setTimeout(t,40)}
function home(){
  const user=AUTH==='user',off=AUTH==='guest',sg=user?tSig():null,propio=sg&&S.game&&S.game.tor&&S.game.tor.t===sg[0].id&&S.game.tor.mid===sg[1].i,pend=!!sg&&!propio;
  let saludo='<div class="ini-sal"><p class="ini-hola">Hola</p></div>';
  if(user){const me=S.friends.find(f=>f.id===meId())||{},v=avOf(me);let elo=S.iniElo||'—';
    if(RK.raw&&S.uid){elo=rkElo(S.uid);if(S.iniElo!==elo){S.iniElo=elo;save()}}
    saludo='<div class="ini-sal"><span class="ini-av">'+avInner(v)+'</span><div class="ini-txt"><p class="ini-hola">Hola'+(me.name?', '+esc(me.name):'')+'</p><span class="ini-elo"><span>ELO</span><b>'+elo+'</b></span></div></div>'}
  if(!INI.st){if(window.__entNo)INI.st=3;else{INI.st=1;document.documentElement.classList.add('ini-in');iniEsperar()}}
  const sin=k=>k.replace(/<circle[^>]*\/>/,''),
    modo=(c,ic,t,d,extra)=>'<button type="button" class="ini-b '+c+(off?' off':'')+'">'+ic+'<b>'+t+'</b>'+(d&&!off?'<small>'+d+'</small>':'')+(extra||'')+'</button>';
  app.classList.add('inicio');
  app.innerHTML='<div class="ini'+(INI.st===1?' wait':INI.st===2?' anim':'')+'" style="--el:'+(INI.st===2?Date.now()-INI.t0:0)+'ms">'
   +'<i class="ini-a"></i><div class="ini-mus" role="heading" aria-level="1"><img src="mus-logo.png?v=148" alt="MUS"></div><i class="ini-c"></i>'+saludo+'<i class="ini-d"></i>'
   +'<div class="ini-hoja"><i class="ini-fondo"></i><div class="ini-tit" role="heading" aria-level="2">¿Qué quieres jugar?</div>'
   +'<button type="button" class="ini-b ini-r">'+sin(IC_CARTAS)+'<span><b>'+(S.game?'Continuar partida':'Partida rápida')+'</b><small>'+(S.game?'Tienes una partida a medias':'Solo el marcador'+(off?'':'. Cuenta para tu ELO'))+'</small></span></button>'
   +'<div class="ini-dos">'+modo('ini-l',IC_TROFEO,'Partida de liga','Suma puntos y ELO<br>en tus ligas')
   +modo('ini-t',IC_CUADRO,'Partida de torneo',pend?'Juega tu cruce pendiente':'',pend?'<i class="ini-punto" role="img" aria-label="Torneo pendiente"></i>':'')+'</div></div></div>';
  {const a=app.querySelector('.ini-av');if(a){a.setAttribute('role','button');a.setAttribute('aria-label','Perfil');a.onclick=()=>{const t=document.querySelector('#tabbar [data-tab="me"]');if(t)t.click()}}}
  app.querySelector('.ini-r').onclick=()=>iniTocar(()=>S.game?continuarPartida():partidaRapida());
  app.querySelector('.ini-l').onclick=()=>{if(AUTH==='guest')return iniReg();if(S.game)return tAviso('Ya tienes una partida a medias. Acábala primero.');iniTocar(()=>rkElegir(()=>partidaLiga(SETUP_RK.slice())))};
  app.querySelector('.ini-t').onclick=()=>{if(AUTH==='guest')return iniReg();iniTocar(tElige)};
  if(user)tCargar();
}
/* E-139 · un solo toque a la vez mientras se abre la partida */
let iniOcupado=false;
async function iniTocar(fn){if(iniOcupado)return;iniOcupado=true;try{await fn()}finally{iniOcupado=false}}
/* Sin cuenta: hoja para registrarse al tocar liga o torneo */
function iniReg(){
  if(document.querySelector('.ini-reg'))return;
  const d=document.createElement('div');d.className='ini-reg';
  d.innerHTML='<div class="ini-rp" role="dialog" aria-modal="true" aria-label="Crear cuenta"><button type="button" class="ini-rc">Crear cuenta</button><button type="button" class="ini-rn" id="cx">Ahora no</button></div>';
  document.body.appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));
  const cerrar=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400)};
  d.onclick=e=>{if(e.target===d)cerrar()};
  d.querySelector('#cx').onclick=cerrar;
  d.querySelector('.ini-rc').onclick=()=>{d.remove();crearPerfil()};
}

/* E-89: en Inicio, los puntos de aviso de Ligas y Torneos se actualizan solos */
setInterval(async()=>{if(AUTH!=='user'||view!=='home'||document.hidden||document.querySelector('.ov'))return;
  const hay=()=>[rkInv().length>0,!!rkAvisos(),tL().some(tPend)].join();
  try{const a=hay();await cargarRankings();tAt=0;await tCargar();if(a!==hay()&&view==='home'&&!document.querySelector('.ov'))draw()}catch(e){}},30000);

/* E-90: al volver a la app se refrescan las amistades */
document.addEventListener('visibilitychange',async()=>{if(document.hidden||AUTH!=='user')return;try{await sincAmistades();if(view==='friends'&&!document.querySelector('.ov'))draw()}catch(e){}});

/* E-144 · con el teclado abierto, Enter hace lo mismo que el botón de aceptar (los campos que ya lo hacían no pasan por aquí) */
document.addEventListener('keydown',e=>{
  const t=e.target;
  if(e.key!=='Enter'||e.defaultPrevented||e.isComposing||!t||!t.matches||!t.matches('input:not([type=checkbox]):not([type=file]),textarea')||t.form)return;
  e.preventDefault();
  if(t.classList.contains('tg-in')){const a=t.closest('.ov').querySelector('#tga');if(a)a.click();return} /* torneo, «Añadir»: el teclado sigue abierto */
  t.blur(); /* nombre del perfil y buscador de listas: basta con cerrar el teclado (el nombre se guarda solo) */
  if(t.id==='pn'||t.id==='lsq')return;
  const b=(t.closest('.ov')||app).querySelector('#dk,#eqk,#ok,#tok');
  if(b&&!b.disabled)b.click();
});

/* E-92: ni Intro mantenida ni dos ventanas iguales */
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat){e.preventDefault();e.stopImmediatePropagation()}},true);
new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('ov')&&[...document.body.children].some(o=>o!==n&&o.className===n.className&&o.innerHTML===n.innerHTML))n.remove()}))).observe(document.body,{childList:true});
/* E-92: con sesión guardada no se ve un instante la pantalla de acceso */
(()=>{try{if(!Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)))return}catch(e){return}
  const v=document.createElement('div');v.id='ini-tapa';v.style.cssText='position:fixed;inset:0;z-index:9999;background:#1F5A3A';
 document.body.appendChild(v);const t0=Date.now(),id=setInterval(()=>{if(AUTH==='user'||Date.now()-t0>4000){clearInterval(id);v.remove()}},100)})();

/* E-153: las franjas (zonas seguras y barra de la hora) llevan siempre el color de la pantalla. iOS no deja oscurecer la barra,
   así que el velo de los diálogos se desvanece hasta transparente arriba y abajo para empalmar con ella. */
(function(){const R=document.documentElement,Y=document.body;let cur=null;
  const suma=(c,el)=>{if(!el)return c;const m=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[]).map(Number);if(m.length<3)return c;const a=m.length>3?m[3]:1;return c.map((v,i)=>Math.round(m[i]*a+v*(1-a)))},
    velo=o=>{if(o.dataset.velo)return;const k=getComputedStyle(o).backgroundColor,m=(k.match(/[\d.]+/g)||[]).map(Number);
      if(m.length<4||!m[3]||m[3]>=1)return; /* sin velo u opaco: no se toca */
      o.dataset.velo=1;const t='rgba('+m.slice(0,3).join(',')+',0)',p=(n,v)=>o.style.setProperty(n,v,'important');
      p('background','linear-gradient('+t+','+k+' 72px,'+k+' calc(100% - 72px),'+t+')');p('backdrop-filter','none');p('-webkit-backdrop-filter','none')};
  const f=()=>{const A=document.getElementById('app'),clz=document.querySelector('.clz');
    document.querySelectorAll('.ov').forEach(velo);
    const c=suma([31,90,58],clz||A),b=!clz&&A.classList.contains('inicio')?[18,60,38]:c; /* E-138: en Inicio abajo está la hoja */
    const v='rgb('+c.join(',')+')',w='rgb('+b.join(',')+')';if(v+w===cur)return;cur=v+w;
    [R,Y].forEach(e=>e.style.setProperty('background-color',v,'important'));R.style.setProperty('--bar',v);R.style.setProperty('--barb',w);const T=document.querySelector('meta[name=theme-color]');if(T)T.content=v};
  new MutationObserver(f).observe(Y,{childList:true,subtree:true});f()})();

/* E-131 · los nombres de pareja encogen hasta entrar en una línea (mínimo 11 px; si no, dos líneas) */
function encajaNombres(){document.querySelectorAll('.hfila>span:nth-child(2),.rkgl .rknm').forEach(e=>{
  const pon=(k,v)=>e.style.setProperty(k,v,'important');e.style.fontSize='';pon('white-space','nowrap');pon('overflow','hidden');pon('min-width','0');
  let n=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&n>11){n-=.5;pon('font-size',n+'px')}
  if(e.scrollWidth>e.clientWidth){pon('white-space','normal');pon('overflow-wrap','anywhere')}})}
new MutationObserver(()=>requestAnimationFrame(encajaNombres)).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',encajaNombres);
