# Session du 22 décembre 2026, coordination, 6ᵉ fiche

- **Branche** : `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir`
- **Rôle** : coordinateur (skills `coordination`, `relecture-branche`, `equipe`)
- **Fiche précédente** : [2026-12-21-doc-coordination-2026-12-14-soir-5.md](2026-12-21-doc-coordination-2026-12-14-soir-5.md)
- **Fin** : 22 déc., vers 13 h 41. La conversation a été résumée une fois : clôture (AGENTS.md, point 13). La session suivante fait le bilan de l'application mobile.

## Fait

- **Fusionnées sur `main`** : #591 correctif d'audit (`8220a2e2`), #590 IAG-02 I1 (`61fde397`), #594 étude du stockage S3 (`27c6d5be`), **#592 EDT-03 étapes 1 et 2** (`fc1cd1cb`), #595 revue des dépendances (`91b2acc4`).
- **EDT-03** : relecture complète (« à corriger », comme celle de Cursor), puis raccordement du budget moyen et corrections par Codex, commités pour lui (`e169f74e`) ; seconde relecture « prête » ; CI entièrement verte avant la fusion.
- **Déploiement en production** à 10 h 44 (`deployer.sh 61fde39`, après l'essai) : sauvegarde chiffrée avant, aucune migration, solveur toujours sur le noyau, contrôles 404/400/200, conteneurs sains. **EDT-03 et #596 ne sont pas encore en ligne.**
- **Vague 2 du studio lancée à 13 h 35** (fiche d'équipe, § 9) : E9 chez Codex (dossier `edt-09-e9`, branche `feat/edt-09-e9-lectures-enseignant`, lancé sans éditeur, en cours) ; message de D1 donné au chef pour la session « studio » (`feat/edt-09-e1b-refonte-validation`). D2 après D1, F après la fusion d'E2.
- **Relectures** : #595 prête ; #594 prête (deux précisions pour le plan de Caddy) ; #596 Vite 7.3.8 et nginx 1.30.9 codée par Cursor, **prête** (régression 2/2 relancée).
- **Visas du chef** inscrits dans `decisions.md` : seuil de 300 leçons et interrupteur `SOLVER_DIAGNOSTIC`, MOT-13c c1 et c2, menu du studio, plan du second PC, trois plans courts du serveur (Silo, règle de Caddy, Vite et nginx), décisions de la revue des dépendances (MOT-04 devient la sortie de Timefold).
- **Second PC de calcul** : plan court visé (`chore/exp-second-pc-calculs`, PR #597). Installation prévue ce soir avec le chef.
- Boîtes de Codex et de Cursor relevées et rangées à chaque passage.

## Vérifié

- Base de production : aucune session de génération ; le chef n'a lancé aucune génération d'essai.
- Second PC : pas encore joignable en SSH (rien d'installé) ; Tailscale absent du portable.
- CI : #592 verte sur `e169f74e` ; #594 et #595 vertes ; #596 en cours à 13 h 40 ; #597 rouge sur un délai dépassé dans `imports.test.js` (`resetDatabase`, sans lien avec la PR, qui n'est que de la documentation).

## Écarts

- **J'ai donné trois fois un SHA abrégé** à `--match-head-commit`, ce qui fait échouer la fusion : il faut le SHA complet (40 caractères). #594, #595 et #593 ont été retardées par ma faute.
- Heure du visa du second PC écrite avant de lire l'horloge (11 h 13 au lieu de 11 h 12) : corrigée.
- La ligne d'EDT-03 du tableau « Missions en cours » de `suivi.md` est à retirer (fonction fusionnée pour ses étapes 1 et 2 ; l'étape 3 n'est pas attribuée).

## Questions en attente

- **Chef** : déploiement d'EDT-03 et de #596 (proposé après la fusion de #596) ; MOT-13c question 12 ; #587 (clé GPG publique, B2, rclone) ; identifiants EXP des fonctions Silo et Caddy et l'agent qui les code (proposé : la session Claude de l'étude, Silo d'abord) ; MOB-08 (#579) ; questions de la fiche -4 ; plus tard, mysql2 3.26 ou plus.
- **Codex** : rapport R-E1 d'E9 attendu dans `boites\codex\sortie\`.

## Reste à faire, dans l'ordre

1. **#593** : `gh pr merge 593 --squash --admin --match-head-commit 0ed8c7265bec9bb4dde4161b5488a72031e41032`.
2. **#597** : relancer la tâche en échec, puis fusionner à CI verte (SHA complet de `5d2df18e`).
3. **#596** : CI verte, puis fusion avec le SHA complet de `8f4e405e` ; ensuite, déploiement proposé au chef.
4. **E9** : lire le rapport de Codex, répondre ou relire, commiter pour lui. **D1** : relire quand la session « studio » rend. Relecture croisée de Cursor sur chaque PR.
5. **`fix/mot-noyau-td-distance`** pour Codex après E9 (consigne prête dans le brouillon du coordinateur ; dossier `mot-noyau-td-distance` à créer).
6. **Soir** : installation du second PC avec le chef, d'après le plan visé (aucune adresse dans le dépôt).
7. **Bilan de l'application mobile** : prochaine session (prompt ci-dessous).

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (état du 22 déc., 13 h 40), docs/sessions/2026-12-22-doc-coordination-2026-12-14-soir.md (fiche précédente : ce qui est en cours, les commandes en attente), la fin de docs/plan/decisions.md et docs/plan/modules/MOB-application.md.

Tâche principale de la session : dire au chef si l'application mobile est finie, et sinon ce qui reste.
1. Tour d'état rapide (PR, boîtes, Codex sur E9) ; traite d'abord ce qui attend (fiche précédente, « Reste à faire »).
2. Bilan du mobile, en lecture seule :
   - chaque fonction MOB du fichier du module : état écrit, critère de « terminé » relu phrase par phrase contre origin/main (mobile/, routes du serveur appelées), plan et fiches de session ;
   - les branches et PR mobiles encore ouvertes (#579 MOB-08 téléphone, #471 version A, #383, et toute autre branche mobile) : fusionnable, à reprendre ou à abandonner ;
   - suite mobile sur origin/main dans un dossier de travail propre (chiffres), lint, construction ; ce qui manque à l'essai sur un vrai téléphone (MOB-01) et à la mesure d'ouverture (MOB-03, EP-3) ;
   - écarts entre le site et le téléphone pour chaque rôle (étudiant, enseignant, parent, scolarité et direction) ;
   - exigences du cahier des charges qui touchent le téléphone (hors ligne EP-3, poids, accessibilité, arabe).
   Rends un tableau par fonction (fait, partiel, à faire, reporté), la liste de ce qui bloque une version publiable, et les décisions du chef, chacune avec ta recommandation (outil de questions). Ne code rien : un manque devient une fonction proposée, avec sa taille.
3. Écris le bilan dans un fichier du dépôt sur une branche à toi (etude/mob-bilan, docs/conception/mobile/bilan-mob-2026-12.md), sans toucher suivi.md sur cette branche ; l'état va dans suivi.md sur la branche de coordination.

Règles : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit avec le SHA complet de 40 caractères ; vérifier l'état de la PR avant de relancer une fusion coupée). Aucune décision de produit, de migration, de serveur ou de sécurité sans le chef. Aucun code hors d'un plan validé. Pas de co-auteur. Lire l'heure avant d'en écrire une. Aucune adresse IP dans le dépôt (verifier-sensible, plus une recherche à la main). Fichiers de l'école hors du dépôt. Codex et Cursor passent par leurs boîtes (travaux-planner\boites\envoyer.ps1 ; -Etat avant chaque envoi ; un envoi par appel, en arrière-plan ; -Dossier relatif à travaux-planner), jamais de sous-agent Claude à leur place ; Codex n'a ni réseau ni git : le coordinateur commite pour lui. La session « studio » reçoit tes messages par le chef. Serveur : ssh -o BatchMode=yes vers le serveur habituel, depuis PowerShell entre guillemets simples ; jamais l'environnement d'un conteneur, ni un .env, ni la phrase de sauvegarde. DeepSeek sur données fictives seules. Écrire au chef en français.
```
