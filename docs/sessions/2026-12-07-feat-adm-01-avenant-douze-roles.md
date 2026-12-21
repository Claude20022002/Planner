# Session du 2026-12-07 · ADM-01 · `feat/adm-01-avenant-douze-roles`

| | |
|---|---|
| Fait par | agent (Qoder) |
| Chantier | ADM |
| Dossier de travail | `.travaux/adm-01-avenant` |
| Dernier commit | `ad609603` (base, `origin/main`), puis ce lot et cette fiche |

## Objectif de la session

Reprendre le socle serveur d'ADM-01, codé à huit rôles, sur l'avenant des douze rôles validé le
6 déc. (§ 9, étape 2, du plan [adm-01-roles-habilitations.md](../conception/administration/adm-01-roles-habilitations.md)) :
treize codes, date de fin de l'observateur, portées des rôles 9 et 11, matrice du § 4.2, portée par
rôle, rôles échus. **Aucune route ne change** : le fichier dit le droit, il ne branche rien.

## Plan

- Migration **0112** (0109 à 0111 sont pris ou réservés) : énumérations à treize codes, `fin_le`,
  reprise A15 (huit rôles) et A1 (rôle 9 à portée filière), descente refusée après une attribution
  d'avenant. 0108 n'est pas touchée : fusionnée le 7 déc. (#395), elle s'applique déjà.
- `services/habilitations/` : `codes.js`, `roles.js` (rôles en cours, rôles seuls, intervenant sans
  enseignant), `matrice.js` (rôles 9 à 12, § 4.2 appliqué), `portee.js` (portée **par rôle**),
  `attribution.js` (date de fin), `synchro.js` (responsable → rôles 4 et 9).
- `authMiddleware.js` (rôles échus, 401 `role_echu`), `mfa.js` (huit rôles et observateur),
  `oidc/provider.js` (droit `quiz.creer`), `authController.js` (`/me`), `models/RoleCompte.js`.
- Tests : unitaires des habilitations et intégration `tests/integration/habilitations/`.

## Fait

- `migrations/0112-avenant-douze-roles.js` (nouveau) : contrainte de clé étrangère retirée puis
  reposée pour élargir les deux énumérations ; `fin_le` indexée ; reprise transactionnelle (rôles 9
  et 12 à portée école pour les comptes `admin` repris, rôle 9 à portée filière pour les
  responsables) ; contrôle « rôle à portée sans portée » ; journal `roles_avenant` ; retour arrière
  complet du schéma si la reprise échoue ; descente refusée dès qu'un rôle d'avenant a été attribué
  par un administrateur ou qu'une date de fin est posée.
- `matrice.js` : douze rôles en entrée, **74 droits** (71 du lot a + `planning.proposer`,
  `presences.telephone`, `observation.lire`), aucune suppression. Alignement strict sur le § 4.2 :
  le CRUD de l'emploi du temps quitte le rôle 4 pour le rôle 9 (`planning.ecrire`, `generer`,
  `proposer`, `publier`, `forcer`, `conflits.gerer`, `examens.gerer`, `calendrier.ecrire`,
  `changements.traiter`, `disponibilites.gerer`, `moteur/parametres.lire`) ; le rôle 4 garde
  `planning.lire`, `edt_mensuel.publier`, `edt_mensuel.etat`, `conflits.lire`,
  `statistiques.charges`. Présences (A13) : le secrétariat perd les signalements, la vie scolaire
  prend corrections (avec le rôle 4), signalements et téléphone.
- `portee.js` + `matrice.js` : **portée par rôle** (§ 4.3) — `porteesDuDroit(user, droit)` ne rend que
  les portées des rôles qui donnent le droit ; `objetDansPortee(user, couples, droit)` exige le droit
  (sinon erreur de programmation) ; `conditionPortee` accepte le droit pour filtrer une liste.
  `habilitationMiddleware.exigerPortee` passe le droit.
- `authController.js` (`/me` : rôles, portées avec leur rôle, droits), `authMiddleware.js`,
  `mfa.js`, `oidc/provider.js`, `synchro.js`, `models/RoleCompte.js` : repris pour la date de fin,
  les rôles échus et le droit `quiz.creer`.
- Tests des habilitations réécrits pour l'avenant : matrice (PLN, INT, VIE, OBS, portées du droit,
  « le rôle 4 n'écrit plus l'emploi du temps »), portée (« chaque rôle a ses propres portées »),
  rôles (cumul, rôles seuls, intervenant, date de fin), migration (13 codes, `fin_le`, refus de
  descente de 0112), socle (huit rôles, rôles 4 et 9, observateur échu → 401 `role_echu`),
  contre-épreuves d'intégration (PLN-é pour générer, rôle 4 refusé, portée par rôle sur deux routes).

## Choix faits, à relire par le coordinateur et le chef

1. **Migration 0112 en avant**, et non 0108 modifiée sur place comme le prévoyait V10 : 0108 est
   fusionnée (#395) depuis le 7 déc. et s'applique sur des bases existantes. Numéro **à confirmer**.
2. **Le rôle 4 ne lit plus les disponibilités des enseignants** : le § 4.2 donne
   `disponibilites.gerer` au rôle 9 à portée école, et le lot a n'avait pas de droit de lecture
   séparé. La lecture R113 du rôle 4 (V13) demandera un droit propre, à poser avec les routes au lot
   c2, quand les routes de disponibilités seront reprises.
3. **Portée par rôle rendue obligatoire** : sans droit, `objetDansPortee` refuse de répondre plutôt
   que de retomber sur l'union des rôles, pour qu'aucune route ne rouvre le défaut.
4. **`preparation.lire` admet l'observateur** (A9 : supports en lecture), et tout droit admettant
   l'observateur reste marqué `sansNominatif`, vérifié par le test de la matrice.
5. Trois droits ajoutés, aucun retiré : la comparaison des clés de `DROITS` entre le lot a et
   l'avenant a servi de contrôle.

## Vérifié

- `npm test` (backend) : **899/899**, 72 suites.
- Intégration sur base jetable `adm01v2_test` (MySQL 8.4, port 3309), `jest.integration.config.js` :
  habilitations **24/24** (socle 10, migration 6, contre-épreuves 8) ; non-régression
  `auth` + `accessControl` + `mfa` + `users` **65/65**.
- `npx eslint` sur les services, le middleware, les tests et la migration : aucune erreur (le seul
  avertissement, `max-lines` sur `authController.js`, existait avant).
- `node scripts/verifier-ton.mjs` : rien à signaler. `node scripts/verifier-neutre.mjs` : vert.
- Note d'environnement : la base `adm01v2_test` gardait un schéma incohérent d'une session
  précédente (85 tables pour 58 migrations), qui faisait échouer la montée (« Duplicate key name »).
  Base recréée avant les tests ; les suites passent ensuite en une seule invocation. La suite
  d'intégration **complète** (55 fichiers) n'a pas été rejouée dans cette session.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Numéro de migration : 0112 convient-il (0109 à 0111 pris ou réservés) ? | Coordinateur | En attente |
| 2 | La lecture R113 des disponibilités par le rôle 4 : droit propre à créer au lot c2 ? | Chef (V13) | En attente |
| 3 | Les 119 lignes de l'intervenant restent dans c3 ou forment un c4 ? | Coordinateur | En attente (reprise de la fiche du 6 déc.) |
| 4 | DOC-01, sceau : suppression du repli sur `JWT_SECRET`, 503 `SCEAU_INDISPONIBLE` ? | Porté au chef | En attente |
| 5 | #164 (clôture) : laissée au chef, signalée ici | Chef | En attente |

## État laissé

- Branche `feat/adm-01-avenant-douze-roles`, coupée d'`origin/main` (`ad609603`), un commit : le
  socle du lot a adapté à l'avenant, ses tests et cette fiche. Rien sur `main` ; `suivi.md` et
  `decisions.md` intacts.
- Pour `suivi.md`, à reporter par le coordinateur : ADM-01 → avenant des douze rôles **codé et
  testé** (lot a), en attente de relecture et du visa ; migration 0112.

## Reste à faire, dans l'ordre

1. Ouvrir la PR (fusion au chef), puis relire le commit avec la grille du § 8.
2. Mesure du § 10 (lecture en plus par requête), non faite ici.
3. Lot b (comptes et rôles : API, panneau, journal), depuis ce lot.
4. Lots c1 à c3 : brancher les routes sur `exigerDroit` / `exigerPortee`, avec les cas de l'annexe.
5. Lot f (contraction) plus tard, migration à part.

## Commandes pour le chef de projet

```powershell
git -C ".travaux/adm-01-avenant" push -u origin feat/adm-01-avenant-douze-roles
gh pr create --base main --head feat/adm-01-avenant-douze-roles --title "ADM-01 : avenant des douze rôles (socle serveur, migration 0112)" --fill
```

## Prompt de reprise

```text
Tu reprends ADM-01, avenant des douze rôles (socle serveur), sur la branche
feat/adm-01-avenant-douze-roles, dans le dossier .travaux/adm-01-avenant.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception
docs/conception/administration/adm-01-roles-habilitations.md (§ 4.2, § 4.3, § 8, § 9) et cette
fiche (docs/sessions/2026-12-07-feat-adm-01-avenant-douze-roles.md).
Fait : migration 0112 (13 codes, fin_le, reprise A15 et A1, descente refusée), codes.js, roles.js,
matrice.js (74 droits), portee.js (portée par rôle), attribution.js, authMiddleware.js, mfa.js,
provider.js, synchro.js, /me et leurs tests ; unitaires 899/899 ; intégration habilitations 24/24 ;
auth+accessControl+mfa+users 65/65 ; ESLint, ton et neutre verts.
Reste : PR à ouvrir (fusion au chef), mesure du § 10, puis lot b ; les routes ne sont pas encore
branchées (lots c).
Questions en attente : numéro 0112 ; lecture R113 des disponibilités par le rôle 4 ; les 119 lignes
de l'intervenant en c3 ou c4 ; DOC-01 (sceau) ; clôture de #164.
Règles : 403 hors rôle, 404 hors portée ; portée du seul rôle qui donne le droit ; fichiers sous 300
lignes ; fiche de session à jour ; suivi.md et decisions.md jamais modifiés ; seul le chef fusionne.

## Correctif du 7 décembre (revue de substitution de la PR #435)

La revue L3 est indisponible sur le poste ; une revue de substitution a rendu 3 constats importants et
2 mineurs, tous traités avant fusion :

1. `porteesDuDroit` comparait l'entrée de matrice (`resp_planification:ecole`) aux codes de rôle :
   aucune portée n'était rendue pour les droits réservés à la portée école. Corrigé par
   `roleDeLEntree`, avec deux cas de test (`resp_planification:ecole`, `observateur:ecole`). C'est le
   défaut qui aurait contamine les neuf lots c.
2. `disponibilites.gerer` retirait au rôle 4 la lecture des disponibilités (V13, annexe R113) :
   `disponibilites.lire` ajouté (`lire(PED, PLN_ECOLE)`), test dédié.
3. Le test « toute lecture de l'observateur est sansNominatif » comparait la fonction à elle-même :
   supprimé avec la fonction, qui n'avait aucun appelant ; l'absence de nominatif reste prouvée route
   par route au lot c (§ 8.2).
4. `roles_avenant`, écrit par la 0112, manquait dans `EVENEMENTS` du journal de sécurité : déclaré.
5. La 0112 rejouait ses ordres de structure sans garde ; `existeColonne`/`existeIndex` la rendent
   rejouable après coupure, et la descente tolère une colonne déjà absente.

Vérifié : unitaires habilitations 30/30 ; intégration habilitations 24/24 (base `adm01a_fix_test`,
montée et descente de la 0112 comprises) ; ESLint 0 erreur.

## Correctif du 8 décembre (relecture du coordinateur, point 1 de #435)

Le coordinateur demande de rendre le droit **obligatoire** dans `conditionPortee`, comme il l'est déjà
dans `objetDansPortee` : sans droit, la fonction retombait sur `porteesToutes(user)`, c'est-à-dire
l'union des portées de tous les rôles du compte — le rôle 4 prêtait sa portée au rôle 9.

- `services/habilitations/portee.js` : `conditionPortee` lève une erreur explicite quand `droit`
  manque, et lit `porteesDuDroit(user, droit)` sans repli ; l'import `porteesToutes` devient inutile
  et disparaît ; le commentaire d'en-tête dit la règle.
- `tests/habilitations/portee.test.js` : nouveau cas « le droit est obligatoire » (appel sans option
  et avec objet vide rejetés ; portée école → `null`, sans requête sur les filières).

Aucun appelant ne perd : sur cette branche `conditionPortee` n'est encore branchée par aucune route,
et les lots c l'appellent tous avec `{ droit }` (c2a, c2c, c3b vérifiés à distance).

Vérifié : unitaires habilitations **31/31** ; ESLint 0 erreur ; `verifier-ton.mjs` et
`verifier-neutre.mjs` verts. Tests d'intégration non rejoués : Docker est arrêté sur le poste, donc
pas de MySQL jetable dans cette session.
```
