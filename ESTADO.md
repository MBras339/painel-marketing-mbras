# Painel de marketing · MBRAS: estado do projeto

Atualizado em 15/12/2026.

## No ar
- https://painel-marketing-mbras.vercel.app
- Banco: Supabase (projeto supabase-charcoal-canvas), com login por e-mail e senha.

## Onde mexer
| Arquivo | O que tem |
|---|---|
| `src/index.html` | Estrutura das telas |
| `src/estilo.css` | Aparência |
| `src/app.js` | Login, dados, mesa de aprovação e calendário |

A chave `sb_publishable_...` no `app.js` é pública por natureza. Nunca colocar aqui senha, chave secreta, endereço de webhook ou dado de cliente.

## Feito (Mi, com o Claude)
- Novo visual com a marca MBRAS.
- Mesa de aprovação: Em redação, Em aprovação, Ajustes, Aprovados, Reprovados, Postados (botões e arraste).
- Calendário mensal de postagens.
- OKRs, sprints, projetos, materiais e notícias com cadastro.
- Tema claro e escuro, cores de urgência no calendário, objetivos com descrição.
- Notícias do Dia: agente gratuito no Supabase (função `atualizar-noticias`, todo dia às 7h), com foto de capa e filtro de alto padrão em São Paulo. Mais recentes primeiro.
- Projetos com foto e ficha (bairro, tipo, metragem, suítes, vagas, preço, link) e Materiais com prévia de pasta do Drive.
- Login e regras de acesso no Supabase (só e-mails liberados leem e gravam).

## Pendente
- [ ] Criar o repositório no GitHub e adicionar o Guilherme e o borges9xs.
- [x] Código das funções do Supabase guardado em `supabase/functions` (explicação em `supabase/LEIA-ME.md`).
- [ ] Vercel Pro, convite ao Guilherme e ligação com o repositório.
- [ ] Liberar o acesso do Guilherme no banco.
- [ ] Desligar novos cadastros no Supabase (não confirmado).
- [ ] Realtime (ainda desligado).
- [ ] Avisos no Slack.
- [ ] Guardar as migrações do banco no repositório.
- [ ] Testar o arraste de cards no celular.

## Quem está mexendo agora
| Área | Pessoa |
|---|---|
| (livre) | |

## Regras
1. `git pull` e ler este arquivo antes de começar.
2. Cada um no seu branch; juntar por pull request.
3. Ao terminar uma etapa: commit, push e atualizar este arquivo.
4. Uma pessoa por área de cada vez.
5. Antes da ligação Vercel e GitHub: combinar antes de publicar, porque cada publicação substitui o site inteiro.
6. Mudança no banco vale na hora para o site no ar. Avisar o outro antes.

## Atualização de 15/12 (tarde)
- **Projetos**: agora organizados nas mesmas seções da home do site — Seleção exclusiva, Imóveis comerciais, Arquitetura & Design, Em destaque (campo `secao`).
- **Galeria**: cada imóvel tem todas as fotos do site (coluna `galeria`, bucket privado `cards`), com visualizador ao clicar em "Ver as N fotos".
- **Imóveis comerciais**: MB18576, MB12452 e MB12776 cadastrados com ficha e galeria.
- **Arquitetura & Design**: os 5 empreendimentos com bairro, arquiteto e destaques conforme o carrossel da home. Faltam fotos extras e ficha (preço, área) — o site não tem.
- **OKRs**: 5 objetivos e 14 resultados-chave de exemplo cadastrados (progresso 0%).
- Função nova: `supabase/functions/galeria-projetos` (importa as fotos de um imóvel pelo código MB).
- Migrações novas: `projetos_galeria` (galeria text[]) e `projetos_secao` (secao text).
- Pendências: completar os 5 empreendimentos (links/pasta do Drive), aba Agentes no site oficial, liberar e-mails da equipe, desativar cadastro aberto no Supabase.

## Atualização de 15/12 (noite)
- **Sprints por mês**: cada mês é um botão que abre as entregas (coluna `mes` em `sprint_itens`, formato AAAA-MM). Barra de progresso por mês.
- **Sprints 2027**: 12 meses com 5 entregas cada, todas "A planejar" (temas mensais são sugestão).
- Migração nova: `sprint_itens_mes` (mes text).

## Tela de Agentes do Gui (15/12, noite) — branch `agentes`, NÃO publicada
- Juntada a partir do pacote `agentes-para-juntar` (Gui), sem substituir `app.js`, `index.html` ou `estilo.css`: arquivos novos `src/agentes.js`, `src/agentes.css`, `src/agentes-fotos.js` + 6 linhas de encaixe (`encaixe.patch`).
- Testada com banco simulado: plano → aprovar → escrever textos → montar artes → abrir post → aprovar → recomeçar. Cards antigos ficaram intactos; Calendário, Sprints, Projetos, OKRs, Notícias e Redes sociais abrem normalmente.
- Antes de publicar, decidir com o Gui: os botões criam cards de verdade na mesa da equipe (é simulação, sem IA); a foto do MB11506 tem marca d'água (usar a original); descrições de ACADEMY/MBRAS CONVERSA e cores provisórias.
- **Publicada em 15/12 (noite)** a partir deste branch, **sem a foto do MB11506** (tinha marca d'água): `src/agentes-fotos.js` ficou vazio (`window.AGENTES_FOTOS={}`). Para pôr a foto de volta, usar a original sem marca d'água.
