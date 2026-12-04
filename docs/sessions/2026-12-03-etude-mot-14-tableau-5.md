# Session du 2026-12-03 · MOT-14 · `etude/mot-14-tableau` (CU-04)

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOT · hors chantier (maquette de déplacement) |
| Dossier de travail | `..\travaux-planner\mot-14-tableau` |
| Dernier commit | `7a8aa0bd` |

## Objectif de la session

CU-04 : aligner la maquette de déplacement (CU-03) sur les décisions du chef (Q13 à Q19). Q20 hors périmètre.

## Plan

Consigne du coordinateur `2026-12-03-2349-cu-04-decisions-interface` (demande directe du chef, 3 décembre). Pas de plan de conception séparé : les décisions Q13 à Q20 sont déjà tranchées.

## Fait

- `f7680297` — aperçu Q13 : fond `bleu-pale`, contour pointillé `bleu`, gris hachuré et icône.
- `3b3d5c14` — Q14 : refus verrouillé (phrase + créneaux libres) ; forçage à motif, non journalisé.
- `d8543dc0` — Q15 : une seule épingle, clic et clavier, compteur.
- `873849dc` — Q16 : bandeau Brouillon, bouton Publier, Ctrl+Z ; mention administration seule (Q19).
- `82cf27c4` — Q17 : consultation seule à 390 px.
- `7de56028` — Q18 : plus de proposition à 3 séances ; « Chercher plus loin ».
- `93da7b2d` — clic sur la carte puis sur la case ; cibles 44 px ; mouvement réduit.
- `fdf7009b` — scénario de capture aligné. Images non refaites (Playwright absent).
- `7a8aa0bd` — `data-poids-ko="19"` (gzip, niveau 1).

## Vérifié

- `node --test dashboard/tests/*.test.js` → **45 pass / 0 fail** (38 avant cette session).
- Poids mesuré : brut 56 572 o, gzip niveau 1 = 19 427 o, affiché **19 Ko**.
- Aucune proposition applicable ne crée de case double (test CU-03 conservé).
- Navigateur : non essayé (Playwright du dépôt absent ; ouverture de navigateur refusée dans la session).
- `bench/` non commité : intact.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quel seuil entre téléphone et tablette ? DESIGN.md en cite trois (600, 700, 900 px), pas un seul. | 600 px, le plus petit seuil « téléphone » de la charte. En attendant : consultation seule à 390 px. | proposée |
| 2 | La règle stricte réglable de la maquette est le créneau fictif de 16 h, pas une salle occupée. | Garder ce créneau vide, pour ne pas superposer deux séances. | proposée |
| 3 | Faut-il une proposition qui déplace 2 séances en plus du geste ? Ce serait 3 séances en tout, retirées par la consigne. | Non : deux propositions au plus, puis « Chercher plus loin ». | proposée |

## État laissé

- CU-04 → maquette alignée, captures non refaites, clavier non essayé dans un navigateur.
- CU-02 → arrêt : le chef ne l’a pas redemandée. `methodologie.html` affiche déjà « protocole BROUILLON, non figé ».
- `bench/` local non commité → intact.

## Reste à faire, dans l'ordre

1. Trancher le seuil téléphone–tablette (question 1).
2. Relancer `node dashboard/outils/capturer-deplacement.mjs` là où Playwright est installé.
3. Essayer au clavier : Épingler, Ctrl+Z, Entrée sur une case.
4. CU-02 : régénérer quand `docs/PROTOCOL.md` est gelé.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-tableau" push
```

## Prompt de reprise

```text
Tu reprends MOT-14 tableau sur etude/mot-14-tableau.
CU-04 est dans la maquette (Q13 à Q19). Q20 hors périmètre.
Poids affiché : 19 Ko. Tests dashboard : 45 pass.
Captures non refaites (Playwright absent). Clavier non essayé dans un navigateur.
CU-02 arrêtée : protocole non figé. Ne pas toucher bench/ local.
Lis docs/sessions/2026-12-03-etude-mot-14-tableau-5.md. Pas de git push.
```
