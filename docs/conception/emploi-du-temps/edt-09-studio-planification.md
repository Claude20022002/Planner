# EDT-09 · Le studio de planification — conception

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · conception seule, hors chantier (mission de RLufwa, 5 déc. 2026) |
| Branche | `etude/edt-09-studio-planification`, depuis `origin/main` (`0d06663a`) |
| Rédigé par | Claude Code, session de RLufwa, le 2026-12-05 |
| Taille | L (six étapes, aucune au-dessus de M) |
| **Validé** | en attente |

Sources de cadrage : l'étude 16 sur nOS, Prime Timetable et QB365 (`docs/etude-marche/16-planificateurs-nos-prime-qb365.md`, **pas encore sur `main`** : branche `doc/etude-planificateurs`, § 1 et § 6, propositions P-90 à P-93, P-96) ; `docs/plan/decisions.md:908` (réoptimisation mesurée depuis le planning publié) ; le code de `main` lu le 5 décembre.

## 1. Objet et critère de « terminé »

**Demande du chef (5 déc.)** : déplacer une séance sur un calendrier visuel de la semaine, à la souris ou au doigt ; voir tout de suite si elle tient (conflit d'enseignant, de salle, de groupe, capacité, règle déclarée) ; si elle ne tient pas, lire la raison (P-90) ; demander au moteur de réarranger seulement autour du déplacement, sans tout refaire. Le supérieur d'abord : CM, TD, TP, groupes emboîtés, plusieurs campus.

**Terminé quand** (chaque point a son test, § 8) :

1. sur l'écran d'emploi du temps de l'administration, on saisit une séance (souris, doigt ou clavier) et chaque position de la semaine se montre libre, refusée (avec sa raison) ou refusée mais forçable ;
2. on dépose : le verdict est affiché avant toute écriture ; une position refusée ne s'enregistre pas ; le forçage garde sa justification et son journal (comportement actuel de `enregistrerSeance`) ;
3. les déplacements s'accumulent dans un **lot de changements en attente**, annulables et rétablissables ; rien n'est écrit, publié ni notifié tant qu'on n'a pas appliqué le lot ;
4. quand un déplacement en bouscule d'autres, le studio propose des **réarrangements locaux** (les séances touchées seulement), chacun montré comme une carte avec ce qu'il change ; rien ne s'applique sans « Appliquer » ;
5. le studio dit combien de séances le lot change **par rapport au planning publié** ;
6. tout ce qu'on fait à la souris se fait aussi au clavier ;
7. les temps de réponse sont mesurés par un banc rejouable et écrits dans la PR de chaque étape.

## 2. Ce qui existe

Lu dans le code de `main` (chemins relatifs à la racine du dépôt).

### Interface

| Fait | Preuve |
|---|---|
| La grille de la semaine est FullCalendar, **en lecture seule** : `plugins={[timeGridPlugin]}`, pas de `editable`, `eventDrop` ni `selectable` ; un clic ouvre la fiche | `frontend/src/components/emploi-du-temps/EnhancedTimetable.jsx:205`, `:223` |
| Réglages : créneaux de 30 min, de 8 h 30 à 18 h 30, lundi en premier, langues `fr` et `en-gb` | `EnhancedTimetable.jsx:214-216`, `:210` |
| `@fullcalendar/interaction` (glisser-déposer, tactile) est **déjà dans les dépendances et jamais importé** : aucune dépendance nouvelle | `frontend/package.json:23-27` ; aucun `import` dans `frontend/src` |
| Aucun glisser-déposer dans le planning ; les seuls sont dans le Studio quiz et l'espace de cours | recherche `drag`, `drop`, `dnd` dans `frontend/src` : `components/studio/...`, `components/espaceCours/ZoneDepot.jsx` |
| « Déplacer » existe **par boîte de dialogue** : bouton sur la liste des séances, qui ouvre l'assistant de créneaux, puis `PUT /affectations/:id` | `frontend/src/components/affectations/ListeSeances.jsx:46`, `:89` ; `frontend/src/pages/gestion/Affectations.jsx:293`, `:315-333` ; `frontend/src/components/planning/AssistantCreneauxDialog.jsx` |
| `POST /api/affectations/verifier` existe côté serveur mais **aucun écran ne l'appelle** (pas de wrapper dans `api.js`) | `backend/routes/affectationRoutes.js:43` ; `frontend/src/services/api.js:422-440` |
| Accessibilité : la grille compte sur le comportement natif de FullCalendar ; `CarteSeance.jsx` n'a ni `role`, ni `tabIndex`, ni `aria` ; aucun mode de déplacement au clavier | `EnhancedTimetable.jsx:197` ; `components/emploi-du-temps/CarteSeance.jsx` |
| L'application n'a ni arabe ni droite à gauche (UIX-04, étape 6) ; fr et en seulement | `frontend/src/i18n/index.js:45-48` ; `docs/plan/modules/UIX-interface.md:20` |
| Tests : parcours Playwright sur l'affectation en conflit et le report, aucun sur la grille | `frontend/tests/parcours/affectations.spec.cjs`, `report.spec.cjs` |

### Serveur

| Fait | Preuve |
|---|---|
| **`validerAffectation(séance, {transaction, verrouiller, cache})`** : fonction qui n'écrit rien et rend des violations `{code, bloquant, message, forceable}` ; elle traite salle, enseignant, groupe (hiérarchie CM, TD, TP), capacité, type de salle, équipements, trajet entre campus, heures maximales, indisponibilités, plages interdites déclarées | `backend/services/planning/affectationRules.js:172` ; codes `:233-391` |
| Codes bloquants : `date_passee`, `jour_creneau`, `grille_regime`, `salle_indisponible`, `capacite`, `type_salle`, `equipements`, `salle_requise`, `conflit_salle`, `conflit_enseignant`, `conflit_groupe`, `trajet_campus`, `max_heures_groupe`, `max_heures_enseignant`, `evenement`, `enseignant_indisponible`, `max_heures_semaine` ; non bloquants : `marge_capacite`, `salle_distanciel`, `voeu_eviter`, `hors_equipe` | `affectationRules.js:233-391` |
| L'option `cache` existe (passe de déploiement) ; sans elle chaque appel relit tout | `affectationRules.js:83-94`, `:124` |
| **`enregistrerSeance`** : transaction avec verrou sur la séance, revalidation si un champ de planning change, refus 409 `ViolationsBloquantes`, forçage réservé à l'administration avec justification, écrit `HistoriqueAffectation` et ouvre des `Conflit` pour un chevauchement forcé | `backend/services/planning/seances.js:35`, `:51`, `:66-72`, `:79-92` |
| **Publication immédiate** : un déplacement manuel notifie l'enseignant et les étudiants du groupe et de ses descendants, et publie aussitôt la séance (décision du 21 octobre) ; les changements en masse restent invisibles jusqu'à « Publier et envoyer » | `seances.js:195-196` ; `backend/services/calendrier/versionPubliee.js:6-14`, `:56` |
| `POST /affectations/verifier` et `PUT /affectations/:id` : **administration seule** ; aucune route ne laisse un enseignant déplacer une séance ; le responsable de filière a `autoriserFiliere` mais seulement pour la préparation | `affectationRoutes.js:43`, `:56` ; `backend/services/planning/droits.js:11-46` ; `backend/routes/preparationRoutes.js:9-12` |
| **L'assistant de créneaux** (rien à voir avec l'IA) : `proposerCreneauxSeance` préfiltre sur les occupations du jour, confirme par `validerAffectation` sur les 3 premières salles libres, compte les refus par raison (`enseignant_pris`, `groupe_pris`, `aucune_salle`, `participant_pris`) ; plafonds : 31 jours, 8 propositions (20 au plus) | `backend/services/planning/assistant.js:21`, `:27-32`, `:67`, `:150` ; `backend/controllers/imprevuController.js:36` |
| `relogerSeances({appliquer: false})` est un vrai essai à blanc | `backend/services/planning/imprevus.js:122` |
| Demandes de report : l'enseignant demande, le système propose, l'administration valide, l'enseignant confirme ; `verifierPlace` rejoue `verifierSeance` à l'application | `backend/services/planning/reportDecision.js:11-14`, `:27`, `:87` |
| `HistoriqueAffectation` : actions `creation`, `modification`, `suppression`, `annulation`, `report` ; anciennes et nouvelles données en JSON ; `force` ; **la route de lecture est désactivée** | `backend/models/HistoriqueAffectation.js` ; `backend/app.js:23`, `:176` |
| Une séance (`Affectation`) a **un seul** groupe et un seul enseignant ; il n'y a **pas d'entité « série »** : la semaine type est recopiée en séances datées | `backend/models/Affectation.js:28` ; `backend/services/generation/timefold/deploiement.js` |
| Évaluateur hors solveur (MOT-13) : `bilanDesContraintes` est pure, mais lit le format d'un problème de génération, pas des séances datées | `backend/services/moteur/contraintes/bilan.js:141`, `:1-12` |

### Moteur

| Fait | Preuve |
|---|---|
| Le service Timefold n'a que quatre appels : `POST /timetables`, `GET`, `DELETE`, et `/health` ; **aucun point d'entrée pour une validation unitaire, une grille de positions ou une réoptimisation locale** | `solver/src/main/java/ma/hestim/solver/rest/EmploiDuTempsController.java:64-150` |
| Le solveur calcule une **semaine type**, recopiée sur le semestre ; une séance ponctuelle n'y est pas épinglée | `backend/services/generation/timefold/probleme.js:176-200` ; `deploiement.js` |
| Une seule génération à la fois par processus (409 sinon) ; appels du client limités à 15 s ; interrogation toutes les 2 s | `backend/services/generation/timefold/generation.js:119-120` ; `solveurClient.js:9`, `:67-68` |
| Mécanisme pour figer : `@PlanningPin private boolean epinglee` | `solver/src/main/java/ma/hestim/solver/domain/Lecon.java:46-47` |
| **Le noyau de MOT-14** (`noyau/`, 36 fichiers) n'est branché sur aucun point d'entrée REST (étape E4 prévue) ; sa classe `Deplacements` expose, dans un noyau qui reste chargé, la **grille créneau × salle d'une séance** (`grille`) et le **test d'une pose** (`poser`), avec les règles aggravées ; son constructeur exige un planning de départ sans conflit dur | `solver/.../noyau/Deplacements.java` (77 lignes) ; `docs/plan/modules/MOT-moteur.md:19` ; `Fenetre.java` (choix des leçons libres) ; `Donnees.java:18-49` (champs `fixe`, `departC`, `departS`) |
| Temps mesurés : **génération complète** de la semaine type, 81 à 99 s (480 étudiants) et 156 à 227 s (960) ; **aucune mesure de réoptimisation locale sur `main`** | `docs/conception/moteur-planification/mesures.md:8-13` |
| Objectif déjà décidé : réoptimisation mesurée depuis le planning **publié**, sinon le dernier état validé ; le poids d'un changement de salle après publication attend le questionnaire | `docs/plan/decisions.md:908` |
| Un banc de « déplacements » existe sur une branche d'étude (20 gestes par série, verdict vert, orange ou rouge, latence p95, oracle de 1 000 positions) ; le plan d'intégration du noyau (E4) range le glisser-déposer **hors de son périmètre** | `origin/etude/mot-14-banc-solveur` : `bench/moves/README.md` ; `origin/etude/mot-14-integration-noyau` : `mot-14-integration-noyau.md` (« Hors périmètre ») |
| P-90 (raisons de refus fixes) et P-91 (écart au meilleur possible) **ne sont pas sur `main`** ; seule trace : M2 « les refus ne s'expliquent pas » → EP-4, MOT-03, EDT-03 | `docs/etude-marche/14-reprendre-et-depasser.md:71` ; `docs/plan/modules/EDT-emploi-du-temps.md:61`, `:73` |

### Ce qui gêne

1. Le solveur raisonne sur la semaine type, pas sur des séances datées ; une réoptimisation autour d'une séance datée n'a aucun point d'entrée.
2. Un seul calcul à la fois : une réoptimisation interactive ne peut pas passer par la file de génération.
3. Une écriture de séance publie et notifie aussitôt : le glisser-déposer, déposé séance par séance, enverrait une notification par geste.
4. La vérification d'un placement relit la base à chaque appel, sans cache : à mesurer avant de la brancher sur le survol.
5. Pas d'accessibilité au clavier, pas d'arabe : le studio sera en français et en anglais.

## 3. Questions et réponses

Les propositions sont de l'auteur. Aucun chiffre n'est supposé : les seuils de temps de la question 4 sont **à confirmer après la mesure de l'étape 1**.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Qui déplace ?** Aujourd'hui l'administration seule. Ouvrir au responsable de filière pour les séances de sa filière (`autoriserFiliere` existe) ? | administration seule dans les étapes 1 à 5 ; le responsable de filière dans une étape ultérieure, avec son propre test d'isolation | | E2 |
| 2 | **Brouillon ou publication immédiate ?** Aujourd'hui un déplacement publie et notifie aussitôt. Le glisser-déposer rend cela dangereux. | un **lot en attente** côté client, appliqué d'un seul geste par un appel transactionnel qui valide tout (tout ou rien) ; à l'application : **une** notification par personne touchée, et publication immédiate comme aujourd'hui (décision du 21 oct. conservée) | | E2 |
| 3 | **Une série ou une date ?** La semaine type est recopiée ; il n'y a pas de série. Déplacer « cette séance seulement » ou aussi « les suivantes de même motif » ? | **cette séance seulement** dans la première version ; « et les suivantes » ensuite, en repérant les séances de même groupe, enseignant, salle, créneau et jour de semaine | | E2 |
| 4 | **Temps de réponse visé.** Que veut-on sentir ? | trois seuils à écrire après mesure : (a) la surbrillance des positions pendant le geste ; (b) le verdict au dépôt ; (c) un réarrangement local proposé. Mesure rejouable sur les deux campus de `mesures.md` (480 et 960 étudiants). *Je propose de ne fixer aucun chiffre avant l'étape 1.* | | E1 |
| 5 | **Séances à plusieurs groupes.** Une séance a un seul groupe ; un CM déplacé touche ses TD et TP (descendants), qui ont leurs propres séances. | déplacer un CM propose de déplacer en bloc les séances des descendants placées au même créneau, jamais en silence : le lot montre une carte par séance | | E2 |
| 6 | **Raisons de refus fixes (P-90).** La liste courte n'est pas écrite (elle est attendue dans MOT-04 et EDT-03). | le studio publie sa **table minimale** code de violation → raison en français courant, dans un fichier unique, reprise ensuite par EDT-03 ; si EDT-03 passe avant, le studio la lit | | E2 |
| 7 | **Forçage.** Aujourd'hui l'administration peut forcer une violation `forceable` avec justification. | conservé tel quel dans le studio, avec la boîte de justification existante ; **jamais** pour un réarrangement proposé (il ne force rien) | | E2 |
| 8 | **Réoptimisation locale : par quoi ?** Timefold n'a pas de point d'entrée pour cela, le noyau n'est pas branché (E4), et le glisser-déposer est hors périmètre de E4. | **étape 5 sans solveur** : une recherche en chaîne de profondeur 2 au plus, écrite sur `validerAffectation` et l'assistant de créneaux (déplacer la séance, puis déplacer celles qu'elle bouscule). **Étape 6** : même contrat, branché sur `Deplacements` du noyau quand E4 l'expose ; le chef décide s'il demande cette exposition à MOT-14 | | E5, E6 |
| 9 | **Écart au planning publié.** Que compte-t-on ? | le nombre de séances dont le créneau, la salle ou l'enseignant diffère du planning publié (version publiée de `versionPubliee.js`), affiché dans le lot et sur chaque carte ; le poids d'un changement de salle après publication attend le questionnaire (`decisions.md:908`) | | E5 |
| 10 | **Historique.** `HistoriqueAffectation.action` est une énumération ; ajouter une action « lot du studio » est une migration. | **sans migration** : l'action reste `modification`, et le `commentaire` porte `studio:lot-<identifiant>` ; la route de lecture reste désactivée (hors périmètre) | | E2 |
| 11 | **Concurrence.** Deux administrateurs sur la même semaine. | chaque séance du lot porte son `updatedAt` lu ; l'application refuse en 409 les séances changées depuis, avec le même patron que `moteur/valeurs/concurrence.js` | | E2 |
| 12 | **Bibliothèque de grille.** Garder FullCalendar (déjà là, `interaction` jamais importé) ? Ses vues « ressources » sont payantes. | oui, **sans dépendance nouvelle** : une grille par groupe, enseignant ou salle comme aujourd'hui ; l'occupation des deux autres s'affiche en **événements d'arrière-plan** pendant le geste. Si le tactile ou le clavier se révèle insuffisant, la question revient avec une alternative | | E2 |
| 13 | **Un seul calcul à la fois.** La réoptimisation locale ne doit pas bloquer ni être bloquée par une génération. | la réoptimisation locale n'utilise pas la file de génération : elle est calculée dans le processus du serveur (étape 5), ou dans le noyau chargé (étape 6) | | E5 |
| 14 | **Arabe.** L'application n'a pas d'arabe (UIX-04). | textes en français et en anglais ; propriétés CSS logiques et `direction` de FullCalendar posés dès maintenant pour que l'arabe vienne avec UIX-04 sans refaire | | — |
| 15 | **Numéro et ordre.** EDT-09 prend le numéro suivant (EDT-08 existe). Dépend de MOT-03 (raisons) et, pour l'étape 6, de MOT-14 E4. | inscrire EDT-09 « à concevoir » dans `EDT-emploi-du-temps.md` ; aucune migration à réserver | | — |

## 4. Solution

**Principe.** Le studio est une couche d'interface et de contrat **au-dessus** de ce qui existe : la vérité reste `validerAffectation` et `enregistrerSeance`. Il ajoute (a) une grille de positions calculée côté serveur au moment où l'on saisit une séance, (b) un lot de changements en attente appliqué en une transaction, (c) une chaîne de réarrangement local qui propose des changements sous forme de cartes. Le **format de la carte de changement** est défini ici et réutilisé par IAG-02 (assistant en langage naturel) : un seul vocabulaire pour « ce que propose le studio » et « ce que propose l'assistant ».

### Le geste

```mermaid
sequenceDiagram
    participant U as Administrateur
    participant G as Grille (FullCalendar)
    participant S as Serveur (studio)
    participant R as validerAffectation
    U->>G: saisit une séance (souris, doigt, clavier)
    G->>S: POST /api/studio/positions {séance, semaine}
    S->>R: créneau × salle de la semaine (préfiltre, cache de passe)
    R-->>S: violations par position
    S-->>G: grille : libre, refusée + raison, forçable
    U->>G: dépose sur une position
    G->>S: POST /api/studio/verifier {séance déplacée, lot}
    S-->>G: verdict + cartes de réarrangement local
    U->>G: ajoute au lot (annuler, rétablir)
    U->>S: Appliquer le lot
    S->>S: une transaction : revalide tout, enregistre, journalise
    S-->>U: séances écrites, une notification par personne
```

### Composants

```mermaid
flowchart LR
    GR[Grille studio] --> LOT[Lot en attente<br/>client, annulable]
    GR --> POS[services/studio/positions.js]
    LOT --> APP[services/studio/lot.js<br/>transaction, concurrence]
    POS --> VA[validerAffectation]
    APP --> ES[enregistrerSeance]
    LOC[services/studio/local.js<br/>chaîne profondeur 2] --> VA
    LOC -. étape 6 .-> NOY[Deplacements du noyau]
    ES --> HIST[HistoriqueAffectation]
    ES --> PUB[publierSeance, notifications]
    RAI[raisons.js<br/>code → raison] --> GR
```

### Format d'une carte de changement (partagé avec IAG-02)

Une carte est un objet JSON sans effet par lui-même : `{ id, origine: "studio" | "assistant", type: "deplacer" | "changer_salle" | "changer_enseignant" | "annuler" | …, séance: {id, état_avant}, état_après, raison_si_refusé, violations, forçable, écart_au_publié, lot }`. Elle n'est jamais appliquée seule ; « Appliquer » envoie les cartes retenues à `lot.js`, qui **revalide chacune** avant d'écrire (patron de `verifierPlace`, `reportDecision.js:27`).

### Déplacer sans souris

Saisir une séance (Entrée) ouvre le mode déplacement : les flèches parcourent les positions de la grille, chaque position est annoncée dans une zone `aria-live` (« mardi 10 h, salle B12 : libre » ou la raison du refus) ; Entrée dépose, Échap annule. L'assistant de créneaux existant (liste de propositions) reste l'autre chemin sans geste. Au tactile : appui long puis glissement (`eventLongPressDelay` de FullCalendar), même verdict.

### Réarrangement local (étape 5)

Pour un déplacement qui bouscule des séances (violations `conflit_*`), le serveur essaie : (1) déplacer la séance ; (2) pour chaque séance bousculée, chercher une position valide dans la même semaine avec `proposerCreneauxSeance` ; (3) recommencer une fois pour celles qui bousculent à leur tour. Il s'arrête à la profondeur 2 et rend **au plus N cartes** (N à fixer après mesure), classées par le plus petit écart au publié. Ce n'est pas un solveur : si rien n'est trouvé, la raison s'affiche telle quelle (« aucune salle assez grande libre »…). Le branchement du noyau (étape 6) remplace la recherche en chaîne par la grille et le test de pose de `Deplacements`, sans changer le contrat.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/studio/positions.js` | créé | grille de positions d'une séance (préfiltre, `validerAffectation`, cache de passe) | ≤ 200 |
| `backend/services/studio/raisons.js` | créé | code de violation → raison courte en français courant (P-90, table minimale) | ≤ 100 |
| `backend/services/studio/lot.js` | créé | application d'un lot en une transaction : revalidation, concurrence, journal `studio:lot-…`, une notification par personne | ≤ 250 |
| `backend/services/studio/local.js` | créé | réarrangement local en chaîne de profondeur 2 (étape 5), contrat réutilisable par le noyau (étape 6) | ≤ 250 |
| `backend/controllers/studioController.js`, `backend/routes/studioRoutes.js` | créés | `POST /api/studio/positions`, `/verifier`, `/lot`, `/local` ; administration seule, 2FA déjà exigée ; limiteur de débit | ≤ 200, ≤ 40 |
| `backend/services/planning/seances.js` | modifié | accepter une transaction extérieure et ne pas notifier seul quand un lot s'applique | +30 |
| `backend/tests/studio/*.test.js` | créés | positions, lot (tout ou rien, concurrence), raisons, local | — |
| `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx` | créé | page du studio | ≤ 250 |
| `frontend/src/components/studio-planification/` | créé | grille, carte de séance accessible, lot, cartes de changement, boîte de justification, annonceur `aria-live` | ≤ 200 chacun |
| `frontend/src/services/api.js`, `frontend/src/i18n/studioPlanification.{fr,en}.js` | modifiés / créés | appels et textes | — |
| `frontend/tests/parcours/studio.spec.cjs` | créé | glisser, clavier, tactile, lot, forçage | — |
| `bench/studio/` (script) | créé | banc des temps de réponse, rejouable | ≤ 150 |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ligne EDT-09 | — |

## 6. Données et migration

Aucune migration dans les étapes 1 à 5 : le lot vit côté client jusqu'à son application ; l'historique réutilise `HistoriqueAffectation` (action `modification`, commentaire `studio:lot-<id>`, question 10). Si le chef préfère une action ou une colonne « origine » dédiée, c'est une migration (**numéro à demander au coordinateur** ; état « étendre puis contracter » : la colonne ajoutée est nullable). Une base qui a déjà des données n'est pas touchée.

## 7. Sécurité, isolation et exigences produit

- **Droits** : les quatre routes sont réservées à l'administration (`requireAdmin`), derrière `authenticateToken` et la double authentification déjà exigée de l'administrateur (`backend/middleware/mfaMiddleware.js:20-29`). Question 1 pour le responsable de filière.
- **Isolation (EP-12)** : une base par école, choisie par le nom d'hôte ; les nouveaux services lisent le contexte d'établissement comme les services de planning ; un test vérifie qu'une séance d'une autre école est introuvable.
- **Pas de contournement** (M3, EP-14) : l'application d'un lot **revalide chaque séance** ; le client ne décide jamais du verdict. Le forçage reste réservé à l'administration, avec justification, journalisé.
- **Charge** : la grille de positions est coûteuse (créneaux × salles) : plafonds de salles évaluées, cache de passe, limiteur de débit par administrateur ; mesure à l'étape 1.
- **EP-4** : chaque refus affiche sa règle et, quand elle existe, une solution (la carte la plus proche).
- **EP-11** : fr et en ; arabe à UIX-04 (question 14).
- **EP-19** : la page du studio ne charge `@fullcalendar/interaction` que sur elle (import dynamique) ; le **poids du premier chargement** de la page est mesuré et écrit dans la PR.
- **EP-13** : aucun envoi sortant nouveau (pas d'IA dans ce plan).

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (étape 3) — CM, TD, TP, groupes emboîtés, plusieurs campus (D4, M18). Rien dans le studio ne teste le type d'établissement : il reste neutre pour le scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | 14, § 3 | **appliquée** | chaque refus affiche sa règle et la raison fixe (question 6) |
| M3 | 14, § 3 | **appliquée** | contrôles jamais éteints ; forçage tracé (questions 7 et 11) |
| M18 | 14, § 3 | **appliquée** | hiérarchie de groupes et trajet entre campus déjà dans `validerAffectation` ; question 5 |
| EP-4, EP-14 | plan README | **appliquées** | voir § 7 |
| nOS : Schedule Studio, alerte au déplacement | 16, § 1 | **reprise de la forme** | verdict avant écriture ; rien copié de son dessin |
| nOS : raisons fixes ; écart au meilleur possible | 16, § 1 et § 6 (P-90, P-91) | **P-90 appliquée en table minimale** ; P-91 **écartée ici** | l'« écart au meilleur possible » est une marge de capacité de MOT-14, pas un déplacement ; le studio affiche l'écart **au publié** (question 9) |
| Prime Timetable : glisser-déposer, annuler et rétablir, historique | 16, § 2 | **reprise de la forme** | lot annulable et rétablissable |
| QB365 : résumé de validation avant publication | 16, § 3 | **appliquée** | le lot affiche son verdict avant « Appliquer » |
| P-93 (carte à confirmer) | 16, § 6 | **appliquée** | rien n'est écrit sans « Appliquer » ; format de carte partagé avec IAG-02 |
| P-96 (scénarios côte à côte) | 16, § 6 | **écartée**, en attente | hors périmètre (§ 11) |
| R17 (remplaçant proposé) | 14, § 2 | sans objet | MOT-09, déjà prévu |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : le studio est un outil de l'administration ; le résultat (séances publiées) se lit déjà affiché ou imprimé (`exportEmploiDuTemps.js`) | — |
| **B. Connexion lente ou coupée** | le poids de la page est mesuré (EP-19) ; chaque verdict vient du serveur, donc **rien ne s'applique sans réseau** ; le lot reste en mémoire de session et **se conserve** si la connexion tombe, puis s'applique au retour ; en connexion lente, le verdict affiche un état « en cours » annulable | test Playwright avec le réseau coupé en cours de lot ; mesure « Slow 3G » écrite dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | poste de l'administration : la grille se projette ; le résultat s'imprime (PDF par classe existant) | — |

Aucun pays supposé : jours, créneaux, régimes, fériés et campus viennent de la configuration de l'école ; aucune devise ni outil de l'État.

## 8. Tests

- **Unitaires serveur** : `positions` (libre, refusée avec chaque code, forçable ; plafond de salles) ; `raisons` (chaque code de violation a une raison en français et en anglais) ; `lot` (tout ou rien : une séance refusée n'écrit aucune des autres ; concurrence : 409 si une séance a changé ; une notification par personne ; forçage sans justification refusé ; isolation entre écoles) ; `local` (profondeur 2, aucune carte qui force, classement par écart au publié).
- **Régression** : un déplacement par `PUT /affectations/:id` garde son comportement (409, forçage, notification) ; `enregistrerSeance` sans transaction extérieure est inchangé.
- **Parcours Playwright** : glisser-déposer à la souris ; au doigt (appui long) ; au clavier (annonces `aria-live` lues) ; lot annuler et rétablir ; forçage avec justification ; réseau coupé en cours de lot.
- **Banc des temps** (`bench/studio/`) : verdict de survol, verdict au dépôt, réarrangement local, sur les deux campus de `mesures.md` ; p50 et p95 ; résultats écrits dans la PR.
- **axe-core** sur la page du studio, grille et mode déplacement ouverts.

## 9. Étapes de livraison

Chaque étape est une PR de taille M au plus, avec fiche de session.

1. **Mesure et contrat** (S) : wrapper `verifier` côté client, `positions.js`, banc `bench/studio/`, mesure des temps de `validerAffectation` sur la grille d'une semaine ; **les seuils de la question 4 sont écrits ici**.
2. **Raisons et verdict** (M) : `raisons.js`, endpoint `/verifier`, surbrillance et verdict dans la grille (lecture seule, sans déplacer).
3. **Glisser-déposer et lot** (M) : `interaction` en import dynamique, lot en attente, annuler et rétablir, `lot.js` transactionnel, concurrence, journal.
4. **Clavier, tactile, accessibilité** (M) : mode déplacement, `aria-live`, appui long, tests de parcours et axe-core.
5. **Réarrangement local** (M) : `local.js`, cartes de changement, écart au publié.
6. **Noyau** (M, après MOT-14 E4) : même contrat branché sur `Deplacements` ; dépend de la décision du chef sur l'exposition du noyau (question 8).

## 10. Risques et retour arrière

- **La mesure peut montrer que la grille de positions est trop lente** : repli sur le préfiltre de `proposerCreneauxSeance` (3 salles confirmées), ou calcul au dépôt seulement ; la question 4 attend ce chiffre.
- **Chaîne de profondeur 2 trop pauvre** : elle propose peu ; le contrat est conçu pour le noyau (étape 6).
- **Lot appliqué en partie** : exclu par la transaction ; test dédié.
- **Retour arrière** : le studio est une page de plus et quatre routes ; rien dans les tables existantes ne change. Retirer la page et les routes suffit ; les séances écrites restent valides (même règles qu'avant).

## 11. Hors périmètre

- Scénarios copiés et comparés côte à côte (P-96, en attente du chef).
- La réoptimisation complète et le noyau lui-même (MOT-14) ; l'exposition du noyau en REST (E4).
- L'assistant en langage naturel (IAG-02, conception à part) : il réutilise le format de carte de ce plan.
- Le responsable de filière (question 1), l'arabe (UIX-04), la lecture de l'historique (route désactivée).
- Un déplacement qui touche des examens (`examens.js`) ou des réservations : la validation les voit comme occupations ; leur déplacement par le studio est une extension.
