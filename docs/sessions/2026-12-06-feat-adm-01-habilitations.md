# Session du 2026-12-06 · ADM-01 · `feat/adm-01-habilitations`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session ouverte par le chef |
| Chantier | ADM |
| Dossier de travail | `..\travaux-planner\adm-01-habilitations` |
| Dernier commit | `832c8e72` (visa), puis le lot a (`f4bb9cf7`, `e56d21e0`), l'avenant des douze rôles (`ea515ba0`) et cette fiche |

## Objectif de la session

Écrire la conception d'ADM-01 élargie le 6 déc. : les huit rôles métier, cumulables, une application par rôle, l'administrateur système technique seul, et la portée du responsable pédagogique. Aucun code.

## Plan

[docs/conception/administration/adm-01-roles-habilitations.md](../conception/administration/adm-01-roles-habilitations.md), avec son annexe [adm-01-routes.md](../conception/administration/adm-01-routes.md) (399 routes, un cas de test par route). **Non validé** : le chef a choisi la relecture du coordinateur d'abord, puis son visa (sécurité, migration, schéma partagé).

## Fait

- Relevé : 430 déclarations de routes extraites des 54 routeurs (399 montées et soumises à un contrôle), les contrôles de rôle faits dans une soixantaine de contrôleurs et de services, les 55 pages gardées du site, le mobile, ClassQuiz, StudyLib, le seed, `premier-admin`, les parcours.
- Seize questions au chef, plus quatre de précision après son tableau des acteurs : toutes les réponses sont dans le § 3 du plan.
- `9bcb7727` : le plan et son annexe, commités seuls.

## Vérifié

- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.
- Aucun test lancé : rien n'est codé.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 16, 6a à 6d | voir le § 3 du plan | réponses du chef du 6 déc. | répondues |
| V1 à V8 | points proposés sans question à part (double authentification des anciens responsables, revendication `role` des jetons, lecture du référentiel, écarts à la matrice, bibliothèque, surveillants, avis aux administrateurs, `premier-admin`) | validés par le chef le 6 déc., tels que proposés | répondues |
| — | numéro de migration du lot a | demandé au coordinateur le 6 déc., après le visa | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : ADM-01 → **plan validé par le chef le 6 déc.** (V1 à V8 compris) ; **avenant des douze rôles commité (`ea515ba0`), à relire puis à viser** ; migration 0108 ; lot a codé en local à huit rôles, à reprendre après le visa ; taille L, découpée en lots a à f.
- Chantier ADM : ADM-01 en conception ; ADM-11 code écrit, à relire.

## Demandes du chef pendant la session, pour le coordinateur

Le chef a dit pendant la session : « on a beaucoup de retard, distribue les tâches ». Il a choisi (outil de questions) que **le coordinateur répartisse, sur la proposition de cette session**. Trois demandes en plus d'ADM-01 :

1. **Site vitrine** : il n'a pas été amélioré selon les recommandations du chef. Le coordinateur les retrouve (decisions.md, fiches VIT, étude 16), et les compare au site en ligne et à **usenos.org**. Une copie de usenos.org est sur le disque externe `G:\usenos` (5 déc.) : `index.html` (analyse), `medias.html` (48 vidéos, 168 visuels), `pages.html` (75 pages), `inventaire.json`, et des captures dans `G:\usenos\archives-planner\captures-nos-2026-12-05\` (`ordinateur\`, `telephone\`, `videos\`). Ensuite, il soumet au chef la liste de ce qui manque, avant de confier le travail. Le chef rappelle qu'il avait demandé des captures d'écran : celles de nOS existent ; celles de notre site, à comparer, restent à faire.
2. **Studio de planification (EDT-09)** : le chef demande où il en est. La conception de RLufwa est commitée le 5 déc. (`6b132cfc` sur `origin/etude/edt-09-studio-planification`, 253 lignes, « à valider »), sans code. Elle attend la relecture du coordinateur et le visa du chef. Elle doit tenir compte d'ADM-01 : le studio appartient au rôle 4 (responsable pédagogique, avec sa portée), et la direction valide avant publication (réponse 6b).
3. **Écrans de chaque rôle** : fonction **UIX à part, après le visa d'ADM-01** (choix du chef). Elle conçoit l'accueil, la grille et les rubriques de chaque rôle, à partir du § 4.5 du plan. Elle respecte les règles d'interface (RI-01 à RI-59) et la charte, avec des maquettes dans le dépôt. Numéro à donner par le coordinateur.

## Proposition de répartition (pour le coordinateur, après le visa)

Un seul propriétaire par fichier. `services/habilitations/matrice.js` est écrit **en entier par le lot a**, d'après le § 4.2 et l'annexe ; les lots c ne font que s'en servir.

| Lot | Contenu | Agent proposé | Dépend de | Fichiers à lui |
|---|---|---|---|---|
| a | socle serveur, migration, double authentification, compatibilité | Claude (cette fonction, modèle le plus capable : sécurité et migration) | visa, numéro de migration | `models/RoleCompte.js`, `models/PorteeRole.js`, la migration, `services/habilitations/*`, `middleware/habilitationMiddleware.js`, `authMiddleware.js`, `mfa.js`, `authController.js`, `jetons.js`, `oidc/provider.js` |
| b | comptes et rôles : API, panneau « Rôles », journal | Claude (même session, après a) | a | `userRoutes.js`, `userController.js`, `filiereController.js` (responsables), `pages/gestion/utilisateurs/RolesCompte.jsx`, `i18n/ressources/roles.*` |
| c1 | comptes, identité, configuration, statistiques | Codex | a | routeurs `users` (hors rôles), `etablissement`, `moteur*`, `parametres-planning`, `statistiques`, `journal-securite` et leurs tests |
| c2 | référentiel, préparation, enseignants, étudiants, planification, portée en 404 | Claude | a | routeurs `filieres`, `groupes`, `cours`, `composantes`, `enseignements`, `preparation`, `enseignants`, `etudiants`, `appartenances`, `calendrier`, `evenements`, `creneaux`, `affectations`, `conflits`, `generation-automatique`, `emplois-du-temps`, `examens`, `suivi`, et `services/planning/*` |
| c3 | changements, salles, présences, annonces, espace de cours, avis, surveillants | Codex ou agent de Cursor | a | routeurs `demandes-report`, `imprevus`, `disponibilites`, `salles`, `campus`, `reservations`, `presences`, `annonces`, `notifications`, `espace de cours`, `sondages`, `devoirs`, et `services/{presences,annonces,cours}/*`, `notificationHelper.js` |
| d | site : navigation par application, catalogue par rôle, garde par droit | agent de Cursor | b | `components/layouts/navigation/`, `catalogue.js`, `PrivateRoute.jsx`, `utils/droits.js` |
| e | revendication `roles`, seed, démo, `premier-admin`, parcours | Codex | c3 | `seed.js`, `demo/`, `premierAdmin.js`, `frontend/tests/parcours/` (aide de connexion) |
| EDT-10 | valider puis publier (réponse 6b) | à décider | c2 | à son plan |
| UIX-14 | écrans de chaque rôle | à décider | visa (conception), d (code) | à son plan |
| f | contraction | plus tard | une mise en production stable | migration à part |

Lots c1, c2 et c3 en parallèle après a ; d après b ; rendez-vous d'intégration à la fin de c3 (le test `routes.declarees` devient bloquant). **c2 attend la fusion de #391 (EDT-02) et de #392 (COU-04), et s'ordonne avec le code d'EDT-03 ; c3 attend #380, #390, #392 et #394** (tableau du § 9 du plan).

## Relecture du coordinateur (6 déc., #395)

Verdict « au chef ». Corrections reportées dans le plan (commit suivant) : V1 précisé (sort de l'ancien responsable sans double authentification, notifications créées par la migration, avis du chef à l'école pilote) ; V2 remplacé par la proposition du coordinateur (`admin` seulement pour `admin_systeme` ou les six rôles repris, sinon `enseignant` ou `personnel` ; descente refusée après une attribution hors migration) ; V8 ajouté (`premier-admin`) ; dépendances des lots c2 et c3 avec #380, #390, #391, #392, #394 et EDT-03 ; numéros EDT-10 et UIX-14. Lien avec `decisions.md` écrit au § 3 : le coordinateur écrit la ligne qui remplace « un seul rôle par compte » et « admin → administrateur système seul ».

## Lot a, socle serveur (6 déc., après le visa)

Migration **0108** (la réserve 0106 est portée à 0108 par décision du chef du 6 décembre), lot a remis à cette session. Fait, sur cette branche, partie de `origin/main` (`0d06663a`) :

- `migrations/0108-roles-habilitations.js` : tables `RolesComptes`, `PorteesRoles` (clé étrangère composée vers `RolesComptes`, unicité des portées), reprise, valeur `personnel` ajoutée à `Users.role`, vérifications avant validation (structure défaite à la main si elles échouent : MySQL ne l'annule pas avec la transaction), `roles_repris` au journal, avis V1. Descente refusée dès qu'un rôle a été attribué hors de la migration ou qu'un compte vaut `personnel`. Les listes de rôles y sont figées (pas d'import du code).
- `models/RoleCompte.js`, `models/PorteeRole.js`, enregistrés dans `definitions.js` et `index.js`.
- `services/habilitations/` : `codes.js`, `roles.js`, `matrice.js`, `portee.js`, `attribution.js`, `synchro.js` ; `middleware/habilitationMiddleware.js`.
- `authMiddleware.js` : rôles et portées dans la même lecture que la session. `authController.js` : `roles`, `portees`, `droits` dans `/me` et dans la réponse de connexion (dans `getAdditionalInfo`, hors des lignes que #366 modifie). `mfa.js` : obligatoire pour les six rôles du personnel, possible pour l'enseignant. `desactivation/regles.js` : dernier administrateur système. `journalSecurite.js` : quatre événements.
- Le plan : lot f numéroté 9 au § 9 ; § 3 cite les lignes de `decisions.md` ; § 5 nomme la migration 0108. Fichier du module ADM à jour.

**Choix faits dans le lot a, à relire par le coordinateur** (réversibles, dans le module) :

1. **Miroir de l'ancien chemin** (`synchro.js`, idée hors du plan) : tant que l'ancien code écrit `Users.role` (création, imports) et `ResponsablesFilieres` (responsables de filière), des crochets en tirent les rôles et les portées, sinon un compte créé après la migration n'aurait aucun rôle. Un compte dont un rôle a été attribué (`attribue_par` renseigné) n'est plus recalculé : le lot b fera passer ces écritures par `attribution.js`.
2. **Matrice complète dès le lot a** : 71 droits nommés, d'après le § 4.2 et l'annexe. `PED_ECOLE` marque les droits qui exigent la portée école. Le test du § 8.1 « la direction n'écrit que `moteur.appliquer` et `planning.valider` » est élargi à ce que le § 4.2 lui donne aussi : `parametres.modifier` et les annonces (`annonces.ecole`, `annonces.toutes`).
3. **Rôle 4 attribué avec au moins une portée** (`portee_requise`, 400) : un rôle 4 sans portée n'ouvrirait rien, l'API le refuse.
4. **`PorteesRoles.role`** a la même énumération que `RolesComptes.role` (clé étrangère composée) ; seul le rôle 4 y est écrit.
5. **Revendication `roles` du jeton** (`jetons.js`, `oidc/provider.js`) : laissée au lot e, comme la répartition le prévoit. Le lot a ne change pas le jeton.
6. Les intergiciels d'avant (`roleMiddleware.js`, `accessMiddleware.js`, `planning/droits.js`) ne changent pas : ils lisent `Users.role`, qui reste la valeur de compatibilité. Aucun droit ne change avant les lots c, sauf la double authentification des anciens responsables (V1, voulue).
7. **Contrat du jeton SSO** (`shared/contrat-jeton-sso.json`) : l'énumération `Users.role` gagne `personnel` (V2), et `sso.test.js` exige que le contrat annonce chaque valeur de l'énumération. Le contrat le déclare à `null` — aucun rôle StudyLib, comme le § 4.7 l'écrit (« `personnel` n'ouvre rien »). **À reporter dans la copie StudyLib** le même jour (`tests/Fixtures/contrat-jeton-sso.json`, dépôt voisin) : c'est la seule évolution de contrat de ce lot, et le jeton lui-même ne change pas.

**PR** : le lot a part dans une PR à part, après #395 (le plan) : elle se remet sur `main` après la fusion de #366 et de #393, comme le coordinateur l'a demandé.

**Vérifié** (base jetable `hestim_mysql_test_adm01`, port 3365, image mysql 8.4.13) :

- unitaires `tests/habilitations/` (matrice, portée, rôles) : **17/17** ;
- `accessControl.test.js` et `mfa.test.js` avec le code du lot a : **33/33** (crochets de recopie et chargement des rôles à la connexion compris) ;
- `node scripts/verifier-neutre.mjs` : propre ; ESLint sur les fichiers touchés : aucune erreur (l'avertissement `max-lines` d'`authController.js` existait avant, 582 lignes, + 11).

**Non vérifié, à faire en premier par la session suivante** :

- les trois fichiers d'intégration écrits pour le lot a (`tests/integration/habilitations/migration.test.js`, `socle.test.js`, `controle.test.js`) n'ont **pas encore tourné** ;
- la suite d'intégration complète a été arrêtée en cours (le chef a demandé une nouvelle session). Un seul fichier était tombé, `contraintesDeclarees.test.js`, sur un dépassement de 30 s dans `resetDatabase` (crochet `beforeAll`) et non sur une assertion. Le poste n'avait que 0,6 Go de mémoire libre : à rejouer seul avant de conclure.
- Le conteneur `hestim_mysql_test_adm01` est **arrêté**, pas supprimé (`docker start hestim_mysql_test_adm01`, puis `DB_PORT=3365`). La jonction `backend/node_modules` pointe vers `plan_B_projet_PACTE\backend\node_modules` (à retirer avant toute suppression du dossier).

## Avenant des douze rôles (6 déc., fin d'après-midi, session neuve)

Le chef a ajouté quatre rôles à 14 h 45 (`f7017a7c` sur `doc/etude-planificateurs`) : responsable de planification (9), intervenant (10), observateur (11), vie scolaire (12). Il a aussi demandé le circuit « proposé, validé par la direction, publié ». Le plan visé et le code local du lot a ne connaissent que huit rôles.

**Fait** :

- Quinze questions au chef, en quatre séries (outil de questions), A1 à A15. Toutes ont reçu la réponse proposée, sauf **A6** : l'intervenant garde le Studio quiz, les quiz en direct et les jeux. Les réponses sont au § 3 bis du plan.
- Onze points soumis au visa sans question (V9 à V19) :
  - codes et sigles ;
  - **0106 modifiée sur place**, puis **portée à 0108** par décision du chef du 6 décembre (0106 revient à STA-02 lot 2) ;
  - reports et imprévus au rôle 9 ; configuration lue par le rôle 9 ; ce que lit le rôle 4 ;
  - détails de l'intervenant, de l'observateur et de la vie scolaire ;
  - grille des applications ; « personnel » à huit rôles ; EDT-09 et EDT-10 au rôle 9.
- `ea515ba0` : le plan (§§ 1, 3, 3 bis, 4.1 à 4.10, 5 à 11) et l'annexe. Un script à règles explicites a réécrit 223 lignes de l'annexe, que j'ai relues : 84 pour le rôle 9, 119 pour l'intervenant, 20 pour l'observateur, 19 pour la vie scolaire. Plan seul, aucun code.
- Les réponses du plan visé que l'avenant remplace ou précise sont marquées au § 3 : 1, 2, 6a, 6b, 8, 14 (les signalements passent à la vie scolaire), 15, V6, V8.
- Fiche : deux chemins Windows corrompus par la session précédente (caractères de contrôle à la place de `\b`, `\t`, `\a`) sont réparés.

**Vérifié** :

- `node scripts/verifier-neutre.mjs` : propre.
- Aucun test lancé : rien n'est codé dans cette session.
- Le message du commit `e56d21e0` (session précédente) dit que les trois tests d'intégration d'ADM-01 passent (21/21). Je ne les ai pas rejoués. La suite complète et la mesure du § 10 restent à faire.

**Effet sur le lot a** : son code local suit le plan à huit rôles. Après le visa de l'avenant, il se reprend selon la liste du § 9 (étape 2) du plan : 0108, `codes.js`, `roles.js`, `matrice.js`, `portee.js`, `attribution.js`, `authMiddleware.js`, `mfa.js`, `provider.js`, `synchro.js` et leurs tests.

**Pour le coordinateur** :

1. relire `ea515ba0` avant le visa du chef ;
2. ~~confirmer V10~~ : tranché le 6 décembre, le numéro est **0108** ;
3. dire si les 119 lignes de l'intervenant restent dans c3 ou forment un lot c4 ;
4. prévenir EDT-09 (#381) et EDT-10 que le studio et la proposition reviennent au rôle 9 (V19) ;
5. mettre à jour le § 5 de `parcours-et-applications.md` avec le tableau du § 4.5 (rôles 9 et 12).

## Reste à faire, dans l'ordre

1. ~~Visa du chef~~ : **validé le 6 déc.** ; ~~numéro de migration~~ : **0108** ; ~~lignes de `decisions.md`~~ : écrites par le coordinateur (`6b9baee2`, `721d55b8`).
2. **Avenant des douze rôles** (`ea515ba0`) : relecture du coordinateur, puis **visa du chef** (sécurité, migration). Aucun code avant.
3. **Lot a, à reprendre après ce visa** :
   - adapter le code local à l'avenant (§ 9, étape 2) ;
   - rejouer les tests d'ADM-01 ;
   - rejouer la suite d'intégration complète, un fichier tombé à la fois ;
   - mesurer la lecture en plus de chaque requête (§ 10 du plan) ;
   - commiter, puis prévenir le coordinateur pour la relecture.
4. Après la fusion de #366 et de #393 : se remettre sur `main`, puis la PR du lot a.
5. Lot b sur `feat/adm-01b-roles-comptes`, depuis le lot a.

## Commandes pour le chef de projet

Pour que le coordinateur relise l'avenant depuis GitHub, pousser la branche. Elle porte aussi le code local du lot a, pas encore relu ; sa PR viendra plus tard, comme prévu :

```powershell
cd "..\travaux-planner\adm-01-habilitations"
git push origin feat/adm-01-habilitations
```

Sinon, le coordinateur lit `ea515ba0` dans ce dossier de travail, sans rien pousser.

## Prompt de reprise

```text
Tu reprends ADM-01, lot a (socle serveur des rôles et habilitations), du chantier ADM, sur la branche
feat/adm-01-habilitations, dans le dossier ..\travaux-planner\adm-01-habilitations.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la mission docs/plan/missions/adm-01.md
(sur origin/doc/etude-planificateurs), la conception docs/conception/administration/adm-01-roles-habilitations.md
(plan à huit rôles validé le 6 déc. ; avenant des douze rôles au § 3 bis, ea515ba0 ; § 6 migration,
§ 8 tests, § 9 lots), son annexe adm-01-routes.md et cette fiche
(docs/sessions/2026-12-06-feat-adm-01-habilitations.md, sections « Lot a » et « Avenant »).
D'abord : vérifie que l'avenant a été relu par le coordinateur et visé par le chef, et que V10
(portée à 0108, modifiée sur place) est confirmé ; sinon, ne code rien et demande-le.
Fait : le code du lot a est commité en local, à huit rôles (migration 0108, services/habilitations/*,
middleware/habilitationMiddleware.js, authMiddleware, /me, double authentification, dernier
administrateur système, miroir de l'ancien chemin) ; unitaires 17/17 ; accessControl et mfa 33/33 ;
intégration d'ADM-01 21/21 (message de e56d21e0).
Reste : 1) adapter ce code à l'avenant (liste au § 9, étape 2, du plan : treize codes, fin_le, portées
des rôles 9 et 11, reprise à huit rôles, rôles 4 et 9 pour les anciens responsables, rôles seuls,
intervenant sans enseignant, rôles échus en 401 role_echu, matrice des douze rôles, provider.js) et
ses tests ; 2) docker start hestim_mysql_test_adm01, puis avec DB_PORT=3365 rejouer
tests/integration/habilitations/ et la suite d'intégration complète, un seul job à la fois
(contraintesDeclarees était tombé sur un délai de resetDatabase) ; 3) mesurer la lecture en plus par
requête (§ 10) ; 4) commiter, mettre la fiche à jour, prévenir le coordinateur ;
5) après la fusion de #366 et #393, se remettre sur main avant la PR du lot a.
Les six choix faits dans le lot a (miroir, matrice de 71 droits, portée requise, énumération des
portées, jeton laissé au lot e, adaptateurs inchangés) sont listés dans la fiche pour le coordinateur.
Règles : 403 hors rôle, 404 hors portée ; le serveur ne croit pas le client ; fichiers sous 300 lignes
(200 pour un contrôleur) ; fiche de session à jour ; suivi.md jamais ; jamais de git push ;
aucune ligne de co-auteur dans les commits ; git add <fichiers>, jamais git add .
```
