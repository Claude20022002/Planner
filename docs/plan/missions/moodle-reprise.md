# Mission : ce que Planner reprend de Moodle (étude et deux plans)

| | |
|---|---|
| Qui | Codex (sans éditeur), relu et commité par le coordinateur |
| Demande | Chef, 16 déc. 2026, 20 h 39 (outil de questions) |
| Branche | `etude/moodle-reprise`, dossier `..\travaux-planner\moodle-reprise`, depuis `main` (`094a38c0`) |
| Taille | trois documents ; aucun code |
| Visa | les deux plans vont au chef (import de données d'une autre école, choix de produit) |

## Règle de licence, d'abord

Planner est « tous droits réservés » (`LICENSE`). Moodle est sous GPL v3, Odoo Community sous LGPL v3. **Aucune ligne de leur code n'entre dans Planner**, même adaptée. On reprend des idées, des modèles de données, des règles et des **formats ouverts et documentés** (GIFT, Moodle XML, sauvegarde de cours). Les documents le disent, et citent la documentation publique, jamais le code source. Sans réseau, écrire ce que l'on sait des formats et marquer « à vérifier sur la documentation » ce qui est incertain.

## Les trois documents

1. **Carnet de notes de Moodle face à l'avenant 2 de VSC-08** : `docs/conception/vie-scolaire/vsc-08-avenant-2-comparaison-moodle.md`. Catégories, agrégations (moyenne pondérée, moyenne simple, plus haute note, etc.), notes exclues ou vides, plafonds, rattrapage, échelles, verrouillage, et ce que l'étudiant voit. Pour chaque point : ce que Moodle fait, ce que prévoit l'avenant visé (`docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md`, sur la branche `doc/vsc-08-avenant-unites-epreuves`, dossier `..\vsc-08-avenant-unites`), et une recommandation : rien à changer, ou un amendement proposé (qui reviendra au chef). Court : deux pages au plus.
2. **Plan de QJE-02** (import des formats GIFT et Moodle XML dans le Studio des quiz) : `docs/conception/jeux/qje-02-import-gift-moodle-xml.md`, sur le modèle `docs/plan/modeles/conception.md`. Partir du code réel du Studio et de l'import ClassQuiz déjà fait. Types de questions pris, refusés et pourquoi ; images et médias ; erreurs ligne par ligne ; taille maximale ; sécurité (fichier hostile, XML : entités externes refusées) ; tests.
3. **Plan de COU-14** (reprise des cours d'une école qui quitte Moodle) : `docs/conception/espace-de-cours/cou-14-reprise-moodle.md`. Ce qu'une sauvegarde de cours contient, ce que Planner reprend (supports, sections, devoirs, banque de questions par QJE-02), ce qu'il laisse (journaux, notes, données d'étudiants sans base légale), où vont les fichiers (StudyLib ou espace de cours actuel), qui lance l'import, taille, reprise après coupure, et la conformité (données personnelles d'une autre école).

Questions numérotées, chacune avec sa proposition. Exemples fictifs seulement.

## Périmètre d'écriture

Les trois fichiers ci-dessus et la fiche de session `docs/sessions/2026-12-16-etude-moodle-reprise.md`. Lecture seule du reste. Jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Ensuite

Après ce rapport, le coordinateur enverra le lot serveur de l'avenant 2 de VSC-08 (plan visé le 16 déc.).

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 16 déc. | coordinateur | Mission écrite, dossier créé |
