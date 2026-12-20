# MOB-ab-c · Mes cours et supports, à la Google Classroom — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), version C de l'application (plan parent [mob-ab-c-version-c.md](mob-ab-c-version-c.md)) · lot décidé par le chef le 9 déc. 2026 à 13 h 49, consigne du coordinateur dans #459 (13 h 50) |
| Branche | conception : `doc/mob-ab-c-cours-et-supports` ; code, après le « validé » : `feat/mob-ab-c-cours-et-supports`. PR vers `feat/mob-ab-c` |
| Rédigé par | Claude Code (Opus 5.5), pour WhissyMt, le 2026-12-09 |
| **Validé** | **par le chef, le 9 déc. 2026 vers 14 h 25** (« oui » : la conception telle quelle, réponses Q1 à Q16 confirmées) ; écarts trouvés au codage (§ 12) : en attente du coordinateur |

## 1. Objet et critère de « terminé »

**Objet.** Dans l'onglet Études, « Mes cours et supports » ne mène plus à la Bibliothèque. Il ouvre la liste de mes cours. Un cours ouvre son espace, en quatre parties : **Flux** (sondages, nouveautés, échéances), **Travaux** (devoirs, échéance, état), **Supports** (sections de l'enseignant, puis les cours, TD, TP, annales et exercices de la Bibliothèque, avec le poids avant le téléchargement) et **Questions** de la classe. Les cours, TD, TP, annales et exercices quittent la Bibliothèque de l'application, qui devient les archives de l'école (conçue par Cursor).

**Terminé quand :**

1. Études → « Mes cours et supports » ouvre la liste de mes cours de l'année, même ceux sans support (après le lot serveur S1, § 6.2).
2. Une carte de cours montre le nom du cours, la couleur de sa ligne, le nombre de travaux à rendre et la prochaine échéance, et une pastille « Nouveau » quand quelque chose est arrivé depuis ma dernière visite. Elle ne montre ni le code ni le groupe (Q10).
3. L'espace d'un cours ouvre sur Flux. Des pastilles en tête mènent aux trois autres parties. Une partie que l'école a éteinte (sondages, devoirs, questions) n'apparaît pas.
4. Supports montre les sections de l'enseignant, puis le bloc « De la Bibliothèque » rangé par type. Un document déjà épinglé n'y figure pas deux fois. Chaque fichier affiche son poids avant le téléchargement, qui reprend après une coupure (N3).
5. Sans réseau, la liste des cours et le contenu du dernier état de chaque cours ouvert se lisent, avec « mis à jour à HH:MM ». Les fichiers déjà téléchargés s'ouvrent. Les questions de la classe ne sont pas gardées.
6. Les règles d'interface sont tenues : la grille du § 9 de [regles-interface.md](../../plan/regles-interface.md) est remplie dans la PR, et aucune règle [B] n'est manquée. Lisible à 320 dp avec le texte à 200 %, en clair et en sombre ; mouvement réduit respecté ; français et anglais, les deux langues de l’application (§ 12).

**Vérification** : tests du § 8 ; essai sur émulateur à 320 dp et sur téléphone, avec les comptes fictifs du seed ; poids des appels mesuré et écrit dans la PR (EP-19).

## 2. Ce qui existe

Lu sur `feat/mob-ab-c` (`0e2fceb8`).

### 2.1 Application

| Élément | Où | Ce qu'il fait |
|---|---|---|
| Entrée d'Études | [rubriques.js](../../../mobile/src/navigation/rubriques.js) (`RUBRIQUES_ETUDES`, clé `cours`, chemin `/bibliotheque`) ; [etudes.jsx](../../../mobile/src/app/%28onglets%29/etudes.jsx) ; texte `app.rubriques.cours` déjà « Mes cours et supports » ([i18n.js](../../../mobile/src/i18n.js), l. 24 et 492) | L'entrée ouvre la Bibliothèque. Le fichier `navigation/` est à l'intégrateur. |
| Bibliothèque | [bibliotheque.jsx](../../../mobile/src/app/bibliotheque.jsx) (Cursor) | Étagère « Mes cours » (`chargerMesCours`), étagère « Mes modules » (séances des 42 jours, puis documents **StudyLib** par module), stages, idées. Aussi ouverte depuis Ressources. |
| Cours d'une classe | [cours/[classe].jsx](../../../mobile/src/app/cours/%5Bclasse%5D.jsx), restylé par #465 (en relecture) | `chargerEspaceCours` puis sections et supports en étagères ; `SondagesOuverts` en tête. Paramètre `classe` = `idCours-idGroupe`. |
| Sondages | [cours/SondagesOuverts.jsx](../../../mobile/src/cours/SondagesOuverts.jsx) | Répondre à un sondage ouvert (`repondreSondage`). |
| Ouvrir un support | [cours/ouvrirSupport.js](../../../mobile/src/cours/ouvrirSupport.js) | Un lien : `GET /supports-cours/:id/ouvrir`, puis le navigateur. Un fichier : la fiche `document/[id]`. |
| Fiche d'un document | [document/[id].jsx](../../../mobile/src/app/document/%5Bid%5D.jsx) (Cursor) | Poids, téléchargement, lecture hors connexion. Lit un support de classe (`lienSupport`) ou un document **StudyLib** (`chargerDocument`, `lienTelechargement`). Ne lit pas encore la Bibliothèque de Planner (c'est BIB-10). |
| Questions de la classe | [questions/[classe]/](../../../mobile/src/app/questions/%5Bclasse%5D/) : `index.jsx`, `[fil].jsx`, `poser.jsx` | Écrans natifs de COU-04, déjà là. |
| Devoirs | [devoir/[id].jsx](../../../mobile/src/app/devoir/%5Bid%5D.jsx) (devoir-quiz) ; [seance/BlocAFaire.jsx](../../../mobile/src/seance/BlocAFaire.jsx) (`chargerDevoirs`, `chargerDevoirsFichier`) | Aucun écran pour un devoir « fichier ». |
| Lien de notification | [alertes/liens.js](../../../mobile/src/alertes/liens.js) : `/mes-cours/<cours>/<groupe>` | Ouvre `cours/[classe]` (nouveau sondage, EC-9). |
| Cache | [cache.js](../../../mobile/src/cache.js) (`lireCache`, `ecrireCache`, préfixe effacé à la déconnexion) | Déjà utilisé pour le tableau et les semaines. |
| Choix d'un fichier | `expo-document-picker` 58.0.5 dans `mobile/package.json` | Pas utilisé ici (rendu par le téléphone : plus tard, Q6). |

### 2.2 Serveur

| Donnée | Route et champs | Limite pour ce lot |
|---|---|---|
| Mes cours | `GET /api/etudiant/cours` → `[{ id_cours, code_cours, nom_cours, id_groupe, nom_groupe, questions_actives? }]` ([supports.js](../../../backend/services/cours/supports.js), `mesCours`, l. 160) | **Seulement les classes qui ont une section publiée ou des questions ouvertes.** Un cours vide manque. |
| Espace d'une classe | `GET /api/classes/:idCours/:idGroupe/supports` → `{ classe, gere, suivi_ouvertures?, sections: [{ id_section, titre, supports: [{ id_support, type, titre, type_mime, taille, dans_bibliotheque, createdAt, … }] }] }` ([sections.js](../../../backend/services/cours/sections.js), `lireEspace`, l. 43) | L'étudiant ne voit que ce qui est publié et ouvert à la date du jour. |
| Fichier d'un support | `SupportCours.id_document` est un document **StudyLib** ; `GET /api/supports-cours/:id/ouvrir` en demande le lien ([studylib.js](../../../backend/services/cours/studylib.js)) | **StudyLib n'est plus en service** ([decisions.md](../../plan/decisions.md), 22 nov.) : un fichier de section ne s'ouvre qu'après BIB-07. Les liens marchent. |
| « Vu » (COU-05) | `POST /api/supports-cours/:id/ouvrir` ; `suivi_ouvertures` dans l'espace | La mention avant l'ouverture est déjà prévue par COU-05 (Q7). |
| Bibliothèque de Planner | `GET /api/bibliotheque/documents?id_cours=&type=&page=&limit=` (50 au plus par page), vue d'un document avec `uid`, `type`, `cours`, `fichier.taille`, `depose_le` ; `GET …/documents/:uid/telechargement` ([contrat](../../api/bibliotheque.md), § 3 à 5) | Un seul `type` par appel. Fermée école par école : 503 tant que l'école ne l'a pas ouverte. |
| Types de documents | `cours`, `td`, `tp`, `examen`, `exercice`, `article` ; `id_cours` obligatoire ([bibliotheque.js](../../../backend/models/bibliotheque.js), l. 13 et 27) | Les archives (PFE, PFA, mémoires) n'ont pas encore de type : c'est la conception de Cursor. |
| Épingler | `POST /api/classes/:c/:g/bibliotheque` : l'enseignant épingle un document publié dans une section (`dans_bibliotheque: true`) | Déjà là, sur le site. |
| Sondages (EC-9) | `GET /api/classes/:c/:g/sondages` → `{ actif, sondages: [{ …, a_repondu, createdAt }] }` ; `POST /api/sondages/:id/reponse` | Interrupteur `sondages_actifs` de l'école. |
| Devoirs-quiz | `GET /api/devoirs` (étudiant : `module.id_cours`, `id_groupe`, `date_limite`, rendu) | Derrière `DEVOIRS_ACTIFS` (éteint). Pas de date de création côté étudiant. |
| Devoirs fichier (COU-02) | `GET /api/devoirs/fichiers` → `{ id, titre, consignes, date_limite, id_cours, id_groupe, ouvert, rendu, en_retard, note }` ; `GET /api/devoirs/:id/fichier` (énoncé, copie) ; `GET /api/devoirs/:id/enonce` (lien signé) | Derrière `DEVOIRS_FICHIER_ACTIFS` (éteint). Pas de date de création. |
| Annonces (COU-12) | `GET /api/annonces` ; `Annonce.portee` parmi `etablissement`, `campus`, `filiere`, `niveau`, `groupe` | **Aucun lien à un cours** : une annonce vise un groupe. |
| Questions (COU-04) | `GET /api/questions-classe/classes/:c/:g/fils` | Par classe ; aucune persistance locale (COU-04, Q11). |

**Ce qui gêne.** La liste de mes cours oublie les cours vides. Une annonce ne sait pas de quel cours elle parle. Un devoir ne dit pas à l'étudiant quand il a été donné. Les fichiers des sections dépendent de StudyLib, qui est arrêté. La fiche d'un document ne lit pas encore la Bibliothèque de Planner.

## 3. Questions et réponses

Q1 à Q12 ont été posées le 9 déc. par l'outil de questions, dans la session de WhissyMt, chacune présentée comme un choix du chef. Les réponses sont recopiées telles quelles. **Le chef les confirme, ou les change, en validant ce document.** Q13 découle de la réponse à Q10 : posée ensuite dans la même session, sa proposition est retenue. Q14 à Q16 (partage des fichiers avec d'autres agents) ont aussi été posées ensuite dans la même session : leurs propositions sont retenues ; le coordinateur les fait appliquer par Cursor et par l'intégrateur.

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Comment les cours, TD et TP de la Bibliothèque arrivent-ils dans l'espace d'un cours ? | **Les deux** : d'abord les sections de l'enseignant (déposés ou épinglés), puis un bloc automatique « De la Bibliothèque » : documents publiés du même module, rangés par type. Un document déjà épinglé n'y figure pas deux fois. | Retenue | oui |
| 2 | Quels types quittent la Bibliothèque pour le cours ? | Cours, TD, TP, puis « Annales et exercices » (`examen`, `exercice`). Les articles restent dans la Bibliothèque, avec les archives. | Retenue | oui |
| 3 | Quels cours figurent dans « Mes cours » ? | Tous les cours de mes groupes pour l'année en cours, même vides. Il faut étendre `GET /api/etudiant/cours` (S1, § 6.2). | Retenue | oui |
| 4 | Que montre le Flux, puisqu'une annonce ne vise pas un cours ? | V1 : sondages, nouveaux supports, échéances du cours ; les annonces restent dans Alertes. Le lien d'une annonce à un cours (`id_cours` facultatif, migration, COU-12) est un lot à part. | Retenue | non |
| 5 | Comment ranger les quatre parties à 320 dp et texte à 200 % ? | Pastilles en tête, qui défilent à l'horizontale ; ouvre sur Flux ; partie éteinte masquée ; partie gardée dans l'adresse (`?partie=`). | Retenue | oui |
| 6 | Un devoir « fichier » se rend-il depuis le téléphone ? | Lecture seule dans ce lot (échéance, état, énoncé avec son poids). Le rendu par le téléphone est un lot à part, comme COU-02 l'avait prévu. | Retenue | non |
| 7 | Que lit-on sans réseau ? | Dernière liste de mes cours et, pour chaque cours ouvert, ses supports et travaux (titres, poids, échéances) ; fichiers déjà téléchargés. Ni les questions (COU-04, Q11), ni les sondages, ni l'envoi. | Retenue | oui |
| 8 | Le lot attend-il BIB-07 (StudyLib arrêté) ? | Non : liens, sondages, documents de la Bibliothèque et travaux marchent ; les fichiers des sections marcheront dès BIB-07, sans retoucher l'écran. | Retenue | non |
| 9 | Pour qui est l'espace dans ce lot ? | Étudiant seulement. MOB-02 (#450) pourra réutiliser l'écran pour l'enseignant. | Retenue | non |
| 10 | Que montre la carte d'un cours ? | Nom, code, groupe, couleur de la ligne, travaux à rendre, prochaine échéance, pastille « Nouveau » calculée sur le téléphone. | **Retenue sans le code ni le groupe** : nom, couleur, à rendre, échéance, pastille | oui |
| 11 | Que retire la Bibliothèque de l'application ? | Les étagères « Mes cours » et « Mes modules », et les types cours, TD, TP, annales et exercices de sa recherche. L'entrée Bibliothèque de Ressources reste. Le coordinateur le demande à Cursor. | Retenue | non (Cursor) |
| 12 | Qui fait les changements côté serveur ? | Un lot serveur à part, confié par le coordinateur à un agent du serveur (§ 6.2). | Retenue | oui pour S1 |
| 13 | Sans groupe sur la carte, que faire d'un cours que je suis dans deux groupes (cours magistral et TD) ? `mesCours` rend une ligne par classe (cours et groupe). | **Une carte par cours.** L'espace réunit les classes du cours : dans Supports, les sections sont rangées par classe, avec le nom du groupe en sous-titre **seulement** quand il y en a plus d'une ; les sondages des classes sont réunis ; Questions propose une entrée par classe. | Retenue | oui |
| 14 | Qui fait lire un document de la Bibliothèque de Planner à la fiche `document/[id].jsx` (fichier de Cursor) ? | Cursor, dans la PR qui retire les étagères (Q11) : la fiche accepte un paramètre `bibliotheque=<uid>`, lit le poids dans la vue du document et demande le lien à `GET /api/bibliotheque/documents/:uid/telechargement`, avec la reprise de N3. C'est une part de BIB-10. Tant que ce n'est pas fusionné, le bloc « De la Bibliothèque » reste caché par une constante. | Retenue | oui pour le bloc |
| 15 | Qui change le chemin de l'entrée dans `navigation/rubriques.js` (fichier de l'intégrateur) ? | L'intégrateur, une ligne (`/bibliotheque` → `/cours`), dans la même fusion que l'écran. | Retenue | oui |
| 16 | Les clés de texte nouvelles vont dans `mobile/src/i18n.js`, partagé. Et l'aide de l'entrée, « Vos cours de la semaine et leurs documents », ne dit plus vrai. | J'ajoute un bloc `app.cours.*` (français, anglais, arabe) sans toucher aux autres blocs, et je change l'aide en « Vos cours, leurs travaux et leurs documents ». | Retenue ; **corrigée au codage** (§ 12) : textes dans `cours/textes.js`, français et anglais | non |

## 4. Solution

**Principe.** Deux écrans à moi, sous `app/cours/` : la liste (`index.jsx`) et l'espace d'un cours (`[classe].jsx`, déjà là, refait). L'espace lit les routes existantes classe par classe, puis réunit le tout sur le téléphone, dans un module de données pur et testé (`cours/donneesCours.js`). Rien n'est inventé côté téléphone : ce qui manque au serveur est écrit au § 6.2.

**L'adresse.** `/cours` pour la liste. `/cours/[classe]` pour l'espace, où `classe` vaut `idCours` (toutes mes classes de ce cours) ou `idCours-idGroupe` (lien de notification déjà distribué : l'écran ouvre le cours entier). `?partie=flux|travaux|supports|questions`, Flux par défaut.

### 4.1 Les parties

| Partie | Contenu | Source | Éteinte quand |
|---|---|---|---|
| **Flux** | Les sondages ouverts en tête (`SondagesOuverts`, inchangé). Puis, du plus récent au plus ancien : les supports publiés depuis 30 jours (`createdAt`), les documents de la Bibliothèque ajoutés depuis 30 jours (`depose_le`), les travaux dont l'échéance tombe dans les 7 jours. Une ligne en pied : « Les annonces de vos enseignants sont dans Alertes » (Q4). Vide : « Rien de nouveau dans ce cours » et le bouton « Voir les supports ». | espace, sondages, Bibliothèque, devoirs | jamais (au moins les supports) |
| **Travaux** | D'abord « À rendre », par échéance ; puis « Rendus » et « Notés ». Une ligne : titre, échéance, état en texte et en icône (RI-20) : à rendre, rendu, en retard, noté (note sur 20). Un devoir-quiz ouvre `devoir/[id]` (existe). Un devoir fichier ouvre `cours/travail/[id]` (nouveau, lecture seule, Q6). | `/devoirs`, `/devoirs/fichiers`, filtrés par `id_cours` et mes groupes | les deux interrupteurs de devoirs éteints |
| **Supports** | Les sections de l'enseignant, dans son ordre (rangées par classe quand le cours en a plusieurs, Q13). Puis « De la Bibliothèque » : Cours, TD, TP, Annales et exercices, un sous-titre par type non vide. Chaque fichier : titre, format, **poids**, « ✓ » s'il est déjà sur le téléphone. | espace, Bibliothèque (`id_cours`) | jamais |
| **Questions** | Une carte « Questions de la classe » qui ouvre `questions/[classe]` (écrans existants, non modifiés), une par classe dont `questions_actives` est vrai. | `mesCours` | aucune classe du cours n'a `questions_actives` |

**Le bloc « De la Bibliothèque ».** Un appel `GET /api/bibliotheque/documents?id_cours=<id>&limit=50`, page après page tant qu'il en reste. Le téléphone garde les types `cours`, `td`, `tp`, `examen` et `exercice`, et écarte un document dont l'`uid` est déjà l'`id_document` d'un support de section (les `uid` repris de StudyLib sont gardés tels quels, BIB-05). Une réponse 503 (Bibliothèque fermée par l'école) cache le bloc sans message d'erreur.

**La carte d'un cours.** Nom du cours (`nom_cours`), liseré de la couleur de sa ligne (`lineColor(code_cours)`, comme aujourd'hui), « 2 travaux à rendre » et « Prochaine échéance : jeudi 12 » s'il y en a, pastille « Nouveau » en texte et en couleur (RI-20). « Nouveau » : un support, un document ou un sondage dont la date est postérieure à ma dernière ouverture de ce cours, gardée sur le téléphone (`cache.js`, effacée à la déconnexion). Rien n'est envoyé au serveur. La liste charge `mesCours` et les deux listes de devoirs une seule fois pour toutes les cartes. Puis, en arrière-plan et trois cours à la fois, elle relit l'espace et les sondages de chaque classe pour allumer les pastilles ; cette lecture remplit aussi la copie hors ligne de chaque cours (§ 12). Le premier passage sur la liste sert de repère : aucune carte n'est « Nouveau » à l'installation.

### 4.2 Diagrammes

```mermaid
flowchart TD
    E["Études : Mes cours et supports"] --> L["app/cours/index.jsx : mes cours"]
    L -->|une carte par cours| C["app/cours/[classe].jsx : espace du cours"]
    C --> P["cours/Parties.jsx : pastilles"]
    P --> F["cours/PartieFlux.jsx"]
    P --> T["cours/PartieTravaux.jsx"]
    P --> S["cours/PartieSupports.jsx"]
    P --> Q["cours/PartieQuestions.jsx"]
    F --> SO["cours/SondagesOuverts.jsx (existe)"]
    T --> DQ["devoir/[id] (existe)"]
    T --> DF["app/cours/travail/[id].jsx (nouveau)"]
    S --> D["document/[id] (Cursor : lit aussi la Bibliothèque, Q14)"]
    Q --> QC["questions/[classe] (existe)"]
    C -.-> DC["cours/donneesCours.js : lire, réunir, garder"]
    L -.-> DC
```

```mermaid
sequenceDiagram
    participant U as Étudiant
    participant A as Application
    participant K as Cache du téléphone
    participant P as Planner
    U->>A: ouvre un cours
    A->>K: dernier état du cours
    K-->>A: affiché, « mis à jour à HH:MM »
    par chaque classe du cours
        A->>P: GET /classes/:c/:g/supports
        A->>P: GET /classes/:c/:g/sondages
    and une fois par cours
        A->>P: GET /bibliotheque/documents?id_cours=:c
    end
    Note over A: devoirs : repris de la liste, déjà chargés
    P-->>A: réponses (503 Bibliothèque : bloc caché)
    A->>A: réunir, retirer les doublons, trier
    A->>K: garder titres, poids, échéances (pas les questions)
    A-->>U: Flux
    U->>A: touche un fichier (poids déjà affiché)
    A->>A: fiche du document : télécharger, reprise N3
```

### 4.3 Interface

- NativeWind et icônes Lucide ; `ui/Appui` pour tout ce qui se touche, aucun `Pressable` à style-fonction ; cibles de 48 dp.
- Les pastilles : `ScrollView` horizontale, `accessibilityRole="tablist"`, chaque pastille `accessibilityRole="tab"` avec `accessibilityState={{ selected }}`. La pastille choisie : fond `bg-accent`, texte `text-sur-accent` **et** trait sous le texte (RI-20).
- Propriétés logiques seulement (RI-41) ; une langue écrite de droite à gauche retournera la rangée sans retouche.
- Mouvement : aucun au changement de partie, geste répété (avenant 2, § 5 ; § 12). Seul `ui/Appui` réduit la pastille touchée, et respecte le mouvement réduit. **Aucun `<Animated.View style={[fixe, animé]}>`** : les styles fixes vont sur une `View` simple, l'`Animated.View` ne porte que le style animé (défaut corrigé dans `5d1872b1`).
- Quatre états distincts par partie (RI-27) : chargement (`SqueletteListe`), échec avec « Réessayer », vide avec l'action utile, et « sans réseau, mis à jour à HH:MM ».
- Un fichier de section qui ne s'ouvre pas (StudyLib arrêté, avant BIB-07) : « Ce document n'est pas encore disponible dans l'application. Demandez-le à votre enseignant ou ouvrez-le sur le site. » (RI-34), jamais un code d'erreur (RI-24).
- Noms des types (« TD », « TP », « Annales ») par la traduction. Ce sont les mots du supérieur ; un autre public les recevra du profil de vocabulaire de l'école (UIX-02).

## 5. Fichiers créés ou modifiés

**Dans mon périmètre** (`app/cours/`, `cours/`, l'entrée d'Études) :

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/app/cours/index.jsx` | créé | Liste de mes cours, cartes, états | 150 |
| `mobile/src/app/cours/[classe].jsx` | modifié (refait) | Espace d'un cours : nom, pastilles, partie choisie, cache | 160 |
| `mobile/src/app/cours/travail/[id].jsx` | créé | Devoir fichier en lecture seule : consignes, échéance, état, note, énoncé avec son poids | 150 |
| `mobile/src/cours/donneesCours.js` | créé | Fonctions pures : réunir les classes d'un cours, filtrer les devoirs, retirer les doublons, ranger par type, construire le Flux, calculer « Nouveau » | 200 |
| `mobile/src/cours/chargerCours.js` | créé | Appels et cache (liste, espace), sans rendu | 120 |
| `mobile/src/cours/useCours.js` | créé | État des deux écrans (liste, espace, cours désigné par l'adresse), sorti des écrans pour les garder courts (§ 12) | 130 |
| `mobile/src/cours/CarteCours.jsx` | créé | Carte de la liste | 90 |
| `mobile/src/cours/Parties.jsx` | créé | Rangée de pastilles | 80 |
| `mobile/src/cours/PartieFlux.jsx`, `PartieTravaux.jsx`, `PartieSupports.jsx`, `PartieQuestions.jsx` | créés | Une partie chacun | 150 au plus chacun |
| `mobile/src/cours/ouvrirSupport.js` | modifié | Ouvrir aussi un document de la Bibliothèque (fiche avec `bibliotheque=<uid>`) | 40 |
| `mobile/src/api/donnees.js` | modifié | Ajout de `chargerDocumentsCours(idCours, page)` et `chargerDevoirFichier(id)` ; rien d'autre ne change | +15 lignes |
| `mobile/src/i18n.js` | modifié | Aide de l’entrée « Mes cours et supports » seulement (Q16), français et anglais | 2 lignes |
| `mobile/src/cours/textes.js` | créé | Textes de la liste et de l’espace, français et anglais, comme `etudes/textes.js` et `questions/textes.js` (§ 12) | 160 |
| `mobile/__tests__/donnees-cours.test.js`, `cours-liste.test.js`, `cours-espace.test.js`, `cours-style.test.js` | créés | § 8 | 300 au plus chacun |

**Hors de mon périmètre**, à coordonner :

| Fichier | Qui | Changement |
|---|---|---|
| `mobile/src/navigation/rubriques.js` | intégrateur | `cours` : `/bibliotheque` → `/cours` (Q15) |
| `mobile/src/app/bibliotheque.jsx` | Cursor | retirer « Mes cours » et « Mes modules » ; écarter les types cours, TD, TP, annales et exercices de la recherche (Q11), **après** la fusion de ce lot |
| `mobile/src/app/document/[id].jsx` | Cursor (BIB-10) | lire un document de la Bibliothèque de Planner (Q14) |
| `backend/…` | agent du serveur | S1 et S2 du § 6.2 |

## 6. Données et migration

### 6.1 Application

Aucune table. Le cache du téléphone garde, par cours, les titres, formats, poids et dates des supports et des documents, et l'état des travaux, sous `planner.cache.cours.<idCours>`, avec la date de la dernière ouverture. Il ne garde ni les questions, ni les réponses aux sondages, ni une adresse signée. Il est effacé à la déconnexion, comme le reste de `cache.js`.

### 6.2 Ce qui manque côté serveur (lot à part, Q12)

| N° | Manque | Proposition | Migration | Bloque |
|---|---|---|---|---|
| S1 | `GET /api/etudiant/cours` oublie les cours sans section publiée ni questions ouvertes | Rendre toutes les classes de l'étudiant pour l'année en cours (ses groupes et leurs descendants, par le résolveur d'`annees.js`, comme le « vu » de COU-05), avec les mêmes champs. Garder `questions_actives`. | non | le critère 1 (avant S1, la liste ne montre que les cours qui ont du contenu) |
| S2 | Les listes de devoirs de l'étudiant (`/devoirs`, `/devoirs/fichiers`) n'ont pas de date de création | Ajouter `donne_le` (`createdAt`), comme dans la liste de l'enseignant (`devoirs.js`, l. 262) | non | non : sans S2, le Flux montre les échéances, pas les nouveaux travaux |
| S3 | `/api/bibliotheque/documents` ne prend qu'un `type` | Accepter une liste (`type=cours,td,tp`) | non | non : le téléphone filtre lui-même |
| S4 | Une annonce ne vise pas un cours | `id_cours` facultatif sur l'annonce, choisi par l'enseignant (COU-12) | **oui** | non (Q4 : plus tard) |
| S5 | Fichiers des sections sur StudyLib | BIB-07, déjà prévu | non | non (Q8) |
| S6 | La vue d'un support (`versSupport`, `services/cours/sections.js`, l. 25) ne rend pas `id_document` : l'application ne peut pas écarter du bloc de la Bibliothèque un document déjà épinglé (Q1) | Rendre `id_document` pour un support `dans_bibliotheque` (document déjà public dans l'école) | non | le bloc « De la Bibliothèque », avec Q14 |

## 7. Sécurité, isolation et exigences produit

- **Aucune route nouvelle** dans ce lot de l'application ; chaque appel garde ses droits côté serveur (l'étudiant ne lit que ses classes, `classeAutorisee`). S1 garde la même règle d'école et d'année.
- **Isolation** : le cache est sur le téléphone, effacé à la déconnexion (téléphone prêté) ; aucune adresse signée n'est gardée (COU-05 N3) ; aucune question de classe n'est gardée (COU-04, I-11).
- **« Vu » (COU-05)** : quand l'espace rend `suivi_ouvertures`, la mention de COU-05 (Q7) est montrée avant l'ouverture d'un support de section, et l'ouverture passe par le `POST`. Un document du bloc Bibliothèque n'est pas un support de classe : il ne compte pas, et la mention ne s'y affiche pas.
- **Aucune donnée de mineur** : public du supérieur. Aucun envoi à un tiers.
- **EP-16** (français et anglais, § 12) ; **EP-18** et **EP-19** au § 7 ter ; **RI** : § 4.3.

## 7 bis. Ce que disent les études

Public d'abord servi : le **supérieur** (étape 3) — CM, TD, TP, groupes emboîtés. Reste neutre pour la suite : les noms des types passent par la traduction et le profil de vocabulaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R10 / N3 | [14](../../etude-marche/14-reprendre-et-depasser.md), § 2 et § 4 | appliquée | poids affiché avant chaque téléchargement (section et Bibliothèque) ; reprise par la fiche du document (`fix/cou-05-n3-reprise`) |
| M10 | 14, § 3 | appliquée | pas de nouvel onglet : l'entrée reste dans Études ; une partie éteinte par l'école n'apparaît pas |
| M18 | 14, § 3 | appliquée | une carte par cours, qui réunit le groupe du cours magistral et celui du TD (Q13) ; les types TD et TP rangés à part |
| N1 / EP-19 | 14, § 4 | appliquée | poids des appels de la liste et d'un cours mesuré et écrit dans la PR |
| R9 / N2 | 14, § 2 et § 4 | sans objet | appel hors ligne : rien à voir ici |
| Avenant 2, § 3 | [mob-ab-c-etude-parcours.md](mob-ab-c-etude-parcours.md) | appliquée | fréquence : une fois par semaine, donc deux gestes (Études, puis le cours) ; une tâche par écran |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Rien n'existe que sur le téléphone : les supports et les travaux sont aussi sur le site (« Mes cours », espace de la classe), que l'élève ouvre sur un poste de l'école ; l'enseignant projette ou imprime les supports. Un devoir fichier se rend sur papier : l'enseignant le note sans fichier (COU-02). Un sondage se répond sur le site ; à main levée, il n'est pas compté. | relecture : aucune donnée propre à l'application |
| **B. Connexion lente (Slow 3G) ou coupée** | Liste : 3 appels JSON, mesurés et écrits dans la PR. Un cours : 2 appels par classe et 1 à la Bibliothèque (50 documents par page). Le dernier état s'affiche d'abord depuis le cache, avec « mis à jour à HH:MM ». Sans réseau : lecture de la liste, des supports, des travaux et des fichiers déjà téléchargés ; sondages et questions : « Il faut du réseau pour… ». Téléchargement : poids avant, reprise après coupure (N3). | test de `chargerCours` sans réseau ; essai en mode avion sur l'émulateur ; mesure Slow 3G dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : l'enseignant projette l'espace de la classe depuis le site. C2 : supports imprimés, questions recueillies à l'oral et saisies par l'enseignant en son nom (COU-04). L'application n'ajoute rien qui manque au site. | relecture |

Aucun pays supposé : dates par `Intl` et la langue de l'application, fuseau de l'école.

## 8. Tests

1. **`donnees-cours.test.js`** (pur, sans React) :
   - deux classes du même cours → une carte, sections rangées par classe ;
   - un document de la Bibliothèque déjà épinglé → une seule fois ;
   - les types `article` écartés ; rangement Cours, TD, TP, Annales et exercices ;
   - les devoirs filtrés par `id_cours` et par mes groupes (`id_groupe` nul = tout le module) ; tri « À rendre » par échéance ;
   - le Flux : 30 jours pour les supports, 7 jours pour les échéances, ordre décroissant ;
   - « Nouveau » d'après la dernière visite.
2. **`cours-liste.test.js`** (rendu) : chargement ; échec avec « Réessayer » ; liste vide ; carte sans code ni groupe, avec « à rendre » et échéance ; cache affiché sans réseau avec l'heure.
3. **`cours-espace.test.js`** (rendu) : ouvre sur Flux ; `?partie=supports` ; partie Travaux absente quand les deux interrupteurs sont éteints ; Questions absente sans `questions_actives` ; Bibliothèque en 503 → bloc caché, sections affichées ; poids affiché sur chaque fichier ; lien de notification `idCours-idGroupe` → cours entier.
4. **`cours-style.test.js`** (source) : ni `Pressable` à style-fonction, ni `textTransform`, ni `letterSpacing`, ni `Left`/`Right`, ni couleur en dur, ni `MaterialCommunityIcons`, ni `Animated.View` à style mêlé, dans `app/cours/` et `cours/`.
5. Les tests existants (`sondages-ouverts`, `cours-classe-style`) restent verts.
6. **Contrôles** : `npx jest`, `npx eslint src`, `node scripts/verifier-neutre.mjs` ; émulateur à 320 dp, texte à 200 %, clair et sombre, français et anglais ; mode avion ; mouvement réduit.

## 9. Étapes de livraison

1. **Cette conception** (PR vers `feat/mob-ab-c`), validée par le chef ; le coordinateur transmet Q11 et Q14 à Cursor, Q15 à l'intégrateur.
2. **Lot serveur S1 (et S2 si le chef le veut)**, par l'agent que le coordinateur désigne, PR à part ; S, sans migration.
3. **Application, lot 1** (`feat/mob-ab-c-cours-et-supports`) : liste, espace, Flux (sondages et supports), Supports, Questions, cache. Peut commencer avant S1 : la liste montre alors les cours qui ont du contenu. Le bloc Bibliothèque reste caché tant que Q14 n'est pas fusionnée.
4. **Application, lot 2** : Travaux, échéances dans le Flux et sur les cartes, écran du devoir fichier.
5. **Cursor** : étagères retirées de la Bibliothèque, fiche du document sur la Bibliothèque de Planner ; **intégrateur** : chemin de l'entrée. Dans cet ordre, pour que l'étudiant ne perde jamais l'accès à ses cours.
6. Essai sur téléphone, comptes fictifs du seed ; grille du § 9 des règles d'interface dans chaque PR.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| La Bibliothèque perd ses étagères avant que l'espace soit fusionné : l'étudiant ne trouve plus ses cours | Ordre de l'étape 5 ; le coordinateur tient la fusion |
| Fichiers des sections illisibles tant que StudyLib est arrêté | Message clair (§ 4.3) ; BIB-07 les rend lisibles sans retoucher l'écran |
| Bibliothèque fermée par l'école (503) | Bloc caché, le reste marche |
| Beaucoup de documents pour un module (plusieurs pages de 50) | Pages chargées à la demande (« Voir plus »), comme les idées de la Bibliothèque |
| Une carte qui réunit deux groupes trompe l'étudiant (Q13) | Nom du groupe en sous-titre dans l'espace dès qu'il y a deux classes |
| Le cache montre un support retiré depuis | Remplacé dès la réponse du serveur ; un fichier retiré ne s'ouvre plus (le serveur refuse le lien) |

**Retour arrière** : remettre `/bibliotheque` dans `rubriques.js` (une ligne) ; l'ancien écran du cours est dans l'historique de `cours/[classe].jsx`.

## 11. Hors périmètre

Rendu d'un devoir fichier par le téléphone (Q6) ; annonces dans le Flux et leur lien à un cours (Q4, S4) ; le rôle enseignant (Q9, MOB-02) ; la Bibliothèque des archives (Cursor) ; BIB-07 et le reste de BIB-10 ; les notes (VSC-08) ; une messagerie de classe ; toute route ou migration du serveur.

## 12. Écart trouvé au codage (9 déc.), à valider par le coordinateur

Au début du lot 1, la lecture de `mobile/src/i18n.js` montre que **l'application n'a que le français et l'anglais** : pas d'arabe, ni dans `i18n.js` (1 044 lignes), ni dans les textes des modules récents (`etudes/textes.js`, `questions/textes.js`). Trois langues pour ce seul écran ne seraient pas choisissables.

- Les textes de la liste et de l'espace vont dans **`cours/textes.js`**, en français et en anglais, sur le modèle d'`etudes/textes.js`, avec un test d'alignement des clés. `i18n.js` ne change que pour l'aide de l'entrée (Q16).
- L'arabe (RI-28, EP-16) viendra avec l'arabe de toute l'application : c'est un autre lot. La mise en page en propriétés logiques (RI-41) le prépare.

Rien d'autre ne change : c'est la place des textes dans le code, réversible à l'intérieur du module.

Autres écarts du lot 1, tous réversibles à l'intérieur du module :

- **S6, manque côté serveur trouvé au codage** : la vue d'un support ne rend pas `id_document` (§ 6.2). Le bloc « De la Bibliothèque » attend donc Q14 **et** S6 ; la constante `BIBLIOTHEQUE_DANS_COURS` reste à `false`.
- **Pastille « Nouveau »** : la liste relit en arrière-plan l'espace et les sondages de chaque classe (trois cours à la fois), sinon la pastille ne s'allumerait jamais (§ 4.1 corrigé). Pour 8 cours de deux classes : 32 petites réponses JSON, mesurées dans la PR.
- **Aucune animation au changement de partie** (§ 4.3 corrigé) : c'est un geste répété, que l'avenant 2 laisse sans animation.
- **COU-05 (« vu »)** : la mention et la variante `POST` de l'ouverture ne sont pas dans le lot 1. L'application garde le `GET`, qui ne collecte rien. Elles se feront avec la fiche du document (Cursor), quand une école allumera COU-05.
- **Lien « Tous les supports » d'une séance** (`seance/BlocSupports.jsx`, hors de mon périmètre) : il ouvre l'espace sur Flux. Il devrait passer `partie: 'supports'` ; à confier à l'agent de la séance.
- **`cours/useCours.js`** : les crochets d'état des écrans, sortis des écrans pour qu'ils restent sous 100 lignes (§ 5).
