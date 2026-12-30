# Mission VSC-08, avenant 2 : unités d'enseignement, matières et épreuves visibles après publication (plan)

| | |
|---|---|
| Qui | Codex (sans éditeur), relu et commité par le coordinateur |
| Fonction | **VSC-08**, avenant demandé par le chef le 16 déc. 2026 (vers 20 h 10, outil de questions) |
| Branche | `doc/vsc-08-avenant-unites-epreuves`, dossier `..\travaux-planner\vsc-08-avenant-unites`, depuis `main` (`094a38c0`) |
| Taille | **M** (provisoire, à confirmer par le plan) |
| Plan | `docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md`, **conception seule**, **à faire viser par le chef** (migration, contrat étudiant) ; aucun code avant |
| Migration | **0122**, réservée par le coordinateur le 16 déc. |
| Modèle recommandé | le plus fort de Codex, effort élevé |

## Ce que le chef a décidé

1. **L'étudiant voit ses épreuves, après publication seulement.** Cela révise Q8 du plan visé le 14 déc., qui s'arrêtait aux moyennes. Chaque épreuve montre son libellé, son **type** (contrôle continu, examen écrit, TP, oral, projet : liste réglée par l'école), sa **date** et sa note sur le barème. Il n'y a toujours **pas de rang**. Rien n'est visible avant la publication du jury.
2. **Un niveau au-dessus des matières.** Le « module » d'évaluation actuel (`MODULES`, lié à un `Cours`) joue le rôle de la *matière*. Un niveau nouveau, l'**unité d'enseignement**, regroupe des matières et porte ses crédits, sa moyenne pondérée et son état. À l'écran, l'étudiant lit « Module », puis « Matière », puis les épreuves.

La référence est un portail d'école qui affiche ses notes sous la forme *date, module, matière, type d'épreuve, note*. **Rien de réel n'en est repris** : les exemples du plan sont fictifs (le dépôt est public).

## À lire d'abord

- `docs/conception/vie-scolaire/vsc-08-evaluations-releves.md` (plan visé, § 3 Q1, Q4, Q7, Q8 et Q12, § 4 et 5).
- `backend/migrations/0119-evaluations-superieur.js`, `backend/models/evaluations/`, `backend/services/evaluations/` (moteur, publication, `etudiant.js` et sa liste blanche).
- `docs/conception/application/mob-ab-c-vsc-08-mes-resultats.md` (§ 11 : notes d'épreuve hors périmètre jusqu'ici) et `docs/conception/application/vocabulaire-ecoles.md` (mots de l'écran).
- `docs/plan/decisions.md`, lignes VSC-08 et DOC-01.

## Ce que le plan doit trancher (questions numérotées, chacune avec sa proposition)

1. **Schéma 0122** : la table des unités (contexte, maquette, libellé, crédits, coefficient, ordre) ; le lien d'une matière vers son unité (facultatif pour les maquettes déjà publiées ?) ; le **type** et la **date** d'une épreuve ; la liste des types, réglée par l'école. Une descente propre, et des maquettes déjà publiées qui restent lisibles.
2. **Calcul** : la moyenne de l'unité (pondérée par les coefficients des matières ?), ses crédits, la compensation entre matières d'une même unité, et ce que devient la moyenne du semestre (calculée sur les unités ou sur les matières). Les règles restent paramétrées, sans nommer de pays.
3. **Instantané de l'étudiant** : les champs ajoutés à la liste blanche (unités, matières, épreuves : libellé, type, date, note, barème, tentative de rattrapage). Une correction republiée remplace l'instantané d'un bloc, comme aujourd'hui.
4. **Saisie et maquette sur le site** : où l'école crée les unités, et comment elle range les matières dedans ; la date et le type d'une épreuve, à la saisie de la maquette.
5. **Relevé (DOC-01)** : faut-il imprimer les unités sur le relevé scellé ? Les épreuves n'y figurent pas, sauf décision contraire.
6. **Écrans** : sur le site et dans l'application, la vue par semestre (unité → matière → épreuves), et une liste de toutes les épreuves triée par date. Le filtre par année et par semestre reste celui d'aujourd'hui.
7. **Découpage en lots** : serveur, puis site (Codex), puis application (agent de Cursor, sur `feat/mob-ab-c`). Dire ce que chaque lot livre et teste.
8. **Recette** : un jeu fictif avec deux unités, trois matières, un rattrapage et une correction republiée ; deux bases ; un étudiant qui ne voit rien avant la publication.

## Périmètre d'écriture

- `docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md` et la fiche de session `docs/sessions/2026-12-16-doc-vsc-08-avenant-unites-epreuves.md`.
- Lecture seule de tout le reste. Jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 16 déc. | coordinateur | Mission écrite, dossier créé, 0122 réservée, message déposé dans la boîte de Codex |
