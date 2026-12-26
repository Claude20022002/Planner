# Fiche de session : coordination du 21 déc. 2026 (début d'après-midi)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 21 déc. 2026, 14 h 22 ; suite de la [fiche de fin de matinée](2026-12-21-doc-coordination-2026-12-14-soir-2.md) |

Session courte : le chef a demandé de distribuer le travail à Codex et à Cursor, puis de clore. **La relecture de leurs rendus revient à la session suivante.**

## Fait

| Heure | Ce qui a été fait | Commit |
|---|---|---|
| 14 h 12 | Tour d'état : 26 PR ouvertes, aucune nouvelle depuis 13 h 56 ; boîtes vides, aucun lancement ; CX-33 à la semaine 10 (heure du serveur) | |
| 14 h 13 | `origin/main` (`d0bbd691`, QJE-14b comprise) fusionnée dans `doc/adm-01-avenant-routes`, dossier `adm-01-avenant` : `ff5afeeb`, **local, pas poussé** | `ff5afeeb` |
| 14 h 13 | Copie détachée `adm-01-avenant-relecture` à `ff5afeeb`, pour la relecture en lecture seule de Cursor | |
| 14 h 14 | **Codex** lancé (boîte, sujet `adm-01-avenant-qje14b`, pid 37080, effort élevé) : compléter l'avenant avec les routes de QJE-14b (`GET /api/studio-quiz/capacite` et toute autre route nouvelle depuis `506e8cd6`), relevé refait à `d0bbd691`, totaux et question Q13 mis à jour ; s'il ne peut pas commiter, le coordinateur commite | |
| 14 h 14 | **Cursor** : consigne écrite (relecture contradictoire de l'avenant : exhaustivité, gardes de 65 lignes à écart et d'au moins 30 sans écart, écarts cachés, questions Q1 à Q15, liens et neutralité), **pas encore déposée** : le lancement de Codex retient la console de `envoyer.ps1`, la commande de Cursor ne part qu'à la fin de Codex | |
| 14 h 16 | `suivi.md` : ligne de 14 h 16 | `7be5a12c` |

## Vérifié

- `envoyer.ps1 -Etat` à 14 h 21 : Codex en cours depuis 14 h 14 ; aucun rapport encore.
- CX-33 à 14 h 21 : semaine 12, Timefold, répétition 2 (heure du serveur). Fin toujours attendue vers 17 h 30.
- La route `/capacite` existe sur `main` : `backend/routes/studioQuizRoutes.js:55`.
- Aucune adresse IP dans le diff de `suivi.md` (recherche à la main).
- Pas lancé : `verifier-neutre` et `verifier-sensible` sur l'avenant (Codex les lance ; à refaire à la relecture).

## Écarts

- `envoyer.ps1` lancé en avant-plan garde la console tant que l'agent lancé tourne : les deux envois enchaînés dans un seul appel se suivent au lieu de partir ensemble. Lancer chaque envoi seul, en arrière-plan.
- **Le dépôt de la consigne de Cursor dépend de la console de cette session.** Si la session se ferme avant la fin de Codex, la consigne ne part pas. Une copie est gardée dans `travaux-planner\boites\cursor\a-lancer-adm-01-avenant-relecture.md` (hors de `entree`). La copie de la consigne de Codex est dans `codex\journal\2026-12-21-1414-adm-01-avenant-qje14b-source.md`.
- Beaucoup de rapports anciens restent dans `codex\sortie` et `cursor\entree` (jusqu'au 21 déc., 11 h 14) sans être rangés dans `traites` : ils sont tous traités d'après les fiches. Ménage à faire.

## Questions pour le chef

Inchangées depuis la [fiche de fin de matinée](2026-12-21-doc-coordination-2026-12-14-soir-2.md) : questions de l'avenant #582 (après la relecture de Cursor), champ `provisoire` de MOB-08, fermeture des PR #438 à #445, et les questions encore ouvertes (QJE-07, visa d'IAG-02 et question 46, `PHRASE=` sur le serveur, comptes des testeurs, effectif de 1ʳᵉ année GCAU, disque `G:`, machine de mesure, Alexis #508, RLufwa #357).

## Reste à faire, dans l'ordre

1. **Cursor** : si `boites\cursor\entree` (ou `entree\traites`) n'a pas de message `adm-01-avenant-relecture` et que Codex a fini, le lancer : `pwsh -NoProfile -File .\envoyer.ps1 -Agent cursor -Sujet adm-01-avenant-relecture -Fichier "<chemin complet de la copie>" -Dossier adm-01-avenant-relecture -Effort high`, en arrière-plan ; puis supprimer la copie. S'il a déjà été lancé, supprimer seulement la copie.
2. **Rapport de Codex** : relire le complément de l'avenant (`adm-01-avenant`) ; commiter à sa place si son bac à sable a refusé `.git`.
3. **Rapport de Cursor** : s'il dit « à corriger », renvoyer les points à Codex (même dossier). Puis pousser `doc/adm-01-avenant-routes`, mettre à jour le corps de #582 et poser les questions au chef par l'outil de questions. Retirer ensuite le dossier `adm-01-avenant-relecture` (`git worktree remove`).
4. **CX-33** (vers 17 h 30), **bascule du noyau** (#581), **#579** : comme dans la fiche de fin de matinée, points 2, 3 et 5.
5. Ménage des boîtes et dossiers de la fiche de fin de matinée (point 6).

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 21 décembre 2026 », lignes de 10 h 47 à 14 h 16), la fin de docs/plan/decisions.md (21 déc., 10 h 17 et 13 h 50), le § 6 bis du skill coordination et les fiches docs/sessions/2026-12-21-doc-coordination-2026-12-14-soir-2.md puis -3.md.
> Fais d'abord le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), les boîtes de Codex et de Cursor (travaux-planner\boites, pwsh -NoProfile -File .\envoyer.ps1 -Etat ; envoyer.ps1 garde la console tant que l'agent tourne : un envoi par appel, en arrière-plan), puis le serveur depuis PowerShell (ssh -o BatchMode=yes debian@iplanner.fr, le ssh de Git Bash n'a pas la clé), journal ~/planner-bench/etat/cx33.log (semaine 12 à 14 h 21, fin vers 17 h 30). Sur le serveur, jamais l'environnement d'un conteneur ni un fichier .env : une variable nommée non secrète (grep '^NOM='), les secrets par empreinte seulement.
> En cours : Codex complète l'avenant #582 avec les routes de QJE-14b depuis 14 h 14 (dossier adm-01-avenant, branche doc/adm-01-avenant-routes, main fusionnée en ff5afeeb, non poussée ; s'il n'a pas pu commiter, commiter toi-même « ADM-01 : avenant, routes de QJE-14b et relevé à d0bbd691 »). Cursor doit relire l'avenant en lecture seule (dossier adm-01-avenant-relecture) : si sa consigne n'est pas dans sa boîte, la lancer depuis boites\cursor\a-lancer-adm-01-avenant-relecture.md (point 1 de la fiche -3), puis supprimer cette copie. Relis les deux rapports (à ranger dans traites), fais corriger par Codex si Cursor dit « à corriger », pousse la branche, mets à jour #582, retire la copie détachée.
> Priorités : (1) CX-33 : à sa fin (ligne « fin reference-… code 0 » de la dernière référence), copier ~/planner-bench/cas-reel-cx33/resultats hors du dépôt (travaux-planner\resultats-bench\cx33), les donner à Codex par sa boîte pour ses rapports, puis publier etude/mot-14-cas-reel. (2) Bascule du noyau en production : plan #581 visé, le chef t'autorise à lancer les commandes (21 déc., 13 h 50) ; après CX-33 seulement, § 3 du plan (SOLVER_MOTEUR=noyau dans /opt/hestim/.env.docker, recréation du seul solveur), vérifier la valeur par grep '^SOLVER_MOTEUR=', la santé et les journaux, puis demander au chef une génération depuis le site (rapport « Noyau Planner », sans relais) ; fusionner #581 à CI verte ; retour arrière au § 5 si besoin. (3) Au chef, par l'outil de questions : les questions de l'avenant #582 une fois relu, le champ provisoire de MOB-08, la fermeture des PR #438 à #445, et les questions encore ouvertes des fiches. (4) #579 MOB-08 : essai sur le téléphone quand le chef le dit (APK C:\pb\planner-iplanner-apres-mob08-v2-arm64.apk, construit sur 261ce08c), puis fusion.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pour ADM-01c, l'annexe visée gagne toujours ; pas de co-auteur ; lire l'heure avant d'en écrire une ; aucune adresse IP dans le dépôt (chercher à la main en plus de verifier-sensible, pris sur main) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain) ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo ; Codex et Cursor passent par leurs boîtes (envoyer.ps1, -Dossier relatif à travaux-planner, sans ..), jamais de sous-agent Claude à leur place ; ne pas écrire dans le dossier d'une autre session sans la prévenir ; écrire au chef en français.
