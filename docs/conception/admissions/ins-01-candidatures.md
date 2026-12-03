# INS-01 · Formulaire public de candidature, pièces et suivi — conception

| | |
|---|---|
| Module | [INS](../../plan/modules/INS-admissions.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/ins-01-candidatures` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions ; migration 0095 (lot a) |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) |
| Source mesurée | `origin/main` `a93d8bd5` |
| Taille | L → découpée en **trois lots** de code (§ 9), un seul plan |

## 1. Objet et critère de « terminé »

**Du module** :

- un candidat ne reçoit aucun compte avant d'être accepté ;
- les pièces sont limitées en taille et en type, avec la même revue de sécurité que COU-02 ;
- un candidat accepté devient élève sans une seule ressaisie.

**Précisé pour INS-01** : à la fin,

1. un **formulaire public** (sans compte) permet de déposer une candidature vers une filière / période ouverte ;
2. le candidat joint des **pièces** (types et tailles bornés, contrôle de contenu, stockage hors BLOB applicatif) ;
3. l'administration **suit** les candidatures (états, filtres, liste d'attente) ;
4. à l'**acceptation**, Planner crée l'élève (modèle tranché en Q1) en **reprenant** nom, prénom, contacts, numéro provisoire / définitif, niveau, pièces utiles — **aucune ressaisie** des champs déjà fournis ;
5. tant qu'il n'est pas accepté, le candidat **n'a pas** de `Users` (décision du 8 nov.) ;
6. acompte, contrat, réinscription = **INS-02** ; accréditation affichée = **INS-03** ; campagnes / sources = **INS-04**.

**Vérification** : un test d'intégration dépose une candidature publique → refuse un compte associé → accepte → un `Etudiant` existe avec les mêmes `nom`/`prenom`/`numero` ; un test refuse une pièce `.exe` ou hors taille.

## 2. Ce qui existe

Lu sur `main` (`a93d8bd5`) :

| Élément | Où | Pour INS-01 |
|---|---|---|
| Module INS | `docs/plan/modules/INS-admissions.md` | INS-01 L étape 3 ; dépend `VSC-02` (à trancher Q1) |
| Candidature / prospect / liste d'attente | — | **Absents** (greenfield) |
| Décision 8 nov. | `docs/plan/decisions.md` | Compte élève créé par l'établissement, jamais inscription libre ; candidat = fiche |
| Import étudiants | `etudiantController.js` L286-398 ; `fiche.js` `MODELE_CSV` ; `ImportCsvDialog.jsx` | Champs : `identifiant`, `nom`, `prenom`, `email`, `telephone`, `numero_etudiant`, `niveau`, `groupe` — **carte de conversion** à réutiliser |
| Création admin | `validationMiddleware.js` ; `Etudiant.js` | `numero_etudiant`, `niveau` ; User à part |
| Routes publiques app | `App.jsx` L143-150 | `/`, `/connexion`, reset MDP — **pas** de candidature |
| Contact vitrine | `Contact.astro` | Section **sans** formulaire (VIT-02 attend textes légaux / domaine) |
| Rate-limit public | `rateLimiterMiddleware.js` `publicRateLimiter` 200 / 15 min | Prêt, peu branché |
| Captcha / Turnstile | — | **Absent** |
| COU-02 | module COU | Revue taille/type/antivirus/S3 (BIB-05) — **à faire** ; INS aligne la même règle |
| Contrôle fichiers | `backend/utils/fichiers.js` ; BIB `verifierDocument` 20 Mo PDF/Office ; annonces 5 Mo BLOB | Réutiliser vérif. magique + **MinIO** (domaine `candidatures`), pas de nouveau BLOB |
| Stockage MinIO | `services/bibliotheque/stockage.js` | Préfixe `ecoles/<école>/…` ; domaines actuels : `bibliotheque` — en ajouter un |
| Parité OpenEduCat | `parite-openeducat.md` | Admission Community / en ligne Enterprise ; différenciant : accepté sans ressaisie + sources (INS-04) |
| Inventaire besoin A | rapport outils | Personne ne suit les prospects ; formulaire / liste d'attente absents |

**Ce qui gêne** : dépendance `VSC-02` (étape 6) vs INS-01 étape 3 ; formulaire public = surface d'attaque (spam, pièces) ; VIT-02 pas prêt (INS sous `/candidater`). Antivirus : aligné BIB-06 (sans, 28 nov.).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Dépendance **VSC-02** ? | **Lever pour l'étape 3** (comme VSC-11 / DOC-01 proposé) : l'acceptation crée un `Users` (`role: etudiant`) + `Etudiant` du **modèle actuel**. Quand VSC-02 arrivera, la conversion enrichira la fiche année / famille **sans** casser les candidatures déjà converties (lien `id_candidature` → `id_user`). Mettre « Dépend de » à « — » (modèle étudiant actuel) au visa. | selon la proposition | oui |
| 2 | Où vit le **formulaire public** ? | Route sur l'**application** : `/candidater` (et `/candidater/:jeton` pour reprendre). La **vitrine** n'a qu'un lien « Candidater » quand VIT-02 / domaine sont prêts — hors INS-01. Une installation = une école (D-03) : pas de sélecteur d'école sur le formulaire. | selon la proposition | oui |
| 3 | Quelles **données** du formulaire (socle) ? | Obligatoires : nom, prénom, adresse e-mail **ou** téléphone (au moins un), filière / parcours demandé, période / rentrée ciblée. Optionnels : message, date de naissance (si le chef veut — **mineur** = enjeu légal : proposition **pas** de date de naissance en INS-01 supérieur). Pas de mot de passe. | selon la proposition | oui |
| 4 | **Champs propres** à l'école (ADM-10) ? | **Hors INS-01** : socle fixe. Les champs déclarés (JSON borné, décision 17 nov.) viennent avec ADM-10 / pack pays. Le schéma prévoit `donnees_extra` JSON **vide** et non exposé tant qu'ADM-10 n'a pas validé. | selon la proposition | non |
| 5 | **États** d'une candidature ? | `brouillon` (jeton de reprise) → `deposee` → `en_revue` → `liste_attente` \| `acceptee` \| `refusee` \| `retiree`. Transitions admin seulement (sauf dépôt et retrait candidat). | selon la proposition | oui |
| 6 | **Liste d'attente** : ordre ? | File **FIFO** dans une filière + période (`rang` = ordre d'entrée en liste d'attente). L'admin peut **réordonner** (drag ou rang entier). Passage en `acceptee` depuis la tête ou choix explicite. | selon la proposition | oui |
| 7 | **Pièces** : types et taille ? | Aligné COU-02 / BIB : **PDF, JPEG, PNG** (pas d'Office en public : surface plus simple) ; **5 Mo** par fichier (comme annonces) ; **5 fichiers** max par candidature. Contrôle signature magique (`verifierFichier`). **Antivirus** : le chef a validé **BIB-06 sans antivirus** (28 nov.) ; **même règle pour INS-01** — types, taille et signature suffisent pour l'instant ; pas de ClamAV. Si COU-02 introduit plus tard un scan commun, INS s'y branche. | selon la proposition | oui |
| 8 | Stockage des pièces (refusés / retirés) ? | **MinIO** domaine `candidatures` (même pile BIB-05). Pas de BLOB MySQL. URL signée courte pour lecture admin. Suppression des pièces si candidature `refusee` / `retiree` après **N** jours (proposition : 90 — chiffre à trancher) ou purge manuelle. | selon la proposition | oui |
| 8 bis | Conservation des pièces des candidats **acceptés** ? | Une pièce d'identité liée à l'élève indéfiniment ? **Proposition** : supprimer les pièces MinIO **N mois après l'acceptation** (proposition : **12 mois** — chiffre à trancher), **sauf** celles que l'école marque « à garder au dossier » (booléen admin à l'acceptation ou après). Le lien candidature → élève reste ; seules les pièces expirées partent. | selon la proposition | oui |
| 8 ter | **Candidats mineurs** (légal) ? | Au supérieur, un candidat peut avoir 17 ans ; le formulaire public recueille ses données. **Proposition** : case obligatoire « j'ai 18 ans, ou mon représentant légal a donné son accord » ; **pas** de date de naissance (Q3). Le chef tranche. | selon la proposition | oui |
| 9 | **Spam** / abus du formulaire public ? | `publicRateLimiter` (200/15 min) **plus** limite par IP : proposition **10 dépôts / heure / IP**. Honeypot champ caché. **Pas de captcha** en INS-01 (aucun Turnstile aujourd'hui) ; case ouverte si le spam réel l'exige après mise en ligne. Confirmation par **lien e-mail** si e-mail fourni (jeton 48 h) avant passage `deposee` — sinon dépôt immédiat avec téléphone seulement (Q3). | selon la proposition | oui |
| 10 | Reprise de candidature (brouillon / pièces) ? | Lien magique ` /candidater/reprise/:jeton` (jeton opaque, TTL 7 jours, renouvelable). Pas de compte. | selon la proposition | non |
| 11 | À l'**acceptation** : quels champs User/Etudiant ? | Mapping : `nom`, `prenom`, `email`, `telephone` → `Users` ; `numero_etudiant` = fourni par l'admin à l'acceptation **ou** généré selon règle école (proposition : **saisi par l'admin**, obligatoire à l'acceptation, prérempli si le candidat a donné un n° candidat interne) ; `niveau` = celui de la filière/période ; `identifiant` = créé par l'école (comme import : proposition préremplir avec e-mail local ou `prenom.nom` normalisé, admin peut corriger) ; mot de passe = invitation / `must_change_password` comme l'import. Groupe : optionnel à l'acceptation. | selon la proposition | oui |
| 12 | Candidat **refusé** puis represéntation ? | Nouvelle candidature autorisée (nouvelle fiche). Pas de fusion automatique. | selon la proposition | non |
| 13 | Notification ? | E-mail au candidat sur `deposee` (accusé), `acceptee`, `refusee`, `liste_attente` — **si** e-mail et si COM / SMTP configuré ; sinon message à l'écran seulement. Pas de SMS en INS-01. | selon la proposition | non |
| 14 | Droits admin ? | `admin` : tout. Responsable de filière : **lecture + changer d'état** des candidatures de **ses** filières (comme le suivi modules). Pas de suppression physique : statut `retiree` / archive. | selon la proposition | oui |
| 15 | Mineurs scolaires / consentement parental riche ? | **Hors INS-01** pour le pack scolaire (familles = VSC-02). Pour le **supérieur**, voir **Q8 ter** (case 18 ans / représentant). Aucun compte parent en étape 3. | selon la proposition | non |
| 16 | Mentions légales sur le formulaire ? | Lien vers pages légales de l'école / vitrine quand elles existent (VIT-12) ; case « j'ai lu » obligatoire. Textes : « Les données servent au traitement de votre candidature » (phrase à viser, pas inventée longue). | selon la proposition | oui |
| 17 | Migration : numéro ? | Réservé par le coordinateur au visa. | **0095** (lot a, réservée par le coordinateur) | non |
| 18 | Exemples ? | Fictifs : « École Exemple », candidat « Nora Haddad », filière « Informatique 1A », fichier `piece-identite.pdf`. | selon la proposition | non |
| 19 | Découpage L ? | **Trois lots** (§ 9) : (a) modèle + admin suivi sans pièces publiques ; (b) formulaire public + pièces MinIO ; (c) acceptation → élève sans ressaisie + liste d'attente. Un plan, trois PR après visa. | selon la proposition | oui |

## 4. Solution

### 4.1 Principe

Le candidat remplit une **fiche** et dépose des **pièces**. L'école décide. S'il est accepté, la fiche **devient** un élève. Jamais l'inverse (pas de self-service compte).

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant C as Candidat (public)
    participant P as Planner (INS)
    participant A as Administration
    participant S as Stockage MinIO
    participant U as Users / Etudiant

    C->>P: Remplir /candidater (+ pièces)
    P->>S: Stocker pièces (domaine candidatures)
    P->>P: Candidature deposee (après confirm. e-mail si Q9)
    A->>P: Revue / liste d'attente / refus
    A->>P: Accepter + numero_etudiant + identifiant
    P->>U: Créer Users + Etudiant (mapping, sans ressaisie)
    P-->>C: Notification acceptee (si e-mail)
```

### 4.3 Modèle de données (proposition)

```text
SessionCandidature          (période d'ouverture du formulaire)
  id_session
  id_filiere                 (ou id_parcours — aligné référentiel école)
  id_periode                 nullable
  ouverte_le, ferme_le
  active                     bool
  libelle

Candidature
  id_candidature
  id_session
  nom, prenom
  email                      nullable
  telephone                  nullable
  message                    nullable
  etat                       brouillon|deposee|en_revue|liste_attente|acceptee|refusee|retiree
  rang_attente               int null
  jeton_reprise              unique nullable
  jeton_confirm_email        nullable
  email_confirme_le          nullable
  id_user_eleve              null jusqu'à acceptation → Users
  donnees_extra              JSON  (réservé ADM-10, vide)
  motif_refus                nullable
  depose_le, decide_le, decide_par
  UNIQUE aspects : pas d'unique email (plusieurs années) ;
                 index (id_session, etat), (jeton_reprise)

PieceCandidature
  id_piece
  id_candidature
  nom_original
  type_mime
  taille
  cle_stockage               (MinIO)
  empreinte_sha256
  uploaded_le
```

MySQL : pas d'index unique partiel. `UNIQUE (jeton_reprise)` là où non null — ou jeton toujours présent dès brouillon.

### 4.4 Conversion sans ressaisie

À l'acceptation, écran admin **prérempli** (tous les champs issus de la candidature + `numero_etudiant` / `identifiant` à compléter). Bouton unique « Créer l'élève » appelle la même validation que l'import (`identifiant`, `nom`, `prenom`, `numero_etudiant`, `niveau`), puis lie `Candidature.id_user_eleve`. Les pièces restent accessibles depuis la fiche élève (lien), sans les recopier dans BIB sauf action explicite (hors INS-01).

### 4.5 Sécurité fichiers (alignement COU-02)

| Règle | INS-01 |
|---|---|
| Types | PDF, JPEG, PNG |
| Taille | ≤ 5 Mo / fichier |
| Nombre | ≤ 5 / candidature |
| Contenu | signatures magiques (`utils/fichiers.js`) |
| Stockage | MinIO `candidatures` |
| Antivirus | crochet commun avec COU-02 quand disponible |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Lot |
|---|---|---|---|
| `docs/conception/admissions/ins-01-candidatures.md` | créé | Plan | — |
| `backend/migrations/0xxx-candidatures.js` | créé | Tables | a |
| `backend/models/Candidature*.js` | créé | Modèles | a |
| `backend/services/admissions/…` | créé | Métier | a–c |
| `backend/routes/candidatureRoutes.js` | créé | Public + admin | a–b |
| `frontend/…/Candidater.jsx`, admin suivi | créé | UI | a–b |
| `services/bibliotheque/stockage` domaine | modifié | `candidatures` | b |
| `etudiant` conversion | étendu | Acceptation | c |
| tests | créé | Public, pièces, conversion | a–c |
| module INS + fiche session | modifié / créé | État | — |

## 6. Données et migration

- Module propriétaire : **INS**.
- Lit : `Filiere`, `Periode`, `Users`, `Etudiant` — création User/Etudiant à l'acceptation.
- Numéro de migration : coordinateur au visa.
- Base peuplée : aucune candidature ; admin ouvre une `SessionCandidature`.
- Étendre MinIO : nouveau domaine dans la liste autorisée (commentaire actuel mentionne COU-02).

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; formulaire sans choix d'école.
- Pas de compte avant acceptation (8 nov.).
- Rate-limit + honeypot (+ confirmation e-mail si Q9).
- Pièces : Q7–Q8 / Q8 bis ; pas d'exécution côté serveur ; **sans antivirus** comme BIB-06 (28 nov.).
- EP-15 : routes publiques `/candidater*`, `/api/candidatures/public*` → liste + test CI.
- Données personnelles : minimisation ; conservation Q8 (refusés) et Q8 bis (acceptés) ; case mineurs Q8 ter ; pas de publication.
- Journal : `depose`, `change_etat`, `accepte`, `refuse`.
- Aucun pays / pièce d'identité d'État obligatoire en dur (l'école choisit les libellés de pièces via modèles simples — proposition : liste de **libellés** configurables `PieceAttendue` par session : ex. « Pièce d'identité », « Relevés » — sans code pays).

### Pièces attendues (complément modèle)

```text
PieceAttendue
  id_session
  libelle
  obligatoire bool
  ordre
```

## 7 bis. Ce que disent les études

Public d'abord : **supérieur**. Neutre pour le scolaire plus tard (même fiche, champs famille = VSC-02).

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| Besoin A | Inventaire | Appliquée | Formulaire + suivi + liste d'attente |
| Parité Admission | OpenEduCat | Appliquée | INS-01–03 ; sources = INS-04 |
| CRM Enterprise | recherche | Partiel | Form builder riche → plus tard (ADM-10 / INS-04) |
| Inscription État | notes finance | Écartée | Pas de connecteur Massar ici (ETA) |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Sans téléphone ni ordinateur** | Candidature **papier** au guichet : l'admin **saisit** la fiche (même modèle, source `guichet`) et scanne les pièces. Le candidat sans appareil n'utilise pas `/candidater`. | Parcours admin « Nouvelle candidature (guichet) » |
| **B. Connexion lente ou coupée** | Formulaire multipage léger ; pièces une par une avec barre de progression ; poids annoncé (N3). Coupure pendant upload → recommencer le fichier, pas toute la fiche (brouillon + jeton). | Test reprise jeton + upload |
| **C. Projecteur / salle** | Sans objet. Guichet scolarité. | — |

## 8. Tests

1. **Qui mord** : dépôt public → pas de `Users` ; acceptation → `Users`+`Etudiant` avec même nom/prénom ; deuxième acceptation du même id refusée.
2. Pièce `.exe` / 6 Mo / 6ᵉ fichier → refus.
3. Rate-limit / honeypot → 429 ou silencieux.
4. Responsable de filière : ne voit pas l'autre filière.
5. EP-15 : routes publiques listées.
6. Liste d'attente : FIFO + réordonnancement.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Réservation migration(s) — une ou trois selon lots (coordinateur).
3. **Lot a** : tables, admin sessions + liste candidatures + états (saisie guichet), sans public.
4. **Lot b** : `/candidater`, pièces MinIO, confirmation e-mail, rate-limit.
5. **Lot c** : liste d'attente, acceptation → élève sans ressaisie, notifications.
6. Fiches de session par lot ; PRs séparées.
7. INS-02 / INS-03 ensuite.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Spam / malware | Q7–Q9 ; MinIO hors web root |
| Double élève (acceptation ×2) | Transaction + `id_user_eleve` unique non null |
| VSC-02 en retard | Q1 : modèle actuel |
| Antivirus | Même règle que BIB-06 (sans antivirus, 28 nov.) ; types/taille/signature |
| Confusion avec import CSV | Import reste pour masses déjà élèves ; candidature = avant |

Retour arrière : `SessionCandidature.active = false` coupe le public.

## 11. Hors périmètre

- Acompte, contrat, réinscription (**INS-02**).
- Accréditation filière affichée (**INS-03**).
- Prospects / campagnes / sources (**INS-04**).
- Frais / reçus (**FIN**), encaissement (**PAI**).
- Familles / élève sans compte (**VSC-02**).
- Formulaire contact vitrine (**VIT-02**).
- Champs libres école (**ADM-10**).
- Captcha prestataire (sauf décision ultérieure).
