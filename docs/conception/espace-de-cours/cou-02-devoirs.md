# COU-02 · Devoirs avec rendu de fichier (après revue de sécurité) — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/cou-02-devoirs` |
| Rédigé par | agent de Cursor, le 2026-12-01 |
| **Validé** | **par le chef, le 5 déc. 2026 à 18 h 05** (outil de questions, sur le résumé du coordinateur), avec toutes les propositions du § 3 |
| Mission | [decisions-rouvertes](../../plan/missions/decisions-rouvertes.md) |
| Source mesurée | `origin/main` `59a688d7` ; décisions 11 oct. (masqués), 25 oct. (retour fichier), 21–29 nov. (BIB voie B, sans antivirus) |

## 1. Objet et critère de « terminé »

**Du module** :

- un fichier interdit est refusé ;
- un étudiant ne voit que son rendu ;
- le rendu tardif est marqué ;
- un parcours complet le prouve.

**Précisé pour COU-02** : à la fin,

1. l'enseignant peut **créer un devoir de type `fichier`** (titre, consignes, date limite, groupe/cours) et y joindre un **énoncé** optionnel ;
2. l'étudiant **dépose un fichier** (contrôles taille / type / signature, stockage **MinIO** préfixe école — modèle BIB-05), **voit uniquement son** rendu, et peut le remplacer tant que non noté (Q6) ;
3. un dépôt **après** la date limite est **accepté** et marqué `en_retard` (Q5), sauf option « dépôt fermé » si le chef la retient ;
4. l'enseignant **télécharge** le rendu, **note** (0–20) + commentaire ; l'étudiant est notifié (chemin existant « Devoir corrigé ») ;
5. la **revue de sécurité** est écrite et appliquée : alignée BIB-05/06 (**pas d'antivirus produit** pour l'instant, Q2) ; le libellé « antivirus » du module est corrigé au visa ;
6. les **devoirs-quiz** (ClassQuiz) restent derrière `DEVOIRS_ACTIFS` ; le fichier a **`DEVOIRS_FICHIER_ACTIFS`** (Q1).

**Vérification** : (a) type interdit → 400/415 ; (b) étudiant A ne GET pas la copie de B ; (c) dépôt après limite → `en_retard` true ; (d) parcours enseignant→étudiant→note bout en bout sous flag ON.

## 2. Ce qui existe

| Élément | Où | Pour COU-02 |
|---|---|---|
| Flag D-1 | `shared/fonctions.js` : `DEVOIRS_ACTIFS = false` | Masque UI / i18n |
| Flag D-2 | `DEVOIRS_ACTIFS` env ; `exigerDevoirsActifs` → 503 `DEVOIRS_FERMES` | Ferme routes devoirs (sauf quiz-disponibles) |
| Devoir-quiz | `devoirRoutes` + `devoirs.js` | Création `type=quiz` seulement ; rendu JSON ; deadline = refus 409 |
| Type `fichier` | ENUM sur `Devoir` (mig. 0024) | Création refusée ; lecture → 404 « Ancien devoir fichier » |
| Tables | `Devoirs`, `DevoirsRendus` (`en_retard`, `commentaire`, `note_le`), `FichiersDevoirs` (**BLOB** `contenu`) | Modèles orphelins côté fichier |
| Ancien code fichier | retiré ~10 oct. (`6bb4b79b`) | PUT enonce/copie/note ; retard accepté ; 10 Mo ; `verifierFichier` |
| `utils/fichiers.js` | signatures magiques | Encore utilisé (annonces) |
| BIB-05/06 | MinIO seau `planner`, préfixe école ; 20 Mo ; PDF/Office ; **sans antivirus** | Cible stockage ; `DOMAINES` n'inclut pas encore `devoirs` |
| StudyLib | non redéployé (voie B) | Ne plus y stocker les rendus |
| Front fichier | `DevoirFichier.jsx` absent | À recréer |
| Mobile | `devoir/[id].jsx` = QCM | Pas de dépôt fichier |
| Décision 25 oct. | `decisions.md` ; archive §14.6 | Retour devoir-fichier, MinIO, 20 Mo |
| Rouvert 28 nov. | décisions rouvertes | Plan de produit |

**Ce qui gêne** : flag ON ne ramène **pas** le fichier (seulement le quiz) ; BLOB en base contraire à BIB ; critère module dit encore « antivirus » alors que BIB-06 l'a écarté ; dépendance ClassQuiz pour une partie de l'UI « donner un devoir ».

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Périmètre : fichier seul, ou aussi quiz ? | **COU-02 = devoir-fichier** (MinIO). Mesure code : `DEVOIRS_ACTIFS` / `exigerDevoirsActifs` ferme **aussi** les devoirs-quiz ClassQuiz (`devoirRoutes`, service `type=quiz`, UI). Proposition : **deux drapeaux** — `DEVOIRS_FICHIER_ACTIFS` (fichier COU-02) et `DEVOIRS_ACTIFS` (quiz ClassQuiz, comportement actuel). Livrer le fichier sans rouvrir ClassQuiz. | | oui |
| 2 | **Antivirus** ? | **Sans antivirus** pour l'instant (aligné BIB-06 / INS-01). Contrôles : taille, MIME annoncé, **signature magique** (+ structure Office comme BIB si applicable). Corriger le libellé du module COU-02. | | oui |
| 3 | **Types** acceptés ? | Premier lot = **même jeu que BIB** (PDF, DOC, DOCX, PPT, PPTX) + images déjà dans `fichiers.js` (PNG/JPEG/WebP) si utiles aux énoncés. **Pas** la liste large §14.6 (code source, odt, archives génériques) en V1. | | oui |
| 4 | **Taille** max ? | **20 Mo** comme BIB-05 (plus les 10 Mo BLOB historiques). Pas de réglage par école en V1. | | oui |
| 5 | **Après la deadline** ? | **Accepter** le dépôt et poser `en_retard = true` (ancien comportement + §14.6). Option « fermer le dépôt » = hors V1 ou bool sur le devoir (proposition : **hors V1**). | | oui |
| 6 | **Remplacer** sa copie ? | Tant que `note === null` : oui (écrase l'objet MinIO + métadonnées). Une fois noté : 409. | | oui |
| 7 | **Stockage** ? | Seau `planner`, préfixe `ecoles/<école>/devoirs/...` ; ajouter le domaine `devoirs` dans `DOMAINES` de `stockage.js`. Métadonnées en base (`FichierDevoir` **sans** BLOB `contenu` — migration qui retire la colonne ou la laisse null). Liens téléchargement signés (modèle BIB). | | oui |
| 8 | **BLOB historiques** ? | « Aucune donnée réelle » **n'est pas prouvé**. Migration **irréversible** : avant `removeColumn('contenu')`, `SELECT COUNT(*) FROM FichiersDevoirs` (+ éventuellement `SUM(LENGTH(contenu))`) ; si `COUNT > 0` → **arrêter** la migration. Commande prod pour le chef : `SELECT COUNT(*) AS n_fichiers, COALESCE(SUM(LENGTH(contenu)),0) AS octets_blob FROM FichiersDevoirs;` — visa seulement si n=0 (ou purge/export hors V1). Pas de BLOB→MinIO en V1. | | **oui** |
| 9 | **Dépendance BIB** ? | Code après **BIB-05** (stockage) disponible sur `main` ; réutiliser le client stockage. BIB-06 API bibliothèque **pas** requise pour le catalogue ; seulement les primitives fichiers. | | oui |
| 10 | **Notation** V1 ? | Note 0–20 + commentaire texte. **Pas** de fichier annoté en retour (reporté). | | oui |
| 11 | **Multi-fichiers** par rendu ? | **Un fichier** par rendu en V1 (comme l'ancien). Multi = plus tard. | | oui |
| 12 | **Mobile** dépôt fichier ? | **Web d'abord** en COU-02. Mobile : lecture consignes / statut / note si simple ; dépôt fichier = lot suivant ou hors périmètre. | | oui |
| 13 | **Interrupteur par école** ? | Non en V1 : flag global install (comme aujourd'hui). `bibliotheque_active` n'est pas recopié. | | non |
| 14 | Versement au **carnet** (VSC-08) ? | **Non** en COU-02. Note dans `DevoirRendu` seulement ; COU-06 / VSC plus tard. | | oui |
| 15 | Migration : numéro ? | **Réservé au visa** (drop BLOB + domaine stockage ; éventuellement colonnes `cle_objet` / `empreinte` sur `FichierDevoir`). | | non |
| 16 | Exemples ? | Fictifs : « M. Benali », groupe « Gestion 2A », fichier `dossier-2099.pdf`. | | non |
| 17 | Découpage L ? | **Trois lots** : (a) migration + stockage MinIO + API fichier (énoncé/copie/note) + tests sécurité ; (b) UI web enseignant/étudiant ; (c) flag fichier ON + notifications + recette parcours + mobile lecture seule. | | oui |
| 18 | **Conservation** copies / MinIO ? | Proposition : **2 ans** après `date_limite`, puis purge job (métadonnées + objet) ; énoncés enseignant : même durée. | | **oui** |
| 19 | **Compte anonymisé** : sort des copies ? | À l'anonymisation : **supprimer** objets MinIO des copies de cet `id_user` + lignes `FichiersDevoirs` / rendus liés. En COU-02 : suppression complète des fichiers de la personne (pas de conservation anonymisée des objets). | | **oui** |

## 4. Solution

### 4.1 Principe

Recréer le **devoir-fichier** sur le socle BIB (MinIO, contrôles, isolation), derrière la même discipline d'interrupteur que les devoirs masqués, sans rouvrir StudyLib ni un antivirus produit.

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant En as Enseignant
    participant S as API devoirs
    participant M as MinIO
    participant Et as Étudiant

    En->>S: POST devoir type=fichier
    En->>S: PUT énoncé (optionnel)
    S->>M: objet préfixe devoirs/
    Et->>S: PUT copie (fichier)
    S->>S: taille, MIME, signature
    S->>M: stocker / remplacer si non noté
    S->>S: en_retard si après date_limite
    En->>S: GET copie ; PUT note
    S-->>Et: notif. Devoir corrigé
```

### 4.3 API (proposition, noms à caler sur l'ancien)

Sous `exigerDevoirsFichierActifs` (nouveau, Q1) pour le fichier ; le quiz reste sous `exigerDevoirsActifs` :

- `POST /api/devoirs` accepte `type: "fichier"` (+ champs consignes, dates…)
- `PUT/GET …/enonce` — enseignant
- `PUT/GET …/copie` — étudiant (PUT) ; enseignant GET copie d'un `id_user`
- `PUT …/copies/:idUser/note` — enseignant (**aussi sans fichier** : rendu papier EP-18, Q ci-dessous)
- Lister / détail : ne plus 404 les `type=fichier` actifs

Réutiliser limiteurs auth / upload raisonnables (aligner BIB quotas si pertinent).

### 4.4 Données

```text
FichierDevoir (évolué)
  id_fichier, id_devoir, id_user (null = énoncé)
  nom, type_mime, taille
  cle_objet          VARCHAR   MinIO
  empreinte          VARCHAR   SHA-256
  -- contenu BLOB : retiré (migration)

DevoirRendu
  … + mode_rendu éventuel (`fichier` | `papier` / `sans_fichier`) ; brancher en_retard, note, commentaire, note_le
```

### 4.5 UI web

- Enseignant : créer devoir fichier (hors panneau « quiz seulement »), déposer énoncé, voir copies, noter — **y compris un étudiant sans fichier** (rendu papier EP-18 en V1).
- Étudiant : consigne, dépôt, statut retard, note/commentaire.
- Masquage tant que `DEVOIRS_FICHIER_ACTIFS` off ; quiz inchangé derrière `DEVOIRS_ACTIFS`.

### 4.6 Lot b : écrans

Le drapeau du site `DEVOIRS_FICHIER_ACTIFS` reste `false` (lot c l'allume). Tant qu'il est éteint, aucun de ces écrans n'est dans la page. `ZoneQuizEtDevoirs` et `PanneauDevoirs` ne changent pas : le quiz reste derrière `DEVOIRS_ACTIFS`.

Le poids est écrit avant un dépôt et avant un téléchargement (N3). Un fichier de plus de 20 Mo n'est pas envoyé. Pendant l'envoi, une barre avance et « Arrêter » coupe l'envoi (RI-35 : un dépôt de 20 Mo peut dépasser 10 s).

#### Esquisses

**Liste.** Titre « Devoirs à rendre ». Un champ « Filtrer par le titre ». Enseignant : une seule action principale, « Donner un devoir ». Chaque ligne : titre, module, groupe, date limite en toutes lettres, et soit le nombre de copies, soit « À rendre », « En retard » ou la note. « En retard » est un mot, pas une couleur seule.

**Donner un devoir (enseignant).** Fenêtre : titre, consignes, classe (les siennes, la classe venue de Mes classes déjà choisie), date limite. « Donner le devoir » et « Annuler ». Une erreur est sous le champ qui la porte. La saisie reste après un refus.

**Devoir, enseignant.** Consignes. Énoncé : poids, puis « Déposer l'énoncé ». S'il y en a déjà un, « Remplacer l'énoncé » ouvre une fenêtre dont l'autre bouton est « Annuler ». Liste des étudiants, filtre par le nom. Chaque ligne : nom, « Aucun fichier » ou le nom du fichier et son poids, « En retard » s'il y a lieu, note. « Noter » vaut aussi sans fichier. « Télécharger » montre le poids avant le clic.

**Devoir, étudiant.** Consignes, date limite, énoncé avec son poids. Dépôt : le poids du fichier choisi est affiché avant l'envoi. Remplacer sa copie propose « Annuler ». Après la date limite, le mot « En retard ». La note et le commentaire, quand ils existent.

#### Où ils se branchent

- `Jeux.jsx`, juste après `ZoneQuizEtDevoirs` : la liste de l'enseignant. Activités (`/jeux`) est sa page ; l'étudiant n'y reste pas (`AccueilJeux` l'envoie vers `/quiz`).
- `Quiz.jsx` (`/quiz`) : la même liste pour l'étudiant. C'est sa porte d'entrée déjà en menu. La liste quiz de `PanneauDevoirs` ne lui est pas montrée aujourd'hui, pour la même raison.
- `MesClasses.jsx` et `SeanceEnCours.jsx` : un second bouton, seulement si le drapeau fichier est allumé. Il ouvre Activités avec la classe déjà choisie (`donnerDevoirFichier`), sur le modèle du bouton quiz (`donnerDevoir`, qui reste derrière `DEVOIRS_ACTIFS`).
- Routes `/jeux/devoirs-fichier` et `/jeux/devoirs-fichier/:id`, déclarées avant `/jeux/:code`. Les deux rôles. Le drapeau éteint : la page ne montre rien de ces écrans.

#### Grille (règles d'interface, § 9)

L'application n'a pas l'arabe : `LANGUAGES` ne contient que le français et l'anglais. RI-28 est tenue pour ces deux langues. L'arabe n'est pas ajouté ici ; il attend le chantier qui l'ouvrira dans l'application. C'est le même écart sur les quatre écrans.

Les boutons portent un verbe et un nom, jamais une icône seule (RI-05). Aucun `window.confirm` (RI-07). Tout est un champ, un bouton ou une fenêtre : clavier et Échap, cibles d'au moins 24 px, 44 px pour l'action principale (le thème des boutons est déjà à 44 px) (RI-17, RI-18). Le retard, l'absence de fichier et la note sont des mots (RI-20). 413, 415 et 409 deviennent des phrases traduites ; aucun code HTTP à l'écran (RI-24). Chargement, échec avec « Réessayer », liste vide avec son action, filtre sans résultat : quatre états distincts (RI-27). Erreur sous le champ, saisie gardée (RI-31, RI-32). Propriétés logiques seulement : pas de `marginLeft`, `paddingRight`, `left` ni `textAlign: 'left'` (RI-41).

| Écran | RI-27 : les quatre états | Action de la liste vide | Remplacement |
|---|---|---|---|
| Liste enseignant | squelette ; échec et « Réessayer » ; « Aucun devoir » et « Donner un devoir » ; filtre sans résultat et « Effacer le filtre » | Donner un devoir | — |
| Liste étudiant | les mêmes, sans création | « Voir mes cours » | — |
| Donner un devoir | squelette des classes ; échec et « Réessayer » ; « Aucune classe » ; filtre de classes sans résultat | — | — |
| Devoir enseignant | les quatre états sur la liste des copies | « Aucun étudiant dans cette classe » | Remplacer l'énoncé : « Annuler » |
| Devoir étudiant | les quatre états au chargement de la page (échec, vide si le devoir n'a pas de contenu à montrer, filtre sans objet : le champ de filtre n'est pas affiché quand il n'y a qu'un devoir) | — | Remplacer la copie : « Annuler » |

Le filtre « sans objet » de l'écran étudiant : la page montre un seul devoir. Les quatre états sont ceux du chargement de cette page (chargement, échec, devoir introuvable traité comme échec, et l'état vide si l'enseignant n'a encore rien écrit). Il n'y a pas de filtre qui viderait une liste d'un seul élément : le dire ici plutôt que d'inventer un filtre.

### 4.7 Lot c : avant la mise en service

Les deux drapeaux restent éteints. `DEVOIRS_FICHIER_ACTIFS` du site (`shared/fonctions.js`) et la variable du serveur ne passent pas à `true` ici. Les allumer est une décision du chef, à la mise en service : un commit d'une ligne à part, pas dans ce lot.

**Mise en service décidée par le chef le 27 déc. 2026**, branche `feat/cou-02-ouvrir-devoirs` : le drapeau partagé passe à `true`, les deux modèles d'environnement portent la variable du serveur. Le chef fusionne lui-même, et pose `DEVOIRS_FICHIER_ACTIFS=true` au déploiement.

#### Notifications

À la création, une notification « Nouveau devoir » par étudiant visé, une seule. À la première note, une notification « Devoir corrigé » pour cet étudiant, une seule : changer la note ensuite n'en renvoie pas. Mêmes titres que les devoirs-quiz (`services/quiz/devoirs.js`, `creerNotificationsMultiples`). Le lien ouvre `/jeux/devoirs-fichier/:id`.

Rien n'est écrit tant que la variable du serveur est éteinte. La route répond 503 avant le service, et le service n'écrit pas non plus. Un test le prouve.

Le filtre `sansNotificationsDeDevoirs` (`services/quiz/devoirsActifs.js`) masque ces deux titres quand les devoirs-quiz sont fermés. La question 1 laisse le quiz fermé au moment où le fichier s'ouvrira. Le filtre ne masque donc ces titres que lorsque les deux drapeaux sont éteints. Sinon une notification de devoir fichier ne serait jamais lue. Les anciennes notifications de quiz qui portent les mêmes titres redeviennent visibles quand le fichier s'ouvre : aucune colonne ne les distingue.

`backend/services/annonces/` n'est pas modifié.

#### Q18, conservation

Deux ans après `date_limite`, anniversaire calendaire : la purge court dès que cette date est atteinte. La tâche quotidienne déjà en place (`purgerSecurite` dans `server.js`, au démarrage puis toutes les 24 h) retire les objets MinIO de l'énoncé et des copies, puis les lignes `FichiersDevoirs`. L'objet part avant la ligne. Si MinIO échoue, la ligne reste et le passage suivant réessaie. Les autres lignes du même passage continuent.

Le devoir et les `DevoirsRendus` ne sont pas purgés. La note et le commentaire n'ont pas d'autre copie (question 14 : pas de versement au carnet). Après la purge, l'écran montre la note sans fichier, comme un rendu papier (EP-18). Supprimer le devoir emporterait la note. Les consignes écrites restent sur le devoir ; seul le fichier d'énoncé part.

#### Q19, anonymisation

À l'anonymisation (`services/desactivation/anonymisation.js`), avant de retirer l'identité : les objets MinIO des copies de cette personne, puis les lignes `FichiersDevoirs` de ces copies, puis ses `DevoirsRendus` de devoirs fichier (question 19 déjà visée : rendus liés). Les rendus de quiz ne sont pas touchés. Un énoncé (`id_user` nul) reste, même si l'enseignant qui l'a déposé est anonymisé. Le devoir reste. L'autre étudiant de la même classe reste intact : son objet, sa ligne et sa note.

Si MinIO échoue, la ligne de la copie en échec reste, le compte n'est pas anonymisé, et la même action réessaie. Une copie déjà retirée ne bloque pas le nouvel essai : un objet déjà absent n'est pas une erreur.

#### Mobile

Hors de ce lot. L'onglet Activités n'affiche que les devoirs-quiz, derrière `DEVOIRS_ACTIFS` et ClassQuiz. L'écran `devoir/[id]` est un joueur de QCM. Lire les consignes, l'état et la note demanderait une route nouvelle, un appel à `GET /api/devoirs/fichiers` et des textes français et anglais. Ce n'est pas un petit branchement. Le dépôt de fichier sur le téléphone reste hors périmètre (question 12).

#### Parcours

`frontend/tests/parcours/devoirs-fichier.spec.cjs` passe de « écrit » à « prêt à lancer ». Il reste sauté sans `PARCOURS_DEVOIRS_FICHIER=1`. Quand il part, il ouvre chaque écran (liste enseignant, fenêtre « Donner un devoir », devoir enseignant, liste étudiant, devoir étudiant) et y passe axe-core (WCAG A/AA, RI-14). Il a besoin des deux drapeaux allumés et de Docker. Le coordinateur le lance. Ce lot ne l'exécute pas.

Questions ouvertes : aucune. Les trois points que la consigne laissait à trancher sont écrits ci-dessus : les notes restent à la purge des deux ans, la purge se branche sur la tâche quotidienne qui existe déjà, le mobile reste hors du lot.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/espace-de-cours/cou-02-devoirs.md` | créé | Plan | — |
| `backend/migrations/0xxx-devoirs-fichier-minio.js` | créé | BLOB out, clés MinIO | court |
| `backend/services/devoirs.js` / routes | modifié | Type fichier + endpoints | < 300 L delta |
| `backend/services/bibliotheque/stockage.js` (ou équiv.) | modifié | Domaine `devoirs` | court |
| `frontend/…` | créé / modifié | Écrans fichier | — |
| `shared/fonctions.js` + env | modifié | Flag au moment bascule (lot c) | — |
| `backend/tests/…` | créé | Sécurité + retard + isolation | — |
| `docs/plan/modules/COU-espace-de-cours.md` | modifié | État + libellé antivirus | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- Module propriétaire : COU.
- Migration : retirer BLOB **après comptage Q8** ; colonnes objet MinIO ; **n° réservé au visa**.
- Base peuplée : si `FichiersDevoirs` non vide → migration refusée jusqu’à décision chef (Q8).
- Conservation / anonymisation : § 4.7 (Q18–Q19). Les notes restent ; les fichiers partent.

## 7. Sécurité, isolation et exigences produit

- Isolation : préfixe école MinIO + droits cours/groupe.
- Étudiant : uniquement sa copie (critère module).
- Pas d'antivirus produit (Q2) ; signature + types bornés.
- EP-13 : pas d'envoi tiers.
- EP-18 : dépôt **web** ; **V1** : l’enseignant peut noter un rendu **papier sans fichier** (statut dédié) ; l’élève voit la note comme un rendu fichier.
- EP-19 / N3 : poids affiché avant téléchargement / dépôt.
- Journal : pas de contenu fichier dans les logs.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Masquage 11 oct. | sessions / flags | Contexte | Code quiz masqué ; fichier retiré |
| Retour 25 oct. | decisions + archive §14.6 | Appliquée | Devoir-fichier + MinIO |
| Voie B / BIB-05 | 21–22 nov. | Appliquée | Stockage Planner, pas StudyLib |
| Sans antivirus | BIB-06 | Appliquée | Q2 |
| Rouvert 28 nov. | parcours | Appliquée | Ce plan |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | Dépose sur **poste web** école / maison. Sans dépôt numérique : l'enseignant **note un rendu papier en V1** (pas de fichier requis) ; l'élève voit la note. | Test note sans PUT copie |
| **B. Connexion lente** | Poids avant envoi ; reprise si client BIB-like (Range sur téléchargement enseignant). Dépôt : échec net si coupure (pas de demi-fichier noté). | Tests taille / erreur |
| **C. Projecteur** | Consigne projetable ; dépôt et notation sur poste. | Recette manuelle |

## 8. Tests

1. Type/MIME/signature refusés.
2. Taille > 20 Mo refusée.
3. Isolation : pas de lecture croisée des copies.
4. Retard : `en_retard` après `date_limite`.
5. Remplacement avant note OK ; après note 409.
6. Flag OFF → 503 sur routes fichier.
7. Parcours E2E (lot c).
8. Flags séparés : fichier ON / quiz OFF et l’inverse.
9. Note papier sans fichier (EP-18) → 200 ; isolation inchangée.
10. Migration Q8 : `COUNT > 0` → échec migration (test unitaire migration).
11. Drapeau fichier éteint : aucune notification « Nouveau devoir » ni « Devoir corrigé ».
12. Purge à deux ans : objets et lignes `FichiersDevoirs` partis, devoir et notes encore là ; panne MinIO : la ligne reste.
13. Anonymisation : les copies d'un compte partent, celles de l'autre restent ; l'énoncé reste.

## 9. Étapes de livraison

1. Conception → relecture → **visa chef** (sécurité).
2. Réservation migration.
3. Lot a : migration + API + MinIO + tests sécu.
4. Lot b : UI web.
5. Lot c : notifications, conservation, anonymisation, parcours prêt à lancer. Les drapeaux restent éteints (commit à part, à la mise en service). Mobile : hors lot (§ 4.7).
6. Fiche ; PR. Pas d'autre plan sans consigne.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Rouvrir quiz sans fichier | Q1 : deux flags |
| Drop BLOB avec données | Q8 : comptage + stop |
| Conservation / RGPD | Q18–Q19 |
| BLOB / sauvegardes | Migration hors BLOB |
| Types trop larges | Q3 : liste BIB |
| Confusion StudyLib | Voie B explicite |
| Antivirus attendu | Q2 + libellé module |

Retour arrière : flag `false` ; domaine MinIO inutilisé.

## 11. Hors périmètre

- Devoir-quiz ClassQuiz (flag séparé Q1 ; pas de modification quiz dans ce lot sauf isolation des flags).
- Multi-fichiers, fichier annoté retour, carnet VSC.
- Dépôt mobile fichier.
- Antivirus produit.
- COU-03 commentaires, COU-06 export.
- `suivi.md` / `decisions.md` (coordinateur).

## 12. Avenant du 27 décembre : suivi des rendus et règle de retard

Demande du chef, le 27 décembre, après l'essai sur son iPhone : « Il faut que le prof voie le nombre d'étudiants qui déposent, mettre des conditions ou une règle en cas de dépôt tardif, et l'étudiant doit savoir quand un rapport ou devoir est remis, sinon en retard. »

### 12.1 Lot 1 : le suivi (sans migration ni donnée nouvelle)

Visé par la coordination de Cursor, par délégation, dans la direction donnée par le chef.

- **Enseignant.** Chaque devoir de la classe dit « 3 copies rendues sur 22, dont 1 en retard ». La fiche du devoir porte le même compte, puis, pour chaque étudiant, le moment de la remise : « Rendu le 26 déc., 14 h, à temps » ou « en retard de 2 jours ».
- **Étudiant.** Son devoir dit toujours où il en est : à rendre avant telle date ; en retard, avec ce qui reste possible ; rendu à temps ; rendu en retard, et de combien. Après la date limite, l'écran prévient qu'un remplacement sera marqué en retard. Le bouton devient « Remplacer ma copie » une fois la copie arrivée. Le commentaire de l'enseignant s'affiche avec la note.
- **Serveur.** La liste de l'enseignant ajoute `retards`, le nombre de copies en retard. L'heure du serveur fait foi, comme aujourd'hui.

### 12.2 Lot 2 : la règle de retard (migration 0136 ; plan et migration validés par le chef le 27 décembre)

Aujourd'hui, une copie tardive est toujours acceptée et marquée en retard (question 5). L'enseignant pourrait choisir la règle en donnant le devoir.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 20 | Quelles règles ? | Trois choix : **accepter en retard**, marqué (par défaut, comme aujourd'hui) ; **accepter jusqu'à une seconde date**, marqué, puis fermé ; **fermer à la date limite**. | **oui, comme proposé (27 déc.)** | oui |
| 21 | Une pénalité sur la note ? | **Aucun retrait automatique.** L'enseignant voit le retard à côté de la copie et décide de la note. | **oui, comme proposé (27 déc.)** | oui |
| 22 | Changer la règle ou la date après la publication ? | Oui, **pour donner plus de temps seulement**. Les étudiants reçoivent une notification. | **oui, comme proposé (27 déc.)** | oui |
| 23 | Un délai pour un seul étudiant (malade, panne) ? | Oui, depuis sa ligne dans la fiche du devoir : « Accorder un délai », avec une date. Sans motif écrit : c'est une donnée personnelle dont on n'a pas besoin. | **oui, comme proposé (27 déc.)** | oui |
| 24 | Un envoi commencé avant la fermeture et arrivé après ? | **Cinq minutes de tolérance** à la fermeture, pour une connexion lente. La copie reste marquée en retard. | **oui, comme proposé (27 déc.)** | non |

- **Écran de l'enseignant** : sous la date limite, « Après la date limite », trois choix ; la seconde date ne paraît que pour le deuxième.
- **Écran de l'étudiant** : la règle est écrite avant l'échéance (« Dépôt possible jusqu'au 6 janv., marqué en retard » ou « Aucun dépôt après cette date »). Fermé, le bouton disparaît et l'écran dit pourquoi.
- **Données** : sur `Devoirs`, `regle_retard` (`accepter`, `delai`, `fermer`, défaut `accepter`) et `date_fermeture` (nulle) ; une table des délais accordés (devoir, étudiant, date). Les devoirs existants gardent la règle d'aujourd'hui. Migration **0136**, réversible tant qu'aucune règle ni aucun délai n'est posé.
- **Serveur** : le contrôle se fait au dépôt, avant de ranger le fichier ; un refus répond 409 avec le code `DEPOT_FERME`. Le délai accordé se supprime avec le compte de l'étudiant.
- **Site** : même choix dans le formulaire du devoir et même refus côté étudiant. « Donner plus de temps » et « Accorder un délai » sont au téléphone seulement ; le site montre la règle et les nouvelles dates.
- **Tests** : les trois règles avant, pendant et après ; la tolérance ; un délai accordé à un étudiant n'ouvre rien aux autres ; un étudiant ne lit pas le délai d'un autre ; un devoir d'avant la migration.
- **Précisions** : un délai accordé devient la date limite de cet étudiant, sa copie n'est pas en retard jusque-là ; le dépôt ferme ensuite selon la règle du devoir. Quand l'enseignant donne plus de temps, une copie déjà déposée dans le nouveau délai n'est plus en retard. Une copie notée ne reçoit pas de délai. Les délais partent avec les fichiers à la purge de deux ans, et à l'anonymisation du compte.
- **Routes** : `PUT /api/devoirs/:id/echeance` (`date_limite`, `regle_retard`, `date_fermeture`) et `PUT /api/devoirs/:id/delais/:idUser` (`jusqu_au`), droit `devoirs.ecrire`, enseignant de la classe seulement. Un étudiant hors de la classe répond 404.
