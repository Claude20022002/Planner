# Session du 2026-12-16 · VSC-08 · `doc/vsc-08-avenant-unites-epreuves`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC · fonction ouverte par le chef le 14 décembre |
| Dossier de travail | `..\travaux-planner\vsc-08-avenant-unites` |
| Dernier commit | `094a38c0`, base de travail |

## Objectif de la session

Concevoir l’avenant 2 demandé par le chef le 16 décembre. Introduire les unités d’enseignement au-dessus des matières et rendre les épreuves visibles à l’étudiant après publication par le jury. Préparer la migration réservée 0122 et la recette.

## Plan

[Avenant 2 VSC-08](../conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md), à faire viser par le chef après relecture du coordinateur.

## Fait

- Rédigé l’avenant et la présente fiche. Le plan s’appuie sur 0119, l’instantané étudiant, le filtre livré par #526, le relevé scellé et la branche mobile de la version C.
- Proposé huit arbitrages. Ils couvrent notamment le mode de calcul historique, les crédits acquis par unité, le barème et les tentatives affichées, le relevé DOC-01 et les vues filtrées. Estimation proposée L pour les trois lots, à arbitrer en Q7.
- Préparé un jeu fictif avec deux unités, trois matières, quatre lignes d’épreuve après rattrapage, une correction et deux bases. Les valeurs de contrôle sont 12,00 et 10 crédits avant la correction, puis 10,67 et 4 crédits après republication.

## Vérifié

- Contrôle documentaire de 31 liens, de 13 sections et des huit questions. Trois calculs du jeu fictif vérifiés. La référence de vocabulaire étudiant a été lue sur `origin/feat/mob-ab-c`.
- `node scripts/verifier-neutre.mjs` passe sur les chemins couverts par le script, avec sept exceptions existantes. Les exemples de la conception ont été relus séparément.
- Tests applicatifs exécutés : 0. La mission livre deux fichiers Markdown. Les essais unitaires, MySQL, sur le site et sur l’émulateur figurent dans la recette proposée.

## Écarts

- Le dossier contient le plan et la fiche, prêts à ajouter. Le message de mission confie le commit au coordinateur. Le périmètre de la mission limite les modifications du dépôt à ces deux fichiers.

## Questions

| N° | Question | Réponse proposée | État |
|---|---|---|---|
| 1–4 | Schéma 0122, calcul, instantané et saisie | Avenant, § 3, Q1 à Q4 | Visa du chef attendu |
| 5–8 | Relevé, vues, taille et recette | Avenant, § 3, Q5 à Q8 | Visa du chef attendu |

## État laissé

- VSC-08, avenant 2 → plan et fiche rédigés sur `doc/vsc-08-avenant-unites-epreuves`, à relire et commiter par le coordinateur, puis à viser par le chef.

## Reste à faire, dans l’ordre

1. Le coordinateur relit et commite la conception avec la fiche. Il reporte la réservation 0122 et l’état de la fonction dans son suivi.
2. Le chef tranche les huit questions et vise le plan. Le coordinateur consigne les réponses et distribue les lots.
3. Livrer le serveur, puis le site, puis l’application selon la conception visée.

## Commandes de publication, réservées au chef de projet

Depuis le dossier de travail, après relecture et commit du coordinateur.

```powershell
git push -u origin doc/vsc-08-avenant-unites-epreuves
gh pr create --base main --head doc/vsc-08-avenant-unites-epreuves --title "VSC-08 · Avenant 2 sur les unités et les épreuves publiées" --fill
```

## Prompt de reprise

```text
Tu reprends VSC-08, avenant 2, dans ..\travaux-planner\vsc-08-avenant-unites,
branche doc/vsc-08-avenant-unites-epreuves. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md
et docs/sessions/2026-12-16-doc-vsc-08-avenant-unites-epreuves.md.
Le plan et la fiche sont rédigés. Vérifie le commit du coordinateur et consigne
les réponses Q1 à Q8 avec le visa du chef, requis pour 0122 et le contrat étudiant.
Après visa et mission de réalisation, reprends dans l’ordre serveur, site et mobile.
La recette du § 8 est fictive et doit tourner sur deux bases. La mise à jour de
suivi.md revient au coordinateur. Les commandes de publication reviennent au chef.
```
