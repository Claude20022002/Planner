# ADM-01, lot c1a : comptes et sécurité

- **Branche** : `feat/adm-01c1a-comptes-securite`, coupée de `feat/adm-01b-roles-comptes` (`9243da5f`,
  rebasée sur `1c17095b` après le rebase du lot b)
- **Brief** : `.travaux/DISPATCH-ADM-01-RESTE.md`, brief **P1 — comptes et sécurité**
- **Plan** : `docs/conception/administration/adm-01-roles-habilitations.md`, § 4.2, § 4.3, § 4.10 et
  § 8 ; annexe `docs/conception/administration/adm-01-routes.md`, R148 à R153, R220 à R243, R272,
  R273, R385 à R399
- **Nature** : S (gardes de routes et contre-épreuves, aucun changement de schéma, de service ni de
  modèle)
- **Fusion** : réservée au chef, PR **#441** de base `feat/adm-01b-roles-comptes`

## Objectif

Les huit routeurs du lot passent de `requireAdmin` ou de gardes maison aux droits nommés de la
matrice, avec **le même public qu'aujourd'hui** : l'administrateur système garde seul les comptes, la
direction garde la configuration de l'école et les réglages du moteur, et chacun **n'atteint que ses
propres** notifications, appareils et profil. Aucun droit nouveau n'est créé : le lot ne touche pas
`services/habilitations/*`, réservé à P11.

## Ce qui est fait

- **`middleware/habilitationMiddleware.js`** : deux intermédiaires voisins.
  `exigerSoi(idParam)` exige que l'identifiant de la route soit celui du compte (403
  `DROIT_REQUIS` sinon) et ne dit pas si l'objet existe : il ferme R236 à R240 et R273.
  `exigerDroitOuSoi(droit, idParam)` fait la même chose **ou** ouvre l'identifiant d'un autre compte
  à qui porte le droit (`comptes.lire`) : c'est R386 et R388, « soi, ou administrateur système ».
  Il pose `req.estSoi`, que `exigerPortee` honore : la fiche de soi-même n'a pas de portée à
  résoudre. L'identifiant est lu uniquement dans l'URL, jamais dans le corps.
- **`routes/userRoutes.js`** : `comptes.lire` sur la liste et la fiche des rôles, `comptes.ecrire` sur
  la création, la suppression, l'import et la remise à zéro de la double authentification,
  `comptes.roles` inchangé ; `GET|PUT /:id` sous `compte.soi` + `exigerDroitOuSoi("comptes.lire")`.
  Les huit routes de désactivation (R390 à R399) passent en deux listes, `sysLecture` et
  `sysEcriture`. `requireAdmin` et `requireOwnResourceOrAdmin` quittent ce fichier (le second reste
  utilisé par `affectationRoutes`, lot P4).
- **`routes/notificationRoutes.js`** et **`controllers/notificationController.js`** :
  `compte.soi` en lecture, `notifications.soi` en écriture, `exigerSoi("id_user")` sur les listes ;
  le contrôleur ne laisse plus l'administrateur lire ou marquer la notification d'un autre compte
  (`findOwnedNotification` : propriétaire seul).
- **`routes/pushTokenRoutes.js`** : `compte.soi` (R272, R273) ; le service bornait déjà l'écriture au
  compte connecté.
- **`routes/etablissementRoutes.js`** : `etablissement.lire` sur `GET /configuration` (R150),
  `etablissement.ecrire` sur `PUT /` et `PUT|DELETE /logo` (R151 à R153) ; R148 et R149 (identité,
  logo de la page de connexion) restent publiques.
- **`routes/journalSecuriteRoutes.js`** : `journal.lire` sur le routeur entier (R220, R221) ; aucune
  route d'écriture, le journal reste en ajout par les services.
- **`routes/moteurContraintesRoutes.js`** : `moteur.lire` sur les gabarits, contraintes et contraintes
  de profil (R222 à R224), `moteur.verifier` sur `POST /contraintes/verifier` (R225).
- **`routes/moteurValeursRoutes.js`** : `moteur.lire` en lecture (R226 à R229), `moteur.verifier` sur
  l'aperçu, `moteur.appliquer` sur la création de version et sur appliquer, abandonner, annuler
  (R230 à R234).
- **`routes/parametrePlanningRoutes.js`** : `parametres.lire` (R241), `parametres.modifier` (R242,
  R243). Les deux écritures répondent déjà **410** : ADM-02 les a fermées, la garde nommée est posée
  au cas où elles rouvriraient. Le routeur **n'est pas mort** : monté sur `/api/parametres-planning`
  (`app.js`, l. 210), et l'annexe lui donne bien R241 à R243.
- **Tests** : `tests/integration/habilitations/routes.comptes.test.js` (11 tests) et
  `routes.securite.test.js` (9 tests), un cas par ligne de l'annexe. Trois assertions types : le rôle
  admis passe (200 à 410, jamais 401 ni 403), le rôle non admis reçoit 403 `DROIT_REQUIS`, l'objet
  d'un autre compte vaut 404 pour les notifications et 403 pour le profil d'autrui.

## Vérifié

| Contrôle | Résultat |
|---|---|
| Unitaires backend (`npm test`) | **900/900**, 72 suites |
| Intégration du lot (`habilitations/routes.*`) | **44/44**, 2 suites |
| Reprise finale de `habilitationMiddleware` (lot + accessControl + users) | **85/85**, 4 suites |
| Intégration non-régression (16 suites : accessControl, users, desactivation, notifications, push, journalSecurite, identiteEcole, configurationEcole, valeursMoteur, contraintesDeclarees, generationContraintes, feriesPays, referentiel, mfa, premierAdminParcours, identifiant) | **213/213** |
| ESLint backend (`npx eslint .`) | 0 erreur, 16 avertissements `max-lines` antérieurs |
| `node scripts/verifier-neutre.mjs` | vert, 7 exceptions justifiées |
| Frontend | non touché, pas de build |

Note d'environnement : `tests/integration/repriseParametres.test.js` (ADM-02) échoue sur cette
machine par expiration des 60 s de son `beforeAll` pendant `resetDatabase()` (75 migrations à froid) ;
constaté **à l'identique sur la base `feat/adm-01b-roles-comptes`** (`1c17095b`), donc antérieur à ce
lot. Lancer l'intégration avec `--testTimeout=300000` et sur une base `adm01c1a_test` déjà montée.

## Choix à relire

1. **Deux intermédiaires plutôt qu'un paramètre facultatif** : `exigerSoi` pour les ressources
   strictement personnelles (notifications, appareils), `exigerDroitOuSoi` pour celles que l'annexe
   ouvre aussi à un droit (fiche d'un compte). Chacun a son argumentation dans le commentaire de
   rôle ; le comportement reproduit exactement l'ancien `requireOwnResourceOrAdmin` pour R386/R388.
2. **Notification d'autrui : 404, pas 403** : la notification existe mais n'est pas la sienne ; le 404
   ne révèle pas son existence (comportement du contrôleur, désormais sans exception pour l'admin).
3. **`exigerSoi` reste ordonné après `exigerDroit`** : un compte sans `compte.soi` reçoit le refus du
   droit, pas celui de l'objet, ce qui garde le diagnostic lisible dans les tests.
4. **Désactivation en deux listes** (`sysLecture`, `sysEcriture`) au lieu de `admin` : même public
   (SYS seul), mais la lecture de l'aperçu n'exige plus un droit d'écriture.
5. **R242 et R243 gardées malgré le 410** : retirer la garde laisserait une route d'écriture sans
   droit le jour où ADM-02 la rouvrirait ; la garde ne change rien tant que le 410 est en place.

## Questions en attente

1. **Contradiction du brief P1** : il annonce « `parametrePlanningRoutes` a 0 ligne d'annexe » ; or
   l'annexe lui donne R241 à R243 (lecture DIR et PLN-é, écritures refusées par ADM-02) et le routeur
   est monté. Le lot l'a donc gardé. Faut-il corriger le brief ou l'annexe ?
2. **`requireOwnResourceOrAdmin`** reste utilisé par `affectationRoutes` (P4) : le retirer du barrel
   `middleware/index.js` après P4, avec un dernier recensement.
3. **Compte antérieur à ADM-01** : `Users.role = "admin"` porte les huit rôles du personnel (reprise
   du lot a), donc il passe `moteur.appliquer` et `parametres.modifier` par `direction`. C'est le
   comportement attendu, mais il faudra le dire dans la note de version.

## État laissé

- Quatre commits de code et de tests, plus cette fiche ; `git status --short` vide côté suivi, branche
  poussée, PR **#441** ouverte sur la base du lot b.
- **Reprise externe à consigner** : pendant la session, `habilitationMiddleware.js` et
  `userRoutes.js` ont été modifiés dans ce worktree (14 h 29) pour remplacer le paramètre de repli
  d'`exigerSoi` par l'intermédiaire `exigerDroitOuSoi` et `req.estSoi`. Le lot a relu, relancé le
  lot et les suites `accessControl` et `users` (85/85), puis intégré la reprise dans un commit
  séparé. Le chef doit savoir qui a écrit ces deux fichiers dans ce dossier de travail.
- Rien de `main`, rien dans `docs/plan/suivi.md` ni `docs/plan/decisions.md`, rien hors du périmètre
  du brief (`services/habilitations/*` et `filiereRoutes` intacts).
- Prochaine étape : lots P2, P4, P6 à P12, sur une branche par lot.

## Prompt de reprise

> Lot P1 (comptes et sécurité) d'ADM-01 livré sur `feat/adm-01c1a-comptes-securite`, PR de base
> `feat/adm-01b-roles-comptes` : huit routeurs aux droits nommés, `exigerSoi` ajouté au middleware,
> notifications strictement personnelles, 44 contre-épreuves. Reprendre un autre brief du dispatch
> `.travaux/DISPATCH-ADM-01-RESTE.md` non marqué `prix` ni `fini`, en respectant les règles communes
> (worktree, branche du lot, périmètre disjoint, preuves avant push).
