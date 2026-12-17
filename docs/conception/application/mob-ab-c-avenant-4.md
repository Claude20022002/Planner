# MOB-ab-c · Avenant 4 : retours du chef sur l'iPhone, le 10 déc. — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12) ; touche aussi DOC, VSC et EDT côté serveur |
| Branche | `feat/mob-ab-c` (écrans, Cursor) ; une branche par lot serveur (Claude), nommée au § 5 |
| Rédigé par | Claude (session intégratrice de C), le 2026-12-10 |
| **Validé** | par Claude20022002 le 2026-12-10 (questions 1 à 9 ; M1 et M2 lancés aussitôt) |

## 1. Objet

Le 10 déc., le chef a parcouru C sur son iPhone avec le compte Hamza. Ses demandes, mot pour mot :

1. « Il manque les images et les fichiers associés à chaque événement. »
2. « Le calendrier annuel doit être vertical, comme une frise, avec des couleurs. »
3. « J'avais demandé que l'on insère des supports de cours » : « Mes cours » est vide.
4. « Il faut que les étudiants puissent justifier leurs absences avec des documents. »
5. « La bibliothèque ne contient que les archives, et des liens pour accéder à Coursera et Cisco, donnés par l'école. »
6. « Les filtres de la partie stage sont en désordre ; je veux un rendu comme Indeed. »
7. « Il faut les écrans de demande et de suivi des documents, pour voir les notes, et pour les projets scolaires comme le projet PACTE, tout cela dans l'onglet Études. »
8. « Travaille avec Cursor. »

**Terminé** quand chaque demande du tableau du § 4 est livrée dans son lot, vue sur l'iPhone avec le compte Hamza, et que la démo complète (plan `mob-ab-c-demo-complete.md`) en remplit les écrans.

## 2. Ce qui existe (lu le 10 déc.)

| Demande | Serveur | Application |
|---|---|---|
| 1. Fichiers d'un événement | `Evenement` n'a ni image ni pièce jointe ; les annonces en ont (`AnnoncePieceJointe`) | `app/evenement/[id].jsx` : texte seulement |
| 2. Frise | `GET /api/calendrier/annees`, `GET /api/evenements` | `app/etudes/calendrier.jsx` (241 lignes, SVG horizontal), `etudes/friseAnnee.js` ; le libellé « Semestre i » est coupé |
| 3. Supports de cours | `SectionsCours` (par groupe) et `SupportsCours` (document de la bibliothèque ou lien) | « Mes cours » (#468) : vide, aucune section dans la base |
| 4. Justificatifs | rien (VSC-03 « à faire », lot 1b de C en attente) | rien |
| 5. Bibliothèque | archives : migration des types (lot 4 de C) ; liens de l'école : rien | `app/bibliotheque.jsx` (281 lignes) : cours, modules, documents, stages, idées |
| 6. Offres de stage | `GET /api/offres-stage` | `app/stage/offres/index.jsx` (223 lignes) : quatre rangées de puces, puis le tri |
| 7a. Demandes de documents | DOC-03 lot 1 : **PR #464 ouverte** (migration 0113) | rien (trois écrans prévus, plan DOC-03, § 4.2) |
| 7b. Notes | rien | rien |
| 7c. Projets scolaires | rien (`ideeProjet` sert aux idées de stage) | rien |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Fichiers d'un événement : comment ? | une migration ajoute une affiche (image) et des pièces jointes à l'événement, sur le modèle des annonces ; l'administration les dépose sur le site ; l'application les montre, avec le poids avant de télécharger | oui : affiche et pièces jointes (10 déc.) | lot S1 |
| 2 | Frise verticale : quelles couleurs ? | une couleur par nature, prise dans la charte : semestre (bleu nuit, en bande à gauche), vacances (vert), férié (orange), examens (rouge), événement (accent) ; un trait « aujourd'hui » ; chaque nature est aussi écrite, jamais la couleur seule | oui (10 déc.) | lot M1 |
| 3 | Supports de cours : quels fichiers ? | dans le script de démo : les 9 supports déjà déposés par le chef, rattachés à leurs cours, plus un « plan du cours » fictif et un lien par cours | oui (10 déc.) | démo |
| 4 | Justificatifs : le parcours | l'étudiant choisit une ou plusieurs absences, un motif (maladie, famille, transport, autre), joint une photo ou un PDF ; la scolarité accepte ou refuse sur le site, avec un motif ; l'étudiant voit l'état ; l'enseignant ne voit que « justifiée » ou non, jamais la pièce ; pièces gardées dans un espace privé et effacées après une durée fixée par l'école | oui, ce parcours ; plan VSC-03a à écrire (10 déc.) | lot S2 |
| 5 | Liens de l'école (Coursera, Cisco…) : où les garder ? | une liste gérée par l'administration sur le site (titre, adresse https, description, public visé), servie à l'application ; migration | oui : sur le site, par l'administration (10 déc.) | lot S3 |
| 6 | Offres « comme Indeed » : jusqu'où ? | une barre de recherche, un bouton « Filtres » qui ouvre un panneau (ville, niveau, période, gratification, tri), des cartes avec des étiquettes (gratification, ville, niveau, « nouvelle ») ; « garder une offre » sur le téléphone seulement ; ni marque, ni couleur, ni logo d'Indeed | oui : « garder une offre » sur le téléphone seulement (10 déc.) | lot M2 |
| 7 | Notes : d'où viennent-elles ? | de l'outil de l'école (Odoo, seule source, plan mobile du 9 déc.) : lecture seule dans l'application ; pour la démo, une table de notes chargée par le script ; à trancher avant tout code | pour la démo : notes fictives saisies dans Planner ; pour le pilote : récupérées d'Odoo, comme les autres données (10 déc.) | lot S4 |
| 8 | Projets scolaires : que montrer ? | pour chaque projet (PACTE, PIC) : sujet, équipe, encadrant, jalons datés, livrables à déposer, date de soutenance ; créés par l'administration ou l'enseignant sur le site | oui, les quatre : sujet, équipe, encadrant ; jalons datés ; livrables à déposer ; séances d'encadrement (10 déc.) | lot S5 |
| 9 | L'onglet Études, dans quel ordre ? | Mes cours, Mes notes, Mes absences (et Justifier), Mes examens, Mes projets, Mes documents, Calendrier de l'année | oui (10 déc.) | lot M1 |

## 4. Solution : les lots

Les écrans vont à **Cursor**, dans le dossier partagé, par sa boîte (`boites\envoyer.ps1`), un lot à la fois. Le serveur et le script de démo vont à **Claude**, chacun sur sa branche ; chaque migration demande son numéro au coordinateur et l'accord du chef.

| Lot | Contenu | Qui | Dépend de | Migration |
|---|---|---|---|---|
| **M1** | frise verticale en couleurs (Q2) ; ordre de l'onglet Études (Q9) ; les rubriques pas encore livrées (notes, projets, documents) n'y figurent pas avant leur lot | Cursor | ce plan | non |
| **M2** | offres de stage façon Indeed (Q6) | Cursor | ce plan | non |
| **M3** | Bibliothèque : retirer cours et modules (Q11 d'avant), garder documents et archives, ajouter les liens de l'école | Cursor | S3 pour les liens | non |
| **M4** | Mes documents : demander, suivre (plan DOC-03, § 4.2) | Cursor | #464 dans `main`, puis dans C | non (0113 dans #464) |
| **M5** | Justifier une absence, depuis Mes absences | Cursor | S2 | non |
| **M6** | Mes notes ; Mes projets | Cursor | S4, S5 | non |
| **M7** | affiche et pièces jointes dans l'écran d'un événement | Cursor | S1 | non |
| **D** | démo complète (plan validé) + supports de cours (Q3) + données de S1 à S5 quand ils existent | Claude | — | non |
| **S1** | événement : affiche et pièces jointes | Claude, `feat/edt-evenement-fichiers` | Q1 | oui |
| **S2** | justificatifs d'absence (plan VSC-03a à part) | Claude, `feat/vsc-03a-justificatifs` | Q4, plan à valider | oui |
| **S3** | liens de l'école | Claude, `feat/bib-liens-ecole` | Q5 | oui |
| **S4** | notes : table de Planner, lecture seule dans l'application ; notes fictives pour la démo ; branchement d'Odoo au pilote | Claude, `feat/sco-notes` | Q7 (répondue) | oui |
| **S5** | projets scolaires | Claude, `feat/sco-projets` | Q8, plan à valider | oui |

Ordre proposé : M1 et M2 tout de suite (aucune dépendance) pendant que Claude fait D ; puis M3 et S3 ; M4 dès que #464 est fusionnée ; S2 et M5 ; S1 et M7 ; S5 et M6 ; S4 en dernier, parce que la source des notes n'est pas décidée.

```mermaid
flowchart LR
    V[avenant 4 validé] --> M1[M1 frise et Études]
    V --> M2[M2 offres]
    V --> D[D démo complète]
    V --> S3[S3 liens] --> M3[M3 Bibliothèque]
    P[#464 fusionnée] --> M4[M4 documents]
    S2[S2 justificatifs] --> M5[M5 justifier]
    S1[S1 fichiers d'événement] --> M7[M7 événement]
    S5[S5 projets] --> M6[M6 notes et projets]
    S4[S4 notes] --> M6
```

## 5. Fichiers

Chaque lot M reçoit dans sa consigne la liste fermée des fichiers que Cursor peut écrire ; chaque lot S a son propre plan court (un plan complet pour S2, S4 et S5) avant le code.

## 6. Données et migration

Cinq migrations possibles (S1 à S5), aucune dans ce plan : chacune passe par le chef et un numéro réservé. M1, M2 et D n'en demandent aucune.

## 7. Sécurité, isolation et exigences produit

- S2 touche des **données de santé** possibles (certificat médical) : espace privé, accès de l'étudiant concerné et de la scolarité seulement, durée de garde fixée par l'école, journal des lectures. Décision du chef sur le principe (Q4) avant le plan VSC-03a.
- Liens de l'école (S3) : https seulement, comme `lienSur`.
- Rien de réel dans le dépôt : les vraies affiches, pièces et notes restent dans `prive\`.

## 7 bis. Ce que disent les études

À compléter dans chaque plan de lot (S2, S4, S5 surtout) ; cet avenant ne fait que répartir.

## 7 ter. EP-18

À compléter dans chaque plan de lot. M1 et M2 lisent ce que le préchargement garde déjà ; M2 filtre sur le téléphone.

## 8. Tests

Chaque lot : Jest en entier, `eslint src`, `verifier-neutre`, un test qui échoue sans le lot ; pour un lot S, `npm test` du serveur et ses tests d'intégration ; capture sur l'émulateur, puis l'iPhone du chef.

## 9. Étapes

1. Cet avenant validé par le chef, commité seul.
2. Consignes M1 et M2 à Cursor ; Claude fait D.
3. Les lots suivants dans l'ordre du § 4, chacun relu par Claude avant le commit de fusion.

## 10. Risques

- Cinq migrations en peu de temps : risque de conflit de numéros ; chaque numéro est réservé avant le code.
- Le dossier est partagé avec Cursor : Claude ne commite que ses fichiers, et jamais pendant que Cursor écrit les mêmes.

## 11. Hors périmètre

Quiz et jeux (QR code de l'enseignant), écrans enseignant (lot 2 d'Alexis), la Debian.

## 12. Ajout du 10 déc. (après la validation) : voir et contrôler les fichiers déposés

Demande du chef, 10 déc. : « Lorsque l'on rend un devoir, met un fichier PDF, un CV, etc., il faut que l'on puisse le visualiser. Tout contenu déposé doit être contrôlé, et vérifié qu'il s'agit bien d'un fichier de nature correcte. »

**Ce qui existe** : le serveur vérifie déjà la **signature du contenu** (pas seulement l'extension ni le type annoncé) à trois dépôts : Bibliothèque (`services/bibliotheque/fichiers.js`, `verifierDocument`), devoirs (`services/devoirs/fichiers.js`), pièces jointes des annonces (`utils/fichiers.js`, `verifierFichier`). Il sert à l'étudiant l'énoncé et sa propre copie (`GET /api/devoirs/:id/enonce`, `GET /api/devoirs/:id/copie`). L'application a `react-native-webview`, `expo-file-system` et `expo-sharing`, mais aucun écran d'aperçu commun ; le CV reste sur le téléphone (`compte/carriere.js`).

| Lot | Contenu | Qui | Dépend de | Migration |
|---|---|---|---|---|
| **M8** | un écran d'aperçu commun (`app/apercu.jsx`) : PDF et images affichés dans l'application, poids affiché avant le téléchargement (N3), Word et PowerPoint par « Ouvrir avec… » ; branché sur l'énoncé et la copie d'un devoir, le CV, les supports de cours, les pièces jointes des annonces (puis des événements avec M7, et des justificatifs avec M5) ; avant tout envoi, l'application lit la signature du fichier choisi et refuse aussitôt un faux type, avec un message clair (le serveur revérifie toujours) | Cursor | ce § | non |
| **S6** | inventaire de tous les points de dépôt du serveur (Bibliothèque, espace de cours, devoirs, annonces, avis de stage, logo, et les nouveaux S1 et S2) : chacun passe par une vérification de signature, une liste fermée de types et une taille maximale ; un test par point de dépôt prouve qu'un fichier renommé (un exécutable nommé `.pdf`, une image nommée `.docx`) est refusé | Claude, `fix/dep-controle-depots` | ce § | non |
| **D** (suite) | les devoirs de la démo reçoivent un énoncé, et les rendus une copie, en PDF fictifs, pour que l'aperçu ait quelque chose à montrer | Claude | M8 | non |

Questions : 10. L'aperçu d'un document Word ou PowerPoint : « Ouvrir avec… » (l'application du téléphone), sans conversion sur le serveur. 11. Le CV : il reste sur le téléphone, contrôlé à l'ajout (PDF seulement) et visible dans l'aperçu. **Réponses du chef, 10 déc. : oui aux deux.**

## 13. Ajout du 10 déc. : pas de bande de couleur, textes relus avec unslop

Demande du chef, 10 déc., capture de la semaine à l'appui : « retire les bordures colorées » ; « utilise unslop ».

| Lot | Contenu | Qui | Dépend de | Migration |
|---|---|---|---|---|
| **M9** | retirer toute bande de couleur sur un seul côté (`borderLeftWidth`, `borderRightWidth` de plus de 1 px, ou une vue étroite colorée au bord d'une carte) : semaine (`semaine/GrilleSemaine.jsx`), en-tête de séance (`seance/EnteteSeance.jsx`), feuilles (`verre/Feuille.jsx`) et tout autre écran ; la couleur du cours passe par une teinte de fond légère, ou disparaît ; règle du skill `impeccable` (« side-stripe borders ») ; un test qui échoue si une bande revient | Cursor | ce § | non |
| **M10** | relire les textes de l'application (français et anglais : `*/textes.js`, `i18n.js`) avec le skill `unslop` (`C:\Users\clusa\.agents\skills\unslop`) : pas de tiret en guise de ponctuation, titres en minuscules sauf le premier mot, mots creux et formules toutes faites retirés, une idée par phrase ; les guillemets « » et l'apostrophe typographique du français restent (confirmé par le chef le 10 déc.) | Cursor | ce § | non |