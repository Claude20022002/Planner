# MOB-19 · Publier sur le canal de test interne de Google Play

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D « L'application mobile », ouvert le 9 décembre 2026 |
| Branche | `doc/mob-19-plan-google-play` |
| Rédigé par | Codex, le 25 décembre 2026 |
| **Validé** | **visé par Claude20022002 le 25 déc. 2026 vers 10 h 08** (« je vise #677 »), rapporté par le coordinateur de VS Code : les propositions des 18 questions sont retenues telles qu'écrites. Les actions sur les comptes (Play Console, EAS, D-U-N-S), les textes légaux et le premier dépôt restent au chef |

## 1. Objet et critère de « terminé »

Une version Android est disponible sur le **canal de test interne de Google Play**. Les testeurs autorisés rejoignent le test par son lien, installent depuis Google Play et utilisent une installation de recette avec des données fictives. Le compte étudiant ouvre sa journée et sa semaine, consulte un document et scanne le QR de l'appel en ligne. Le compte enseignant ouvre sa journée et sa semaine, fait l'appel en ligne puis à la main hors connexion, et retrouve ses saisies au retour du réseau.

La recette note le commit construit, la version et le `versionCode` effectivement livrés, les appareils, les résultats des deux rôles et le visa du chef sur la fiche « Sécurité des données » et la politique de confidentialité avant dépôt. Elle confirme que les notifications push sont désactivées pour ce lot.

L'exécution de MOB-19 commence **après MOB-01 et MOB-03**. MOB-01 fournit l'essai sur téléphone, y compris l'appel enseignant hors ligne (MOB-08), sans réception de notification pour cette version. MOB-03 fournit la mesure d'ouverture à froid sur l'Android du chef. Le 22 décembre, le chef a reporté MOB-18. Il a placé MOB-16 pendant le pilote et iOS après le pilote Android. L'ordre du § 9 du bilan prévaut sur les prérequis proposés au § 8. [Feuille de route MOB-13, question 13](mob-finir-application.md#L105), bilan du 22 décembre §§ 6 et 9 (`git show origin/etude/mob-bilan:docs/conception/mobile/bilan-mob-2026-12.md`).

## 2. Ce qui existe

Relevé sur la base de la branche `32700bd0a`. Les réglages d'un compte ou d'un binaire déjà construit restent à vérifier dans EAS et Play Console.

| Point | Constat |
|---|---|
| Identité | `mobile/app.json:3-8,11-13,27-29` déclare **Planner**, le slug et le schéma `iplanner`, le paquet Android et l'identifiant iOS `fr.iplanner.app`, la version affichée `1.0.0` et un `versionCode` local de départ à `1`. |
| Icônes | `mobile/app.json:7,14-16,63-66` pointe vers `assets/icon.png` et `assets/adaptive-icon.png`. L'icône adaptative a un fond `#17395C`. Le plugin de notifications reprend son image. Les ressources de la fiche Play seront à vérifier séparément si la Console les demande. |
| Permissions | `mobile/app.json:19-25,40-54` déclare `POST_NOTIFICATIONS`, bloque `RECORD_AUDIO` et `ACCESS_FINE_LOCATION`, configure la caméra et le sélecteur de photos sans micro. Le manifeste fusionné de l'AAB dira quelles permissions les plugins et bibliothèques ajoutent réellement. |
| Push | `mobile/app.json:62-68` configure `expo-notifications`. La configuration ne contient ni `extra.eas.projectId` ni `android.googleServicesFile`. `mobile/src/push.js:33-50` peut demander la permission avant de chercher l'identifiant EAS et le lire depuis `Constants.easConfig`. La proposition à l'accueil et le réglage de compte existent (`mobile/src/app/(onglets)/_layout.jsx:93`, `mobile/src/compte/GroupeAlertes.jsx:37`). |
| Profils EAS | `mobile/eas.json:2-4,6-27` utilise `appVersionSource: remote`. `development` (client de développement) et `preview` produisent des APK en distribution interne EAS. `production` produit un AAB, déclare le canal EAS `production` et incrémente le code de version à chaque construction. Le profil de soumission `production` est vide. |
| Installation et rôles | `mobile/eas.json:19-24` fixe une adresse proposée pour la construction. `mobile/src/config.js:1-10` lit `EXPO_PUBLIC_API_URL` et conserve le choix de l'installation (MOB-07). `mobile/src/auth/regles.js:6-10` accepte `etudiant` et `enseignant`. L'adresse de recette et le jeu fictif restent à valider. |
| Envois et confidentialité | `docs/envois-sortants.md:71-105` recense le push Expo vers FCM/APNs, le courriel et les requêtes depuis l'appareil. Il faut en extraire les flux du lot, puis compléter avec les données reçues par l'installation de recette et les flux des SDK. La page `vitrine/src/pages/[lang]/confidentialite.astro:1-3` décrit le site vitrine. Aucune politique propre à l'application n'a été repérée dans les sources mobiles. |

Références du dépôt. [Configuration Expo](../../../mobile/app.json), [profils EAS](../../../mobile/eas.json), [registre EP-13](../../envois-sortants.md), [décision du 15 novembre et Q-18](../../plan/decisions.md#L119).

## 3. Questions et réponses

Chaque proposition attend le visa du chef, sauf les décisions déjà consignées.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel compte porte l'application sur Google Play, personnel ou d'organisation ? | Organisation si une entité éditrice peut être identifiée et vérifiée. Compte personnel seulement si l'édition est réellement en nom propre. | chef, 25 déc., vers 10 h 08 : comme proposé | Création ou choix du compte |
| 2 | Qui détient les comptes Play Console et EAS et assure leur récupération ? | Comptes sous le contrôle du chef ou de l'entité retenue, accès nominatifs au strict nécessaire, authentification renforcée et récupération conservée hors du dépôt. | chef, 25 déc., vers 10 h 08 : comme proposé | Liaison EAS et dépôt |
| 3 | Quel nom afficher sur Google Play ? | Garder **Planner** après vérification de marque et de la présentation de l'éditeur, conformément à Q-18. | chef, 25 déc., vers 10 h 08 : comme proposé | Fiche Play |
| 4 | Quel paquet Android enregistrer ? Existe-t-il déjà dans Play Console ? | Garder `fr.iplanner.app` si le chef confirme sa disponibilité ou la maîtrise de la fiche existante. Vérifier avant le premier dépôt. | chef, 25 déc., vers 10 h 08 : comme proposé | Signature et dépôt |
| 5 | Quels pays sont concernés par l'édition et les essais ? | Confirmer le pays de l'éditeur et ceux des testeurs. Limiter le lot à la liste interne autorisée et faire viser les pays de diffusion publique lors d'une décision ultérieure. | chef, 25 déc., vers 10 h 08 : comme proposé | Vérification du compte et visa légal |
| 6 | Quel public d'âge déclarer, et le supérieur visé inclut-il des mineurs ? | Testeurs adultes et comptes applicatifs fictifs pour ce lot. Faire confirmer séparément les tranches du public visé, selon le public réel et les pays retenus. | chef, 25 déc., vers 10 h 08 : comme proposé | Déclaration du public |
| 7 | Quelles règles s'appliquent si le public visé comprend des mineurs ? | Faire examiner les règles Google Play pour les familles et les obligations locales (information, autorisations, données et SDK) avant d'inclure des mineurs. Le visa nomme les règles effectivement retenues. | chef, 25 déc., vers 10 h 08 : comme proposé | Visa légal si mineurs concernés |
| 8 | Quelle installation et quels jeux de données utiliser ? | Une recette HTTPS dédiée avec deux rôles fictifs, une séance d'appel et un document fictifs. Vérifier la destination proposée par l'AAB et l'isolement des données. | chef, 25 déc., vers 10 h 08 : comme proposé | Construction et recette |
| 9 | Qui rédige, héberge et tient à jour la politique de confidentialité de l'application ? | Page dédiée sur un domaine HTTPS tenu par l'éditeur, ouverte sans compte, avec un lien dans l'application et sur Google Play lorsque requis. Faire viser texte, hébergement et langues par le chef. | chef, 25 déc., vers 10 h 08 : comme proposé | Visa avant dépôt |
| 10 | Qui est l'éditeur à nommer et quel contact traite les demandes sur les données ? | Confirmer l'entité, le contact, la conservation, l'effacement et le fonctionnement des comptes gérés par l'installation, à partir des pratiques vérifiées et de la revue légale. | chef, 25 déc., vers 10 h 08 : comme proposé | Fiche « Sécurité des données » et politique |
| 11 | Comment conserver la clé d'envoi et sa sauvegarde ? | Utiliser Play App Signing pour la signature de distribution. Garder la clé d'envoi pour la construction EAS sous accès contrôlé et une sauvegarde chiffrée sous contrôle du chef. | chef, 25 déc., vers 10 h 08 : comme proposé | Première signature |
| 12 | Comment déposer le premier AAB ? | Dépôt manuel par le chef dans Play Console, dans le canal interne. Reporter la décision sur l'automatisation de la soumission. | chef, 25 déc., vers 10 h 08 : comme proposé | Premier dépôt |
| 13 | Qui teste et sur quels téléphones ? | Le chef approuve la liste minimale qui couvre les deux rôles et désigne les appareils. Reprendre l'Android du chef pour la comparaison MOB-03 et regrouper les retours dans la recette. | chef, 25 déc., vers 10 h 08 : comme proposé | Invitations et verdict |
| 14 | Comment désactiver les notifications dans ce lot ? | Prévoir un réglage de construction explicite qui coupe l'inscription, l'invite et le réglage push, retire la permission du manifeste final et fait vérifier l'absence de flux Expo Push/FCM. Couper aussi les envois push sur l'installation de recette. | Départ sans notifications acté le 22 déc. Mise en œuvre à viser. ; chef, 25 déc., vers 10 h 08 : comme proposé | AAB publiable |
| 15 | Quelles langues et ressources fournir à Play Console ? | Préparer les libellés et captures fictives en français pour les champs demandés, ajouter l'anglais si le chef le retient. Suivre la décision du 22 décembre pour l'arabe, après la première version et avant la fin du pilote. | chef, 25 déc., vers 10 h 08 : comme proposé | Fiche si demandée |
| 16 | Qui peut arrêter le test interne et prévenir les testeurs ? | Le chef met le canal en pause et retire les accès compromis. L'agent propose une décision à partir de la recette et prépare le correctif. | chef, 25 déc., vers 10 h 08 : comme proposé | Déroulé d'exploitation |
| 17 | Quand ouvrir le chantier iPhone ? | Préparer le plan Apple et TestFlight après le pilote Android, comme décidé le 22 décembre. Confirmer son ouverture à la fin du pilote. | Android d'abord, iOS après le pilote Android ; chef, 25 déc., vers 10 h 08 : comme proposé | Étape ultérieure |
| 18 | EAS et Google Play sont-ils autorisés à recevoir les artefacts et métadonnées de cette recette ? | Viser les destinataires, accès, données et durées avant la première construction EAS. Garder le dépôt d'artefacts et les invitations dans les services approuvés. | chef, 25 déc., vers 10 h 08 : comme proposé | Construction et dépôt |

Les vérifications d'identité et des coordonnées dépendent du type de compte. Google demande généralement un numéro D-U-N-S aux organisations. Le test fermé préalable à l'accès public des nouveaux comptes personnels relève d'une étape ultérieure. Les paramètres de pays d'autres canaux ne limitent pas la liste interne de la même façon. [Types de compte](https://support.google.com/googleplay/android-developer/answer/13634885?hl=fr), [tests des comptes personnels](https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr), [canaux de test](https://support.google.com/googleplay/android-developer/answer/9845334?hl=fr), [public et âge](https://support.google.com/googleplay/android-developer/answer/9867159?hl=fr).

## 4. Solution

1. **Ouvrir le lot après MOB-01 et MOB-03.** Le coordinateur assemble la recette MOB-01 adaptée à la décision sur le push, la preuve MOB-08 de l'appel hors ligne et la mesure EP-3 de MOB-03. Le chef vise le plan et les choix qui bloquent la construction.
2. **Préparer les comptes et la signature.** Le chef choisit le compte Play, effectue les vérifications requises, contrôle le nom et le paquet, et choisit le projet EAS qui portera le compteur. Pour un nouveau paquet, la proposition est de laisser Google générer et détenir la clé de signature de distribution via Play App Signing. EAS signe l'AAB avec la clé d'envoi approuvée. Le chef garde les clés et mots de passe hors du dépôt, des messages et des journaux, et vérifie la sauvegarde et la procédure de récupération. Pour un paquet déjà enregistré, il vérifie le certificat d'envoi attendu avant de réutiliser ou réinitialiser la clé. [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=fr).
3. **Préparer la configuration de recette.** L'agent confirme l'API proposée et les fonctionnalités actives, vérifie les destinations et prépare, si nécessaire, une modification du réglage du push et ses tests, après visa du chef. L'identifiant de projet EAS peut être présent pour la construction. L'absence de Firebase ou d'un identifiant de projet ne tient donc pas lieu d'interrupteur push. Les alertes consultées dans l'application restent soumises aux fonctions retenues pour le lot.
4. **Produire et valider un AAB.** Dans `mobile/`, la commande à exécuter après autorisation est `npx eas-cli@latest build --platform android --profile production`. Relever les versions d'EAS CLI et d'Expo utilisées. Avant la première construction, vérifier le compteur distant pour ce paquet et le plus grand code déjà déposé sur Play. S'il existe une version Play, initialiser ou réaligner le compteur distant avant de construire. EAS attribue ensuite le code via `remote` et `autoIncrement`. Contrôler le code issu de l'AAB, le paquet, le certificat d'envoi, l'API cible exigée à la date du dépôt et les permissions du manifeste final. Le profil EAS `production` sert à construire l'AAB. Le chef choisit le canal **Test interne** lors du dépôt sur Play. [Guide mobile](../../../mobile/README.md#L39), [versions EAS](https://docs.expo.dev/build-reference/app-versions/), [API cible Google Play](https://support.google.com/googleplay/android-developer/answer/11926878?hl=fr).
5. **Préparer et faire viser les déclarations avant dépôt.** L'agent prépare une matrice par type de donnée, destination, finalité, collecte ou partage selon les définitions Play, et condition d'activation. Il croise EP-13, la configuration du lot, le code applicatif, le comportement des SDK et les observations réseau. Le chef confirme l'éditeur, les pratiques réelles et la politique, puis relit les deux documents avant le premier envoi. Google dispense du formulaire une application exclusivement sur le canal interne. Conserver la fiche relue pour le dossier et la renseigner dans la Console dès qu'un canal l'exige. La politique couvre l'application, y compris la façon d'exercer ses droits, d'atteindre le contact et d'obtenir l'effacement suivant les pratiques validées. [Sécurité des données](https://support.google.com/googleplay/android-developer/answer/10787469?hl=fr), [préparer l'examen](https://support.google.com/googleplay/android-developer/answer/9859455?hl=fr).
6. **Déposer, inviter et essayer.** Le chef crée la version interne, dépose l'AAB validé, renseigne les champs demandés pour cette version et choisit la liste autorisée. Il partage le lien d'inscription en privé. Les testeurs rejoignent le canal avec le compte Google autorisé, installent depuis Play puis se connectent avec leurs comptes Planner fictifs. L'agent consigne les résultats et remet au chef le verdict de recette. [Premier dépôt manuel](https://docs.expo.dev/submit/android-manual/), [test interne Google Play](https://support.google.com/googleplay/android-developer/answer/9845334?hl=fr).

```mermaid
sequenceDiagram
    participant A as Agent
    participant C as Chef de projet
    participant E as EAS Build
    participant G as Play Console
    participant T as Testeurs Android
    A->>C: Recettes MOB-01 et MOB-03, configuration et déclarations
    C->>C: Visa du plan, des déclarations et de la signature
    C->>E: Construction Android, profil production
    E-->>C: AAB signé et versionCode
    C->>G: Dépôt sur le canal de test interne
    C->>T: Lien privé d'inscription
    T->>G: Inscription et installation depuis Play
    T-->>A: Résultats des parcours sur données fictives
    A-->>C: Verdict de recette
```

Le chef peut déléguer à l'agent la préparation du paquet et les contrôles qui ne donnent accès à aucun secret. Il garde la décision de signer, de déposer, d'inviter et de mettre le canal en pause.

## 5. Fichiers créés ou modifiés

| Fichier | Action | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/mob-19-google-play.md` | Créé pour la conception | Plan, choix à faire viser et recette | Moins de 250 lignes |
| `docs/sessions/2026-12-25-doc-mob-19-plan-google-play.md` | Créé pour la conception | État de la mission et prompt de reprise | Moins de 100 lignes |
| `mobile/app.json`, `mobile/eas.json`, fichiers mobiles cités au § 2 et tests ciblés | À confirmer après visa | Paquet, projet EAS, profil, configuration et garde du push selon les choix du chef | Modifications ciblées, un test de régression par correctif |
| `docs/envois-sortants.md` | À revoir à l'exécution | Rendre compte des flux observés et des nouveaux envois approuvés | Lignes touchées seulement |
| Fiche de recette et sources de la politique dédiée | À fixer après visa | Essais mobiles fictifs, déclarations et publication de la politique | Selon l'hébergement et la recette retenus |

## 6. Données et migration

Aucune migration prévue. Le lot utilise une installation de recette et des données scolaires fictives. Les adresses des comptes Google des testeurs sont des données distinctes, gérées dans Play Console selon le cadre approuvé. Les identifiants de comptes, secrets, coordonnées personnelles, export de recette et AAB restent hors du dépôt.

## 7. Sécurité, isolation et exigences produit

- **Isolation et accès.** Le canal Play règle l'installation de l'app. L'API continue de vérifier l'école, le compte et son rôle. Vérifier l'adresse proposée par la construction (I-12, MOB-07) et les mécanismes de session et de cache existants sur l'installation fictive. Un compte non autorisé doit rester refusé. Les valeurs `EXPO_PUBLIC_*` sont intégrées au binaire et ne doivent contenir aucun secret.
- **EP-13.** Examiner séparément les flux de l'application, du serveur de recette et de la chaîne de construction/distribution. Vérifier l'identité et l'authentification, les données scolaires, fichiers et accès caméra, les identifiants d'appareil, les journaux et la télémétrie éventuelle, ainsi que la conservation et l'effacement. Une permission autorise un accès. La déclaration Play se fonde sur les données effectivement transmises et leur usage. Le caractère fictif de la recette ne suffit pas à conclure à l'absence de collecte.
- **EP-3, EP-7, EP-11 et EP-18.** Relever l'ouverture à froid et conserver la recette hors connexion. La réception de push relève de MOB-18. Réutiliser les preuves de TalkBack, d'agrandissement et de contraste de MOB-20 quand elles sont disponibles et faire remonter les écarts lors de l'essai. Relever le poids téléchargé sur Play pour l'appareil de référence. Le budget EP-19 vise le site.

## 7 bis. Ce que disent les études

Le premier public est le supérieur (étape 3). Les choix de distribution et de recette ne fixent ni les pays du produit ni le public d'âge des étapes suivantes. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).

| Ligne | Étude | Application au lot |
|---|---|---|
| M11 | Applications mobiles lentes ou instables | Reprendre le contrôle à froid et la cible de moins de 2 s de MOB-03 sur le téléphone de référence retenu. |
| R9, N2 | Appel manuel hors ligne et envoi à la reprise | Vérifier sur la version installée depuis Play l'appel enseignant à la main. Garder le QR dans le parcours en ligne. |
| R10, N3 | Affichage du poids et reprise du téléchargement des supports | Vérifier les comportements existants sur un support fictif. Le téléchargement initial de l'application est assuré par Google Play. |
| 15 nov., décision MOB | Fiches de confidentialité incomplètes relevées chez PERIS SCHOOL | Viser les déclarations et la politique à partir des flux réels du lot. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Étudiant sans appareil | La distribution interne concerne les téléphones des testeurs. En séance, l'enseignant peut faire l'appel à la main. | Simuler l'appel d'un étudiant fictif sans scan. |
| B. Connexion lente ou coupée | Rejoindre le canal et installer nécessite du réseau. Une fois l'installation et la première connexion faites, la semaine préchargée et les documents préparés restent lisibles. L'appel préparé hors ligne se synchronise au retour du réseau. | Relever le poids indiqué par Play si disponible. Vérifier le mode avion, le retour réseau et la reprise d'un téléchargement de support. |
| C. Équipement de l'école | C1 : QR projeté depuis le site dans le parcours en ligne. C2 : appel manuel, avec retour au parcours prévu par MOB-08 si aucun réseau. | Rejouer les deux parcours sur séance fictive. |

## 8. Tests

| Contrôle | Preuve attendue |
|---|---|
| Livrable et accès | AAB du profil prévu, paquet et certificat attendus, API acceptée par Play, `versionCode` supérieur aux codes déjà déposés. Installer puis, lors d'une livraison suivante, mettre à jour depuis Play. Vérifier le refus d'accès au test avec un compte Google hors liste. |
| Étudiant | Connexion, journée, semaine, scan en ligne et consultation d'un document fictif. Mode avion après préparation, jour de dernière mise à jour visible. |
| Enseignant et droits | Connexion, journée, semaine, appel en ligne puis hors ligne avec synchronisation et heure de saisie conservée. Vérifier l'absence de doublon et le traitement du conflit selon MOB-08. Essayer aussi un rôle non reçu par le mobile. |
| Notifications et données | Sur installation neuve et, si possible, après une ancienne construction, vérifier l'absence de demande système, d'inscription et d'envoi push pour les deux rôles. Lire les permissions fusionnées et rapprocher les destinations observées de la fiche de données, sans publier les captures brutes. |
| Recette du lot | Relever appareil, Android, commit, version, poids téléchargé si accessible, mesure d'ouverture et résultat par parcours. Joindre le visa des déclarations et des captures fictives sans identifiants. |

## 9. Étapes de livraison

1. Le coordinateur relit le plan et rassemble les réponses. Le chef valide les choix et le plan.
2. Terminer et documenter MOB-01 et MOB-03. Confirmer l'état de MOB-08 dans la construction candidate.
3. Après visa, préparer la configuration, le compte, la signature, la politique et la fiche. Construire et contrôler l'AAB. Le chef relit et approuve les déclarations avant l'envoi.
4. Le chef publie sur le test interne. Les testeurs exécutent les parcours. L'agent livre les preuves. Le coordinateur reporte l'état dans le suivi.

## 10. Risques et retour arrière

| Risque | Action prévue |
|---|---|
| Compte non vérifié, paquet déjà pris, signature ou code de version refusés | Arrêter avant déploiement. Vérifier l'identité du compte, le paquet en Console et le certificat. Pour un code déjà pris, réaligner EAS et reconstruire. En cas de perte ou de compromission de la clé d'envoi, le chef demande sa réinitialisation via Play Console. |
| Envoi imprévu, permission superflue ou politique incomplète | Bloquer le dépôt. Corriger la configuration ou revoir le plan et refaire viser les déclarations avant de construire de nouveau. |
| Régression découverte dans le test | Le chef met le canal en pause, suspend les invitations et prévient les testeurs. La pause laisse les copies installées sur les appareils. Si nécessaire, désactiver les comptes fictifs côté recette et demander aux testeurs de retirer la version. Repartir du dernier commit testé, reconstruire avec la même signature de distribution et un `versionCode` supérieur, puis retester avant reprise. [Arrêter un test Play](https://support.google.com/googleplay/android-developer/answer/9845334?hl=fr). |
| Une APK précédente ne peut pas être mise à jour par Play | Comparer les signatures. Pour le premier essai, procéder sur un appareil propre ou désinstaller l'APK de recette après avoir vérifié l'envoi des saisies locales en attente. Cette opération peut effacer les données locales. |

## 11. Hors périmètre

Test fermé ou ouvert, publication publique, pilote sur des données réelles, push MOB-18, espace enseignant MOB-16 et version iPhone. La présente mission livre la conception. Les ouvertures de comptes, dépôts de clés, changements de code, constructions et publications relèvent de l'exécution après visa.
