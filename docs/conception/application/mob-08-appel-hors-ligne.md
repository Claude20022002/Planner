# MOB-08 · Appel à la main hors ligne — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · étape 3, le supérieur |
| Branche | `feat/mob-08-appel-hors-ligne`, base `3daf2771` |
| Rédigé par | Codex, le 2026-11-28 |
| **Validé** | Par Claude20022002 le 2026-11-28, les huit propositions. Réglages du 29 nov. : migration 0089, 7 jours et 20 séances, 10 minutes, purge à l’envoi ou à 7 jours, reçus et refus 12 mois. |
| Mandat | Étapes 2 et 3 autorisées le 29 novembre après fusion de M-1. Le natif attend MOB-02, écrit le 8 décembre (plan #450, à viser) ; son socle est écrit sans visa de dépendance (§ 12). |
| Avenant | § 12, du 11 décembre 2026 : `expo-sqlite` avec SQLCipher (question 9 de MOB-13). **Visa en attente** ; rien n’est fusionné avant. |

## 1. Objet et critère de « terminé »

En mode avion, l’enseignant fait l’appel à la main pour une séance préparée avec du réseau. Planner garde les choix et l’heure de leur saisie. Au retour du réseau, après contrôle des droits, des heures et de l’état de la séance, le serveur enregistre l’appel une seule fois ou explique à l’enseignant comment reprendre la saisie. Un appel fait entre-temps sur un autre appareil, par QR ou à partir du papier reste visible et conserve ses données.

La recette couvre le navigateur et l’application enseignant, après MOB-02 pour le natif. Elle coupe le réseau avant la première coche puis de nouveau après l’écriture serveur et avant l’accusé de réception. L’enseignant retrouve les mêmes choix, voit le passage de « En attente d’envoi » à « Envoyé » et ne crée ni doublon ni deuxième clôture. Lors d’un conflit, le serveur n’applique aucune partie du lot et l’écran permet de comparer sa saisie à l’état officiel, si le compte a toujours le droit de le consulter.

## 2. Ce qui existe

| Sujet | Point de départ vérifié |
|---|---|
| Appel web | [`Appel.jsx`, chargement et mise à jour](../../../frontend/src/pages/Appel.jsx#L87) : l’écran charge la liste, ouvre l’appel et interroge l’API. [La coche et la clôture](../../../frontend/src/pages/Appel.jsx#L128) attendent le serveur. |
| Droits et liste | [`appel.js`, `seanceDeLEnseignant` et `etudiantsAttendus`](../../../backend/services/presences/appel.js#L65) : enseignant principal, co-enseignant habilité ou administration. Les attendus viennent des groupes et sous-groupes de la séance. |
| Écritures concurrentes | [`appel.js`](../../../backend/services/presences/appel.js) ouvre, rouvre, ferme, enregistre le scan et applique la vérification surprise. [`statuts.js`](../../../backend/services/presences/statuts.js#L19) marque présent, en retard ou absent et journalise certaines corrections après clôture. Une absence est une suppression ou l’absence de ligne. |
| Données serveur | [`AppelSeance`](../../../backend/models/AppelSeance.js) porte l’ouverture, la fermeture, l’auteur et le secret QR. [`Presence`](../../../backend/models/Presence.js) porte l’origine, `marque_le` et `modifie_le`. La [migration 0026](../../../backend/migrations/0026-appel-presences.js) impose l’unicité par séance et étudiant. |
| Horloge | M-10 est dans la base examinée. Le serveur utilise la date de l’école, définie à ce stade par l’installation. Le mode et la date limite de M-1 viennent du serveur. [Décisions M-10 et M-1](../../plan/decisions.md). |
| Papier et saisie après coup M-1 | Le plan `docs/conception/emploi-du-temps/edt-feuille-appel.md` se lit sur `origin/feat/edt-feuille-appel` (`be800297`). La base examinée précède son intégration. La feuille s’imprime en ligne et la clôture après coup, à la date serveur de l’école, est possible jusqu’au septième jour inclus sous ses conditions. Elle compte dans les taux et pour le visa, avec un état distinct revu par l’administration. |
| Session et stockage web | [`AuthContext.jsx`](../../../frontend/src/contexts/AuthContext.jsx#L17) vérifie le compte en ligne au chargement. Aucun service worker ni usage d’IndexedDB trouvé dans le front. |
| Session et stockage mobile | [`AuthContext.jsx`](../../../mobile/src/auth/AuthContext.jsx#L35) prévoit une ouverture en mode réseau indisponible, mais l’identité du profil n’y est pas rétablie dans ce cas. [La connexion refuse les enseignants](../../../mobile/src/auth/AuthContext.jsx#L63). [`cache.js`](../../../mobile/src/cache.js) est un cache AsyncStorage dont les erreurs d’écriture sont ignorées. Une file d’appels demande une écriture confirmée et un espace dédié. |

## 3. Questions et réponses

Les huit propositions sont validées par le chef. Les délais chiffrés de M-1 s’appliquent également.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel ordre et quel accès livrer sur le web ? | Serveur commun et pilote web après M-1. Le web continue depuis une session ouverte et déverrouille les brouillons après rechargement dès que le même compte se reconnecte. Le téléphone peut reprendre hors ligne après redémarrage, avec le déverrouillage local et MOB-02 livré. Si la décision « MOB-02 avant MOB-08 » s’applique à toute publication, conserver le pilote web en recette jusque-là. | Proposition validée. | Ordre de livraison et accès |
| 2 | Qui peut préparer une séance et sur quel appareil ? | Enseignant habilité, y compris co-enseignant et vacataire selon les droits de la séance, sur un appareil de confiance choisi à la préparation. L’administration garde ses droits en ligne. Ajouter son mode hors ligne seulement sur validation explicite. | Proposition validée. | Droits et recette |
| 3 | Quelles séances et quelles données préparer ? | Préparer explicitement une séance identifiée, du jour ou à venir dans une fenêtre à fixer. Garder l’en-tête, les noms des attendus, les statuts nécessaires, puis saisir présent, retard ou absent. Garder les motifs en ligne. Déduire la fenêtre de saisie du calendrier serveur et fixer le délai d’avance, le volume maximal et les durées de conservation avant réalisation. | Séance du jour ou jusqu’à 7 jours à l’avance, 20 séances au plus par enseignant. Instantané minimal selon la proposition. | Contrat, stockage |
| 4 | Quand accepter une heure hors ligne, et jusqu’à quand ? | Conserver l’heure déclarée et l’heure de réception séparément. Pour l’acceptation automatique, borner la saisie au jour de la séance dans l’école, au repère serveur et à la réception, et refuser les incohérences détectées. Proposer comme limite d’envoi le même dernier jour que M-1. Le chef fixe la tolérance du contrôle de dérive, les conditions de reprise après perte du repère et le délai de conservation des refus. | Écart maximal de 10 minutes entre l’heure déclarée et l’heure estimée par le serveur. Au-delà, refus et reprise à la main. Dernier jour d’envoi selon M-1, jusqu’au 7e jour inclus. Reçus et refus conservés 12 mois. | Contrôle des heures |
| 5 | Comment arbitrer un appel concurrent ou une séance fermée ? | Refuser le lot entier si l’état ou les attendus ont changé depuis la préparation, même pour des étudiants différents. Une séance déjà clôturée passe par les corrections en ligne autorisées. L’enseignant compare les écarts et choisit à nouveau, ligne par ligne. Aucun bouton d’écrasement ni réouverture automatique. | Proposition validée. | Conflits et clôture |
| 6 | Quel effet sur le visa et les heures payées lorsque l’envoi arrive un autre jour ? | Afficher « Appel hors ligne reçu après coup », avec le même traitement de taux, de visa comptabilisé et de vérification administrative que celui décidé pour M-1. Un envoi reçu le jour même suit le visa ordinaire, avec l’origine hors ligne visible. Une heure douteuse ou un lot refusé ne produit aucun visa à lui seul. | Proposition validée. | Visa et traçabilité |
| 7 | Que faire des brouillons sur les postes partagés, en cas d’expiration ou au retrait des droits ? | Appareil de confiance avec consentement explicite, stockage chiffré, accès borné dans le temps. À la déconnexion volontaire, proposer de rester ou d’abandonner et purger. À l’expiration de session, verrouiller et demander le même compte. Si le serveur confirme le retrait du droit, retirer l’accès et purger les données nominatives, avec un avis générique. Valider la durée de rétention, la garde des clés et la gestion d’un retrait hors réseau. | Clé non exportable liée au compte. Purge dès l’envoi accepté ou à la limite de 7 jours. En cas de retrait du droit hors réseau, verrou à l’expiration de session et purge au premier contact avec le serveur. | Protection des données |
| 8 | Comment traiter une correction après coup ? | Permettre de rectifier un brouillon avant envoi, en gardant l’heure du dernier choix. Pour une séance close, demander le chemin de correction en ligne et son journal existant. Pour une saisie tardive sans clôture, proposer M-1 lorsqu’il est disponible et que la séance est éligible, avec l’heure réelle de cette nouvelle saisie. | Proposition validée. | Reprise après refus |

### Compléments validés le 29 novembre

1. Le serveur remet la clé web liée à l’installation, l’école et au compte après contrôle des droits de la séance. Le navigateur l’importe non exportable et la garde en mémoire jusqu’à l’échéance de session. Le serveur ne redélivre plus de clé après le délai M-1. Un navigateur fermé purge à son premier réveil. Une rotation ordinaire conserve les versions nécessaires jusqu’à la dernière échéance utile. Une rotation d’urgence impose une nouvelle préparation ou le papier.
2. Les choix horodatés et leurs reçus sont purgés à 12 mois. Aucune route de lecture nominative de cette trace dans ce lot. La provenance officielle utile au visa survit à cette purge.
3. Un appel déjà ouvert, inchangé et reçu un autre jour suit le traitement du visa M-1 dans la transaction MOB-08. La migration 0089 porte un champ durable de provenance hors ligne et l’heure serveur de réception.

## 4. Solution proposée

```mermaid
sequenceDiagram
    actor E as Enseignant
    participant C as Web ou mobile
    participant S as Serveur de l’école
    participant B as Base de l’école
    E->>C: Préparer une séance avec du réseau
    C->>S: Demander les attendus et le repère signé
    S-->>C: Instantané minimal, version et bornes
    E->>C: Cocher puis terminer sans réseau
    C->>C: Valider le stockage local puis afficher En attente
    C->>S: Envoyer le lot identifié avec la session active
    S->>B: Verrouiller la séance, vérifier droits, version et heures
    alt Saisie recevable
        B-->>S: Présences, clôture et reçu validés ensemble
        S-->>C: Reçu stable, même si le lot a déjà été appliqué
        C-->>E: Envoyé
    else Refus métier
        S-->>C: Motif et état officiel si autorisé
        C-->>E: Refusé, avec action de reprise
    end
```

### Préparer, saisir et conserver

- Ajouter une préparation authentifiée dans `presenceRoutes.js`. Le serveur relit les droits et produit un instantané cohérent de la séance, des attendus et de l’état initial. Le repère signé lie l’installation, l’école, le compte, la séance, la version, les attendus et les bornes émises par le serveur. La préparation ne déclenche aucune ouverture de QR ni clôture.
- Web : préparer depuis l’écran d’appel, avec un chemin manuel qui évite l’ouverture automatique du QR. Tant que la session ouverte permet l’accès, la séance préparée se coche sans appeler l’API. IndexedDB conserve le brouillon chiffré. La clé de travail réside en mémoire, réouverte en ligne dans le contexte du même compte après rechargement. Un écran fermé pendant une coupure impose le repli papier dans cette première version proposée, puis la reprise du brouillon après reconnexion.
- Mobile : une entrée enseignant fournie par MOB-02 mène à ses séances préparées. Un stockage local transactionnel et chiffré garde les brouillons. Une clé courte, protégée par le trousseau de l’appareil et le contrôle de l’utilisateur local, permet la reprise hors ligne dans le profil autorisé. Vérifier la solution de stockage et son cycle de vie avant de choisir un paquet.
- Chaque coche attend la confirmation de l’écriture locale. Une case non cochée reste distincte d’une absence explicite. Avant « Terminer », montrer les lignes sans choix et demander une confirmation explicite si une action les marque toutes absentes. Chaque choix final porte son heure de saisie. Un brouillon reste modifiable avant sa mise en file. « Terminer » scelle un lot d’identifiant immuable par séance et de contenu durable. Un lot envoyé ou dont le résultat est inconnu garde cet identifiant et ce contenu jusqu’à résolution.
- Sans préparation utilisable, sans capacité de stockage ou sans droit local, expliquer le blocage et indiquer le parcours papier M-1. Pendant la coupure, masquer le QR, les actions de vérification surprise et les commandes qui exigent une réponse serveur.

### Contrôler et synchroniser

- Ancrer la saisie à l’instant UTC émis par le serveur. Le client enregistre l’UTC déclaré à chaque coche et, tant que le repère est continu, le temps écoulé depuis l’ancrage via l’horloge monotone. Le serveur valide la signature et la portée, contrôle que la saisie déclarée et l’heure de fin restent dans les bornes du repère, de la fenêtre de la séance et de la réception, puis compare l’heure déclarée à l’estimation ancrée avec la tolérance validée. Les dates métier sont évaluées avec l’horloge de l’école côté serveur. Une rupture de repère, une incohérence ou une fenêtre expirée conduit à un refus explicite ou à la reprise en ligne. Le contrôle établit une plausibilité. L’heure déclarée ne sert jamais à prolonger un droit, un délai ou à antidater une clôture.
- Après redémarrage, un lot déjà scellé conserve les mesures prises lors de sa saisie. Si le brouillon mobile est encore ouvert et que le repère ne peut plus être vérifié, indiquer que les nouvelles coches sont provisoires et proposer la reprise en ligne à la reconnexion. La question 4 fixe les conditions d’acceptation de cette saisie.
- Envoyer automatiquement les lots scellés pendant que Planner est actif, au redémarrage ou à la reprise de l’application avec une session valide, et lors du retour réseau. L’événement réseau sert de signal. La réponse API confirme l’accès effectif. Après un échec transitoire, réessayer avec temporisation progressive. Après un 401, demander au même compte de se réauthentifier. Un 403 avéré, une séance déplacée ou annulée, la modification des droits ou des attendus et un lot invalide ont des issues distinctes. Un refus métier attend une action de reprise.
- La transaction de l’école verrouille la ligne `Affectations` de la séance, qui existe même avant l’ouverture de l’appel, puis relit les droits, les attendus, l’état, la version et l’éventuel reçu. Une réémission du même lot avec le même contenu canonique restitue son reçu si le compte reste autorisé. Un identifiant avec un contenu différent est refusé. Le contrôle de version s’applique à tout nouveau lot, avant toute écriture. L’enseignant ne reçoit le reçu qu’après validation de la transaction.
- La version avance dans la même transaction pour chaque chemin qui modifie l’appel, y compris ouverture et réouverture, clôture ou projection, scan QR, vérification surprise, saisie et correction manuelles et fin après coup M-1. Le serveur compare aussi l’identité de la séance, son état et les attendus actuels au repère. Vérifier la protection concurrente des changements de planning et de groupe avec le modèle d’isolation de l’école avant l’implémentation. En cas de changement pendant l’envoi, le résultat doit correspondre à un état cohérent de la séance. Une modification suivie de son annulation doit rester détectable côté appel, même si les statuts visibles sont redevenus identiques.
- Appliquer tous les statuts et la clôture ensemble. Si l’appel du jour était ouvert dans l’instantané et est toujours identique, terminer selon les règles existantes, sans émettre de QR. Si aucun appel n’a encore été créé, créer un appel manuel fermé. Si la séance est déjà clôturée, la reprise après comparaison utilise les corrections autorisées en ligne. Pour un envoi valide reçu après le jour de la séance, appliquer le traitement du visa décidé à la question 6. Aucun traitement n’écrit comme si la réception avait eu lieu le jour de la saisie.

### Ce que voit l’enseignant

| État visible | Information et action |
|---|---|
| **Brouillon enregistré sur cet appareil** | Choix modifiables, séance, date et heure du dernier choix. « Terminer » met l’appel complet en file. |
| **En attente d’envoi** | Appel scellé localement. Préciser si la connexion, la réponse du serveur ou la reconnexion au compte est attendue. Permettre de relancer le même lot. |
| **Envoyé** | Afficher les heures de saisie et de réception avec leurs libellés, et le résultat officiel. Effacer l’instantané nominatif local dès réception du reçu. |
| **Refusé** | Afficher le motif, conserver le brouillon dans les limites autorisées et donner l’action adaptée. En cas de conflit, présenter les différences avec la liste officielle, puis ouvrir la correction en ligne ou une nouvelle préparation si la séance le permet. En cas de retrait de droit, afficher seulement l’avis de refus. |

Afficher le statut sur la séance et dans la liste des envois en attente. L’état reste lisible au clavier et par lecteur d’écran, avec des libellés traduits dans les langues disponibles et un signal accessible au changement d’état. Il reste visible après la disparition du message temporaire et respecte la lecture de droite à gauche lorsqu’elle est disponible.

## 5. Fichiers envisagés pour la réalisation

| Fichier ou zone | Créé ou modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/routes/presenceRoutes.js` | Modifié | Préparation et envoi par séance | Sous 200 lignes |
| `backend/services/presences/` | Créé et modifié | Lot, contrôle temporel, transaction commune. Raccorder `appel.js`, `statuts.js` et `apresCoup.js`. Extraire les écritures concernées d’`appel.js`, déjà au-dessus du plafond. | Sous 300 lignes par fichier touché |
| `backend/models/`, `backend/migrations/`, `backend/services/planning/visaSeances.js` | Créé et modifié | Version, reçu et saisies, visa selon l’arbitrage | Sous 300 lignes par fichier |
| `shared/` | Créé si utile aux deux clients | Contrat de lot et états de reprise communs | Sous 300 lignes |
| `frontend/src/pages/Appel.jsx`, `frontend/src/components/appel/`, `frontend/src/services/` | Créé et modifié | Préparation, stockage, états et comparaison, raccordement à M-1, session et traduction | Sous 300 lignes par fichier d’appel |
| `mobile/src/app/`, `mobile/src/auth/`, `mobile/src/api/` | Créé et modifié après MOB-02 | Entrée enseignant, reprise du profil et de la file, synchronisation et traduction | Sous 300 lignes par fichier d’appel |
| `backend/tests/integration/`, `frontend/tests/parcours/`, suites web et mobile existantes | Créé et modifié | Concurrence, isolation, cycle du lot et recette web/mobile | Sous 300 lignes par fichier |

Les noms et le périmètre d’écriture du lot de réalisation seront fixés après relecture de M-1 et de MOB-02.

## 6. Données et migration

Conserver les tables d’appel et de présence comme état officiel. Garder `marque_le`, `modifie_le`, `ouvert_le` et `ferme_le` à leur sens serveur actuel. La migration 0089 ajoute la révision par séance, la provenance, l’heure de réception et un reçu unique par lot dans la base de l’école. Le reçu porte le compte, la séance, la version, l’empreinte du contenu, le résultat et la réception serveur. Une trace dédiée, reliée au reçu et tenue dans la même transaction, conserve les choix validés et leur heure déclarée, y compris les absences sans ligne dans `Presences`. Aucun nom ni motif dans le reçu ou le journal technique. La purge conjointe du reçu et de sa trace intervient après 12 mois. La provenance et l’heure de réception restent sur l’appel officiel.

EDT reste propriétaire des présences, de la clôture et du visa. MOB porte la saisie hors ligne et son intégration client. Les séances historiques partent de la version initiale à leur première utilisation. Les présences anciennes restent lisibles sans remplissage rétroactif. Le coordinateur a réservé le numéro 0089 après accord du chef. La recette vérifie la migration sur base neuve et base déjà renseignée.

## 7. Sécurité, isolation et exigences produit

- Employer la session réelle et les contrôles de la séance sur chaque route. Le repère signé lie la préparation à un compte et à une école, sans autoriser l’envoi à lui seul. Revalider le statut du compte et ses droits au retour du réseau. Conserver les protections web des écritures authentifiées. Borner la taille d’un lot, valider les identifiants et les statuts avant traitement et limiter la cadence d’envoi.
- Clés et données locales séparées par installation, école et compte. Sur le web, remettre la clé de déverrouillage via une opération authentifiée et cloisonnée, avec un secret serveur dédié dont la rotation suit les compléments du § 3. Purger la clé en mémoire à la fermeture de session, y compris dans les autres onglets. Sur mobile, exclure les brouillons et les clés des copies de sauvegarde accessibles et tester l’effacement, le changement de profil et le verrouillage de l’appareil. Aucun cache HTTP d’une liste d’appel ou d’un repère. Aucun nom, jeton, choix de présence ou heure déclarée dans la télémétrie.
- Un retrait de droit est détectable au prochain échange authentifié. Pendant la coupure, raccourcir l’accès local par la durée validée et le verrouillage de l’appareil. Si le stockage échoue avant « Terminer », signaler immédiatement la saisie non protégée et proposer le papier. La révocation confirmée prime sur l’accès local aux noms.
- **I-1** : ouvrir la transaction dans le contexte de l’école et y faire toutes les lectures et écritures. Tester deux écoles avec des identifiants identiques. **I-8** : garder la génération d’URL QR sur le chemin en ligne existant. **I-12 et I-13** : préserver le rattachement à l’installation et à l’hôte web de la préparation, même après changement d’adresse mobile ou de compte. **I-16** : appliquer l’horloge serveur courante de l’école et intégrer son changement dans les contrôles de reprise. [Canaux d’isolation](../plateforme/18-audit-isolation.md).
- **EP-3, EP-11, EP-13, EP-18 et EP-19** : ouverture et parcours mesurés, états accessibles, données minimales sur l’appareil et aucun envoi à un tiers. Appliquer la condition légale du projet pour toute donnée réelle de mineur. Les essais de ce lot utilisent des comptes et séances fictifs.

## 7 bis. Ce que disent les études

| Ligne | Étude | Application au plan |
|---|---|---|
| R9 et N2 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Reprendre l’appel à la main et le retour réseau avec l’heure de saisie. Le QR signé et le scan restent en ligne. Go4School sert de repère de marché. |
| R10 et N3 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | La préparation transfère un instantané applicatif. Montrer une préparation échouée et permettre de la relancer, sans signaler une séance « prête » avant son enregistrement complet. La feuille imprimable reprend le parcours M-1. Ce lot n’ajoute aucun téléchargement de document. |
| N1 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Mesurer le premier chargement web et le coût du chemin de préparation, avec le nombre de requêtes et les octets transférés. Reporter les mesures de la réalisation dans la PR. |
| M-1, M-3 et réponses 7 et 9 | [Étude EP-18](../qualite/etude-ep18-faible-equipement.md) | La feuille M-1 sert en l’absence d’appareil ou de séance préparée. MOB-02 fournit le rôle enseignant natif avant MOB-08. La question 1 porte sur l’ordre du lot web. |
| Appel pendant une coupure, correction et retour de synchronisation | Étude des parcours par rôle, `docs/recette/parcours-par-role.md` au commit `35327c14` | Couvrir les quatre parcours de saisie web (administration, responsable, permanent, vacataire) en recettant les droits et en soumettant l’extension hors ligne à l’administration à la question 2. Les étudiants sont servis par l’appel manuel. |

Le supérieur à l’étape 3 sert de premier terrain de recette. Les groupes, les séances et l’horloge de l’établissement viennent du modèle et de la configuration. Les parcours restent utilisables pour les autres publics lorsqu’ils reposent sur ces mêmes données.

## 7 ter. EP-18 · Tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un étudiant sans téléphone ni ordinateur** | L’enseignant pointe pour lui, comme pour les autres. | Enseignant et vacataire font la saisie sans connexion ni interaction de l’étudiant. |
| **B. Slow 3G ou coupure** | Mesurer à 400 kbit/s et 400 ms. Une séance préparée s’ouvre et les choix s’écrivent localement. Les lots se transmettent à la reprise de la connexion pendant que Planner est actif. Repli M-1 si aucune séance n’a été préparée ou si le profil web doit se rouvrir en ligne. | Mesures à froid et à chaud, coupure avant la première coche, redémarrage mobile, reprise web après reconnexion, réponse perdue après validation. |
| **C1. Ordinateur et projecteur** | Le QR public de la séance se projette en ligne. La liste nominative et les statuts de synchronisation restent sur l’écran de l’enseignant. | Parcours QR existant et vérification du contenu de la projection. |
| **C2. Aucun équipement en salle** | Préparer la feuille M-1, faire l’appel sur papier, puis le saisir et le terminer en ligne selon le calendrier de l’école. | Recette M-1 et cas où la saisie papier arrive avant un lot hors ligne. |

Aucun pays ni fuseau codé en dur. Les heures de saisie s’affichent dans le contexte horaire de la séance et les jours limites sont fournis par le serveur.

## 8. Tests de réalisation

| Niveau | Vérifications |
|---|---|
| Unitaire serveur | Signature et portée du repère, bornes à minuit dans le fuseau de l’école, décalage et changement de décalage, horloge client avancée ou reculée, évolution monotone incohérente, repère perdu, délai après le jour de la séance et expiration. |
| Intégration serveur | Lot valide avec présent, retard et absence, correction d’un brouillon, double soumission simultanée, reçu perdu et rejoué après clôture, identifiant réutilisé avec un contenu différent, panne entre deux écritures, aucune application partielle. Vérifier l’heure déclarée et celle du serveur pour chacun des trois statuts. |
| Intégration concurrence et droits | Deux appareils, QR, clôture par projection, réouverture, correction après fermeture, M-1 et modification de liste ou annulation en concurrence. Vérifier le visa et les taux après réception tardive selon arbitrage. Refuser un rôle non habilité, un droit retiré et deux écoles aux mêmes identifiants. Couvrir la migration avec des données existantes et la non-régression du parcours QR. |
| Clients | Stockage rempli, durable et verrouillé, onglets concurrents, perte de session puis reconnexion identique, autre compte ou école, brouillon avant départ réseau, durée de vie et purge. Vérifier libellés et annonces accessibles pour les états et les actions sur un refus. |
| Parcours web et mobile | Coupure franche, reprise selon chaque plateforme, appel d’un permanent et d’un vacataire, correction après conflit, feuille M-1, appareil Android d’entrée de gamme (MOB-01), navigateur sous Slow 3G. Mesurer octets et durée et publier les écarts avant/après. |

## 9. Étapes de livraison

1. Soumettre ce plan au chef pour validation, arbitrage des questions et confirmation du chantier ou de l’exception. Le coordinateur consigne les dépendances, l’ordre et, après accord sur le schéma, le numéro de migration.
2. Après validation, prendre M-1 comme référence commune. Mettre en place le serveur, la transaction commune, les reçus et les tests d’intégration.
3. Intégrer le parcours web, ses états et la recette sous coupures. Publier selon l’ordre validé à la question 1.
4. Une fois MOB-02 disponible, intégrer le parcours natif et tester sur appareil, dont la reprise hors ligne après redémarrage.
5. Vérifier avec M-1, le visa et le QR existants. Documenter les mesures, le module et la recette. Le coordinateur tient le suivi.

## 10. Risques et retour arrière

Une coupure ou un refus après une première tentative laisse le lot identifiable jusqu’à son résultat. Une concurrence ou une incohérence temporelle demande une reprise explicite. La perte du stockage local avant l’envoi impose le repli papier et justifie de signaler tout échec d’écriture. Les sessions, appareils partagés et durées de rétention demandent une validation de sécurité avant réalisation.

Pour un retrait de la fonction, couper d’abord les nouvelles préparations. Laisser terminer les lots compatibles en attente, ou afficher la reprise M-1 et les consignes décidées pour les autres. Garder les reçus et données officielles déjà enregistrés. Privilégier le retrait des interfaces et du traitement avant toute opération ultérieure de schéma. Vérifier le comportement des clients anciens pendant la transition.

## 11. Hors périmètre

Le scan QR hors ligne, la lecture hors ligne de tout l’emploi du temps (MOB-06), l’accès natif enseignant lui-même (MOB-02), la découverte d’installations (MOB-07), les notifications d’absence aux familles et la réalisation de la feuille M-1.

## 12. Avenant du 11 décembre · `expo-sqlite` avec SQLCipher

| | |
|---|---|
| Objet | la dépendance que D5 réserve au chef : `expo-sqlite` avec `useSQLCipher` |
| Demandé par | la question 9 de MOB-13 (`mob-finir-application.md:101`) : « avenant de MOB-08 puis visa » |
| Écrit par | Alexis (agent), le 11 décembre 2026 |
| **Visa** | en attente ; la fusion du socle natif l’attend |

### 12.1 La demande

La décision D5 du 7 décembre réserve au chef toute dépendance de stockage sur le téléphone. Le plan de MOB-02 (§ 6.1, branche `doc/mob-02-enseignant`) a comparé quatre options et conclu que l’option B — `expo-sqlite` avec SQLCipher, clé dans `expo-secure-store` — est la seule qui permette de garder des noms d’étudiants sur l’appareil.

Le 8 décembre, **avant ce visa**, la branche `feat/mob-08-socle` a installé cette dépendance. Aucun fichier n’est fusionné. Cet avenant demande le visa, ou le refus.

Ce que la dépendance engage :

- `mobile/package.json` : `expo-sqlite` `~58.0.19` (aligné sur Expo SDK 58), avec sa serrure (21 lignes de `package-lock.json`) ;
- `mobile/app.json` : le greffon `["expo-sqlite", { "useSQLCipher": true }]` ;
- **plus d’Expo Go** pour l’application : `useSQLCipher` demande un prebuild et une reconstruction. D8 le permet, l’appareil de recette étant un Android natif, mais tout essai rapide sur Expo Go devient impossible ;
- un binaire natif de plus dans l’APK ;
- `PRAGMA key` ne fait rien et ne lève rien si le binaire n’a pas SQLCipher : le chiffrement se vérifie, il ne se suppose pas (§ 12.4).

La dépendance ne concerne que l’application : le site garde son brouillon en AES-GCM dans IndexedDB, sans paquet nouveau.

### 12.2 Pourquoi cette option, et ce qu’elle coûte

| Option | Ce qu’elle donne | Ce qu’elle coûte | Verdict |
|---|---|---|---|
| **A. `AsyncStorage`**, déjà là (`cache.js`) | lecture hors ligne de la semaine et du jour, sans requête | aucun chiffrement, pas de transaction, 6 Mo par défaut : un nom d’étudiant y serait lisible par une sauvegarde ou un appareil débridé | écartée **pour l’appel** ; c’est l’option du plan MOB-02, qui n’écrit aucun nom |
| **B. `expo-sqlite` + SQLCipher** | base chiffrée, transactionnelle, interrogeable, qui survit à une coupure et à un redémarrage | prebuild obligatoire, un binaire de plus, une clé à ranger dans le trousseau et à révoquer avec le compte, un contrôle de version à écrire | **retenue** |
| **C. Un fichier chiffré** dans `expo-file-system` | aucune dépendance de plus | pas de chiffrement authentifié prêt à l’emploi, réécriture entière à chaque coche, reprise après coupure à écrire soi-même | écartée |
| **D. Rien de persistant** | le plus simple | pas d’appel hors ligne du tout : c’est le lot lui-même | écartée |

### 12.3 Ce qui est déjà écrit, et ce qui n’a pas bougé

Le socle natif est le commit `c91d1213` de `feat/mob-08-socle`, empilé sur `feat/mob-02-appel` : **12 fichiers, 836 lignes ajoutées, 1 retirée**. Aucun écran : c’est la PR suivante.

| Fichier | Taille | Rôle |
|---|---|---|
| `mobile/src/appel/horsLigne/coffre.js` | créé, 153 l. | la base `iplanner-appels.db` en SQLCipher : `PRAGMA cipher_version` lu **avant** `PRAGMA key`, refus `COFFRE_NON_CHIFFRE` s’il manque ; clé brute de 32 octets, sans dérivation coûteuse ; une préparation par séance et par compte ; purge à l’échéance et à la déconnexion |
| `mobile/src/appel/horsLigne/file.js` | créé, 153 l. | préparer, rafraîchir le verrou, cocher, sceller, envoyer, relancer ; les noms sont effacés dès le reçu |
| `mobile/src/appel/horsLigne/regles.js` | créé, 75 l. | choix complet (une case non cochée reste distincte d’une absence), compteur, lot trié, issue d’un envoi : droit retiré et préparation échue purgent les noms, un conflit les garde pour la comparaison |
| `mobile/src/appel/horsLigne/horloge.js` | créé, 61 l. | instant serveur ancré et horloge monotone ; `mesurerSaisie` refuse une saisie hors de la journée de l’école ou à plus de dix minutes de l’ancre |
| `mobile/src/appel/horsLigne/appareil.js` | créé, 30 l. | appareil de confiance et clé du coffre dans le trousseau (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), hors sauvegarde |
| `mobile/src/appel/horsLigne/identifiants.js` | créé, 26 l. | aléa de la plateforme et `uuidV4`, au format qu’exige le serveur |
| `mobile/src/api/donnees.js` | + 23 l. | les quatre appels aux routes existantes (`/presences/seances/:id/hors-ligne/…`) ; **aucun fichier du serveur n’est touché** |
| `mobile/app.json`, `mobile/package.json`, `mobile/package-lock.json` | + 8 / − 1, + 1, + 21 | la dépendance et son greffon, et rien d’autre |
| `mobile/__tests__/appelHorsLigne.test.js` | créé, 171 l., 23 cas | horloge, brouillon et lot, issue d’un envoi, bandeau, format d’UUID |
| `docs/sessions/2026-12-08-feat-mob-08-socle.md` | créé, 115 l. | la fiche de session du socle |

Vérifié à l’écriture : `npm test` **205 sur 205**, 32 suites vertes ; ESLint 0 sur `mobile/src/appel/horsLigne` et `mobile/src/api/donnees.js` ; `verifier-neutre` et `verifier-ton` sans remarque.

Trois écarts au plan, assumés et écrits dans la fiche de session : la clé AES du serveur n’est **pas** utilisée sur le téléphone (le coffre a la sienne ; `deverrouiller` sert à renouveler le verrou d’horloge et à faire relire les droits) ; l’appareil de confiance est un UUID v4 **distinct** de l’identifiant d’installation, que le serveur refuserait ; et l’absence d’Expo Go découle de D5.

### 12.4 Les deux preuves demandées

La question 9 demande « la taille de l’APK avant et après et la preuve du chiffrement sur l’appareil ». Aucune des deux n’est encore relevée, et il faut le dire nettement : le poste n’a **aucun APK de ce projet** et `adb devices` est vide ce jour, donc ni la mesure ni la preuve ne peuvent être inventées. Le protocole est écrit, il ne reste qu’à l’exécuter.

**a. Taille de l’APK.** Même machine, même JDK 17, même SDK Android, même commande des deux côtés :

1. sur `main`, dans `mobile/` : `npx expo prebuild --platform android --no-install`, puis `android/gradlew assembleRelease` ; relever la taille de `android/app/build/outputs/apk/release/app-release-unsigned.apk` ;
2. sur la branche du socle, mêmes commandes, même relevé ;
3. écrire ici les deux tailles, l’écart absolu et l’écart relatif, avant la fusion.

**b. Preuve du chiffrement, sur l’appareil de recette (D8).** Installer l’APK de l’étape a (après), se connecter avec un compte enseignant fictif, préparer un appel hors ligne : le coffre ne s’ouvre que si `PRAGMA cipher_version` a répondu, sinon `COFFRE_NON_CHIFFRE` remonte et l’appel hors ligne reste fermé. Relever la valeur elle-même par une ligne de diagnostic temporaire lue dans `adb logcat`, retirée avant la PR, et écrire ici la version de SQLCipher.

Ces deux relevés sont des **conditions de la fusion**, pas du visa : le chef peut viser la dépendance en principe, et la PR du lot natif reste bloquée tant que les deux nombres ne figurent pas ici. S’il préfère les avoir avant de viser, la question 1 du § 12.7 reste ouverte et le lot natif attend.

### 12.5 Ce que le visa ne couvre pas

- **Les écrans du hors ligne** : liste des préparations, écran de saisie, entrées « Préparer hors ligne » et « Appels hors ligne », traductions, reprise au démarrage et retour du réseau. C’est la PR suivante, et elle tient dans la taille M ou se coupe en deux (liste, puis écran).
- **La recette sur appareil** : coupure avant la première coche, redémarrage, réponse perdue puis rejouée, conflit, retrait de droit. C’est aussi là que se relèvent les deux preuves du § 12.4.
- **La fusion** : `feat/mob-08-socle` est empilée sur `feat/mob-02-appel`, elle-même non fusionnée ; son ordre est celui de D1, MOB-02 d’abord.
- **MOB-02** : son plan n’installe aucune dépendance (option A) et ne dépend pas de ce visa.

### 12.6 Si le chef refuse

Le socle se retire : les six modules de `mobile/src/appel/horsLigne/`, leurs 23 tests, les quatre appels d’API et la dépendance. L’application retrouve Expo Go. L’appel hors ligne natif n’a alors **aucun** support qui garde des noms : il attend, et le pilote s’appuie sur ce que le plan prévoit déjà — l’appel en ligne de MOB-02 et la feuille papier M-1, saisie après coup dans les sept jours.

### 12.7 Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Viser la dépendance en principe, les deux relevés du § 12.4 arrivant à la recette et conditionnant la fusion ? | oui : le principe se décide maintenant, les nombres se relèvent sur l’appareil |
| 2 | Si le chef veut les deux preuves avant de viser, qui fait le build et quand ? | l’agent, sur le poste, dès qu’un appareil est branché ; la date de recette de D8 est le moment naturel |
| 3 | En cas de refus, garder la feuille M-1 pour le pilote et reporter le natif hors ligne après ? | oui : le pilote n’a pas besoin du natif pour faire l’appel, et rien ne presse MOB-08 devant MOB-01 |

