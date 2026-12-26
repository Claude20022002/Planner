# Fiche de session : coordination du 20 déc. 2026 (après-midi et soir)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 20 déc. 2026, 16 h 30 ; mise à jour à 18 h 06, puis à 23 h 47 (la conversation a été résumée deux fois) |

## Fait

| Heure | Ce qui a été fait | Commit |
|---|---|---|
| 16 h 26 | **Verdict d'E6b** : le noyau tient les sept critères (360 calculs résolus sur 360, aucune faute nouvelle, PAR10 médian 0,970 en `core` et 0,994 en `full`, ratio de coût médian 0,555 et 0,549). Les 132 calculs « invalides » de Timefold sont des plannings complets mais infaisables au bout de 60 s. Résultats hors du dépôt : `travaux-planner\resultats-bench\e6b-cx29.tgz` | `684897f2`, `e13f518d` |
| 16 h 55 | Sept propositions validées par le chef, inscrites. **#571 fusionnée** (QJE-14b). Missions écrites : CX-32 (E6c), règle des adresses IP, étude QJE-07 | `15fa9af9` |
| 17 h 21 | Décisions du chef de 17 h 05 : accueils par rôle d'abord, studio d'après nOS, effectifs. Missions UIX-14a, studio d'après nOS et CX-33 | `35c285ea` |
| 17 h 30 | **CX-32 acceptée** ; **E6c lancée à 17 h 27** (heure du serveur) | `fbf1d0a7` |
| 18 h 00 | **#574 fusionnée** (règle des adresses IP) ; QJE-07 relue, à corriger | `876b6d66` |
| 18 h 05 | **UIX-14 relue** : à corriger, texte seul. Ancien plan archivé (étiquette `archive/uix-14-modules-applications`). Mission UIX-14a close | `4eb59ea5` |
| 18 h 21 | **CX-33 acceptée** (calibration ITC : médiane 0,20, 90ᵉ centile 0,48) | `f833ceb3` |
| 18 h 23 | Deuxième relecture de QJE-07 | `e0d92b98` |
| 18 h 32 | **CX-33 programmée sur le serveur** : `~/planner-bench/mesure-cx33.sh` attend la fin d'E6c, puis lance 540 calculs (5 variantes) | `5625e46f` |
| 19 h 06 | **#575 QJE-07 fusionnée** (`34c58887`, CI verte) | `d6c8461d` |
| 21 h 28 | Tour d'état : quatre PR du jour à relire (#576, #577, #578, #579) | `166e301f`, `17b5e0bf` |
| 22 h 02 | **#579 MOB-08 (téléphone) relue : pas prête à fusionner** (cinq points, voir `decisions.md`) ; question 5 tranchée (`expo-sqlite ~58.0.19`) | `f55d44c2` |
| 22 h 54 | Le chef suit les recommandations. **Relecture de #579 déposée sur la PR.** **Lot c2a d'ADM-01c confié à Codex** (dossier `adm-01c-c2a`, branche `feat/adm-01c-reprise-c2a` sur `d37ff820`). Construction des APK avant et après MOB-08. Matériel du banc décidé (un calcul par cœur réservé à la prochaine campagne ; machine dédiée de 8 à 16 cœurs, 16 à 32 Go, sans carte graphique) | `652d166e`, `469792f4` |
| 23 h 22 | **Relecture de QUA-18 (#576, révision 1.2) confiée à l'agent de Cursor**, dans une copie détachée `relecture-qua-18` à `0efa5a77`. Consigne du chef : les lots de Codex partent un à un de `d37ff820` (c2a, c2c, c3a, puis c3d) | `e1d41065`, `de92b9fe` |
| 23 h 30 | Ajout du glossaire de QUA-18 (`8e9cfd3b` : E6c et CX-33) relu et juste. La session QUA-18 gèle sa branche à `8e9cfd3b`, sans push | — |
| 23 h 45 | **#450 (plan de MOB-02) mise à jour sur `main`** (`a5a5aa04`), fusion automatique lancée à CI verte. **Message à Alexis sur #508** (MOB-08, #450, #372, #446, #269, pile ADM-01) | — |

## Vérifié

- **E6b, CX-32, #574, QJE-07, UIX-14** : voir la version de 18 h 06 de cette fiche (inchangé).
- **CX-33** : suite complète du banc, 897 tests et 1 916 sous-tests réussis ; campagne comparée à `correspondance.json` : aucun nom réel.
- **#579** : diff lu en entier (coffre, file, horloge, règles, API, écrans d'entrée) ; les quatre routes appelées existent sur `main` ; la CI de la PR, « Test Mobile » compris, est verte. Je n'ai pas relancé les tests du mobile sur le poste (`expo-sqlite` n'est pas installé dans les modules partagés).
- **APK** : celui d'avant MOB-08 est construit depuis `main` (`34c58887`) : `C:\pb\planner-iplanner-avant-mob08-arm64.apk`, **47 707 142 octets**. Celui d'après (`eddf274a`, avec une ligne de diagnostic temporaire dans `coffre.js`, jamais commitée) a échoué une première fois sur un téléchargement Maven tronqué, puis a réussi : `C:\pb\planner-iplanner-apres-mob08-arm64.apk`, **54 678 099 octets**. L'écart est de **+6 970 957 octets (+6,65 Mio, +14,6 %)**, relevé déposé sur #579.
- **QUA-18** : `verifier.mjs` ne trouve aucun écart ; `verifier-neutre` et `verifier-sensible` ne trouvent rien ; aucun co-auteur, aucune adresse IP ; `suivi.md` et le code ne sont pas touchés.
- **#450** : un seul fichier (le plan), visé le 12 déc. ; aucune adresse IP, aucun co-auteur ; fusion avec `main` sans conflit.
- **Serveur** : à 21 h 58 (heure du serveur), E6c en était à 260 calculs sur 840 (253 résolus, 7 invalides). Le script de CX-33 attend.

## Écarts

- **#571 fusionnée avant la fin de sa CI** (consigné dans `decisions.md`) ; la CI de `main` a fini verte.
- **Mission UIX-14a mal attribuée** (doublon d'UIX-14), close.
- **Heures écrites qui ne correspondaient pas à la montre**, corrigées : 17 h 22 en 17 h 21, 17 h 34 en 17 h 30, 21 h 30 en 21 h 28, 22 h 55 en 22 h 54, 23 h 27 en 23 h 25.
- **Message à Alexis déposé deux fois** (GitHub a renvoyé une erreur alors que le premier envoi était passé) ; doublon supprimé.

## Questions pour le chef

1. **QJE-07** : choix du fournisseur d'IA, plafond de 10 € par école, trois questions au juriste.
2. **Bascule du noyau en production** : à proposer après le verdict d'E6c.
3. **Visa** d'IAG-02 et d'EDT-09 (#578, après ma relecture), et la question 46.
4. **`PHRASE=`** sur le serveur, pour que `deployer.sh` remarche.
5. **Comptes des testeurs** de l'APK.
6. **Effectif réel** de la 1ʳᵉ année GCAU (14 retenu).
7. **Disque `G:`** (captures de nOS).
8. **ADM-01c** : l'avenant de l'annexe pour 174 routes absentes, les quatre questions de Codex et la route `GET /supports-cours/:id/lecteurs` (fiche de l'intégratrice).
9. **Machine de mesure dédiée** : offre et prix à présenter.
10. Alexis (#508) et RLufwa (#357) n'ont pas encore répondu.

## Reste à faire, dans l'ordre

1. **#450** : l'attente automatique a été arrêtée à la clôture, le 21 déc. à 0 h 02. La CI de `a5a5aa04` avait alors 7 contrôles, 2 encore en cours, aucun échec. Si la tête est toujours `a5a5aa0482b2834b061459047ee1cc253d318278` et la CI entièrement verte, fusionner : `gh pr merge 450 --repo Claude20022002/Planner --squash --admin --match-head-commit a5a5aa0482b2834b061459047ee1cc253d318278`. Sinon, lire l'échec.
2. **APK de MOB-08** : le poids est relevé (+6,65 Mio, déposé sur #579). Avec le chef : installer cet APK, brancher son téléphone, préparer un appel hors ligne, lire `[MOB-08 preuve] cipher_version=` dans `adb logcat`. Ajouter les deux relevés en commentaire sur #579. Retirer ensuite les dossiers `apk-avant` et `apk-mob-08` (`git worktree remove`, après avoir vérifié leur contenu).
3. **Codex, lot c2a** : lire son rapport dans `boites\codex\sortie\`, relire le lot (non commité, dans `adm-01c-c2a`), le commiter, puis déposer **c2c**, parti de `d37ff820`. Ensuite c3a, puis c3d, un à la fois.
4. **ADM-01c** : relire `feat/adm-01c-reprise` (4 commits locaux, jusqu'à `4f868fb3`, fiche `docs/sessions/2026-12-20-feat-adm-01c-reprise.md`), puis pousser la branche ; la PR unique ne fusionne qu'après le visa du chef.
5. **QUA-18** : lire le rapport de Cursor dans `boites\cursor\sortie\` ; relire `8e9cfd3b` par-dessus ; si la branche est prête, la pousser jusqu'à `8e9cfd3b` (dossier `qua-18-cahier`), mettre #576 à jour et la fusionner à CI verte. Retirer ensuite la copie `relecture-qua-18`.
6. **#578 EDT-09** : relire l'avenant et les maquettes, puis les présenter au visa du chef.
7. **#577 UIX-14** : les quatre retouches de 18 h 05 ne sont pas faites ; le texte est à coller dans la session UIX-14.
8. **E6c**, qui doit finir vers 8 h (heure du serveur) : rapatrier les résultats hors du dépôt, lire `rapport.md` des parties A et B, inscrire le verdict, proposer la bascule. **CX-33** démarre seule ensuite et finit vers 17 h 30 : rapatrier `cas-reel-cx33/resultats`, les donner à Codex pour ses rapports, puis publier `etude/mot-14-cas-reel`.
9. Après E6c : le code de QJE-14b à Codex. Après la fusion d'UIX-14 : retirer `feat/uix-14-modules-applications`.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 20 décembre 2026, 17 h 21 », lignes de 21 h 28 à 22 h 54), les dernières lignes de docs/plan/decisions.md (20 déc., de 16 h 26 à 23 h 25 ; mandat du chef du 19 déc., 8 h 36 : le coordinateur pousse, commite, relit, fusionne et lance les commandes du serveur, jamais de push direct sur main), puis docs/sessions/2026-12-20-doc-coordination-2026-12-14-soir.md, en entier (« Reste à faire » dans l'ordre).
> Fais d'abord le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe ; si GraphQL échoue, passe par gh api en REST, et relis avant de republier un commentaire), les boîtes de Codex et de Cursor (travaux-planner\boites\, `.\envoyer.ps1 -Etat` depuis PowerShell 7), puis le serveur (ssh -o BatchMode=yes debian@iplanner.fr depuis PowerShell : journaux ~/planner-bench/etat/e6c.log et ~/planner-bench/etat/cx33.log).
> Priorités : (1) fusionner #450 à CI verte (tête a5a5aa04, l'attente a été arrêtée à la clôture) ; (2) le rapport de Codex sur le lot c2a d'ADM-01c (relire, commiter, puis déposer c2c depuis d37ff820, un lot à la fois : c2a, c2c, c3a, c3d) ; (3) le rapport de Cursor sur QUA-18, puis pousser doc/qua-18-cahier-des-charges jusqu'à 8e9cfd3b et fusionner #576 à CI verte ; (4) la preuve du chiffrement de MOB-08 avec le téléphone du chef (poids déjà relevé, +6,65 Mio) ; (5) relire feat/adm-01c-reprise et la pousser ; (6) relire #578 EDT-09 ; (7) E6c, qui doit finir vers 8 h (heure du serveur) : verdict et proposition de bascule ; puis CX-33. Rappelle au chef les questions 1 à 10 de la fiche.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (chercher à la main en plus de verifier-sensible) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\), la correspondance ne quitte jamais le poste ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo (refusée) ; Codex et Cursor passent par leurs boîtes (envoyer.ps1, -Dossier relatif à travaux-planner, sans ..\), jamais de sous-agent Claude à leur place ; ne pas écrire dans le dossier d'une autre session (qua-18-cahier, adm-01c-reprise) sans la prévenir ; écrire au chef en français.
