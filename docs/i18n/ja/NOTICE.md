[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — サードパーティコンポーネント、ライセンス、Live2D アセットについて
> リポジトリのルートにある `NOTICE.md` と、プラグインパッケージに同梱されるコピー `vendor/NOTICE.md` は同じ内容です。前者はリポジトリの読者向けで、後者は `vendor` ディレクトリと一緒にプラグインパッケージへ入ります。

*本ファイルは日本語訳であり、参考情報として提供されるものです。法的な原文および各ライセンスの条文が優先します。*

## 0. 本プロジェクトのライセンス（Apache-2.0）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- 本リポジトリで Depthinker が制作したプラグインのソースコード（`index.js`、`src/`、`tests/`、`scripts/`、`docs/` など）は **Apache License 2.0** の下で提供されます。全文はルートの `LICENSE` を参照してください。Copyright 2026 Depthinker。
- **Apache-2.0 の許諾範囲に含まれないアセット**：
  - `assets/live2d/dafeiyu/` 内の大肥鱼 Live2D モデル（原画およびパーツ分割：神宫凉子、Live2D モデリング：霓虹猫_NeonNeko）は、引き続き原作者／権利者に帰属し、作者の許諾条件とクレジット表示の要件に従います。第 4 節を参照してください。
  - `vendor/` 内にバンドルされたサードパーティランタイムおよびその推移的依存関係は、それぞれのライセンスに従います。第 1、2、6 節を参照してください。
  - `docs/humanizer/` にある Humanizer-zh と Humanizer 5.0.2 の原文は、それぞれの MIT ライセンスに従います。第 7 節を参照してください。
  - `src/card-styles.js` などのファイルが参照する外部スタイルは視覚的な参考にとどまり、コードとカードのレイアウトは本プロジェクトが実装したものです。関連するサードパーティ名は説明のためのみに用いています。
- 本プロジェクトは Live2D Cubism Core を含みません。第 3 節を参照してください。

本ファイルの以下の部分では、サードパーティコンポーネント、ライセンス、Live2D アセットについて説明します：
本ファイルは `whale-voice-call` プラグインパッケージ内のブラウザ側 Live2D vendor ランタイムに適用されます：

- `vendor/live2d-vendor.js`：`scripts/build-live2d-vendor.mjs` が生成する単一ファイルの IIFE で、`window.__wvcLive2DVendor` にマウントされます。
- `src/live2d-vendor-entry.js`：vendor のバンドルエントリです。
- `scripts/build-live2d-vendor.mjs`：再現可能なビルドスクリプトです（開発／ビルド時にのみ使用）。

## 1. `vendor/live2d-vendor.js` にバンドルされているサードパーティコンポーネント

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| コンポーネント | バージョン | ライセンス | 著作権表示 | 役割 |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | WebGL/WebGPU レンダリングエンジン（devDependency、バンドル済みで `vendor.PIXI` として公開） |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Live2D Cubism 3/4/5 ランタイム、エントリは `untitled-pixi-live2d-engine/cubism`（devDependency。名前付きエクスポートはすべて vendor のトップレベルに展開） |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | エンジンの peerDependency / dependency。動作時の効果音、`speak()`、リップシンク。バンドル済みで `vendor.pixiSound` と `vendor.sound` として公開 |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov（パッケージ内 package.json の author フィールドを参照） | pixi.js の推移的依存関係 |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors；Copyright 2012 - 2017 @jindw and other contributors | pixi.js の推移的依存関係 |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | pixi.js の推移的依存関係 |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | pixi.js の推移的依存関係 |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | pixi.js の推移的依存関係 |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | pixi.js の推移的依存関係 |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | pixi.js の推移的依存関係。ライセンスの注記は `vendor/live2d-vendor.js` ファイルの末尾に保持されている |

注記：

- バージョンは `package.json` の `devDependencies` に正確に固定され、推移的依存関係は `pnpm-lock.yaml` でロックされています。ビルドスクリプトは、`pixi.js`、`@pixi/sound`、`untitled-pixi-live2d-engine` のインストール済みバージョンがロックされたバージョンと一致することを検証します。
- `@pixi/sound` は `untitled-pixi-live2d-engine` が `peerDependencies` と `dependencies` の両方で宣言している必須の付属パッケージであり、必ず一緒にインストールする必要があります。バンドル後はオフラインでも使用できます。
- 以下の依存関係は解決されますが、最終的なバンドルには**入りません**（esbuild による tree-shake、または型の参照のみ）：`gifuct-js`、`js-binary-schema-parser`、`@types/earcut`、`@webgpu/types`。
- プラグインの `dependencies` にある `@resvg/resvg-js@^2.6.2`（MPL-2.0）と `sharp@0.35.6`（Apache-2.0、ホスト側のテクスチャダウンサンプリング用）は Node ホストの依存関係であり、ブラウザ vendor には入らず、本ファイル第 6 節の MIT/ISC/BSD 条文の対象外です。ライセンスと著作権の情報は各パッケージ内の LICENSE を参照してください。

## 2. ビルド時にのみ使用（vendor ランタイムには含まれない）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| コンポーネント | バージョン | ライセンス | 著作権表示 | 説明 |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | devDependency として、エントリを単一ファイルの IIFE にバンドルし圧縮するためにのみ使用します。`vendor/live2d-vendor.js` には入らず、プラグインの実行時に esbuild は不要です。プラットフォーム別のバイナリパッケージ（例：`@esbuild/win32-x64@0.28.2`）も同様にビルド時にのみ使用します |

## 3. Live2D Cubism Core（プラグインには同梱されない）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **バンドルなし、本リポジトリにも未格納**：`vendor/live2d-vendor.js` には Live2D Cubism Core のコードは含まれず、リポジトリにも `live2dcubismcore.min.js` は存在しません。
- **読み込み順序**：ブラウザは先に公式の Live2D Cubism Core を読み込んで `window.Live2DCubismCore` を存在させ、その後に本 vendor を読み込む必要があります。そうしない場合、エンジンはモジュールの評価時に `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.` を投げます。
- **公式 CDN（読み取り専用のプローブ。ビルド時に自動ダウンロードはしない）**：`https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - 2026-12-28 のプローブ結果：HTTP 200、`Content-Length: 207155` バイト、SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`。
  - 同ファイルの先頭にあるライセンス表示は `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.` であり、同ファイルが Live2D の専有ソフトウェアライセンス契約（Live2D Proprietary Software License Agreement）に基づいて許諾された "Redistributable Code" であると記されています。契約のアドレス：<https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>。
- Live2D Cubism Core は Live2D 株式会社独自のライセンス契約に従い、本プラグインの MIT ライセンスの対象では**ありません**。利用者は自身で Live2D の公式チャネルから Core を入手し、適用される条件を自身で確認・遵守してください。本プラグインは、ページにすでに読み込まれた `window.Live2DCubismCore` を呼び出すだけです。
- CDN の内容は更新される可能性があり、上記のハッシュはプローブ当時のファイルのみを表します。本リポジトリはそのファイルを保存せず、ビルド時にもダウンロードしません。

## 4. Live2D モデル「大肥鱼」（作者の許可を得てリポジトリに同梱）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **モデルの場所**：`assets/live2d/dafeiyu/`。本リポジトリと本プラグインパッケージに同梱されます。プラグインの実行に必要なファイルのみを残しています（`.model3.json`、`.moc3`、物理および表示の設定、5 枚のテクスチャ、表情、モーション、静止プレビュー画像）。
- **ライセンスの更新**：モデル原作者の利用規約は、完全なモデルファイルを無断で再配布することを禁じています。2026-12-29、モデル作者の**神宫凉子**氏は B 站（ビリビリ）のダイレクトメッセージにて、`whale-voice-call` のオープンソースリポジトリに当該モデルを同梱することを許可すると確認しました。作者は同時に、大肥鱼モデルは **B 站工房のショーケース**で公開されており、B 站メンバー購入ではないと説明しています。これまでの「モデルはプラグインに同梱されない」という説明は、本改訂より本節の内容に更新されます。
- **モデルのクレジット**：モデル名 DeepSeek-chan（大肥鱼）；**原画およびパーツ分割：神宫凉子；Live2D モデリング：霓虹猫_NeonNeko；モデルの出典：神宫凉子氏の無料配布モデル**。
- モデルならびにその原画、モデリングなどの権利は引き続き原作者／権利者に帰属し、本リポジトリへの同梱によって変わるものではありません。転売、原作者になりすます行為、出典を偽って表示する行為は禁止です。商業的な推薦、企業の宣伝、有料商品の一部としての利用などについては、事前に作者へ連絡して確認する必要があります。
- Live2D Cubism Core は引き続きリポジトリに含めて配布されません。プラグインの実行時は Live2D 公式サイトからのみ取得し、最後にダウンロードした場所にキャッシュします。第 3 節を参照してください。

## 5. ビルドと検証の方法

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- 現在の成果物：`vendor/live2d-vendor.js`、1,167,259 バイト；gzip -9 で 325,010 バイト；SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`。
- 成果物は単一ファイルの IIFE（minify、target es2020、platform browser）です。エントリは `untitled-pixi-live2d-engine/cubism` のすべての名前付きエクスポート（`PIXI`、`Live2DModel`、`Live2DPlugin`、`configureCubismSDK`、`cubismReady`、`startUpCubism`、`reconfigureCubismSDK`、`CubismFramework`、`Live2DCubismFramework` など）に加え、`pixiSound`、`sound`、`vendor` を公開します。
- ページでの読み込み順序：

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

## 6. ライセンス全文

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

対象：pixi.js、untitled-pixi-live2d-engine、@pixi/sound、@pixi/colord、@xmldom/xmldom、eventemitter3、ismobilejs、parse-svg-path、esbuild。

著作権者：Mathew Groves, Chad Engler（pixi.js, 2013-2023）；GuangChen2333（untitled-pixi-live2d-engine, 2026）；Matt Karl, LLC（@pixi/sound, 2017）；Vlad Shilov（@pixi/colord, 2.9.6）；Christopher J. Brody and other contributors, @jindw and other contributors（@xmldom/xmldom）；Arnout Kazemier（eventemitter3, 2014）；Kai Mallea（ismobilejs, 2019）；Jake Rosoman（parse-svg-path, 2013）；Evan Wallace（esbuild, 2020）。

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

## 7. 去 AI くささスキルの出典（MIT）

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` は以下の 2 つのスキルパッケージを、日常会話と電話の短い返答に適したスタイル制約へと凝縮し、システムプロンプトとして有効化します：

- **Humanizer-zh**、2026-09-23 改訂、Copyright (c) 2026 歸藏、MIT License。
- **Humanizer 5.0.2**、Copyright (c) 2025 Siqi Chen、MIT License。

2 本の完全な原文とそれぞれのライセンスコピーは、リポジトリの `docs/humanizer/` に保存されています。いずれも上記第 6 節に掲げた MIT License の条件を使用します。実行時には完全な原文を送信せず、`src/voice-style.js` 内の簡略化されたルールのみを使用します。

- **以上の内容は DeepSeek-V4.1-Flash-1214 が代筆しました**
