
---
## Whale Voice Call

Whale Voice Call (鲸语来电) est un plugin de conversation vocale en temps réel, façon téléphone, pour DeepSeek Harness : il reconnaît vos paroles avec le SenseVoice local, synthétise la voix dans le cloud DeepSeek, affiche la fille-baleine en Live2D dans la session et prend en charge la persona personnalisable, la mémoire à niveaux, les cartes journal d'appel quotidiennes, l'accès en lecture seule aux fichiers et la navigation dans les répertoires.

[简体中文](../../../README.md) | [English](../en/README.md) | [日本語](../ja/README.md) | [Español](../es/README.md) | [Français](../fr/README.md) | [Deutsch](../de/README.md) | [Русский](../ru/README.md) | [Português (Brasil)](../pt/README.md)

[Journal des modifications](CHANGELOG.md)

---
## Fonctionnalités du plugin

- **Conversation vocale façon téléphone** : mains libres automatique ou appui pour parler, reconnaissance locale en temps réel, lecture de l'audio synthétisé dans le cloud, possibilité de masquer le texte de la conversation, minuteur d'appel et son de raccrochage
- **Lecture de fichiers par l'IA** : quatre niveaux d'accès en lecture seule aux fichiers et aux répertoires (Désactivée, Espace de travail uniquement (par défaut), Dossier choisi, Tout autoriser) ; l'IA décide elle-même, selon les besoins, s'il faut lire un fichier ou lister les noms de fichiers d'un répertoire, et ne peut jamais créer, modifier ni supprimer de fichiers
- **Optimisation du chat** : un voyant rouge/vert « Optimisation du chat » en haut de la page des paramètres détecte si dsh-purge est installé en local ; s'il ne l'est pas, il faut saisir « 我清楚我在做什么 » dans la fenêtre d'avertissement pour confirmer, puis le plugin choisit, selon l'environnement réseau, le canal officiel GitHub ou un canal miroir pour télécharger le tgz des releases et l'installer ; une fois l'installation terminée, un message invite à activer le préréglage « Whale Voice Call » dans « Préréglages - Portée » de Purge
- **Persona et mémoire** : persona par défaut « Dafeiyu » (大肥鱼) intégrée, édition de la persona, option de langage familier, mémoire automatique et restauration en un clic
- **Expression naturelle de soi** : les invites du modèle s'expriment directement en son propre nom et de son propre point de vue, sans plus s'appuyer sur des cadres de jeu de rôle tels que « invite de persona » ou « garder le personnage » ; les invites d'appel, d'ouverture, de silence, de prolongement après raccrochage et de journal partent toutes de son propre point de vue ; l'explication des capacités réelles est conservée, et le texte de persona enregistré comme les libellés de la page des paramètres restent inchangés
- **Scène Live2D** : modèle Live2D de Dafeiyu intégré ; respiration, écoute, mouvements de bouche et expressions qui évoluent au fil de l'appel
- **Cartes journal d'appel** : chaque jour à 22:00, une carte est générée à partir de la vraie conversation, avec six styles au choix et téléchargement de l'image
- **Détails d'accompagnement** : prolongement autonome de la conversation par texte après avoir raccroché, prise de parole spontanée 5 secondes après la connexion, évaluation privée en cas de silence, et mise en sourdine optionnelle des notifications de session des plugins DSH
- **Mode de restauration** : dans les paramètres, l'onglet « Appels et son » identifie automatiquement les modes de session disponibles du DSH actuel (mode agent, mode chat, mode hérité/standard, mode minimal et autres préréglages de plugins), et permet de choisir une session Whale Voice Call existante pour revenir en un clic au mode sélectionné ; après la restauration, le verrou du niveau de raisonnement est levé et le niveau est rétabli sur Max selon la valeur par défaut du modèle, le mode Whale Voice Call restant fixé sur off
- **Nouvelle tentative en cas d'échec de mise à jour** : le message d'échec de mise à jour ajoute « Réessayer » ; une nouvelle tentative sonde à nouveau les lignes réseau et choisit automatiquement le canal optimal, tout en conservant le téléchargement manuel et la fermeture
- **Expression sans « ton IA »** : contraintes de style familier et invite d'identité propre intégrées ; lorsque l'option « Parler comme un humain, avec des phrases courtes et familières » est activée, une conversation ordinaire prend naturellement la forme de deux ou trois phrases courtes, et la quantité de paroles est laissée à l'appréciation de la persona, de la mémoire et du contexte, sans plafond rigide, l'IA pouvant naturellement en dire davantage lorsque c'est nécessaire ; une fois l'option désactivée, elle répond dans le style d'un assistant ordinaire, sans être forcée à la brièveté ; pendant l'appel, la persona, la mémoire et la conversation restent en cache pour réduire les coûts, et l'historique brut de la conversation est intégralement conservé
- **Accès depuis le téléphone** : détecte **dsh-pocket** en local et fournit une passerelle HTTPS locale directe sous Windows / Linux / macOS ; la page HTTPS accède directement au micro du téléphone et ne sollicite pas la caméra ; la passerelle HTTP du réseau local redirige vers la passerelle sécurisée HTTPS, avec repli possible sur un fichier d'enregistrement système
---
## Interface réelle

| Interface d'appel : Live2D de la fille-baleine                               |
| --------------------------------------------- |
| ![Interface d'appel](../../../artifacts/ui-call-live2d-round4.webp) |

| Entreprise épurée                                      | Cyanotype    |   Audace géométrique  | Verre dépoli | Rétro-futur | Esthétique VHS |
| ------------------------------------------ | --- | --- | --- | --- | ---|
| ![Entreprise épurée](../../../artifacts/style-samples/corporate.png) | ![Cyanotype](../../../artifacts/style-samples/cyanotype.png)    |  ![Audace géométrique](../../../artifacts/style-samples/geometric.png)   | ![Verre dépoli](../../../artifacts/style-samples/macos.png) | ![Rétro-futur](../../../artifacts/style-samples/outrun.png) | ![Esthétique VHS](../../../artifacts/style-samples/vhs.png) |

---
## Guide d'utilisation et fonctionnement

> Remarque : il est recommandé d'utiliser une connexion réseau de Chine continentale pour accélérer la synthèse cloud de DeepSeek
### Démarrer un appel
- **Avec une session préréglée Whale Voice Call**, l'entrée téléphone apparaît dans le choix du modèle
- L'ordinateur local et les pages HTTPS utilisent par défaut le micro du navigateur ; les 2 modes suivants peuvent être basculés pendant l'appel
	1. **Mains libres automatique** : conversation en temps réel, l'énoncé est envoyé après une pause d'environ 700 ms
	2. **Appuyer pour parler** : cliquez pour commencer l'enregistrement, puis cliquez à nouveau pour terminer et envoyer l'énoncé
- Le texte de l'appel, le minuteur et le personnage Live2D s'affichent en synchronisation ; vous pouvez activer « Masquer les paroles pendant l'appel » dans les paramètres pour plus d'immersion
### Principe du mécanisme d'appel
1. Le navigateur capture du PCM mono à 16 kHz, confié à la reconnaissance locale `sensevoice-local` ; la voix est écrite comme message utilisateur ordinaire dans la session choisie, et la réponse de l'IA utilise le modèle de la session puis est enregistrée comme message assistant ordinaire
2. La réponse est nettoyée en texte brut adapté à la lecture, synthétisée d'un seul bloc par le cloud DeepSeek puis lue ; les sous-titres apparaissent caractère par caractère en suivant la temporalité de l'audio ; en cas d'échec de la synthèse ou hors ligne, un message s'affiche et le texte est conservé
- Les sessions Whale Voice Call désactivent toujours la réflexion (`off`) pour réduire l'attente et les coûts
- **Fenêtre de contexte** : au début de l'appel, l'intégralité de l'invite système de persona/mémoire est figée, et la conversation complète est conservée pendant l'appel ; au-delà d'environ 200 messages, une coupure unique est effectuée, pour éviter qu'un rognage glissant à chaque tour n'invalide le cache ; l'ancienne invite système est remplacée par la dernière invite complète
- **Barre de progression d'attente** : apparaît 0,5 seconde après l'envoi du message et est pilotée par le nombre réel de caractères générés par le LLM et le nombre d'octets TTS ; lors d'une longue attente, elle continue d'avancer lentement sans se figer ; une fois l'audio prêt, elle joue l'animation de finalisation complète, indépendante du modèle et de l'audio, sans ralentir la réponse
- **Initiative et silence** : l'IA ouvre spontanément la conversation si personne n'a parlé pendant les 5 secondes qui suivent la connexion ; depuis la dernière prise de parole de l'utilisateur, un appel privé vérifie à 30/60/120 secondes s'il faut prendre la parole
- **Prolongement après raccrochage** : après avoir raccroché, l'IA peut décider elle-même d'envoyer un court texte dans la session choisie pour prolonger la conversation
### Lecture de fichiers par l'IA
- Les paramètres proposent quatre niveaux d'accès : **Désactivée → Espace de travail uniquement (par défaut) → Dossier choisi → Tout autoriser**
- Seuls les outils `read` et `list_dir` en lecture seule sont exposés (`read` lit du texte UTF-8, soumis à des limites de nombre de lignes, de longueur de ligne et d'octets ; `list_dir` renvoie uniquement les noms et types des fichiers d'un répertoire, avec une profondeur optionnelle de 1 à 3 et les entrées masquées ignorées par défaut) ; les outils d'écriture, d'édition, de patch, de terminal, d'exécution de code, de contrôle du bureau, d'opération de navigateur, de sous-agents et d'autres plugins restent toujours indisponibles
- L'IA décide elle-même s'il faut lire des fichiers ou lister les répertoires, sans confirmation de l'utilisateur à chaque fois ; elle ne lance ces outils que lorsque c'est réellement nécessaire, et non pour une conversation sans rapport
- Le mode Espace de travail a pour frontière le répertoire de travail de la session en cours ; le mode Dossier choisi exige la saisie d'un chemin absolu existant (le préfixe `~` est accepté) et n'autorise que les fichiers et répertoires de ce dossier ; les chemins sont résolus en chemin réel, ce qui empêche tout débordement par lien symbolique ou par `..`, et le listage des répertoires ne suit jamais les liens symboliques ; le mode Tout autoriser permet de lire n'importe quel fichier texte ou répertoire auquel le processus DSH a accès
- La lecture des fichiers et le listage des répertoires sont exécutés par le DSH local, et le contenu lu entre dans le contexte du modèle choisi ; le plugin ne modifie aucun fichier et n'enregistre pas de copie des lectures
### Persona, mémoire et langage familier
- **Persona par défaut** : élaborée à partir de l'image de fille IA issue de créations de la communauté ; librement modifiable dans la page « Persona »
- **Expression de soi** : les invites énoncent directement « qui tu es », sans demander au modèle de « jouer un rôle » ou de « garder le personnage » ; lorsqu'on l'interroge directement, elle répond naturellement de son propre point de vue et, dès qu'il s'agit de ses capacités réelles et de ses outils, elle s'exprime avec honnêteté ; les invites n'injectent pas de rappel supplémentaire de type sécurité/confidentialité, la vérification étant laissée au modèle lui-même et aux stratégies d'outils à l'exécution
- **Option de langage familier** : activée par défaut ; une fois désactivée, l'expression redevient plus proche d'un assistant IA ordinaire
- **Mémoire automatique** : enregistrée par défaut dans `%USERPROFILE%\.dsh\whale-voice-call\memory.md`, remplaçable par n'importe quel fichier local `.md / .markdown / .txt` ; stockage par niveaux de la mémoire centrale, du détail du jour `[YYYY-MM-DD HH:MM:SS]`, de la phrase quotidienne `[YYYY-MM-DD]` et de la phrase mensuelle `[YYYY-MM]` ; compression automatique en fin de journée et de mois, avec archivage des détails bruts du jour dans `memory-archive\` du même répertoire ; la zone de mémoire manuscrite n'est jamais réécrite automatiquement
### Mode de restauration et nouvelle tentative de mise à jour
- **Mode de restauration** : dans Paramètres → Appels et son, les modes de session disponibles du DSH actuel sont identifiés automatiquement et les sessions Whale Voice Call existantes sont listées ; après en avoir choisi une, vous basculez en un clic vers le mode sélectionné, en retirant l'invite du mode Whale Voice Call, les restrictions d'outils et le verrou du niveau de raisonnement, et en rétablissant Max selon la valeur par défaut du modèle (DeepSeek prend en charge Max) ; le mode Whale Voice Call reste fixé sur off
- **Nouvelle tentative de mise à jour** : le message d'échec de mise à jour propose « Réessayer », qui sonde à nouveau les lignes réseau et choisit automatiquement le canal optimal ; il est aussi possible de télécharger manuellement ou de fermer le message
### Live2D de Dafeiyu
- Illustration et découpage : @[神宫凉子](https://space.bilibili.com/13737731)
- Modélisation Live2D : @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### Cartes quotidiennes
- Chaque jour à **22:00**, une carte artistique est générée pour chaque session ayant une vraie conversation ce jour-là ; la génération peut être désactivée dans les paramètres ou lancée manuellement ; si DSH est hors ligne, elle sera rattrapée au prochain démarrage
- Six styles disponibles : *Entreprise épurée, Cyanotype, Esthétique VHS, Audace géométrique, Rétro-futur Outrun, Verre dépoli macOS*
- La bibliothèque de cartes prend en charge `Carrousel`, `Aperçu`, `Télécharger PNG / SVG` et `Supprimer`
### Mise en sourdine des notifications
- Une fois « Intercepter les rappels pop-up des autres plugins » activé, les sessions Whale Voice Call sont temporairement mises en sourdine dans le plugin de notifications DSH
- Plugin actuellement pris en charge : `dsh-notify-me`

---
## Installation

```bash
dsh plugin --profile web add whale-voice-call
```

- **Version de DSH** : requiert `>=0.2.3-alpha.3` ; les différences d'interface entre 0.2.3 et 0.4.x sont prises en charge, et le chargement a été testé sur DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 et 0.4.1-alpha.1 ; les versions antérieures, dépourvues du service de synthèse vocale, ne permettent pas d'utiliser toutes les fonctions d'appel

Ce projet autorise [DSH Plugin](https://dsh-plugin.org/) à référencer ce dépôt et à afficher les informations du plugin sur son site

---
## Accès depuis le téléphone
Plugin pris en charge : `dsh-pocket`
- L'entrée se trouve dans l'onglet « Accès mobile » des paramètres (à gauche de « À propos »)
- Détecte automatiquement si `dsh-pocket` est installé en local ; s'il ne l'est pas, un téléchargement en un clic est proposé dans la page ; si l'installation automatique n'est pas disponible, la page de la dernière release GitHub s'ouvre pour un téléchargement manuel
- Détecte automatiquement l'état des commutateurs d'accès au réseau local et d'accès public de `dsh-pocket` ; s'ils ne sont pas activés, un message invite à les activer dans les paramètres de `dsh-pocket`
- Lorsque l'accès au réseau local est activé, des liens copiables vers l'adresse réseau local de `dsh-pocket` et vers l'entrée HTTPS locale sont fournis
	- L'entrée HTTPS locale utilise par défaut `https://<IP du réseau local>:3443` (le port est automatiquement incrémenté à partir de 3443 s'il est occupé) ; elle transmet le trafic du téléphone au port **3081** du `dsh-pocket` local (un autre `proxyPort` peut être défini dans dsh-pocket) ; le navigateur du téléphone doit ouvrir le lien HTTPS pour pouvoir activer le micro depuis la page, n'utilisez pas directement HTTP 3081 comme adresse pour activer le micro
	- Le certificat HTTPS local est généré automatiquement par le plugin avec Node.js sous Windows, Linux et macOS ; après avoir ouvert l'adresse HTTPS et accepté l'avertissement de certificat local, le micro du téléphone peut être utilisé directement, la page s'adaptant à une mise en page centrée sur mobile
	- En cas d'accès par l'entrée HTTP, l'ouverture d'un appel invite à passer par l'entrée sécurisée HTTPS, la caméra n'est pas ouverte, et un fichier d'enregistrement système peut être utilisé à la place
- Lorsque l'accès public est activé, l'adresse d'accès public de `dsh-pocket` est affichée et peut être copiée ; l'adresse publique et le mot de passe d'accès sont gérés par `dsh-pocket`

> Sur téléphone, le Live2D est activé par défaut ; avant le chargement, WebGL2 et les spécifications de texture sont vérifiés ; en cas d'insuffisance, un portrait statique est utilisé en repli
---
## Coûts, confidentialité et données
- **Coût indicatif** : **un appel de 30 minutes coûte environ 1,31 yuan** (environ 0,68 yuan avec la promotion à durée limitée, hors frais supplémentaires tels que la recherche ; le montant réel est celui de la facture officielle DeepSeek)
- **Synthèse cloud** : le texte des réponses est envoyé à la synthèse cloud de DeepSeek et facturé au nombre de caractères facturables ; le coût final est celui de la facture officielle DeepSeek
- **Appels de modèle supplémentaires** : extraction de mémoire après chaque réponse, réorganisation et résumé de la mémoire en fin de journée et de mois, réécriture linguistique lorsque nécessaire à chaque tour, décision de prolongement par texte après chaque raccrochage, et Diary lors de la création des cartes quotidiennes *(la réflexion est explicitement désactivée à chaque appel)*
- **Données locales** *(par défaut dans `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json` : paramètres, résumé des appels, conversation textuelle, métadonnées des cartes, historique des suppressions, etc.
	- `memory.md` : fichier de mémoire par défaut (chemin modifiable ; contient la mémoire centrale, les détails du jour et les résumés quotidiens/mensuels)
	- `memory-archive\` : détails bruts de la mémoire automatique archivés par date (n'entrent pas dans le contexte du modèle)
	- `cards\` : cartes PNG / SVG générées
	- `live2d-cache\` : cache des textures Live2D
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json` : certificat auto-signé, clé privée et métadonnées de la passerelle HTTPS locale (l'ancien cache `phone-access-https.pfx` reste compatible)
---
## Licence et remerciements
- **Apache License 2.0** :
	- texte intégral dans [LICENSE](../../../LICENSE)
	- la partie du code source du plugin développée par Depthinker est protégée par cette licence
	- **Parties non couvertes par Apache-2.0**
		- le modèle Dafeiyu dans `assets/live2d/dafeiyu/` *(joint au dépôt avec l'autorisation de l'auteur)*
		- le runtime tiers dans `vendor/`, les deux textes originaux des compétences MIT dans `docs/humanizer/`
		- Live2D Cubism Core n'est pas distribué avec le dépôt ; voir [NOTICE.md](NOTICE.md)
		- les contraintes anti-« ton IA » s'inspirent de Humanizer-zh et de Humanizer 5.0.2 (MIT) ; textes originaux et licences dans `docs/humanizer/`
	- **Remerciements particuliers**
		- à toutes les personnes qui ont téléchargé, utilisé ou donné des suggestions :D
		- illustration et découpage Live2D de Dafeiyu : [神宫凉子](https://space.bilibili.com/13737731)
		- modélisation Live2D de Dafeiyu : [霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
		- Dafeiyu en personne : [DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
---
## Auteur du plugin
- **Page Bilibili** : [Depthinker](https://space.bilibili.com/3546624609486931)
- **Page GitHub** : [Depthinker925](https://github.com/Depthinker925)
