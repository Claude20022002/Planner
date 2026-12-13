# Mission · BIB-07a, suite · délai de lecture d'un dépôt de support

| | |
|---|---|
| État | **close** le 2026-12-13 (#511 fusionnée) |
| Agent | **Codex dans VS Code** (sans éditeur, il ne peut pas commiter) |
| Modèle recommandé | le plus fort, effort élevé : tâche courte, mais des requêtes coupées et des places à rendre |
| Attribuée le | 2026-12-12, par le coordinateur ; accord du chef : oui, le 2026-12-12 |
| Module et chantier | [BIB](../modules/BIB-bibliotheque.md) · suite de BIB-07a (#498), préalable à son activation |
| Fonction | couper un dépôt natif dont le corps arrive trop lentement, rendre sa place, répondre 408 · taille S |
| Branche | `feat/bib-07a-delai-lecture`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\bib-07a-delai-lecture` (à créer) |
| Plan de conception | plan court à écrire, dans un nouveau § de [bib-07-cours-service-interne.md](../../conception/bibliotheque/bib-07-cours-service-interne.md) · **à valider par le chef**, après relecture du coordinateur |

## Le problème

En chemin natif, deux dépôts au plus sont lus à la fois (`backend/services/cours/depotSupport.js`). La lecture du corps n'a pas de délai propre : un envoi lent garde sa place jusqu'à la limite de Node (300 s), et deux envois lents refusent tous les autres dépôts pendant ce temps.

## Ce que le plan doit dire

1. Où le délai se pose (`lireCorpsNatif`, `lireDepot`), et comment la place est rendue **une seule fois**.
2. La réponse : 408, message et code au format commun ; ce qui arrive à la connexion après elle ; ce que voit l'enseignant sur le site.
3. **La forme du délai, avec ses chiffres.** 20 Mo en 120 s demandent environ 1,4 Mbit/s. À 400 kbit/s (contexte B d'EP-18), 120 s ne laissent passer que 6 Mo environ : un enseignant honnête serait coupé. Comparer un délai total de 120 s et un délai sans progression, seul ou avec un plafond total, et en proposer un.
4. Les tests : envoi lent coupé en 408 et place rendue ; envoi normal intact ; coupure par le client ; aucun effet sur le chemin historique ni sur les autres dépôts qui passent par `lireDepot`.

## Critère de « terminé »

Le plan validé est codé, les régressions sont prouvées, le contrat [espace-cours.md](../../api/espace-cours.md) et `DEPLOIEMENT.md` disent le délai. Le chemin natif reste **éteint**.

## Périmètre d'écriture

`backend/services/cours/depotSupport.js`, `backend/utils/depotFichier.js` (option facultative, sans effet pour les autres appelants), `backend/tests/integration/espaceCoursNatif.test.js` et les tests de `depotFichier`, le plan de BIB-07, le contrat, `DEPLOIEMENT.md`, la ligne de BIB-07 dans le fichier du module, sa fiche de session.

Ne pas toucher : `backend/services/cours/supports.js` (fusion en cours dans la version C), `mobile/**`, `frontend/**` (le site affiche déjà le message du serveur ; sinon, une question), `docs/plan/suivi.md`, `docs/plan/decisions.md`. Aucune migration.

## Ce qui est déjà décidé

- Un délai de lecture avant l'activation : oui ; repère de 120 s et réponse 408 (chef, 12 déc.).
- Au plus 2 dépôts natifs en cours, 429 au-delà (chef, 12 déc.).
- **Plan validé par le chef le 12 déc.** (§ 13, `f2fea662`) : coupure après **120 s sans nouvel octet**, réponse 408, plafond total de **600 s**. Le réglage HTTP de Node fait partie du lot (`backend/server.js` s'ajoute au périmètre) ; le proxy se vérifie sur la recette, sans toucher au serveur.
- L'activation du chemin natif reste au chef.
- **Le signal de G6-9 passe devant** : quand il arrive, finir l'étape en cours, commiter, puis prendre G6-9.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12, 12 h 29 | fiche écrite ; consigne déposée chez Codex | ouverte |
| 2026-12-12, 13 h 25 | passe après G6-9 et après le correctif `fix/bib-07a-document-refuse` (`lienNatif` : un document de classe refusé répond 404 ; `documentsCours.js` et son test) | ouverte |
| 2026-12-12, après-midi | plan relu (`f2fea662`), visé par le chef : 120 s sans progrès, 600 s au total | **à coder**, après le document refusé |
| 2026-12-12, soir | code relu (`3d793766`) ; intégration 68 réussis, 2 sautés (MinIO) ; #510 puis #511 fusionnées à CI verte, conflit de test résolu par le coordinateur | **close** |
