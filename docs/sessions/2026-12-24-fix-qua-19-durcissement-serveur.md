# Session du 24 décembre 2026 · QUA-19 et EXP-08 · équipe 6 (sécurité)

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session « Reprise équipe 6 Sécurité QUA-19 EXP-08 », VS Code |
| Chantier | QUA (qualité et audit de sécurité) ; EXP-08 (essai d'intrusion) |
| Dossiers de travail | `..\travaux-planner\qua-19-durcissement-serveur`, `qua-19-en-tete-hote`, `qua-19-portees-ecole`, `qua-19-lecture-cookies` |
| Dernier commit | cette fiche, sur `fix/qua-19-durcissement-serveur` (au-dessus de `f6fb78ad`) |

Cette fiche couvre toute la session de reprise de l'équipe 6, du 24 déc. après-midi au soir. Une seconde session de l'équipe 6 a ouvert à 18 h 37 : elle tient #665 (critère 4 de son plan) et a sa propre fiche. Le détail des constats de sécurité reste dans `travaux-planner\boites\securite\`, hors du dépôt.

## Objectif de la session

Reprendre l'équipe 6 : lecture des relais du serveur (en lecture seule, sur accord du chef), intégration des lots 3 et 5 dans #642, visa et code des trois correctifs courts, plan d'EXP-08 ; puis, sur consigne du coordinateur, deux relectures (IAG-02 étape 2, #667) et les rouges de la CI de #642.

## Plan

- [Conception QUA-19, durcissement du serveur](../conception/qualite/qua-19-durcissement-serveur.md), visée par le chef le 23 déc. (lots 1a à 5).
- Trois plans courts visés par le chef le 24 déc. à 14 h 36 : `fix/qua-19-en-tete-hote`, `fix/qua-19-portees-ecole`, `fix/qua-19-lecture-cookies` (chacun dans `docs/conception/qualite/` de sa branche).
- Plan d'EXP-08 (`doc/exp-08-plan-intrusion`) : visé le même jour, propositions 1 à 7 acceptées ; **plafond de `--max-budget` de Strix à fixer par le chef**, Strix ne tourne pas avant.
- Correctif du lot 5 (ce soir) : plan court ci-dessous, sur consigne du coordinateur (19 h 06).

**Plan court du correctif du lot 5.** Cause : avant la première solution, le solveur réel omet `creneauId` et `salleId` de chaque leçon (Jackson réglé avec `default-property-inclusion=non_null`) ; la vérification du lot 5 n'acceptait que `null` ou un entier, refusait le premier état, et la génération échouait aussitôt (parcours `generation.spec.cjs`, bouton « Arrêter » jamais affiché). Ce qui change : `budgetSolveur.js` accepte aussi un champ absent ; un identifiant qui n'est pas un entier reste refusé. Vérification : test de régression rouge puis vert, suite unitaire, parcours par la CI.

## Fait

Sur `fix/qua-19-durcissement-serveur` (#642) :

- `a7417542` (avance rapide locale, de `e2e22bac`) : lots 3 et 5 intégrés, retouches de relecture comprises.
- `c8271d0a` : merge d'`origin/main` (660bb6a5), sur accord du coordinateur.
- `fdca14b2` : test de régression, une leçon pas encore placée sans créneau ni salle.
- `02399bb0` : correctif du lot 5, `idNumerique` accepte `null` ou l'absence.
- `f6fb78ad` : merge d'`origin/main` (6214f9da, avec #669), **commité et poussé par le coordinateur**.

Sur les trois branches des plans courts (poussées par le coordinateur) :

- #663 `fix/qua-19-en-tete-hote`, `be263d95` : `X-Forwarded-Host $host` dans les blocs du relais vers le serveur (`frontend/nginx.conf`, `deploy/vps/nginx-hestim.conf`) et son test.
- #664 `fix/qua-19-portees-ecole`, `7275d798` : un droit réservé à l'école ne prend plus une portée de filière ou de groupe (`matrice.js`, `porteesDuDroit`) et son test.
- #665 `fix/qua-19-lecture-cookies`, `620bf865` : lecture des cookies dans un objet sans prototype, valeur mal encodée gardée brute, et son test. La suite (critère 4, alerte de l'analyse de code) est tenue par l'autre session (`0f51545b`, local).

Hors du dépôt : visas des plans inscrits ; relevés de la lecture des relais du serveur et de l'intégration des lots 3 et 5 dans la boîte de la sécurité.

Relectures rendues au coordinateur (verdict seul) :

- IAG-02 étape 2 (`574a6ae1`) : **prête**, trois remarques sans effet sur le verdict (salle tapée en clair comme le prévoit le plan, échec du fournisseur hors quota comme les autres fonctions d'IA, séance sans groupe refusée).
- #667 `chore/exp-alertes-dependabot` (`5e99ce8f`) : **prête** pour les verrous ; les 11 paquets changés ont la même intégrité que le registre npm, aucun script d'installation.

Ménage : image `node:22-alpine` supprimée à la demande du chef ; conteneurs, réseaux et dossiers de relecture temporaires retirés.

## Vérifié

- #642, après le correctif : test de régression rouge avant (1 échec sur 17), vert après (18 sur 18 avec `contratGeneration`) ; unitaires du backend 139 suites, 1944 sur 1944 ; eslint sans erreur. La cause a été reproduite sur un conteneur jetable de l'image locale du solveur (127.0.0.1, aucune image nouvelle). Après le push, la CI du coordinateur : parcours de génération **vert**.
- #642, rouge du site vitrine (test « les médias Emploi du temps… ») : **pas causé par la branche**. Le même test échouait sur `origin/main` (660bb6a5) avec la même empreinte ; le workflow ne tourne que sur certains chemins. #669, fusionnée dans la branche par le coordinateur, refait les boucles : CI à relire.
- #663 : test rouge puis vert (3 sur 3), `nginx -t` passe, essai local de l'en-tête ; unitaires 125 suites, 1612 sur 1612 ; `oidc.test.js` 8 sur 8.
- #664 : test rouge puis vert ; `tests/habilitations` 71 sur 71 ; unitaires 133 suites, 1876 sur 1876 ; intégration `habilitations/controle.test.js` 8 sur 8 (base 3317). Rouge de la CI dans `migration.test.js` : délai de 30 s dépassé par la remise à zéro de la base (137 s contre 51 à 77 s ailleurs), selon l'autre session ; relance proposée au chef.
- #665 : test rouge puis vert (4 sur 4) ; unitaires 134 suites, 1879 sur 1879 ; intégration `auth.test.js` 20 sur 20.
- IAG-02 : `tests/assistantPlanification` 120 sur 120 et dix sondes temporaires (client d'IA simulé) ; intégration non lancée (verrou tenu par l'équipe d'IAG sur ce fichier).
- `verifier-neutre` passe sur chaque branche ; aucune adresse de serveur dans le dépôt.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Plafond de `--max-budget` de Strix (EXP-08, Q3) | — | attend le chef |
| 2 | Plan de la limite de taille des corps JSON | — | attend le chef |
| 3 | Restreindre la confiance du relais intermédiaire du serveur au seul relais d'entrée (détail dans la boîte de la sécurité) | — | à inscrire au plan du serveur, chef |
| 4 | Relancer le travail en échec de #664 (lenteur du poste de CI) | — | attend le chef |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) :
  - QUA-19, durcissement du serveur : PR #642 ouverte (`f6fb78ad`), lots 1a, 1b, 2, 3, 4 et 5 ;
  - QUA-19, correctifs courts : PR #663, #664 et #665 ouvertes ; #657 et #658 fusionnées ;
  - EXP-08 : plan visé, en attente du plafond de Strix, de la fusion de #642 et de E3.
- La fusion des PR de sécurité se fait sans `--admin`, CI verte, par le chef.
- Les quatre dossiers de travail restent jusqu'à la fusion de leur PR. Leurs `backend\node_modules` sont des jonctions vers `..\travaux-planner\mob-presentation\backend\node_modules` : retirer la jonction (`cmd /c rmdir`) **avant** tout `git worktree remove`.

## Reste à faire, dans l'ordre

1. Chef : relancer le travail en échec de #664 ; fusionner #663, #664, #665 (après la suite de l'autre session) et #642 quand leur CI est verte.
2. Après la fusion de #665 : vérifier que l'alerte de l'analyse de code de main sur la lecture des cookies se ferme (sinon la rejeter pour la même raison).
3. Après la mise en production du lot 3 : recette « deux adresses, deux compteurs » sur le serveur.
4. EXP-08 : quand #642 et E3 sont fusionnées et le plafond de Strix fixé.
5. QUA-19, lot A (OIDC, journal de sécurité, I-1 à I-16) : sur consigne seulement.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-19-durcissement-serveur" push origin fix/qua-19-durcissement-serveur
& "C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe" run rerun 51614079310 --failed
```

## Prompt de reprise

```text
Tu reprends l'équipe 6, sécurité de Planner (QUA-19 et EXP-08).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception
docs/conception/qualite/qua-19-durcissement-serveur.md, cette fiche
(docs/sessions/2026-12-24-fix-qua-19-durcissement-serveur.md, sur fix/qua-19-durcissement-serveur)
et la dernière fiche de l'autre session de l'équipe 6 (fix/qua-19-lecture-cookies),
puis les relevés de travaux-planner\boites\securite\.
Fait : lots 1a à 5 sur #642 (correctif du lot 5 validé par le parcours de la CI) ;
correctifs courts #663, #664, #665 ; #657 et #658 fusionnées ; relectures IAG-02 étape 2
et #667 rendues « prêtes ».
Reste : fusions par le chef (sans --admin) ; vérifier la fermeture de l'alerte des cookies
après #665 ; recette du lot 3 en production ; EXP-08 après #642, E3 et le plafond de Strix.
Questions en attente (chef) : plafond de --max-budget de Strix ; plan de la limite des corps
JSON ; confiance du relais intermédiaire du serveur ; relance du travail en échec de #664.
Ne prends rien de nouveau sans consigne du coordinateur.
Règles : pas de code hors d'un plan validé ; aucun détail d'une faille ouverte hors de
travaux-planner\boites\securite\ ; serveur en lecture seule, après accord du chef dans ta
session ; Strix jamais contre la production ; suivi.md non modifié ; jamais de git push
ni de fusion ; aucun co-auteur dans les commits.
```
