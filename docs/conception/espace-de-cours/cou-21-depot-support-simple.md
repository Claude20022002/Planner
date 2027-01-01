# COU-21 · Déposer plusieurs fichiers dans un cours

| | |
|---|---|
| Module | [Espace de cours](../../plan/modules/COU-espace-de-cours.md) |
| Branche | `etude/cou-21-depot-support-simple`, base `63c57391b` |
| Rédigé par | Codex, le 1er janvier 2027 |
| **Validé** | par le chef, le 1er janvier 2027, avec les propositions du § 6 |

## 1. Objet et parcours actuel

Le prof choisit plusieurs fichiers. Le bilan dit lesquels sont publiés dans la section annoncée et lesquels reprendre.

| Surface | Gestes depuis l'écran Supports, hors navigation dans les dossiers |
|---|---|
| Téléphone | **4 appuis dans Planner**. Ajouter, Fichier, choisir la section, déposer. Le sélecteur système prend **1 fichier**, avec sélection et validation selon l'appareil. En classe vide, **1 appui de plus** crée Cours, TP et TD. Publier est présélectionné à l'ouverture. Choisir Brouillon coûte un appui. Le chemin courant peut enlever le menu Fichier, la création préalable et le choix de section. [Écran](../../../mobile/src/classes/PartieSupportsEnseignant.jsx#L137-L155), [formulaire](../../../mobile/src/enseignant/supports/FormulaireSupport.jsx#L24-L36), [sélecteur](../../../mobile/src/classes/choix.js#L19-L23), [API](../../../mobile/src/classes/api.js#L36). |
| Site | **1 clic dans Planner** ouvre le sélecteur, puis le choix système lance l'envoi. Le glisser-déposer prend **1 geste**. La zone appartient à la section. Il n'y a aucun choix de publication. En classe vide, **1 clic de plus** crée Général. Ce clic peut disparaître. [Zone de dépôt](../../../frontend/src/components/espaceCours/ZoneDepot.jsx#L45-L90), [section](../../../frontend/src/components/espaceCours/SectionCours.jsx#L62-L72), [classe vide](../../../frontend/src/pages/EspaceClasse.jsx#L65-L81), [visibilité par défaut](../../../backend/models/SupportCours.js#L22). |

## 2. Parcours proposé

- **Téléphone.** « Choisir des fichiers » ouvre le sélecteur multiple. Au retour, afficher les noms, la destination et le mode. « Publier les fichiers » lance l'envoi. « Retirer » et « Garder en brouillon » sont secondaires, comme les liens et la gestion des sections.
- **Site.** Garder la zone utilisable au clavier et l'ajouter en classe vide. Afficher la destination et le mode avant le choix ou le glisser-déposer, qui lance l'envoi. « Garder en brouillon » est secondaire. Garder le lot affiché pendant la relecture de la classe.
- **Destination.** Présélectionner la section de départ. Depuis la classe, proposer la première section ou « Général » si la classe est vide. Le premier dépôt confirmé fixe la section du lot. Signaler toute section fermée ou programmée. [Route de classe](../../../backend/routes/espaceCoursRoutes.js#L70-L73), [route de section](../../../backend/routes/espaceCoursRoutes.js#L105-L107), [historique](../../../backend/services/cours/sections.js#L130-L134), [natif](../../../backend/services/cours/documentsCours.js#L42-L50).

```mermaid
flowchart LR
    A[Choix multiple] --> B[Envoi fichier par fichier]
    B --> C[Bilan dans la section]
    C --> D[Reprendre les fichiers en attente]
```

## 3. Ce que voit l'étudiant

**A. Recommandée.** Un support par fichier. L'étudiant voit une ligne par document dans la section, avec son poids et son ouverture propres. Réutiliser `SupportsCours.id_document` et les listes actuelles. Aucune migration. **B.** Un support et plusieurs pièces. L'étudiant ouvre une seule ressource et choisit sa pièce. Il faut une table COU liée au support, une migration additive avec reprise des pièces uniques, et adapter les lectures et suppressions. Réserver un numéro si le chef retient B. [Modèle](../../../backend/models/SupportCours.js#L12-L25), [liste affichée](../../../frontend/src/components/espaceCours/SectionCours.jsx#L42-L55), [filtre étudiant](../../../backend/services/cours/sections.js#L64-L82).

## 4. Envoi, reprise et droits

- Envoyer un fichier à la fois. Afficher sa progression et son résultat. Laisser passer les suivants après un refus de fichier. Mettre en pause si le réseau manque ou si le quota horaire est atteint. Garder **20 Mo par fichier**, **21 Mio pour le formulaire** et **30 requêtes de dépôt par heure et par compte**. En natif, garder une place par compte et deux par instance. [Limiteur](../../../backend/routes/espaceCoursRoutes.js#L37-L49), [bornes natives](../../../backend/services/cours/depotSupport.js#L19-L39), [fichier](../../../backend/services/bibliotheque/fichiers.js#L11), [formulaire](../../../backend/services/cours/studylib.js#L17).
- Après 10 s, « Arrêter » coupe la requête et met le lot en pause. Après coupure ou arrêt, marquer le fichier en cours « À vérifier ». Relire la classe. Un titre identique ne prouve pas l'arrivée. « Reprendre » relance seulement les fichiers sans écriture possible. Les autres demandent une vérification du prof. Effacer les copies confirmées ou retirées, puis le reste à la fermeture ou à la déconnexion. [Relecture actuelle](../../../mobile/src/enseignant/supports/recu.js#L15-L23), [cache et garde](../../../mobile/src/fichiers/copies.js#L8-L29).
- Pour un brouillon, écrire `visible: false` à la création. Le mobile masque aujourd'hui après le dépôt. Garder `espace_cours.ecrire`, le contrôle de classe avant lecture, les 404 hors classe, les contrôles de contenu et les règles d'ouverture. Isolation I-1, I-5, I-10 et I-11. Les supports restent conservés tant que le cours existe. [Masquage](../../../mobile/src/classes/depot.js#L69-L94), [cible et historique](../../../backend/services/cours/supports.js#L34-L68), [natif](../../../backend/services/cours/documentsCours.js#L58-L71), [ouverture](../../../backend/services/cours/supports.js#L173-L183), [registre](../../conformite/registre-traitements.md#L117-L118).

**Précision de la coordination, 1er janvier.** Le formulaire passe parfois tel quel à StudyLib : un champ de plus y serait illisible ou refusé. Le brouillon s'écrit donc dans l'adresse du dépôt, `?visible=false`. Seuls `true` et `false` passent. Toute autre valeur donne 400, après le contrôle du droit et avant la lecture du fichier. Sans ce réglage, le support est visible, comme aujourd'hui. Un lien prend `visible`, vrai ou faux, dans son corps. Le client lit `visible` dans la réponse : un serveur plus ancien ignore la demande, et le client masque alors le support comme il le fait aujourd'hui.

## 5. Lots proposés pour la voie A

Un propriétaire par lot. Intégrer le serveur avant les clients. Au retour arrière, retirer d'abord les nouvelles entrées des clients.

| Lot et propriétaire | Fichiers | Tests à ajouter ou étendre |
|---|---|---|
| Serveur (M) | `backend/routes/espaceCoursRoutes.js`, `backend/services/cours/supports.js`, `backend/services/cours/documentsCours.js`, `docs/api/espace-cours.md` | `backend/tests/integration/espaceCoursNatif.test.js`, `espaceCoursNatifDeuxEcoles.test.js`, `espaceCoursHistorique.test.js` dans le même dossier. Brouillon invisible dès la création, 404, sécurité, limites et ancienne requête. |
| Téléphone (M) | `mobile/src/classes/PartieSupportsEnseignant.jsx`, `choix.js`, `depot.js`, `textes.js` dans le même dossier. `mobile/src/enseignant/supports/FormulaireSupport.jsx`, `ListeSupports.jsx`, `recu.js` dans le même dossier. | `mobile/__tests__/classes-supports-ecran.test.js`, `classes-depot.test.js`, `copies-temporaires.test.js` dans le même dossier. Classe vide, section choisie, refus isolé, réponse perdue, arrêt et purge. |
| Site (M) | `frontend/src/pages/EspaceClasse.jsx`, `frontend/src/components/espaceCours/ZoneDepot.jsx`, `frontend/src/services/espaceCours.js`, `frontend/src/i18n/fr.js` et `en.js` dans le même dossier. | `frontend/tests/parcours/espaceCours.spec.cjs`. Sélection multiple au clavier, glisser-déposer, bilan et reprise. |

**Études et recette.** Pilote du supérieur. EP-20 utilise le stockage actuel de COU sans bibliothèque partagée. En EP-18 A et C, projeter ou imprimer les documents disponibles, sinon déposer plus tard. En B, couper le réseau sur Slow 3G et mesurer les octets (EP-19). R10 et N3 gardent le poids et la reprise du téléchargement. Vérifier la grille RI § 9, le lecteur d'écran, 320 px, 200 % et le sens droite à gauche. [Études](../../etude-marche/14-reprendre-et-depasser.md#L54), [COU-05](cou-05-n3-reprise.md), [règles d'interface](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran).

## 6. Questions au chef

Le chef a retenu les trois propositions le 1er janvier 2027.

1. Plusieurs lignes ou un support avec plusieurs pièces ? Retenir A, un support par fichier.
2. La première section, ou Général en classe vide, convient-elle par défaut ? Garder cette règle et rendre la destination visible avant l'envoi. Garder Cours, TP et TD en option, selon [MOB-23](../application/mob-23-applications-enseignant.md#L62).
3. Quelle reprise faut-il après un résultat incertain ou une fermeture ? Garder la reprise sur le même écran. Après fermeture, relire la section et resélectionner les fichiers nécessaires. Un nouvel envoi incertain demande un choix explicite.

## 7. Avenant 1 : le dossier, le descriptif et les supports par date

| | |
|---|---|
| Demandé par | le chef, le 1er janvier 2027, pendant l'essai sur son iPhone, avec une image d'exemple |
| Rédigé par | la coordination de Cursor, le 1er janvier 2027 |
| **Validé** | par le chef, le 1er janvier 2027, avec les cinq propositions du § 7.6 et la migration 0149 |

![Maquette des quatre écrans du téléphone](cou-21/maquette-depot-telephone.png)

La maquette utilise des données fictives, les couleurs et la police de la charte.

### 7.1 Ce qui change pour le prof, sur le téléphone

1. **Le dépôt** est un écran à part. Un dossier porte le nom de la section. Chaque fichier ou lien choisi y est une feuille, avec son nom, son type, son poids et une croix pour le retirer.
2. **« Ajouter un fichier ou un lien »** ouvre un choix : des fichiers, plusieurs à la fois, ou un lien avec son titre et son adresse. Un même dépôt peut mêler les deux.
3. **Un descriptif** facultatif s'écrit sur chaque feuille. Les étudiants le lisent sous le titre.
4. **« Publier les 2 supports »** lance l'envoi. « Garder en brouillon » reste secondaire. La progression, l'arrêt et la reprise du § 4 restent.
5. **Après le dépôt**, le prof arrive sur « Supports déposés ». Tous les supports de la classe y sont regroupés par date de dépôt, le plus récent en haut. Si un fichier est refusé ou à vérifier, le prof reste sur le dépôt, qui dit lequel reprendre.

« Supports déposés » remplace l'écran Supports de la classe. « Par section » garde la vue actuelle, avec la création, la modification et la copie des sections.

### 7.2 Ce qui existe et ce qui manque

- La date de dépôt est déjà rendue par le serveur (`createdAt`, `backend/services/cours/sections.js`). Le regroupement se fait sur le téléphone, au jour de l'école.
- L'envoi d'un lien et le lot de fichiers existent (`mobile/src/classes/depot.js`, `mobile/src/enseignant/supports/lotDepot.js`). Le lot doit accepter un lien.
- `SupportsCours` n'a aucun champ pour un descriptif. Il faut une colonne `description`, 300 caractères, vide par défaut. Migration additive, numéro **0149**, réservé.
- Le formulaire d'un fichier part parfois tel quel à StudyLib, et une adresse se retrouve dans les journaux. Le descriptif passe donc par `PUT /supports-cours/:id`, juste après le dépôt. S'il échoue, le support reste déposé, et le bilan propose de renvoyer le descriptif seul.

### 7.3 Règles du descriptif

Texte brut, 300 caractères au plus, comme l'objectif d'une section. Le serveur refuse le reste avec un message clair. Seuls l'auteur du support et le responsable qui modère la classe le modifient. L'étudiant le lit seulement quand le support lui est ouvert. Il ne passe jamais dans le journal de sécurité.

### 7.4 Couleurs et accessibilité

- Fond bleu nuit, dossier bleu clair, feuilles blanches, par les jetons de la charte. Le vert de l'exemple désigne un état chez nous (RI-03) et le jaune est réservé aux jeux : ils ne servent pas ici.
- Avec une couleur d'école, le fond la suit, et le texte garde un contraste de 4,5:1. Le mode sombre a ses propres jetons.
- Une seule action pleine par écran (RI-01). Croix de 44 px, nommée « Retirer », avec le nom du fichier. L'inclinaison des feuilles est un décor : elle disparaît quand le texte est agrandi.
- Textes en français et en anglais, comme le reste du dépôt sur le téléphone.

### 7.5 Lots

| Lot | Contenu | Tests |
|---|---|---|
| Serveur (S) | Migration, `SupportCours.js`, `sections.js`, `supports.js`, `docs/api/espace-cours.md` | Longueur, texte brut, droits, 404 hors classe, deux écoles, ancien client |
| Téléphone, prof (M) | Écran de dépôt, choix d'ajout, descriptif, liste par date et par section | Lot mêlant fichiers et lien, descriptif perdu, regroupement autour de minuit, refus isolé, grand texte |
| Lecture (S) | Descriptif affiché chez l'étudiant, sur le téléphone et sur le site, et modifiable par le prof sur le site | Affichage, brouillon invisible, texte long, sens droite à gauche |

Le serveur part de `feat/cou-21-serveur`, le téléphone de `feat/cou-21-telephone`, qui n'est pas encore envoyée : un seul dépôt neuf arrive chez les profs. La PR du serveur porte une migration, donc le chef la fusionne.

Sans la migration, les lots du téléphone marchent quand même : le descriptif ne s'affiche que si le serveur rend ce champ.

### 7.6 Questions au chef

Le chef a retenu les cinq propositions le 1er janvier 2027.

1. Un descriptif par support, ou un seul pour tout le dépôt ? Proposition : un par support, facultatif.
2. « Supports déposés » montre-t-il la classe ouverte, ou toutes les classes du prof ? Proposition : la classe ouverte.
3. Garder un second affichage « Par section », pour gérer les sections ? Proposition : oui, avec « Par date » à l'ouverture.
4. Le fond bleu nuit et le dossier bleu clair conviennent-ils ? Proposition : oui, comme sur la maquette.
5. Le site garde-t-il son dépôt actuel, avec le descriptif en plus ? Proposition : oui, le nouveau dessin est pour le téléphone.
