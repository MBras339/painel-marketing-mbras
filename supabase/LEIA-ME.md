# Funções do Supabase

Projeto: supabase-charcoal-canvas (ref `nhkkvzpitmsllwefhomp`).

| Função | O que faz |
|---|---|
| `atualizar-noticias` | Lê os feeds do Secovi-SP e do Portas, filtra alto padrão, bairros da MBRAS e bem-estar em São Paulo, grava em `noticias` com foto de capa. Roda todo dia às 7h (Brasília) pelo agendamento `noticias-diarias` (pg_cron). Guarda só as 8 mais recentes automáticas. |
| `importar-imagens-projetos` | Baixa a foto de cada projeto a partir de `projetos.origem_imagem` e guarda no bucket privado `cards`. |
| `previas-drive` | Guarda a prévia de uma pasta do Drive em `materiais.previas`. |

Todas só respondem se o pedido trouxer o cabeçalho `x-agente-chave`. A chave fica no Vault do Supabase (segredo `agente_noticias`) e **nunca** vai para o código ou para o GitHub. Para ver ou trocar a chave, só pelo painel do Supabase.

Para publicar uma função: `supabase functions deploy <nome> --no-verify-jwt`.
