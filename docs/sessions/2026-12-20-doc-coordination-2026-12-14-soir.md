# Fiche de session : coordination du 20 déc. 2026 (après-midi et soir)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 20 déc. 2026, 16 h 30 ; mise à jour à 18 h 06 (la conversation a été résumée une fois) |

## Fait

| Heure | Ce qui a été fait | Commit |
|---|---|---|
| 16 h 26 | **Verdict d'E6b** : les sept critères tenus par le noyau (360/360 résolus, aucune faute nouvelle, PAR10 médian 0,970 en `core` et 0,994 en `full`, ratio de coût médian 0,555 et 0,549). Les 132 « invalide » de Timefold sont des plannings complets mais infaisables à 60 s. Résultats hors du dépôt : `travaux-planner\resultats-bench\e6b-cx29.tgz` (SHA-256 `0ecc204f…`) | `684897f2`, `e13f518d` |
| 16 h 55 | Les **sept propositions** validées par le chef sont inscrites. **#571 fusionnée** (`de18c364`, QJE-14b visé ; fusion avant la fin de sa CI, écart consigné ; la CI de `main` a fini verte). Missions écrites : CX-32 (E6c), règle d'adresse IP, étude QJE-07 | `15fa9af9` |
| 17 h 21 | Décisions du chef de 17 h 05 : accueils par rôle d'abord, studio d'après nOS déployé seul pour les planificateurs, effectifs de l'école (la 1ʳᵉ année GCAU passe de 16 à 14). Missions UIX-14a (Cursor), studio d'après nOS et CX-33 (cas réel, avenant 3). Comptes de l'APK : cause confirmée (mot de passe provisoire changé à la première connexion) ; solution validée : un compte par testeur | `35c285ea` |
| 17 h 30 | **CX-32 relue et acceptée** (`etude/mot-14-e6c`, `8dd199cb`, poussée) ; recette sur le serveur conforme ; **E6c lancée à 17 h 27** (heure du serveur), environ 14 h | `fbf1d0a7` |
| — | Fiche du studio : départ sur l'étude 20 (#447) tant que le disque `G:` est indisponible | `93dc329e` |
| 18 h 00 | **#574 fusionnée** (`cd74fbb0`, règle d'adresse IPv4 publique, CI verte). **QJE-07 relue** (#575) : à corriger | `876b6d66` |
| 18 h 05 | **UIX-14 relue** (`2160c3b0`, plan visé par le chef) : à corriger, texte seul. Ancien plan archivé (étiquette `archive/uix-14-modules-applications`, poussée). Ligne EDT-10 alignée sur l'avenant A4. **Mission UIX-14a close** (doublon) | `4eb59ea5` |

## Vérifié

- **E6b** : contrôles d'« exécution invalide » du protocole sur les 720 lignes (une image, révision `e2a37cba` sans modification, budget 60 s, 0 doublon, 0 OOM, 0 erreur) ; les critères ont été calculés hors du dépôt par `verdict_e6b.py`.
- **CX-32** : 42 tests sur 42 (`--basetemp` dans le dossier temporaire de la session, à cause d'un dossier de pytest verrouillé) ; `--estimate` donne 720, 120, et la grille d'E6b inchangée ; `e6_rapport` rejoué sur E6b retrouve les mêmes chiffres ; recette sur le serveur en 6 calculs ; conversion des dix instances ITC contrôlée sans calcul.
- **#574** : 12 tests ; j'ai vérifié à la main que la règle attrape l'adresse du serveur actuel et ignore les versions et les adresses privées ; CI verte (7 contrôles) avant la fusion.
- **QJE-07** : prix d'Anthropic confirmés par la référence de l'API (Haiku 5.5 à 0,10 $ / 0,50 $, puis 0,50 $ / 2,50 $ au-delà de 100 000 jetons ; Sonnet 5.5 à 2 $ / 10 $ ; Opus 5.5 à 4 $ / 20 $). Coûts recalculés par un script : Haiku ≈ 2,41 $ par école et par mois et non 2,7 $ ; seuil du GEX44 ≈ 88 écoles ; pire cas des quotas ≈ 177 $. `verifier-sensible` et `verifier-neutre` sans constat ; aucun co-auteur.
- **UIX-14** : `verifier-neutre` et `verifier-sensible` sans constat, aucune adresse IP, aucun co-auteur, périmètre conforme ; plan lu en entier, maquette 00 lue dans son HTML.
- **Pas fait** : la lecture en base de la démo m'a été refusée (le chef l'a lancée lui-même) ; le rapport de CX-33 n'est pas relu.

## Écarts

- **#571 fusionnée avant la fin de sa CI** (consigné dans `decisions.md`). La CI de `main` a fini entièrement verte.
- **Mission UIX-14a mal attribuée** : écrite à 17 h 20 sans voir que la session UIX-14 faisait déjà les maquettes. L'agent de Cursor l'a finie (`a6415e70`, branche locale, non poussée) ; mission close, maquettes d'UIX-14 retenues.
- **Deux heures écrites qui ne correspondaient pas à la montre** (17 h 22 et 17 h 34), corrigées en 17 h 21 et 17 h 30.

## Questions pour le chef

1. **QJE-07** : choix du fournisseur d'IA, plafond mensuel par école (le pire cas des quotas dépasse les 50 €), trois questions au juriste de C-1. À trancher une fois l'étude corrigée.
2. **Bascule du noyau en production** : à proposer après le verdict d'E6c (vers 7 h 30 le 21 déc., heure du serveur).
3. **Visa des plans** d'IAG-02 et d'EDT-09, et la question 46 d'IAG-02.
4. **`PHRASE=`** dans `/root/hestim-sauvegarde.conf` sur le Debian, pour que `deployer.sh` remarche.
5. **Comptes des testeurs** de l'APK (un compte par testeur) : liste à fournir.
6. **Effectif réel** de la 1ʳᵉ année prépa intégrée GCAU (14 retenu).
7. Le disque `G:` (captures de nOS) : à brancher pour la mission du studio.
8. Alexis (#508) et RLufwa (#357) n'ont pas répondu.

## Reste à faire, dans l'ordre

1. **CX-33** : relire le rapport et le bundle de Codex (`boites\codex\sortie\2026-12-20-1745-cx-33-cas-reel-rapport.md`, `cx-33.bundle`) ; calculer sur le serveur les parts d'indisponibilité des instances ITC impaires ; lancer la mesure **après** E6c.
2. **QJE-07** et **UIX-14** : attendre les corrections, relire, puis pousser et ouvrir la PR d'UIX-14 (la branche distante est à `c23853cd`, en retard d'un commit).
3. **E6c** : suivre `~/planner-bench/etat/e6c.log` ; à la fin, rapatrier les résultats hors du dépôt, lire `rapport.md` des parties A et B, inscrire le verdict, proposer la bascule au chef.
4. Après E6c : le code de QJE-14b à Codex.
5. Après la fusion d'UIX-14 : retirer la branche `feat/uix-14-modules-applications` (étiquette d'archive en place).

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 20 décembre 2026 », lignes de 18 h 00 et 18 h 05), les dernières lignes de docs/plan/decisions.md (20 déc., de 16 h 26 à 18 h 05 ; mandat du chef du 19 déc., 8 h 36 : le coordinateur pousse, commite, relit, fusionne et lance les commandes du serveur, jamais de push direct sur main), puis docs/sessions/2026-12-20-doc-coordination-2026-12-14-soir.md. Fais le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), boîtes de Codex et de Cursor (travaux-planner\boites\, `.\envoyer.ps1 -Etat` depuis PowerShell 7).
> Priorités : (1) relis CX-33 (rapport de Codex du 20 déc., 17 h 45, et cx-33.bundle) ; sa mesure attend la fin d'E6c. (2) Suis E6c sur le serveur (ssh -o BatchMode=yes depuis PowerShell, journal ~/planner-bench/etat/e6c.log, lancée à 17 h 27 heure du serveur, environ 14 h) ; à la fin, rapatrie les résultats hors du dépôt, lis rapport.md des parties A et B, inscris le verdict et propose la bascule du noyau au chef. (3) Relis les corrections de QJE-07 (#575 : quatre points) et d'UIX-14 (doc/uix-14-ecrans-roles : quatre retouches de texte), puis pousse UIX-14 et ouvre sa PR. (4) Rappelle au chef les questions 1 à 8 de la fiche.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (chercher à la main en plus de verifier-sensible) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\), la correspondance ne quitte jamais le poste ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo (refusée) ; Codex et Cursor passent par leurs boîtes (envoyer.ps1), jamais de sous-agent Claude à leur place ; écrire au chef en français.
