# Mission · QUA-15 · les tests d'intégration du serveur ne vieillissent plus et ne fuient plus

| | |
|---|---|
| État | **plan validé** le 2026-12-10 par le coordinateur, avec réserves ([decisions.md](../decisions.md), 10 déc.) ; code à faire par Codex |
| Agent | **Codex** sans éditeur (choix du chef, 9 déc.) |
| Modèle recommandé | le plus capable (Fable 5.2, sinon Opus 5.5 ; dans Codex, effort élevé) : la fuite de mémoire demande de mesurer avant de corriger |
| Attribuée le | 2026-12-09 ; accord du chef le 9 déc. (outil de questions) |
| Module et chantier | [QUA](../modules/QUA-qualite-docs.md) · hors bloc : santé de la CI de `main` (dette notée le 7 et le 8 déc. dans `decisions.md`) |
| Fonction | QUA-15 : (a) plus aucune date de test écrite en dur qui expire ; (b) la mémoire ne s'accumule plus d'une suite d'intégration à l'autre · taille M |
| Branche | `fix/qua-15-tests-dates-memoire`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\qua-15-tests-dates-memoire` |
| Plan de conception | plan court à écrire (`docs/conception/qualite/qua-15-tests-dates-memoire.md`) · validé par le coordinateur (S ou M, sans migration ni sécurité) |

## Pourquoi c'est urgent

- **Dates** : `backend/tests/integration/helpers/testApp.js` crée la séance du jeu d'essai le **lundi 4 janvier 2027** (l. 176) et l'année « 2026-2027 » (l. 139 et 146). Dix fichiers de test citent `2027-01-04`, soixante-deux écrivent une date de 2026 ou 2027. Le 8 déc., `margeActivation.test.js` a rendu `main` rouge le jour où sa date est passée (`DATE_EFFET_PASSEE`, #449). **La même panne attend toute la suite à partir du 5 janvier 2027**, pendant les congés.
- **Mémoire** : le 7 déc., les tests d'intégration s'arrêtaient par manque de mémoire (code 134, `heap out of memory`, même à 4 Go) ; un seul processus accumulait la mémoire d'une suite à l'autre. #434 a contourné en CI (`--shard=1/3` à `3/3`) ; la cause n'est pas trouvée, et `npm run test:integration` en local garde le problème.

## Critère de « terminé »

1. Les dates du jeu d'essai se calculent à partir du jour du test (fuseau de l'école), comme le correctif de #449 (`LUNDI` = prochain lundi). Un test **avance l'horloge d'un an** (ou fixe le jour au 5 janv. 2027) et la suite d'intégration passe.
2. La cause de l'accumulation de mémoire est **mesurée** (`--logHeapUsage`, instantané de tas) et dite dans la fiche de session ; la correction la supprime, ou la limite à un réglage écrit et justifié (`workerIdleMemoryLimit`, par exemple).
3. `npm run test:integration` passe en local en un seul lancement, et la CI reste verte (les trois lots peuvent rester).
4. Aucun test n'est supprimé ni affaibli pour passer.

## Périmètre d'écriture

L'agent peut modifier :

- `backend/tests/**` (dont `helpers/testApp.js`, `setupEnv.js`) et `backend/jest.integration.config.js`
- `backend/package.json` (scripts de test seulement)
- `.github/workflows/` pour le seul job « Test Backend », si la correction le permet
- le fichier du module QUA et sa fiche de session (pas `docs/plan/suivi.md` : le coordinateur le tient)

L'agent ne touche pas :

- le code de l'application (`backend/services`, `routes`, `models`, `migrations`) : si la fuite vient de lui (connexion, minuterie, cache global jamais fermé), il s'arrête et le décrit, avec le fichier et la ligne ;
- les fichiers des PR ouvertes qui modifient des tests (ADM-01 : #435 à #445 ; EDT-06 : #452) : une ligne de conflit dans un test se résout à la fusion, mais aucune réécriture de leurs tests ;
- PLA-03b (`feat/pla-03b-schema-depart`) touche aussi `testApp.js` : son plan attend le chef, QUA-15 passe d'abord.

## Ce qui est déjà décidé

- 7 déc. (*coordinateur*) : les lots de CI (#434) restent tant que la cause n'est pas trouvée.
- 8 déc. (*coordinateur*) : le correctif de `margeActivation.test.js` (#449) est le modèle pour les dates.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Qui prend la mission ? | **tranché** (chef, 9 déc.) : Codex, lancé le 10 déc. | chef |
| 2 | Si la fuite vient du code de l'application | l'agent la décrit ; le coordinateur ouvre un correctif à part | coordinateur |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : QUA-15 (les tests d'intégration du serveur ne vieillissent plus et ne fuient plus), module QUA.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/qua-15-tests-dates-memoire.md, et decisions.md (7 et 8 déc. : #434, #449).
Branche : fix/qua-15-tests-dates-memoire depuis origin/main, dans le dossier ..\travaux-planner\qua-15-tests-dates-memoire.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : pose tes questions, écris le plan court, fais-le valider par le coordinateur.
Mesure avant de corriger (--logHeapUsage, instantané de tas) ; prouve les dates en avançant l'horloge au 5 janvier 2027.
Règles : pas de code avant le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push.
Quand tu as fini, dis-le : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-08 | fiche proposée par le coordinateur | agent au chef |
| 2026-12-09 | le chef choisit Codex ; dossier `qua-15-tests-dates-memoire` créé depuis `origin/main` (`a7e9bd84`), message déposé sans lancement | remise |
| 2026-12-10 | Codex lancé : plan court commité seul (`e3bb0106`), fiche de session (`bc4a1c21`), deux questions. Relu contre le code : faits justes. Q1 : `annee_scolaire` déduite de la date de la séance (septembre à décembre : A-(A+1)) ; Q2 : proposition retenue, plafond visé avant commit. Réserves : horloge de MySQL (28 appels dans l'application), ESM de Jest à mesurer d'abord, dates avant mémoire | **plan validé avec réserves** |
