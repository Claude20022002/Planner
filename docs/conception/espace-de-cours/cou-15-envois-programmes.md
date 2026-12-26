# COU-15 · Supports et annonces programmés — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · fonction nouvelle, demandée par le chef le 26 déc. 2026 |
| Branche | `etude/cou-15-envois-programmes` (ce plan) ; le code aura une branche par lot (§ 9) |
| Rédigé par | la coordination de Cursor, le 2026-12-26 |
| **Validé** | **oui, par le chef le 26 déc. 2026**, avec les huit propositions du § 3. Le code attend la fusion de L3, L4 et N1 du mobile, et la réservation du numéro de migration |

## 1. Objet et critère de « terminé »

L'enseignant prépare à l'avance un support ou une annonce pour un ou plusieurs de ses groupes, et choisit le jour et l'heure de l'envoi. Planner l'envoie seul.

C'est terminé quand, sur le site puis sur le téléphone de l'enseignant :

1. un support programmé pour deux groupes à 8 h est introuvable pour les étudiants à 7 h 59, même avec son adresse, et visible à 8 h ;
2. si l'enseignant l'a demandé, chaque étudiant des groupes reçoit **une** notification, même quand cinq supports du cours s'ouvrent à la même minute ;
3. une annonce programmée pour deux groupes part à l'heure, une seule fois, y compris avec deux instances du serveur ou après un redémarrage ;
4. avant l'heure, l'enseignant voit ce qui est programmé, le modifie ou l'annule ;
5. un envoi impossible ne part pas, et l'enseignant est prévenu avec la raison.

## 2. Ce qui existe

| Sujet | Constat dans le code (`main` à `a613c75a`) |
|---|---|
| Ouverture d'un support | `visible_du` et `visible_jusqu_au`, au **jour** près, sur les sections et les supports (migration 0056, lot EC-1). Règle unique : `backend/services/cours/ouverture.js`. Le site les règle après le dépôt, par le menu « ⋮ » (`useEspaceCours.js`) |
| Sur le téléphone de l'enseignant | « Publier » ou « Brouillon » seulement (`FormulaireSupport.jsx`) |
| Notification d'un support | aucune, sur aucun chemin |
| Brouillon sur le téléphone | le support est créé **visible**, puis masqué par une seconde requête (`mobile/src/classes/depot.js`, `masquerSiBrouillon`). Pendant ce temps, les étudiants le voient |
| Annonce | part tout de suite ; destinataires figés à l'envoi (`publierAnnonce`, `annonces.js:160`) ; une seule cible par annonce |
| Pièce jointe d'une annonce | envoyée par une seconde requête, après la publication |
| Plafond | 20 annonces avec courriel par jour et par enseignant, comptées sur `createdAt` (`quotaEmail.js:19`) |
| Tâches périodiques | `passage()` et son verrou MySQL, école par école (`services/taches/periodiques.js`) ; le rappel de l'appel tourne déjà chaque minute |
| Push | part de lui-même à la création d'une notification, après la transaction |

**À corriger pour servir plusieurs groupes** : sur le chemin StudyLib, `retirerSupport` (`supports.js:148`) efface le document sans regarder si un autre support s'en sert. Le chemin natif, lui, compte déjà les supports restants (`retirerNatif`).

## 3. Questions et réponses

Tranchées par le chef le 26 déc. (outil de questions) :

| N° | Question | Réponse |
|---|---|---|
| A | Précision pour un support | **jour et heure** |
| B | Prévenir les étudiants à l'ouverture d'un support | **au choix du prof**, case cochée par défaut quand le dépôt est programmé ; dans l'application, sans courriel |
| C | Nombre de groupes en une saisie | **plusieurs, pour les supports et les annonces** |
| D | Calendrier | **plan maintenant, code après** la fusion de L3, L4 et N1 ; l'essai sur iPhone n'est pas retardé |

Visées par le chef avec ce plan, le 26 déc. :

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Le serveur était arrêté à l'heure prévue. Jusqu'à quand l'annonce part-elle en retard ? | jusqu'à **2 heures** après l'heure prévue ; au-delà, elle ne part pas et l'enseignant est prévenu (« Séance déplacée à 8 h » reçu à midi trompe plus qu'il n'aide). Un support, lui, s'ouvre toujours | comme proposé | lot 1 |
| 2 | Le plafond des 20 courriels est atteint le jour de l'envoi | l'annonce part **sans courriel** et l'enseignant est prévenu. Une annonce à trois groupes compte pour trois | comme proposé | lot 1 |
| 3 | Qui reçoit : les étudiants du groupe au moment de la saisie, ou au moment de l'envoi ? | **à l'envoi** : un étudiant arrivé entre-temps reçoit l'annonce | comme proposé | lot 1 |
| 4 | L'enseignant n'a plus le groupe, ou son compte est désactivé, avant l'heure | l'annonce **ne part pas**, et l'enseignant est prévenu si son compte est actif. Un support déjà déposé s'ouvre quand même, comme aujourd'hui | comme proposé | lot 1 |
| 5 | Heures permises | **toutes**, par demi-heure, à l'heure de l'école ; le formulaire propose 8 h le lendemain. Les plages de silence viendront pour tous les modules avec COM-01 | comme proposé | lots 2, 3 |
| 6 | Dans quelle section va un support déposé pour plusieurs groupes ? | la section du **même titre** dans chaque classe, sinon la première section de la classe | comme proposé | lot 1 |
| 7 | L'administration et les responsables de filière programment-ils aussi leurs annonces ? | **oui** : même écran et même service ; plusieurs cibles seulement pour la portée « groupe » | comme proposé | lot 2 |
| 8 | Limites | au plus **un an** à l'avance, **10 groupes** par saisie, **50 annonces** en attente par auteur | comme proposé | lot 1 |

## 4. Solution

**Un support n'a pas besoin d'être « envoyé » : il s'ouvre.** La règle d'ouverture compare déjà le jour ; elle compare aussi l'heure. L'ouverture est donc exacte, même si la tâche périodique a du retard. La tâche ne sert qu'à prévenir les étudiants.

**Une annonce, elle, est envoyée** par une tâche qui tourne chaque minute dans chaque école. Elle est enregistrée dès la saisie, sans destinataire, donc invisible pour les étudiants. À l'heure dite, la tâche revérifie les droits, calcule les destinataires et crée les notifications.

**Plusieurs groupes** : une annonce **par groupe**, reliées par un même `lot`. Tout ce qui lit une annonce par groupe (cours de l'étudiant, accusés de lecture, relance) continue de marcher sans changement. Pour les supports, un seul fichier et un support par classe, comme le chemin natif le permet déjà.

```mermaid
sequenceDiagram
    participant P as Enseignant
    participant S as Serveur
    participant B as Base de l'école
    participant T as Tâche (chaque minute)
    participant E as Étudiants
    P->>S: annonce, groupes, jour et heure
    S->>S: droit vérifié sur chaque groupe
    S->>B: une annonce par groupe, sans destinataire
    S-->>P: « Programmée pour lundi 8 h »
    T->>B: annonces dues, ligne verrouillée
    T->>T: droits et étudiants relus maintenant
    alt envoi possible
        T->>B: destinataires, notifications, envoyee_le
        B-->>E: notification et push
    else envoi impossible
        T->>B: raison de l'échec
        T-->>P: notification avec la raison
    end
```

### 4.1 Supports

- Colonne `visible_du_heure`, à côté de `visible_du`. Vide, elle vaut 0 h : les dates déjà posées gardent leur effet. Les sections restent au jour près ; une section fermée cache toujours ses supports.
- `conditionOuverte` et `estOuvert` reçoivent l'heure de l'école. Leurs copies du site (`utils/ouverture.js`) et du téléphone (`classes/ouverture.js`) suivent.
- Un ancien client qui change la date sans l'heure garde l'heure posée. Retirer la date retire l'heure.
- Le dépôt reçoit ses réglages **dès la création** : `visible`, date, heure, prévenir, groupes. Pour un fichier, ils passent dans l'adresse, car le corps part en flux vers StudyLib. Cela ferme aussi la fenêtre pendant laquelle un brouillon du téléphone est visible.
- Le droit est vérifié sur **chaque** groupe avant de lire le corps. Un seul refus, et rien n'est créé.
- Notification : la tâche prend les supports à annoncer qui sont ouverts (leur section aussi), les regroupe par cours, groupe et auteur, et envoie un message par étudiant. Un support masqué attend d'être montré ; un support fermé avant d'avoir été annoncé ne l'est jamais. Le lien est `/mes-cours/<cours>/<groupe>`, comme pour un sondage.
- `retirerSupport` compte les supports restants avant d'effacer un document de StudyLib.

### 4.2 Annonces

- `POST /annonces` accepte en plus `groupes` (liste), `envoyer_le` (instant) et `reference` (identifiant tiré par le client). Sans eux, rien ne change pour les anciens clients.
- `reference` devient le `lot`. Un envoi rejoué après une réponse perdue retrouve le même lot au lieu d'en créer un second.
- Un sous-groupe dont le groupe parent est déjà coché est retiré de la liste : ses étudiants recevraient l'annonce deux fois.
- `GET /annonces/programmees` : les siennes, à venir ou en échec. `GET /annonces/envoyees` ne rend **que** ce qui est parti, pour qu'une ancienne application ne montre pas comme envoyée une annonce en attente.
- `PUT /annonces/programmees/:lot` (titre, message, date) et `DELETE /annonces/programmees/:lot`, par l'auteur, avant l'envoi. Après l'envoi : 409.
- La pièce jointe se dépose sur le lot avant l'heure. Si son dépôt échoue, l'écran le dit et l'annonce reste programmée.
- La date montrée, le tri et le plafond des courriels utilisent la date d'envoi, et non plus la date de création.
- La ligne est verrouillée et relue dans la transaction d'envoi. Les courriels partent après elle, comme aujourd'hui.

### 4.3 Écrans

| Où | Ce qui change |
|---|---|
| Site, `Redaction.jsx` | plusieurs groupes à cocher ; « Envoyer maintenant » ou « Programmer », jour et heure ; le bouton dit ce qu'il fait (« Programmer pour lundi 8 h ») |
| Site, `Annonces.jsx` | onglet « Programmées » : modifier, annuler, raison d'un échec |
| Site, espace de cours | jour et heure dans le réglage d'ouverture ; au dépôt : publier, programmer ou brouillon, groupes, « Prévenir les étudiants » |
| Téléphone, `FormulaireSupport.jsx` et `FormulaireAnnonce.jsx` | mêmes choix, avec `ChampDate` et les heures de `enseignant/choixDate.js`, déjà écrits pour les devoirs |
| Téléphone, onglets Supports et Annonces | pastille « Ouvre lundi à 8 h » ; annonces programmées en tête, modifier et annuler |

Hors réseau, le téléphone n'enregistre rien (MOB-16, réponse 5). Une fois la programmation enregistrée, le téléphone peut s'éteindre : c'est le serveur qui envoie.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0134-envois-programmes.js` | créé | colonnes du § 6 (numéro à réserver) | 70 l. |
| `backend/services/annonces/programmation.js` | créé | programmer, lister, modifier, annuler | 180 l. |
| `backend/services/annonces/envoi.js` | créé | envoi commun, tout de suite ou par la tâche ; sorti de `annonces.js` | 150 l. |
| `backend/services/annonces/annonces.js`, `lecture.js`, `quotaEmail.js` | modifiés | cibles multiples ; date d'envoi | `annonces.js` baisse |
| `backend/services/cours/ouverture.js` | modifié | heure | + 25 l. |
| `backend/services/cours/publicationSupport.js` | créé | réglages du dépôt, groupes, sections de même titre | 150 l. |
| `backend/services/cours/avisSupports.js` | créé | notifications regroupées | 100 l. |
| `backend/services/cours/supports.js`, `documentsCours.js`, `sections.js` | modifiés | branchements ; `supports.js` (295 l.) ne grossit pas | |
| `backend/services/taches/envoisProgrammes.js` | créé | passage de chaque minute, école par école | 70 l. |
| `backend/routes/annonceRoutes.js`, `espaceCoursRoutes.js`, `backend/server.js`, modèles | modifiés | routes, démarrage de la tâche, colonnes | |
| `shared/fonctions.js` | modifié | `ENVOIS_PROGRAMMES_ACTIFS`, éteint jusqu'à la recette | + 6 l. |
| `frontend/src/` | créés et modifiés | écrans du § 4.3, un composant commun « Quand » | lot 2 |
| `mobile/src/` | créés et modifiés | écrans du § 4.3 | lot 3 |
| `docs/api/espace-cours.md` | modifié | contrat des routes | |

## 6. Données et migration

Numéro proposé : **0134**, à faire réserver par la coordination de VS Code. Tables de COU seulement, colonnes ajoutées, aucune donnée réécrite.

| Table | Colonne | Sens |
|---|---|---|
| `SupportsCours` | `visible_du_heure` TIME, nul | heure d'ouverture, à l'heure de l'école ; nul = 0 h |
| | `prevenir` booléen, faux par défaut | faux pour tous les supports existants : aucune notification rétroactive |
| | `prevenu_le` DATETIME, nul | notification faite |
| `Annonces` | `lot` CHAR(36), nul | relie les groupes d'une même saisie ; unique avec `id_cible` |
| | `envoyer_le` DATETIME, nul | instant prévu ; nul = envoi immédiat |
| | `envoyee_le` DATETIME, nul | instant réel ; nul avec `envoyer_le` nul = annonce d'avant la migration, lue sur `createdAt` |
| | `echec` VARCHAR(40), nul | code de la raison |

Index : `(envoyee_le, envoyer_le)` et `(prevenir, prevenu_le)`. Le retour arrière est refusé s'il reste une annonce programmée non partie.

## 7. Sécurité, isolation et exigences produit

- **Isolation** : la tâche passe école par école, avec la base et le verrou de chacune (canal I-7). Rien n'est gardé en mémoire entre deux passages.
- **Droits** : vérifiés à la saisie sur chaque groupe, puis **de nouveau à l'envoi**. Un groupe hors de ses classes répond comme aujourd'hui (404 pour un support, 403 pour une annonce).
- **Avant l'heure**, un support est introuvable pour l'étudiant (404), et une annonce n'a aucun destinataire. Le nombre d'éléments en attente n'est jamais rendu à un étudiant.
- **Bibliothèque** : « Publier dans la Bibliothèque » montre le document à toute l'école quelle que soit sa date. L'avertissement existant du site est gardé et cite l'heure.
- **Désactivation** : les annonces en attente d'un compte désactivé ne partent pas ; l'anonymisation les efface.
- **EP-6** : une saisie au lieu d'une par groupe. **EP-7** : une notification par cours et par passage, jamais une par fichier. **EP-13** : aucun nouvel envoi vers un tiers. **EP-16** : textes en français, anglais et arabe sur le site, en français et anglais sur le téléphone.

## 7 bis. Ce que disent les études

Public servi d'abord : l'enseignant du supérieur (étape 3). Rien ne dépend du niveau.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R12 | canal officiel, communiqué ciblé, accusé de lecture | appliquée | l'accusé de lecture marche sans changement, groupe par groupe |
| R10, N3 | poids affiché avant un téléchargement, reprise après coupure | appliquée | le support programmé garde son poids et le téléchargement existant |
| P-31 | plages horaires, envoi différé, résumés | en partie | l'envoi différé est ici ; les plages de silence et les résumés restent à COM-01 |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | l'enseignant voit dans les accusés de lecture qui n'a pas lu, et le dit en classe ; le support s'imprime ou se projette comme aujourd'hui | accusés de lecture sur une annonce programmée |
| **B. Connexion lente ou coupée** | l'enseignant prépare quand il a du réseau, et l'envoi ne dépend plus de lui ; une réponse perdue ne crée pas de doublon | test de rejeu avec la même `reference` ; poids des écrans écrit dans la PR |
| **C. Ordinateur et projecteur, ou rien** | aucun matériel en plus | sans objet : l'envoi se fait sur le serveur |

## 8. Tests

- **Ouverture** (unité) : 7 h 59 et 8 h 00, heure vide, changement d'heure, fermeture ; les trois copies de la règle donnent le même résultat sur la même table de cas.
- **Annonces** (intégration) : envoi unique avec deux passages simultanés ; retard de 1 h 59 et de 2 h 01 ; groupe retiré à l'enseignant ; compte désactivé ; étudiant arrivé entre-temps ; plafond atteint le jour de l'envoi ; rejeu de la même `reference` ; parent et sous-groupe cochés ; annonce en attente absente de `/envoyees` ; 409 après l'envoi.
- **Supports** (intégration) : deux groupes, un fichier ; un groupe refusé, rien de créé ; retrait dans une classe, le fichier reste dans l'autre, **sur les deux chemins de stockage** ; cinq supports, une notification ; aucune notification pour les supports d'avant la migration.
- **Isolation** : la tâche d'une école ne lit ni n'écrit dans l'autre.
- **Migration** : aller, retour, et refus du retour avec une annonce en attente.
- **Écrans** : tests du site et du téléphone, un parcours complet sur le site, axe-core, 320 dp et 200 %.

## 9. Étapes de livraison

| Lot | Contenu | Branche | Taille | Quand |
|---|---|---|---|---|
| 0 | ce plan, au visa du chef | `etude/cou-15-envois-programmes` | — | maintenant |
| 1 | serveur : migration, règles, tâche, routes | `feat/cou-15-1-serveur` | M | après la fusion de L3, L4 et N1 ; relecture de sécurité ; **fusion par le chef** (migration) |
| 2 | site | `feat/cou-15-2-site` | M | après le lot 1 |
| 3 | téléphone de l'enseignant | `feat/cou-15-3-mobile` | M | après le lot 1, en même temps que le lot 2 |

L'interrupteur s'allume après la recette des lots 2 et 3.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Double envoi | verrou par école, ligne verrouillée et relue, `envoyee_le` écrit dans la même transaction que les notifications |
| Annonce en retard et trompeuse | limite de la question 1, enseignant prévenu |
| Courriels interrompus par un redémarrage | défaut existant de l'envoi immédiat, non aggravé ; la notification dans l'application est sûre |
| Retour à l'image précédente du serveur | une annonce en attente reste invisible pour les étudiants, mais ne part pas ; **un support programmé s'ouvre à 0 h** au lieu de son heure |
| Une minute de plus par passage dans la file des tâches | deux requêtes indexées ; durée d'un passage à vide mesurée et écrite dans la PR |

## 11. Hors périmètre

- Plages de silence, résumé quotidien, SMS et WhatsApp : COM-01 et COM-03.
- Envoi répété (chaque lundi), programmation des devoirs, des quiz et des sondages.
- Heure de fermeture d'un support, heure d'ouverture d'une section.
- Programmation hors connexion depuis le téléphone.
