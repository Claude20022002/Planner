# FOR-01 · Sessions, cohortes, conventions, convocations — conception

| | |
|---|---|
| Module | [FOR](../../plan/modules/FOR-formation-continue.md) · chantier ouvert le 2026-12-06 |
| Branche | `doc/for-01-stages-edt` |
| Rédigé par | session Planner, le 2026-12-06 |
| **Validé** | en attente — fonction **L avec migration** : le chef tranche, pas le coordinateur |
| Migration proposée | **0107** (0106 est prise par STA-02 lot 2, branche `doc/sta-02-lot2` ; 0103 à 0105 sont sur `main`) |

**Nature de ce document** : conception seule, aucun code. FOR-01 dépend de MOT-05, en cours de conception dans une autre session ; le code attend MOT-05 et les réponses du § 3. Ce plan dit donc ce qui est **tranché** ici, ce qui **appartient au chef**, et pourquoi il n'y a pas de code.

## 1. Objet et critère de « terminé »

Le module FOR existe pour une phrase : **la preuve conditionne le paiement**. Une feuille de présence incomplète bloque le remboursement d'un financeur. La preuve elle-même vient en FOR-02 (émargement signé) et FOR-03 (dossiers et factures). FOR-01 construit les **quatre objets sur lesquels la preuve s'accroche** :

1. la **session de formation**, qui est datée et qui n'est pas une année ;
2. la **cohorte**, qui dit qui suit cette session ;
3. la **convention de formation**, qui dit ce que l'apprenant et le payeur ont accepté, pour quel prix ;
4. la **convocation**, qui dit que la personne a été appelée, et qui le prouve.

Le critère de « terminé » du module s'applique donc à FOR-01 en cinq vérifications mesurables :

| N° | Ce qui doit être vrai à la fin | Comment on le vérifie |
|---|---|---|
| 1 | **Une session se crée sans année scolaire et sans groupe** : ni `AnneesUniversitaires`, ni `Groupe`, ni `Filiere` ne sont touchés ; une session du 15 novembre au 20 décembre reste lisible et intacte après le changement d'année active (EP-8) | test d'intégration : session créée, année active changée, session relue à l'identique ; aucun `INSERT` dans `AnneesUniversitaires` |
| 2 | **Une personne, une inscription** : le même apprenant ne peut pas entrer deux fois dans la même cohorte, et son nom n'est jamais ressaisi dans la convention ni dans la convocation | contrainte `UNIQUE (id_cohorte, id_user)` ; test d'intégration du doublon refusé ; la convention et la convocation lisent l'inscription |
| 3 | **Aucune convention sans prix ni devise** : une convention de formation sans montant est refusée (400), parce que c'est ce que le financeur paie | test unitaire + test d'intégration |
| 4 | **Une convention signée ne se modifie plus** (409), et une convocation émise garde le texte qu'elle avait | même règle que STA-02 lot 1, testée ; le contenu de la convocation est figé à l'émission |
| 5 | **Aucune convocation sans trace** : l'écran ne compte comme « convoquée » qu'une convocation qui a au moins un envoi réussi ou une remise marquée | test d'intégration ; compteur « 18 convoqués, 2 restants » |
| 6 | **Mesure EP-17** : convoquer 20 inscrits prend un geste, et le temps et les clics sont écrits dans la PR | chronomètre + compteur de clics, comparé à une ressaisie dans un tableur |

Les seuils (temps, poids d'écran) sont **proposés** au § 10 et au § 12 ; ils n'entrent dans le critère qu'une fois le chef d'accord.

## 2. Ce qui existe

### 2.1 Ce sur quoi FOR-01 s'appuie

| Ce qui existe | Où | Ce que FOR-01 en fait |
|---|---|---|
| Année universitaire (libellé unique, dates, `active`) et périodes S1/S2 | `backend/models/AnneeUniversitaire.js`, `backend/models/Periode.js` (à ADM) | **rien** : une session porte ses dates et n'y touche pas |
| Groupes emboîtés `promotion` → `td` → `tp` | `backend/models/Groupe.js`, `backend/config/referentiel.js:65` (`NIVEAUX_GROUPE`), `:102` (`RANG_TYPE_GROUPE`) | **rien** : FOR ne crée pas de `Groupe` (§ 4 et question 1) |
| Appartenance d'un étudiant à un groupe | `backend/models/Appartenir.js` | **rien** : l'inscription de formation est une autre table |
| Étudiant (`numero_etudiant` et `niveau` obligatoires) | `backend/models/Etudiant.js` | à trancher (question 2) : l'apprenant de formation continue a-t-il une fiche `Etudiant` ? |
| Comptes et rôles (un seul rôle : `admin`, `enseignant`, `etudiant`) | `backend/models/Users.js` | l'apprenant est un compte (§ 4), avec le rôle `etudiant` |
| Séance planifiée (`id_cours`, `id_groupe`, `id_user_enseignant` obligatoires) | `backend/models/Affectation.js` | la séance reste à EDT ; FOR-01 n'en crée aucune (§ 7) |
| Appel, présences, visas | `backend/models/Presence.js`, `AppelSeance.js`, `VisaSeance.js`, `backend/services/presences/` (11 fichiers) | **rien** : l'émargement de formation est FOR-02, et il n'est pas `Presence` (§ 7.4) |
| Conventions de stage : 4 états, signature qui fige, motif de refus, 404 hors droits | `backend/models/stages.js:131`, `backend/migrations/0105-conventions-stage.js`, `backend/services/stages/conventions.js`, `shared/conventionsStage.js` | la **machine à états** est réutilisée ; les parties, le prix et la preuve divergent (§ 5) |
| Devises et règle « aucune devise sans montant » | `shared/offresStage.js:33` (`DEVISES`), `:108`, `backend/models/OffreStage.js:26-28` | réutilisées telles quelles (§ 5.4) |
| Trace d'un envoi | `backend/models/EnvoiEdt.js` (`envoye_le`, `nb_destinataires`, `id_user_publication`), `backend/services/calendrier/envoiEdt.js` (Notification + push + `sendEmail`) | le patron de la trace de convocation (§ 6) |
| Régime de grille `continue` | `backend/config/referentiel.js:45` (`REGIMES`), `backend/models/Creneau.js`, `frontend/src/i18n/fr.js:2203` | les séances d'une session se placent sur les créneaux du régime `continue` (§ 7.1) |
| Profil « école privée et centre de formation » du moteur | `docs/conception/moteur-planification/catalogue/profils.md` (« Groupe de formation », « sessions longues », « Par sessions datées ») | c'est la description de FOR côté moteur ; FOR-01 n'invente rien |
| Ce que STA-02 lot 2 attend de FOR | `docs/conception/stages/sta-02-presence-jalons.md` § 11 | renvoi : depuis le 6 déc., la présence en entreprise est autonome et FOR-01 n'est pas sa porte |

### 2.2 Ce qui gêne

- **Le mot « session » est déjà pris cinq fois** : `SessionExamen` (EDT), `SessionCandidature` (INS-01, migration 0095 réservée), `GenerationSession` (Studio), `sessionsJeu` (jeux), et `session` au sens « session de connexion » (`AuthSession`). Une sixième table nommée `Sessions` serait illisible.
- **Le mot « promotion » est déjà pris** : `Groupe.type_groupe = "promotion"`. Une promotion de formation qui ne contiendrait pas la même chose ferait deux structures du même nom.
- **`Groupe` exige une filière, une année scolaire et un niveau** (`Groupe.js`) : une session de trois semaines en mars n'a ni l'un ni l'autre. C'est le fond du sujet : « une session n'est pas une année ».
- **`Etudiant` exige `numero_etudiant` et `niveau`** ; un apprenant de formation continue n'a pas toujours les deux au sens scolaire. Cela touche VSC : c'est une question, pas une décision d'agent (question 2).
- **Aucune devise n'est réglée sur l'école** (`ConfigurationEtablissement` n'a pas de colonne devise ; la devise existe seulement sur une offre de stage). FOR-01 reprend donc la règle de l'offre : la devise accompagne le montant, choisie dans la liste `DEVISES`.
- **Rien n'existe pour convoquer** : `Notification`, `services/push.js` et `utils/sendEmail.js` savent envoyer, `EnvoiEdt` sait garder une trace, mais il n'y a aucune preuve d'envoi adressée à une personne.

## 3. Questions au chef

Chacune avec sa recommandation et son coût. Les questions 1, 2 et 5 touchent le schéma partagé entre modules : elles reviennent au chef, pas au coordinateur.

| N° | Question | Recommandation | Coût (et alternative) | Réponse du chef |
|---|---|---|---|---|
| 1 | **La cohorte se projette-t-elle en `Groupe` EDT ?** Une séance est une `Affectation`, qui exige un `id_groupe` (`Affectation.js`). Une session de formation a donc besoin d'un groupe pour être planifiée. | **Oui, plus tard et par un contrat écrit** : un `type_groupe` nouveau (par exemple `session`), posé par EDT/MOT, alimenté par les inscriptions de la cohorte. FOR-01 n'en dépend pas : une session sans séance planifiée est une session valide. | **M** côté EDT/MOT (une valeur de nomenclature, un cas dans `RANG_TYPE_GROUPE`, un profil de solveur, des tests) + un lot EDT séparé. Alternative écartée : des séances propres à FOR (table `SeancesFormation`) — **L ou XL**, car il faudrait refaire la grille, les conflits de salle, les reports, le PDF et l'appel. | |
| 2 | **L'apprenant de formation continue a-t-il un compte `Users` ?** `Users` exige `identifiant` et `password_hash` ; `Etudiant` exige `numero_etudiant` et `niveau`. | **Oui, un compte ordinaire, rôle `etudiant`**, créé par l'administration comme les autres (identifiant donné par l'école, mot de passe à choisir). Sans compte, FOR-02 (signature de présence) et la lecture de sa convocation n'ont pas de destinataire. | **S** ici (l'inscription pointe `Users`) + une ligne à écrire dans VSC pour accepter un apprenant hors cursus. Alternative : des personnes sans compte, comme le tuteur de stage — **M**, et tout passe par l'administration, ce qui contredit « l'étudiant signe sa présence ». | |
| 3 | **Prix et rétractation** : où vivent-ils ? | **Dans la convention** : `prix` + `devise` (règle de l'offre de stage, aucune devise par défaut), et un **délai de rétractation en jours réglé par l'école** (0 = pas de mention) avec un texte de conditions libre écrit par l'école. Aucun délai légal, aucun pays en dur (EP-5, M17). | **S** (2 réglages + 2 colonnes). Alternative : attendre FIN-01 — **0** maintenant, mais une convention qui ne dit pas le prix n'est pas une convention de formation. | |
| 4 | **Qui signe la convention, et sous quelle forme ?** | **L'administration constate la signature manuscrite** : dépôt par l'apprenant, puis signature de l'administration, avec le **nom du signataire du payeur** et la date posée par le serveur. Pas de signature électronique : DOC-01 l'écarte explicitement de son périmètre. | **0** (deux colonnes). Alternative : un lien signé pour l'apprenant, comme le tuteur de STA-02 lot 2 — **M**, et une preuve de plus à défendre devant un financeur. | |
| 5 | **Une session peut-elle exister sans filière ?** (formation sur mesure pour une entreprise) | **Oui** : `intitule` obligatoire, `id_filiere` facultatif (FK `SET NULL`). L'intitulé est la vérité, la filière n'est qu'un rangement. | **0** (une colonne facultative). Alternative : filière obligatoire — **0** aussi, mais une école doit créer une filière pour une formation de deux jours. | |
| 6 | **Qui convoque ?** | **L'administration, et le responsable de session** (un enseignant désigné sur la session). | **S** (une colonne `responsable_id_user` + une garde). Alternative : administration seule — **0**, mais le formateur dépend du secrétariat. | |
| 7 | **Numéro de migration** | **0107**, réservé auprès du coordinateur (0106 est prise par STA-02 lot 2 ; `suivi.md` dit encore « 0101 et plus libres », c'est faux depuis 0103). | **0**. | |
| 8 | **Une convocation d'entrée suffit-elle, ou faut-il convoquer à chaque séance ?** | **Une convocation d'entrée, versionnée.** Les séances se lisent dans l'emploi du temps ; l'émargement est FOR-02. | **0**. Alternative : une convocation par séance — **L**, et un doublon de l'emploi du temps. | |
| 9 | **Combien d'heures la convention promet-elle avant que les séances soient planifiées ?** | **Le volume horaire prévu de la session, figé à la signature.** L'écart constaté par FOR-02 s'affiche ; il ne réécrit pas une convention signée. | **0**. Alternative : attendre les séances — **M** de dépendance à l'EDT, et FOR-01 ne pourrait pas exister seul. | |
| 10 | **Le mot « promotion » dans les écrans** | **Interdit** : c'est déjà un `Groupe`. Si l'école y tient, c'est un **libellé libre de session**, pas une structure. | **0**. | |

## 4. Vocabulaire tranché

Quatre mots, un seul sens chacun, et ce que chacun contient.

### 4.1 Session de formation

- **Ce qu'elle est** : une offre de formation datée — un intitulé, un objet, une modalité (présentiel, distanciel, hybride), un lieu, une date de début et de fin, un volume horaire prévu, un prix et une devise, une capacité, un état.
- **Ce qu'elle contient** : des cohortes (1 à n), donc des inscriptions, donc des conventions et des convocations (§ 5 et § 6). Elle ne contient pas d'apprenant directement : c'est la cohorte qui les porte, pour qu'une session du soir et une session du matin ne se mélangent pas.
- **Ce qui dure** : ses dates, et son objet figé à l'ouverture. Une session close ne se modifie plus que par la correction d'une faute, tracée.
- **Ce qui se renouvelle** : **rien**. Une session reconduite est **une nouvelle session** : identifiant neuf, code neuf, aucune convention, aucun inscrit. Le geste « Reconduire » recopie l'intitulé, l'objet, le volume horaire et le prix, décale les dates, et laisse les cohortes vides. Rien ne se transmet silencieusement de l'ancienne à la nouvelle.
- **Ce qu'elle n'est pas** : une année universitaire (elle porte ses dates, elle traverse le passage d'année sans rien perdre) ; une période S1/S2 ; un `Groupe` ; une session d'examen ; une session de candidature (INS).

### 4.2 Cohorte

- **Ce qu'elle est** : le groupe d'apprenants d'**une** session qui suit les mêmes séances. « Cohorte du soir », « cohorte entreprise A » : deux cohortes d'une même session.
- **Ce qu'elle contient** : les inscriptions.
- **Ce qui dure** : la durée de la session, et pas au-delà. Une cohorte naît et meurt avec sa session.
- **Ce qui se renouvelle** : rien ; la session suivante a ses propres cohortes, vides au départ.
- **Ce qu'elle n'est pas** : un `Groupe` EDT — pas de promotion parente, pas de TD/TP, pas d'année scolaire, pas de génération d'emploi du temps. Le passage au monde EDT est un contrat explicite (question 1), jamais un effet de bord.

### 4.3 Promotion

- **Sens unique dans Planner** : `Groupe.type_groupe = "promotion"`, le groupe racine d'une filière pour une année (`referentiel.js:65` et `:102`). Un cours de promotion contient ses TD et ses TP.
- **Dans FOR** : le mot n'est **pas** un nom d'objet, ni une colonne, ni une clé. Si l'école dit « la promotion 2027 », c'est un libellé libre de session (`libelle_promotion`, 80 caractères, facultatif), affiché tel quel et jamais utilisé pour calculer quoi que ce soit.

### 4.4 Groupe

- **Sens unique** : le `Groupe` d'EDT (promotion, TD, TP), rattaché à une filière et à une année scolaire.
- **Dans FOR** : jamais créé, jamais nommé. Une cohorte n'est pas un groupe, et l'écran de FOR ne dit jamais « groupe » : il dit « cohorte », puis « séances » quand elles existeront.

### 4.5 Les noms dans le code

Une table, un nom qui ne se confond avec rien : `SessionsFormation`, `CohortesFormation`, `InscriptionsFormation`, `ConventionsFormation`, `Convocations`, `EnvoisConvocation`. Dans l'interface, on écrit « session de formation », jamais « session » seule.

```mermaid
erDiagram
    SESSIONS_FORMATION ||--o{ COHORTES_FORMATION : "contient"
    COHORTES_FORMATION ||--o{ INSCRIPTIONS_FORMATION : "inscrit"
    INSCRIPTIONS_FORMATION ||--|| CONVENTIONS_FORMATION : "engage"
    INSCRIPTIONS_FORMATION ||--o{ CONVOCATIONS : "appelle"
    CONVOCATIONS ||--o{ ENVOIS_CONVOCATION : "prouve l'envoi"
    USERS ||--o{ INSCRIPTIONS_FORMATION : "apprenant"
    FILIERE ||--o{ SESSIONS_FORMATION : "range"
    USERS ||--o{ SESSIONS_FORMATION : "responsable"
    SESSIONS_FORMATION {
        int id_session PK
        string code UK
        date date_debut
        date date_fin
        int volume_heures
        decimal prix
        char devise
        enum etat
    }
    COHORTES_FORMATION {
        int id_cohorte PK
        string nom
        int effectif_max
    }
    INSCRIPTIONS_FORMATION {
        int id_inscription PK
        enum etat
        date inscrit_le
    }
    CONVENTIONS_FORMATION {
        int id_convention_formation PK
        enum statut
        enum payeur_type
        decimal prix
        char devise
        int retractation_jours
        date signee_le
    }
    CONVOCATIONS {
        int id_convocation PK
        int version
        date emise_le
        date date_debut
        string lieu
    }
    ENVOIS_CONVOCATION {
        int id_envoi_convocation PK
        enum canal
        datetime envoye_le
        enum resultat
    }
```

## 5. La convention de formation, comparée à celle du stage

La convention de stage est livrée (STA-02 lot 1, `ConventionsStage`, migration 0105). La tentation est de l'élargir. Ce plan dit exactement ce qui se reprend, ce qui se règle, et ce qui doit diverger.

### 5.1 Élément par élément

| Élément | `ConventionsStage` (0105) | Convention de formation | Statut |
|---|---|---|---|
| Parties | trois : l'école (implicite), l'entreprise, l'apprenant | trois à quatre : l'organisme (implicite), l'apprenant, **le payeur** (l'apprenant lui-même, une entreprise, un financeur) et le contact du payeur | **diverge** : `payeur_type` + contact libre ; FOR-03 remplacera le contact par un financeur |
| Objet | `poste` (2-150) et `missions` (20-2 000) | la **session** (`id_session`) et son volume horaire ; l'intitulé est recopié | **diverge** : l'objet d'une formation n'est pas une mission |
| Durée | `date_debut`/`date_fin` libres, 366 jours au plus (`CONVENTION_STAGE.dureeMaxJours`) | recopiées de la session à la création, bornées par la session ; 1 095 jours au plus, comme garde-fou de frappe | **paramétrée** (même contrôle, autre borne) + **diverge** (la source est la session, pas la saisie) |
| Prix | aucun (la gratification vit sur l'offre, `OffreStage.gratification`) | `prix` + `devise`, obligatoires ; « aucune devise par défaut, aucune devise sans montant » (`shared/offresStage.js:108`) | **diverge** : c'est l'objet même d'une convention de formation |
| Rétractation | aucune | `retractation_jours` (copié du réglage de l'école à la création) + `conditions` (texte libre de l'école) | **diverge** : aucun délai légal en dur (EP-5) |
| Signature | dépôt par l'apprenant, signature par l'administration, `signee_le` posée par le serveur, tout changement ensuite refusé (409) | identique, **plus** `signataire_nom` : qui signe pour le payeur | **réutilisée** pour la machine ; **diverge** pour la preuve |
| États | `brouillon`, `deposee`, `signee`, `refusee` | identiques | **réutilisée** |
| Motif de refus | 5 à 300 caractères, obligatoire | identique | **réutilisée** |
| 404 hors de ses droits | un apprenant ne lit jamais la convention d'un autre | identique | **réutilisée** |
| PDF signé | non : c'est DOC | non : c'est DOC | **réutilisée** (même renvoi, même raison) |

### 5.2 Ce qui se réutilise, sans le réécrire

1. **La machine à états** : quatre états, `estModifiable` (brouillon ou refusée), `dateValide`, `dureeEnJours`, `verifierMotifRefus`, l'immuabilité après signature, les dates posées par le serveur. Aujourd'hui dans `shared/conventionsStage.js` ; demain dans `shared/conventions.js`, que `conventionsStage.js` réexporte — **aucun appelant ne change**, aucun test ne change.
2. **Le service, les routes et l'écran** : même découpage (`services/<module>/conventions.js`, routeur, page), mêmes codes (400 `CONVENTION_INVALIDE`, 409 `CONVENTION_SIGNEE`, 404 hors droits), même journalisation.
3. **La règle de la devise** : `DEVISES` et « pas de devise sans montant ». La liste déménage de `shared/offresStage.js` vers `shared/devises.js`, réexportée à l'identique par `offresStage.js` (renommage sans effet, aucun test STA modifié).

### 5.3 Ce qui se paramètre

- **Les bornes** : un jeu `CONVENTION_FORMATION` de la même forme que `CONVENTION_STAGE` (longueurs, bornes de prix, borne de durée), dans le fichier partagé.
- **Le délai de rétractation** et le **texte des conditions** : réglés par l'école, recopiés dans la convention à sa création — un réglage changé demain ne réécrit pas une convention signée hier.

### 5.4 Ce qui doit diverger, et pourquoi

1. **Les parties.** Un stage engage une entreprise qui accueille ; une formation engage quelqu'un qui paie, qui n'est pas toujours celui qui suit. Un financeur n'a pas de convention de stage ; il a un payeur, un prix et un échéancier (FOR-03).
2. **L'objet.** Une convention de formation promet une session, un volume horaire et un programme ; pas un poste et des missions.
3. **Le prix.** C'est la raison d'être du document. Sans prix, la convention ne sert à rien pour un financeur ; or `ConventionsStage` n'en a pas, volontairement.
4. **La rétractation.** Un stage ne se rétracte pas ; une formation vendue à un particulier, souvent. Le délai est une règle de l'école, pas de Planner.
5. **La signature.** Au stage, l'école signe seule. À la formation, le payeur (souvent une entreprise) doit apparaître comme signataire : sans son nom, la preuve est incomplète devant un financeur.

**Et ce qu'on ne fait pas** : élargir `ConventionsStage`. Une table a un seul module propriétaire ; `ConventionsStage` appartient à STA. Y ajouter des colonnes de prix et de payeur, nullables, ferait porter à un stage des champs qui n'ont aucun sens pour lui, et obligerait STA à relire chaque évolution de FOR. **Une machine à états, deux contrats.**

## 6. La convocation

| Question | Réponse tranchée |
|---|---|
| **Qui convoque ?** | l'administration ; et le **responsable de session** (un enseignant désigné sur la session), pour ses propres sessions (question 6) |
| **À quoi ?** | à la **session** : la date et l'heure de la première séance, le lieu, ce qu'il faut apporter, qui appeler. Pas à chaque séance (question 8) : les séances vivent dans l'emploi du temps, l'émargement en FOR-02, les examens en EDT |
| **Quand ?** | quand l'inscription est **confirmée** (convention signée). Aucun envoi automatique : pas de tâche périodique (canal I-7), et un envoi qui part tout seul n'est pas un envoi que l'école a décidé |
| **Sous quelle forme ?** | trois canaux, dans cet ordre : **la remise en main propre** (l'état par défaut, et le seul qui marche sans réseau), **l'impression** d'une page d'une feuille, **la notification et le courriel** si l'école a réglé un serveur de courriel. Pas de SMS (COM-03), pas de WhatsApp |
| **Ce qui prouve qu'elle est partie** | une ligne `Convocations` (numéro, version, contenu figé : date, heure, lieu, consignes) et une ligne par tentative dans `EnvoisConvocation` (canal, destinataire, heure **serveur**, résultat `envoye`/`echec`, motif). **Un clic sur « Imprimer » ne prouve rien** : le navigateur n'en dit rien au serveur. Ce qui se marque, c'est la remise : « remise en main propre le 3 mars, par … » |

Ce que cela donne à un financeur : « 20 inscrits, 20 convocations émises le 3 mars à 9 h 12, 18 remises en main propre, 2 par courriel (reçus du serveur), 0 en échec ». C'est vérifiable, et c'est daté par le serveur.

L'accusé de lecture n'existe pas encore : c'est COM-02 (étape 6). Quand il arrivera, `EnvoisConvocation` rejoint le journal commun de COM-01, et la trace de FOR reste ce qu'elle est.

```mermaid
sequenceDiagram
    participant A as Administration
    participant S as Serveur
    participant P as Apprenant (papier)
    A->>S: crée la session, la cohorte, les inscriptions
    A->>S: dépose la convention (prix, payeur, conditions)
    A->>S: signe — le serveur pose signee_le
    A->>S: « Convoquer les inscrits » (un geste)
    S->>S: émet une convocation par inscription, contenu figé
    A->>P: remet la convocation imprimée
    A->>S: marque « remise en main propre »
    S->>S: trace : canal, heure serveur, auteur
    Note over S: l'écran compte 20 convoqués, 0 restant
```

## 7. Les liens, module par module

### 7.1 Séances planifiées — EDT et MOT

- Une séance est une **`Affectation`** : un cours, un groupe, un enseignant, une date, une salle (`backend/models/Affectation.js`). FOR-01 **n'en crée aucune** : une session peut vivre sans séance planifiée, et c'est ce qui lui permet d'exister avant MOT-05 et avant l'EDT.
- Pour planifier, il faudra un groupe : c'est la question 1. Le contrat proposé, écrit une fois pour toutes :
  - la cohorte devient un `Groupe` d'un type nouveau, posé par EDT/MOT-05 ;
  - l'emploi du temps, les conflits de salle, les reports, le PDF et l'appel fonctionnent sans changement ;
  - l'appartenance (`Appartenir`) est alimentée par les inscriptions de la cohorte, jamais saisie à la main ;
  - les séances se placent sur les **créneaux du régime `continue`** (`REGIMES`, `Creneau.regime`), qui existent déjà.
- Tant que le contrat n'est pas livré, l'écran d'une session dit « aucune séance planifiée » et propose le lien vers l'emploi du temps, il ne promet rien.

### 7.2 Nomenclatures — MOT-05

- MOT-05 remplace `config/referentiel.js` par des nomenclatures lues en base : cycle, niveau, classe, demi-groupe, groupe transversal de langue ou d'option. Son plan est en cours d'écriture : **FOR-01 ne cite aucun de ses noms de table**, il dit ce dont il a besoin.
- Ce dont FOR-01 a besoin : **savoir à quoi une session se rattache** (une filière, éventuellement un cycle et un niveau) et **l'afficher**. Il lit ces nomenclatures en lecture seule, par l'identifiant, et garde l'intitulé comme vérité (question 5). Si MOT-05 renomme une table, seule la clé étrangère de FOR change.
- Ce que FOR-01 n'utilise pas : les demi-groupes et les groupes transversaux. Une cohorte n'est pas un demi-groupe : un demi-groupe découpe une classe pour un TP, une cohorte est un groupe d'apprenants d'une session, avec sa convention et ses convocations.

### 7.3 Heures — RHP (hors module, à nommer)

- **FOR compte les heures prouvées** pour un financeur : heures prévues par la convention (FOR-01), heures émargées (FOR-02), écart affiché.
- **RHP compte les heures dues et payées** au formateur : RHP-01 (relevé mensuel des vacataires, migration 0093), RHP-02 (contrat, plafond), RHP-03 (chaîne « prévu, fait, visé, payé »), à partir des séances et des visas (`VisaSeance`).
- Même séance, deux lectures, deux propriétaires. FOR n'écrit jamais dans un relevé, RHP ne lit jamais un émargement. Le raccord, quand il faudra, sera un contrat d'API écrit par RHP.

### 7.4 Suivi — SUI

L'émargement de formation (FOR-02) **n'est pas** une `Presence` : `Presence` compte des séances (`id_affectation`) d'étudiants d'un groupe. Une demi-journée de formation signée sur papier n'est ni l'un ni l'autre. FOR-02 aura sa table ; le jour où une séance de formation sera une `Affectation`, une présence de formation pourra s'y accrocher — mais ce n'est pas ce lot. FOR-01 ne touche à aucune table de SUI.

### 7.5 Communication — COM

La règle du projet : un module qui prévient quelqu'un passe par COM ; il n'écrit pas ses propres envois. COM-01 n'existe pas encore. FOR-01 fait donc ce que fait `envoiEdt.js` : `Notification` (+ push) et `utils/sendEmail.js` si l'école a réglé un serveur, et **déclare l'envoi** dans `docs/envois-sortants.md` (EP-13). Quand COM-01 arrive, les envois de FOR y passent.

### 7.6 Documents et financeurs — DOC et FIN

- La convention et la convocation **ne sont pas des PDF en FOR-01** : ce sont des pages imprimables et des états datés. Le PDF signé, le code de vérification et l'attestation sont à DOC (DOC-01, dont le plan dit déjà que l'attestation de formation continue réutilisera son code).
- Le prix est dans la convention ; **la facture n'existe pas** ici. Elle est à FOR-03, avec les dossiers par financeur et les paiements multiples.

### 7.7 Admissions — INS

`SessionCandidature` (INS-01, migration 0095) est une **période d'ouverture de candidatures**, pas une session de formation. Les deux mots restent séparés : une candidature acceptée pourra créer une inscription dans une session, en un geste, quand INS-01 sera livrée. Aucune copie en arrière.

## 8. Données et migration

Une migration, **six tables neuves, aucune table existante modifiée** (0107, à réserver — question 7).

- **`SessionsFormation`** : `id_session`, `code` (2-40, unique, normalisé en majuscules sans espaces), `intitule` (2-150), `objet` (TEXT, 20-2 000), `id_filiere` (FK `Filiere`, `SET NULL`, facultatif), `modalite` ENUM(`presentiel`, `distanciel`, `hybride`), `lieu` (150, facultatif), `date_debut`, `date_fin` (DATEONLY), `volume_heures` (1-2 000), `capacite` (facultatif), `prix` DECIMAL(10,2) facultatif, `devise` CHAR(3) facultatif, `libelle_promotion` (80, facultatif), `etat` ENUM(`preparee`, `ouverte`, `en_cours`, `close`, `annulee`), `responsable_id_user` (FK `Users`, `SET NULL`), `ouverte_le`, `close_le`, `annulee_le`, `motif_annulation` (300). Index : `etat`, `date_debut`, `id_filiere`.
- **`CohortesFormation`** : `id_cohorte`, `id_session` (FK, CASCADE), `nom` (2-80), `effectif_max` (facultatif). **Unique** (`id_session`, `nom`).
- **`InscriptionsFormation`** : `id_inscription`, `id_cohorte` (FK, CASCADE), `id_user` (FK `Users`, RESTRICT), `numero_apprenant` (2-30, facultatif), `etat` ENUM(`inscrit`, `confirme`, `retire`), `inscrit_le`, `retire_le`, `motif_retrait` (300). **Unique** (`id_cohorte`, `id_user`) : c'est la contrainte qui fait la règle du critère n° 2.
- **`ConventionsFormation`** : `id_convention_formation`, `id_inscription` (FK, CASCADE, **unique** : une convention par inscription), `payeur_type` ENUM(`apprenant`, `entreprise`, `financeur`), `payeur_nom` (2-150), `payeur_contact_nom`, `payeur_contact_email`, `payeur_contact_telephone` (facultatifs), `prix` DECIMAL(10,2), `devise` CHAR(3), `retractation_jours` (0-365), `conditions` (TEXT, 5 000 au plus, facultatif), `date_debut`, `date_fin`, `volume_heures` (recopiés de la session), `statut` ENUM(`brouillon`, `deposee`, `signee`, `refusee`), `motif_refus` (300), `deposee_le`, `signee_le`, `signataire_nom` (100), `refusee_le`. Index : `statut`, `signee_le`.
- **`Convocations`** : `id_convocation`, `id_inscription` (FK, CASCADE), `version` (1, 2, …), `emise_le`, `date_debut` (DATEONLY), `heure_debut` (5), `lieu` (150), `consignes` (TEXT, 1 000 au plus), `etat` ENUM(`emise`, `annulee`). **Unique** (`id_inscription`, `version`).
- **`EnvoisConvocation`** : `id_envoi_convocation`, `id_convocation` (FK, CASCADE), `canal` ENUM(`courriel`, `notification`, `remise`), `destinataire` (190, facultatif : l'adresse, ou le nom de qui a reçu le papier), `envoye_le`, `resultat` ENUM(`envoye`, `echec`), `motif_echec` (200), `id_user_auteur` (facultatif). Index : `id_convocation`, `envoye_le`.

**Sur une base qui a déjà des données** : rien à reprendre, aucune colonne ajoutée à une table existante ; six tables vides. Le retour arrière retire les six tables dans l'ordre inverse de leurs liens (`EnvoisConvocation`, `Convocations`, `ConventionsFormation`, `InscriptionsFormation`, `CohortesFormation`, `SessionsFormation`). Aucun `down` ne touche une table d'un autre module.

**Ce que FOR-02 et FOR-03 ajouteront** (pour que la forme soit stable) : les émargements signés et les attestations (FOR-02), les financeurs et les échéances (FOR-03). Rien de ce qui précède ne devra changer pour eux, sauf les contacts du payeur, remplacés par un `id_financeur`.

## 9. Sécurité, isolation et exigences produit

- **Isolation** : tout vit dans la base de l'école (D-01). Aucun canal I-1 à I-16 n'est ouvert : les écritures passent par `enTransaction` (I-1), aucune tâche périodique n'envoie de convocation (I-7), les liens des courriels viennent de `FRONTEND_URL` (I-8), et **aucun réglage global** ne porte le prix, la devise ou le délai (I-16) : ils sont dans la base de l'école.
- **Droits** : l'administration sur tout ; le responsable de session sur ses sessions ; l'apprenant sur ses inscriptions, ses conventions et ses convocations — celles d'un autre répondent **404**, comme une offre close ou une convention de stage.
- **Aucune route publique** : contrairement à l'offre de stage et au lien du tuteur, FOR-01 n'ouvre aucune route sans connexion. Pas de jeton, donc pas de surface d'énumération.
- **EP-4** : un refus nomme la règle et propose une solution (« cette session est close ; rouvrez-la ou créez la session suivante »).
- **EP-5 / EP-18** : aucun pays, aucune devise, aucun férié, aucun outil d'État en dur. La devise est choisie dans une liste, le délai de rétractation est un réglage, les conditions sont le texte de l'école.
- **EP-13** : la PR ajoute un envoi (courriel, push) ; `docs/envois-sortants.md` est mis à jour dans la même PR, avec le destinataire, les données et la raison.
- **EP-16** : tout texte affiché, y compris la page imprimée de la convocation, passe par les trois dictionnaires. Le texte des conditions est celui de l'école, affiché en `dir="auto"` et non traduit : c'est sa responsabilité, pas la nôtre.
- **EP-19** : le premier chargement de chaque écran est mesuré et écrit dans la PR ; la page de convocation est une page nue, sans menu.
- **Condition légale** : une session peut accueillir un mineur en alternance. Aucune donnée réelle de mineur dans le dépôt ni dans les tests : les jeux d'essai sont fictifs.

## 10. EP-18 et le coût de lecture

**Ce qu'on appelle ici le coût de lecture** : ce que chaque personne doit lire pour que la preuve tienne — le nombre de pages à lire et à imprimer, le nombre de mots imposés, le temps estimé, et ce qui reste en annexe. Une preuve que personne ne lit n'est pas une preuve : elle est un formulaire de plus.

| Document | Longueur proposée | Ce qui est imposé | Ce qui reste dehors |
|---|---|---|---|
| **Convocation** | 1 page | 5 blocs : qui, quand et où, quoi apporter, qui appeler, quoi faire en cas d'empêchement — 120 mots au plus | le programme, le règlement, les conditions : renvoyés à la convention ou au document de l'école |
| **Convention** | 2 pages | les six éléments du § 5 (parties, objet, durée, prix, rétractation, signature) et les conditions de l'école | le programme détaillé, l'échéancier (FOR-03) |
| **Écran d'une session** | 1 écran | 9 champs, un seul bouton plein (« Créer la session ») | les cohortes et les inscrits, sur la fiche de la session, un niveau plus loin |

Ces trois longueurs se mesurent : le nombre de mots de la page imprimée, le poids transféré de l'écran, et le temps de lecture à voix haute (une page ≈ 1 minute).

| Contexte | Ce que fait FOR-01 | Preuve ou test |
|---|---|---|
| **A. Au moins un apprenant sans téléphone ni ordinateur** | il est convoqué **sur papier** : la convocation s'imprime et se remet. Il n'a besoin d'aucun appareil pour lire sa convocation, signer sa convention (papier, constatée par l'administration) ni exister dans la session. C'est FOR-02 qui devra répondre de l'émargement sans appareil | parcours : convoquer sans jamais ouvrir l'application ; la convocation imprimée contient les cinq blocs |
| **B1. Connexion lente (400 kbit/s, 400 ms)** | l'écran d'une session et la page de convocation sont des pages simples ; le poids est mesuré et écrit dans la PR (EP-19) | mesure au profil Slow 3G, chiffre reporté dans la PR |
| **B2. Connexion coupée** | rien ne s'écrit hors ligne (le site n'a pas de service worker) ; la **remise en main propre** est marquée au retour du réseau, et la convocation papier reste valable | test : la remise se marque après coup, la date de remise est celle de la remise, pas celle de la saisie |
| **C1. Ordinateur et projecteur** | la convocation se projette depuis la session, ou s'imprime au secrétariat | parcours |
| **C2. Rien dans la salle** | tout s'imprime à l'avance : la liste des inscrits, les convocations, la convention à faire signer. La saisie vient après, au bureau | parcours : imprimer la liste et les convocations pour une session de 20 |

## 11. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **M17** — un pays écrit dans le produit (barème, devise) | [14](../../etude-marche/14-reprendre-et-depasser.md) § 3 | **appliquée** | aucun pays : la devise est choisie dans `DEVISES`, le délai de rétractation est un réglage de l'école, les conditions sont son texte |
| **R12** — un canal officiel de l'école : communiqué ciblé, accusé de lecture, archivé | 14 § 2.2 | **appliquée en partie** | la convocation est ciblée et **archivée** (contenu figé + trace d'envoi) ; l'accusé de lecture est COM-02 (étape 6), et FOR ne le promet pas |
| **R10 / N3** — poids affiché avant un téléchargement, reprise après coupure | 14 § 2.2 et § 5 | **écartée** | FOR-01 ne fait rien télécharger : la convocation s'imprime, elle ne se télécharge pas. La règle N3 reste à COU et BIB, qui téléchargent |
| **R9 / N2** — l'appel sans réseau | 14 § 2.2 | **écartée** | l'émargement est FOR-02 ; ici, c'est la remise du papier qui couvre la coupure |
| **M18** — le supérieur oublié (CM, TD, TP, vacances, campus) | 14 § 3 | **appliquée autrement** | FOR sert d'abord la **formation professionnelle et les centres de formation** (étape 4) : une école du supérieur peut vendre une session, mais rien ici ne suppose un cursus ni une année |
| FOR, module différenciant | [06](../../etude-marche/06-outils-structures-formation.md) § 2 | **appliquée** | « preuve d'émargement pour les financeurs » : FOR-01 construit les objets sur lesquels cette preuve s'accroche, et ne prétend pas la produire avant FOR-02 |

**À quel public** : la formation professionnelle et les centres de formation, puis les écoles qui vendent une formation continue. Ce qui reste neutre pour la suite : aucune session ne suppose un cursus, une année ou un diplôme ; une école purement scolaire peut n'en créer aucune et ne rien voir changer.

## 12. Tests attendus

**Unitaires (règles partagées)** : états et transitions de la convention ; refus d'une convention sans prix ou sans devise ; devise inconnue refusée ; dates incohérentes refusées ; durée au-delà de la session refusée ; code de session normalisé (majuscules, espaces retirés) et unicité ; calcul de la date limite de rétractation (0 jour = aucune) ; version de convocation incrémentée, contenu figé.

**Intégration (MySQL, une base d'essai par école)** : créer une session, deux cohortes, trois inscriptions ; refuser un doublon d'inscription ; créer la convention depuis l'inscription et vérifier que le nom de l'apprenant n'est pas ressaisi ; dépôt, signature (date serveur), refus de toute écriture après signature (409 `CONVENTION_SIGNEE`) ; émettre une convocation et vérifier que la version suivante garde l'ancienne ; envoi sans serveur de courriel configuré → canal `notification` seulement, `resultat = envoye`, aucun échec silencieux ; courriel en échec → `echec` + motif, la convocation reste « restante » ; remise en main propre marquée après la date prévue ; session close qui refuse une inscription (409), session annulée qui garde ses inscrits ; apprenant qui ne lit que ses convocations (404 pour celle d'un autre) ; responsable de session limité à ses sessions ; deux écoles avec les mêmes identifiants numériques (isolation).

**Site** : parité fr/en/ar, six formes plurielles arabes, `dir="auto"` sur les textes libres, aucune propriété physique, axe-core sans violation, bouton d'impression avec nom accessible (RI-05), quatre états distincts (chargement, échec, liste vide, filtre sans résultat).

**Impression** : la convocation tient sur une page et contient exactement cinq blocs ; la liste des inscrits d'une cohorte s'imprime avec les colonnes attendues.

**Parcours de démonstration** : `formation-sessions.spec.cjs` — l'administration crée une session, une cohorte, inscrit trois apprenants fictifs, produit et signe une convention, convoque en un geste, imprime une convocation, marque une remise. Le parcours mesure le temps et les clics de la convocation (critère n° 6).

**Régression** : un test par règle qui pourrait se perdre — « une session close ne se modifie plus », « aucune convocation sans trace », « le contenu d'une convocation émise ne change plus », « le prix recopié dans une convention ne suit pas un changement de prix de la session ».

## 13. Étapes de livraison

1. **Ce document**, commité seul ; visa du chef. Aucun code avant.
2. **Réponses bloquantes** : questions 1, 2 et 5 (schéma partagé) ; réservation de la migration 0107 auprès du coordinateur.
3. **Migration 0107 et modèles** : six tables, relations, index.
4. **Règles partagées** : `shared/conventions.js` (extraction de la machine à états, sans casser STA), `shared/conventionsFormation.js`, `shared/devises.js`, `shared/formations.js` (bornes, états, vérifications).
5. **Service, routes, tests serveur** (sessions, cohortes, inscriptions, conventions, convocations, traces).
6. **Écrans** : liste et fiche de session, cohortes et inscrits, convention, convocation imprimable ; dictionnaires fr/en/ar ; entrée de menu derrière l'interrupteur du module.
7. **Parcours, mesures, `docs/envois-sortants.md`, fiche de session, PR**.
8. **Lot séparé, côté EDT/MOT** (question 1) : le type de groupe « session » et le profil de solveur. Il ne bloque pas les étapes 3 à 7.

## 14. Risques et retour arrière

- **Deux conventions dans le produit** : c'est le risque principal de ce module. Il est tenu par une machine à états unique et par le tableau du § 5.1 ; il revient si quelqu'un élargit `ConventionsStage` plus tard au lieu de lire ce document.
- **Le compte de l'apprenant (question 2)** touche VSC. Si le chef refuse, le modèle change (inscription sans `id_user`), et FOR-02 devra tout faire passer par l'administration : mieux vaut le savoir avant la migration.
- **La cohorte qui devient un groupe (question 1)** peut être repoussée sans bloquer : FOR-01 ne promet aucune séance.
- **Une session close avec des conventions non signées** : ce n'est pas une erreur, c'est une information. L'écran affiche « 2 conventions non signées », la session se clôt, la preuve reste incomplète et visible.
- **Un prix à deux décimales dans une devise sans sous-unité** : le montant est stocké tel qu'il est saisi, jamais recalculé, comme la gratification d'une offre de stage.
- **Retour arrière** : six tables neuves, aucune table existante modifiée ; `down` les retire dans l'ordre inverse. La ligne ajoutée à `docs/envois-sortants.md` se retire dans la même PR.

## 15. Hors périmètre

- **FOR-02** : émargement signé par demi-journée, contrôle de complétude, attestations et certificats (DOC).
- **FOR-03** : dossiers par financeur, facturation à plusieurs payeurs, échéancier.
- **FOR-04** : preuves qualité par indicateur.
- **Le PDF signé et vérifiable** : DOC-01 et DOC-02. Ici, des pages imprimables et des états datés.
- **Le calcul, la grille, les salles, les reports et la publication des séances** : EDT et MOT.
- **Les heures et la paie des formateurs** : RHP-01 à RHP-03.
- **Les candidatures et l'admission** : INS-01.
- **Un catalogue de formation réutilisable** (programme, objectifs, prérequis, durée type, décliné en sessions) : ce serait une fonction à part entière, et un choix de produit. FOR-01 décrit chaque session par ses propres champs (question 5).
- **La signature électronique** : écartée par DOC-01.
- **Les SMS et WhatsApp** : COM-03, étape 6.
