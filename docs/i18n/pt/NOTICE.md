[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — Componentes de terceiros, licenças e aviso sobre ativos Live2D
> O `NOTICE.md` na raiz do repositório e a cópia distribuída com o pacote do plugin em `vendor/NOTICE.md` têm o mesmo conteúdo; o primeiro é para leitores do repositório, e o segundo entra no pacote do plugin junto com o diretório `vendor`.

*Esta é uma tradução para o português; os textos legais originais e as licenças prevalecem.*

## 0. Licença deste projeto (Apache-2.0)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- O código-fonte do plugin criado por Depthinker neste repositório (`index.js`, `src/`, `tests/`, `scripts/`, `docs/` etc.) é licenciado sob a **Apache License 2.0**; o texto completo está em `LICENSE` na raiz do repositório. Copyright 2026 Depthinker.
- **Ativos fora do escopo da licença Apache-2.0**:
  - O modelo Live2D do Dafeiyu em `assets/live2d/dafeiyu/` (arte original e divisão de camadas: 神宫凉子; modelagem Live2D: 霓虹猫_NeonNeko) continua de propriedade dos autores originais/detentores dos direitos, sujeito aos requisitos de licença e atribuição dos autores; veja a Seção 4.
  - Os runtimes de terceiros empacotados em `vendor/` e suas dependências transitivas estão sujeitos às respectivas licenças; veja as Seções 1, 2 e 6.
  - Os textos originais do Humanizer-zh e do Humanizer 5.0.2 em `docs/humanizer/` estão sujeitos às respectivas licenças MIT; veja a Seção 7.
  - Estilos externos referenciados em arquivos como `src/card-styles.js` servem apenas como referência visual; o código e o layout dos cartões são implementados por este projeto, e os nomes de terceiros relacionados são usados apenas para fins descritivos.
- Este projeto não inclui o Live2D Cubism Core; veja a Seção 3.

As seções a seguir deste documento descrevem os componentes de terceiros, as licenças e os ativos Live2D:
Este documento se aplica ao runtime Live2D vendor do lado do navegador no pacote do plugin `whale-voice-call`:

- `vendor/live2d-vendor.js`: IIFE de arquivo único gerado por `scripts/build-live2d-vendor.mjs`, montado em `window.__wvcLive2DVendor`.
- `src/live2d-vendor-entry.js`: entrada do bundle do vendor.
- `scripts/build-live2d-vendor.mjs`: script de build reproduzível (usado apenas em desenvolvimento/build).

## 1. Componentes de terceiros empacotados em `vendor/live2d-vendor.js`

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Componente | Versão | Licença | Aviso de direitos autorais | Papel |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | Mecanismo de renderização WebGL/WebGPU (devDependency, empacotado e exposto como `vendor.PIXI`) |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Runtime do Live2D Cubism 3/4/5, entrada `untitled-pixi-live2d-engine/cubism` (devDependency; todas as suas exportações nomeadas são achatadas no nível superior do vendor) |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | peerDependency / dependency do mecanismo; efeitos sonoros de movimento, `speak()` e sincronia labial. Empacotado e exposto como `vendor.pixiSound` e `vendor.sound` |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov (veja o campo author no package.json do pacote) | Dependência transitiva do pixi.js |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors; Copyright 2012 - 2017 @jindw and other contributors | Dependência transitiva do pixi.js |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | Dependência transitiva do pixi.js |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | Dependência transitiva do pixi.js |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | Dependência transitiva do pixi.js |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | Dependência transitiva do pixi.js |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | Dependência transitiva do pixi.js; seu comentário de licença é mantido no final do arquivo `vendor/live2d-vendor.js` |

Observações:

- As versões são fixadas com precisão em `devDependencies` do `package.json`, e as dependências transitivas são fixadas pelo `pnpm-lock.yaml`; o script de build verifica se as versões instaladas de `pixi.js`, `@pixi/sound` e `untitled-pixi-live2d-engine` coincidem com as versões fixadas.
- `@pixi/sound` é o pacote obrigatório que `untitled-pixi-live2d-engine` declara tanto em `peerDependencies` quanto em `dependencies`, e precisa ser instalado junto; depois de empacotado, funciona offline.
- As dependências a seguir foram resolvidas mas **não** entraram no bundle final (removidas pelo tree-shake do esbuild ou usadas apenas como tipos): `gifuct-js`, `js-binary-schema-parser`, `@types/earcut`, `@webgpu/types`.
- `@resvg/resvg-js@^2.6.2` (MPL-2.0) e `sharp@0.35.6` (Apache-2.0, usado para redução de texturas no lado do host) nas `dependencies` do plugin são dependências do host Node, não entram no vendor do navegador e não estão cobertos pelos textos MIT/ISC/BSD da Seção 6 deste documento; suas informações de licença e direitos autorais estão no LICENSE de cada pacote.

## 2. Usado apenas em tempo de build (não entra no runtime do vendor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Componente | Versão | Licença | Aviso de direitos autorais | Observação |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | Usado apenas como devDependency para empacotar e minificar a entrada em um IIFE de arquivo único; não entra em `vendor/live2d-vendor.js`, e o runtime do plugin não precisa do esbuild. Seus pacotes binários por plataforma (como `@esbuild/win32-x64@0.28.2`) também são usados apenas em tempo de build |

## 3. Live2D Cubism Core (não distribuído com o plugin)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Não empacotado, não armazenado neste repositório**: `vendor/live2d-vendor.js` não contém o código do Live2D Cubism Core, e o repositório não tem `live2dcubismcore.min.js`.
- **Ordem de carregamento**: o navegador deve carregar primeiro o Live2D Cubism Core oficial, para que `window.Live2DCubismCore` exista, e só então carregar este vendor; caso contrário, o mecanismo lança `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.` ao avaliar o módulo.
- **CDN oficial (sondagem somente leitura, não é baixado automaticamente no build)**: `https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - Resultado da sondagem em 2026-12-28: HTTP 200, `Content-Length: 207155` bytes, SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`.
  - A declaração de licença no cabeçalho do arquivo é: `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.`, e indica que o arquivo é o "Redistributable Code" licenciado sob o Live2D Proprietary Software License Agreement (contrato de licença de software proprietário da Live2D), com o endereço do contrato: <https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>.
- O Live2D Cubism Core está sujeito ao contrato de licença próprio da Live2D Inc. e **não pertence** ao escopo da licença MIT deste plugin. Os usuários devem obter o Core pelos canais oficiais da Live2D e confirmar e cumprir por conta própria os termos aplicáveis; este plugin apenas chama o `window.Live2DCubismCore` já carregado na página.
- O conteúdo do CDN pode ser atualizado; o hash acima representa apenas o arquivo no momento da sondagem; este repositório não armazena esse arquivo nem o baixa durante o build.

## 4. Modelo Live2D “Dafeiyu” (incluído no repositório com permissão do autor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Localização do modelo**: `assets/live2d/dafeiyu/`, incluído neste repositório e no pacote do plugin; são mantidos apenas os arquivos necessários para o plugin funcionar (`.model3.json`, `.moc3`, configurações de física e exibição, 5 texturas, expressões, movimentos e imagem de pré-visualização estática).
- **Atualização de licenciamento**: as instruções de uso da autora original do modelo proíbem a redistribuição não autorizada dos arquivos completos do modelo. Em 2026-12-29, a autora do modelo, **神宫凉子**, confirmou por mensagem privada no Bilibili que permite incluir o modelo no repositório de código aberto `whale-voice-call`; a autora também esclareceu que o modelo Dafeiyu está à venda na **vitrine da estação de trabalhos do Bilibili (B站工房橱窗)**, e não no Bilibili 会员购. A observação anterior de que “o modelo não é distribuído com o plugin” foi substituída por esta seção a partir desta rodada.
- **Atribuição do modelo**: nome do modelo DeepSeek-chan (Dafeiyu); **arte original e divisão de camadas: 神宫凉子; modelagem Live2D: 霓虹猫_NeonNeko; origem do modelo: modelo distribuído gratuitamente por 神宫凉子**.
- Os direitos sobre o modelo, sua arte original e sua modelagem continuam pertencendo aos autores/detentores dos direitos originais e não mudam pelo fato de ser incluído neste repositório. É proibido revender, se passar pelos autores originais ou declarar a origem de forma falsa; usos como endosso comercial, divulgação corporativa ou como parte de um produto pago ainda devem ser confirmados previamente com a autora.
- O Live2D Cubism Core continua não distribuído com o repositório; em tempo de execução, o plugin o obtém apenas do site oficial da Live2D e o armazena em cache no último local de download; veja a Seção 3.

## 5. Build e verificação

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- Artefato atual: `vendor/live2d-vendor.js`, 1.167.259 bytes; 325.010 bytes após gzip -9; SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`.
- O artefato é um IIFE de arquivo único (minify, target es2020, platform browser); a entrada expõe todas as exportações nomeadas de `untitled-pixi-live2d-engine/cubism`, como `PIXI`, `Live2DModel`, `Live2DPlugin`, `configureCubismSDK`, `cubismReady`, `startUpCubism`, `reconfigureCubismSDK`, `CubismFramework` e `Live2DCubismFramework`, além de `pixiSound`, `sound` e `vendor`.
- Ordem de carregamento usada na página:

```html
<!-- 1. 先加载 Live2D Cubism Core（示例：自行从官方获取的本地文件或官方 CDN） -->
<script src="live2dcubismcore.min.js"></script>
<!-- 2. 再加载本 vendor -->
<script src="vendor/live2d-vendor.js"></script>
<script>
  const vendor = window.__wvcLive2DVendor;
  vendor.PIXI.extensions.add(vendor.Live2DPlugin); // 在创建 Pixi 渲染器之前注册 Live2D 渲染管线
  vendor.configureCubismSDK({ memorySizeMB: 32 });   // 可选：在首次加载模型之前设置 Cubism 工作内存
</script>
```

## 6. Textos completos das licenças

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

Aplica-se a: pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Detentores dos direitos autorais: Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody and other contributors, @jindw and other contributors (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

```text
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### ISC License (earcut)

```text
ISC License

Copyright (c) 2026, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

### BSD 3-Clause License (tiny-lru)

```text
Copyright (c) 2026, Jason Mulligan
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of tiny-lru nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## 7. Origem das habilidades de “tirar o cara de IA” (MIT)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

O `src/voice-style.js` destila os dois pacotes de habilidades a seguir em restrições de estilo adequadas a conversas do dia a dia e respostas curtas em chamadas telefônicas, que entram em vigor no prompt de sistema:

- **Humanizer-zh**, revisado em 2026-09-23, Copyright (c) 2026 歸藏, MIT License.
- **Humanizer 5.0.2**, Copyright (c) 2025 Siqi Chen, MIT License.

Os textos originais completos dos dois, junto com as cópias de suas respectivas licenças, ficam em `docs/humanizer/` no repositório; ambos usam os termos da MIT License listados na Seção 6 acima. Em tempo de execução, os textos originais completos não são enviados; apenas as regras condensadas em `src/voice-style.js` são usadas.

- **O conteúdo acima foi escrito por DeepSeek-V4.1-Flash-1214**
