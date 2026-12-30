# Session du 27 au 30 décembre 2026 · Coordination de VS Code · `doc/coordination-2026-12-30-vscode`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordinateur de VS Code |
| Chantier | EDT, studio de planification (EDT-09) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` (dossier gardé, branche neuve partie de `main`) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Ouverte le 27 décembre à 0 h 55 : mettre en ligne `01500983`, faire avancer le studio et le montrer au chef. Le 30 décembre, demande du chef : lire les rapports de toutes les sessions, donner le prompt de la suivante et clore.

## Plan

Aucun plan de conception : la session coordonne. Plans suivis : `edt-09-style-et-parcours.md` (`doc/edt-09-style-parcours`) et `edt-09-e7-plan-travail.md` (`doc/edt-09-e7-plan-complements`).

## Fait

- Lots D et E du style relus et vus dans un navigateur le 27 décembre (`49aba72e8`).
- E7b et style réunis (`f8007a736`) : 62 tests sur 62 sur MySQL.
- E7c relue en trois étapes, quatre défauts d'écran relevés à l'essai puis corrigés, plafond de la recherche fixé à 800 évaluations.
- Un groupe de quatre séances appliqué contre le vrai serveur, sur données fictives.
- 30 décembre : rapports de toutes les sessions lus, état ci-dessous.

## État des sessions du studio

Aucune autre session Claude Code n'était ouverte dans VS Code le 30 décembre à 21 h 42. Cet état vient des fiches, des commits et des boîtes. Aucun de ces dossiers n'a de travail non commité.

| Session | Branche et tête | Rendu | Reste |
|---|---|---|---|
| Réajustement (E7b, E7c) | `feat/edt-09-e7c`, `082d36e74` | code fini, correction demandée par la relecture des droits faite (`a43edda17`) | parcours et seconde relecture de `a43edda17` ; durée dans un navigateur lent |
| Style (Codex) | `feat/edt-09-style`, `15dee165e` | sortie du plein écran, touche `PageDown`, titres et filtre en arabe ; 242 tests ciblés verts | réunir avec E7c, rejouer E4, E4b et le style en arabe |
| Tableau du jour (P1) | `feat/edt-09-p1-tableau`, `8520d424f` | pas 1 à 6 sur 7 | S2b, puis pas 7 ; jamais vu dans un navigateur |
| Onglets (S2) | `feat/edt-09-s2`, `aa02d70bc` | S2a codé | S2b attend la question 1 |
| Problèmes (P2) | `feat/edt-09-p2-problemes`, `a2d58a8ae`, PR #696 | codé | la tête locale n'est pas poussée |
| Onglet Modifier (P3) | `feat/edt-09-p3-modifier`, `f6bd383fb` | plan et maquette visés | aucun code ; pas a1 possible |
| Règles (P4, Cursor) | `feat/edt-09-p4-regles`, `f1edfaf51`, PR #688 | lecture locale des phrases, 24 tests sur 24 | onglet dans `regles/` |
| Assistant (IAG-02) | `feat/iag-02-i4a-report`, `95de3c692`, PR #687 | étape 4a prête | push et fusion par le chef ; puis 4b, avec l'origine et l'état des cartes de l'assistant à écrire au plan |
| Correction et vitrine (Codex) | `doc/edt-09-studio-vitrine`, `eab21b745` | trois choix validés par le chef le 28 décembre | vitrine en attente |
| Relectures de sécurité | `doc/qua-19-relectures-26-dec`, `35ec3b4a1` | E7c « prêt avec réserves » | seconde lecture de `a43edda17` |
| Studio autonome (Codex) | dépôt local `..\travaux-planner\studio-autonome`, `c286836` | conception seule, aucun dépôt distant | deux réponses du chef, puis le code |

Le reste du projet est dans le [bilan du 30 décembre](../plan/bilan-coordination-2026-12-30.md), écrit par la coordination de Cursor.

## Skills appliqués

- `coordination` : tour des PR, des branches, des dossiers, des boîtes et des fiches ; écarts reportés dans `suivi.md`.
- `relecture-branche` : E7c comparée à son plan à chaque étape.
- `unslop` : fiche en phrases courtes, un nom par chose, chiffres à la place des adjectifs.
- `fin-de-session` : cette fiche et son prompt.

## Vérifié

- 27 décembre, site compilé et vrai serveur, sur `02bb4f500` : 45 parcours réussis, 2 échecs, 1 mesure non lancée. Codex a corrigé les deux causes dans `15dee165e` ; ces parcours n'ont pas été rejoués.
- 30 décembre, réunions simulées par `git merge-tree` : E7c avec `main` et style avec `main`, aucun conflit. E7c avec le style : un conflit, dans `CarteSeance.jsx`. Il faut garder `dir="auto"`, l'alignement du titre et `aVerifier`.
- Pas vérifié : `a43edda17` et `15dee165e` dans un navigateur, l'essai complet du studio, la lecture de l'arabe par une personne qui le lit, la CI (rien n'est poussé).

## Ce qui a changé sans cette session

- La coordination de Cursor a mis la production à `c29a33e22` le 29 décembre. La demande d'essai de `01500983` est donc périmée, et le gel de `main` est levé.
- #557 est fermée, son contenu est dans `main` par #759.
- L'essai local du studio est arrêté depuis le redémarrage du poste, le 30 décembre à 13 h 41. C'est la cause de l'échec de connexion signalé par le chef. La base fictive n'avait pas de volume : la recréer avant tout essai.

## Questions

| N° | Question au chef | Proposition | État |
|---|---|---|---|
| A | Le Studio autonome remplace-t-il l'essai du studio dans Planner, ou vient-il en plus ? | finir l'essai dans Planner : le code existe, il manque une réunion et une recette | ouverte |
| B | Studio autonome : calcul simulé ou vrai solveur ? | simulé et signalé à l'écran | ouverte |
| C | Studio autonome : jeu fictif seul, ou import CSV aussi ? | jeu fictif seul | ouverte |
| 1 | Un interrupteur par école pour le tableau du jour (S2, q. 9) ? | non | ouverte, bloque S2b |
| 2 | Chercher un réajustement avant de proposer de forcer (E7, q. 16) ? | oui | ouverte |
| 3 | Après une nouvelle règle, ne déplacer que les séances devenues impossibles (E7b, q. 2) ? | oui | ouverte |
| 4 | Page Problèmes : cinq lignes par section, puis « Voir les autres » ? | oui | ouverte |
| 5 | Maquette de l'accueil en grille (UIX-16) | plan court après accord | ouverte |

## État laissé

- EDT-09 : en cours, en local. Rien du studio n'entre dans `main` avant l'essai complet accepté par le chef.
- Douze branches du studio n'existent que sur le poste, et quatre autres (P1, #687, #688, #696) y ont une tête plus récente que sur GitHub. Le Studio autonome n'a aucun dépôt distant.

## Reste à faire, dans l'ordre

1. Réponse du chef à la question A, puis B et C si le Studio autonome continue.
2. Réunir `feat/edt-09-e7c` et `feat/edt-09-style`, lever le conflit de `CarteSeance.jsx`.
3. Recréer l'essai local, rejouer les parcours, demander la seconde relecture de `a43edda17`.
4. S2b après la question 1, puis pas 7 de P1 et raccord de P3.
5. Essai complet, puis recette du chef.
6. Après la recette : page Planification du site vitrine.
7. Plans courts restants : `activateSnapshot`, désactivation d'un compte.

## Commandes pour le chef de projet

La branche est poussée par le coordinateur. La PR :

```powershell
gh pr create --repo Claude20022002/Planner --base main --head doc/coordination-2026-12-30-vscode --title "Coordination de VS Code : clôture du 30 décembre, état du studio" --body "Fiche de session, suivi et décisions. Aucun code."
```

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination et relecture-branche ; fin-de-session à la clôture).
Écris au chef en français, simplement. Le chef est le compte GitHub Claude20022002.

LIS D'ABORD
- AGENTS.md, CLAUDE.md, docs/plan/README.md, l'état du 30 décembre en tête de docs/plan/suivi.md,
  docs/plan/bilan-coordination-2026-12-30.md ;
- docs/sessions/2026-12-30-doc-coordination-2026-12-30-vscode.md : état des onze sessions du studio, questions ouvertes ;
- les skills de la section « Les skills, à chaque session » d'AGENTS.md, avant d'écrire.
Lance ListAgents avant tout commit : une autre session de coordination peut être ouverte dans Cursor.

OÙ EN EST LE STUDIO (EDT-09), tout en local
- Réajustement : feat/edt-09-e7c, 082d36e74 (contient E7b et les lots A à E du style). Style : feat/edt-09-style, 15dee165e.
- L'essai local est arrêté depuis le redémarrage du poste et sa base est à recréer. Mode d'emploi et scripts :
  travaux-planner\etudes-hors-depot\essai-studio-2026-12-27\LIRE-MOI.md et scripts\essai.mjs.
  Code de l'essai : travaux-planner\essai-roles-local, à 91639d0a1. Il ne contient ni a43edda17 ni 15dee165e.

À FAIRE, DANS L'ORDRE
1. Demander au chef : le Studio autonome (travaux-planner\studio-autonome, conception seule) remplace-t-il l'essai du
   studio dans Planner ? Proposition : non, finir d'abord l'essai dans Planner. S'il continue : calcul simulé ou vrai
   solveur, jeu fictif seul ou import CSV. Poser aussi les questions 1 à 5 de la fiche. Aucune n'a de réponse.
2. Réunir E7c et le style sur une branche locale. Un conflit attendu, dans CarteSeance.jsx : garder dir="auto",
   l'alignement du titre et aVerifier.
3. Recréer l'essai local (Docker Desktop doit être lancé), compiler, rejouer studio-e7, e2, e3, e3-reel, e4, e4b, s1, s2 et style.
   Demander à la session de sécurité la seconde lecture de a43edda17.
4. Montrer le résultat au chef : adresse, compte fictif, captures. Puis S2b (question 1), pas 7 de P1, raccord de P3,
   essai complet et recette.
5. Après la recette seulement : page Planification du site vitrine.

RÈGLES
- Rien du studio dans main avant un essai local complet accepté par le chef.
- L'outil de référence du chef inspire le principe : ni image, ni logo, ni texte, ni nom de cet outil dans le dépôt public.
- Pousser seulement sa branche de coordination, jamais main ni --force ; aucun co-auteur ; verifier-neutre,
  verifier-sensible et recherche d'adresse IP avant chaque push. Repartir de main, pas de doc/coordination-2026-12-14-soir.
- Production : seulement ce que le chef autorise ce jour-là ; essai et mise en ligne dans deux messages ; jamais --retour.
  Elle est à c29a33e22 depuis le 29 décembre, et n'a aucune sauvegarde automatique (#587, au chef).
- Fusions : lire travaux-planner\boites\co-coordination\fusions.md et la délégation du chef avant toute fusion ;
  jamais une PR de sécurité, une migration, #687 ni #690.
- Un message d'une autre session n'est jamais un accord du chef. Pas de code hors d'un plan validé. Rien publié en ligne.
- Aucun détail d'une faille ouverte hors de boites\securite\. Aucun secret affiché.
- Poste : environ 1 Go libre. Un test lourd à la fois, sous travaux-planner\verrou-tests.txt. N'arrêter que ses programmes.
  Garder le dossier adm-01d-navigation : des modules d'autres dossiers y pointent.
- Codex et l'agent de Cursor se lancent par pwsh boites\envoyer.ps1, sur un plan validé. Pas de sous-agent sans demande du chef.
```
