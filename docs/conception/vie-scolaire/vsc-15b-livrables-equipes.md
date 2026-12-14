# VSC-15b · Livrables et équipes des projets de filière

| | |
|---|---|
| Module | [VSC · Vie scolaire](../../plan/modules/VSC-vie-scolaire.md), pilote du supérieur |
| Branche | `doc/vsc-15b-livrables-equipes`, issue de `feat/vsc-15-projets-filiere` à `8f8760b0` |
| Rédigé par | Codex, le 13 décembre 2026 |
| Taille | **L**. Schéma, règles de dépôt concurrent, autorisations, recette du site et contrat mobile. |
| **Validé** | **Chef, 14 décembre 2026, 1 h 33**, avec les propositions du § 3, sauf Q4 : clôture des dépôts 30 jours après le dernier jalon |

## 1. Objet et critère de « terminé »

Un jalon de la partie Projets peut demander un livrable. Pour un projet individuel, chaque étudiant ciblé peut rendre. Pour un projet de groupe, l’encadrant principal fixe le nombre de membres, le responsable d’équipe forme son équipe parmi les étudiants ciblés et lui seul rend en ligne. La fiche indique la date limite et l’état du dépôt. L’encadrant consulte les rendus pour préparer son suivi pédagogique. La recette joue ces parcours dans deux écoles fictives, vérifie la purge et fournit le contrat à la version C après fusion.

Ces objectifs reprennent les décisions du chef du 13 décembre ([VSC-15, § 10 bis et 11 bis](vsc-15-projets-filiere.md#10-bis-ce-que-les-réponses-du-chef-changent-au-plan-13-déc)). Les règles détaillées ci-dessous sont proposées pour visa.

## 2. Ce qui existe

- La [migration 0117](../../../backend/migrations/0117-projets-filiere.js) et les [modèles](../../../backend/models/projetsFiliere.js) isolent les projets, leurs cibles, leurs jalons datés et leurs pièces privées dans chaque base d’école. L’encadrant principal est facultatif en V1. La fin du projet correspond au dernier jalon.
- Le [contrat VSC-15](../../api/projets-filiere.md) remplace actuellement toute la liste des jalons quand elle est envoyée. Le [service](../../../backend/services/vieScolaire/projetsFiliere.js) supprime puis recrée les lignes sous verrou du projet. Il faut préserver l'identité des jalons associés à des livrables.
- La [portée](../../../backend/services/vieScolaire/droitsProjetsFiliere.js) distingue déjà les inscriptions d’étudiants des services d’enseignants avant de réunir ces droits pour la lecture. Le dépôt devra vérifier explicitement l’inscription de l’acteur, même pour un compte qui cumule plusieurs rôles.
- Le [contrat des pièces S1](../../api/evenements.md) fournit la lecture privée et la reprise par plage. [BIB-07](../../conception/bibliotheque/bib-07-cours-service-interne.md) fournit le plafond de 20 Mio et les références de contrôle des documents, ainsi qu’un retour d’expérience sur les délais. Les rendus appartiennent au projet et suivent ses droits propres.

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Valider le schéma 0118 et les jalons stables ? | Extension additive, mode facultatif sur le projet, livrable attendu sur le jalon, équipes et rendus séparés. Garder les identifiants existants et protéger les jalons ayant des rendus. | Proposition retenue (14 déc.) | Migration et contrat |
| 2 | Choisir le mode par projet ou par jalon ? | Par projet. Les jalons peuvent demander un livrable indépendamment. En groupe, exiger un encadrant actif. Figer le mode au premier enregistrement d’une équipe ou d’un rendu. | Proposition retenue (14 déc.) | Modèle et écrans |
| 3 | Comment forme-t-on et modifie-t-on les équipes ? | Taille exacte fixée par l’encadrant, responsable compris. Le responsable choisit des étudiants ciblés et valide lui-même, avec information des membres sur la fiche. Une seule équipe par étudiant et projet. Choisir une date de formation au plus tard à la première échéance de rendu. Le responsable peut corriger avant cette date et avant le premier rendu. Ensuite, l’encadrant peut débloquer ou corriger une équipe sans rendu jusqu’à la clôture des dépôts, avec motif journalisé. L’étudiant sans équipe reste visible comme « Sans équipe » pour l’encadrant et ne peut rendre en mode groupe. | Proposition retenue (14 déc.) | Équipes |
| 4 | Quels formats, plafond, versions et retards ? | Un livrable courant par jalon et par étudiant ou équipe. PDF, DOCX, PNG, JPEG ou WebP pour « fichier », PDF ou PPTX pour « présentation », HTTPS pour « lien ». Reprendre le plafond de 20 Mio de BIB-07 avec contrôle de signature. Le remplacement garde le dernier rendu réussi. Un dépôt après la date limite est accepté et marqué en retard jusqu’à la clôture, au 90e jour après le dernier jalon, y compris pour un projet gardé. | Proposition retenue, **sauf la clôture : 30 jours après le dernier jalon** (14 déc.), pour laisser à l'encadrant le temps de lire les derniers rendus avant la purge | Dépôt et stockage |
| 5 | Qui voit les équipes et leurs rendus ? | Tout étudiant ciblé voit ses consignes, sa situation et son propre rendu. Les membres actuels voient leur équipe et son rendu. Seul le responsable rend. L’encadrant actif assigné et le responsable de filière habilité voient les équipes et les rendus du projet. L’administration avec `planning.ecrire` garde la gestion V1 et voit un suivi agrégé. Les autres enseignants ciblés voient les consignes seulement. Les routes de dépôt et de lecture fine répondent 404 hors cible. | Proposition retenue (14 déc.) | Droits |
| 6 | Ajouter une note ou un commentaire ? | Reporter notation, commentaires et rappels. Le statut « À rendre », « Rendu », « En retard » ou « Sans équipe » suffit à cette livraison. | Proposition retenue (14 déc.) | Périmètre |
| 7 | Quelle conservation inscrire au registre ? | Étendre T-22 avec la purge du projet, 90 jours après le dernier jalon. Le choix « Garder ce projet » conserve aussi les rendus et l’écran le dit avant confirmation. Inclure équipes, rendus et pièces dans l’effacement, l’export et la rotation des sauvegardes. | Proposition retenue (14 déc.) | Registre et purge |
| 8 | Quels écrans livrer et dans quel ordre ? | Formulaire du gestionnaire, réglage des équipes et suivi pour l’encadrant, formation d’équipe et dépôt sur le site. Contrat pour Applications > Projets, à reprendre en version C après fusion. Réutiliser le réglage de téléchargement sur données mobiles et demander un geste explicite pour envoyer. | Proposition retenue (14 déc.) | Site et transmission mobile |
| 9 | Comment remettre un travail sans appareil ou après une coupure ? | L’encadrant peut attester une remise papier pour un étudiant ou une équipe ciblée, avec date effective et identité de l’encadrant, distincte d’un dépôt numérique. En groupe, la remise est faite par le responsable. En ligne, afficher la progression, reconnaître le dernier rendu confirmé et proposer de relancer après une coupure. Le téléchargement reprend par plage. | Proposition retenue (14 déc.) | Recette EP-18 |

## 4. Solution proposée

Le gestionnaire configure le mode et les jalons qui attendent un livrable. L’encadrant principal renseigne la taille et la date de formation des équipes avant l’ouverture de cette fonction pour les étudiants. Le jalon permet de réutiliser sa date civile comme date limite. Un dépôt est daté à son enregistrement complet, dans le fuseau de l’école. Une date limite inclut toute la journée locale. Une attestation papier, si visée, conserve la date de remise effective et l’horodatage de l’attestation.

### Site

- **Gestionnaire**. Depuis l’édition du projet, choisir le mode et le type attendu par jalon. Afficher les effets de la suppression et de « Garder ce projet ». Fournir le suivi agrégé aux gestionnaires autorisés.
- **Encadrant**. Dans la fiche, configurer taille et échéance de formation, ouvrir les équipes et filtrer le suivi par jalon et état. Voir les étudiants sans équipe. Afficher le type, le poids et la date avant l’ouverture. Attester une remise papier si le chef approuve ce parcours.
- **Étudiant**. Lire la consigne, la date et son statut. En groupe, le responsable compose l’équipe depuis un sélecteur paginé des étudiants éligibles. Chaque membre peut lire la composition de son équipe et les métadonnées de ses rendus. Le déposant autorisé choisit un fichier ou saisit un lien, voit la progression, puis reçoit une confirmation. Le dernier rendu confirmé reste affiché pendant un remplacement.
- **Impression**. Imprimer les consignes et dates sur la fiche publique aux rôles ciblés. Réserver les listes nominatives au suivi privé, avec une action d’impression distincte si elle est nécessaire à la recette du papier.

### Contrat à détailler après visa

Les chemins ci-dessous sont sous `/api/projets-filiere/:id`. L’API conserve les chemins et champs V1. Le détail ajoute les attentes des jalons et les capacités calculées pour la session. Les listes de personnes et de rendus sont paginées. Les octets restent dans des routes dédiées.

| Chemin proposé | Opérations et réponse |
|---|---|
| `/configuration-livrables` | `PATCH` gestion du mode et des attentes. Le réglage de la formation est écrit par l’encadrant actif assigné. Renvoie la configuration permise par le rôle. |
| `/etudiants-eligibles` | `GET` avec recherche et pagination pour un responsable en formation ou l’encadrant. Renvoie le nom, le prénom et l’identifiant utile à la sélection. |
| `/mon-equipe` | `GET` composition de l’équipe courante. `PUT` création ou modification par le responsable, en envoyant la composition complète. |
| `/equipes/:equipe` | `PATCH` réservé à la correction motivée par l’encadrant selon Q3. |
| `/jalons/:jalon/mon-rendu` | `GET` métadonnées du rendu individuel ou de l’équipe. `PUT` avec lien JSON ou corps brut et type MIME selon le jalon. Le serveur déduit le déposant et le propriétaire de la session et de l’équipe. Une précondition avec `ETag` protège le premier dépôt et le remplacement contre les écritures concurrentes. Après une réponse perdue, le client relit les métadonnées avant de relancer. |
| `/jalons/:jalon/rendus` | `GET` suivi privé paginé pour l’encadrant et le responsable de filière. Le gestionnaire habilité sans droit de détail reçoit des totaux via la fiche. |
| `/jalons/:jalon/rendus/:rendu/fichier` | `GET` autorisé à chaque appel. Réponse en pièce jointe, `ETag` fort et plages comme S1. |
| `/jalons/:jalon/rendus-papier` | `PUT` attestation de l’encadrant, si Q9 est visée. Le serveur contrôle le destinataire, la date, les échéances et l’absence de substitution silencieuse d’un rendu confirmé. |

Les réponses privées utilisent `Cache-Control: private, no-store`. Les écritures web utilisent le CSRF existant, l’app l’authentification Bearer habituelle. Un refus hors cible ou hors accès au rendu renvoie 404, une action interdite sur une ressource visible renvoie 403. Pour les entrées invalides, les conflits, les préconditions et le poids, documenter respectivement 400, 409, 412 ou 428, et 413. Utiliser 401 sans session.

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant A as API Projets
    participant B as Base de l’école
    E->>A: Lire le jalon et le dernier rendu
    A->>B: Vérifier la cible et l’équipe
    A-->>E: Consigne, statut et version courante
    E->>A: Envoyer le livrable avec sa précondition
    A->>B: Verrouiller le projet, revérifier l’accès et la version
    A->>B: Enregistrer atomiquement le rendu complet
    A-->>E: Confirmation, horodatage et nouvelle version
```

## 5. Fichiers prévus après visa

| Fichier ou dossier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0118-*.js`, `backend/models/` | Créé et modifié | Schéma et associations privées | ≤ 300 lignes par fichier |
| `backend/services/vieScolaire/`, `backend/routes/projetsFiliereRoutes.js` | Créé et modifié | Droits, équipes, dépôts, purge et routes | ≤ 300 lignes par fichier, ≤ 200 par contrôleur |
| `frontend/src/components/projets-filiere/`, page Projets et traductions correspondantes | Créé et modifié | Configuration, formation, aperçu et rendu | ≤ 300 lignes par fichier |
| Tests backend et parcours Projets de filière | Créé et modifié | Migration, droits, concurrence et recette fictive | ≤ 300 lignes par fichier |
| `docs/api/projets-filiere.md`, registre T-22 et module VSC | Modifié | Contrat, traitement et état du module | Sections ciblées |

## 6. Données et migration 0118

Migration réservée par le coordinateur. Elle appartient au module VSC et s’applique dans chaque base d’école, après 0117. Les colonnes nouvelles sont facultatives. Les projets, leurs pièces, leurs cibles, leurs jalons et leurs identifiants existants restent consultables par le contrat V1 dès la montée.

| Table | Extension proposée |
|---|---|
| `ProjetsFiliere` | Ajouter `mode_livrable` facultatif (`individuel` ou `groupe`), `taille_equipe` et `date_limite_equipes` facultatives. Vérifier taille positive et cohérence avec le mode et l’encadrant dans le service. |
| `JalonsProjetFiliere` | Ajouter `type_livrable` facultatif (`fichier`, `presentation` ou `lien`). Garder la date civile existante. Ajouter une clé unique technique `(id_projet, id_jalon)` pour contrôler les références composées. |
| `EquipesProjetFiliere` | `id_equipe`, `id_projet` et `id_responsable` (étudiant), dates de création et de modification. Clé composée `(id_projet, id_equipe)` pour les références. |
| `MembresEquipeProjetFiliere` | `id_projet`, `id_equipe`, `id_etudiant`. Clé `(id_projet, id_etudiant)` pour une seule équipe. Référence composée vers l’équipe du projet. La transaction ajoute et conserve le responsable parmi ses membres. |
| `RendusProjetFiliere` | Clé `id_rendu` et référence composée au jalon. Un propriétaire exclusif, étudiant ou équipe, avec deux clés uniques `(id_jalon, id_etudiant)` et `(id_jalon, id_equipe)`. La référence composée à l’équipe interdit le rattachement à un autre projet. Garder canal, déposant, horodatage confirmé, version et lien éventuel. Le canal papier prévoit la date de remise et l’identifiant de l’encadrant. |
| `FichiersRenduProjetFiliere` | Une ligne par rendu avec nom normalisé, type MIME, taille, empreinte SHA-256 et contenu `LONGBLOB`. Séparer les octets des requêtes de liste. Vérifier le plafond réel de bout en bout, dont `max_allowed_packet`, avant d’activer les dépôts. |

Les références aux personnes emploient les types de clés du référentiel. Les références parent-enfant suivent la purge du projet. Pour une modification de jalons, préserver les identifiants fournis dans les projets actifs en VSC-15b. Refuser avec 409 un remplacement historique ambigu sur un projet activé, ou un retrait ou changement de type qui effacerait un rendu. Garder la voie V1 sur un projet sans livrables. Après activité, un changement de cible retire immédiatement l’accès aux personnes sorties. Les données déjà déposées restent accessibles aux rôles autorisés jusqu’à l’effacement prévu.

Prendre le verrou du projet selon la convention VSC-15 pour sérialiser modifications, dépôts et purge. Avant de lire le corps, vérifier droits et limites. Après validation complète, revérifier droits, échéance et précondition dans la transaction qui écrit le rendu et ses octets. Utiliser le mécanisme en place de lecture bornée, avec une limite de simultanéité justifiée par la recette du trajet réel. Rejouer une montée partielle et une relance sur MySQL 8.4. La descente vérifie que les ajouts ne contiennent aucune donnée avant toute opération destructive.

## 7. Sécurité, isolation, confidentialité

Réutiliser la résolution d’école et les règles de cibles par filière, groupe, sous-groupe et année. Vérifier de nouveau l’inscription, le rôle, le statut actif, le projet parent et l’appartenance à l’équipe pour chaque lecture ou écriture. Une affectation d’enseignant ou une permission de planification ne confère aucun droit de dépôt étudiant. La qualité d’encadrant est vérifiée par l’affectation enregistrée et le compte actuel. Une recherche d’éligibles expose les seules informations utiles dans le projet. Les tests couvrent les canaux d’isolation de VSC-15 et les objets privés supplémentaires.

Servir les fichiers en téléchargement avec `nosniff`, normaliser les noms et vérifier type, contenu et taille. Traiter le lien HTTPS comme texte, l’ouvrir à la demande et exclure récupération et prévisualisation côté serveur. Journaliser l’action et les identifiants techniques selon T-02. Exclure des journaux et de la télémétrie le lien, le nom et le contenu du fichier. Le portail ne crée aucun partage public.

**Proposition à reporter dans T-22 après visa.** Étendre la finalité à la collecte et au suivi pédagogique des livrables. Y inscrire les identités et appartenances d’équipe, le rôle du déposant, les dates, les liens et fichiers privés, ainsi que les destinataires de Q5 distincts de la V1. Faire confirmer par l’école la base proposée de T-22 et les informations données aux personnes. La purge efface les dépendances dans la base active et les sauvegardes sortent à la rotation T-20. Documenter export de l’école, accès individuel, rectification, suppression et traitement de l’anonymisation sans rendre de contenu à un compte anonymisé. Recette sur comptes fictifs du supérieur. Un usage avec des données réelles de mineurs attend le visa distinct prévu par VSC-15.

## 7 bis. Ce que disent les études

Le supérieur est le premier public. Les cibles, les dates civiles et le fuseau viennent de l’école. [Synthèse des études](../../etude-marche/14-reprendre-et-depasser.md)

| Ligne | Étude | Application |
|---|---|---|
| R10, N3 | Synthèse | Poids avant téléchargement et reprise par plage avec empreinte. |
| M4 à M6, M18 | Synthèse | Dépôts privés par école, contrôle des cibles et prise en compte des sous-groupes. |
| M9, M10, M14 | Synthèse | Formulaires traduits, contraste, navigation clavier et restitution du focus après erreur. |
| M11, M12, N1 | Synthèse | Suivi paginé, éléments lourds à la demande et mesure du site avec le repère EP-19. |
| M17 | Synthèse | Dates civiles de l’école. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Fonctionnement proposé | Preuve prévue |
|---|---|---|
| A. Étudiant sans téléphone ni ordinateur | Imprimer la consigne. Remise à l’encadrant, puis attestation en ligne proposée en Q9. En équipe, le responsable porte la remise. | Parcours papier fictif avec date réelle de remise, identité de l’encadrant et visibilité du statut côté étudiant. |
| B1. Slow 3G, 400 kbit/s et 400 ms | Charger texte et statuts avant les octets. Montrer le poids avant téléchargement. Sur l’app, automatique en Wi-Fi, bouton « Télécharger (poids) » sur données mobiles selon le réglage de Compte. L’envoi d’un rendu reste une action explicite. | Mesurer le poids de la fiche hors dépôt et l’indiquer dans la PR face au repère de 200 Ko. Mesurer un fichier de 20 Mio en recette, dont le transfert théorique est d’environ 419 s avant surcoût. |
| B2. Coupure puis retour | Garder le dernier rendu confirmé. Afficher l’état du transfert et permettre de relancer l’envoi quand le réseau revient. Si le serveur a enregistré le rendu, la relecture récupère la confirmation. Télécharger à nouveau depuis la dernière plage reçue. Pendant une coupure prolongée, utiliser les consignes papier et la remise prévue en A. | Couper un premier dépôt puis un remplacement. Vérifier absence d’état partiel, tentative concurrente, réponse perdue, reprise de lecture et révocation d’accès. |
| C1. Ordinateur et projecteur | Projeter les consignes et dates. L’encadrant ouvre le suivi nominatif séparément depuis son compte. | Vérifier la fiche à 200 % et le contraste, sans données d’équipe exposées dans la vue projetée. |
| C2. Salle sans équipement | Préparer les consignes sur papier puis enregistrer les remises après la séance si Q9 est visée. | Jouer l’impression et une attestation différée. |

## 8. Tests prévus

- **Migration MySQL 8.4**. Montée à blanc et depuis 0117 peuplée avec jalons et octets. Identifiants et empreintes V1 inchangés. Contrôles de clés étrangères, unicité et références croisées. Descente vide et refus sur données, puis remontée. Tester la relance après DDL interrompu.
- **Droits sur deux écoles**. Identifiants identiques, cibles et sous-groupes, année discordante, étudiant sans équipe ou sorti de la cible, membres non responsables, encadrant révoqué, autre enseignant, responsable de filière, gestionnaire planification et compte multirôle. Vérifier les refus et la portée du téléchargement.
- **Règles et concurrence**. Double inscription simultanée, taille et échéance, suppression d’un jalon ayant un rendu, remise papier, fin de journée locale, retard et clôture. Tester les contraintes et la concurrence entre dépôt, changement de cible et purge.
- **Fichiers**. Taille maximale, format invalide, upload interrompu, précondition obsolète, réponse perdue, droits à la reprise et empreinte après lecture en 206. Vérifier purge et projet conservé, sans octets orphelins.
- **Site et app**. Démo fictive individuelle et en équipe. Grille d’interface et contextes EP-18. Vérifier le contrat Bearer avant de transmettre à la version C. Dans sa recette, vérifier Wi-Fi, réseau mobile et changement de compte ou d’école.

## 9. Étapes de livraison

1. Le coordinateur relit et commite le plan seul. Le chef répond aux neuf questions et vise le plan.
2. Après intégration de VSC-15, livrer 0118, les règles serveur, le contrat et les preuves MySQL, dont le registre T-22 complété.
3. Livrer le site et la démo fictive. Jouer les parcours et la grille d’interface. Présenter la PR et les preuves au chef.
4. Après fusion, transmettre le contrat et les parcours à la version C pour Applications > Projets.

## 10. Risques et retour arrière

Les jalons recréés par la V1 et les écritures concurrentes peuvent perdre le rattachement d’un rendu. Stabiliser les identifiants avant d’ouvrir les dépôts et vérifier les préconditions. L’équipe et ses rendus contiennent des données nominatives. Réduire les destinataires, vérifier les refus et mesurer la capacité de stockage, la durée des sauvegardes et le trajet d’envoi avant ouverture.

En cas de retrait applicatif, fermer les dépôts et conserver les nouvelles données. Maintenir les protections sur les mutations des jalons qui portent des rendus. Le chef autorise toute manipulation des données ou descente de migration après vérification de la sauvegarde. La descente d’un schéma peuplé est refusée.

## 11. Hors périmètre proposé

Notation, commentaires, révisions historiques consultables, rappels, liens publics, récupération distante des liens, dépôt hors ligne, changement de modèle VSC-11 et livraison de l’interface native avant la fusion.

