# ADM-01, lot b : API d'attribution et panneau « Rôles »

- **Branche** : `feat/adm-01b-roles-comptes`, coupée de `feat/adm-01-avenant-douze-roles` (`5ec9770a`)
- **Plan** : `docs/conception/administration/adm-01-roles-habilitations.md`, § 4.6, § 5, § 8 et § 9 lot b
- **Nature** : M (API, panneau du site, gardes nommées, tests d'intégration)
- **Fusion** : réservée au chef, après fusion du lot a (#435)

## Objectif

Ouvrir l'attribution des rôles par l'API et le site, sans changer les routes métier : un
administrateur système seul lit et remplace la liste complète des rôles et des portées d'un compte,
le journal garde trace de chaque geste, les deux routes des responsables de filière passent au droit
nommé, et le site reçoit son panneau « Rôles ».

## Ce qui est fait

- **`services/habilitations/codes.js`** : `catalogueRoles()` — les douze rôles attribuables avec
  leurs règles (`aPortee`, `seul`, `exclusif`, `dateFin`), pour que le site n'écrive aucune règle
  de cumul en dur (RI-34).
- **`controllers/rolesCompteController.js`** (36 l.) : `GET|PUT /api/users/:id/roles`. Forme publique
  unique : `roles` en cours, `echus`, `portees` (chacune avec son rôle), `fin_le`, `compatibilite`,
  `catalogue`. Toute l'écriture reste dans `attribution.js` (transaction, dernier administrateur
  système, compatibilité `Users.role`, responsables de filière, journal `role_attribue`,
  `role_retire`, `portee_modifiee`) : le contrôleur relit après écriture.
- **`routes/userRoutes.js`** : les deux routes, gardées par `exigerDroit("comptes.lire")` et
  `exigerDroit("comptes.roles")` (rôle 1 seul), avant les routes `/:id`.
- **`routes/filiereRoutes.js`** : `POST|DELETE /:id/responsables` passent de `requireAdmin` à
  `exigerDroit("filieres.responsables")` — même audience (rôle 1), droit nommé ; l'écriture des rôles 4
  **et** 9 à portée filière reste celle du miroir `synchro.js` (§ 4.6, A3).
- **Site** : `frontend/src/components/comptes/RolesCompte.jsx` (182 l., une requête de lecture, un
  `PUT`), ouvert par une icône par ligne dans « Utilisateurs ». Une case par rôle ; pour les rôles 4,
  9 et 11, la liste de leurs portées (école, filière, filière et niveau, cycle) ; pour l'observateur,
  la date de fin obligatoire ; les cumuls refusés sont grisés avec leur raison, et le compte
  connecté ne peut pas changer ses propres rôles (le serveur le refuse de toute façon). Les règles
  viennent du `catalogue` du serveur, les libellés de `roles.{fr,en}.js`.
- **Tests** : `tests/integration/habilitations/attribution.test.js` (7 cas) — lecture et catalogue,
  403 hors rôle, 403 `soi_meme`, 404 compte inconnu, `role_seul`, `intervenant_enseignant`,
  `portee_requise`, `date_fin_requise`, `portee_invalide`, portée écrite + journal + miroir des
  responsables, observateur « personnel », 409 `dernier_admin_systeme`.

## Vérifié

| Contrôle | Résultat |
|---|---|
| Unitaires backend (`npm test`) | **899/899**, 72 suites |
| Intégration `habilitations/` | **31/31** (socle 10, migration 6, contrôle 8, attribution 7) |
| Intégration non-régression (users, enseignants, préparation, étudiants-acces) | **44/44** |
| ESLint backend (fichiers touchés) | aucune erreur |
| ESLint frontend (fichiers touchés) | 0 erreur (avertissement `max-lines` d'`api.js`, antérieur) |
| `vite build` | construit, 56,9 s |
| `scripts/verifier-neutre.mjs` | vert, 7 exceptions |

Note d'environnement : la base `adm01v2_test` était restée à 79 tables pour 45 migrations (montée
interrompue par l'expiration du délai de 30 s des crochets Jest, migrations à froid) ; recréée, la
suite passe. Lancer l'intégration avec `--testTimeout=240000` sur cette machine.

## Choix à relire

1. **Contrôleur séparé** (`rolesCompteController.js`) plutôt que `userController.js` : ce dernier
   fait déjà 216 lignes, au-dessus du plafond de 200 du plan (§ 5). La logique reste dans
   `attribution.js`.
2. **Le catalogue est renvoyé par `GET /:id/roles`** : une seule requête pour le panneau, et le site
   n'a aucune règle de cumul à recopier (RI-34).
3. **Niveau de portée en texte libre, cycle dans une liste** : le niveau est une chaîne dans
   `Groupe.niveau` (pas de nomenclature) ; les cinq cycles recopient `config/referentiel.js`, que le
   serveur valide (RI-10 partiellement rempli, voir questions).
4. **Créations limitées (étudiants, enseignants) reportées au lot c2** : leurs routes sont encore
   gardées par l'adaptateur `requireAdmin` ; les confier à `etudiants.ecrire` (secrétariat) et
   `enseignants.ecrire` (responsable pédagogique à portée école) retire au rôle 1 des routes que
   dizaines de tests utilisent aujourd'hui, ce qui appartient à la famille c2 (§ 8.2, un test par
   route) — pas à ce lot.
5. **Les rôles échus sont montrés** (`echus`) mais jamais recochés : recocher réattribue.

## Questions en attente

1. **Niveau et cycle en liste (RI-10)** : d'où viennent les niveaux d'une filière ? Proposition :
   les niveaux des groupes existants de la filière, à servir par `GET /api/filieres/:id/groupes`
   — à ajouter au panneau quand la route sera stabilisée.
2. **Créations limitées** : confirmer le report au lot c2 (choix 4).
3. **Journal** : `portee_modifiee` est écrit à chaque changement de portée d'un compte, même sans
   détail rôle par rôle ; garder un événement par rôle si l'audit le demande.
4. **Panneau et droit** : le bouton s'affiche pour toute personne qui atteint « Utilisateurs » ; le
   serveur répond 403 hors rôle 1. Faut-il masquer le bouton quand `/auth/me` n'a pas
   `comptes.roles` (lot d, avec la navigation) ?

## État laissé

- `git status --short` vide après commit ; branche poussée ; PR ouverte sur la base du lot a.
- Rien de `main`, rien dans `docs/plan/suivi.md` ni `docs/plan/decisions.md`.
- Prochaine étape : **lot c1** (comptes, identité, configuration, statistiques) puis **c2**
  (référentiel, préparation, enseignants, étudiants, planification), sur une branche par lot.

## Correctif du 8 décembre (relecture du coordinateur, point 3 de #435)

Le coordinateur signale que `remplacerRoles` répond **500** quand `roles` ou `portees` ne sont pas des
tableaux : `portees.map` et `[...new Set(roles)]` lèvent un `TypeError` que le gestionnaire d'erreurs
prend pour une panne, alors que c'est une saisie fautive.

- `services/habilitations/attribution.js` : `exigerTableau` vérifie les deux listes après les
  contrôles d'autorisation (403 hors rôle, 403 `soi_meme`), avant tout appel à `.map` ; code
  `roles_invalides` / `portees_invalides`, statut 400.
- `tests/integration/habilitations/attribution.test.js` : un cas qui envoie `"direction"` à la place
  d'une liste de rôles et `"ecole"` à la place d'une liste de portées, et attend 400 + code.

Vérifié : ESLint 0 erreur ; unitaires backend **901/901**. Le cas ajouté est un test d'intégration :
Docker est arrêté sur le poste, il sera joué par la CI (suite `habilitations`).

## Correctif du 15 décembre (relecture du coordinateur du 12 déc., les imports)

Le coordinateur signale que les imports d'enseignants et d'étudiants restent un chemin ouvert de
l'ancien code : pour un compte géré (un rôle avec `attribue_par`), ils réécrivent `Users.role` sans
que le miroir ne suive.

- `controllers/enseignantController.js` : `importEnseignants` refuse la ligne (message dans
  `errors`, sans rien écrire pour ce compte : ni rôle, ni fiche, ni invitation) quand le compte
  existe, que son rôle changerait et que `estCompteGere(user.id_user)` est vrai. Les autres lignes
  du fichier passent.
- `controllers/etudiantController.js` : même refus dans `importEtudiants`, avant le changement de
  rôle (`user.role !== "etudiant"`).
- `tests/integration/habilitations/imports.test.js` (2 cas) : pour chacun des deux imports, un fichier
  mixte avec un compte « personnel » géré (direction, portée `resp_planification` école), un
  administrateur système géré (`admin_systeme`) et une ligne nouvelle. Attendu : les deux comptes
  gérés sont refusés avec leur motif, `Users.role`, les rôles attribués et les portées sont intacts
  (aucune fiche `Enseignant` ou `Etudiant`), la ligne nouvelle est créée.

Vérifié le 15 déc. : ESLint backend 0 erreur ; unitaires backend **1188/1188** (87 suites) ;
intégration `habilitations/imports.test.js` **2/2**, et non-régression `socle.test.js`,
`responsablesFiliere.test.js`, `enseignants.test.js`, `etudiants-acces.test.js` **32/32**.
