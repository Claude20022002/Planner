# Fiche de session : coordination du 21 déc. 2026 (après-midi et soir)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 21 déc. 2026, 19 h 10 ; suite de la [fiche -3](2026-12-21-doc-coordination-2026-12-14-soir-3.md) |

## Fait

| Heure | Ce qui a été fait | Commit ou PR |
|---|---|---|
| 14 h 24 | **#582** : complément de Codex (routes de QJE-14b) commité par le coordinateur, son bac à sable refusant `.git` ; branche poussée, corps de PR à jour | `e3a2ce90` |
| 14 h 24 | **Cursor** lancé avec l'ancienne consigne par l'envoi enchaîné de la session précédente ; il a relu l'avenant complet (`e3a2ce90`). Verdict à 14 h 33 : **à corriger**, dix points (relevé identique à celui de Codex : 620 / 619 / 26 / 593 / 418 / 175) | |
| 14 h 43 | Corrections de Codex commitées par le coordinateur : **175 routes, 63 écarts, 17 questions** (Q16 notifications, Q17 offres) | `96c525e6` |
| 14 h 51 | **Visa du chef** : les 17 propositions de l'avenant ; correctif immédiat des offres et des notifications ; MOB-08 `provisoire` plus tard ; **PR #438 à #441, #444, #445 fermées** (renvoi à #580) | `64812242` |
| 14 h 58 | **Plan court du correctif** écrit (#584) et visé (SYS garde la lecture des offres jusqu'au lot de l'avenant ; offres sans filière publiées pour l'ENS responsable) | `69886e69`, `dc168b39` |
| 15 h 03 | **RI-60 [B]** (décision du chef) : textes des interfaces passés par le skill `unslop` ; règle dans `regles-interface.md` et renvoi au point 8 d'`AGENTS.md`, sur une branche partie de `main` | #585, `58cb5d9b` |
| 15 h 04 | Deux écarts signalés par Codex avant le code (contrôle SCO, 403 CSRF devant le 401) tranchés dans le plan | `9c108de8` |
| 15 h 14 | Code du correctif rendu par Codex, commité par le coordinateur | `0e4d7c21`, `9ab58d11` |
| 15 h 43 | **#582 fusionnée** | `02c1c18e` |
| 15 h 50 | **#585 fusionnée** | `1b8495a5` |
| 15 h 55 | Ménage : 75 rapports de Codex et 49 de Cursor rangés dans `sortie\traites` ; dossiers `adm-01-avenant`, `adm-01-avenant-relecture`, `ri-60-unslop`, `fix-offres-notifications`, `coord-edt-09`, `adm-01c-reprise`, `adm-01c-inventaire`, `mot-14-bascule` retirés (jonctions retirées par `rmdir`) ; conteneurs de test 3381, 3382, 3383 arrêtés (accord du chef) | |
| 16 h 01 | **#584 fusionnée** (code de `main` identique à la tête relue) | `ed20c127` |
| 16 h 22 | **CX-33 finie** (heure du serveur), cinq instances au code 0 ; résultats copiés dans `travaux-planner\resultats-bench\cx33` (20 fichiers, tailles vérifiées) | |
| 16 h 27 | **Bascule du noyau** (plan #581, § 3) : `SOLVER_MOTEUR=noyau`, solveur seul recréé, sain | |
| 16 h 39 | Codex : comparaison de CX-33 et rapports hors dépôt ; fiche commitée par le coordinateur ; **`etude/mot-14-cas-reel` publiée** | `f2f4f741`, #586 |
| 16 h 45 | Phrase des sauvegardes créée sur le serveur sans affichage (accord du chef) ; `hestim-sauvegarde.conf` créé | |
| 16 h 47 | **Production à `ed20c127`** par `deployer.sh` : sauvegarde chiffrée, migrations 0084, 0118, 0124 | |
| 17 h 48 | **#581 fusionnée** après ajout du compte rendu et d'une vérification par `printenv` | `27489bcc`, `9db1be7d` |
| 19 h 08 | **Plan court des sauvegardes quotidiennes** écrit et visé, PR prête | #587, `97f07d6c`, `999a27b9` |

## Vérifié

- **#584** : intégration sur MySQL (conteneur 3383) : `offresStage`, `offresStageLecture`, `notifications` : **32/32**. Sans le correctif, **6 échecs**, exactement les tests de régression ; les 7 qui passent sont le contrôle SCO et les tests existants. Codex : 1 361 tests unitaires. CI verte sur la tête relue.
- **#582, #585, #581, #584** : CI complète verte sur la tête fusionnée (`--admin --match-head-commit`).
- **Production** (16 h 47, puis 19 h 08) : serveur, site et solveur `healthy` ; `printenv SOLVER_MOTEUR` = `noyau` ; contrôles du script 404, 400, 200 ; sans session, `/api/offres-stage` et `PATCH /api/notifications/lire` répondent 401. Journaux du solveur sans relais ni erreur.
- **CX-33** (rapport de Codex) : 540 passages, 630 comparaisons ; noyau 270/270 ; Timefold 258/270 (12 `h10_unavailable`) ; 13 tests du comparateur.
- `verifier-sensible` (pris sur `main`), `verifier-neutre` et une recherche manuelle d'adresses IP sur chaque push : propres. Aucun co-auteur.
- **Pas vérifié** : une génération réelle depuis le site sur le noyau (au chef) ; le refus des offres à un compte de direction en production (couvert par les tests, pas essayé en ligne).

## Écarts

- **Double lancement de Cursor évité de justesse** : l'envoi enchaîné de la session précédente a lancé Cursor avec l'ancienne consigne, et le mien a déposé un second message. J'ai retiré ce second message de sa boîte ; Cursor l'avait lu avant et a relu la bonne version. Règle : regarder `envoyer.ps1 -Etat` et la boîte d'entrée juste avant tout envoi.
- **Heures** écrites à tort trois fois (15 h 05, 15 h 08, 16 h 44), corrigées avant push après lecture de l'horloge.
- `deployer.sh` refuse un commit de 8 caractères : 7 ou 40.
- **Aucune sauvegarde automatique ne tournait en production** jusqu'ici, et `deployer.sh` n'avait pas sa phrase : constaté au premier essai de déploiement, qui s'est arrêté avant tout changement.
- Le § 3 du plan #581 lisait l'environnement complet du conteneur : remplacé par `printenv SOLVER_MOTEUR` (§ 6 bis du skill `coordination`).
- Coupures réseau vers GitHub (deux fois) : vérifier l'état d'une PR avant de relancer une fusion.

## Questions pour le chef

1. **Génération d'essai** depuis le site, école de démonstration : rapport « Noyau Planner », sans relais.
2. **Compte de direction** : ouvrir les offres de stage, 403 attendu.
3. **Copie de la phrase** des sauvegardes hors du serveur (`sudo cat /root/hestim-sauvegarde.phrase`, lue par le chef lui-même).
4. **#587** : paire de clés GPG (envoyer la clé publique), compte et compartiment B2 avec clé sans effacement, puis `rclone config create` sur le serveur.
5. **CX-33** : relire `rapport-ecole.md` (hors dépôt) avant tout envoi ; effectif définitif de la classe codée « 14 » ; confirmer le codage des groupes et surveillances.
6. **Déjà ouvertes** : QJE-07 (fournisseur, plafond) ; visa d'IAG-02 et question 46 ; comptes des testeurs de l'APK ; disque `G:` ; machine de mesure dédiée ; Alexis (#508) et RLufwa (#357) ; boîtes d'Alexis (19 messages) et de Whissy (5) non rangées.

## Reste à faire, dans l'ordre

1. **Après l'essai du chef** : lire les journaux du solveur et le rapport de génération ; en cas de relais répété, retour arrière du § 5 de `mot-14-bascule-production.md`.
2. **#587** : dès la clé publique et `rclone` réglés par le chef : `apt install cron`, réglages `CLE_PUBLIQUE`, `DESTINATION`, `SUPPRESSION_DISTANTE=non`, ligne de cron à 2 h 15, premier passage (code 0 attendu, 3 = pas sorti du serveur), `rclone ls` ; puis fusion de #587 à CI verte.
3. **#579 MOB-08** : essai sur le téléphone quand le chef le dit (APK `C:\pb\planner-iplanner-apres-mob08-v2-arm64.apk`, `261ce08c`), puis fusion ; retirer ensuite `apk-avant` et `apk-mob-08`.
4. **#586** (étude du cas réel) : laisser en brouillon jusqu'à la relecture de la version pour l'école.
5. Lot de code de l'avenant #582 (175 routes) : à planifier ; il retire la lecture des offres à SYS en donnant l'écran à SCO.
6. Ménage restant : conteneurs arrêtés 3381, 3382, 3383 à supprimer quand le chef le dit ; ne pas toucher 3371.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md (RI-60 au point 8), docs/plan/README.md, docs/plan/suivi.md (section « État au 21 décembre 2026 », lignes de 14 h 30 à 19 h 09), la fin de docs/plan/decisions.md (21 déc., de 14 h 51 à 19 h 08), le § 6 bis du skill coordination et la fiche docs/sessions/2026-12-21-doc-coordination-2026-12-14-soir-4.md.
> État : la production tourne sur main à ed20c127 (déployée le 21 déc. à 16 h 47 par deployer.sh, migrations 0084, 0118, 0124) avec le noyau comme moteur (SOLVER_MOTEUR=noyau depuis 16 h 27). #582, #584, #585, #581 sont fusionnées. CX-33 est finie et comparée (#586, brouillon). Le plan des sauvegardes quotidiennes (#587) est visé et attend la clé publique GPG et le compte B2 du chef.
> Fais d'abord le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), les boîtes de Codex et de Cursor (travaux-planner\boites, pwsh -NoProfile -File .\envoyer.ps1 -Etat, et la boîte d'entrée, avant tout envoi ; un envoi par appel, en arrière-plan), puis le serveur depuis PowerShell (ssh -o BatchMode=yes debian@iplanner.fr ; sudo sans mot de passe) : santé des conteneurs, docker exec hestim_solver printenv SOLVER_MOTEUR, journaux du solveur (relais ou erreur). Sur le serveur, jamais l'environnement d'un conteneur, ni un fichier .env, ni /root/hestim-sauvegarde.phrase : une variable nommée, les secrets par taille ou empreinte tronquée.
> Priorités : (1) si le chef a fait sa génération d'essai, la vérifier (rapport « Noyau Planner », sans relais) ; retour arrière au § 5 de docs/conception/moteur-planification/mot-14-bascule-production.md si besoin. (2) #587 : quand le chef a donné sa clé publique et réglé rclone, suivre le § 2 du plan (cron, réglages, premier passage, contrôles), puis fusionner à CI verte. (3) Au chef, par l'outil de questions : les questions encore ouvertes de la fiche -4. (4) #579 MOB-08 : essai sur le téléphone quand le chef le dit, puis fusion.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit ; vérifier l'état de la PR avant de relancer une fusion coupée) ; deployer.sh prend un commit de 7 ou 40 caractères ; aucune décision de produit, de nouvelle migration, de serveur ou de sécurité sans le chef ; pas de co-auteur ; lire l'heure avant d'en écrire une ; aucune adresse IP dans le dépôt (verifier-sensible pris sur main, plus une recherche à la main) ; aucun code hors d'un plan validé ; textes d'interface selon RI-60 ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain) ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo ; Codex et Cursor passent par leurs boîtes (envoyer.ps1, -Dossier relatif à travaux-planner, sans ..), jamais de sous-agent Claude à leur place ; ne pas écrire dans le dossier d'une autre session sans la prévenir ; écrire au chef en français.
