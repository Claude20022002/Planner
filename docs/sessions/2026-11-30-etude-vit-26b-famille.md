# Session du 2026-11-30 · VIT-26c · `etude/vit-26b-famille`

| | |
|---|---|
| Fait par | session Claude (Opus 5.5), à la demande du chef, pendant l’absence de quota de Codex |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-26b-famille` |
| Dernier commit | `6df772b9`, puis cette fiche |

## Objectif de la session

Ajouter quatre figurines dans le style des deux figurines validées de VIT-26b : administration, parent, vacataire et direction d’établissement pour le comparatif. Elles devaient garder les mêmes proportions, le même éclairage et le même rendu. L’enseignant et l’élève devaient sortir à l’identique.

## Plan

Section « Famille » du [plan VIT-26b](../conception/vitrine/vit-26b-blender.md), selon la consigne du chef (fiche de mission VIT-26, section VIT-26c).

## Fait

- `17a8ad4e` : section « Famille » du plan, avec les traits, les carnations, les silhouettes, le découpage du script et le contrôle.
- `6df772b9` : le script est découpé en modules de moins de 300 lignes.
  - Les modules : `formes`, `corps`, `accessoires`, `roles`, `rendre`, plus `planche` pour les WebP et la planche, avec Pillow.
  - Quatre préréglages s’ajoutent. Chaque nouvelle clé est facultative et sa valeur par défaut garde l’ancien calcul.
  - `--role famille` rend seulement les quatre nouveaux rôles.
- Les rendus restent hors du dépôt, dans `..\travaux-planner\boites\ressources\vit-26\blender\famille\` :
  - 12 PNG et 12 WebP ;
  - `mesures.json`, les `*-rendus.json` et `blender.log` ;
  - la planche **`planche-vit-26c-famille.png`**.

## Vérifié

- **Identité des deux figurines validées.** Un premier lancement du script d’origine a reproduit au pixel près les images de VIT-26b. Le rendu est donc déterministe. Le nouveau script a ensuite été comparé aux quatre vues validées, en RGBA après décodage, à deux reprises (pendant le travail, puis au rendu final). Les quatre vues sont identiques.
- Blender 5.2.3 LTS, Cycles CPU, 8 fils, 32 échantillons. Les 12 rendus réussissent en 50 s (code de sortie 0, 12 images enregistrées).
- Les WebP ont les réglages de VIT-26b (Pillow 12.1.1, qualité 82, méthode 6). Les poids de l’enseignant et de l’élève retombent exactement sur ceux de VIT-26b. Le canal alpha est identique pour les 12 vues.
- `node scripts/verifier-neutre.mjs` passe, `git diff --check` est propre et les six modules se compilent.

| Rendu | Temps | PNG (octets) | WebP (octets) |
|---|---:|---:|---:|
| Administration, face | 2,77 s | 148 626 | 8 822 |
| Administration, trois quarts | 2,68 s | 144 028 | 8 198 |
| Parent, face | 2,99 s | 152 758 | 8 034 |
| Parent, trois quarts | 2,92 s | 150 573 | 7 606 |
| Vacataire, face | 3,60 s | 146 693 | 8 408 |
| Vacataire, trois quarts | 3,29 s | 145 196 | 8 046 |
| Direction, face | 3,42 s | 148 766 | 8 164 |
| Direction, trois quarts | 3,99 s | 146 669 | 7 708 |

Les 12 vues de la famille pèsent 97 624 octets en WebP, de 7,6 à 8,8 Ko par vue. Les temps de l’enseignant et de l’élève (de 2,8 à 3,7 s) sont plus courts qu’au premier essai, car la machine était moins chargée.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Les quatre figurines conviennent-elles, ou faut-il changer un trait ? Le carré de l’administration se lit surtout comme des cheveux courts sous le casque. | Visa du chef sur la planche ; retouche par préréglage | ouverte |
| 2 | La direction sert au comparatif : faut-il un fond ou un cadrage particulier ? | Garder le même cadrage que les autres | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-26c → famille rendue, planche au chef, en attente de son visa.
- La suite de VIT-26 est à Codex : squelette, poses, sources `.blend` et GLB, planche d’intégration aux vraies pages.

## Reste à faire, dans l’ordre

1. Visa du chef sur `planche-vit-26c-famille.png`, et retouches éventuelles par préréglage dans `roles.py`.
2. Codex repart de la tête de `etude/vit-26b-famille` pour le squelette, les poses et les sources.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-26b-famille" push -u origin etude/vit-26b-famille
```

La PR attend la fin du lot de Codex sur la même branche.

## Prompt de reprise

```text
Tu reprends VIT-26 (figurines Blender du site) du chantier VIT, sur la branche
etude/vit-26b-famille, dans le dossier ..\travaux-planner\vit-26b-famille.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-26b-blender.md (section « Famille »)
et cette fiche (docs/sessions/2026-11-30-etude-vit-26b-famille.md).
Fait : six figurines par préréglages (vitrine/outils/personnages/roles.py),
enseignant et élève identiques au pixel près aux images validées ; rendus,
mesures et planche dans ..\travaux-planner\boites\ressources\vit-26\blender\famille\.
Reste : visa du chef sur la planche ; puis squelette, poses, sources .blend/GLB
et planche d'intégration (lot de Codex).
Questions en attente : retouches éventuelles des quatre nouveaux rôles.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
