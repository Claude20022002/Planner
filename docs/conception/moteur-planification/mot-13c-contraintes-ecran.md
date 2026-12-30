# MOT-13c · Modifier, voir et mesurer les contraintes de l'école — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) (13c) et [ADM](../../plan/modules/ADM-administration.md) (ADM-02c, fusionnée) · bloc C du pilote (7 déc. 2026) · conception seule |
| Branche | `etude/mot-13c-contraintes` |
| Rédigé par | la session Claude Code de RLufwa, le 2026-12-07 |
| Taille | M + M + L (trois étapes : c1 M, c2 M, c3 par modèle) |
| **Validé** | **par le chef, le 22 déc. 2026 vers 10 h 43** (outil de questions), **pour les étapes c1 et c2** ; c3 attend la réponse à la question 12. La [vision du studio](../emploi-du-temps/studio-planification.md) est **visée sous réserve (7 déc.)** ; ce plan en reprend les § 3.11 et 6.3. **Question 12 (modèles de contraintes) : restée ouverte par le chef** ; la question 13 (modifier une contrainte à venir) est acceptée |
| **Relecture du coordinateur (8 déc.)** | **au chef** (taille M + M + L, questions 1, 5 et 7 = choix de produit). Les trois remarques sont intégrées : une seule date d'effet par version (§ 4.1), droits nommés d'ADM-01 (§ 3 q.9, § 7), `main` fusionné dans la branche avant la fusion. Le fond des § 2 et des corrections est vérifié exact. |

## 1. Objet et critère de « terminé »

**Demande du chef (7 déc.)** : l'onglet « Règles de génération » (`/gestion/configuration`) manque de **quatre choses** : (1) **modifier** une contrainte ; (2) **voir celles qui commencent plus tard** ; (3) **voir leurs effets** ; (4) **d'autres modèles**, à préciser avec des exemples.

**Terminé quand**, pour chaque manque :

1. **Modifier** : « Modifier » sur une contrainte en vigueur ou à venir rouvre l'assistant déjà rempli ; le brouillon et l'aperçu montrent **un seul changement « avant → après »** ; à l'application, le serveur reçoit un retrait et un ajout dans la **même version**, comme aujourd'hui.
2. **À venir** : une section sous la liste montre les contraintes dont la date de début est postérieure à aujourd'hui, avec « À partir du… », et celles qui **prendront fin** (« Retirée à partir du… »). Chacune se modifie ou se retire.
3. **Effets** : pour une contrainte (en cours de saisie, en vigueur ou à venir), l'écran dit **combien de séances du planning actuel elle touche**, avec jusqu'à cinq exemples ; après une génération, le rapport montre le bilan « respectée / non respectée N fois » des contraintes de l'école.
4. **Modèles** : au plus **trois** modèles nouveaux dans la première série, choisis par le chef (question 5) ; chacun a sa phrase, son contrôle, son calcul dans le solveur et son bilan.

## 2. Ce qui existe

Lu dans le code de `main` (`86900605`).

| Fait | Preuve |
|---|---|
| L'onglet crée et retire une contrainte par un **brouillon**, un aperçu, puis « Appliquer » ; une ligne en vigueur n'a que « Retirer » ou « Garder » | `frontend/src/components/configuration/ListeContraintes.jsx:72-73`, `BarreBrouillon.jsx`, `FenetreApercu.jsx` |
| Le brouillon sait déjà **retirer une contrainte en vigueur** (`retirer`) **et en ajouter** (`contraintes`) dans la même version | `components/configuration/brouillon.js:35-45`, `:58-69` (`corpsDe`) |
| L'assistant s'ouvre **à vide** : `ouvrir()` n'a pas de paramètre ; la contrainte du serveur n'a pas de fonction inverse de `pourLeServeur` | `useAssistant.js:21` ; `contraintes.js:63` |
| Une contrainte est **immuable** : une nouvelle version la retire (`retire_id`) et en ajoute une autre | `backend/services/moteur/contraintes/enVigueur.js:3-8` ; `mot-13-contraintes-declarees.md` § 6 (I-D5) |
| **La date d'une contrainte est celle de sa version** (`date_effet`) ; la table n'a ni date de début propre, ni date de fin, ni colonne « actif » | `enVigueur.js:21-29` ; migration 0080 |
| `GET /api/moteur/contraintes?date=` rend les contraintes **en vigueur à une date** ; l'écran l'appelle sans date | `moteurContraintesController.js:22-25` ; `configurationApi.js:30-31` |
| `lireLignesDeContraintes` lit **toutes** les lignes des versions appliquées, y compris celles à date future ; `contraintesEnVigueur` filtre | `enVigueur.js:21-29`, `:31-45` |
| L'écran ne montre pas les contraintes à date future : « l'historique la montre » ; l'historique les classe « prévue » mais ne détaille que des **nombres** (`compteDe`) | `ListeContraintes.jsx:4` ; `historique.js:10-14`, `:31-38` |
| Le serveur refuse de retirer une contrainte qui n'est pas **en vigueur à la date d'effet** de la nouvelle version | `versionsContraintes.js:37-41` |
| Effet avant calcul : **contrôle de place** (manques par groupe ou type de salle, contraintes en cause) et avertissements (`plage_sans_effet`, contradictions) ; **aucun nombre de séances touchées** | `contraintes/place.js` ; `verification.js` ; `configuration.regles.fr.js:147` |
| Effet après calcul : `bilanDesContraintes` rend, **par contrainte**, `respectee`, `non_respectee` (avec `fois` et au plus 5 exemples) ou `sans_effet` ; le serveur le met dans `rapport.contraintes` | `contraintes/bilan.js:1-12`, `:141-157` |
| Le rapport de génération **n'affiche plus** les contraintes du solveur (choix écrit en tête du composant) | `frontend/src/components/generation/RapportGeneration.jsx:37` |
| `bilanDesContraintes` lit un **problème de génération** (`probleme.creneaux`, `probleme.lecons`) et des placements de **semaine type**, pas des séances datées | `bilan.js:14-29`, `:141` |
| Six modèles : plage interdite, plage à éviter, moment de la journée, plafond par jour, répartition, ensemble ou séparé ; ils couvrent **22 des 134 règles** du catalogue | `contraintes/gabarits.js:30-110` ; `docs/plan/modules/MOT-moteur.md` |
| Le catalogue dit pour chaque règle son **état aujourd'hui** (`solveur`, `absent`) : « Éviter les trous » (`HOR.REGLE.TROUS`) est déjà active au solveur par défaut ; « Durée de la pause du midi » (`HOR.GRILLE.PAUSE_MIDI`), « Préférence pour les cours regroupés » (`PRF.ENS.REGROUPES`) sont **absentes** | `docs/conception/moteur-planification/catalogue/HOR.md` |
| L'écran est en français et en anglais ; **l'arabe est absent** de `configuration.*` | `frontend/src/i18n/ressources/configuration.regles.fr.js` ; `frontend/src/i18n/index.js:23-29` |
| axe-core couvre déjà l'onglet (parcours EN, 390 px, sombre) | `frontend/tests/parcours/configurationRegles.spec.cjs` |

### Ce qui gêne

1. « Modifier » n'est pas un geste de l'écran : l'assistant ne sait pas partir d'une contrainte existante.
2. Une contrainte à venir n'est visible nulle part en détail : aucune route ne la rend, seule la liste de **versions** montre des comptes.
3. **Aucun calcul ne sait dire combien de séances actuelles une contrainte touche** : le bilan travaille sur la semaine type d'un problème, les séances du planning sont datées.
4. Le rapport cache le bilan alors que le serveur le calcule.

## 3. Questions et réponses

Aucun chiffre ni aucun modèle n'est supposé.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Modifier = retirer + ajouter, montré comme un seul changement.** L'historique d'une version affichera « 1 retrait · 1 contrainte ajoutée » (`compteDe`), pas « 1 modification ». Est-ce acceptable ? | **oui** : pas de migration ; le lien entre les deux lignes n'existe qu'à l'écran (clé locale `remplace`, jamais envoyée). Une colonne `remplace_id` sur `ContrainteDeclaree` donnerait « modifiée » à l'historique, au prix d'une migration | | c1 |
| 2 | **Modifier une contrainte à venir** (vision, question 13, **acceptée le 7 déc.**) | **oui** : on la retire et on en ajoute une autre dans une version dont la date d'effet est **au moins sa date de début** (le serveur n'accepte un retrait que d'une contrainte en vigueur à cette date, `versionsContraintes.js:37-41`). La date d'effet proposée est celle de début de la contrainte. **Une seule date d'effet par version** (§ 4.1) : si le brouillon porte déjà un autre changement daté plus tôt, la modification est refusée et l'écran dit d'appliquer les autres changements d'abord | | c1 |
| 3 | **Date de fin.** Une contrainte n'en a pas. Le chef demande « celles qui commencent plus tard », pas celles qui finissent | **ne pas créer de date de fin** ; montrer « Retirée à partir du… » quand une version future retire une contrainte (le retrait est déjà daté) | | c1 |
| 4 | **Où chercher les contraintes à venir** | une **lecture serveur** : `GET /api/moteur/contraintes/a-venir`, qui rend les contraintes appliquées dont la date d'effet dépasse celle du jour, avec leur date de début et, si une version future les retire, leur date de fin. Un seul appel, sans migration | | c1 |
| 5 | **« D'autres modèles » : lesquels ?** (vision, question 12, **restée ouverte par le chef le 7 déc.** : la proposition ci-dessous n'est pas arrêtée ; c3 ne commence pas avant sa réponse) | **trois au plus** pour la première série. Voir le tableau du § 4.4 : pour chaque candidat, ce que le catalogue en dit. Le chef choisit et ajoute les siens | | c3 |
| 6 | **Effet sur le planning actuel : quel périmètre ?** | les séances **non annulées de la période choisie** (celle du contrôle de place) ; le nombre et cinq exemples ; calculé **à la demande** (bouton « Voir l'effet »), pas à chaque affichage | | c2 |
| 7 | **Le bilan après génération s'affiche-t-il dans le rapport ?** | **oui, seulement les contraintes de l'école** (pas les règles du solveur) : une section repliée « Vos contraintes » avec l'état et les exemples ; le choix actuel de cacher le score interne reste | | c2 |
| 8 | **Arabe** : les textes de `configuration.*` n'ont pas d'arabe, RI-28 (bloquante) le demande pour tout texte ajouté | **écrire les textes ajoutés par ce plan en français, anglais et arabe** ; l'arabe est branché avec UIX-04. Les textes existants restent fr et en (reprise : UIX-04) | | c1 |
| 9 | **Qui voit et modifie les règles** (ADM-01) | **les droits nommés d'ADM-01**, pas `requireAdmin` : `moteur.lire` (directeur, responsable de la planification et pédagogue d'école), `moteur.verifier` pour la vérification à blanc et « Voir l'effet », `moteur.appliquer` (directeur) pour enregistrer une version — les trois existent déjà dans `backend/services/habilitations/matrice.js`. Les routes nouvelles les reprennent **même si c1 d'ADM-01 arrive après celui-ci** : aucun nouveau droit n'est inventé, et « Modifier » reste offert au rôle 9 en brouillon qu'il ne peut appliquer | | c1 |
| 10 | **Règles du profil réglables** : « Éviter les trous » est déjà active ; l'école peut la **régler en quatre choix** | avant d'ajouter un modèle « pas de trou », vérifier que le choix « Beaucoup » ne suffit pas (question 5, ligne c) | | c3 |

## 4. Solution

### 4.1 Modifier (c1)

**Principe.** Rien ne change côté serveur. L'écran ajoute une fonction pure et un geste.

- `depuisLeServeur(contrainte)` (dans `contraintes.js`) : inverse de `pourLeServeur`, rend la contrainte au format de l'assistant (`gabarit`, `cibles`, `parametres`, `nature`, `insistance`).
- `useAssistant.ouvrir(contrainte?)` : avec une contrainte, l'assistant s'ouvre **rempli** ; le bouton « Ajouter au brouillon » devient « Enregistrer la modification » ; la **vérification à blanc reste obligatoire** (question 5 d'ADM-02c).
- `brouillon.modifierEnVigueur(idAncienne, nouvelle)` : fait en un seul pas `retirerEnVigueur(idAncienne)` et `ajouterContrainte({ ...nouvelle, remplace: idAncienne })`. `corpsDe` retire `remplace` avant l'envoi, comme il retire `cle`.
- **Une ligne « avant → après »** dans la liste et dans `FenetreApercu` : la ligne retirée et la ligne ajoutée liées par `remplace` se montrent ensemble, avec les deux phrases. « Annuler la modification » enlève les deux d'un geste.
- **Une seule date d'effet par version** (relecture du 8 déc.). Le brouillon porte **une** date d'effet, et le serveur exige qu'un retrait vise une contrainte en vigueur à cette date. Modifier une contrainte à venir oblige donc à choisir une date au moins égale à sa date de début. Si le brouillon contient déjà un autre changement daté plus tôt, les deux ne peuvent pas tenir dans la même version : **la modification est refusée**, et l'écran le dit — « Appliquez d'abord vos autres changements, puis revenez modifier cette contrainte ». Il ne propose pas deux versions : c'est au chef de décider d'un enchaînement, pas à l'écran de le deviner. Le refus est local (le brouillon n'est pas vidé) et se teste sans serveur.

```mermaid
sequenceDiagram
    participant D as Direction
    participant L as Liste des contraintes
    participant A as Assistant (rempli)
    participant B as Brouillon (écran)
    participant S as Serveur
    D->>L: Modifier une contrainte
    L->>A: ouvrir(contrainte)
    D->>A: change la valeur, Vérifier
    A->>S: POST /contraintes/verifier (à blanc)
    S-->>A: refus, avertissements, place
    D->>A: Enregistrer la modification
    A->>B: modifierEnVigueur(id, nouvelle)
    B-->>L: une ligne « avant → après »
    D->>S: Aperçu puis Appliquer (retirer + contraintes, une version)
```

### 4.2 À venir (c1)

- **Serveur** : une fonction pure `contraintesAVenir(lignes, date)` à côté de `contraintesEnVigueur` : lignes de versions appliquées dont `date_effet > date`, avec `gabarit`, non retirées par une version appliquée ; pour chaque contrainte en vigueur, la date d'un **retrait futur** s'il existe. Une route `GET /api/moteur/contraintes/a-venir` l'expose, avec la phrase comme `GET /contraintes`.
- **Écran** : une section « À venir » sous « Déjà prises en compte », triée par date, chaque ligne avec « À partir du 12 janvier » et **Modifier** / **Retirer** (question 2). Une contrainte en vigueur qui sera retirée porte « Retirée à partir du… ». États : chargement, échec avec « Réessayer », vide (« Aucune contrainte à venir »), distincts (RI-27).

### 4.3 Effets (c2)

**Avant d'ajouter ou de modifier.** Dans l'assistant, après « Vérifier », un bouton **« Voir l'effet »** : le serveur rend `{ touche: N, exemples: [≤ 5], periode }` pour la contrainte envoyée, sans l'enregistrer. Même chemin pour une contrainte en vigueur ou à venir (liste) : « Voir l'effet » sur la ligne.

**Calcul.** `bilanDesContraintes` sait compter pour un problème de semaine type. Pour le planning actuel il faut des séances de la période : le plan prévoit une fonction `effetSurLePlanning({ contraintes, periode })` qui **construit un problème minimal** à partir des séances non annulées de la période (créneau d'après jour et heure, durée, groupes, enseignant) et rappelle `placer` et `occurrences`. **Hypothèse à vérifier en premier dans l'étape c2** : les séances datées se rangent sur les créneaux de la grille ; sinon (séances hors grille, durée d'un seul créneau), un écart est compté et dit (« 3 séances ne sont pas sur un créneau de la grille »). Aucune migration.

**Après une génération.** Le serveur écrit déjà `rapport.contraintes` ; le rapport affiche une section repliée « Vos contraintes » (question 7).

**Ce que le chiffre ne dit pas** : pour une contrainte de type « souhait », « non respectée N fois » n'est pas une faute ; le texte le dit (« souhait : 4 séances hors de la préférence »).

### 4.4 Autres modèles (c3)

Un modèle est une entrée de `gabarits.js` (champs, natures, cibles, poids), sa **compilation** pour le solveur, son **calcul Java** (`CalculsDeclares.java`), son **calcul de bilan JavaScript** (test de concordance sur un fichier commun, `bilan.js:6-7`), sa **phrase**, ses textes et son contrôle de place. C'est un travail du moteur : **le coordinateur le tient**. Ce plan fixe seulement la forme.

Candidats de la vision (ce sont des **exemples**, pas des demandes connues). La colonne « Catalogue » dit ce qui est écrit dans `catalogue/` ; « — » signifie : non vérifié.

| | Règle candidate | Catalogue | Remarque |
|---|---|---|---|
| a | un enseignant a au plus N **jours** de cours par semaine | — | proche de `PRF.ENS.REGROUPES` (« concentre ses séances sur peu de jours », **absente**) |
| b | une **pause de midi** d'au moins une durée pour un groupe | `HOR.GRILLE.PAUSE_MIDI` (donnée, **absente**) | c'est une donnée de la grille avant d'être une contrainte |
| c | **pas de trou** de plus de N heures dans la journée d'un groupe | `HOR.REGLE.TROUS` (règle, **active au solveur**, réglable) | l'école peut déjà la régler ; un modèle ajouterait un seuil (question 10) |
| d | un TP vient **après** le CM du même cours | — | une relation d'ordre : n'existe pas dans « Ensemble ou séparé » |
| e | un cours a toujours **la même salle** | `HOR.REGLE.CHANGEMENT_SALLE` (règle, vise deux cours qui se suivent) | autre portée |
| f | un vacataire est **regroupé sur deux jours** | `PRF.ENS.REGROUPES` (**absente**) | préférence individuelle d'enseignant |
| g | deux enseignants jamais absents le même jour | — | n'a pas d'équivalent connu |
| h | un **type de salle réservé** à une matière | — | `plage_interdite` sur une salle couvre une partie |

Pour la première série, **à confirmer par le chef** : choisir au plus trois de ces lignes, ou les siennes. Le plan de c3 se complète alors (champs, nature, cibles, règle du catalogue visée) et revient pour le visa.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `frontend/src/components/configuration/contraintes.js` | modifié | `depuisLeServeur` | +15 |
| `frontend/src/components/configuration/brouillon.js` | modifié | `modifierEnVigueur`, `remplace` ignoré par `corpsDe`, annulation d'une modification | +25 |
| `frontend/src/components/configuration/useAssistant.js` | modifié | `ouvrir(contrainte?)`, bouton « Enregistrer la modification » | +15 |
| `frontend/src/components/configuration/ListeContraintes.jsx`, `FenetreApercu.jsx` | modifiés | « Modifier », ligne « avant → après » | ≤ 150, ≤ 150 |
| `frontend/src/components/configuration/ListeAVenir.jsx`, `useAVenir.js` | créés | section « À venir » | ≤ 100, ≤ 40 |
| `frontend/src/components/configuration/configurationApi.js` | modifié | `lireAVenir`, `lireEffet` | +6 |
| `frontend/src/i18n/ressources/configuration.regles.{fr,en,ar}.js` | modifiés / créés | textes ajoutés | — |
| `backend/services/moteur/contraintes/enVigueur.js` | modifié | `contraintesAVenir` (fonction pure) | +20 |
| `backend/controllers/moteurContraintesController.js`, `backend/routes/moteurContraintesRoutes.js` | modifiés | `GET /contraintes/a-venir`, `POST /contraintes/effet` (c2) | +20, +2 |
| `backend/services/moteur/contraintes/effetSurLePlanning.js` | créé (c2) | problème minimal depuis les séances datées, rappel de `bilan.js` | ≤ 200 |
| `frontend/src/components/generation/RapportGeneration.jsx` | modifié (c2) | section « Vos contraintes » | +40 |
| `frontend/src/components/configuration/*.test.js`, `backend/tests/**` | créés | voir § 8 | — |
| `frontend/tests/parcours/configurationRegles.spec.cjs` | modifié | modifier, à venir, effet | — |
| `docs/plan/modules/MOT-moteur.md`, `ADM-administration.md` | modifiés | ligne 13c | — |

## 6. Données et migration

**Aucune migration** dans c1 et c2. Les lignes de `ContrainteDeclaree` ne changent pas ; les dates restent celles des versions. Si le chef préfère que l'historique distingue « modifiée » (question 1), il faut une colonne nullable `remplace_id` : **migration à demander au coordinateur** (étendre puis contracter, nullable). c3 peut toucher le catalogue et le solveur : à décrire dans le plan de chaque modèle.

## 7. Sécurité, isolation et exigences produit

- **Droits** : les routes nouvelles prennent les **droits nommés d'ADM-01** (§ 3 q.9) — `moteur.lire` pour les lectures et la liste « À venir », `moteur.verifier` pour la vérification à blanc et « Voir l'effet », `moteur.appliquer` pour enregistrer une version (route existante, gardée par `requireAdmin` jusqu'à ADM-01). Un compte sans le droit reçoit 403 ; hors portée, 404. **Ces droits ne se confondent pas** avec ceux du studio : modifier une contrainte n'est ni `planning.ecrire` (réarranger) ni `planning.generer` (lancer une génération) ; elle ne touche **aucune séance**, donc **rien n'est vu ni notifié** aux enseignants et aux étudiants. Ses effets arrivent à la **prochaine génération**, qui rend un lot sur un mois publié (plan de la génération, `generation-vue-utilisateur.md`).
- **Pas de contournement** : « Modifier » ne contourne ni la vérification, ni l'aperçu, ni le contrôle de place ; le serveur refait tous les contrôles à l'application (`preparerContraintes`).
- **Isolation (EP-12)** : base par école ; `effetSurLePlanning` ne lit que les séances de l'école de la requête.
- **Charge** : « Voir l'effet » est un calcul à la demande ; borné à la période choisie ; mesuré en c2 sur les deux campus de `mesures.md` ; limiteur de débit comme les autres routes du moteur.
- **EP-4** : un effet non nul s'affiche avec sa raison et sa liste d'exemples ; un refus garde sa règle.
- **EP-11** : textes en trois langues (question 8).
- **RI** : RI-07 (annuler plutôt que confirmer : « Annuler la modification »), RI-27 (états distincts), RI-18 (cibles de 44 px pour « Modifier » et « Voir l'effet », aujourd'hui en `size="small"`), RI-24 (aucun jargon : jamais « version », « gabarit », « retire_id » à l'écran).
- **EP-13, EP-19** : aucun envoi sortant ; aucun poids supplémentaire notable (pas de bibliothèque).

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (étape 3) ; les contraintes sont des données de l'école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | 14, § 3 | **appliquée** | l'effet d'une contrainte et ses exemples disent ce qui est touché |
| M3 | 14, § 3 | **appliquée** | rien ne contourne la vérification |
| P-90 | 16, § 6 | **appliquée** | les motifs d'EDT-03 pour une séance non placée ; ici, bilan par contrainte |
| P-91 | 16, § 6 | **hors périmètre** | écart au meilleur possible : marge de MOT-14 |
| 16, § 2 (Prime Timetable) | étude 16 | **à regarder, non reprise** | une trentaine d'exigences rangées par priorité ; le chef préfère des exemples de son école (question 5) |
| 18, § 5 (formulaires) | étude 18 | **appliquée** | RI-29 à RI-34 : libellé visible, validation à la sortie du champ, erreur utile, saisie gardée |

### Grille de relecture d'écran (extrait, onglet « Règles »)

| Question de la grille | Réponse |
|---|---|
| 1. Une action principale | oui : « Appliquer » dans la barre du brouillon ; « Modifier » et « Retirer » sont secondaires |
| 2. Clavier et focus | oui aujourd'hui (onglets, dialogues) ; à garder pour « Modifier » et « Voir l'effet » |
| 3. axe-core | oui (existant) ; **à étendre** aux trois nouveaux gestes |
| 4. Nom accessible, pas la couleur seule | pastilles avec texte déjà ; la ligne « avant → après » a un texte, pas seulement une couleur |
| 5. Cibles | **non aujourd'hui** (`size="small"`) ; à corriger pour les actions ajoutées |
| 7. Annuler | « Annuler la modification » ; aucune confirmation inutile |
| 8. Quatre états | à créer pour « À venir » et « Voir l'effet » |
| 12. 700 px et 200 % | parcours existant à 390 px ; à étendre |
| 13. Propriétés logiques | à vérifier dans les lignes ajoutées |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : outil de la direction | — |
| **B. Connexion lente ou coupée** | le brouillon vit dans l'écran (il se perd si on ferme l'onglet : le message de sortie existe, ADM-02b) ; « Voir l'effet » est un appel unique, avec un indicateur et « Réessayer » ; aucun poids notable ajouté | test de parcours réseau lent ; poids mesuré dans la PR |
| **C. Ordinateur et projecteur, ou rien** | la page de configuration se projette ; rien à imprimer | — |

## 8. Tests

- **Unitaires frontend (`node:test`)** : `depuisLeServeur` inverse `pourLeServeur` pour les six modèles ; `modifierEnVigueur` produit un retrait et un ajout liés ; `corpsDe` n'envoie ni `cle` ni `remplace` ; annuler une modification enlève les deux ; la ligne « avant → après » est composée dans les trois langues ; **une modification datée plus tard que le brouillon est refusée, avec le message « Appliquez d'abord vos autres changements »** (aucun appel serveur).
- **Unitaires serveur** : `contraintesAVenir` (date future, retrait futur, retirée avant d'entrer en vigueur, plusieurs versions) ; `effetSurLePlanning` (nombre et exemples sur un jeu connu ; séance hors grille comptée et dite ; jeu de données fictif).
- **Concordance** : le nombre « touche N séances » de `effetSurLePlanning` égale celui de `bilanDesContraintes` sur un problème où les deux s'appliquent (même fichier de cas).
- **Intégration** : `GET /contraintes/a-venir` rend les contraintes d'une version future ; sans `moteur.lire`, 403 ; hors portée, aucun résultat ; modifier une contrainte à venir avec une date d'effet antérieure à son début est **refusé avec sa raison** ; un brouillon qui mélange deux dates d'effet est **refusé** (serveur), et l'écran donne le même refus avant l'envoi.
- **Parcours Playwright + axe-core** : modifier une contrainte (vérifier, enregistrer, aperçu, appliquer) ; voir une contrainte à venir et la modifier ; « Voir l'effet » ; à 1 280 px et 390 px, en français et anglais ; arabe quand UIX-04 est là.

## 9. Étapes de livraison

Chaque étape est une PR de taille M au plus, avec fiche de session et grille de relecture dans sa description. **Aucun code avant le visa du chef.**

1. **c1 : modifier et à venir** (M) : `depuisLeServeur`, `modifierEnVigueur`, assistant rempli, ligne « avant → après », refus du mélange de dates (§ 4.1), `contraintesAVenir`, route gardée par `moteur.lire`, section « À venir », textes en trois langues, tests. Aucune migration.
2. **c2 : effets** (M) : **d'abord la vérification de l'hypothèse** (les séances datées se rangent sur la grille) ; `effetSurLePlanning`, route, « Voir l'effet », section « Vos contraintes » du rapport. Mesure du calcul sur les deux campus.
3. **c3 : nouveaux modèles** (par modèle, M ou L) : après la réponse à la question 5 ; chaque modèle a son plan court (champs, nature, cibles, règle du catalogue, calcul Java, bilan, concordance) et passe par le coordinateur pour la partie solveur.

## 10. Risques et retour arrière

- **Les séances datées ne se rangent pas sur la grille** (c2) : l'écart est compté et dit ; si trop de séances échappent, l'effet est affiché comme **partiel** (« calculé sur N séances sur M »). Pas d'invention de créneau.
- **Un retrait d'une contrainte à venir est refusé** par le serveur si la date d'effet est trop tôt : l'écran propose la date de début comme date d'effet et le dit.
- **Deux changements à deux dates dans un brouillon** (relecture du 8 déc.) : refusé, avec le message qui dit d'appliquer les autres changements d'abord (§ 4.1). Si le chef préfère deux versions automatiques, c'est une réponse à ajouter ici et à l'étape c1.
- **CI** : le rouge constaté le 8 déc. venait de l'arrêt par manque de mémoire d'avant #434 (code 134), pas du plan ; `main` a été fusionné dans la branche, et la CI sera relue sur la fusion de `main` avant celle de la PR.
- **La ligne « avant → après » ne se retrouve plus dans l'historique** : il montre « 1 retrait · 1 ajout » (question 1).
- **Retour arrière** : c1 et c2 n'ajoutent ni table ni colonne ; retirer les fichiers et la route suffit. Les contraintes appliquées restent valides.

## 11. Hors périmètre

- La création d'une **date de fin** propre à une contrainte (question 3) ; la colonne `remplace_id` (question 1).
- Le solveur et son score (MOT-04, MOT-14) ; l'écart au meilleur possible (P-91).
- Les modèles eux-mêmes tant que le chef n'a pas répondu à la question 5.
- Les règles du profil non réglables (« fixées par Planner ») ; les examens et le matériel (MOT-11, étape 7).
- Le studio de planification et l'assistant en langage naturel (EDT-09, IAG-02).
