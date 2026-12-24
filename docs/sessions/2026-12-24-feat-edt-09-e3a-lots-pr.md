## EDT-09 E3a : appliquer un lot du studio et lire ses indicateurs (serveur)

Plan de travail : [`docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md`](docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md), visé par le chef le 23 déc. 2026 (§ 4, E3a ; contrat des routes au § 4 bis, fixé par le coordinateur, avec ses précisions de 23 h 58 et de 0 h 13).

**À fusionner après #599 (D1) puis #608 (E2)** : la branche part d'E2. Tant qu'elles ne sont pas fusionnées, le diff de cette PR les contient aussi. Le diff propre à E3a se lit depuis `feat/edt-09-e2-lecture`.

Deux routes, sans migration :

- **`POST /api/studio-planification/lots`** (`planning.ecrire`). Elle contrôle le droit et la portée de chaque séance, puis sa version (`maj`) et ses quatre valeurs d'origine, lues sous verrou (`SELECT … FOR UPDATE`). Elle évalue l'**état final** de toutes les séances avec l'évaluateur partagé (`shared/planning/verdict/`), puis écrit dans **une transaction** par `enregistrerSeance`, sans notification ni publication. Chaque séance reçoit une ligne `HistoriqueAffectation` (`modification`, `force` s'il le faut, commentaire `studio:lot-<identifiant>`). Le forçage est réservé au planificateur de l'école (`planning.forcer`) et demande une justification de 3 à 500 caractères. La réponse dit ce qui touche l'enseignant (mois publiés).
- **`GET /api/studio-planification/indicateurs`** (`planning.lire`) : heures prévues de la période au prorata des jours couverts, et plafonds de charge. En vue salle, `heures_prevues` vaut `null`. Une période de plus de **400 jours** est refusée en 400 `PERIODE_TROP_LONGUE` (relecture de sécurité).

Réponses du § 4 bis : 200 ; 400 `lot_invalide` ; 403 `DROIT_REQUIS` ; 404 `hors_portee` (une seule séance hors portée refuse tout le lot) ; 409 `version_changee` (séances changées, et par qui, ou `null`) ; 413 `lot_trop_grand` (plus de 200 cartes ou 256 Kio) ; 422 `lot_refuse` (première carte en cause, codes d'EDT-03) et `type_pas_encore_pris_en_charge`. Un refus n'écrit rien.

### Fichiers

- Créés : `services/planning/studio/lots.js` (246 lignes), `services/planning/studio/indicateurs.js` (105).
- Modifiés : `services/planning/seances.js` (228 ; transaction extérieure, ses appelants ne changent pas), `controllers/studioPlanificationController.js` (82), `routes/studioPlanificationRoutes.js` (23).
- Tests : `tests/studio-planification/lots.test.js`, `lotsIndicateurs.test.js`, `tests/integration/studioLots.test.js` (9 cas), banc `tests/banc/mesurer-requetes.mjs` et son jeu `tests/banc/jeuLots.mjs`.

### Vérifié

Nuit du 24 déc. 2026, poste de développement, base jetable locale (MySQL 8.4, port 3313), base `planner_e3_parcours_test` pour les parcours :

- `npm --prefix backend run test:integration -- --runInBand tests/integration/studioLots.test.js` : **9 sur 9**, dont les deux bornes de `/indicateurs` (399 jours après le début : 200 ; 400 : 400 `PERIODE_TROP_LONGUE`) ;
- `tests/studio-planification/lotsIndicateurs.test.js` : 8 sur 8 ; le cas des 400 jours échoue sans le correctif ;
- banc `node tests/banc/mesurer-requetes.mjs --verifier` : trois passages de suite sur la même base. L'ancien banc échouait au deuxième passage (code de filière en double) ;
- parcours du site d'E3b **contre ce serveur** (`frontend/tests/parcours/studio-e3-reel.spec.cjs`, sur la PR d'E3b) : 8 sur 8. Ils couvrent un glisser puis Appliquer, la séance gardée après rechargement, un forçage, un 409 réel et le thème sombre.

La suite complète du serveur n'a pas été relancée cette nuit : seuls les fichiers ci-dessus ont tourné.

### Mesures (§ 1, point 9)

| Mesure | Chiffre | Budget |
|---|---|---|
| Requêtes SQL de `POST /lots`, 50 cartes | **203** | **245** (mesure + 20 %) |
| Durée de `POST /lots`, 50 cartes, base jetable locale | 1,6 à 4,5 s (poste chargé par d'autres essais) | — |
| Requêtes SQL de `GET /indicateurs` | **5** | 5 |
| Durée de `GET /indicateurs` | 73 ms | — |

Environ 4 requêtes par carte : `enregistrerSeance` puis `resoudreConflitsObsoletes`, séance par séance. C'est l'écrivain partagé, qui ne change pas (décision A). Un lot de 200 cartes ferait environ 800 requêtes : c'est à mesurer en E6 si la durée gêne.

### Limites connues

- `indicateurs.js:22` ne passe pas par `droitSansPortee` : le point attend la décision du chef sur l'intervenant.
- `updatedAt` est à la seconde. Un autre champ changé dans la même seconde n'est pas vu par le contrôle de version, mais la revalidation de l'état final rattrape tout ce qui compte pour le verdict (précision du coordinateur, 23 déc., 23 h 58).

### Retour arrière

La PR est additive : deux routes, une option de `seances.js` que les autres appelants n'utilisent pas. `git revert` suffit, et le studio redevient lecture seule, comme après E2.
