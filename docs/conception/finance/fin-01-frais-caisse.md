# FIN-01 · Frais, échéanciers, caisse et reçus — conception

| | |
|---|---|
| Module | [FIN](../../plan/modules/FIN-finance-ecole.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/fin-01-frais-caisse` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions ; **code après VEN-02** (Q2) ; migrations réservées à l'ouverture du chantier FIN |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) |
| Source mesurée | `origin/main` `a93d8bd5` |
| Taille | **XL** → **cinq lots** de code (§ 9), un seul plan |

## 1. Objet et critère de « terminé »

**Du module** :

- un paiement ou un reçu n'est **jamais modifié** : on annule par une écriture inverse ;
- les reçus sont numérotés sans trou ;
- la règle est confirmée par un expert-comptable ;
- une fratrie paie en un seul reçu.

**Précisé pour FIN-01** : à la fin,

1. l'école définit une **grille de frais** (par niveau / période / type) avec une colonne **`devise`** dès le départ (aucune devise par défaut dans le code) ;
2. un **échéancier** par élève (ou par famille, selon Q1) est généré et suivi ;
3. la **caisse** enregistre des encaissements (espèces, chèque, virement — pas PAI en ligne) ;
4. chaque encaissement produit un **reçu** bilingue (langues de l'école), **numéroté sans trou**, **immuable** ;
5. une annulation crée une **écriture inverse** (et un avoir / reçu d'annulation numéroté), jamais une édition ;
6. **pas** de comptabilité générale ni de paie dans Planner (17 nov.) ; relances / export = **FIN-02** ; bourses = **FIN-04** ; paiement en ligne = **PAI**.

**Vérification** : tests qui mordent — tenter un `UPDATE` sur un paiement → interdit ; deux reçus successifs → numéros consécutifs sans trou même sous concurrence ; écriture inverse restaure le solde ; aucun `MAD` littéral dans le code métier.

## 2. Ce qui existe

| Élément | Où | Pour FIN-01 |
|---|---|---|
| Module FIN | `FIN-finance-ecole.md` | FIN-01 XL étape 3 ; dépend `VSC-02`, `VEN-02` |
| Code frais / caisse / reçus | — | **Rien** |
| C-5 finance | `conception-c5-modele-donnees-scolaire.md` | Outline : grille, échéance, paiement, reçu ; Q-9 immuabilité |
| VEN-02 | module VEN ; `suivi.md` | **À faire** : 5 entretiens directeurs avant de concevoir FIN (décision 13 nov.) ; étape 3 = écoles du **supérieur** |
| VSC-02 | étape 6 | Familles / fratrie — **pas** sur `main` ; `Etudiant` = 1:1 `Users` aujourd'hui |
| Devise | modèle conception ; STA-01 | Pas de devise en dur ; PLA-13 plus tard |
| Décision 17 nov. | `decisions.md` | Pas de compta générale / paie |
| EP-5 | README plan | Saisie unique ; formats acceptés comptable / État |
| INS-02 | module INS | Acompte / contrat **dépend** FIN-01 |
| Études | `finance_inscriptions_personnel.md` | Cash/guichet dominant ; reçus ; imputation élève |

**Ce qui gêne** : double dépendance **VEN-02** (entretiens) et **VSC-02** (familles) alors que FIN-01 est étape 3 ; critère « expert-comptable » hors code ; fratrie sans modèle famille.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Dépendance **VSC-02** (fratrie / famille) ? | **Assouplir pour l'étape 3** : lots 1–4 encaissent **par élève** (`id_user` étudiant). Lot 5 « un reçu fratrie » **après** VSC-02 (ou stub explicite). Mettre « Dépend de » à `VEN-02` (+ modèle étudiant actuel) au visa. | selon la proposition | oui |
| 2 | Dépendance **VEN-02** (entretiens) ? | La décision du 13 nov. bloque FIN avant les entretiens. **Proposition** : le **plan** peut être visé maintenant ; le **code** attend VEN-02 **ou** une exception écrite du chef (comme d'autres exceptions hors chantier). Les questions de devise / canaux guichet restent ouvertes jusqu'aux entretiens. | selon la proposition : plan visé maintenant ; **code après VEN-02** ou une exception écrite du chef | oui |
| 3 | **Devise** : où se règle-t-elle avant PLA-13 ? | Colonne `devise` (ISO 4217, ex. `MAD`, `XOF`) **obligatoire** sur grille, échéance, paiement, reçu. Valeur prise dans la **configuration de l'école** (champ nouveau minimal `ConfigurationEtablissement.devise` **ou** saisie à chaque grille). **Pas de défaut dans le code**. Proposition : champ config école, saisi à la première grille. | selon la proposition | oui |
| 4 | Types de frais (socle supérieur) ? | `inscription`, `scolarite`, `autre` (libellé libre). Pas de cantine/transport (SER). Pas de barème pays. | selon la proposition | oui |
| 5 | **Échéancier** : génération ? | À partir de la grille + période : N échéances (proposition : mensuelles sur la période, nombre = saisi par l'admin, **pas** un chiffre magique). Montants égaux ou dernière échéance d'ajustement. Une échéance reste **modifiable tant qu'aucun paiement ne lui est imputé**. | selon la proposition (échéance modifiable tant qu'aucun paiement ne lui est imputé) | oui |
| 6 | Modes d'encaissement guichet ? | `especes`, `cheque`, `virement` (référence libre). **Pas** de carte / mobile money dans FIN-01 (PAI / N6 après VEN-02). | selon la proposition | oui |
| 7 | Immutabilité : API ? | Aucun `UPDATE`/`DELETE` sur `Paiement` / `Recu` / `PaiementImputation`. **Annulation** = un **nouveau** `Paiement` d'écriture inverse (montant opposé), lié par `id_paiement_origine` au paiement annulé ; pas de table `PaiementAnnulation` séparée. Un **reçu d'avoir** est émis, numéroté dans la **même série** que les reçus (compteur unique, sans trou) — libellé « avoir » dans le snapshot. | selon la proposition | oui |
| 7 bis | Immutabilité **en base** (au-delà de l'API) ? | Une personne avec accès SQL peut encore `UPDATE`/`DELETE`. **Proposition** : déclencheurs MySQL `BEFORE UPDATE` / `BEFORE DELETE` sur `Paiement`, `PaiementImputation` et `Recu` qui **refusent** toute modification (SIGNAL SQLSTATE). L'API reste le chemin normal ; les triggers sont la garde-fou. | selon la proposition | oui |
| 8 | Numérotation des reçus ? | Séquence **par école et par année scolaire**, format `RECU-{année de début}-{NNNNNN}` sans trou (ex. année 2099–2100 → `RECU-2099-000001`). Attribution **atomique** (table compteur `FOR UPDATE` / transaction). Langues du reçu = langues actives de l'école (FR+EN d'abord ; AR avec UIX-04 si RTL PDF). | selon la proposition : série par école et par année scolaire, `RECU-{année de début}-{NNNNNN}` | oui |
| 9 | Un reçu = un paiement ? | **Oui** pour le guichet simple. Un paiement peut couvrir **plusieurs échéances** du même élève (imputation). Fratrie (lot 5) : un paiement, un reçu, plusieurs élèves. | selon la proposition | oui |
| 10 | Confirmation **expert-comptable** ? | Critère module : hors dépôt. Proposition : le chef fait relire le plan (§ 4–6) à un expert ; la fiche de session note la date / le visa. Le code ne « confirme » pas tout seul. | selon la proposition : le chef fait relire les **§ 4 à 6 et la Q17** par un expert-comptable **avant l'ouverture du chantier** FIN ; **date et avis à noter dans ce plan** (ci-dessous, § 3 bis) | oui |
| 11 | Affichage solde élève / blocage documents ? | Études : **ne pas** bloquer les docs pour impayés dans FIN-01. Solde visible admin ; option « bloquant » **hors** FIN-01 (décision produit plus tard). | selon la proposition | non |
| 12 | Acompte INS-02 ? | FIN-01 expose « encaisser un acompte » sur une échéance de type inscription / acompte. INS-02 appellera cette API. Pas de double moteur. | selon la proposition | non |
| 13 | Droits ? | `admin` : tout. Rôle caisse dédié ? Proposition : **admin seulement** en FIN-01 ; responsable de filière : **lecture** des soldes de sa filière. | selon la proposition | oui |
| 14 | Montants : précision ? | Deux décimales fixes ne conviennent pas à tous les pays (XOF/XAF : 0 ; TND/KWD : 3). **Proposition** : stocker en `DECIMAL(19,3)` (assez pour 0 à 3 décimales ISO) ; **afficher et arrondir** selon les décimales ISO 4217 de la devise (`Intl.NumberFormat` / table ISO côté serveur). Aucun pays ni nombre de décimales en dur. | selon la proposition | oui |
| 15 | Exemples ? | Fictifs uniquement : « École Exemple », élève « Sara Mansouri », montant dans la devise de démo **sans** la figer en code. | selon la proposition | non |
| 16 | Découpage XL ? | **Cinq lots** § 9. | selon la proposition | oui |
| 17 | **Mentions légales** du reçu ? | Selon le pays : identifiants fiscaux, mentions obligatoires. **Proposition** : champ texte **configurable par l'école** sur le modèle / config de reçu (pas d'identifiant ni de pays en dur) ; à faire confirmer par l'expert-comptable (Q10). | selon la proposition | oui |
| 18 | Caisse **sans réseau** (EP-18 B) ? | Refuser tout encaissement hors ligne bloque les guichets mal connectés. **Proposition** : option d'un **carnet de reçus papier de secours**, série distincte (ex. `PAPIER-{AAAA}-{NNNN}`), saisi **après coup** dans Planner (comme M-1 pour l'appel) ; le compteur serveur reste sans trou pour la série en ligne. Le chef tranche. | selon la proposition | oui |

### 3 bis. Relecture expert-comptable (Q10)

| | |
|---|---|
| Demandée | avant l'ouverture du chantier FIN (visa chef, 2026-11-30) |
| Périmètre | § 4 à 6 de ce plan, et la Q17 (mentions légales du reçu) |
| Date de l'avis | *(à noter)* |
| Avis / résumé | *(à noter)* |

## 4. Solution

### 4.1 Principe

Planner tient le **registre de caisse de l'école** : ce qui est dû, ce qui est payé, les reçus. Il n'est pas un logiciel de comptabilité. Tout est **append-only** sur l'argent mouvementé.

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant A as Administration / caisse
    participant F as Planner (FIN)
    participant E as Élève (compte)

    A->>F: Définir grille (devise, montants)
    A->>F: Générer échéancier pour l'élève
    A->>F: Encaisser (mode, montant, imputations)
    F->>F: Transaction : paiement + n° reçu + lignes
    F-->>A: Reçu bilingue imprimable
    Note over F: Annulation = nouveau Paiement inverse + reçu avoir (même série)
```

### 4.3 Modèle de données (proposition)

```text
GrilleFrais
  id_grille, libelle, code_type, id_periode?, niveau?
  montant, devise CHAR(3) NOT NULL
  actif

Echeance
  id_echeance, id_user_etudiant  (lot 5 : id_famille nullable)
  id_grille?, libelle, montant_du, devise
  date_echeance
  -- pas de solde_restant stocké : solde = montant_du − Σ imputations
  --   des paiements non annulés (+ effet des écritures inverses)

Paiement
  id_paiement, id_user_etudiant  (ou id_famille lot 5)
  montant DECIMAL(19,3), devise CHAR(3), mode, reference
  encaisse_le, encaisse_par
  id_paiement_origine  null  → si écriture inverse, pointe le paiement annulé
  -- jamais UPDATE / DELETE (API + triggers MySQL, Q7 bis)

PaiementImputation
  id_paiement, id_echeance, montant DECIMAL(19,3)

Recu
  id_recu, numero  UNIQUE (serie + numéro)
  id_paiement
  type  encaissement | avoir
  contenu_fige JSON (snapshot bilingue + mentions config. école, Q17)
  emis_le

CompteurRecu
  annee_serie, dernier_numero   -- une série pour encaissements et avoirs
```

**Solde d'une échéance** : toujours **calculé** (`montant_du` moins la somme des imputations des paiements encore actifs), jamais stocké ni mis à jour — cohérent avec l'immuabilité.


### 4.4 Lots et critère fratrie

- Lots 1–4 : `id_user_etudiant` obligatoire.
- Lot 5 : `id_famille` (VSC-02) ; un paiement multi-élèves ; un seul `Recu`.

## 5. Fichiers créés ou modifiés

| Zone | Rôle | Lots |
|---|---|---|
| `docs/conception/finance/fin-01-frais-caisse.md` | Plan | — |
| migrations + models FIN | Schéma | 1 |
| `services/finance/…` | Métier immuable / compteur | 1–3 |
| routes + UI admin caisse | Encaissement, grilles | 2–4 |
| reçus PDF/HTML | Impression bilingue | 3 |
| lot famille | Fratrie | 5 |
| tests | Immutabilité, séquence, devise | 1–5 |
| module FIN + fiche | État | — |

## 6. Données et migration

- Module propriétaire : **FIN** (tables conçues avec VSC-01 / C-5, possédées FIN).
- Numéros : réservés par le coordinateur (possiblement **une migration par lot** ou une seule additive).
- Pas de données réelles ; seed de démo fictif optionnel hors `main` public.
- `ConfigurationEtablissement.devise` si Q3 le retient (migration ADM/PLA minimale — demander sortie de périmètre si besoin).

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; compteurs de reçus **par base**.
- Droits Q13 ; journal `encaisse`, `annule`, `emet_recu`.
- Pas de montant / devise en dur (EP-5 / M17).
- Reçus : snapshot figé (comme DOC) pour réimpression identique.
- EP-18 : caisse = guichet (ordinateur) ; reçu **imprimable** ; élève sans appareil reçoit le papier.
- EP-19 : page caisse légère ; PDF reçu : poids si téléchargement.
- Aucune compta générale (17 nov.).

## 7 bis. Ce que disent les études

Public d'abord : **supérieur**. Famille/fratrie = scolaire + VSC-02.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| Besoin frais | Inventaire / notes finance | Appliquée | Guichet, reçus, échéances |
| Compta dans le produit | 14-reprendre § 6 | Écartée | Export seulement (FIN-02/05) |
| Mobile money | N6 / VEN-02 | Reportée | PAI après entretiens |
| Contrats / acompte | notes MA | INS-02 + FIN-01 | |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| **A. Sans appareil (élève)** | Le **guichet** encaisse ; le reçu est **imprimé** et remis. L'élève n'a pas besoin d'écran. | Parcours impression |
| **B. Réseau lent / coupé** | Compteur serveur = série en ligne sans trou. Hors ligne : selon **Q18**, carnet papier de secours (série distincte) saisi après coup ; sinon message « caisse indisponible ». | Test compteur concurrent ; saisie après coup si Q18 retenue |
| **C. Salle / projecteur** | Sans objet. Bureau scolarité. | — |

## 8. Tests

1. **Qui mord** : `UPDATE`/`DELETE` paiement via API → refus ; trigger MySQL refuse aussi ; annulation → nouveau paiement inverse + reçu d'avoir (même série, n+1) ; solde échéance recalculé.
2. Concurrence : 20 encaissements parallèles → 20 numéros distincts sans trou.
3. Devise : création sans `devise` → refus ; affichage XOF à 0 décimale / TND à 3 via ISO — aucun littéral `MAD` dans `services/finance`.
4. Imputation : paiement partiel sur deux échéances ; solde jamais stocké.
5. Droits : non-admin ne caisse pas.
6. Lot 5 (plus tard) : un reçu, deux élèves.

## 9. Étapes de livraison (cinq lots)

1. Conception (ce document) → relecture coordinateur → **visa du chef** (+ VEN-02 / exception).
2. Réservation migration(s).
3. **Lot 1 — Modèle + devise** : tables, compteur, config devise, tests schéma.
4. **Lot 2 — Caisse guichet** : paiement + imputation + écriture inverse (élève).
5. **Lot 3 — Reçus numérotés bilingues** : émission, impression, immuabilité numéro.
6. **Lot 4 — Échéanciers + écrans admin** : grilles, génération, UI caisse.
7. **Lot 5 — Famille / fratrie** : après VSC-02 (ou stub visé).
8. FIN-02 ensuite.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Coder avant VEN-02 | Q2 : exception chef ou attendre |
| Trous de numéros | Compteur transactionnel ; pas de « réservation » abandonnée sans avoir |
| Double saisie Excel | EP-5 : un seul registre Planner |
| Fratrie trop tôt | Lot 5 séparé |
| Confusion avec VEN (argent Planner) | FIN = argent **de l'école** seulement |

Retour arrière : feature flag « caisse inactive » ; aucun encaissement si désactivé.

## 11. Hors périmètre

- Relances, impayés, export comptable (**FIN-02**).
- Bourses, remises, double validation (**FIN-04**).
- Échange Odoo / logiciels MA (**FIN-05**).
- Paiement en ligne / rapprochement (**PAI**).
- Cantine, transport (**SER**).
- Paie vacataires (**RHP**).
- Abonnements Planner (**VEN**).
- Comptabilité générale (17 nov.).
