# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `e7cd52f9` |

## Objectif de la session

Coder le lot Offres, le premier des quatre lots dont le chef a validé la conception. Ne pas passer à la frise avant l'accord du coordinateur.

## Plan

Conception validée par le chef le 9 déc. à 20 h 55, telle quelle : [docs/conception/application/mob-ab-c-demandes-9-dec.md](../conception/application/mob-ab-c-demandes-9-dec.md) (`d0f836d9`). Consigne du coordinateur du 9 déc. à 20 h 56. La fiche `cursor-4` était déjà suivie (`8478723d`) : pas de second commit pour elle.

## Fait

- `e7cd52f9` — liste des offres : la filière et le niveau partent sur `GET /offres-stage`. La recherche, la ville, la période, la gratification et les trois tris restent sur le téléphone. La carte montre le titre, l'entreprise, la ville, les dates et la gratification. Postuler ouvre le lien https, sinon le courriel. Un lien http n'est pas proposé. Les deux adresses restent lisibles sur la fiche. Hors connexion, le cache de la lecture est relu.

Les retouches de `app/idee.jsx` ne font pas l'objet de ce commit : ce fichier n'est pas touché.

## Vérifié

- `npx jest` dans `mobile/` : 72 suites, 496 tests verts.
- `imports-resolus.test.js` : 1 test vert (inclus dans la suite).
- `npx eslint src` : 0 erreur. 3 avertissements anciens dans `i18n.js`.
- `node scripts/verifier-neutre.mjs` : OK.
- Poids d'une offre renvoyée par la vue complète : environ 900 octets pour une description de 368 caractères, plus l'enveloppe `{ data: […] }`. La route n'est pas paginée : le téléphone reçoit toute la liste. Aucun fichier n'est téléchargé.
- Pas d'essai sur l'émulateur : pas de téléphone branché.
- Pas de `git push`. `suivi.md` n'est pas modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | La période, sur le téléphone : en cours, à venir, passées, par rapport au jour du téléphone. Pas de calendrier. | proposée dans `e7cd52f9` | ouverte |
| 2 | La gratification : avec un montant, ou sans. Pas de seuil, le chef n'en a pas fixé. | proposée dans `e7cd52f9` | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours. Lot Offres en local (`e7cd52f9`). La frise et les diagrammes d'absences attendent l'accord sur ce lot.
- Chantier MOB : pas de code de la frise, des diagrammes d'absences ni des archives. Q11 pas commencé.

## Reste à faire, dans l'ordre

1. L'accord du coordinateur sur le lot Offres. S'il corrige la période ou la gratification, reprendre ce lot avant la frise.
2. La frise, puis les diagrammes d'absences. Un commit par lot, un rapport après chacun.
3. Les trois retouches de `app/idee.jsx`, dans le prochain commit qui touchera ce fichier.
4. Q11, seulement quand le coordinateur dira que l'espace de Whissy est fusionné.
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
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-5.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : e7cd52f9 (lot Offres). La filière et le niveau partent sur
GET /offres-stage. La ville, la période, la gratification et les trois tris
restent sur le téléphone. Postuler : https, sinon le courriel. La carte
n'affiche ni auteur, ni jeton, ni statut.
Pas de push. Ne pas commencer la frise tant que le coordinateur n'a pas
accepté ce lot.
Questions ouvertes : la période (en cours, à venir, passées) et la
gratification (avec ou sans, sans seuil).
Reste : les trois retouches de app/idee.jsx (erreur sous le champ,
ActivityIndicator, pastilles radio), dans le prochain commit qui touchera
ce fichier. Q11 seulement quand le coordinateur le dit. Ensuite, après
l'accord : frise, diagrammes d'absences. Les archives attendent leur
migration. « Mes cours » quitte la Bibliothèque seulement quand l'espace
de Whissy existe. Le défaut du trajet (même jour seulement) attend la fin
de la démo.
Règle d'écran : pas de Animated.View dont le style mêle un style fixe et un
style animé. ui/Appui et ui/Apparition passent par className.
Fichiers interdits : navigation/, verre/, auth/, intro/, app/cours/, cours/,
api/donnees.js.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
