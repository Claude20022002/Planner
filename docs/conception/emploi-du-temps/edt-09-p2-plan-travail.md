# EDT-09 · Lot P2, Problèmes — plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09, lot parallèle **P2** de l'[avenant 2](edt-09-avenant-videos.md) (§ 12) ; bloc C |
| Branche | `feat/edt-09-p2-problemes`, dossier `travaux-planner\edt-09-p2-problemes`, depuis `origin/main` à `9af441bb` |
| Rédigé par | session Claude Code « problèmes », le 2026-12-25 |
| Taille | M (une PR) ; P3 (Modifier) aura son plan à part, après la fusion de P2 |
| Plans suivis | [EDT-09](edt-09-studio-planification.md) (visé le 21 déc.), [avenant 1](edt-09-avenant-nos.md) § 4.5.3 et N-b (visé le 21 déc.), [avenant 2](edt-09-avenant-videos.md) § 8.2, § 8.4, § 12 (**visé par le chef le 25 déc. à 11 h 51**, `1a40bc31`, branche `etude/edt-09-avenant-videos`, pas encore sur `main`), [IAG-02](../ia/iag-02-assistant-planification.md) q. 40, 45, 47, cas 1 et 4 |
| **Validé** | **visé par le coordinateur le 25 déc. 2026 à 12 h 36** (message direct), questions 1 à 13 comme proposé. Conditions : contrôleur et deux lignes de routes en un commit à part (la piste S est passée à la session « Studio EDT — E4b, S1, E7 ») ; ligne de `routes.declarees` en un commit à part, après la fusion de #682 ; `export` de `TOLERANCE_RETARD_HEURES` en un commit à part, avec un test qui la lit ; **l'équipe 6 relit la route et sa ligne avant la PR** ; rien dans `api.js` ni `i18n/index.js` |

## 1. Objet et critère de « terminé »

P2 livre **le calcul « À signaler » du serveur, sans IA**, et **l'onglet Problèmes (n)** du studio, dans des dossiers à lui. Un seul calcul, deux lectures : l'onglet Problèmes et, plus tard, l'assistant d'IAG-02 (avenant 1, § 6). P2 **n'écrit rien** en base et **n'appelle aucun service externe**.

**Terminé quand** (chaque point a son test, § 8) :

1. `GET /api/studio-planification/problemes` rend, pour la semaine demandée et la période qui la contient, des **sections** (§ 4.2), chacune avec son **compte** ; chaque problème a un titre, une phrase, une **ressource**, un **détail par sous-groupe** et ses **corrections** ;
2. les violations viennent de **l'évaluateur unique** (`shared/planning/verdict`, `evaluerPose`) : mêmes codes que `validerAffectation`, aucune règle recopiée ;
3. la route exige `planning.lire` (ADM-01) ; un compte à portée de filière ou de niveau **ne voit que les problèmes de sa portée** ; la route a **sa ligne dans `routes.declarees`** ;
4. le résultat ne contient que des identifiants, des nombres, des codes et des **noms** (ni coordonnée, ni texte libre, ni motif d'une demande) ;
5. l'onglet (composant autonome, branché par S2) montre la recherche, les sections, les lignes, « Détails › » qui déplie le détail et les corrections ; les **quatre états** (première utilisation, chargement, vide, erreur) ; « Ignorer » réversible ;
6. **aucune correction n'est un bouton mort** : une correction dont la cible n'existe pas encore (P3, E7, P4) n'est pas affichée ;
7. textes en **français, anglais et arabe**, propriétés logiques, aucune couleur seule ;
8. la **durée du calcul** est mesurée sur le jeu du banc et écrite dans la PR.

## 2. Ce qui existe

Lu sur `main` (`9af441bb`) le 25 déc.

| Fait | Preuve | Pour P2 |
|---|---|---|
| Jeu complet d'une semaine, sans nom ni coordonnée | `backend/services/planning/studio/jeuComplet.js:52` (`jeuCompletDeLaSemaine`) | lu tel quel, **non modifié** |
| Verdict complet d'une pose sur le jeu indexé, toutes les règles de `validerAffectation` | `shared/planning/verdict/contexte.js:110` (`evaluerPose`), `index.js` (`indexerJeu`, `STATUTS_ACTIFS`) | rejoué sur chaque séance active de la semaine : conflits, capacité, charges, indisponibilités |
| Verdict d'une séance sur tous les créneaux, par tranches | `shared/planning/verdict/grille.js` (`evaluerGrille`) | détail « pourquoi aucune place » d'un enseignement à qui il manque des heures |
| Libellés de la semaine (noms seuls) | `backend/services/planning/studio/libelles.js` | réutilisés, non modifiés |
| Lecture du studio : droit et portée | `backend/routes/studioPlanificationRoutes.js` (`exigerLectureStudio`), `studio/indicateurs.js:24-26` (`dansPortee`, `objetDansPortee`) | même garde, même filtre de portée |
| Volume prévu et planifié, `non_planifie`, `en_retard` | `backend/services/planning/suivi.js:65` (`suiviModules`) | **non appelé** : sa portée est l'ancienne (`user.role !== "admin"`, `filieresDuResponsable`) ; P2 refait la lecture avec la portée d'ADM-01 (question 4) |
| Enseignements pourvus, vacataires sans disponibilité | `backend/services/planning/preparation.js:131-140` (`etapesFiliere`, non exportée) | même règle, relue par P2 (question 4) |
| Demandes de report : `en_attente`, `a_confirmer`, `approuve`, `refuse`, `a_reprogrammer` | `backend/models/DemandeReport.js:26` | comptées, sans motif |
| Séances `a_reprogrammer` | `backend/models/Affectation.js:19` | section « Séances sans place » |
| Catalogue d'EDT-03 côté site | `frontend/src/i18n/planification/explications.*.js` ; `components/studio-planification/raisons.js` (`cleDuTexte`, `ressourceDe`) | textes des causes ; `raisons.js` **lu, non modifié** |
| Textes d'un composant inscrits par lui-même | `frontend/src/components/configuration/textes.js:12` (`addResourceBundle`) | P2 inscrit ses textes ainsi : aucun ajout dans `i18n/index.js` |
| Client d'API | `frontend/src/services/api.js:65` (`request`, exportée) | appelée depuis `problemes/apiProblemes.js` : **`api.js` n'est pas modifié** |
| Test `routes.declarees` | PR #682 (`test/adm-01-routes-declarees`, ouverte) : `backend/tests/habilitations/routesDeclarees/soi-1.js:76-81` range déjà les deux lectures du studio en « soi », raison « droit planning.lire exigé par exigerLectureStudio » | la route de P2 rejoint ce groupe (question 2) |
| Seuil de « trou » par école | **absent** de `backend/config/parametresPlanning.js` | section « trous » hors de P2 (question 7) |
| Tests du site : `node:test` sur les `.js` purs ; parcours Playwright | `frontend/package.json:11-12` | logique pure testée seule ; parcours au branchement (question 10) |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **Fichiers hors du périmètre donné** : la route demande un contrôleur et une ligne de routes. | **un contrôleur à moi**, `backend/controllers/studioProblemesController.js` (≤ 80 lignes) ; **deux lignes** dans `studioPlanificationRoutes.js` (l'import et `router.get("/problemes", exigerLectureStudio, asyncHandler(lireProblemes))`) ; **une ligne** dans `routes.declarees`. Rien d'autre hors des deux dossiers. Codex (piste S) est prévenu par le coordinateur : ces deux lignes sont les seules qui touchent un fichier du studio | coordinateur, 25 déc., 12 h 36 | code |
| 2 | **`routes.declarees` n'est pas sur `main`** (#682 ouverte). | si #682 est fusionnée avant P2 : j'ajoute `"GET /api/studio-planification/problemes"` au groupe des deux lectures du studio (`soi-1.js:79-80`), même raison ; sinon, la PR de P2 attend #682, puis je l'ajoute sur une branche à jour. **Ce commit passe par l'équipe 6** (relevé dans `boites\securite\`) | coordinateur, 25 déc., 12 h 36 | PR |
| 3 | **Sur quelle étendue calculer ?** | **la semaine ouverte** pour ce qui tient aux séances (conflits, capacité, charges, indisponibilités) ; **la période** (semestre) **qui contient cette semaine** pour ce qui tient au volume et aux données (heures sans place, enseignements sans enseignant, disponibilités manquantes, demandes de report, retards). Paramètre : `semaine=AAAA-MM-JJ`. La phrase-indicateur de S1 garde sa propre période | coordinateur, 25 déc., 12 h 36 | code |
| 4 | **Réutiliser `suiviModules` et `etatPreparation` ?** | **non** : leur portée est l'ancienne (`user.role`) et je ne les modifie pas. P2 relit les mêmes tables avec la portée d'ADM-01, **même règle** (heures prévues moins planifiées ; principal accepté ; vacataire engagé sans ligne de disponibilité) ; un test compare P2 à `suiviModules` pour un compte à portée école | coordinateur, 25 déc., 12 h 36 | code |
| 5 | **Sections, ordre et compte de l'onglet** | sections dans un **ordre fixe**, bloquantes d'abord : **Séances en conflit**, **Séances sans place**, **Salles trop petites**, **Enseignants au-dessus de leur charge**, **Enseignants indisponibles sur une séance**, **Autres règles non tenues** (§ 4.2) ; puis à savoir : **Enseignements sans enseignant**, **Disponibilités manquantes**, **Demandes de report en attente**, **Enseignements en retard**. Une section vide est absente. Dans une section, les problèmes par **séances touchées**, décroissant. **(n) de l'onglet = nombre de problèmes non ignorés** ; le résultat donne aussi `bloquants` (pour la question 1 du § 14 de l'avenant 2, réglée par S2) | coordinateur, 25 déc., 12 h 36 | code |
| 6 | **« Séances sans place » déduites du volume : en heures ou en séances ?** | **en heures** (« il manque 3 h sur 96 », comme l'avenant 2, § 8.4) : une séance n'a pas de durée fixe et je ne la devine pas. Le compte de section dit « n enseignements · x h ». Les séances `a_reprogrammer` se comptent en séances | coordinateur, 25 déc., 12 h 36 | code |
| 7 | **Trous dans la journée d'un groupe** (IAG-02 q. 45) | **hors de P2** : la question 45 exige un seuil par école, et ce réglage n'existe pas. L'ajouter est un choix de produit. La section viendra avec ce réglage | coordinateur, 25 déc., 12 h 36 | — |
| 8 | **Retards de volume** : l'avenant 1 ne les liste pas, IAG-02 q. 40 oui. | **les garder**, en « à savoir », en dernier, avec la tolérance de `suivi.js` (3 h, `TOLERANCE_RETARD_HEURES`, ligne 36, non exportée). Pour la lire sans la recopier : **ajouter `export` devant cette constante** (un mot, fichier hors de mon périmètre, à accorder). Refusé : la section « Enseignements en retard » sort de P2 | coordinateur, 25 déc., 12 h 36 | code |
| 9 | **« Ignorer »** : « Ignoré par X » suppose une écriture partagée. | **dans le navigateur seulement**, pour la personne (« Ignoré par vous »), sans migration : la ligne passe en bas, grisée, « Ne plus ignorer » la remonte ; gardé par semaine et par identifiant stable du problème ; la lecture du stockage est protégée (un stockage refusé = rien d'ignoré). L'ignoré partagé viendra avec les notes (N-d, migration) | coordinateur, 25 déc., 12 h 36 | code |
| 10 | **Parcours Playwright** : l'onglet n'existe dans le studio qu'après S2. | P2 livre les **tests purs** (site), les **tests du serveur** (unitaires et intégration) et **écrit** le fichier de parcours `frontend/tests/parcours/studio-p2-problemes.spec.cjs` ; il **tourne à S2**, qui monte l'onglet. axe-core avec lui | coordinateur, 25 déc., 12 h 36 | PR |
| 11 | **Quand recalculer ?** | à l'ouverture de l'onglet, après « Appliquer » (S2 me passe un signal), et par « Actualiser ». **Les changements non appliqués n'y sont pas** : une ligne d'état le dit (« Calculé sur l'emploi du temps enregistré, à 10 h 42. Vos 4 changements non appliqués n'y sont pas. ») | coordinateur, 25 déc., 12 h 36 | code |
| 12 | **Corrections qui n'ont pas encore de cible** | le serveur rend chaque correction comme **une action typée** (`ouvrir_tableau`, `voir_creneaux`, `reajuster`, `choisir_enseignant`, `dedoubler_groupe`, `ouvrir_demande`, `ouvrir_preparation`) ; l'onglet ne montre que celles dont S2 lui passe le geste. À la fusion de P2 : **« Ouvrir dans le tableau »** (P1) et les liens vers les écrans qui existent ; « Voir les créneaux possibles » avec P3, « Réajuster autour » avec E7, « Choisir un enseignant » et « Dédoubler le groupe » avec P4. **P2 n'envoie aucune relance** : « Demander une disponibilité » mène à l'écran de préparation existant | coordinateur, 25 déc., 12 h 36 | code |
| 13 | **Seuil de durée du calcul** | **< 1 s au 95e centile** pour une semaine du jeu du banc (`bench/studio/jeu-fictif.mjs`), comme les pages de gestion (EP-10) ; au-delà, le détail « pourquoi aucune place » se calcule à la demande (au dépli), et le plan le dit | coordinateur, 25 déc., 12 h 36 | mesure |

## 4. Solution

### 4.1 Principe

Le serveur lit le jeu complet de la semaine (`jeuCompletDeLaSemaine`), l'indexe, et **rejoue `evaluerPose` sur chaque séance active** : les violations de chaque séance, avec les codes de `validerAffectation`, nourrissent les sections tenues par les séances. Il lit à part, avec la portée d'ADM-01, les données de la période (enseignements, services, séances de la période, disponibilités, demandes de report). Des **fonctions pures** rangent le tout en sections, problèmes, sous-groupes et corrections. Le site ne calcule rien : il **met en mots** (catalogue d'EDT-03 et textes de P2) et filtre (recherche, ignorés).

```mermaid
sequenceDiagram
    participant O as Onglet Problèmes (site)
    participant R as Route /problemes
    participant P as problemes/index.js
    participant J as jeuCompletDeLaSemaine
    participant V as evaluerPose (verdict partagé)
    participant L as lectures.js (période, portée ADM-01)
    O->>R: GET ?semaine=2027-01-12
    R->>R: exigerLectureStudio (planning.lire)
    R->>P: problemesDuStudio(lecteur, semaine)
    P->>J: jeu de la semaine
    P->>V: une pose par séance active
    V-->>P: violations (codes de validerAffectation)
    P->>L: enseignements, services, séances, disponibilités, demandes (portée)
    P-->>R: sections, comptes, sous-groupes, corrections, libellés
    R-->>O: 200 (rien d'écrit, aucun appel externe)
```

### 4.2 Les sections

| Section | Gravité | Problème = | Détail par sous-groupe | Corrections |
|---|---|---|---|---|
| Séances en conflit | bloquant | une **ressource et un créneau** (« La salle B12 est prise deux fois mardi à 10 h 30 ») ; codes `conflit_salle`, `conflit_enseignant`, `conflit_groupe` | les séances en cause, par groupe | Ouvrir dans le tableau ; Réajuster autour (E7) |
| Séances sans place | bloquant | un **enseignement** à qui il manque des heures, ou une séance `a_reprogrammer` | par groupe (TD1, TD2) ; pour les heures manquantes, **pourquoi** : `evaluerGrille` de l'enseignement sur les créneaux de la semaine, les refus **comptés par code** (« enseignant indisponible : 14 créneaux · groupe pris : 6 ») et le nombre de créneaux libres | Voir les créneaux possibles (P3) ; Ouvrir dans le tableau ; Choisir un enseignant (P4) |
| Salles trop petites | bloquant | une **salle** dont les séances dépassent la capacité (`capacite`) | les groupes, avec effectif sur capacité ; « aucune salle libre assez grande » quand le référentiel n'en a pas | Ouvrir dans le tableau ; Dédoubler le groupe (P4) |
| Enseignants au-dessus de leur charge | bloquant | un **enseignant** (`max_heures_enseignant`, `max_heures_semaine`) | par jour, heures sur plafond | Ouvrir dans le tableau ; Réajuster autour (E7) |
| Enseignants indisponibles sur une séance | bloquant (`enseignant_indisponible` l'est dans `validerAffectation`) | un **enseignant** | les séances touchées | Ouvrir dans le tableau ; Ouvrir la préparation |
| Enseignements sans enseignant | à savoir | un **enseignement** sans principal accepté | « proposé, pas accepté » ou « aucun » | Choisir un enseignant (P4) |
| Disponibilités manquantes | à savoir | un **vacataire** engagé sans déclaration sur la période | ses enseignements | Ouvrir la préparation (relance existante) |
| Demandes de report en attente | à savoir | une **demande** `en_attente` ou `a_confirmer` | la séance, l'état ; **jamais le motif** | Ouvrir la demande |
| Enseignements en retard | à savoir | un **enseignement** `en_retard` | heures réalisées sur attendues | Ouvrir dans le tableau |

Les autres codes bloquants que rend `evaluerPose` sur une séance déjà posée (`grille_regime`, `type_salle`, `equipements`, `evenement`, `trajet_campus`, `max_heures_groupe`, `salle_indisponible`…) vont dans une section **« Autres règles non tenues »**, un problème par code, pour que rien de bloquant ne se perde. `date_passee` est ignoré (une séance passée n'est pas un problème à corriger).

### 4.3 Le contrat de la route

`GET /api/studio-planification/problemes?semaine=AAAA-MM-JJ` · droit `planning.lire` par `exigerLectureStudio` · 400 si la date manque ou ne va pas (`VUE_INVALIDE`, comme `/semaine`) · aucune entité dans l'adresse, donc **pas de 404 de portée** : la portée filtre le résultat.

```json
{
  "semaine": "2027-01-11", "periode": { "id_periode": 3, "date_debut": "…", "date_fin": "…" },
  "calcule_le": "2027-01-12T10:42:00Z", "bloquants": 3, "total": 9,
  "sections": [{
    "cle": "seances_en_conflit", "gravite": "bloquant",
    "compte": { "problemes": 2, "seances": 5 },
    "problemes": [{
      "id": "conflit_salle:salle:12:2027-01-12:4", "code": "conflit_salle",
      "ressource": { "type": "salle", "id": 12 }, "date": "2027-01-12", "id_creneau": 4,
      "compte": { "seances": 2, "groupes": 2 },
      "sous_groupes": [{ "cle": "groupe", "id": 31, "seances": [901, 902] }],
      "corrections": [{ "action": "ouvrir_tableau", "cible": { "date": "2027-01-12", "regrouper": "salle", "id": 12 } }]
    }]
  }],
  "libelles": { "salle": { "12": "B12" }, "groupe": { "31": "L2 TD1" } }
}
```

`id` est **stable** (code, ressource, date, créneau) : il sert à « Ignorer » et à garder le focus après un recalcul. Les libellés sont des **noms seuls** (patron de `libelles.js`).

### 4.4 Composants

```mermaid
flowchart LR
    RT[studioPlanificationRoutes.js<br/>2 lignes] --> CT[studioProblemesController.js]
    CT --> IX[problemes/index.js]
    IX --> JC[jeuCompletDeLaSemaine<br/>lu]
    IX --> SE[problemes/seances.js<br/>evaluerPose par séance]
    IX --> LE[problemes/lectures.js<br/>période, portée ADM-01]
    IX --> VO[problemes/volumes.js<br/>heures sans place, retards, evaluerGrille]
    IX --> DO[problemes/donnees.js<br/>sans enseignant, disponibilités, demandes]
    SE & VO & DO --> SC[problemes/sections.js<br/>ordre, comptes, ids, corrections]
    OP[OngletProblemes.jsx] --> HK[useProblemes.js] --> AP[apiProblemes.js] --> RT
    OP --> SP[SectionProblemes.jsx] --> LP[LigneProbleme.jsx] --> DP[DetailProbleme.jsx]
    LP --> PH[phrases.js<br/>catalogue EDT-03 + textes P2]
    OP --> FI[filtre.js · ignores.js]
```

**L'onglet** reçoit de S2 : `semaine`, `actions` (un geste par action de correction), `actualiser` (signal après « Appliquer »), `changementsEnAttente` (le nombre, pour la ligne d'état). Il rend son compte par `surCompte(n, bloquants)`. Il ne lit ni n'écrit le lot.

**Écran** (avenant 2, § 8.2 ; grille § 13 de l'avenant 1) : un champ « Chercher dans les problèmes » ; les sections, chacune un titre de niveau 3 avec son compte à droite ; une **liste** de problèmes, chacun : titre en gras, phrase grise, **un lien d'action** à droite (la première correction qui a un geste), puis **« Détails › »** (bouton `aria-expanded`) qui déplie les sous-groupes et toutes les corrections (boutons de 44 px). Aucune action pleine (RI-01). La gravité se dit **par un mot et une icône** (« Bloque », « À savoir »). Une ligne ignorée passe en bas de sa section, grisée, avec « Ignoré par vous · Ne plus ignorer ». Le focus reste sur la ligne après un dépli, un « Ignorer » ou un recalcul.

| État | Ce qu'il montre |
|---|---|
| Première utilisation, vide | « Aucun problème. » (avenant 1, § 4.5.3) |
| Chargement | squelette de trois sections, `role="status"` « Calcul des problèmes… » ; le reste du studio reste utilisable |
| Erreur | « Les problèmes n'ont pas pu être calculés. Réessayer. » |
| Recherche sans résultat | « Aucun problème ne correspond à « … ». » et « Effacer la recherche » |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/planification/problemes/index.js` | créé | assemble : jeu, lectures, sections ; `problemesDuStudio(lecteur, semaine)` | ≤ 120 |
| `…/problemes/lectures.js` | créé | période de la semaine ; enseignements, services, séances de la période, vacataires et déclarations, demandes de report ; **portée d'ADM-01** | ≤ 200 |
| `…/problemes/seances.js` | créé | pur : `evaluerPose` sur chaque séance active ; regroupe par code et par ressource | ≤ 150 |
| `…/problemes/volumes.js` | créé | pur : heures sans place, retards, `a_reprogrammer` ; « pourquoi » par `evaluerGrille` | ≤ 180 |
| `…/problemes/donnees.js` | créé | pur : enseignements sans enseignant, disponibilités manquantes, demandes en attente | ≤ 120 |
| `…/problemes/sections.js` | créé | pur : ordre, gravité, comptes, identifiants stables, corrections typées | ≤ 150 |
| `…/problemes/libelles.js` | créé | noms des entités citées (patron de `studio/libelles.js`) | ≤ 80 |
| `backend/controllers/studioProblemesController.js` | créé (q. 1) | valide `semaine`, appelle le service, répond | ≤ 80 |
| `backend/routes/studioPlanificationRoutes.js` | **modifié, 2 lignes** (q. 1) | la route | +2 |
| `backend/tests/habilitations/routesDeclarees/soi-1.js` | **modifié, 1 ligne** (q. 2, équipe 6) | la déclaration | +1 |
| `backend/services/planning/suivi.js` | **modifié, un mot** (q. 8, à accorder) | `export` devant `TOLERANCE_RETARD_HEURES` | 0 ligne |
| `backend/tests/planification-problemes/*.test.js` | créés | unitaires des fonctions pures ; intégration de la route (§ 8) | ≤ 300 chacun |
| `frontend/src/components/studio-planification/problemes/OngletProblemes.jsx` | créé | assemble | ≤ 80 |
| `…/problemes/useProblemes.js` | créé | charge, annule l'appel en cours, recalcule | ≤ 120 |
| `…/problemes/apiProblemes.js` | créé | appel par `request` d'`api.js` (non modifié) | ≤ 30 |
| `…/problemes/SectionProblemes.jsx`, `LigneProbleme.jsx`, `DetailProbleme.jsx`, `RechercheProblemes.jsx`, `EtatsProblemes.jsx` | créés | affichage | ≤ 150 chacun |
| `…/problemes/phrases.js`, `filtre.js`, `ignores.js` | créés | purs : titres et phrases ; recherche et ordre des ignorés ; stockage protégé | ≤ 150, ≤ 100, ≤ 60 |
| `…/problemes/textes.js`, `textes.fr.js`, `textes.en.js`, `textes.ar.js` | créés | textes sous `studioPlanification.problemes`, inscrits par `addResourceBundle` | ≤ 150 chacun |
| `…/problemes/*.test.js` | créés | `node:test` des fichiers purs, textes complets dans les trois langues | — |
| `frontend/tests/parcours/studio-p2-problemes.spec.cjs` | créé (q. 10) | parcours et axe-core, lancés à S2 | ≤ 200 |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ligne EDT-09 : P2 | +1 |

**Aucun fichier commun du studio** (`ZonesStudio.jsx`, `BandeauStudio.jsx`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `lotStudio.js`), ni `api.js`, ni `i18n/index.js`, ni `studioPlanification.*.js`, ni `suivi.js` ou `preparation.js`.

## 6. Données et migration

**Aucune migration, aucune écriture.** Tables lues : `Affectations`, `Enseignements`, `EnseignementEnseignant`, `Periodes`, `Disponibilite`, `Enseignants`, `DemandeReport`, et celles du jeu de la semaine. « Ignorer » vit dans le navigateur (question 9).

## 7. Sécurité, isolation et exigences produit

- **Droit** : `planning.lire` par `exigerLectureStudio` (les rôles `intervenant` et `vie_scolaire` n'ouvrent pas la lecture du studio) ; 403 hors rôle. **Portée** : une séance, un enseignement ou une demande compte si **un de ses groupes** est dans la portée du compte (`objetDansPortee`, comme `indicateurs.js`) ; un enseignant ou une salle n'apparaît que par des séances de la portée. Un compte à portée école voit tout. Un test le vérifie (filière A ne voit rien de la filière B).
- **Isolation (EP-12)** : base par école, choisie par le nom d'hôte ; rien ne passe d'une école à l'autre (test).
- **Données personnelles** : noms seulement ; **jamais le motif** d'une demande de report ni d'une disponibilité ; aucune coordonnée.
- **Charge** : un appel par ouverture et par recalcul ; limiteur de l'API ; durée mesurée (question 13).
- **EP-4** : chaque problème nomme sa règle (catalogue d'EDT-03), sa ressource, et au moins une correction quand une cible existe.
- **EP-13** : aucun envoi sortant. **EP-14** : P2 ne désactive aucun contrôle ; il les lit.
- **EP-16** : le serveur rend des codes ; tout texte montré passe par la traduction.
- **EP-19** : l'onglet est chargé avec le studio ; le poids ajouté du paquet est mesuré et écrit dans la PR.
- **EP-20 (module seul)** : P2 ne lit que les tables de la planification et le socle (personnes, enseignants). Une donnée absente donne une section vide ; un lien vers un écran qui n'existe pas dans l'installation (par exemple sous `STUDIO_SEUL`, N-f) n'est pas montré, puisque S2 ne passe pas son geste.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (étape 3) : CM, TD, TP, groupes emboîtés, vacataires. Rien n'y teste le type d'établissement.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | 14, § 3 | appliquée | chaque problème affiche sa règle et sa raison (EDT-03) |
| P-90 | 16, § 6 | appliquée | catalogue d'EDT-03, pas de seconde table de raisons |
| Étude 20, § 4 et § 5 | 20 | appliquée | problèmes avant le calcul, avec leur nombre, une action par ligne |
| Avenant 1, § 4.5.3 ; avenant 2, § 8.2 | — | appliquée | sections, compte, détail par sous-groupe, corrections |
| IAG-02, q. 40 | — | appliquée | calcul du serveur, sans modèle, rien d'écrit, aucun appel externe |
| IAG-02, q. 45 (trous) | — | **écartée de P2** | réglage absent (question 7) |
| IAG-02, q. 50 (relance ciblée) | — | **écartée de P2** | P2 n'envoie rien ; lien vers la préparation existante |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans appareil** | sans objet : outil du personnel | — |
| **B. Connexion lente ou coupée** | une réponse de quelques kilo-octets (mesurée, écrite dans la PR) ; coupure : l'état d'erreur et « Réessayer », le reste du studio garde ce qu'il a chargé | parcours, réseau coupé (q. 10) |
| **C. Projecteur, ou rien** | la liste se projette ; une colonne à 200 % et sous 700 px | parcours à 390 px |

Aucun pays supposé : jours, créneaux, plafonds et périodes viennent de la configuration de l'école.

## 8. Tests

- **Unitaires du serveur** (purs, sans base) : un problème par section sur un jeu fictif ; **un test par code bloquant** que rend `evaluerPose` (il tombe dans sa section ou dans « Autres règles ») ; deux séances qui se gênent donnent **un** problème (ressource et créneau), pas deux ; tri par séances touchées ; ordre fixe des sections ; identifiant stable d'un calcul à l'autre ; aucune correction sans cible typée ; aucun motif ni coordonnée dans le résultat ; heures sans place = prévues moins planifiées ; « pourquoi » compte les refus par code.
- **Intégration** (`tests/planification-problemes/route.test.js`, un fichier à la fois, sous `verrou-tests.txt`, `--maxWorkers=2`) : 200 et forme du résultat ; 400 sans date ou date fausse ; 403 hors rôle (`intervenant`, `vie_scolaire`) ; portée de filière ; isolation entre écoles ; **aucune ligne écrite** (compte avant et après) ; **aucune notification, aucun appel externe** ; parité avec `suiviModules` pour un compte à portée école (question 4) ; durée mesurée.
- **Site, `node:test`** : `phrases.js` (chaque section et chaque code ont leur texte en fr, en, ar ; code inconnu : texte de repli) ; `filtre.js` (recherche sur titre, ressource et cause ; ignorés en bas) ; `ignores.js` (stockage refusé : rien d'ignoré, aucune exception) ; complétude des trois dictionnaires.
- **Parcours** (`studio-p2-problemes.spec.cjs`, à S2) : ouverture, dépli au clavier, « Ignorer » puis « Ne plus ignorer », recherche vide, erreur et « Réessayer », correction qui ouvre le tableau, axe-core à 1 280 et 390 px, `dir="rtl"`.
- `scripts/verifier-neutre.mjs` avant chaque commit ; aucune donnée réelle dans les jeux de test.

## 9. Étapes de livraison

1. **Ce plan**, commité seul ; message au coordinateur ; visa.
2. **Serveur, calcul pur** : `seances.js`, `volumes.js`, `donnees.js`, `sections.js` et leurs tests unitaires.
3. **Serveur, lectures et route** : `lectures.js`, `libelles.js`, `index.js`, contrôleur, les deux lignes de routes ; tests d'intégration ; mesure. **Ce commit passe par l'équipe 6**, avec la ligne de `routes.declarees` (question 2).
4. **Site** : textes, fichiers purs et leurs tests, composants, hook ; parcours écrit.
5. Fin : fichier du module, fiche de session, rapport au coordinateur. PR ouverte par le chef ; branchement par S2.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Rejouer `evaluerPose` sur toute une semaine est trop long | mesure à l'étape 3 ; au-delà de 1 s, le « pourquoi » des heures sans place passe au dépli (question 13) |
| Un problème compté deux fois (les deux séances d'un conflit) | regroupement par ressource et créneau ; test |
| La portée laisse passer un problème d'une autre filière | test de portée ; filtre par groupe, comme `indicateurs.js` |
| Écart avec `suiviModules` | test de parité (question 4) |
| #682 pas fusionnée à temps | la PR de P2 attend ; aucune ligne écrite sur une liste qui n'existe pas sur `main` |
| Conflit de fichier avec la piste S | deux lignes de routes seulement, annoncées au coordinateur ; aucun autre fichier commun |
| Retour arrière | retirer la route et le dossier ; rien n'est écrit en base |

## 11. Hors périmètre

- Le branchement de l'onglet dans le studio, le compte sur l'onglet et l'ouverture sur Problèmes quand un bloquant existe : **S2** (piste S).
- L'onglet Modifier, les fiches et l'option « Recommandé » (`comparer.js`, IAG-02 cas 1) : **P3**, plan à part après la fusion de P2.
- Le réajustement (E7), les trois ajouts (P4), la relance ciblée (IAG-02 q. 50), les trous (q. 45), l'ignoré partagé (N-d).
- La lecture de « À signaler » par l'assistant (IAG-02, étape 9).
