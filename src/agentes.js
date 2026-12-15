/* AGENTES: este é o arquivo do trabalho do Gui. Só conversa com o painel por window.PAINEL. */
(()=>{
const P=window.PAINEL;if(!P)return;
const {api,load,subir,apagar,el,toast,br,ISO,dados:D,logado,open_,foto,aprovar}=P;
const TESTE=!!window.AGENTES_TESTE; // true só na cópia de teste
const TEMAS=[
['ag1','MBRAS','Morar nos Jardins: o que observar na escolha','Carrossel',2,'Normal','Escolher onde morar começa pela rotina: ruas, serviços e o tempo até o que importa.\n\nFale com a MBRAS para conhecer opções nos Jardins.\n\n#MBRAS #Jardins #AltoPadrao'],
['ag2','IBVI','Antes de fechar o ano: 5 perguntas para fazer ao próprio funil','Carrossel',3,'Normal','Fim de ano é hora de olhar para o funil.\n\nSepare dez minutos e responda a estas cinco perguntas com o seu time. Se alguma resposta depender de planilha ou de memória, já é um bom ponto para começar o ano.\n\n#IBVI #GestaoComercial #MercadoImobiliario'],
['ag3','ACADEMY','3 perguntas antes de visitar um imóvel','Stories',4,'Normal','1. O que não pode faltar?\n2. Qual é a rotina da família?\n3. Qual é o prazo para mudar?\n\n#MBRASAcademy']];
// Textos das fichas. "confirmar" mostra um aviso de descrição provisória.
const PERFIL={
MBRAS:{txt:'O perfil principal da imobiliária. Fala com quem quer comprar, vender ou conhecer imóveis de alto padrão em São Paulo.'},
IBVI:{txt:'A marca de tecnologia para o mercado imobiliário, com CRM e inteligência artificial. Fala com gestores, corretores e equipes de atendimento.'},
ACADEMY:{txt:'O perfil de conteúdo educativo, com dicas e explicações simples.',confirmar:1},
'MBRAS CONVERSA':{txt:'O perfil de conversas e bastidores da MBRAS.',confirmar:1}};
const FORMATO={
Carrossel:'Um post com várias imagens, que a pessoa passa para o lado. Bom para explicar algo passo a passo.',
Feed:'Um post com uma imagem só, que fica fixo no perfil. Bom para passar uma ideia principal.',
Stories:'Uma tela vertical que some depois de 24 horas. Bom para algo rápido e para puxar conversa.'};
const PORQUE={
ag1:'Quem procura um imóvel começa pelo bairro. O post ajuda nessa escolha e abre espaço para a conversa com a MBRAS.',
ag2:'É a pauta de gestão do funil planejada para esta semana. Fala direto com quem lidera equipes de venda.',
ag3:'Ajuda a pessoa a se preparar para a visita e chegar sabendo o que quer.'};
// Pesquisa feita à mão em 15/12/2026, só com informação pública. Cada fato tem fonte; "ideia" é sugestão nossa.
const PESQUISA='15/12/2026';
const RIVAIS=[
{id:'c1',marca:'MBRAS',nome:'Pilar e Esquema',resumo:'Parceria de olho nos Jardins',fatos:[
['As duas fecharam uma parceria e miram metade do alto padrão nos Jardins até 2028. Parte dos cerca de 3,8 mil imóveis da Esquema pode entrar também no portal da Pilar.','Forbes, out/2026','https://forbes.com.br/forbes-money/forbes-real-estate/2026/10/pilar-esquema-imoveis-alto-padrao-sp/'],
['A Pilar publica um estudo próprio, com dados de ITBI da Prefeitura, e vira fonte de notícia. A última edição saiu no começo de dezembro.','Times Brasil, dez/2026','https://timesbrasil.com.br/brasil/exclusivo-mercado-imobiliario-de-luxo-em-sp-cresce-81-no-terceiro-trimestre-em-meio-a-juros-elevados/']],
ideia:'Fazer uma leitura própria e simples dos bairros em que a MBRAS atua, sempre com a fonte do dado.',
post:['O que os dados dizem sobre morar nos Jardins','Um retrato do bairro em poucos números.\n\n[PREENCHER: dado, fonte e data]\n\nFale com a MBRAS para conhecer opções na região.']},
{id:'c2',marca:'MBRAS',nome:'Bossa Nova Sotheby\'s',resumo:'Estilo de vida e dados por bairro',fatos:[
['O blog mistura números de venda por bairro com assuntos de estilo de vida, como vinho, arte e viagem.','Blog da Bossa Nova Sotheby\'s, out/2026','https://blog.bnsir.com.br/'],
['A rede Sotheby\'s apresentou neste ano a campanha mundial Well-Connected, que valoriza as relações de confiança da marca.','Blog da Bossa Nova Sotheby\'s, out/2026','https://blog.bnsir.com.br/internacional/sothebys-international-realty-50-anos-gne-2026']],
ideia:'Mostrar como é viver no bairro, e não só o imóvel: um café, uma rua, um parque.',
post:['Um dia em Vila Nova Conceição','Como é a rotina de quem mora no bairro, da manhã ao fim do dia.\n\n[PREENCHER: lugares confirmados pela equipe]']},
{id:'c3',marca:'MBRAS',nome:'Coelho da Fonseca',resumo:'Terrenos, novos corretores e arte',fatos:[
['Nos 50 anos da empresa, a nova geração aposta em terrenos para novos prédios, com a Orix, e na formação de corretores.','Portas, mar/2026','https://portas.com.br/noticias/coelho-da-fonseca-aposta-em-terrenos-e-formacao-de-corretores/'],
['Levou um acervo de Jorge Elias para a SP-Arte 2026, aproximando a marca do público de arte.','Site da Coelho da Fonseca, 2026','https://www.coelhodafonseca.com.br/na-midia']],
ideia:'Aproximar os imóveis de arte, design e arquitetura, contando quem assinou cada projeto.',
post:['Quem assina este projeto?','A história do arquiteto por trás do imóvel, em poucas linhas.\n\n[PREENCHER: imóvel e arquiteto confirmados]']},
{id:'c4',marca:'MBRAS',nome:'Axpe',resumo:'Um olhar mais autoral sobre o imóvel',fatos:[
['Os posts falam do jeito de morar, como a luz, a vista e os móveis, em vez de listar metragem e vagas.','Posts da Axpe, out/2026','https://www.findglocal.com/BR/S%C3%A3o-Paulo/100515957997/Axpe-Im%C3%B3veis-Especiais'],
['A marca se apresenta como uma imobiliária para um público de olhar estético apurado.','Facebook da Axpe, nov/2026','https://www.facebook.com/axpe.imoveis/']],
ideia:'Escolher um detalhe por imóvel e contar só ele, com uma foto forte.',
post:['O detalhe que muda tudo neste imóvel','Às vezes é a luz da tarde. Às vezes, a vista.\n\n[PREENCHER: detalhe e código do imóvel]']},
{id:'i1',marca:'IBVI',nome:'Kenlo',resumo:'Atendente de IA no WhatsApp',fatos:[
['Tem um atendente de IA, a LYA, que conversa no WhatsApp e passa o contato qualificado para o corretor. Ele é contratado à parte.','Apresenta.me, nov/2026','https://apresenta.me/melhor-crm-imobiliario/']],
ideia:'Enquanto o mercado fala do robô, falar do que continua sendo das pessoas. É uma das pautas de dezembro.',
post:['IA no atendimento: o que continua sendo das pessoas','A tecnologia pode dar o primeiro retorno e organizar a fila.\n\nA visita, a negociação e a leitura do que o cliente não disse continuam com o corretor.\n\n#IBVI #MercadoImobiliario']},
{id:'i2',marca:'IBVI',nome:'CV CRM',resumo:'CRM 8.0, com agentes de IA',fatos:[
['Lançou o que chama de CRM 8.0, que junta automação e agentes de IA para executar tarefas em incorporadoras, construtoras e loteadoras.','Site do CV CRM, set/2026','https://cvcrm.com.br/cv_na_midia/crm-8-0-a-evolucao-com-inteligencia-artificial-no-mercado-imobiliario/'],
['Diz ter mais de 1.500 incorporadoras como clientes.','Site do CV CRM, 2026','https://cvcrm.com.br/sobre-nos/']],
ideia:'Explicar a IA em linguagem simples, com uma situação real do dia, sem siglas.',
post:['O que a IA faz, na prática, no dia de um corretor','Uma segunda-feira comum, do primeiro contato à visita marcada.\n\n[PREENCHER: exemplo confirmado do IBVI]']},
{id:'i3',marca:'IBVI',nome:'Loft CRM',resumo:'Comparação direta com as rivais',fatos:[
['Mantém uma página que compara o próprio sistema com Kenlo, Jetimob e Praedium, e destaca a IA sem custo extra.','Site da Loft, ago/2026','https://loft.com.br/para-imobiliarias/comparativo/melhor-crm/']],
ideia:'Ajudar o gestor a escolher bem, sem atacar ninguém. Passa confiança e atrai quem está pesquisando.',
post:['5 perguntas para fazer antes de escolher um CRM','Antes de comparar preços, vale saber o que a sua equipe precisa de verdade.\n\n[PREENCHER: as cinco perguntas, com a equipe do IBVI]']},
{id:'i4',marca:'IBVI',nome:'Jetimob',resumo:'Tudo num pacote só',fatos:[
['Vende CRM, site e gestão de aluguéis na mesma plataforma. O preço não aparece no site.','Nação Digital, nov/2026','https://nacao.digital/blog/crm-imobiliario/']],
ideia:'Mostrar um problema específico bem resolvido, em vez de uma lista de funções. Também é uma pauta de dezembro.',
post:['O cliente precisa recomeçar a conversa quando muda de corretor?','Quando o histórico se perde, o cliente conta tudo de novo.\n\nO que vale registrar: faixa de valor, região, prazo e o que já foi descartado.\n\n#IBVI #GestaoComercial']}];
const ETAPAS=['Plano','Texto','Arte','Aprovação','Postagem'];
const FUNCAO={
Estrategista:['Olha a semana e escolhe os temas, o perfil, o formato e o dia de cada post.','Os objetivos da equipe.','Um plano com os posts da semana.','Você aprova o plano antes de ele seguir.'],
'Social media':['Escreve a legenda de cada post do plano.','O plano aprovado.','Os textos, na coluna "Em redação" de Redes sociais.','Você pode abrir cada texto e editar.'],
Designer:['Monta a imagem de cada post e refaz quando você pede ajuste.','Os textos prontos e os pedidos de ajuste.','As artes, na coluna "Em aprovação".','Você aprova, reprova ou pede ajuste na mesa.'],
Agendamento:['Confere o que está aprovado e avisa o que sai hoje ou está atrasado.','Os posts aprovados, com data.','Uma lista em ordem de data.','A postagem é feita por uma pessoa, que depois marca como postado.'],
'Notícias':['Busca notícias do mercado de alto padrão em São Paulo, todos os dias às 7h.','As notícias publicadas pelo Secovi-SP e pelo Portas.','As manchetes, na página Notícias do Dia.','Você pode editar ou apagar qualquer notícia.'],
'Pesquisador de mercado':['Acompanha o que as imobiliárias concorrentes divulgam e traz ideias para a MBRAS.','Uma lista de empresas e o que elas publicam de forma aberta.','Um resumo por empresa, com fonte, e uma ideia de post.','Você escolhe quais ideias viram post e confere a fonte antes de usar.']};
const VAZIO=()=>({plano:0,ok:0,ids:{}});
let A=VAZIO();try{A={...A,...JSON.parse(localStorage.getItem('agentes-simulacao'))}}catch(e){}
const grava=()=>{try{localStorage.setItem('agentes-simulacao',JSON.stringify(A))}catch(e){}};
const data=n=>{const h=new Date();return ISO(new Date(h.getFullYear(),h.getMonth(),h.getDate()+n))};
// Fotos reais usadas nas artes. A imagem vem de window.AGENTES_FOTOS, a ficha mostra de onde ela saiu.
const FOTOS={ag1:{txt:'Apartamento à venda em Cerqueira César, na região dos Jardins, com vista para o Jardim Europa. Cód. MB11506.',link:'https://www.mbras.com.br/MB11506'}};
const abreFoto=u=>{const b=atob(u.split(',')[1]);return createImageBitmap(new Blob([Uint8Array.from(b,c=>c.charCodeAt(0))],{type:'image/jpeg'}))};
// Visual de cada perfil. IBVI e ACADEMY são provisórios até existir um modelo aprovado.
const ESTILO={
MBRAS:{fundo:'#011e38',tinta:'#ffffff',fio:'#9e8058',marca:'#c9a877',peso:200},
IBVI:{fundo:'#eaf0f7',tinta:'#0b1f33',fio:'#2460c4',marca:'#2460c4',peso:500,prova:1},
ACADEMY:{fundo:'#efe4d3',tinta:'#0b1f33',fio:'#b0703a',marca:'#8a5426',peso:500,prova:1}};
// As telas que vêm depois da capa.
const LAMINAS={
ag1:[['A rotina','Veja o que dá para fazer a pé no dia a dia e o que vai pedir carro.'],['Os serviços','Mercado, farmácia, escola e restaurantes por perto fazem diferença toda semana.'],['O trajeto','Faça o caminho no horário em que você sairia de casa.'],['Vamos conversar?','Fale com a MBRAS para conhecer opções nos Jardins.']],
ag2:[['Quantos contatos ficaram sem retorno?','É o número mais simples de levantar, e um dos que mais ensinam.'],['Em que etapa as oportunidades mais param?','Ali costuma estar o ajuste que traz mais resultado.'],['Quanto tempo um lead espera pelo primeiro atendimento?','Olhe também as noites e os fins de semana.'],['Quando um corretor sai, o que acontece com a carteira dele?','O histórico precisa ficar com a empresa.'],['O que você não consegue responder hoje sem pedir para alguém levantar?','Se depende de planilha ou de memória, comece o ano por aí.']],
ag3:[['O que não pode faltar?','Faça uma lista curta, com três itens.'],['Qual é a rotina da família?','Ela mostra quais ambientes importam mais.'],['Qual é o prazo para mudar?','Com uma data em mente, a busca fica mais fácil.']]};
const letras=['200 80px','300 44px','500 58px'].map(f=>f+' Montserrat');
async function lamina({perfil,titulo,texto,i=0,total=1,dados,alto}){
await Promise.all(letras.map(f=>document.fonts.load(f))).catch(()=>{});
const c=document.createElement('canvas'),g=c.getContext('2d'),e=ESTILO[perfil]||ESTILO.MBRAS,H=alto?1920:1350,o=(H-1350)/2;c.width=1080;c.height=H;
const fonte=(p,t)=>g.font=p+' '+t+'px Montserrat, sans-serif';
const quebra=(txt,x,y,max,passo)=>{let l='';for(const w of txt.split(' ')){const t=l?l+' '+w:w;if(g.measureText(t).width>max&&l){g.fillText(l,x,y);l=w;y+=passo}else l=t}g.fillText(l,x,y);return y+passo};
const im=dados&&await abreFoto(dados).catch(()=>null);
g.fillStyle=e.fundo;g.fillRect(0,0,1080,H);
if(im){g.drawImage(im,0,0,1080,870);g.fillStyle=e.fio;g.fillRect(80,960,110,4);g.fillStyle=e.tinta;fonte(e.peso,68);quebra(titulo,80,1060,920,82)}
else if(!i){
if(perfil==='IBVI'){g.fillStyle=e.fio;[50,85,125,170,220].forEach((h,k)=>{g.globalAlpha=.12+k*.05;g.fillRect(96+k*180,H-160-h,168,h)});g.globalAlpha=1}
else if(perfil==='ACADEMY'){g.fillStyle=e.fio;g.globalAlpha=.16;g.beginPath();g.arc(940,o+130,330,0,7);g.fill();g.globalAlpha=1}
else{g.strokeStyle=e.fio;g.lineWidth=3;g.strokeRect(44,44,992,H-88)}
g.fillStyle=e.fio;g.fillRect(96,o+400,120,5);g.fillStyle=e.tinta;fonte(e.peso,80);quebra(titulo,96,o+520,850,98)}
else{g.fillStyle=e.fio;if(/conversar/.test(titulo))g.fillRect(96,o+400,120,5);else{fonte(200,170);g.fillText(String(i),92,o+380)}g.fillStyle=e.tinta;fonte(500,62);const y=quebra(titulo,96,o+520,870,78);fonte(300,44);quebra(texto||'',96,y+34,850,64)}
g.fillStyle=e.marca;fonte(500,28);g.fillText(perfil.split('').join(' '),im?80:96,H-84);
if(total>1){g.textAlign='right';g.fillText((i+1)+' / '+total,984,H-84)}
return new Promise(ok=>c.toBlob(ok,'image/jpeg',.88))}
const arte=(titulo,perfil,id)=>lamina({perfil,titulo,dados:(window.AGENTES_FOTOS||{})[id],total:1+(LAMINAS[id]||[]).length,alto:id&&(TEMAS.find(t=>t[0]===id)||[])[3]==='Stories'});
// Personagens ilustrados (não são pessoas reais): fundo, pele, roupa, cabelo de trás, cabelo da frente e detalhes.
const GENTE={
Estrategista:['#c9d3df','#e8b997','#011e38','<path d="M18 30C16 12 24 9 32 9s16 3 14 21l1 13H17z" fill="#3a2620"/>','<path d="M21 26c1-9 6-11 13-11 5 0 8 4 9 11 2-10-3-15-11-15s-13 5-11 15z" fill="#3a2620"/>','<path d="M27 47l5 7 5-7" fill="#fff"/><g fill="none" stroke="#1d1d1f" stroke-width="1.1"><circle cx="27.500" cy="28" r="3.900"/><circle cx="36.500" cy="28" r="3.900"/><path d="M31.400 28h1.200"/></g>'],
'Social media':['#e7cfa6','#8a5a3c','#b5532f','','<path d="M20.500 26c-2-4-1-7 1-8 0-4 4-6 6-5 2-3 7-3 9 0 4-1 7 2 6 5 2 2 2 5 1 8-1-4-3-6-5-6-4 1-9 1-13 0-3 0-4 3-5 6z" fill="#1c1512"/>','<path d="M24 47c2 5 14 5 16 0" fill="none" stroke="#8c3c20" stroke-width="2.500"/><path d="M28.500 51v6M35.500 51v6" stroke="#f3e3d3" stroke-width="1.200"/>'],
Designer:['#d9c2c4','#f3cdb0','#2f6f6a','<circle cx="32" cy="8.500" r="6" fill="#a4432a"/><path d="M20 32c-3-14 3-20 12-20s15 6 12 20z" fill="#a4432a"/>','<path d="M21 27c0-9 5-13 11-13s11 4 11 13c-2-5-5-8-8-8-4 3-10 3-14 8z" fill="#b84d31"/>','<circle cx="21" cy="34.500" r="1.500" fill="#d9a441"/><circle cx="43" cy="34.500" r="1.500" fill="#d9a441"/><path d="M26 47l6 4 6-4" fill="none" stroke="#f2efe8" stroke-width="2"/>'],
Agendamento:['#c5d5c8','#d9a57c','#f4f6f8','','<path d="M21 26c-2-10 3-15 12-15 8 0 12 5 10 15-1-4-2-6-3-7-6 0-11-1-14-3-2 2-4 5-5 10z" fill="#2a1d17"/>','<path d="M21.600 30c0 8 4 12 10.400 12s10.400-4 10.400-12c-1 3-3 4.500-5 4.500-3-1.500-7.800-1.500-10.800 0-2 0-4-1.500-5-4.500z" fill="#2a1d17"/><path d="M28.800 36.300q3.200 2 6.400 0" fill="none" stroke="#e9b9a0" stroke-width="1.300" stroke-linecap="round"/><path d="M30 48h4l1.800 12L32 64l-3.800-4z" fill="#9e8058"/>'],
'Notícias':['#b9c6dd','#f0c6a6','#5b2333','<path d="M18 33C14 15 23 9 32 9s18 6 14 24l-3 5H21z" fill="#c9ccd2"/>','<path d="M20.500 27c0-9 5-13 12-13s11 5 11 13c-2-6-6-9-13-9-4 2-8 4-10 9z" fill="#dfe1e6"/>','<path d="M26 43h12v6H26z" fill="#5b2333"/><circle cx="21.200" cy="34" r="1.200" fill="#fff"/><circle cx="42.800" cy="34" r="1.200" fill="#fff"/>']};
GENTE['Pesquisador de mercado']=['#d9cfe2','#efc9a0','#3f4a5c','','<path d="M20.500 28c-2-12 3-17 12-17s13 5 11 17c-1-4-2-6-3-8-3 1.500-5 1-7 .5-4 1-7 1-10 .5-1.500 2-2.500 4-3 7z" fill="#17161a"/>','<path d="M26 44h12v5H26z" fill="#3f4a5c"/><g fill="none" stroke="#2b2b30" stroke-width="1.100"><path d="M23.500 25.500h7.500v5.500h-7.500zM33 25.500h7.500v5.500H33zM31 27.500h2"/></g>'];
const retrato=nome=>{const[fundo,pele,roupa,tras,frente,extra]=GENTE[nome];
return '<svg viewBox="0 0 64 64"><path d="M0 0h64v64H0z" fill="'+fundo+'"/>'+tras+'<path d="M8 66c0-13 9-19 24-19s24 6 24 19z" fill="'+roupa+'"/><path d="M27.500 36h9v11q-4.500 5-9 0z" fill="'+pele+'"/><path d="M27.500 39.500q4.500 3.500 9 0v2q-4.500 3.500-9 0z" opacity=".15"/><g fill="'+pele+'"><circle cx="21.500" cy="29.500" r="2.200"/><circle cx="42.500" cy="29.500" r="2.200"/><ellipse cx="32" cy="28" rx="10.500" ry="13"/></g>'+frente+'<g fill="#1d1614"><circle cx="27.500" cy="28.300" r="1.250"/><circle cx="36.500" cy="28.300" r="1.250"/></g><g fill="none" stroke="#1d1614" stroke-linecap="round"><path d="M25.500 24.200q2-1.200 4 0M34.500 24.200q2-1.200 4 0" stroke-width="1"/><path d="M32 29.500l-.8 2.800h1.400" stroke-width=".7" opacity=".5"/>'+(nome==='Agendamento'?'':'<path d="M28.300 35.200q3.700 3 7.400 0" stroke-width="1.200"/>')+'</g>'+extra+'</svg>'};
const icone=nome=>{const r=el('span','icone');r.setAttribute('aria-hidden','true');r.innerHTML=retrato(nome);return r};
const ficha=el('dialog','ficha');document.body.append(ficha);
ficha.onclick=e=>{if(e.target===ficha)ficha.close()};
const bloco=(titulo,...nos)=>{const d=el('div','ag-bloco');d.append(el('h3',0,titulo),...nos.map(n=>typeof n==='string'?el('p',0,n):n));return d};
function abre(titulo,sobre,nos,acoes=[]){
const x=el('button','btn ghost','Fechar'),pe=el('div','acoes'),h=el('h2',0,titulo);x.type='button';x.onclick=()=>ficha.close();
h.id='tituloFicha';ficha.setAttribute('aria-labelledby',h.id);pe.append(x,...acoes);
ficha.replaceChildren(el('span','estado',sobre),h,...nos,pe);ficha.showModal();ficha.scrollTop=0}
const acao=(txt,fn,cls='btn')=>{const b=el('button',cls,txt);b.type='button';b.onclick=()=>{ficha.close();fn()};return b};
const AGORA={'Em redação':'Texto pronto, esperando a arte do Designer.','Em aprovação':'Arte pronta, esperando a sua aprovação.','Ajustes':'Voltou para o Designer refazer a arte.','Reprovado':'Foi reprovado e voltou para o Designer.','Aprovado':'Aprovado, esperando o dia de sair.','Postado':'Já foi postado.'};
const temaDe=p=>TEMAS.find(t=>A.ids[t[0]]===p.id);
const pl=(n,um,varios)=>n+' '+(n===1?um:varios);
// O que ainda impede um post de ser aprovado.
const pendencias=p=>[...(p.notas||'').matchAll(/\[PREENCHER:?\s*([^\]]*)\]/g)].map(m=>'Falta preencher: '+(m[1]||'um trecho da legenda')+'.').concat(p.data_publicacao?[]:['Falta escolher o dia de sair.']);
const ir=(p,modo)=>{location.hash='redes';open_('publicacoes',p,null,modo)};
async function faz(fn,ok){try{await fn();if(ok)toast(ok)}catch(e){toast(e.message)}grava();await load()}
const link=(txt,h)=>{const a=el('a',0,txt);a.href=h;a.target='_blank';a.rel='noopener noreferrer';return a};
const fotoDe=f=>bloco('O imóvel da foto',f.txt,link('Ver o imóvel no site',f.link));
const PRONTAS={};
function vitrine(id,p,formato){
const tiras=LAMINAS[id],total=tiras.length+1,alto=formato==='Stories',faixa=el('div','faixa'+(alto?' alta':'')),capa=foto(p.imagem);capa.alt='Capa: '+p.titulo;
faixa.tabIndex=0;faixa.setAttribute('role','group');faixa.setAttribute('aria-label','Imagens do post');faixa.append(capa);
tiras.forEach(([titulo,texto],k)=>{const i=el('img','foto'),ch=id+k;i.alt=titulo+' '+texto;
(PRONTAS[ch]=PRONTAS[ch]||lamina({perfil:p.perfil,titulo,texto,i:k+1,total,alto}).then(b=>URL.createObjectURL(b))).then(u=>i.src=u);faixa.append(i)});
const conta=el('span',0,'1 de '+total),b=(txt,rot,d)=>{const x=el('button','ag-seta',txt);x.type='button';x.setAttribute('aria-label',rot);x.onclick=()=>vai_(atual()+d);return x};
const centro=x=>x.offsetLeft+x.offsetWidth/2-faixa.clientWidth/2;
const atual=()=>{let m=0;[...faixa.children].forEach((x,k)=>{if(Math.abs(centro(x)-faixa.scrollLeft)<Math.abs(centro(faixa.children[m])-faixa.scrollLeft))m=k});return m};
const vai_=k=>{k=Math.max(0,Math.min(total-1,k));faixa.scrollTo({left:centro(faixa.children[k]),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
faixa.onscroll=()=>conta.textContent=(atual()+1)+' de '+total;
faixa.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();vai_(atual()+d)}};
const nav=el('div','ag-setas');nav.append(b('‹','Imagem anterior',-1),conta,b('›','Próxima imagem',1));
const nos=[faixa,nav];if((ESTILO[p.perfil]||{}).prova)nos.push(el('p','aviso','Cores provisórias, até existir um modelo aprovado para '+p.perfil+'.'));
return bloco('As imagens',...nos)}
function fichaPost(tema,p){
const[id,perfilT,tituloT,formato,n,,legendaT]=tema||[];p=p||D.publicacoes.find(x=>x.id===A.ids[id]);
const perfil=p?p.perfil:perfilT,pf=PERFIL[perfil]||{txt:'Perfil sem descrição ainda.',confirmar:1},e=p&&p.etapa,pend=p&&!['Postado','Aprovado'].includes(e)?pendencias(p):[];
const passo=p?{'Em aprovação':3,Aprovado:4,Postado:5}[e]||2:A.ok?1:0;
const agora=p?AGORA[e]:A.ok?'Esperando o Social media escrever o texto.':'Esperando você aprovar o plano.';
const tr=el('ol','trilha');ETAPAS.forEach((x,i)=>{const l=el('li',i<passo?'feito':i===passo?'agora':'',x);if(i===passo)l.setAttribute('aria-current','step');tr.append(l)});
const quem=bloco('Para onde vai: '+perfil,pf.txt);if(pf.confirmar)quem.append(el('p','aviso','Descrição provisória, confirme com a equipe.'));
const ac=[];if(p){
if(e==='Em aprovação'){ac.push(acao('Pedir ajuste',()=>ir(p,'Ajustes'),'btn ghost'));
if(pend.length)ac.push(acao('Completar o post',()=>ir(p)));
else ac.push(acao('Editar',()=>ir(p),'btn ghost'),acao('Aprovar',()=>aprovar(p)))}
else if(e==='Aprovado')ac.push(acao('Editar',()=>ir(p),'btn ghost'),acao('Já postei',()=>faz(()=>muda(p,{etapa:'Postado'}),'Marcado como postado.')));
else ac.push(acao(pend.length?'Completar o post':'Abrir o post',()=>ir(p)))}
abre(p?p.titulo:tituloT,perfil+(formato?' · '+formato:''),[bloco('Em que pé está',tr,agora),
pend.length&&bloco('Antes de aprovar',...pend.map(x=>el('p','falta',x))),
p&&p.ajuste&&bloco('O que foi pedido',p.ajuste),p&&p.imagem&&(LAMINAS[id]?vitrine(id,p,formato):bloco('A arte',foto(p.imagem))),
bloco('Legenda',el('p','legendaPost',(p?p.notas:legendaT)||'Sem legenda ainda.')),
bloco('Quando sai',br(p?p.data_publicacao:data(n))||'Sem data'),
id&&PORQUE[id]&&bloco('Por que este tema',PORQUE[id]),p&&p.imagem&&FOTOS[id]&&fotoDe(FOTOS[id]),quem,
formato&&bloco('O formato: '+formato,FORMATO[formato])].filter(Boolean),ac)}
// Transforma uma ideia em rascunho, uma vez só por ideia.
function botaoRascunho(chave,perfil,titulo,notas){
const p=D.publicacoes.find(p=>p.id===A.ids[chave]);
return p?acao('Abrir o rascunho',()=>fichaPost(null,p)):acao('Criar rascunho',()=>faz(async()=>{
const r=await api('publicacoes',{method:'POST',body:JSON.stringify({perfil,titulo,notas,urgencia:'Normal',etapa:'Em redação',data_publicacao:null})});A.ids[chave]=r[0].id},'Rascunho criado. Está na lista do Social media.'))}
function fichaNoticia(r){
const ok=/^https?:\/\//i.test(r.link||'');
abre(r.titulo,'Notícia',[r.imagem&&foto(r.imagem),bloco('De onde veio',r.fonte||'Sem fonte informada.',...(ok?[link('Ler a matéria',r.link)]:[])),
bloco('Como usar','Pode virar assunto de post. Leia a matéria e confira os números antes de citar.')].filter(Boolean),
[acao('Ver todas',()=>{location.hash='noticias'},'btn ghost'),botaoRascunho('n-'+r.id,'MBRAS',r.titulo,'[PREENCHER: o que isso muda para quem quer comprar ou vender]\n\nFonte: '+(r.fonte||'[PREENCHER: fonte]'))])}
function fichaRival(c){
abre(c.nome,'Concorrente '+c.marca+' · pesquisa de '+PESQUISA,[...c.fatos.map(([txt,fonte,h],i)=>bloco(i?'Outro movimento':'O que estão fazendo',txt,link(fonte,h))),
bloco('Ideia para '+(c.marca==='IBVI'?'o IBVI':'a MBRAS'),c.ideia),bloco('Sugestão de post',el('p','legendaPost',c.post[0]+'\n\n'+c.post[1])),
el('p','aviso','Só informação pública. Não inclui anúncios pagos nem números internos. Confira a fonte antes de citar.')],
[botaoRascunho(c.id,c.marca,...c.post)])}
function fichaAgente(nome,foto){const[faz,recebe,entrega,voce]=FUNCAO[nome];
abre(nome,'Agente',[foto,bloco('O que faz',faz),bloco('O que recebe',recebe),bloco('O que entrega',entrega),bloco('A sua parte',voce),
el('p','aviso',nome==='Notícias'?TESTE?'Funciona no site oficial. Nesta tela ele aparece só como informação.':'Já funciona sozinho, todos os dias às 7h.':nome==='Pesquisador de mercado'?'A pesquisa é real, feita em '+PESQUISA+' com a ajuda do Claude. O agente ainda não pesquisa sozinho.':'Por enquanto é uma simulação, sem IA ligada.')])}
const clicavel=(txt,meta,fn)=>{const b=el('button','abrir');b.type='button';const d=el('span');d.append(el('small',0,meta),el('span',0,txt));b.append(d,el('i',0,'›'));b.onclick=fn;return b};
const grade=el('div','agentes');
document.querySelector('#agentes .card').replaceWith(el('p',0,'Clique em qualquer item para ver os detalhes. É uma simulação: ainda não há IA ligada, e nada é publicado nas redes.'+(TESTE?'':' Os botões criam e mudam cards de verdade na mesa da equipe.')),grade);
const botao=(txt,fn,off,cls='btn')=>{const b=el('button',cls,txt);b.type='button';b.disabled=!!off;
b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){toast(e.message)}grava();await load();pinta()};return b};
const vai=(txt,h)=>{const a=el('a',0,txt);a.href=h;return a};
const lista=l=>{const u=el('ul');for(const n of l){const i=el('li');i.append(n);u.append(i)}return u};
const cartao=(n,nome,missao,estado,corpo)=>{const c=el('article','card agente');const q=el('button','quem');q.type='button';q.setAttribute('aria-label','Saiba mais sobre o agente '+nome);q.onclick=()=>fichaAgente(nome,icone(nome));q.append(icone(nome),el('h3',0,n+' · '+nome));c.append(q,el('p',0,missao),el('span','estado',estado),...corpo.filter(Boolean));return c};
const muda=(p,body)=>api('publicacoes?id=eq.'+p.id+'&etapa=eq.'+encodeURIComponent(p.etapa),{method:'PATCH',body:JSON.stringify(body)});
const aviso=el('div','passo');grade.before(aviso);
function pinta(){
if(!logado()){aviso.hidden=true;return grade.replaceChildren(el('div','hint','Entre para ver os agentes.'))}
const pubs=D.publicacoes,meus=pubs.filter(p=>Object.values(A.ids).includes(p.id));
const falta=TEMAS.filter(t=>!pubs.some(p=>p.id===A.ids[t[0]])),doPlano=p=>!!temaDe(p);
const aj=(TESTE?pubs:meus).filter(p=>p.etapa==='Ajustes'||p.etapa==='Reprovado'),red=meus.filter(p=>p.etapa==='Em redação'),apro=pubs.filter(p=>p.etapa==='Em aprovação');
const fila=pubs.filter(p=>p.etapa==='Aprovado').sort((a,b)=>String(a.data_publicacao||'9').localeCompare(String(b.data_publicacao||'9')));
const hoje=fila.filter(p=>p.data_publicacao&&p.data_publicacao<=data(0)),livres=apro.filter(p=>!pendencias(p).length);
const quando=p=>(!p.data_publicacao?'':p.data_publicacao<data(0)?'Atrasado · ':p.data_publicacao===data(0)?'Sai hoje · ':'')+(br(p.data_publicacao)||'Sem data')+' · '+p.perfil;
const linha=(p,meta)=>clicavel(p.titulo,meta+(p.etapa!=='Aprovado'&&pendencias(p).length?' · Falta completar':''),()=>fichaPost(temaDe(p),p)),vazio=x=>el('div','hint',x);
const gerar=()=>{A.plano=1},aprovaPlano=()=>{A.ok=1};
const escrever=async()=>{for(const[id,perfil,titulo,,n,urgencia,notas]of falta){const r=await api('publicacoes',{method:'POST',body:JSON.stringify({perfil,titulo,urgencia,notas,etapa:'Em redação',data_publicacao:data(n)})});A.ids[id]=r[0].id;grava()}toast('Textos prontos, em Redes sociais.')};
const montar=async()=>{for(const p of[...aj,...red]){const refaz=aj.includes(p),antiga=p.imagem,imagem=!refaz&&antiga||await subir(await arte(p.titulo,p.perfil,(temaDe(p)||[])[0]));await muda(p,{imagem,etapa:'Em aprovação',ajuste:null});if(refaz&&antiga)apagar(antiga)}toast('Artes prontas para você aprovar.')};
const nArte=aj.length+red.length;
// O próximo passo, sempre um só.
const abrir=p=>()=>fichaPost(temaDe(p),p);
const[txt,rot,fn,abreFicha]=!A.plano?['Comece pelo plano da semana.','Gerar plano da semana',gerar]:
!A.ok?['O plano está pronto. Leia os temas na lista do Estrategista e aprove.','Aprovar plano',aprovaPlano]:
falta.length?['O plano foi aprovado. '+(falta.length===1?'Falta':'Faltam')+' '+pl(falta.length,'texto','textos')+'.','Escrever textos',escrever]:
hoje.length?[pl(hoje.length,'post precisa','posts precisam')+' sair hoje ou já passou do dia.','Ver o post',abrir(hoje[0]),1]:
nArte?[pl(nArte,'arte para montar','artes para montar')+'.','Montar artes',montar]:
livres.length?[pl(livres.length,'post pronto espera','posts prontos esperam')+' a sua aprovação.','Revisar o próximo',abrir(livres[0]),1]:
apro.length?[pl(apro.length,'post ainda tem','posts ainda têm')+' algo para completar.','Completar',abrir(apro[0]),1]:['Tudo em dia. Nada esperando você agora.'];
const d=el('div');d.append(el('small',0,'Próximo passo'),el('strong',0,txt),el('span',0,[pl(red.length+aj.length,'em produção','em produção'),pl(apro.length,'em aprovação','em aprovação'),pl(fila.length,'aprovado','aprovados')].join(' · ')));
aviso.hidden=false;aviso.replaceChildren(d);
if(rot){if(abreFicha){const b=el('button','btn',rot);b.type='button';b.onclick=fn;aviso.append(b)}else aviso.append(botao(rot,fn))}
const noticias=D.noticias.slice(0,3),marca=A.marca||'MBRAS',abas=el('div','filters');
for(const m of['MBRAS','IBVI']){const b=el('button',0,m);b.type='button';b.setAttribute('aria-pressed',m===marca);b.onclick=()=>{A.marca=m;grava();pinta()};abas.append(b)}
const ideias=meus.filter(p=>!doPlano(p)&&p.etapa==='Em redação');
grade.replaceChildren(
cartao('1','Estrategista','Decide o que postar e por quê.',A.ok?'Plano aprovado':A.plano?'Esperando a sua aprovação':'Pronto para começar',[
A.plano?lista(TEMAS.map(t=>{const p=pubs.find(p=>p.id===A.ids[t[0]]);return clicavel(p?p.titulo:t[2],t[1]+' · '+t[3]+' · '+br(p?p.data_publicacao:data(t[4])),()=>fichaPost(t))})):vazio('O plano da semana aparece aqui.'),
!A.plano?botao('Gerar plano da semana',gerar):!A.ok&&botao('Aprovar plano',aprovaPlano)]),
cartao('2','Social media','Transforma cada tema em texto pronto.',!A.ok?'Esperando o plano aprovado':falta.length?'Pronto para escrever':'Textos entregues',[
(A.ok||ideias.length)?lista([...(A.ok?TEMAS.map(t=>{const p=pubs.find(p=>p.id===A.ids[t[0]]);return clicavel(p?p.titulo:t[2],t[1]+' · '+(p?'Texto pronto':'Falta escrever'),()=>fichaPost(t))}):[]),...ideias.map(p=>linha(p,p.perfil+' · Rascunho'))]):vazio('Os textos aparecem aqui depois que você aprovar o plano.'),
A.ok&&falta.length>0&&botao('Escrever textos',escrever),
meus.length>0&&vai('Ver em Redes sociais','#redes')]),
cartao('3','Designer','Monta a arte de cada post.',nArte?pl(nArte,'arte para montar','artes para montar'):apro.length?pl(apro.length,'arte esperando você','artes esperando você'):'Esperando textos',[
nArte+apro.length?lista([...aj.map(p=>linha(p,p.perfil+' · Refazer')),...red.map(p=>linha(p,p.perfil+' · Falta a arte')),...apro.map(p=>linha(p,p.perfil+' · Para aprovar'))]):vazio('As artes aparecem aqui quando houver textos prontos.'),
nArte>0&&botao('Montar artes',montar),apro.length>0&&vai('Ver a mesa de aprovação','#redes')]),
cartao('4','Agendamento','Garante que o aprovado saia no dia certo.',pl(fila.length,'post na fila','posts na fila'),[
fila.length?lista(fila.map(p=>linha(p,quando(p)))):vazio('Nenhum post aprovado ainda.'),vai('Ver calendário','#calendario')]),
cartao('5','Notícias','Atualiza as Notícias do Dia sozinho, todos os dias às 7h.',TESTE?'Ativo só no site oficial':'Ativo, todos os dias',[
noticias.length?lista(noticias.map(r=>clicavel(r.titulo,r.fonte||'Sem fonte',()=>fichaNoticia(r)))):vazio('Nenhuma notícia ainda.'),vai('Ver notícias','#noticias')]),
cartao('6','Pesquisador de mercado','Vê o que as concorrentes estão fazendo.','Pesquisa de '+PESQUISA,[abas,lista(RIVAIS.filter(c=>c.marca===marca).map(c=>clicavel(c.nome,c.resumo,()=>fichaRival(c))))]));
const zera=el('button','btn ghost','Recomeçar simulação');zera.type='button';
zera.onclick=()=>{if(!zera.dataset.ok){zera.dataset.ok=1;zera.textContent='Apagar e recomeçar?';setTimeout(()=>{delete zera.dataset.ok;zera.textContent='Recomeçar simulação'},4000);return}
faz(async()=>{for(const p of meus){await api('publicacoes?id=eq.'+p.id,{method:'DELETE'});if(p.imagem)apagar(p.imagem)}A=VAZIO()},'Simulação recomeçada.')};
grade.append(zera)}
addEventListener('painel',pinta);pinta();
})();
