# QUA-13 · Profils de recette automatiques — conception

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · hors chantier, à la demande du chef |
| Mission | [QUA-13](../../plan/missions/qua-13-recette-automatique.md) · taille L, en lots |
| Branche | `test/qua-13-recette-automatique`, base `59a688d7` |
| Rédigé par | Codex, le 2026-11-30 |
| **Validé** | par Claude20022002 le 2026-11-30, outil de questions, toutes les propositions ; verdict à deux niveaux (régression ou infrastructure en rouge, étapes attendues listées) |

## 1. Objet et critère de « terminé »

À partir d’une base MySQL neuve et migrée, créer le premier compte, mettre en place une école fictive du supérieur, publier son premier emploi du temps puis jouer les parcours de six profils. Le rapport donne, pour chaque étape, le résultat observé, une capture, la durée et les erreurs de console et de réseau. Chaque lot doit tourner sans intervention et faire échouer une version fautive. La recette complète est réussie lorsque les six profils aboutissent avec une preuve pour chaque étape, qu’aucune étape ne reste attendue et que `verifier-neutre` passe.

Le rapport de l’étude est livré sur la branche locale `etude/parcours-par-role`, à `3ab7d4ec`. Les références reproductibles sont `git show 3ab7d4ec:docs/recette/parcours-par-role.md` et `git show 3ab7d4ec:docs/conception/qualite/etude-parcours-par-role.md`. L’étude porte sur `3daf2771`. Les états ci-dessous portent sur `59a688d7` et reposent sur la lecture du code, des tests et des fusions. « Jouable » signifie qu’un chemin existe sur cette révision. Le premier lot doit encore prouver l’enchaînement sur la même base.

## 2. Ce qui existe

| Source | Réemploi |
|---|---|
| [PLA-03a](../plateforme/pla-03-base-neuve.md) et [serveur de recette EXP-06](../../../frontend/tests/premier-admin/serveur.mjs) | Même chemin de migrations et remise à zéro par `resetDatabase({ neuve: true })` sur MySQL 8.4 dédié. PLA-03b reste un plan de simplification du démarrage. |
| [EXP-06](../plateforme/pla-premier-admin.md), fusionnée dans #304, et son [scénario Playwright](../../../frontend/tests/premier-admin/premierAdmin.spec.cjs) | Commande `premier-admin --json`, lien à usage unique, choix du mot de passe à l’écran, double authentification et arrivée au Tableau. Les étapes existantes guident le nouveau scénario. |
| [Parcours web](../../../frontend/tests/parcours/), [données](../../../frontend/tests/parcours/donnees.mjs), [données de génération](../../../frontend/tests/parcours/donneesGeneration.mjs) et [solveur](../../../frontend/tests/parcours/solveur.mjs) | Reprendre les scénarios, les petits jeux cohérents et les assertions. Ces fichiers préparent des enregistrements en base et des services simulés pour la CI de démonstration. La nouvelle recette réutilise leurs références et leurs aides compatibles avec une base neuve. |
| [Génération](../../../frontend/tests/parcours/generation.spec.cjs), [publication](../../../frontend/tests/parcours/publication.spec.cjs), [CI](../../../.github/workflows/ci-cd.yml#L208) | Le vrai solveur Timefold et MySQL `8.4.13` tournent déjà en CI. Les tests attestent séparément une génération qui active une version et une republication mensuelle visible côté étudiant. |
| [Application mobile](../../../mobile/README.md) | Les tests Jest couvrent la logique et le client. Le profil mobile devra jouer l’interface de l’application Android et ramener ses preuves dans le rapport commun. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Qui écrit le plan et la recette ? | Codex écrit, le coordinateur relit. | Plan attribué à Codex, relecture au coordinateur. Attribution des lots de réalisation à confirmer à leur lancement. | Non |
| 2 | Comment les profils jouent-ils ? | Scripts Playwright rejouables d’abord. Exploration par un agent d’IA ensuite comme option à faire approuver, sur une liste de contrôle et avec un rapport complémentaire. | selon la proposition | Non |
| 3 | Quand lancer la recette et quel budget mesurer ? | Local à la demande, chaque nuit sur `main` en CI, parcours courts à chaque PR. Mesurer les deux paliers du § 4.5. Appliquer le verdict à deux niveaux décrit au § 4.3. | chaque nuit sur `main` et à la demande ; rouge = régression ou infrastructure | Non |
| 4 | Où rendre le rapport disponible ? | HTML hors ligne et Markdown avec captures jointes dans un dossier local ou un seul artefact CI conservé sept jours, succès et échecs compris. | selon la proposition | Non |
| 5 | Quel premier lot et comment traiter les écarts ? | Un profil administration sur base neuve jusqu’au premier emploi du temps publié. Jouer les étapes indépendantes et lister dans la synthèse les étapes attendues des lots suivants et les étapes qu’elles bloquent. | selon la proposition | Non |
| 6 | Que faut-il prouver côté application mobile ? | Jouer le vrai client Android, d’abord sur émulateur et API de test, avec le même établissement que le web et la même structure de preuves. Valider l’outil d’automatisation au lot mobile. | selon la proposition | Non |
| 7 | Quelles exceptions à la création à l’écran ? | EXP-06, la configuration d’infrastructure et une préparation locale limitée à ce que l’interface ne permet pas encore. Consigner chaque exception dans le rapport et conserver l’action utilisateur correspondante comme attendue. | selon la proposition | Non |

## 4. Solution

### 4.1 De la base neuve à la première publication

| Étape et preuve attendue | État sur `59a688d7` |
|---|---|
| Vérifier l’identité neutre, zéro compte, campus et salle dans une base neuve, puis créer son premier administrateur. Choisir le mot de passe, configurer la MFA et ouvrir le Tableau. | **Jouable**. PLA-03a et EXP-06. La commande d’exploitation est l’entrée prévue. L’ouverture autonome depuis un écran relève de PLA-05 et d’une décision du chef sur le parcours. |
| Donner son identité à l’École Alpha, ajouter une année et une période, relire les valeurs après rechargement. | **Jouable**. [Identité et marque](../../../frontend/src/pages/gestion/IdentiteEcole.jsx) et [années](../../../frontend/tests/parcours/annees.spec.cjs). L’assistant de mise en route depuis le Tableau reste **attendu**, avec ADM-04. |
| Créer campus, salles, créneaux, calendrier, puis régler la Configuration ADM-02. Vérifier qu’une règle choisie est relue et appliquée. | **Jouable**. [Ressources](../../../frontend/tests/parcours/ressources-campus.spec.cjs), [configuration](../../../frontend/tests/parcours/configuration.spec.cjs) et [règles](../../../frontend/tests/parcours/configurationRegles.spec.cjs). Fériés saisis à la main. Proposition pour plusieurs pays **attendue** avec ADM-11. |
| Créer filière, promotion, groupe, module et enseignement. Le lot complet ajoute TD, TP, second campus et labo. | **Jouable**. [Référentiel](../../../frontend/tests/parcours/referentiel-enseignements.spec.cjs). Relire les liens entre chaque entité dans les écrans. |
| Créer l’enseignant permanent, importer les étudiants via Personnes et vérifier les rattachements. Dans le lot suivant, nommer le responsable depuis la filière, créer le vacataire et lui faire déclarer ses disponibilités. | **Jouable**. [Personnes](../../../frontend/tests/parcours/personnes.spec.cjs), [import étudiant](../../../frontend/tests/parcours/annees.spec.cjs), [responsables](../../../frontend/src/components/filieres/ResponsablesDialog.jsx). L’import par liste d’enseignants existe aussi. L’import global de mise en route reste **attendu** avec ADM-03. |
| Lancer Timefold depuis l’écran, lire le rapport et vérifier une séance placée avec le groupe, l’enseignant et la salle créés. Constater la version active, ouvrir l’EDT du mois et choisir « Publier et envoyer ». Vérifier la publication de la classe et la présence de la séance dans la vue publiée. | **Jouable** par les chemins de [génération](../../../frontend/tests/parcours/generation.spec.cjs) et de [première publication](../../../frontend/src/components/edt/PublicationMois.jsx). L’activation de la version donne le planning de travail. L’écran du mois publie la version visible des étudiants. Le lot suivant fait la lecture avec un compte étudiant distinct. |
| Pour les lots d’usage, se connecter avec chaque compte, jouer les actions du § 4.2, vérifier le résultat et se déconnecter. | **Jouable** ou **attendue** selon le profil et le contexte, détaillés aux § 4.2 et 4.3. |

### 4.2 Six profils sur le même établissement

| Profil | Origine et actions jouables | Principales étapes attendues |
|---|---|---|
| Administration web | EXP-06, première connexion et MFA. Configure l’école, crée les comptes, génère, corrige et publie le planning. Réservation, report, examens, appel, liste imprimée, demande d’appareil, annonce et lecture des accusés. Profil, téléphone de contact, mot de passe et déconnexion. | Assistant d’installation et import global, fériés multipays, document natif, export national, paie, documents officiels, admissions et frais. |
| Responsable de filière web | Compte enseignant avec responsabilité donnée dans la filière. Gère maquette, groupes et enseignements de sa filière, propose un service, publie son mois, fait l’appel, publie une annonce dans sa filière, crée un lien, un sondage, un quiz et un jeu. Vérifie le refus hors périmètre. Profil, téléphone, mot de passe et déconnexion. | Documents et devoirs, annonce papier et planning web hors ligne. |
| Enseignant permanent web | Compte créé dans Personnes avec ce statut. Tableau et séances, disponibilité, réponse au service, report, appel manuel et QR, appel après coup et hors ligne, bilan et export. Lien ou visio, sondage, quiz asynchrone et direct, jeu projeté, lecture d’annonce. Profil, téléphone, mot de passe et déconnexion. | Annonce de classe par l’enseignant ordinaire, dépôt et devoir, évaluation versée, lecture du planning web hors ligne. |
| Enseignant vacataire web | Compte créé dans Personnes avec ce statut. Déclare ses créneaux, répond à une proposition de service, vérifie le créneau retenu par la génération, demande un report et suit son service. Appel, cours, sondage, quiz, jeu, lecture d’annonce et gestion du compte comme enseignant. | Relevé des heures visées et de paie, annonce de classe, documents et devoirs, planning web hors ligne. |
| Étudiant web | Premier compte issu de l’import de la promotion. Choisit son mot de passe définitif via le parcours web, lit l’EDT et les examens publiés, vérifie la présence enregistrée, ouvre un lien de cours, vote, rend un quiz, joue et retrouve son résultat. Lit et accuse réception d’une annonce, change profil, contact et mot de passe, puis se déconnecte. | Planning web hors ligne, fichiers et devoirs, offres de stage, notes et relevés. |
| Étudiant application | Second compte issu du même import. Premier accès web existant puis connexion Android. Lit le planning et retrouve une semaine préparée hors ligne. Scanne un QR de présence, suit un lien, vote, joue un quiz direct dans le client natif et vérifie le passage web pour les quiz concernés. Jeu, annonces, réglages, demande de changement d’appareil et déconnexion. | Premier accès autonome avec mot de passe provisoire et mot de passe oublié depuis le téléphone seul (MOB-11), changement de mot de passe et modification du profil depuis le mobile, cache de périodes à préparer, lecture/reprise de documents, stages et devoirs, quiz à son rythme en natif. |

Proposition de données issues des conventions PLA-03a et des jeux existants. École Alpha, Campus Nord et Sud, filière fictive, promotion et groupes cohérents, comptes distincts par fonction sur un domaine réservé et adresses jamais livrées hors de la machine. Le minimum du lot a est un campus, une salle, un créneau récurrent, une filière, un groupe, un module et un permanent, avec l’effectif minimal que le chemin impose. Les profils ultérieurs ajoutent leurs comptes et ressources à cette chaîne. Les dates du calendrier d’essai sont calculées par rapport à une semaine choisie et au fuseau fourni par l’installation. Les identifiants viennent des écrans ou des réponses lues après une action à l’écran.

La commande EXP-06 crée le premier compte. L’administration crée les autres comptes par écran, avec un fichier CSV produit au vol pour l’import étudiant et des mots de passe provisoires de test selon le circuit existant. Les invitations nécessaires sont récupérées localement. L’infrastructure peut fournir le fuseau, la clé de test de l’appel hors ligne et des services locaux. Si une fonctionnalité livrée exige encore un réglage sans écran, par exemple l’activation école de BIB-06 après sa livraison, utiliser sa procédure officielle sur la base jetable. Le catalogue de recette liste l’étape, la justification, la méthode, la dépendance et la condition de retrait de chaque préparation. Un jeu préparé pour une étape aval ne vaut jamais preuve de l’étape amont.

### 4.3 Passage de l’étude à la recette

Le tableau reprend les manques, cassures et variantes dégradées de l’étude. Une suite déjà livrée devient une assertion réelle. Une suite en attente garde une ligne avec la fonction qui doit la rendre jouable. Les propositions sans numéro reviennent au coordinateur pour rattachement et au chef quand elles ajoutent un comportement.

| Groupe d’écarts de l’étude | Profil et issue à vérifier |
|---|---|
| Premier compte, mise en route et imports | Administration. **Jouable** par EXP-06 et les écrans actuels. **Attendus** PLA-05 pour l’ouverture autonome, ADM-03/04 pour l’import global et l’assistant. |
| Calendrier, publication et exports | Administration et responsable. **Jouables** saisie manuelle, papier du mois, proposition de service, publication de filière et lecture étudiante. **Attendus** ADM-11 pour la suggestion multipays, PLA-13 pour le fuseau par école, EDT-03/04 et UIX-02 pour les refus actionnables, PDF et envoi adaptés à l’école, ETA-01 à ETA-03 pour l’export national. |
| Appel en panne ou sans matériel | Administration, responsable, enseignants et étudiants. **Jouables** M-1 (#300, feuille et reprise après coup) et MOB-08 web (#308, pointage préparé et réconcilié, heure conservée, pas de doublon). **Attendus** extension enseignant mobile MOB-02/08 et reprise du cas web si le profil visé ne dispose pas du droit ou du chemin d’appel hors ligne. |
| Planning et actions pendant une coupure | Responsable, enseignants et étudiants. **Jouable** MOB-06 pour la semaine Android déjà chargée, papier via le planning publié. **Attendus** consultation web hors ligne, préparation d’autres semaines utiles sur mobile et reprise d’une saisie de disponibilité ou d’une passation interrompue lorsque le module concerné la prend en charge. |
| Réponses sans appareil | Responsable, enseignants et étudiants. **Jouables** quiz imprimé et copie saisie (#299/#309), dépouillement du sondage papier (#310) et résultat collectif de Robot Route (#311), ainsi que le terminal projeté. **Attendue** progression individuelle sans appareil ou remontée différée pour les jeux qui la requièrent (EP-18 M-14 et QJE-18). Vérifier à part le refus des accès élève à une session collective. QJE-11 garde son propre périmètre de photo papier. |
| Sondages et annonce de classe | **Jouable** contrôle de l’état masqué des sondages sur base neuve, puis activation par le réglage prévu et dépouillement. **Attendus** avec COU-12, émission par l’enseignant ordinaire, accès aux annonces reçues et proposition de sortie papier. Rattacher à COM-01 la rediffusion à arbitrer, au besoin ouvrir une suite pour l’accès direct à la pièce jointe mobile. |
| Bibliothèque, fichiers de cours et devoirs | Liens de cours **jouables**. Documents natifs et devoirs **attendus**. BIB-06 attend la recette MinIO, puis BIB-07/09/10 pour intégration cours et écrans, BIB-08 et MOB-09 selon le chemin de lecture et de reprise, COU-02/06 pour devoirs et espace. Vérifier le dépôt, la lecture avec le bon rôle, le poids annoncé, la reprise et la relecture après coupure sur le vrai stockage de test. |
| Stages | Étudiants. **Attendus** offres STA-01 (#230 à corriger), avis et idées STA-03. Jouer séparément l’offre et l’avis. |
| Notes, relevés et paie | Administration, permanents, vacataire et étudiants. Visa de séances et lecture de service **jouables**. **Attendus** QJE-10/VSC-08 pour verser l’évaluation, DOC-01 pour le relevé, RHP-01 (plan fusionné) et RHP-03 pour le relevé mensuel et l’accès qui sera validé pour le vacataire. |
| Autres entités du supérieur | **Attendus** candidature, dossier et décision INS-01, document vérifiable DOC-01 et échéancier, encaissement et reçu FIN-01 après VEN-02. À ce SHA, INS-01, DOC-01 et FIN-01 sont des plans, comme RHP-01. Relier chaque résultat à la personne qui le reçoit dès que ses droits seront livrés. |
| Premier accès, compte et appareil | **Jouables** récupération et premier accès web, puis connexion Android avec mot de passe définitif, demande d’appareil et décision administrative. **Attendus** premier accès et mot de passe oublié depuis le téléphone seul (MOB-11). Le changement de mot de passe et la modification du profil depuis le mobile restent attendus, avec rattachement à confirmer. |
| Accès aux jeux et quiz sur mobile | **Jouables** les entrées actuelles, le direct natif et le passage web documenté selon le quiz. **Attendus** portes séparées et historiques correspondants (QJE-17), compléments natifs QJE-03 et QJE-17e/f. |
| Langues, clavier et confort des écrans | Jouer le compte, les refus, le retour du focus sur Tableau, menus et panneaux, le service permanent, le retrait d’une disponibilité, les états de demande d’appareil et la déconnexion. Les corrections de traduction et d’accessibilité constatées restent **attendues** avec UIX-03/07/08. L’installation mobile différente relève de MOB-03 et de la configuration d’école. |

Chaque étape reçoit un identifiant, un profil, son résultat attendu, ses prérequis et, s’il y a lieu, une référence au manque de l’étude et à sa fonction. Une régression ou une panne d’infrastructure entraîne un code de sortie non nul et fait échouer la CI. La synthèse liste chaque étape attendue et celles qu’elle bloque, avec la fonction qui les rendra jouables. Les étapes indépendantes sont jouées et le code de sortie reste nul si le rapport ne contient que des réussites et des attentes. Quand la fonction est livrée, l’étape devient une assertion réelle soumise au verdict de régression. Le contrôle de l’état masqué a sa propre assertion. L’usage après activation fait l’objet d’une autre étape. La recette complète est réussie selon le critère du § 1.

### 4.4 Exécution et rapport

```mermaid
flowchart TD
    A[MySQL dédié migré et sans comptes] --> B[EXP-06 puis écrans de mise en place]
    B --> C[Timefold puis premier mois publié]
    C --> D[Profils web dans des sessions distinctes]
    C --> E[Étudiant dans le client Android]
    D --> F[Résultats et captures par étape]
    E --> F
    F --> G[Synthèse et rapport HTML hors ligne et Markdown]
```

Un orchestrateur joue la préparation et les actions partagées dans un ordre déterministe. Le navigateur ouvre un contexte par profil et le client Android démarre avec ses données d’application effacées. Les échanges entre rôles utilisent les identifiants créés durant la même exécution. Un nouvel essai repart de zéro, avec un nouveau dossier et une nouvelle base, et laisse visible le verdict de l’essai précédent. Un échec de démarrage génère aussi une synthèse avec la phase en cause.

- Dans `index.html` et `index.md`, présenter le SHA, le périmètre, la durée totale, les totaux par profil, les étapes en échec, leurs causes et les dépendances attendues. L’HTML ouvre une page par profil et le Markdown donne un document par profil avec les mêmes liens relatifs.
- Une ligne par étape, avec l’action, le résultat attendu, le résultat observé, le statut (**réussie**, **en échec**, **attendue** ou **bloquée**), le motif (fonction attendue, dépendance, infrastructure ou régression), la durée, les événements console/réseau et le chemin vers la capture. Capturer l’écran après l’assertion ou à l’échec. Pour une étape sans écran ou bloquée en amont, joindre la dernière capture pertinente si elle existe et indiquer son origine, sinon signaler explicitement l’absence de capture. Une capture manquante sur une étape effectivement jouée est une erreur de collecte à signaler.
- Collecter `console.error`, exceptions de page, requêtes avortées et réponses HTTP en erreur avec méthode, route nettoyée, code et durée. Le client Android fournit l’équivalent via le journal du client de test. Une coupure simulée ou un refus métier attendu est associé à une assertion précise. Toute erreur inattendue fait échouer l’étape. Les détails des échecs restent lisibles si le navigateur ou l’émulateur se ferme.
- Produire l’HTML statique avec échappement des valeurs, images locales et aucun appel réseau à l’ouverture. Masquer le lien d’activation, les zones de saisie, la clé MFA et les codes de secours sur les captures. Nettoyer les journaux au moment de la collecte. Les paramètres sensibles, les corps HTTP et les en-têtes d’authentification restent hors des fichiers.

### 4.5 Fréquence et coût proposé

Localement, une commande lance le lot choisi ou la recette complète et affiche le chemin du rapport. En CI, un flux dédié à `main` tourne chaque nuit et à la demande. Une régression ou une panne d’infrastructure met la commande et la CI en échec. Les étapes attendues et celles qu’elles bloquent figurent dans la synthèse et permettent à la CI de rester verte en l’absence d’échec. Le lot complet commence avec Playwright/Chromium, MySQL 8.4 (image `8.4.13` de la CI) et le vrai solveur. Le stockage MinIO et le client Android s’ajoutent lors de leurs lots. Les parcours de démonstration restent dans les contrôles de PR. Limiter la CI à une exécution nocturne active à la fois et réserver un délai de fin pour publier l’artefact, y compris en cas d’échec.

| Palier à mesurer | Durée indicative par exécution | Captures et stockage indicatifs |
|---|---|---|
| Lot a, un profil | 8 à 15 min de CI avec installation, MySQL, migrations et compilation/démarrage du solveur. Budget proposé de 20 min. | 15 à 25 captures, environ 2 à 5 Mio d’images. Budget d’artefact de 10 Mio. |
| Six profils, stockage et Android inclus | 20 à 35 min sur la CI, dont démarrage de l’émulateur et des services. Budget proposé de 45 min. | 60 à 100 captures, environ 9 à 20 Mio d’images à 150–200 Kio chacune, budget d’artefact de 30 Mio avec les deux rapports. Sur sept nuits, environ 210 Mio si le budget est atteint chaque fois. |

Ces chiffres sont des estimations à confirmer à froid et à chaud. Consigner séparément préparation, migrations, solveur, lots web, lot mobile, écriture et poids des captures et de l’artefact. Le budget complet représente 600 à 1 050 minutes de runner pour 30 nuits à la durée indicative. Reporter une dérive dans la synthèse et compresser les captures en gardant le texte lisible. Un délai dépassé échoue et rend le rapport disponible pour les étapes déjà jouées.

## 5. Fichiers créés ou modifiés lors de la réalisation

| Fichier ou dossier proposé | Rôle | Taille visée |
|---|---|---|
| `frontend/tests/recette/` | Lancement, scénarios, catalogue par profil, données fictives, collecte et génération du rapport | Moins de 300 lignes par fichier, responsabilité propre à chacun |
| `frontend/tests/recette/mobile/` | Scénario étudiant Android, collecte et conversion des résultats | Moins de 300 lignes par fichier |
| `.github/workflows/recette.yml` | Déclenchement nocturne et manuel avec artefact | Moins de 200 lignes |

Le script local est dans le périmètre `frontend/tests/recette/`. Le code produit, les parcours actuels et leurs données gardent leurs points d’entrée. Cette livraison de conception se limite à ce plan, à la ligne QUA-13 du module et à la fiche de session.

## 6. Données et migration

La recette écrit par les parcours normaux des modules, via l’interface, les imports prévus et EXP-06. Elle rejoue les migrations de la révision testée sur sa propre base, sans migration QUA ni reprise de données existantes. MySQL et les services ont des identifiants éphémères et des volumes séparés. Le lanceur refuse une base existante qu’il n’a pas créée pour son exécution et s’arrête avant toute préparation si la destination est hors de l’environnement de test. Il ferme ses services et supprime ses données de travail après finalisation, en conservant le rapport selon le mode choisi.

## 7. Sécurité, isolation et exigences produit

Contrôler les droits à partir d’une session distincte par rôle, notamment les limites de filière, de groupe, de publication et l’accès aux documents. Cela exerce les canaux des routes et données de l’école dans [l’isolation PLA](../../plan/modules/PLA-plateforme.md). Les contrôles multi-écoles de PLA restent la preuve dédiée de l’isolation complète. Utiliser exclusivement des données fictives, sans mineurs réels, des services de test sur un réseau dédié et des captures expurgées. Bloquer les livraisons SMTP, push et les destinations externes à l’exécution. Marquer les services locaux simulés éventuels comme tels et ne leur attribuer que la preuve du chemin local qu’ils exercent.

EP-9 guide le verdict de non-régression, EP-12 et EP-15 les refus, EP-13 les sorties de réseau, EP-16 les contrôles de langue et EP-18/19 les variantes d’équipement et leurs mesures. EP-1 bénéficie de la chaîne depuis la base neuve. Le temps et les données fictives du lot ne constituent pas la mesure de prise en main extérieure prévue pour EP-1. L’option d’exploration IA nécessite un visa distinct. En CI, aucun fournisseur ni clé d’API pour cette exploration avant décision du chef.

## 7 bis. Ce que disent les études

| Ligne du [registre](../../etude-marche/14-reprendre-et-depasser.md) | Application |
|---|---|
| M18 | École du supérieur d’abord. Les jeux de données des lots suivants exercent CM, TD, TP, vacataires et plusieurs campus. |
| M17 | Les choix de fuseau, calendrier et pays viennent de la configuration ou de l’installation. Aucun modèle économique, indicatif ou connecteur national imposé aux scénarios. |
| R9 / N2 | Coupure pendant l’appel manuel, heure réelle et réconciliation après retour réseau. Le QR a son cas en ligne. |
| R10 / N3 | Poids annoncé et reprise des téléchargements dans les étapes BIB/COU/mobile dès leur livraison. |
| M9 et M14 | Observer traductions, contraste, accès clavier et retours de focus sur les écrans des profils. |
| R2 et M15 / N4 | Captures de l’application et résultats observés sur des données fictives. Les promesses de la vitrine gardent leur test VIT-18. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Parcours et preuve |
|---|---|
| A · au moins un étudiant sans appareil | Enseignant qui pointe et saisit une copie, classe qui vote sur papier, jeu collectif et remise de l’EDT imprimé. Vérifier le résultat individuel ou collectif selon la tâche. |
| B · 400 kbit/s et 400 ms, puis coupure | Mesurer le transfert et le délai du premier chargement, préparer la semaine et l’appel, couper puis observer la relecture ou la saisie et la reprise. Avant prise en charge, chemin papier, lecture déjà chargée ou saisie après retour. Pour un document, preuve du poids annoncé et de la reprise post-coupure quand le chemin est livré. |
| C1 · ordinateur et projecteur | Ouvrir la projection d’appel ou de jeu et le quiz direct. Vérifier l’information visible au groupe puis le résultat dans le compte de l’enseignant. |
| C2 · salle sans équipement | Imprimer à l’avance EDT, feuille d’appel et quiz, puis saisir les preuves après la séance. Dépouiller le sondage papier et vérifier les totaux. Pour les parcours exigeant encore un appareil, laisser l’étape attendue visible. |

## 8. Tests et preuve sur une version fautive

Vérifier la structure du rapport avec une réussite, un refus métier attendu, une erreur de console et de réseau, une étape attendue et une dépendance bloquée. Vérifier le code zéro lorsque seules des attentes subsistent et le code non nul sur panne d’infrastructure, y compris après interruption contrôlée. Vérifier l’échappement HTML, les liens relatifs et les captures expurgées. Rejouer deux fois le lot a avec des bases distinctes et comparer les verdicts à entrées équivalentes. Exécuter `verifier-neutre`.

Pour le lot a, la preuve proposée est une copie locale de la révision où la publication/lecture du mois perd la séance générée alors que la génération crée toujours la séance. Lancer le même scénario sur une nouvelle base, montrer que l’assertion de la vue publiée échoue, que la commande rend un code non nul et que le rapport montre l’attendu, l’observé et la capture. Rétablir la révision saine et rejouer sur une base neuve. Conserver les deux verdicts avec les références de révision et la modification fautive hors dépôt. Chaque lot suivant répète cette démonstration sur une action de son profil.

## 9. Étapes de livraison

| Lot proposé | Preuve de livraison |
|---|---|
| a · administration | Une PR pour la chaîne minimale sur base neuve, d’EXP-06 au premier mois publié, rapport local et version fautive détectée. |
| b · filière, permanent et vacataire | Droits et actions propres à chaque profil, service, disponibilités et contraintes du supérieur. Appel et chemins papier, cours, annonces, quiz et jeux jouables. Chaque profil se termine avec ses preuves. |
| c · étudiant web et entités métier | Lecture publiée avec le compte étudiant, actions et résultats de classe, fonctionnalités de documents, paie, admissions, finance et stages au fil de leurs livraisons. Premières exécutions nocturnes web après visa de la CI. Les étapes attendues et leurs dépendances figurent dans la synthèse. |
| d · étudiant Android et recette complète | Chemins natifs, cache et coupures, rapport commun des six profils. Tenir les budgets mesurés et lever les étapes attendues avant le verdict de recette complète. |

Le lot a prouve la chaîne sur les briques déjà fusionnées. Les lots d’usage suivent la construction des manques bloquants de leur périmètre. Dès les premières exécutions nocturnes, seuls les échecs de régression ou d’infrastructure rendent la CI rouge. Chaque étape attendue devient une assertion réelle dès la livraison de sa fonction. Le coordinateur tient le suivi et prépare une PR par lot après le visa du chef sur le plan.

## 10. Risques et retour arrière

Dates de génération, variantes de langue, disponibilité du solveur et démarrage d’Android peuvent varier. Caler le jeu d’essai sur l’horloge de l’école, attendre des états observables, relever l’étape précise et mesurer à froid. Si le flux nocturne perturbe la CI, le chef peut suspendre sa planification et conserver le déclenchement manuel pendant le diagnostic. Les bases utilisées par la recette sont jetables.

## 11. Hors périmètre

Construction des fonctions manquantes, reproduction de l’étude de marché, profil parent (étape 6), test sur une école réelle et exploration IA avant arbitrage.
