# Session du 2026-12-20 · UIX-14a · `doc/uix-14a-accueils-roles`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | UIX · UIX-14, premier lot : maquettes des accueils, demande du chef du 20 déc. |
| Dossier de travail | `..\travaux-planner\uix-14a-accueils` |
| Dernier commit | `1b94f769` |

## Objectif de la session

Livrer une maquette HTML statique de la page d’accueil de chacun des douze rôles, pour que le chef les corrige avant tout code du produit.

## Plan

Plan court de la [fiche de mission](../plan/missions/uix-14a-accueils-roles.md) (branche `doc/coordination-2026-12-14-soir`), validé par le coordinateur le 20 déc. 2026 : maquettes seules, aucun code du produit.

## Fait

- `69ab29a3` — `docs/maquettes/accueil-roles/` : `index.html`, une page par sigle (SYS, DIR, SCO, PED, ENS, SAL, CPT, ETU, PLN, INT, OBS, VIE), `commun.css` tiré de `shared/charte/jetons.json`, `QUESTIONS.md` (dix questions, chacune avec sa proposition).

Chaque page a l’encadré gris « Pourquoi ces blocs », trois à cinq blocs, une action principale, un état vide, des données fictives (Campus Nova). L’accueil de la direction n’a ni « Prochains départs » ni « Planifier une séance ». L’observateur ne voit aucun nom d’étudiant. `docs/plan/suivi.md` non modifié. Aucune page du site, aucune route, aucun droit.

## Vérifié

- `node scripts/verifier-neutre.mjs` : passe.
- `node scripts/verifier-sensible.mjs` : passe (arbre suivi, puis `--indexe` sur les 15 fichiers).
- Captures 1 440 px et 390 px des 13 pages : 26 fichiers dans `boites/cursor/sortie/uix-14a-accueils/`, hors dépôt. Aucun débordement horizontal mesuré.
- Modern Web Guidance (`npx` / `npm exec`) : non lancé, commande hors liste blanche du poste.
- Parcours Playwright du produit : sans objet (aucun code du site).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 10 | Voir `docs/maquettes/accueil-roles/QUESTIONS.md` | propositions écrites | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-14a → maquettes livrées, branche `doc/uix-14a-accueils-roles`, locale, non poussée
- Chantier : hors des trois blocs ; demande du chef du 20 déc.

## Reste à faire, dans l’ordre

1. Relecture du coordinateur.
2. Correction des maquettes par le chef.
3. Push et PR par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-14a-accueils" push -u origin doc/uix-14a-accueils-roles
gh pr create --base main --head doc/uix-14a-accueils-roles --title "UIX-14a : maquettes des pages d'accueil de chaque rôle" --fill
```

## Prompt de reprise

```text
Tu reprends UIX-14a (accueils des rôles) du module UIX, sur la branche doc/uix-14a-accueils-roles,
dans le dossier ..\travaux-planner\uix-14a-accueils.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la fiche docs/plan/missions/uix-14a-accueils-roles.md (branche doc/coordination-2026-12-14-soir)
et cette fiche (docs/sessions/2026-12-20-doc-uix-14a-accueils-roles.md).
Fait : maquettes HTML des douze accueils et QUESTIONS.md, commits locaux 69ab29a3, 98dffad0 et 1b94f769.
Reste : relecture du coordinateur ; corrections du chef ; push et PR par le chef.
Questions en attente : les dix de docs/maquettes/accueil-roles/QUESTIONS.md.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
