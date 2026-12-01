# COU-02 · Devoirs avec rendu de fichier (après revue de sécurité) — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/cou-02-devoirs` |
| Rédigé par | agent de Cursor, le 2026-12-01 |
| **Validé** | en attente |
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
6. les **devoirs-quiz** (ClassQuiz) restent hors cœur de ce plan (Q1) : flag `DEVOIRS_ACTIFS` et interaction à trancher.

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
| 1 | Périmètre : fichier seul, ou aussi quiz ? | **COU-02 = devoir-fichier** (recréation MinIO). Les devoirs-quiz restent le code existant ; les rallumer (`DEVOIRS_ACTIFS`) peut être **le même interrupteur** ou un second — proposition : **un flag** `DEVOIRS_ACTIFS` pour les deux familles une fois le fichier prêt, pour ne pas rouvrir le quiz sans le fichier. | | oui |
| 2 | **Antivirus** ? | **Sans antivirus** pour l'instant (aligné BIB-06 / INS-01). Contrôles : taille, MIME annoncé, **signature magique** (+ structure Office comme BIB si applicable). Corriger le libellé du module COU-02. | | oui |
| 3 | **Types** acceptés ? | Premier lot = **même jeu que BIB** (PDF, DOC, DOCX, PPT, PPTX) + images déjà dans `fichiers.js` (PNG/JPEG/WebP) si utiles aux énoncés. **Pas** la liste large §14.6 (code source, odt, archives génériques) en V1. | | oui |
| 4 | **Taille** max ? | **20 Mo** comme BIB-05 (plus les 10 Mo BLOB historiques). Pas de réglage par école en V1. | | oui |
| 5 | **Après la deadline** ? | **Accepter** le dépôt et poser `en_retard = true` (ancien comportement + §14.6). Option « fermer le dépôt » = hors V1 ou bool sur le devoir (proposition : **hors V1**). | | oui |
| 6 | **Remplacer** sa copie ? | Tant que `note === null` : oui (écrase l'objet MinIO + métadonnées). Une fois noté : 409. | | oui |
| 7 | **Stockage** ? | Seau `planner`, préfixe `ecoles/<école>/devoirs/...` ; ajouter le domaine `devoirs` dans `DOMAINES` de `stockage.js`. Métadonnées en base (`FichierDevoir` **sans** BLOB `contenu` — migration qui retire la colonne ou la laisse null). Liens téléchargement signés (modèle BIB). | | oui |
| 8 | **BLOB historiques** ? | Aucune donnée réelle attendue en dépôt public / démo. Migration : drop colonne `contenu` ou table recréée propre ; lignes `type=fichier` orphelines restent 404 jusqu'à recréation. Pas de migration de contenu BLOB → MinIO en V1. | | non |
| 9 | **Dépendance BIB** ? | Code après **BIB-05** (stockage) disponible sur `main` ; réutiliser le client stockage. BIB-06 API bibliothèque **pas** requise pour le catalogue ; seulement les primitives fichiers. | | oui |
| 10 | **Notation** V1 ? | Note 0–20 + commentaire texte. **Pas** de fichier annoté en retour (reporté). | | oui |
| 11 | **Multi-fichiers** par rendu ? | **Un fichier** par rendu en V1 (comme l'ancien). Multi = plus tard. | | oui |
| 12 | **Mobile** dépôt fichier ? | **Web d'abord** en COU-02. Mobile : lecture consignes / statut / note si simple ; dépôt fichier = lot suivant ou hors périmètre. | | oui |
| 13 | **Interrupteur par école** ? | Non en V1 : flag global install (comme aujourd'hui). `bibliotheque_active` n'est pas recopié. | | non |
| 14 | Versement au **carnet** (VSC-08) ? | **Non** en COU-02. Note dans `DevoirRendu` seulement ; COU-06 / VSC plus tard. | | oui |
| 15 | Migration : numéro ? | **Réservé au visa** (drop BLOB + domaine stockage ; éventuellement colonnes `cle_objet` / `empreinte` sur `FichierDevoir`). | | non |
| 16 | Exemples ? | Fictifs : « M. Benali », groupe « Gestion 2A », fichier `dossier-2099.pdf`. | | non |
| 17 | Découpage L ? | **Trois lots** : (a) migration + stockage MinIO + API fichier (énoncé/copie/note) + tests sécurité ; (b) UI web enseignant/étudiant ; (c) flag ON + notifications + recette parcours + mobile lecture seule. | | oui |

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

Réactiver sous `exigerDevoirsActifs` :

- `POST /api/devoirs` accepte `type: "fichier"` (+ champs consignes, dates…)
- `PUT/GET …/enonce` — enseignant
- `PUT/GET …/copie` — étudiant (PUT) ; enseignant GET copie d'un `id_user`
- `PUT …/copies/:idUser/note` — enseignant
- Lister / détail : ne plus 404 les `type=fichier` actifs

Réutiliser limiteurs auth / upload raisonnables (aligner BIB quotas si pertinent — Q ouverte au code).

### 4.4 Données

```text
FichierDevoir (évolué)
  id_fichier, id_devoir, id_user (null = énoncé)
  nom, type_mime, taille
  cle_objet          VARCHAR   MinIO
  empreinte          VARCHAR   SHA-256
  -- contenu BLOB : retiré (migration)

DevoirRendu
  … inchangé ; brancher en_retard, note, commentaire, note_le
```

### 4.5 UI web

- Enseignant : créer devoir fichier (hors panneau « quiz seulement »), déposer énoncé, voir copies, noter.
- Étudiant : consigne, dépôt, statut retard, note/commentaire.
- Masquage tant que flag off (D-1/D-2).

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
- Migration : retirer/neutraliser BLOB ; colonnes objet MinIO ; **n° réservé au visa**.
- Base peuplée : anciens `type=fichier` restent inaccessibles ou à purger (Q8).

## 7. Sécurité, isolation et exigences produit

- Isolation : préfixe école MinIO + droits cours/groupe.
- Étudiant : uniquement sa copie (critère module).
- Pas d'antivirus produit (Q2) ; signature + types bornés.
- EP-13 : pas d'envoi tiers.
- EP-18 : dépôt **web** ; élève sans appareil → rendu papier / saisie enseignant hors V1 (noter comme limite) ; enseignant peut noter sur poste école.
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
| **A. Élève sans téléphone** | Dépose sur **poste web** école / maison. Sans aucun appareil : pas de dépôt numérique V1 — l'enseignant note un rendu papier hors système (limite assumée). | Parcours web |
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
8. Régression devoir-quiz si flag commun.

## 9. Étapes de livraison

1. Conception → relecture → **visa chef** (sécurité).
2. Réservation migration.
3. Lot a : migration + API + MinIO + tests sécu.
4. Lot b : UI web.
5. Lot c : flag, notifs, recette ; mobile lecture si simple.
6. Fiche ; PR. Pas d'autre plan sans consigne.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Rouvrir quiz sans fichier | Q1 : un flag après fichier prêt |
| BLOB / sauvegardes | Migration hors BLOB |
| Types trop larges | Q3 : liste BIB |
| Confusion StudyLib | Voie B explicite |
| Antivirus attendu | Q2 + libellé module |

Retour arrière : flag `false` ; domaine MinIO inutilisé.

## 11. Hors périmètre

- Devoir-quiz ClassQuiz (sauf bascule flag Q1).
- Multi-fichiers, fichier annoté retour, carnet VSC.
- Dépôt mobile fichier.
- Antivirus produit.
- COU-03 commentaires, COU-06 export.
- `suivi.md` / `decisions.md` (coordinateur).
