# DOC-02 · Diplômes vérifiables (page publique, archivage, révocation) — conception

| | |
|---|---|
| Module | [DOC](../../plan/modules/DOC-documents-verifiables.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/doc-02-diplomes` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | en attente |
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
4. chaque document délivré (au moins les diplômes) a un **archivage** durable du contenu canonique (et optionnellement du rendu PDF), indépendant du compte utilisateur vivant ;
5. le **nom figé** après anonymisation (DOC-01 Q14) reste la règle : révocation et archive ne rouvrent pas une jointure live sur `Users`.

**Vérification (tests)** : (a) diplôme intact → `valide` + champs autorisés seulement ; (b) champ retiré de la liste blanche → absent de la page, présent sur le papier/archive admin ; (c) document révoqué → `revoque` ; (d) contenu modifié en base → `altéré` (HMAC) ; (e) archive lisible côté admin après anonymisation du compte.

## 2. Ce qui existe

Lu sur `main` (`a93d8bd5`) et sur le plan **visé** DOC-01 :

| Élément | Où | Pour DOC-02 |
|---|---|---|
| Module DOC | `docs/plan/modules/DOC-documents-verifiables.md` | DOC-02 M étape 3 ; dépendances écrites `DOC-01, VSC-04` (à trancher, Q1) |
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
| 1 | Dépendance à **VSC-04** (notes scolaires, étape 6) ? | **Lever** pour l'étape 3. Un diplôme du supérieur ne lit pas le carnet scolaire. Contenu : (a) saisie admin à la délivrance (filière, intitulé, date, mention éventuelle — textes libres / modèles) ; (b) plus tard, **VSC-08** (jury) pourra **pousser** les champs vers DOC, comme le relevé. Mettre à jour la ligne module : dépend de `DOC-01` (et optionnellement VSC-08 pour l'alimentation, pas bloquant). **VSC-04** servira les bulletins/diplômes du **scolaire** plus tard, même cadre. | | oui |
| 2 | Type `diplome` : un seul, ou sous-types ? | Un `code_type = diplome` ; l'intitulé précis vient du **modèle** (titre libre, ex. fictif « Diplôme de fin de cycle — Filière Exemple »). Pas de enum pays (`licence`, `bachelor`…) en dur. | | oui |
| 3 | Qui **délivre** un diplôme ? | `admin` seulement (comme DOC-01 Q4). Pas de demande étudiante pour le diplôme en DOC-02 (`demandable: false` sur les modèles diplôme). | | oui |
| 4 | Qui **révoque** ? Motif ? Réversible ? | `admin` seulement. Motif **obligatoire** en base (audit). Sur la page publique : statut `revoque` + date de révocation ; le motif détaillé **n'apparaît pas** par défaut (évite de diffuser une cause sensible). **Irréversible** : pour corriger, délivrer un nouveau document (`remplace`) ; l'ancien reste `revoque`. | | oui |
| 5 | La révocation s'applique-t-elle aussi aux certificats DOC-01 ? | **Oui** : même table `DocumentDelivre`, nouveau statut `revoque`. DOC-02 livre l'action + l'affichage ; les types DOC-01 en bénéficient. | | oui |
| 6 | Page publique : comment l'école **autorise** les champs ? | Config école (ou par modèle) : liste blanche ordonnée de clés du snapshot (`ecole.nom`, `personne.nom`, `personne.prenom`, `type`, `titre`, `filiere`, `date_delivrance`, `mention`, `code`…). Défaut = les champs présents sur le **papier** du modèle. La page n'émet **jamais** une clé absente de la liste. Admin voit toujours le snapshot complet. | | oui |
| 7 | Enrichissement vs page DOC-01 minimale ? | Même URL `/verifier-document`. Réponses : `valide` \| `invalide` \| `altéré` \| `expire` \| **`revoque`**. Pour `valide` / `revoque` : payload = champs autorisés seulement. Mise en page un peu plus lisible (titre, statut bien visible) ; **pas** de photo, pas de notes détaillées, pas de numéro national. | | oui |
| 8 | **Archivage** : quoi, où, combien de temps ? | À la délivrance : persister le **contenu canonique** (déjà en base) + générer et stocker un **rendu PDF** (ou HTML figé) dans MinIO, préfixe DOC dédié `ecoles/<école>/documents-delivres/<id_document>/` (seau privé, hors catalogue BIB). Conservation : **illimitée** tant que l'école ne purge pas (pas de TTL produit en DOC-02) ; la purge éventuelle = décision ultérieure + légal. Si MinIO indisponible à la délivrance : document quand même créé en base (contenu + HMAC) ; archive PDF en file de rattrapage (comme compensation BIB). | | oui |
| 9 | Archivage réutilise-t-il l'API BIB-06 ? | **Non** pour le catalogue / droits Bibliothèque. **Oui** pour le **client de stockage** (signer, préfixe école, seau privé) si le code BIB l'expose proprement ; sinon petit module `documents/stockageArchive.js` qui parle à MinIO avec les mêmes garde-fous d'isolation. Les diplômes ne sont pas des ressources pédagogiques téléchargeables par les étudiants via BIB. | | non |
| 10 | Lien diplôme ↔ filière / accréditation (INS-03) ? | Le snapshot peut porter un `id_filiere` **interne** et un libellé de filière **texte libre du modèle**. **Aucun** libellé d'accréditation d'État en dur. L'affichage « accréditée / en cours / … » au **candidat** = **INS-03**, pas la page de vérif. du diplôme. | | oui |
| 11 | Mentions / grades sur le diplôme ? | Champ optionnel `mention` (texte libre ou liste **configurable par l'école**, pas une grille nationale). Absent de la page publique si non listé (Q6). | | non |
| 12 | Numéro de diplôme séquentiel ? | **Non** comme identifiant public (devinable). Le **code de vérification** opaque reste l'identifiant public. Un numéro interne admin optionnel (non imprimé / non public) si l'école le veut — hors MVP si non demandé. | | non |
| 13 | Mineurs / scolaire ? | Comme DOC-01 : public d'abord **supérieur**. Activer le parcours diplôme pour des élèves mineurs **revient au chef** (page publique + nom). | | non |
| 14 | Signature électronique / cachet X.509 ? | **Non** (DOC-01 Q16 inchangée). HMAC + registre + archive. | | non |
| 15 | Migration : numéro ? | **Réservé par le coordinateur** au visa (après DOC-01 = 0094). Tables : étendre `DocumentDelivre.statut`, type `diplome`, table ou colonnes d'archive, config liste blanche. | | non |
| 16 | Exemples ? | Uniquement fictifs : « École Exemple », « Karim El Amrani », filière « Gestion des organisations », diplôme code `XY98-WK21-LM04`. Aucun ministère. | | non |
| 17 | Ordre de code vs DOC-01 ? | DOC-02 **ne se code pas** avant DOC-01 fusionné (ou au moins son schéma livré). Conception maintenant ; chantier plus tard. | | non |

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
    D->>S: Archiver rendu (PDF/HTML)
    D-->>A: Impression + QR + code
    Note over A,D: Plus tard : A peut révoquer
    A->>D: Révoquer (motif audit)
    D->>D: statut = revoque
    V->>D: GET /verifier-document?code=…
    D->>D: Retrouver, HMAC, statut
    D-->>V: revoque + champs autorisés (sans motif)
```

### 4.3 Modèle de données (extension)

```text
DocumentDelivre  (étendu)
  … champs DOC-01 …
  statut              delivre | remplace | revoque
  revoque_le          date null
  revoque_par         id_user null
  motif_revocation    texte null   (admin / audit seulement)
  cle_archive         varchar null (clé objet MinIO, si archive OK)
  empreinte_archive   varchar null (hash du fichier archivé, optionnel)

ModeleDocument
  code_type           … | diplome

ConfigurationEtablissement ou table ConfigVerificationDoc
  champs_publics_json  liste ordonnée de clés autorisées
  (surcharge possible par id_modele)
```

MySQL : pas d'index unique partiel. `UNIQUE (code_verification)` inchangé.

### 4.4 Page publique — minimisation

Exemple de réponse `valide` (fictif) si l'école n'autorise que nom, titre, date, code :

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

Même document `revoque` : `"statut": "revoque"`, `"revoque_le": "2099-09-01"`, mêmes champs autorisés, **sans** `motif_revocation`.

### 4.5 Réutilisation

- Tout le service DOC-01 (délivrance, HMAC, codes, rate-limit, EP-15).
- Logo / couleurs : `ConfigurationEtablissement`.
- Stockage objet : pattern BIB (préfixe école, seau privé), namespace DOC.
- Pas de registre central multi-écoles.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/documents/doc-02-diplomes.md` | créé | Plan | — |
| `backend/migrations/0xxx-documents-diplomes-revocation.js` | créé | statut, type, archive, config | court |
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
- **Étend** le schéma DOC-01 (même migration suivante, ou migration DOC-02 dédiée après 0094).
- **Numéro** : réservé par le coordinateur au visa.
- **Base peuplée** : documents DOC-01 déjà délivrés restent `delivre` ; révocation disponible dès le déploiement DOC-02.
- **Étendre puis contracter** : ajouter `revoque` au enum/statut ; pas de suppression de colonnes DOC-01.

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; objets MinIO préfixés par école.
- Droits : délivrance et révocation = `admin` ; vérif. publique rate-limitée (anti-énumération).
- Données personnelles : minimisation page publique (Q6) ; motif de révocation hors page ; snapshot figé (anonymisation).
- Mineurs : Q13.
- EP-15 : route publique déjà listée en DOC-01 ; tests à étendre pour `revoque` et payload borné.
- EP-18 : code en clair ; vérif. par saisie sans téléphone.
- EP-19 / N3 : page vérif. légère ; téléchargement archive admin = poids annoncé + reprise si gros PDF.
- Aucun pays, ministère, ni libellé d'accréditation officiel en dur.
- Secret HMAC : hors base, comme DOC-01 / MOB-08.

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
| **B. Connexion lente ou coupée** | Page vérif. = JSON léger. Archive PDF : génération asynchrone / rattrapage si MinIO down. Hors ligne total : pas de vérif. réseau — le papier reste ; la vérif. attend le réseau. | Mesure poids ; test file d'archive |
| **C. Projecteur ou rien en salle** | Sans objet en cours. Guichet : impression ; révocation au bureau admin. | Recette manuelle |

## 8. Tests

1. **Liste blanche** : config sans `mention` → absente du JSON public ; présente en admin.
2. **Révocation** : après `revoque`, vérif. → `revoque` + date ; motif absent du public ; HMAC toujours cohérent.
3. **Altération** : mutation snapshot → `altéré` même si non révoqué.
4. **Archive** : objet présent sous le préfixe école ; après anonymisation compte, admin relit l'archive / snapshot.
5. **Droits** : non-admin ne révoque pas ; étudiant ne délivre pas de diplôme.
6. **EP-15** : route publique toujours dans la liste CI.
7. **Régression DOC-01** : certificats existants toujours `valide` ; peuvent être révoqués (Q5).

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Réservation migration (après 0094).
3. Attendre DOC-01 codé / schéma disponible.
4. Migration + statut `revoque` + type `diplome` + config champs + archive.
5. API révocation + vérif. enrichie + délivrance diplôme.
6. UI admin + page publique.
7. Tests § 8 ; fiche ; PR.
8. INS-03 ensuite (conception peut démarrer après relecture de **ce** plan).

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Bloquer sur VSC-04 | Q1 : lever ; VSC-08 optionnel plus tard |
| Fuite via page publique | Liste blanche stricte + tests |
| Motif de révocation sensible | Hors page publique |
| Archive orpheline / MinIO down | Délivrance OK sans PDF ; file de rattrapage |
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
