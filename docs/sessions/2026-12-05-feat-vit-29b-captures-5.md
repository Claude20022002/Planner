# Session du 2026-12-05 · VIT-29b · `feat/vit-29b-captures`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-29b-captures` |
| Dernier commit | `389b843e` |

## Objectif de la session

Rendre à Emploi du temps la marge EP-19 perdue par `assetsInlineLimit: 0`, sans remettre d'image en `data:`.

## Plan

Message du coordinateur du 5 décembre, 19 h 21. Le seuil ne bouge pas. Seules les images sortent de `data:`. Le reste garde le seuil Vite de 4 Ko.

## Fait

- `389b843e` : `assetsInlineLimit` est une fonction. Les fichiers `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` et `.avif` ne sont pas intégrés. Les autres ressources reçoivent `undefined`, donc le seuil de 4 Ko.

## Vérifié

Comparaison de `fr/applications/emploi-du-temps/`, même script EP-19, avant `2b41e8e0` puis après.

| | Fichiers | Total |
|---|---:|---:|
| Avant `2b41e8e0` | 15 | 200 216 |
| Après `2b41e8e0` | 29 | 204 798 |
| Après la fonction | 15 | 200 216 |

Les 14 fichiers apparus ne sont pas les deux SVG de l'accueil. Ce sont treize feuilles sous 4 Ko et le script `EnTete` (677 octets). Huit d'entre eux font moins de 1 024 octets et ne sont pas compressés par le compte : `FinDePage` 209, `Apparition` 290, `SectionDeuxColonnes` 301, `Faq` 372, `CaptureEcran` 532, `EnTete` 677, `BoutonPrincipal` 920, `Presentation` 950. Le HTML passe de 18 761 à 14 378 octets transférés, puis revient à 18 761. L'écart net est 4 582 octets.

La police `inter-latin` reste un fichier de 48 256 octets. Aucune police n'est en `data:` : `font-src` reste `'self'`, et tous les sous-ensembles woff2 dépassent 4 Ko. Les feuilles et le script réintégrés sont des blocs `<style>` et `<script>`. `generer-csp.py` leur pose une empreinte dans `style-src` et `script-src`, comme avant `2b41e8e0`.

- `npm run test:unit` : 178 verts, 1 ignoré.
- `npm run build` : 43 pages.
- `node --test "tests/*.rendu.cjs"` : 104 verts, dont `images-data.rendu.cjs`.
- `npm run test:poids` : vert. Page la plus lourde, `fr/applications/emploi-du-temps/index.html`, 200 216 octets. Marge : 4 584 octets.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.

Accueil, même script : `/fr/` 193 620 octets, `/en/` 187 748. Avec `assetsInlineLimit: 0` : 196 895 et 191 005.

## Écarts avec le plan

Aucun. Le fichier du module et `suivi.md` ne sont pas modifiés.

## Questions

Aucune. La question laissée à 19 h 18 est tranchée par le message de 19 h 21.

## État laissé

- État de la fonction, pour `suivi.md` : VIT-29b, correctif de poids commité, en attente de push. Pas de push.
- Chantier VIT : `suivi.md` et `decisions.md` non modifiés.

## Reste à faire, dans l'ordre

1. Reprendre ce commit dans `feat/vit-29c-captures-pages` et relancer les mêmes contrôles.
2. Le chef pousse `feat/vit-29b-captures`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-29b-captures" push -u origin feat/vit-29b-captures
```

#370 est déjà ouverte. Le push n'est pas lancé depuis cette session.

## Prompt de reprise

```text
Tu reprends VIT-29b (captures dans l'ordinateur, accueil du supérieur) du chantier VIT,
sur la branche feat/vit-29b-captures, dans le dossier ..\travaux-planner\vit-29b-captures.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-29-style-captures.md et cette fiche.
Fait : étape 1 (5712f3b6), captures arabes retirées (f5f4d041),
fusion de feat/vit-29a-composants (c559ed93), étape 2 (b1936868),
étape 3 (314a1561), images hors data: (2b41e8e0),
seuil limité aux images (389b843e).
assetsInlineLimit renvoie false pour les images et undefined pour le reste.
Aucune image du site construit ne pointe vers data:.
La page la plus lourde est fr/applications/emploi-du-temps/index.html, 200 216 octets, marge 4 584.
Reste : push du chef sur #370. La capture de quiz attend le chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
