[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — Сторонние компоненты, лицензии и уведомление об активах Live2D
> Содержимое `NOTICE.md` в корне репозитория и копии `vendor/NOTICE.md`, распространяемой вместе с пакетом плагина, совпадает; первый предназначен для читателей репозитория, а вторая попадает в пакет плагина вместе с каталогом `vendor`.

*Настоящий текст является переводом; юридическую силу имеют оригинальные тексты и лицензии.*

## 0. Лицензия проекта (Apache-2.0)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- Исходный код плагина, созданный Depthinker в этом репозитории (`index.js`, `src/`, `tests/`, `scripts/`, `docs/` и др.), распространяется под **Apache License 2.0**, полный текст см. в `LICENSE` в корне репозитория. Copyright 2026 Depthinker.
- **Активы, не входящие в объём лицензии Apache-2.0**:
  - Live2D-модель Дафэйюй в `assets/live2d/dafeiyu/` (исходные арты и разбивка на слои: 神宫凉子; Live2D-моделирование: 霓虹猫_NeonNeko) по-прежнему принадлежит первоначальному автору/правообладателю и подчиняется требованиям автора о лицензировании и указании авторства; см. раздел 4.
  - Сторонние среды выполнения, упакованные в `vendor/`, и их транзитивные зависимости подчиняются соответствующим лицензиям; см. разделы 1, 2 и 6.
  - Исходные тексты Humanizer-zh и Humanizer 5.0.2 в `docs/humanizer/` подчиняются соответствующим лицензиям MIT; см. раздел 7.
  - Внешние стили, на которые ссылаются такие файлы, как `src/card-styles.js`, приведены лишь как визуальный ориентир; код и макеты карточек реализованы в этом проекте, а названия соответствующих сторонних проектов приведены только для пояснения.
- В этот проект не включён Live2D Cubism Core; см. раздел 3.

Следующие части этого файла описывают сторонние компоненты, лицензии и активы Live2D:
Настоящий файл относится к браузерной среде выполнения vendor Live2D в пакете плагина `whale-voice-call`:

- `vendor/live2d-vendor.js`: однофайловый IIFE, созданный `scripts/build-live2d-vendor.mjs` и монтируемый в `window.__wvcLive2DVendor`.
- `src/live2d-vendor-entry.js`: входная точка сборки vendor.
- `scripts/build-live2d-vendor.mjs`: воспроизводимый скрипт сборки (используется только при разработке/сборке).

## 1. Сторонние компоненты, упакованные в `vendor/live2d-vendor.js`

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Компонент | Версия | Лицензия | Уведомление об авторских правах | Роль |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | Рендеринг-движок WebGL/WebGPU (devDependency, упакован и доступен как `vendor.PIXI`) |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Среда выполнения Live2D Cubism 3/4/5, вход `untitled-pixi-live2d-engine/cubism` (devDependency; все её именованные экспорты развёрнуты на верхнем уровне vendor) |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | peerDependency / dependency движка; звуки действий, `speak()`, синхронизация губ. Упакован и доступен как `vendor.pixiSound` и `vendor.sound` |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov (см. поле author в package.json внутри пакета) | Транзитивная зависимость pixi.js |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors；Copyright 2012 - 2017 @jindw and other contributors | Транзитивная зависимость pixi.js |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | Транзитивная зависимость pixi.js |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | Транзитивная зависимость pixi.js |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | Транзитивная зависимость pixi.js |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | Транзитивная зависимость pixi.js |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | Транзитивная зависимость pixi.js; комментарий с её лицензией сохранён в конце файла `vendor/live2d-vendor.js` |

Пояснения:

- Версии точно зафиксированы в `devDependencies` файла `package.json`, транзитивные зависимости зафиксированы в `pnpm-lock.yaml`; скрипт сборки проверяет, что установленные версии `pixi.js`, `@pixi/sound`, `untitled-pixi-live2d-engine` совпадают с зафиксированными.
- `@pixi/sound` — обязательный сопутствующий пакет, объявленный `untitled-pixi-live2d-engine` и в `peerDependencies`, и в `dependencies`, его необходимо устанавливать вместе; после упаковки он работает офлайн.
- Следующие зависимости были разрешены, но **не** попали в итоговый bundle (отсечены esbuild tree-shake или используются только для типов): `gifuct-js`, `js-binary-schema-parser`, `@types/earcut`, `@webgpu/types`.
- `@resvg/resvg-js@^2.6.2` (MPL-2.0) и `sharp@0.35.6` (Apache-2.0, используется на стороне хоста для понижения разрешения текстур) из `dependencies` плагина — это Node-зависимости хоста; они не попадают в браузерный vendor и не охватываются текстами MIT/ISC/BSD из раздела 6 этого файла; сведения об их лицензиях и авторских правах см. в LICENSE внутри соответствующих пакетов.

## 2. Используется только при сборке (не входит в среду выполнения vendor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Компонент | Версия | Лицензия | Уведомление об авторских правах | Примечание |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | Используется только как devDependency для упаковки и минификации входной точки в однофайловый IIFE; не входит в `vendor/live2d-vendor.js`, среде выполнения плагина esbuild не нужен. Его платформенные бинарные пакеты (например, `@esbuild/win32-x64@0.28.2`) также используются только при сборке |

## 3. Live2D Cubism Core (не распространяется с плагином)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Не упакован и не хранится в этом репозитории**: `vendor/live2d-vendor.js` не содержит кода Live2D Cubism Core, и в репозитории нет `live2dcubismcore.min.js`.
- **Порядок загрузки**: браузер должен сначала загрузить официальный Live2D Cubism Core, чтобы существовал `window.Live2DCubismCore`, и только затем загрузить этот vendor; иначе движок при вычислении модуля выбросит `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.`.
- **Официальный CDN (проверка только на чтение, без автоматической загрузки при сборке)**: `https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - Результат проверки 2026-12-28: HTTP 200, `Content-Length: 207155` байт, SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`.
  - Лицензионное уведомление в начале файла: `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.`, также указано, что файл является «Redistributable Code», предоставленным по Live2D Proprietary Software License Agreement (Live2D 专有软件许可协议), адрес соглашения: <https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>.
- Live2D Cubism Core регулируется собственным лицензионным соглашением Live2D Inc. и **не** относится к объёму лицензии MIT этого плагина. Пользователю следует самостоятельно получить Core из официальных каналов Live2D и самостоятельно убедиться в соблюдении применимых к нему условий; этот плагин лишь обращается к уже загруженному на странице `window.Live2DCubismCore`.
- Содержимое CDN может обновляться; указанный хэш относится только к файлу на момент проверки. Этот репозиторий не хранит данный файл и не загружает его при сборке.

## 4. Live2D-модель «Дафэйюй» (приложена к репозиторию с разрешения автора)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Расположение модели**: `assets/live2d/dafeiyu/`, прилагается к этому репозиторию и пакету плагина; оставлены только файлы, необходимые для работы плагина (`.model3.json`, `.moc3`, конфигурации физики и отображения, 5 текстур, выражения, движения и статичное изображение предпросмотра).
- **Обновление лицензии**: правила использования модели от автора запрещают самовольно распространять полные файлы модели. 2026-12-29 автор модели **神宫凉子** подтвердил через личное сообщение на Bilibili, что разрешает приложить эту модель к открытому репозиторию `whale-voice-call`; автор также пояснил, что модель Дафэйюй выставлена в **витрине мастерской Bilibili (工房)**, а не в Bilibili 会员购 (магазине Bilibili). Прежнее указание «модель не распространяется с плагином» с этого выпуска заменено настоящим разделом.
- **Указание авторства модели**: название модели DeepSeek-chan (大肥鱼); **исходные арты и разбивка на слои: 神宫凉子; Live2D-моделирование: 霓虹猫_NeonNeko; источник модели: бесплатно распространяемая модель 神宫凉子**.
- Права на модель, её исходные арты и моделирование по-прежнему принадлежат первоначальному автору/правообладателю и не изменяются из-за приложения к репозиторию. Запрещается перепродажа, выдача себя за первоначального автора и заведомо ложное указание источника; для коммерческой рекламы, корпоративного продвижения или использования в составе платного товара следует заранее связаться с автором для подтверждения.
- Live2D Cubism Core по-прежнему не распространяется с репозиторием; при выполнении плагин получает его только с официального сайта Live2D и кэширует по последнему месту загрузки; см. раздел 3.

## 5. Сборка и проверка

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- Текущий артефакт: `vendor/live2d-vendor.js`, 1,167,259 байт; после gzip -9 — 325,010 байт; SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`.
- Артефакт — однофайловый IIFE (minify, target es2020, platform browser); вход экспортирует все именованные экспорты `untitled-pixi-live2d-engine/cubism`, такие как `PIXI`, `Live2DModel`, `Live2DPlugin`, `configureCubismSDK`, `cubismReady`, `startUpCubism`, `reconfigureCubismSDK`, `CubismFramework`, `Live2DCubismFramework`, а также `pixiSound`, `sound` и `vendor`.
- Используемый порядок загрузки страницы:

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

## 6. Полные тексты лицензий

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

Применяется к: pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Правообладатели: Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody and other contributors, @jindw and other contributors (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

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

## 7. Источники навыков для устранения «ИИ-шного» привкуса (MIT)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` сводит следующие два набора навыков в стилевые ограничения, подходящие для повседневного общения и коротких телефонных ответов, и они действуют через системный промпт:

- **Humanizer-zh**, редакция от 2026-09-23, Copyright (c) 2026 歸藏, MIT License.
- **Humanizer 5.0.2**, Copyright (c) 2025 Siqi Chen, MIT License.

Полные оригинальные тексты обоих и копии соответствующих лицензий хранятся в `docs/humanizer/` репозитория; оба используют условия MIT License, перечисленные в разделе 6 выше. Во время работы полные оригинальные тексты не отправляются, используются только сокращённые правила из `src/voice-style.js`.

- **Приведённый выше текст написан DeepSeek-V4.1-Flash-1214**
