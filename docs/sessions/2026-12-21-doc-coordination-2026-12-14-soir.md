# Fiche de session : coordination du 21 déc. 2026 (nuit et matin)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 21 déc. 2026, 10 h 05 (la conversation a été résumée une fois) |

## Fait

| Heure | Ce qui a été fait | Commit |
|---|---|---|
| nuit | Décisions du chef (0 h 06, 0 h 12) : R118 selon l'annexe, QJE-14b à Cursor, le coordinateur intègre ADM-01c. Mission [qje-14b-code](../plan/missions/qje-14b-code.md) | `7fb2d952` |
| 5 h 38 | **#450 et #576 (QUA-18) fusionnées** ; reprise d'ADM-01c corrigée par Cursor (R388, `71dc586c`) ; **c2a** relu, commité (`488a78e6`), intégré ; règle du chef : **l'annexe gagne toujours** | `0df2c1ca` |
| 6 h 30 | **#577 UIX-14 fusionnée** ; branche `feat/uix-14-modules-applications` retirée (étiquette d'archive gardée) | |
| 6 h 40 | **c2c** relu, commité (`4640e527`), intégré ; six attentes de `enseignants.test.js` passées de 403 à 404 selon l'annexe (`f005aadc`) ; **#580 ouverte en brouillon** pour la CI complète | |
| 6 h 50 | **c3a** relu (62 routes), commité (`f7a9e30e`), intégré (`0a4e14cd`, conflit de `matrice.test.js` réuni) | |
| 7 h 20 | CI de #580 : seul le banc des requêtes échouait (+1 requête sur `/api/devoirs` et `/api/activites` : l'enseignant du banc est aussi responsable pédagogique d'une filière, annexe R86) ; reproduit sur le poste, budgets relevés (`59ad7bd4`) | |
| 7 h 30 | **c3d** relu (29 routes), commité (`e3064aed`), intégré (`f31c41e6`) ; **CI de #580 entièrement verte** | |
| 7 h 25 à 9 h 20 | QJE-14b : étape 2 relue (corrections `460d627d` acceptées), étape 3 relue (`e545408c`, corrections `43c1aa9a` : page d'erreur sur `quiz.etiquettes` absent, marge basse à 390 px, bouton d'aperçu) ; étape 4 lancée | |
| 9 h 04 | **Verdict d'E6c : réussi** (sept critères tenus, A et B) ; suivi et décisions à jour | `5596998f` |

## Vérifié

- Branche intégrée `feat/adm-01c-reprise` (`f31c41e6`) : sur le poste, 108 suites unitaires (1 361 tests), les suites d'intégration de c3d (jeux 26, passation 20, sessionJeu 24, jeux 18, devoirs 11), `enseignants.test.js` 19/19, banc des requêtes 48 routes dans leur budget (base `hestim_bench_test` sur 3382). **CI de #580 verte** sur tous les travaux (suite d'intégration complète comprise). Une passe locale de dix-sept suites d'intégration a dépassé 25 minutes et a été arrêtée : la CI l'a remplacée.
- QJE-14b : 391 tests unitaires du site relancés sur le poste après l'étape 3 ; captures de Cursor à 1440 et 390 px lues. Étape 4 non relue (en cours).
- E6c : `rapport.md` des deux parties lu (`e6_rapport`), résultats copiés hors du dépôt dans `travaux-planner\resultats-bench\e6c`.
- `verifier-sensible` (copie de `main`) et recherche manuelle d'adresses IP : propres sur chaque push.

## Écarts

- `services/planning/examens.js` passe à 307 lignes (c3a) : accepté, découpage plus tard.
- Deux heures écrites sans lire l'horloge (corrigées : 0 h 12, 5 h 59, 9 h 04). La règle tient : `date +%H:%M` avant toute heure.
- Le lancement de Cursor sur l'étape 3 est resté bloqué 1 h 30 : il avait laissé tourner son serveur Vite (5175) et une API de test (5000). Je les ai arrêtés ; sa consigne d'étape 4 lui demande de fermer lui-même ce qu'il ouvre.
- `ssh` de Git Bash n'a pas la clé du serveur : passer par PowerShell (OpenSSH de Windows). `pgrep -f motif` lancé par ssh se trouve lui-même : ne pas s'en servir pour attendre une fin.

## Questions pour le chef

1. **Passage du noyau en production**, qui attendait le verdict d'E6c (proposition 7 du 20 déc.) : verdict réussi ; je recommande oui.
2. **Visa de #580** (droits d'ADM-01c) avec l'avenant de l'annexe : 174 routes absentes, `GET /supports-cours/:id/lecteurs`, R164 (événement avec pièces jointes), R167 (intervenant seul et ses surveillances), filtrage par groupes enseignés (R210, R219, R314, R315), 404 au lieu de 403 pour la session d'une autre classe (R244, R246).
3. **#578 EDT-09** : visa (un détail de forme au § 12).
4. **Preuve du chiffrement de MOB-08** avec le téléphone du chef (APK `C:\pb\planner-iplanner-apres-mob08-arm64.apk`, ligne `[MOB-08 preuve] cipher_version=` dans `adb logcat`, commentaire sur #579 ; ne jamais filmer la frappe d'un mot de passe).
5. Toujours ouvertes : QJE-07 (fournisseur d'IA, plafond de 10 €, trois questions pour l'avocat) ; visa d'IAG-02 et question 46 ; `PHRASE=` sur le serveur ; comptes des testeurs de l'APK ; effectif réel de 1ʳᵉ année GCAU (14 utilisé) ; disque `G:` ; machine de mesure dédiée ; Alexis (#508) et RLufwa (#357) sans réponse.

## Reste à faire, dans l'ordre

1. **Cursor, QJE-14b étape 4** (en cours à 10 h 02 dans `qje-14b-editeur`, consigne `cursor\entree\traites\…qje-14b-etape-4.md`) : lire son rapport (sortie, sinon son dernier journal), relire les parcours et la grille RI, vérifier qu'aucun serveur ne reste ouvert (ports 5173, 5175, 5000), supprimer `docs/sessions/rapport-etape-2-tmp.md` s'il reste. Puis pousser `feat/qje-14b-editeur` et ouvrir la PR, fusion à CI verte et relecture « prête ».
2. **#580** : attendre le visa du chef et l'avenant ; ensuite passer la PR en prête, fusion à CI verte. Après la fusion : retirer les dossiers `adm-01c-c2a`, `adm-01c-c2c`, `adm-01c-c3a`, `adm-01c-c3d` (jonction `backend\node_modules` : `cmd /c rmdir` seulement) et leurs branches locales.
3. **CX-33** (serveur, fin vers 17 h 30) : copier `~/planner-bench/cas-reel-cx33/resultats` hors du dépôt, les donner à Codex pour ses rapports, puis publier `etude/mot-14-cas-reel`.
4. Matin, avec le chef : preuve de MOB-08 ; retirer ensuite les dossiers `apk-avant` et `apk-mob-08` après vérification.
5. Conteneurs de test à arrêter quand ils ne servent plus : 3381 (Codex), 3382 (relectures, base du banc), 3383 (intégration). Ne pas toucher 3371.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 21 décembre 2026 », ligne de 9 h 04), la fin de docs/plan/decisions.md (21 déc.) et cette fiche (docs/sessions/2026-12-21-doc-coordination-2026-12-14-soir.md).
> Fais d'abord le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), les boîtes de Codex et de Cursor (travaux-planner\boites\, `pwsh -NoProfile -File .\envoyer.ps1 -Etat` ; un en-cours.json dont le processus est mort est un verrou resté : vérifie le pid), puis le serveur depuis PowerShell (`ssh -o BatchMode=yes debian@iplanner.fr` ; le ssh de Git Bash n'a pas la clé), journal etat/cx33.log.
> Priorités : (1) Cursor, QJE-14b étape 4 (dossier qje-14b-editeur, branche feat/qje-14b-editeur ; étapes 1 à 3 relues : 97540fc2, 8ca33961, 460d627d, e545408c, 43c1aa9a) : lire son rapport (sortie, sinon son dernier journal), relire avec relecture-branche (parcours questionnaireEditeur et studioQuiz, parité FR/EN/AR, grille RI), vérifier qu'aucun serveur de Cursor ne reste ouvert (5173, 5175, 5000), puis pousser et ouvrir la PR, fusion à CI verte. (2) #580 ADM-01c (brouillon, CI verte, tête f31c41e6) : attend le visa du chef et l'avenant (174 routes, lecteurs, R164, R167, groupes enseignés, 404 des sessions d'une autre classe) ; ne pas la fusionner avant. (3) Au chef : le passage du noyau en production (E6c réussie, verdict du 21 déc. à 9 h 04 dans decisions.md), le visa de #578, la preuve de MOB-08 avec son téléphone (APK C:\pb\planner-iplanner-apres-mob08-arm64.apk, adb logcat, commentaire sur #579), et les questions encore ouvertes de cette fiche. (4) CX-33 finit vers 17 h 30 (heure du serveur) : copier les résultats hors du dépôt, rapports à Codex par sa boîte, puis publier etude/mot-14-cas-reel.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pour ADM-01c, l'annexe visée gagne toujours ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (chercher à la main en plus de verifier-sensible, pris sur main) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\) ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo ; Codex et Cursor passent par leurs boîtes (envoyer.ps1, -Dossier relatif à travaux-planner, sans ..\), jamais de sous-agent Claude à leur place ; ne pas écrire dans le dossier d'une autre session sans la prévenir ; écrire au chef en français.
