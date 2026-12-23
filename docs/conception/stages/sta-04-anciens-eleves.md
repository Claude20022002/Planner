# STA-04 · Anciens élèves — conception

| | |
|---|---|
| Statut | **proposé** le 2026-12-06 ; les décisions du § 3 sont posées par l'agent sous le feu blanc du chef de projet (pilote universitaire) et restent réversibles d'un commentaire |
| Fiche | [STA-04](../../plan/modules/STA-stages-alternance.md) · suite de STA-01 (#230) et STA-03 (#373) |
| Branche | `feat/sta-04-anciens-eleves`, partie de `origin/main` (`f3269747`) |
| Migration | **0104** : libre sur `main` (0103 = STA-03), STA-01 garde 0083 |
| Taille | M : une table, six routes, deux écrans, aucune dépendance nouvelle |
| Écrit le | 6 décembre 2026 |

## 1. Objet et critère de « terminé »

L'école garde le lien avec ses sortants. Un ancien élève **se déclare**, avec un **consentement daté**,
et apparaît alors dans l'annuaire de son école : promotion, filière, situation, entreprise, ville,
secteur, quelques lignes de présentation et, s'il le veut, un lien externe. Rien d'autre.

À la fin :

1. **aucune fiche ne paraît sans consentement** : la date est posée par le serveur, jamais lue du client ;
2. le **retrait** est immédiat (`retire_le`) et la fiche disparaît de l'annuaire comme des comptes ;
3. un **compte anonymisé** ne figure jamais dans l'annuaire, même si la ligne existe encore ;
4. **aucune coordonnée** ne sort : ni courriel, ni téléphone, ni identifiant de compte, ni numéro
   d'étudiant. La mise en relation passe par le lien externe que la personne a elle-même fourni ;
5. l'annuaire est **filtré par l'école** par construction (une base par école, D-01) : 404 hors de
   l'école, avec un test à deux écoles ;
6. un membre de l'école ne peut écrire que **sa** fiche ; l'administration peut inscrire ou retirer
   n'importe quelle fiche de son école.

## 2. Ce qui existe

| Élément | Où | Pour STA-04 |
|---|---|---|
| Comptes et rôles | `Users`, `Etudiant` (`numero_etudiant`, `niveau`, `date_inscription`) | aucun champ « diplômé » : l'année de sortie est portée par la fiche d'ancien |
| Filières | `Filiere` | clé étrangère optionnelle ; `SET NULL` si la filière disparaît |
| Anonymisation | `Users.anonymise_le` | la fiche disparaît de l'annuaire dès que le compte est anonymisé |
| Offres de stage | STA-01 (`OffresStage`, #230) | voisin d'écran, aucune dépendance technique |
| Avis et idées | STA-03 (`AvisStage`, `IdeeProjet`, #373) | modèles de consentement et de nom abrégé déjà écrits, à réutiliser |
| Arabe | `frontend/src/i18n/langues.js` (STA-03) | `directionDe`, six formes plurielles |
| Diplômes vérifiables | DOC-02 (plan validé, **pas de code**) | le badge « diplôme vérifié » attend DOC-02 : hors de ce lot |

**Ce qui gêne** : `Etudiant` ne dit pas qu'un étudiant est sorti, et `Users` ne porte pas de promotion.
C'est la fiche d'ancien qui le dit, et elle suffit : on n'ajoute pas de colonne à `Etudiant`.

## 3. Questions, et réponses

| N° | Question | Réponse retenue | Motif |
|---|---|---|---|
| 1 | Peut-on livrer l'annuaire avant DOC-02 ? | **Oui** : l'annuaire ne s'appuie sur aucun diplôme vérifiable. Le badge « diplôme vérifié » s'ajoutera quand DOC-02 aura du code | le module annonçait « après DOC-02 » : la dépendance ne porte que sur le badge, pas sur l'annuaire |
| 2 | Qui inscrit l'ancien ? | La **personne elle-même** ; l'**administration** peut aussi inscrire, mais la fiche reste invisible **sans consentement** de la personne | une fiche d'ancien est une donnée personnelle : le consentement ne se présume pas |
| 3 | Quel nom s'affiche ? | **Prénom + initiale** par défaut ; le nom complet seulement si la personne coche `nom_complet` | même règle que STA-03 (`nomAbrege`) |
| 4 | Quelles coordonnées ? | **Aucune** : ni courriel, ni téléphone, ni adresse. Un lien externe (site, réseau professionnel) validé `http(s)`, affiché avec `rel="noopener noreferrer"` | une annuaire d'école ne doit pas devenir un fichier de prospection |
| 5 | Le retrait est-il réversible ? | Oui, mais par une **nouvelle action explicite** : la personne redéclare sa fiche, un nouveau `consentement_le` est posé, `retire_le` repasse à `NULL` | on ne rallume pas une fiche d'un simple changement de booléen |
| 6 | L'administration peut-elle retirer une fiche ? | Oui, et la personne ne peut plus la réactiver sans consentement | demande de retrait reçue par téléphone, erreur de saisie |
| 7 | Photo ? | **Non** en v1 : la modération d'image n'est pas outillée. La photo d'avis (STA-03) n'est pas réutilisée | éviter de rouvrir le dossier de modération |
| 8 | « Nouvelles » et « offres d'emploi » ? | Les nouvelles passent par le module **Annonces** existant ; les offres d'emploi restent des offres STA-01 (élargir `OffresStage` à la nature « emploi » est un lot suivant) | pas de table parallèle qui divergera |
| 9 | Événements ? | Hors module : c'est le calendrier de l'école | le module STA ne possède pas d'agenda |
| 10 | À qui l'annuaire s'ouvre-t-il ? | à tout **membre connecté** de l'école (étudiant, enseignant, administration) | l'annuaire n'est pas une page publique : pas de fuite d'information scolaire |

## 4. Solution

### 4.1 Le modèle de données (migration 0104, table `AnciensEleves`)

| Colonne | Type | Règle |
|---|---|---|
| `id_user` | PK, FK `Users(id_user)` `ON DELETE CASCADE` | un ancien est un compte |
| `promotion` | INT, non nul | année de sortie, `2000` à l'année courante |
| `id_filiere` | INT, nul, FK `Filiere` `ON DELETE SET NULL` | filière suivie |
| `niveau_atteint` | STRING(50), nul | texte libre : aucun libellé d'État ni de pays en dur (EP-5) |
| `situation` | ENUM `poursuite_etudes`, `en_poste`, `en_recherche`, `autre`, non nul | dit ce que la personne fait aujourd'hui |
| `entreprise` | STRING(150), nul | affichée seulement si `situation` la rend utile — le serveur n'impose pas |
| `ville` | STRING(100), nul | — |
| `secteur` | STRING(100), nul | filtre et recherche |
| `presentation` | TEXT, nul | 20 à 1000 caractères, texte seul (aucun HTML accepté) |
| `lien_externe` | STRING(500), nul | `http://` ou `https://` uniquement, sinon refusé |
| `nom_complet` | BOOLEAN, non nul, défaut `false` | consentement sur la forme du nom |
| `consentement_le` | DATE, non nul | posée par le serveur |
| `retire_le` | DATE, nul | posée par le serveur au retrait |
| `cree_le`, `maj_le` | DATETIME | `timestamps` de Sequelize |

Index : `(promotion)`, `(id_filiere)`, `(retire_le)` — l'annuaire ne lit que les fiches vivantes.

### 4.2 Les routes (`/api/anciens`)

| Méthode | Route | Qui | Ce qu'elle rend |
|---|---|---|---|
| `GET` | `/api/anciens` | tout membre connecté | page d'annuaire : `filiere`, `promotion`, `secteur`, `recherche`, `page`, `taille` (20 par défaut, 100 au plus). Aucun `id_user`, aucun courriel |
| `GET` | `/api/anciens/moi` | tout membre connecté | sa fiche, ou `null` |
| `PUT` | `/api/anciens/moi` | tout membre connecté | crée ou met à jour sa fiche ; `consentement` obligatoire |
| `DELETE` | `/api/anciens/moi` | tout membre connecté | retire sa fiche (`retire_le`) |
| `GET` | `/api/anciens/statistiques` | administration | nombre de fiches vivantes par promotion et par filière |
| `DELETE` | `/api/anciens/:idUser` | administration | retire la fiche d'un membre de l'école |

Champs d'entrée acceptés, et **eux seuls** : `promotion`, `id_filiere`, `niveau_atteint`, `situation`,
`entreprise`, `ville`, `secteur`, `presentation`, `lien_externe`, `nom_complet`, `consent`. Un champ
inconnu est **refusé** (400, motif `champ`), comme pour les avis STA-03.

Refus typés, tous en 400 avec un motif lisible : `promotion`, `filiere`, `niveau`, `situation`,
`entreprise`, `ville`, `secteur`, `presentation`, `lien`, `consentement`, `champ`.

### 4.3 Le consentement et le retrait

- `consent` doit valoir vrai : sans lui, **rien n'est écrit**. La date n'est jamais lue du client.
- `PUT /moi` sur une fiche retirée repose un `consentement_le` neuf et remet `retire_le` à `NULL` :
  c'est une réactivation explicite, jamais automatique.
- `DELETE /moi` et `DELETE /:idUser` posent `retire_le = NOW()` ; la ligne reste pour l'audit.
- La lecture filtre toujours `retire_le IS NULL` **et** `Users.anonymise_le IS NULL`.

### 4.4 Ce qui n'est jamais exposé

L'identifiant de compte, le courriel, le numéro d'étudiant, la date de naissance, l'adresse et toute
coordonnée. La fiche rendue par l'API ne contient que : nom affiché, promotion, filière (nom), niveau
atteint, situation, entreprise, ville, secteur, présentation, lien externe. Le lien est rendu tel
quel, sans être suivi ni reconstruit.

### 4.5 Les écrans

- `/anciens` — **Annuaire** : recherche, filtres (promotion, filière, secteur), cartes sobres, pagination.
- `/anciens/ma-fiche` — **Ma fiche** : formulaire, consentement explicite, bouton de retrait ; après
  retrait, la page explique comment revenir.
- Entrée de navigation « Anciens » (`nav.alumni`) dans l'espace Carrière, à côté des offres, avis et idées.
- Français, anglais, arabe : `annuaire.fr.js`, `annuaire.en.js`, `annuaire.ar.js`, six formes plurielles
  (`_zero`, `_one`, `_two`, `_few`, `_many`, `_other`), `dir="auto"` sur les champs libres, RTL par le thème.

### 4.6 Les fichiers

| Fichier | Nature |
|---|---|
| `shared/anciens.js` | constantes, `verifierAncien`, `nomAfficheAncien`, `filtrerAnciens` |
| `backend/migrations/0104-anciens-eleves.js` | table `AnciensEleves` |
| `backend/models/AncienEleve.js` | modèle Sequelize |
| `backend/models/definitions.js`, `backend/models/index.js` | enregistrement, associations `Users` et `Filiere` |
| `backend/services/stages/anciens.js` | lecture, écriture, retrait, statistiques |
| `backend/controllers/ancienController.js` | validation d'entrée, réponses |
| `backend/routes/ancienRoutes.js` | six routes, `asyncHandler`, authentification |
| `backend/app.js` | montage `/api/anciens` |
| `frontend/src/pages/anciens/Annuaire.jsx`, `MaFiche.jsx` | écrans |
| `frontend/src/i18n/annuaire.{fr,en,ar}.js`, `i18n/index.js` | textes |
| `frontend/src/App.jsx`, `components/layouts/navigation.jsx` | routes et menu |
| `backend/tests/utils/anciens.test.js` | unités du partagé |
| `backend/tests/integration/anciens.test.js` | intégration, deux écoles |
| `frontend/src/pages/anciens/annuaire.test.js` | parité des langues, pluriels arabes |
| `docs/conception/stages/sta-04-anciens-eleves.md`, `docs/sessions/...` | documentation |

## 5. Sécurité, point par point

1. **Isolation** : aucune colonne d'école ; le contexte de la requête choisit la base (D-01). Test à
   deux écoles : la fiche de l'école A est invisible depuis B, en lecture comme en écriture.
2. **Autorisation** : `PrivateRoute` côté site, `roleMiddleware` côté serveur ; seule l'administration
   peut `DELETE /:idUser` et lire `/statistiques`.
3. **Consentement** : exigé à l'écriture, daté par le serveur, retirable ; jamais déduit d'une action
   antérieure.
4. **Fuite de données** : la sérialisation est explicite (liste blanche de champs) ; aucun
   `res.json(fiche)` brut.
5. **Injection** : recherche passée par Sequelize (`Op.like` sur colonnes bornées), présentation en
   texte pur, lien externe validé par expression `^https?://`, affiché sans `dangerouslySetInnerHTML`.
6. **Anonymisation** : filtre `Users.anonymise_le IS NULL` dans le service, pas seulement à l'écran.
7. **Neutralité** : aucun nom d'école, aucun libellé d'État ou de ministère dans le code ni dans les
   textes ; `scripts/verifier-neutre.mjs` reste vert.
8. **Journalisation** : les écritures passent par le journal d'audit existant (`JournalSecurite`) comme
   les autres actions d'administration.

## 6. Tests

- **Unités du partagé** : bornes de `promotion`, `situation` inconnue, `lien_externe` non `http(s)`,
  présentation trop courte, champ inconnu refusé, `nomAfficheAncien` (prénom + initiale, nom complet
  sur demande), `filtrerAnciens` (recherche vide, accents, secteur).
- **Intégration (MySQL 3308)** : création avec consentement → visible ; sans consentement → refus 400 ;
  retrait → invisible ; réactivation → visible avec une nouvelle date ; compte anonymisé → invisible ;
  `DELETE /:idUser` par l'administration ; un étudiant qui tente `DELETE /:idUser` → 403 ; deux écoles
  → 404 ; pagination et filtres.
- **Site** : parité `fr`/`en`/`ar`, six formes plurielles, `dir="auto"`, aucune propriété physique de
  style (`margin-left` interdit), clés employées par les écrans toutes présentes.

## 7. Étapes de livraison

1. Conception (ce document) + issue de chantier.
2. Partagé et serveur : `shared/anciens.js`, migration 0104, modèle, service, contrôleur, routes,
   tests unitaires et d'intégration.
3. Site : deux écrans, navigation, trois langues, test de parité.
4. Documentation de session, captures (dont une en arabe), puis PR prête à relire.

## 8. Risques et retour arrière

- **Fiche indésirable** : l'administration retire (`DELETE /:idUser`) et le journal d'audit garde la trace.
- **Fuite de coordonnées** : impossible par construction, aucune colonne de contact n'existe.
- **Retour arrière** : la migration est additive ; `down` supprime la table, aucune autre table n'est
  modifiée. Les écrans sont derrière deux routes, retirées en un commit.

## 9. Hors périmètre

- le badge « diplôme vérifié » (DOC-02) ;
- la photo de profil (modération) ;
- les offres d'emploi (élargissement de `OffresStage`), les nouvelles (module Annonces) et les
  événements (calendrier) ;
- la messagerie entre anciens et élèves ;
- la part mobile : elle viendra après la première vague mobile, comme pour STA-03.
