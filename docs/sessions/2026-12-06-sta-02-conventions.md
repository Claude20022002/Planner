# Session du 2026-12-06 · STA-02, conventions de stage et tuteur · `feat/sta-02-conventions`

| | |
|---|---|
| Fait par | Qoder (assistant du coordinateur), feu blanc du chef pour finaliser le module STA |
| Chantier | STA-02 lot 1 ([plan](../conception/stages/sta-02-conventions.md), PR [#400](https://github.com/Claude20022002/Planner/pull/400)) |
| Dossier de travail | `.travaux/sta-02-conventions` (part de `origin/main` `69a6f158`, rebasée sur `0bed7340`) |
| Dernier commit | `1217db33` |

## Objectif de la session

Livrer le premier lot de STA-02 : le contrat tripartite entre l'école, l'entreprise et l'apprenant, son
tuteur d'entreprise, et sa revue par l'administration ou le responsable de filière. La présence en
entreprise et les jalons restent au lot 2, derrière FOR-01.

## Fait

- **Conception** : `docs/conception/stages/sta-02-conventions.md` — dix décisions (deux tables neuves,
  quatre états, signée = figée, filière figée au dépôt, 404 hors de ses droits, tuteur personne de
  l'entreprise, aucun fichier dans ce lot, pas de gratification, durée bornée à 366 jours, missions
  obligatoires), sécurité, tests, étapes, et en § 12 le hors-périmètre motivé.
- **Base** : migration `0105-conventions-stage.js` (tables `TuteursStage` et `ConventionsStage`, index
  `statut`, `id_user_etudiant`, `id_filiere`), modèles `TuteurStage` et `ConventionStage` dans
  `models/stages.js`, relations `etudiant`, `filiere`, `tuteur`, `offre` dans `relierStages`, exports
  de `definitions.js` et `index.js`. Migration additive ; `down` retire les deux tables.
- **Partagé** : `shared/conventionsStage.js` — bornes, `STATUTS_CONVENTION`, `verifierConvention`,
  `verifierMotifRefus`, `dateValide`, `dureeEnJours`, `filtrerConventions`, `MOTIFS_CONVENTION`.
- **Service** : `services/stages/conventions.js` — `presenter`, `droitsDe`, `peutSigner`, création,
  modification, dépôt, signature, refus et suppression, les trois transactions passant par
  `enTransaction` de `models/acces.js` (règle ME-3a/R-2 : pas de connexion directe).
- **Routes** : `/api/conventions-stage` — `GET /`, `GET /:id`, `POST /`, `PUT /:id`,
  `POST /:id/depot`, `POST /:id/signature`, `POST /:id/refus`, `DELETE /:id`, derrière
  `authenticateToken`.
- **Écrans** : `pages/conventions-stage/` — `Conventions.jsx` (liste, filtres, actions selon rôle et
  statut), `CarteConvention.jsx`, `FormulaireConvention.jsx` (tuteur dans sa section), `DialogueRefus.jsx`
  (motif obligatoire). Route `/conventions-stage`, entrées de menu pour l'administration, le
  responsable de filière et l'étudiant, `conventionStageAPI` dans `services/api.js`.
- **Langues** : `i18n/conventions.{fr,en,ar}.js` — mêmes clés en français et en anglais, arabe écrit
  avec les six formes plurielles, `dir="auto"` sur les textes libres, propriétés logiques seulement.
- **Tests** : `backend/tests/utils/conventionsStage.test.js` (8), `backend/tests/integration/conventionsStage.test.js`
  (14, dont l'immutabilité après signature et le 404 pour la convention d'un autre étudiant) et
  `frontend/src/pages/conventions-stage/conventions.test.js` (8 : trois langues, pluriels arabes, clés
  employées, aucune propriété physique, `dir="auto"`).

## Vérifié

- Unitaires backend : **804/804** ; intégration conventions : **14/14**.
- Frontend : `npm run test:unit` **268/268**, dont les 8 de STA-02.
- ESLint : backend **0 erreur** (15 avertissements `max-lines` antérieurs) ; frontend **0 erreur**.
- `npm run build` : vert, 48,82 s.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- Revue de sécurité L3 : **0 constat**, sur l'état rebasé.

## Fusion

La PR **#400** a été fusionnée dans `main` le 6 décembre à 16 h 10 UTC (`7b9b0d4f`) après les trois
contrôles exigés : neutralité verte, L3 à zéro constat et CI complète verte — les sept jobs, dont
« Parcours de démonstration » (36 min).

Le rebase sur `0bed7340` (fusion de STA-04) a demandé la résolution de dix fichiers en conflit, tous additifs :
`app.js`, `models/index.js`, `models/definitions.js`, `models/stages.js`, `App.jsx`, `navigation.jsx`,
`i18n/index.js`, `i18n/fr.js`, `i18n/en.js` et `services/api.js`. Aucune ligne d'un des deux côtés n'a
été perdue.

## À suivre

- **Lot 2** : présence en entreprise et jalons. Bloqué par FOR-01 (sessions et cohortes, taille L),
  elle-même bloquée par MOT-05 ; le point d'accroche est la table `Presence`, liée à une `Affectation`.
- **Lot 3** : le PDF signé, donc DOC (documents vérifiables).
- La part mobile des avis, des idées et de l'annuaire viendra après BIB-10, qui dépend de BIB-06.
- Aucun écran de l'espace Carrière n'est exercé par « Parcours de démonstration » aujourd'hui : une
  spec Playwright du parcours d'une convention est le prochain gain de sûreté pour les pilotes.
