# VSC-03a · Lot 2 : justificatifs d'absence sur le téléphone — conception

| | |
|---|---|
| Module | [VSC](../../plan/modules/VSC-vie-scolaire.md) · lot 2 de [VSC-03a](vsc-03a-justificatifs-absence.md) (lot 1b de [MOB-13](../application/mob-finir-application.md)) |
| Branche | `doc/vsc-03a-lots-2-3` (ce plan) ; le code ira sur `feat/vsc-03a-mobile`, créée depuis `main` après le visa |
| Rédigé par | Claude (session Claude Code, Sonnet 5.5), le 2026-12-11 |
| **Validé** | **par Claude20022002 le 2026-12-11** (toutes les propositions retenues) |

Plan de lot : il complète le plan validé le 10 déc. (§ 5 « Lot 2 », questions 9, 13 et 16, § 7 ter) et ne le contredit pas. Aucun code avant le visa. Le serveur du lot 1 est fusionné (#478, `79e1be90`, CI verte).

## 1. Objet et critère de « terminé »

**Objet.** L'étudiant voit ses absences sur le téléphone, avec leur état, choisit une ou plusieurs absences, joint une photo ou un PDF, envoie, et peut retirer un dépôt qui n'est pas encore traité.

**Terminé** quand :

1. L'écran **Mes absences** liste les absences rendues par `GET /api/justificatifs/absences`, chacune avec son état en **icône et texte** (*à justifier*, *en attente*, *justifiée*, *refusée* avec le motif, *délai dépassé*), jamais la couleur seule.
2. L'étudiant choisit de 1 à 30 absences (seules celles où `peut_deposer` est vrai), joint **un** fichier (photo prise, photo de la galerie, ou PDF) et l'envoie. Une photo est réduite sur le téléphone avant l'envoi ; un fichier de plus de 5 Mo est refusé **avant** l'envoi, avec un message clair.
3. Il retire un dépôt en attente après une confirmation à verbes (« Retirer le justificatif » / « Garder »).
4. Un refus du serveur (délai, type, PDF actif, trop de dépôts) s'affiche **traduit par son `code`**, et la sélection et le fichier choisi sont **gardés** (RI-32).
5. Sans réseau : message clair, aucun envoi en arrière-plan, aucune copie du fichier gardée après l'écran.
6. Fonction éteinte (`JUSTIFICATIFS_ACTIFS` du site et du téléphone à `false`) : aucune entrée, aucun appel au serveur.
7. **Vérifié sur un vrai téléphone ou un émulateur**, avec un serveur de test dont la fonction est ouverte et des comptes fictifs ; poids de l'APK avant et après `expo-document-picker` écrit dans la PR.

## 2. Ce qui existe

Lu sur `main` `79e1be90`.

- **Serveur prêt** : routes et codes dans [docs/api/justificatifs.md](../../api/justificatifs.md). `GET /absences` rend déjà l'état, `peut_deposer`, `peut_deposer_jusqu_au` et le motif de refus : le téléphone **ne recalcule rien** (question 16 du plan).
- **Le téléphone n'a aucun écran d'absences** (`mobile/src/app/` : onglets accueil, bibliothèque, semaine, scan, compte ; écrans `devoir`, `quiz`, `stage`, `alertes`…).
- **Seul le rôle `etudiant` entre dans l'application** (`mobile/src/auth/regles.js:12`). Le téléphone ne garde pas les `droits` du compte : il n'en a pas besoin, le serveur répond 403 `DROIT_REQUIS` à un étudiant qui n'a pas `justificatifs.deposer`, et l'écran le dit.
- **Envoi d'un fichier brut** : `planner()` (`api/client.js:126`) n'envoie que du JSON ou un `FormData`. Le motif à suivre est `envoyerPhotoStage` (`api/donnees.js:126-150`) : `fetch(uri)` puis `blob()`, `fetch` direct avec `entetesAuthentifies()` et un délai. Ce motif passe `?nom=stage.jpg` dans l'adresse : **ici on n'envoie aucun nom** (le plan § 2 : les noms finissent dans les journaux d'accès).
- **Photo** : `stage/photo.js` choisit dans la galerie et réduit en JPEG (1600 px, qualités 0,72 / 0,55 / 0,4, limite 2 Mo ; une HEIC devient JPEG). Réutilisable **sans modification** : la limite de 2 Mo est sous celle de 5 Mo.
- **Pas de `expo-document-picker`** (`mobile/package.json`), accordé par le chef le 10 déc. (question 13) : même famille Expo SDK 58.
- **Liens des notifications** : `alertes/liens.js` n'ouvre que `/`, `/semaine`, `/alertes`, `/jeux` et quelques motifs ; la notification de décision du lot 1 a besoin d'un lien vers l'écran des absences.
- **Textes** : `i18n.js` fait 904 lignes ; le plan interdit d'y ajouter autre chose qu'une ligne d'import.
- **Versions A, B, C** (MOB-13) : non fusionnées (`feat/mob-version-a` #471, `feat/mob-ab-c` #457). Le plan de VSC-03a prévoit un **écran de référence** que chaque version habille.
- **Fiche de mission** : le lot 2 y est attribué à **l'agent de Cursor** (« écran M5 de la version C », choix du chef du 10 déc.), alors que la consigne de cette session le confie à la session VSC-03a → question 1.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Qui code le lot 2 ?** La fiche de mission dit Cursor (écran M5 de la version C) ; la consigne du 11 déc. dit la session VSC-03a | la session VSC-03a code le **socle et l'écran de référence sur `main`** (`mobile/src/justificatifs/**`, deux écrans) ; l'agent de Cursor habille ensuite cet écran dans la version C (M5) au lieu de réécrire la logique. Un seul propriétaire par fichier | oui, la proposition (chef, 11 déc.) | tout le lot |
| 2 | **Où s'ouvre l'écran, sans toucher aux onglets ?** (les onglets sont l'objet des versions A, B et C) | une **ligne « Mes absences » dans l'onglet Compte** (`compte.jsx`, une ligne, comme le lien vers `/telephone`), plus le lien de la notification ; pas de nouvel onglet | oui, la proposition (chef, 11 déc.) | écrans |
| 3 | **Prendre une photo avec l'appareil, ou seulement choisir dans la galerie ?** | **les trois** : « Prendre une photo » (`expo-image-picker`, déjà présent, autorisation appareil à demander au moment du geste), « Choisir une photo », « Choisir un PDF » | oui, la proposition (chef, 11 déc.) | dépôt |
| 4 | **Copie du fichier choisi** : le sélecteur de PDF copie le fichier dans le cache de l'application | la copie est **effacée** dès l'envoi réussi, l'abandon ou la fermeture de l'écran ; la photo réduite aussi. Un test le vérifie. Aucune copie d'un document de santé ne reste sur le téléphone | oui, la proposition (chef, 11 déc.) | dépôt |
| 5 | **Capture d'écran** de l'aperçu du fichier | **non** : aucun aperçu en grand ; une vignette et le poids suffisent. `expo-screen-capture` n'est pas utilisé | oui, la proposition (chef, 11 déc.) | dépôt |
| 6 | **Après un envoi réussi** | retour à la liste rechargée, l'absence passe à « en attente » ; un message « Envoyé » sans détail | oui, la proposition (chef, 11 déc.) | écrans |
| 7 | **Textes** | français et anglais seulement (le téléphone n'a pas l'arabe complet, plan § 7) ; un fichier de textes par langue | oui, la proposition (chef, 11 déc.) | textes |
| 8 | **Quand le serveur répond 404** (fonction éteinte côté serveur, interrupteur du téléphone allumé) | l'écran dit « Cette fonction n'est pas encore ouverte dans votre école » et ne réessaie pas | oui, la proposition (chef, 11 déc.) | écrans |

Les questions 9 (aucun texte libre de l'étudiant), 13 (`expo-document-picker`) et 16 (la route fait foi) du plan global sont déjà tranchées.

## 4. Solution

**Principe.** Trois couches séparées, pour que les versions A, B et C n'aient qu'à habiller la dernière : `regles.js` (pur, testé), `api.js` et `depot.js` (téléphone et réseau), puis deux écrans minces.

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant U as Écran Mes absences
    participant D as depot.js
    participant A as api.js
    participant S as Serveur (lot 1)
    E->>U: ouvre l'écran
    U->>A: absences()
    A->>S: GET /api/justificatifs/absences
    S-->>U: absences, états, délais
    E->>U: coche 1 à 30 absences, choisit un fichier
    U->>D: photo ou PDF (réduction, 5 Mo, copie en cache)
    D-->>U: fichier prêt (type, poids, vignette)
    E->>U: envoyer
    U->>A: deposer(seances, fichier)
    A->>S: POST /api/justificatifs?seances=12,13 (corps brut, sans nom)
    S-->>U: 201 (en attente) ou refus avec code
    U->>D: efface la copie en cache
```

- **`regles.js`** : état → icône, texte et action possible ; absences cochables ; plafond de 30 ; fichier acceptable (type et poids). Aucune règle de délai : elle vient du serveur (`peut_deposer`).
- **`api.js`** : `absences()`, `mesDepots()`, `deposer()`, `retirer()` sur `planner()` ; `deposer()` envoie le corps brut avec `fetch` direct (motif de `donnees.js:136`), **sans `?nom=`**, délai de 60 s, **aucune file d'envoi** ; erreurs rendues par `code`.
- **`depot.js`** : les trois choix de la question 3, réduction par `reduirePhoto` (inchangé), contrôle des 5 Mo, effacement de la copie (question 4).
- **Écrans** : `absences/index.jsx` (liste, états, cases, bouton « Joindre un justificatif », mes dépôts, retrait) et `absences/deposer.jsx` (fichier choisi, vignette et poids, « Envoyer »). Chargement, échec, liste vide et aucun résultat sont quatre états distincts.
- **Interrupteur** : `JUSTIFICATIFS_ACTIFS = false` dans `shared/fonctions.js` (comme `DEVOIRS_FICHIER_ACTIFS`) ; faux, la ligne du Compte n'apparaît pas et l'écran redirige vers l'accueil.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/justificatifs/regles.js` | créé | états, cases, fichier acceptable (pur) | 80 |
| `mobile/src/justificatifs/api.js` | créé | appels du § 4, envoi brut sans nom | 100 |
| `mobile/src/justificatifs/depot.js` | créé | photo, galerie, PDF, 5 Mo, effacement de la copie | 100 |
| `mobile/src/justificatifs/textes.fr.js`, `textes.en.js` | créés | textes, une entrée par `code` d'erreur | 2 × 80 |
| `mobile/src/app/absences/index.jsx`, `deposer.jsx` | créés | liste et dépôt | 2 × 200 |
| `mobile/src/i18n.js` | modifié | une ligne d'import | + 2 |
| `mobile/src/alertes/liens.js` | modifié | `/absences` ouvre l'écran (la notification du lot 1) | + 2 |
| `mobile/src/app/(onglets)/compte.jsx` | modifié | ligne « Mes absences », derrière l'interrupteur | + 6 |
| `shared/fonctions.js` | modifié | `JUSTIFICATIFS_ACTIFS = false` (partagé avec le lot 3 : **le premier lot fusionné l'ajoute**, l'autre le reprend par `merge`) | + 6 |
| `mobile/package.json`, `package-lock.json`, `app.json` | modifiés | `expo-document-picker`, texte d'autorisation si la plateforme l'exige | + 3 |
| `mobile/__tests__/justificatifsRegles.test.js`, `justificatifsApi.test.js`, `justificatifsDepot.test.js` | créés | § 8 | 3 × 120 |

**Interdits** (fiche de mission) : `mobile/src/appel/**`, `mobile/src/auth/regles.js`, `mobile/src/cache.js`, `backend/services/planning/edtEnseignant.js`, `emploiDuTempsRoutes.js`. Ce lot n'en touche aucun. `compte.jsx` et `liens.js` sont **à faire relire par le coordinateur contre les versions A, B et C** avant le code (question 2).

## 6. Données et migration

Aucune : pas de table, pas de migration. Rien n'est stocké sur le téléphone, sauf la copie temporaire du fichier (question 4).

## 7. Sécurité, isolation et exigences produit

- **Donnée de santé** : le fichier n'existe sur le téléphone que le temps de l'envoi (copie effacée, question 4) ; aucun cache de liste ni de fichier (la lecture hors ligne est hors périmètre, plan § 11) ; aucune capture ni jeu d'essai réel ; exemples fictifs seulement (`scripts/verifier-neutre.mjs`).
- **Aucun nom de fichier** : ni envoyé, ni écrit dans un journal du téléphone ; l'adresse ne porte que `seances=<numéros>`.
- **Droits** : décidés par le serveur seul ; le téléphone ne cache rien par un test de rôle (le serveur répond 403 ou 404, l'écran traduit le `code`).
- **Aucun envoi hors de l'installation** : une seule destination, le serveur Planner de l'école (`apiPlanner()`) ; rien ne s'ajoute à la liste de QUA-09.
- **Mineurs** : le pilote est au supérieur ; un étudiant mineur inscrit remonte au chef avant l'activation (plan § 7).
- **Condition légale** : la fonction reste éteinte (`false`) tant que le chef n'a pas donné l'accord écrit du plan (question 15). Ce lot ne l'allume pas.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **M11, M12** | `14-reprendre-et-depasser.md` | appliquée | une dépendance seulement, poids de l'APK mesuré avant et après et écrit dans la PR |
| **R9, N2** | idem (envoi différé hors ligne) | écartée | un fichier de santé n'attend pas dans une file du téléphone (plan § 7 bis) |
| **N3** | idem (poids affiché) | appliquée | poids du fichier choisi affiché avant l'envoi |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait le lot | Preuve ou test |
|---|---|---|
| **A. Sans téléphone** | hors de ce lot : la scolarité dépose au guichet et l'étudiant utilise la page du site (lot 3) | voir le plan du lot 3 |
| **B. Connexion lente ou coupée** | photo réduite (< 2 Mo) avant l'envoi ; délai de 60 s puis message clair ; la sélection et le fichier sont gardés ; **un seul geste** pour relancer ; rien en arrière-plan | test : envoi sans réseau (message, sélection conservée) ; écran mesuré sous réseau lent émulé |
| **C. Ce qu'a l'école** | aucun matériel ; l'étudiant photographie son papier avec son téléphone | — |

## 8. Tests

Jest du téléphone (`npm test` dans `mobile/`) :

- **Règles** : chaque `etat` → icône, texte, action ; seules les absences `peut_deposer` se cochent ; 31 cases refusées ; fichier de plus de 5 Mo, type hors liste, fichier absent.
- **API** : `deposer()` envoie le corps brut, le `Content-Type` du fichier, l'en-tête d'authentification, **aucun `nom` dans l'adresse** (test sur l'URL) ; erreur du serveur rendue par son `code` ; 404 → « pas encore ouverte » ; délai dépassé ; aucune réessai automatique.
- **Dépôt** : photo trop lourde (`PhotoTropLourde`) refusée avec message ; PDF de 5 Mo + 1 octet refusé avant l'envoi ; **copie effacée** après succès, après erreur et après annulation ; annulation du sélecteur = rien de choisi.
- **Écran** : quatre états (chargement, échec, vide, aucun résultat) ; la saisie est gardée après un refus ; confirmation à verbes avant le retrait ; interrupteur éteint = ligne du Compte absente.
- **À la main**, sur émulateur ou téléphone, avec un serveur de test (`JUSTIFICATIFS_ACTIFS=true`, comptes fictifs) : parcours complet (voir mes absences, déposer une photo, déposer un PDF, retirer, lire un refus). Si la vérification sur un vrai téléphone n'est pas faite par cette session, **la fiche le dit** et le chef la fait avant l'activation.
- **Avant la PR** : `npm test` du téléphone, `npm run lint`, `verifier-neutre`, `verifier-ton`.

## 9. Étapes de livraison

1. Ce plan, commité seul ; réponses du chef (question 1 surtout) ; visa du chef ou du coordinateur (fonction M, mais **données de santé** et **dépendance** : visa du chef, selon AGENTS.md).
2. Branche `feat/vsc-03a-mobile` depuis `main`, dossier `..\travaux-planner\vsc-03a-mobile`.
3. Étape A : `regles.js`, `api.js`, leurs tests. Étape B : `depot.js` et `expo-document-picker`, tests. Étape C : écrans, textes, ligne du Compte, lien de notification, interrupteur. Un commit par étape.
4. Fiche de session, puis PR ; le coordinateur relit. Aucune activation dans ce lot.

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Conflit avec les versions A, B, C sur `compte.jsx`, `liens.js`, `i18n.js` | lignes minimales, textes en fichiers neufs, relecture du coordinateur avant le code (question 2) |
| Copie d'un document de santé laissée dans le cache du téléphone | effacement testé (question 4) ; copie de PDF seulement quand l'étudiant choisit un PDF |
| `expo-document-picker` change le poids de l'APK ou demande une autorisation | poids écrit dans la PR ; si le chef refuse la dépendance : photos seulement, PDF depuis le site |
| Deux agents (Cursor et la session VSC-03a) sur les mêmes fichiers | question 1 : un propriétaire par fichier, avant tout code |
| Vérification sur un vrai téléphone impossible depuis le poste de cette session | dite dans la fiche, faite par le chef avant l'activation |

**Retour arrière.** L'interrupteur à `false` ferme tout sans perte. Le lot se retire seul (les écrans, la ligne du Compte et le lien) ; le serveur du lot 1 n'en dépend pas.

## 11. Hors périmètre

- La **lecture hors ligne** des absences (cache du téléphone, lot 1 de MOB-13).
- Le **téléphone de la scolarité** (MOB-10) : la scolarité traite sur le site (lot 3).
- L'affichage de « justifiée » dans l'écran d'appel **de l'enseignant** sur le téléphone (`mobile/src/appel/**`).
- Un **texte libre** de l'étudiant, une catégorie de justificatif, plusieurs fichiers par dépôt (plan § 11).
- L'**habillage** de l'écran dans les versions A, B et C : il suit, version par version.
- La **part des parents** de VSC-03.
