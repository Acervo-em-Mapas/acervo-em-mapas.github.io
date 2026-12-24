// O índice é montado apenas na primeira busca, a partir dos próprios guias.
(() => {
 const field = document.querySelector('#q'), clear = document.querySelector('#clear');
 const panel = document.querySelector('#found'), results = document.querySelector('#hits');
 const notice = document.querySelector('#notice'), guides = document.querySelector('nav');
 const names = ['Espiritismo', 'Matrizes africanas', 'Budismo'];
 const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[^a-z0-9]+/g,' ').trim();
 async function source(url,id){
  const response=await fetch(url);
  if(!response.ok)throw new Error(url);
  if(!id)return response.json();
  const html=await response.text();
  const start=html.split('type="application/json" id="'+id+'">')[1];
  return JSON.parse(start.split('</script>')[0]);
 }
 function entry(guide,label,title,url,body){
  const heading=normalize(title);
  return {guide,label,title,url,heading,words:normalize([names[guide],label,title,body].join(' '))};
 }
 async function build(){
  const sets=await Promise.allSettled([
   source('kardec/data.json?v=2').then(({D,B,G,R})=>[
    ...D.map(([ref,q,a,flow,book],i)=>entry(0,'Mapa '+(i+1)+' · '+B[book],q,'kardec/mapas.html#ler-'+i,[ref,a,flow,'Allan Kardec'])),
    ...G.map(([term,meaning],i)=>entry(0,'Glossário',term,'kardec/mapas.html#gloss-'+i,meaning)),
    ...R.map(([n,t,scene],i)=>entry(0,'Caso prático '+(i+1),t,'kardec/mapas.html#pratica-'+(i+1),scene))
   ]),
   source('kardec/historias.html?v=2','historias-data').then(items=>items.map(({t,k,body},i)=>entry(0,'História · '+k,t,'kardec/historias.html#ler-'+(i+1),body))),
   source('matrizes/guia.json?v=5').then(items=>items.map(x=>entry(1,x.section,x.title,'matrizes/#texto-'+x.num,[x.lead,x.body,x.note]))),
   source('budismo/index.html?v=2','budismo-data').then(items=>items.flatMap(({t,r},i)=>r.map(([term,q,a],j)=>entry(2,t,term+' · '+q,'budismo/#leitura-'+(i+1)+'-'+(j+1),a))))
  ]);
  return {items:sets.flatMap(x=>x.value||[]),partial:sets.some(x=>x.status==='rejected')};
 }
 let pending,version=0;
 function node(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
 async function show(){
  const current=++version,term=normalize(field.value);
  clear.hidden=!field.value;
  panel.hidden=!term;
  guides.style.display=term?'none':'';
  results.replaceChildren();
  if(!term)return;
  notice.textContent='Buscando nos guias…';
  const {items,partial}=await (pending??=build());
  if(current!==version)return;
  if(partial)pending=null;
  const tokens=term.split(' ');
  const matches=items.filter(x=>tokens.every(w=>x.words.includes(w)));
  const score=x=>x.heading===term?3:x.heading.startsWith(term)?2:x.heading.includes(term)?1:0;
  matches.sort((a,b)=>score(b)-score(a));
  const total=matches.length;
  notice.textContent=(!total?'Nenhum resultado. Tente outra palavra.':total===1?'1 resultado':total+' resultados')+(partial?' Parte do acervo não carregou. Limpe a busca e tente novamente.':'');
  for(const [id,name] of names.entries()){
   const group=matches.filter(x=>x.guide===id);
   if(!group.length)continue;
   const section=document.createElement('section');
   section.append(node('h2',name+' ('+group.length+')'));
   let offset=0;
   const more=node('button','Mostrar mais em '+name);
   function append(){
    more.remove();
    for(const x of group.slice(offset,offset+6)){
     const link=node('a','');link.href=x.url;
     link.append(node('small',x.label),node('strong',x.title));
     section.append(link);
    }
    offset+=6;
    if(offset<group.length)section.append(more);
   }
   more.onclick=append;append();results.append(section);
  }
 }
 clear.onclick=()=>{field.value='';show();field.focus()};
 field.addEventListener('input',show);
 field.addEventListener('keydown',e=>{if(e.key==='Escape')clear.click()});
 window.addEventListener('pageshow',()=>{if(field.value||!panel.hidden)show()});
})();
