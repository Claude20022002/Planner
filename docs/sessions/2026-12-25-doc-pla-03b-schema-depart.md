# Session du 2026-12-25 · PLA-03b · `doc/pla-03b-schema-depart`

| | |
|---|---|
| Fait par | Codex (GPT-6) |
| Chantier | PLA, bloc A « Héberger une école seule » |
| Dossier de travail | `..\travaux-planner\pla-03b-plan` |
| Dernier commit de travail | `1004cbb6f` |
| PR de suivi | #446, relevé de conception |

## Objectif et plan

Actualiser le [plan du schéma de départ](../conception/plateforme/pla-03b-schema-depart.md) visé le 15 novembre. La mise à jour reprend les onze réponses du chef, R-3 et l'amendement de la question 23. Elle attend le visa du chef sur le schéma partagé. La [fiche du 7 décembre](2026-12-07-doc-pla-03b-schema-depart.md) garde la trace de la version de Qoder.

## Fait

- `b8988e766` fusionne `origin/main` dans la branche documentaire, sans conflit. La tête récupérée est `2d596c35`, un commit après `73aa3286`. Ce commit (#679) concerne le sens de lecture de listes du site. Les deux têtes comptent 100 migrations, jusqu'à 0129.
- `1004cbb6f` actualise le plan seul. Il relève les données de départ, MySQL et les collations, la connexion par école, la photographie de test de QUA-20 et les points de reprise des deux commits locaux du 15 novembre.
- La comparaison à trois versions a montré des conflits dans `.gitattributes` et `backend/package.json` pour `5c505999`, puis dans `backend/migrations/cli.js` et `backend/server.js` pour `5232a93e`. Le plan recommande de refaire les deux lots sur une tête actuelle en reprenant les diffs utiles. La décision du 9 décembre de garder la branche locale reste la référence jusqu'à arbitrage du chef.

## Vérifié

- 100 fichiers de migration sur chacune des deux têtes de `main`. 38 de plus que dans le fichier du 15 novembre. 26 fichiers de tests appellent actuellement `migrateurPour`.
- `git diff --check` et `node scripts/verifier-neutre.mjs` passent. La lecture des diffs et la comparaison Git ont été faites sans appliquer les deux commits locaux.
- Les références chiffrées disponibles sont les 15 s des 60 migrations de PLA-06, les durées des jobs de #173 et les remises à zéro de QUA-20. Le temps isolé des 100 migrations et le nombre de tables attendent une mesure sur base jetable après visa. Cette session a ouvert zéro base et lancé zéro test SQL.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Sur quelle branche refaire 1/4 et 2/4 ? | Une branche neuve issue de `main`, en gardant la branche du 15 novembre comme référence. | Au chef |
| 2 | Quel périmètre pour le lot 3/4 ? | Inclure la préparation et la reconstruction QUA-20, conserver les tests de migrations ciblées et relever les autres créations de bases secondaires à convertir. | Relevé au coordinateur, périmètre au visa du chef |
| 3 | Quel contrat de collations pour la recette ? | MySQL 8.4.13, bases sans option pour la comparaison de référence, contrôle séparé du banc et des parcours. | Au chef |
| 4 | Comment chiffrer le gain ? | Mesurer le rejeu et le chargement à SHA et MySQL identiques, puis relever séparément QUA-20 et la CI, sans seuil. | Au chef avec le plan |

## État laissé

PLA-03b, bloc A, plan actualisé et commité localement. La mise à jour attend le visa du chef et le choix du support de la reprise. Le coordinateur reporte cet état dans le suivi, relit le plan et prépare le relevé des points d'entrée du lot 3/4.

## Reste à faire

1. Faire publier le relevé révisé dans #446 par le chef et recueillir sa décision sur les quatre questions.
2. Après visa, mettre le plan visé dans la branche de code choisie, commité seul, puis reprendre les lots 1/4 et 2/4 comme indiqué au § 6 du plan.
3. Mettre à jour les tests et les intégrer à QUA-20 au lot 3/4. Mesurer le gain, documenter la régénération et remettre le lot 4/4 au coordinateur et au chef.

## Commande pour le chef de projet

Depuis le dépôt principal, pour mettre à jour la PR #446 existante.

```powershell
git -C "..\travaux-planner\pla-03b-plan" push origin doc/pla-03b-schema-depart
```

## Prompt de reprise

```text
Tu reprends PLA-03b, schéma de départ d'une base neuve, dans le bloc A de Planner.
Le relevé documentaire est sur doc/pla-03b-schema-depart, dans
..\travaux-planner\pla-03b-plan, PR #446. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la mission docs/plan/missions/pla-03b.md, cette fiche
et docs/conception/plateforme/pla-03b-schema-depart.md.
Fait le 25 déc. : origin/main fusionnée (b8988e766), plan R-3 actualisé (1004cbb6f),
100 migrations recensées, aucun code écrit. Le plan compte quatre questions.
Attends le visa du chef et son choix de branche pour refaire 1/4 et 2/4.
Ensuite, suis le § 6 du plan. Garde la branche locale du 15 novembre et son
amendement q. 23 comme références. Préserve les restaurations QUA-20 et le rejeu
ciblé des tests de migrations. Mesure le gain selon le § 5.
Le coordinateur tient suivi.md et decisions.md. L'agent commite ses fichiers en
local, rédige sa fiche de session et remet les commandes de publication au chef.
```
