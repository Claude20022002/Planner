# COU-14 · Reprise de cours Moodle — conception

| | |
|---|---|
| Module | [COU · Espace de cours](../../plan/modules/COU-espace-de-cours.md) · fonction nouvelle, placement et taille à confirmer |
| Branche | Étude sur `etude/moodle-reprise` (`094a38c0`) |
| Rédigé par | Codex, le 16 décembre 2026 |
| **Validé** | Chef, 16 décembre 2026, 21 h 20 environ (outil de questions) : les 6 propositions du § 3 retenues ; le code attend l'ouverture de son chantier |
| Dépendances | Stockage natif des supports validé en recette, contrat QUI [QJE-02](../jeux/qje-02-import-gift-moodle-xml.md) pour les questions |

## 1. Objet et critère de « terminé »

Une école qui quitte Moodle reprend le contenu pédagogique d’un cours sans le ressaisir. Une personne habilitée charge une sauvegarde sans utilisateurs, choisit un couple cours et groupe déjà présent dans Planner, lit le bilan, puis confirme les contenus sélectionnés. L’enseignant contrôle les sections, supports, consignes de devoir et questions avant toute diffusion. La recette fictive prouve l’absence de données et d’écritures hors de la destination choisie, la reprise après coupure et l’absence de doublons lors d’un réessai.

Planner est « tous droits réservés ». La conception utilise les formats et comportements documentés publiquement. Toute copie ou adaptation de code Moodle (GPL) ou Odoo est exclue. Le droit de reprendre les contenus appartient à l’école qui en autorise la copie. [Sauvegarde de cours](https://docs.moodle.org/503/en/Course_backup), [Restauration de cours](https://docs.moodle.org/503/en/Course_restore)

## 2. Ce qui existe

| Source | Point de reprise |
|---|---|
| [Routes de cours](../../../backend/routes/espaceCoursRoutes.js#L38), [droits de classe](../../../backend/services/cours/droits.js#L21), [sections](../../../backend/services/cours/sections.js#L62) | Les sections sont associées à `(id_cours, id_groupe)`, ordonnées et dotées d’une visibilité. La gestion est limitée à l’administration ou à un enseignant habilité dans sa classe. Fixer explicitement la nouvelle section à `visible = false` dès sa création. |
| [Supports](../../../backend/services/cours/supports.js), [stockage natif](../../../backend/services/cours/documentsCours.js#L25), [validation BIB](../../../backend/services/bibliotheque/fichiers.js#L11) | StudyLib est le stockage par défaut. Le chemin natif BIB-07a garde les fichiers dans le stockage de l’école, avec portée `classe`, lien signé et limite de 20 Mio par document. Ce chemin et sa recette sont des préalables au lot de fichiers COU-14. |
| [Modèle Devoir](../../../backend/models/Devoir.js), [devoirs fichier](../../../backend/services/devoirs/rendusFichier.js#L119), [garde](../../../backend/services/devoirs/fichierActif.js) | Le devoir fichier exige une échéance future et la création notifie les étudiants. L’énoncé a son contrat propre. Garder un brouillon d’import privé jusqu’à la publication volontaire via le contrat de COU. |
| [Studio quiz](../../../backend/services/studio/questionnaires.js#L110), [contrat QJE-02](../jeux/qje-02-import-gift-moodle-xml.md) | QUI possède les questionnaires privés d’un enseignant. COU transmet les candidats au service QUI et recueille les résultats, avec validation du propriétaire destinataire. |

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Qui lance et qui reçoit le contenu ? | Direction ou administration avec un droit dédié proposé `cours.importer`, cible existante et enseignant de la classe désigné et consentant. Vérifier la permission et l’affectation à chaque reprise. Aucun bouton pour les étudiants. | Retenue (chef, 16 déc.) | Droit et délégation |
| 2 | Quelles versions et variantes ? | Un cours par `.mbz` sans utilisateurs. Tester des exports Moodle 4.5 et 5.3, TGZ en premier, ZIP après recette. Si la banque intégrée varie selon les versions, livrer avec un export Moodle XML ou GIFT distinct via QJE-02. | Retenue (chef, 16 déc.) | Compatibilité et mise en lots |
| 3 | Où stocker et comment publier ? | V1 sur le chemin natif COU/BIB, portée classe, sans envoi à StudyLib. Sections et supports masqués à la création. Consignes de devoir en brouillon, échéance choisie dans Planner et notification lors de la publication volontaire. Questions privées et à relire. | Retenue (chef, 16 déc.) | Préconditions et rendu |
| 4 | Quelles tailles et durées ? | Proposition à mesurer : 250 Mio compressés, 1 Gio décompressé y compris métadonnées, 5 000 entrées, 20 Mio par document ou moins selon le service propriétaire, blocs de dépôt de 4 Mio. Une tâche active par école, brouillons et dépôt conservés 7 jours au plus, résultat technique sans contenu 30 jours. | Retenue (chef, 16 déc.) | Stockage, quotas et conservation |
| 5 | Quelle preuve avant un fichier réel ? | Mandat de l’école source, droit de copier les contenus, double contrôle de l’export sans utilisateurs et analyse des obligations de l’installation. Contrat et formalités locales avant tout traitement réel qui les requiert. Reporter l’import des données d’apprenants à un chantier légal séparé. | Retenue (chef, 16 déc.) | Visa sécurité et conformité |
| 6 | Quand ouvrir le chantier ? | Taille L à estimer après la lecture de deux archives fictives. Placer la réalisation après recette du stockage natif, puis raccorder QJE-02 quand son contrat est disponible. | Retenue (chef, 16 déc.) | Priorité et estimation |

## 4. Solution

Moodle sauvegarde des éléments sélectionnés d’un cours. Selon les options, l’archive peut contenir sections, activités, ressources, fichiers, groupes et affectations, données d’utilisateurs, progression, journaux et historique du carnet. La documentation décrit un conteneur TGZ par défaut, une variante ZIP et l’association de `files.xml` avec les objets sous `files/` via leur `contenthash`. Le suffixe `-nu` est un indice. La présence d’utilisateurs se vérifie dans l’inventaire et les métadonnées. L’emplacement exact du manifeste, l’association section/activité et les variantes de banques intégrées sont **à vérifier sur la documentation** et avec des archives fictives générées pour chaque version visée. [Sauvegarde Moodle](https://docs.moodle.org/503/en/Course_backup), [FAQ sauvegarde et restauration](https://docs.moodle.org/503/en/Backup_and_restore_FAQ)

| Contenu | Reprise proposée |
|---|---|
| Sections et ressources | Recréer les sections retenues masquées, dans l’ordre source après l’existant. Résoudre uniquement les références de fichiers d’activités permises, contrôler la taille, le type et l’empreinte annoncée, puis écrire dans le chemin natif de la classe. Reprendre les documents et liens HTTP(S) explicites après validation humaine, sans les appeler. Convertir le texte de consigne en texte sûr. Signaler les références internes cassées ou les ressources sans équivalent. |
| Devoirs | Préparer titre, consigne et un énoncé représentable en zone privée COU. Afficher la date source à titre indicatif si comprise. À la publication volontaire, utiliser les droits, types de fichier et règles de date du devoir fichier. Vérifier la disponibilité de la pièce avant visibilité et notification. |
| Banque de questions | Importer à la demande, dans la banque privée de l’enseignant choisi, via les validateurs et l’écriture de QJE-02. V1 proposée avec export Moodle XML ou GIFT joint séparément. Ajouter la lecture depuis le `.mbz` uniquement pour les variantes dont les métadonnées, réponses et médias ont une correspondance vérifiée. Les questions sans équivalent sont listées. |
| Objets sans destination ou données exclues | Afficher le nombre d’activités non reprises par type. Écarter journaux, historique, notes, tentatives, mots de passe, inscriptions, groupes Moodle, copies, achèvement, messages, forums, extensions exécutables, SCORM, LTI et réglages de l’installation source. Une archive avec données structurées d’utilisateurs, même pseudonymisées, est refusée dans son ensemble. Demander un nouvel export. |

```mermaid
sequenceDiagram
    actor D as Responsable habilité
    participant C as Reprise COU
    participant P as Dépôt privé de l’école
    participant S as Services COU, BIB et QUI
    D->>C: Choisir le cours, le groupe et l’enseignant
    D->>P: Déposer par blocs vérifiés
    C->>P: Lire les métadonnées et l’inventaire sous quotas
    C-->>D: Présenter les contenus, exclusions et refus
    D->>C: Confirmer la sélection revue
    C->>S: Créer des contenus masqués ou privés, avec reçu par objet
    C-->>D: Montrer le bilan et les brouillons à publier
```

Le serveur associe l’archive à la tâche et à la destination dès le début. Le navigateur lit la progression persistée avant de renvoyer un bloc. Même bloc et même empreinte donnent le reçu précédent. Un bloc différent au même rang provoque un conflit. Le serveur assemble après vérification de la taille et des empreintes, avec contrôles du proxy et de l’application sur le corps réellement reçu. Pendant l’analyse, lire les entrées autorisées vers une zone privée mise en quarantaine, sans les écrire suivant leurs chemins d’archive. Le bilan donne la version repérée, les supports, devoirs et questions prêts ou refusés, les raisons et les octets. La sélection confirmée est figée avant les écritures.

Le traitement reprend après redémarrage à partir du dernier objet enregistré. Associer une source à un objet par une clé unique comprenant tâche, type et identifiant de source. Une tâche achevée avec la même empreinte et la même destination propose son bilan avant tout nouvel import. Un seul traitement de la tâche peut écrire à la fois. Réserver une clé d’objet avant l’écriture, utiliser la transaction du module propriétaire pour ses lignes SQL et sa correspondance, puis enregistrer la fin du lot. La création attribue l’auteur métier à l’enseignant désigné pour qu’il puisse éditer les supports. Le journal garde l’identité de la personne qui a confirmé. Vérifier les objets de stockage préparés et traiter les orphelins au redémarrage. Les objets déjà confirmés restent privés ou masqués si un autre objet échoue.

## 5. Fichiers créés ou modifiés

| Fichier ou groupe prévu | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/cours/repriseMoodle/`, routes COU dédiées | Créés | Dépôt par blocs, inventaire, bilan et tâche de reprise | 300 lignes max par fichier, 200 par contrôleur |
| Modèles/migration COU et contrat des services COU, BIB, QUI | Créés, complétés | État persistant, correspondances et créations bornées | 300 lignes max par fichier |
| Écran web d’import dans l’Espace de cours, client et i18n COU | Créés, complétés | Choix de cible, progression, revue et bilan | 300 lignes max par fichier |
| Tests serveur et parcours COU | Complétés | Reprise avec fichiers fictifs, isolation et récupération | 300 lignes max par fichier |

## 6. Données et migration

COU possède la tâche, ses états, correspondances et brouillons de devoir importés. COU écrit ses sections et supports. BIB possède le document, la portée et l’objet de stockage. QUI possède les quiz et leurs médias. La base est celle du contexte serveur. Écrire une migration additive COU après réservation du numéro par le coordinateur. Une correspondance d’import pointe vers les éléments créés pour cette tâche et permet l’annulation des éléments encore non publiés. La purge planifiée par école retire le dépôt, les fragments et les brouillons expirés. Les éléments confirmés de l’espace de cours suivent les durées propres à COU, BIB et QUI.

## 7. Sécurité, isolation et exigences produit

- Refuser les archives tronquées, non reconnues ou hors plafond réel, les chemins hors archive, liens, entrées dupliquées ou spéciales et archives imbriquées en tant que source d’extraction. Compter le volume décompressé, les entrées, la profondeur et le temps avant et pendant l’analyse. XML sans DTD, entités externes ni chargement de ressources. Utiliser une liste de types et champs autorisés. Vérifier fichiers et métadonnées avant écriture dans les modules. Aucune exécution, requête distante, récupération d’URL ni transmission à l’IA.
- Vérifier l’export sans utilisateurs avant transfert avec l’école source. Une archive sans utilisateurs peut contenir des identités ou copies dans un nom, une consigne ou un document. Exiger la revue du contenu par l’école source et la confirmation du périmètre par la destination. En cas de présence détectée, arrêter, purger le dépôt et demander un export conforme. Ne journaliser que l’identifiant de tâche, l’acteur, l’école, la décision et les compteurs, sans noms de fichiers, extraits ou contenus.
- Avant activation réelle, identifier responsable, sous-traitant, instructions, base légale applicable au traitement résiduel, droits sur les contenus, hébergement et durée de garde. Au Maroc, faire vérifier les formalités applicables et, si des données personnelles sont transférées hors du pays, les conditions des articles 43 et 44. Appliquer la [conformité Planner](../../plan/conformite.md) et sa condition pour les données réelles de mineurs. Les archives, brouillons et copies temporaires restent chiffrés selon le cadre de l’installation, en dehors des sauvegardes ordinaires. [CNDP, loi 09-08](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf)
- Contrôler I-1, I-2, I-4 à I-7, I-10, I-11 et I-14. Conserver le contexte d’école dans chaque tâche, limiteur, objet, notification et purge. Contrôler la classe et le propriétaire à l’analyse, à la confirmation, à la reprise et à la publication. Une autre école ou un compte hors périmètre reçoit 404. EP-1, EP-4, EP-12, EP-13, EP-15 et EP-16 s’appliquent. Remplir la grille du [§ 9 des règles d’interface](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran) pour le dépôt, le bilan et la reprise.

## 7 bis. Ce que disent les études

Public initial du supérieur. Les sections, supports et devoirs restent utilisables par les autres profils sans règles nationales dans l’import. Application du [registre 14](../../etude-marche/14-reprendre-et-depasser.md).

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R10, N3 | Registre 14 | Appliquées | Les supports repris suivent le téléchargement natif, poids affiché et reprise authentifiée. Le dépôt de l’archive reprend par blocs. |
| M4–M7 | Registre 14 | Appliquées | Routes privées, deux bases, aucune sortie cachée, parcours de démarrage chronométré. |
| M9, M10, M12, N1 | Registre 14 | Appliquées | Messages traduits, assistant sobre, bilan paginé et mesures par étape. |
| M18 | Registre 14 | Appliquée | Cible cours et groupe existants. Les règles du référentiel et des groupes viennent de Planner. |

## 7 ter. EP-18 · tous les contextes

| Contexte | Parcours | Preuve |
|---|---|---|
| A · Sans appareil étudiant | Le personnel fait la reprise sur le site. L’étudiant retrouve ses supports auprès de son enseignant ou sur le poste de l’école. | Ouvrir un support déjà publié sur un poste de l’école et vérifier qu’une section masquée est indisponible. |
| B · Slow 3G, 400 kbit/s et 400 ms, ou coupure | Afficher la taille d’archive et l’avancement. Reprendre le dépôt incomplet puis retrouver le bilan. Sans réseau, préparer l’export et la sélection sur papier. | Mesurer durée et octets. Couper le réseau au milieu d’un bloc et avant la réponse de confirmation. Tester taille et reprise du téléchargement d’un support importé. |
| C1 / C2 · Projection ou salle sans équipement | Après publication, l’enseignant projette ou imprime les supports et les consignes selon son équipement. Les brouillons et bilans restent privés. | Projeter un document fictif publié et imprimer une consigne. Vérifier qu’aucune vue de revue ne se trouve dans le parcours étudiant. |

## 8. Tests

1. Avec une sauvegarde fictive d’un cours à deux sections, deux supports, un devoir, un module non pris en charge et un export de trois questions, contrôler le bilan attendu et les destinations. Rejouer avec deux versions prises en charge, un fichier manquant, un type interdit, une banque hors limite et un export avec utilisateurs même pseudonymisés. Aucun élément de l’archive refusée n’atteint l’espace de cours.
2. Tests de limites de lecture et de refus d’archives hostiles, contrôle des empreintes, redémarrage entre stockage et transaction, perte de réponse, double confirmation, reprise simultanée, purge après interruption et deux écoles à identifiants identiques. Vérifier qu’une cible ou une affectation révoquée bloque la reprise et que le téléchargement des brouillons reste interdit aux étudiants.
3. Parcours site : chronométrer de l’export à la revue puis à la publication. Vérifier les contenus masqués, le devoir et sa pièce avant publication, puis une seule notification via le parcours normal. Vérifier les traductions et récupérer la progression après déconnexion et reconnexion du même compte.

## 9. Étapes de livraison

1. Relecture du coordinateur, visa du chef, qualification des archives fictives, examen des limites avec l’exploitation et de la conformité avec l’école.
2. Dépôt, inventaire, bilan sans écriture métier, contrôles d’isolation et purge.
3. Sections et supports natifs, brouillons de devoir et publication normale, puis banque de questions via QJE-02. Test de reprise dans deux bases avant activation pilote.

## 10. Risques et retour arrière

Une activité ou une version inconnue produit un refus explicable. Une coupure laisse une tâche récupérable et les objets déjà créés restent masqués. En cas d’incident, suspendre les nouvelles tâches et permettre l’annulation des brouillons d’une tâche précise. Annuler via les services propriétaires après vérification des références. Les éléments déjà publiés se retirent via les actions métier habituelles, après revue de leur usage. L’installation Moodle source conserve son archive de référence jusqu’à la vérification par l’école.

## 11. Hors périmètre

Migration de site ou de comptes, carnet et reprise d’étudiants, synchronisation avec Moodle, clonage d’un cours Moodle, publipostage, documents publics, restauration d’extensions et déploiement. Toute extension aux données personnelles d’apprenants requiert une décision du chef et un plan distinct.
