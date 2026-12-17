# Mission VSC-08 : évaluations, crédits, jurys et relevé de notes du supérieur (plan)

| | |
|---|---|
| Qui | Codex (sans éditeur), relu et commité par le coordinateur |
| Fonction | **VSC-08**, ouverte par le chef le 14 déc. : « l'étudiant voit ses notes par semestre » |
| Branche | `doc/vsc-08-evaluations-releves`, dossier `..\travaux-planner\vsc-08-evaluations`, depuis `main` (`d3d6f65f`) |
| Taille | **L** (provisoire, à confirmer par le plan) |
| Plan | `docs/conception/vie-scolaire/vsc-08-evaluations-releves.md`, **conception seule**, **à faire viser par le chef** (migration, droits, données personnelles, choix de produit) ; aucun code avant |
| Migration | **0119**, réservée par le coordinateur le 14 déc. |
| Modèle recommandé | le plus fort de Codex, effort élevé |

## Ce que la fonction doit permettre

1. L'enseignant saisit les notes des épreuves d'un module ; l'école fixe épreuves, coefficients et crédits par module.
2. Les moyennes se calculent par module, puis **par semestre** (`Cours.semestre` existe déjà), avec crédits acquis, compensation et rattrapage selon des règles **paramétrées par l'école**, sans nommer de pays ni de système (« crédits », pas « LMD »).
3. Le jury délibère et **publie** ; l'étudiant ne voit que ce qui est publié.
4. **L'étudiant voit ses notes par semestre** sur le site, puis dans l'application (version C, lot à part après fusion du serveur).
5. Le relevé de notes alimente le type `releve` de DOC-01 (code de vérification) : DOC-01 fournit l'enveloppe, VSC-08 les lignes.
6. Modèle commun avec VSC-04 (scolaire) plus tard : le schéma ne doit pas l'empêcher.

## Périmètre d'écriture

- `docs/conception/vie-scolaire/vsc-08-evaluations-releves.md` ; la fiche de session.
- Lecture seule de tout le reste. Jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 14 déc. | coordinateur | fiche écrite ; 0119 réservée ; remise à Codex |
