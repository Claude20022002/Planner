# Session du 2026-12-25 · EDT-09 P1 · `feat/edt-09-p1-tableau`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session « tableau » du studio |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-09-p1-tableau` |
| Dernier commit | `7cb104d0f` |

## Objectif de la session

Lot P1 du studio (avenant 2, § 8.3 et § 12) : le tableau du jour, ressources × créneaux. Écrire le plan, le faire viser, puis faire les pas 1 et 2.

## Plan

[edt-09-p1-plan-travail.md](../conception/emploi-du-temps/edt-09-p1-plan-travail.md), visé par le chef le 25 déc. vers 12 h 13 (propositions du § 3 retenues). Réponses du coordinateur (message de 12 h 54) inscrites avant le § 4.

## Fait

- `3aaa201a8` : le plan de travail, avec 14 questions.
- `64efd131b` : la ligne de visa du chef.
- `6aeb1fe70` : pas 1. Le modèle du tableau du jour (`modeleTableau.js`, `contexteTableau.js`), les cinq regroupements (`regroupements.js`, `lignesGroupes.js`, avec les groupes emboîtés) et les textes en trois langues.
- `8c243e233` : les réponses du coordinateur aux questions 1, 4, 6 et 8. La piste S est passée à une session Claude.
- `7cb104d0f` : pas 2, la grille en lecture.
  - Composants : `TableauDuJour`, `GrilleTableau`, `RangeeTableau`, `CaseTableau`, `CarteTableau` et les icônes.
  - Une seule feuille de style sur la racine (`styleTableau.js`), avec les phrases pures (`phrasesTableau.js`).
  - États pris en charge : chargement, erreur et jour vide.
  - Le plan, § 4.2, reçoit les props du pas 2 : `estDansLaPortee` (fonction stable), `regroupement`, `campus`, `marques` et `zoom`.

## Vérifié

- **Tests unitaires** : 31 sur 31, dans `tableau/*.test.js` et `i18n/studioPlanification/tableau.test.js`.
- **eslint** : propre sur `tableau/` et `i18n/studioPlanification/`.
- **Tailles** : chaque fichier fait 150 lignes au plus, chaque ligne 160 caractères au plus.
- **verifier-neutre** : propre.
- **verifier-sensible** : propre (crochet de pré-commit).
- **Essai de rendu**, hors du dépôt : paquet esbuild et `renderToStaticMarkup`, avec le jeu d'essai.
  - Les cinq regroupements, en clair et en sombre, en arabe, et dans les états chargement, erreur et jour vide se rendent.
  - On trouve une grille par vue, les sections, les cases « pris par CM », le « +n » avec son reste nommé, la marque, et le zoom borné.
  - Le CSS produit contient `content-visibility`, la règle `[data-verdict]`, les en-têtes collants en propriétés logiques et les couleurs forcées.
- **Pas encore vérifié** : aucun rendu dans un vrai navigateur. Ce sera le parcours du pas 7, une fois le tableau branché par S2.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | P1-0 (`vue=ecole` : salles vides, département des enseignants) | le coordinateur la présente au chef | **accord explicite du chef attendu avant le pas 4** |
| 4, 6, 8 | Plein écran, inscription i18n, banc | réponses du coordinateur (12 h 54) | réglées |

## Point de sécurité à juger par l'équipe 6 (P1-0)

`GET /api/studio-planification/semaine?vue=ecole&semaine=` (commits `372840ab4` et `c5bfcc50f`), lue par le coordinateur selon ADM-01, § 8.2 (message de 15 h 12) :

- **La vue de l'école est une liste** : jamais de 404, et rien hors de la portée dans les libellés. On y trouve toutes les salles, même vides. Les groupes (avec leurs ancêtres), les enseignants (avec leur département) et les cours suivent la portée du lecteur (`conditionPortee`, droit `planning.lire`, rôles de `exigerLectureStudio`).
- **Le 404 des vues groupe et enseignant ne change pas.**
- **Le jeu en identifiants est celui de toute l'école, comme les autres vues.**
- **À confirmer** par l'équipe 6 à sa relecture, avant la PR.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 P1 → en cours. Pas 1 et 2 faits, sur 7.
- La piste S doit encore inscrire `studioPlanificationTableau` dans `i18n/index.js` (S1) et brancher `TableauDuJour` (S2).

## Reste à faire, dans l'ordre

1. **Pas 3** : le verdict de toute la vue pendant le glisser (`useVerdictsTableau`, par rangées), puis le banc `bench/studio/tableau.mjs` (400 ms au 95e centile, avec sa section dans `mesures.md`).
2. **Pas 4** : les gestes (pointeur et clavier de l'avenant 1). Il attend l'accord du chef sur P1-0.
3. **Pas 5** : la barre (recherche, regroupement, campus, zoom, plein écran) et les préférences.
4. **Pas 6** : le panneau après dépose, la première utilisation et la liste sous 700 px.
5. **Pas 7** : le parcours `studio-p1-tableau.spec.cjs` et les mesures.

## Commandes pour le chef de projet

Pousser la branche. La PR vient avec S2 ou après (réponse du coordinateur, question 8) :

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-p1-tableau" push -u origin feat/edt-09-p1-tableau
```

## Prompt de reprise

```text
Tu reprends EDT-09 P1 (tableau du jour du studio) du chantier EDT, sur la branche feat/edt-09-p1-tableau,
dans le dossier ..\travaux-planner\edt-09-p1-tableau.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/equipe.md, docs/plan/suivi.md,
la conception docs/conception/emploi-du-temps/edt-09-p1-plan-travail.md et cette fiche
(docs/sessions/2026-12-25-feat-edt-09-p1-tableau.md).
Fait : pas 1, le modèle, les cinq regroupements et les textes en trois langues ;
pas 2, la grille en lecture (dernier commit 7cb104d0f), avec 31 tests verts.
Reste : pas 3, le verdict de toute la vue et le banc ; puis les pas 4 à 7, sur l'accord du chef à chaque pas.
Questions en attente : P1-0 (vue=ecole), dont l'accord explicite du chef est attendu avant le pas 4.
Périmètre : frontend/src/components/studio-planification/tableau/ et ses tests, i18n/studioPlanification/tableau.*.
Ne touche ni ZonesStudio.jsx, ni BandeauStudio.jsx, ni BarreSuivi.jsx, ni VoletLot.jsx, ni RangeeIndicateurs.jsx,
ni lotStudio.js (piste S).
Lint : frontend\node_modules est une jonction vers le dépôt principal ; la retirer (rmdir) avant de retirer le dossier.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; fichiers de 150 lignes visés ;
pas de co-auteur ; verifier-neutre avant chaque commit ; tests lourds sous travaux-planner\verrou-tests.txt,
--maxWorkers=2 ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
