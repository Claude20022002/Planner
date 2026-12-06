# Mission · QUA-14 · Parcours de l'appel indépendants de minuit

| | |
|---|---|
| État | ouverte |
| Agent | agent de Cursor |
| Modèle recommandé | modèle moyen, effort élevé : correctif court et borné, mais il faut prouver qu'il tient au passage de minuit |
| Attribuée le | 2026-12-05, par le coordinateur ; accord du chef : oui, le 2026-12-05 (0 h 50, « je valide tes propositions ») |
| Module et chantier | [QUA](../modules/QUA-qualite-docs.md) · correctif de la CI, hors chantier (accord du chef) |
| Fonction | QUA-14 : les parcours de démonstration ne doivent plus échouer quand minuit (fuseau du serveur) passe entre la création des données et les tests · taille S |
| Branche | `fix/qua-14-parcours-minuit`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\qua-14-parcours-minuit` |
| Plan de conception | [`docs/conception/qualite/qua-14-parcours-minuit.md`](../../conception/qualite/qua-14-parcours-minuit.md) (`884f3f9d`) · **validé par le coordinateur le 2026-12-05** |

## Le défaut (constaté le 5 déc., 0 h 34)

- CI du 4 déc., 23 h 57 UTC : « Parcours de démonstration » rouge sur `main` (run `47450693962`) et sur #329, #333, #334, #337 ; vert sur #332.
- Échecs : `appelApresCoup.spec.cjs:20` (2 lignes « Appel à saisir après coup » au lieu d'1) ; `appelHorsLigne.spec.cjs:50` (409 au lieu de 200 à « Préparer sur cet appareil »).
- Cause : `donnees.mjs` (l. 49-84) date les séances avec `aujourdhui` **au moment de la création des données**. #329 : tests lancés à 23 h 59 min 28 s, échec à 0 h 01 ; #332 : tests lancés à 0 h 00 min 29 s, réussis. Après minuit, la séance « du jour » devient une séance d'hier pour le serveur.
- Autres tests qui lisent « aujourd'hui » : à relever dans le plan (`appel.spec.cjs`, `appelClasse.spec.cjs`, ceux qui utilisent `seance` ou `seanceHier`).

## Critère de « terminé »

1. Un passage de minuit **pendant** la suite ne fait échouer aucun parcours (preuve exigée, voir point 3).
2. Rien ne change hors des tests : aucun fichier de `backend/` ni de `frontend/src/` modifié.
3. **Test de régression qui mord** : une exécution des parcours où minuit, dans le fuseau du serveur, tombe juste après la création des données. Piste : choisir `APP_TIMEZONE` pour que minuit local arrive 1 à 3 minutes après le départ (fuseaux à 30 ou 45 minutes, par exemple `Asia/Kathmandu`, `Australia/Eucla`, `Pacific/Chatham`), le serveur et `donnees.mjs` lisant le même fuseau. Montrer : **rouge** sur `origin/main`, **vert** avec le correctif. Si la preuve se fait par un script, il reste hors de la CI ordinaire (il attend) et se range sous `frontend/tests/parcours/`.
4. Toute la suite des parcours verte en local, lint et `verifier-neutre` du frontend verts.
5. Fiche de session avec les commandes et les preuves.

## Périmètre d'écriture

L'agent peut modifier :

- `frontend/tests/parcours/` (données et tests)
- `frontend/playwright.parcours.config.cjs`, si le plan le justifie
- `docs/conception/qualite/qua-14-parcours-minuit.md`, le fichier de module `docs/plan/modules/QUA-qualite-docs.md` (ligne de QUA-14) et sa fiche de session

L'agent ne touche pas :

- `backend/`, `frontend/src/`, `.github/workflows/` : s'il faut y toucher, il s'arrête et le demande (une date figée côté serveur serait un choix à faire valider par le chef)
- `docs/plan/suivi.md`, `docs/plan/decisions.md`
- les branches de la marge (#333, #334, #337) : aucun de leurs fichiers de parcours n'est sous `frontend/tests/parcours/` dans `main` aujourd'hui ; si un conflit apparaît, le signaler

## Ce qui est déjà décidé

- Correctif accepté par le chef le 5 déc. ; un test de régression par correctif (AGENTS.md, point 8).
- Pistes, au choix du plan : (a) chaque test choisit sa séance d'après la date du serveur **au moment du test** (les données créent déjà la même séance le lendemain, `donnees.mjs:77-79`) ; (b) à défaut, la préparation attend minuit passé si la suite risque de le traverser (coût : une attente, rare). Préférence du coordinateur : (a), (b) seulement si (a) ne suffit pas.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Faut-il une variable de date figée dans le serveur pour les tests ? | non, hors périmètre ; seulement si (a) et (b) échouent, avec l'accord du chef | coordinateur, puis chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : QUA-14 (parcours de l'appel indépendants de minuit), correctif hors chantier.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/qua-14.md (branche doc/coordination-2026-12-05).
Branche : fix/qua-14-parcours-minuit depuis origin/main, dans le dossier ..\travaux-planner\qua-14-parcours-minuit.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : relève les tests qui lisent « aujourd'hui », pose tes questions, écris le plan court
docs/conception/qualite/qua-14-parcours-minuit.md, commite-le seul et dépose-le dans ta boîte de sortie :
le coordinateur le valide.
Règles : pas de code avant le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push.
Quand tu as fini, dis-le : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 | Mission écrite | — |
| 2026-12-05 1 h 10 | Plan relu (faits vérifiés : `serveur.mjs:64`, `horsLigne.js:67-68`, `shared/dates.js`) ; visé avec trois précisions (créneau du bon jour, `import()` dynamique, preuve rouge puis verte) ; code lancé | visé |
