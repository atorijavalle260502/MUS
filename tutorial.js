/* ===== E-164 · Tutorial general (Inicio y tapetes). Todo vive aquí: para quitarlo, borra su <script> en index.html.
   Cuadro «Tutorial» de Inicio y truco de 5 toques: provisionales, marcados más abajo. ===== */
(function(){
const V='#123C26',CR='#FDF8E8',mem={};
const visto=k=>{try{return mem[k]||localStorage.getItem('musTut_'+k)==='1'}catch(e){return !!mem[k]}};
const marca=k=>{mem[k]=1;try{localStorage.setItem('musTut_'+k,'1')}catch(e){}};
const q=s=>[...document.querySelectorAll(s)];
const tab=t=>'#tabbar [data-tab="'+t+'"]';
const MAS={t:'Toca el + junto a un jugador y sienta a tus amigos en la mesa.'};
const MENU='Dentro del menú puedes ajustar a cuánto se juega y también cambiar de tapete. ¡Suerte!';
/* h: qué resaltar (null = nada). u: unir todo en un solo hueco. Un paso sin nada que resaltar se salta. */
const PASOS={
  h:[{t:'¡Bienvenido a MUS! ¿Te explico en un momento cómo funciona?',b:'Claro'},
     {t:'Partida rápida: un toque y ya estás contando.',h:()=>q('.ini-r')},
     {t:'¡Crea una liga con tus amigos! Suma puntos ganándoles partidas y demuestra quién es el mejor jugador.',h:()=>q('.ini-l,'+tab('rankings'))},
     {t:'O si lo preferís… montad un torneo por parejas hasta que solo quede una. ¡Que gane la mejor!',h:()=>q(tab('torneos'))},
     {t:'En liga y torneo, podéis contar con la app o apuntar el resultado a mano al final. ¡Todo vale!',h:()=>q('.ini-l,.ini-t')},
     {t:'Y por último… ¡el ELO! Tu ELO refleja tu nivel como jugador. Gana partidas y hazlo subir. Cuanto más fuerte el rival, más ELO ganas.',h:()=>q('.ini-elo')}],
  c:[{t:MAS.t,h:()=>{if(S.game.tor)return[];const a=q('.clz .cadd');return a.length?a:q('.clz .cm:not(.s0) .cnm')}},
     {t:MENU,h:()=>q('#cmenu')}],
  k:[{t:'Toca un lance para apuntar el envite. Al acabar, arrastra los puntos al equipo que los haya ganado.',h:()=>q('.table.nt .slot'),u:1},
     {t:MAS.t,h:()=>q('.table.nt [data-as]')},
     {t:MENU,h:()=>q('.table.nt .mesa #b')}]
};

const css=document.createElement('style');
css.textContent=`
#tut{position:fixed;inset:0;z-index:50;touch-action:none;font-family:'DM Sans',sans-serif;color:${V};padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);animation:tutin .25s ease-out}
#tut>svg{position:absolute;left:0;top:0}
#tut .tav{position:absolute;box-sizing:border-box;border-radius:50%;border:4px solid ${CR};object-fit:cover;box-shadow:0 5px 0 rgba(0,0,0,.25)}
#tut .tc{position:absolute;box-sizing:border-box;background:${CR};border-radius:26px;padding:20px 18px 14px;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.25)}
#tut .tc p{margin:0 0 14px;font-size:18px;line-height:1.35;font-weight:700}
#tut.min .tc{border-radius:20px;padding:14px 14px 10px;text-align:left}
#tut.min .tc p{margin-bottom:8px;font-size:15px}
#tut .tail{position:absolute;width:16px;height:16px;background:${CR};transform:rotate(45deg)}
#tut .tf{display:flex;justify-content:space-between;align-items:center;gap:8px}
#tut .tn{display:flex;gap:4px;align-items:center;font-size:13px;font-weight:700}
#tut .tn i{width:7px;height:7px;border-radius:4px;background:#B5D6C0}
#tut .tn i.on{width:18px;background:${V}}
#tut.min .tn i{display:none}
#tut button{all:unset;box-sizing:border-box;cursor:pointer;font:800 15px 'DM Sans',sans-serif;text-align:center;min-height:44px;-webkit-tap-highlight-color:transparent}
#tut button.tx{font-size:14px;font-weight:700;color:${V};padding:0 4px}
#tut button.ok{background:${V};color:${CR};border-radius:23px;padding:0 20px;box-shadow:0 3px 0 #08230f}
#tut button:focus-visible{outline:3px solid #2f7a4f;outline-offset:2px}
#tutb{position:fixed;z-index:8;top:calc(env(safe-area-inset-top,0px) + 12px);right:max(16px,calc(50vw - 244px));display:flex;align-items:center;gap:7px;height:40px;padding:0 15px;margin:0;width:auto;border:0;border-radius:20px;background:${CR};color:${V};font:800 14px 'DM Sans',sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.25);text-shadow:none}
.table.nt .nsc strong,.clz .cring{touch-action:manipulation;-webkit-user-select:none;user-select:none}
@keyframes tutin{from{opacity:0}}
@media (prefers-reduced-motion:reduce){#tut{animation:none}}`;
document.head.appendChild(css);

let T=null,previo='';
const libre=()=>!document.querySelector('.ov,.ini-reg,.legal-ov,#ini-tapa,#entcap,#boot:not(.off)')&&!document.documentElement.classList.contains('ent');
function sitio(){
  if(!AUTH)return null;
  if(view==='home')return INI.st===3&&document.querySelector('.ini')?'h':null;
  if(view!=='game'||!S.game||S.game.fin!=null)return null;
  return document.querySelector('#app .clz')?'c':document.querySelector('#app .table.nt')?'k':null;
}
function empezar(k){
  cerrar();
  const pasos=PASOS[k].filter(p=>!p.h||p.h().length);
  if(!pasos.length)return;
  const d=document.createElement('div');d.id='tut';d.className=k==='h'?'':'min';
  d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Tutorial');
  /* los gestos de la app (cambiar de pestaña, volver) no ven los toques sobre el tutorial */
  ['touchstart','touchmove','touchend'].forEach(n=>d.addEventListener(n,e=>{e.stopPropagation();if(n==='touchmove'&&e.cancelable)e.preventDefault()},{passive:false}));
  document.body.appendChild(d);
  T={k,pasos,i:0,d,sig:''};pintar();
}
function cerrar(){if(T){T.d.remove();T=null}}
function fin(){marca(T.k);cerrar();cuadro()}
function huecos(p){
  let r=(p.h?p.h():[]).map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.height).map(b=>({x:b.left-4,y:b.top-4,w:b.width+8,h:b.height+8}));
  if(p.u&&r.length){const x=Math.min(...r.map(a=>a.x)),y=Math.min(...r.map(a=>a.y));r=[{x,y,w:Math.max(...r.map(a=>a.x+a.w))-x,h:Math.max(...r.map(a=>a.y+a.h))-y}]}
  return r;
}
const firma=p=>innerWidth+'x'+innerHeight+JSON.stringify(huecos(p).map(a=>[a.x,a.y,a.w,a.h].map(Math.round)));
function pintar(){
  const p=T.pasos[T.i],n=T.pasos.length,d=T.d,min=T.k!=='h',H=huecos(p),W=innerWidth,A=innerHeight;
  T.sig=firma(p);
  const boton=p.b||(T.i===n-1?'¡A jugar!':'Siguiente');
  const rec=(a,f)=>'<rect x="'+a.x+'" y="'+a.y+'" width="'+a.w+'" height="'+a.h+'" rx="'+Math.min(24,a.w/2,a.h/2)+'" '+f+'/>';
  d.innerHTML='<svg width="'+W+'" height="'+A+'" aria-hidden="true"><mask id="tutm"><rect width="100%" height="100%" fill="#fff"/>'+H.map(a=>rec(a,'fill="#000"')).join('')+'</mask><rect width="100%" height="100%" fill="rgba(4,26,15,'+(min?.6:.72)+')" mask="url(#tutm)"/>'+H.map(a=>rec(a,'fill="none" stroke="'+CR+'" stroke-width="3"')).join('')+'</svg>'
    +'<img class="tav" alt="" src="'+AVDATA['personajes-muchacho']+'"><div class="tc"><p>'+p.t+'</p><div class="tf"><button type="button" class="tx">Saltar</button><span class="tn">'+p0(n)+(T.i+1)+'/'+n+'</span><button type="button" class="ok">'+boton+'</button></div></div>';
  d.querySelector('.tx').onclick=fin;
  d.querySelector('.ok').onclick=()=>{if(!T)return;if(T.i<T.pasos.length-1){T.i++;pintar()}else fin()};
  colocar(H,min);
}
const p0=n=>Array.from({length:n},(_,i)=>'<i'+(i===T.i?' class="on"':'')+'></i>').join('');
/* El bocadillo va en una franja libre, sin tapar lo resaltado */
function colocar(H,min){
  const d=T.d,c=d.querySelector('.tc'),av=d.querySelector('.tav'),s=getComputedStyle(d),W=innerWidth,A=innerHeight;
  const col=Math.min(W,520),x0=(W-col)/2,y0=parseFloat(s.paddingTop)+8,y1=A-parseFloat(s.paddingBottom)-8;
  c.style.left=x0+(min?90:24)+'px';c.style.width=col-(min?100:48)+'px';
  const ch=c.offsetHeight;
  const libres=[];let y=y0;
  H.map(a=>[a.y-10,a.y+a.h+10]).sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(a>y)libres.push([y,a]);y=Math.max(y,b)});
  if(y1>y)libres.push([y,y1]);
  const falta=min?ch:ch+100,medio=A/2;
  const caben=libres.filter(([a,b])=>b-a>=falta).sort((a,b)=>Math.abs((a[0]+a[1])/2-medio)-Math.abs((b[0]+b[1])/2-medio));
  const g=caben[0]||libres.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||[y0,y1];
  const dm=min?72:Math.max(80,Math.min(170,g[1]-g[0]-ch-10)),alto=min?ch:dm+10+ch;
  let top=medio-alto/2;
  const uno=min&&H.length===1?H[0]:null;
  if(uno)top=uno.y>g[0]+1&&g[1]<=uno.y?uno.y-alto-22:uno.y+uno.h+22;
  top=Math.max(g[0],Math.min(top,g[1]-alto));
  if(!min){
    av.style.cssText='width:'+dm+'px;height:'+dm+'px;left:'+(W-dm)/2+'px;top:'+top+'px';
    c.style.top=top+dm+10+'px';
  }else{
    c.style.top=top+'px';
    av.style.cssText='width:72px;height:72px;left:'+(x0+10)+'px;top:'+(top+Math.min(30,ch-72))+'px';
    if(uno){const t=document.createElement('i');t.className='tail';
      const cx=Math.max(20,Math.min(uno.x+uno.w/2-(x0+90)-8,col-100-36));
      t.style.left=cx+'px';t.style[uno.y>top?'bottom':'top']='-7px';c.appendChild(t)}
  }
}
/* PROVISIONAL · cuadro de Inicio para repetir su tutorial */
function cuadro(){
  let b=document.getElementById('tutb');
  if(!(sitio()==='h'&&!T&&libre())){if(b)b.remove();return}
  if(b)return;
  b=document.createElement('button');b.type='button';b.id='tutb';
  b.innerHTML='<svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true"><path d="M1 1l9 5-9 5z" fill="currentColor"/></svg>Tutorial';
  b.onclick=()=>{empezar('h');cuadro()};
  document.body.appendChild(b);
}
function tick(){
  const s=sitio();
  if(T){
    if(s!==T.k)cerrar();
    else{const ok=libre();T.d.style.display=ok?'':'none';if(ok&&firma(T.pasos[T.i])!==T.sig)pintar()}
  }else if(s&&!visto(s)&&libre()){
    /* espera a que la pantalla esté quieta (dos lecturas iguales) */
    const f=s+firma(PASOS[s].find(p=>p.h));
    if(f===previo)empezar(s);else previo=f;
  }else previo='';
  cuadro();
}
setInterval(tick,300);
/* PROVISIONAL · 5 toques seguidos (3 s): ×1 de tu alfombra (Clásico) o tu marcador grande (Contador). Solo mira, no toca el conteo. */
let toques=[];const baja={};
const diana=()=>{
  if(sitio()==='c')return document.querySelector('.clz .cm.s0 .cring');
  if(sitio()==='k'){const k=Math.max(0,S.game.p.indexOf(meId()))>>1;return document.querySelector('.table.nt .half:not(.rot) .k'+k+' strong')}
  return null;
};
const dentro=(e,el)=>{const b=el.getBoundingClientRect();return e.clientX>=b.left-8&&e.clientX<=b.right+8&&e.clientY>=b.top-8&&e.clientY<=b.bottom+8};
document.addEventListener('pointerdown',e=>{baja[e.pointerId]=[e.clientX,e.clientY]},true);
document.addEventListener('pointerup',e=>{
  const a=baja[e.pointerId];delete baja[e.pointerId];
  if(T||!a||!libre())return;
  const el=diana();
  if(!el||!dentro(e,el)||Math.hypot(e.clientX-a[0],e.clientY-a[1])>12){toques=[];return}
  const t=Date.now();toques=toques.filter(x=>t-x<3000).concat(t);
  if(toques.length>=5){toques=[];setTimeout(()=>{const s=sitio();if(s==='c'||s==='k')empezar(s)},60)}
},true);
})();
