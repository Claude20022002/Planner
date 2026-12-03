# DOC-01 · Certificats, attestations et relevés vérifiables — conception

| | |
|---|---|
| Module | [DOC](../../plan/modules/DOC-documents-verifiables.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/doc-01-certificats` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions (Q7 : HMAC avec une clé secrète du serveur ; page publique dès DOC-01) ; migration 0094 |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) |
| Source mesurée | `origin/main` `a93d8bd5` |

## 1. Objet et critère de « terminé »

**Du module** : un document modifié après sa délivrance est refusé à la vérification.

**Précisé pour DOC-01** : à la fin,

1. l'administration peut **délivrer** un certificat de scolarité, une attestation, ou un relevé (structure prête pour VSC-08), à partir d'un **modèle** de l'école ;
2. chaque document délivré porte un **code de vérification** (et un QR qui l'encode) ;
3. le PDF (ou l'impression) reprend le **nom, logo et couleurs** de l'école (D-11 / `ConfigurationEtablissement`) ;
4. une **vérification** (saisie du code, ou lecture du QR) confirme que le document est **authentique** : le vérificateur compare le **papier ou le PDF** au contenu du **registre** que la page affiche (nom, type, dates…). La fraude courante est un document **retouché** (nom, dates) ; la page sert à le confronter au registre. L'état « altéré » ne détecte qu'une modification **en base** après délivrance (empreinte, Q7), pas un PDF falsifié hors ligne ;
5. l'étudiant concerné peut **télécharger** / réimprimer son document déjà délivré (même contenu, même code) ;
6. **DOC-02** (page publique riche, diplômes, archivage long, révocation affichée) n'est pas livré ici, mais le schéma et le code de vérification de DOC-01 ne le bloquent pas.

**Vérification (tests)** : (a) code inconnu → `invalide` ; (b) document intact → `valide` et affichage conforme au papier ; (c) contenu modifié **en base** sans mettre à jour l'empreinte → `altéré`.

## 2. Ce qui existe

Lu sur `main` (`a93d8bd5`) :

| Élément | Où | Pour DOC-01 |
|---|---|---|
| Module DOC | `docs/plan/modules/DOC-documents-verifiables.md` | DOC-01 M étape 3 ; dépendance écrite `VSC-02` (à trancher, Q1) |
| Certificats / attestations / vérif. doc | — | **Absents** (aucun modèle, migration, route, écran) |
| Identité école | `backend/models/ConfigurationEtablissement.js` L8-21 ; migration 0055 | `nom`, `nom_court`, couleurs, `logo` (BLOB, scope `avecLogo`) |
| PDF EDT | `frontend/src/utils/exportEmploiDuTemps.js` ; `TimetableExportMenu.jsx` ; `jspdf` | Pattern d'export PDF au logo de l'école — à **réutiliser**, pas à copier-coller en masse |
| QR | `Appel.jsx`, `Securite.jsx` ; lib `qrcode` | Pattern QR — même lib pour le code sur le document |
| Étudiant actuel | `Users` (`nom`, `prenom`, `identifiant`) + `Etudiant` (`numero_etudiant`, `niveau`, `date_inscription`) | Cible de délivrance en étape 3 (supérieur) |
| VSC-08 | module VSC | « relevés vérifiables avec DOC-01 » — DOC fournit le **cadre** (enveloppe + code) ; le contenu notes vient plus tard |
| Anonymisation | `Users.anonymise_le` | Impact sur documents déjà délivrés (Q14) |
| Routes publiques | `App.jsx` (connexion, reset…) | Toute nouvelle route sans auth → liste écrite + test CI (EP-15, parité) — surtout DOC-02 ; DOC-01 peut limiter la vérif. à un écran minimal |
| Site vitrine | `vitrine/.../modules.js` | Module « Documents vérifiables » en « bientôt » — hors périmètre code DOC-01 |
| Parité OpenEduCat | `parite-openeducat.md` | Community/Enterprise : certificats ; différenciant Planner = **code de vérification public** |
| Inventaire | besoin E (notes/diplômes/faux) | Motivation : attestations vérifiables absentes |

**Ce qui gêne** : dépendance module → `VSC-02` (étape 6) alors que DOC-01 est étape 3 ; rien à étendre côté documents (greenfield) ; risque de confondre « relevé de notes » (VSC-08) et « document DOC » (enveloppe vérifiable).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Dépendance à **VSC-02** ? | **Lever** comme VSC-11 / EDT-06 : DOC-01 lit les étudiants du **modèle actuel** (`Users` + `Etudiant`). VSC-02 enrichira plus tard (familles, sans compte). Mettre à jour la ligne « Dépend de » du module à « — » (ou « modèle étudiant actuel ») au visa. | selon la proposition | oui |
| 2 | Quels **types** dans DOC-01 ? | Trois types : `certificat_scolarite`, `attestation` (sous-motifs en texte libre du modèle, ex. « assiduité », « réussite d'un module » — **sans** liste pays), `releve` (enveloppe vide ou résumé structurel ; le détail notes = VSC-08). **Pas de diplôme** (DOC-02). | selon la proposition | oui |
| 3 | **Modèles** par école : qui les écrit ? | L'**admin** crée / active des modèles (titre, corps avec variables `{{nom}}`, `{{prenom}}`, `{{numero_etudiant}}`, `{{annee}}`, `{{niveau}}`, date de délivrance). Un jeu de **modèles de départ** livré en français (exemples fictifs), désactivables. Pas d'éditeur WYSIWYG riche en DOC-01 : Markdown ou texte + variables, rendu PDF simple. | selon la proposition | oui |
| 4 | Qui **délivre** ? | `admin` seulement dans DOC-01. L'étudiant demande (optionnel, Q5) ; l'admin valide et délivre. Pas le responsable de filière (évite la dispersion des documents officiels). | selon la proposition | oui |
| 5 | Demande par l'étudiant ? | **Oui**, simple : « Demander un certificat de scolarité » → file admin. Les autres types : admin seulement, ou aussi demandables si un modèle le permet (`demandable: bool`). | selon la proposition | non |
| 6 | Format du **code** de vérification ? | Chaîne **opaque** 12–16 caractères alphnumériques (ex. `XK7M-2PLQ-9R4C`), unique dans l'école, **non** dérivable de l'identité. Stockée **en clair** pour la recherche (ce n'est pas un secret de session) + **empreinte** du contenu (Q7). Pas de numéro séquentiel devinable. | selon la proposition | oui |
| 7 | Comment détecter une **modification en base** après délivrance ? | Menace principale hors ligne : **papier/PDF retouché** — traitée par la page qui montre le registre (le vérificateur compare). Menace en base : contenu modifié après coup. À la délivrance : calculer une empreinte du contenu canonique et la stocker. À la vérification serveur : recalculer ; si différent → `altéré`. **Choix d'empreinte (sécurité, le chef tranche)** : (A) **HMAC-SHA-256** avec un **secret du serveur** hors base (rotation sur le modèle de `APPEL_HORS_LIGNE_CLES` / MOB-08) — résiste à qui modifie la base sans le secret ; (B) **SHA-256 simple** stockée à côté du contenu — plus simple, mais un attaquant qui écrit en base peut recalculer les deux. **Proposition : (A) HMAC.** Toute édition admin d'un document délivré est **interdite** (statut `remplace` + nouveau code ; révocation affichée = DOC-02). | **HMAC avec une clé secrète du serveur** | oui |
| 8 | Vérification dans DOC-01 : où ? | **Écran minimal** authentifié ou public : champ « code » → réponse `valide` / `invalide` / `altéré`, avec **seulement** ce que le document imprimé montre déjà (nom de l'école, type, nom de la personne, date, statut). La **page publique riche** et le parcours sans compte multi-école = **DOC-02**. Si le chef veut déjà l'URL publique en DOC-01 : une route `/verifier-document` **sans auth**, inscrite EP-15. Proposition : **route publique minimale dès DOC-01** (sinon le critère « vérification » ne sert qu'en interne). | selon la proposition | oui |
| 9 | QR : que contient-il ? | URL de vérification + code, ou code seul. Proposition : **URL relative** `/verifier-document?code=…` (le domaine vient de la config de l'installation — pas d'URL écrite en dur). EP-18 : le **code imprimé en clair** sous le QR ; la vérification par saisie suffit sans téléphone. | selon la proposition | oui |
| 10 | PDF : côté client ou serveur ? | **Serveur** pour la délivrance (empreinte sur le contenu canonique JSON/texte, PDF généré une fois, fichier ou régénérable à l'identique). Proposition : stocker le **contenu canonique** + générer le PDF à la volée avec les mêmes données (idempotent) ; pas de BLOB PDF obligatoire en DOC-01 (poids). jsPDF côté admin pour aperçu possible, mais la vérité = serveur. Chiffre / pile PDF serveur à trancher (réutiliser une lib déjà en CI, ou HTML→print). Proposition concrète : **HTML imprimé** (fenêtre d'impression) + export PDF via la pile déjà connue **si** une lib serveur existe sans nouvelle dépendance lourde ; sinon jsPDF côté client **après** que le serveur a figé contenu + empreinte + code. | selon la proposition | oui |
| 11 | Langue du document ? | Langue choisie à la délivrance parmi les langues de l'école (UIX) ; le modèle a une variante par langue ou un seul modèle FR d'abord. Proposition : **FR d'abord**, EN si modèle présent ; AR attend UIX-04 pour le PDF RTL. | selon la proposition | non |
| 12 | Périmètre du **relevé** sans VSC-08 ? | En DOC-01 : type `releve` = modèle d'enveloppe (« Relevé de notes — période {{periode}} ») avec tableau **vide** ou lignes saisies manuellement par l'admin (provisoire). Quand VSC-08 arrive, il **pousse** les lignes dans DOC. Pas de double saisie de notes dans DOC. | selon la proposition | oui |
| 13 | Durée de **validité** affichée ? | Champ optionnel sur le modèle (`validite_jours` nullable). Si renseigné, la vérification dit `expire` après la date. Proposition : **null par défaut** (pas d'expiration) pour le certificat de scolarité ; l'école le règle. | selon la proposition | non |
| 14 | Compte **anonymisé** (`anonymise_le`) ? | Les documents déjà délivrés **restent** vérifiables avec le **nom figé** dans le snapshot (copie au moment de la délivrance), pas une jointure live sur `Users`. Le compte anonymisé ne permet plus de **redélivrer**. | selon la proposition | oui |
| 15 | Isolation multi-écoles ? | Une base par école (D-03) : le code est unique **dans** la base. L'URL de vérif. pointe vers **cette** installation. Pas de registre central Planner en DOC-01. | selon la proposition | non |
| 16 | Signature électronique / cachet crypto ? | **Non** dans DOC-01 (ni DOC-02 sauf décision ultérieure). L'empreinte + le registre de l'école suffisent pour le critère. Pas de certificat X.509. | selon la proposition | non |
| 17 | Migration : numéro ? | **Réservé par le coordinateur** au visa. | **0094** (réservée par le coordinateur) | non |
| 18 | Exemples dans plan / tests ? | Uniquement fictifs : « École Exemple », étudiant « Karim El Amrani », n° `E-2099-014`, code `AB12-CD34-EF56`. | selon la proposition | non |
| 19 | Découpage livrable ? | Un lot après visa : migration + service + délivrance admin + impression/PDF + vérification minimale + demande étudiant (si Q5) + tests. DOC-02 ensuite. | selon la proposition | non |

## 4. Solution

### 4.1 Principe

L'école **délivre** un document dont le **contenu est figé** et **empreinté**. Quiconque présente le papier (ou le PDF) peut **vérifier** le code : Planner répond si ce document est bien celui du registre et s'il est intact. On ne construit pas un notaire blockchain ni une paie documentaire.

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant A as Administration
    participant D as Planner (DOC)
    participant V as Vérificateur (tiers)

    E->>A: Demande (optionnel) certificat
    A->>D: Délivrer (modèle + id_user)
    D->>D: Figer contenu, code, empreinte (HMAC ou SHA-256, Q7)
    D-->>A: PDF / page imprimable + QR
    A-->>E: Document
    V->>D: Saisie code ou QR (/verifier-document)
    Note over V,D: V compare le papier au registre affiché ; « altéré » = base modifiée
    D->>D: Retrouver + vérifier empreinte
    D-->>V: valide | invalide | altéré (| expire)
```

### 4.3 Modèle de données (proposition)

```text
ModeleDocument          (module DOC)
  id_modele
  code_type             certificat_scolarite | attestation | releve
  titre                 (par langue : table fille ou JSON borné — à trancher Q11)
  corps_modele          texte avec {{variables}}
  demandable            bool
  validite_jours        int null
  actif                 bool
  UNIQUE aspects : (code_type, titre) souple — plutôt id seul + actif

DocumentDelivre
  id_document
  id_modele
  id_user               → étudiant (Users / Etudiant)
  code_verification     VARCHAR, UNIQUE
  contenu_fige          JSON/TEXT  (snapshot : identité, textes, lignes)
  empreinte             VARCHAR    HMAC ou SHA-256 hex (selon Q7)
  delivre_le, delivre_par
  statut                delivre | remplace
  id_remplace           null ou → DocumentDelivre précédent
  expire_le             date null

DemandeDocument         (si Q5 oui)
  id_demande
  id_user, id_modele
  statut                ouverte | delivree | refusee
  motif_refus
  createdAt …
```

MySQL : `UNIQUE (code_verification)` global à la base de l'école. Pas d'index unique partiel.

### 4.4 Contenu figé (canonique)

Exemple fictif :

```json
{
  "type": "certificat_scolarite",
  "ecole": { "nom": "École Exemple", "nom_court": "EX" },
  "personne": { "nom": "El Amrani", "prenom": "Karim", "numero_etudiant": "E-2099-014", "niveau": "3A" },
  "texte": "…",
  "delivre_le": "2099-03-15",
  "code": "AB12-CD34-EF56"
}
```

L'empreinte porte sur une **sérialisation canonique** (clés ordonnées, UTF-8) **sans** le champ `empreinte` lui-même. Modifier `texte` en base sans le secret HMAC (ou sans recalcul SHA-256) → vérification `altéré`. Cela ne détecte **pas** un PDF retouché hors ligne : pour cela, le vérificateur lit ce que la page affiche et le confronte au papier.

### 4.5 Réutilisation

- Logo / couleurs : `ConfigurationEtablissement` (comme l'export EDT).
- QR : lib `qrcode` déjà au frontend ; génération serveur possible pour l'image dans le HTML.
- Pas de nouveau service d'appel / présence.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/documents/doc-01-certificats.md` | créé | Plan | — |
| `backend/migrations/0xxx-documents-delivres.js` | créé | Tables | court |
| `backend/models/ModeleDocument.js`, `DocumentDelivre.js`, … | créé | Modèles | < 100 L/chacun |
| `backend/services/documents/…` | créé | Délivrance, empreinte, vérification | < 300 L |
| `backend/routes/…` | créé | API admin, étudiant, vérif. | < 200 L |
| `frontend/…` | créé | Admin modèles / délivrance ; vérif. ; impression | écrans courts |
| `backend/tests/…` | créé | Empreinte qui mord + droits | — |
| `docs/plan/modules/DOC-documents-verifiables.md` | modifié | Ligne d'état (+ dépendance si Q1) | — |
| `docs/sessions/…` | créé | Fiche | — |

## 6. Données et migration

- **Module propriétaire** : DOC.
- **Lit** : `Users`, `Etudiant`, `ConfigurationEtablissement` — **sans les modifier**.
- **Numéro** : réservé par le coordinateur au visa.
- **Base peuplée** : aucun document historique ; modèles de départ seedés (fictifs) ou créés à la première ouverture admin.
- **Étendre puis contracter** : N/A (greenfield). La page vitrine « bientôt » reste jusqu'à une mission VIT.

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; codes non globaux hors installation.
- Droits : Q4–Q5 ; journal `delivre`, `remplace`, `verifie` (sans logger le motif de chaque tiers au-delà du nécessaire).
- Données personnelles : snapshot minimal ; pas de notes détaillées hors type `releve` quand VSC-08 alimente.
- **Mineurs** : la page publique affiche le nom de la personne à quiconque a le code. C'est acceptable pour le **supérieur** (étape 3). L'ouverture au **scolaire** (élèves mineurs) **reviendra au chef** avant toute activation de ce parcours.
- Rate-limit sur `/verifier-document` (anti-énumération de codes).
- EP-15 : si route publique → liste + test CI.
- EP-18 : code en clair ; pas de dépendance au téléphone.
- EP-19 : page de vérif. légère ; PDF / impression : poids annoncé si téléchargement lourd (N3).
- Aucun pays / numéro de diplôme d'État en dur.
- Secret HMAC (si Q7 = A) : hors base, rotation documentée comme les clés MOB-08 ; jamais dans le dépôt public.

## 7 bis. Ce que disent les études

Public d'abord : **supérieur** (étape 3). Neutre pour le scolaire ensuite (mêmes types, autre modèle d'élève).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Besoin E | Inventaire 11 nov. | Appliquée | Attestations / diplômes vérifiables absents → DOC |
| Module DOC | 06 / 15-modules | Appliquée | Vendable étape 3 ; QR / code |
| Parité certificats | parite-openeducat | Appliquée | DOC-01/02 ; différenciant = vérif. publique |
| Signature Enterprise Odoo | comparatif | Écartée en DOC-01 | Empreinte + registre suffisent (Q16) |
| R9 / N2 QR appel | 14-reprendre | Contexte | QR déjà connu ; ici pour document, avec code papier (EP-18) |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | L'admin imprime le document ; le **code est lisible** ; un tiers vérifie en saisissant le code sur un poste de l'école ou chez lui (si URL publique). L'élève n'a pas besoin d'appareil pour **posséder** le papier. | Parcours impression + saisie code |
| **B. Connexion lente ou coupée** | Délivrance et vérif. = requêtes légères (JSON). PDF / impression : génération locale après figement. Hors ligne total : pas de vérif. possible (registre en ligne) — acceptable : la preuve papier reste ; la vérif. attend le réseau. | Mesure poids page vérif. |
| **C. Projecteur ou rien en salle** | Sans objet en salle de cours. Guichet scolarité : impression A4. | Recette manuelle |

## 8. Tests

1. **Unitaire qui mord** : délivrance → empreinte OK ; altération de `contenu_fige` → vérification `altéré` ; code inconnu → `invalide`.
2. **Idempotence d'impression** : deux PDF/HTML du même `id_document` → même contenu textuel et même code.
3. **Droits** : étudiant ne délivre pas ; autre étudiant ne télécharge pas le document d'autrui.
4. **Rate-limit** vérif. (si public).
5. **Régression EP-15** : si route publique, elle figure dans la liste contrôlée.
6. **Anonymisation** : après `anonymise_le`, vérif. du document ancien toujours `valide` avec le nom figé.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef**.
2. Réservation migration.
3. Migration + modèles + service (empreinte, codes).
4. API admin (modèles, délivrance) + vérif.
5. UI admin + page vérif. + impression.
6. Demande étudiant (si Q5).
7. Tests § 8 ; fiche ; PR.
8. DOC-02 ensuite.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Confusion relevé DOC vs VSC-08 | Enveloppe seule en DOC-01 ; VSC-08 pousse les lignes |
| Énumération de codes | Entropy + rate-limit |
| PDF divergent client/serveur | Contenu canonique serveur ; client n'est qu'afficheur |
| Dépendance VSC-02 bloquante | Q1 : lever comme les autres fonctions étape 3 |

Retour arrière : feature inactive tant qu'aucun modèle n'est actif.

## 11. Hors périmètre

- Diplômes, page publique riche, archivage long, révocation affichée (**DOC-02**).
- Notes / bulletins scolaires (**VSC-04**) ; évaluations supérieur (**VSC-08** contenu).
- PDF RTL arabe (**UIX-04**).
- Attestations formation continue (**FOR-02**, réutilisera le code DOC).
- Autorisations parentales (**DOC-03**).
- Signature électronique type Enterprise.
- Modification du site vitrine.
