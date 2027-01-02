[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — Hinweis zu Drittanbieterkomponenten, Lizenzen und Live2D-Assets
> Die `NOTICE.md` im Repository-Stamm und die mit dem Plugin-Paket verteilte Kopie `vendor/NOTICE.md` haben denselben Inhalt; die erstere dient Lesern des Repositories, die letztere gelangt zusammen mit dem Verzeichnis `vendor` in das Plugin-Paket.

*Dies ist eine deutsche Übersetzung; im Zweifel sind die Originaltexte und die Lizenzen maßgeblich.*

## 0. Projektlizenz (Apache-2.0)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- Der von Depthinker erstellte Plugin-Quellcode in diesem Repository (`index.js`, `src/`, `tests/`, `scripts/`, `docs/` usw.) steht unter der **Apache License 2.0**; den vollständigen Text findest du in der `LICENSE` im Repository-Stamm. Copyright 2026 Depthinker.
- **Assets, die nicht von der Apache-2.0-Lizenz abgedeckt sind**:
  - Das 大肥鱼-Live2D-Modell in `assets/live2d/dafeiyu/` (Originalzeichnung und Zerlegung: 神宫凉子; Live2D-Modellierung: 霓虹猫_NeonNeko) bleibt Eigentum des ursprünglichen Autors/Rechteinhabers und unterliegt dessen Lizenz- und Namensnennungsanforderungen; siehe Abschnitt 4.
  - Die in `vendor/` gebündelten Drittanbieter-Laufzeitumgebungen und ihre transitiven Abhängigkeiten unterliegen ihren jeweiligen Lizenzen; siehe Abschnitte 1, 2 und 6.
  - Die Originaltexte von Humanizer-zh und Humanizer 5.0.2 in `docs/humanizer/` unterliegen ihren jeweiligen MIT-Lizenzen; siehe Abschnitt 7.
  - Die in Dateien wie `src/card-styles.js` referenzierten externen Stile dienen nur als visuelle Referenz; Code und Kartenlayouts werden von diesem Projekt umgesetzt, die betreffenden Drittanbieter-Namen dienen nur der Beschreibung.
- Dieses Projekt enthält Live2D Cubism Core nicht; siehe Abschnitt 3.

Der folgende Teil dieses Dokuments beschreibt Drittanbieterkomponenten, Lizenzen und Live2D-Assets:
Dieses Dokument gilt für die browserseitige Live2D-Vendor-Laufzeitumgebung im Plugin-Paket `whale-voice-call`:

- `vendor/live2d-vendor.js`: eine von `scripts/build-live2d-vendor.mjs` erzeugte Einzeldatei-IIFE, eingehängt an `window.__wvcLive2DVendor`.
- `src/live2d-vendor-entry.js`: der Bundle-Einstiegspunkt des Vendors.
- `scripts/build-live2d-vendor.mjs`: reproduzierbares Build-Skript (nur zur Entwicklungs-/Build-Zeit verwendet).

## 1. In `vendor/live2d-vendor.js` gebündelte Drittanbieterkomponenten

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Komponente | Version | Lizenz | Urheberrechtshinweis | Rolle |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | WebGL/WebGPU-Rendering-Engine (devDependency, gebündelt und als `vendor.PIXI` bereitgestellt) |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Live2D Cubism 3/4/5-Laufzeitumgebung, Einstieg `untitled-pixi-live2d-engine/cubism` (devDependency; alle benannten Exporte sind auf der obersten Ebene des Vendors entfaltet) |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | peerDependency / dependency der Engine; Aktions-Soundeffekte, `speak()`, Lippensynchronisation. Gebündelt und als `vendor.pixiSound` und `vendor.sound` bereitgestellt |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov (siehe das Feld `author` in der package.json des Pakets) | transitive Abhängigkeit von pixi.js |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors；Copyright 2012 - 2017 @jindw and other contributors | transitive Abhängigkeit von pixi.js |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | transitive Abhängigkeit von pixi.js |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | transitive Abhängigkeit von pixi.js |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | transitive Abhängigkeit von pixi.js |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | transitive Abhängigkeit von pixi.js |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | transitive Abhängigkeit von pixi.js; sein Lizenzhinweis bleibt am Ende der Datei `vendor/live2d-vendor.js` erhalten |

Hinweise:

- Die Versionen sind in den `devDependencies` der `package.json` exakt festgeschrieben, transitive Abhängigkeiten sind durch `pnpm-lock.yaml` gesperrt; das Build-Skript prüft, dass die installierten Versionen von `pixi.js`, `@pixi/sound` und `untitled-pixi-live2d-engine` mit den gesperrten Versionen übereinstimmen.
- `@pixi/sound` ist ein erforderliches Begleitpaket, das von `untitled-pixi-live2d-engine` sowohl in `peerDependencies` als auch in `dependencies` deklariert wird, und muss mitinstalliert werden; nach dem Bündeln ist es offline nutzbar.
- Die folgenden Abhängigkeiten werden aufgelöst, gelangen aber **nicht** in das endgültige Bundle (von esbuild tree-shaken oder nur für Typen verwendet): `gifuct-js`, `js-binary-schema-parser`, `@types/earcut`, `@webgpu/types`.
- `@resvg/resvg-js@^2.6.2` (MPL-2.0) und `sharp@0.35.6` (Apache-2.0, für hostseitiges Textur-Downsampling) in den `dependencies` des Plugins sind Node-Host-Abhängigkeiten; sie gelangen nicht in den Browser-Vendor und fallen nicht unter die MIT-/ISC-/BSD-Texte in Abschnitt 6 dieses Dokuments; Lizenz- und Urheberrechtsinformationen findest du in der `LICENSE` der jeweiligen Pakete.

## 2. Nur zur Build-Zeit verwendet (nicht in der Vendor-Laufzeitumgebung enthalten)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Komponente | Version | Lizenz | Urheberrechtshinweis | Hinweise |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | Nur als devDependency verwendet, um den Einstiegspunkt in eine Einzeldatei-IIFE zu bündeln und zu minifizieren; gelangt nicht in `vendor/live2d-vendor.js`, die Plugin-Laufzeit benötigt esbuild nicht. Auch seine Plattform-Binärpakete (z. B. `@esbuild/win32-x64@0.28.2`) werden nur zur Build-Zeit verwendet |

## 3. Live2D Cubism Core (nicht mit dem Plugin verteilt)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Nicht gebündelt, nicht in diesem Repository gespeichert**: `vendor/live2d-vendor.js` enthält keinen Code von Live2D Cubism Core, und im Repository gibt es keine `live2dcubismcore.min.js`.
- **Ladereihenfolge**: Der Browser muss zuerst das offizielle Live2D Cubism Core laden, sodass `window.Live2DCubismCore` existiert, und danach diesen Vendor; andernfalls wirft die Engine bei der Modulauswertung `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.`.
- **Offizielles CDN (nur lesende Prüfung, wird beim Build nicht automatisch heruntergeladen)**: `https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - Prüfergebnis am 2026-12-28: HTTP 200, `Content-Length: 207155` Bytes, SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`.
  - Der Lizenzhinweis am Kopf der Datei lautet: `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.` und besagt, dass die Datei „Redistributable Code“ im Sinne der Live2D Proprietary Software License Agreement ist; die Adresse der Vereinbarung: <https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>.
- Live2D Cubism Core unterliegt der eigenen Lizenzvereinbarung der Live2D Inc. und fällt **nicht** unter die MIT-Lizenz dieses Plugins. Nutzer sollten Core selbst über offizielle Live2D-Kanäle beziehen und die geltenden Bedingungen selbst prüfen und einhalten; dieses Plugin ruft lediglich das auf der Seite bereits geladene `window.Live2DCubismCore` auf.
- Die CDN-Inhalte können sich ändern; der obige Hash steht nur für die Datei zum Zeitpunkt der Prüfung. Dieses Repository speichert diese Datei nicht und lädt sie auch nicht während des Builds herunter.

## 4. Live2D-Modell „大肥鱼“ (mit Genehmigung der Autorin dem Repository beigefügt)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Modellposition**: `assets/live2d/dafeiyu/`, dem Repository und dem Plugin-Paket beigefügt; es werden nur die für den Plugin-Betrieb benötigten Dateien behalten (`.model3.json`, `.moc3`, Physik- und Anzeigekonfiguration, 5 Texturen, Ausdrücke, Bewegungen und statische Vorschaubilder).
- **Lizenzaktualisierung**: Die Nutzungshinweise der Modellautorin verbieten die eigenmächtige Weitergabe der vollständigen Modelldateien. Am 2026-12-29 bestätigte die Modellautorin **神宫凉子** per Bilibili-Direktnachricht, dass das Modell im Open-Source-Repository `whale-voice-call` beigefügt werden darf; die Autorin erklärte außerdem, dass das 大肥鱼-Modell im **Bilibili-Workshop-Schaufenster (B 站工房橱窗)** angeboten wird und nicht über **Bilibili-Mitgliedskauf (B 站会员购)**. Die frühere Aussage „Das Modell wird nicht mit dem Plugin verteilt“ wird mit dieser Runde durch diesen Abschnitt aktualisiert.
- **Modell-Namensnennung**: Modellname DeepSeek-chan (大肥鱼); **Originalzeichnung und Zerlegung: 神宫凉子; Live2D-Modellierung: 霓虹猫_NeonNeko; Modellquelle: kostenloses Verteilmodell von 神宫凉子**.
- Die Rechte am Modell sowie an Originalzeichnung und Modellierung verbleiben beim ursprünglichen Autor/Rechteinhaber und ändern sich nicht durch die Beifügung zu diesem Repository. Weiterverkauf, Sich-Ausgeben als Originalautorin oder falsche Quellenangabe sind untersagt; für kommerzielle Werbung, Unternehmenspromotion oder die Verwendung als Teil eines kostenpflichtigen Produkts sollte vorab Kontakt mit der Autorin aufgenommen werden.
- Live2D Cubism Core wird weiterhin nicht mit dem Repository verteilt; zur Laufzeit bezieht das Plugin es nur von offiziellen Live2D-Seiten und speichert es am Ort des letzten Downloads; siehe Abschnitt 3.

## 5. Build- und Prüfverfahren

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- Aktuelles Artefakt: `vendor/live2d-vendor.js`, 1,167,259 Bytes; nach gzip -9 325,010 Bytes; SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`.
- Das Artefakt ist eine Einzeldatei-IIFE (minify, target es2020, platform browser); der Einstiegspunkt stellt alle benannten Exporte von `untitled-pixi-live2d-engine/cubism` wie `PIXI`, `Live2DModel`, `Live2DPlugin`, `configureCubismSDK`, `cubismReady`, `startUpCubism`, `reconfigureCubismSDK`, `CubismFramework`, `Live2DCubismFramework` sowie `pixiSound`, `sound` und `vendor` bereit.
- Verwendete Ladereihenfolge auf der Seite:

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

## 6. Vollständige Lizenztexte

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

Gilt für: pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Urheberrechtsinhaber: Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody und andere Mitwirkende, @jindw und andere Mitwirkende (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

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

## 7. Quellen der De-AI-Flavor-Skills (MIT)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` destilliert die folgenden zwei Skill-Pakete zu Stilvorgaben, die für alltägliche Chats und kurze Telefonantworten geeignet sind, und wirkt über den Systemprompt:

- **Humanizer-zh**, überarbeitet am 2026-09-23, Copyright (c) 2026 歸藏, MIT License.
- **Humanizer 5.0.2**, Copyright (c) 2025 Siqi Chen, MIT License.

Die beiden vollständigen Originaltexte und die jeweiligen Lizenzkopien sind im Repository unter `docs/humanizer/` gespeichert; beide verwenden die in Abschnitt 6 oben aufgeführten Bedingungen der MIT License. Zur Laufzeit werden die vollständigen Originaltexte nicht gesendet, sondern nur die in `src/voice-style.js` gekürzten Regeln verwendet.

- **Der obige Inhalt wurde von DeepSeek-V4.1-Flash-1214 geschrieben**
