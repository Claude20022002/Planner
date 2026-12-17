# MOB · Donner un retour sur une séance

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), bloc D, lot 3 de la mission Whissy repris par Codex |
| Branche | `doc/mob-retour-seance`, base `feat/mob-ab-c` (`44f0f793`) |
| Rédigé par | Codex, le 16 décembre 2026 |
| **Validé** | Claude20022002, le 17 décembre 2026 à 8 h 03 : les huit propositions du § 12 retenues telles quelles |
| **Remplacé** | Le 17 décembre 2026 vers 21 h 10, le chef remplace le retour par séance par des questionnaires d’évaluation (matière ou module, enseignant ou école), créés par la scolarité ou l’enseignant : avenant de QJE-14, branche `doc/qje-14-evaluation-enseignements`. Aucun code n’a été écrit ; ce plan reste la référence pour l’anonymat, le seuil et la purge. |
| **Avenant 1 visé** | Claude20022002, le 17 décembre 2026 vers 20 h 47 : avec les trois modifications du coordinateur (section « Visa de l’avenant 1 ») ; A1 à A4 retenues telles que proposées |

## Avenant 1 (17 déc.) : fin de collecte publiée

**Proposition à viser par le chef.** Le 17 décembre vers 10 h 35, le chef a retenu l’option A dans `docs/plan/decisions.md`. Elle fixe la fin de collecte de la première publication et ferme la collecte quand cette fin est inconnue. Le coordinateur a communiqué le numéro 0123. Le visa demandé ici porte sur le contrat de stockage, les transactions de publication et la reprise des séances existantes.

### Visa de l’avenant 1 (chef, 17 déc., vers 20 h 47)

Le chef vise l’avenant avec les trois modifications ci-dessous. **Elles priment sur le reste de l’avenant** (§ 4 points 1 à 4, § 5, § 8, § 9) partout où il les contredit. A1, A2, A3 et A4 sont retenues telles que proposées.

1. **Pas de verrou de planification pour les retours.** L’envoi d’un retour, la lecture de l’état par l’étudiant, la synthèse et la purge ne prennent jamais `prendreVerrouPlanning` : un étudiant n’attend pas la fin d’une génération. Le repère ne change plus une fois écrit (aucune mise à jour, seulement la suppression en cascade) ; il se lit dans la transaction de travail de l’école. La synchronisation à la clôture passe par **la ligne du repère** : l’envoi la lit `FOR SHARE` et lit l’horloge après ce verrou ; la première synthèse et la purge la lisent `FOR UPDATE`. Ordre des verrous de ligne : `FinsCollecteSeance`, puis `RetoursSeanceParticipations`, puis `RetoursSeance`. Le verrou de tâche périodique de la purge, s’il existe, se prend avant la transaction.
2. **Capture dans la transaction qui écrit la publication, sans refondre la publication.** Le repère s’écrit par `INSERT IGNORE` (ou équivalent sur la clé primaire) **dans la même transaction que l’écriture de `EnvoiEdt`**, sous les verrous que cette écriture prend déjà : publication et republication du mois (`lignesDuMois` et l’écriture de `envoiEdt.js`) et publication ponctuelle (`publierSeance`). La première transaction validée gagne ; une publication qui échoue n’écrit aucun repère. **Aucune écriture EDT ne sort de `notifierChangementSeance`** ; les contrôleurs, reports, imprévus, désactivation, créneaux, événements et horaires saisonniers ne changent pas. Le repère se calcule sur la ligne EDT réellement écrite, jamais sur la projection en lecture.
3. **A1 : toutes les affectations présentes à la bascule sont fermées.** 0123 leur insère un repère nul. Conséquence assumée : dans une école qui a planifié son semestre d’avance, la collecte ne s’ouvre qu’aux séances créées après la bascule, en pratique au semestre suivant.

**Complément du visa (chef, 17 déc., vers 21 h)**, sur les deux écarts relevés par Codex (rapport de 20 h 53) :

- **Modification 2 précisée.** Aucun des deux chemins de publication ne tient aujourd’hui de verrou entre la lecture et l’écriture de `EnvoiEdt`. Chacun reçoit donc une **transaction locale et courte** : relire sous verrou (`FOR UPDATE`) les lignes `EnvoiEdt` concernées, par `id_envoi` croissant ; écrire le JSON à partir de ces valeurs relues ; insérer le repère dans la même transaction. Création concurrente du même groupe-mois : reprise bornée sur la clé unique. Les appelants et les notifications ne changent pas, et les notifications restent hors de la transaction.
- **`backend/server.js` ajouté** au tableau, pour le seul import et l’appel de la purge dans la boucle quotidienne existante ; la purge par école et son verrou restent dans `periodiques.js`.

**Fichiers de la réalisation serveur** (remplace le périmètre élargi du § 5) :

| Fichiers | Objet |
|---|---|
| `backend/migrations/0123-fins-collecte-seance.js`, `backend/models/{FinCollecteSeance,index}.js` | Table, contrainte des deux colonnes, repères nuls à la bascule, retour arrière |
| `backend/services/calendrier/finCollecte.js` (nouveau), `backend/services/calendrier/{envoiEdt,versionPubliee}.js` | Calcul de l’instant (fuseau de l’école, A4) et `INSERT IGNORE` dans la transaction locale de l’écriture de `EnvoiEdt` (complément du visa) ; ajouts ciblés |
| `backend/routes/retourSeanceRoutes.js`, `backend/app.js`, `backend/services/retoursSeance/{droits,envoi,synthese,conservation}.js`, `backend/services/habilitations/matrice.js` | API du § 3, fermée par défaut (interrupteur serveur éteint), synthèse et purge selon le visa |
| `backend/services/taches/periodiques.js`, `backend/server.js`, `backend/middleware/loggerMiddleware.js` | Purge à l’échéance (appel quotidien dans `server.js`), journaux sans contenu ni identifiant de réponse |
| `backend/tests/integration/{finsCollecteSeanceMigration,finsCollecteSeancePublication,retoursSeance}.test.js` et tests unitaires voisins | Tests du § 8 ramenés au périmètre : bascule et repères nuls ; première publication mensuelle et ponctuelle ; republication et report sans changement du repère ; deux publications concurrentes, un seul repère ; publication en échec, aucun repère ; horaires saisonniers et A4 ; envoi contre première synthèse sur la ligne du repère ; isolation entre écoles et rôles |
| `docs/conformite/registre-traitements.md`, [fiche du module](../../plan/modules/MOB-application.md) | Registre (T-06) et module à la réalisation |

Web et application mobile : hors de ce lot, attribués plus tard par le coordinateur.

### Repère et identité

La migration 0123 ajoute `FinsCollecteSeance` dans la base de chaque école. Sa clé primaire `id_affectation` référence `Affectations.id_affectation` avec suppression en cascade à la suppression définitive de la séance. Cette clé est celle de la séance dans [le modèle Affectation](../../../backend/models/Affectation.js#L7), [la ligne publiée](../../../backend/services/calendrier/versionPubliee.js#L33) et [les deux tables de retours](../../../backend/migrations/0013-suivi-retours.js#L17). Les deux autres colonnes sont `fin_initialement_publiee_utc` (`DATETIME` interprété en UTC) et `jour_initialement_publie` (`DATE`). Une contrainte vérifie qu’elles sont renseignées ensemble ou nulles ensemble. La date civile sert aussi à garder le même `jour` pour tous les retours d’une séance déplacée. Planification possède la table et expose à Suivi sa lecture sous transaction.

Lors de la première écriture effective d’une ligne EDT, insérer une fois le couple formé par la date et l’instant de fin de cette ligne. `ligneDe` fournit la date et la fin publiée à la minute. Les deux chemins appliquent d’abord la variante saisonnière. La publication du mois passe par [`lignesDuMois`](../../../backend/services/calendrier/envoiEdt.js#L40), la publication ponctuelle par [`publierSeance`](../../../backend/services/calendrier/versionPubliee.js#L56). Seules les périodes confirmées interviennent dans [le calcul saisonnier](../../../backend/services/planning/ramadan.js#L13). Convertir les données exactes de la ligne avec `FUSEAU_ECOLE`, en s’appuyant sur [`instantLocal`](../../../backend/services/calendrier/ics.js#L46) après contrôle de l’unicité de l’instant civil. Un mois non envoyé, un envoi inchangé ou une publication ponctuelle sans mois cible ne capturent aucun nouveau repère.

La republication [remplace le JSON de l’envoi mensuel](../../../backend/services/calendrier/envoiEdt.js#L156). La publication ponctuelle [retire puis réinsère la ligne de séance](../../../backend/services/calendrier/versionPubliee.js#L73), parfois dans un autre mois ou une autre classe. Le repère vit sur l’identifiant d’affectation et demeure quand tous les envois cessent de référencer cet identifiant. Toute publication ultérieure conserve la ligne de repère, même nulle, y compris pour une séance mutualisée ou sans retour. Les corrections de créneau et de calendrier conservent aussi cette ligne. La [projection EDT en lecture](../../../backend/services/calendrier/versionPubliee.js#L97) recharge des créneaux et recalcule les horaires saisonniers. Elle ne sert jamais à recalculer le repère.

### Séances anciennes et reports

Proposition de reprise conservatrice, à valider à la question A1. À la bascule, 0123 insère une ligne aux deux valeurs nulles pour chaque affectation existante. La présence d’une ligne nulle marque une fin inconnue et ferme définitivement la collecte pour cet identifiant. Cette règle inclut les séances actuellement publiées, celles qui ont quitté tous les envois et les brouillons déjà présents dont l’absence de publication ne peut pas être prouvée. Le JSON actuel ne suffit pas à distinguer ces deux derniers cas. Une affectation créée après la bascule commence sans repère et sa première publication peut en créer un. Une absence de repère sur une séance déjà visible ferme également la collecte et déclenche un diagnostic de concordance.

La fenêtre est `[fin initialement publiée, fin initialement publiée + 48 h[`, mesurée en temps écoulé par l’horloge du serveur. Les conditions du § 3 continuent de s’appliquer. Un [report confirmé](../../../backend/services/planning/reportDecision.js#L87) change la date, le créneau et le statut sous le même `id_affectation`. Le [report sans date](../../../backend/services/planning/reportPlusTard.js#L24) passe ce même identifiant à `a_reprogrammer`, puis la [reprogrammation](../../../backend/services/planning/reportPlusTard.js#L71) propose une date avant la confirmation. Les références `date_seance_initiale` et `id_creneau_initial` ne figent pas les heures saisonnières ni les heures du créneau, que [la modification de la grille](../../../backend/controllers/creneauController.js#L119) peut changer sur place. Une séance à reprogrammer est fermée. Une fois le report publié et la séance terminée, seul le reliquat éventuel de la fenêtre initiale peut être offert, sous réserve de la réponse A2. Au-delà de sa clôture, le même identifiant ne peut plus recevoir de retours. Seule la création effective d’une autre affectation lui donne sa propre première publication. Le report courant ne crée aucune affectation.

### Questions au chef

| N° | Question | Proposition |
|---|---|---|
| A1 | Fermer aussi les brouillons existants dont l’historique de diffusion est indémontrable ? | Marquer chaque affectation présente à la bascule comme fin inconnue. Elle conserve son parcours EDT et sa collecte reste fermée, même lors de sa première publication visible après 0123. |
| A2 | Que faire si un report se termine avant l’échéance initiale ? | Offrir le temps restant seulement si la séance est publiée, terminée et sans report en attente. Fermer à l’échéance initiale, même si le report se termine plus tard. |
| A3 | Que capturer si la première ligne publiée annonce déjà une annulation ou un report sans date ? | Figer le jour et la fin affichés par cette première ligne si l’heure est exploitable. Le statut ferme la saisie et un retour à un statut actif conserve ces bornes. |
| A4 | Que faire si l’heure civile publiée correspond à zéro ou deux instants lors d’un changement de décalage ? | Conserver la publication EDT et marquer le repère inconnu. La collecte reste fermée pour cette affectation, avec un diagnostic technique sans compte ni contenu de retour. |

## 1. Objet et critère de « terminé »

Depuis la fiche d’une séance passée, l’étudiant peut transmettre volontairement une note entière de 1 à 5 et choisir un mot facultatif. Il peut le faire sur l’application ou sur le site. Un seul retour par étudiant et par séance. Après la clôture, l’enseignant affecté voit une synthèse de la séance à partir de cinq réponses. Les destinataires, les délais et le choix du mot sont soumis au chef au § 12.

La recette couvre l’envoi simultané depuis deux appareils, la reprise après une réponse réseau perdue, les droits sur chaque séance et la purge par école. La garantie proposée porte sur l’absence de lien individuel dans les données métier et les accès ordinaires. Les traces techniques privilégiées limitent cette garantie (§ 7).

## 2. Ce qui existe

| Source | Constat |
|---|---|
| [Écrans manquants](mob-ab-c-ecrans-manquants.md) | P2, depuis une séance passée, note de 1 à 5, mot court, état déjà envoyé. Le plan du 9 décembre réservait la réalisation à l’ouverture de la route. |
| [`0013-suivi-retours.js`](../../../backend/migrations/0013-suivi-retours.js#L17) et [`RetourSeance.js`](../../../backend/models/RetourSeance.js#L5) | `RetoursSeance` a une clé auto-incrémentée `id_retour`, une FK `id_affectation`, une note `TINYINT` avec bornes dans le modèle, un `mot` nullable de 40 caractères et un `jour` sans heure. Aucun champ compte, aucun horodatage automatique. |
| [`RetourSeanceParticipation.js`](../../../backend/models/RetourSeanceParticipation.js#L4) et [migration 0013](../../../backend/migrations/0013-suivi-retours.js#L33) | `RetoursSeanceParticipations` a pour clé primaire le couple `(id_affectation, id_user)`, avec deux FK et suppression en cascade à la suppression de la séance ou du compte. Aucun identifiant de retour, aucun jour ou horodatage. Les deux tables partagent la séance. La recherche d’usages sur la base du lot trouve les déclarations, les exports et l’association à `Affectation`. |
| [`monEmploiDuTemps.js`](../../../backend/services/planning/monEmploiDuTemps.js#L105) et [`versionPubliee.js`](../../../backend/services/calendrier/versionPubliee.js#L97) | L’emploi du temps étudiant tient compte des appartenances, années, groupes parents, mutualisations et de la version publiée. Isoler le contrôle d’une séance et réutiliser ces règles. |
| [`suivi.js`](../../../backend/services/planning/suivi.js#L49), [`appel.js`](../../../backend/services/presences/appel.js#L220) et [`fuseau.js`](../../../backend/config/fuseau.js#L30) | Le marquage automatique est périodique. Les chemins d’appel peuvent passer à `realise` sans renseigner `realisee_le`. L’heure de fin du créneau effectif dans le fuseau de l’école fixe l’ouverture proposée. |

## 3. Parcours et contrat proposés

- **Étudiant.** Séance publiée pour sa classe à la date du cours, terminée et sans annulation ni report en attente. Fenêtre `[fin, fin + 48 h[` selon l’horloge du serveur et le fuseau de l’école, avec les horaires effectifs publiés, y compris les horaires saisonniers. L’état de présence et la possession d’un téléphone sont facultatifs. Une correction du créneau après la fin initialement publiée ne rouvre jamais une collecte pour le même identifiant. Une nouvelle occurrence se publie avec son propre identifiant. Vérifier ce point dans les chemins de report, de republication et de modification directe avant ouverture du pilote.
- **Saisie.** Le bloc « Votre retour sur cette séance » donne l’échéance, la mention d’information, cinq choix de note sans valeur présélectionnée et un mot facultatif parmi des libellés traduits comme « Clair », « Rapide » ou « Difficile ». Le serveur accepte uniquement des codes de la liste, ou l’absence de mot, et limite le champ à 40 caractères au plus. Le vocabulaire fermé évite d’exposer des noms, des informations de santé ou des insultes. Il n’y a pas de texte à modérer en V1. Si le chef retient le texte libre, il faut lui soumettre un circuit de modération humaine avant tout affichage, limité à 40 caractères, avec consigne de rédaction, accès et purge dédiés. Cette variante reste fermée tant qu’un plan visé ne couvre pas le risque de ré-identification par le contenu et la faisabilité sans migration.
- **Enseignant.** Seul l’enseignant affecté dans la version publiée de la séance lit sa synthèse, une fois la fenêtre close et dès cinq réponses valides. Un seul résultat pour toute la séance, sans sous-groupe ni ventilation par jour. Afficher une moyenne arrondie à un chiffre après la virgule et les catégories choisies chacune par au moins cinq étudiants, sans effectifs exacts. Les réponses individuelles, l’ordre et la liste de participation restent inaccessibles par les interfaces et les routes métier. La direction, la scolarité, les parents, les autres enseignants et les étudiants n’ont pas accès à la synthèse. Toute délégation aux co-enseignants demande une décision du chef.

| Route proposée | Résultat et contrôle |
|---|---|
| `GET /api/retours-seance/:id/moi` | Étudiant concerné. Renvoie l’état d’ouverture, la date de fermeture et, pendant la fenêtre, le statut de son propre envoi. Aucun contenu saisi. |
| `POST /api/retours-seance/:id/moi` | Même droit et fenêtre. Corps JSON limité à `note` entière et `mot` facultatif. `204` sans identifiant pour un premier envoi ou un envoi déjà accepté pendant la fenêtre. `400` si l’entrée est invalide, `409` si la fenêtre est fermée. |
| `GET /api/retours-seance/:id/synthese` | Enseignant affecté. Avant la clôture, état d’attente sans compteurs. Après, synthèse ou état « Résultat indisponible » si le seuil est insuffisant ou la durée de consultation écoulée. |

Les trois routes exigent une session, contrôlent l’activation et répondent `404` hors portée. Réponses privées avec `Cache-Control: no-store`. Sur mobile et site, après un échec réseau, relire l’état de l’envoi avant de proposer « Réessayer ». Garder le brouillon en mémoire de l’écran, à effacer à la fermeture ou au changement de compte ou d’école.

## 4. Écriture et lecture

**Avenant 1** (points 1 à 4 remplacés par la modification 1 du visa pour les retours et par la modification 2 pour la publication). Réutiliser `prendreVerrouPlanning` et le modèle d’`ecrireStructure` dans [structurePlanifiee.js](../../../backend/services/planning/structurePlanifiee.js#L25). Le verrou MySQL nommé `<base>:planning` est pris sur la connexion porteuse avant d’ouvrir la transaction de travail de l’école via [`enTransaction`](../../../backend/models/acces.js#L11), puis libéré après validation ou annulation. La transaction d’[`enregistrerSeance`](../../../backend/services/planning/seances.js#L52) verrouille déjà la ligne `Affectations` en écriture. Aujourd’hui, ni les écritures mensuelles ni la [mise à jour ponctuelle](../../../backend/services/calendrier/versionPubliee.js#L56) ne partagent ce verrou. La transaction [`prevenir`](../../../backend/services/calendrier/envoiEdt.js#L100) porte sur les notifications.

1. Prendre le verrou de planification à l’entrée, avant toute lecture qui décide de publier ou d’accepter un retour et avant tout verrou de ligne. Transmettre la transaction aux lectures des groupes, séances, créneaux, variantes et envois, ainsi qu’à leurs écritures concernées. Réutiliser la transaction passée par l’appelant dans les fonctions internes, sans reprendre le verrou. Pour une mutation qui republie, la modification de séance, la décision de report le cas échéant, le repère et le JSON publié valident ensemble. Les écritures liées d’une classe par mois sont atomiques. Les notifications et courriels existants partent après validation et hors verrou.
2. Pour les chemins qui en ont besoin, prendre les verrous de ligne dans cet ordre après le verrou de planification. `Affectations` par identifiant croissant, puis `FinsCollecteSeance` dans le même ordre, puis `EnvoiEdt` par identifiant croissant pour les écritures, puis `RetoursSeanceParticipations` avant `RetoursSeance`. Reprendre le verrou `FOR UPDATE` sur l’affectation pour l’envoi et la purge. Ne pas remonter des tables de retours au planning avec un verrou déjà tenu. Si la purge utilise le verrou de tâche périodique, l’ordre est verrou de tâche, puis verrou de planification, puis transaction de travail. Les requêtes interactives ne prennent pas le verrou de tâche. Les lectures de droits et de portée suivent le même contexte et ont lieu avant de rendre l’état ou la synthèse.
3. Appliquer ce contrat à la première publication et à la republication mensuelles, à `publierSeance`, à la modification directe, aux reports avec ou sans date et au retrait d’une séance. La [modification d’affectation](../../../backend/controllers/affectationController.js#L140), le [report confirmé](../../../backend/services/planning/reportDecision.js#L96) et le [report sans date](../../../backend/services/planning/reportPlusTard.js#L29) séparent aujourd’hui la mutation de l’alerte qui republie. Sortir l’écriture EDT de [`notifierChangementSeance`](../../../backend/services/planning/seances.js#L190) pour la faire dans la transaction métier, y compris pour les [imprévus](../../../backend/services/planning/imprevus.js#L106), la [désactivation](../../../backend/services/desactivation/desactivation.js#L35) et les reports avec `avis: false`. Les alertes d’[examen](../../../backend/services/planning/examens.js#L266) et de [réservation](../../../backend/services/planning/reservations.js#L155) utilisent ce même service avec un objet sans identifiant d’affectation. Coordonner aussi les écritures d’horaires utilisées par le premier calcul, notamment la [modification directe du créneau](../../../backend/controllers/creneauController.js#L142), la mise à jour saisonnière via [l’événement](../../../backend/controllers/evenementController.js#L92) et [la confirmation ou le retrait d’horaire](../../../backend/services/planning/apercuHoraire.js#L208). Elles laissent les repères déjà pris intacts. Une publication qui échoue annule la création du repère et les écritures de publication de cette transaction.
4. Pour `POST`, lire l’horloge après acquisition du verrou et vérifier le repère, la séance et la fenêtre. Une fin inconnue ou absente donne l’état fermé sans échéance pour l’étudiant autorisé et `409` sur l’envoi. Conserver `404` hors portée et rendre la synthèse indisponible si aucune clôture fiable n’existe. Un échec d’acquisition ne produit aucune réponse métier sur une fenêtre supposée ouverte, ni aucune écriture.

Dans la transaction, insérer d’abord `(id_affectation, req.user.id_user)` dans les participations. Insérer ensuite `(id_affectation, note, mot, jour)` dans les retours. `jour` reçoit la date civile initialement publiée, commune à toutes ses réponses, pour écarter une information sur la date réelle de dépôt. Valider les deux écritures ensemble. Une erreur à la seconde insertion annule aussi la participation, ce qui rend la reprise possible. Traiter le seul conflit sur la clé de participation comme un envoi déjà accepté, après annulation de la seconde transaction. La réponse HTTP ne renvoie ni identifiant de réponse ni contenu.

La synthèse compte les réponses dans `RetoursSeance` et se calcule sur ces seules lignes. Le service ne joint jamais les réponses aux participations. Pour éviter une synthèse partielle à la clôture, la décision d’écrire et la première lecture publiable se synchronisent sur la même séance. Une purge attend aussi la fin de toute transaction d’envoi. Les refus, la rotation des journaux et l’extinction restent indépendants de la saisie.

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant API as API de l’école
    participant P as Participations
    participant R as Retours
    actor T as Enseignant affecté
    E->>API: Note et mot facultatif pour la séance
    API->>API: Vérifier droits et fenêtre côté serveur
    API->>P: Insérer séance et compte dans la transaction
    alt Première participation
        API->>R: Insérer séance, note, mot et jour dans la même transaction
        API-->>E: 204 après validation des deux écritures
    else Participation existante
        API-->>E: 204 sans seconde réponse
    end
    T->>API: Consulter après la clôture
    API->>R: Calculer la synthèse et appliquer le seuil
    API-->>T: Synthèse ou résultat indisponible
```

## 5. Fichiers prévus pour la mise en œuvre après visa

**Avenant 1** (remplacé par la liste de fichiers du visa). Le périmètre proposé s’étendait aux points d’écriture EDT suivants, sous réserve de l’attribution des fichiers par le coordinateur au § 9.

| Fichiers | Objet | Taille visée |
|---|---|---|
| `backend/routes/retourSeanceRoutes.js` et `backend/app.js` | Routes, contrôles, montage et interrupteur serveur éteint par défaut | Un routeur court et le montage |
| `backend/services/retoursSeance/{droits,envoi,synthese,conservation}.js` | Éligibilité, transaction, synthèse et purge. Modèles via `backend/models/index.js`, transactions via `backend/models/acces.js`. Droits nommés de saisie et de lecture dans `backend/services/habilitations/matrice.js`, en reprenant les gardes déjà branchées sur la branche cible. | Moins de 200 lignes par service |
| `backend/migrations/0123-fins-collecte-seance.js`, `backend/models/{FinCollecteSeance,index}.js` et service de publication du repère dans `backend/services/calendrier/` | Table, modèle et capture à la première publication. Le service de retours lit l’instant UTC sauvegardé. | Une migration et un modèle courts |
| `backend/services/calendrier/{envoiEdt,versionPubliee}.js`, `backend/services/planning/{monEmploiDuTemps,structurePlanifiee}.js` | Propager le verrou et la transaction. Partager le contrôle d’appartenance et lire le repère avec la publication. | Extraction ciblée, sans allonger un gros fichier |
| `backend/controllers/{affectationController,creneauController,evenementController}.js`, `backend/services/planning/{seances,reportDecision,reportPlusTard,apercuHoraire,imprevus}.js`, `backend/services/desactivation/desactivation.js` | Câbler les mutations, le report et la republication ponctuelle selon le § 4. Garder les alertes hors de la transaction. | Ajouts ciblés, extraction si nécessaire |
| `backend/tests/integration/{finsCollecteSeanceMigration,finsCollecteSeancePublication}.test.js` | Vérifier le schéma, la bascule et les parcours de publication sur MySQL. Les refus et la fenêtre sont aussi couverts dans la recette de l’API. | Suites séparées par objet |
| `backend/server.js`, `backend/services/taches/periodiques.js`, `backend/middleware/loggerMiddleware.js` | Passage de purge sous verrou par école, masquage propre à la route et erreurs sans contenu ou identifiant de réponse | Ajouts ciblés |
| `frontend/src/components/emploi-du-temps/{FicheSeance,RetourSeance}.jsx`, `frontend/src/services/retoursSeance.js`, dictionnaires sous `frontend/src/i18n/` | Saisie étudiante et synthèse enseignant depuis la fiche du planning web, API authentifiée et libellés | Un bloc dédié |
| `mobile/src/seance/{BlocRetourSeance,BlocSyntheseRetour}.jsx`, `mobile/src/seance/retoursApi.js`, `mobile/src/i18n.js` | Blocs natifs, états réseau et traductions. La session version C branche le bloc étudiant à `mobile/src/app/seance/[id].jsx` et le bloc enseignant à son point d’entrée après accord avec Alexis. | Blocs hors de `mobile/src/app/`, tests ciblés |
| `shared/fonctions.js`, `backend/tests/integration/retoursSeance.test.js`, tests web et mobiles au voisinage des blocs, `docs/conformite/registre-traitements.md`, [fiche du module](../../plan/modules/MOB-application.md) | Interrupteur des interfaces, recette et mise à jour du registre et du module à la réalisation | Deux scénarios d’isolation, rôle et école, dans la suite d’intégration |

Le lot présent écrit la conception et sa fiche de session. Le coordinateur fixe le périmètre d’écriture de la réalisation, dont le câblage de navigation réservé aux sessions version C et Alexis.

## 6. Données, purge et proposition pour T-06

**Avenant 1. Migration 0123, additive et réversible.** `up` crée la table InnoDB `FinsCollecteSeance` et insère les marqueurs nuls des affectations existantes selon la reprise proposée. La bascule se fait avec les anciennes instances et toute écriture de séances ou de publication arrêtées, jusqu’à la mise en service des nouveaux chemins. La reprise d’un `up` interrompu avant la fin complète seulement les lignes manquantes et conserve celles déjà inscrites. Après bascule, le [migrateur Umzug](../../../backend/migrations/migrator.js#L8) n’exécute la migration qu’une fois par base d’école. `down` retire uniquement cette table, dans les conditions du § 10. Aucune donnée ni contrainte de 0013 ou de l’EDT n’est remplacée. Tout fichier de migration de cet avenant porte le seul numéro 0123.

Les tables existantes suffisent pour la déduplication et l’agrégation. Le service de suivi possède ces données. MOB utilise le contrat serveur. Avant le pilote, vérifier dans chaque base les contraintes de 0013, le moteur transactionnel et l’absence de lignes héritées incohérentes. Si un écart apparaît, laisser la fonction fermée pour la base concernée et soumettre le traitement au chef. L’effacement d’une séance entraîne la suppression des deux types de lignes. La suppression d’un compte efface sa participation par cascade. Pour une demande d’effacement traitée par l’école, éviter de rendre un compte encore actif éligible une seconde fois pendant la fenêtre. Les droits sur une réponse individuelle ne peuvent pas être servis par une recherche applicative au compte. L’école traite les demandes et peut retirer les retours de la séance en bloc sur instruction, si nécessaire.

Proposition de conservation en base active. Trace nominative jusqu’à la clôture, puis suppression au prochain passage quotidien. Retours jusqu’à 90 jours après la clôture, puis disparition de la synthèse et purge au prochain passage quotidien. Chaque école exécute une purge relançable sous son propre verrou. En cas de restauration, rejouer la purge avant de rouvrir les accès. T-20 prévoit 14 jours de rotation pour les copies chiffrées. Confirmer sur l’installation pilote la durée locale des journaux binaires et celle des copies avant d’établir la notice.

**Avenant 1.** La synthèse et la purge appliquent la clôture du § 4 à tout retour créé par le lot. Le repère ne contient aucun compte ni donnée de réponse. Il suit la durée de vie de l’affectation et survit à la purge des retours, pour empêcher toute réouverture lors d’une future republication. Un retour hérité sans clôture fiable est une anomalie à faire traiter par le chef selon le contrôle préalable ci-dessus. Garder l’accès fermé et ne pas extrapoler sa date de purge à partir de l’EDT actuel.

**Ajout proposé à [T-06](../../conformite/registre-traitements.md#t-06--appel-présences-visa-retours-de-séance).** Finalité propre au retour de séance, améliorer le déroulement des cours à partir d’un retour volontaire, sans effet sur l’assiduité, les résultats ou la paie. Personnes, étudiants du supérieur majeurs pour la V1 et enseignant affecté. Données, séance, note de 1 à 5, mot facultatif issu d’une liste fermée et jour de la séance, avec trace nominative d’unicité séparée. Destinataire métier, enseignant affecté pour la synthèse après clôture à partir de cinq réponses, étudiant pour son propre état d’envoi. Accès technique limité à l’exploitation autorisée. Aucun envoi déclenché par le traitement, copies d’exploitation couvertes par T-20. Garde, participation jusqu’à la clôture et réponses 90 jours après, avec purge quotidienne. Candidat de base à examiner par l’école et son juriste, art. 4 e de la loi 09-08 et art. 6 § 1 f du RGPD si applicable pour une école privée, art. 4 d et art. 6 § 1 e pour une école publique lorsqu’une mission le justifie. L’école confirme le fondement applicable, les formalités, la notice avant collecte, les droits, les durées et le besoin d’une analyse d’impact. Mettre à jour aussi la ligne de synthèse de T-06 en conservant les règles propres à l’appel et aux présences. [Loi 09-08, art. 3 à 5](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf) · [RGPD, art. 5, 6, 13 et 35](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)

## 7. Sécurité, isolation et exigences produit

- **Garantie et limite.** Aucun identifiant commun de contribution, aucune date d’envoi dans les tables et aucun accès métier individuel. L’identifiant auto-incrémenté indique toutefois un ordre d’insertion. Le contexte d’une petite classe et les observations extérieures peuvent permettre des déductions, même au seuil proposé. La personne qui a accès au journal binaire MySQL peut rapprocher les deux écritures dans la même transaction. La suppression de `id_user` dans la table de réponses ne suffit donc pas à garantir un anonymat absolu. Formulation proposée à l’étudiant « Votre enseignant voit seulement une synthèse de la séance si au moins cinq personnes répondent. Le service garde temporairement la trace de votre participation pour éviter un second envoi. » Si l’exigence couvre aussi les accès techniques privilégiés, garder la collecte fermée et soumettre une nouvelle conception au chef. [Manuel MySQL, transactions et journal binaire](https://dev.mysql.com/doc/refman/8.4/en/commit.html) · [RGPD, considérant 26](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)
- **Traces et rôles.** L’acteur vient de la session, jamais du corps de la requête. Appliquer la protection CSRF du site et les gardes d’authentification et de rôle de Planner. Aucun corps, note, mot ou identifiant de réponse dans les traces. Masquer l’identifiant de séance pour ces routes dans les journaux HTTP et vérifier aussi les erreurs Sequelize, traces SQL, journaux mobiles et ceux du proxy. Conserver pour la sécurité les seules traces prévues par la politique, sans contenu de réponse ni donnée permettant de le retrouver dans les journaux applicatifs. Réserver clés de sauvegarde et journaux binaires aux personnes d’exploitation autorisées, en contrôlant ces accès. Aucun push, courriel, trace d’analyse d’usage ni IA.
- **Isolation.** [Audit](../plateforme/18-audit-isolation.md), I-1 pour les modèles et la transaction d’école, I-7 pour les purges, I-11 pour les sauvegardes et I-12 pour l’origine du mobile. EP-12 exige le test inter-écoles et couvre l’export de l’école quand ce chemin sera disponible. Toute mise en œuvre de cet export doit préserver la séparation des données, avec visa sur ses destinataires et son contenu. EP-15 exige le test des routes authentifiées. Limiter l’activation du pilote au contexte d’école autorisé côté serveur, sans nouvelle colonne, et à une population dont l’éligibilité majeure est confirmée par l’école ou vérifiable par un mécanisme validé. Sinon, laisser l’école fermée. Un pilote du supérieur peut comprendre des mineurs.
- **Interface.** Un seul bouton principal « Envoyer mon retour », cinq valeurs libellées et accessibles au lecteur d’écran, erreurs et confirmation annoncées, focus visible et retrouvé sur le site, mise en page à 320 px et à 200 % et vérification du sens droite-gauche. Réutiliser les composants et la charte. Aucune animation requise. Remplir la [grille d’interface § 9](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran) dans la PR de réalisation.

## 7 bis. Ce que disent les études

Public initial du supérieur. Ni devise ni pays ni heure locale du terminal requis. La date vient du planning et le fuseau de la configuration de l’école. [Synthèse des études, § 4 et 5](../../etude-marche/14-reprendre-et-depasser.md)

| Ligne | Application |
|---|---|
| N1 et EP-19 | Mesurer le coût à l’ouverture de la fiche, requêtes et octets transférés. Une réponse JSON courte à l’ouverture du bloc, selon le rôle. |
| R9 et N2 | Réservés à l’appel tenu par l’enseignant. Le retour est facultatif et se transmet via le compte de l’étudiant au retour du réseau. |
| R10 et N3 | Sans objet, le retour ne déclenche aucun téléchargement de document. |
| M8 | Parcours de recette avant mise en service, interrupteur d’arrêt sans migration. |

## 7 ter. EP-18 dans les trois contextes

| Contexte | Parcours et preuve attendue |
|---|---|
| A. Sans appareil personnel | Donner accès au site depuis un poste partagé, avec session individuelle et fermeture de session après usage. Vérifier qu’un second compte ne voit ni brouillon ni état du précédent. |
| B. Connexion lente ou coupée | Mesurer le chemin sous Slow 3G. La fiche mobile déjà en cache reste lisible en cas de coupure. Si elle arrive pendant la saisie, garder le brouillon en mémoire et réessayer en ligne avant l’échéance, après relecture de l’état côté serveur. Vérifier coupure avant puis après validation. |
| C. Projecteur ou salle sans équipement | L’enseignant peut annoncer l’accès au formulaire et l’échéance. La collecte reste individuelle sur un poste connecté, éventuellement plus tard dans la fenêtre. Si aucun accès n’est possible avant sa fin, le retour reste facultatif et la séance est suivie par les canaux ordinaires. Aucun retour nominatif saisi par l’enseignant, aucune fiche papier à ressaisir dans cette fonction. Vérifier le parcours web sur poste en libre-service. |

## 8. Tests à écrire après visa

| Niveau | Preuves demandées |
|---|---|
| Unité | Note entière entre 1 et 5, bornes et valeurs inattendues, mot absent ou valeur autorisée, refus des mots libres et des champs d’identité injectés. Calcul de l’heure de fin, passage minuit, changement de fuseau ou horaire saisonnier, tests juste avant et après les deux bornes. |
| Intégration MySQL | Deux `POST` concurrents du même compte et de la même séance créent une seule participation et une seule réponse. Un échec injecté entre les deux insertions laisse zéro ligne dans chaque table puis la reprise fonctionne. Une réponse réseau perdue ne déclenche aucune réécriture. Vérifier la réception distincte de deux étudiants de la même séance. |
| Intégration MySQL, preuve du découplage métier | Deux comptes envoient des notes et des mots différents. Vérifier le schéma appliqué et les données sauvegardées. Chaque participation contient uniquement la séance et le compte. Chaque réponse contient uniquement son ID propre, la séance, la note, le mot et le jour commun. Vérifier l’absence d’identifiant commun de contribution et d’heure de réponse. Prouver que, par compte, l’API restitue seulement l’état d’envoi et qu’aucune API métier ne restitue de ligne brute. Tester les journaux applicatifs avec des valeurs fictives et vérifier que la revue technique identifie le journal binaire comme limite distincte de cette preuve. |
| Intégration droits et synthèse | Session absente, étudiant hors de la séance, enseignant non affecté, direction, et deux écoles avec mêmes identifiants. Séance dépubliée, reportée, annulée ou corrigée après fermeture. Aucune synthèse à quatre retours ou avant clôture, une à cinq après clôture. Une catégorie choisie quatre fois reste masquée. Tester la dernière écriture concurrente avec la première lecture publiable. |
| Intégration conservation | Fenêtre en cours intacte, purge des participations après clôture sans supprimer les réponses, réponses retirées à leur échéance, retrait de la synthèse avant la tâche, deuxième purge sans effet, isolation par école et contrôle après restauration. |
| Parcours site et application | Offre de saisie, envoi, reprise réseau, absence de reprise du brouillon par un second compte, refus explicite à l’échéance, lecture de la synthèse enseignant. Tester focus clavier, lecteurs d’écran, agrandissement et traductions. Mesurer requêtes et poids. Données fictives uniquement. |

**Avenant 1. Scénarios supplémentaires après visa.**

| Niveau | Preuves demandées |
|---|---|
| Concordance du schéma | Comparer `describeTable` et les contraintes MySQL au modèle `FinCollecteSeance`. Vérifier les trois champs, la PK/FK de même type que `Affectations`, la cascade, les deux valeurs nulles admises ensemble et le stockage UTC à la lecture comme à l’écriture. Vérifier le numéro unique dans [le contrôle d’architecture](../../../backend/tests/architecture/numerosMigrations.test.js#L18). Comparer aussi les envois et les données 0013 avant et après 0123. |
| Intégration MySQL de 0123 | Préparer une base juste avant 0123 avec séances visibles, retirées et en brouillon. Après `up`, chaque affectation héritée a exactement un marqueur nul. Sa republication garde ce marqueur et l’API reste fermée. Une séance créée après la bascule obtient un seul repère à sa première publication. Vérifier une reprise de `up` avant remise en service, puis `down` sur une base de recette et `up` de nouveau, en comparant 0013, affectations et envois. |
| Intégration MySQL des publications | Republier un mois après correction de la fin, avec zéro retour, puis essayer de saisir après l’échéance d’origine. Tester l’envoi ponctuel qui déplace la ligne d’un mois ou d’une classe, une première publication ponctuelle dans un mois déjà publié et une opération sans mois cible. Dans chacun des cas, vérifier l’absence ou l’unicité du repère selon l’écriture réellement validée. |
| Intégration MySQL des reports et modifications | Tester le report confirmé, le passage à `a_reprogrammer` avec ou sans avis puis la confirmation, la modification directe de la séance et la modification des heures du créneau sur place. Vérifier la clé identique, le repère et le `jour` d’origine, le refus pendant un report en attente et après clôture, puis le repère distinct d’une nouvelle affectation. |
| Intégration MySQL horaire saisonnier | Publier sous période confirmée et comparer l’heure effective publiée à l’instant capturé. Modifier ensuite la période ou retirer sa confirmation et republier. Vérifier la conservation de l’instant, les deux bornes exactes sur 48 h écoulées et le passage d’un changement de décalage. Couvrir une heure civile inexistante ou ambiguë selon la réponse A4. |
| Intégration MySQL concurrence | Sur des connexions séparées, opposer deux publications de la même séance, dont une mensuelle et une ponctuelle. Un seul repère et la fin de la première transaction validée. Injecter un échec après création du repère et avant écriture de l’envoi. Vérifier la reprise sans état partiel. Opposer aussi publication, envoi d’un retour, première synthèse et purge à l’échéance. Vérifier l’absence d’interblocage, la libération du verrou après erreur et le refus sans écriture si le verrou est indisponible. |

## 9. Étapes de livraison

**Avenant 1.** Soumettre cet avenant et les réponses A1 à A4 au chef avant toute écriture de code ou de migration. Après le visa, le coordinateur confirme le périmètre avec Planification. Livrer 0123 et les écritures EDT coordonnées avec le serveur sans ouvrir la saisie. Vérifier la migration et la concurrence sur MySQL avant que le chef lance la bascule. La recette et la décision d’activation restent aux étapes ci-dessous.

1. Soumettre ce plan au chef et consigner ses décisions. L’école et le juriste confirment la proposition T-06 avant activation.
2. Après visa, le coordinateur attribue les fichiers, en particulier les points d’entrée mobiles. Livrer d’abord validation, API, contrôles de confidentialité et purge, avec la fonction fermée et le registre à jour.
3. Brancher les écrans web et mobiles, boucler la recette et faire relire les droits et les traces. Le chef décide de l’activation pour le pilote.

## 10. Risques et retour arrière

Une correction de planning qui rouvre la même séance, la lecture d’un journal binaire et la taille d’un groupe sont les principaux risques. L’interrupteur coupe les trois routes et les entrées UI. Les tâches de purge continuent à courir pour les données déjà collectées. En cas de problème de portée ou de confidentialité, laisser l’accès fermé pendant la vérification par le chef et l’école. Les copies continuent leur rotation selon T-20.

**Avenant 1.** Le verrou par école peut retarder les éditions si la génération le tient déjà. Garder les transactions courtes, les notifications hors verrou et l’attente bornée de `prendreVerrouPlanning`. Le verrou nommé mobilise une connexion en plus de la transaction de travail. Avant de l’étendre aux requêtes HTTP, limiter les prises concurrentes dans le même processus par base et vérifier l’accès à la seconde connexion sous charge, d’après le [blocage de pool constaté pour les tâches périodiques](../../../backend/services/taches/periodiques.js#L39). La capture reste active quand la saisie est éteinte. La bascule vérifie les comptes de marqueurs avant la reprise des écritures et la cohérence entre repères et lignes publiées avant le pilote.

En cas de retour applicatif, couper la collecte et conserver 0123 avec ses repères. Maintenir la purge sur le code compatible avec 0123 pour toute collecte déjà ouverte. Si un ancien code doit reprendre les écritures EDT, couvrir la période sans capture avant de rouvrir. Tout identifiant sans repère dont la première publication pendant cet intervalle est indémontrable reçoit un marqueur nul sous verrou. Pour un `down` de schéma, arrêter les écritures sur le repère et préserver d’abord les lignes non nulles dans une sauvegarde par école vérifiée. Le `down` refuse tant que de tels repères restent en table. Le chef peut ensuite faire retirer la table après sauvegarde et retrait contrôlé des lignes non nulles. Au redéploiement, restaurer les repères d’origine des affectations encore présentes et garder fermées les fins indémontrables. Vérifier la purge après restauration et avant ouverture des accès.

L’exception de schéma au § 11 se limite à 0123. L’avenant couvre la capture, la bascule et la synchronisation de la collecte. La reconstruction des anciennes publications, la refonte du circuit EDT de notification et la création d’un nouvel identifiant lors d’un report restent hors périmètre.

## 11. Hors périmètre

Notes scolaires et décisions RH, tableau de bord et exports de synthèses, saisie par un tiers, brouillon persistant, notification, activation pour des mineurs, texte libre en V1 et changement de schéma.

## 12. Questions au chef

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Quel niveau de confidentialité doit tenir, y compris pour l’exploitant ? | Valider la séparation dans les données et les accès métier, avec la limite explicite du journal binaire. Si le lien doit aussi être impossible pour l’exploitant, garder la collecte fermée et revoir la conception. | Retenue telle quelle (17 déc.) |
| 2 | À partir de quand et sous quelle forme publier le résultat ? | Après clôture, à partir de cinq réponses, moyenne arrondie pour la séance entière et catégories choisies au moins cinq fois. | Retenue telle quelle (17 déc.) |
| 3 | Qui d’autre peut consulter le résultat ? | L’enseignant affecté seul en V1. Aucun accès pour un autre rôle, y compris la direction et la scolarité. | Retenue telle quelle (17 déc.) |
| 4 | Quand ouvrir et fermer la saisie, qui peut répondre ? | De la fin effective du créneau publié à 48 h après, pour tout étudiant majeur éligible de la classe, indépendamment de l’appel. Une correction ne rouvre pas le même identifiant. | Retenue telle quelle (17 déc.) |
| 5 | Combien de temps garder chaque donnée ? | Participation jusqu’à clôture, réponses 90 jours après clôture, purge quotidienne et T-20 pour les copies. Vérifier les durées locales des journaux d’exploitation. | Retenue telle quelle (17 déc.) |
| 6 | Faut-il accepter un mot libre ? | Mot facultatif choisi dans une liste pédagogique, codes d’au plus 40 caractères. Soumettre un avenant avec modération humaine si le chef souhaite plus tard du texte libre. | Retenue telle quelle (17 déc.) |
| 7 | Quels sites et quelles conditions d’ouverture ? | Une école pilote du supérieur, population majeure vérifiée, saisie depuis le web et le mobile, synthèse enseignante dans les deux, sans envoi différé automatique. | Retenue telle quelle (17 déc.) |
| 8 | Quelle rédaction de T-06 et quelle validation avant collecte ? | Approuver la rédaction du § 6 comme proposition. Faire confirmer à l’école et à son juriste la base applicable, les formalités, la notice et l’analyse d’impact éventuelle avant activation. | Retenue telle quelle (17 déc.) |
