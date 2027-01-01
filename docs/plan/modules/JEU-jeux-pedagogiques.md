# JEU · Jeux pédagogiques

**Objet** : les jeux livrés avec Planner, où l'élève réussit des défis que vérifie un moteur, avec des niveaux et de l'expérience :
- le terminal Linux ;
- les dix simulations à défis ;
- les jeux nouveaux de l'atelier (QJE-18) ;
- plus tard, ceux des créateurs (QJE-05, QJE-08).

On joue sur son téléphone, ou tous ensemble au tableau.

**Module vendu, utilisable seul** (réponse 16 du chef, 4 déc., [parcours et applications](../parcours-et-applications.md)) : l'accès aux jeux que Planner crée est payant ; les quiz, les sondages et le quiz en direct en classe restent gratuits dans l'espace enseignant ([QUI](QUI-quiz.md)). Aucun prix : la vente reste gelée.

Module né le 27 nov. de la séparation des quiz et des jeux (QJE-17, [conception](../../conception/jeux/qje-17-separer-quiz-jeux.md)). **Son nom ne contient pas « quiz »** (décision du chef du 26 nov.). Les quiz sont dans [QUI](QUI-quiz.md), l'IA dans [IAG](IAG-ia.md). **Les fonctions QJE-xx gardent leur numéro** ; une fonction nouvelle prend le code `JEU-` (table de correspondance : [README](../README.md), § 1).

**Hors module** :
- les quiz, même ceux qui se lancent en classe (QUI) ;
- les devoirs (COU, à leur retour).

**Tables possédées** :
- `JeuModule` (`JeuxModules`, avec `but` et `notion`, migration 0030) ;
- `JeuProfil` ;
- `JeuProgression` ;
- `JeuEtatDefi` (`JeuxEtatsDefis`, migration 0082 : échecs et solution vue par défi) ;
- `sessionsJeu` (jeux lancés en classe).

**Identifiant technique** : `jeux` (logo, teinte `app-jeux`, catalogue de l'application, futur registre de VEN-01) ; `jeuxPedagogiques` sur le site, segment `jeux-pedagogiques`.

## Ce qui existe

- **Jeux** :
  - fichiers : `jeuxRoutes`, `sessionJeuRoutes`, `shared/jeux`, `shared/simulations`, `shared/terminal` (jeu du terminal Linux) ; écrans `pages/jeux/*` ; dans l'application, les écrans `jeux`, `terminal`, `simulation` et `jeu-direct` ;
  - **terminal Linux** : recherche à coût borné, tailles et calcul d'une partie limités (`shared/terminal/limites.js` et `motif.js`), 120 réussites envoyées par quart d'heure et par compte ;
  - dix simulations, trente défis (branche `jeux-pedagogique` fusionnée par QJE-04, #196) ;
  - **Robot Route se joue aussi au tableau** (EP-18) : session collective, programme de classe saisi par l'enseignant ; les élèves ne rejoignent pas par le code (409) ;
  - **suivi d'un jeu dans un module** (`services/jeux/suivi.js`) : un prof voit les étudiants de ses classes et de leurs sous-groupes, remplacements compris ; le responsable de la filière voit tout le module ([conception](../../conception/jeux/qje-corrige-des-quiz.md), § 4.6) ;
  - **unité des défis** (M-11, #283, fusionnée) : les consignes et les bilans comptent en crédits. Les montants ne changent pas.
- **Catalogue du prof, sur ordinateur** (MOB-25 lot C, [plan](../../conception/application/mob-25-espace-du-prof.md), § 4.6 ; codé, pas encore fusionné) : sur `/jeux`, un jeu de la semaine, « Reprendre », un rayon par domaine, une recherche et une fiche par jeu. Un jeu ajouté au catalogue avec son image `shared/jeux/images/<code>.webp` paraît seul dans son rayon ; son accroche s'écrit dans `shared/jeux/accroches.js`, commun au téléphone et au site. L'étudiant reste renvoyé vers « Quiz ».
- **Vue par module** : `activiteRoutes` (`GET /api/activites`) regroupe encore les quiz en cours, les devoirs et les jeux par module. Seul l'écran mobile « Activités » la lit. QJE-17 la garde telle quelle jusqu'à l'étape 17g.
- **Encore mêlé aux quiz** jusqu'aux étapes 17c à 17g de QJE-17 : la page web « Activités » (`/jeux`), l'écran mobile « Activités », la page « Quiz et jeux » du site et son onglet « Bibliothèque des jeux », le logo `activites`.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui (question 16).
- **Scolarité, administration** : allumer les jeux de Planner (terminal, simulations à défis, atelier) pour l'école.
- **Enseignant** : lancer un jeu au tableau ; suivre la progression de sa classe.
- **Étudiant** : jouer sur son téléphone, réussir des défis, voir sa progression.
- **Parent** : —

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| QJE-04 | Fusion de `jeux-pedagogique` et ses quatre corrections ; entrée des jeux par scan ou depuis le module (contrat [jeux-pedagogiques](../../conception/jeux/jeux-pedagogiques.md)) | JC-0 | libre | M | — | fait (#196, 18 nov.) ; migration 0082 écrite, à appliquer au prochain déploiement |
| QJE-05 | Service des jeux à part, avec des gabarits ; jeux maison ; bibliothèque des jeux plus belle | JC-1, JC-2, JC-5 | libre | L + M + M | QJE-04 | à faire |
| QJE-08 | Créateurs de jeux et leur rémunération | JC-3, JC-4, JC-6, RC-1 à RC-4 | — | — | vente | gelé |
| QJE-15 | Chaque jeu du catalogue (le terminal et les dix simulations) a un ou plusieurs cycles et un domaine ; le web, le mobile et le site les rangent dans le même ordre, avec une image et une accroche. Les quiz du Studio n'y entrent pas. Le nom du module des jeux est fixé par QJE-17 ([conception](../../conception/jeux/qje-15-jeux-par-niveau.md)) | — | libre (exception hors chantier, 18 nov.) | M | VIT-10 | questions 1, 2, 5 et 6 visées (28 nov.) ; catalogue, mobile et bibliothèque du site écrits ; le web attend #229 ; illustrations « Atelier isométrique » de Codex à intégrer |
| QJE-17 | Séparer les quiz et les jeux partout : site, application (web et mobile), offre, plan ; le module des jeux ne porte pas le nom « quiz » (décision du chef du 26 nov. ; numéro corrigé le 27 nov., QJE-16 étant l'interrupteur de l'IA) | — | libre | L, en étapes 17a à 17g | — | plan validé par le chef le 27 nov. ([conception](../../conception/jeux/qje-17-separer-quiz-jeux.md)) ; 17a (ce découpage du plan et l'offre) en cours |
| QJE-18 | L'atelier des jeux : de nouveaux jeux par matière, sur des mécaniques éprouvées par les plateformes de jeux pédagogiques les plus jouées (jamais la copie d'un jeu), conçus un à un, chacun avec son image (Codex) ; étude et catalogue d'abord (demande du chef du 27 nov.) | — | libre | M, puis S ou M par jeu | QJE-15 (champs `cycles`, `domaine`, image) | étude validée par le chef le 28 nov. ([étude](../../conception/jeux/qje-18-atelier-jeux.md)) : onze jeux, trois pour commencer ; J1 Le Courrier du port : fiche du jeu au chef ([mission](../missions/qje-18-atelier-jeux.md)) |
| JEU-01 | **Rejeu au tableau des simulations** : le mode `collectif` pour les dix simulations et les jeux de l'atelier, générique puisque toutes leurs réponses sont des vecteurs courts (EP-18, contexte A) ; plan de conception à écrire | — | plus tard | M | QJE-18 (premiers jeux) | à faire, plus tard : inscrite sur la décision du chef du 28 nov. (étude de QJE-18, question 9) |

QJE-09 (défis Linux *dans un quiz*) est rangée dans [QUI](QUI-quiz.md) : c'est une question de quiz, qui dépend du terminal de QJE-04.

## Critères de « terminé »

- **QJE-04** : un jeu envoie une réponse, jamais un score : le score est calculé par le serveur. Un test le prouve.
- **QJE-15** : les onze jeux portent le cycle et la filière validés par le chef ; un cycle ou une filière sans jeu ne s'affiche pas ; `Jeux.jsx` repasse sous 300 lignes.
- **QJE-17** :
  - aucun texte du site ni de l'application ne réunit les quiz et les jeux sous un seul nom ; un test de garde le prouve ;
  - deux pages, deux tuiles et deux logos sur le site ;
  - deux entrées dans l'application ;
  - deux modules vendables, n° 4 et n° 18 de l'étude 15 ;
  - aucune route ni donnée cassée.

## Références

- [Contrat des jeux](../../conception/jeux/jeux-pedagogiques.md)
- [Conception de QJE-17](../../conception/jeux/qje-17-separer-quiz-jeux.md)
- Archives : [jeux et créateurs](../../archives/plans/planner-multi-etablissements/07-jeux-createurs.md)
