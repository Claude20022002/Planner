# Session du 2026-12-26, reprise les 28 et 29 · QJE-14c · `feat/qje-14c-reponses`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | QUI |
| Dossier de travail | `..\travaux-planner\qje-14c-reponses` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Coder QJE-14c : un étudiant répond à un questionnaire non noté, l'auteur en lit la synthèse.

## Plan

[qje-14c-reponses.md](../conception/jeux/qje-14c-reponses.md), validé par le chef le 26 déc.

## Fait

- `61d1de077` : § 4.3 du plan (place de « À remplir », après MOB-24 lot A).
- `d95fe4308` : migration 0085 et modèles.
- `ba193a32a` : règles partagées (réponse, chemin, dates).
- `d613ce8e3` : ouvrir, répondre, synthèse, notifications.
- `f601b9e7d` : effacement à 12 mois et à l'anonymisation d'un compte.
- `ec8cb2641` : contrat de la synthèse précisé (§ 4.4), § 5 complété.
- Puis trois commits : date limite rendue avec chaque ouverture ; l'étudiant répond sur le site ; ouverture, synthèse et parcours.
- `042180d8c` : réouverture bornée par la limite de six mois, nombres dans la langue, participation sans pluriel.
- `f9bdd132e` : parcours corrigé, coins et contour de focus d'« À remplir », trait en double sous la dernière ouverture.
- `6d7e1a645` : coins et contour de focus de « Mes résultats ».
- **28 déc., après la fusion de #710** : `main` (24a19fd62) réunie. Un seul conflit, `sessions.js`, les deux côtés gardés (`refuserCopieNotee` avant le cas du direct). `participations.js` compte aussi `ReponseAnonyme` ; `participationsQuiz.test.js` le prouve. Le test d'intégration de la garde n'a pas changé, seul son commentaire.
- `6ca484baa` (28 déc.) : contrôle strict des entrées, règle du chef du même jour. `entreesQuestionnaire.js` : champs acceptés et types, route par route ; une réponse à une question absente est refusée (§ 4.2 du plan) ; un nombre s'écrit en décimal ordinaire ; identifiants et filtres d'adresse mal écrits refusés. Un test par refus.
- `75c57d141` : `main` (efa2967ea) et le correctif du téléphone (#735) réunis, sans conflit.
- `45c5473cc` : `reglages` donné au questionnaire que fabrique `questionnairesConservation.test.js`.
- `01f2c4861` : `main` (d1948ba94) réunie, sans conflit de texte.
- Puis « À remplir » replacé : #725 donne à l'étudiant une nouvelle page de cours, et le questionnaire n'y paraissait plus, alors que la notification y mène : une régression, trouvée en relisant la réunion. Il est maintenant dans le Flux, sous la prochaine séance ; `EspaceClasse.jsx`, réservé au prof, redevient celui de `main`.
- Migration 0085, à la demande de la coordination : `down` refuse, sans rien toucher, dès qu'une réponse ou une participation anonyme existe ; vide, il descend comme avant. `up` arrêté au milieu se rejoue. Tests : `tests/unit/migration0085.test.js` (sans base) et trois cas dans `questionnairesAnonymat.test.js`.
- 29 déc. : `main` (7d37e6733, #736 à #746 comprises) réunie, sans conflit. Un seul fichier commun, `services/studio/sessions.js` : le contrôle du champ `essai` (#736) passe avant l'ouverture d'un questionnaire.

## Vérifié

- Syntaxe de tous les fichiers (`node --check` ; esbuild pour le JSX) et contrôle du hook de commit : aucune erreur.
- Relecture du serveur (sécurité et données) par la coordination à `58338c517`, le 29 déc. : code bon, rien à y changer ; un point à corriger dans la documentation, le registre des traitements (T-11), fait dans le commit suivant.
- Cette session n'a lancé aucun test, faute de mémoire (0,9 Go libre, seuil de 1,5). La coordination a lancé `questionnaires.test.js` et `repondreQuestionnaire.test.js` : 10 sur 10.
- **CI de #709 à `be7bf59ad`**, lue par la coordination : unitaires du serveur 2150 sur 2150 ; intégration, lot 1 : 595 sur 595 ; lot 2 : 581 passés, 4 ignorés, **1 échec, attendu** (la garde de suppression) ; site, mobile et compilation verts.
- **Le lot 3 d'intégration n'a pas tourné** : le job s'arrête au premier lot en échec. Ses suites ne sont pas vertes ; on le saura une fois la garde en place, après la fusion de #710.
- Parcours Playwright à `be7bf59ad` : 217 passés, 1 échec, 1 instable, 3 ignorés, 3 non lancés. L'échec et l'instable sont dans `questionnaire.spec.cjs`, et viennent du test : « Se déconnecter » cherché sur `/applications`, où il est rangé derrière « Votre compte » ; titre en double au second essai. Les deux premiers tests du fichier passent. Corrigé dans `f9bdd132e`.
- **CI de #709 à `f9bdd132e`**, lue par la coordination : parcours, 222 passés, 3 ignorés, aucun échec ; les cinq de `questionnaire.spec.cjs` passent du premier coup (poste partagé, synthèse, anglais et arabe compris). Unitaires du serveur 2151 sur 2151 ; intégration, lot 1 : 595 sur 595 ; lot 2 : 581 passés, 4 ignorés, et le seul échec attendu (la garde). Le lot 3 n'a toujours pas tourné.
- **28 déc., après la réunion de `main`**, sur le poste, sans base : 191 tests du serveur sur 191 (participations, résultats du direct, règles et synthèse des questionnaires, architecture, habilitations, lectures de l'enseignant) ; 30 du site sur 30 (textes, répondre, passation en direct, jours du parcours) ; ESLint, 0 erreur sur `backend` et `frontend/src` ; neutralité verte. Tests d'intégration et parcours : pas relancés ici, à lire en CI.
- **Mutations sans base** (28 déc.) : 58 tests verts sans mutation, puis huit gardes retirées une à une, et le test prévu échoue à chaque fois : seuil (passation, question, ligne de grille, valeur 3), pas de synthèse avant la fermeture, réponses hors chemin écartées, obligatoires du seul chemin, suppression.
- **Entrées** (28 déc.) : 206 tests du serveur sur 206 et 10 du site sur 10 avant la réunion ; routes déclarées, entrées et architecture relancées après. ESLint, 0 erreur sur `backend` ; neutralité verte. `questionnairesEntrees.test.js` demande MySQL : pas lancé ce jour-là.
- **CI de `5127d578d`** (28 déc.), avant le contrôle des entrées : sans base, 2322 passés ; intégration, lot 1 : 609 ; lot 2 : 602, dont la garde de suppression ; lot 3, lu pour la première fois : 716 passés, **4 échecs**, tous dans `questionnairesConservation.test.js`. Parcours : 222 passés, 3 ignorés. « Test Mobile » rouge par `main`, corrigé par #735.
- Cause des 4 échecs : le test crée son questionnaire sans `reglages`, colonne obligatoire. Les deux écritures du code passent par `lireReglages`, qui rend toujours un objet : aucune route ne peut créer un questionnaire sans réglages. À confirmer en CI.
- **29 déc., avant de réunir `main`**, sur le poste, sans base : 157 tests du serveur sur 157 (migration 0085, participations, résultats du direct, entrées, réponses, sections, synthèse et types des questionnaires, architecture, routes déclarées) ; 70 du site sur 70 (cours de l'étudiant, studio, textes). ESLint, 0 erreur sur `frontend/src`, et sur les migrations, services, routes et tests unitaires du serveur ; neutralité verte. Les trois cas de la 0085 dans `questionnairesAnonymat.test.js` demandent MySQL : pas joués à ce moment-là.
- **29 déc., `main` réunie**, sur le poste : tout le serveur sans base, 2488 sur 2488 ; tout le site sans navigateur, 652 sur 652 ; ESLint, 0 erreur sur `backend` entier et `frontend/src` ; neutralité verte. Tests d'intégration et parcours : pas relancés ici.
- **29 déc., après les skills**, sur le poste : tests ciblés du site (traductions, répondre, cours de l'étudiant, éditeur du studio), 70 sur 70 ; ESLint sur `frontend/src` et le parcours, 0 erreur ; neutralité verte. `backend/` et `shared/` n'ont pas changé.
- **29 déc., avec MySQL**, sur une base jetable, au signal de la coordination : `questionnairesEntrees` 5 sur 5 ; `questionnairesConservation` 4 sur 4 ; `questionnairesAnonymat` 11 sur 11, dont les trois cas de la 0085 ; `questionnairesReponses` 13 sur 13. `questionnairesNotifications` et `questionnairesNature` : arrêtés avant leur résultat, faute de mémoire sur le poste ; à lire en CI.
- Clients lus : le site et le téléphone n'envoient à ces routes que des champs de la liste permise.
- Lu : aucune migration arrivée par `main` ne touche les tables du studio, donc la descente de 0085 puis 0084 ne devrait pas en être gênée ; aucun appel à l'ancien `refuserSessionReelle`.
- Aucun écran n'a été vu dans un navigateur. Restent à vérifier par mutation, avec MySQL : classe, double envoi, purge.

## Skills appliqués

Le 29 déc., sur les fichiers du site de cette branche. Le serveur et `shared/` n'ont pas été touchés, la coordination les relit.

- `unslop` : textes en phrases entières, sans deux-points au milieu, dans les trois langues ; « Named » en anglais partout, au lieu de deux mots pour la même chose. Sans réseau, l'écran dit que les réponses restent dans la page.
- `impeccable` : quand la lecture échoue, « Réessayer » dans la page de réponse et dans le choix de la classe ; signe d'attente pendant le chargement des ouvertures et des classes ; « Envoi en cours… », « Ouverture… » et « Enregistrement… » dans les boutons. Son détecteur automatique n'a pas pu servir : son module est absent du poste. Les écrans ont été relus à la main.
- `modern-web-guidance` : guides des formulaires, des fenêtres et des erreurs annoncées. Groupes de champs, erreurs liées à leur question et focus sur la première erreur les suivaient déjà.
- `conception-mobile` : ne sert pas, aucun écran du téléphone dans cette branche.
- Grille du § 9 de `regles-interface.md` : boutons et cases des fenêtres à 44 px de haut au moins ; tableaux, listes et flèche de retour de la synthèse dans le sens de lecture, pour l'arabe.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Numéro d'annexe ADM-01 de la route de synthèse | aucun : renvoi au § 4.5 du plan | fermée (coordination, 26 déc.) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QJE-14c → codée (serveur et site), réunie avec `main` (7d37e6733) le 29 déc. ; CI de cette tête à lire.
- La garde de suppression est en place : le test de `questionnairesAnonymat.test.js` qui échouait exprès passe en CI.
- Écarts avec le plan : le § 5 est à jour des fichiers ajoutés. « À remplir » se filtre par module seul, sans filtre de groupe (le groupe est déjà celui de l'étudiant).
- Défaut antérieur à 14c, corrigé ici à la demande de la coordination (27 déc.) : dans `frontend/src/pages/studio/Quiz.jsx`, le fond des lignes de « Mes résultats » dépassait des coins arrondis du cadre. Contour de focus passé à l'intérieur, sinon le cadre le couperait. ESLint sans erreur le 28 déc., pas encore passé en CI ni vu à l'écran.
- Deux jonctions vers `adm-01d-navigation`, `backend\node_modules` et `frontend\node_modules` (celle-ci depuis le 28 déc.) : les retirer (`cmd /c rmdir`) avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Lire la CI de cette tête : `questionnairesNotifications`, `questionnairesNature` et le parcours `questionnaire.spec.cjs`, qui passe maintenant par la page du cours.
2. Vérifier par mutation, avec MySQL et au signal de la coordination : classe, double envoi, purge. Les autres gardes sont faites.
3. Voir les écrans à 390 et 1440 px, en français, anglais et arabe ; mesurer le poids des pages pour la PR.
4. Fusion par le chef, une fois la CI verte et la correction du registre relue.
5. Après #702 : « À remplir » sur le téléphone.
6. 14c-2 (sections en pages dans un quiz noté), dans une autre PR.

## Commandes pour le chef de projet

La coordination pousse la branche et tient la PR en brouillon ; rien à lancer pour l'instant.

## Prompt de reprise

```text
Tu reprends QJE-14c (réponses aux questionnaires non notés) du chantier QUI, sur la branche feat/qje-14c-reponses,
dans le dossier ..\travaux-planner\qje-14c-reponses.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/jeux/qje-14c-reponses.md et cette fiche (docs/sessions/2026-12-26-feat-qje-14c-reponses.md).
Fait : serveur (migration 0085, réponses, synthèse, notifications, purge) et site, tests écrits.
main réunie le 29 déc. (7d37e6733) ; la garde de suppression compte les réponses anonymes ; contrôle strict des entrées ;
« À remplir » dans le Flux du cours de l'étudiant.
Reste : CI de la tête (questionnairesNotifications, questionnairesNature, parcours questionnaire), mutations avec MySQL (classe, double envoi, purge), écrans vus et poids,
fusion par le chef ; puis le téléphone.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
