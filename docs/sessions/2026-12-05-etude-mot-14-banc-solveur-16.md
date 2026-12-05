# Session du 2026-12-05 (1 h à 2 h 15) · coordination, preuve de QUA-14 · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 1, coordinateur jusqu'à 2 h |
| Chantier | MOT (et QUA-14, correctif hors chantier) |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-05-etude-mot-14-banc-solveur-15.md` |

## Fait

| Objet | Où |
|---|---|
| Plan de QUA-14 visé (1 h 10), code de Cursor relu (`c0fcb504`, fiche `73540f2f`) | `fix/qua-14-parcours-minuit` |
| CX-25 arrêtée par Codex au point d'arrêt ; tâche révisée (`54d8080d`) : `TemoinFenetre` dans le noyau, audit au banc dans le même paquet, base avec #333 | `bench/tasks/TASK-CX-25-noyau-dans-solver.md` |
| Prompt de la session de nuit (`b3adb005`) ; ajout du chef vers 2 h 05, serveur et nouveaux chantiers permis, garde-fous proposés (`5c8a2096`, poussé, PR #338) | `doc/coordination-2026-12-05` |
| #337 mise à jour sur `main` (`gh pr update-branch`, head `39996a15`) : depuis la tête recettée `0efc9c00`, seulement des fusions de `main` ; pas de migration ; sans conflit. CI relancée | GitHub |
| Relais au coordinateur de nuit (Claude n° 2) | `boites\claude-1\sortie\2026-12-05-0215-ce-que-tient-claude-1.md` |

Le chef a fusionné #329, #333, #334, #332 à 1 h 05. Le coordinateur de nuit a remis CX-25 sur `main` (`cff0b7fc` sur `327f8eae`) et relancé Codex à 2 h 05.

## Preuve de QUA-14 (méthode et résultats)

Principe : `APP_TIMEZONE` choisi pour que minuit local tombe 2 à 3 minutes après la création des données ; serveur et données lisent le même fuseau. Un fuseau à décalage **négatif** ne reproduit que l'échec d'`appelApresCoup` ; le 409 d'`appelHorsLigne` demande un décalage positif ou nul (`horsLigne.js:65-68` : date antérieure au jour refusée).

| Épreuve | Résultat |
|---|---|
| **Rouge**, tests de `origin/main` (les 4 fichiers `appelApresCoup.spec.cjs`, `appelHorsLigne.spec.cjs`, `serveur.mjs`, `donnees.mjs` remis à `origin/main`, puis `git checkout -- frontend/tests/parcours/`), `America/Noronha`, départ 01:57:32 UTC | `appelApresCoup.spec.cjs:11` **rouge** (« Expected: 1, Received: 2 ») ; `appelHorsLigne` vert, attendu pour un décalage négatif. Le 409 rouge est prouvé par le run de CI `47450693962` |
| Les deux tests du correctif, mode ordinaire | verts (« 2 passed (1.0m) ») |
| **Suite complète** sur le correctif | **en cours** à 2 h 15 (journal `suite-qua14-2.log`). Le premier passage avait « 1 did not run » non identifié : à regarder |
| **Vert**, correctif, `America/Sao_Paulo` (minuit local à 03:00 UTC), départ 02:57:30 UTC | **à lire** (journal `preuve-verte.log`) |

Écueils notés : le port 5061 est refusé par `fetch` de Node (« bad port ») : prendre 5071. La commande de preuve rouge de Cursor ne remettait que 2 fichiers : le test corrigé échouait alors pour une autre raison ; il faut les 4.

Script (hors dépôt, dans le dossier temporaire de la session ; à recréer s'il a disparu). Le mot de passe est lu dans la configuration du conteneur, jamais affiché :

```powershell
param([string]$Mode = "suite", [string]$Fuseau = "", [string]$Dossier = "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-14-parcours-minuit")
$envs = docker inspect planner_mysql_marge --format '{{range .Config.Env}}{{println .}}{{end}}'
$mdp = ($envs | Where-Object { $_ -like 'MYSQL_ROOT_PASSWORD=*' }) -replace '^MYSQL_ROOT_PASSWORD=', ''
$env:DB_HOST = "127.0.0.1"; $env:DB_PORT = "3331"; $env:DB_USER = "root"; $env:DB_PASSWORD = $mdp
$env:PARCOURS_DB = "planner_qua14_parcours_test"
$env:PARCOURS_PORT_API = "5071"; $env:PARCOURS_PORT_SITE = "5174"; $env:PARCOURS_PORT_SOLVEUR = "8091"
Set-Location (Join-Path $Dossier "frontend")
if ($Mode -eq "suite") { npx playwright test --config=playwright.parcours.config.cjs --reporter=line 2>&1 }
else {
  $env:APP_TIMEZONE = $Fuseau; $env:PARCOURS_PREUVE_MINUIT = "1"; $env:PARCOURS_SOLVEUR_URL = "http://127.0.0.1:9"
  npx playwright test --config=playwright.parcours.config.cjs --reporter=line tests/parcours/appelApresCoup.spec.cjs tests/parcours/appelHorsLigne.spec.cjs 2>&1
}
```

Pour une preuve verte à une autre heure : un fuseau à décalage ≥ 0 (pour reproduire aussi le 409) dont minuit local tombe 2 à 3 minutes après le départ (`attenteMinuit.mjs` attend au plus 4 minutes).

## En cours, chez qui

| Qui | Quoi |
|---|---|
| Claude n° 2, coordinateur de nuit | gère Codex et Cursor, fusions (#337, #338, QUA-14), R14 |
| Codex | CX-25 (E2), relancée à 2 h 05 par le coordinateur de nuit |
| Claude n° 1 | la preuve de QUA-14 (cette fiche), puis à la disposition du coordinateur de nuit |

## Prompt de reprise (remplace les précédents)

> Tu es **Claude n° 1** sur Planner, session de nuit du 5 déc. 2026. **Le coordinateur est Claude n° 2** (autre abonnement, invisible à `ListAgents`) : il gère Codex et Cursor, et lui seul fusionne. Lis `AGENTS.md`, `..\travaux-planner\coordination-2026-12-05\docs\sessions\PROMPT-REPRISE-2026-12-05-nuit.md` (autorisations de la nuit, garde-fous, qualité), puis cette fiche (`docs/sessions/2026-12-05-etude-mot-14-banc-solveur-16.md` dans `..\travaux-planner\mot-14-banc-solveur`).
> 1. **Finir la preuve de QUA-14** : lire `C:\Users\clusa\AppData\Local\Temp\claude\s\160610890458\scratchpad\suite-qua14-2.log` et `preuve-verte.log` (même dossier). S'ils manquent ou sont incomplets, relancer avec le script de cette fiche : suite complète, puis preuve verte dans un fuseau à décalage ≥ 0 dont minuit local tombe 2 à 3 minutes après le départ. Identifier tout « did not run ». Écrire les résultats ici (fiche 17), commiter et pousser `etude/mot-14-banc-solveur`.
> 2. **Remettre au coordinateur** : un rapport dans `..\travaux-planner\boites\claude-1\sortie\` (verdict de la preuve, commandes, journaux) ; QUA-14 est alors à lui (relecture, PR, fusion). Ne fusionne rien, ne relance ni Codex ni Cursor.
> 3. Ensuite, **prendre les tâches que le coordinateur de nuit te confie** (sa boîte vers toi : `boites\claude-1\entree\`, à créer s'il le faut ; ou son message dans le prompt du chef), une à la fois, avec plan validé, branche, périmètre d'écriture et fiche de session. Ne touche ni à la page de connexion (Whissy), ni à `suivi.md`, ni à `decisions.md` (le coordinateur les tient).
>
> Aucune ligne de code du modèle adaptatif sans plan validé par le chef. Aucune ligne de co-auteur Claude. Rien de réel dans le dépôt. Fiche de session après chaque étape (45 minutes au plus).
