# Session du 31 décembre 2026 (2) · Coordination de VS Code · `doc/coordination-2026-12-30-vscode`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordinateur de VS Code |
| Chantier | EDT, studio seul (EDT-09) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Étape 3b du studio seul : la base fictive. Le chef a ajouté le plein écran, le zoom à deux doigts et la vérification de tous les écrans.

## Fait

- Étape 3b codée et vérifiée, demandes du chef faites. Détail dans la fiche `2026-12-31-feat-edt-09-accueil-apercus-3.md` de la branche du studio.
- École complète acceptée par le chef. Étape 4 prête : recette, mode d'emploi, feuille de retours. Plan d'une Cybel avec une vraie IA, au visa. Fiche `…-accueil-apercus-4.md`.
- `suivi.md` et `decisions.md` à jour.

## Vérifié

654 tests, ESLint, compilation, dix-huit parcours, douze tâches de recette, mesures de durée sur l'école complète. Le geste à deux doigts n'a pas été essayé sur un vrai pavé tactile.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Plein écran du studio seul : tout l'écran, ou dans la fenêtre comme choisi le 23 décembre ? Proposition : tout l'écran | | ouverte, chef |
| 2 | L'école peut-elle fournir les disponibilités des enseignants ? Proposition : garder les fictives en attendant | | ouverte, chef |
| 3 | L'audit de sécurité, dont le chef a le prompt, est-il lancé ? | | ouverte, chef |

## État laissé

- La base du conteneur `planner_essai_studio` est intacte. Le conteneur est arrêté ; le studio n'en a plus besoin.
- Le serveur de l'essai (port 5195) peut s'arrêter avec la session. Commande pour le relancer dans le LIRE-MOI de l'essai.

## Reste à faire, dans l'ordre

1. Visa du plan de Cybel, puis son code.
2. Essai des planificateurs avec la feuille de retours (étape 4, prête).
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
  et docs/sessions/2026-12-31-doc-coordination-2026-12-30-vscode-2.md ;
- dans travaux-planner\edt-09-accueil-apercus (branche feat/edt-09-accueil-apercus, locale) :
  docs/conception/emploi-du-temps/edt-09-studio-seul.md, edt-09-studio-base-fictive.md, edt-09-studio-plein-ecran-zoom.md
  et docs/sessions/2026-12-31-feat-edt-09-accueil-apercus-4.md ;
- travaux-planner\etudes-hors-depot\essai-studio-seul-2026-12-30\LIRE-MOI.md (compiler, tester, montrer).
Lance ListAgents avant tout commit : une autre session peut être ouverte.

OÙ ON EN EST
Le chef a accepté l'école complète le 31 décembre. L'étape 4 est prête : docs/recette/studio-seul-recette.md, mode d'emploi,
feuille de retours (branche du studio). Tout est visible sur http://localhost:5195/.
Il veut une Cybel avec une vraie IA, qui agisse dans tout le studio, et fournira la clé. Le plan est écrit :
docs/conception/emploi-du-temps/edt-09-studio-cybel-ia.md (branche du studio), au visa.

À FAIRE, DANS L'ORDRE
1. Obtenir le visa du plan de Cybel et les réponses à ses cinq questions. Aucun code avant.
2. Ses étapes 1 à 3 avec un faux modèle, puis la clé du chef : fichier hors du dépôt, jamais lu ni affiché.
3. Essai des planificateurs, après la relecture de l'équipe 6. Avant toute PR du studio : seconde lecture de sécurité de a43edda17.

EN ATTENTE DU CHEF
- Plein écran : tout l'écran (proposé et en place) ou dans la fenêtre, comme choisi le 23 décembre.
- Les vraies disponibilités des enseignants, à demander à l'école. En attendant, elles restent fictives.
- L'audit de sécurité, dont il a déjà le prompt.

RÈGLES
- Rien du studio dans main avant un essai local complet accepté par le chef. Cybel reste simulée jusqu'au visa de son plan.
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
