# Session du 13 décembre 2026 · VSC-15 · `feat/vsc-15-projets-filiere`

| | |
|---|---|
| Fait par | Codex |
| Fonction | VSC-15 · Projets de filière · lot serveur |
| Dossier de travail | `..\travaux-planner\vsc-15-projets-filiere` |
| Dernier commit | `123ba852` |

## Objectif et plan

Réaliser l’étape 2 de la [conception visée par le chef](../conception/vie-scolaire/vsc-15-projets-filiere.md) après la fusion de S1 (`e2dc78b2`, #516). La réponse 2 du chef confirme aussi le schéma de la proposition 1. Le § 10 bis fixe la portée de gestion, les 90 jours après le dernier jalon, le choix de garder et l’encadrant principal.

## Fait

- Migration 0117 additive, quatre modèles résolus dans l’école courante, clés de rattachement et suppression en cascade. La descente refuse de supprimer des tables qui contiennent des projets.
- API de création, lecture, publication, modification et retrait. Elle vérifie les rôles et les droits dans l’école, limite la consultation aux cibles de la filière et de l’année, filtre avant la pagination et réserve les champs de gestion au gestionnaire.
- S1 et VSC-15 partagent la validation, les métadonnées et le transport des pièces privées. VSC-15 revérifie la portée avant le corps brut et sous verrou lors de l’écriture. Les journaux de refus et de mutation utilisent les identifiants techniques.
- Purge quotidienne par école avec contrôle sous verrou du dernier jalon et du choix de garder. Un brouillon sans jalon n’a pas de date de purge calculable. La fiche d’un projet masque l’identité de l’encadrant si son compte a été anonymisé.
- [Contrat de l’API](../api/projets-filiere.md) et traitement T-22 du [registre](../conformite/registre-traitements.md).
- Le lot est dans le dossier de travail. Le message du coordinateur lui réserve la relecture et le commit.

## Vérifié

- Backend · 91 suites unitaires réussies, 1 219 tests réussis. Le dossier VSC-15 partage des dépendances sans les deux modules AWS, retrouvés dans les dépendances locales de S1 et fournis à Jest via `--modulePaths`.
- Lint du backend · 0 erreur, 16 avertissements de longueur existants. `git diff --check` passe.
- Quatre assertions locales vérifient le calcul de la date de purge, le choix de garder, la déduplication des groupes et le refus du 29 février dans une année non bissextile.
- Le générateur du dialecte MySQL produit quatre créations de table, trois index et deux contraintes `CHECK` pour la migration 0117. Le serveur MySQL reste nécessaire pour vérifier leur application.
- Jest charge les deux suites VSC-15 et dénombre huit cas. Leur exécution sur MySQL 8.4 revient au coordinateur.

Les deux suites VSC-15 préparent la recette de la migration et du retour arrière, des rôles et changements de cible, des pièces et de la reprise, et de la purge MySQL dans deux écoles. Le coordinateur exécute cette recette sur sa base jetable. La grille de relecture s’appuie sur `securite-droits`, `protection-donnees` et l’ASVS du dépôt.

## État laissé

- VSC-15 → lot serveur en relecture, avec recette MySQL et commit à faire par le coordinateur.
- Le lot site suit la relecture. VSC-15b est l’étape distincte des rendus et des équipes.

## Reste à faire, dans l’ordre

1. Le coordinateur rejoue les deux suites VSC-15 et les suites S1 sur MySQL 8.4 et relit la portée, les journaux et la purge. Il commite le lot serveur et cette fiche.
2. Reprendre l’étape 3 pour le formulaire, le détail imprimable, la démonstration et les parcours du site. Après fusion, transmettre le contrat à la version C.

La recette ciblée depuis `backend/`.

```powershell
npm run test:integration -- --runInBand projetsFiliere evenementsFichiers
```

## Commandes pour le chef de projet

Après la relecture et le commit du coordinateur, depuis ce dossier si le chef choisit de publier la branche.

```powershell
git push -u origin feat/vsc-15-projets-filiere
gh pr create --base main --head feat/vsc-15-projets-filiere --title "VSC-15 : projets de filière" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-15 sur feat/vsc-15-projets-filiere dans
..\travaux-planner\vsc-15-projets-filiere. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la conception visée et cette fiche. Le lot serveur est
prêt pour relecture et recette MySQL 8.4 dans deux écoles. Après relecture
et commit du coordinateur, reprends l’étape 3 du plan, puis transmets
le contrat docs/api/projets-filiere.md à la version C après fusion.
Le coordinateur tient le suivi et le chef publie la branche.
```
