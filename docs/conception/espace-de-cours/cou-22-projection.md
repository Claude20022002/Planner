# COU-22 · Projeter un document depuis le téléphone — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) |
| Branche | `etude/cou-22-projection` (ce plan), puis une branche par lot |
| Rédigé par | Claude (Opus 5.6), coordination, le 2027-01-01 |
| **Validé** | par le chef, le 1er janvier 2027, avec les sept propositions |

## 1. Objet et critère de « terminé »

Demande du chef, 1er janvier 2027 : projeter des documents et des présentations depuis le téléphone, sans câble ni ordinateur, et les commander depuis ce téléphone. Il joint un cahier des charges (« SmartCast ») et précise : « se sera pas une nouvelle app mais on va l'intégrer à l'app actuelle pour prof et étudiant ».

La première version est terminée quand :

1. un prof ouvre un PDF de sa classe ou de son téléphone, scanne le QR code de l'écran de la salle, et la première page s'affiche ;
2. il change de page depuis son téléphone ;
3. il arrête, et rien ne reste sur l'écran ;
4. un étudiant fait de même pour son exposé ;
5. l'essai a réussi sur un ordinateur de salle, une télévision Samsung et une LG, avec un iPhone et un Android.

Ce plan remplace la « télécommande d'un support », mise de côté dans [MOB-30](../application/mob-30-outils.md) le 31 décembre.

## 2. Ce que disent les faits

**Les écrans.** Une application à installer sur la télévision n'est pas le seul chemin. Une page web peut servir de récepteur.

| Écran | Navigateur | Source |
|---|---|---|
| Ordinateur relié au projecteur | oui, récent | |
| Samsung (Tizen) | moteur Chromium 69 en 2020, 85 en 2022, 108 en 2024, fixé à l'achat | [Samsung](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html) |
| LG (webOS) | moteur Chromium 53 en 2018, 68 en 2020, 87 en 2022, 108 en 2024 | [LG](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine) |
| Android TV, Google TV | aucun d'origine selon Sony ; il s'installe depuis le magasin | [Sony](https://www.sony.ca/en/electronics/support/televisions-projectors/articles/00121075) |

Ces moteurs sont vieux. Le site de Planner est construit pour les navigateurs récents (`frontend/vite.config.js`, cible `esnext`) et ne s'y ouvrirait pas partout. La page de l'écran doit donc être à part, légère, écrite pour Chromium 53.

**Ce que Planner a déjà :** les comptes, les classes et les supports ; le scanner de QR code (`mobile/src/app/scanner.jsx`) ; le rendu d'une page de PDF sur le téléphone (`mobile/src/apercu/`) ; le tableau du quiz en pleine page (#766), qui garde l'écran allumé.

**Ce qui manque :** la page de l'écran, la liaison entre le téléphone et l'écran, la télécommande, la lecture d'un PowerPoint.

## 3. Ce qu'on garde du cahier des charges

| Cahier des charges | Dans Planner |
|---|---|
| QR code, code à saisir, télécommande, reprise, arrêt propre | gardé, première version |
| Pages envoyées en images, la suivante préparée d'avance | gardé : n'importe quel écran sait montrer une image |
| PDF, JPEG, PNG, WebP | gardé, première version |
| PowerPoint | après la première version (question 3) |
| Notes privées, miniatures, minuteur à l'écran | étape 2 |
| Projection sans Internet | étape 3, avec une application sur la télévision (question 2) |
| Applications Android TV, Samsung, LG | étape 3, Android TV d'abord |
| Annotations, plusieurs écrans | plus tard, si des profs le demandent |
| Comptes, abonnements, NestJS, PostgreSQL, Redis, dépôt séparé | écarté : Planner a déjà ses comptes, son serveur et sa base |
| Le nom « SmartCast » | écarté : c'est la [marque des télévisions Vizio](https://trademarks.justia.com/889/75/vizio-88975796.html). Dans l'application, l'action s'appelle « Projeter » |

## 4. Solution de la première version

```mermaid
sequenceDiagram
    participant E as Écran (page web)
    participant P as Serveur Planner
    participant T as Téléphone connecté
    E->>P: demande un code
    P-->>E: QR code et code à 6 chiffres, valables 2 minutes
    T->>P: scanne le code, avec son compte
    P-->>E: relié, le QR code disparaît
    T->>P: image de la page 1, puis de la page 2
    P-->>E: montre la page 1
    T->>P: page suivante
    P-->>E: montre la page 2
    T->>P: arrêter
    P-->>E: écran vide, nouveau QR code
```

- **L'écran** ouvre une adresse courte du site de l'école. Il ne se connecte à aucun compte. Il reçoit les pages une à une, jamais le fichier.
- **Le téléphone** prépare chaque page en image (1920 × 1080 au plus) et garde une page d'avance. « Projeter » s'ouvre depuis un support de la classe, et depuis un fichier du téléphone.
- **La télécommande** : page en cours, suivante, précédente, aller à une page, écran noir, arrêter. Les boutons tiennent sous le pouce.
- **Coupure** : l'écran garde la dernière page et le dit en petit. Le téléphone reprend à la même page.
- **Objectifs à mesurer** : écran relié en moins de 10 s, page changée en moins de 500 ms sur un bon réseau, poids moyen d'une page.

**Limite à dire clairement** : cette version demande un réseau, pour l'écran et pour le téléphone. Sans Internet, on peut encore recopier l'écran du téléphone avec la fonction de la télévision, quand elle existe.

## 5. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Quel récepteur d'abord ? | **Une page web**, sans rien installer. Elle sert les ordinateurs de salle, Samsung et LG. Le cahier des charges commence par une application Android TV : elle vient à l'étape 3 | oui, 1er janv. |
| 2 | La projection sans Internet ? | **Étape 3, après un essai**. Elle demande une application sur la télévision et un module dans notre application : elle ne marchera pas dans Expo Go. L'essai dira si l'iPhone le permet bien | oui, 1er janv. |
| 3 | Le PowerPoint ? | **PDF et images d'abord**. Ensuite, une conversion sur le serveur, dans un programme isolé, car un fichier reçu peut être piégé. Les animations ne seront pas gardées | oui, 1er janv. |
| 4 | Que peut projeter un étudiant ? | **Ses fichiers et les supports de ses cours.** L'écran montre son nom. Un prof relié peut reprendre l'écran à tout moment | oui, 1er janv. |
| 5 | Qui peut prendre un écran libre ? | **Tout compte de l'école qui lit le code affiché dans la salle.** Un écran occupé ne montre plus de code | oui, 1er janv. |
| 6 | Que garde le serveur ? | **Les images, le temps de la projection, puis rien.** L'heure, le compte et l'écran restent 24 heures, pour répondre à un abus | oui, 1er janv. |
| 7 | Quand coder ? | **Après COU-21 et MOB-30, avenant 1**, et après les essais de #767, #769, #771 et #773 | oui, 1er janv. |

## 6. Sécurité

- Le code sert une fois, pendant 2 minutes. Les essais sont limités.
- L'écran reçoit un jeton à lui. Il lit seulement la page en cours et la suivante de sa projection. Il n'écrit rien et n'ouvre aucun compte.
- Le téléphone commande seulement la projection qu'il a ouverte : 404 pour une autre, et pour une autre école.
- Les images sont contrôlées comme tout dépôt (type, signature, poids). Commandes en liste fermée, avec des tests de refus.
- Une projection s'arrête seule après 4 heures, ou 15 minutes sans téléphone.
- Les notes privées ne partent jamais vers l'écran.
- Une ligne au registre des traitements avant le code. Une relecture de sécurité avant la fusion.

## 7. Étapes et lots

| Étape | Lot | Contenu | Taille |
|---|---|---|---|
| **0. Essai** | | une page d'essai sur de vraies télévisions, une Samsung et une LG : image, plein écran, veille, délai. Aucun code de Planner | S |
| **1. Première version** | Serveur | codes, projections, images provisoires, commandes ; migration 0148 | L |
| | Écran | la page légère, à part du site | M |
| | Téléphone | « Projeter », la préparation des pages, la télécommande, pour le prof et l'étudiant | L |
| **2. La classe à l'écran** | | minuteur, tirage au sort, groupes et quiz envoyés à l'écran ; notes et miniatures ; PowerPoint | L |
| **3. Sans Internet** | | application Android TV, puis Samsung et LG selon les écoles | XL |

L'étape 0 passe en premier. Si une télévision courante ne sait pas garder la page ouverte ou en plein écran, le choix de la question 1 se revoit avant d'écrire le serveur.

L'étape 2 est ce qu'un outil de projection ordinaire n'a pas : le tirage au sort ou le minuteur du prof s'affiche devant toute la classe.

## 8. Selon l'équipement (EP-18)

| Salle | Ce que fait le prof |
|---|---|
| Sans écran | rien ne change : il partage le support dans la classe ou l'imprime |
| Un projecteur et un ordinateur | il ouvre l'adresse sur l'ordinateur, puis pilote depuis son téléphone |
| Une télévision Samsung ou LG | la même adresse, dans le navigateur de la télévision |
| Une télévision Android | un navigateur à installer, ou l'application de l'étape 3 |
| Connexion faible | une page est une seule image ; son poids se mesure à l'étape 0 (EP-19) |

## 9. Hors de cette version

Vidéo et son, annotations à l'écran, plusieurs écrans à la fois, vente séparée du module.
