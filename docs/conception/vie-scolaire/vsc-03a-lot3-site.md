# VSC-03a · Lot 3 : justificatifs d'absence sur le site (scolarité et étudiant) — conception

| | |
|---|---|
| Module | [VSC](../../plan/modules/VSC-vie-scolaire.md) · lot 3 de [VSC-03a](vsc-03a-justificatifs-absence.md) (lot 1b de [MOB-13](../application/mob-finir-application.md)) |
| Branche | `doc/vsc-03a-lots-2-3` (ce plan) ; le code ira sur `feat/vsc-03a-site`, créée depuis `main` après le visa |
| Rédigé par | Claude (session Claude Code, Sonnet 5.5), le 2026-12-11 |
| **Validé** | **par Claude20022002 le 2026-12-11** (toutes les propositions retenues) |

Plan de lot : il complète le plan validé le 10 déc. (§ 5 « Lot 3 », questions 4, 11, 12 et 15, § 7 ter A et C) et ne le contredit pas. Aucun code avant le visa. Le serveur du lot 1 est fusionné (#478, `79e1be90`, CI verte). Ce lot a **une petite part serveur** (le guichet) en plus du site, parce que la route du guichet est dans le § 5 du plan sous « lot 3 ».

## 1. Objet et critère de « terminé »

**Objet.** (a) La scolarité traite les justificatifs sur le site. (b) Elle dépose à la place d'un étudiant qui n'a pas de téléphone (guichet). (c) L'étudiant qui n'a qu'un ordinateur voit ses absences et dépose depuis le site. (d) « Justifiée » se lit sur la feuille d'appel, à l'écran et à l'impression.

**Terminé** quand :

1. **File de la scolarité** : page listant les dépôts en attente (plus anciens d'abord), avec l'étudiant, les absences couvertes, le poids du fichier et le **nombre à traiter** ; un onglet « traités ».
2. **Lecture du fichier** : une image s'affiche dans la page ; un PDF se télécharge ; la lecture est journalisée par le serveur (déjà fait au lot 1). Aucun lien public.
3. **Décision** : cases cochées par défaut, une absence sur trois décochable, **un seul motif** (300 caractères, obligatoire dès qu'une absence est refusée) avec l'invite « n'écrivez aucun détail de santé » ; un second membre de la scolarité qui décide en même temps reçoit un message clair (409).
4. **Guichet** : la scolarité choisit un étudiant, ses absences, joint la photo ou le scan du papier ; le dépôt porte `depose_par` = la scolarité, suit les mêmes règles de fichier, puis se traite dans le même écran (question 2).
5. **Mes absences (site)** : l'étudiant voit ses absences et leurs états, dépose, retire ; même contenu que l'écran du téléphone.
6. **Feuille d'appel** : pastille « justifiée » sur la ligne d'un absent justifié, à l'écran **et à l'impression** ; le taux ne change pas.
7. Textes en **français, anglais et arabe**, `dir="rtl"` vérifié, **axe-core sans violation**, page ≤ 200 Ko transférés (EP-19), mesurés et écrits dans la PR.
8. Fonction éteinte (`JUSTIFICATIFS_ACTIFS` du site à `false`) : aucune entrée de menu, aucune page, aucun appel au serveur.

## 2. Ce qui existe

Lu sur `main` `79e1be90`.

- **Serveur du lot 1** : toutes les routes de la scolarité (`/file`, `/:id/fichier`, `/:id/decision`) et de l'étudiant (`/absences`, `/mes`, dépôt, retrait), contrat dans [docs/api/justificatifs.md](../../api/justificatifs.md). La colonne `depose_par` existe déjà (migration 0115) ; il n'y a **aucune route guichet** (`justificatifRoutes.js`, 91 lignes).
- **Feuille d'appel** : le serveur rend déjà `justifiee` par étudiant (`services/presences/appel.js:164`) ; `LigneAppel.jsx` (52 lignes) ne la lit pas. Les trois boutons présent/retard/absent restent inchangés (pas de statut « excusé », décision du 15 oct.).
- **Les droits sur le site** : les routes de `App.jsx` se protègent par le **rôle d'ancien modèle** (`PrivateRoute requiredRole="admin"`, `PrivateRoute.jsx:47`), pas par un droit. Or `/auth/me` rend déjà `droits` et `roles` (`authController.js:100-106`). Un compte qui n'a que le rôle `scolarite` (ADM-01) n'a pas forcément le rôle d'ancien modèle `admin` : **`PrivateRoute` ne sait pas protéger par un droit** → question 3.
- **Recherche d'un étudiant** : le droit `etudiants.lire` va à `scolarite` (`matrice.js:79`) et la route des étudiants existe (`etudiantRoutes.js`) : le guichet l'utilise, sans route de recherche nouvelle.
- **Menu** : `components/layouts/navigation.jsx` (266 lignes), construit par rôle d'ancien modèle ; **UIX-14** (navigation par application, `feat/uix-14-modules-applications`) le refond et n'est pas fusionné → question 4.
- **`services/api.js`** : 969 lignes. On n'y ajoute rien (règle des 300 lignes) : un fichier neuf par domaine.
- **Textes** : un fichier par fonction (`i18n/devoirsFichier.fr.js` et `.en.js`, branchés dans `i18n/index.js`) ; l'arabe existe pour d'autres fonctions (`avisStage.ar.js`).
- **Tableau de bord de la scolarité** : `components/dashboard/FileATraiter.jsx` montre déjà des files à traiter ; modèle pour le compteur.
- **Fichier lu dans le navigateur** : le site s'authentifie par en-tête ; un lien `<a href>` vers `/:id/fichier` ne porterait pas l'authentification. La page lit donc le fichier avec la requête authentifiée (blob) et libère l'adresse temporaire à la fermeture.
- **Photo trop grande depuis un ordinateur ou un téléphone prêté** : un appareil de 12 Mo dépasse les 5 Mo du serveur ; le téléphone réduit (lot 2), le site doit le faire aussi (question 5).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Ordre et propriétaire** : la fiche de mission donne le lot 3 à l'ami du chef. Les lots 2 et 3 partent-ils ensemble ? | oui, **en parallèle**, deux branches, deux dossiers ; **un seul fichier partagé** : `shared/fonctions.js` (le premier lot fusionné ajoute `JUSTIFICATIFS_ACTIFS`, l'autre le reprend par `merge`) | oui, la proposition (chef, 11 déc.) | tout le lot |
| 2 | **Le dépôt au guichet est-il accepté tout de suite, ou passe-t-il par la file ?** (choix de produit) | **il passe par la file** : dépôt `en_attente` avec `depose_par` = la scolarité, puis l'écran ouvre **aussitôt la décision** (« Déposer et traiter »). Un seul chemin de décision, journalisé, `decide_par` rempli ; aucun « accepté d'office » à écrire ni à tester en plus | oui, la proposition (chef, 11 déc.) | guichet |
| 3 | **Comment protéger les pages par un droit ?** | ajouter à `PrivateRoute` une propriété **`requiredDroit`** (lit `user.droits`), laissée sans effet pour toutes les routes existantes ; test unitaire. Les pages de ce lot l'utilisent. C'est la seule modification d'un composant partagé | oui, la proposition (chef, 11 déc.) | pages, menu |
| 4 | **Où placer l'entrée de menu, UIX-14 n'étant pas fusionné ?** (le plan dit que le coordinateur répond) | une entrée **« Justificatifs »** dans `navigation.jsx`, visible si `droits` contient `justificatifs.traiter`, et une entrée **« Mes absences »** si `droits` contient `justificatifs.deposer` ; UIX-14 les reprendra. À confirmer par le coordinateur avant le code | oui, la proposition (chef, 11 déc.) | menu |
| 5 | **Réduction d'une photo trop lourde dans le navigateur** | une petite fonction **sans dépendance** (canvas, JPEG, 1600 px, qualités décroissantes jusqu'à 2 Mo), pour un fichier image de plus de 2 Mo ; un PDF de plus de 5 Mo est refusé avec le message du serveur. Jamais d'envoi d'un nom de fichier | oui, la proposition (chef, 11 déc.) | dépôt |
| 6 | **Délai au guichet** : l'étudiant a 15 jours (7 après un refus) | **aucun délai** pour la scolarité (question 6 du plan : « seule la scolarité peut encore la justifier ») ; l'absence doit toujours être **constatée** (séance passée, appel fermé, pas de présence) et le fichier suit les mêmes règles. Les plafonds (5 en attente, 30 absences) restent | oui, la proposition (chef, 11 déc.) | guichet |
| 7 | **Limite de débit du guichet** | 30 dépôts par heure et par **compte de la scolarité** (le dépôt d'étudiant garde ses 10 par heure) | oui, la proposition (chef, 11 déc.) | guichet |
| 8 | **Seul le droit `justificatifs.traiter` ouvre le guichet ?** | oui, comme la file ; les anciens comptes `admin` l'ont tant que les rôles ne sont pas répartis (prérequis d'activation, question 11 du plan) | oui, la proposition (chef, 11 déc.) | guichet |
| 9 | **Impression de la feuille d'appel** | la pastille est du texte (« justifiée ») et **s'imprime** ; vérifié par un test sur le rendu imprimable | oui, la proposition (chef, 11 déc.) | appel |

## 4. Solution

**Principe.** Le serveur reste la seule source de vérité : le site affiche et envoie. Trois pages, un petit service de requêtes, deux composants partagés (liste d'absences, zone de dépôt) ; le guichet est une page de la scolarité qui réutilise la zone de dépôt.

```mermaid
sequenceDiagram
    participant C as Scolarité (site)
    participant S as Serveur Planner
    participant E as Étudiant
    C->>S: GET /api/justificatifs/file
    S-->>C: dépôts en attente, total, poids
    C->>S: GET /api/justificatifs/12/fichier (requête authentifiée)
    S-->>C: flux (image affichée, PDF téléchargé), lecture journalisée
    C->>S: POST /api/justificatifs/12/decision {seances_acceptees, motif}
    S-->>E: notification neutre
    Note over C,S: guichet
    C->>S: GET /api/etudiants (recherche)
    C->>S: GET /api/justificatifs/guichet/absences?etudiant=7
    C->>S: POST /api/justificatifs/guichet?etudiant=7&seances=12,13 (corps brut)
    S-->>C: 201 en attente, depose_par = la scolarité
    C->>S: POST /api/justificatifs/{id}/decision
```

**Part serveur** (les deux seules routes neuves, dans `justificatifRoutes.js`, droit `justificatifs.traiter`, interrupteur du lot 1) :

- `GET /api/justificatifs/guichet/absences?etudiant=<id>&du=&au=` : les absences constatées de cet étudiant (même calcul que `GET /absences`, sans le motif de refus des autres) ; étudiant inconnu ou d'une autre école : 404.
- `POST /api/justificatifs/guichet?etudiant=<id>&seances=12,13` : même corps brut et mêmes contrôles de fichier que le dépôt de l'étudiant ; `depose_par` = le compte de la scolarité ; **sans délai** (question 6) ; journal `justificatif_depose` avec `depose_par`. Le service `absences/guichet.js` **réutilise** `deposer` en lui passant l'étudiant et un indicateur « sans délai », au lieu de recopier les règles.

**Site** : `pages/gestion/Justificatifs.jsx` (file, décision, fichier), `pages/gestion/JustificatifsGuichet.jsx`, `pages/MesAbsences.jsx`, composants dans `components/justificatifs/` (liste d'absences, zone de dépôt, aperçu du fichier, dialogue de décision), `services/justificatifs.js` (requêtes), `utils/reduireImage.js`. La pastille « justifiée » entre dans `LigneAppel.jsx` (quelques lignes).

## 5. Fichiers créés ou modifiés

**Serveur (guichet)**

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/absences/guichet.js` | créé | absences d'un étudiant, dépôt à sa place | 80 |
| `backend/services/absences/depot.js` | modifié | `deposer` accepte « sans délai » et un `depose_par` | + 12 (127 → 140) |
| `backend/routes/justificatifRoutes.js` | modifié | deux routes, limite de débit du guichet | + 25 (91 → 116) |
| `backend/tests/integration/justificatifsGuichet.test.js` | créé | § 8 | 200 |
| `docs/api/justificatifs.md` | modifié | les deux routes | + 25 |

**Site**

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `frontend/src/services/justificatifs.js` | créé | requêtes (file, fichier en blob, décision, guichet, mes absences) | 100 |
| `frontend/src/utils/reduireImage.js` (+ test) | créé | réduction canvas (question 5) | 60 + 60 |
| `frontend/src/components/justificatifs/*.jsx` | créés | liste d'absences, zone de dépôt, aperçu, décision (4 fichiers) | 4 × 120 |
| `frontend/src/pages/gestion/Justificatifs.jsx` | créé | file, décision | 200 |
| `frontend/src/pages/gestion/JustificatifsGuichet.jsx` | créé | guichet | 180 |
| `frontend/src/pages/MesAbsences.jsx` | créé | l'étudiant sur le site | 160 |
| `frontend/src/components/common/PrivateRoute.jsx` | modifié | propriété `requiredDroit` (question 3) | + 6 |
| `frontend/src/App.jsx` | modifié | trois routes derrière l'interrupteur | + 18 |
| `frontend/src/components/layouts/navigation.jsx` | modifié | deux entrées (question 4) | + 8 |
| `frontend/src/components/appel/LigneAppel.jsx` | modifié | pastille « justifiée » | + 8 |
| `frontend/src/i18n/justificatifs.fr.js`, `.en.js`, `.ar.js`, `index.js` | créés, modifié | textes (trois langues), branchement | 3 × 90 + 6 |
| `shared/fonctions.js` | modifié | `JUSTIFICATIFS_ACTIFS = false` (voir question 1) | + 6 |
| `frontend/src/**/*.test.jsx` | créés | § 8 | 4 × 100 |

**Interdits** : `mobile/**` (lot 2), `docs/plan/suivi.md`, `docs/plan/decisions.md`. `App.jsx` et `navigation.jsx` sont **à relire par le coordinateur contre UIX-14** avant le code (question 4).

## 6. Données et migration

Aucune migration : `depose_par` existe déjà dans la 0115. Aucune table, aucun fichier d'objet nouveau : le guichet dépose dans le même domaine MinIO `justificatifs`, avec la même conservation de 12 mois.

## 7. Sécurité, isolation et exigences produit

- **Droits** : le serveur décide ; `requiredDroit` et l'entrée de menu ne font que masquer. Une URL tapée à la main ouvre une page vide d'actions : le serveur répond 403 ou 404.
- **Fichier lu dans le navigateur** : requête authentifiée, blob, **adresse temporaire libérée** à la fermeture de l'aperçu, jamais mise dans l'adresse de la page, jamais dans `localStorage`. Le PDF se télécharge sous `justificatif-<id>.pdf` (nom donné par le serveur) ; **seules les images** s'affichent (plan § 7).
- **Guichet** : le fichier est celui d'un papier remis par l'étudiant ; mêmes contrôles (signature, 5 Mo, PDF actifs) ; `depose_par` et `decide_par` tracent qui a fait quoi ; un test montre qu'un étudiant n'atteint ni `/guichet` ni la file (403).
- **Aucun nom de fichier envoyé**, aucun motif dans un journal, aucune donnée de santé dans une adresse, une erreur ou un message du site. Le motif de refus n'est jamais affiché à l'enseignant ni dans la feuille d'appel.
- **CSRF** : le dépôt depuis le site passe la même protection que les autres écritures.
- **Aucun envoi hors de l'installation** : aucune requête nouvelle hors du serveur de l'école.
- **Mineurs, condition légale, rôles à répartir** : prérequis d'**activation** (liste ci-dessous), pas de ce lot ; la fonction reste éteinte.

**Liste de contrôle d'activation** (à signer par le chef, écrite dans la fiche de ce lot ; le plan § 9 en fait la condition de l'interrupteur) :

1. accord écrit du chef (question 11 de MOB-13) et confirmation que le dossier de l'école couvre les certificats médicaux ;
2. rôles répartis par l'école (ADM-01) : plus aucun compte `admin` d'avant l'ADM-01 qui porte `scolarite` sans y être destiné ;
3. MinIO configuré (échec fermé sinon) et sauvegardes alignées sur la garde de 12 mois (ou écart accepté par écrit) ;
4. étudiants mineurs inscrits : décision du chef avant ;
5. `JUSTIFICATIFS_ACTIFS` du serveur **et** de `shared/fonctions.js` ouverts ensemble, jamais l'un sans l'autre.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **N3** | `14-reprendre-et-depasser.md` | appliquée en partie | poids du fichier affiché dans la file avant l'ouverture ; reprise après coupure écartée (5 Mo se relisent en entier) |
| **M11, M12** | idem | appliquée | aucune dépendance ajoutée au site (réduction par canvas) ; page ≤ 200 Ko mesurée |
| `07-comparatif-odoo.md` l. 62 | parité des justificatifs | appliquée | côté scolarité |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait le lot | Preuve ou test |
|---|---|---|
| **A. Étudiant sans téléphone ni ordinateur** | la scolarité dépose à sa place au guichet ; l'étudiant n'a rien à faire | test d'intégration : dépôt au guichet avec `depose_par` ≠ `id_user`, mêmes règles de fichier |
| **B. Connexion lente ou coupée** | photo réduite avant l'envoi (question 5) ; le choix et la sélection sont gardés après un échec ; un geste pour relancer ; aucun envoi en arrière-plan | test : refus du serveur → sélection conservée ; poids de la page écrit dans la PR |
| **C. Ce qu'a l'école** | la scolarité lit à l'écran, ni projecteur ni imprimante requis ; la liste d'appel imprimée porte « justifiée » | test du rendu imprimable (question 9) |

## 8. Tests

**Intégration du serveur** (`justificatifsGuichet.test.js`, MySQL) : guichet 403 pour étudiant, enseignant, direction, administrateur système, responsable pédagogique, compte sans rôle, 401 sans connexion ; 200 pour `scolarite` ; **étudiant inconnu ou d'une autre école : 404** ; absence non constatée (présent, à venir, annulée, appel ouvert) : 400 ; **dépôt hors délai accepté au guichet**, refusé pour l'étudiant ; plafonds (5 en attente, 30 absences) ; mêmes refus de fichier que le dépôt (exécutable renommé, PDF actif, vide, 5 Mo + 1) ; `depose_par` = la scolarité, `decide_par` = celui qui décide ; fonction éteinte : 404 ; **aucun nom de fichier ni motif dans le journal de sécurité ni dans la sortie du serveur** (même test de fuite que le lot 1).

**Site** (`npm test` dans `frontend/`) : `PrivateRoute` avec `requiredDroit` (avec, sans, et les routes existantes inchangées) ; page de la file (chargement, vide, échec, liste) ; décision : trois absences, une décochée, motif obligatoire (sinon message et pas d'envoi), 409 affiché ; aperçu : image affichée puis adresse temporaire libérée, PDF téléchargé ; `reduireImage` : un fichier de 12 Mo passe sous 2 Mo, un PDF est laissé tel quel ; `LigneAppel` : pastille présente pour un absent justifié, absente pour un absent injustifié, **taux inchangé** ; rendu imprimable ; entrée de menu absente sans le droit ; interrupteur éteint = aucune route. **axe-core** sans violation sur les trois pages, `dir="rtl"` vérifié en arabe.

**Avant la PR** : `npm run lint`, `npm test` du serveur, `npm test` du site, `verifier-neutre`, `verifier-ton`. La suite d'intégration complète est **celle de la CI** si le poste est saturé (la fiche le dit, le chef est prévenu avant de la lancer).

## 9. Étapes de livraison

1. Ce plan, commité seul ; réponses du chef (question 2 surtout) ; visa du chef (données de santé, dépôt à la place d'une personne, composant d'accès partagé).
2. Branche `feat/vsc-03a-site` depuis `main`, dossier `..\travaux-planner\vsc-03a-site`.
3. Étape A : serveur du guichet et ses tests. Étape B : `PrivateRoute`, service, `reduireImage`, composants. Étape C : pages, menu, routes, textes (trois langues). Étape D : pastille de la feuille d'appel et son impression. Un commit par étape.
4. Fiche de session avec la liste de contrôle d'activation, puis PR ; le coordinateur relit. **Aucune activation dans ce lot.**

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Un étudiant ou un enseignant atteint le guichet ou la file | droit sur chaque route du serveur ; tests de droits ; le site ne fait que masquer |
| `requiredDroit` casse une route existante | propriété facultative, sans effet quand absente ; test des routes existantes |
| Conflit avec UIX-14 sur `navigation.jsx` et `App.jsx` | deux entrées minimales ; relecture du coordinateur avant le code ; UIX-14 les reprend |
| Dépôt à la place d'une personne : abus par un membre de la scolarité | `depose_par`, `decide_par` et le journal de sécurité le montrent ; limite de 30 par heure ; seule la scolarité (aucun autre rôle) |
| L'ancien compte `admin` porte `scolarite` | prérequis d'activation n° 2, test qui le documente (lot 1) |
| Fichier ouvert en blob qui reste en mémoire | adresse temporaire libérée à la fermeture, testée |
| Poste saturé : suite d'intégration non vérifiée | CI de la PR ; dit dans la fiche |

**Retour arrière.** L'interrupteur à `false` ferme tout sans perte. Le lot se retire seul : pages, entrées de menu, pastille, puis les deux routes du guichet ; aucune migration à défaire.

## 11. Hors périmètre

- Le **téléphone de la scolarité** (MOB-10) et la file hors site.
- La part des **parents** de VSC-03.
- Un **antivirus**, le balayage des objets orphelins, le chiffrement applicatif des fichiers.
- Un **texte libre** de l'étudiant, une catégorie de justificatif, plusieurs fichiers par dépôt.
- L'**export vers l'État** (ETA-02) ; l'affichage de « justifiée » sur le téléphone de l'enseignant.
- La **répartition des rôles** de l'école (ADM-01) : prérequis d'activation, faite par l'école.
