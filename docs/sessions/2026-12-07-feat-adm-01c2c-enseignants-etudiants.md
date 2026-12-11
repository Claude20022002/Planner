# Session du 2026-12-07 · ADM-01 · lot c2c · `feat/adm-01c2c-enseignants-etudiants`

| | |
|---|---|
| Fait par | agent (Qoder), sur brief P5 du dispatch |
| Chantier | ADM-01 (rôles et habilitations) |
| Dossier de travail | `.travaux\adm-01c2c-enseignants-etudiants` |
| Dernier commit | `5e1a3849` (la fiche suit) |

## Objectif de la session

Appliquer le brief **P5 — enseignants et étudiants** de `.travaux/DISPATCH-ADM-01-RESTE.md` :
poser un droit nommé sur `enseignantRoutes` (R106 à R117) et `etudiantRoutes` (R154 à R160),
avec la portée là où l'annexe la demande, sans toucher à la matrice (périmètre du lot P11).

## Plan

Pas de document de conception propre : le brief P5 et l'annexe des droits en tiennent lieu.

- Source de vérité des droits : `docs/conception/administration/adm-01-routes.md`, lignes R106 à
  R117 et R154 à R160, et `adm-01-roles-habilitations.md` § 4, § 5, § 8.2, § 9.
- Conventions de test § 8.2 : un fichier par famille, `describe.each` sur les lignes R*n*, trois
  assertions types (rôle admis passe, rôle non admis → 403 `DROIT_REQUIS`, objet hors portée → 404).

Mapping retenu, route par route :

| Lignes | Route | Droit |
|---|---|---|
| R106 | `GET /api/enseignants` | `enseignants.lire` |
| R107 | `GET /api/enseignants/charges` | `enseignants.charges`, filtrée à la portée |
| R108 | `GET /api/enseignants/mes-classes` | `presences.saisir` |
| R109, R110 | `GET /api/enseignants/:id`, `/:id/charge` | `enseignants.lire`, ou soi |
| R111 | `GET /api/enseignants/:id/competences` | `enseignants.lire` |
| R112 | `PUT /api/enseignants/:id/competences` | `enseignants.ecrire` |
| R113 | `GET /api/enseignants/:id/disponibilite` | `planning.lire` |
| R114 à R117 | `POST /`, `PUT /:id`, `DELETE /:id`, `POST /import` | `enseignants.ecrire` |
| R154 | `GET /api/etudiants` | `etudiants.lire`, filtrée à la portée |
| R155 | `GET /api/etudiants/:id` | `etudiants.lire`, ou soi, puis portée (404) |
| R156 à R160 | `POST /`, `PUT /:id`, `DELETE /:id`, `POST /import`, `POST /sync-groupes` | `etudiants.ecrire` |

## Fait

- `bea59ffd` — les deux routeurs passent des `requireAdmin` / `requireOwnResourceOrAdmin` aux droits
  nommés ; deux services de portée nouveaux, `services/enseignants/portee.js` (charge filtrée) et
  `services/etudiants/portee.js` (liste filtrée, couples d'une fiche) ; `exigerDroitOuSoi` pose
  `estSoi` et `exigerPortee` l'honore, sinon un étudiant recevait 404 sur sa propre fiche (il n'a
  aucun des rôles qui portent `etudiants.lire`).
- `5e1a3849` — `tests/integration/habilitations/routes.enseignants.test.js` et
  `routes.etudiants.test.js`, plus trois tests de portée (R107, R154, accès du titulaire R109/R110/R155).

Fichiers partagés : `tests/integration/helpers/testApp.js` **non modifié** (il suffisait tel quel) ;
`middleware/habilitationMiddleware.js` modifié (deux gardes, aucune signature changée) ;
`controllers/index.js` et `middleware/index.js`, non touchés. `docs/plan/suivi.md` et
`docs/plan/decisions.md` non modifiés. Pas de push.

## Vérifié

Base de test dédiée `adm01c2c_test` sur `hestim_mysql_test2` (port 3309). Les suites d'intégration
ont été lancées par `node --experimental-vm-modules node_modules/jest/bin/jest.js` (`npx jest`
télécharge un jest étranger qui ne charge pas les modules ESM du projet).

- `jest -c jest.integration.config.js tests/integration/habilitations/ --testTimeout=240000` :
  **6 suites, 74 tests, tous verts** (socle, migration, attribution, contrôle, routes.enseignants,
  routes.etudiants).
- Non-régression du lot : `etudiants-acces`, `enseignants`, `mesClasses`, `users`, `preparation` :
  **5 suites, 52 tests, verts**.
- Unitaires backend : **72 suites, 899 tests, verts**.
- `npx eslint .` dans `backend` : **0 erreur**, 16 avertissements `max-lines` tous préexistants
  (`etudiantController.js`, `enseignantController.js` et quatorze autres).
- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur (7 exceptions justifiées).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Le brief demande `POST /api/etudiants` et `POST /api/enseignants` sur `comptes.ecrire` « avec portée ». La matrice n'accorde `comptes.ecrire` qu'à `admin_systeme`, et la changer est le périmètre de P11. J'ai suivi l'annexe (R114, R156) : `enseignants.ecrire` / `etudiants.ecrire`. | | au chef, à trancher avant fusion |
| 2 | R108 par `presences.saisir` donne exactement ENS + INT, mais `services/planning/mesClasses.js` ne rend des classes qu'à `Users.role === "enseignant"` (lignes 36 et 159) : un intervenant reçoit donc une liste vide. Ce fichier est au périmètre P4. | | à P4, pas corrigé ici |
| 3 | R109/R110/R111 : aucun droit existant ne colle exactement à « soi, DIR, SCO, PED ». `enseignants.lire` est plus large (ajoute PLN, INT, SAL). | | consigné, matrice = P11 si resserrement voulu |
| 4 | R113 : `planning.lire` est plus large que « PLN*, PED* » (ajoute DIR, SCO, INT, SAL, VIE, OBS). | | consigné, idem |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : ADM-01 lot c2c
  (enseignants et étudiants) → code et tests écrits, preuves locales vertes, **PR #445** ouverte sur
  `feat/adm-01b-roles-comptes`, en attente de relecture.
- Chantier ADM-01 ouvert : il reste les lots P1 à P4 et P6 à P12 du dispatch.

## Reste à faire, dans l'ordre

1. Le chef tranche la question 1 (elle conditionne le corps de la PR, pas le code).
2. Branche poussée et PR #445 ouverte sur `feat/adm-01b-roles-comptes` le 2026-12-07 (fait) ;
   `1c17095b` fusionné sans conflit, suites `routes.enseignants` et `routes.etudiants` rejouées
   vertes (43/43).
3. Après fusion de #435 et #437 sur `main`, rebaser cette branche sur `main` (verrou CI du 7 décembre :
   une PR dont la base est une branche de lot ne reçoit aucun contrôle).
4. P4 corrige la question 2 quand il prend `services/planning/mesClasses.js`.

## Commandes pour le chef de projet

```powershell
git -C ".travaux\adm-01c2c-enseignants-etudiants" push -u origin feat/adm-01c2c-enseignants-etudiants
gh pr create --base feat/adm-01b-roles-comptes --head feat/adm-01c2c-enseignants-etudiants `
  --title "ADM-01 lot c2c : droits des fiches enseignants et étudiants" --body-file ".travaux\adm-01c2c-corps-pr.md"
```

Corps de PR à écrire avant la commande (le `--body-file` exige un fichier) : reprendre la section
« Vérifié » ci-dessus telle quelle, y ajouter les quatre questions, et rappeler que la matrice n'est
pas touchée.

## Prompt de reprise

```text
Tu reprends le lot c2c (enseignants et étudiants) d'ADM-01, sur la branche
feat/adm-01c2c-enseignants-etudiants, dans le dossier .travaux\adm-01c2c-enseignants-etudiants.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/administration/adm-01-routes.md (R106 à R117, R154 à R160)
et cette fiche (docs/sessions/2026-12-07-feat-adm-01c2c-enseignants-etudiants.md).
Fait : droits nommés sur les deux routeurs, deux services de portée, estSoi dans
habilitationMiddleware, deux fichiers de tests d'intégration, preuves locales vertes
(6 suites/74 tests en habilitations, 5/52 en non-régression, 72/899 en unitaires, ESLint 0 erreur).
Reste : la question 1 (comptes.ecrire ou etudiants.ecrire à la création), la PR et la fusion (chef),
le rebasage sur main après #435 et #437, et la question 2 pour P4.
Questions en attente : les quatre du tableau.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
