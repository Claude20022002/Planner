# COU-12 · Annonces de l'école et de la classe (rallumer l'envoi enseignant) — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · hors chantier (exception du chef, 30 nov. : conception seule) |
| Branche | `feat/cou-12-annonces-enseignants` |
| Rédigé par | agent de Cursor, le 2026-11-30 |
| **Validé** | **par le chef, le 5 déc. 2026 à 18 h 05** (outil de questions, sur le résumé du coordinateur), avec toutes les propositions du § 3 |
| Mission | [decisions-rouvertes](../../plan/missions/decisions-rouvertes.md) |
| Source mesurée | `origin/main` `59a688d7` ; décision 20 oct. (masquage) ; rouverte 28 nov. |

## 1. Objet et critère de « terminé »

**Du module** : annonces de l'école et de la classe — rallumer les annonces éteintes après revue ; ciblage par classe, niveau ou rôle ; accusé de lecture avec COU-05.

**Précisé pour COU-12** : à la fin,

1. un **enseignant** peut de nouveau **écrire** une annonce à **ses groupes de cours** (étudiants), sans passer par un compte admin ;
2. les **deux interrupteurs** (front `shared/fonctions.js` et serveur `ANNONCES_ENSEIGNANTS_ACTIVES`) sont **alignés** et documentés pour la mise en service ;
3. la **lecture** (web + mobile), l'accusé `lu_le`, les portées admin / responsable de filière **restent** ce qu'elles sont (déjà livrées) ;
4. une **revue** de ce qui est déjà codé (droits, pièces jointes, relance, e-mail) est écrite dans ce plan ; les trous de sécurité ou de produit sont des questions, pas du code silencieux ;
5. le lien avec **COU-05** (« vu » supports) est clarifié : l'accusé d'annonce **existe** ; COU-05 reste la fonction supports / harmonisation éventuelle (Q7).

**Vérification** : (a) flag OFF → enseignant 403 `ANNONCES_CLASSES_FERMEES` + menu masqué ; (b) flag ON → enseignant publie à un groupe de cours, étudiants reçoivent ; (c) responsable filière toujours autorisé même si on discute Q2 ; (d) pièce jointe refusée si hors règles déjà en place.

## 2. Ce qui existe

| Élément | Où | Pour COU-12 |
|---|---|---|
| Décision 20 oct. | archive parité Moodle ; commentaires `shared/fonctions.js`, `interrupteur.js` | Pas d'annonces enseignant ; code derrière interrupteur |
| Flag front | `shared/fonctions.js` L36–43 : `ANNONCES_ENSEIGNANTS_ACTIVES = false` | Menu enseignant |
| Flag serveur | `process.env.ANNONCES_ENSEIGNANTS_ACTIVES === "true"` (`services/annonces/interrupteur.js`) | POST enseignant → 403 si off |
| Service | `backend/services/annonces/annonces.js` | Admin : toutes portées ; responsable filière : filière/niveau/groupe ; enseignant cours : groupes si flag ON |
| Routes | `backend/routes/annonceRoutes.js` | CRUD + lue + lecteurs + relance + PJ |
| Modèles | `Annonce`, `AnnonceDestinataire` (`lu_le`), `AnnoncePieceJointe` | Destinataires figés à l'envoi |
| Front | `Annonces.jsx` ; `navigation.jsx` (enseignant : flag \|\| responsable) | Un écran pour tous les rôles |
| Mobile | `alertes.jsx`, `annonce/[id].jsx` | **Lecture** + marquer lue ; **pas** d'envoi |
| Tests | `annonces.test.js` (fermeture classes) | Régression à garder |
| Étude parcours | décisions rouvertes 28 nov. | Plan de produit demandé |
| COU-05 | module | « Vu » supports/annonces — accusé annonce déjà là |

**Ce qui gêne** : deux interrupteurs à synchroniser à la main (risque de désaccord front/serveur) ; pas de critère « terminé » COU-12 dans le module ; COU-05 nommée dans l'énoncé alors que `lu_le` est déjà livré ; pièces jointes à revoir à la lumière de BIB-05 (pas antivirus produit).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Que fait exactement COU-12 ? | **Rallumer** l'envoi enseignant→groupe de cours + **revue** documentée + critères de recette. Pas de réécriture du moteur d'annonces. Admin / responsable restent tels quels. | | oui |
| 2 | Comment **allumer** ? | Passer `ANNONCES_ENSEIGNANTS_ACTIVES` à `true` dans `shared/fonctions.js` **et** `true` dans l'env serveur (exemples `.env*` mis à jour). Documenter dans EXP / fiche de bascule. **Pas** encore un interrupteur par école (D-04) en COU-12 — une installation = une école (D-03) aujourd'hui. | | oui |
| 3 | Ciblage enseignant : quoi ? | **Uniquement** les **groupes de cours** où il enseigne, public `etudiants` (déjà codé). Pas d'annonce « toute l'école » pour un enseignant simple. Niveau / filière = responsable ou admin. | | oui |
| 4 | **Pièces jointes** : revue de sécurité ? | Réutiliser les contrôles **déjà** sur les PJ d'annonce ; les aligner explicitement sur les principes BIB-05 (taille, type MIME, pas d'antivirus produit — comme BIB-06/DOC). Si un écart est trouvé au code, le lister en correctif dans le même lot ; sinon « conforme, rien à ajouter ». | | oui |
| 5 | **E-mail** `envoyer_email` ? | Conserver l'option. **Plafond métier** (mesure `apiRateLimiter` : 500 req / 15 min par compte, **aucun** quota e-mail) : proposition au chef — **20 annonces avec `envoyer_email: true` par enseignant et par jour civil** (fuseau école si connu, sinon UTC). **Admin et responsables hors plafond en V1.** Annonces sans courriel : hors ce plafond (restent sous `apiRateLimiter`). Code métier `ANNONCES_EMAIL_QUOTA` → 429. | | **oui** |
| 6 | **Relance** des non-lus ? | Garder l'API `relancer` pour l'auteur. Pas de changement de règles. | | non |
| 7 | Lien **COU-05** ? | L'accusé de lecture d'annonce (`lu_le`, liste lecteurs) est **déjà** dans le module annonces. COU-12 **ne fusionne pas** COU-05 : COU-05 reste pour les **supports** (et éventuelle harmonisation UI plus tard). Mettre à jour l'énoncé module : « accusé déjà livré pour les annonces ». | | oui |
| 8 | **Envoi depuis le mobile** ? | **Non** en COU-12 : lecture seule mobile (comme aujourd'hui). Envoi = site. | | oui |
| 9 | Notifications push / badge ? | Réutiliser le chemin actuel des annonces reçues (s'il existe). Pas de nouveau canal COM. | | non |
| 10 | Qui voit le menu « Annonces » enseignant ? | Dès flag ON : tout enseignant (comme le code prévu). Responsable : déjà visible même flag OFF. | | non |
| 11 | Migration ? | **Aucune** (schéma déjà là). | | non |
| 12 | Exemples ? | Fictifs : enseignant « M. Benali », groupe « Gestion 2A », annonce « Remise du dossier — 2099-04-01 ». | | non |
| 13 | Recette / tests ? | Étendre ou rejouer `annonces.test.js` avec flag ON : enseignant publie à son groupe ; autre groupe 403 ; étudiant reçoit. Parcours UI : menu + rédaction. | | non |
| 14 | Décision 20 oct. : archiver comment ? | Au visa : noter dans `decisions.md` (coordinateur) que l'envoi enseignant est **rouvert** sous COU-12. L'agent ne touche pas `decisions.md` / `suivi.md`. | | non |

## 4. Solution

### 4.1 Principe

Le produit a **coupé** l'envoi enseignant en 20 oct. ; le code est resté. COU-12 **rouvre** cette vanne après revue, sans nouveau métier d'annonces.

### 4.2 Chaîne (enseignant)

```mermaid
sequenceDiagram
    participant En as Enseignant
    participant F as Front (flag shared)
    participant S as Serveur (env)
    participant E as Étudiants

    En->>F: Menu Annonces (si flag ON)
    En->>S: GET /annonces/cibles
    S-->>En: groupes de cours
    En->>S: POST /annonces (groupe, étudiants)
    S->>S: interrupteur ON ?
    S->>E: destinataires figés + notif. existantes
    E->>S: GET /annonces ; POST …/lue
```

### 4.3 Bascule

1. Revue checklist § 4.4 (droits, PJ, tests).
2. `shared/fonctions.js` : `true`.
3. Env serveur + exemples : `ANNONCES_ENSEIGNANTS_ACTIVES=true`.
4. CI / tests intégration flag ON.
5. Fiche de session + note pour le coordinateur (`decisions.md`).

### 4.4 Revue (à confirmer au code pendant le lot)

| Point | État attendu |
|---|---|
| Enseignant hors de ses groupes | Refus |
| Flag OFF | 403 + menu masqué |
| Responsable / admin | Inchangés |
| Destinataires figés | Pas de fuite vers d'autres classes après coup |
| PJ | Taille/type ; pas d'exécution ; alignement BIB |
| Mobile | Lecture seule |
| Accusé `lu_le` | Visible auteur, pas aux camarades (aligné esprit COU-05) |

### 4.5 Revue au code, 5 décembre 2026

Revue faite après la fusion de `origin/main` (`0d06663a`). Fichiers lus : `backend/services/annonces/annonces.js`, `interrupteur.js`, `backend/routes/annonceRoutes.js`, `backend/utils/fichiers.js`, `backend/services/bibliotheque/fichiers.js`, le menu enseignant de `navigation.jsx`, les écrans mobiles `alertes.jsx` et `annonce/[id].jsx`.

Les six points sont conformes. La bascule et le plafond de la question 5 suivent cette revue.

| Point | Résultat |
|---|---|
| Enseignant, ses groupes seulement | conforme. `verifierCible` accepte un groupe où il enseigne, et les sous-groupes de ce groupe. Le public est `etudiants`. Un autre groupe, un autre public, une filière, un niveau, un campus ou l'établissement répondent 403. |
| Interrupteur éteint | conforme. La réponse est 403 `ANNONCES_CLASSES_FERMEES`. La liste de cibles est vide. L'entrée de menu enseignant est absente. Le responsable de filière et l'administration ne dépendent pas de l'interrupteur. |
| Destinataires figés | conforme. Les lignes `AnnonceDestinataire` sont écrites à la publication. Aucune route ne les ajoute ensuite. |
| Pièces jointes | conforme. La limite est 5 Mo. Les types sont PDF, PNG, JPEG et WebP. `verifierFichier` contrôle la signature du contenu avec la table `SIGNATURES`, la même que BIB-05. Le nom perd son chemin. Le téléchargement part en pièce jointe. Le fichier n'est pas exécuté. Il n'y a pas d'antivirus produit, comme BIB-05. |
| Mobile | conforme. L'écran lit l'annonce, pose l'accusé à l'ouverture, et ouvre la pièce jointe sur le site. Il n'y a pas d'écran d'envoi. |
| Accusé `lu_le` | conforme. `GET /api/annonces/:id/lecteurs` est réservé à l'auteur et à l'administration. Un autre enseignant reçoit 403. Le détail ne contient que l'accusé du compte qui lit. |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/espace-de-cours/cou-12-annonces-enseignants.md` | créé | Plan | — |
| `shared/fonctions.js` | modifié | Flag `true` | 1 ligne |
| `backend/.env.example`, `.env.docker.example` | modifié | Défaut / commentaire bascule | court |
| `backend/tests/integration/annonces.test.js` | modifié | Cas flag ON enseignant, plafond des 20 | — |
| `backend/services/annonces/plafondEmail.js` | créé | Jour civil et décision du plafond | court |
| `backend/services/annonces/quotaEmail.js` | créé | Compte en base, refus 429, envoi des courriels | court |
| `backend/tests/utils/plafondAnnoncesEmail.test.js` | créé | Jour civil, seuil, horloge simulée | court |
| `docs/plan/modules/COU-espace-de-cours.md` | modifié | État COU-12 + critère | — |
| `docs/sessions/…` | créé | Fiche | — |
| Éventuels correctifs PJ / droits | modifié | Seulement si la revue trouve un trou | court |

Pas de nouvelle table. Pas d'écran mobile d'envoi.

## 6. Données et migration

- **Aucune migration**.
- Tables `Annonce*` inchangées.
- Bases déjà peuplées : les annonces passées restent ; seuls les **nouveaux** envois enseignants reprennent.

## 7. Sécurité, isolation et exigences produit

- Isolation : une base / école ; destinataires calculés à l'envoi.
- Droits : Q3 ; pas d'escalade enseignant → établissement.
- PJ : Q4 ; EP-13 (pas d'envoi tiers nouveau).
- EP-6 / EP-7 : annonces déjà dans le périmètre communication classe.
- EP-18 : élève sans téléphone lit sur le web / projection / impression admin si besoin ; l'enseignant envoie depuis le site.
- EP-19 / N3 : poids PJ annoncé avant téléchargement (règle module COU).
- Dépôt public : exemples fictifs.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Masquage 20 oct. | archive parité / code | **Rouvert** | Décision 28 nov. + ce plan |
| Parcours enseignant | parcours-par-role | Appliquée | Annonces à la classe manquantes / masquées |
| Classroom / Moodle | archive parité | Appliquée en intention | Annonces enseignant = attendu quotidien |
| Antivirus | BIB-06 | Écartée produit | Pas d'antivirus ; contrôles structure/type |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | Lit sur poste / web école ; l'accusé se fait là. | Lecture web |
| **B. Connexion lente** | Liste annonces légère ; PJ : poids avant DL (N3). | Mesure / UI existante |
| **C. Projecteur** | Enseignant peut projeter l'annonce en classe (lecture). Envoi reste sur son poste. | Recette manuelle |

## 8. Tests

1. Flag OFF : enseignant POST → 403 ; menu absent (sauf responsable).
2. Flag ON : enseignant POST à son groupe → 201 ; étudiant du groupe voit ; autre groupe non.
3. Responsable / admin : régression inchangée.
4. Accusé lecture : `lu_le` ; liste lecteurs réservée auteur.
5. PJ : rejet type/taille si règles présentes.
6. Mobile : lecture + lue ; pas d'UI d'envoi.
7. Quota e-mail (Q5) : enseignant, 20 annonces `envoyer_email` le même jour → 429 ; la 21ᵉ sans e-mail passe ; admin / responsable non plafonnés ; lendemain (horloge mock) → OK.

## 9. Étapes de livraison

1. Conception → relecture coordinateur → **visa du chef**.
2. Revue code checklist § 4.4 (+ correctifs minimes si trou).
3. Bascule flags + exemples env + tests.
4. Critère module + fiche ; PR.
5. **Pas** COU-02 tant que COU-12 n'est pas relu.

## 10. Risques et retour arrière

| Risque | Mitigation |
|---|---|
| Front ON / serveur OFF (ou inverse) | Bascule documentée des **deux** ; test d'intégration |
| Spam interne / e-mails | Q5 : 20 e-mails / enseignant / jour ; admin & responsables hors plafond V1 |
| Confusion COU-05 | Q7 : annonces déjà accusées |
| PJ dangereuse | Revue Q4 / BIB |

Retour arrière : remettre les deux flags à `false` (comportement 20 oct.).

## 11. Hors périmètre

- Réécriture du modèle d'annonces.
- Envoi mobile.
- Interrupteur par école (PLA / D-04) au-delà d'une install = une école.
- COU-05 supports (sauf clarification Q7).
- COU-02 devoirs (plan suivant).
- COM / SMS.
- Modification de `suivi.md` / `decisions.md` (coordinateur).
