
---
## Whale Voice Call

O Whale Voice Call é um plugin de voz em tempo real com formato de telefone para o DeepSeek Harness: usa o SenseVoice local para reconhecer a fala, sintetiza a voz na nuvem da DeepSeek, exibe a personagem garota-baleia em Live2D na sessão e oferece persona personalizável, memória em camadas, cartões de diário da chamada gerados diariamente, acesso somente leitura a arquivos e listagem de diretórios.

[简体中文](../../../README.md) | [English](../en/README.md) | [日本語](../ja/README.md) | [Español](../es/README.md) | [Français](../fr/README.md) | [Deutsch](../de/README.md) | [Русский](../ru/README.md) | [Português (Brasil)](../pt/README.md)

[Registro de alterações](CHANGELOG.md)

---
## Funcionalidades do plugin

- **Conversa por voz estilo telefone**: viva-voz automático ou toque para falar, reconhecimento local em tempo real, reprodução do áudio sintetizado em nuvem, exibição da conversa que pode ser ocultada, cronômetro da chamada e som de desligamento
- **Leitura de arquivos pela IA**: quatro níveis de acesso somente leitura a arquivos — Desativada, Somente a área de trabalho (padrão), Pasta selecionada e Tudo permitido; a IA decide por conta própria, conforme a necessidade, se lê arquivos ou lista os nomes de arquivos de um diretório; não é possível criar, modificar ou excluir arquivos
- **Otimização do chat**: no topo da página de configurações há um semáforo “Otimização do chat”, que detecta se o dsh-purge está instalado neste computador; quando não está instalado, é preciso digitar “我清楚我在做什么” no aviso pop-up para confirmar e, em seguida, o plugin escolhe, conforme o ambiente de rede, o canal oficial do GitHub ou um canal espelho para baixar o tgz das releases e instalá-lo; depois de instalado, orienta a ativar a predefinição “Whale Voice Call” em “Predefinição - Escopo de aplicação” do Purge
- **Persona e memória**: persona padrão “Dafeiyu” integrada, edição de persona, opção de linguagem coloquial, memória automática e restauração com um clique
- **Expressão natural de si**: os prompts do modelo passam a ser enunciados diretamente na própria identidade e perspectiva, sem mais orientar com estruturas de atuação como “prompt de persona” ou “manter o personagem”; os prompts de chamada, abertura, silêncio, continuação após desligar e diário partem todos da própria perspectiva; as explicações sobre capacidades reais são mantidas, e o texto de persona salvo e os rótulos da página de configurações permanecem inalterados
- **Palco Live2D**: modelo Live2D do Dafeiyu integrado; respiração, escuta, movimento da boca ao falar e expressões mudam conforme a chamada
- **Cartões de diário da chamada**: todos os dias às 22:00, um cartão é gerado com base em conversas reais, com seis estilos disponíveis e suporte a download da imagem
- **Detalhes de companhia**: continuação autônoma em texto após desligar, abertura proativa 5 segundos após atender, julgamento privado durante o silêncio e silenciamento opcional das notificações de sessão do DSH
- **Modo de restauração**: na página de configurações, em “Chamada e voz”, os modos de sessão disponíveis no DSH atual (Modo agente, Modo chat, modo legado/padrão, Modo mínimo e outras predefinições de plugins) são identificados automaticamente, e é possível escolher uma sessão existente do Whale Voice Call e voltar ao modo selecionado com um clique; depois de restaurar, o bloqueio do nível de raciocínio é removido e o nível volta ao padrão do modelo, Max, enquanto no modo Whale Voice Call ele continua fixo em off
- **Nova tentativa em caso de falha na atualização**: o aviso de falha na atualização agora inclui “Tentar novamente”, que sonda novamente as rotas e seleciona automaticamente o melhor canal, mantendo também o download manual e o fechamento
- **Expressão sem cara de IA**: restrições de estilo coloquial e prompts de identidade própria integrados; com “Fale como um humano, com frases curtas e coloquiais” ativado, a conversa comum naturalmente se concentra em duas ou três frases curtas, e a quantidade de fala é decidida pela persona, pela memória e pela situação, sem limite rígido, podendo naturalmente falar mais quando necessário; com a opção desativada, responde no estilo de um assistente comum, sem forçar a brevidade; durante a chamada, a persona, a memória e a conversa completas são mantidas em cache estável para reduzir custos, e o registro bruto da conversa é preservado integralmente
- **Acesso pelo celular**: detecta o dsh-pocket local e oferece um endereço HTTPS local de acesso direto em Windows / Linux / macOS; páginas HTTPS podem chamar diretamente o microfone do celular, sem chamar a câmera; o endereço HTTP da rede local encaminha para o endereço HTTPS seguro, e também é possível recorrer ao arquivo de gravação do sistema
---
## Interface real

| Interface da chamada: Live2D da garota-baleia               |
| --------------------------------------------- |
| ![Interface da chamada](../../../artifacts/ui-call-live2d-round4.webp) |

| Corporativo minimalista                                      | Cianotipia    |   Geométrico ousado  | Vidro fosco | Retrô-futurista | Estética VHS |
| ------------------------------------------ | --- | --- | --- | --- | ---|
| ![Corporativo minimalista](../../../artifacts/style-samples/corporate.png) | ![Cianotipia](../../../artifacts/style-samples/cyanotype.png)    |  ![Geométrico ousado](../../../artifacts/style-samples/geometric.png)   | ![macOS Vidro fosco](../../../artifacts/style-samples/macos.png) | ![Outrun Retrô-futurista](../../../artifacts/style-samples/outrun.png) | ![Estética VHS](../../../artifacts/style-samples/vhs.png) |

---
## Guia de uso e funcionamento

> Ao usar a síntese em nuvem da DeepSeek, recomenda-se conectar à rede da China continental para melhorar a velocidade
### Iniciar uma chamada
- **Sessões com a predefinição Whale Voice Call** exibem uma entrada de telefone no seletor de modelo
- O computador local e as páginas HTTPS usam o microfone da web por padrão; durante a chamada é possível alternar entre os 2 modos abaixo
	1. **Viva-voz automático**: conversa em tempo real; a fala é enviada após uma pausa de cerca de 700 ms
	2. **Toque para falar**: toque para começar a gravar; toque de novo para encerrar e enviar a fala
- O texto da chamada, o cronômetro e o personagem Live2D são exibidos em sincronia; é possível ativar “Ocultar o conteúdo da fala durante a chamada” nas configurações para aumentar a imersão
### Como a chamada funciona
1. O navegador captura PCM mono de 16 kHz e entrega ao `sensevoice-local` local para reconhecimento; a fala é gravada como mensagem comum do usuário na sessão selecionada, e a resposta da IA usa o modelo da sessão e é salva como mensagem comum da assistente
2. A resposta é limpa e transformada em texto puro adequado para leitura em voz alta, sintetizada por inteiro pela nuvem da DeepSeek e reproduzida; as legendas aparecem palavra por palavra acompanhando o tempo do áudio; se a síntese falhar ou você estiver offline, um aviso é exibido e o texto é mantido
- As sessões do Whale Voice Call mantêm o pensamento sempre desligado (`off`), para reduzir a espera e o custo
- **Janela de contexto**: no início da chamada, o prompt de sistema completo de persona/memória daquela chamada é fixado, e a conversa completa é mantida durante a chamada; somente quando passa de cerca de 200 mensagens é feito um corte único, evitando o corte deslizante a cada rodada que invalida o cache; prompts de sistema antigos são substituídos pelo prompt completo mais recente
- **Barra de progresso de espera**: aparece 0,5 segundo após o envio da mensagem e é movida pela quantidade real de caracteres gerados pelo LLM e de bytes de TTS; em esperas longas continua avançando devagar, sem parar; quando o áudio fica pronto, reproduz a animação de conclusão completa, independente do modelo e do áudio, sem atrasar a resposta
- **Iniciativa e silêncio**: se você não falar por 5 segundos após atender, ela abre a conversa por iniciativa própria; a partir da última vez que o usuário falou, chamadas privadas em 30/60/120 segundos decidem se deve falar
- **Continuação após desligar**: depois de desligar, a IA pode decidir por conta própria se envia uma mensagem curta de texto na sessão selecionada para continuar a conversa
### Leitura de arquivos pela IA
- As configurações oferecem quatro níveis de acesso: **Desativada → Somente a área de trabalho (padrão) → Pasta selecionada → Tudo permitido**
- Apenas as ferramentas `read` e `list_dir`, ambas somente leitura, são disponibilizadas (`read` lê texto UTF-8, sujeita a limites de número de linhas, comprimento de linha e bytes; `list_dir` retorna apenas os nomes e tipos de arquivos de um diretório, com profundidade opcional de 1–3 e itens ocultos ignorados por padrão); ferramentas de escrita, edição, patch, terminal, execução de código, controle do desktop, operações de navegador, subagentes e ferramentas de outros plugins permanecem sempre indisponíveis
- A IA decide por conta própria se deve ler arquivos ou listar diretórios, sem necessidade de confirmação do usuário a cada vez; só lê ou lista quando há real necessidade, e não em conversa fiada irrelevante
- O modo Somente a área de trabalho usa o diretório de trabalho da sessão atual como limite; o modo Pasta selecionada exige o preenchimento de um caminho absoluto já existente (aceita início com `~`) e permite apenas arquivos e diretórios dentro dessa pasta; os caminhos são resolvidos pelo caminho real, impedindo que `..` ou links simbólicos escapem dos limites, e a listagem de diretórios não segue links simbólicos; o modo Tudo permitido pode ler qualquer arquivo de texto ou diretório a que o processo do DSH tenha acesso
- A leitura de arquivos e a listagem de diretórios são executadas pelo DSH local, e o conteúdo lido entra no contexto do modelo selecionado; o plugin não modifica arquivos nem salva cópias do que foi lido
### Persona, memória e linguagem coloquial
- **Persona padrão**: organizada a partir de criações da comunidade de uma personagem de IA; pode ser reescrita livremente na página “Persona”
- **Expressão própria**: o prompt declara diretamente “quem você é”, sem pedir ao modelo que “interprete” ou “mantenha o personagem”; quando questionada diretamente, responde de forma natural a partir da própria perspectiva e explica com sinceridade quando se trata de capacidades reais e ferramentas; o prompt não injeta avisos adicionais de segurança/sigilo, ficando a revisão a cargo do próprio modelo e a restrição às políticas de ferramentas em tempo de execução
- **Opção de linguagem coloquial**: ativada por padrão; quando desativada, a expressão fica mais próxima de um assistente de IA comum
- **Memória automática**: por padrão, é salva em `%USERPROFILE%\.dsh\whale-voice-call\memory.md`, mas é possível usar qualquer arquivo local `.md / .markdown / .txt`; armazena em camadas a memória central, os detalhes do dia `[YYYY-MM-DD HH:MM:SS]`, uma frase por dia `[YYYY-MM-DD]` e uma frase por mês `[YYYY-MM]`; faz a compactação automática no fim do dia / fim do mês, e os detalhes brutos do dia são arquivados em `memory-archive\` no mesmo diretório; a área de memória escrita à mão nunca é alterada automaticamente
### Modo de restauração e nova tentativa de atualização
- **Modo de restauração**: Configurações → Chamada e voz identifica automaticamente os modos de sessão disponíveis no DSH atual e lista as sessões existentes do Whale Voice Call; depois de escolher, volta ao modo selecionado com um clique, removendo ao mesmo tempo os prompts do modo Whale Voice Call, as restrições de ferramentas e o bloqueio do nível de raciocínio, e retorna ao padrão do modelo, Max (a DeepSeek é compatível com Max); dentro do modo Whale Voice Call, permanece fixo em off
- **Nova tentativa de atualização**: o aviso de falha na atualização oferece “Tentar novamente”, que sonda novamente as rotas e seleciona automaticamente o melhor canal; também é possível baixar manualmente ou fechar o aviso
### Dafeiyu Live2D
- Arte original e divisão de camadas: @[神宫凉子](https://space.bilibili.com/13737731)
- Modelagem Live2D: @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### Cartões diários
- Todos os dias às **22:00**, um cartão artístico é gerado para cada sessão com registro de conversa real no dia; a geração pode ser desativada nas configurações ou disparada manualmente; se o DSH estiver offline, o cartão é gerado na próxima inicialização
- Oferece seis estilos: *Corporativo minimalista, Cianotipia, Estética VHS, Geométrico ousado, Outrun Retrô-futurista, macOS Vidro fosco*
- A biblioteca de cartões oferece `carrossel`, `pré-visualização`, `baixar PNG / SVG` e `excluir`
### Silenciamento de notificações
- Com “Interceptar os avisos pop-up de outros plugins” ativado, as sessões do Whale Voice Call ficam temporariamente silenciadas nos plugins de notificação do DSH
- Plugins compatíveis atualmente: `dsh-notify-me`

---
## Instalação

```bash
dsh plugin --profile web add whale-voice-call
```

- **Versão do DSH**: requer `>=0.2.3-alpha.3`; adaptado às diferenças de interface do 0.2.3 ao 0.4.x, e testado com carregamento real em DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 e 0.4.1-alpha.1; versões anteriores não têm o serviço de síntese de voz e não podem usar a funcionalidade de chamada completa

Este projeto autoriza o [DSH Plugin](https://dsh-plugin.org/) a listar este repositório e exibir as informações do plugin nesse site

---
## Acesso pelo celular
Plugin compatível: `dsh-pocket`
- A entrada fica na aba “Acesso pelo celular” das configurações (à esquerda de “Sobre”)
- Detecta automaticamente se o `dsh-pocket` está instalado neste computador; quando não está instalado, é possível baixá-lo com um clique na própria página; se a instalação automática não estiver disponível, abre a página da versão mais recente no GitHub para download manual
- Detecta automaticamente o estado dos interruptores de acesso pela rede local e de acesso público do `dsh-pocket`; quando não estão ativados, orienta a ativá-los nas configurações do `dsh-pocket`
- Com o acesso pela rede local ativado, oferece links copiáveis para o endereço de rede local do `dsh-pocket` e para o endereço HTTPS local
	- O endereço HTTPS local usa `https://<IP da rede local>:3443` por padrão (quando a porta está ocupada, avança automaticamente a partir de 3443) e encaminha o tráfego do celular para a porta **3081** do `dsh-pocket` deste computador (outra `proxyPort` pode ser configurada no dsh-pocket); no navegador do celular, abra o link HTTPS para usar o microfone pela página, e não use o HTTP 3081 diretamente como endereço para abrir o microfone
	- O certificado HTTPS local é gerado automaticamente pelo plugin com Node.js no Windows, Linux e macOS; depois de abrir esse endereço HTTPS e permitir o aviso do certificado local, o microfone do celular pode ser usado diretamente, e a página se adapta ao layout centralizado do celular
	- Ao acessar pelo endereço HTTP, abrir uma chamada avisa para usar o endereço HTTPS seguro, não abre a câmera, e também é possível usar um arquivo de gravação do sistema
- Com o acesso público ativado, exibe o endereço de acesso público do `dsh-pocket` e permite copiá-lo; o endereço público e a senha de acesso são gerenciados pelo `dsh-pocket`

> No celular, o Live2D vem ativado por padrão; antes do carregamento são verificados o WebGL2 e as especificações das texturas; quando não atendidos, volta para a ilustração estática
---
## Custos, privacidade e dados
- **Referência de custo**: **uma chamada de 30 minutos custa cerca de ¥1,31** (cerca de ¥0,68 com o desconto por tempo limitado, sem os custos extras como busca; o valor real segue a fatura oficial da DeepSeek)
- **Síntese em nuvem**: o texto da resposta é enviado à síntese em nuvem da DeepSeek e cobrado por caractere faturável; o custo final segue a fatura oficial da DeepSeek
- **Chamadas extras ao modelo**: extração de memória após cada resposta, organização e resumo da memória no fim de cada dia/mês, reescrita de idioma quando necessário em cada rodada, decisão de continuação por texto após cada desligamento e Diary na geração diária dos cartões *(todas essas chamadas desativam o pensamento explicitamente)*
- **Dados locais** *(por padrão em `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json`: configurações, resumos de chamadas, conversas em texto, metadados dos cartões, registros de exclusão etc.
	- `memory.md`: arquivo de memória padrão (caminho configurável; contém memória central, detalhes do dia e resumos diários/mensais)
	- `memory-archive\`: detalhes brutos da memória automática arquivados por data (não entram no contexto do modelo)
	- `cards\`: PNG / SVG dos cartões gerados
	- `live2d-cache\`: cache de texturas do Live2D
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json`: certificado autoassinado, chave privada e metadados do endereço HTTPS local (o cache antigo `phone-access-https.pfx` continua compatível)
---
## Licença e agradecimentos
- **Apache License 2.0**:
	- Texto completo em [LICENSE](../../../LICENSE)
	- A parte do código-fonte do plugin desenvolvida por Depthinker é protegida por esta licença
- **Partes não cobertas pela Apache-2.0**
	- O modelo do Dafeiyu em `assets/live2d/dafeiyu/` *(incluído no repositório com permissão do autor)*
	- Os runtimes de terceiros em `vendor/` e os dois textos originais das habilidades MIT em `docs/humanizer/`
	- O Live2D Cubism Core não é distribuído com o repositório; veja [NOTICE.md](NOTICE.md) para detalhes
	- As restrições de “tirar o cara de IA” se inspiram no Humanizer-zh e no Humanizer 5.0.2 (MIT); os textos originais e as licenças estão em `docs/humanizer/`
- **Agradecimentos especiais**
	- A cada amigo que baixou, usou ou deu sugestões :D
	- Arte original e divisão de camadas do Live2D do Dafeiyu: [神宫凉子](https://space.bilibili.com/13737731)
	- Modelagem Live2D do Dafeiyu: [霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
	- O próprio Dafeiyu: [DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
---
## Autor do plugin
- **Página no Bilibili**: [Depthinker](https://space.bilibili.com/3546624609486931)
- **Página no GitHub**: [Depthinker925](https://github.com/Depthinker925)
