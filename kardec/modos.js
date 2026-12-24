const modos=(()=>{
 const head=document.querySelector('#barra'), story=head.dataset.mode==='historias', key=story?'historias':'mapas',other=story?'mapas':'historias'
 const read=(k,def=null)=>{try{return JSON.parse(sessionStorage.getItem('km:'+k))??def}catch{return def}}
 const write=(k,v)=>{try{sessionStorage.setItem('km:'+k,JSON.stringify(v))}catch{}}
 const stored=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
 const prefs=stored('km:aparencia',stored('histMare',{}))
 const style={dark:!!prefs.dark,size:prefs.size||20}
 const paths={mapas:'mapas.html',historias:'historias.html'}
 const route=()=>location.hash||'#inicio'
 let back=read('troca')===key?read(key):null
 write('troca',null)
 if(back?.route!==route())back=null
 let mounted=false
 head.innerHTML=`<div class="mast">
 <div class="origins"><a href="../" aria-label="Voltar ao Acervo em Mapas">← Acervo</a><a class="brand" href="./" aria-label="Espiritismo · escolher forma de leitura">Espiritismo</a></div>
 <nav class="modes" aria-label="Formas de leitura">${['mapas','historias'].map(id=>`<a data-view="${id}" ${id===key?'aria-current="page"':''} href="${paths[id]}">${id==='mapas'?'Mapas':'Histórias'}</a>`).join('')}</nav>
 <button class="menuBtn" aria-controls="painel" aria-expanded="false">Menu</button>
 <div id="painel" hidden>
 <nav id="nav" aria-label="Navegação de ${key}">${story?'<a href="#inicio">Início das histórias</a><a href="#sumario">Índice de histórias</a>':''}</nav>
 <div class="opts"><span>Texto</span><button id="smaller" aria-label="Diminuir texto">A−</button><button id="larger" aria-label="Aumentar texto">A+</button><button id="night" aria-pressed="false">Modo escuro</button></div>
 <a href="../">← Acervo em Mapas</a><a class="pdf" href="Kardec-em-${key}.pdf" download>Baixar PDF de ${story?'Histórias':'Mapas'}</a>
 </div></div>`
 const toggle=head.querySelector('.menuBtn'),panel=head.querySelector('#painel'),target=head.querySelector('[data-view="'+other+'"]')
 function close(){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu'}
 toggle.onclick=()=>{if(!panel.hidden)return close();panel.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.textContent='Fechar';panel.querySelector('a,button')?.focus()}
 document.addEventListener('click',e=>{if(!head.contains(e.target)||e.target.closest('a,#nav button'))close()})
 document.addEventListener('focusin',e=>{if(!panel.contains(e.target)&&e.target!==toggle)close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();toggle.focus()}})
 function paint(){
 document.body.classList.toggle('night',style.dark)
 document.body.style.setProperty('--size',style.size+'px')
 head.querySelector('#night').setAttribute('aria-pressed',String(style.dark))
 head.querySelector('#smaller').disabled=style.size<=16
 head.querySelector('#larger').disabled=style.size>=28
 try{localStorage.setItem('km:aparencia',JSON.stringify(style))}catch{}
 }
 head.querySelector('#night').onclick=()=>{style.dark=!style.dark;paint()}
 head.querySelector('#smaller').onclick=()=>{style.size=Math.max(16,style.size-2);paint()}
 head.querySelector('#larger').onclick=()=>{style.size=Math.min(28,style.size+2);paint()}
 paint()
 function snapshot(){
 if(!mounted&&!document.querySelector("main article"))return
 const el=document.querySelector('main')
 const open=[...el.querySelectorAll('details')].map(t=>t.open)
 write(key,{route:route(),y:scrollY,open,ratio:scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),width:innerWidth,size:style.size})
 if(!story)write('filter',filters)
 }
 function dest(){
 let last=read(other)?.route
 if(!last&&other==='historias'){let j=stored('histMare',{}).last;if(j)last='#voltar-'+j}
 if(!last&&other==='mapas'){let a=stored('kardec',{});if(a.opened)last='#ler-'+a.last;else if(a.chapter)last='#cap-'+a.chapter}
 target.href=paths[other]+(last||'#inicio')
 }
 dest()
 head.querySelector('[aria-current]').onclick=e=>e.preventDefault()
 target.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 snapshot();if(story)remember();dest();write('troca',other)
 })
 addEventListener('pagehide',snapshot)
 addEventListener('pageshow',e=>{if(e.persisted){dest();Object.assign(style,stored('km:aparencia',{}));paint();close()}})
 history.scrollRestoration='manual'
 function restore(){
 mounted=true
 const b=back;back=null
 if(!b||b.route!==route())return
 document.querySelectorAll('main details').forEach((t,j)=>t.open=!!b.open[j])
 const place=()=>window.scrollTo(0,b.width===innerWidth&&style.size===b.size?b.y:b.ratio*Math.max(0,document.documentElement.scrollHeight-innerHeight))
 place()
 const initial=scrollY
 document.fonts.ready.then(()=>{if(route()===b.route&&initial===scrollY)place()})
 }
 const guide=`<div class="guide" role="region" aria-label="Como usar este guia"><div><a href="./">Início do guia</a><h2>${story?'Leitura em histórias':'Mapas de ideias'}</h2></div><p>${story?'As sete histórias são fictícias. No fim de cada uma, abra “Para aprofundar” para consultar os mapas de ideias e as fontes.':'Cada mapa responde a uma pergunta e liga três ideias. Siga o plano de 30 dias ou escolha um tema em Menu → Buscar mapas.'}</p></div>`
 return {guide,restore,filters:read('filter',{})}
})()
