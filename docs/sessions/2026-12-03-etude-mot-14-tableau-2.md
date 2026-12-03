# Session du 2026-12-03 · MOT-14 · `etude/mot-14-tableau` (CU-03)

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | MOT · hors chantier (demande directe / feu vert coordinateur) |
| Dossier de travail | `..\travaux-planner\mot-14-tableau` |
| Dernier commit | *(ce commit CU-03)* |

## Objectif de la session

Feu vert CU-03 : maquette statique d’interaction du calendrier (glisser une séance), dossier `dashboard/` seulement.

## Plan

Fiche boîte `2026-12-03-1918-cu-03-maquette-deplacement.md` (contenu TASK-CU-03) ; message rangé dans `entree/traites/`.

## Fait

- Page `dashboard/deplacement.html` + modules `deplacement.js`, `deplacement.css`, `js/deplacement/*`.
- Grille Lun–Ven, cases vert / orange / rouge pendant le glissement, phrase de règle, panneau propositions (1 / 2 / 3 séances, gain et coût fictifs), épingles, Annuler, « Déplacer vers… » clavier.
- Poids EP-19 affiché (12,9 Ko gzip niv. 1, mesure locale).
- Captures `dashboard/captures/` : clair/sombre × 1280/390.
- Lien depuis `index.html`.
- Tests `dashboard/tests/deplacement.test.js`.

## Vérifié

- `node --test dashboard/tests/*.test.js` → **31 pass / 0 fail**.
- Aucune dépendance nouvelle ; hors ligne ; noms anonymes (Ens. A…).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Faut-il déposer aussi `bench/tasks/TASK-CU-03-move-mockup.md` dans ce dossier de travail ? | La fiche était absente ici ; contenu appliqué depuis la boîte. Proposition : le coordinateur l’ajoute sur la branche banc si besoin. | proposée |

## État laissé

- CU-03 → **commité en local** (pas de push).
- CU-02 méthodologie : toujours en attente du gel `PROTOCOL.md`.

## Reste à faire, dans l'ordre

1. Relecture coordinateur de CU-03.
2. CU-02 après gel protocole.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-tableau" push
```

## Prompt de reprise

```text
Tu reprends MOT-14 tableau sur etude/mot-14-tableau.
CU-03 maquette déplacement livrée (dashboard/deplacement.html + captures).
CU-02 attend PROTOCOL.md figé.
Lis docs/sessions/2026-12-03-etude-mot-14-tableau-2.md.
Pas de git push.
```
