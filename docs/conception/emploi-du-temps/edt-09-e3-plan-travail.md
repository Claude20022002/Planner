# EDT-09 · Étape 3 (glisser, lot, « Appliquer ») · Plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · mission d'équipe « studio de planification » |
| Plans qu'il exécute | [EDT-09](edt-09-studio-planification.md) (§ 4 « Droits et portée », « Services et routes », « Format de la carte », « Appliquer, annuler, publier » ; § 8 ; § 9 étape 3), [avenant nOS](edt-09-avenant-nos.md) (§ 4.4, indicateurs ; § 9, route `GET /indicateurs`) ; visés par le chef le 21 déc. 2026 |
| Branche | `doc/edt-09-e3-plan-travail`, depuis `origin/main` (`fa50a4e4`) ; dossier `travaux-planner\edt-09-e3-plan` |
| Rédigé par | le coordinateur, le 23 déc. 2026 vers 23 h 30, à la demande du chef (« commençons à coder le studio ») |
| État | **visé par le chef le 23 déc. 2026 à 23 h 30**, avec les 14 propositions du § 7. #599 et #608 ne sont pas fusionnées : E3a part de `feat/edt-09-e2-lecture` (repli de la question 1) |

Ce document ne change pas les plans visés. Il dit dans quel ordre E3 se code, quels fichiers elle touche et à qui ils appartiennent, et ce qu'il reste à trancher. Si ce document et les plans visés se contredisent, les plans visés l'emportent, puis `regles-interface.md`, puis `DESIGN.md`.

## 1. Ce que livre E3, et quand elle est finie

**E3 d'après le plan (§ 9)** : « `interaction` en import dynamique, lot, annuler et refaire, `lots.js`, sans publication ; rangée d'indicateurs recalculée à chaque pas et barre de suivi (compte, annuler, tout vider, appliquer) ». On saisit une séance, on la pose ailleurs, et le changement entre dans un **lot** local. Rien n'est écrit avant « Appliquer », et « Appliquer » ne publie rien et ne prévient personne.

**Finie quand** (chaque point a son test, § 8) :

1. une séance se glisse à la souris sur la grille de la semaine d'E2. Pendant le geste, chaque case garde son verdict (icône et mot). Au dépôt :
   - sur une case **possible** ou **possible, mais** : une carte `deplacer` entre dans le lot ;
   - sur une case **impossible** : la séance revient à sa place et la raison s'annonce en `role="status"` ;
   - si le seul bloquant est **forçable** et que le compte a `planning.forcer` : « Poser quand même » ;
2. le verdict se calcule sur **le jeu de la semaine plus le lot** : une séance déjà déplacée dans le lot libère sa case d'origine et occupe la nouvelle ;
3. Annuler et Refaire (boutons du bandeau, Ctrl+Z et Ctrl+Maj+Z) reprennent le lot pas à pas ; « Tout vider » vide le lot ; le lot tient dans l'onglet si la page se recharge ;
4. la **barre de suivi** montre le nombre de changements et les commandes Annuler, Tout vider et « Appliquer *n* changements » ; le volet **Lot** liste chaque carte (avant, après, verdict) et permet d'en retirer une ;
5. la **rangée des quatre indicateurs** (avenant, § 4.4) se recalcule à chaque pas et s'annonce par la barre d'état (résumé court des indicateurs ; coordinateur, 24 déc., 1 h 34, revue d'accessibilité A2) ;
6. « Appliquer » envoie le lot à `POST /api/studio-planification/lots` :
   - le serveur revalide tout dans **une transaction**, écrit **sans `notifierChangementSeance`** et journalise le lot ;
   - en cas de succès : « 4 séances déplacées », plus ce qui touche l'enseignant (question 29 du plan) ;
   - en cas de refus : la raison et la séance en cause s'affichent, et **le lot est gardé** ;
   - en cas de conflit d'édition (409) : la liste des séances changées depuis l'ouverture s'affiche ;
7. un compte sans `planning.ecrire` reçoit 403 ; **une seule séance hors portée refuse tout le lot** (404) ; la direction et l'observateur ne voient ni le glisser ni « Appliquer » ;
8. axe-core sans violation à 1 280 px et 390 px. Réduction des animations : aucune transition. Textes en trois langues, page juste en `dir="rtl"` ;
9. les mesures sont écrites dans la PR :
   - poids ajouté au premier chargement (le code du glisser est en import dynamique, EP-19) ;
   - verdict pendant le geste (400 ms au 95ᵉ centile, profil lent) ;
   - temps d'application d'un lot de 50 cartes ;
   - nombre de requêtes SQL d'`Appliquer` et d'`/indicateurs`.

## 2. Préalables

| Préalable | État le 23 déc. au soir | Ce qu'E3 en attend |
|---|---|---|
| **E9** (lectures de l'enseignant) | **fusionnée** (#626, #640, #638). Son écran (#634) est prêt | la règle du plan : aucun « Appliquer » avant E9 |
| **D1** (toutes les règles dans le verdict partagé) | **#599, prête, verte**, pas fusionnée | la revalidation du serveur et le verdict du navigateur viennent du même évaluateur |
| **E2** (écrans en lecture) | **#608, prête, verte**, pas fusionnée (au-dessus de D1) | la grille (`VueSemaine`, `CaseGrille`), le jeu de la semaine, `useVerdictsGrille`, la barre d'état et les textes |
| ADM-01 | `planning.lire`, `planning.ecrire` (planificateur) et `planning.forcer` (planificateur de l'école) existent (`matrice.js:105-108`) | les droits d'`Appliquer` et du forçage |

## 3. Périmètre

**Dans E3** :

- côté serveur : `lots.js`, la route `POST /lots`, la route `GET /indicateurs`, la transaction des écritures de séance (`seances.js`), le journal ;
- côté écran : le glisser, le lot local, Annuler et Refaire, la barre de suivi, le volet Lot, la rangée des indicateurs et « Appliquer ».

**Hors E3** :

| Ce qui n'est pas dans E3 | Étape qui le porte |
|---|---|
| Clavier pour déplacer, « Déplacer vers… », toucher puis toucher, palette | E4 |
| « Échanger avec… » | E4 (M6) |
| Tableau du jour par ressource | N-a |
| Réarrangement local, groupes et marque `revue` | E7 |
| « À placer », verrou, cartes `placer` et `retirer` | E5 |
| Lot inverse (« Annuler ce lot »), historique, écart au publié, publication | E6 |
| Changer la salle ou l'enseignant depuis l'écran | E4 et N-b (le serveur l'accepte dès E3, question 4) |

**Point ouvert pour E4** (relevé par le parcours de l'équipe 4, 24 déc.) : en mode clic, une fois une séance choisie, un clic sur une case qui contient déjà une séance choisit cette autre séance au lieu d'y déposer la première, parce que la carte arrête l'événement. C'est le geste de choix d'E2, et il reste tel quel en E3 ; au glisser, le dépôt se fait bien sur toute la case. E4 (« Déplacer vers… », clavier) dira si un compte qui écrit, une séance déjà choisie, dépose plutôt sur la case de la carte cliquée.

## 4. Les pas, dans l'ordre

Deux PR de taille M, la seconde au-dessus de la première (question 12).

**E3a, serveur** :

1. **Contrat** : la carte du plan (§ 4), réduite à `objet = seance` et aux types `deplacer`, `changer_salle` et `changer_enseignant`. Chaque carte porte la version de sa séance (question 3). Les autres types reçoivent 422 `type_pas_encore_pris_en_charge`.
2. **`lots.js`** :
   - contrôle des droits sur chaque séance (`planning.ecrire`, plus `planning.forcer` pour une carte forcée) et de la portée ;
   - contrôle de la version de chaque séance (409 en bloc) ;
   - application de toutes les cartes au jeu, puis revalidation de **l'état final** par l'évaluateur partagé (question 5) ;
   - écriture par `seances.js` dans la transaction, sans notification ;
   - une ligne `HistoriqueAffectation` par séance (`modification`, `force` s'il le faut, commentaire `studio:lot-<identifiant>`) ;
   - une réponse qui dit ce qui touche l'enseignant (question 14).
3. **`seances.js`** accepte une transaction extérieure et une option « sans notification ». Ses appelants actuels ne changent pas (décision A).
4. **Routes** :
   - `POST /lots` : `exigerDroit('planning.ecrire')`, limiteur de débit, taille plafonnée (question 7) ;
   - `GET /indicateurs?debut=&fin=&portee=` : `planning.lire`, volume prévu de la période et plafonds de charge (avenant, § 9).
5. **Tests** : unitaires de `lots.js` ; intégration sur MySQL. Les cas d'intégration :
   - lot accepté ;
   - refus en bloc et retour arrière de la transaction ;
   - 409 ;
   - séance hors portée ;
   - forçage avec et sans le droit ;
   - aucune notification ;
   - le journal ;
   - deux écoles (isolation).

   Plus le banc des requêtes SQL.

**E3b, écrans** :

1. **`lotStudio.js`** (module pur) : ajouter une carte, en fusionner deux sur la même séance, annuler, refaire, vider, appliquer le lot au jeu de la semaine. Il est sérialisable pour `sessionStorage` (question 8).
2. **Glisser** : Pointer Events sur les cases d'E2, sans dépendance (question 2), en import dynamique. Le verdict pendant le geste réutilise `useVerdictsGrille`, alimenté par le jeu plus le lot.
3. **Bandeau, barre de suivi, volet Lot**, chacun dans son composant de 200 lignes au plus.
4. **Rangée des indicateurs** : un calcul pur sur le jeu plus le lot, avec les chiffres de `/indicateurs`, et une annonce en `role="status"`.
5. **« Appliquer »** : envoi, messages de succès, de refus et de 409 ; le lot se vide seulement en cas de succès.
6. **Parcours Playwright et mesures** : profil lent (processeur divisé par six, « Slow 3G »), axe-core, `dir="rtl"`, réduction des animations.


## 4 bis. Contrat des deux routes (fixé par le coordinateur le 23 déc. à 23 h 36)

Le coordinateur l'a ajouté après le visa, pour qu'E3a (serveur, Codex) et E3b (écrans, agent de Cursor) se codent en parallèle sur la même forme. Les noms des champs sont ceux de la séance dans le jeu de la semaine d'E2 (`backend/services/planning/studio/semaine.js`). Un écart découvert au code est une question au coordinateur, et non un changement de part et d'autre.

**`POST /api/studio-planification/lots`** (`planning.ecrire`)

```json
{
  "cartes": [
    {
      "id": "c-1",
      "objet": "seance",
      "type": "deplacer",
      "origine": "main",
      "forcer": false,
      "seance": {
        "id": 12,
        "avant": { "date_seance": "2027-01-11", "id_creneau": 3, "id_salle": 4, "id_user_enseignant": 15, "maj": "2026-12-20T10:00:00.000Z" }
      },
      "apres": { "date_seance": "2027-01-12", "id_creneau": 5 }
    }
  ]
}
```

- `apres` ne porte que les champs qui changent, parmi `date_seance`, `id_creneau`, `id_salle` et `id_user_enseignant`.
- `seance.avant.maj` est la version de la séance : son `maj` dans le jeu de la semaine.
- `id` est l'identifiant de la carte dans le navigateur ; le serveur le renvoie dans ses refus.

| Réponse | Corps |
|---|---|
| 200 | `{ "lot": "<uuid>", "seances": [ { "id": 12, "avant": {…}, "apres": {…}, "maj": "<nouvelle version>" } ], "enseignant": { "modifiees_mois_publie": 3, "vers_mois_publie": 1 } }` |
| 409 | `{ "code": "version_changee", "seances": [ { "id": 12, "modifiee_le": "…", "modifiee_par": "<nom affichable>" } ] }` |
| 422, refus | `{ "code": "lot_refuse", "carte": "c-1", "seance": 12, "violations": [ { "code": "conflit_salle", "ressource": "…", "solution": "…", "forcable": false } ] }` : la première carte en cause, codes du catalogue d'EDT-03 |
| 422, type | `{ "code": "type_pas_encore_pris_en_charge", "carte": "c-1" }` |
| 400 | `{ "code": "lot_invalide", "champ": "…" }` : corps mal formé, lot vide, carte en double sur une même séance |
| 403, 404, 413 | `{ "code": "droit_manquant" }`, `{ "code": "hors_portee" }`, `{ "code": "lot_trop_grand" }` |

Un refus n'écrit rien : le lot est refusé en bloc.

**`GET /api/studio-planification/indicateurs?debut=AAAA-MM-JJ&fin=AAAA-MM-JJ&portee=<vue>:<id>`** (`planning.lire`)

```json
{
  "periode": { "debut": "2027-01-11", "fin": "2027-01-17" },
  "volume_prevu": 420,
  "plafonds": [ { "id_user_enseignant": 15, "heures_semaine": 20, "heures_jour": 6 } ]
}
```

- `volume_prevu` est le nombre de séances prévues sur la période, d'après `suiviModules`.
- Le navigateur calcule les quatre chiffres à partir du jeu, du lot et de cette réponse.


**Précisions du coordinateur (23 déc., 23 h 58, après R-E3a-1 et R-E3b-1)** :

- **Version d'une séance.** `updatedAt` est à la seconde. Dans la transaction, le serveur lit chaque séance du lot sous verrou (`SELECT … FOR UPDATE`) et compare `maj` **et** les quatre valeurs de `seance.avant` (`date_seance`, `id_creneau`, `id_salle`, `id_user_enseignant`). La limite est acceptée : un autre champ changé dans la même seconde n'est pas vu. La revalidation de l'état final le rattrape pour tout ce qui compte dans le verdict. Il n'y a pas de colonne de révision, qui demanderait une migration.
- **`modifiee_par` peut valoir `null`** quand aucune entrée de `HistoriqueAffectation` n'attribue la modification (suivi automatique, réorganisation des enseignements). L'écran dit alors « modifiée par un autre traitement ».
- **Plafond du corps.** `backend/app.js` ne change pas, et son lecteur global de 10 Mo reste (le lot 5 de QUA-19 le reprendra). La route refuse en 413 `lot_trop_grand` un `Content-Length` au-delà de 256 Kio, et un lot de plus de 200 cartes.
- **Justification du forçage** (§ 8 du plan d'EDT-09) : une carte `"forcer": true` porte `"justification"`, un texte de 3 à 500 caractères après suppression des espaces aux bouts. Sans elle, la réponse est 400 `lot_invalide` avec `champ: "justification"`. Elle est gardée dans `nouveaux_donnees.justification` de l'historique. À l'écran, « Poser quand même » demande ce texte avant d'ajouter la carte au lot.
- **Unité de « Séances placées » : les heures** (chef, 24 déc., 0 h 06) : « 408 h placées sur 420 h prévues ». Dans `GET /indicateurs`, `volume_prevu` devient `heures_prevues` (heures prévues de la période et de la portée, lues dans `suiviModules`) ; les heures placées sont la durée des séances sans bloquant, calculée par le navigateur. Le libellé devient « Heures placées ».
- **Réponses aux questions d'E3b (R-E3b-1) : toutes acceptées.** La carte se bâtit sur la séance du jeu d'origine ; un retour à la place d'origine retire la carte ; la clé `sessionStorage` contient la semaine et l'école ; l'historique Annuler et Refaire ne survit pas au rechargement ; une carte marquée reste dans le lot.


**Précisions du coordinateur, suite (24 déc., 0 h 13, après les questions de Codex de 0 h 05 et 0 h 08)** :

- **403** : la route garde `exigerDroit('planning.ecrire')` tel quel, sans toucher au middleware. Le corps est celui de tout le serveur : `{ "message": "Accès refusé", "error": "…", "code": "DROIT_REQUIS" }`. Le 404 d'une séance hors portée vient de `lots.js` : `{ "message": "Ressource introuvable", "error": "…", "code": "hors_portee" }`. L'écran se fie au statut et au `code`.
- **Forçabilité** : il n'y a pas de liste propre au studio. Une violation est forçable si l'évaluateur partagé ne la marque pas `forceable: false`, comme pour les écrans actuels (décision A : rien ne change hors du studio). **Une seule exception, dans `lots.js`** : une référence introuvable (séance, créneau, salle ou enseignant absent de l'école) n'est jamais forçable. Dans l'exemple du 422, `forcable` illustre seulement la forme.
- **Notification** : pas de paramètre « sans notification ». `enregistrerSeance` ne notifie pas ; le studio l'appelle seul, dans la transaction extérieure, et le test d'intégration prouve qu'aucune notification n'est envoyée et qu'aucune publication n'a lieu.
- **Heures prévues** : `Enseignement.heures_prevues` est lu en bloc pour les périodes qui chevauchent la plage, au prorata des jours calendaires couverts, bornes comprises (proposition de Codex, retenue). En vue enseignant, on retient ses services de titulaire et de co-enseignement non refusés, dans la portée du compte, chaque enseignement compté une fois. **En vue salle, l'indicateur n'a pas d'objet** : `heures_prevues` vaut `null`, et l'écran montre « Sans objet pour une salle » au lieu du chiffre.

## 5. Les fichiers et leurs propriétaires pendant E3

| Fichier | Créé ou modifié | Propriétaire |
|---|---|---|
| `backend/services/planning/studio/lots.js`, `backend/services/planning/studio/indicateurs.js` | créés | Codex |
| `backend/services/planning/seances.js` | modifié (transaction extérieure, sans notification) | Codex |
| `backend/controllers/studioPlanificationController.js`, `backend/routes/studioPlanificationRoutes.js` | modifiés (créés par E2) | Codex |
| `backend/tests/studio-planification/lots*.test.js`, `backend/tests/integration/studioLots.test.js`, banc SQL | créés | Codex |
| `frontend/src/components/studio-planification/lotStudio.js`, `glisser.js`, `useGlisser.js`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `indicateurs.js` et leurs tests | créés | agent de Cursor (chef, 23 déc., 23 h 35) |
| `GrilleSemaine.jsx`, `VueSemaine.jsx`, `CaseGrille.jsx`, `CarteSeance.jsx`, `BandeauStudio.jsx`, `BarreEtat.jsx`, `useVerdictsGrille.js`, `StudioPlanification.jsx` (tous créés par E2) | modifiés | agent de Cursor (chef, 23 déc., 23 h 35) |
| `frontend/src/i18n/studioPlanification.{fr,en,ar}.js`, `frontend/src/services/api.js` | modifiés | agent de Cursor (`api.js` : deux appels seulement) |
| `frontend/tests/parcours/studio-e3.spec.cjs`, `donneesStudio.mjs` | créé, modifié | agent de Cursor (chef, 23 déc., 23 h 35) |
| `docs/plan/modules/EDT-emploi-du-temps.md`, `suivi.md` | modifiés | coordinateur |

Personne d'autre ne touche à ces fichiers pendant E3. Les fichiers de `shared/planning/verdict/` ne changent pas. Si E3 révèle un manque dans l'évaluateur, c'est une question au coordinateur avant tout code.

## 6. Les guides du web moderne

Règle de la fiche d'équipe (§ 8) pour tout ce qui touche `frontend/`. Le rapport de fin d'étape contient la ligne « Guides du web moderne : guides lus ; appliqués ; écarts et leur raison ».

## 7. Questions (chacune avec sa proposition)

1. **Base de la branche.** E3 dépend de D1 (#599) et d'E2 (#608), toutes deux vertes. **Proposition** : le chef fusionne #599 puis #608 ; E3a part de `main`. Sinon, E3a part de `feat/edt-09-e2-lecture`, et sa PR attend.
2. **Technique du glisser.** Le plan prévoyait `@fullcalendar/interaction`, mais E2 a sa propre grille, sans FullCalendar, et l'avenant prévoit une grille propre pour le tableau du jour (N-a). **Proposition** : Pointer Events natifs, sans dépendance nouvelle. Pas l'API de glisser-déposer de HTML5, qui ne gère pas le toucher. Le module ne connaît qu'une « case » : N-a le reprendra.
3. **Conflit d'édition.** **Proposition** : une version par séance (sa date de mise à jour, portée par `seance.avant` dans la carte), plutôt que la version de la semaine entière. Ainsi, un changement ailleurs dans la semaine ne refuse pas le lot. Le 409 nomme les séances changées et qui les a changées.
4. **Types de carte.** **Proposition** : le serveur accepte `deplacer`, `changer_salle` et `changer_enseignant` (une carte porte tous les changements d'une séance) ; l'écran n'offre que le déplacement ; `annuler`, `placer` et `retirer` reçoivent 422 jusqu'à E5 et E6.
5. **Revalidation.** **Proposition** : le serveur applique toutes les cartes puis valide **l'état final**. Sinon, deux séances qui échangent leurs places se refusent l'une l'autre. Le refus nomme la première séance en cause et sa raison (catalogue d'EDT-03).
6. **Forçage dès E3.** **Proposition** : oui. Une carte `forcer: true` n'est acceptée qu'avec `planning.forcer` et pour une violation forçable ; elle est journalisée avec `force`. « Poser quand même » apparaît à l'écran.
7. **Taille d'un lot.** **Proposition** : 200 cartes au plus, corps de 256 Ko au plus (sous le plafond de 8 Mo du lot 5 de QUA-19) ; au-delà, 413, et le lot est gardé.
8. **Conservation du lot.** **Proposition** : `sessionStorage`, clé par école, compte et vue ; le lot est perdu quand on ferme l'onglet ; pas de fenêtre « quitter la page ? » (RI-07). Il est relu à l'ouverture, revalidé, et une carte dont la séance a changé est marquée.
9. **Message après « Appliquer ».** Le plan écrit « 4 séances déplacées. Annuler ce lot. », mais le lot inverse vient avec E6. **Proposition** : en E3, « 4 séances déplacées » seul ; le lien arrive avec E6.
10. **Indicateurs.** **Proposition** :
    - `GET /indicateurs` dès E3, en 5 requêtes SQL au plus (vérifiées au banc) ;
    - le navigateur recalcule les quatre chiffres ;
    - « Changements non publiés » compte en E3 les cartes du lot seulement ; l'écart au publié s'y ajoute en E6.
11. **Répartition.** **Proposition** :
    - Codex fait E3a (voie serveur de la fiche d'équipe) ; le coordinateur commite pour lui et fait la recette MySQL ;
    - la session Claude « studio » fait E3b ;
    - l'agent de Cursor fait la relecture croisée de chaque PR ;
    - le contrat de la route est fixé par ce plan avant le code, et E3b se code contre un client simulé tant qu'E3a n'est pas fusionnée.
12. **Une PR ou deux.** **Proposition** : deux PR, E3a (serveur) puis E3b (écrans), chacune de taille M au plus.
13. **Journal.** **Proposition** :
    - pas de migration en E3 : `HistoriqueAffectation` (`modification`, `force`, commentaire `studio:lot-<identifiant>`) suffit pour E3 ;
    - E6 dira s'il faut une table des lots pour l'historique et le lot inverse ;
    - le numéro de migration éventuel se réserve auprès du coordinateur.
14. **Ce qui touche l'enseignant.** **Proposition** : la réponse compte, par la règle de `seancesDeLEnseignant.js` (E9) :
    - les séances d'un mois publié modifiées et pas encore publiées ;
    - les séances qui passent d'un mois non publié à un mois publié.

    L'écran le dit en une ligne (question 29 du plan).

## 8. Tests et mesures

| Point du § 1 | Test |
|---|---|
| 1, 2 | unitaires de `glisser.js` et de `lotStudio.js` (jeu plus lot, case libérée, case occupée) ; parcours : glisser sur une case possible, sur une case impossible (retour et annonce), forçage |
| 3, 4 | unitaires du lot : annuler, refaire, vider, fusionner, relire depuis `sessionStorage` ; parcours de la barre de suivi |
| 5 | unitaires d'`indicateurs.js` ; parcours : un chiffre change après un dépôt et s'annonce |
| 6 | intégration MySQL : lot accepté, refus en bloc avec retour arrière, 409, journal, aucune notification (espion sur `notifierChangementSeance`), réponse sur l'enseignant |
| 7 | intégration : 403, 404 hors portée, deux écoles ; parcours en tant que direction (aucune commande d'écriture) |
| 8 | axe-core à 1 280 px et 390 px, `dir="rtl"`, réduction des animations |
| 9 | banc SQL (`Appliquer` et `/indicateurs`), banc d'un lot de 50 cartes, mesures du navigateur au profil lent |

Chaque correctif fait pendant la relecture reçoit son test de régression, et on montre qu'il mord sur le code d'avant.

## 9. Rapport de fin d'étape

Pour chaque PR :

- la grille de relecture d'écran (`regles-interface.md`, § 9) ;
- les mesures du § 1, point 9 ;
- la ligne des guides du web moderne ;
- la fiche de session et son prompt de reprise.

## 10. Risques

| Risque | Parade |
|---|---|
| Le verdict de l'état final (question 5) diverge entre le navigateur et le serveur | un seul évaluateur (`shared/planning/verdict/`) ; test de parité sur les jeux du banc |
| Une écriture dans la transaction déclenche une notification par un chemin indirect | option explicite dans `seances.js` et espion dans les tests d'intégration |
| Glisser lourd sur un téléphone d'entrée de gamme | import dynamique, pas d'animation, verdict par tâches de 50 ms (seuil d'E1) ; mesure au profil lent |
| Conflit avec #634 (écran d'E9) ou avec N-a dans les fichiers de la grille | E3b part après la fusion de #608 et de #634 ; N-a ne commence qu'après E4 |
| Retour arrière | les deux PR sont additives ; sans « Appliquer », le studio reste en lecture comme après E2 |
