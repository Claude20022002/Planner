# Mission : mesurer les performances du serveur (étude préparatoire à EXP-08)

| | |
|---|---|
| Qui | agent de Cursor (sans éditeur), relu par le coordinateur |
| Demande | Chef, 16 déc. 2026, 20 h 39, après la question « Rust nous serait-il bénéfique ? » |
| Branche | `etude/exp-08-mesure-performance`, dossier `..\travaux-planner\exp-08-mesure-performance`, depuis `main` (`094a38c0`) |
| Bloc | A (héberger une école seule), fonction EXP-08 (test de charge), ouvert |
| Taille | M ; aucune modification du code de production |
| Visa | étude seule ; tout correctif qui en sortira aura son plan court |

## La question à laquelle répondre

Où le serveur passe-t-il son temps, pour une école de taille réaliste ? Le langage (Node) est-il un frein quelque part, ou les lenteurs viennent-elles des requêtes, des index, des boucles de requêtes, de la taille des réponses ? C'est ce qui dira si un module en Rust aurait un sens, et où.

## Ce qu'il faut faire

1. **Jeu fictif réaliste**, créé par un script dans `scripts/perf/` (aucune donnée réelle) : une école du supérieur avec environ 2 000 étudiants, 150 enseignants, 40 salles, 60 groupes, une année de séances planifiées, des appels et des absences, des notifications, une publication de notes (VSC-08), des documents de la Bibliothèque. Les tailles sont des paramètres.
2. **Mesure des routes les plus utilisées** par l'application et le site : connexion, Aujourd'hui, semaine et planning, notifications et non lues, absences, résultats, cours et supports, Bibliothèque, offres de stage, appel d'une séance par l'enseignant, génération d'emploi du temps si elle est appelable. Pour chacune : temps médian et 95e centile, nombre de requêtes SQL, octets rendus. Avec Node seul (`fetch`, `performance.now`) : pas de nouvelle dépendance.
3. **Côté base** : journal des requêtes lentes de MySQL, et `EXPLAIN` des dix requêtes les plus lentes (index manquants, balayages complets, N+1).
4. **Côté processus** : profil CPU de Node (`--cpu-prof`) pendant la charge ; dire si un calcul pur (pas une attente) dépasse 10 % du temps.
5. **Solveur** : temps de MOT-14 sur l'instance de démonstration, s'il se lance sans réseau. Sinon, le dire.

## Livrable

`docs/conception/exploitation/exp-08-mesure-performance.md` : méthode, machine, tailles, tableau des dix opérations les plus lentes avec leur cause, ce qui est un problème de requête ou d'index, ce qui est du calcul, et une recommandation chiffrée (correctifs ciblés ; Rust ou non, et où). Plus la fiche de session.

La base de mesure est un conteneur MySQL que le coordinateur démarre pour toi (port donné dans le message). Tu ne lances pas Docker.

## Périmètre d'écriture

`scripts/perf/**`, le livrable, la fiche de session `docs/sessions/2026-12-16-etude-exp-08-mesure-performance.md`. Lecture seule du reste. Jamais `docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 16 déc. | coordinateur | Mission écrite, dossier créé ; lancement après la fin du temps 2 de l'application |
