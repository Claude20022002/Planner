# IAG-02 · Étape 2 (avenant) : propositions de séance par le lot du studio, sur le client simulé — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · bloc C (la planification et son studio), repris le 21 déc. 2026 |
| Plan parent | [IAG-02](iag-02-assistant-planification.md), visé par le chef le 21 déc. 2026 vers 19 h 30 ; **cet avenant change l'ordre de son § 9** |
| Branche | `etude/iag-02-etape-2` (plan) ; code sur `feat/iag-02-i2-propositions-lot` après le visa |
| Rédigé par | Claude Code, équipe « études et IA » de VS Code, le 2026-12-24 vers 14 h 35 |
| Ordre | **le chef retient une nouvelle étape 2** (message du 24 déc., vers 14 h 33 : « va pour la nouvelle étape 2, écris le plan ») ; le coordinateur de VS Code avait répondu A (le cache, § 9 du plan parent) à 14 h 32, en renvoyant B au chef |
| Taille | M (serveur seul) |
| **Validé** | **visé par le chef le 24 déc. 2026, vers 15 h 07** (« je valide tes propositions ») : questions 0 à 12 comme proposé ; le § 9 et la question 6 du plan parent sont corrigés en conséquence |

## 1. Objet et critère de « terminé »

**Objet.** Faire passer une demande écrite du planificateur par tout le tour de l'assistant, **de bout en bout sur le serveur, avec le client d'IA simulé** : aperçu exact de l'envoi, envoi hors transaction, intentions lues par le schéma fermé de l'étape 1, puis **propositions de séance au format des cartes du lot du studio** (déplacer, changer de salle, changer d'enseignant), chacune avec son verdict calculé en mémoire par l'évaluateur unique d'EDT-09. Ces propositions **n'écrivent rien** : elles entrent dans le lot du navigateur par « Ajouter au lot », puis s'appliquent par la route du lot qui existe déjà (`POST /api/studio-planification/lots`), qui revalide tout sous verrou. **Aucun fournisseur réel** n'est appelé, ni dans les tests ni sur une installation (§ 3, q. 8).

Ce que cette étape **ne fait pas** : le réajustement (une proposition qui dérangerait une autre séance n'est pas faite, sa raison est dite), le cache, le panneau à l'écran, le report, les disponibilités et les effectifs.

**Terminé quand** (chaque point a son test, § 8) :

1. `POST /api/assistant-planification/apercu` rend le **texte exact** qui partirait et son empreinte, **sans appeler le fournisseur ni consommer le quota** ; un nom d'étudiant bloque (journal `assistant_envoi_bloque`, sans le texte).
2. `POST /api/assistant-planification/message` n'envoie **que si l'empreinte reçue est celle de l'aperçu recalculé** (sinon 409, rien ne part) ; l'appel se fait **sans transaction ni verrou ouverts** (test avec un client simulé qui attend 5 s).
3. Les intentions `deplacer_seance`, `changer_salle`, `changer_enseignant` deviennent des **propositions au format de carte du lot** (`objet: "seance"`, `origine: "assistant"`, `seance: { id, avant }` avec `maj`, `apres`, `verdict`, `violations`), que **`validerCartes` accepte telles quelles** et que `appliquerLot` applique : prouvé par un test qui enchaîne message → proposition → `POST /lots`.
4. **Rien n'est écrit dans les données de l'école** par `/apercu` ni par `/message` : comptage identique d'`Affectation`, `HistoriqueAffectation`, `Notification`, `EnvoiEdt` avant et après ; seules s'écrivent la ligne d'usage et l'événement du journal.
5. Une proposition n'est faite que si elle est **sans violation bloquante** ; sinon la réponse dit pourquoi, par les codes et libellés du catalogue d'EDT-03 ; **aucune proposition forcée**.
6. Une séance **hors de la portée** du compte, **passée ou du jour**, au statut `realise`, `annule` ou `a_reprogrammer`, **dont l'appel est commencé**, ou qui a une **demande de report en cours**, n'est jamais proposée ; la réponse le dit (sans dire si une séance hors portée existe).
7. **Aucun nom d'étudiant ne part**, les séances partent sous forme de **repères** (`SEA-1`), jamais par leur identifiant, leur cours, leur salle ou leur date ; un repère inventé par le modèle est rejeté.
8. La route est **éteinte par défaut** (§ 3, q. 7) ; le quota par compte et par jour tient ; l'usage s'écrit dans `UsageIaQuiz` (nature `assistant`).
9. `docs/envois-sortants.md` (EP-13) dit les deux champs nouveaux de l'envoi ; `resumeEnvois.js` montre l'envoi au démarrage quand la route est allumée.

## 2. Ce qui existe

Lu sur `origin/main` (`5dc6e475`) le 24 déc.

| Fait | Preuve |
|---|---|
| **Étape 1 d'IAG-02 sur `main`** (#590) : liste fermée et schéma des intentions, consigne fixe anti-injection, pseudonymisation (repères `ENS`, `GRP`, `FIL`, détecteur de noms d'étudiants, demande plafonnée à 2 000 caractères), envoi qui refuse une transaction, annuaire sans coordonnées | `backend/services/assistantPlanification/intentions.js`, `consigne.js`, `pseudonymiser.js:19`, `:103`, `envoi.js`, `annuaire.js` |
| L'intention `deplacer_seance` porte **un identifiant entier** de séance (`seance: 123`) ; le modèle ne reçoit pourtant **aucun extrait de l'emploi du temps** (plan parent, § 4, « Jamais envoyé ») : il ne peut pas connaître cet identifiant | `intentions.js` (`idSeance`), `consigne.js` (exemple `"seance":123`) |
| `preparerEnvoi` rend l'aperçu et la table des repères **en mémoire**, sans état gardé entre deux requêtes ; `envoyerAuFournisseur` rend l'événement `assistant_envoi_ia` (nombres et repères, jamais le texte) | `envoi.js` |
| **Aucune route** de l'assistant : seul le client simulé (`definirClientIa`) l'appelle, dans les tests | `backend/services/ia/client.js:115` ; `backend/app.js` (aucune route `assistant-planification`) |
| **Lot du studio côté serveur (E3a, #653)** : `validerCartes` n'accepte que `objet = "seance"` et les types `deplacer`, `changer_salle`, `changer_enseignant` ; chaque carte porte `seance.avant` (placement et `maj`) et `apres` ; **les champs en plus sont ignorés** | `backend/services/planning/studio/lots.js:24`, `:48` |
| `appliquerLot` : une transaction `READ COMMITTED`, séances sous verrou, **portée de chaque séance** (`planning.ecrire`), forçage réservé à `planning.forcer`, **409 `version_changee`** si `maj` a bougé, verdict rejoué sur le jeu des semaines de destination, 422 `lot_refuse` avec les raisons d'EDT-03, écriture par `enregistrerSeance` | `lots.js:191` |
| **Lot côté navigateur (E3b, #654, pas encore sur `main`)** : `carteDepuisPose(seance, voulu, { origine })` bâtit la carte ; `origine` vaut `"main"` par défaut | `frontend/src/components/studio-planification/lotStudio.js:53` (branche `feat/edt-09-e3b-ecrans`) |
| **Jeu complet de la semaine** et **évaluateur unique** : `jeuCompletDeLaSemaine(date)` (identifiants, heures, nombres ; aucun nom), `evaluerPose(index, pose)` ; `jeuFinal` remplace les séances du lot par leurs poses | `backend/services/planning/studio/jeuComplet.js:52` ; `shared/planning/verdict/contexte.js:114` ; `lots.js:112` |
| Portée d'un objet pour un droit : `objetDansPortee(user, couples, droit)` | `backend/services/habilitations/portee.js:69` |
| « Matin » et « après-midi » : une règle existe déjà, **un créneau qui commence à 12 h 30 ou après est l'après-midi** (constante, pas un réglage de l'école) | `backend/services/moteur/contraintes/compilation.js:15` ; `generation/timefold/probleme.js:37` |
| Ordre des salles de l'assistant de créneaux (non IA) : salle actuelle, même campus, capacité croissante | `backend/services/planning/assistant.js:95` et suivantes |
| Gardes à lire soi-même : appel commencé (`AppelSeance`), demande de report en cours (`STATUTS_EN_COURS` : `en_attente`, `a_confirmer`, `a_reprogrammer`) | `backend/services/presences/appel.js:119` ; `backend/controllers/demandeReportController.js:21` |
| Quotas d'IA par nature et par 24 heures, comptés dans `UsageIaQuiz` (`nature` est un `STRING(20)` : une nature nouvelle n'est pas une migration) | `backend/services/studio/iaGeneration.js:23-39` ; `backend/models/studio.js:166` |
| Envoi déclaré : section « Assistant de planification par IA (IAG-02, pas encore activé) » ; registre : T-24 | `docs/envois-sortants.md:45` ; `docs/conformite/registre-traitements.md:50`, `:205` |
| **Interrupteur par école (QJE-16)** : n'existe pas ; aujourd'hui la clé du serveur allume l'IA pour toutes les écoles | `docs/plan/modules/IAG-ia.md` |

**Ce qui gêne.** (1) Le modèle ne peut pas désigner une séance par son identifiant (q. 1). (2) « Jeudi » ne se résout pas sans savoir de quelle semaine on parle (q. 2). (3) Le plan parent signe toutes les cartes (q. 6 du parent) ; pour une carte de séance, la route du lot revalide déjà tout (q. 4). (4) Aucun interrupteur par école (q. 7).

## 3. Questions et réponses

Propositions de l'auteur. Les questions 1, 2, 7 et 8 touchent ce qui part chez le fournisseur ou l'allumage : elles sont **au chef**.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 0 | **Ordre du plan parent** (avenant). | **nouvelle étape 2** (ce plan) ; le reste glisse d'un cran : 3 cache et périmètre (ancienne 2), 4 report et panneau minimal (ancienne 3, qui montre aussi les propositions de ce plan), 5 panneau complet, 6 réajustement, 7 disponibilités, 8 effectif, 9 « À signaler » et conseil, 10 pièces jointes, **11 propositions de séance avec réajustement et verrou** (ce qui reste de l'ancienne 10). Le § 9 du plan parent est corrigé dans un commit à part, **après** le visa de cet avenant | message du chef, 24 déc. vers 14 h 33 (« va pour la nouvelle étape 2 ») ; numérotation visée le 24 déc., 15 h 07 | tout |
| 1 | **Comment le modèle désigne-t-il une séance ?** Il ne voit aucun emploi du temps. | **la séance choisie dans le studio** : le navigateur envoie au serveur, avec la demande, **au plus 5 identifiants de séances choisies** (`contexte.seances`) ; le serveur vérifie la portée de chacune et leur donne un **repère** `SEA-1`, `SEA-2` ; le message au fournisseur dit seulement « Séances choisies : SEA-1 (séance) », **sans cours, salle, date ni enseignant**. L'intention porte `"seance": "SEA-1"` (le champ entier de l'étape 1 devient un repère) ; un repère inconnu est rejeté par la règle des jetons connus de l'étape 1. **Sans séance choisie**, une demande de déplacement donne la question « Choisissez la séance dans le studio ». Trouver une séance par sa description (« le TD de réseaux de mardi ») attend l'étape 4 (`resoudre.js`) | comme proposé (24 déc., 15 h 07) | E2 |
| 2 | **De quelle semaine parle « jeudi » ?** | ajouter au message la **semaine affichée** dans le studio (« Semaine affichée : du AAAA-MM-JJ au AAAA-MM-JJ », lundi et dimanche), en plus de la date du jour et de l'année déjà envoyées ; c'est **un champ nouveau de l'envoi**, déclaré dans `docs/envois-sortants.md` ; une date hors de l'année de l'école est refusée par le serveur ; un jour sans date et sans semaine affichée donne une question | comme proposé (24 déc., 15 h 07) | E2 |
| 3 | **Combien de propositions, dans quel ordre ?** | **au plus 3 par intention**, sans violation bloquante ; pour `deplacer_seance` : chaque créneau de la date et de la période demandées (toute la journée si la période manque), d'abord **dans la salle actuelle**, puis dans les autres salles dans l'ordre de l'assistant de créneaux (même campus, capacité croissante) ; classées par **même salle d'abord, puis plus petit écart d'heure** avec la place d'origine ; pour `changer_salle` : même date et même créneau, autres salles, même ordre ; pour `changer_enseignant` : **seulement avec un repère `ENS`** cité, une proposition ou un refus avec sa raison ; sans repère, la question « Quel enseignant ? » (les remplaçants viennent avec le geste « absence », plan parent q. 39) | comme proposé (24 déc., 15 h 07) | E2 |
| 4 | **Signer les propositions de séance ?** Le plan parent (q. 6) signe toutes les cartes (HMAC, durée de vie courte). | **pas de signature pour une carte de séance** : elle ne s'applique que par `POST /lots`, qui revérifie le droit, la portée, la version (`maj`, 409) et le verdict sous verrou ; une carte modifiée dans le navigateur n'obtient rien de plus qu'un geste à la main. **La signature reste** pour les cartes de disponibilité et d'effectif, qui passeront par la route propre de l'assistant (étapes 7 et 8). Écart avec la q. 6 du parent, à noter dans son § 3 avec le commit de la q. 0 | comme proposé (24 déc., 15 h 07) | E2 |
| 5 | **« Matin » et « après-midi ».** | reprendre **la règle qui existe** (`APRES_MIDI` de `compilation.js` : un créneau qui commence à 12 h 30 ou après est l'après-midi), importée et non recopiée, pour qu'il n'y ait qu'une définition ; la période choisie est **dite dans la réponse** (« jeudi après-midi : créneaux de 14 h et de 16 h ») pour que le planificateur la corrige. En faire un réglage de l'école (EP-5) est une fonction à part, pour tout Planner | comme proposé (24 déc., 15 h 07) | E2 |
| 6 | **Garder la trace de l'origine « assistant » à l'application ?** | **pas dans cette étape** : `POST /lots` ignore `origine` et ne change pas (il appartient au studio) ; `HistoriqueAffectation` garde déjà le lot et l'auteur. Inscrire l'origine dans l'historique se demande au studio par un avenant d'EDT-09, avec le reste des champs de l'assistant (`groupe`, `revue`, plan parent q. 6) | comme proposé (24 déc., 15 h 07) | — |
| 7 | **Interrupteur, tant que QJE-16 n'existe pas.** | une variable du serveur **`ASSISTANT_PLANIFICATION_ACTIF`**, **`non` par défaut** et sur toute installation ; route éteinte : **403** `ASSISTANT_NON_ACTIVE` (« non activé par votre école », état du panneau, plan parent q. 27) ; même allumée, sans fournisseur configuré (`estConfigure()`) : **503**. Déclarée dans `.env.example`, `docs/envois-sortants.md` et `resumeEnvois.js`. QJE-16 la remplacera par un réglage par école | comme proposé (24 déc., 15 h 07) | E2 |
| 8 | **Essai avec DeepSeek** (permis par le chef le 21 déc. sur données fictives seules). | **aucun dans cette étape** : la PR se prouve sur le client simulé seul, et la variable reste à `non` partout ; l'essai sur l'école de démonstration fictive se fait à l'étape 4, avec le panneau et le banc des cinquante phrases (plan parent q. 51), après la relecture de l'envoi par l'équipe 6 | comme proposé (24 déc., 15 h 07) | E2 |
| 9 | **Droit de la route.** | `exigerDroit("planning.ecrire")` (demander à l'assistant exige d'écrire, plan parent § 1) ; chaque séance choisie passe `objetDansPortee(user, couples, "planning.ecrire")`, comme dans `appliquerLot` ; hors portée : **404**, même réponse qu'une séance inexistante ; la direction (lecture seule) n'a pas cette route ; jamais `requireAdmin` | comme proposé (24 déc., 15 h 07) | E2 |
| 10 | **Quota.** | nature `assistant`, `IA_ASSISTANT_PAR_JOUR` (**20 par défaut**, le chiffre du test du plan parent, § 8), compté sur 24 heures par compte comme `iaGeneration.js` ; seul `/message` le consomme, `/apercu` jamais ; un envoi bloqué ne compte pas. La ligne d'usage s'écrit **après** la réponse du fournisseur, hors de toute transaction ; deux messages simultanés peuvent dépasser d'un : accepté, le limiteur de débit de l'API s'applique | comme proposé (24 déc., 15 h 07) | E2 |
| 11 | **Aperçu puis envoi, sans état gardé sur le serveur.** | `/apercu` rend le texte et son **empreinte** (SHA-256 du système et du message) ; `/message` reçoit la même demande, le même contexte et l'empreinte, **recalcule** l'aperçu et refuse (409 `apercu_change`) s'il diffère (un enseignant renommé entre-temps, par exemple). La table repère → personne ou séance vit le temps de la requête, jamais au-delà ; rien n'est gardé entre les deux appels | comme proposé (24 déc., 15 h 07) | E2 |
| 12 | **Une proposition qui dérangerait une autre séance.** | **elle n'est pas faite** : la position est écartée, et si aucune ne reste, la réponse donne les raisons comptées par code (catalogue d'EDT-03 : « 4 créneaux écartés : salle prise (3), groupe occupé (1) ») ; le réajustement vient à l'étape 6 | comme proposé (24 déc., 15 h 07) | E2 |

## 4. Solution

**Principe.** Le serveur fait le tour complet du plan parent (q. 21), réduit aux trois intentions de séance : (1) droit, interrupteur, quota ; (2) pseudonymiser la demande et les séances choisies ; (3) aperçu exact ; (4) **appel au fournisseur hors transaction** ; (5) schéma fermé ; (6) résoudre les repères, la date et la période ; (7) **verdict en mémoire** sur le jeu complet de la semaine de destination ; (8) propositions au format de carte du lot. La seule écriture dans les données de l'école reste « Appliquer » du lot, par la route du studio.

```mermaid
sequenceDiagram
    participant P as Planificateur (studio)
    participant N as Navigateur
    participant S as Serveur (assistantPlanification)
    participant I as Fournisseur d'IA (simulé)
    participant L as Route du lot (E3a)
    P->>N: choisit TD Réseaux, écrit « mets-la jeudi après-midi »
    N->>S: POST /apercu {demande, contexte: {seances: [id], semaine}}
    S->>S: droit, interrupteur, portée de la séance, repères ENS / SEA, détecteur d'étudiants
    S-->>N: texte exact qui partirait + empreinte (aucun appel, aucun quota)
    P->>N: Envoyer
    N->>S: POST /message {même demande, même contexte, empreinte}
    S->>S: quota ; aperçu recalculé = empreinte ? sinon 409
    Note over S,I: aucune transaction ni verrou de base ouverts
    S->>I: genererJson (consigne fixe, demande pseudonymisée)
    I-->>S: {"intentions":[{"type":"deplacer_seance","seance":"SEA-1","date":"…","periode":"apres_midi"}]}
    S->>S: schéma fermé ; SEA-1 → séance ; jeudi après-midi → créneaux
    S->>S: jeu complet de la semaine, evaluerPose par position (mémoire seule)
    S->>S: usage (nature assistant), journal assistant_envoi_ia
    S-->>N: propositions au format de carte (origine assistant) + raisons des positions écartées
    P->>N: Ajouter au lot (E3b), puis Appliquer
    N->>L: POST /api/studio-planification/lots {cartes}
    L-->>N: revalidé sous verrou, écrit (ou 409, 422 avec raisons)
```

### Ce qui part chez le fournisseur (complément au § 4 du plan parent)

| Champ | Contenu | Nouveau ? |
|---|---|---|
| consigne système | texte fixe ; l'exemple de `deplacer_seance` passe à `"seance":"SEA-1"` | modifié |
| date du jour, bornes de l'année | dates ISO | non |
| **semaine affichée** | deux dates ISO (lundi, dimanche) | **oui** (q. 2) |
| repères cités | `ENS-1 (enseignant)`, `GRP-1`, `FIL-1`, et **`SEA-1 (séance)`** | **`SEA` nouveau** (q. 1) |
| demande | pseudonymisée, détecteur passé, 2 000 caractères au plus | non |

**Jamais envoyé** (inchangé et précisé) : l'identifiant, le cours, la salle, la date, le créneau ou l'enseignant d'une séance choisie ; le jeu de la semaine ; les verdicts ; les propositions.

### La réponse de `/message`

```json
{
  "intentions": [{ "type": "deplacer_seance", "seance": "SEA-1", "date": "2027-01-14", "periode": "apres_midi" }],
  "propositions": [{
    "objet": "seance", "type": "deplacer", "origine": "assistant",
    "seance": { "id": 4217, "avant": { "date_seance": "2027-01-12", "id_creneau": 3, "id_salle": 12, "id_user_enseignant": 88, "maj": "2027-01-05T09:14:02.000Z" } },
    "apres": { "date_seance": "2027-01-14", "id_creneau": 7 },
    "verdict": "possible", "violations": [],
    "pour": "deplacer_seance:SEA-1", "rang": 1, "periode_lue": { "date": "2027-01-14", "creneaux": [7, 8] }
  }],
  "ecartees": [{ "pour": "deplacer_seance:SEA-1", "raisons": [{ "code": "conflit_salle", "nombre": 3 }] }],
  "questions": [],
  "reperes": { "SEA-1": { "type": "seance", "id": 4217 }, "ENS-1": { "type": "enseignant", "id": 88 } }
}
```

Données fictives. `reperes` ne sert qu'au navigateur de la personne autorisée, pour remplacer les repères par les libellés **au moment d'afficher** (plan parent q. 24) ; il ne contient que des identifiants de son école et de sa portée. `id` de la carte est laissé au lot du navigateur (`carteDepuisPose`). Le format est celui de `lots.js` et de `lotStudio.js` : **un test de cohérence** échoue si le lot change ses champs.

### Composants

```mermaid
flowchart LR
    R[routes/assistantPlanificationRoutes.js<br/>planning.ecrire, interrupteur] --> C[controllers/assistantPlanificationController.js]
    C --> T[tour.js<br/>aperçu, empreinte, quota, usage, journal]
    T --> SEA[contexteSeances.js<br/>portée, gardes, repères SEA]
    T --> PSE[pseudonymiser.js, envoi.js<br/>étape 1]
    PSE --> CLI[ia/client.js<br/>simulé dans les tests]
    T --> RES[periode.js<br/>date, semaine, matin / après-midi]
    RES --> PRO[propositions.js<br/>positions, evaluerPose, tri, au plus 3]
    PRO --> JEU[studio/jeuComplet.js, lots.js jeuFinal<br/>EDT-09]
    PRO --> CAR[format de carte du lot]
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/assistantPlanification/contexteSeances.js` | créé | séances choisies : lecture, portée `planning.ecrire`, gardes (passée ou du jour, statut, appel commencé, report en cours), repères `SEA` | ≤ 150 |
| `backend/services/assistantPlanification/periode.js` | créé | date dans l'année et la semaine affichée, créneaux d'une période (règle `APRES_MIDI` importée), régime du groupe | ≤ 100 |
| `backend/services/assistantPlanification/propositions.js` | créé | positions candidates, verdict en mémoire (`evaluerPose`, `jeuFinal`), tri, au plus 3, raisons des positions écartées, format de carte | ≤ 250 |
| `backend/services/assistantPlanification/tour.js` | créé | `apercu` et `message` : interrupteur, quota, empreinte, envoi, usage, journal | ≤ 200 |
| `backend/services/assistantPlanification/intentions.js` | modifié | `seance` devient un repère `SEA-n` ; les jetons connus comprennent `SEA` | ±10 |
| `backend/services/assistantPlanification/consigne.js` | modifié | repères de séance, semaine affichée, exemple `"seance":"SEA-1"` | ±10 |
| `backend/services/assistantPlanification/pseudonymiser.js` | modifié | repères `SEA` reçus du contexte (jamais tirés du texte) | ±15 |
| `backend/controllers/assistantPlanificationController.js`, `backend/routes/assistantPlanificationRoutes.js` | créés | `POST /api/assistant-planification/apercu` et `/message` ; corps JSON borné (demande 2 000 caractères, 5 séances) | ≤ 120, ≤ 30 |
| `backend/app.js` | modifié | montage de la route | +2 |
| `backend/services/envois/resumeEnvois.js` | modifié | ligne de l'assistant quand la variable est à `oui` | +10 |
| `backend/.env.example` | modifié | `ASSISTANT_PLANIFICATION_ACTIF=non`, `IA_ASSISTANT_PAR_JOUR=20` | +4 |
| `docs/envois-sortants.md` | modifié | section IAG-02 : semaine affichée, repères de séance, interrupteur | +8 |
| `backend/tests/assistantPlanification/*.test.js` | créés | § 8 | — |
| `docs/plan/modules/IAG-ia.md` | modifié | ligne IAG-02 : étape 2 | +1 |

Aucun fichier du studio (`services/planning/studio/*`, `frontend/src/components/studio-planification/*`) n'est modifié : ils sont lus et appelés seulement.

## 6. Données et migration

**Aucune migration.** Aucune table nouvelle : l'usage va dans `UsageIaQuiz` (nature `assistant`, chaîne), le journal dans les deux événements déjà ajoutés à l'étape 1 (`assistant_envoi_ia`, `assistant_envoi_bloque`). Les propositions ne sont gardées nulle part sur le serveur : elles vivent dans le lot du navigateur. Une base qui a des données n'est pas touchée.

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12)** : une base par école ; les séances choisies, l'annuaire et le jeu de la semaine ne se lisent que dans l'école de la requête ; un test sur deux écoles aux identifiants identiques montre qu'une séance d'une autre école n'est ni repérée ni proposée.
- **Droits** : `planning.ecrire` et la portée de chaque séance, comme le lot ; 404 hors portée ; aucune proposition forcée ; `POST /lots` reste le seul chemin qui écrit, avec ses propres contrôles.
- **Données** : aucun nom d'étudiant (détecteur de l'étape 1, inchangé) ; les séances partent par repère seulement ; la semaine affichée est le seul champ de date ajouté ; l'aperçu montre tout ce qui part.
- **Pas de transaction pendant l'appel** : `tour.js` lit le contexte et l'annuaire **avant**, sans transaction ; l'appel ; puis le jeu de la semaine et le verdict, en lecture simple. Le test du client lent le prouve (aucune connexion prise pendant l'attente).
- **Injection** : la sortie du modèle passe par le schéma fermé ; un repère `SEA` qui n'a pas été donné est rejeté ; le pire cas est une proposition à tort, que le planificateur n'ajoute pas au lot, et que le lot revalide de toute façon.
- **Abus et coût** : interrupteur à `non`, quota par compte, limiteur de l'API, corps borné ; `/apercu` ne coûte rien chez le fournisseur.
- **Relecture** : l'équipe 6 (sécurité) relit l'envoi au fournisseur et les droits avant la PR (consigne du coordinateur, 24 déc.).
- **EP-13** : l'envoi est déclaré, réglable, éteint par défaut, montré au démarrage quand il est allumé.
- **EP-5** : aucune heure nouvelle écrite en dur (la règle de 12 h 30 existe déjà, q. 5) ; dates et créneaux viennent de l'école.
- **EP-11** : les textes de la réponse (raisons, questions) sont des codes et le catalogue d'EDT-03 ; leurs traductions vivent dans le navigateur, avec le panneau (étape 4).

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** ; rien n'y teste le type d'établissement.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-93 | 16, § 6 | **appliquée** | une proposition attend « Ajouter au lot », puis « Appliquer » ; rien n'est écrit avant |
| P-90 | 16, § 6 | **appliquée** | positions écartées et refus par les codes du catalogue d'EDT-03 |
| R16 | 14, § 2 | **appliquée en partie** | interrupteur du serveur à `non` par défaut, en attendant celui de l'école (QJE-16) |
| M3 | 14, § 3 | **appliquée** | le lot revalide sous verrou ; aucun forçage |
| M5, M6 | 14, § 3 | **appliquées** | isolation testée ; envoi déclaré et précédé d'un aperçu exact |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : outil de la planification ; une séance appliquée se lit comme avant | — |
| **B. Connexion lente ou coupée** | serveur seul dans cette étape ; une coupure entre l'aperçu et l'envoi ne laisse rien à moitié fait (rien n'est écrit) ; le poids du panneau se mesure à l'étape 4 | test : `/message` sans `/apercu` préalable ne change rien dans les données |
| **C. Ordinateur et projecteur (C1), ou rien (C2)** | sans objet dans cette étape (aucun écran) | — |

## 8. Tests

Client simulé seulement (`definirClientIa`), qui enregistre chaque envoi.

- **Aperçu et empreinte** : `/apercu` n'appelle pas le client et ne compte pas dans le quota ; `/message` avec une empreinte différente (enseignant renommé entre les deux) : 409, zéro envoi ; avec la bonne : un envoi, **identique à l'aperçu à l'octet**.
- **Aucun nom ne part** : les formes du test de l'étape 1, plus une séance choisie dont le groupe porte un nom d'étudiant fictif : rien de la séance ne part (ni cours, ni salle, ni date) ; seul `SEA-1` figure dans l'envoi.
- **Repères** : `SEA-3` rendu par le modèle sans avoir été donné : rejeté, une question à la place ; `"seance": 4217` (entier) : rejeté.
- **Sans transaction** : client simulé qui attend 5 s ; aucune connexion prise ni transaction ouverte pendant l'attente (même patron que le test de l'étape 1).
- **Propositions** : sur un jeu fictif connu, `deplacer_seance` jeudi après-midi rend les 3 positions attendues, dans l'ordre (même salle, puis écart d'heure) ; une position qui dérange une autre séance n'apparaît pas ; aucune position : raisons comptées par code ; `changer_salle` : salles libres et assez grandes seulement ; `changer_enseignant` avec `ENS-1` indisponible : refus avec `enseignant_indisponible` ; sans repère : question.
- **Période** : un créneau à 12 h 30 compte pour l'après-midi (la règle importée, pas recopiée) ; date hors de l'année : question ; jour sans semaine affichée : question.
- **Gardes** : une proposition est refusée, avec sa raison, pour une séance passée, du jour, `realise`, `annule`, `a_reprogrammer`, dont l'appel est commencé, ou avec une demande de report `en_attente`, `a_confirmer` ou `a_reprogrammer` : **un test par garde**.
- **Droits** : sans `planning.ecrire` : 403 ; séance hors portée : 404, même corps qu'une séance inexistante ; direction en lecture seule : 403 ; deux écoles aux identifiants identiques : aucune lecture croisée.
- **Branché sur le lot** : la proposition rendue, complétée de son `id` comme le fait `carteDepuisPose`, passe `validerCartes` puis `appliquerLot` (base d'intégration MySQL 8.4) ; la même proposition après une modification de la séance : 409 `version_changee` ; **test de cohérence** des champs avec `lots.js` (`CHAMPS`, `TYPES`).
- **Rien n'est écrit** : comptages d'`Affectation`, `HistoriqueAffectation`, `Notification`, `EnvoiEdt` identiques avant et après `/apercu` et `/message` ; seuls `UsageIaQuiz` (+1) et le journal (+1) changent.
- **Interrupteur et quota** : variable absente ou `non` : 403 `ASSISTANT_NON_ACTIVE`, zéro envoi ; `oui` sans fournisseur : 503 ; 21ᵉ message en 24 heures : 429 ; un envoi bloqué ne compte pas.
- **Les tests mordent** : retirer la garde d'appel commencé, le contrôle d'empreinte ou le rejet des repères inventés fait échouer leurs tests (preuve dans la fiche de session).

## 9. Étapes de livraison

Une PR de taille M, sur `feat/iag-02-i2-propositions-lot`, en trois commits au moins : (a) repères de séance, période et propositions, tests unitaires sur un jeu fictif ; (b) tour, routes, interrupteur, quota, usage, journal, tests d'intégration ; (c) envois déclarés et `resumeEnvois.js`. Relecture de l'équipe 6 avant la PR. Puis, dans un commit à part sur la branche du plan, le § 9 et la q. 6 du plan parent (q. 0 et 4).

**Dépendances** : E3a (#653, sur `main`) pour la route du lot ; E2 d'EDT-09 (jeu complet, sur `main`). **E3b (#654) n'est pas une dépendance** : le test « branché sur le lot » passe par la route du serveur ; l'ajout au lot du navigateur se montre à l'étape 4, avec le panneau.

## 10. Risques et retour arrière

- **Le modèle choisit la mauvaise séance** : il ne peut désigner que les séances choisies à l'écran (repères) ; tout le reste est rejeté.
- **Proposition périmée** : la séance a bougé entre la proposition et « Appliquer » : 409 du lot, la carte le dit ; rien n'est écrit.
- **Le format du lot change** (E3b, E4) : le test de cohérence échoue ; l'assistant suit le studio.
- **La semaine affichée en dit trop** : deux dates, aucune donnée de l'école ; si le chef refuse (q. 2), un jour sans date donne une question.
- **Allumage par erreur** : la variable est à `non` partout, aucune clé de fournisseur n'est sur une installation d'essai qui copie le référentiel de l'école ; `resumeEnvois.js` dit au démarrage si la route est allumée.
- **Retour arrière** : retirer le montage de la route dans `app.js` ; aucune migration, aucune donnée à défaire.

## 11. Hors périmètre

- Le réajustement (étape 6), le cache (étape 3), le report (étape 4), le panneau à l'écran (étapes 4 et 5), les disponibilités et les effectifs (étapes 7 et 8), « À signaler » (étape 9), les pièces jointes (étape 10).
- Trouver une séance par sa description (étape 4, `resoudre.js`) ; les remplaçants d'un enseignant (geste « absence »).
- L'interrupteur par école (QJE-16), le fournisseur et la conformité (QJE-07), tout essai avec un fournisseur réel.
- L'origine « assistant » dans l'historique des séances (avenant d'EDT-09, q. 6).
