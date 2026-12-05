# INS-03 · État d'accréditation des filières, affiché au candidat — conception

| | |
|---|---|
| Module | [INS](../../plan/modules/INS-admissions.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/ins-03-accreditation` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions (Q2 : option a) ; migration 0097 ; code après INS-01 et l'ouverture du chantier INS |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) (suite DOC-02 / INS-03) |
| Source mesurée | `origin/main` `a93d8bd5` ; héritage INS-01 visé (`feat/ins-01-candidatures`, migration 0095 lot a) |

## 1. Objet et critère de « terminé »

**Du module** : état d'accréditation de chaque filière, affiché au candidat. (Pas de critère chiffré dédié dans le fichier module — précisé ci-dessous.)

**Précisé pour INS-03** : à la fin,

1. l'administration peut **renseigner**, pour chaque filière (via `AccreditationFiliere`, sans modifier `Filiere`), un **état d'accréditation** dont les **libellés viennent de l'école** (aucun ministère, pays, ni formule officielle en dur dans le code) ;
2. sur le **formulaire public de candidature** (INS-01, `/candidater`), le candidat **voit** cet état à côté de chaque filière ouverte (s'il est marqué visible) ;
3. l'affichage est **informatif** : il n'empêche pas de candidater sauf si l'école active explicitement un blocage (Q5) ;
4. un changement d'état est **tracé** (qui, quand) ; l'historique simple suffit (S).

**Vérification (tests)** : (a) filière avec état visible → libellé école présent sur `/candidater` ; (b) `visible = false` → aucun libellé d'accréditation ; (c) aucun littéral de ministère / pays dans le code ni les seeds ; (d) non-admin ne modifie pas l'état.

## 2. Ce qui existe

| Élément | Où | Pour INS-03 |
|---|---|---|
| Module INS | `docs/plan/modules/INS-admissions.md` | INS-03 S étape 3 ; dépend de INS-01 |
| INS-01 (plan validé) | `feat/ins-01-candidatures` | Formulaire `/candidater`, choix filière / période, lots a–c ; **pas encore de code sur main** |
| `Filiere` | `backend/models/Filiere.js` | `code_filiere`, `nom_filiere`, régime, cycle… — **aucune** colonne d'accréditation |
| Référentiels | `backend/config/referentiel.js` | `ECOLES`, `CYCLES`, `REGIMES` — **ne pas** y coller d'états d'accréditation nationaux |
| Inventaire / terrain | besoin A ; notes directions (supérieur privé : accréditation **par filière**) | Motivation produit ; **écarts** : pas de copier-coller des libellés d'État |
| DOC-02 | plan corrigé | Diplôme peut citer un libellé de filière ; **pas** l'état d'accréditation INS |

**Ce qui gêne** : `Filiere` porte encore des champs très liés à un établissement d'exemple (`partenaire`, `annees_a_hestim`…) — INS-03 n'y touche pas ; il ajoute un bloc neutre. INS-01 non fusionné : le code INS-03 attend le chantier / le schéma candidatures.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où stocker l'état ? | **Ne pas étendre `Filiere`** (table lue par de nombreux services EDT / moteur). Table INS **`AccreditationFiliere`** : `id_filiere` **UNIQUE** (FK → `Filiere`), `id_etat_accreditation`, `valide_du`, `valide_au`, `visible_candidat`, `modifie_le`, `modifie_par`. À côté du catalogue **`EtatAccreditation`** (`code`, `libelle`, `ordre`, `actif`, `bloque_candidature`). Pas de ligne `AccreditationFiliere` = rien d'affiché. `Filiere` **ne change pas**. Journal optionnel via `JournalSecurite` si changement. | selon la proposition | oui |
| 2 | Quels **états** livrés par défaut ? | Options pour le chef : **(a)** états de départ livrés **inactifs** (`actif = false`) — codes `ok`, `en_cours`, `non_renseigne`, `expire`, `autre` avec libellés FR neutres (« Reconnue pour cette filière », « Demande en cours », …) que l'admin **relit, renomme et active** ; **(b)** catalogue vide, exemples seulement dans l'aide de l'écran. **Proposition : (a).** **Interdit** dans le dépôt : noms de ministères, « Bulletin officiel », sigles d'agences réelles. | option (a), états livrés inactifs | oui |
| 3 | Dates de validité ? | Sur `AccreditationFiliere` : `valide_du`, `valide_au` (DATE, nullables). **Passé `valide_au`**, le libellé **n'est plus affiché au candidat** (même effet que `visible_candidat = false`) jusqu'à mise à jour admin ; un **bandeau admin** « date dépassée » reste. Pas de job nocturne obligatoire en INS-03. | selon la proposition | non |
| 4 | Où **afficher** au candidat ? | (1) Liste / sélecteur de filières du formulaire **`/candidater`** (INS-01) : nom + libellé d'état (+ pastille sobre). (2) Optionnel : récap avant dépôt. **Pas** sur la vitrine (VIT) en INS-03. **Pas** sur la page de vérification des diplômes (DOC-02). | selon la proposition | oui |
| 5 | L'état peut-il **bloquer** une candidature ? | Par défaut **non** (informatif). Case sur l'état du catalogue : `bloque_candidature` (bool, défaut faux). Si vrai et filière dans cet état → le formulaire refuse le dépôt avec message neutre (« cette filière n'accepte pas de candidature pour le moment »). | selon la proposition | oui |
| 6 | Qui **modifie** ? | `admin` seulement. Le responsable de filière (INS-01 Q14) : **lecture** de l'état sur le suivi, **pas** d'édition (évite des libellés divergents). | selon la proposition | oui |
| 7 | Visibilité par filière ? | Bool `visible_candidat` sur `AccreditationFiliere` (défaut **true**). Si faux, pas de ligne, ou `valide_au` passé (Q3) → le candidat ne voit **rien** sur l'accréditation (la filière reste candidatable selon les règles INS-01). | selon la proposition | non |
| 8 | Multilingue ? | Libellé du catalogue : FR d'abord (comme DOC/INS). Variante EN plus tard (UIX) ; AR après UIX-04. Proposition MVP : **un libellé** (langue principale de l'école). | selon la proposition | non |
| 9 | Lien avec reconnaissance **d'établissement** (vs filière) ? | **Hors INS-03**. Une éventuelle fiche « établissement reconnu » serait ADM / config école, pas le sélecteur de filière. Ici : **par filière** seulement. | selon la proposition | non |
| 10 | Migration : numéro ? | **0097** (proposée, réservée au visa du chef ; DOC-02 a 0096). Crée `EtatAccreditation` + `AccreditationFiliere` ; **ne touche pas** `Filiere`. | **0097** (réservée par le coordinateur) | non |
| 11 | Exemples ? | Fictifs : filière « Gestion des organisations », état `ok` libellé « Parcours reconnu par l'école Exemple », candidat « Nora Haddad ». Aucun BO, aucun ministère. | selon la proposition | non |
| 12 | Découpage ? | Un lot S : migration + catalogue + `AccreditationFiliere` + API admin + affichage sur `/candidater` + tests. | selon la proposition | non |

## 4. Solution

### 4.1 Principe

L'école **dit** ce qu'elle veut afficher sur l'état de chaque filière ; Planner **montre** ce texte au candidat au moment du choix. Le produit ne prétend pas être un registre d'État.

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant A as Administration
    participant P as Planner (INS)
    participant C as Candidat

    A->>P: Créer / renommer états du catalogue
    A->>P: Affecter un état à une filière (+ dates, visible)
    C->>P: Ouvre /candidater
    P->>P: Filières ouvertes INS-01 + états visibles (et non périmés)
    P-->>C: Liste : nom filière + libellé école
    C->>P: Dépose (si non bloqué Q5)
```

### 4.3 Modèle de données (proposition)

```text
EtatAccreditation          (module INS, base de l'école)
  id_etat
  code                     VARCHAR slug UNIQUE  (ex. ok, en_cours)
  libelle                  VARCHAR              (texte libre école)
  ordre                    INT
  actif                    BOOL                 (seeds Q2a : false jusqu'à activation admin)
  bloque_candidature       BOOL DEFAULT false

AccreditationFiliere       (module INS ; Filiere inchangée)
  id_accreditation
  id_filiere               UNIQUE, FK → Filiere
  id_etat_accreditation    FK → EtatAccreditation
  valide_du                DATE NULL
  valide_au                DATE NULL
  visible_candidat         BOOL DEFAULT true
  modifie_le               DATETIME NULL
  modifie_par              INT NULL → Users
```

Seeds (si Q2 = a) : états **inactifs** ; l'admin active après relecture. Aucune chaîne d'autorité publique. Pas de ligne `AccreditationFiliere` = rien d'affiché.

### 4.4 Affichage public

- Composant sobre à côté du nom : libellé seul (pas de logo d'État).
- Affiché seulement si : ligne présente, `visible_candidat`, état `actif`, et (`valide_au` null ou ≥ aujourd'hui).
- Si `bloque_candidature` : filière grisée ou message au dépôt.
- EP-18 : lisible sans JS fantaisiste ; impression du récap possible plus tard.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/admissions/ins-03-accreditation.md` | créé | Plan | — |
| `backend/migrations/0097-accreditation-filieres.js` | créé | `EtatAccreditation` + `AccreditationFiliere` (n° au visa) | court |
| `backend/models/EtatAccreditation.js`, `AccreditationFiliere.js` | créé | Modèles INS ; **pas** de modif. `Filiere` | < 100 L |
| `backend/routes/…` | créé / modifié | CRUD admin états ; lecture publique bornée | < 200 L |
| `frontend/…` | modifié | Admin catalogue / affectation ; `/candidater` | écrans courts |
| `backend/tests/…` | créé | Affichage + absence de littéraux interdits | — |
| `docs/plan/modules/INS-admissions.md` | modifié | Ligne d'état (+ critère si retenu) | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- **Module propriétaire** : INS.
- **Crée** `EtatAccreditation` et `AccreditationFiliere` ; **`Filiere` inchangée**.
- **Numéro** : **0097** (réservée par le coordinateur au visa).
- **Base peuplée** : aucune ligne `AccreditationFiliere` (rien affiché) ; seeds catalogue inactifs si Q2 = a.
- Ne modifie pas le schéma candidatures INS-01 au-delà de l'API de lecture jointe.

## 7. Sécurité, isolation et exigences produit

- Isolation : catalogue et filières dans la base de l'école (D-03).
- Droits : Q6 ; lecture publique = libellé + code éventuel, **sans** métadonnées internes (`modifie_par`).
- Pas de pièce jointe, pas de MinIO.
- EP-15 : pas de nouvelle route publique si l'état est servi **dans** la payload déjà publique des filières ouvertes INS-01 ; sinon documenter.
- EP-18 : texte visible sans appareil du candidat (quelqu'un d'autre lit l'écran / papier d'aide).
- Aucun pays / ministère / libellé officiel en dur (garde-fou test éventuel sur seeds).

## 7 bis. Ce que disent les études

Public d'abord : **supérieur** (étape 3), là où l'accréditation **par filière** est un argument commercial et de conformité.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Besoin A | Inventaire 11 nov. | Appliquée | Admissions / prospects : transparence avant inscription |
| Accréditation filière (supérieur privé) | directions_administration | **Appliquée en intention** | Afficher un état **par filière** ; **écartée** pour les libellés d'État et listes officielles |
| Reconnaissance d'établissement | mêmes notes | Écartée | Q9 : hors INS-03 |
| Module INS | 15-modules | Appliquée | INS-03 = affichage candidat |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève / candidat sans appareil** | Un tiers (famille, guichet) remplit `/candidater` : l'état est **écrit en clair** à côté de la filière. | Parcours formulaire |
| **B. Connexion lente ou coupée** | Champ texte court dans la liste des filières (payload léger). Hors ligne : pas de dépôt INS-01. | Poids liste filières |
| **C. Projecteur ou rien en salle** | Sans objet en cours. Portes ouvertes : écran guichet ou feuille imprimée admin (export hors MVP). | Recette manuelle |

## 8. Tests

1. **Affichage** : ligne `AccreditationFiliere` visible + état actif + dates OK → libellé sur payload publique ; pas de ligne / invisible → clé absente ou vide.
2. **Date périmée** : `valide_au` dans le passé → **aucun** libellé au candidat ; bandeau admin présent.
3. **Blocage** (si Q5) : `bloque_candidature` → dépôt refusé ; sinon accepté.
4. **Droits** : non-admin ne PATCH pas l'état.
5. **Seeds** : aucun motif regex de ministère / sigle d'agence réelle ; si Q2 = a, seeds `actif = false`.
6. **Schéma** : migration n'altère pas `Filiere`.
7. **Régression INS-01** : candidater sans `AccreditationFiliere` reste possible.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Visa chef + confirmation migration **0097**.
3. Attendre INS-01 (au moins filières ouvertes + `/candidater`).
4. Migration (`EtatAccreditation`, `AccreditationFiliere`) + API + UI admin + affichage public.
5. Tests § 8 ; fiche ; PR.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Libellés qui ressemblent à un sceau d'État | Seeds inactifs (Q2a) + consigne admin ; pas de logo |
| Affirmation périmée au public | Masquage auto après `valide_au` (Q3) |
| Toucher `Filiere` (EDT / moteur) | Table `AccreditationFiliere` à part (Q1) |
| Confusion DOC-02 / INS-03 | DOC = vérif. diplôme ; INS = candidat |
| INS-01 pas prêt | Pas de code avant |
| Sur-ingénierie historique | Pas d'historique XL en S |

Retour arrière : supprimer les lignes `AccreditationFiliere` / catalogue = rien affiché.

## 11. Hors périmètre

- Formulaire candidature, pièces, acceptation (**INS-01**).
- Acompte / contrat (**INS-02**).
- Campagnes (**INS-04**).
- Diplômes et page de vérification (**DOC-01 / DOC-02**).
- Reconnaissance globale de l'établissement (ADM).
- Connecteurs vers registres d'État (ETA).
- Site vitrine.
