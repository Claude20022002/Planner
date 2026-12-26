# Session du 2026-12-05 (0 h à 0 h 45) · MOT-14 et coordination · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-14.md` |

## Fait

| Objet | Où |
|---|---|
| Tour d'état : #335 et #336 **fusionnées** (23 h 56) ; étape 5 de la marge ouverte en **#337** (`0efc9c00`, la tête recettée, 8 commits au-dessus de #334) ; #329, #333, #334, #332 mises à jour depuis `main` | GitHub |
| CI lue et cause trouvée (voir « Vérifié ») | GitHub |
| **R14 confiée à Claude n° 2** (accord du chef, outil de questions, 0 h 12) : réserve 2, construction avec paquets durs, recherche sans code, questions à partir de Q52 | `boites\claude-2\2026-12-05-0015-r14-construction-paquets-durs.md` ; message direct aux deux sessions Claude du poste (on ne sait pas laquelle est n° 2) |

## Vérifié (gh, 0 h 34)

- **#332** : CI entièrement verte. **Prête à fusionner.**
- **#329, #333, #334** : tout vert sauf « Parcours de démonstration » ; **`main`** (run `47450693962`) : même échec.
- Échecs : `appelApresCoup.spec.cjs:20` (2 lignes « Appel à saisir après coup » au lieu d'1) et `appelHorsLigne.spec.cjs:50` (409 au lieu de 200 à la préparation). **Cause : passage de minuit UTC** entre la création des données et les tests. #329 : tests lancés à 23 h 59 min 28 s, échec à 0 h 01 ; #332 : tests lancés à 0 h 00 min 29 s, les deux tests **réussis**. La séance « du jour » des données devient « d'hier ». Aucun lien avec le code des PR. Remède immédiat : relancer les jobs en échec.
- **#337** : « Build Frontend » rouge par l'audit de `dompurify` (base antérieure à #335) ; « Parcours » rouge pour la même raison de minuit. Se règle par `gh pr update-branch` après la fusion de #334.

## Décisions du coordinateur (réversibles)

- R14 (étude de la réserve 2) confiée à Claude n° 2 dans son périmètre de recherche ; le plan qui en sortira va au chef pour visa.

## À faire remonter au chef

1. Relancer les jobs en échec (commandes ci-dessous), puis fusions dans l'ordre : #329, #333 (migration 0100), #334, `update-branch` de #337, #337, #332.
2. **Défaut à corriger plus tard** : les parcours de l'appel dépendent de l'heure (rouges si la CI passe minuit UTC entre données et tests). Correctif court à confier (données datées au moment du test, ou date figée), avec son test de régression. Fonction à inscrire par le coordinateur si le chef l'accepte.
3. Toujours ouvert : confirmer les réponses 16 à 24 de T5 ; visa de VIT-27 ; Q41 à Q51 ; exception `picomatch` ; autres alertes d'audit.

## Commandes pour le chef (PowerShell)

```powershell
gh run rerun 47450693962 --failed --repo Claude20022002/Planner
gh run rerun 47450708903 --failed --repo Claude20022002/Planner
gh run rerun 47450712348 --failed --repo Claude20022002/Planner
gh run rerun 47450717344 --failed --repo Claude20022002/Planner
```

Puis, une PR à la fois, CI verte avant chaque fusion : #329, #333, #334 ; `gh pr update-branch 337 --repo Claude20022002/Planner` ; #337 ; #332.

## En cours

Claude n° 2 sur R14. Codex et Cursor au repos.

## Suite (0 h 45 à 1 h) : le chef valide les propositions et demande la distribution

| Qui | Tâche | Où |
|---|---|---|
| Claude n° 2 | R14, construction avec paquets durs (recherche sans code) | `etude/mot-14-recherche` |
| agent de Cursor | QUA-14, plan court seulement (parcours indépendants de minuit) ; lancé à 0 h 47 | `fix/qua-14-parcours-minuit`, mission `docs/plan/missions/qua-14.md` |
| Codex | CX-25 = E2 (le noyau entre dans `solver/…/noyau/`, empreintes identiques) ; lancé à 0 h 51 | `feat/mot-14-noyau-produit`, `bench/tasks/TASK-CX-25-noyau-dans-solver.md` (`46dd336b`) |

Branche de coordination `doc/coordination-2026-12-05` (depuis celle de #329) : `4ff95a75` (réponses 16 à 24 de T5, RES-01, RES-02, SUI-01, IAG-01, VEN-01, QUA-14), `530086f5` (E2 lancée avant la fusion de #333 : n'écrit que `solver/…/noyau/` ; PR fusionnée après la marge).

Reprise : relire le plan de QUA-14 (boîte de Cursor), recetter CX-25 (bundle `refs/codex/cx-25`, empreintes rejouées par moi), relire R14.

## Prompt de reprise (remplace les précédents)

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis `docs/sessions/2026-12-05-etude-mot-14-banc-solveur-15.md` dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur de Planner et l'agent principal de MOT-14 (skills `coordination`, `relecture-branche`, `fin-de-session`). `gh` : `%LOCALAPPDATA%\Microsoft\WinGet\Packages\GitHub.cli_*\bin\gh.exe`, `--repo Claude20022002/Planner`. Commence par `boites\envoyer.ps1 -Etat`, les `sortie\` de Codex, de Cursor et de `claude-2`, et `gh pr list`. Puis :
> 1. **CI et fusions** : vérifier les relances et l'ordre de la fiche 15 ; après la fusion de #334, `update-branch` de #337 et sa CI.
> 2. **R14** (Claude n° 2) : relire `docs/recherche/R14-construction-paquets.md` sur `etude/mot-14-recherche` (code relu ligne à ligne, contre-exemple, épreuves) et porter le plan et Q52 et suivantes au chef.
> 3. **QUA-14** (Cursor) : valider son plan court ; **CX-25** (Codex, E2) : recette (empreintes, banc, `solver/`).
> 4. **Questions en attente du chef** : T5 (réponses 16 à 24) ; visa de VIT-27 ; Q41 à Q51 ; exception `picomatch` ; autres alertes d'audit.
>
> Aucune ligne de code du modèle adaptatif sans plan validé. Jamais de `git push` ni de fusion sur `main`. Fiche de session après chaque étape (45 minutes au plus).
