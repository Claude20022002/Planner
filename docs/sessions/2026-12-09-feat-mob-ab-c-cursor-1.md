# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `793fa677` |

## Objectif de la session

Rendre le Compte, la Bibliothèque et les Jeux joignables, retirer la marge de la pilule sur ces trois pages, puis la cascade de l'onglet Études.

## Plan

Correctif du Compte (consigne de 13 h 12, acceptée) : pages de la pile, plus de `href: null`. Suite (13 h 30) : `useSafeAreaInsets().bottom + 16` à la place de `useMargeOnglets` sur ces trois pages. Cascade : le même schéma que Ressources, déjà dans l'inventaire validé.

## Fait

- `3cdbc341` — Compte, Bibliothèque et Jeux s'ouvrent par-dessus les onglets.
- `99108b82` — ces trois pages prennent la zone sûre du bas, plus 16. Le titre du commit parle encore de la pilule : le code l'a retirée.
- `793fa677` — l'onglet Études joue la cascade et a un texte vide.

## Vérifié

- `npx jest` : 62 suites, 448 tests, tous verts.
- `npx eslint src` : 0 erreur, 3 avertissements anciens dans `mobile/src/i18n.js`.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- Pas d'essai sur l'émulateur.
- Pas de `git pull`, pas de `git push`. Branche en avance de 2 commits.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Route du formulaire « Proposer une idée ». Proposition : `/idee`. | | en attente du coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c → en cours, branche `feat/mob-ab-c`, en avance de 2 commits, pas de push.
- Chantier MOB : cascade Études faite ; écrans P1 pas commencés.

## Reste à faire, dans l'ordre

1. Proposer une idée, après accord sur la route. Fichiers prévus : `donnees.js`, `bibliotheque.jsx`, `CarteIdee.jsx`, la page du formulaire, les textes, un test.
2. Trajet entre deux campus (une ligne sur la séance ; prévenir si un fichier partagé change).
3. Mon stage.
4. Réseau des anciens.
5. Pas de code pour les écrans P2.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push -u origin feat/mob-ab-c
```

La branche a déjà une demande de fusion. Pas de nouvelle demande à ouvrir d'ici.

## Prompt de reprise

```text
Tu reprends MOB-ab-c (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-ab-c-ecrans-manquants.md
et cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-cursor-1.md).
Lis aussi la boîte cursor (entree), du plus ancien au plus récent.
Fait : 3cdbc341 (Compte, Bibliothèque, Jeux dans la pile), 99108b82 (zone sûre
du bas + 16, plus de useMargeOnglets sur ces trois pages), 793fa677 (cascade
de l'onglet Études et texte vide). Jest 62 suites, 448 verts. Pas de push.
Reste : écran « Proposer une idée » (fichiers annoncés dans la sortie
2026-12-09-1336), puis trajet, Mon stage, anciens. Pas de code P2.
Questions en attente : la route du formulaire. Proposition : /idee.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Ne pas toucher navigation/, auth/, connexion.jsx, installation.jsx, intro/,
board/Spotlight.jsx, app/cours/[classe].jsx, cours/SondagesOuverts.jsx.
```
