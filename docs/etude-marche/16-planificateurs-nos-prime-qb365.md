# Quatre outils d'emploi du temps : nOS, Prime Timetable, QB365 et OptaPlanner

| | |
|---|---|
| Demande du chef | 5 décembre 2026 : « analyse-moi ce site : usenos.org ; vois aussi Prime Timetable, OptaPlanner, QB365 – School Timetable » |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 5 décembre 2026 |
| Pour qui | le chef, qui retient ou écarte les propositions du § 6 et tranche la question du § 5 |
| Méthode | lecture des sites des éditeurs le 5 décembre 2026 ; les prix de Prime Timetable viennent de comparateurs, car son site ne les affiche pas sans JavaScript. **Aucun produit n'a été essayé** : tout ce qui suit est déclaré par l'éditeur, sauf le § 5, lu dans notre code |
| Nature | étude, sans code. Les propositions ne valent rien tant que le chef ne les a pas retenues |

## 0. En bref

- **nOS** est un petit outil américain (un seul ingénieur, en Caroline du Nord) qui ne fait qu'une chose : l'emploi du temps maître des collèges et lycées américains, construit à partir des choix de cours des élèves. Il ne vise pas notre marché (anglais seulement, données aux États-Unis, systèmes de gestion américains). Mais c'est **le meilleur modèle trouvé à ce jour pour expliquer un emploi du temps** : douze raisons fixes pour chaque demande non satisfaite, un plafond « meilleur possible » calculé avant la génération, et un site qui dit honnêtement ce que l'outil ne fait pas.
- **Prime Timetable** (Micria) est un générateur proche d'aSc : contraintes classiques du secondaire, glisser-déposer, publication par lien. Il serait vendu **149 $ par an jusqu'à 40 enseignants** (comparateur, à confirmer).
- **QB365 – School Timetable** est en fait **TimeTableSoftware.in**, de Linlax InFoTech (Tiruppur, Inde) : génération pour les écoles indiennes, remplacements, **5 900 ₹ TTC par an et par école** (offre de lancement).
- **OptaPlanner** n'est plus un produit Red Hat : le code vit chez Apache KIE, et son successeur actif est **Timefold**, que Planner utilise déjà (1.35). La ligne 1.x n'est maintenue que **pendant 2026** : c'est l'échéance déjà suivie par MOT-04 (§ 5).
- Conséquence : **générer un emploi du temps ne se vend plus cher**. Ce qui distingue Planner, c'est le supérieur (CM, TD, TP, groupes emboîtés, plusieurs campus), la vie de la séance après publication et l'explication des refus. nOS montre que cette explication peut être l'argument principal.

## 1. nOS (usenos.org)

| | |
|---|---|
| Éditeur | nOS LLC, Caroline du Nord (États-Unis) ; fondateur Bennett Miller ; « we are a one-person engineering team » (page sécurité) |
| Cible | écoles K-12 américaines, publiques ou privées ; districts sur devis |
| Ce qu'il fait | l'emploi du temps maître à partir des **demandes de cours des élèves** (formulaire partageable, rempli sur téléphone) ; ni appel, ni notes, ni frais, ni parents, ni LMS |
| Génération | quatre passes : les cours uniques et les élèves les plus chargés d'abord ; puis on défait et reconstruit des morceaux ; puis des chaînes d'échanges ; enfin « un solveur mathématique » sur le reste, gardé seulement s'il « remplit plus et ne casse rien ». Vérification finale des règles. Solveur non nommé, temps de calcul non publié |
| Plafond | avant de générer, nOS calcule le **meilleur possible** (le maximum de demandes que les sections ouvertes peuvent remplir). Exemple de démonstration : 92,87 % de 3 745 demandes, atteint ; une section d'orchestre en plus porte le plafond à 93,56 % |
| Explication | chaque demande non satisfaite reçoit **une raison parmi douze**, en langage courant (« toutes les classes sont pleines », « en conflit avec une autre classe », « prérequis manquant », « bloqué par une règle ou un blocage manuel »…) |
| Règles | écrites en langage courant, chacune « ferme » ou « préférence » |
| Retouches | Schedule Studio : déplacer une classe avec alerte, compléter l'emploi du temps d'un élève ; **scénarios** copiés et comparés jusqu'à 12 côte à côte |
| Assistant IA | chaque modification proposée est une carte qui attend « Confirmer » ; lit un courriel, un PDF ou un tableur et en tire des changements ; illimité, compris dans le prix ; fournisseur listé parmi les sous-traitants : Anthropic |
| Intégrations | lecture de 18 systèmes de gestion américains (OneRoster 1.1) ; renvoi par API vers 4 seulement (Blackbaud, Veracross, Aeries, QuickSchools), fichiers pour les autres ; « n'écrit jamais seul » dans le système de l'école |
| Prix | **public** : 7,00 à 9,60 $ par élève inscrit **et par an**, grille dégressive de 21 tranches (100 élèves : 959,50 $ ; 300 élèves : 2 799 $) ; une seule offre, tout compris ; engagement 1 à 3 ans ; pas d'essai, une démonstration de 30 min avec le fondateur |
| Sécurité | page franche : pas de SOC 2 ni d'ISO 27001, pas de test d'intrusion, **pas de double authentification**, **pas de rôles** (tout le monde a tous les droits), restauration des sauvegardes jamais répétée. Hébergé chez Vercel et Neon |
| Ce qu'il dit ne pas faire | ne promet pas que toute demande est satisfaite ; application en anglais (formulaire élève en quatre autres langues) ; pas de vue conseiller ni parent ; pas de SMS |
| Clients | aucun chiffre, aucun témoignage, aucun logo ; tous les chiffres viennent d'une école fictive |

**Lecture du coordinateur.** nOS n'est pas un concurrent : il ne parle ni français ni arabe, ne connaît ni MASSAR ni le supérieur, et son problème (des lycéens américains qui choisissent leurs cours) n'est pas celui de nos écoles. C'est en revanche une **référence de forme** sur trois points que Planner possède à moitié : expliquer chaque refus avec un vocabulaire fixe, montrer l'écart au meilleur possible, et dire ses limites. Sa fragilité (une seule personne, pas de rôles, pas de double authentification) est exactement ce qu'un acheteur marocain ou un DSI reprocherait ; Planner a déjà mieux sur ces points.

## 2. Prime Timetable

| | |
|---|---|
| Éditeur | Micria (pied de page) ; pays non indiqué ; données aux États-Unis, hébergeur certifié ISO 27001 |
| Cible | de la maternelle à l'université, écoles de langues, de musique, camps ; « plus de 120 pays » revendiqués, nombre d'écoles non publié |
| Génération | générateur « conçu sur 35 ans » ; une trentaine d'exigences rangées par priorité ; boutons Améliorer, Pause, Reprendre, Générer de zéro (en gardant les cartes épinglées) |
| Contraintes | enseignants : activités d'affilée, trous par jour, minimum et maximum par jour, écart à la charge moyenne, **déplacements entre bâtiments** ; classes : commencer en 1re heure, pas de trou ; matières : une fois par jour, jour libre ; salles : capacité, bâtiment, salles de repli ; créneaux interdits, à éviter ou imposés ; une activité peut réunir plusieurs enseignants, classes, groupes et salles |
| Retouches | glisser-déposer, fusion et scission de cartes, annuler et rétablir, historique |
| Remplacements | **aucune fonction dédiée** : on change l'enseignant sur la carte |
| Publication | lien web mis à jour en quelques minutes, intégrable dans un site, liens individuels ; application web installable, hors ligne pour les clients payants ; rôles Propriétaire, Créateur, Lecteur |
| Échanges | import par copier-coller depuis un tableur ; exports Excel, JSON, PowerSchool, iSAMS, SmartSchool, Siged |
| Langues | anglais ; le français et l'arabe passent par la **traduction automatique** du navigateur |
| Prix | site : offre gratuite d'évaluation (30 jours), Basic jusqu'à 40 enseignants, Premium jusqu'à 100, sur mesure au-delà, remises de 1 à 5 ans ; **montants non lisibles sans JavaScript**. EdTech Impact : **149 $/an** (Basic) et **299 $/an** (Premium) ; SoftwareSuggest : 10 728 ₹ et 21 528 ₹ par an. À confirmer à la source |

**Lecture du coordinateur.** Même famille qu'aSc : un spécialiste du secondaire, riche en contraintes de confort (trous, bâtiments), sans vie de la séance après publication. Son prix, s'il est exact, fixe le **plancher** de ce qu'une école paiera pour un simple générateur.

## 3. QB365 – School Timetable (TimeTableSoftware.in)

| | |
|---|---|
| Éditeur | Linlax InFoTech Private Limited, Tiruppur (Tamil Nadu, Inde), éditeur de QB365 (générateur de sujets d'examen) ; le lien « School Time Table Software » de qb365.in mène à timetablesoftware.in |
| Cible | écoles indiennes : CBSE, ICSE, State Board, groupes scolaires |
| Génération | automatique en trois étapes (données, règles, génération), régénérations illimitées ; contraintes : disponibilités, temps partiels, **classes, matières et enseignants combinés**, laboratoires, doubles heures, pas de trou, créneaux du professeur principal, EPS, activités extérieures ; contrôle des conflits et **résumé de validation avant publication** ; retouche manuelle réservée aux utilisateurs autorisés |
| Remplacements | « Substitution Management » : propose un remplaçant selon la disponibilité, la matière et la charge de la semaine |
| Sorties | « imprimable et exportable », formats non nommés ; pas d'application mobile annoncée |
| Prix | **5 000 ₹ + TVA indienne 18 % = 5 900 ₹ par an et par école**, offre de lancement 2026-27 (prix normal 12 000 ₹) ; pas de prix par élève ; le titre de la page dit 6 500 ₹, le corps 5 900 ₹ |
| Non indiqué | langues, nombre d'écoles, mode de déploiement, essai |

**Lecture du coordinateur.** Produit local, très bon marché, qui confirme la tendance : la génération pour le secondaire devient une commodité vendue au forfait annuel par école. Deux idées sont à noter : le **résumé de validation avant publication** et la **proposition de remplaçant** classée par charge.

## 4. OptaPlanner et Timefold

| | |
|---|---|
| OptaPlanner | moteur libre (Apache 2.0) dont l'exemple type est justement l'emploi du temps scolaire. Red Hat a cessé de le distribuer comme produit ; le code continue chez **Apache KIE** (documentation 10.2.x). Dates de fin chez Red Hat non trouvées |
| Timefold | reprise d'OptaPlanner le 20 avril 2023 par son équipe ; c'est le moteur de Planner. Ligne 2.x publiée (documentation « latest » en 2.9.0) |
| Ligne 1.x | « maintenue tout au long de 2026 » avec des correctifs trimestriels ; Timefold conseille de passer en 2.x « dès que possible » ; aucune date au-delà de 2026 |
| Ce que 2.x exige | Java 21 (Planner y est), Spring Boot 4 et Jackson 3 (Planner y est depuis MOT-12) ; recette de migration OpenRewrite, incomplète |
| Ce que 2.x retire de l'édition libre | `ScoreAnalysis`, l'API de recommandation et le diff de solutions passent dans l'édition payante (« Plus » selon le billet de 2.0, « Enterprise » selon la documentation) ; prix non publié ; gratuit seulement pour l'associatif et la recherche |

## 5. Ce que cela change pour Planner : l'échéance du solveur

Lu dans le code de main le 5 décembre (`solver/pom.xml` : Timefold **1.35.0**) :

| Usage dans le solveur | Fichiers | En 2.x |
|---|---|---|
| `SolutionManager.analyze()` et `ScoreAnalysis` : l'analyse des règles violées | `rest/AnalyseDesRegles.java` | **payant** ; pas de recette automatique |
| `@ConstraintWeight` : les poids des préférences déclarées | `domain/EmploiDuTemps.java`, `contraintes/PreferencesEmploiDuTemps.java`, `rest/ProblemeRecu.java` (et `PoidsDesReglesTest`) | **supprimé** ; à réécrire |
| paquets `score.buildin.hardmediumsoft` | 9 fichiers du code, 4 de tests | renommés ; la recette s'en charge |

Ce risque est déjà inscrit (`ecarts-du-solveur.md`, MOT-04, Q-05) et l'évaluateur hors solveur de MOT-13 ne dépend pas de `ScoreAnalysis`. Ce qui est nouveau : les documents disaient « fin de la ligne 1.x début 2027, à confirmer » ; le billet de Timefold dit **maintenue pendant 2026**, soit encore **26 jours**. Le solveur ne cesse pas de marcher au 1er janvier, mais il ne recevra plus de correctif de sécurité. **C'est une décision du chef** (dépendance majeure) : rester en 1.35 sans correctifs le temps de MOT-04, passer en 2.x libre en remplaçant l'analyse par l'évaluateur maison, ou demander un prix pour l'édition payante.

## 6. Propositions

Les propositions de forme (1 à 4) viennent de nOS ; elles touchent l'interface et le site, pas le schéma.

1. **Un vocabulaire fixe de raisons de refus.** Chaque séance non placée ou chaque refus de report reçoit une raison prise dans une liste courte et stable, en français courant (« aucune salle assez grande libre », « l'enseignant n'est pas disponible », « en conflit avec un cours mutualisé »…). Le bilan de MOT-13 en fournit déjà la matière. *Proposition : à étudier dans MOT-04, avec l'évaluateur hors solveur.*
2. **Afficher l'écart au meilleur possible.** Avant la génération, dire combien de séances les salles, les enseignants et les créneaux permettent au plus ; après, montrer l'écart. C'est la « marge de capacité » de MOT-14 présentée à l'administrateur. *Proposition : une ligne dans la conception de MOT-14.*
3. **Une page « Ce que Planner ne fait pas » et une page sécurité franche** sur le site vitrine, comme nOS : elles rassurent plus que des promesses. *Proposition : à confier à la prochaine mission VIT, sans affirmation non vérifiée.*
4. **Les changements proposés par l'IA passent par une carte à confirmer**, jamais appliqués seuls. *Proposition : règle à inscrire pour toute fonction d'assistant à venir.*
5. **Scénarios comparés côte à côte** (deux à quatre versions d'un emploi du temps, avec leurs indicateurs) : Planner garde déjà des versions réactivables ; il manque la comparaison. *Proposition : idée à inscrire au registre, sans chantier aujourd'hui.*
6. **Prix** : nOS publie une grille simple par élève et par an ; Prime (149 à 299 $ par an, à confirmer) et QB365 (5 900 ₹ par an) vendent le générateur seul pour quelques centaines de dollars au plus. Cela confirme qu'il ne faut **pas** vendre Planner comme « un générateur », mais comme le pack qui le prolonge (15-modules-et-packs.md). Aucun prix n'est proposé ici (décision du 13 nov. : après VEN-02).

## 7. Réponses du chef (5 décembre, outil de questions)

1. **Timefold 1.x** : on **garde 1.35 en attendant**. Le chef demande si l'on peut reprendre cette version pour en faire la nôtre et l'améliorer. Réponse du coordinateur, **à confirmer par le chef** :
   - *Le droit* : oui. Timefold 1.35 est sous licence Apache 2.0, qui permet de copier, modifier et vendre, à condition de garder la licence et l'avis `NOTICE`, de signaler les fichiers modifiés et de ne pas appeler notre version « Timefold » (la marque n'est pas cédée). L'analyse des règles (`ScoreAnalysis`) y est encore libre.
   - *Le fond* : cette « version à nous » existe déjà, et sans copier Timefold. Le **noyau de MOT-14**, écrit pour Planner, est sur `main` dans `solver/…/noyau/` ; il résout les 43 instances du jeu de développement, Timefold seul 19 (3 déc.). Le plan d'intégration validé le 4 déc. garde Timefold par défaut jusqu'à la note sur 10, puis seulement en repli.
   - *Ce que coûterait une reprise de Timefold* : maintenir seuls un moteur entier, écrit par une équipe à plein temps, et en porter les correctifs. Effort mieux placé dans notre noyau.
   - *Proposition* : garder 1.35 en repli sans y toucher ; finir l'intégration du noyau (E2 et suite) ; l'évaluateur hors solveur remplace `ScoreAnalysis`. Ne reprendre le code de Timefold 1.35 que si le noyau échouait à la note, et seulement le morceau utile, licence et `NOTICE` gardées.
2. **Propositions** : P-90 à P-93 retenues (raisons de refus fixes, écart au meilleur possible, pages limites et sécurité, IA avec confirmation) ; le chef ajoute **le style du site de nOS**, effets au défilement et illustrations (P-94, à regarder dans un navigateur par la mission VIT, sans rien copier). Scénarios côte à côte en attente (P-96).
3. **Prime Timetable** : essai retenu dans le banc de MOT-14, données fictives (P-95).

## Sources (lues le 5 décembre 2026)

- nOS : [accueil](https://www.usenos.org/), [tarifs](https://www.usenos.org/pricing), [à propos](https://www.usenos.org/about), [produit](https://www.usenos.org/product), [IA](https://www.usenos.org/ai), [intégrations](https://www.usenos.org/integrations), [comparatif et limites](https://www.usenos.org/compare), [génération](https://www.usenos.org/how-it-builds), [FAQ](https://www.usenos.org/faq), [sécurité](https://www.usenos.org/security)
- Prime Timetable : [accueil](https://primetimetable.com/), [tarifs](https://primetimetable.com/pricing), [fonctions](https://primetimetable.com/features-list), [aide](https://primetimetable.com/help/) (lue en partie) ; prix : [EdTech Impact](https://edtechimpact.com/products/prime-timetable/), [SoftwareSuggest](https://www.softwaresuggest.com/prime-timetable)
- QB365 : [qb365.in](https://www.qb365.in/), [timetablesoftware.in](https://www.timetablesoftware.in/), [fonctions](https://www.timetablesoftware.in/features/), [tarifs](https://www.timetablesoftware.in/pricing/)
- OptaPlanner et Timefold : [fin de vie chez Red Hat (Timefold)](https://timefold.ai/blog/red-hat-optaplanner-end-of-life-notice), [Apache KIE](https://kie.apache.org/docs/10.2.x/optaplanner/), [dépôt Timefold](https://github.com/TimefoldAI/timefold-solver), [Timefold 2.0](https://timefold.ai/blog/timefold-solver-2.0-release), [éditions payantes](https://docs.timefold.ai/timefold-solver/latest/commercial-editions/commercial-editions), [migration 1.x vers 2.x](https://docs.timefold.ai/timefold-solver/latest/upgrading-timefold-solver/upgrade-from-v1)
