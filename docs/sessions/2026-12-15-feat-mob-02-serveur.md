# MOB-02, serveur : emploi du temps de l'enseignant connecté

- **Branche** : `feat/mob-02-serveur`, coupée de `origin/main` (`afbc3ab2`)
- **Mission** : `docs/plan/missions/mob-02-mob-08-enseignant.md`, étape 2
- **Plan** : `docs/conception/application/mob-02-enseignant.md` (#450, validé le 12 déc.), § 8 et § 9 ;
  le fichier vit sur `doc/mob-02-enseignant` (`89095f09`), pas sur `main`
- **Nature** : M (une route, un service, leurs tests)
- **Fusion** : réservée au chef

## Objectif

Donner à l'application l'emploi du temps de l'enseignant connecté, dans la même forme que celui de
l'étudiant (`GET /api/emplois-du-temps/moi`), sans changer `/moi` qui reste réservée aux étudiants.

## Ce qui est fait

Le code vient de `feat/mob-02-code` (branche née de `7a2fece2`), dossier `backend/` seulement, porté
sur `origin/main` par le diff `7a2fece2..feat/mob-02-code -- backend/`. La branche a été relue et
réappliquée sur main : `main` n'avait touché qu'`appel.js` (VSC-03a, `justifieesParmi`), conservé.

- **`backend/services/planning/edtEnseignant.js`** (créé, 83 l.) : `edtEnseignantMobile(user, { du,
  au, aujourdhui })` rend la même forme que `/moi` (`du`, `au`, `groupes`, `seances`, `evenements`,
  `examens`), plus `peut_appeler` par séance. Le nom `seancesDeLEnseignant` reste réservé au module
  unique d'EDT-09 (question 25), comme le précise le plan § 4.1 ; la fonction est renommée
  `edtEnseignantMobile` (écart relevé par la relecture du 15 déc.).
  - état réel, sans version publiée ;
  - séances annulées visibles et marquées ;
  - co-enseignement compris (`EnseignementEnseignant`, statut autre que `refuse`) ;
  - horaires de ramadan appliqués (`appliquerRamadan`) ;
  - période : `du`/`au` en `AAAA-MM-JJ`, `au` omis = `du` + 14 jours, 62 jours au plus, 400 sinon.
- **`backend/services/presences/appel.js`** : `peutFaireAppel` exportée ; aucune règle changée.
- **`backend/services/planning/monEmploiDuTemps.js`** : exporte `JOURS_MAX`, `dateValide`,
  `ajouterJours`, `evenementsDesGroupes`, `examensDesGroupes` et `seanceApi` (la forme d'une séance) ;
  `evenementsDeLEtudiant` et `examensDeLEtudiant` deviennent `evenementsDesGroupes` et
  `examensDesGroupes`, même code.
- **`backend/routes/emploiDuTempsRoutes.js`** : `GET /api/emplois-du-temps/enseignant/moi?du=&au=`,
  déclarée avant `/enseignant/:id`, `authenticateToken`, `requireRole("enseignant")`,
  `planification(...)`. Le format commun (`utils/erreurs.js`) ajoute le code par statut au 400
  (`REQUETE_INVALIDE`) ; le 403 est rendu par `requireRole`, sans code, comme pour `/moi`.
- **`backend/tests/integration/edtEnseignant.test.js`** (créé, 134 l., 8 cas) : forme de l'étudiant,
  annulées présentes et marquées, séance d'un autre absente, co-enseignement avec `peut_appeler`,
  principal remplacé (`peut_appeler: false`), événements de la période, étudiant refusé (403),
  `/moi` toujours refusé à un enseignant (403), période invalide (400), et la route « moi » non lue
  comme un identifiant.

Aucun fichier de `mobile/`, de `frontend/`, de `shared/`, aucune migration, rien dans
`docs/plan/suivi.md` ni `docs/plan/decisions.md`.

## Vérifié

| Contrôle | Résultat |
|---|---|
| ESLint backend (les 5 fichiers) | 0 erreur |
| Unitaires backend (`npm test`) | **1219/1219**, 91 suites |
| Intégration `edtEnseignant.test.js` (nouveau) | **8/8** |
| Intégration `monEdt.test.js` (`/moi` étudiant, non-régression) | **7/7** |
| Intégration `appelClasse.test.js` (non-régression de `peutFaireAppel`) | **7/7** |
| `git diff --check` | propre |

Intégration lancée sur MySQL 8.4 local (conteneur `hestim_mysql_test2`, port 3309, base dédiée
`mob02_serveur_test`), avec `--runInBand --testTimeout=300000`.

## État laissé

- La route `GET /api/emplois-du-temps/enseignant/moi` et son service sont prêts sur
  `feat/mob-02-serveur`, avec leurs tests. La branche n'est pas encore poussée : relecture,
  `verifier-neutre`, `verifier-ton` puis revue L3 avant la PR vers `main`.
- Prochaine étape de la mission : **MOB-02, application** (`feat/mob-02-ecrans`, depuis
  `feat/mob-ab-c`), après le signal du coordinateur pour les fichiers partagés.

## Commandes pour le chef de projet

```powershell
git -C ".travaux/mob-02-serveur" push -u origin feat/mob-02-serveur
gh pr create --base main --head feat/mob-02-serveur --title "MOB-02 : emploi du temps de l'enseignant connecté (serveur)" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-02, serveur, sur feat/mob-02-serveur dans .travaux/mob-02-serveur.
Lis AGENTS.md, docs/plan/missions/mob-02-mob-08-enseignant.md et cette fiche.
La route GET /api/emplois-du-temps/enseignant/moi, edtEnseignant.js et leurs tests sont portés
depuis feat/mob-02-code (backend seulement) sur origin/main afbc3ab2 ; /moi reste réservée aux
étudiants. Vérifie la CI de la PR, puis passe à l'étape 3 (feat/mob-02-ecrans, depuis feat/mob-ab-c).
Le coordinateur tient suivi.md et donne le signal pour les fichiers partagés.
```
