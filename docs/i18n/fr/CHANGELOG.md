[简体中文](../../../CHANGELOG.md) | [English](../en/CHANGELOG.md) | [日本語](../ja/CHANGELOG.md) | [Español](../es/CHANGELOG.md) | [Français](../fr/CHANGELOG.md) | [Deutsch](../de/CHANGELOG.md) | [Русский](../ru/CHANGELOG.md) | [Português (Brasil)](../pt/CHANGELOG.md)

# Journal des modifications

## 0.1.11 — 2027-01-02

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Nouveautés et corrections

- Mode de restauration : dans Paramètres → Appels et son, ajout d’un « Mode de restauration » ; il identifie automatiquement les modes disponibles du DSH actuel (mode agent, mode chat, mode hérité/standard, mode minimal et autres préréglages de plugins) et permet, en choisissant une session Whale Voice Call existante, de revenir en un clic au mode sélectionné ; compatible avec la liaison de préréglage des sessions déjà commencées, il retire au passage l’invite du mode Whale Voice Call, les restrictions d’outils et le garde-fou du niveau de raisonnement, lève le verrou du niveau de raisonnement et rétablit Max selon la valeur par défaut du modèle (Max pour DeepSeek) ; le mode Whale Voice Call reste fixé sur off
- Nouvelle tentative de mise à jour : le message d’échec de mise à jour ajoute le bouton « Réessayer », qui sonde à nouveau les lignes réseau et choisit automatiquement le canal optimal ; le téléchargement manuel et la fermeture restent disponibles
- Nettoyage des rappels de sécurité : les restrictions de type sécurité/confidentialité injectées dans l’invite ainsi que les rappels de sécurité de l’extraction de mémoire sont retirés ; la vérification est laissée au modèle lui-même et aux stratégies d’outils à l’exécution
- Confirmation du listage de répertoires : la capacité de navigation en lecture seule `list_dir` existe déjà et est conservée ; elle permet de lister les noms et types des fichiers d’un répertoire spécifié dans la portée de répertoires autorisée (espace de travail, dossier choisi ou tout autoriser)
- Version portée à `0.1.11`.

## 0.1.10 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections et ajustements

- Suppression du méta-cadre : l’invite d’identité principale s’énonce désormais directement sous la forme `WHO YOU ARE`, avec le texte de la persona placé en tête ; les formulations de jeu de rôle telles que `PERSONA — stay in this character`, `人设提示词` et `in the character’s voice` sont retirées ; l’invite de style vocal retire elle aussi `this character`, `persona`, `AI words` et les formulations similaires
- Unification sur toute la chaîne : l’appel, la connexion, l’ouverture / le silence, le prolongement après raccrochage, le journal, les décisions de silence et de prolongement ainsi que les préfixes des préréglages adoptent tous le point de vue de l’IA elle-même ; l’invite de silence devient « invite intérieure » ; les anciens cadres présents dans l’historique des sessions passées sont ignorés
- Honnêteté sur les capacités conservée : aucun appel d’outil ni aucune tâche accomplie n’est inventé ; lorsqu’on l’interroge directement, elle répond de son propre point de vue, sans être obligée de mentir pour nier être une IA ; le texte de persona enregistré par l’utilisateur et les libellés de la page des paramètres restent inchangés ; ajout de tests de non-régression du méta-cadre sur toute la chaîne
- Version portée à `0.1.10`.

## 0.1.9 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections et ajustements

- Longueur des réponses : suppression de la coupure brutale de la 0.1.8 et de la limite mécanique « segments comptés aux virgules, 4 segments au maximum » ; rétablissement de la distinction entre les deux modes de l’option « Parler comme un humain, avec des phrases courtes et familières » : une fois activée, une conversation ordinaire prend naturellement la forme de deux ou trois phrases courtes, et la quantité de paroles est laissée à l’appréciation de la persona, de la mémoire et du contexte, l’IA pouvant naturellement en dire davantage lorsque c’est nécessaire ; une fois désactivée, elle répond dans le style d’un assistant ordinaire, sans être forcée à la brièveté ; les exemples de dialogue adoptent une longueur naturelle et un exemple de scène de réconfort est ajouté.
- Contrôle de la scène : les réponses ne comportent plus de marqueurs cachés tels que `[wvc-stage]` ; suppression des instructions d’auto-mise en scène du modèle, remplacées par une inférence locale des émotions ; ajout d’un filtrage en flux des marqueurs à l’ancien format, afin d’éviter que l’historique des anciennes sessions n’incite le modèle à renvoyer ces marqueurs, qui apparaîtraient alors dans la réponse ; le texte lu à voix haute continue de nettoyer les anciens marqueurs par compatibilité.
- Correction du problème de la 0.1.8 où la suppression de la ligne vide précédant le marqueur faisait apparaître `[wvc-stage]` comme texte de la réponse.
- En-tête des réglages : la couleur du texte du badge « Optimisation du chat » correspond désormais à « Synthèse DeepSeek prête ».
- Version portée à `0.1.9`.

## 0.1.8 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections et améliorations

- Longueur des réponses : les « segments » sont comptés aux virgules et aux ponctuations de fin de phrase, avec 2 à 3 segments par défaut et un plafond absolu de 4 segments ; les trois niveaux (invite, exemples et flux de sortie) agissent simultanément, de sorte que le chat texte comme la lecture en appel ne produisent plus de longues réponses de 4 à 6 segments, tout en conservant une réponse chaleureuse et naturelle.
- Téléchargement du modèle de reconnaissance vocale local : la page des paramètres ne rafraîchit la progression qu’à intervalles de 900 ms et seulement pendant que la page est visible ; le sondage s’arrête dès qu’elle passe en arrière-plan ou qu’on la quitte, et l’hôte DSH poursuit le téléchargement du modèle en arrière-plan ; aucune fenêtre modale, aucune prise de focus et aucune ouverture de fenêtre système.
- Parcours de répertoires en lecture seule : le mode Whale Voice Call ajoute l’outil `list_dir`, avec lequel l’IA peut lister elle-même les noms et types des fichiers d’un répertoire dans la limite d’accès actuellement autorisée (profondeur optionnelle de 1 à 3, inclure ou non les entrées masquées) ; il applique avec `read` les mêmes frontières en lecture seule et la même vérification du chemin réel, sans jamais pouvoir modifier de fichier.
- Version portée à `0.1.8`.

## 0.1.7 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Nouveautés et améliorations

- Réponses en appel : le mode familier utilise désormais par défaut 1 à 3 phrases, surtout 2 ou 3, avec un ton plus chaleureux et naturel et moins de réponses sèches ou mécaniques.
- Barre de progression d’attente : une fois la reconnaissance et la synthèse vocales terminées, la barre se termine à 4× la vitesse de progression, afin d’éviter qu’elle continue lentement après la prise de parole ou chevauche celle du tour suivant.
- Accès mobile : l’ancien badge et la boîte de dialogue à droite de « Synthèse cloud DeepSeek » ont été retirés ; un onglet « Accès mobile » a été ajouté à gauche de « À propos ». Il détecte l’installation de dsh-pocket et propose un téléchargement en un clic, détecte les interrupteurs d’accès LAN et d’accès public de dsh-pocket, affiche des liens copiables lorsqu’ils sont activés et rappelle de les activer dans les réglages de dsh-pocket lorsqu’ils sont désactivés.
- Optimisation du chat : ajout du voyant rouge/vert « Optimisation du chat » à droite de « Synthèse cloud DeepSeek », qui vérifie si dsh-purge est installé localement. Au rouge, l’utilisateur doit saisir « 我清楚我在做什么 » dans la boîte d’avertissement avant de télécharger ; le plugin choisit selon le réseau la source la plus rapide entre le téléchargement officiel GitHub et les miroirs, télécharge le tgz des releases, vérifie son SHA-256 puis l’installe. Au vert, il indique comment activer le préréglage « Whale Voice Call » dans « Presets – Portée » de Purge (tous les préréglages ou la liste blanche).
- README : suppression de la section « 大肥鱼的话 » ; les README, NOTICE et CHANGELOG multilingues sont rangés dans `docs/i18n/<langue>/`, `locale/` reste en place pour le chargement des langues DSH et `vendor/` ne conserve que le NOTICE en chinois simplifié.
- Version portée à `0.1.7`.

## 0.1.6 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections et améliorations

- Mise à jour en arrière-plan : les mises à jour s’exécutent désormais comme une tâche d’arrière-plan de l’hôte ; l’avis de progression devient une petite notification dans un coin, masquable, sans bloquer ni recouvrir DSH, et reprend depuis l’état enregistré après un rechargement de la page.
- Canal de mise à jour adaptatif : avant la mise à jour, le registre officiel npm, le miroir npmmirror et les registres configurés sont sondés en parallèle, puis le registre le plus rapide contenant la version cible est choisi, afin qu’une source lente ne bloque plus la mise à jour.
- État de la mise à jour : `update.apply` renvoie immédiatement une tâche ; le nouvel endpoint `update.status` fournit le suivi et les phases (choix du canal, vérification, désinstallation, installation, restauration, confirmation). La progression survit au rechargement à chaud du plugin et la version affichée se met à jour à la fin.
- Version portée à `0.1.6`.

## 0.1.5 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Nouveautés et améliorations

- Lecture de fichiers par l'IA : ajout de quatre niveaux d'accès en lecture seule aux fichiers (Désactivée / Espace de travail uniquement (par défaut) / Dossier choisi / Tout autoriser) ; l'IA peut décider elle-même s'il faut lire, seul l'outil `read` en lecture seule est exposé, et les outils d'écriture, d'édition, de patch, de terminal et d'exécution de code restent toujours désactivés.
- Frontières d'accès : le mode Espace de travail a pour limite le répertoire de travail de la session en cours, et le mode Dossier choisi n'autorise qu'un dossier dont le chemin absolu existe déjà ; les chemins de fichier sont vérifiés en chemin réel, ce qui permet d'empêcher tout débordement par lien symbolique ou par `..` ; la page des paramètres ajoute la sélection du niveau, la saisie du chemin et sa validation.
- Invites et stratégie d'outils : les modes texte et appel déclarent de façon synchronisée les règles de lecture seule des fichiers, et la lecture de fichiers et la recherche en ligne sont indépendantes l'une de l'autre ; changer le niveau de lecture des fichiers rafraîchit immédiatement les outils visibles et la stratégie en cours.
- README : formulation condensée et passage à un style encyclopédique rigoureux, avec ajout des explications sur la lecture de fichiers par l'IA, la confidentialité et les frontières d'accès ; mise à jour synchronisée des README multilingues, du journal des modifications et de la description des métadonnées du plugin.

## 0.1.4 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Nouveautés et améliorations

- Coût indicatif : mis à jour selon les mesures réelles de la session « Vie - partenaire IA » (生活-AI搭档) ; un appel de 30 minutes coûte environ 1,31 yuan (environ 0,68 yuan avec la promotion à durée limitée, hors frais supplémentaires tels que la recherche ; le montant réel est celui de la facture officielle DeepSeek).
- Affichage de la version : le numéro de version dans la page des paramètres et dans la navigation lit directement la version réelle du plugin, et il est correct dès le premier affichage sans rafraîchir ; il s'actualise automatiquement après la mise à jour du plugin.
- Fenêtre de mise à jour : une fenêtre de progression s'affiche lors de la mise à jour, avec des messages clairs en cas de succès comme d'échec ; en cas d'échec, elle invite à « Télécharger manuellement » et fournit un lien de téléchargement ; les résultats d'échec et de rollback renvoyés par DSH sont correctement reconnus.
- Multilingue : l'interface du plugin ainsi que README, NOTICE et CHANGELOG prennent en charge toutes les langues de DSH (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)) ; le README fournit un sélecteur de langue et un lien vers le journal des modifications ; les autres versions linguistiques omettent l'épilogue et les remerciements de fin qui ne sont conservés qu'en chinois simplifié.
- README : formulation des coûts mise à jour ; les en-têtes de style de la section « Interface réelle » deviennent « Verre dépoli » et « Rétro-futur ».

## 0.1.3 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Nouveautés et améliorations

- Accès depuis le téléphone : le badge vert devient « Accès téléphone - cliquer pour copier le lien » ; un clic copie la passerelle HTTPS locale, et si elle n'est pas prête, le lien réseau local de dsh-pocket est copié à la place ; l'entrée vers la fenêtre d'explication est conservée.
- Accès depuis le téléphone : le README précise que le service réseau local de dsh-pocket utilise par défaut le port 3081, tandis que la passerelle HTTPS locale du plugin utilise par défaut le port 3443 (automatiquement incrémenté s'il est occupé) et transmet vers le dsh-pocket local.
- Multiplateforme : le certificat HTTPS local est désormais généré automatiquement en pur Node.js (RSA 2048, SHA-256, IP SAN), avec une implémentation unique partagée par Windows, Linux et macOS et une compatibilité avec l'ancien cache PFX ; la sélection des cartes réseau sous Linux/macOS est optimisée pour éviter les interfaces virtuelles.
- Compatibilité DSH : `engines.dsh` est élargi à `>=0.2.3-alpha.3`, avec compatibilité avec l'ancien champ de chemin d'espace de travail ; chargement testé sur DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 et 0.4.1-alpha.1.
- README synchronisé avec les ports d'accès mobile, la multiplateforme et la compatibilité DSH, et la section « Le mot de Dafeiyu » (大肥鱼的话) a été mise à jour.

## 0.1.2 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections et améliorations

- Mémoire à niveaux : mémoire centrale, détails du jour (à la seconde près), résumé en une phrase par jour, résumé en une phrase par mois et archivage des détails bruts ; réorganisation automatique en fin de journée et de mois, avec rattrapage hors ligne.
- Coût des appels : l'invite système est figée pendant l'appel, les invites système complètes remplacées sont dédupliquées, et le rognage glissant à 50 messages est remplacé par une coupure unique au-delà de 200 messages, corrigeant l'invalidation du cache due aux mises à jour de mémoire ; avec un cache correctement utilisé, un appel de 30 minutes coûte environ 1–2 yuan (synthèse vocale comprise).
- Anti-« ton IA » : par défaut, les réponses se limitent à 1–2 phrases familières courtes, en évitant une troisième phrase, un résumé ou une question de relance inutiles, tout en donnant la priorité à la persona.
- Barre de progression d'attente : la vitesse constante et la courbe initiale de la première seconde sont conservées, la phase finale continue d'avancer lentement, et une longue attente ne se fige plus.
- Accès depuis le téléphone : suppression de l'attribut `capture` de la caméra, la passerelle HTTP du réseau local redirige vers la passerelle sécurisée HTTPS, et la page HTTPS accède directement au micro du téléphone ; validé sur un appareil HarmonyOS réel.
- Bouton de parole : les états inactif, enregistrement, écoute, reconnaissance/réflexion, l'IA parle et muet ont des icônes, couleurs, animations et libellés nettement différents.
- Récupération des réponses : la lecture audio dispose d'un filet de sécurité de durée et d'une finalisation forcée, le micro d'une vérification de survie de piste et d'une restauration du contexte ; correction du blocage prolongé de la parole après que l'IA a fini de parler.

## 0.1.1 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Corrections

- Correction de l'affichage des six cartes de style dans la section « Interface réelle » du README : les barres obliques inverses `\` des chemins d'image sont remplacées par des barres obliques `/`.

### Modifications

- Numéro de version passé à `0.1.1`, la marque de version en fin de README est mise à jour en conséquence.
- Ajout de ce fichier de journal des modifications.

## 0.1.0 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

Première version publique.

- Conversation vocale en temps réel façon téléphone : reconnaissance SenseVoice locale, synthèse cloud DeepSeek, sous-titres apparaissant au fil de l'audio, avec mains libres automatique et appui pour parler.
- Scène Live2D de la fille-baleine, persona et mémoire personnalisables, cartes journal d'appel quotidiennes (six styles, téléchargement PNG / SVG).
- Le contexte d'appel conserve les 50 derniers messages non système ; la barre de progression d'attente utilise une animation d'interpolation de mouvement en 384 images.
- Accès depuis le téléphone : détection du dsh-pocket local et passerelle HTTPS locale ; repli sur l'enregistreur système.
- Mise en sourdine des notifications : prise en charge de dsh-notify-me.

---

- **Texte ci-dessus rédigé par DeepSeek-V4.1-Flash-1214**
