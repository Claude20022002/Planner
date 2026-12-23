# Étude 17. Les pages produit des solveurs

| | |
|---|---|
| Demande | Consigne du chef du 5 décembre 2026. Analyser les pages des concurrents et proposer des améliorations pour la rubrique Solveur. |
| Rédaction | Agent de Cursor pour la première lecture des études internes, Codex pour la lecture des sources publiques du 5 décembre 2026. |
| Destination | Préparation du plan de VIT-28, dont le chantier attend l'ouverture. |
| Méthode | Lecture des pages publiques et des documentations des éditeurs. Le benchmark MiniZinc est cité chez son organisateur. Les fonctions et chiffres annoncés par les éditeurs sont rapportés comme tels. Les mentions « non lu » indiquent la recherche faite et ce qui reste à vérifier. |
| Références Planner | [MOT-15, § 6](../conception/moteur-planification/mot-15-solveur-vendu.md) et MOT-16 sur `origin/etude/mot-16-benchmark-public`. |

## 1. En-tête

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | L'accueil propose de décrire un problème de planification pour obtenir une API personnalisée. Il présente ensuite des API déjà spécialisées. | [Accueil](https://timefold.ai/) | 5 déc. 2026 |
| Hexaly | L'accueil présente un solveur d'optimisation généraliste qui combine modélisation combinatoire et optimisation non linéaire. Il invite à essayer le produit. | [Accueil](https://www.hexaly.com/) | 5 déc. 2026 |
| OR-Tools | Google présente une suite libre d'optimisation combinatoire et oriente le lecteur vers l'installation, les guides et les exemples. | [Accueil développeurs](https://developers.google.com/optimization) | 5 déc. 2026 |
| nOS | L'accueil présente la construction de l'emploi du temps des écoles de la maternelle à la fin du secondaire, avec ou sans demandes de cours. Il donne accès à une démonstration et aux tarifs. | [Accueil](https://www.usenos.org/) | 5 déc. 2026 |
| Prime Timetable | L'accueil annonce un logiciel d'emploi du temps scolaire, puis place des témoignages sous le titre et propose une vidéo. | [Accueil](https://primetimetable.com/) | 5 déc. 2026 |
| aSc Timetables | L'en-tête met en avant l'ancienneté de l'éditeur, l'IA et le travail dans la langue de l'utilisateur. Les années d'expérience et le nombre d'écoles sont des chiffres de l'éditeur. | [Accueil](https://www.asctimetables.com/) | 5 déc. 2026 |
| QB365 | Le site vise les écoles indiennes et promet un emploi du temps préparé dans la journée. Il propose une démonstration et des exemples. | [Accueil](https://www.timetablesoftware.in/) | 5 déc. 2026 |
| FET | L'accueil indexé et le manuel du coauteur présentent un générateur libre pour les écoles, lycées et universités. L'accès direct a affiché une page de vérification. | [Accueil indexé](https://lalescu.ro/liviu/fet/) · [Manuel](https://timetabling.de/manual/FET-manual.en.html) | 5 déc. 2026 |
| Untis | La page Timetabling ouvre sur l'emploi du temps adapté à l'école et propose un essai gratuit. | [Untis Timetabling](https://www.untis.com/en/timetabling-substitutions/timetabling) | 5 déc. 2026 |

## 2. Ce qu'il sait faire

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | L'éditeur présente un modèle scolaire qui affecte les cours aux salles et créneaux en tenant compte des conflits de ressources et des préférences. Ses API spécialisées couvrent aussi les tournées et les horaires du personnel. | [Modèle scolaire](https://timefold.ai/use-case/school-timetabling) · [Accueil](https://timefold.ai/) | 5 déc. 2026 |
| Hexaly | Optimizer résout des modèles à variables discrètes ou continues. Le catalogue sépare moteur, langage de modélisation, Studio et calcul distant. Les exemples comparatifs couvrent l'atelier, les tournées et les projets à ressources limitées. | [Produits](https://www.hexaly.com/) · [Benchmarks](https://www.hexaly.com/benchmarks) | 5 déc. 2026 |
| OR-Tools | La suite couvre notamment les tournées, les flots et la programmation linéaire ou par contraintes. CP-SAT est le solveur principal pour les modèles par contraintes. | [Présentation](https://developers.google.com/optimization) · [Optimisation par contraintes](https://developers.google.com/optimization/cp) | 5 déc. 2026 |
| nOS | Le produit collecte les choix de cours, construit des variantes, explique les demandes non satisfaites et transfère le résultat vers le système scolaire. Le studio permet des corrections manuelles avec aperçu des conflits. | [Parcours produit](https://www.usenos.org/product) · [FAQ](https://www.usenos.org/faq) | 5 déc. 2026 |
| Prime Timetable | L'outil combine des contraintes de salle, de classe et d'enseignant, des salles de repli, des cartes déplaçables et une publication par lien. | [Fonctions](https://primetimetable.com/features-list) | 5 déc. 2026 |
| aSc Timetables | L'éditeur présente la génération, les remplacements, les réservations de salle, la publication web et la version Windows hors ligne. L'aide couvre les groupes et les choix individuels de cours. | [Accueil](https://www.asctimetables.com/) · [Éditions](https://www.asctimetables.com/a/prices) · [Aide](https://help.edupage.org/?lang_id=14&p=u1%2Fu3) | 5 déc. 2026 |
| QB365 | Le générateur traite les disponibilités, les laboratoires, les créneaux doubles et les classes combinées. Le module de remplacement prend en compte la disponibilité, la matière et la charge de l'enseignant. | [Fonctions](https://www.timetablesoftware.in/features/) | 5 déc. 2026 |
| FET | Le générateur traite des années, groupes et sous-groupes, des cours à plusieurs enseignants et les temps de trajet entre bâtiments. Il accepte les affectations automatiques, semi-automatiques ou manuelles. | [Fonctions](https://lalescu.ro/liviu/fet/features.html) | 5 déc. 2026 |
| Untis | Untis génère des emplois du temps et permet de les corriger. L'offre inclut ou ajoute, selon la formule, les semaines alternées, les remplacements, la planification par département et l'affectation des élèves aux cours. | [Planification et remplacements](https://www.untis.com/en/timetabling-substitutions) · [Offres et extensions](https://www.untis.com/en/untis-packages) | 5 déc. 2026 |

## 3. Benchmark

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | L'ancienne adresse redirige vers l'accueil. Le guide du moteur décrit son outil de mesure, les répétitions et l'échauffement de la JVM. Comparaison publique de solveurs sur des emplois du temps scolaires non lue. Recherche dans l'accueil et le guide. | [Ancienne adresse](https://timefold.ai/benchmarks) · [Guide de mesure](https://docs.timefold.ai/timefold-solver/latest/running-timefold-solver/benchmarking-and-tweaking) | 5 déc. 2026 |
| Hexaly | Sur les projets à ressources limitées, Hexaly indique les versions, une minute de calcul, les réglages par défaut et le matériel. Cette page donne des seuils d'écart à la meilleure solution connue. Médiane et temps du premier résultat faisable non lus dans ce compte rendu. Sur le grand job-shop, Hexaly confronte ses 10 minutes à des résultats de 6 heures sur une autre machine. | [Catalogue](https://www.hexaly.com/benchmarks) · [Projets](https://www.hexaly.com/benchmarks/hexaly-vs-or-tools-on-the-resource-constrained-project-scheduling-problem-rcpsp) · [Job-shop](https://www.hexaly.com/benchmarks/hexaly-vs-cp-optimizer-vs-or-tools-on-the-job-shop-scheduling-problem-jssp) | 5 déc. 2026 |
| OR-Tools | CP-SAT figure au palmarès de la compétition MiniZinc. Hexaly le compare sur les projets à ressources limitées. Benchmark scolaire publié par Google non lu. Recherche dans le site OR-Tools et le guide CP-SAT. | [MiniZinc Challenge](https://www.minizinc.org/challenge/) · [Comparaison Hexaly](https://www.hexaly.com/benchmarks/hexaly-vs-or-tools-on-the-resource-constrained-project-scheduling-problem-rcpsp) · [Guide CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | 5 déc. 2026 |
| nOS | Sur l'école fictive nOS Academy, l'éditeur affiche 3 478 demandes de cours satisfaites sur 3 745, soit 92,87 %, et annonce que le plafond calculé pour cet exemple est atteint. Il compare son résultat à ce plafond. | [Exemple et méthode](https://www.usenos.org/how-it-builds) | 5 déc. 2026 |
| Prime Timetable | Le guide donne des exemples d'emplois du temps. Benchmark comparatif non lu. Recherche dans l'accueil, les fonctions et le guide. | [Accueil](https://primetimetable.com/) · [Guide et exemples](https://primetimetable.com/help/) | 5 déc. 2026 |
| aSc Timetables | Benchmark sur un jeu public non lu. Recherche dans l'accueil et l'aide de génération. | [Accueil](https://www.asctimetables.com/) · [Aide](https://help.edupage.org/?lang_id=14&p=u1%2Fu3) | 5 déc. 2026 |
| QB365 | Protocole derrière les promesses de gain de temps non lu. Recherche dans l'accueil, les fonctions et la FAQ. | [Accueil](https://www.timetablesoftware.in/) · [Fonctions](https://www.timetablesoftware.in/features/) · [FAQ](https://www.timetablesoftware.in/faq/) | 5 déc. 2026 |
| FET | Le projet fournit des fichiers d'exemple dans son paquet. Un tutoriel hébergé par le projet décrit un essai sur un ordinateur et signale l'effet de la graine. Benchmark comparatif non lu. Recherche dans le manuel et l'index d'aide. | [Index d'aide](https://lalescu.ro/liviu/fet/doc/) · [Tutoriel, section F](https://lalescu.ro/liviu/fet/doc/en/Learn-FET-with-a-sample-file.pdf#page=11) | 5 déc. 2026 |
| Untis | Le guide décrit les facteurs qui modifient le temps de calcul, dont le matériel et la stratégie. Benchmark comparatif non lu. Recherche dans la page produit et le guide d'optimisation. | [Produit](https://www.untis.com/en/timetabling-substitutions/timetabling) · [Stratégies](https://webhelp.untis.at/HTML/WebHelp/uk/untis/optimierungsstrategienke.htm) | 5 déc. 2026 |

## 4. Comment ça marche

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Un client envoie le jeu de données en JSON. L'API valide l'entrée et lance un calcul en file d'attente. Le client récupère la solution à partir de l'identifiant du jeu. | [Guide de l'API des modèles](https://docs.timefold.ai/timefold-platform/latest/api/model-api-usage) | 5 déc. 2026 |
| Hexaly | Le client construit le modèle sur sa machine. En mode Cloud, il envoie le modèle fermé à un serveur de calcul dédié, puis récupère la solution via la bibliothèque cliente. | [Documentation Cloud](https://www.hexaly.com/docs/last/features/cloud.html) | 5 déc. 2026 |
| OR-Tools | Le guide CP-SAT construit un modèle avec des variables entières et des contraintes, appelle le solveur et lit le statut avant les valeurs. | [Guide CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | 5 déc. 2026 |
| nOS | Le moteur place d'abord les cours à section unique et les élèves ayant le plus de demandes. Il reconstruit des parties du planning, tente des chaînes d'échanges, puis confie le reste à un solveur mathématique. Il vérifie le résultat contre les règles. | [Construction de l'emploi du temps](https://www.usenos.org/how-it-builds) | 5 déc. 2026 |
| Prime Timetable | L'utilisateur lance l'amélioration de l'emploi du temps, modifie les priorités, contrôle la progression ou repart d'une grille qui conserve les cartes épinglées. | [Fonctions de génération](https://primetimetable.com/features-list) | 5 déc. 2026 |
| aSc Timetables | Après la saisie, un test propose de générer séparément le planning de chaque classe, enseignant, matière ou salle pour repérer des blocages. L'utilisateur lance ensuite la génération complète. | [Test](https://help.edupage.org/?id=t128&lang_id=14) · [Génération](https://help.edupage.org/?lang_id=1&p=u1%2Fu3%2Fu58%2Ft484) | 5 déc. 2026 |
| QB365 | L'école saisit les ressources, fixe les règles, puis génère et vérifie les conflits avant l'export. | [Parcours de génération](https://www.timetablesoftware.in/pricing/) | 5 déc. 2026 |
| FET | Le moteur place d'abord les activités difficiles. Il tente ensuite des déplacements d'activités déjà placées, avec retour en arrière si nécessaire. | [Description par l'auteur](https://lalescu.ro/liviu/fet/doc/en/generation-algorithm-details.html) | 5 déc. 2026 |
| Untis | Le planificateur pondère les contraintes, lance une stratégie de recherche, puis examine les incohérences d'entrée ou les violations du résultat dans l'outil de diagnostic. | [Stratégies](https://webhelp.untis.at/HTML/WebHelp/uk/untis/optimierungsstrategienke.htm) · [Diagnostic](https://webhelp.untis.at/HTML/WebHelp/uk/untis/diagnoseke.htm) | 5 déc. 2026 |

## 5. Documentation de l'API

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Le guide public explique l'authentification, les statuts et les limites d'envoi. La spécification OpenAPI et les schémas d'un modèle sont accessibles dans la plateforme après connexion. | [Guide de l'API des modèles](https://docs.timefold.ai/timefold-platform/latest/api/model-api-usage) | 5 déc. 2026 |
| Hexaly | Le centre de documentation donne les références de Modeler et des bibliothèques Python, C++, C# et Java. Ces bibliothèques servent aussi à lancer le calcul distant. | [Références](https://www.hexaly.com/docs/last/index.html) · [Calcul distant](https://www.hexaly.com/docs/last/features/cloud.html) | 5 déc. 2026 |
| OR-Tools | La référence documente les interfaces des bibliothèques C++, Python, Java et .NET. Le guide donne les statuts de résolution de CP-SAT et leurs conditions. | [Référence](https://developers.google.com/optimization/reference) · [CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | 5 déc. 2026 |
| nOS | La page documente la lecture de 18 systèmes scolaires. Elle précise pour chacun le mode de réintégration, par API quand le système l'accepte ou par fichier à importer. Référence d'une API publique de résolution non lue dans les intégrations et la FAQ. | [Intégrations](https://www.usenos.org/integrations) · [FAQ](https://www.usenos.org/faq) | 5 déc. 2026 |
| Prime Timetable | La liste des fonctions indique que l'API REST expose les horaires publiés et donne un exemple en JSON. Référence de génération à distance non lue dans la liste ou le guide. | [Fonctions, note sur l'API](https://primetimetable.com/features-list) · [Guide](https://primetimetable.com/help/) | 5 déc. 2026 |
| aSc Timetables | L'aide développeur décrit l'import au format aSc XML avec un fichier d'exemple livré avec le logiciel, et donne accès à l'export XML. Référence de résolution à distance non lue dans l'aide des intégrations. | [Import XML](https://help.edupage.org/?lang_id=1&p=u1%2Fu3%2Fu64%2Ft690) | 5 déc. 2026 |
| QB365 | Les pages annoncent des emplois du temps exportables et imprimables. Référence d'API et schéma de résolution non lus dans les fonctions, les tarifs et la FAQ. | [Fonctions](https://www.timetablesoftware.in/features/) · [Tarifs](https://www.timetablesoftware.in/pricing/) · [FAQ](https://www.timetablesoftware.in/faq/) | 5 déc. 2026 |
| FET | Le manuel documente la commande locale `fet-cl`. Le projet décrit les entrées XML et les sorties XML, HTML et CSV. Référence HTTP hébergée non lue dans le manuel et les fonctions. | [Manuel](https://timetabling.de/manual/FET-manual.en.html) · [Fonctions](https://lalescu.ro/liviu/fet/features.html) | 5 déc. 2026 |
| Untis | La référence OpenAPI de WebUntis décrit la lecture des emplois du temps, avec filtres par dates et par ressources. Point d'entrée de résolution non lu dans cette référence. | [API Timetable Data](https://developer.untis.com/api-reference/webuntis-apis/timetable-data/) | 5 déc. 2026 |

## 6. Prix

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Pour la plateforme, la page affiche 0 € avec un fil et 4 Go, 329 € par mois pour Pro, puis un devis annuel Enterprise à partir de 6 000 €. Elle présente le moteur sous un onglet distinct. | [Tarifs](https://timefold.ai/pricing) | 5 déc. 2026 |
| Hexaly | Offre professionnelle sur devis. Licence académique gratuite pour l'enseignement et la recherche fondamentale. L'éditeur annonce un mois d'essai. | [Tarifs](https://www.hexaly.com/pricing) · [Conditions de l'essai](https://www.hexaly.com/benchmarks/hexaly-vs-cp-optimizer-vs-or-tools-on-the-job-shop-scheduling-problem-jssp) | 5 déc. 2026 |
| OR-Tools | La bibliothèque est libre et téléchargeable sous licence Apache 2.0. | [Installation](https://developers.google.com/optimization/install) · [Licence](https://github.com/google/or-tools/blob/stable/LICENSE) | 5 déc. 2026 |
| nOS | De 7,00 à 9,60 dollars américains par élève inscrit et par an selon l'effectif. Les districts passent par un devis. La grille propose une démonstration gratuite. | [Tarifs](https://www.usenos.org/pricing) | 5 déc. 2026 |
| Prime Timetable | La grille officielle indexée affiche 299 $ par an pour Basic, jusqu'à 40 enseignants, et 499 $ par an pour Premium, jusqu'à 100. Elle prévoit un essai de 30 jours. Total interactif non lu dans l'accès direct. | [Grille officielle indexée](https://www.primetimetable.com/?notPub=1) · [Guide](https://primetimetable.com/help/) | 5 déc. 2026 |
| aSc Timetables | La grille officielle indexée affiche 399 $ pour le primaire, 499 $ pour Standard, 995 $ pour Premium et 3 995 $ pour PRO, en paiement unique. Elle affiche 79 $ par an pour la maintenance après les deux premières années. L'essai limite l'export et ajoute un filigrane aux impressions. | [Tarifs et essai](https://www.asctimetables.com/a/prices) · [Grille indexée sur l'accueil](https://asctimetables.com/) | 5 déc. 2026 |
| QB365 | Le corps de la page affiche 5 000 ₹ hors taxe, soit 5 900 ₹ TTC par école et par an, et un prix barré de 12 000 ₹. Le titre de la même page indique 6 500 ₹ par an. | [Tarifs](https://www.timetablesoftware.in/pricing/) | 5 déc. 2026 |
| FET | Le projet propose gratuitement le logiciel sous licence GNU AGPL v3. | [Fonctions et licence](https://lalescu.ro/liviu/fet/features.html) · [Téléchargement](https://lalescu.ro/liviu/fet/download.html) | 5 déc. 2026 |
| Untis | La page présente les offres Basic et Standard et renvoie à un devis. La page de découverte annonce un essai de trois mois. | [Offres](https://www.untis.com/en/untis-packages) · [Essai](https://www.untis.at/en/discover-untis/how-to-get-more-information-on-untis/overview) | 5 déc. 2026 |

## 7. Ce qu'il ne fait pas

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | La FAQ du modèle scolaire dit qu'en cas d'impossibilité de tout placer sans conflit, il renvoie le meilleur emploi du temps trouvé avec les conflits expliqués. Le moteur 2.x réserve par ailleurs l'analyse du score et les recommandations à l'édition Enterprise. | [FAQ du modèle scolaire](https://timefold.ai/use-case/school-timetabling) · [Édition Enterprise](https://docs.timefold.ai/timefold-solver/latest/commercial-editions/commercial-editions) | 5 déc. 2026 |
| Hexaly | Le calcul distant accepte les modèles de l'Optimizer avec une exception documentée pour les fonctions externes au modèle. | [Limites du Cloud](https://www.hexaly.com/docs/last/features/cloud.html) | 5 déc. 2026 |
| OR-Tools | CP-SAT exige des termes entiers dans les contraintes. Un arrêt sur limite peut rendre un statut indéterminé quand le solveur n'a trouvé ni solution ni preuve d'infaisabilité. | [Guide CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | 5 déc. 2026 |
| nOS | L'éditeur indique que des demandes de cours peuvent rester insatisfaites. Le système scolaire conserve la référence des inscriptions, des notes et de l'assiduité. | [Construction](https://www.usenos.org/how-it-builds) · [Comparaison](https://www.usenos.org/compare) | 5 déc. 2026 |
| Prime Timetable | Le guide indique que les activités doivent être attribuées avant l'optimisation. Il cite le cas de certains établissements supérieurs américains qui peuvent nécessiter un autre outil. | [FAQ du guide](https://primetimetable.com/help/) | 5 déc. 2026 |
| aSc Timetables | La réussite du test de génération par ressource ne garantit pas la faisabilité de l'ensemble. L'aide propose d'autres tests dans ce cas. | [Limites du test préalable](https://help.edupage.org/?id=t128&lang_id=14) | 5 déc. 2026 |
| QB365 | Le moteur vérifie le résultat selon les règles de l'école. Traitement d'un jeu de règles insoluble non lu. Recherche dans les fonctions et la FAQ sur les conflits. | [Fonctions](https://www.timetablesoftware.in/features/) · [FAQ](https://www.timetablesoftware.in/faq/) | 5 déc. 2026 |
| FET | La liste des fonctions donne des plafonds de taille. Le manuel décrit les cas où le générateur bloque quand plusieurs contraintes obligatoires se cumulent. | [Limites](https://lalescu.ro/liviu/fet/features.html) · [Manuel](https://timetabling.de/manual/FET-manual.en.html) | 5 déc. 2026 |
| Untis | Selon la pondération, l'optimiseur peut placer une séance sans salle adaptée. Le diagnostic signale alors la séance. Un réglage strict laisse la séance non placée. | [Affectation des salles](https://webhelp.untis.at/HTML/WebHelp/uk/untis/ahraumzuteilung.htm) | 5 déc. 2026 |

## 8. Sécurité

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | La documentation de la plateforme annonce ISO 27001:2022 et une attestation SOC 2 Type II. Elle renvoie au centre de confiance pour leurs justificatifs et la liste des sous-traitants. | [Documentation d'intégration](https://docs.timefold.ai/timefold-platform/latest/api/api-integration) · [Centre de confiance](https://trust.timefold.ai/resources) | 5 déc. 2026 |
| Hexaly | L'éditeur fournit le certificat ISO 27001 de son système de gestion de la sécurité et en décrit le périmètre. La page précise les données qui restent en mémoire dans le Cloud et les journaux qui sont conservés. | [Sécurité et conformité](https://www.hexaly.com/security-compliance) | 5 déc. 2026 |
| OR-Tools | Politique propre au dépôt non lue. Recherche dans le site Google for Developers et l'onglet Security du dépôt du moteur. | [Documentation](https://developers.google.com/optimization) · [Onglet Security](https://github.com/google/or-tools/security) | 5 déc. 2026 |
| nOS | L'éditeur déclare chiffrer les données en transit et au repos et les héberger aux États-Unis. Tous les membres invités du compte ont les mêmes droits. L'authentification multifacteur dépend de Google si l'école utilise sa connexion. | [Sécurité et confidentialité](https://www.usenos.org/security) | 5 déc. 2026 |
| Prime Timetable | L'éditeur indique un hébergement aux États-Unis, une certification ISO 27001 pour l'hébergeur et des sauvegardes quotidiennes. Sa politique décrit l'usage des informations collectées. | [Fonctions](https://primetimetable.com/features-list) · [Confidentialité](https://primetimetable.com/privacy/) | 5 déc. 2026 |
| aSc Timetables | La politique EduPage annonce des centres de données certifiés ISO 27001, du chiffrement en transit, des sauvegardes et des droits différenciés. | [Confidentialité](https://www.asctimetables.com/privacy/) | 5 déc. 2026 |
| QB365 | Hébergement, chiffrement et rétention des données scolaires non lus. Le lien de confidentialité renvoie à un accord d'utilisation général de Linlax. Vérification dans les conditions et la FAQ. | [Confidentialité](https://www.timetablesoftware.in/privacy-policy/) · [Conditions](https://www.timetablesoftware.in/terms/) · [FAQ](https://www.timetablesoftware.in/faq/) | 5 déc. 2026 |
| FET | Le téléchargement propose des signatures et empreintes pour les sources et des installateurs locaux. Politique de sécurité distincte non lue dans l'index d'aide et les téléchargements. | [Téléchargement](https://lalescu.ro/liviu/fet/download.html) · [Aide](https://lalescu.ro/liviu/fet/doc/) | 5 déc. 2026 |
| Untis | Untis annonce une certification ISO 27001:2022 et propose le certificat. La page distingue la sécurité du service de la politique de confidentialité du site. | [Sécurité actuelle](https://www.untis.com/en/security) · [Certificat et politiques](https://www.untis.at/en/why-untis/about-the-product/security-at-untis) | 5 déc. 2026 |

## 9. Questions fréquentes

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | La FAQ du cas scolaire répond sur les conflits, l'arrêt de la recherche et l'intégration à la gestion scolaire. Celle du moteur traite les licences, les versions Java et le dimensionnement. | [FAQ du cas scolaire](https://timefold.ai/use-case/school-timetabling) · [FAQ du moteur](https://docs.timefold.ai/timefold-solver/latest/frequently-asked-questions) | 5 déc. 2026 |
| Hexaly | La page de sécurité répond aux questions sur la portée du certificat, la conservation des journaux et le partage des modèles avec l'assistance. FAQ générale du moteur non lue dans la documentation et les tarifs. | [Questions de sécurité](https://www.hexaly.com/security-compliance) · [Documentation](https://www.hexaly.com/docs/last/index.html) · [Tarifs](https://www.hexaly.com/pricing) | 5 déc. 2026 |
| OR-Tools | FAQ générale non lue. La rubrique d'assistance explique où poser une question et quels éléments joindre pour un problème de résolution. | [Assistance](https://developers.google.com/optimization/support) | 5 déc. 2026 |
| nOS | La FAQ explique comment comparer des scénarios, déplacer un cours sans tout relancer, traiter les conflits et transférer le planning vers le système scolaire. | [FAQ](https://www.usenos.org/faq) | 5 déc. 2026 |
| Prime Timetable | La FAQ du guide répond sur les types d'établissement, les limites d'attribution des activités, les abonnements et la récupération de données. | [FAQ du guide](https://primetimetable.com/help/) | 5 déc. 2026 |
| aSc Timetables | L'aide organise ses réponses par tâche. Elle explique notamment comment générer un emploi du temps avec les choix des élèves, limiter la visibilité et publier une nouvelle période. | [Questions de l'aide](https://help.edupage.org/?lang_id=14&p=u1%2Fu3) | 5 déc. 2026 |
| QB365 | La FAQ répond sur les matières partagées entre groupes, les laboratoires, les remplacements et la préparation d'une démonstration. | [FAQ](https://www.timetablesoftware.in/faq/) | 5 déc. 2026 |
| FET | La FAQ décrit les données à saisir, le poids des contraintes et le blocage d'activités. Le texte était disponible dans l'index du moteur de recherche. L'accès direct a affiché une page de vérification. | [FAQ indexée](https://lalescu.ro/liviu/fet/doc/en/faq.html) · [Manuel du coauteur](https://timetabling.de/manual/FET-manual.en.html) | 5 déc. 2026 |
| Untis | La FAQ développeur explique notamment la suppression d'un élève dans l'API et précise que les durées de pause n'y sont pas exposées. L'aide répond aussi sur les droits et la portée de la publication des horaires. | [FAQ développeur](https://developer.untis.com/support-community/faq/) · [Aide WebUntis](https://help.untis.com/hc/en-150/articles/360015072380-What-do-I-need-to-know-about-the-timetable-in-WebUntis) | 5 déc. 2026 |

## Ce que la rubrique doit faire mieux

Les écarts portent sur les pages lues. Les preuves côté Planner sont des livrables prévus par MOT-15 et MOT-16. Les résultats de performance attendent le banc public.

1. **P-100. Comparer à budget identique.** Le grand job-shop publié par Hexaly juxtapose 10 minutes sur une machine et 6 heures sur une autre. Pour les verdicts de MOT-16, publier les résultats de tous les moteurs sur les mêmes jeux, avec le même budget par ligne. Joindre le protocole figé, les répétitions, la médiane et les verdicts des validateurs officiels, y compris quand Planner perd. [Comparaison Hexaly](https://www.hexaly.com/benchmarks/hexaly-vs-cp-optimizer-vs-or-tools-on-the-job-shop-scheduling-problem-jssp)
2. **P-101. Donner un montant lisible dès la page d'offre.** L'offre professionnelle de Hexaly et les offres Untis exigent un devis. Afficher le montant et l'unité de l'offre mensuelle de Planner dans la grille publique quand VEN-02 aura fixé les montants. MOT-15 prévoit aussi un essai limité et une offre sur devis. [Tarifs Hexaly](https://www.hexaly.com/pricing) · [Offres Untis](https://www.untis.com/en/untis-packages)
3. **P-102. Expliquer une séance non placée dans la réponse de résolution.** Le modèle scolaire de Timefold renvoie les conflits qui subsistent quand tout ne tient pas. L'exemple Planner doit montrer un résultat partiel exploitable, avec le motif P-90 d'une séance non placée dans le JSON. nOS donne déjà un exemple d'explication par demande d'élève dans son interface. [Cas scolaire Timefold](https://timefold.ai/use-case/school-timetabling) · [Résultats nOS](https://www.usenos.org/how-it-builds)
4. **P-103. Décrire les droits d'administration et la double authentification.** nOS donne les mêmes droits aux personnes invitées et s'appuie sur Google pour le second facteur. La page Planner peut documenter ses rôles et l'obligation du second facteur pour les comptes d'administration de l'application. Le volet API doit indiquer les protections et la conservation des données effectivement mises en service à l'ouverture. [Sécurité nOS](https://www.usenos.org/security) · [Rôles Planner](../plan/modules/ADM-administration.md)
5. **P-104. Publier un exemple qui permet de vérifier les cas du supérieur.** Le tutoriel scolaire de Timefold montre l'affectation de cours à des salles et créneaux. L'exemple JSON prévu par MOT-15 réunit cours magistraux, travaux dirigés et pratiques, groupes emboîtés, cours mutualisés et plusieurs campus. Publier l'entrée et le résultat pour que le lecteur puisse vérifier ces contraintes. FET vise déjà les universités et Prime Timetable les cite dans sa FAQ. [Tutoriel Timefold](https://docs.timefold.ai/timefold-solver/latest/quickstart/service/getting-started) · [Manuel FET](https://timetabling.de/manual/FET-manual.en.html) · [FAQ Prime Timetable](https://primetimetable.com/help/)

## Questions pour le chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Les prix indexés des concurrents doivent-ils figurer sur la page publique ? | Les garder dans l'étude. La grille publique décrit l'offre Planner. |
| 2 | Faut-il garder FET et Untis dans le périmètre de la future page ? | Les garder comme références de conception. Réserver les comparaisons chiffrées aux moteurs prévus par MOT-16. |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 comme adversaires ? | Oui, à la publication des résultats MOT-16, avec les versions mesurées. |
| 4 | Un montant Planner figure-t-il sur la page avant VEN-02 ? | Présenter les conditions de l'essai et les offres prévues. Publier les montants après VEN-02. |

## Pages dont la lecture reste partielle

- Timefold. L'adresse commerciale des benchmarks redirige vers l'accueil. Le lien historique de MOT-15 vers l'API est remplacé dans l'étude par le guide des modèles.
- Prime Timetable et aSc Timetables. Les montants ci-dessus proviennent des grilles officielles indexées. Le texte de l'accès direct ne les affichait pas. Le navigateur intégré était indisponible pour vérifier le sélecteur de Prime.
- FET. L'accueil et l'accès direct à la FAQ ont présenté une page de vérification. Le texte indexé couvrait les deux pages. Le manuel du coauteur, la liste des fonctions et l'index d'aide ont complété la lecture.
