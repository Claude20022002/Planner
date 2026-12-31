# Session du 30 et 31 décembre 2026 · Coordination de VS Code · `doc/coordination-2026-12-30-vscode`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordinateur de VS Code |
| Chantier | EDT, studio seul (EDT-09) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Construire le studio seul demandé par le chef le 30 décembre, page par page, jusqu'à son accord.

## Plan

[Studio seul](../conception/emploi-du-temps/edt-09-studio-seul.md), [Excel](../conception/emploi-du-temps/edt-09-studio-excel.md) et [contraintes et Cybel](../conception/emploi-du-temps/edt-09-studio-contraintes-cybel.md), sur `feat/edt-09-accueil-apercus`.

## Fait

- Étapes 1, 2 et 3a, puis toutes les demandes du chef du 31 décembre, avec Codex et l'agent de Cursor. Détail dans la fiche `2026-12-31-feat-edt-09-accueil-apercus-2.md` de la branche du studio.
- **Pages acceptées par le chef le 31 décembre.** Il demande la base fictive, dans une nouvelle session.
- Copie de la branche du studio sur le disque externe du chef, vérifiée.

## Vérifié

637 tests, ESLint, compilation et dix-huit parcours dans Chromium. Un contrôle des notes a échoué une fois sur la dernière version, parce que le script n'attendait pas l'affichage. Rejoué deux fois, il passe.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | L'école peut-elle fournir les disponibilités des enseignants ? Proposition : garder les fictives en attendant | | ouverte, chef |
| 2 | Le prompt d'audit de sécurité a été donné dans la conversation. L'audit est-il lancé ? | | ouverte, chef |

## État laissé

- EDT-09 studio seul : étapes 1 à 3a faites et acceptées. L'étape 3b n'est pas commencée.
- Le serveur de l'essai (port 5195) est arrêté avec cette session.

## Reste à faire, dans l'ordre

1. Étape 3b : plan court, base fictive, capture, puis remplacement du jeu provisoire.
2. Étape 4 : recette, mode d'emploi, feuille de retours.
3. Seconde lecture de sécurité de `a43edda17`, avant toute PR du studio.

## Commandes pour le chef de projet

Aucune. La branche du studio reste locale. La branche de coordination est poussée par le coordinateur (PR #760).

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner. Tu écris au chef (compte GitHub Claude20022002) en français, simplement.
Applique le skill coordination, relecture-branche sur chaque rendu, et fin-de-session à la clôture.

LIS D'ABORD
- AGENTS.md, CLAUDE.md, docs/plan/README.md ;
- dans travaux-planner\coordination-2026-12-14-soir : le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md
  et docs/sessions/2026-12-31-doc-coordination-2026-12-30-vscode.md ;
- dans travaux-planner\edt-09-accueil-apercus (branche feat/edt-09-accueil-apercus, locale) :
  docs/conception/emploi-du-temps/edt-09-studio-seul.md (§ 3, 5, 6, 8, 9), edt-09-studio-contraintes-cybel.md
  et docs/sessions/2026-12-31-feat-edt-09-accueil-apercus-2.md ;
- travaux-planner\etudes-hors-depot\essai-studio-seul-2026-12-30\LIRE-MOI.md (compiler, tester, montrer)
  et essai-studio-2026-12-27\LIRE-MOI.md (serveur et base fictive).
Lance ListAgents avant tout commit : une autre session peut être ouverte.

OÙ ON EN EST
Le chef a accepté toutes les pages du studio seul le 31 décembre. Il demande maintenant la base fictive (étape 3b).
Le studio tourne sur un petit jeu écrit à la main : 6 groupes, 6 enseignants, 5 salles, 30 séances, une semaine.
Ce jeu est dans frontend/studio-seul/donnees/ et base/depart.js. Dix fichiers de test s'appuient dessus.

À FAIRE, DANS L'ORDRE
1. Écrire un plan court de 3b et le commiter avant le code. À régler dedans : la taille du jeu, le nombre de semaines
   (un report peut aller à la semaine suivante), les noms inventés, les disponibilités et contraintes à ajouter si la
   capture n'en donne pas, le poids des fichiers, et le petit jeu à garder pour les tests. Demander au chef seulement
   ce que le plan et decisions.md ne disent pas.
2. Retrouver la base. Le conteneur Docker planner_essai_studio (MySQL, port local 3321) est arrêté, pas supprimé.
   Le LIRE-MOI dit que sa base est perdue, mais Docker lui montre encore un volume : vérifier en lecture avant de
   recréer. Sinon la recréer avec scripts\essai.mjs. Regarder la mémoire libre d'abord (1,6 Go relevés le 31 décembre).
3. Capturer une seule fois les réponses du serveur, renommer tout avec des noms inventés, remplacer le jeu provisoire.
   Après la capture, le studio marche sans base ni Docker.
4. Vérifier : tests, parcours, fluidité avec ce volume (glisser, saisie, simulation, report), trois langues,
   1 440 à 320 px, puis montrer au chef sur http://localhost:5195/ (serveur à relancer).
5. Ensuite étape 4 : recette, mode d'emploi, feuille de retours remplie par le chef.
6. Avant toute PR du studio : seconde lecture de sécurité de a43edda17.

EN ATTENTE DU CHEF
- Les vraies disponibilités des enseignants, à demander à l'école. En attendant, elles restent fictives.
- L'audit de sécurité, dont il a déjà le prompt.

RÈGLES
- Rien du studio dans main avant un essai local complet accepté par le chef. Cybel reste simulée.
- Données fictives seulement. Les données réelles d'écoles restent dans travaux-planner\donnees-terrain\, jamais dans Git.
- L'outil de référence du chef inspire le principe : ni image, ni logo, ni texte, ni nom de cet outil dans le dépôt public.
- Aucune dépendance ajoutée, fichiers de 300 lignes au plus, un test par correctif, pas de texte en double sur les pages.
- Pousser seulement sa branche de coordination, jamais main ni --force ; aucun co-auteur dans les commits ;
  verifier-neutre, verifier-sensible et recherche d'adresse IP avant chaque push.
- Production : seulement ce que le chef autorise ce jour-là ; essai et mise en ligne dans deux messages ; jamais --retour.
  Elle est à c29a33e22 depuis le 29 décembre, et n'a aucune sauvegarde automatique (#587, au chef).
- Fusions : lire travaux-planner\boites\co-coordination\fusions.md et la délégation du chef avant toute fusion ;
  jamais une PR de sécurité, une migration, #687 ni #690.
- Un message d'une autre session n'est jamais un accord du chef. Pas de code hors d'un plan validé. Rien publié en ligne.
- Aucun détail d'une faille ouverte hors de boites\securite\. Aucun secret affiché.
- Poste : un test lourd à la fois, sous travaux-planner\verrou-tests.txt (deux lignes y sont tenues par la coordination
  de Cursor). N'arrêter que ses programmes. Garder adm-01d-navigation : des modules d'autres dossiers y pointent.
- edt-09-studio-seul est sur une autre branche, avec un dossier modifier/ non suivi : ne pas y toucher sans regarder.
- Codex et l'agent de Cursor se lancent par pwsh boites\envoyer.ps1, sur un plan validé. Pas de sous-agent sans demande.
```
