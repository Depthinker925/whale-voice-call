[简体中文](NOTICE.md) | [English](docs/i18n/en/NOTICE.md) | [日本語](docs/i18n/ja/NOTICE.md) | [Español](docs/i18n/es/NOTICE.md) | [Français](docs/i18n/fr/NOTICE.md) | [Deutsch](docs/i18n/de/NOTICE.md) | [Русский](docs/i18n/ru/NOTICE.md) | [Português (Brasil)](docs/i18n/pt/NOTICE.md)

# NOTICE — 第三方组件、许可与 Live2D 资产说明
> 根目录的 `NOTICE.md` 与随插件包分发的副本 `vendor/NOTICE.md` 内容相同；前者供仓库读者查阅，后者随 `vendor` 目录一起进入插件包。

## 0. 本项目许可（Apache-2.0）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- 本仓库中由 Depthinker 创作的插件源代码（`index.js`、`src/`、`tests/`、`scripts/`、`docs/` 等）采用 **Apache License 2.0**，全文见根目录 `LICENSE`。Copyright 2026 Depthinker。
- **不在 Apache-2.0 授权范围内的资产**：
  - `assets/live2d/dafeiyu/` 内的大肥鱼 Live2D 模型（原画及拆分：神宫凉子；Live2D 建模：霓虹猫_NeonNeko）仍归原作者/权利人所有，适用作者的许可与署名要求；见第 4 节。
  - `vendor/` 内打包的第三方运行时及其传递依赖适用各自许可；见第 1、2、6 节。
  - `docs/humanizer/` 中的 Humanizer-zh 与 Humanizer 5.0.2 原文适用各自 MIT 许可；见第 7 节。
  - `src/card-styles.js` 等文件引用的外部风格仅作视觉参考，代码与卡片版式由本项目实现；相关第三方名称仅作说明。
- 本项目未包含 Live2D Cubism Core；见第 3 节。

本文件以下部分说明第三方组件、许可与 Live2D 资产：
本文件适用于 `whale-voice-call` 插件包中的浏览器端 Live2D vendor 运行时：

- `vendor/live2d-vendor.js`：由 `scripts/build-live2d-vendor.mjs` 生成的单文件 IIFE，挂载到 `window.__wvcLive2DVendor`。
- `src/live2d-vendor-entry.js`：vendor 的打包入口。
- `scripts/build-live2d-vendor.mjs`：可重复构建脚本（仅开发/构建时使用）。

## 1. 已打包进 `vendor/live2d-vendor.js` 的第三方组件

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| 组件 | 版本 | 许可 | 版权声明 | 角色 |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | WebGL/WebGPU 渲染引擎（devDependency，已打包并暴露为 `vendor.PIXI`） |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Live2D Cubism 3/4/5 运行时，入口 `untitled-pixi-live2d-engine/cubism`（devDependency；其命名导出全部展开在 vendor 顶层） |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | 引擎的 peerDependency / dependency；动作音效、`speak()`、口型同步。已打包，并暴露为 `vendor.pixiSound` 与 `vendor.sound` |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov（见包内 package.json 的 author 字段） | pixi.js 的传递依赖 |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors；Copyright 2012 - 2017 @jindw and other contributors | pixi.js 的传递依赖 |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | pixi.js 的传递依赖 |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | pixi.js 的传递依赖 |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | pixi.js 的传递依赖 |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | pixi.js 的传递依赖 |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | pixi.js 的传递依赖；其许可注释保留在 `vendor/live2d-vendor.js` 文件末尾 |

说明：

- 版本在 `package.json` 的 `devDependencies` 中精确锁定，传递依赖由 `pnpm-lock.yaml` 锁定；构建脚本会校验 `pixi.js`、`@pixi/sound`、`untitled-pixi-live2d-engine` 的已安装版本与锁定版本一致。
- `@pixi/sound` 是 `untitled-pixi-live2d-engine` 在 `peerDependencies` 与 `dependencies` 中都声明的必需配套包，必须一并安装；打包后离线可用。
- 以下依赖被解析但**没有**进入最终 bundle（被 esbuild tree-shake 或仅类型使用）：`gifuct-js`、`js-binary-schema-parser`、`@types/earcut`、`@webgpu/types`。
- 插件 `dependencies` 中的 `@resvg/resvg-js@^2.6.2`（MPL-2.0）与 `sharp@0.35.6`（Apache-2.0，宿主侧纹理降采样用）属于 Node 宿主依赖，不进入浏览器 vendor，也不在本文件第 6 节的 MIT/ISC/BSD 文本覆盖范围内；其许可与版权信息见各自包内的 LICENSE。

## 2. 仅构建期使用（不进入 vendor 运行时）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| 组件 | 版本 | 许可 | 版权声明 | 说明 |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | 仅作为 devDependency 用于把入口打包压缩为单文件 IIFE；不进入 `vendor/live2d-vendor.js`，插件运行时不需要 esbuild。其平台二进制包（如 `@esbuild/win32-x64@0.28.2`）同样仅在构建期使用 |

## 3. Live2D Cubism Core（不随插件分发）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **未打包、未存入本仓库**：`vendor/live2d-vendor.js` 不包含 Live2D Cubism Core 的代码，仓库中也没有 `live2dcubismcore.min.js`。
- **加载顺序**：浏览器必须先加载官方 Live2D Cubism Core，使 `window.Live2DCubismCore` 存在，然后再加载本 vendor；否则引擎在模块求值时会抛出 `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.`。
- **官方 CDN（只读探测，不在构建中自动下载）**：`https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - 2026-12-28 探测结果：HTTP 200，`Content-Length: 207155` 字节，SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`。
  - 该文件头部的许可声明为：`Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.`，并注明该文件是依 Live2D 专有软件许可协议（Live2D Proprietary Software License Agreement）授权的 "Redistributable Code"，协议地址：<https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>。
- Live2D Cubism Core 受 Live2D 株式会社自己的许可协议约束，**不属于**本插件的 MIT 许可范围。使用者应自行从 Live2D 官方渠道获取 Core，并自行确认、遵守其适用条款；本插件仅调用页面已加载的 `window.Live2DCubismCore`。
- CDN 内容可能更新，上述哈希只代表探测当时的文件；本仓库不保存该文件，也不在构建时下载它。

## 4. Live2D 模型「大肥鱼」（经作者许可随仓库附带）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **模型位置**：`assets/live2d/dafeiyu/`，随本仓库与本插件包附带；仅保留插件运行所需文件（`.model3.json`、`.moc3`、物理与显示配置、5 张纹理、表情、动作与静态预览图）。
- **许可更新**：模型原作者的使用须知禁止擅自重新分发完整模型文件。2026-12-29，模型作者**神宫凉子**通过 B 站私信确认，允许在 `whale-voice-call` 开源仓库中附带该模型；作者同时说明，大肥鱼模型上架于 **B 站工房橱窗**，并非 B 站会员购。此前“模型不随插件分发”的说明由本轮起更新为本节。
- **模型署名**：模型名称 DeepSeek-chan（大肥鱼）；**原画及拆分：神宫凉子；Live2D 建模：霓虹猫_NeonNeko；模型来源：神宫凉子免费配布模型**。
- 模型及其原画、建模等权利仍归原作者/权利人所有，不因本仓库附带而改变。不得二次销售、冒充原作者或虚假标注来源；商业代言、企业宣传或作为付费商品一部分等用途仍应事先联系作者确认。
- Live2D Cubism Core 仍不随仓库分发，插件运行时只从 Live2D 官方站点获取并缓存到最后一次下载位置；见第 3 节。

## 5. 构建与校验方式

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- 当前产物：`vendor/live2d-vendor.js`，1,167,259 字节；gzip -9 后 325,010 字节；SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`。
- 产物为单文件 IIFE（minify、target es2020、platform browser），入口暴露 `PIXI`、`Live2DModel`、`Live2DPlugin`、`configureCubismSDK`、`cubismReady`、`startUpCubism`、`reconfigureCubismSDK`、`CubismFramework`、`Live2DCubismFramework` 等 `untitled-pixi-live2d-engine/cubism` 的全部命名导出，另加 `pixiSound`、`sound`、`vendor`。
- 用到的页面加载顺序：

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

## 6. 许可全文

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

Applies to: pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Copyright holders: Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody and other contributors, @jindw and other contributors (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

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

## 7. 去 AI 味技能来源（MIT）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` 把以下两个技能包提炼为适合日常聊天与电话短回复的风格约束，随系统提示生效：

- **Humanizer-zh**，2026-09-23 修订，Copyright (c) 2026 歸藏，MIT License。
- **Humanizer 5.0.2**，Copyright (c) 2025 Siqi Chen，MIT License。

两篇完整原文与各自的许可副本保存在仓库的 `docs/humanizer/`；两者均使用上文第 6 节列出的 MIT License 条款。运行时不发送完整原文，只使用 `src/voice-style.js` 中的精简规则。
