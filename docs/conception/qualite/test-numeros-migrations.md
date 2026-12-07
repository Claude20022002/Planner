# Plan court : un numéro de migration n'appartient qu'à une migration

| | |
|---|---|
| Type | test de régression (S), sans code de production |
| Branche | `test/migrations-numeros-uniques` |
| Validé | par le coordinateur le 7 déc. 2026 (fonction S, sans migration ni sécurité), sur demande du chef de renuméroter les migrations |

## Cause

Le 6 déc., les migrations de STA (0104 anciens élèves, 0105 conventions, 0106 présences) sont arrivées sur `main` avec des numéros que `suivi.md` réservait à COU-04, EDT-02b et ADM-01. Deux branches portaient alors un second fichier 0104 (#392) et un second 0106 (#395). Umzug les aurait exécutés tous les deux, dans l'ordre alphabétique des noms. Rien ne l'a signalé : aucun test ne vérifie que les numéros sont uniques.

## Ce qui change

- Nouveau test `backend/tests/architecture/numerosMigrations.test.js`. Il lit `backend/migrations/`, garde les fichiers `NNNN-nom.js` et échoue si un numéro revient, en nommant les fichiers en double. Il échoue aussi si un fichier `.js` du dossier, hors `cli.js` et `migrator.js`, ne suit pas ce format.
- Aucun fichier de production ne change.

## Vérifié

- Le test passe sur `main`.
- Il échoue avec un second fichier 0104 ajouté à titre d'essai, puis retiré.
