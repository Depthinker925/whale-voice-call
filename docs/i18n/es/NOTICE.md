[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — Componentes de terceros, licencias y aviso sobre los activos de Live2D
> El `NOTICE.md` de la raíz del repositorio y la copia distribuida con el paquete del plugin en `vendor/NOTICE.md` tienen el mismo contenido; el primero es para quien consulta el repositorio y la segunda entra en el paquete del plugin junto con el directorio `vendor`.

*Esta es una traducción al español que se ofrece solo como referencia; en caso de discrepancia prevalecen el texto legal original y las licencias.*

## 0. Licencia de este proyecto (Apache-2.0)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- El código fuente del plugin creado por Depthinker en este repositorio (`index.js`, `src/`, `tests/`, `scripts/`, `docs/`, etc.) se publica bajo la **Apache License 2.0**, cuyo texto completo está en `LICENSE` en la raíz del repositorio. Copyright 2026 Depthinker.
- **Activos no incluidos en el alcance de la licencia Apache-2.0**:
  - El modelo Live2D «大肥鱼» (Dafeiyu) dentro de `assets/live2d/dafeiyu/` (arte original y separación: 神宫凉子; modelado Live2D: 霓虹猫_NeonNeko) sigue siendo propiedad de su autor o titular de derechos y está sujeto a los requisitos de licencia y atribución del autor; consulta la sección 4.
  - Los runtimes de terceros empaquetados en `vendor/` y sus dependencias transitivas se rigen por sus respectivas licencias; consulta las secciones 1, 2 y 6.
  - Los textos originales de Humanizer-zh y Humanizer 5.0.2 en `docs/humanizer/` se rigen por sus respectivas licencias MIT; consulta la sección 7.
  - Los estilos externos a los que hacen referencia archivos como `src/card-styles.js` son solo referencia visual; el código y el diseño de las tarjetas están implementados por este proyecto, y los nombres de terceros relacionados se usan solo a modo de explicación.
- Este proyecto no incluye Live2D Cubism Core; consulta la sección 3.

Las siguientes partes de este archivo describen los componentes de terceros, las licencias y los activos de Live2D:
Este archivo se aplica al runtime vendor de Live2D del lado del navegador del paquete del plugin `whale-voice-call`:

- `vendor/live2d-vendor.js`: un IIFE de un solo archivo generado por `scripts/build-live2d-vendor.mjs`, montado en `window.__wvcLive2DVendor`.
- `src/live2d-vendor-entry.js`: el punto de entrada del empaquetado del vendor.
- `scripts/build-live2d-vendor.mjs`: script de compilación reproducible (solo se usa en desarrollo y compilación).

## 1. Componentes de terceros empaquetados en `vendor/live2d-vendor.js`

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Componente | Versión | Licencia | Aviso de copyright | Función |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | Motor de renderizado WebGL/WebGPU (devDependency, empaquetado y expuesto como `vendor.PIXI`) |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Runtime de Live2D Cubism 3/4/5, entrada `untitled-pixi-live2d-engine/cubism` (devDependency; todas sus exportaciones con nombre se aplanan en el nivel superior del vendor) |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | peerDependency / dependency del motor; efectos de sonido de movimientos, `speak()`, sincronización labial. Empaquetado y expuesto como `vendor.pixiSound` y `vendor.sound` |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov (consulta el campo author del package.json del paquete) | dependencia transitiva de pixi.js |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors；Copyright 2012 - 2017 @jindw and other contributors | dependencia transitiva de pixi.js |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | dependencia transitiva de pixi.js |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | dependencia transitiva de pixi.js |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | dependencia transitiva de pixi.js |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | dependencia transitiva de pixi.js |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | dependencia transitiva de pixi.js; su aviso de licencia se conserva al final del archivo `vendor/live2d-vendor.js` |

Notas:

- Las versiones están fijadas exactamente en `devDependencies` de `package.json`, y las dependencias transitivas quedan bloqueadas por `pnpm-lock.yaml`; el script de compilación verifica que las versiones instaladas de `pixi.js`, `@pixi/sound` y `untitled-pixi-live2d-engine` coincidan con las versiones bloqueadas.
- `@pixi/sound` es un paquete obligatorio que `untitled-pixi-live2d-engine` declara tanto en `peerDependencies` como en `dependencies`, por lo que debe instalarse junto con él; una vez empaquetado funciona sin conexión.
- Las siguientes dependencias se resuelven pero **no** entran en el bundle final (esbuild las elimina por tree-shaking o solo se usan para tipos): `gifuct-js`, `js-binary-schema-parser`, `@types/earcut`, `@webgpu/types`.
- `@resvg/resvg-js@^2.6.2` (MPL-2.0) y `sharp@0.35.6` (Apache-2.0, usado para reducir la resolución de texturas en el host) en `dependencies` del plugin son dependencias del host de Node; no entran en el vendor del navegador ni están cubiertas por los textos MIT/ISC/BSD de la sección 6 de este archivo; consulta el LICENSE de cada paquete para su licencia e información de copyright.

## 2. Solo en tiempo de compilación (no entran en el runtime del vendor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Componente | Versión | Licencia | Aviso de copyright | Notas |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | Se usa solo como devDependency para empaquetar y minificar la entrada en un IIFE de un solo archivo; no entra en `vendor/live2d-vendor.js` y el runtime del plugin no necesita esbuild. Sus paquetes binarios por plataforma (como `@esbuild/win32-x64@0.28.2`) también se usan solo en tiempo de compilación |

## 3. Live2D Cubism Core (no se distribuye con el plugin)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **No empaquetado ni almacenado en este repositorio**: `vendor/live2d-vendor.js` no contiene el código de Live2D Cubism Core, y en el repositorio no existe `live2dcubismcore.min.js`.
- **Orden de carga**: el navegador debe cargar primero el Live2D Cubism Core oficial para que exista `window.Live2DCubismCore`, y después cargar este vendor; de lo contrario, el motor lanza `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.` durante la evaluación del módulo.
- **CDN oficial (sonda de solo lectura, no se descarga automáticamente durante la compilación)**: `https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - Resultado de la sonda del 2026-12-28: HTTP 200, `Content-Length: 207155` bytes, SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`.
  - El aviso de licencia al inicio del archivo dice: `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.`, y señala que el archivo es "Redistributable Code" autorizado conforme al Live2D Proprietary Software License Agreement (acuerdo de licencia de software propietario de Live2D), disponible en: <https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>.
- Live2D Cubism Core está sujeto al propio acuerdo de licencia de Live2D Inc. y **no** queda cubierto por la licencia MIT de este plugin. Quien lo use debe obtener Core por los canales oficiales de Live2D y confirmar y cumplir sus términos aplicables; este plugin solo invoca el `window.Live2DCubismCore` que ya está cargado en la página.
- El contenido del CDN puede actualizarse; el hash anterior solo representa el archivo en el momento de la sonda. Este repositorio no guarda ese archivo ni lo descarga durante la compilación.

## 4. Modelo Live2D «大肥鱼» (Dafeiyu) (incluido con el repositorio con permiso del autor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Ubicación del modelo**: `assets/live2d/dafeiyu/`, incluido en este repositorio y en el paquete del plugin; solo se conservan los archivos necesarios para ejecutar el plugin (`.model3.json`, `.moc3`, configuración de física y visualización, 5 texturas, expresiones, movimientos e imagen de vista previa estática).
- **Actualización de la licencia**: las condiciones de uso de la autora del modelo prohíben redistribuir sin permiso los archivos completos del modelo. El 2026-12-29, la autora del modelo **神宫凉子** confirmó por mensaje privado de Bilibili que se permite incluir el modelo en el repositorio de código abierto `whale-voice-call`; la autora también aclaró que el modelo Dafeiyu está publicado en la **vitrina de la tienda de Bilibili (B站工房橱窗)**, no en Bilibili Member Purchase (B站会员购). La explicación anterior de que "el modelo no se distribuye con el plugin" se actualiza a partir de esta revisión con la presente sección.
- **Atribución del modelo**: nombre del modelo DeepSeek-chan (大肥鱼); **arte original y separación: 神宫凉子; modelado Live2D: 霓虹猫_NeonNeko; origen del modelo: modelo de distribución gratuita de 神宫凉子**.
- Los derechos del modelo y de su arte original y modelado siguen perteneciendo a su autora o titular de derechos y no cambian por incluirse en este repositorio. Queda prohibida la reventa, suplantar a la autora original o atribuir falsamente la procedencia; usos como aval comercial, publicidad corporativa o formar parte de un producto de pago siguen requiriendo contactar previamente con la autora para confirmarlo.
- Live2D Cubism Core sigue sin distribuirse con el repositorio; en tiempo de ejecución el plugin solo lo obtiene de los sitios oficiales de Live2D y lo guarda en caché en la última ubicación de descarga; consulta la sección 3.

## 5. Compilación y verificación

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# 安装依赖（devDependencies 已在 package.json 中精确锁定）
pnpm install
# 重新生成 vendor/live2d-vendor.js（会校验锁定版本、导出符号并在 Node vm 中冒烟加载）
node scripts/build-live2d-vendor.mjs
```

- Artefacto actual: `vendor/live2d-vendor.js`, 1,167,259 bytes; 325,010 bytes tras gzip -9; SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`.
- El artefacto es un IIFE de un solo archivo (minify, target es2020, platform browser); la entrada expone todas las exportaciones con nombre de `untitled-pixi-live2d-engine/cubism`, como `PIXI`, `Live2DModel`, `Live2DPlugin`, `configureCubismSDK`, `cubismReady`, `startUpCubism`, `reconfigureCubismSDK`, `CubismFramework` y `Live2DCubismFramework`, además de `pixiSound`, `sound` y `vendor`.
- Orden de carga de la página utilizado:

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

## 6. Textos completos de las licencias

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

Se aplica a: pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Titulares de derechos de autor: Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody and other contributors, @jindw and other contributors (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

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

## 7. Fuentes de las skills para quitar el sabor a IA (MIT)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` destila los dos paquetes de skills siguientes en restricciones de estilo adecuadas para el chat diario y las respuestas breves por teléfono, que se aplican con el prompt del sistema:

- **Humanizer-zh**, revisado el 2026-09-23, Copyright (c) 2026 歸藏, MIT License.
- **Humanizer 5.0.2**, Copyright (c) 2025 Siqi Chen, MIT License.

Los dos textos originales completos y sus copias de licencia se guardan en `docs/humanizer/` del repositorio; ambos usan los términos del MIT License indicados en la sección 6 anterior. En tiempo de ejecución no se envían los textos completos originales, solo se usan las reglas resumidas de `src/voice-style.js`.

- **El contenido anterior fue redactado por DeepSeek-V4.1-Flash-1214**
