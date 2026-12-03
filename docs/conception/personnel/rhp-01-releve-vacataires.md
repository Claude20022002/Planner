# RHP-01 · Relevé mensuel des heures des vacataires — conception

| | |
|---|---|
| Module | [RHP](../../plan/modules/RHP-personnel-paie.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/rhp-01-releve-vacataires` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions ; migration 0093 |
| Mission | [conception-etape-3](../../plan/missions/conception-etape-3.md) |
| Source mesurée | `origin/main` `a93d8bd5` (QJE-15 fusionnée) |

## 1. Objet et critère de « terminé »

**Du module** : le relevé d'un mois ne compte que les séances visées ; il est identique s'il est refait.

**Précisé pour cette fonction** : à la fin de RHP-01,

1. un **relevé mensuel** existe pour chaque vacataire qui a des séances réalisées dans le mois civil (`date_seance`) ;
2. seules les séances **retenues pour la paie selon la règle tranchée au § 3** y figurent (jamais une séance écartée, jamais une séance encore « à vérifier ») ;
3. **refaire** le relevé du même mois, sans nouvelle décision entre-temps, produit **le même contenu** (mêmes séances, mêmes heures, même total) ;
4. l'administration peut **exporter** ce relevé (écran + export) et l'envoyer au logiciel de paie de l'école ;
5. le vacataire peut **voir** son relevé (décision rouverte du 28 nov. : dans « Mon service ») et, selon les réponses du § 3, le **confirmer** d'un geste ;
6. **aucune paie n'est calculée** dans Planner (décision du 17 nov.) : pas de taux, pas de montant, pas de bulletin.

**Vérification** : un test unitaire (ou d'intégration) fixe un mois, vise des séances, génère le relevé deux fois, compare octet à octet (ou hash) ; un second test refuse une séance `ecartee` et une séance `a_verifier`.

## 2. Ce qui existe

Lu sur `main` (`a93d8bd5`) :

| Élément | Où | Rôle pour RHP-01 |
|---|---|---|
| `VisaSeance` | `backend/models/VisaSeance.js` L4-16 ; table `VisasSeance` (migration 0039) | Décision admin par séance : `confirmee` \| `ecartee` ; reste **dans EDT** ; RHP lit |
| États pour la paie | `backend/services/planning/visaSeances.js` L16-38 | `appel_valide`, `appel_saisi_apres_coup` (M-1), `a_verifier`, `confirmee`, `ecartee` ; champ `compte` |
| Note produit | idem L27 | « Un appel validé est un indice… pas une preuve » |
| Suivi du mois | `backend/services/planning/suivi.js` L140-164 (`realiseesDuMois`), L173-195 (`suiviEnseignants`), L202-227 (`seancesAVerifier`) | Séances `statut: "realise"` dont `date_seance` (`DATEONLY`) dans `AAAA-MM` ; le dernier jour du mois vient de `Date.UTC(annee, m, 0)` (numéro du jour seulement) |
| Export CSV actuel | `suivi.js` L246-260 ; route `GET /api/suivi/vacataires.csv?mois=` | Une ligne par séance × vacataire ; filtre `compte && etat !== "a_verifier"` → **l'appel validé part sans visa admin** |
| Écran admin | `HeuresDuMois` (frontend suivi) | Heures du mois + export |
| Statut enseignant | `backend/models/Enseignant.js` L23-33 ; `STATUTS_ENSEIGNANT` = `permanent` \| `vacataire` | Vacataire : `service_annuel_heures` null, `entreprise` optionnelle |
| « Mon service » | `backend/routes/serviceRoutes.js` L7-11 | Acceptation / refus d'enseignements ; **pas de relevé d'heures** |
| M-1 | `backend/services/presences/apresCoup.js` ; décisions 22 nov. | Appel papier terminé ≤ 7 j → état `appel_saisi_apres_coup`, `compte: true`, visible |
| MOB-08 | branche `mob-08-appel-hors-ligne` (pas encore sur `main` au moment de ce plan) | Ajoute `appel_hors_ligne` et `appel_hors_ligne_apres_coup` (`compte: true`) via `provenance` |
| Intention produit 11 oct. | `docs/archives/plans/remarques-par-profil.md` § 8 (R-11) | Relevé mensuel : (1) préparer, (2) enseignant confirme, (3) admin vise puis exporte ; seule l'étape 3 (visa séance + export) a été livrée en R-11 |
| Décision 17 nov. | `docs/plan/decisions.md` | Pas de comptabilité ni paie dans Planner : export vers le logiciel de l'école |
| Décision 28 nov. | idem | « relevé du vacataire dans Mon service » : décision **rouverte**, plan de produit |

**Écart majeur** : le critère du module (« séances **visées** ») et la règle du 11 octobre (« sans visa, rien ne part ») ne sont **pas** ceux de `exportVacataires` aujourd'hui (l'appel validé suffit). RHP-01 doit trancher et aligner le code.

**Ce qui gêne** : pas d'objet « relevé » en base ; l'export est recalculé à la volée ; « Mon service » et le suivi admin sont deux mondes ; MOB-08 n'est pas encore fusionné (prévoir les états sans les coder ici).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Qu'est-ce qu'une séance **visée** pour le relevé ? | Une séance dont l'administration a posé `VisaSeance.decision = "confirmee"`, **ou** une séance encore sans décision admin mais avec un appel fermé qui compte (`appel_valide`, `appel_saisi_apres_coup`, et plus tard `appel_hors_ligne*`), **à condition** que le **relevé du mois** ait ensuite reçu le **visa d'ensemble** de l'administration (question 6). Les `ecartee` et `a_verifier` n'entrent jamais. Cela rapproche le critère module (« visées ») de la chaîne du § 8 des remarques, sans exiger un clic admin sur chaque séance déjà couverte par un appel. | selon la proposition | oui |
| 2 | L'export actuel qui laisse partir `appel_valide` **sans** visa de relevé : on le **ferme** ? | **Oui** : dès RHP-01, `exportVacataires` (ou son successeur) n'émet que les séances d'un relevé **visé** (question 6). Tant qu'aucun relevé n'est visé pour le mois, l'export est vide ou refusé avec un message clair. | selon la proposition | oui |
| 3 | Qui **génère** le relevé ? | L'administration (ou un responsable autorisé) lance « Préparer le relevé du mois » pour tous les vacataires concernés, ou pour un vacataire. Planner peut aussi proposer un relevé **brouillon** recalculé à l'ouverture de l'écran du mois (sans l'écrire en base tant qu'on n'a pas « figé », question 8). | selon la proposition | oui |
| 4 | Le vacataire **confirme**-t-il ses heures (étape 2 du § 8 des remarques) dans RHP-01 ? | **Oui**, dans « Mon service » : il voit la liste du mois, ne traite que les lignes encore douteuses (renvoi vers l'admin s'il conteste), puis confirme d'un geste. Sa confirmation est **datée**, journalisée, **requis** avant le visa admin du relevé (question 6). S'il ne confirme pas avant la date limite interne de l'école, l'admin peut viser quand même **après** un délai configurable (proposition : 5 jours calendaires après la fin du mois, fuseau école) — chiffre à trancher. | selon la proposition | oui |
| 5 | Où le vacataire voit-il le relevé ? | Un nouvel onglet ou bloc **« Mes heures »** sous `/mes-services` (même route « Mon service », pas un autre menu). Lecture seule des séances + bouton « Confirmer le mois ». Pas sur mobile dans RHP-01 (MOB plus tard), sauf si le chef veut le web responsive suffisant. | selon la proposition | non |
| 6 | Qui **signe / vise** le relevé pour l'export ? | Un **admin** (rôle `admin`) vise le relevé du vacataire pour le mois. Ce visa d'ensemble est distinct du `VisaSeance` par séance. Sans ce visa, pas d'export. Motif optionnel si rejet (retour au vacataire). Pas de double validation ici (RHP-03). | selon la proposition | oui |
| 7 | Format de l'**export** vers la paie ? | **CSV** (séparateur `;`, BOM UTF-8, protection formules déjà dans `champCsv`) **une ligne par séance**, colonnes actuelles + `mois`, `id_releve`, `confirme_le`, `vise_le`. Pas de PDF signé dans RHP-01 (RHP-03 / DOC). Pas de montant. Un second format (feuille Excel native) hors périmètre. | selon la proposition | oui |
| 8 | Idempotence : snapshot en base ou recalcul ? | **Snapshot figé** à la première « préparation » (ou à la confirmation du vacataire, selon Q4) : table des lignes du relevé. Refaire = **relire le snapshot** si le relevé est déjà confirmé ou visé ; si encore brouillon, **recalculer** depuis les séances actuelles puis remplacer le brouillon. Ainsi « refait après visa » = identique ; « refait en brouillon après un nouveau visa de séance » = à jour. | selon la proposition | oui |
| 9 | Mois de référence ? | **Mois civil** `AAAA-MM` d'après `date_seance` (`DATEONLY` : date civile sans heure). Bornes `[mois-01, dernier jour]` comme aujourd'hui dans `realiseesDuMois` (`suivi.js` L143-146) : `Date.UTC` ne sert qu'à obtenir le **numéro** du dernier jour, aucun décalage de fuseau. **Aucun changement de code** sur ce point. Pas de mois « pédagogique » distinct. | selon la proposition | oui |
| 10 | Séances **annulées**, **reportées**, **remplacées** ? | Seules les séances `statut: "realise"` entrent (déjà le cas). Annulée / reportée : hors relevé. Remplaçant : les heures vont au **vacataire affecté** sur la séance réalisée (titulaire + co-enseignants acceptés, comme `enseignantsDe`). Pas de ligne « séance remplacée » séparée. | selon la proposition | non |
| 10 bis | **Co-enseignement** : aujourd'hui `enseignantsDe` compte la **durée entière** de la séance pour chaque enseignant (titulaire et co-enseignants acceptés). Deux vacataires sur une séance de 2 h → 2 h chacun dans l'export. On **garde** cette règle, ou on **partage** (1 h chacun) ? | **Garder** : chacun a fait la séance ; le partage horaire est un choix de paie hors Planner. Le chef tranche. | selon la proposition | oui |
| 11 | **Taux horaire** / montant ? | **Non** dans RHP-01 (ni dans Planner : décision 17 nov.). L'école applique ses taux dans son logiciel de paie. Aucun champ montant dans l'export. | selon la proposition | non |
| 12 | Permanents dans le relevé ? | **Non** : RHP-01 = vacataires (`Enseignant.statut = "vacataire"`) seulement. Les permanents gardent « Heures du mois » pour le suivi de service, sans objet « relevé paie ». | selon la proposition | non |
| 13 | Séances encore `a_verifier` à la préparation ? | Elles **apparaissent** sur le brouillon admin / vacataire comme non retenues, avec le libellé actuel. Elles **n'entrent pas** dans le total exportable tant qu'elles ne sont pas `confirmee` (ou écartées). On ne bloque pas la préparation ; on bloque le **visa d'ensemble** s'il reste des `a_verifier` pour ce vacataire (proposition stricte). | selon la proposition | oui |
| 14 | Contestation du vacataire ? | Il marque une ligne « en désaccord » + motif court (≤ 255). L'admin tranche via `VisaSeance` (confirme / écarte) ; le relevé brouillon se met à jour. Pas de workflow de médiation au-delà. | selon la proposition | non |
| 15 | Refaire un relevé **déjà exporté** ? | Le visa reste ; un nouvel export **relit le même snapshot** (identique). Pour **corriger** après export : l'admin **annule le visa** (écrit au **journal**), le **même** relevé repasse à `brouillon` (pas de seconde ligne, voir § 4.3), recalcul possible, nouvelle confirmation vacataire si les lignes ont changé, nouveau visa. Pas d'écriture inverse de sommes ici (RHP-03). | selon la proposition | oui |
| 16 | Anticiper MOB-08 ? | Dans le plan et les libellés : traiter `appel_hors_ligne` et `appel_hors_ligne_apres_coup` comme `appel_valide` / après coup (`compte: true`). Le code RHP-01 sur `main` sans MOB-08 reste correct ; dès fusion de MOB-08, les états passent sans nouvelle migration RHP. | selon la proposition | non |
| 17 | Migration : numéro ? | **À réserver par le coordinateur** au visa. Proposition de schéma § 6, sans numéro. | **0093** (réservée par le coordinateur) | non |
| 18 | Qui a le droit de viser / exporter ? | `admin` seulement pour viser et exporter. Le vacataire : lecture + confirmer + contester. Responsable de filière : **lecture** des relevés de sa filière (option), sans viser — pour ne pas élargir les droits paie. | selon la proposition | oui |
| 19 | Exemples dans le plan / tests ? | Uniquement fictifs : ex. vacataire « Amina Bennani », module « ALG-101 », mois `2099-03`, 2,0 h. Aucun nom réel d'école ni de personne. | selon la proposition | non |
| 20 | Découpage livrable ? | **Un seul lot code** après visa du plan : modèle + API + écran admin + bloc Mon service + alignement de l'export + tests. Pas de sous-PR de schéma seule, sauf si le chef préfère schéma d'abord. | selon la proposition | non |

## 4. Solution

### 4.1 Principe

Planner ne paie personne. Il **prépare**, fait **confirmer** par le vacataire, fait **viser** par l'administration, puis **exporte** un fichier stable vers le logiciel de paie de l'école. Le visa par séance (`VisaSeance`, EDT) reste la brique fine ; le **relevé mensuel** est la brique d'ensemble manquante (étapes 1–2 du § 8 des remarques, plus le verrou d'export).

### 4.2 Chaîne

```mermaid
sequenceDiagram
    participant V as Vacataire
    participant A as Administration
    participant P as Planner (RHP)
    participant E as Export CSV / logiciel de paie

    Note over P: Séances realise + VisaSeance + appels (M-1, bientôt MOB-08)
    A->>P: Préparer le relevé du mois M (vacataire ou tous)
    P->>P: Snapshot des lignes retenues / à vérifier
    P-->>V: Mes heures (Mon service)
    V->>P: Contester une ligne (optionnel) ou Confirmer le mois
    P->>P: Journal : confirme_le
    A->>P: Viser le relevé (ou renvoyer)
    P->>P: Journal : vise_le
    A->>E: Télécharger CSV du relevé visé
    Note over E: Refaire le téléchargement = même fichier
```

### 4.3 Modèle de données (proposition)

```text
ReleveVacataire          (module RHP)
  id_releve
  id_user                → Enseignant vacataire
  mois                   CHAR(7)  AAAA-MM
  etat                   brouillon | confirme_vacataire | vise
  prepare_le, prepare_par
  confirme_le            (vacataire)
  vise_le, vise_par      (admin)
  motif_rejet            nullable
  UNIQUE (id_user, mois)     ← une seule ligne par vacataire et par mois
                                 (MySQL n'a pas d'index unique partiel)

LigneReleveVacataire
  id_ligne
  id_releve
  id_affectation         → Affectation (séance)
  date_seance, debut, fin, heures
  module, groupe, salle
  etat_seance            copie du libellé / code paie au moment du figé
  retenue                booléen (entre dans le total exportable)
  desaccord              booléen + motif
```

**Annulation de visa** : on ne crée pas de second relevé ni d'état `annule`. L'admin ramène le **même** enregistrement à `brouillon` (efface `vise_le` / `vise_par`, éventuellement `confirme_le` si les lignes changent) ; l'historique des visas et exports reste dans le **journal** (`annule_visa`, `vise`, `export`).

`VisaSeance` inchangé (EDT). Pas de table de montants.

### 4.4 Règles de calcul d'une ligne

- Source : `realiseesDuMois` ∩ enseignants de la séance ∩ `statut vacataire` (durée entière par co-enseignant, sauf réponse contraire à Q10 bis).
- `retenue = true` ssi l'état paie a `compte: true` **et** n'est pas `a_verifier` (donc appel fermé comptant, ou `confirmee`).
- `ecartee` → ligne absente ou `retenue = false` hors total (proposition : **absente** du snapshot exportable, visible seulement dans l'historique des écarts admin déjà fourni par `seancesAVerifier`).
- Total heures = somme des `heures` des lignes `retenue`.

### 4.5 Alignement de l'existant

- Remplacer ou envelopper `exportVacataires` : ne sert plus que les relevés `vise`.
- Garder l'écran « Heures du mois » pour le suivi opérationnel ; y ajouter le lien « Relevés du mois ».
- Étendre « Mon service » d'un bloc « Mes heures » (pas un second produit).

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/personnel/rhp-01-releve-vacataires.md` | créé (ce document) | Plan | — |
| `backend/migrations/0xxx-releves-vacataires.js` | créé | Tables | court |
| `backend/models/ReleveVacataire.js`, `LigneReleveVacataire.js` | créé | Modèles | < 80 L |
| `backend/services/personnel/relevesVacataires.js` | créé | Préparer, confirmer, viser, exporter, idempotence | < 300 L |
| `backend/routes/…` + contrôleur | créé / étendu | API admin + enseignant | < 200 L |
| `backend/services/planning/suivi.js` | modifié | Export délégué au relevé visé (pas de changement sur le découpage du mois) | delta petit |
| `frontend/…` Heures du mois + Mes heures | modifié / créé | UI | écrans courts |
| `backend/tests/…` | créé | Unitaires + un qui mord | — |
| `docs/plan/modules/RHP-personnel-paie.md` | modifié | Ligne d'état RHP-01 seulement | — |
| `docs/sessions/…` | créé | Fiche de session | — |

Aucun fichier hors périmètre de la mission (pas de `suivi.md` / `decisions.md` sur cette branche).

## 6. Données et migration

- **Module propriétaire** : RHP (tables `ReleveVacataire`, `LigneReleveVacataire`).
- **Lit** : `Affectation`, `VisaSeance` (EDT), `AppelSeance`, `Enseignant`, `Creneau`, etc. **Sans les modifier** (le découpage du mois civil sur `date_seance` reste tel quel).
- **Numéro de migration** : réservé par le coordinateur au visa (ne pas inventer de numéro).
- **Étendre puis contracter** : d'abord dualité possible entre ancien `GET …/vacataires.csv` (redirigé ou filtré) et nouvelle route par `id_releve` ; retirer l'ancien comportement « appel suffit » une fois les écrans branchés.
- **Base déjà peuplée** : aucun relevé historique auto-créé ; l'admin prépare le mois courant (et les mois passés à la demande). Les `VisaSeance` existants restent valides.

## 7. Sécurité, isolation et exigences produit

- **Isolation** : une base par école (D-03) ; le relevé ne sort jamais d'une école.
- **Droits** : voir Q18 ; journaliser `prepare`, `confirme`, `vise`, `annule_visa`, `export` (qui, quand, quel `id_releve`).
- **Données personnelles** : nom, prénom, email, entreprise, horaires — minimiser dans l'export (colonnes utiles à la paie seulement) ; pas de secret d'appel, pas de notes d'étudiants.
- **CSV** : conserver `champCsv` (anti-injection formules).
- **EP-18 / EP-19** : voir § 7 ter ; téléchargement CSV : afficher le poids approximatif avant (N3) si le fichier dépasse un seuil léger (proposition : avertir au-delà de 500 Ko — chiffre à confirmer).
- **Aucun pays / devise / barème** en dur (M17).

## 7 bis. Ce que disent les études

Public d'abord : **supérieur** (étape 3 : vacataires, CM/TD/TP). Le modèle reste neutre pour d'autres cycles (même objet « heures visées »).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Besoin G | Inventaire 11 nov. (rapport outils) | Appliquée | Chaîne prévue → faite → certifiée → payée ; RHP-01 couvre « certifiée / exportable », pas la paie |
| M17 | 14-reprendre § 5 | Appliquée | Aucun barème de paie pays dans le produit |
| M18 | 14-reprendre § 5 | Contexte | Vacataires = cœur supérieur ; ce plan s'y ancre |
| § 6 paie construite | 14-reprendre | Écartée | Décision 17–18 nov. ; export seulement |
| R-11 / § 8 | remarques-par-profil | Appliquée | Complète les étapes 1–2 manquantes et ferme l'écart d'export |
| EP-5 | configuration locale | Appliquée | Mois civil sur `date_seance` (pas d'heure) ; aucun barème ni fuseau inventé pour le relevé |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Sans objet pour le **vacataire** (personnel). Les heures viennent des séances et du visa, pas de l'appareil de l'élève. Si le vacataire n'a pas d'appareil : l'admin imprime le brouillon (PDF simple hors RHP-01 → reporté : impression HTML « à imprimer » dans le navigateur) et saisit la confirmation à sa place **sur demande écrite** — proposition : **pas** de saisie admin « à la place » dans RHP-01 (évite la fraude) ; le vacataire confirme sur un poste de l'école. | Parcours manuel documenté |
| **B. Connexion lente ou coupée** | Écran « Mes heures » : liste paginée légère ; confirmation = une requête. Export CSV : poids annoncé si gros ; reprise = retéléchargement du même snapshot (idempotent). Pas d'écriture hors ligne du relevé dans RHP-01 (MOB-08 couvre l'appel, pas le relevé). | Mesure EP-19 sur l'écran ; test d'idempotence export |
| **C. Ordinateur + projecteur, ou rien dans la salle** | Le relevé se traite au bureau (admin / vacataire), pas en salle de cours. Impression navigateur du brouillon pour relecture papier. | Recette manuelle |

## 8. Tests

1. **Unitaire** : construction des lignes (retenue / non) pour une matrice d'états `visaSeances` (+ stubs MOB-08).
2. **Unitaire qui mord** : deux générations d'un relevé visé → mêmes lignes et même CSV (hash) ; une `ecartee` absente ; une `a_verifier` bloque le visa d'ensemble.
3. **Intégration** : préparer → confirmer vacataire → viser → exporter → annuler visa → recalcul → nouvelle confirmation.
4. **Droits** : vacataire ne vise pas ; autre vacataire ne lit pas le relevé d'autrui ; admin d'une autre base impossible (isolation déjà par base).
5. **Régression** : l'ancien export sans relevé visé ne laisse plus partir d'heures « appel validé seul ».
6. **Co-enseignement** (selon Q10 bis) : deux vacataires sur une séance de 2 h → 2 h chacun si la règle est gardée.

## 9. Étapes de livraison

1. Conception (ce document) → relecture coordinateur → **visa du chef** (schéma + données personnelles).
2. Réservation du numéro de migration (coordinateur).
3. Migration + modèles + service (sans UI).
4. API admin + enseignant + journal.
5. Brancher / remplacer `exportVacataires`.
6. UI admin (liste des relevés du mois) + bloc « Mes heures ».
7. Tests § 8 ; fiche de session ; PR.
8. DOC-01 ensuite (mission étape 3), après relecture de ce plan.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Contredit l'habitude « on exporte dès l'appel validé » | Message clair ; période de transition : préparer + viser en masse le premier mois |
| Vacataire ne confirme jamais | Délai puis visa admin possible (Q4) — à confirmer |
| Double vérité snapshot vs séances | États `vise` / `confirme` figent ; brouillon seul recalcule |
| MOB-08 arrive après | Libellés prévus ; pas de dépendance de migration |
| Fraude confirmation | Journal + pas de confirmation admin à la place (Q A) |

Retour arrière : feature flag ou route d'export legacy **temporaire** uniquement si le chef l'exige au visa ; sinon coupure nette de l'ancien filtre.

## 11. Hors périmètre

- Calcul de paie, taux, cotisations, bulletin (décision 17 nov. ; RHP-03 pour la chaîne « payé » et l'historique des sommes).
- Contrat, cumul, plafond d'heures, AREF (RHP-02).
- Double validation compte bancaire (RHP-03).
- Congés / absences personnel (RHP-04).
- PDF signé / cachet / DOC-01.
- Application mobile native du relevé.
- Permanents (suivi de service annuel seulement).
- Modification du solveur ou des disponibilités (MOT / EDT).
