# Session du 2026-12-04 · MOT-14 · `etude/mot-14-tableau` (CU-04b)

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOT · hors chantier (maquette de déplacement) |
| Dossier de travail | `..\travaux-planner\mot-14-tableau` |
| Dernier commit | `29109001` |

## Objectif de la session

CU-04b : corriger la maquette après la relecture de CU-04. La décision du chef l’emporte : deux séances en plus du geste (trois déplacées en tout), consultation seule à 600 px ou moins.

## Plan

Consigne `2026-12-04-0120-cu-04b`. Correctif : cause = la consigne CU-04 contredisait Q18 et les tests ne tuaient pas les mutants ; changement = proposition à deux en plus, piège Tab, seuil 600, tests de comportement ; vérifié par `node --test dashboard/tests/*.test.js`.

## Fait

- `29109001` — seuil 600 px, proposition à deux en plus, dialogue de forçage, tests de comportement, poids 21,1 Ko.

## Vérifié

- `node --test dashboard/tests/*.test.js` → **56 pass / 0 fail** (45 avant cette session).
- Poids mesuré : brut 62 605 o, gzip niveau 1 = 21 651 o, affiché **21,1 Ko** (`data-poids-ko="21.1"`).
- Aucune proposition applicable ne crée de case double, ni ne déplace une épinglée.
- `deplacement.test.js` : 249 lignes (découpé ; plafond 300).
- Chromium se lance. Le script de captures (serveur local) a été refusé : images non refaites. Aucun serveur laissé ouvert.
- `bench/` non commité : intact (cinq fichiers).

## Mutant tué par chaque test

| Mutant | Test |
|---|---|
| Case double tolérée dans la proposition à deux séances | Équivalent pour cette proposition seule : la case libre n’est pas celle de l’occupant, qui n’est pas ignoré. Le même oubli sur la proposition à deux en plus n’est pas équivalent : `la proposition à deux en plus refuse une case double`. |
| Occupant épinglé déplacé | `un occupant épinglé n’est pas déplacé` |
| Proposition à deux séances disparue | `la proposition à deux séances reste là quand elle existe` |
| Décompte comptant l’emplacement actuel | `le décompte des créneaux libres ignore l’emplacement actuel` |
| Dépôt permis à 390 px | `le dépôt est refusé à 390 et à 600 px, permis à 601` |
| Épinglée déplaçable | `une séance épinglée n’est pas déplaçable` |
| Forçage offert partout | `le forçage n’est offert que pour une règle stricte réglable` |
| Proposition appliquée sans annulation | `appliquer une proposition empile un pas annulable` |
| Icône d’impossible absente | `l’icône d’impossible n’existe que pour ce niveau` |

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Seuil téléphone–tablette | 600 px (chef, 4 décembre). Appliqué. | tranchée |
| 2 | Règle stricte réglable = créneau fictif de 16 h | Proposition acceptée par le coordinateur. Inchangée. | tranchée |

## État laissé

- CU-04b → maquette corrigée, captures non refaites.
- CU-02 → arrêt : le chef ne l’a pas redemandée. La page affiche « protocole BROUILLON, non figé ».
- `bench/` local non commité → intact.

## Reste à faire, dans l'ordre

1. Relancer `node dashboard/outils/capturer-deplacement.mjs` là où Playwright est résolu (variable `PLAYWRIGHT_MODULE` si le paquet n’est pas dans ce dossier).
2. CU-02 : régénérer quand `docs/PROTOCOL.md` est gelé.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-tableau" push
```

## Prompt de reprise

```text
Tu reprends MOT-14 tableau sur etude/mot-14-tableau.
CU-04b est dans la maquette : deux séances en plus du geste, consultation seule à 600 px ou moins, modification à 601.
Poids affiché : 21,1 Ko. Tests dashboard : 56 pass.
Captures non refaites (lancement du script refusé). Clavier déjà relu par le coordinateur avant CU-04b.
CU-02 arrêtée : protocole non figé. Ne pas toucher bench/ local.
Lis docs/sessions/2026-12-04-etude-mot-14-tableau.md. Pas de git push.
```
