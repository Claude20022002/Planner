# VSC-15 · Projets de filière — conception

| | |
|---|---|
| Module | [VSC · Vie scolaire](../../plan/modules/VSC-vie-scolaire.md), fonction en étape libre |
| Branche prévue | `feat/vsc-15-projets-filiere` |
| Rédigé par | Codex, le 13 décembre 2026 |
| Décision | Chef, 13 décembre 2026, « Projets de filière » dans [decisions.md](../../plan/decisions.md) |
| **Validé** | **Chef, 13 décembre 2026, 15 h 37**, avec les réponses du § 3 : droits étendus à l'administration habilitée, conservation comptée depuis la fin du projet, livrables et équipes en VSC-15b (§ 11 bis) |

## 1. Objet et critère de « terminé »

Un responsable de filière prépare sur le site un projet rattaché à un cours ou à un projet annuel nommé. Il renseigne le titre, la description, les groupes, les jalons datés et les pièces jointes. Après publication, les étudiants concernés trouvent le projet et ses jalons dans **Applications > Projets**. Leurs enseignants peuvent consulter le même contenu selon la portée définie ci-dessous. La recette couvre les parcours autorisés et les refus entre groupes et entre écoles.

La première livraison comprend le contrat serveur, le formulaire du site et le scénario de démonstration. La réalisation de l’écran étudiant relève d’un lot de la version C après la fusion du serveur.

## 2. Ce qui existe

- [ResponsableFiliere](../../../backend/models/ResponsableFiliere.js) relie l’enseignant et la filière. Le [service de planification](../../../backend/services/planning/droits.js) liste ces rattachements. Ses aides d’écriture permettent aussi à l’administration d’agir. La règle proposée pour VSC-15 vérifie le rattachement précis.
- [Cours](../../../backend/models/Cours.js), [Groupe](../../../backend/models/Groupe.js) et [Periode](../../../backend/models/Periode.js) fournissent le référentiel. [Les années](../../../backend/services/annees/annees.js) et [la hiérarchie des groupes](../../../backend/services/planning/groupes.js) servent déjà à retrouver les classes d’un étudiant. [Mes classes](../../../backend/services/planning/mesClasses.js) et [les droits de l’espace de cours](../../../backend/services/cours/droits.js) renseignent le lien cours, enseignant et groupe.
- S1, sur `feat/edt-evenement-fichiers` à `1d32682b`, apporte le dépôt brut borné, les pièces privées en base et la reprise par plages. Les fichiers de référence sont `backend/services/calendrier/fichiersEvenement.js`, `backend/routes/evenementFichiersRoutes.js` et `docs/conception/emploi-du-temps/edt-evenement-fichiers.md`. Le [contrôle de signature](../../../backend/utils/fichiers.js) existe sur la base de départ. Le lot de code VSC-15 reprendra S1 après sa fusion.
- [VSC-11](../../plan/modules/VSC-vie-scolaire.md) est à faire. Sa fiche prévoit sujet, encadrant, dépôt, jury et soutenance. VSC-15 vise ici des projets de groupe et dépend de COU-02, comme l’indique le fichier du module.

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel schéma pour la migration 0117 ? | Quatre tables VSC, détaillées au § 6. Un projet appartient à une filière et à une année académique. Son rattachement est soit un cours de la filière, soit le nom du projet annuel. Les groupes cibles appartiennent à cette même filière et année. Les jalons sont des dates civiles de l’année choisie. | En attente | Oui |
| 2 | Quelles tables partager avec VSC-11 ? | Tables séparées. Les encadrants, rendus, jurys et soutenances de VSC-11 auront leur propre cycle de vie. Réutiliser la validation des dates et les mécanismes de dépôt et de lecture, selon les futurs contrats validés. | Oui, tables à part (proposition 1 retenue aussi) | — |
| 3 | Qui crée, modifie, publie, retire et lit ? | Tout responsable actuellement rattaché à la filière du projet peut le gérer, y compris un projet créé par un prédécesseur. Pas d’accès implicite par un rôle d’administration. Les étudiants des groupes cibles et leurs enseignants lisent les projets publiés. Un projet hors cible répond 404. Les règles de ciblage et le brouillon sont détaillés au § 4. | **Modifiée** : l'administration qui a le droit de planification sur la filière gère aussi les projets, en plus du responsable rattaché | — |
| 4 | Quelles pièces jointes et quelle conservation ? | Reprendre les pièces de S1, cinq au plus, 5 Mio chacune, PDF, PNG, JPEG ou WebP, stockées dans la base privée. Les pièces suivent le projet. Proposer la fin de l’année académique plus 90 jours, comme point de départ inspiré de T-11 et T-14, avec purge commune (§ 7). | **Modifiée** : pièces comme S1 ; la durée d'un projet varie, la purge part de **la fin du projet** (son dernier jalon), **90 jours** après par défaut ; l'administration habilitée ou le responsable peut choisir de garder le projet (pas de purge) | — |
| 5 | Où afficher les jalons et quels rappels envoyer ? | En V1, afficher les jalons dans la fiche du projet, triés par date. Reporter leur affichage dans le planning et l’envoi de rappels à une décision distincte. | Oui | — |
| 6 | L’étudiant peut-il déposer un travail ? | Reporter le dépôt étudiant. En V1, il consulte la fiche et les pièces. Le parcours de remise de devoirs existant demeure disponible lorsque l’enseignant l’utilise. | Oui pour la V1, **mais** les rendus sont le but de la fonction : étape **VSC-15b** juste après (§ 11 bis) | — |
| 7 | Quels écrans et dans quel ordre ? | Sur le site, liste et formulaire de gestion pour le responsable, détail en lecture seule pour les enseignants concernés et une mise en page imprimable. Le serveur livre l’API de lecture dans le même lot. Après fusion, la version C branche la liste et le détail dans Applications > Projets. | Oui | — |
| 8 | Quel scénario de démonstration ? | Un projet de cours fictif « Capteur de température », une filière et un TD fictifs. Trois jalons dans l’année de la démo, « Choisir le capteur », « Présenter le prototype », « Faire la démonstration ». Ajouter une fiche de consignes PDF créée pour la démo et un compte étudiant hors cible pour la recette. | Oui | — |

## 4. Solution proposée

Le responsable choisit sa filière et l’année parmi celles de l’école. L’année courante est proposée lorsqu’elle existe. Le formulaire filtre les cours et les groupes sur le référentiel autorisé. Le serveur valide les mêmes liens au moment de l’écriture. Un brouillon permet d’ajouter les pièces avant la publication. Tant que le projet est en brouillon, seuls ses gestionnaires le retrouvent. Un projet publié doit conserver au moins un groupe et un jalon valide. Après publication, les mises à jour et les retraits sont visibles à la demande suivante.

Pour un étudiant, l’appartenance est calculée à la lecture et doit appartenir à l’année du projet. Un étudiant inscrit en TP peut lire un projet destiné à son TD ou à sa promotion. Une inscription d’une année différente ou inconnue ne suffit pas à établir le droit à un projet daté. Pour un enseignant, appliquer les sources de « Mes classes » dans l’année du projet, enseignement confié et non refusé ou séance active affectée, avec intersection des sous-arbres de groupes de la même filière et année. Un projet de cours exige aussi le même cours. Un projet annuel accepte un enseignant d’un des groupes, quel que soit le cours de ce même groupe. Évaluer les voies étudiante et enseignante indépendamment si le compte porte les deux rôles.

| Méthode et route proposées | Contrat |
|---|---|
| `GET /api/projets-filiere` | Liste paginée filtrée par droits avant le tri et la pagination. Renvoie l’identifiant, le titre, le rattachement et le prochain jalon, ou `null` si tous les jalons sont passés. La lecture de gestion permet aussi de lister les brouillons de ses filières. |
| `GET /api/projets-filiere/:id` | Renvoie le détail, les jalons et les métadonnées des pièces (nom sûr, type, poids, rang). Les groupes cibles et les données de gestion sont réservés au formulaire de gestion. |
| `POST /api/projets-filiere` | Crée un brouillon et valide en une transaction le rattachement, les groupes et les jalons fournis. |
| `PATCH /api/projets-filiere/:id` | Met à jour les champs, les groupes et les jalons ou publie le projet. La filière et l’année restent celles définies à la création. |
| `DELETE /api/projets-filiere/:id` | Retire le projet, ses jalons, ses cibles et ses pièces. Le site demande confirmation. |
| `GET /api/projets-filiere/:id/fichiers/:rang` | Revérifie le droit sur la paire projet et rang, y compris pour une reprise après coupure. |
| `PUT` et `DELETE /api/projets-filiere/:id/fichiers/:rang` | Déposent, remplacent ou retirent une pièce sur un rang stable de 1 à 5. Réutilisent l’enveloppe HTTP validée pour S1, y compris le traitement du nom dans les journaux. |

```mermaid
erDiagram
    FILIERES ||--o{ PROJETS_FILIERE : rattache
    ANNEES_UNIVERSITAIRES ||--o{ PROJETS_FILIERE : borne
    COURS o|--o{ PROJETS_FILIERE : rattachement_facultatif
    PROJETS_FILIERE ||--o{ JALONS_PROJET_FILIERE : contient
    PROJETS_FILIERE ||--o{ CIBLES_PROJET_FILIERE : vise
    GROUPES ||--o{ CIBLES_PROJET_FILIERE : cible
    PROJETS_FILIERE ||--o{ FICHIERS_PROJET_FILIERE : contient
```

## 5. Fichiers prévus après visa

| Fichier ou dossier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0117-projets-filiere.js`, `backend/models/` | Migration et modèles créés, registre des modèles complété | Schéma et associations par école | Modèles de moins de 300 lignes |
| `backend/services/vieScolaire/`, `backend/routes/projetsFiliereRoutes.js`, `backend/app.js` | Services et route créés, montage complété | Droits, projets, fichiers et purge | Services de moins de 300 lignes, route de moins de 200 |
| `backend/tests/integration/`, `backend/tests/utils/` | Créés ou étendus | Contrats, deux écoles, purge et fichiers | Cas regroupés par responsabilité |
| `frontend/src/`, `frontend/tests/parcours/`, `frontend/scripts/demo-locale.mjs` | Écrans et parcours créés, démo complétée | Formulaire, détail et impression, fixture rejouable | Composants courts par responsabilité |
| `docs/api/`, `docs/conformite/registre-traitements.md`, `docs/plan/modules/VSC-vie-scolaire.md` | Complétés | Contrat, données et état après livraison | Une entrée par sujet |
| `mobile/` | Lot version C après fusion | Applications > Projets, consultation et reprise des pièces | Découpage avec l’équipe version C |

## 6. Données et migration

`0117` est réservée dans le [suivi du coordinateur](../../plan/suivi.md) du 13 décembre, sur `doc/coordination-2026-12-13-apres-midi`. Proposition de schéma dont VSC est propriétaire :

| Table | Champs et contraintes principaux |
|---|---|
| `ProjetsFiliere` | Clé `id_projet`, références `id_filiere`, `id_annee`, `id_cours` nullable, `nom_projet_annuel` nullable. Exactement un des deux rattachements est renseigné. Titre, description en texte simple, état brouillon ou publié et horodatages. Index sur année, filière et état. |
| `JalonsProjetFiliere` | Clé `id_jalon`, référence `id_projet`, titre, courte description facultative et `date_jalon` (DATE). Index sur projet, date et identifiant pour un tri stable. |
| `CiblesProjetFiliere` | Clé composée `(id_projet, id_groupe)`. Index inverse sur groupe et projet pour les listes ciblées. |
| `FichiersProjetFiliere` | Clé composée `(id_projet, rang)`, nom nettoyé, MIME, taille exacte, empreinte, contenu `MEDIUMBLOB` et horodatages. Bornes de rang selon la question 4. |

Les dépendances du projet sont supprimées en cascade avec lui. Pour les références au référentiel, proposer de bloquer la suppression tant que l’élément est utilisé et d’indiquer au gestionnaire le lien à retirer. Les écritures de groupe, jalon et état sont atomiques. Les dépôts concurrentiels verrouillent le projet avant de confirmer la portée et d’écrire. Un dépôt refusé laisse la version précédente intacte. La migration étend les bases neuves et existantes sans reprise de données. Sa descente refuse la destruction si des projets sont présents.

## 7. Sécurité, isolation et exigences produit

- Toutes les routes exigent une session. Les modèles et transactions viennent de la base résolue pour l’école. L’identité de l’acteur est celle du serveur. La liste, le détail, les métadonnées et les octets appliquent la même règle de portée. Demande sans session en 401, objet hors cible ou absent en 404, tentative de mutation d’un projet visible mais non gérable en 403. À la création, une filière connue mais hors responsabilité reçoit 403. Le changement de groupes valide à nouveau le rattachement et les cibles sous verrou. Les droits sont revérifiés avant la lecture du corps puis dans la transaction en écriture.
- Pièces privées servies sur l’origine de l’école, avec validation du type par signature, limite durant la lecture, téléchargement avec `nosniff`, `Range`, `ETag` et `If-Range`. Un fichier modifié impose une reprise depuis le début. Les logs de mutation et de refus utilisent des identifiants techniques, jamais le contenu, les titres ni les noms des fichiers. La liste exclut les octets et utilise des limites de page côté serveur.
- Finalité du traitement proposé : communiquer un projet et des échéances à leurs classes. Le registre à compléter identifie les données, la conservation à valider en question 4, les droits de consultation interne, l’effacement et l’export de l’école. Le projet ne conserve pas de liste nominative ni de trace d’ouverture. Les responsables et enseignants proviennent du référentiel actuel. Le formulaire demande des descriptions et consignes pédagogiques sans données individuelles ni données de santé. Retrait ou remplacement efface la version active de la pièce. La purge proposée tourne par école et retire le projet et ses dépendances à échéance. Les sauvegardes suivent T-20 du [registre](../../conformite/registre-traitements.md). Préparer le pilote supérieur avec des données fictives et faire viser séparément l’usage avec des mineurs avant leur premier dépôt ou consultation de données réelles.
- Contrôles applicables : isolation des routes, requêtes, fichiers, journaux et tâches périodiques (EP-12), absence d’envoi sortant (EP-13), refus explicites sans révéler les ressources hors portée (EP-4, EP-15), accessibilité et langues de l’école (EP-11, EP-16). La relecture s’appuie sur la [grille ASVS](../../conformite/asvs-5.0-niveau-2.md) et la PR de chaque interface renseigne la grille du § 9 des [règles d’interface](../../plan/regles-interface.md).
- Canaux de l’[audit d’isolation](../../conception/plateforme/18-audit-isolation.md) concernés : I-1 pour les modèles et transactions, I-4 pour la session vérifiée dans l’école et I-7 pour la purge. L’API renvoie le contenu avec un cache HTTP privé désactivé. Si le lot mobile utilise un cache applicatif, il l’isole par compte et école.

## 7 bis. Ce que disent les études

Le premier public est le supérieur. Les groupes et l’année de l’école portent le ciblage sans imposer une nomenclature de filière ni un modèle d’examen national.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R10, N3 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Appliquées | Poids visible sur demande et reprise de la pièce après coupure. |
| M18 | Même étude | Appliquée | Une cible promotion ou TD peut inclure des groupes de TP emboîtés. |
| M4 à M6 | Même étude | Appliquées | Session, cloisonnement des dossiers de groupe et stockage dans l’école. |
| M9, M10, M14 | Même étude | Appliquées | Formulaire traduit, navigation clavier, focus visible et contraste. |
| M11, M12, N1 | Même étude | Appliquées | Liste paginée, pièces à part, chargement mesuré sur le site et l’app. |
| M17 | Même étude | Appliquée | Date civile et année de l’école, indépendantes du pays et du téléphone. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans téléphone ni ordinateur | Le responsable ou l’enseignant habilité remet la fiche et les jalons imprimés au groupe. | Recette avec la fiche et son PDF fictif, impression sans commandes du site. |
| B. Slow 3G 400 kbit/s, 400 ms, ou coupure | La fiche textuelle se charge sans attendre les pièces. La version C suit la décision mobile du 13 décembre : téléchargement automatique en Wi-Fi, bouton avec le poids sur données mobiles sauf réglage Compte contraire. Hors réseau, utiliser le support papier ou le partage en classe. Les modifications du responsable passent en ligne. | Mesurer la route et l’écran en Slow 3G. Écrire les octets transférés dans la PR, avec le repère site de 200 Ko d’EP-19. Couper le réseau en cours de téléchargement, vérifier la reprise et la révocation d’accès. |
| C. Projecteur ou salle sans équipement | L’enseignant projette le détail depuis son compte ou utilise l’impression préparée. | Vérifier le contraste à la projection, le zoom à 200 % et le document imprimé. |

## 8. Tests à exécuter après visa

- Migration MySQL 8.4 sur base neuve puis sur base existante. Tester références, unicité du rattachement, comportement de descente, dates invalides, déduplication et retrait en cascade.
- Accès par liste, détail et téléchargement : responsable de sa filière, successeur, enseignant du bon cours et du bon groupe, étudiant de TP ciblé par sa promotion. Refuser administration sans rattachement, enseignant d’un autre cours pour un projet de cours, groupe frère, ancienne année, brouillon, accès après changement de groupe et identifiants identiques entre deux écoles. Vérifier les deux voies pour un compte cumulant les rôles.
- Pièces : taille, nombre de rangs, MIME incompatible, fichier vide, dépôt interrompu et remplacement concurrent. Vérifier `206`, `416`, la reprise avec le bon `ETag`, la reprise après remplacement et le retrait des fichiers à l’échéance. Vérifier la purge dans deux écoles et le masquage des noms dans les journaux.
- Site : création, erreur de validation récupérable, dépôt, publication, détail imprimable et refus hors filière. Vérifier clavier, focus, contraste, chargement lent et affichage des dates. Le lot C vérifie la navigation, le poids des pièces, le comportement par réseau et le cloisonnement de son cache par compte et école.

## 9. Étapes de livraison

1. Le chef vise le plan et rend ses réponses. Le coordinateur reporte l’état dans le suivi et prépare la branche avec ce plan comme premier changement.
2. Après intégration de S1, coder la migration et le contrat serveur. Rejouer les preuves MySQL 8.4, deux écoles, dépôt et purge. Compléter le registre.
3. Livrer le formulaire et le détail du site, puis jouer la démo fictive. Relire le contrat et les PR selon la grille d’interface.
4. Après la fusion, transmettre le contrat à la version C et jouer la recette de la liste et de la fiche avec un étudiant ciblé.

## 10. Risques et retour arrière

Une mutation partielle pourrait publier un brouillon incomplet ou conserver un accès après changement de cible. Garder les écritures cohérentes par transaction et appliquer la portée à chaque lecture. Les octets en base augmentent la taille des sauvegardes. Limiter le total à 25 Mio par projet, mesurer stockage et restauration en recette, exclure les octets des requêtes courantes.

En retour applicatif, conserver les tables et le contenu sauvegardé. Réappliquer une version compatible après vérification avec le chef. Le retrait d’un projet, la purge et une éventuelle descente suivent les tests et la procédure de sauvegarde du dépôt.

## 10 bis. Ce que les réponses du chef changent au plan (13 déc.)

- **Droits** (§ 4 et § 7) : gère un projet le responsable rattaché à sa filière **ou** l'administration qui a `planning.ecrire` dans une portée qui couvre la filière ; les autres refus restent ceux du § 7.
- **Fin et conservation** (§ 6) : `ProjetsFiliere` porte `garder` (booléen, faux par défaut) ; la fin du projet est la date de son dernier jalon ; la purge par école retire, 90 jours après cette fin, les projets dont `garder` est faux. Le formulaire montre la date de purge prévue et la case « Garder ce projet ».
- **Encadrant principal** (préparation de VSC-15b) : `ProjetsFiliere` porte `id_encadrant_principal` (enseignant, facultatif en V1), affiché sur la fiche ; **gardé dans la V1 par le chef le 13 déc.** C'est lui qui fixera la taille des équipes en VSC-15b.
- **Jalons** : un jalon est déjà pensé comme un livrable (titre, consigne, date limite) ; VSC-15b y attache les rendus.

## 11 bis. Étape suivante : VSC-15b, équipes et livrables (chef, 13 déc.)

C'est par la partie Projets que les étudiants rendent leurs livrables. Plan à écrire après la V1, avec sa propre migration (numéro à réserver) :

- chaque jalon peut demander un **livrable** : fichier, présentation ou lien, avec sa date limite ;
- **projet individuel** : chaque étudiant ciblé rend ;
- **projet de groupe** : l'encadrant principal fixe le **nombre de membres** par équipe ; un **responsable d'équipe** (étudiant) forme son équipe en nommant ses membres parmi les étudiants ciblés, et **lui seul rend** les livrables ;
- l'écran de l'app (Applications > Projets) gagne le rendu, en suivant la règle des données mobiles du 13 déc.

## 11. Hors périmètre de la V1 proposée

Dépôts et évaluations des étudiants, rappels, insertion des jalons dans le planning, workflow VSC-11, accès famille, regroupement inter-écoles et réécriture des modules de cours.
