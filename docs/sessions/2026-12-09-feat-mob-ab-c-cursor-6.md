# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `458521cc` |

## Objectif de la session

Coder le lot Frise, le deuxième des quatre lots dont le chef a validé la conception. Ne pas passer aux absences avant l'accord du coordinateur.

## Plan

Conception validée par le chef le 9 déc. à 20 h 55, telle quelle : [docs/conception/application/mob-ab-c-demandes-9-dec.md](../conception/application/mob-ab-c-demandes-9-dec.md) (`d0f836d9`). Consigne du coordinateur du 9 déc. à 21 h 35, avec les points de celle de 20 h 56. Le lot Offres (`e7cd52f9`, fiche `9628af8b`) est accepté, deux fois (consignes de 21 h 35 et de 21 h 45). Les deux lectures de la période et de la gratification sont retenues. Deux remarques, sans retouche maintenant : hors connexion, la fiche d'une offre ne cherche que dans la liste complète ; le cache garde encore le jeton et l'auteur.

## Fait

- `458521cc` — le calendrier de l'année est une frise. Les semestres sont des phases, les vacances et les périodes d'examens des bandes, les fériés et les journées des jalons, et un trait marque aujourd'hui. Un événement ouvre `/evenement/:id`. Un semestre ouvre un panneau (nom et dates) et ne construit pas `/evenement/` avec un `id_periode`. Aujourd'hui a un nom et n'ouvre rien. À 200 % de texte, les libellés passent sous le dessin, un bouton par élément. Le dessin défile à l'horizontale et ne s'anime pas. Aucun emplacement pour l'affiche. Hors connexion, le cache déjà en place est relu.

## Écarts avec le plan

- `textes.js` est touché pour le mot « Aujourd'hui » / « Today ». La liste des fichiers du lot ne le nommait pas. Le repère doit avoir un nom lu, en français et en anglais.
- Le paquet de textes Études n'a pas d'arabe. La consigne de ce lot demande le français et l'anglais, comme l'écran d'avant. Rien n'est ajouté en arabe.
- Ramadan, stage et « autre » sont des jalons (un point au début, les deux dates dans le nom). Seules les vacances et les périodes d'examens sont des bandes. Lecture écrite dans le rapport, à corriger si elle ne va pas.

## Vérifié

- `npm test` dans `mobile/` (le Jest du projet, le même que `npx jest`) : 73 suites, 503 tests verts. Un worker a été arrêté à la fin de la suite ; les tests sont verts.
- `imports-resolus.test.js` : 1 test vert (inclus dans la suite).
- `eslint src` : 0 erreur. 3 avertissements anciens dans `i18n.js`.
- `node scripts/verifier-neutre.mjs` : OK.
- Poids : une année avec deux semestres, 612 octets ; un événement sans description, 372 octets ; une séance de la lecture « moi », 572 octets. Détail dans le rapport. Aucun fichier n'est téléchargé.
- Pas d'essai sur l'émulateur : pas de téléphone branché.
- Pas de `git push`. `suivi.md` n'est pas modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Ramadan, stage et « autre » : jalon au premier jour, dates complètes dans le nom. Bandes réservées aux vacances et aux examens. | proposée dans `458521cc` | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours. Lot Frise en local (`458521cc`). Les diagrammes d'absences attendent l'accord sur ce lot.
- Chantier MOB : pas de code des diagrammes d'absences ni des archives. Q11 pas commencé.

## Reste à faire, dans l'ordre

1. L'accord du coordinateur sur le lot Frise. S'il corrige la lecture des jalons, reprendre ce lot avant les absences.
2. Les diagrammes d'absences. Un commit, un rapport, puis attendre l'accord.
3. Si un prochain commit touche `app/stage/offres/[id].jsx` : hors connexion, rouvrir aussi une offre qui n'est que dans une liste filtrée. Pas avant. Le jeton et l'auteur dans le cache attendent le lot serveur.
4. Les trois retouches de `app/idee.jsx`, dans le prochain commit qui touchera ce fichier.
5. Q11, seulement quand le coordinateur dira que l'espace de Whissy est fusionné.
6. Les archives attendent leur migration. Le défaut du trajet (même jour seulement) attend la fin de la démo.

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
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-6.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : e7cd52f9 (lot Offres, accepté) et 458521cc (lot Frise).
La frise : un événement ouvre /evenement/:id, y compris un férié.
Un semestre ouvre un panneau (nom et dates) et ne construit jamais
/evenement/ avec un id_periode. Aujourd'hui est un repère : il a un nom,
il n'ouvre rien, et il n'est posé que dans l'année. À 200 % de texte,
les libellés passent sous le dessin. Le dessin ne s'anime pas.
Pas d'emplacement pour l'affiche. Pas de push.
Ne pas commencer les absences tant que le coordinateur n'a pas accepté
ce lot.
Question ouverte : ramadan, stage et « autre » sont des jalons au premier
jour (les deux dates restent dans le nom). Les bandes sont les vacances
et les périodes d'examens.
Reste : si un commit touche app/stage/offres/[id].jsx, la fiche hors
connexion doit aussi chercher dans les listes filtrées (remarque du
21 h 45, pas une retouche maintenant). Le jeton et l'auteur dans le cache
attendent un lot serveur. Les trois retouches de app/idee.jsx (erreur sous
le champ, ActivityIndicator, pastilles radio), dans le prochain commit qui
touchera ce fichier. Q11 seulement quand le coordinateur le dit.
Ensuite, après l'accord : diagrammes d'absences. Les archives attendent
leur migration.
« Mes cours » quitte la Bibliothèque seulement quand l'espace de Whissy
existe. Le défaut du trajet (même jour seulement) attend la fin de la démo.
Règle d'écran : pas de Animated.View dont le style mêle un style fixe et un
style animé. ui/Appui et ui/Apparition passent par className.
Fichiers interdits : navigation/, verre/, auth/, intro/, app/cours/, cours/,
api/donnees.js.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
