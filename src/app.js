(()=>{
const URL_='https://nhkkvzpitmsllwefhomp.supabase.co',KEY='sb_publishable_ZAb-CZuf9iT8pFJmIgrLOw_s3b-inAC';
const PERFIS=['MBRAS','ACADEMY','IBVI','MBRAS CONVERSA'],ETAPAS=['Em redação','Em aprovação','Ajustes','Aprovado','Reprovado','Postado'],STATUS=['A planejar','Em andamento','Concluído'];
const SECOES=['Seleção exclusiva','Imóveis comerciais','Arquitetura & Design','Em destaque'],SUB={'Seleção exclusiva':'Propriedades excepcionais','Imóveis comerciais':'Espaços corporativos','Arquitetura & Design':'Curadoria exclusiva','Em destaque':'Curadoria especial'};
const T={
publicacoes:['publicação',[['titulo','Título','text',1],['imagem','Card (PNG, JPG ou WEBP, até 10 MB)','file'],['perfil','Perfil',PERFIS],['data_publicacao','Data de publicação','date'],['urgencia','Urgência',['Normal','Atenção','Urgente']],['notas','Legenda','area'],['ajuste','Ajuste ou motivo da reprovação','area'],['etapa','Situação',ETAPAS]]],
objetivos:['objetivo',[['titulo','Título do objetivo','text',1],['descricao','Descrição (do que se trata)','area']]],
resultados_chave:['resultado-chave',[['titulo','Resultado-chave','text',1],['objetivo_id','Objetivo','obj',1],['progresso','Progresso (%)','number',1]]],
sprint_itens:['entrega da sprint',[['titulo','Entrega','text',1],['mes','Mês da sprint','month',1],['status','Status',STATUS]]],
projetos:['projeto',[['nome','Nome','text',1],['secao','Seção do painel',SECOES],['imagem','Foto (PNG, JPG ou WEBP, até 10 MB)','file'],['codigo','Código (ex.: MB19655)','text'],['bairro','Bairro','text'],['tipo','Tipo (casa, apartamento, cobertura, lançamento)','text'],['area','Área (m²)','number'],['suites','Suítes','number'],['vagas','Vagas','number'],['preco','Preço (R$)','number'],['link','Link da página (https://)','url'],['descricao','Descrição','area']]],
materiais:['material',[['titulo','Título','text',1],['link','Link (https://)','url']]],
noticias:['notícia',[['titulo','Título','text',1],['imagem','Foto de capa (PNG, JPG ou WEBP, até 10 MB)','file'],['fonte','Fonte e data','text'],['link','Link (https://)','url']]]};
const D={};for(const t in T)D[t]=[];
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],abertos=new Set();let mesesIniciados=false;
{const q=document.querySelector('#sprints .board');if(q){const m=document.createElement('div');m.id='meses';m.className='meses';q.replaceWith(m)}}
let S=null,perfil='Todos',cur=null,mes=new Date(new Date().getFullYear(),new Date().getMonth(),1);
const ISO=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
try{S=JSON.parse(localStorage.getItem('sessao'))}catch(e){}
const $=(s,r=document)=>r.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const keep=()=>{try{S?localStorage.setItem('sessao',JSON.stringify(S)):localStorage.removeItem('sessao')}catch(e){}};
const tema=t=>{document.documentElement.dataset.tema=t;$$('.tema').forEach(b=>{b.textContent=t==='escuro'?'Tema claro':'Tema escuro';b.setAttribute('aria-pressed',t==='escuro')})};
let TEMA='claro';try{TEMA=localStorage.getItem('tema')||(matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro')}catch(e){}
tema(TEMA);
$$('.tema').forEach(b=>b.onclick=()=>{TEMA=TEMA==='escuro'?'claro':'escuro';try{localStorage.setItem('tema',TEMA)}catch(e){}tema(TEMA)});
const toast=m=>{const t=$('#aviso');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,5000)};
async function auth(type,body){
const r=await fetch(URL_+'/auth/v1/token?grant_type='+type,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
if(!r.ok)throw new Error('auth');const j=await r.json();S={a:j.access_token,r:j.refresh_token,email:j.user.email};keep()}
async function api(path,opt={},again=true){
const r=await fetch(URL_+'/rest/v1/'+path,{...opt,headers:{apikey:KEY,Authorization:'Bearer '+S.a,'Content-Type':'application/json',Prefer:'return=representation'}});
if(r.status===401&&again){try{await auth('refresh_token',{refresh_token:S.r})}catch(e){S=null;keep();draw();throw new Error('Sua sessão expirou. Entre novamente.')}return api(path,opt,false)}
if(r.status===403)throw new Error('Seu e-mail ainda não está liberado para a equipe.');
if(!r.ok)throw new Error('Não foi possível concluir. Confira os campos e tente de novo.');
const j=await r.json();if(opt.method&&!j.length)throw new Error('Nada foi alterado. Confira se o seu e-mail está liberado.');return j}
async function load(){
if(!S)return draw();
try{await Promise.all(Object.keys(T).map(async t=>D[t]=await api(t+'?select=*&order=criado_em'+(t==='noticias'?'.desc':''))))}catch(e){toast(e.message)}
draw()}
const br=d=>d?d.split('-').reverse().join('/'):'';
function item(t,row,titulo,meta){
const b=el('button','item');b.type='button';b.append(el('strong',0,titulo));if(meta)b.append(el('span',0,meta));
b.onclick=()=>open_(t,row);return b}
function fill(box,nodes,vazio){box.replaceChildren(...(nodes.length?nodes:[el('div','hint',S?vazio:'Entre para ver e salvar os dados.')]))}
const IMG={};
const obj=(path,modo='')=>URL_+'/storage/v1/object/'+modo+'cards/'+path;
const cab=extra=>({apikey:KEY,Authorization:'Bearer '+S.a,...extra});
function foto(path){
const i=el('img','foto');i.alt='';
IMG[path]=IMG[path]||fetch(obj(path,'authenticated/'),{headers:cab()}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b));
IMG[path].then(u=>i.src=u).catch(()=>{delete IMG[path];i.alt='Imagem indisponível'});return i}
const apagar=path=>fetch(obj(path),{method:'DELETE',headers:cab()}).catch(()=>{});
async function subir(file){
const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[file.type];
if(!ext||file.size>10485760)throw new Error('Envie uma imagem PNG, JPG ou WEBP de até 10 MB.');
await api('publicacoes?select=id&limit=1');
const path=crypto.randomUUID()+'.'+ext,r=await fetch(obj(path),{method:'POST',headers:cab({'Content-Type':file.type}),body:file});
if(!r.ok)throw new Error('Não foi possível enviar a imagem. Confira se o seu e-mail está liberado.');return path}
async function aprovar(p,b){
if(b)b.disabled=true;
try{await api('publicacoes?id=eq.'+p.id+'&imagem=eq.'+p.imagem+'&etapa=eq.'+encodeURIComponent('Em aprovação'),{method:'PATCH',body:JSON.stringify({etapa:'Aprovado',ajuste:null})});toast('Card aprovado.')}
catch(e){toast(e.message)}
await load()}
function cartao(p){
const w=el('div','cartao'),b=item('publicacoes',p,p.titulo,[p.perfil,br(p.data_publicacao)||'Sem data'].join(' · '));
const c=el('div','item');c.tabIndex=0;c.setAttribute('role','button');c.append(p.imagem?foto(p.imagem):el('span','semfoto','Sem card ainda'),...b.childNodes);
if(p.imagem)c.firstChild.draggable=false;
c.onclick=()=>open_('publicacoes',p);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.onclick()}};w.append(c);
if(p.etapa!=='Postado'&&(p.urgencia==='Urgente'||p.urgencia==='Atenção')){const u=el('span','urg',p.urgencia);u.dataset.u=p.urgencia;c.append(u)}
w.draggable=true;w.ondragstart=e=>{arrastado=p.id;e.dataTransfer.setData('text/plain',p.id);e.dataTransfer.effectAllowed='move'};
w.ondragend=()=>{arrastado=null;$$('.alvo').forEach(x=>x.classList.remove('alvo'))};
if((p.etapa==='Ajustes'||p.etapa==='Reprovado')&&p.ajuste)w.append(el('p','pedido',p.ajuste));
const a=el('div','linha'),bt=(txt,cls,fn)=>{const x=el('button',cls,txt);x.type='button';x.onclick=()=>fn(x);a.append(x)},editar=()=>open_('publicacoes',p);
if(p.etapa==='Em redação'){if(p.imagem)bt('Enviar para aprovação','btn',()=>mover(p,'Em aprovação'));else bt('Subir card','btn',editar)}
if(p.etapa==='Em aprovação'){if(p.imagem)bt('Aprovar','btn',x=>aprovar(p,x));else bt('Subir card','btn',editar);bt('Pedir ajuste','btn ghost',()=>mover(p,'Ajustes'));bt('Reprovar','btn ghost',()=>mover(p,'Reprovado'))}
if(p.etapa==='Ajustes')bt('Subir novo card','btn ghost',editar);
if(p.etapa==='Aprovado')bt('Marcar como postado','btn ghost',()=>mover(p,'Postado'));
if(a.children.length)w.append(a);return w}
let arrastado=null;
async function mover(p,etapa){
if(!p||p.etapa===etapa)return;
if(etapa==='Ajustes'||etapa==='Reprovado')return open_('publicacoes',p,null,etapa);
if((etapa==='Em aprovação'||etapa==='Aprovado')&&!p.imagem)return toast('Suba o card primeiro.');
if(etapa==='Aprovado'&&p.etapa==='Em aprovação')return aprovar(p);
if(etapa==='Aprovado'&&p.etapa!=='Postado')return toast('Envie para aprovação antes.');
if(etapa==='Postado'&&p.etapa!=='Aprovado')return toast('Só um card aprovado pode ser marcado como postado.');
try{await api('publicacoes?id=eq.'+p.id+'&etapa=eq.'+encodeURIComponent(p.etapa),{method:'PATCH',body:JSON.stringify(etapa==='Em redação'||etapa==='Em aprovação'?{etapa,ajuste:null}:{etapa})});toast('Card movido para '+etapa+'.')}
catch(e){toast(e.message)}
await load()}
function galeria(r){
const g=r.galeria,d=el('dialog','galeria'),topo=el('div','topo'),grande=el('div','grande'),tira=el('div','tira'),conta=el('span','conta');let i=0;
const ir=n=>{i=(n+g.length)%g.length;grande.replaceChildren(foto(g[i]));conta.textContent=(i+1)+' / '+g.length;[...tira.children].forEach((c,k)=>c.classList.toggle('on',k===i));tira.children[i].scrollIntoView({block:'nearest',inline:'center'})};
const bt=(txt,cls,fn,rot)=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;if(rot)b.setAttribute('aria-label',rot);return b};
topo.append(el('h2',0,r.nome),conta,bt('Fechar','btn ghost',()=>d.close()));
g.forEach((p,k)=>tira.append((()=>{const b=bt('','mini',()=>ir(k),'Foto '+(k+1));b.append(foto(p));return b})()));
const area=el('div','palco');area.append(bt('‹','nav ant',()=>ir(i-1),'Foto anterior'),grande,bt('›','nav prox',()=>ir(i+1),'Próxima foto'));
d.append(topo,area,tira);d.onkeydown=e=>{if(e.key==='ArrowLeft')ir(i-1);if(e.key==='ArrowRight')ir(i+1)};d.onclose=()=>d.remove();
document.body.append(d);d.showModal();ir(0)}
function draw(){
$$('[data-auth]').forEach(b=>b.textContent=S?'Sair':'Entrar');
if(!S)for(const t in D)D[t]=[];
const pubs=D.publicacoes.filter(p=>perfil==='Todos'||p.perfil===perfil);
$$('[data-etapa]').forEach(c=>{const l=pubs.filter(p=>p.etapa===c.dataset.etapa);$('.count',c).textContent=l.length;
fill($('.items',c),l.map(cartao),'Nenhum card aqui.')});
const mb=$('#meses');if(mb){const gr={};D.sprint_itens.forEach(p=>{(gr[p.mes||'sem']=gr[p.mes||'sem']||[]).push(p)});const ks=Object.keys(gr).sort((a,b)=>a==='sem'?1:b==='sem'?-1:a.localeCompare(b));
if(!mesesIniciados&&ks.length){mesesIniciados=true;const h=ISO(new Date()).slice(0,7),k=ks.find(k=>k!=='sem'&&k>=h&&gr[k].some(p=>p.status!=='Concluído'))||ks[0];abertos.add(k)}
mb.replaceChildren(...(ks.length?ks.map(k=>{const l=gr[k],fe=l.filter(p=>p.status==='Concluído').length,ab=abertos.has(k),w=el('div','mes'+(ab?' aberto':'')),nome=k==='sem'?'Sem mês':MESES[+k.slice(5,7)-1]+' '+k.slice(0,4);
const b=el('button','mes-btn');b.type='button';b.setAttribute('aria-expanded',ab);const pc=Math.round(fe/l.length*100),bar=el('span','barra'),fl=el('i');fl.style.width=pc+'%';bar.append(fl);
b.append(el('strong',0,nome),el('span','mes-info',fe+' de '+l.length+' concluídas'),bar,el('span','seta','›'));
b.onclick=()=>{abertos.has(k)?abertos.delete(k):abertos.add(k);draw()};w.append(b);
if(ab){const c=el('div','entregas');l.forEach(p=>{const it=item('sprint_itens',p,p.titulo,p.status);it.dataset.s=p.status;c.append(it)});w.append(c)}return w}):[el('div','hint',S?'Nenhuma sprint cadastrada ainda.':'Entre para ver e salvar os dados.')]))}
$$('[data-list]').forEach(box=>{const t=box.dataset.list;const l=D[t];
const c=box.closest('.card'),n=c&&$('.count',c);if(n)n.textContent=l.length;
fill(box,l.map(r=>{
if(t==='resultados_chave'){const o=D.objetivos.find(o=>o.id===r.objetivo_id);return item(t,r,r.titulo,r.progresso+'% · '+(o?o.titulo:''))}
if(t==='projetos'){const w=el('article','projeto'),ok=/^https?:\/\//i.test(r.link||''),b=el('button','item');b.type='button';b.onclick=()=>open_(t,r);
const n=x=>x==null?null:Number(x).toLocaleString('pt-BR'),med=[r.area!=null?n(r.area)+' m²':null,r.suites!=null?r.suites+(r.suites==1?' suíte':' suítes'):null,r.vagas!=null?r.vagas+(r.vagas==1?' vaga':' vagas'):null].filter(Boolean).join(' · ');
const capa=r.imagem||(r.galeria&&r.galeria[0]);b.append(capa?foto(capa):el('span','semfoto','Sem foto'),el('strong',0,r.nome));
const loc=[r.bairro,r.tipo].filter(Boolean).join(' · ');if(loc)b.append(el('span','loc',loc));if(med)b.append(el('span','med',med));
if(r.preco!=null)b.append(el('span','preco','R$ '+n(r.preco)));if(r.codigo)b.append(el('span','cod',r.codigo));
if(r.descricao)b.append(el('span','desc',r.descricao));w.append(b);
if(r.galeria&&r.galeria.length){const g=el('button','editar','Ver as '+r.galeria.length+' fotos');g.type='button';g.onclick=()=>galeria(r);w.append(g)}
if(ok){const a=el('a',0,'Ver no site');a.href=r.link;a.target='_blank';a.rel='noopener noreferrer';w.append(a)}return w}
if(t==='noticias'){const w=el('article','noticia'),capa=r.imagem?foto(r.imagem):el('span','semfoto','Sem foto de capa'),ok=/^https?:\/\//i.test(r.link||'');
const b=ok?el('a','item'):item(t,r,r.titulo,r.fonte);
if(ok){b.href=r.link;b.target='_blank';b.rel='noopener noreferrer';b.append(el('strong',0,r.titulo));if(r.fonte)b.append(el('span',0,r.fonte))}
b.prepend(capa);const e=el('button','editar','Editar');e.type='button';e.onclick=()=>open_(t,r);w.append(b,e);return w}
if(t==='materiais'){const ok=/^https?:\/\//i.test(r.link||''),pv=r.previas&&r.previas[0],w=el('div',pv?'material':'linha');
if(pv){const c=ok?el('a','capa'):el('span','capa');if(ok){c.href=r.link;c.target='_blank';c.rel='noopener noreferrer'}c.append(foto(pv));w.append(c)}
w.append(item(t,r,r.titulo,pv&&r.total_arquivos?r.total_arquivos+' arquivos na pasta':undefined));
if(ok){const a=el('a',0,pv?'Abrir pasta':'Abrir link');a.href=r.link;a.target='_blank';a.rel='noopener noreferrer';w.append(a)}return w}
return item(t,r,r.titulo,t==='objetivos'?r.descricao:undefined)}),'Nada cadastrado ainda.')
if(t==='projetos'&&box.querySelector('.projeto')){const ps=[...box.querySelectorAll('.projeto')],f=document.createDocumentFragment();SECOES.concat([null]).forEach(n=>{const g=ps.filter((_,i)=>n?l[i].secao===n:!SECOES.includes(l[i].secao));if(!g.length)return;const h=el('div','secao');h.append(el('small',0,n?SUB[n]:'Outros'),el('h2',0,n||'Outros'));const gr=el('div','grupo');gr.append(...g);const bl=el('section','bloco');bl.append(h,gr);f.append(bl)});box.replaceChildren(f)}
});
const hoje=new Date(),seg=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate()-(hoje.getDay()+6)%7);
const vao=pubs.filter(p=>p.etapa!=='Reprovado');
const post=p=>{const b=item('publicacoes',p,p.titulo,p.perfil+' · '+p.etapa);b.dataset.e=p.etapa;b.dataset.u=p.etapa==='Postado'?'Postado':p.urgencia||'Normal';b.title='Urgência: '+(p.urgencia||'Normal');return b};
$$('.week').forEach(w=>[...w.children].forEach((c,i)=>{
const d=new Date(seg.getFullYear(),seg.getMonth(),seg.getDate()+i);
c.replaceChildren(['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i]+' '+d.getDate(),...vao.filter(p=>p.data_publicacao===ISO(d)).map(post))}));
const nome=mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});$('#mes').textContent=nome[0].toUpperCase()+nome.slice(1);
const antes=(mes.getDay()+6)%7,total=Math.ceil((antes+new Date(mes.getFullYear(),mes.getMonth()+1,0).getDate())/7)*7,cel=[];let n=0;
for(let i=0;i<total;i++){
const d=new Date(mes.getFullYear(),mes.getMonth(),1-antes+i),iso=ISO(d),dentro=d.getMonth()===mes.getMonth(),l=vao.filter(p=>p.data_publicacao===iso);
const c=el('div','dia'+(dentro?'':' fora')+(l.length?' com':'')+(iso===ISO(hoje)?' hoje':''));
const b=el('button','num');b.type='button';b.append(el('span','sem',d.toLocaleDateString('pt-BR',{weekday:'short'})),String(d.getDate()));
b.setAttribute('aria-label','Agendar postagem em '+br(iso));b.onclick=()=>open_('publicacoes',null,iso);
c.append(b,...l.map(post));cel.push(c);if(dentro)n+=l.length}
$('#grade').replaceChildren(...cel);
$('#resumo').textContent=!S?'Entre para ver e salvar as postagens.':n?n+(n>1?' postagens neste mês':' postagem neste mês'):'Nenhuma postagem agendada neste mês.';
dispatchEvent(new Event('painel'))}
function open_(t,row,data,modo){
if(!S){$('#erroLogin').textContent='Entre com a sua conta para adicionar ou editar.';return $('#login').showModal()}
cur={t,row};const f=$('#form'),box=$('#campos');f.reset();box.replaceChildren();
$('#titulo').textContent=(row?'Editar ':'Cadastrar ')+T[t][0];$('#erro').textContent='';$('#excluir').hidden=!row;
for(const[k,rot,tipo,req]of T[t][1]){
if(!row&&(k==='etapa'||k==='ajuste'))continue;
const l=el('label',0,rot);let i;
if(Array.isArray(tipo)||tipo==='obj'){i=el('select');const ops=tipo==='obj'?D.objetivos.map(o=>[o.id,o.titulo]):tipo.map(v=>[v,v]);for(const[v,n]of ops){const o=el('option',0,n);o.value=v;i.append(o)}}
else if(tipo==='area'){i=el('textarea');i.rows=3}
else{i=el('input');i.type=tipo;if(tipo==='number'){i.min=0;i.step='any';if(k==='progresso'){i.max=100;i.value=0}}}
i.name=k;
if(tipo==='file'){i.accept='image/png,image/jpeg,image/webp';i.name=k;i.required=modo==='card';if(row&&row.imagem)box.append(foto(row.imagem));l.firstChild.textContent=row&&row.imagem?(t==='noticias'||t==='projetos'?'Trocar a foto':'Trocar o card (volta para aprovação)'):rot;l.append(i);box.append(l);continue}
i.required=!!req||(k==='data_publicacao'&&!!data);
if(row)i.value=row[k]??'';else if(k==='data_publicacao'&&data)i.value=data;else if(k==='perfil'&&perfil!=='Todos')i.value=perfil;else if(k==='mes')i.value=ISO(new Date()).slice(0,7);
l.append(i);box.append(l)}
if(t==='resultados_chave'&&!D.objetivos.length)$('#erro').textContent=S?'Cadastre um objetivo primeiro.':'Entre para escolher o objetivo.';
const com=modo==='Ajustes'||modo==='Reprovado';
if(com){const e=f.elements;e.etapa.value=modo;e.ajuste.required=true;$('#titulo').textContent=modo==='Ajustes'?'Pedir ajuste':'Reprovar card'}
$('#janela').showModal();if(com)f.elements.ajuste.focus()}
$('#form').onsubmit=async e=>{
e.preventDefault();if(!S)return $('#login').showModal();
const{t,row}=cur,body={},els=$('#form').elements;let file=null,novo=null;
for(const[k,,tipo]of T[t][1]){const c=els[k];if(!c)continue;if(tipo==='file'){file=c.files[0]||null;continue}body[k]=c.value.trim()||null}
if(t==='publicacoes'){
if(!row)body.etapa=file?'Em aprovação':'Em redação';
else if(body.etapa===row.etapa&&((file&&row.etapa!=='Postado')||(row.etapa==='Aprovado'&&body.notas!==(row.notas||null)))){body.etapa='Em aprovação';body.ajuste=null}}
const b=$('#salvar');b.disabled=true;
try{if(file)body.imagem=novo=await subir(file);
if(['Em aprovação','Aprovado','Postado'].includes(body.etapa)&&!(novo||row&&row.imagem))throw new Error('Suba o card antes de mudar para '+body.etapa+'.');
await api(t+(row?'?id=eq.'+row.id:''),{method:row?'PATCH':'POST',body:JSON.stringify(body)});
if(novo&&row&&row.imagem)apagar(row.imagem);novo=null;$('#janela').close();toast('Salvo.');await load()}
catch(x){if(novo)apagar(novo);$('#erro').textContent=x.message}b.disabled=false};
$('#excluir').onclick=async()=>{
if(!S)return $('#login').showModal();if(!confirm('Excluir este item? Não dá para desfazer.'))return;
try{await api(cur.t+'?id=eq.'+cur.row.id,{method:'DELETE'});$('#janela').close();if(cur.row.imagem)apagar(cur.row.imagem);toast('Excluído.');await load()}catch(x){$('#erro').textContent=x.message}};
$('#entrar').onsubmit=async e=>{
e.preventDefault();const f=e.target.elements;$('#erroLogin').textContent='';
try{await auth('password',{email:f.email.value,password:f.senha.value})}catch(x){$('#erroLogin').textContent='E-mail ou senha incorretos.';return}
e.target.reset();$('#login').close();await load();if($('#janela').open)$('#erro').textContent='Pronto. Toque em Salvar.'};
$$('[data-new]').forEach(b=>b.onclick=()=>open_(b.dataset.new,null,b.hasAttribute('data-agendar')?ISO(new Date()):null,b.hasAttribute('data-card')?'card':null));
$$('[data-mes]').forEach(b=>b.onclick=()=>{const p=+b.dataset.mes,h=new Date();mes=p?new Date(mes.getFullYear(),mes.getMonth()+p,1):new Date(h.getFullYear(),h.getMonth(),1);draw()});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('[data-auth]').forEach(b=>b.onclick=()=>{if(S){S=null;keep();for(const k in IMG)delete IMG[k];draw()}else $('#login').showModal()});
$$('[data-perfil]').forEach(b=>b.onclick=()=>{perfil=b.dataset.perfil;$$('[data-perfil]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.perfil===b.dataset.perfil));draw()});
$$('[data-etapa]').forEach(col=>{
col.ondragover=e=>{if(!arrastado)return;e.preventDefault();col.classList.add('alvo')};
col.ondragleave=e=>{if(!col.contains(e.relatedTarget))col.classList.remove('alvo')};
col.ondrop=e=>{e.preventDefault();col.classList.remove('alvo');const p=D.publicacoes.find(p=>p.id===arrastado);arrastado=null;mover(p,col.dataset.etapa)}});
window.PAINEL={api,load,subir,apagar,el,toast,br,ISO,dados:D,logado:()=>!!S,open_,foto,aprovar};
draw();load();
})();
