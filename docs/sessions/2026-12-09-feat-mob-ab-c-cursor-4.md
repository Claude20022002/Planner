# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `0d23df81` |

## Objectif de la session

Traiter les quatre messages restés dans la boîte, sans coder les quatre lots dont la conception n'est pas validée.

## Plan

Consigne du coordinateur du 9 déc. à 15 h 05, qui renvoie à celle de 14 h 35. Conception validée de Whissy pour Q14 : [docs/conception/application/mob-ab-c-cours-et-supports.md](../conception/application/mob-ab-c-cours-et-supports.md). Conception encore en attente : [docs/conception/application/mob-ab-c-demandes-9-dec.md](../conception/application/mob-ab-c-demandes-9-dec.md).

## Fait

- `19968e62` — le trajet entre campus est masqué (`TRAJET_ACTIF` faux). Aucun appel.
- `fec4c03f` — confirmation avant de déposer, de supprimer ou de retirer. `occupe` sans accent.
- `0d23df81` — la fiche document lit un document de la Bibliothèque (`bibliotheque=<uid>`), poids puis lien, reprise N3.

Les retouches de l'idée (message de 14 h 15) ne font pas l'objet d'un commit : elles attendent le prochain passage sur `app/idee.jsx`.

## Vérifié

- `npx jest` dans `mobile/` : 72 suites, 491 tests verts. Lancé sur l'ensemble des changements, avant les trois commits.
- `imports-resolus.test.js` avant chaque commit : 1 test vert.
- ESLint des sources touchées : 0 erreur. 3 avertissements anciens dans `i18n.js`.
- Pas d'essai sur l'émulateur : pas de téléphone branché.
- Pas de `git push`. `suivi.md` n'est pas modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les 16 questions de `mob-ab-c-demandes-9-dec.md`. | en attente du chef | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours. Trajet masqué, confirmations en place, Q14 en local. La conception des quatre lots attend le « validé ».
- Chantier MOB : pas de code des offres, de la frise, des diagrammes d'absences ni des archives. Q11 pas commencé.

## Reste à faire, dans l'ordre

1. Les trois retouches de `app/idee.jsx`, dans le prochain commit qui touchera ce fichier.
2. Q11, seulement quand le coordinateur dira que l'espace de Whissy est fusionné.
3. Le chef valide, ou corrige, `docs/conception/application/mob-ab-c-demandes-9-dec.md`.
4. Après le « validé » : offres, puis frise, puis diagrammes d'absences. Un commit par lot.
5. Les archives attendent leur migration. Le défaut du trajet (même jour seulement) attend la fin de la démo.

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
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-4.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : 19968e62 (trajet masqué, TRAJET_ACTIF faux), fec4c03f (confirmations
Mon stage et anciens), 0d23df81 (Q14, fiche document et Bibliothèque).
90188be8 (conception des quatre lots) n'est pas validée : pas de code.
Pas de push.
Reste : les trois retouches de app/idee.jsx (erreur sous le champ,
ActivityIndicator, pastilles radio), dans le prochain commit qui touchera
ce fichier. Q11 seulement quand le coordinateur le dit. Ensuite, après le
« validé » : offres, frise, diagrammes d'absences. Les archives attendent
leur migration. « Mes cours » quitte la Bibliothèque seulement quand
l'espace de Whissy existe. Le défaut du trajet (même jour seulement) attend
la fin de la démo.
Règle d'écran : pas de Animated.View dont le style mêle un style fixe et un
style animé. ui/Appui et ui/Apparition passent par className.
Fichiers interdits : navigation/, verre/, auth/, intro/, app/cours/, cours/.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
