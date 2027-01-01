/* E-147 · Avatares emoji por familias (WebP 512x512 en img/av/). Se guarda «v» = familia-nombre. */
const AVFAM=[["mesa","La mesa del bar",["Garbanzo","Aceituna","Chato","Cortado","Tortilla","Porrón","Cacahuete","Cerveza"]],["palos","Baraja",["Oro","Copa","Espada","Basto","Naipe","Sota","Caballo","Rey"]],["personajes","Personajes",["Paisano","Marinero","Abuela","Muchacho","Flamenca","Punki","Bailarina","Hortelano"]]];
const avId=(f,n)=>f+'-'+n.toLowerCase().replace('ó','o');
const AVDATA={
'mesa-garbanzo':'img/av/mesa-garbanzo.webp',
'mesa-aceituna':'img/av/mesa-aceituna.webp',
'mesa-chato':'img/av/mesa-chato.webp',
'mesa-cortado':'img/av/mesa-cortado.webp',
'mesa-tortilla':'img/av/mesa-tortilla.webp',
'mesa-porron':'img/av/mesa-porron.webp',
'mesa-cacahuete':'img/av/mesa-cacahuete.webp',
'mesa-cerveza':'img/av/mesa-cerveza.webp',
'palos-oro':'img/av/palos-oro.webp',
'palos-copa':'img/av/palos-copa.webp',
'palos-espada':'img/av/palos-espada.webp',
'palos-basto':'img/av/palos-basto.webp',
'palos-naipe':'img/av/palos-naipe.webp',
'palos-sota':'img/av/palos-sota.webp',
'palos-caballo':'img/av/palos-caballo.webp',
'palos-rey':'img/av/palos-rey.webp',
'personajes-paisano':'img/av/personajes-paisano.webp',
'personajes-marinero':'img/av/personajes-marinero.webp',
'personajes-abuela':'img/av/personajes-abuela.webp',
'personajes-muchacho':'img/av/personajes-muchacho.webp',
'personajes-flamenca':'img/av/personajes-flamenca.webp',
'personajes-punki':'img/av/personajes-punki.webp',
'personajes-bailarina':'img/av/personajes-bailarina.webp',
'personajes-hortelano':'img/av/personajes-hortelano.webp'
};
AVDATA['mesa-naipe']=AVDATA['palos-naipe'];
AVDATA['personajes-vecina']=AVDATA['personajes-muchacho'];
AVDATA['personajes-cocinera']=AVDATA['personajes-flamenca'];
/* E-171 · Se precargan al abrir (primero los de tus amigos) y quedan en memoria: salen al instante */
const AVMEM={},avPre=k=>{const u=AVDATA[k];if(u&&!AVMEM[u]){const i=new Image();i.src=u;AVMEM[u]=i;if(i.decode)i.decode().catch(()=>{})}};
avPre('personajes-muchacho');
addEventListener('DOMContentLoaded',()=>{try{S.friends.forEach(f=>f.av&&avPre(f.av.v))}catch(e){}Object.keys(AVDATA).forEach(avPre)});
