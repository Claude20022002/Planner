# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `90188be8` |

## Objectif de la session

Finir les quatre écrans P1, puis écrire la conception des quatre demandes du chef (13 h 50), sans en coder une ligne.

## Plan

Écrans : [docs/conception/application/mob-ab-c-ecrans-manquants.md](../conception/application/mob-ab-c-ecrans-manquants.md), validée par le chef le 9 déc. vers 13 h 19.

Conception en attente : [docs/conception/application/mob-ab-c-demandes-9-dec.md](../conception/application/mob-ab-c-demandes-9-dec.md).

## Fait

- `4f11c61f` — temps jusqu’au campus de la séance suivante.
- `c01cf20c` — Mon stage, depuis Carrière.
- `01b47471` — réseau des anciens, depuis Carrière.
- `90188be8` — conception des quatre lots (offres, frise, absences, archives), « Validé » en attente.

L’idée de projet était déjà dans `60d4374e` (fiche cursor-2).

## Vérifié

- Trajet : `trajet.test.js`, 4 tests verts. ESLint des fichiers touchés : 0 erreur.
- Mon stage : `convention.test.js`, `carriere.test.js`, `textes-humains.test.js`, 23 tests verts. ESLint : 0 erreur.
- Anciens : `ancien.test.js`, 4 tests verts. Le test Carrière exige `/stage/moi` et interdit `/stage/offres`. ESLint des fichiers de l’écran : 0 erreur.
- Pas d’essai sur l’émulateur : pas de téléphone branché dans cette session.
- Pas de `git push`. `suivi.md` n’est pas modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les 16 questions de `mob-ab-c-demandes-9-dec.md`. | en attente du chef | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours. Les quatre écrans P1 sont en local. La conception des quatre lots attend le « validé ».
- Chantier MOB : pas de code P2. Pas de code des offres « Indeed », de la frise, des diagrammes d’absences ni des archives avant ce « validé ».

## Reste à faire, dans l'ordre

1. Le chef valide, ou corrige, `docs/conception/application/mob-ab-c-demandes-9-dec.md`.
2. Après le « validé » : offres, puis frise, puis diagrammes d’absences. Un commit par lot.
3. Les archives et le retrait de « Mes cours » attendent, l’une la migration, l’autre l’espace de Whissy.
4. Pas de code P2.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La demande de fusion existe déjà : https://github.com/Claude20022002/Planner/pull/457. Pas une nouvelle à ouvrir.

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-ab-c-demandes-9-dec.md
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-3.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : 4f11c61f (trajet), c01cf20c (Mon stage), 01b47471 (anciens),
90188be8 (conception des quatre lots, pas encore validée).
Pas de push. Pas d'émulateur.
Reste : rien à coder tant que le chef n'a pas écrit « validé » sur
docs/conception/application/mob-ab-c-demandes-9-dec.md.
Ensuite, dans l'ordre : offres, frise, diagrammes d'absences.
Les archives attendent leur migration. « Mes cours » quitte la Bibliothèque
seulement quand l'espace de Whissy existe.
Règle d'écran : pas de Animated.View dont le style mêle un style fixe et un
style animé. ui/Appui et ui/Apparition passent par className.
Fichiers interdits : navigation/, verre/, auth/, intro/, app/cours/, cours/.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
