# DOC-02 · Diplômes vérifiables (page publique, archivage, révocation) — conception

| | |
|---|---|
| Module | [DOC](../../plan/modules/DOC-documents-verifiables.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/doc-02-diplomes` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions ; migration 0096 ; code après DOC-01 et l'ouverture du chantier DOC |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) (suite DOC-02 / INS-03) |
| Source mesurée | `origin/main` `a93d8bd5` ; héritage des choix visés de DOC-01 (`feat/doc-01-certificats`, migration 0094) |

## 1. Objet et critère de « terminé »

**Du module** :

- la page de vérification ne révèle aucune donnée au-delà de ce que le document imprimé montre déjà ;
- un document révoqué apparaît comme révoqué.

**Précisé pour DOC-02** : à la fin,

1. l'administration peut **délivrer un diplôme** (type `diplome`) avec le même cadre DOC-01 : contenu figé, code opaque, empreinte **HMAC** (clé secrète du serveur), QR + code en clair ;
2. la **page publique** de vérification (déjà ouverte en DOC-01) est **enrichie** pour les diplômes : elle n'affiche que les champs que **l'école autorise** (liste blanche), et jamais plus que le snapshot imprimé ;
3. un diplôme (ou tout document DOC) peut être **révoqué** : la vérification répond `revoque` (et l'affiche clairement) ;
4. chaque document délivré (au moins les diplômes) a un **archivage** durable : contenu canonique en base + **HTML figé** rendu par le serveur (aligné DOC-01 Q10), indépendant du compte utilisateur vivant ;
5. le **nom figé** après anonymisation (DOC-01 Q14) reste la règle : révocation et archive ne rouvrent pas une jointure live sur `Users`.

**Vérification (tests)** : (a) diplôme intact → `valide` + champs = liste ∩ papier ; (b) champ retiré de la liste → absent du public ; clé en liste mais absente du papier → non émise ; (c) `revoque` + journal ; (d) contenu modifié → `altéré` sans champs ; (e) archive HTML lisible admin après anonymisation ; MinIO down → « archiver à nouveau ».

## 2. Ce qui existe

Lu sur `main` (`a93d8bd5`) et sur le plan **visé** DOC-01 :

| Élément | Où | Pour DOC-02 |
|---|---|---|
| Module DOC | `docs/plan/modules/DOC-documents-verifiables.md` | DOC-02 M étape 3 ; dépend de `DOC-01` (VSC-04 levée, Q1) |
| DOC-01 (plan validé) | `feat/doc-01-certificats` · `docs/conception/documents/doc-01-certificats.md` | Cadre : `ModeleDocument`, `DocumentDelivre`, HMAC, `/verifier-document`, snapshot, `remplace` ; **pas encore de code sur main** |
| Types DOC-01 | plan DOC-01 Q2 | `certificat_scolarite`, `attestation`, `releve` — **pas** `diplome` |
| Révocation affichée | plan DOC-01 Q7 / hors périmètre | Explicitement reportée à DOC-02 |
| Page publique | plan DOC-01 Q8 | Route minimale dès DOC-01 ; DOC-02 = champs autorisés + diplôme + `revoque` |
| VSC-04 | module VSC, étape **6** | Notes/bulletins scolaires — **pas** livré en étape 3 |
| VSC-08 | module VSC, étape 3 | Évaluations, crédits, jurys du supérieur ; « relevés vérifiables avec DOC-01 » |
| MinIO / BIB | BIB-05/06, `stockage.js` | Préfixe `ecoles/<école>/…` ; pattern d'objets privés — à **réutiliser pour l'archive**, sans confondre avec le catalogue Bibliothèque |
| Anonymisation | `Users.anonymise_le` | Snapshot DOC-01 déjà figé |
| Inventaire | besoin E (faux diplômes / non reconnus) | Motivation ; **aucun** libellé d'État, ministère ou pays en dur |
| STA-04 | module STA étape 7 | Annuaire d'anciens **après** DOC-02 — hors périmètre |

**Ce qui gêne** : dépendance module → `VSC-04` (étape 6) alors que DOC-02 est étape 3 supérieur ; DOC-01 pas encore fusionné (le code DOC-02 attend DOC-01 + chantier) ; risque de coller un libellé d'accréditation officiel dans le diplôme (réservé à INS-03 pour l'affichage filière, et jamais en dur).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Dépendance à **VSC-04** (notes scolaires, étape 6) ? | **Lever** pour l'étape 3. Un diplôme du supérieur ne lit pas le carnet scolaire. Contenu : (a) saisie admin à la délivrance (filière, intitulé, date, mention éventuelle — textes libres / modèles) ; (b) plus tard, **VSC-08** (jury) pourra **pousser** les champs vers DOC, comme le relevé. Mettre à jour la ligne module : dépend de `DOC-01` (et optionnellement VSC-08 pour l'alimentation, pas bloquant). **VSC-04** servira les bulletins/diplômes du **scolaire** plus tard, même cadre. | selon la proposition | oui |
| 2 | Type `diplome` : un seul, ou sous-types ? | Un `code_type = diplome` ; l'intitulé précis vient du **modèle** (titre libre, ex. fictif « Diplôme de fin de cycle — Filière Exemple »). Pas de enum pays (`licence`, `bachelor`…) en dur. | selon la proposition | oui |
| 3 | Qui **délivre** un diplôme ? | `admin` seulement (comme DOC-01 Q4). Pas de demande étudiante pour le diplôme en DOC-02 (`demandable: false` sur les modèles diplôme). | selon la proposition | oui |
| 4 | Qui **révoque** ? Motif ? Réversible ? | `admin` seulement. Motif **obligatoire** en base (audit). Sur la page publique : statut `revoque` + date de révocation ; le motif détaillé **n'apparaît pas** par défaut (évite de diffuser une cause sensible). **Irréversible** : pour corriger, délivrer un nouveau document (`remplace`) ; l'ancien reste `revoque`. | selon la proposition | oui |
| 5 | La révocation s'applique-t-elle aussi aux certificats DOC-01 ? | **Oui** : même table `DocumentDelivre`, nouveau statut `revoque`. DOC-02 livre l'action + l'affichage ; les types DOC-01 en bénéficient. | selon la proposition | oui |
| 6 | Page publique : comment l'école **autorise** les champs ? | Colonne **`champs_publics`** (JSON, liste ordonnée de clés) sur **`ModeleDocument`** — tables DOC, pas `ConfigurationEtablissement` (schéma ADM partagé). Clés typiques : `ecole.nom`, `personne.nom`, `personne.prenom`, `type`, `titre`, `filiere`, `delivre_le`, `mention`, `code`…. Défaut à la création du modèle = les clés **imprimées** par ce modèle. **Règle serveur** : champs émis = `champs_publics` **∩** clés présentes sur le papier du modèle (dérivées du rendu / du snapshot imprimé) — la page ne peut **jamais** montrer plus que le papier, même si la liste est mal remplie. Admin voit toujours le snapshot complet. | selon la proposition | oui |
| 7 | Enrichissement vs page DOC-01 minimale ? | Même URL `/verifier-document`. **Ordre d'évaluation** : (1) code inconnu → `invalide` ; (2) sceau HMAC faux → `altéré` (**aucun champ émis**) ; (3) statut `revoque` → `revoque` ; (4) statut `remplace` → `remplace` (comme DOC-01) ; (5) date dépassée → `expire` ; (6) sinon `valide`. Pour `valide` / `revoque` / `remplace` / `expire` : payload = intersection Q6. Mise en page lisible (titre, statut) ; **pas** de photo, notes détaillées, ni numéro national. Les modèles `diplome` ont **`validite_jours` vide** (null) : pas d'`expire` métier pour un diplôme sauf décision ultérieure. | selon la proposition | oui |
| 8 | **Archivage** : quoi, où, combien de temps ? | À la délivrance : contenu canonique en base + rendu **HTML figé** généré par le serveur depuis ce contenu (aligné DOC-01 Q10 : **pas** de nouvelle dépendance PDF serveur). Stocker l'HTML dans MinIO, préfixe `ecoles/<école>/documents-delivres/<id_document>/` (seau privé, hors catalogue BIB). Un **PDF** en archive seulement si le code DOC-01 a **déjà** apporté une bibliothèque PDF serveur. Conservation **illimitée** tant que l'école ne purge pas. Si MinIO ne répond pas : document créé (contenu + HMAC), `cle_archive` **vide** ; l'admin a une action **« archiver à nouveau »** (même rendu, idempotent). **Pas** de file ni de tâche de fond (la compensation BIB-06 n'est pas une file : elle efface l'objet si le SQL échoue). | selon la proposition | oui |
| 9 | Archivage réutilise-t-il l'API BIB-06 ? | **Non** pour le catalogue / droits Bibliothèque. **Oui** pour le **client de stockage** (signer, préfixe école, seau privé) si le code BIB l'expose proprement ; sinon petit module `documents/stockageArchive.js` qui parle à MinIO avec les mêmes garde-fous d'isolation. Les diplômes ne sont pas des ressources pédagogiques téléchargeables par les étudiants via BIB. | selon la proposition | non |
| 10 | Lien diplôme ↔ filière / accréditation (INS-03) ? | Le snapshot peut porter un `id_filiere` **interne** et un libellé de filière **texte libre du modèle**. **Aucun** libellé d'accréditation d'État en dur. L'affichage « accréditée / en cours / … » au **candidat** = **INS-03**, pas la page de vérif. du diplôme. | selon la proposition | oui |
| 11 | Mentions / grades sur le diplôme ? | Champ optionnel `mention` (texte libre ou liste **configurable par l'école**, pas une grille nationale). Absent de la page publique si non listé (Q6). | selon la proposition | non |
| 12 | Numéro de diplôme séquentiel ? | **Non** comme identifiant public (devinable). Le **code de vérification** opaque reste l'identifiant public. Un numéro interne admin optionnel (non imprimé / non public) si l'école le veut — hors MVP si non demandé. | selon la proposition | non |
| 13 | Mineurs / scolaire ? | Comme DOC-01 : public d'abord **supérieur**. Activer le parcours diplôme pour des élèves mineurs **revient au chef** (page publique + nom). | selon la proposition | non |
| 14 | Signature électronique / cachet X.509 ? | **Non** (DOC-01 Q16 inchangée). HMAC + registre + archive. | selon la proposition | non |
| 15 | Migration : numéro ? | **0096** (proposée, réservée au visa du chef — migration + page publique). Étend `DocumentDelivre.statut`, type `diplome`, colonnes d'archive, `ModeleDocument.champs_publics`. | **0096** (réservée par le coordinateur) | non |
| 16 | Exemples ? | Uniquement fictifs : « École Exemple », « Karim El Amrani », filière « Gestion des organisations », diplôme code `XY98-WK21-LM04`. Aucun ministère. | selon la proposition | non |
| 17 | Ordre de code vs DOC-01 ? | DOC-02 **ne se code pas** avant DOC-01 fusionné (ou au moins son schéma livré). Conception maintenant ; chantier plus tard. | selon la proposition | non |
| 18 | Le **statut** (révocation) peut-il entrer dans le HMAC ? | **Non** : le statut change après la délivrance ; l'inclure casserait le sceau à chaque révocation. Limite : quelqu'un qui écrit en base peut « dé-révoquer ». **Proposition : accepter** cette limite (écrire en base = déjà administrateur de l'installation) ; chaque révocation est inscrite dans **`JournalSecurite`** (modèle présent sur `main`) — événement du type `document_revoque`, avec `id_document`, acteur, horodatage — pour la retrouver même si la ligne est altérée ensuite. | selon la proposition | oui |

## 4. Solution

### 4.1 Principe

DOC-02 **étend** le registre DOC-01 : un diplôme est un document délivré comme les autres, plus visible publiquement dans les limites fixées par l'école, **archivé**, et **révocable** sans ambiguïté pour un tiers qui présente le papier.

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant A as Administration
    participant D as Planner (DOC)
    participant S as MinIO (archive)
    participant V as Vérificateur (tiers)

    A->>D: Délivrer diplôme (modèle + id_user + champs)
    D->>D: Figer snapshot, code, HMAC
    D->>S: Archiver HTML figé (si MinIO OK)
    D-->>A: Impression + QR + code
    Note over A,D: Plus tard : A peut révoquer
    A->>D: Révoquer (motif audit)
    D->>D: statut = revoque + JournalSecurite
    V->>D: GET /verifier-document?code=…
    D->>D: Ordre Q7 (invalide→altéré→revoque→…)
    D-->>V: revoque + champs (liste ∩ papier), sans motif
```

### 4.3 Modèle de données (extension)

```text
DocumentDelivre  (étendu)
  … champs DOC-01 …
  statut              delivre | remplace | revoque
  revoque_le          date null
  revoque_par         id_user null
  motif_revocation    texte null   (admin / audit seulement)
  cle_archive         varchar null (clé objet MinIO ; vide si archive absente)
  empreinte_archive   varchar null (hash du HTML archivé, optionnel)

ModeleDocument
  code_type           … | diplome
  champs_publics      JSON  liste ordonnée de clés (Q6)
  validite_jours      null pour les modèles diplome (Q7)
```

Tables DOC uniquement : **pas** de colonne nouvelle sur `ConfigurationEtablissement`.

MySQL : pas d'index unique partiel. `UNIQUE (code_verification)` inchangé.

### 4.4 Page publique — minimisation

**Ordre** (Q7) avant tout payload. Exemple `valide` (fictif) si `champs_publics` ∩ papier = nom, titre, `delivre_le`, code :

```json
{
  "statut": "valide",
  "champs": {
    "ecole.nom": "École Exemple",
    "personne.nom": "El Amrani",
    "personne.prenom": "Karim",
    "titre": "Diplôme de fin de cycle — Filière Exemple",
    "delivre_le": "2099-06-20",
    "code": "XY98-WK21-LM04"
  }
}
```

`altéré` : `{ "statut": "altéré" }` sans `champs`. `revoque` : statut + `revoque_le` + champs autorisés, **sans** `motif_revocation`.

### 4.5 Réutilisation

- Tout le service DOC-01 (délivrance, HMAC, codes, rate-limit, EP-15).
- Logo / couleurs : `ConfigurationEtablissement`.
- Stockage objet : pattern BIB (préfixe école, seau privé), namespace DOC.
- Pas de registre central multi-écoles.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/documents/doc-02-diplomes.md` | créé | Plan | — |
| `backend/migrations/0096-documents-diplomes-revocation.js` | créé | statut, type, archive, `champs_publics` (n° au visa) | court |
| `backend/models/…` | modifié | DocumentDelivre, modèles | < 100 L delta |
| `backend/services/documents/…` | modifié / créé | révocation, archive, champs publics | < 300 L |
| `backend/routes/…` | modifié | admin révoquer ; vérif. enrichie | < 200 L |
| `frontend/…` | modifié / créé | délivrance diplôme ; config champs ; page vérif. | écrans courts |
| `backend/tests/…` | créé | révocation + liste blanche + archive | — |
| `docs/plan/modules/DOC-documents-verifiables.md` | modifié | état + dépendance si Q1 | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- **Module propriétaire** : DOC.
- **Lit** : `Users`, `Etudiant`, `ConfigurationEtablissement` ; n'écrit pas dans VSC.
- **Étend** le schéma DOC-01 (migration DOC-02 dédiée).
- **Numéro** : **0096** (réservée par le coordinateur au visa).
- **Base peuplée** : documents DOC-01 déjà délivrés restent `delivre` ; révocation disponible dès le déploiement DOC-02 ; `champs_publics` peuplé par défaut = clés imprimées du modèle.
- **Étendre puis contracter** : ajouter `revoque` au statut ; colonne `champs_publics` sur `ModeleDocument` ; pas de suppression de colonnes DOC-01.

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; objets MinIO préfixés par école.
- Droits : délivrance et révocation = `admin` ; vérif. publique rate-limitée (anti-énumération).
- Données personnelles : minimisation page publique (Q6) ; motif de révocation hors page ; snapshot figé (anonymisation).
- Mineurs : Q13.
- EP-15 : route publique déjà listée en DOC-01 ; tests à étendre pour `revoque` et payload borné.
- EP-18 : code en clair ; vérif. par saisie sans téléphone.
- EP-19 / N3 : page vérif. légère ; téléchargement archive admin (HTML) = poids annoncé + reprise si gros fichier.
- Aucun pays, ministère, ni libellé d'accréditation officiel en dur.
- Secret HMAC : hors base, comme DOC-01 / MOB-08 ; statut hors sceau (Q18) + `JournalSecurite` à chaque révocation.

## 7 bis. Ce que disent les études

Public d'abord : **supérieur** (étape 3). Cadre neutre pour le scolaire ensuite (après arbitrage mineurs).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Besoin E | Inventaire 11 nov. | Appliquée | Faux diplômes / non reconnus → vérif. + révocation visibles |
| Module DOC | 15-modules | Appliquée | Diplômes + page + archive + révocation = DOC-02 |
| Parité certificats | parite-openeducat | Appliquée | Différenciant = vérif. publique bornée |
| Accréditation filière (notes terrain) | directions_administration | **Écartée ici** | Affichage candidat = INS-03 ; pas de libellé d'État sur la page diplôme |
| Signature Enterprise | comparatif Odoo | Écartée | HMAC + registre (DOC-01 Q16) |
| R10 / N3 | 14-reprendre | Appliquée | Poids archive / page vérif. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | Diplôme **imprimé** avec code lisible ; un tiers vérifie sur un autre poste. Révocation visible dès que le registre est interrogé. | Impression + saisie code → `revoque` ou `valide` |
| **B. Connexion lente ou coupée** | Page vérif. = JSON léger. Archive HTML : à la délivrance si MinIO OK ; sinon `cle_archive` vide et action admin « archiver à nouveau » (pas de file). Hors ligne total : pas de vérif. réseau — le papier reste ; la vérif. attend le réseau. | Mesure poids ; test « archiver à nouveau » |
| **C. Projecteur ou rien en salle** | Sans objet en cours. Guichet : impression ; révocation au bureau admin. | Recette manuelle |

## 8. Tests

1. **Liste blanche** : modèle sans `mention` dans `champs_publics` → absente du JSON public ; présente en admin.
2. **Intersection** : clé présente dans `champs_publics` mais **absente du papier** du modèle → **non émise**.
3. **Ordre Q7** : code inconnu → `invalide` ; snapshot altéré → `altéré` sans champs ; puis `revoque` / `remplace` / `expire` / `valide`.
4. **Révocation** : après `revoque`, vérif. → `revoque` + date ; motif absent du public ; entrée `JournalSecurite` ; HMAC du contenu inchangé.
5. **Archive** : HTML sous le préfixe école ; MinIO down → `cle_archive` null + « archiver à nouveau » réussit ensuite ; après anonymisation compte, admin relit archive / snapshot.
6. **Droits** : non-admin ne révoque pas ; étudiant ne délivre pas de diplôme.
7. **EP-15** : route publique toujours dans la liste CI.
8. **Régression DOC-01** : certificats existants toujours `valide` ; peuvent être révoqués (Q5).

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Visa chef + confirmation migration **0096**.
3. Attendre DOC-01 codé / schéma disponible.
4. Migration + statut `revoque` + type `diplome` + `champs_publics` + archive HTML.
5. API révocation + vérif. enrichie + délivrance diplôme.
6. UI admin + page publique.
7. Tests § 8 ; fiche ; PR.
8. INS-03 ensuite (conception peut démarrer après relecture de **ce** plan).

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Bloquer sur VSC-04 | Q1 : lever ; VSC-08 optionnel plus tard |
| Fuite via page publique | `champs_publics` ∩ papier + tests |
| Motif de révocation sensible | Hors page publique |
| Archive absente / MinIO down | Délivrance OK ; `cle_archive` vide ; « archiver à nouveau » |
| Dé-révocation en base | Acceptée (Q18) ; trace `JournalSecurite` |
| Confusion avec BIB | Préfixe et droits DOC séparés |
| DOC-01 pas fusionné | Pas de code DOC-02 avant |

Retour arrière : modèles `diplome` inactifs ; révocation feature-flaggée si besoin.

## 11. Hors périmètre

- Code DOC-01 (autre branche / chantier).
- Notes scolaires (**VSC-04**) et alimentation automatique jury (**VSC-08**) au-delà du branchement futur.
- Affichage d'accréditation filière au candidat (**INS-03**).
- Annuaire des diplômés (**STA-04**).
- PDF RTL (**UIX-04**).
- Signature X.509 / blockchain.
- Registre national ou multi-écoles central.
- Site vitrine.
- Antivirus sur archive (aligné BIB-06 / DOC-01 : pas d'antivirus produit).
