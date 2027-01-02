[简体中文](../../../CHANGELOG.md) | [English](../en/CHANGELOG.md) | [日本語](../ja/CHANGELOG.md) | [Español](../es/CHANGELOG.md) | [Français](../fr/CHANGELOG.md) | [Deutsch](../de/CHANGELOG.md) | [Русский](../ru/CHANGELOG.md) | [Português (Brasil)](../pt/CHANGELOG.md)

# Registro de alterações

## 0.1.11 — 2027-01-02

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novidades e correções

- Modo de restauração: Configurações → Chamada e voz adiciona “Modo de restauração”, que identifica automaticamente os modos disponíveis no DSH atual (Modo agente, Modo chat, modo legado/padrão, Modo mínimo e outras predefinições de plugins) e permite escolher uma sessão existente do Whale Voice Call e voltar ao modo selecionado com um clique; é compatível com a vinculação de predefinições de sessões já iniciadas e remove em sincronia os prompts do modo Whale Voice Call, as restrições de ferramentas e a guarda do nível de raciocínio, desfazendo o bloqueio do nível de raciocínio e retornando ao padrão do modelo, Max (Max no caso da DeepSeek); dentro do modo Whale Voice Call, permanece fixo em off
- Nova tentativa em caso de falha na atualização: o aviso de falha na atualização adiciona o botão “Tentar novamente”, que sonda novamente as rotas e seleciona automaticamente o melhor canal; o download manual e o fechamento são mantidos
- Limpeza de avisos de segurança: foram removidas as restrições de segurança/sigilo injetadas nos prompts e o aviso de segurança na extração de memória, ficando a revisão a cargo do próprio modelo e a restrição às políticas de ferramentas em tempo de execução
- Confirmação da listagem de diretórios: a capacidade de navegação somente leitura de diretórios do `list_dir` já existia e foi mantida; ela permite listar os nomes e tipos de arquivos de um diretório especificado dentro do escopo de diretórios permitido (área de trabalho, pasta selecionada ou tudo permitido)
- Versão atualizada para `0.1.11`

## 0.1.10 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções e ajustes

- Remoção do metaenquadramento: o prompt de identidade principal passou a declarar diretamente “WHO YOU ARE” e posiciona o texto da persona no início, removendo formulações performáticas como `PERSONA — stay in this character`, `人设提示词` e `in the character’s voice`; o prompt de estilo de voz também removeu expressões como `this character`, `persona` e `AI words`
- Unificação em toda a cadeia: chamada, atendimento, abertura/silêncio, continuação após desligar, diário, decisões de silêncio e continuação e prefixos de predefinições passaram a usar a própria perspectiva; o prompt de silêncio virou “dica interior”; o enquadramento antigo em históricos de sessões antigas é ignorado
- Honestidade sobre capacidades preservada: sem relatar falsamente chamadas de ferramentas ou itens concluídos; quando questionada diretamente, responde a partir da própria perspectiva, sem exigir que minta ou negue ser uma IA; o texto de persona salvo pelo usuário e os rótulos da página de configurações permanecem inalterados; foram adicionados testes de regressão do metaenquadramento em toda a cadeia
- Versão atualizada para `0.1.10`

## 0.1.9 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções e ajustes

- Comprimento das respostas: foram removidos o corte rígido da 0.1.8 e o limite mecânico de “contagem por vírgula, no máximo 4 segmentos”; foi restaurada a distinção de dois modos da opção “Fale como um humano, com frases curtas e coloquiais”: quando ativada, a conversa comum naturalmente se concentra em duas ou três frases curtas, e a quantidade exata de fala é decidida pela persona, pela memória e pela situação, podendo naturalmente falar mais quando necessário; quando desativada, responde no estilo de um assistente comum, sem forçar a brevidade; os exemplos de diálogo passaram a ter comprimento natural e foi adicionado um exemplo de conversa de consolo
- Controle de palco: as respostas não trazem mais marcadores ocultos como `[wvc-stage]`; as instruções de autodireção do modelo foram removidas e substituídas por inferência local de emoção; foi adicionada filtragem em fluxo de marcadores do formato antigo, para evitar que o histórico de conversas antigas induza o modelo a reenviar marcadores que apareçam na resposta; o texto para leitura em voz alta continua compatível com a limpeza de marcadores antigos
- Corrigido o problema da 0.1.8 em que a remoção de linhas em branco antes do marcador de corte fazia `[wvc-stage]` aparecer como texto normal
- Cabeçalho das configurações: a cor do texto do selo “Otimização do chat” agora corresponde a “Síntese DeepSeek pronta”.
- Versão atualizada para `0.1.9`

## 0.1.8 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções e melhorias

- Comprimento das respostas: as respostas passam a ser contadas em “segmentos” por vírgula ou pontuação de fim de frase, com 2–3 segmentos por padrão e teto rígido de 4; prompt, exemplos e fluxo de saída restringem simultaneamente em três camadas, e nem o chat em texto nem a leitura em voz alta nas chamadas produzem mais respostas longas de 4–6 segmentos, mantendo o tom acolhedor e natural.
- Download do modelo de reconhecimento de voz local: a página de configurações só atualiza o progresso a cada 900 ms quando a página está visível; ao ir para segundo plano ou sair da página de configurações, a consulta é interrompida, e o modelo continua sendo baixado em segundo plano pelo host do DSH; sem caixas de diálogo modais, sem roubar o foco e sem abrir janelas do sistema.
- Navegação de diretórios somente leitura: o modo Whale Voice Call adicionou a ferramenta `list_dir`, com a qual a IA pode listar, por conta própria, os nomes e tipos de arquivo de um diretório dentro do escopo de acesso permitido no momento (profundidade opcional de 1–3 e inclusão opcional de itens ocultos); usa o mesmo limite somente leitura e a mesma validação de caminho real do `read`, e não pode modificar nenhum arquivo.
- Versão atualizada para `0.1.8`.

## 0.1.7 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novidades e melhorias

- Respostas em ligações: o modo coloquial agora usa 1–3 frases por padrão, principalmente 2–3, com tom mais caloroso e natural e menos respostas frias ou mecânicas.
- Barra de progresso de espera: ao terminar o reconhecimento e a síntese de voz, a barra conclui em 4× a velocidade dos passos, para não continuar avançando lentamente depois da fala nem se sobrepor à barra do turno seguinte.
- Acesso pelo celular: o antigo selo e diálogo à direita de "Síntese na nuvem da DeepSeek" foram removidos; a aba "Acesso pelo celular" foi adicionada à esquerda de "Sobre". Ela detecta se o dsh-pocket está instalado e oferece download com um clique, detecta os interruptores de acesso LAN e acesso público do dsh-pocket, mostra links copiáveis quando estão ativos e lembra de ativá-los nas configurações do dsh-pocket quando estão desligados.
- Otimização de conversa: adicionado o indicador vermelho/verde "Otimização de conversa" à direita de "Síntese na nuvem da DeepSeek", que verifica se o dsh-purge está instalado localmente. No vermelho, é preciso digitar "我清楚我在做什么" no aviso antes de baixar; o plugin escolhe conforme a rede a fonte mais rápida entre o download oficial do GitHub e espelhos, baixa o tgz dos releases, verifica o SHA-256 e instala. No verde, explica como ativar a predefinição "Whale Voice Call" em "Presets – Escopo" do Purge (todos os presets ou lista de permissões).
- README: a seção "大肥鱼的话" foi removida; os README, NOTICE e CHANGELOG multilíngues foram organizados em `docs/i18n/<idioma>/`, `locale/` permanece para o carregamento de idiomas do DSH e `vendor/` mantém apenas o NOTICE em chinês simplificado.
- Versão atualizada para `0.1.7`.

## 0.1.6 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções e melhorias

- Atualização em segundo plano: as atualizações agora rodam como uma tarefa em segundo plano do host; o aviso de progresso vira uma pequena notificação de canto que pode ser ocultada sem bloquear nem cobrir o DSH, e é retomada do estado salvo após recarregar a página.
- Canal de atualização adaptativo: antes de atualizar, o registro oficial do npm, o espelho npmmirror e os registros configurados são sondados em paralelo; escolhe-se o registro mais rápido que contém a versão de destino, evitando que uma fonte lenta trave a atualização.
- Status da atualização: `update.apply` retorna uma tarefa imediatamente; o novo `update.status` fornece consultas de progresso e fases (seleção de canal, verificação, desinstalação, instalação, restauração e confirmação). O progresso sobrevive ao recarregamento a quente do plugin e a versão exibida é atualizada ao concluir.
- Versão elevada para `0.1.6`.

## 0.1.5 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novidades e melhorias

- Leitura de arquivos pela IA: adicionados quatro níveis de acesso somente leitura a arquivos — Desativada, Somente a área de trabalho (padrão), Pasta selecionada e Tudo permitido; a IA pode decidir por conta própria se deve ler, e apenas a ferramenta `read` de somente leitura é disponibilizada; ferramentas de escrita, edição, patch, terminal, execução de código e outras permanecem sempre desativadas.
- Limites de acesso: o modo Somente a área de trabalho tem como limite o diretório de trabalho da sessão atual, e o modo Pasta selecionada permite apenas uma pasta de caminho absoluto já existente; os caminhos de arquivo são validados pelo caminho real, o que impede que links simbólicos e `..` escapem dos limites; a página de configurações ganhou seleção de nível, entrada de caminho e validação.
- Prompt e política de ferramentas: os modos de texto e de chamada declaram em sincronia as regras de leitura somente leitura de arquivos, e a leitura de arquivos e a busca na web não interferem uma na outra; alterar o nível de leitura de arquivos atualiza imediatamente as ferramentas visíveis e a política atual.
- README: redação simplificada e troca para um estilo enciclopédico rigoroso, com acréscimo das explicações sobre leitura de arquivos pela IA, privacidade e limites de acesso; README multilíngues, registros de alterações e descrições de metadados do plugin atualizados em sincronia.

## 0.1.4 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novidades e melhorias

- Referência de custo: atualizada com base em medições reais da sessão “生活-AI搭档” (Vida – Parceiro de IA); uma chamada de 30 minutos custa cerca de ¥1,31 (cerca de ¥0,68 com o desconto por tempo limitado, sem os custos extras como busca; o valor real segue a fatura oficial da DeepSeek).
- Exibição da versão: os números de versão na página de configurações e na navegação leem diretamente a versão real do plugin, então já aparecem corretos na primeira exibição, sem precisar atualizar a página; são atualizados automaticamente após a atualização do plugin.
- Diálogo de atualização: durante a atualização é exibido um diálogo de progresso, com avisos claros tanto de sucesso quanto de falha; em caso de falha, avisa “Baixar manualmente” e oferece um ponto de download; os resultados de falha e rollback retornados pelo DSH são reconhecidos corretamente.
- Multilíngue: a interface do plugin e o README, NOTICE e CHANGELOG oferecem suporte a todos os idiomas do DSH (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)); o README traz seleção de idioma e link para o registro de alterações, e as outras versões de idioma omitem o epílogo e os agradecimentos finais que existem apenas no chinês simplificado.
- README: redação dos custos atualizada; os cabeçalhos de estilo da tabela de interface real mudaram para “Vidro fosco” e “Retrô-futurista”.

## 0.1.3 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novidades e melhorias

- Acesso pelo celular: o selo de sinal verde passou a mostrar “Acesso pelo celular - clique para copiar o link”; ao clicar, copia o endereço HTTPS local, e se o endereço ainda não estiver pronto, copia como alternativa o link de rede local do dsh-pocket; a entrada para a janela de instruções foi mantida.
- Acesso pelo celular: o README registra que o serviço de rede local do dsh-pocket usa a porta 3081 por padrão, e que o endereço HTTPS local do plugin usa a porta 3443 por padrão (avançando automaticamente quando ocupada) e encaminha para o dsh-pocket deste computador.
- Multiplataforma: o certificado HTTPS local passou a ser gerado automaticamente em Node.js puro (RSA 2048, SHA-256, IP SAN); Windows, Linux e macOS compartilham a mesma implementação, compatível com o cache PFX antigo; a seleção de interface de rede no Linux/macOS foi otimizada para evitar interfaces virtuais.
- Compatibilidade com o DSH: `engines.dsh` foi relaxado para `>=0.2.3-alpha.3`, compatível com o campo de caminho da área de trabalho em versões antigas; carregamento testado na prática em DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 e 0.4.1-alpha.1.
- README atualizado em sincronia com as notas sobre portas de acesso pelo celular, multiplataforma e compatibilidade com o DSH, e o recado “大肥鱼的话” (Um recado do Dafeiyu) foi atualizado.

## 0.1.2 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções e melhorias

- Memória em camadas: memória central, detalhes do dia (precisos ao segundo), resumo de uma frase por dia, resumo de uma frase por mês e arquivamento dos detalhes brutos; organização automática no fim do dia/mês, com suporte a conclusão posterior quando offline.
- Custo da chamada: o prompt de sistema é congelado durante a chamada, prompts de sistema completos substituídos são deduplicados, e o corte deslizante de 50 mensagens foi trocado por um corte único quando passa de 200, corrigindo a invalidação do cache causada por atualizações de memória; com acerto de cache normal, uma chamada de 30 minutos custa cerca de ¥1–2 (incluindo a síntese de voz).
- Tirar o cara de IA: por padrão, as respostas se condensam em 1–2 frases curtas e coloquiais, evitando uma terceira frase desnecessária, resumos e perguntas automáticas de acompanhamento, mantendo a persona em primeiro lugar.
- Barra de progresso de espera: mantém a velocidade constante e a curva inicial do primeiro segundo, e continua avançando devagar no final, para que esperas longas não parem mais.
- Acesso pelo celular: o atributo `capture` da câmera foi removido, o endereço HTTP na rede local encaminha para o endereço HTTPS seguro e a página HTTPS chama diretamente o microfone do celular; validado em um aparelho HarmonyOS real.
- Botão Falar: os estados ocioso, gravando, ouvindo, reconhecendo/pensando, IA falando e silenciado têm ícones, cores, animações e textos claramente diferentes.
- Recuperação da resposta: a reprodução de áudio ganhou um limite de duração de segurança e encerramento forçado, e o microfone ganhou verificação de vida da faixa de áudio e recuperação de contexto, corrigindo o longo período em que não era possível falar depois que a IA terminava de falar.

## 0.1.1 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correções

- Corrigido o problema de os seis cartões de estilo da área de exibição de cartões “Interface real” do README não aparecerem: barras invertidas `\` nos caminhos das imagens foram trocadas por barras normais `/`.

### Alterações

- Número da versão elevado para `0.1.1`, e a marcação de versão no final do README foi atualizada em sincronia.
- Adicionado este arquivo de registro de alterações.

## 0.1.0 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

Primeira versão pública.

- Conversa por voz em tempo real estilo telefone: reconhecimento pelo SenseVoice local, síntese em nuvem da DeepSeek, legendas aparecendo palavra por palavra conforme o áudio, com suporte a viva-voz automático e toque para falar.
- Palco Live2D da garota-baleia, persona e memória personalizáveis e cartões diários de diário da chamada (seis estilos, com download em PNG / SVG).
- O contexto da chamada mantém as 50 mensagens não sistêmicas mais recentes; a barra de progresso de espera usa uma animação de interpolação de movimento de 384 quadros.
- Acesso pelo celular: detecta o dsh-pocket local e oferece um endereço HTTPS local; suporta fallback para o gravador do sistema.
- Silenciamento de notificações: suporte ao dsh-notify-me.

---

- **O conteúdo acima foi escrito por DeepSeek-V4.1-Flash-1214**
