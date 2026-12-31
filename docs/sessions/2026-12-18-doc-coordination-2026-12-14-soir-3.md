# Fiche de session : coordination du 18 déc. 2026 (soir)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`) |
| Fin | 18 déc. 2026, 22 h 52 |

## Fait

- **Évaluation du solveur sur le cas réel** (branche `etude/mot-14-cas-reel`, dossier `mot-14-cas-reel`, partie de `etude/mot-14-e6`) :
  - plan (`00a0933e`), visé par le chef (`41bcd7e8`) ;
  - avenant 1 (`a3f9e68b`) : examens épinglés au lieu des contraintes déclarées, que le vérificateur refuse avec un calendrier ;
  - avenant 2 (`708a09c7`) : découpage en 18 semaines sans calendrier, parce que le service du solveur ne lit pas le calendrier ;
  - tâche CX-31 donnée à Codex (`2850620f`), puis livrée, acceptée et intégrée (`2a938f46`, `5175dfe4`, `7dfa34da`).
  - Les données codées sont hors du dépôt, dans `travaux-planner\donnees-terrain\cas-reel-s1\` (outils, 18 instances hebdomadaires). La table de correspondance ne quitte jamais le poste.
  - Effectif retenu : 16 (chef : des classes de 10 à 50).
- **Recettes de DOC-03 lot B et de VSC-15b** : verdicts inscrits (`4182bc1d`, `0c3974f8`).
- **Ordre de fusion du mobile** vérifié par une fusion simulée (`85fb45ba`). Les cinq PR (#552, #558, #553, #554, #562) ont été fusionnées par le chef à 20 h 56, par commit de fusion ; c'est contrôlé et inscrit (`9b53c5a9`).
- **Relectures** (`3947caa8`) :
  - `fix/uix-champs-44-tactile` (agent de Cursor) : **prête pour la PR** ;
  - `feat/doc-03-avenant-1-site` (Codex) : **prête pour la PR**. Je l'ai commitée à la place de Codex (`c6f90c87`, `882f6cff`).
- `suivi.md` : nouvel état « 18 décembre, 22 h 52 » (commit de cette fiche).

## Vérifié

- **Fusion simulée des cinq PR du mobile** : aucun conflit.
  - Hors `mobile/` et `docs/`, le résultat égale `origin/main`.
  - Suite mobile : 1 225 tests sur 1 227. Les deux échecs (`bandeau-changements`, `deposer-envoi-reel`) passent quand on les relance seuls (19 sur 19) : ce sont des délais dépassés sous charge.
  - `expo lint` : 0 erreur.
  - Après la fusion réelle, l'arbre de `feat/mob-ab-c` est identique à celui de la simulation.
- **RI-18** :
  - `themeCharte.test.js` passe 6 sur 6, et 5 sur 6 sans le correctif : le test mord.
  - `verifier-neutre` passe.
- **DOC-03 lot B** :
  - unitaires du site : 351 sur 351 ;
  - `depotPdfDemande.test.js` passe 4 sur 4 ; sans l'arrêt du transport, il change de résultat (le test mord) ;
  - ESLint : 0 erreur ;
  - `verifier-sensible --indexe` passe.
- **Non lancé** :
  - le parcours Playwright de DOC-03 (il demande MySQL ; il tournera dans la CI de la PR) ;
  - la mesure de RI-18 sur `/documents` et sur une fiche de projet ;
  - la mesure du solveur (108 calculs).

## Écarts

- **Les PR vers `feat/mob-ab-c` n'ont pas de CI sur GitHub** (les workflows ne visent que `main`). Les contrôles se font en local, sur une fusion simulée.
- **Codex ne commite plus** (son bac à sable bute sur `index.lock`). Le coordinateur commite à sa place après relecture.
- **Processus de Cursor** : `envoyer.ps1 -Etat` le dit encore en cours (pid 33772), alors que son rapport est rendu depuis 18 h 24. À vérifier avant de le relancer.

## Questions

Aucune en attente du chef.

## Reste à faire, dans l'ordre

1. **Le chef pousse** les branches prêtes et ouvre leurs PR (commandes dans le message de fin). Le coordinateur suit leur CI.
2. **Codex** : lancer la reprise de VSC-15b (`boites\codex\entree\en-attente\2026-12-18-1809-vsc-15b-reprise.md`, `-Dossier vsc-15b-code`).
3. **Mesure du solveur**, quand aucun agent ne tourne. Depuis `travaux-planner\mot-14-cas-reel` :

   `& ..\bench-venv\Scripts\python.exe -m bench.runner.cas_reel --instances ..\donnees-terrain\cas-reel-s1\semaines --sortie ..\donnees-terrain\cas-reel-s1\resultats-cx31 --image planner-solver:cx27`

   Attendu : 108 lignes dans `passages.jsonl` et 126 dans `comparaisons.jsonl`. Ensuite :
   - le rapport interne, `donnees-terrain\cas-reel-s1\rapport.md` ;
   - la version courte pour l'école, relue par le chef ;
   - E6b.
4. **Avant #457** : corriger `alertes-ecran` sur `feat/mob-ab-c`.
5. **Après la fusion d'EXP-02c (#556)** : préparer le redéploiement de la démo sans `sans-studylib.yml`. Le chef autorise ou lance les commandes du serveur.
6. **STA-05** : réserver son numéro de migration après la fusion de VSC-15b.
7. **MOB-16** : demander au chef l'accord d'Alexis.
8. **Correctif du mobile** : l'œil du mot de passe sort du champ à 320 px. Plan court à faire.
9. **Recette de RI-18** : mesurer `/documents` et une fiche de projet sur une base locale.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination et relecture-branche ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir, dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 18 décembre 2026, 22 h 52 »), puis cette fiche (docs/sessions/2026-12-18-doc-coordination-2026-12-14-soir-3.md). Fais le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), branches distantes, boîtes de Codex et de Cursor (travaux-planner\boites\, `.\envoyer.ps1 -Etat` depuis PowerShell 7).
> Priorités :
> (1) suivre la CI des PR de DOC-03 lot B (`feat/doc-03-avenant-1-site`) et de RI-18 (`fix/uix-champs-44-tactile`) si le chef les a ouvertes, puis les fusionner sous le mandat du 10 déc. (relues prêtes, CI verte, sans conflit) ;
> (2) lancer chez Codex la reprise de VSC-15b (consigne dans boites\codex\entree\en-attente\, -Dossier vsc-15b-code), puis la relire ;
> (3) au premier moment où aucun agent ne tourne, lancer la mesure du solveur sur le cas réel (commande dans la fiche, § Reste à faire, point 3), puis écrire le rapport interne et la version courte pour l'école (relue par le chef), puis E6b ;
> (4) faire corriger `alertes-ecran` sur `feat/mob-ab-c` avant #457 ;
> (5) après la fusion d'EXP-02c (#556), préparer le redéploiement de la démo sans `sans-studylib.yml` (le chef autorise ou lance les commandes serveur ; voir docs/recette/mise-en-ligne-debian-demo.md) ;
> (6) STA-05 : numéro de migration après VSC-15b ; MOB-16 : accord d'Alexis au chef ; plan court du correctif de l'œil du mot de passe à 320 px.
> Contraintes : aucun git push sauf mandat du chef ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\), la correspondance ne quitte jamais le poste ; ne jamais filmer la frappe d'un mot de passe ; Codex et Cursor passent par leurs boîtes (envoyer.ps1), jamais de sous-agent Claude à leur place ; écrire au chef en français.
