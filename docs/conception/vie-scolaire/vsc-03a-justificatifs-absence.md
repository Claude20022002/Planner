# VSC-03a · Justificatifs d'absence — conception

| | |
|---|---|
| Module | [VSC](../../plan/modules/VSC-vie-scolaire.md) · lot 1b de [MOB-13](../application/mob-finir-application.md) (bloc D, priorité du chef : le mobile) · mission du 9 déc. 2026 |
| Branche | `doc/vsc-03a-justificatifs` (ce plan) ; une branche `feat/` par lot de code (§ 9) |
| Rédigé par | Claude (session Claude Code, Sonnet 5.5), le 2026-12-10 |
| **Validé** | **par le chef le 10 déc. 2026** (toutes les propositions, dont la dépendance `expo-document-picker` et la garde de 12 mois ; migration 0115) |

Ce plan ne contient aucun code. Il ne donne **aucun avis juridique** : la condition légale est écrite au § 7 et remonte au chef.

## 1. Objet et critère de « terminé »

**Objet.** L'étudiant voit ses absences et dépose un justificatif (photo ou fichier) ; la scolarité l'accepte ou le refuse avec un motif ; accepté, l'absence devient **justifiée** partout où elle se lit. C'est la part « justificatifs » de VSC-03 ; la part des parents (prévenir la famille, saisie déléguée) attend VSC-02 et COM-01 et reste dans VSC-03.

**Terminé** quand (critères de la [fiche de mission](../../plan/missions/vsc-03a-justificatifs.md), précisés) :

1. **Téléphone.** L'étudiant ouvre la liste de ses absences, chacune avec son état : *à justifier*, *en attente*, *justifiée*, *refusée* (avec le motif), *délai dépassé*. Il choisit une ou plusieurs absences, joint un fichier, envoie. Il peut retirer un dépôt tant qu'il n'est pas traité. Vérifié sur un vrai téléphone.
2. **Scolarité, sur le site.** Elle voit la file des dépôts à traiter, ouvre le fichier, accepte (séance par séance) ou refuse avec un motif. L'étudiant est prévenu de la décision ; l'enseignant de la séance l'est quand une absence devient justifiée.
3. **Accepté = justifiée partout** : feuille d'appel du site, bilan de la classe, export CSV de l'appel, liste des absences de l'étudiant. Refusé, l'absence reste injustifiée et l'étudiant lit le motif.
4. **Le fichier ne quitte jamais l'installation** de l'école (aucun lien public, aucun tiers) ; il n'est lisible que par l'étudiant qui l'a déposé et par la scolarité ; il est effacé à l'échéance fixée par le chef (question 3).
5. **Tests de droits** : un autre étudiant, un enseignant, la direction, l'administrateur système et un compte sans rôle ne lisent pas le fichier (§ 8).

## 2. Ce qui existe

Lu sur `origin/main` `eb89b5ed` (10 déc.).

**L'absence n'a pas de ligne.** Dans l'appel, *absent* = pas de ligne dans `Presences` (`services/presences/statuts.js:7-11`, `models/Presence.js:14`). Il n'y a **pas de statut « excusé »** (migration 0043, décision du chef du 15 oct. 2026). Une absence n'existe que si la séance a un appel **fermé** (`AppelSeance.ferme_le`) : « un appel non fait ne rend personne absent » (`historique.js:12`). Un appel saisi après coup, dans les 7 jours, compte (`apresCoup.js`). Le justificatif s'attache donc à un couple **(séance, étudiant)**, pas à une ligne de présence.

**Qui lit les absences aujourd'hui.**

| Lecteur | Où | Ce qu'il fait |
|---|---|---|
| Bilan de la classe | `historique.js:79-93` (`bilan`) | `absences = séances comptées − présents − retards` ; taux de présence ; export CSV (`:114`) |
| Appels de la classe | `historique.js:72-73` | `absents` d'une séance fermée |
| Feuille d'appel | `appel.js:134` (`listeDAppel`) | attendus et présents ; l'absent est celui qui n'a pas de ligne |
| Étudiant | `scanAppel.js:115-118` (`mesPresences`) | **seulement ses présences**, 100 au plus : aucune route ne lui rend ses absences |
| Version C du mobile | `feat/mob-ab-c`, `mobile/src/etudes/absences.js` | recalcule les absences sur le téléphone (séances publiées moins présences) ; borne à 100 présences ; **ne peut pas** dire « justifiée » (plan `mob-ab-c-demandes-9-dec.md`, question 10 : « attend un lot serveur ») |

`main` n'a aucun écran d'absences sur le téléphone. Aucune route ni table ne parle de justificatif (recherche faite : seules existent la `PresencesStage` de STA-02, qui a son propre statut `justifie`, et les demandes de report).

**Dépôt de fichiers.** MinIO, par `services/bibliotheque/stockage.js` (BIB-05) : un seul seau, clé `ecoles/<école>/<domaine>/<uuid>`, clé d'une autre école refusée (404), échec fermé sans configuration (503). Domaines : `bibliotheque`, `devoirs` (COU-02), `stages` (STA-03). Motif à suivre : `services/devoirs/rendusFichier.js` (corps brut `express.raw`, vérification, dépôt de l'objet, ligne en base, objet retiré si la ligne échoue) et `devoirs/conservation.js` + `purgerFichiers.js` (l'objet part avant la ligne ; une panne laisse la ligne ; effacement d'une personne à l'anonymisation, `desactivation/anonymisation.js:22`). Vérification du type par la signature : `utils/fichiers.js` (PDF, PNG, JPEG, WebP).

**Ce qui gêne, et ce que ce plan en fait.**

- `lienSigne` (`stockage.js`) rend un lien valable 5 minutes sur l'adresse publique de MinIO (`S3_ADRESSE_PUBLIQUE`, `docker-compose.yml:94`) : quiconque reçoit le lien lit le fichier. Convenable pour un devoir, pas pour un certificat médical → question 10.
- Les envois du téléphone passent leur nom de fichier en paramètre d'adresse (`?nom=`, `devoirFichierRoutes.js:35`) et le journal d'accès (`morgan`, `loggerMiddleware.js:11-18`) ne masque que `code|token|jeton|c` : un nom comme « certificat-hospitalisation.pdf » serait écrit dans les journaux. Ce plan **ne garde ni ne transmet aucun nom de fichier**.
- Un compte `admin` d'avant ADM-01 reçoit **les six rôles du personnel**, dont `scolarite` (`habilitations/codes.js:rolesDepuisAncien`). Tant que l'école n'a pas réparti ses rôles, tout administrateur lirait les justificatifs → question 11.
- La double authentification est **obligatoire** pour tout rôle du personnel (`mfa.js:34`) : la scolarité lit sous double authentification. Aucune dépendance à ajouter pour cela.
- Les pousses (`services/push.js`) passent par le service Expo ; par défaut le texte est générique (`PUSH_CONTENU` ≠ `complet`). Le texte des notifications de ce plan ne dit **rien** du fichier ni du motif, pour que même en mode complet rien de sensible ne sorte.
- Le mobile a déjà `expo-image-picker`, `expo-image-manipulator` et `expo-file-system` (`mobile/package.json`) et une réduction de photo (`mobile/src/stage/photo.js`, 1600 px, 2 Mo). Il n'a **pas** `expo-document-picker` : joindre un PDF depuis le téléphone demande une dépendance (question 13).
- Le numéro « VSC-03 » est aussi porté par `vsc-03-identifiant-connexion.md` (25 nov., ancien découpage). Ce plan est **VSC-03a** du module actuel (absences et justificatifs).

## 3. Questions et réponses

Chaque question a ma proposition  ; **le chef a retenu toutes les propositions le 10 déc.**. Les questions 1 à 4 sont celles de la mission ; les suivantes viennent de la lecture du code.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Formats acceptés** | PDF, JPEG, PNG, WebP, **type vérifié par la signature du contenu** (jamais par l'extension ni l'en-tête seul). Ni Word, ni archive. Une photo HEIC est convertie en JPEG sur le téléphone avant l'envoi | oui, la proposition (chef, 10 déc.) | lot 1 |
| 2 | **Taille et nombre de fichiers** | **un seul fichier par dépôt, 5 Mo au plus** (une photo réduite sur le téléphone pèse moins de 2 Mo ; un scan en PDF multipage tient dans 5 Mo). Un justificatif de deux pages : un PDF. Si le chef veut plusieurs fichiers, la table des fichiers s'ajoute sans toucher au reste | oui, la proposition (chef, 10 déc.) | lot 1 |
| 3 | **Durée de garde du fichier** | effacé **12 mois après la décision** (ou 12 mois après le dépôt s'il n'a jamais été traité). La décision (état, date, motif, scolarité qui a décidé) reste avec l'absence ; seul le **fichier** part, objet puis ligne. Variante plus sobre : 90 jours. Aucune durée n'est écrite dans le code : une constante nommée, lue au plan | oui, la proposition (chef, 10 déc.) | lot 1 |
| 4 | **Écran de la scolarité** | **site seul** pour cette fonction ; le téléphone de la scolarité (MOB-10) viendra plus tard | oui, la proposition (chef, 10 déc.) | lot 3 |
| 5 | **Notification de l'enseignant (et des autres)** | **Étudiant** : une notification à chaque décision (acceptée ou refusée), texte neutre, lien vers l'écran des absences ; le motif de refus ne se lit que dans l'écran. **Enseignant de la séance** : une notification quand une absence de sa séance devient justifiée, jamais pour un dépôt ni un refus ; le texte nomme l'étudiant et la séance, jamais le motif ni le fichier. **Scolarité** : aucune pousse ; le site montre le nombre de dépôts à traiter | oui, la proposition (chef, 10 déc.) | lot 1 |
| 6 | **Délai de dépôt** | l'étudiant dépose **jusqu'à 15 jours** après la séance ; après un refus, **7 jours** de plus pour redéposer. Passé ce délai, l'absence reste « injustifiée, délai dépassé » et seule la scolarité peut encore la justifier (question 12) | oui, la proposition (chef, 10 déc.) | lot 1 |
| 7 | **Un dépôt couvre combien d'absences, et qui décide quoi ?** | un dépôt couvre **de 1 à 30 absences** de l'étudiant (un certificat d'une semaine) ; la scolarité décide **séance par séance** (cases cochées par défaut) avec **un seul motif** pour celles qu'elle refuse. Au plus **5 dépôts en attente** par étudiant | oui, la proposition (chef, 10 déc.) | lot 1 |
| 8 | **L'absence justifiée compte-t-elle dans le taux de présence ?** | **oui, le taux ne change pas** ; le bilan et l'export **ajoutent** deux nombres : absences justifiées et injustifiées. Rien n'efface une absence | oui, la proposition (chef, 10 déc.) | lot 1 |
| 9 | **L'étudiant écrit-il un texte ?** | **non** : aucun motif ni commentaire saisi par l'étudiant (un texte libre attire des détails de santé) ; le fichier suffit. Le seul texte libre est le **motif de refus** de la scolarité (300 caractères), lisible par l'étudiant seul, avec l'invite « n'écrivez aucun détail de santé » | oui, la proposition (chef, 10 déc.) | lot 1 |
| 10 | **Comment se lit le fichier ?** | **par le serveur, en flux, sans lien signé** : le serveur contrôle le droit, lit l'objet dans MinIO et le renvoie en pièce jointe (`no-store`, `nosniff`). Le lien de 5 minutes du motif actuel reste valable pour un devoir, pas pour un certificat. Coût : une fonction `lireObjet` de plus dans `stockage.js` (BIB), pour des fichiers de 5 Mo au plus | oui, la proposition (chef, 10 déc.) | lot 1 |
| 11 | **Qui, dans « la scolarité » ?** | seuls les comptes qui ont le rôle `scolarite` (droit nommé `justificatifs.traiter`). **Ni `direction`, ni `admin_systeme`.** Condition à l'activation : les comptes `admin` d'avant ADM-01 portent aujourd'hui les six rôles, donc `scolarite` ; l'école **répartit ses rôles** (ADM-01) avant de passer l'interrupteur, et la liste de contrôle d'activation le dit | oui, la proposition (chef, 10 déc.) | activation |
| 12 | **Dépôt à la place de l'étudiant (papier au guichet)** | **oui, lot 3** : la scolarité joint la photo ou le scan du papier remis, à la place de l'étudiant (colonne `depose_par`) ; sert l'étudiant sans téléphone (EP-18, A) | oui, la proposition (chef, 10 déc.) | lot 3 |
| 13 | **Joindre un fichier depuis le téléphone** | ajouter **`expo-document-picker`** (même famille que les paquets Expo de SDK 58 déjà présents ; **dépendance, donc au chef**), avec la taille de l'APK avant et après. Sans accord : photos seulement sur le téléphone, PDF depuis le site | oui, la proposition (chef, 10 déc.) | lot 2 |
| 14 | **Contrôle du contenu** | signature d'octets du type (comme les autres dépôts), plus, pour un PDF, **refus s'il contient un marqueur actif** (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/OpenAction`). **Pas d'antivirus** pendant le pilote (ClamAV est un service et une dépendance) : le fichier est téléchargé en pièce jointe, et seules les images s'affichent dans la page de la scolarité | oui, la proposition (chef, 10 déc.) | lot 1 |
| 15 | **Interrupteur et condition légale** | la fonction est **éteinte par défaut** (`JUSTIFICATIFS_ACTIFS` du serveur et de `shared/fonctions.js`, comme COU-02) ; elle ne s'allume qu'avec **l'accord écrit** de la question 11 de MOB-13 **et** la confirmation que le dossier de l'école couvre les certificats médicaux (données de santé : VSC-14 « conditionnel au dossier CNDP » suit la même logique). Un étudiant mineur inscrit : la question remonte avant | oui, la proposition (chef, 10 déc.) | activation |
| 16 | **Qui écrit la liste des absences ?** (au coordinateur) | **ce plan**, côté serveur : `GET /api/justificatifs/absences` rend les absences de l'étudiant avec leur état, sans la limite de 100 présences. La version C et les versions A et B lisent cette route au lieu de recalculer ; la ligne « calcul des absences au socle » de la décision du 9 déc. (lot 1 de MOB-13) devient une lecture de cette route | oui (coordinateur, 10 déc.) | lots 1 et 2 |
| 17 | **Numéro de migration** | **à demander au coordinateur** (aucun numéro n'est pris ici ; `0113` et plus sont libres au 10 déc.) ; une seule migration, additive | **0115**, réservée par le coordinateur le 10 déc. | lot 1 |

## 4. Solution

**Principe.** Une absence reste ce qu'elle est : **pas de ligne de présence**. Le justificatif est un dépôt de l'étudiant (un fichier) rattaché à une ou plusieurs de ses absences ; sa décision est portée par chaque rattachement. « Justifiée » n'est pas stocké sur la présence : c'est un **état lu** (un rattachement accepté sur cette séance et cet étudiant), calculé en un seul endroit, `services/absences/etatAbsence.js`, que tous les lecteurs appellent. Le statut « excusé » refusé le 15 oct. ne revient donc pas dans l'appel.

**L'absence, définie au serveur** : séance non annulée, date de l'école ≤ aujourd'hui, appel fermé, étudiant attendu (même règle que `etudiantsAttendus`), aucune ligne `Presences`. Si l'enseignant corrige ensuite la présence, l'absence disparaît ; le rattachement reste en base sans effet, et la liste de l'étudiant le dit (« présence corrigée »).

```mermaid
sequenceDiagram
    participant E as Étudiant (téléphone ou site)
    participant S as Serveur Planner
    participant M as MinIO (interne)
    participant C as Scolarité (site)
    participant P as Enseignant
    E->>S: GET /api/justificatifs/absences
    S-->>E: absences et états (à justifier, en attente, justifiée, refusée)
    E->>S: POST /api/justificatifs?seances=12,13 (corps brut : le fichier, sans nom)
    S->>S: droits, délai, absences de cet étudiant, type par signature, taille, marqueurs actifs
    S->>M: dépôt de l'objet (justificatifs/uuid), SHA-256 contrôlé
    S-->>E: 201 (dépôt en attente)
    C->>S: GET /api/justificatifs/file
    C->>S: GET /api/justificatifs/:id/fichier
    S->>M: lecture de l'objet
    S-->>C: flux en pièce jointe (journalisé : qui, quel dépôt)
    C->>S: POST /api/justificatifs/:id/decision { seances_acceptees, motif }
    S-->>E: notification neutre (accepté ou refusé)
    S-->>P: notification (absence justifiée), si acceptée
```

```mermaid
erDiagram
    Users ||--o{ JustificatifsAbsence : "id_user (étudiant)"
    JustificatifsAbsence ||--|{ JustificatifSeances : "id_justificatif"
    Affectation ||--o{ JustificatifSeances : "id_affectation"
    JustificatifsAbsence {
        int id_justificatif PK
        int id_user
        int depose_par
        string cle_objet "ecoles/ecole/justificatifs/uuid"
        string type_mime
        int taille
        char empreinte "SHA-256"
        enum statut "en_attente, traite"
        string motif_refus "300 car., si refus"
        int decide_par
        datetime decide_le
        datetime fichier_efface_le
    }
    JustificatifSeances {
        int id_justificatif
        int id_affectation
        int id_user
        bool accepte "null tant que non traité"
    }
```

**Droits** (droits nommés d'ADM-01, `habilitations/matrice.js`, jamais un rôle écrit en dur) :

| Droit | Rôles | Sert à |
|---|---|---|
| `justificatifs.deposer` | `etudiant` | voir ses absences, déposer, retirer, lire **son** fichier |
| `justificatifs.traiter` | `scolarite` | file, lecture du fichier, décision, dépôt au guichet |

Aucun autre rôle (`direction`, `admin_systeme`, `resp_pedagogique`, `enseignant`, `parent`) n'a ces droits. L'enseignant ne reçoit que l'**état** « justifiée » d'une absence de sa séance, sur la feuille d'appel du site. Un dépôt d'un autre étudiant répond **404** à un étudiant ; un rôle sans le droit reçoit **403** `DROIT_REQUIS`.

**Règles du serveur** (le client ne décide de rien) : l'étudiant ne dépose que pour **ses** absences, dans le délai (question 6), sans doublon (une absence a au plus un rattachement non refusé : contrainte unique `(id_user, id_affectation)`, un redépôt après refus reprend le rattachement) ; la décision est prise sous verrou de la ligne (deux membres de la scolarité qui décident ensemble : le second reçoit 409) ; un dépôt traité ne se modifie plus.

**Sécurité du fichier** (détail au § 7) : corps brut borné à 5 Mo, signature d'octets, marqueurs actifs d'un PDF, SHA-256 contrôlé à la réception par MinIO, clé aléatoire sans lien avec l'étudiant, nom de fichier jamais lu ni gardé (le fichier est servi sous `justificatif-<n>.<ext>`).

## 5. Fichiers créés ou modifiés

Aucun fichier n'est écrit par ce plan que ce document, la fiche de session et la ligne VSC-03 du module. Fichiers des lots, **à relire par le coordinateur contre les autres missions ouvertes** avant chaque lot (le § 2 de la fiche interdit `mobile/src/appel/**`, `mobile/src/auth/regles.js`, `edtEnseignant.js`, `emploiDuTempsRoutes.js` et `mobile/src/cache.js`, que ce plan ne touche pas).

**Lot 1 · serveur** (`feat/vsc-03a-serveur`)

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/<numéro réservé>-justificatifs-absence.js` | créé | deux tables, additif | 70 |
| `backend/models/justificatifs.js` | créé | `JustificatifAbsence`, `JustificatifSeance` | 60 |
| `backend/models/index.js`, `definitions.js` | modifiés | enregistrement et associations | + 6 |
| `backend/services/absences/etatAbsence.js` | créé | règle unique de l'absence et de son état (« justifiée » …) | 120 |
| `backend/services/absences/depot.js` | créé | liste des absences, dépôt, retrait, mes dépôts | 200 |
| `backend/services/absences/decision.js` | créé | file de la scolarité, décision sous verrou, notifications | 180 |
| `backend/services/absences/fichier.js` | créé | vérification (type, taille, marqueurs PDF), lecture en flux | 120 |
| `backend/services/absences/conservation.js` | créé | échéance, purge, effacement d'une personne | 90 |
| `backend/routes/justificatifRoutes.js` | créé | routes ci-dessous (contrôleur fin) | 140 |
| `backend/app.js` | modifié | montage de la route, derrière l'interrupteur | + 3 |
| `backend/services/bibliotheque/stockage.js` | modifié | domaine `justificatifs`, `lireObjet` | + 20 (123 → 143) |
| `backend/services/habilitations/matrice.js` | modifié | deux droits | + 4 |
| `backend/services/journalSecurite.js` | modifié | cinq événements | + 6 |
| `backend/services/presences/historique.js`, `appel.js` | modifiés | « justifiée » dans le bilan, l'export et la feuille d'appel (deux lignes qui appellent `etatAbsence`) ; `appel.js` a 283 lignes : le calcul vit dans le service neuf, pas dans lui | + 12 |
| `backend/services/desactivation/anonymisation.js` | modifié | effacer les justificatifs d'une personne anonymisée | + 3 |
| `backend/services/taches/periodiques.js` | modifié | purge quotidienne, sous verrou | + 12 |
| `backend/tests/integration/justificatifs*.test.js` | créés | droits, dépôt, décision, fichier, conservation (§ 8) | 3 × 200 |

**Routes** (toutes derrière `authenticateToken` ; interrupteur éteint : 404) :

| Route | Droit | Rôle de la route |
|---|---|---|
| `GET /api/justificatifs/absences?du=&au=` | `deposer` | mes absences et leur état |
| `POST /api/justificatifs?seances=12,13` | `deposer` | dépôt (corps brut), 201 |
| `GET /api/justificatifs/mes` | `deposer` | mes dépôts : état, motif de refus |
| `DELETE /api/justificatifs/:id` | `deposer` | retirer un dépôt en attente (efface le fichier) |
| `GET /api/justificatifs/:id/fichier` | `deposer` (le sien) ou `traiter` | le fichier, en flux, journalisé |
| `GET /api/justificatifs/file?statut=` | `traiter` | file de la scolarité, sans le fichier |
| `POST /api/justificatifs/:id/decision` | `traiter` | `{ seances_acceptees: [ids], motif }` |
| `POST /api/justificatifs/guichet?etudiant=&seances=` | `traiter` | dépôt à la place de l'étudiant (lot 3) |

**Lot 2 · téléphone** (`feat/vsc-03a-mobile`) : le socle et un **écran de référence** que chaque version (A, B, C) habille à sa façon, comme le lot 2 de MOB-13.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/justificatifs/regles.js` | créé | états, délais lus du serveur, choix des absences (pur, testé) | 80 |
| `mobile/src/justificatifs/api.js` | créé | appels de la § 5 ; envoi du fichier en corps brut ; **aucune file d'envoi** | 90 |
| `mobile/src/justificatifs/depot.js` | créé | choix de la photo ou du fichier, réduction (réutilise `stage/photo.js`, sans la modifier) | 90 |
| `mobile/src/app/absences/index.jsx`, `deposer.jsx` | créés | liste, dépôt | 2 × 200 |
| `mobile/src/justificatifs/textes.fr.js`, `.en.js` | créés | textes (`i18n.js` est déjà long : on n'y ajoute qu'une ligne d'import) | 2 × 80 |
| `mobile/src/alertes/liens.js` | modifié | la notification ouvre l'écran des absences | + 2 |
| `mobile/package.json`, `app.json` | modifiés **si** question 13 | `expo-document-picker`, texte d'autorisation | + 3 |
| `mobile/__tests__/justificatifs*.test.js` | créés | règles, API, dépôt | 3 × 120 |

**Lot 3 · site** (`feat/vsc-03a-site`) : `frontend/src/pages/gestion/Justificatifs.jsx` (file, décision, fichier), `frontend/src/pages/MesAbsences.jsx` (l'étudiant sans téléphone ; EP-18, A), `frontend/src/components/appel/LigneAppel.jsx` (pastille « justifiée »), `frontend/src/services/api.js`, textes `fr`, `en`, `ar`, entrée de menu. **Point d'attention** : le menu est en cours de refonte par UIX-14 ; le coordinateur dit au lot 3 où placer l'entrée.

## 6. Données et migration

**Module propriétaire : VSC.** Deux tables neuves, **rien n'est modifié** dans l'existant (`Presences`, `Affectation`, `Users` gardent leur forme) :

- `JustificatifsAbsence` : `id_justificatif`, `id_user` (l'étudiant), `depose_par` (l'étudiant, ou la scolarité au guichet), `cle_objet`, `type_mime`, `taille`, `empreinte`, `statut` (`en_attente`, `traite`), `motif_refus` (300 car., nul sans refus), `decide_par`, `decide_le`, `fichier_efface_le`, `createdAt`. **Aucune colonne de nom de fichier, de commentaire de l'étudiant ni de catégorie** (question 9) : ne pas stocker ce dont on n'a pas besoin.
- `JustificatifSeances` : `id_justificatif`, `id_affectation`, `id_user`, `accepte` (nul tant que le dépôt n'est pas traité). Unique `(id_user, id_affectation)`.
- Clés : le dépôt tombe avec l'étudiant (`ON DELETE CASCADE`) ; la scolarité qui a décidé passe à nul si son compte disparaît (`SET NULL`) ; une séance supprimée emporte son rattachement.

**Numéro** : à demander au coordinateur (question 17) ; le test de numéros distincts (#424) protège contre un doublon. **Étendre puis contracter** : la migration est purement additive, l'ancien code l'ignore ; le retour arrière retire les deux tables (rattachements d'abord). **Sur une base qui a déjà des données** : tables vides, aucune reprise. Les objets MinIO sont hors base : le retour arrière doit d'abord appeler la purge (`conservation.js`), sinon des fichiers restent sans ligne ; la procédure l'écrit.

**Orphelins.** Un arrêt du serveur entre le dépôt de l'objet et l'écriture de la ligne laisse un objet sans ligne (même risque que COU-02, accepté). La purge nocturne ne le voit pas ; le risque est noté au § 10.

## 7. Sécurité, isolation et exigences produit

**Donnée sensible.** Un justificatif peut être un certificat médical : donnée de santé d'une personne. Il vit sur l'installation de l'école, **jamais dans le dépôt, une issue, une capture ou un jeu d'essai** (exemples fictifs seulement, `scripts/verifier-neutre.mjs`). **Condition légale** (README § 6 et question 15) : aucune donnée réelle avant l'accord écrit du chef et la convention avec l'école ; ce plan ne dit pas si le cadre du pays de l'école autorise la collecte, il demande au chef de le faire confirmer.

**Isolation** (D-01 : une installation par école ; PLA-02) : la clé d'objet porte le préfixe de l'école ; une clé hors préfixe répond 404 (`estDeLEcole`). Aucune route n'accepte une clé, un chemin ou un nom du client : la clé vient de la ligne.

**Contrôles toujours actifs** (EP-14) : aucun réglage n'éteint la vérification du fichier ni le contrôle du droit ; l'interrupteur de la fonction ferme tout, il n'en ouvre qu'une partie.

**Ce qui ne va jamais dans un journal.** Ni nom de fichier (on n'en reçoit pas), ni motif, ni contenu, ni mot « médical » : le journal de sécurité garde `justificatif_depose`, `justificatif_decide`, `justificatif_lu`, `justificatif_retire`, `justificatifs_purges` avec **des numéros et des nombres seulement**. La lecture du fichier par la scolarité est journalisée (qui, quel dépôt, quand) : c'est la preuve de qui a lu. Les erreurs ne citent pas le fichier. Un test fouille le journal et les sorties du serveur après un parcours complet et échoue sur un nom de fichier ou un motif.

**Aucun envoi hors de l'installation** (EP-13) : le serveur lit MinIO par le réseau interne ; **aucun lien signé** pour ce domaine ; aucune requête sortante n'est ajoutée à la liste de QUA-09. Une pousse part par Expo comme les autres notifications, avec le texte générique par défaut, et le texte de ces notifications n'a aucune donnée de santé même en mode complet.

**Le fichier servi** : `Content-Disposition: attachment`, nom `justificatif-<n>.<ext>`, `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`. Sur le site, seules les **images** s'affichent dans la page (blob), le PDF se télécharge. CSRF : le dépôt depuis le site passe la même protection que les autres écritures.

**Abus.** Au plus 5 dépôts en attente et 30 absences par dépôt (question 7) ; débit limité par la limite d'API existante, plus 10 dépôts par heure et par compte ; corps limité à 5 Mo + 1 Ko, refusé en 413 avant lecture.

**Sauvegardes.** Un fichier purgé reste dans les **sauvegardes** jusqu'à leur rotation : EXP (sauvegarde de MinIO) doit annoncer une rétention plus courte que la garde de la question 3, ou le chef accepte l'écart. Même remarque pour l'**export complet d'une école** (PLA-12) : à décider avant lui. Hors périmètre de ce plan, noté pour EXP et PLA.

**Mineurs.** Le pilote est au supérieur. Un étudiant mineur inscrit remonte au chef avant l'activation (MOB-13 § 7).

**EP concernées.**

| EP | Application |
|---|---|
| EP-3, EP-19 | l'écran est une liste et un envoi ; aucune bibliothèque lourde ; la page du site ≤ 200 Ko transférés et l'ouverture du téléphone mesurées et écrites dans chaque PR |
| EP-4 | un refus **dit pourquoi** (le motif de la scolarité est obligatoire) et ce qui reste possible (redéposer dans les 7 jours) |
| EP-6 | l'enseignant ne saisit rien de plus : il reçoit l'état |
| EP-11, EP-16 | textes en français, anglais et arabe sur le site ; français et anglais sur le téléphone, qui n'a pas encore l'arabe complet ; erreurs du serveur traduites |
| EP-12 | export complet : voir « Sauvegardes » |
| EP-15 | toutes les routes exigent une connexion ; aucune n'entre dans la liste des routes ouvertes |
| RI-03, RI-20, RI-27 | les états (à justifier, en attente, justifiée, refusée) ont une icône et un texte, jamais la couleur seule ; chargement, échec, liste vide et aucun résultat sont distincts |
| RI-07 | « Retirer le justificatif » est une confirmation à verbes (l'effacement du fichier est irréversible) ; le dépôt, lui, ne se confirme pas |

## 7 bis. Ce que disent les études

Public servi d'abord : le **supérieur** (étape 3, une seule école, D-01). Rien n'est écrit en dur : ni délai, ni durée, ni pays ; l'heure et la date viennent de l'école (`aujourdhui()`). Les durées (questions 3 et 6) sont des constantes nommées que l'école pourra régler plus tard sans changer le code.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **N3** | `14-reprendre-et-depasser.md` (poids affiché, reprise après coupure) | **appliquée en partie** | le poids du fichier s'affiche dans la file de la scolarité avant l'ouverture ; la **reprise** est écartée : un fichier de 5 Mo au plus, lu en flux, se relit en entier |
| **R9, N2** | idem (envoi différé hors ligne) | **écartée** | l'appel hors ligne se rejoue sans risque ; un fichier de santé qui attendrait dans une file d'envoi du téléphone est une copie de plus. L'envoi attend le réseau, l'écran le dit, l'étudiant garde son choix à l'écran ; il n'y a aucune file en arrière-plan |
| **M11, M12** | idem (application lente ou lourde) | appliquée | l'écran n'ajoute aucune dépendance lourde ; poids de l'APK noté si `expo-document-picker` est accepté (question 13) |
| QUA-09 | `docs/conception/qualite/qua-09-envois-sortants.md` | appliquée | aucune ligne nouvelle (§ 7) |
| `07-comparatif-odoo.md` l. 62, `10-comparatif-openeducat-planner.md` l. 48 | parité (justificatifs de VSC-03) | appliquée | c'est la part « justificatifs » de la parité, sans la part des parents |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un étudiant sans téléphone ni ordinateur** | il remet son papier à la scolarité, qui **dépose à sa place** (question 12, lot 3) ; l'étudiant qui a seulement un ordinateur ou un téléphone prêté utilise la page du site | test : le dépôt au guichet porte `depose_par` ≠ `id_user` et suit les mêmes règles de fichier |
| **B. Connexion lente (Slow 3G) ou coupée** | la photo est réduite sur le téléphone (moins de 2 Mo) avant l'envoi, qui attend le réseau et le dit ; rien n'est envoyé en arrière-plan ; **la liste des absences ne se lit pas hors ligne** dans ce plan (le cache du téléphone est le lot 1 de MOB-13 : `mobile/src/cache.js`, non touché ici) ; au retour du réseau l'étudiant relance l'envoi, un seul geste | test de l'écran sans réseau : message clair, choix conservé ; poids de l'écran écrit dans la PR |
| **C. Ce qu'a l'école** | ni projecteur ni imprimante requis ; la scolarité lit à l'écran ; la liste d'appel imprimée (M-1) peut porter la mention « justifiée » | test : l'impression de l'appel garde la pastille (lot 3) |

Aucun pays supposé : aucune devise, aucun fuseau, aucun outil de l'État écrit en dur.

## 8. Tests

**Droits** (intégration, une base MySQL, comptes de test fictifs) — c'est le cœur du lot 1 :

| Cas | Attendu |
|---|---|
| étudiant A lit le fichier de B | 404 |
| étudiant A dépose pour une absence de B | 404 |
| étudiant dépose pour une séance où il était présent, en retard, à venir, annulée, ou dont l'appel n'est pas fermé | refusé (400) |
| enseignant (même de la séance) lit le fichier, la file, ou décide | 403 `DROIT_REQUIS` |
| `direction`, `admin_systeme`, `resp_pedagogique`, `comptabilite`, `resp_salles` : file, fichier, décision | 403 |
| compte sans rôle, sans connexion | 403, 401 |
| `scolarite` : file, fichier, décision | 200 ; le fichier est journalisé |
| `scolarite` sans double authentification (rôle du personnel) | refus par le contrôle d'accès existant |
| compte `admin` d'avant ADM-01 | **test qui documente** le comportement (accès tant que les rôles ne sont pas répartis) |
| fonction éteinte | 404 partout |

**Fichier** : un exécutable renommé en `.pdf`, un PDF avec `/JavaScript`, un fichier vide, un fichier de 5 Mo + 1 octet, un type hors liste, un corps tronqué, une clé forgée hors du préfixe de l'école. **Journaux** : aucun nom de fichier ni motif dans le journal de sécurité ni dans la sortie du serveur après un parcours complet. **Décision** : acceptation partielle, refus sans motif (400), double décision simultanée (un seul 200, l'autre 409), décision sur un dépôt retiré. **Effets** : absence acceptée → `justifiée` dans le bilan, l'export CSV et la feuille d'appel, avec le **taux inchangé** (question 8) ; présence corrigée ensuite par l'enseignant → plus d'absence ; refus → reste injustifiée, motif lu par l'étudiant seul, **absent** de la liste de l'enseignant. **Notifications** : le texte ne contient ni motif, ni fichier ; l'enseignant n'est prévenu que d'une acceptation ; une seule notification par décision et par personne. **Conservation** : l'objet part avant la ligne ; une panne MinIO laisse la ligne ; l'échéance se compte comme la question 3 ; l'anonymisation d'un étudiant efface fichier et rattachements. **Régression** : un test fige chaque correctif trouvé au fil des lots.

**Téléphone** : règles pures (états, délais, choix des absences), envoi sans réseau, photo trop lourde, refus du serveur (la saisie est gardée, RI-32). **Site** : parcours de la scolarité (file, ouvrir, accepter une séance sur trois, refuser avec motif), axe-core sans violation, texte en `dir="rtl"`. **Vérifier avant chaque PR** : `npm run test:integration` du serveur, `npm test` du téléphone et du site, `verifier-neutre`, `verifier-ton`.

## 9. Étapes de livraison

1. **Ce plan**, commité seul ; réponses du chef aux questions 1 à 15 ; numéro de migration réservé par le coordinateur (17) ; **visa du chef**.
2. **Lot 1 · serveur** (taille M) : migration, services, routes, droits, journaux, lecteurs, purge, tests de droits. Fonction éteinte. Condition : la décision du coordinateur sur la liste des absences (question 16).
3. **Lot 2 · téléphone** (M) et **lot 3 · site** (M) **en parallèle**, après le lot 1. Le lot 2 dépend de la question 13 pour les PDF ; le lot 3 de l'entrée de menu (UIX-14).
4. **Activation** : liste de contrôle écrite dans la fiche du lot 3, signée par le chef (accord légal, rôles répartis, MinIO configuré, sauvegardes, interrupteurs du serveur et du site).
5. Une **fiche de session** à chaque lot ; `suivi.md` et `decisions.md` tenus par le coordinateur.

Taille totale estimée : **L** (trois lots M), à confirmer par le coordinateur ; la fiche de mission attendait M pour la fonction.

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Un fichier de santé lu par quelqu'un qui n'en a pas le droit | trois barrières : droit nommé sur la route, contrôle d'appartenance dans le service, préfixe d'école sur la clé ; **aucun lien public** ; lecture journalisée ; tests de droits |
| Les administrateurs d'avant ADM-01 portent le rôle `scolarite` | prérequis d'activation (question 11) et test qui documente |
| Nom de fichier ou motif écrit dans un journal | on ne reçoit pas le nom ; aucune requête n'en porte ; test de fuite sur les journaux |
| Fichier malveillant déposé (PDF actif, image piégée) | signature, marqueurs actifs refusés, pièce jointe sans affichage en ligne pour les PDF, `sandbox`, `nosniff` ; pas d'antivirus (question 14) : risque accepté pour le pilote et dit au chef |
| Objet orphelin après un arrêt du serveur | rare ; rattrapé à la main (liste des objets sans ligne) ; une tâche de balayage est un lot à part si le chef le veut |
| Fichier encore dans les sauvegardes après sa purge | rétention des sauvegardes alignée sur la garde (EXP) ou écart accepté par écrit |
| Conflit avec les autres lots du mobile (`donnees.js`, `i18n.js`, menu) | périmètre du § 5 relu par le coordinateur ; textes dans des fichiers neufs ; une seule ligne d'import dans `i18n.js` |
| Les versions A, B et C recalculent chacune les absences | question 16 : une seule route, les trois la lisent |
| Message d'erreur de MinIO non configuré dit « La Bibliothèque » (`stockage.js`) | texte rendu général dans le même lot (« Le stockage des fichiers ») |

**Retour arrière.** L'interrupteur éteint tout sans perdre de donnée. Un lot se retire seul : le lot 1 par la purge puis le retour arrière de la migration (§ 6) ; les lots 2 et 3 par retrait des écrans (les versions A, B, C n'en dépendent pas pour démarrer).

## 11. Hors périmètre

- La part des **parents** de VSC-03 (prévenir la famille, saisie déléguée par un parent) : après VSC-02 et COM-01.
- Le **téléphone de la scolarité** (MOB-10) et tout écran de la scolarité hors du site.
- Un **antivirus**, le balayage des objets orphelins, le **chiffrement applicatif** des fichiers au repos (le disque de MinIO est celui de l'installation ; à confirmer par EXP).
- Une **catégorie** de justificatif (maladie, famille…) et un texte de l'étudiant (question 9).
- L'**export vers l'État** de l'absence justifiée (ETA-02) : il lira `etatAbsence.js`, sans le fichier.
- La **lecture hors ligne** des absences (cache du téléphone, lot 1 de MOB-13).
- L'affichage de « justifiée » sur l'écran d'appel du **téléphone** de l'enseignant (`mobile/src/appel/**`, lots 2 et 3 de MOB-13) : le lot 3 de ce plan le fait sur le site ; le téléphone le reprendra après ces lots.
