# STA-05 · Mon stage — conception

| | |
|---|---|
| Module | [STA · Stages et alternance](../../plan/modules/STA-stages-alternance.md) |
| Branche | `doc/sta-05-mon-stage`, issue de `origin/main` (`bf700917`) |
| Rédigé par | Codex, le 18 décembre 2026 |
| **Validé** | **Visé par le chef le 18 déc. 2026** (outil de questions, inscrit à 14 h 12) : les six propositions du § 3, migration comprise (trois tables ; numéro à réserver par le coordinateur au moment du code). Code après la fusion de VSC-15b. |

## 1. Objet et critère de terminé

Sur le site et dans l’application, l’étudiant ouvre **Mon stage**, déclare son stage, consulte les jalons et les présences, échange avec son encadrant de l’école et dépose son rapport et sa présentation. Chaque document a son échéance, son état et son reçu. Après une coupure ou un changement de canal, l’étudiant retrouve le dernier dépôt confirmé. L’encadrant voit les stages qui lui sont attribués et peut lire les dépôts. Une remise papier attestée fournit aussi un reçu. L’école retrouve la déclaration et le suivi sous le même identifiant de convention.

## 2. Ce qui existe

- **STA-02, lot 1** (#400, `7b9b0d4f`, 0105). `ConventionsStage` porte l’étudiant, la filière, l’entreprise, les missions, les dates et le tuteur. L’étudiant crée un brouillon et dépose la convention. L’administration ou le responsable de filière habilité signe ou refuse. Une signature fige la convention. [Plan du lot 1](sta-02-conventions.md) · [routes](../../../backend/routes/conventionStageRoutes.js).
- **STA-02, lot 2** (#409, `20e7202e`, 0106). `main` contient la migration, le serveur et le site, en plus du plan. La convention signée a un référent scolaire, trois jalons et des présences autonomes par demi-journée. Le tuteur saisit les présences de la semaine courante avec son lien révocable. Le service connaît déjà le référent et les responsables de filière autorisés. Le commentaire du jalon représente un compte rendu. [Plan du lot 2](sta-02-presence-jalons.md) · [service de suivi](../../../backend/services/stages/suivi.js) · [routes de suivi](../../../backend/routes/suiviStageRoutes.js).
- **Mobile** (`origin/feat/mob-ab-c`, `c56df10c`). `mobile/src/app/stage/index.jsx` donne accès à Mon stage, aux offres, à Partager et aux anciens. `stage/moi/` contient la liste, la saisie et la fiche. La fiche a les actions du brouillon et lit déjà le suivi des conventions signées via `mobile/src/api/donnees.js`. `mobile/src/stage/SuiviStage.jsx` affiche jalons et demi-journées. Ces écrans existent aussi sur `main`, avec quelques écarts de présentation. La version enseignant de Mon stage reste à livrer.
- **VSC-15b** (`origin/feat/vsc-15b-livrables-equipes`, `a0f8fbc7`, 0118, en attente de fusion). `livrablesProjetsFiliereRoutes.js`, `rendusProjetFiliere.js` et `frontend/src/services/rendusProjet.js` portent les dépôts privés, le reçu, les préconditions de version, la remise papier et la reprise par lecture du reçu. Les octets sont conservés dans la base de l’école. Le téléchargement utilise `Range` et `If-Range`. Une coupure avant confirmation impose de réenvoyer le corps complet si le serveur n’a rien confirmé.
- **Formats**. Le PPTX est déjà connu du contrôle serveur et accepté côté bibliothèque et sur VSC-15b pour `presentation`. L’acceptation s’applique par route. STA-05 doit donc déclarer ses propres formats autorisés en réutilisant le validateur. [Validation des fichiers](../../../backend/utils/fichiers.js) · [formats bibliothèque](../../../backend/services/bibliotheque/fichiers.js) · [règles documentaires partagées](../../../shared/documents.js).

## 3. Questions au chef

Les réponses ci-dessous sont des propositions à viser avec le plan.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | La déclaration est-elle la convention existante ? Quand le suivi et les remises s’ouvrent-ils ? | Un seul dossier `ConventionsStage`. Dès le brouillon, l’étudiant voit l’état de sa déclaration. Une fois la convention signée, il accède au suivi, aux échanges et aux deux remises. | Comme proposé (chef, 18 déc.) | Parcours et contrat |
| 2 | Quels échanges et quels rôles sur le site et l’application ? Qui traite un stage ancien sans référent ? | Un fil texte par convention entre l’étudiant et le référent, sans pièce jointe. Référent actif seul pour les échanges côté école. La scolarité habilitée peut attribuer ou corriger le référent et suivre les états par convention. Elle intervient sur le papier. Le tuteur garde son accès aux présences. Étudiant et référent ont leurs actions sur les deux canaux. Scolarité sur le site et tuteur par son lien actuel. | Comme proposé (chef, 18 déc.) | Droits, fil, lot mobile enseignant |
| 3 | Quels formats et quel plafond ? Faut-il reprendre l’envoi à l’octet en V1 ? | Rapport PDF et présentation `.pptx`, jusqu’à **20 Mio par fichier**, à confirmer par la mesure du trajet complet. V1 avec reçu, relecture, progression et réenvoi intégral à la demande. Si l’envoi par morceaux est indispensable, le concevoir en commun avec VSC-15b avant la mise en service. | Comme proposé (chef, 18 déc.) | Contrat et recette EP-18 |
| 4 | Qui fixe les dates, quand se ferment les remises et comment traite-t-on le papier ? | Le référent fixe une échéance civile par remise, par défaut la fin du stage. Le retard commence le lendemain, avec clôture commune à la fin du 30e jour après la plus tardive des deux échéances. Une modification des dates est journalisée et permise avant la clôture. Les conventions déjà closes à l’ouverture gardent leur état clos. Référent ou scolarité habilitée atteste le papier avec sa date effective, dans la fenêtre de dépôt. Une attestation confirmée est figée. Un dépôt numérique confirmé peut être remplacé par un autre fichier avant la clôture. | Comme proposé (chef, 18 déc.) | États, dates, concurrence |
| 5 | Quelle conservation pour les fichiers, reçus et échanges, notamment pour un étudiant mineur ? | Effacer fichiers, reçus et fil **90 jours après la clôture**, avec fiche de traitement STA dédiée, sauvegardes selon la politique de l’école et validation de l’école avec son référent conformité. Garder convention, présences et jalons selon leurs règles STA déjà applicables. Le contenu des échanges devient en lecture seule à la clôture. | Comme proposé (chef, 18 déc.) | Migration, purge et ouverture aux écoles |
| 6 | Dans quel chantier autoriser la réalisation et dans quel ordre ? | Plan au chef maintenant. Code après visa, inscription par le chef et fusion de VSC-15b, puis serveur et contrat commun, site, application sur la branche mobile intégrée. Recette des usages avec données fictives, puis ouverture par le chef. | Comme proposé (chef, 18 déc.) | Démarrage des lots |

## 4. Parcours et solution

La fiche **Mon stage** contient Déclaration, Suivi et Dépôts. Le site réemploie `/conventions-stage` et ses droits existants pour les conventions et le suivi. La fiche du référent est atteignable depuis sa liste de stages assignés, y compris quand il ne gère pas la filière. Son accès au résumé de la convention est limité aux champs du suivi. L’application étend `/stage/moi` et utilise les mêmes capacités retournées par le serveur. Les stages précédents restent accessibles depuis la liste selon les droits et la conservation. Le tuteur continue à suivre les présences par le lien STA-02.

Le serveur fournit deux emplacements individuels par convention signée, `rapport` (MIME `application/pdf`) et `presentation` (MIME `application/vnd.openxmlformats-officedocument.presentationml.presentation`). La fiche retourne l’échéance, l’état courant (`a_rendre`, `rendu`, `en_retard`), la date de clôture commune et les capacités. Un emplacement clos conserve son état et son reçu pendant le délai de conservation et perd ses capacités d’écriture. Le retard d’une remise se juge à sa date effective pour le papier, à sa confirmation serveur pour le fichier, selon le fuseau de l’école. Sur le site et le mobile, l’action de téléchargement affiche au préalable le nom, le type et le poids.

Sous `/api/conventions-stage/:id`, prévoir lecture et écriture des échéances, puis lecture d’état, envoi, téléchargement et attestation de chaque remise. Le fil offre une lecture paginée et un ajout de message. Pour les remises, extraire ou réutiliser avec VSC-15b les fonctions de contrôle du corps, de précondition, de confirmation transactionnelle, de téléchargement privé et d’attestation. Les droits et l’appartenance restent dans le service STA. La portée et la fenêtre sont revérifiées à la confirmation, sous verrou, avant de remplacer métadonnées et octets. Le script d’envoi du site fournit progression et annulation. Sur mobile, adopter le même contrat et réutiliser le moteur de téléchargement de `mobile/src/documents/fichiers.js` avec une identité de fichier liée à sa version.

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant M as Mon stage (site ou application)
    participant S as API STA
    participant B as Base de l’école
    E->>M: Ouvre la fiche puis choisit un fichier
    M->>S: Lit l’état de la remise et sa version
    M->>S: Envoie le fichier avec sa précondition
    S->>B: Vérifie les droits et confirme métadonnées et octets
    S-->>M: Retourne le reçu et la version
    opt Réponse perdue ou envoi interrompu
        M->>S: Relit l’état de la remise
        S-->>M: Retourne le dernier reçu confirmé ou l’état à rendre
    end
```

## 5. Lots et fichiers à réserver

Les chemins nouveaux sont proposés. Le coordinateur attribue leur écriture au lancement des lots. Les adaptations des points d’entrée partagés se font après l’intégration des branches qui les modifient, sur les branches d’exécution désignées, avec le contrat stabilisé.

| Lot | Fichiers et rôle | Dépendance |
|---|---|---|
| A · Serveur | `backend/migrations/<numéro>-remises-stage.js`, `backend/models/remisesStage.js`, `backend/routes/remisesStageRoutes.js`, `backend/services/stages/{remises,echanges,conservation}.js`, tests `backend/tests/integration/monStage*.test.js`, `docs/api/mon-stage.md`, et registre de traitements. Raccord au routeur de convention, au registre des modèles et aux tâches périodiques. | Visa, numéro réservé, VSC-15b fusionné. Coordonner l’extraction des fonctions de transfert existantes avec son propriétaire. |
| B · Site | Extension de `frontend/src/pages/conventions-stage/` (`Conventions.jsx`, `CarteConvention.jsx`, nouveaux `MonStage.jsx`, `DepotsStage.jsx`, `EchangesStage.jsx`), de `frontend/src/services/api.js` et du menu `frontend/src/components/layouts/navigation.jsx`. Traductions fr/en/ar, parcours `frontend/tests/parcours/monStage.spec.cjs`. | Contrat A. Le tuteur garde `SuiviStagePublique.jsx`. |
| C · Application | Extension de `mobile/src/app/stage/moi/{index,[id]}.jsx` et de `mobile/src/stage/` (dépôts, échanges), client dans `mobile/src/api/donnees.js`, traductions et tests `mobile/__tests__/mon-stage*`. | Contrat A, branchage après intégration mobile A/B/C et des accès enseignant de MOB-02/MOB-16. Prévoir le parcours assigné et la vérification des permissions en session enseignant. |

## 6. Données et migration

Réutiliser `ConventionsStage.id_convention`, `id_user_etudiant`, `id_filiere`, `statut`, `date_fin` et `referent_id_user`, ainsi que `JalonsStage` et `PresencesStage`. Les tables ci-dessous appartiennent à STA dans la base de chaque école. Les noms, contraintes et règles de conservation sont soumis au visa. La migration est additive, avec numéro à réserver par le coordinateur après accord du chef.

| Table | Colonnes proposées et contraintes |
|---|---|
| `RemisesStage` | `id_remise` (PK), `id_convention` (FK, suppression en cascade), `type` (`rapport` ou `presentation`), `echeance_le` (date civile facultative, à défaut `date_fin`), `canal` (`numerique` ou `papier`, nullable), `version` (0 avant dépôt), `confirme_le` (horodatage serveur), `remis_le` (date civile effective), `id_deposant` (FK compte, nullable si le compte disparaît), `id_attestant` (FK compte, nullable), `nom_fichier` (normalisé), `type_mime`, `taille_octets`, `empreinte_sha256`. Les colonnes du rendu restent nulles avant confirmation, celles du fichier restent nulles pour le papier. Unique `(id_convention, type)`. |
| `FichiersRemiseStage` | `id_remise` (PK et FK, suppression en cascade), `contenu` (`LONGBLOB`, plafond applicatif). Métadonnées, fichier et version sont écrits dans la même transaction. |
| `MessagesStage` | `id_message` (PK), `id_convention` (FK, suppression en cascade), `id_auteur` (FK compte, nullable si le compte disparaît), `role_auteur` (`etudiant` ou `referent`), `cle_client` (clé de répétition par auteur), `texte` (texte brut borné par le contrat), `envoye_le` (horodatage serveur). Unicité `(id_convention, id_auteur, cle_client)` et index de pagination `(id_convention, id_message)`. |

Les conventions déjà signées exposent les deux remises à partir de la règle par défaut, avec création des lignes à la première modification ou remise. La clôture et la purge se calculent même après cette purge depuis les échéances conservées dans `RemisesStage`. La purge efface métadonnées de reçu et octets, conserve les échéances nécessaires au calcul de clôture et efface le fil. Elle est rejouable et bornée à une base d’école par traitement. Une convention sans référent reste lisible par son étudiant, la scolarité peut l’attribuer, et l’accès référent prend effet à la requête suivante. Aucun remplissage automatique d’un enseignant ni d’une date passée au-delà des règles visées.

## 7. Sécurité, isolation et exigences produit

Autoriser chaque lecture, écriture, téléchargement de plage et attestation depuis la portée de la session et les affectations actuelles. Pour les nouveaux dépôts, l’étudiant lit et envoie pour sa convention. Le référent assigné et actif lit les contenus et atteste une remise. La scolarité habilitée sur la filière lit les états requis pour son suivi et peut attester le papier. Le tuteur reste limité à son lien de présence, et un responsable de filière qui ne cumule aucun droit explicite ne voit pas les contenus privés de STA-05. Le serveur répond `404` hors portée, `403` pour une action interdite dans un dossier visible et `409` après clôture. Cookies et CSRF sur le site, session avec jeton sur mobile, réponse `private, no-store`.

Contrôler extension, MIME déclaré, contenu, taille et nom avant confirmation avec les utilitaires privés existants. Pièce jointe servie sur action, `nosniff`, sans aperçu PPTX intégré. Borner le corps, le délai et le nombre d’envois simultanés. Chez l’école, mesurer proxy, mémoire, débit et `max_allowed_packet` avant activation. Journaliser acteur, action et résultat des changements d’accès, d’échéance, de remise et d’attestation, sans contenu ni jeton. Consigner les mesures relatives aux données d’étudiants, aux éventuels mineurs et aux sauvegardes dans le registre avant mise en service. Canaux à éprouver selon l’[audit d’isolation](../plateforme/18-audit-isolation.md) : I-1 (transactions), I-4 (jetons), I-7 (purge), I-10 (quotas), I-11 (sauvegardes), I-12 (session et fichier mobile) et I-14 (journaux). Utiliser les règles d’interface et la revue ASVS du projet au développement. [Règles d’interface](../../plan/regles-interface.md) · [Code moderne](../../plan/code-moderne.md).

## 7 bis. Ce que disent les études

Public d’abord visé : le supérieur. Les champs et libellés restent neutres pour les lycées professionnels, CFA et organismes de formation. Le format civil des échéances est lu dans le contexte de l’école.

| Ligne | Étude | Application |
|---|---|---|
| R10 / N3 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Afficher le poids, partager la reprise du téléchargement et vérifier la version servie avant de réutiliser des octets. |
| N1 / M12 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Mesurer le chargement initial du web dans la PR. Charger les fichiers à la demande. |
| R9 / N2 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Le carnet et l’attestation couvrent la coupure. Les écritures hors ligne de l’appel relèvent de MOB-08. |
| M17 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Utiliser la langue et le fuseau configurés par l’école, avec FR/EN/AR et RTL. |

## 7 ter. EP-18 dans les contextes étudiés

| Contexte | Ce que fait la fonction | Preuve attendue |
|---|---|---|
| A · Sans appareil personnel | La scolarité donne accès à un poste de l’école pour la déclaration et la consultation. Le référent ou la scolarité atteste une remise papier et l’étudiant peut recevoir le reçu imprimé. | Parcours de déclaration sur poste partagé, attestation puis lecture du reçu. |
| B1 · 400 kbit/s, 400 ms | Métadonnées légères, aucun chargement automatique de pièces, poids et progression visibles. **20 Mio prennent environ 7 min** à 400 kbit/s avant surcoût. Téléchargement reprenable par plages. Envoi V1 borné par le chemin mesuré avant déploiement. | Mesurer temps, mémoire et octets sur les deux canaux avec PDF et PPTX synthétiques. Injecter une interruption pendant l’envoi, après confirmation et pendant le téléchargement. |
| B2 · Coupure puis retour | Montrer l’état de connexion. La sélection locale peut rester disponible tant que le système l’autorise. Au retour, relire le reçu avant de retenter. Sans confirmation, proposer le renvoi complet. Pour la présence et la remise, le carnet et le papier permettent la saisie après retour du réseau dans leur fenêtre. | Couper le réseau en cours d’envoi et à la réception du reçu, puis vérifier compte, version et absence de doublon. Tester aussi une plage devenue périmée et une session expirée. |
| C1 · Projecteur ou imprimante | Imprimer les échéances, la grille de présence et le reçu à titre individuel. Présenter uniquement des consignes génériques sur un écran partagé. | Recette d’impression et contrôle du contenu affiché. |
| C2 · Rien dans la salle | Préparer les supports papier à l’avance, puis saisir présence ou remise depuis un poste connecté. Le projeté est sans objet dans ce contexte. | Recette papier avec date de remise distincte de la date d’attestation. |

## 8. Tests attendus

- Unitaires : formats PDF/PPTX autorisés par emplacement, limites, dates civiles au changement de jour et de fuseau, statuts et validation des préconditions.
- Intégration : migration sur base avec conventions existantes, anciennes conventions sans référent, signature et attribution, parcours étudiant, référent réaffecté, scolarité limitée, jeton tuteur révoqué, deux écoles avec identifiants identiques. Couvrir requêtes hors portée sur fichiers, plages, fil et attestations. Vérifier concurrence des envois, session révoquée en cours de transfert, reçu perdu, ancien ETag, changement de date, attestation répétée, nettoyage rejouable et téléchargement interrompu.
- Site et application : déclaration → suivi → échange → deux remises → reçu. FR/EN/AR, RTL, accessibilité, échecs, états vides, refus, connexion lente, annonce du poids et des progrès, absence de fuite à la déconnexion. Exécuter les régressions STA-02 et VSC-15b dans leurs entrées normales.

## 9. Étapes de livraison

1. Relecture du coordinateur, réponses et visa du chef, puis réservation de la migration et attribution des chemins par lot.
2. Livrer A et sa recette sur base peuplée avec données fictives, puis B et C sur le même contrat. La fusion VSC-15b précède l’extraction commune et ses tests de régression.
3. Recetter les rôles, la coupure et le chemin du fichier jusqu’au stockage, joindre les mesures et la grille d’interface § 9, puis soumettre l’ouverture au chef.

## 10. Risques et retour arrière

Les gros dépôts sollicitent le proxy, le processus serveur, la base et les sauvegardes. Le plafond proposé dépend de la recette du trajet complet. Un changement de rôle, d’échéance ou de version pendant un transfert peut rendre l’écriture invalide. Confirmer sous verrou et préserver le reçu précédent si le remplacement échoue. En cas de retrait du code, couper les nouvelles écritures et conserver les tables existantes pour la reprise. Toute suppression du schéma après usage passe par la décision du chef et la politique de sauvegarde de l’école.

## 11. Hors périmètre

Signature PDF DOC, note et bulletin, portail pour le tuteur au-delà des présences, fichiers dans le fil, dépôts en groupe et envoi par morceaux en V1 selon Q3.
