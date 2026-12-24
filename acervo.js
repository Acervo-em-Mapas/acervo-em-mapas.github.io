// Leitura local. Não grava consultas em URLs nem envia o histórico a um servidor.
window.Acervo=(()=>{
 const ids=['kardec','matrizes','budismo'];
 function get(key,fallback=null,session=false){
  try{return JSON.parse((session?sessionStorage:localStorage).getItem('am:'+key))??fallback}catch{return fallback}
 }
 function set(key,value,session=false){
  try{(session?sessionStorage:localStorage).setItem('am:'+key,JSON.stringify(value));return true}catch{return false}
 }
 function mark(id,title,route){
  if(!ids.includes(id)||!title||!route.startsWith(id+'/'))return;
  set('recent',[{id,title,route},...recent().filter(x=>x.id!==id)].slice(0,3))
 }
 function recent(){
  let a=get('recent',[]);
  return Array.isArray(a)?a.filter(x=>x&&ids.includes(x.id)&&typeof x.title==='string'&&/^(kardec\/(mapas|historias)\.html|matrizes\/|budismo\/)#[a-z0-9-]+$/.test(x.route)):[]
 }
 function search(){return get('results',null,true)?.term}
 function back(){return search()?'<a class="am-back" href="../#busca">← Voltar aos resultados</a>':''}
 function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
 function match(text,q){let s=norm(text);return norm(q).split(' ').every(w=>s.includes(w))}
 return {get,set,mark,recent,back,search,match}
})();
