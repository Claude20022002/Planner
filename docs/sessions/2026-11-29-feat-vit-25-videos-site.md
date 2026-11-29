# Session du 29 novembre 2026 · VIT-25

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, sur demande du chef |
| Branche | `feat/vit-25-videos-site` |
| Dossier de travail | `..\travaux-planner\vit-25-videos-site` |
| Dernier commit | Cette fiche |

## Objectif

Reprendre VIT-25 depuis le feu vert du coordinateur pour Emploi du temps. VIT-26 attend la fin de ce lot.

## Fait

- `abaf508c` consigne le visa du chef du 29 novembre sur les seize propositions du [plan VIT-25](../conception/vitrine/vit-25-videos-site.md).
- `c7940068` intègre le miroir local d’`origin/main` (`590fb724`), avec #295 et #298. La relecture précédente a décodé `https://example.test/appel/demo` dans les boucles Présences FR et EN.
- `a9434231` branche le lecteur sur les icônes partagées Lecture et Pause et précise dans le commentaire que le MP4 attend la lecture.
- `fbce2aef` soumet les scènes et textes FR/EN du lot Emploi du temps au [§ 4.7.1](../conception/vitrine/vit-25-videos-site.md#471-emploi-du-temps-scènes-et-textes-fren-proposés-au-visa-du-chef). Le rapport de génération actuel expose un résumé et les points à corriger. Il masque les contraintes internes du solveur. La scène E-A2, l’étape 3 du guide et la capture associée à VIT-09b sont à recaler sur l’écran existant.

## Vérifié

- Build Astro, 43 pages. Tests unitaires, 171 réussis et un ignoré. Test du HTML construit pour les deux modules et les deux langues, réussi. Parcours Chrome, six scénarios réussis (téléphone, mouvement réduit, économie de données, connexion lente, grand écran et sans JavaScript). Le parcours utilise Chrome installé et le module Playwright du dépôt principal.
- Neutralité, 7 exceptions justifiées. EP-19, page la plus lourde sous le seuil à 137 840 octets. Emploi du temps FR et EN à 102 610 et 102 151 octets transférés. Présences FR et EN à 104 312 et 103 896 octets.
- Médias de #298 en octets (MP4 / WebP). Emploi du temps FR 231 791 / 14 382, EN 221 445 / 14 094. Présences FR 231 959 / 18 750, EN 226 046 / 18 430. Mesures de référence pour les nouvelles scènes.
- Restent à vérifier après le visa et les captures du lot, le poids individuel des nouveaux médias, la recette des nouveaux écrans et axe-core sur la page enrichie. L’accès au moteur Docker local est refusé dans cette session.

## Décision attendue

| N° | Question | Proposition |
|---|---|---|
| 1 | Quel rapport montrer sur la vitrine ? | Valider E-A2 avec le résumé de génération, les points à corriger et leurs liens. Adapter l’étape 3 du guide et la capture VIT-09b en conséquence. |
| 2 | Le chef vise-t-il les scènes et les textes FR/EN ? | Valider le § 4.7.1 avant les captures et l’intégration. |

## Reste à faire

1. Obtenir le visa du chef pour le § 4.7.1.
2. Capturer les quatre séquences avec des données fictives. Déposer les scripts et les sources Remotion. Présenter les captures et les aperçus au chef.
3. Intégrer les médias et les textes visés. Mesurer les boucles et la page, puis lancer les tests de rendu, de parcours et d’accessibilité.
4. Remettre le rapport de lot. Commencer ensuite le plan et la planche de VIT-26.

## Commandes pour le chef après livraison du lot

```powershell
git -C '..\travaux-planner\vit-25-videos-site' push -u origin feat/vit-25-videos-site
gh pr list --head feat/vit-25-videos-site
```

Si aucune PR n’existe, ouvrir la PR du lot à partir de cette branche.

## Prompt de reprise

```text
Reprends VIT-25, lot Emploi du temps, sur feat/vit-25-videos-site.
Lis AGENTS.md, la boîte Codex, la mission VIT-25, le § 4.7.1 du plan et cette fiche.
Le lecteur utilise les icônes vivantes. Le § 4.7.1 attend le visa des scènes et des textes FR/EN.
Après le visa, réalise les captures du frontend sur données fictives, les sources Remotion,
les boucles de 30 à 80 Ko et les images du guide. Montre les captures et les scènes au chef
avant leur intégration. Vérifie EP-19, neutralité, tests, parcours et axe-core.
Tiens cette fiche à jour, dépose le rapport dans la boîte de sortie et ne pousse pas.
VIT-26 vient après ce lot. Quiz et Jeux attendent QJE-17c.
```
