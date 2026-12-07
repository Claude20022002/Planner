# Session du 2026-12-05 · VIT-29a · `feat/vit-29a-composants`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-29a-composants` |
| Dernier commit | Cette fiche |

## Objectif et plan

Livrer les quatre composants attendus par Cursor, puis une planche de trois illustrations pour le choix du chef. Le plan [VIT-29](../conception/vitrine/vit-29-style-captures.md#3-bis-réponses-du-chef-5-décembre-2026-et-découpage) a reçu le visa du chef le 5 décembre. La [mission](../plan/missions/vit-29a.md) fixe les fichiers du lot.

## Fait

- `28774a7f` crée le cadre d'ordinateur à deux tailles de WebP, le paragraphe dont la couleur change au défilement, la section à deux colonnes à partir de 900 px et la FAQ commune. L'étape 1 a son bundle et son rapport dans la boîte Codex.
- `e7f48f77` ajoute trois illustrations originales et leurs textes de remplacement en français, en anglais et en arabe. La planche de 3 000 × 1 194 px est dans `..\boites\ressources\vit-29a\planche-vit-29a.png`.

Les pages par rôle et la FAQ publique utilisent `Faq.astro` directement. `FaqRole.astro` lui transmet ses paramètres pour Emploi du temps, dont Cursor reprend la page dans VIT-29b.

## Vérifié

- Astro 7.4.12 construit 43 pages. Les tests unitaires comptent 176 réussites et un test ignoré. Les tests de rendu comptent 97 réussites, dont 12 comparaisons des questions et réponses avec le JSON-LD.
- Chromium réussit 11 vérifications locales. Elles couvrent la FAQ au clavier sans JavaScript en français et en anglais, la grille de gauche à droite et de droite à gauche à 899 et 900 px, les deux tailles de WebP et la phrase avec défilement, mouvement réduit et JavaScript désactivé. Le RTL a été vérifié sur une page d'essai en arabe. La vitrine publique construit les pages en français et en anglais.
- EP-19 passe sur 57 fichiers HTML, renvois inclus. Le maximum est de 188 636 octets avant et après. Les 12 pages de FAQ et de rôles, Emploi du temps comprise, pèsent entre 62 484 et 171 093 octets après modification, au plus 20 octets de plus qu'avant.
- Les trois SVG s'affichent dans Chromium. Ils pèsent 3 146, 3 047 et 3 792 octets. La neutralité du dépôt passe.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quelles illustrations placer ? | Composer la semaine sur Pourquoi Planner, Faire le point sur Contact, Se croiser sur le campus sur À propos. | Choix du chef sur la planche. Le coordinateur transmet la décision. |
| 2 | Quand retirer le relais `FaqRole.astro` ? | Quand Cursor fait importer `Faq.astro` directement par Emploi du temps. | Coordination entre VIT-29a et VIT-29b. |

## État laissé

VIT-29a est livré pour relecture. Le Git partagé est accessible en lecture. Les trois commits sont dans le bundle final, dont la base est `b0a905ea`. Le répertoire de mission contient les fichiers livrés. Les trois placements attendent le choix du chef.

## Commandes pour le chef de projet

Depuis le dépôt principal. Le bundle se relève dans une référence locale sans modifier les fichiers du dossier de mission.

```powershell
$bundle = '..\travaux-planner\boites\codex\sortie\2026-12-05-vit-29a-composants.bundle'
git bundle verify $bundle
git fetch --no-tags $bundle refs/heads/feat/vit-29a-composants:refs/codex/vit-29a
git log --oneline origin/main..refs/codex/vit-29a
git push origin refs/codex/vit-29a:refs/heads/feat/vit-29a-composants
gh pr create --base main --head feat/vit-29a-composants --title "VIT-29a : composants de la vitrine et illustrations" --fill
```

La branche part de `doc/etude-planificateurs`. Le coordinateur vérifie l'ordre d'intégration de ce plan, de VIT-29a et de VIT-29b avant l'ouverture de la PR.

## Prompt de reprise

```text
Tu reprends VIT-29a dans ..\travaux-planner\vit-29a-composants.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/missions/vit-29a.md,
docs/conception/vitrine/vit-29-style-captures.md et cette fiche.
La boîte Codex contient les bundles de l'étape 1 et de la livraison finale.
Le coordinateur relit l'étape 1 avec Cursor et relève le choix du chef sur la planche.
Cursor intègre les composants et les illustrations retenues dans VIT-29b.
L'import direct de Faq.astro dans Emploi du temps permet de retirer FaqRole.astro.
Vérifie le poids dans le navigateur avec les deux tailles de capture une fois les pages assemblées.
Le chef publie et ouvre la PR. L'agent commite en local.
```
