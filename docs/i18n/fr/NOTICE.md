[简体中文](../../../NOTICE.md) | [English](../en/NOTICE.md) | [日本語](../ja/NOTICE.md) | [Español](../es/NOTICE.md) | [Français](../fr/NOTICE.md) | [Deutsch](../de/NOTICE.md) | [Русский](../ru/NOTICE.md) | [Português (Brasil)](../pt/NOTICE.md)

# NOTICE — Composants tiers, licences et actifs Live2D
> La présente traduction française est fournie uniquement à titre indicatif ; le texte juridique original (NOTICE.md) et les licences applicables font foi.
>
> Le fichier `NOTICE.md` à la racine et sa copie `vendor/NOTICE.md` distribuée avec le paquet du plugin ont un contenu identique ; le premier est destiné aux lecteurs du dépôt, la seconde entre dans le paquet du plugin avec le répertoire `vendor`.

## 0. Licence de ce projet (Apache-2.0)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- Le code source du plugin créé par Depthinker dans ce dépôt (`index.js`, `src/`, `tests/`, `scripts/`, `docs/`, etc.) est sous **Apache License 2.0**, dont le texte intégral se trouve dans `LICENSE` à la racine. Copyright 2026 Depthinker.
- **Actifs non couverts par la licence Apache-2.0** :
  - Le modèle Live2D de Dafeiyu dans `assets/live2d/dafeiyu/` (illustration et découpage : 神宫凉子 ; modélisation Live2D : 霓虹猫_NeonNeko) reste la propriété des auteurs/titulaires de droits d'origine et relève des exigences de licence et d'attribution des auteurs ; voir la section 4.
  - Les runtimes tiers empaquetés dans `vendor/` et leurs dépendances transitives relèvent de leurs propres licences ; voir les sections 1, 2 et 6.
  - Les textes originaux de Humanizer-zh et Humanizer 5.0.2 dans `docs/humanizer/` relèvent de leurs licences MIT respectives ; voir la section 7.
  - Les styles externes référencés par des fichiers tels que `src/card-styles.js` ne servent que de référence visuelle ; le code et la mise en page des cartes sont implémentés par ce projet ; les noms de tiers concernés ne sont mentionnés qu'à titre explicatif.
- Ce projet n'inclut pas Live2D Cubism Core ; voir la section 3.

Les parties suivantes de ce document décrivent les composants tiers, les licences et les actifs Live2D :
Le présent document s'applique au runtime vendor Live2D côté navigateur contenu dans le paquet du plugin `whale-voice-call` :

- `vendor/live2d-vendor.js` : IIFE dans un seul fichier généré par `scripts/build-live2d-vendor.mjs`, monté sur `window.__wvcLive2DVendor`.
- `src/live2d-vendor-entry.js` : point d'entrée de l'empaquetage du vendor.
- `scripts/build-live2d-vendor.mjs` : script de build reproductible (utilisé uniquement au développement/build).

## 1. Composants tiers empaquetés dans `vendor/live2d-vendor.js`

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Composant | Version | Licence | Mention de copyright | Rôle |
| --- | --- | --- | --- | --- |
| [pixi.js](https://github.com/pixijs/pixi.js) | 8.19.0 | MIT | Copyright (c) 2013-2023 Mathew Groves, Chad Engler | Moteur de rendu WebGL/WebGPU (devDependency, empaqueté et exposé sous `vendor.PIXI`) |
| [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine) | 1.5.3 | MIT | Copyright (c) 2026 GuangChen2333 | Runtime Live2D Cubism 3/4/5, point d'entrée `untitled-pixi-live2d-engine/cubism` (devDependency ; ses exports nommés sont tous déployés au niveau supérieur du vendor) |
| [@pixi/sound](https://github.com/pixijs/sound) | 6.2.0 | MIT | Copyright (c) 2017 Matt Karl, LLC | peerDependency / dependency du moteur ; effets sonores des mouvements, `speak()`, synchronisation labiale. Empaqueté et exposé sous `vendor.pixiSound` et `vendor.sound` |
| [@pixi/colord](https://github.com/omgovich/colord) | 2.9.6 | MIT | Vlad Shilov (voir le champ author du package.json du paquet) | Dépendance transitive de pixi.js |
| [@xmldom/xmldom](https://github.com/xmldom/xmldom) | 0.8.15 | MIT | Copyright 2019 - present Christopher J. Brody and other contributors; Copyright 2012 - 2017 @jindw and other contributors | Dépendance transitive de pixi.js |
| [earcut](https://github.com/mapbox/earcut) | 3.3.0 | ISC | Copyright (c) 2026, Mapbox | Dépendance transitive de pixi.js |
| [eventemitter3](https://github.com/primus/eventemitter3) | 5.0.4 | MIT | Copyright (c) 2014 Arnout Kazemier | Dépendance transitive de pixi.js |
| [ismobilejs](https://github.com/kaimallea/isMobile) | 1.1.1 | MIT | Copyright (c) 2019 Kai Mallea | Dépendance transitive de pixi.js |
| [parse-svg-path](https://github.com/jkroso/parse-svg-path) | 0.2.0 | MIT | Copyright (c) 2013 Jake Rosoman | Dépendance transitive de pixi.js |
| [tiny-lru](https://github.com/avoidwork/tiny-lru) | 11.4.7 | BSD-3-Clause | Copyright (c) 2026, Jason Mulligan | Dépendance transitive de pixi.js ; son commentaire de licence est conservé à la fin du fichier `vendor/live2d-vendor.js` |

Remarques :

- Les versions sont verrouillées précisément dans les `devDependencies` de `package.json`, et les dépendances transitives sont verrouillées par `pnpm-lock.yaml` ; le script de build vérifie que les versions installées de `pixi.js`, `@pixi/sound` et `untitled-pixi-live2d-engine` correspondent aux versions verrouillées.
- `@pixi/sound` est le paquet compagnon obligatoire déclaré par `untitled-pixi-live2d-engine` à la fois dans `peerDependencies` et dans `dependencies` ; il doit être installé avec lui ; une fois empaqueté, il fonctionne hors ligne.
- Les dépendances suivantes sont résolues mais **n'entrent pas** dans le bundle final (éliminées par tree-shake d'esbuild ou utilisées uniquement pour les types) : `gifuct-js`, `js-binary-schema-parser`, `@types/earcut`, `@webgpu/types`.
- `@resvg/resvg-js@^2.6.2` (MPL-2.0) et `sharp@0.35.6` (Apache-2.0, utilisé côté hôte pour le sous-échantillonnage des textures) dans les `dependencies` du plugin sont des dépendances Node côté hôte ; ils n'entrent pas dans le vendor du navigateur et ne sont pas couverts par les textes MIT/ISC/BSD de la section 6 du présent document ; leurs licences et informations de copyright figurent dans le fichier LICENSE de chaque paquet.

## 2. Utilisés uniquement au build (absents du runtime vendor)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

| Composant | Version | Licence | Mention de copyright | Description |
| --- | --- | --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace | Utilisé uniquement comme devDependency pour empaqueter et minifier le point d'entrée en un IIFE dans un seul fichier ; n'entre pas dans `vendor/live2d-vendor.js`, le runtime du plugin n'a pas besoin d'esbuild. Ses paquets binaires par plateforme (par ex. `@esbuild/win32-x64@0.28.2`) ne servent aussi qu'au moment du build |

## 3. Live2D Cubism Core (non distribué avec le plugin)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Non empaqueté, non stocké dans ce dépôt** : `vendor/live2d-vendor.js` ne contient pas le code de Live2D Cubism Core, et le dépôt ne contient pas non plus `live2dcubismcore.min.js`.
- **Ordre de chargement** : le navigateur doit d'abord charger le Live2D Cubism Core officiel pour que `window.Live2DCubismCore` existe, puis charger ce vendor ; sinon, le moteur lève l'erreur `Could not find Cubism runtime. This plugin requires live2dcubismcore.js to be loaded.` lors de l'évaluation du module.
- **CDN officiel (détection en lecture seule, aucun téléchargement automatique au build)** : `https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js`
  - Résultat de la détection du 2026-12-28 : HTTP 200, `Content-Length: 207155` octets, SHA-256 `25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f`.
  - La mention de licence en tête de ce fichier est : `Live2D Cubism Core — (C) 2019 Live2D Inc. All rights reserved.`, et elle précise que ce fichier est du « Redistributable Code » autorisé en vertu du contrat de licence logicielle propriétaire Live2D (Live2D Proprietary Software License Agreement), disponible à l'adresse : <https://www.live2d.com/eula/live2d-proprietary-software-license-agreement_en.html>.
- Live2D Cubism Core est soumis au contrat de licence propre à Live2D Inc. et **ne relève pas** de la licence MIT de ce plugin. Les utilisateurs doivent obtenir eux-mêmes le Core par les canaux officiels Live2D, puis vérifier et respecter les conditions applicables ; ce plugin ne fait qu'appeler `window.Live2DCubismCore` déjà chargé dans la page.
- Le contenu du CDN peut être mis à jour ; le hash ci-dessus ne représente que le fichier au moment de la détection ; ce dépôt ne conserve pas ce fichier et ne le télécharge pas au moment du build.

## 4. Modèle Live2D « Dafeiyu » (joint au dépôt avec l'autorisation de l'auteur)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

- **Emplacement du modèle** : `assets/live2d/dafeiyu/`, joint à ce dépôt et au paquet de ce plugin ; seuls les fichiers nécessaires au fonctionnement du plugin sont conservés (`.model3.json`, `.moc3`, configuration de physique et d'affichage, 5 textures, expressions, mouvements et image d'aperçu statique).
- **Mise à jour de la licence** : les conditions d'utilisation de l'auteur d'origine du modèle interdisent la redistribution non autorisée de l'ensemble des fichiers du modèle. Le 2026-12-29, l'auteur du modèle, **神宫凉子**, a confirmé par message privé sur Bilibili l'autorisation de joindre ce modèle au dépôt open source `whale-voice-call` ; l'auteur a également précisé que le modèle Dafeiyu est en vente dans la **vitrine de l'atelier Bilibili (B 站工房橱窗)**, et non sur Bilibili Mall (会员购). L'ancienne mention « le modèle n'est pas distribué avec le plugin » est remplacée par la présente section à compter de cette révision.
- **Attribution du modèle** : nom du modèle DeepSeek-chan (Dafeiyu) ; **illustration et découpage : 神宫凉子 ; modélisation Live2D : 霓虹猫_NeonNeko ; source du modèle : modèle distribué gratuitement par 神宫凉子**.
- Les droits sur le modèle, son illustration, sa modélisation, etc. restent ceux des auteurs/titulaires d'origine et ne sont pas modifiés par sa présence dans ce dépôt. Toute revente, usurpation de l'identité des auteurs ou indication mensongère de la source est interdite ; les usages commerciaux tels que la représentation commerciale, la promotion d'entreprise ou l'inclusion dans un produit payant doivent toujours être confirmés au préalable auprès des auteurs.
- Live2D Cubism Core n'est toujours pas distribué avec le dépôt ; le runtime du plugin ne l'obtient que depuis le site officiel Live2D et le met en cache à l'emplacement du dernier téléchargement ; voir la section 3.

## 5. Méthode de build et de vérification

> 以下内容由DeepSeek-V4.1-Flash-1214代写

```bash
# Installer les dépendances (les devDependencies sont verrouillées précisément dans package.json)
pnpm install
# Régénérer vendor/live2d-vendor.js (vérifie les versions verrouillées, les symboles exportés et effectue un chargement de fumée dans la vm Node)
node scripts/build-live2d-vendor.mjs
```

- Produit actuel : `vendor/live2d-vendor.js`, 1 167 259 octets ; 325 010 octets après gzip -9 ; SHA-256 `4e4d0d663bf25e839abbb55c33f452acac5c6f73755890224c14b07282739c06`.
- Le produit est un IIFE dans un seul fichier (minify, target es2020, platform browser) ; le point d'entrée expose tous les exports nommés de `untitled-pixi-live2d-engine/cubism`, dont `PIXI`, `Live2DModel`, `Live2DPlugin`, `configureCubismSDK`, `cubismReady`, `startUpCubism`, `reconfigureCubismSDK`, `CubismFramework`, `Live2DCubismFramework`, plus `pixiSound`, `sound` et `vendor`.
- Ordre de chargement utilisé dans la page :

```html
<!-- 1. Charger d'abord Live2D Cubism Core (exemple : fichier local obtenu vous-même auprès de l'officiel ou CDN officiel) -->
<script src="live2dcubismcore.min.js"></script>
<!-- 2. Charger ensuite ce vendor -->
<script src="vendor/live2d-vendor.js"></script>
<script>
  const vendor = window.__wvcLive2DVendor;
  vendor.PIXI.extensions.add(vendor.Live2DPlugin); // Enregistrer le pipeline de rendu Live2D avant de créer le renderer Pixi
  vendor.configureCubismSDK({ memorySizeMB: 32 });   // Optionnel : définir la mémoire de travail Cubism avant le premier chargement du modèle
</script>
```

## 6. Texte intégral des licences

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### MIT License

S'applique à : pixi.js, untitled-pixi-live2d-engine, @pixi/sound, @pixi/colord, @xmldom/xmldom, eventemitter3, ismobilejs, parse-svg-path, esbuild.

Titulaires des droits : Mathew Groves, Chad Engler (pixi.js, 2013-2023); GuangChen2333 (untitled-pixi-live2d-engine, 2026); Matt Karl, LLC (@pixi/sound, 2017); Vlad Shilov (@pixi/colord, 2.9.6); Christopher J. Brody and other contributors, @jindw and other contributors (@xmldom/xmldom); Arnout Kazemier (eventemitter3, 2014); Kai Mallea (ismobilejs, 2019); Jake Rosoman (parse-svg-path, 2013); Evan Wallace (esbuild, 2020).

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

## 7. Source des compétences anti-« ton IA » (MIT)

> 以下内容由DeepSeek-V4.1-Flash-1214代写

`src/voice-style.js` synthétise les deux paquets de compétences suivants en contraintes de style adaptées à la conversation quotidienne et aux réponses courtes au téléphone, appliquées avec l'invite système :

- **Humanizer-zh**, révisé le 2026-09-23, Copyright (c) 2026 歸藏, MIT License.
- **Humanizer 5.0.2**, Copyright (c) 2025 Siqi Chen, MIT License.

Les deux textes originaux complets et leurs copies de licence respectives sont conservés dans `docs/humanizer/` du dépôt ; les deux relèvent des termes de la MIT License énumérés à la section 6 ci-dessus. Le runtime n'envoie pas les textes originaux complets et n'utilise que les règles condensées de `src/voice-style.js`.

- **Texte ci-dessus rédigé par DeepSeek-V4.1-Flash-1214**
