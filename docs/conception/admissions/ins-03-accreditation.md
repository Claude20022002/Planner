# INS-03 · État d'accréditation des filières, affiché au candidat — conception

| | |
|---|---|
| Module | [INS](../../plan/modules/INS-admissions.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/ins-03-accreditation` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | en attente |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) (suite DOC-02 / INS-03) |
| Source mesurée | `origin/main` `a93d8bd5` ; héritage INS-01 visé (`feat/ins-01-candidatures`, migration 0095 lot a) |

## 1. Objet et critère de « terminé »

**Du module** : état d'accréditation de chaque filière, affiché au candidat. (Pas de critère chiffré dédié dans le fichier module — précisé ci-dessous.)

**Précisé pour INS-03** : à la fin,

1. l'administration peut **renseigner**, pour chaque filière, un **état d'accréditation** dont les **libellés viennent de l'école** (aucun ministère, pays, ni formule officielle en dur dans le code) ;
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
| 1 | Où stocker l'état ? | Colonnes sur **`Filiere`** (une filière = un état courant) + petite table **`EtatAccreditation`** (catalogue **par école**, donc dans la base de l'école) : `code` (interne, slug), `libelle` (texte libre affiché), `ordre`, `actif`. La filière pointe vers `id_etat_accreditation` (nullable = « non renseigné »). Pas de table d'historique XL en S : `accreditation_modifie_le`, `accreditation_modifie_par` sur `Filiere` suffisent ; journal optionnel via `JournalSecurite` si changement. | | oui |
| 2 | Quels **états** livrés par défaut ? | Un **jeu de départ fictif** désactivable, **sans** nom d'autorité : ex. codes `ok`, `en_cours`, `non_renseigne`, `expire`, `autre` avec libellés FR du type « Reconnue pour cette filière », « Demande en cours », « Non renseigné », « Échéance dépassée », « Autre — voir l'école ». L'école **renomme** ou crée ses propres codes. **Interdit** dans le dépôt : noms de ministères, « Bulletin officiel », sigles d'agences réelles. | | oui |
| 3 | Dates de validité ? | Sur `Filiere` : `accreditation_valide_du`, `accreditation_valide_au` (DATE, nullables). Si `valide_au` est passé et qu'un état « expire » existe dans le catalogue, l'admin peut basculer manuellement — **pas** de job nocturne obligatoire en INS-03 (proposition : affichage d'un bandeau admin « date dépassée » seulement). | | non |
| 4 | Où **afficher** au candidat ? | (1) Liste / sélecteur de filières du formulaire **`/candidater`** (INS-01) : nom + libellé d'état (+ pastille sobre). (2) Optionnel : récap avant dépôt. **Pas** sur la vitrine (VIT) en INS-03. **Pas** sur la page de vérification des diplômes (DOC-02). | | oui |
| 5 | L'état peut-il **bloquer** une candidature ? | Par défaut **non** (informatif). Case sur l'état du catalogue : `bloque_candidature` (bool, défaut faux). Si vrai et filière dans cet état → le formulaire refuse le dépôt avec message neutre (« cette filière n'accepte pas de candidature pour le moment »). | | oui |
| 6 | Qui **modifie** ? | `admin` seulement. Le responsable de filière (INS-01 Q14) : **lecture** de l'état sur le suivi, **pas** d'édition (évite des libellés divergents). | | oui |
| 7 | Visibilité par filière ? | Bool `accreditation_visible_candidat` (défaut **true** si un état est renseigné). Si faux ou état null → le candidat ne voit **rien** sur l'accréditation (la filière reste candidatable selon les règles INS-01). | | non |
| 8 | Multilingue ? | Libellé du catalogue : FR d'abord (comme DOC/INS). Variante EN plus tard (UIX) ; AR après UIX-04. Proposition MVP : **un libellé** (langue principale de l'école). | | non |
| 9 | Lien avec reconnaissance **d'établissement** (vs filière) ? | **Hors INS-03**. Une éventuelle fiche « établissement reconnu » serait ADM / config école, pas le sélecteur de filière. Ici : **par filière** seulement. | | non |
| 10 | Migration : numéro ? | **Réservé par le coordinateur** au visa (après 0095). Tables DOC 0096 en parallèle d'une autre branche — ne pas présumer le n° INS. | | non |
| 11 | Exemples ? | Fictifs : filière « Gestion des organisations », état `ok` libellé « Parcours reconnu par l'école Exemple », candidat « Nora Haddad ». Aucun BO, aucun ministère. | | non |
| 12 | Découpage ? | Un lot S : migration + catalogue + colonnes Filiere + API admin + affichage sur `/candidater` + tests. | | non |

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
    P->>P: Filères ouvertes INS-01 + états visibles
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
  actif                    BOOL
  bloque_candidature       BOOL DEFAULT false

Filiere                    (étendu, sans toucher aux colonnes métier existantes hors besoin)
  id_etat_accreditation    NULL → EtatAccreditation
  accreditation_valide_du  DATE NULL
  accreditation_valide_au  DATE NULL
  accreditation_visible_candidat  BOOL DEFAULT true
  accreditation_modifie_le DATETIME NULL
  accreditation_modifie_par INT NULL → Users
```

Seeds : états fictifs § Q2, **désactivables**. Aucune chaîne d'autorité publique.

### 4.4 Affichage public

- Composant sobre à côté du nom : libellé seul (pas de logo d'État).
- Si `bloque_candidature` : filière grisée ou message au dépôt.
- EP-18 : lisible sans JS fantaisiste ; impression du récap possible plus tard.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/admissions/ins-03-accreditation.md` | créé | Plan | — |
| `backend/migrations/0xxx-accreditation-filieres.js` | créé | Catalogue + colonnes | court |
| `backend/models/EtatAccreditation.js`, `Filiere.js` | créé / modifié | Modèles | < 100 L |
| `backend/routes/…` | créé / modifié | CRUD admin états ; lecture publique bornée | < 200 L |
| `frontend/…` | modifié | Admin catalogue / affectation ; `/candidater` | écrans courts |
| `backend/tests/…` | créé | Affichage + absence de littéraux interdits | — |
| `docs/plan/modules/INS-admissions.md` | modifié | Ligne d'état (+ critère si retenu) | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- **Module propriétaire** : INS.
- **Étend** `Filiere` ; **crée** `EtatAccreditation`.
- **Numéro** : réservé au visa.
- **Base peuplée** : filières existantes → `id_etat` null (rien affiché tant que l'admin ne configure pas).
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

1. **Affichage** : état visible → libellé sur payload publique filière ; invisible / null → clé absente ou vide.
2. **Blocage** (si Q5) : `bloque_candidature` → dépôt refusé ; sinon accepté.
3. **Droits** : non-admin ne PATCH pas l'état.
4. **Seeds** : aucun motif regex de ministère / sigle d'agence réelle dans les libellés livrés.
5. **Régression INS-01** : candidater sans états configurés reste possible.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Réservation migration.
3. Attendre INS-01 (au moins filières ouvertes + `/candidater`).
4. Migration + modèles + API + UI admin + affichage public.
5. Tests § 8 ; fiche ; PR.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Libellés qui ressemblent à un sceau d'État | Seeds neutres + consigne admin ; pas de logo |
| Confusion DOC-02 / INS-03 | DOC = vérif. diplôme ; INS = candidat |
| INS-01 pas prêt | Pas de code avant |
| Sur-ingénierie historique | Pas d'historique XL en S |

Retour arrière : colonnes nulles + catalogue vide = comportement actuel (rien affiché).

## 11. Hors périmètre

- Formulaire candidature, pièces, acceptation (**INS-01**).
- Acompte / contrat (**INS-02**).
- Campagnes (**INS-04**).
- Diplômes et page de vérification (**DOC-01 / DOC-02**).
- Reconnaissance globale de l'établissement (ADM).
- Connecteurs vers registres d'État (ETA).
- Site vitrine.
