# Étude 17. Les pages produit des solveurs

| | |
|---|---|
| Demande | consigne du chef du 5 décembre 2026. Analyser les pages des concurrents et dire comment la rubrique « Solveur » peut faire mieux. |
| Rédigé par | agent de Cursor, le 5 décembre 2026 |
| Pour qui | le plan de VIT-28, qui n'est pas ouvert. Aucun code, aucune page du site. |
| Méthode | les pages publiques n'ont pas pu être ouvertes le 5 décembre 2026, ni à 16 h 35, ni à 16 h 51. La lecture des pages et la commande curl ont été refusées. Chaque fait vient d'un document du dépôt, cité. Une case absente de ces documents est écrite « non lu ». Aucun prix, aucun chiffre et aucune fonction ne sont complétés de mémoire. |
| Plan lu | [mot-15-solveur-vendu.md](../conception/moteur-planification/mot-15-solveur-vendu.md), validé le 5 décembre. [mot-16-benchmark-public.md](../conception/moteur-planification/mot-16-benchmark-public.md) lu sur `origin/etude/mot-16-benchmark-public`, pas dans ce dossier. |

Les deux solveurs scolaires ajoutés sont aSc Timetables et QB365 (TimeTableSoftware.in). Ils sont déjà dans les études 01 et 16. Aucune recherche sur le web n'a été faite pour en trouver d'autres.

L'ordre des sections est celui du § 6 de MOT-15. La colonne Lecture dit qui a lu la page, et quand. « Non lu » veut dire que cette session ne l'a pas ouverte, et que le document cité ne décrit pas cette section.

## 1. En-tête

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Non lu. MOT-15 ne cite pas la phrase d'ouverture. | https://timefold.ai/ | non lu |
| Hexaly | Non lu. | https://www.hexaly.com/ | non lu |
| OR-Tools | Non lu. | https://developers.google.com/optimization | non lu |
| nOS | L'étude 16 ne cite pas la phrase d'en-tête. Le produit décrit est l'emploi du temps maître, construit à partir des demandes de cours des élèves. | https://www.usenos.org/ | 5 déc. 2026, étude 16 |
| Prime Timetable | L'étude 16 retient « conçu sur 35 ans ». Le reste de l'en-tête n'est pas cité. | https://primetimetable.com/ | 5 déc. 2026, étude 16 |
| aSc Timetables | L'étude 01 retient « 30 ans » et « 200 000 écoles » revendiquées. La phrase d'en-tête n'est pas citée. | https://www.asctimetables.com/ | 3 et 4 nov. 2026, étude 01 |
| QB365 | L'étude 16 ne cite pas l'en-tête. Le produit vise les écoles indiennes. | https://www.timetablesoftware.in/ | 5 déc. 2026, étude 16 |

## 2. Ce qu'il sait faire

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | MOT-15. Des API de planification hébergées, et le moteur, libre ou Enterprise. La page ne dit pas, dans les documents lus, ce que le moteur sait faire pour une école. L'étude 16 rappelle que l'exemple type d'OptaPlanner, dont Timefold est le successeur, est l'emploi du temps scolaire. | https://timefold.ai/ | 5 déc. 2026, MOT-15 et étude 16. Page fonctions non lue. |
| Hexaly | MOT-15. Le moteur, sous licence. MOT-16 cite trois comparaisons. Atelier (FJSP), job-shop (JSSP), tournées (CVRPTW). Aucune comparaison scolaire dans ces trois pages. | https://www.hexaly.com/benchmarks | 5 déc. 2026, MOT-15 et MOT-16 |
| OR-Tools | Page produit non lue. MOT-16 le mesure comme adversaire. CP-SAT, version 9.15, dans le banc. | non lue | non lu |
| nOS | Étude 16. Demandes de cours des élèves, quatre passes, plafond « meilleur possible », douze raisons de refus, règles en langage courant, scénarios, assistant qui attend une confirmation. Pas d'appel, de notes, de frais, de parents, ni de LMS. Application, pas un solveur vendu seul. | https://www.usenos.org/product | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Contraintes de confort du secondaire et au-delà. Enchaînements, trous, bâtiments, salles de repli, plusieurs enseignants ou groupes sur une activité. Glisser-déposer. Publication par lien. Pas de fonction de remplacement dédiée. | https://primetimetable.com/features-list | 5 déc. 2026, étude 16 |
| aSc Timetables | Étude 01. Générateur automatique, remplacements avec suggestion d'enseignant, réservation de salles, publication web et mobile, assistant IA. En ligne et sur Windows hors ligne. La méthode n'est pas décrite. | https://www.asctimetables.com/ | 3 et 4 nov. 2026, étude 01 |
| QB365 | Étude 16. Trois étapes, disponibilités, laboratoires, doubles heures, pas de trou, résumé de validation avant publication, proposition de remplaçant. Langues et mode de déploiement non indiqués. | https://www.timetablesoftware.in/features/ | 5 déc. 2026, étude 16 |

## 3. Benchmark

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | MOT-15. Aucune méthode publiée. Un chiffre d'impact, plus d'un million d'emplois du temps générés, et un essai gratuit sur ses données. Les sources de MOT-15 mettent l'étiquette « API » sur l'adresse des benchmarks. | https://timefold.ai/benchmarks | 5 déc. 2026, MOT-15 |
| Hexaly | MOT-15. Une vingtaine de comparaisons contre Gurobi, OR-Tools et CPLEX. Limite d'une minute, paramètres par défaut, AMD Ryzen 7 7700, 32 Go. Détails, jeux de données et scripts fournis. MOT-16 ajoute ce qui manque. Nombre de graines, médiane, temps du premier planning faisable. Une page compare 10 minutes chez Hexaly à 6 heures sur une autre machine chez les autres. | https://www.hexaly.com/benchmarks | 5 déc. 2026, MOT-15 et MOT-16 |
| OR-Tools | Page de benchmark non lue. Il apparaît comme adversaire dans les comparaisons Hexaly citées par MOT-16, et comme adversaire prévu de MOT-16 (CP-SAT 9.15). | non lue | non lu |
| nOS | Étude 16. Plafond calculé avant la génération, et douze raisons, sur une école fictive. Exemple cité. 92,87 % de 3 745 demandes. Ce n'est pas une comparaison de solveurs. | https://www.usenos.org/how-it-builds | 5 déc. 2026, étude 16 |
| Prime Timetable | Non décrit dans l'étude 16. | https://primetimetable.com/ | non lu pour cette section |
| aSc Timetables | Non décrit dans l'étude 01. | https://www.asctimetables.com/ | non lu pour cette section |
| QB365 | Non décrit dans l'étude 16. | https://www.timetablesoftware.in/ | non lu pour cette section |

## 4. Comment ça marche

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Non lu. MOT-15 décrit le produit vendu, pas le schéma requête et réponse de la page. | https://timefold.ai/ | non lu |
| Hexaly | Non lu. | https://www.hexaly.com/ | non lu |
| OR-Tools | Non lu. | https://developers.google.com/optimization | non lu |
| nOS | Étude 16. Quatre passes. Cours uniques et élèves chargés, puis reconstruction, puis échanges, puis un solveur mathématique gardé seulement s'il remplit plus sans casser. Solveur non nommé. Temps de calcul non publié. | https://www.usenos.org/how-it-builds | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Boutons Améliorer, Pause, Reprendre, Générer de zéro en gardant les cartes épinglées. Priorité sur une trentaine d'exigences. | https://primetimetable.com/features-list | 5 déc. 2026, étude 16 |
| aSc Timetables | Étude 01. « Générateur automatique », sans étapes publiées dans l'étude. | https://www.asctimetables.com/ | 3 et 4 nov. 2026, étude 01. Détail non lu. |
| QB365 | Étude 16. Données, règles, génération. Régénérations illimitées. Résumé de validation avant publication. | https://www.timetablesoftware.in/features/ | 5 déc. 2026, étude 16 |

## 5. Documentation de l'API

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | MOT-15. Des API hébergées sont vendues. La référence, le schéma et les codes d'erreur ne sont pas dans les documents lus. L'adresse étiquetée « API » dans MOT-15 est celle des benchmarks. | https://timefold.ai/benchmarks | page de référence non lue |
| Hexaly | MOT-15. Le moteur est vendu sous licence. Une documentation d'API hébergée n'est pas citée. | https://www.hexaly.com/ | non lu |
| OR-Tools | Page développeur non lue. MOT-16 le traite comme une bibliothèque branchée dans le banc, pas comme une API vendue. | non lue | non lu |
| nOS | Étude 16. Pas de solveur vendu seul. Lecture de 18 systèmes américains (OneRoster 1.1). Renvoi par API vers 4 d'entre eux. | https://www.usenos.org/integrations | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Imports par collage, exports nommés. Pas d'API de résolution décrite. | https://primetimetable.com/features-list | 5 déc. 2026, étude 16 |
| aSc Timetables | Non décrit dans l'étude 01. | https://www.asctimetables.com/ | non lu |
| QB365 | Étude 16. Sorties « imprimables et exportables », formats non nommés. | https://www.timetablesoftware.in/features/ | 5 déc. 2026, étude 16 |

## 6. Prix

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | MOT-15. Public. Gratuit (1 fil, 4 Go). Pro, 329 € par mois. Enterprise, à partir de 6 000 € par an. | https://timefold.ai/pricing | 5 déc. 2026, MOT-15 |
| Hexaly | MOT-15. Sur devis. Gratuit pour l'enseignement et la recherche. Essai d'un mois. | https://www.hexaly.com/pricing | 5 déc. 2026, MOT-15 |
| OR-Tools | Non lu. Aucun prix dans les documents lus. | non lue | non lu |
| nOS | Étude 16. Public. 7,00 à 9,60 $ par élève inscrit et par an, 21 tranches. Une seule offre. Engagement de 1 à 3 ans. Pas d'essai. Démonstration de 30 minutes. | https://www.usenos.org/pricing | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Le site ne montre pas les montants sans JavaScript. Des comparateurs affichent 149 $ et 299 $ par an. L'étude 16 dit de les confirmer à la source. | https://primetimetable.com/pricing | 5 déc. 2026, étude 16. Montants du site non lus. |
| aSc Timetables | Étude 01. Sur demande. Essai complet illimité, sans export, impressions filigranées. | https://www.asctimetables.com/a/prices | 3 et 4 nov. 2026, étude 01 |
| QB365 | Étude 16. 5 000 ₹ plus 18 % de TVA, soit 5 900 ₹ par an et par école, offre de lancement. Prix normal cité, 12 000 ₹. Le titre de la page dit 6 500 ₹, le corps 5 900 ₹. | https://www.timetablesoftware.in/pricing/ | 5 déc. 2026, étude 16 |

## 7. Ce qu'il ne fait pas

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | La section marketing n'est pas lue. L'étude 16, d'après la documentation, dit autre chose. En 2.x, `ScoreAnalysis`, l'API de recommandation et le diff de solutions quittent l'édition libre. Ce n'est pas une phrase de page produit recopiée ici. | https://docs.timefold.ai/timefold-solver/latest/commercial-editions/commercial-editions | 5 déc. 2026, étude 16 |
| Hexaly | Non lu. | https://www.hexaly.com/ | non lu |
| OR-Tools | Non lu. | non lue | non lu |
| nOS | Étude 16. Ne promet pas que toute demande est satisfaite. Application en anglais. Pas de vue conseiller ni parent. Pas de SMS. Aucun témoignage ni logo de client. | https://www.usenos.org/compare | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Aucune fonction de remplacement dédiée. On change l'enseignant sur la carte. L'étude ne dit pas si la page le présente comme une limite. | https://primetimetable.com/features-list | 5 déc. 2026, étude 16 |
| aSc Timetables | Non décrit dans l'étude 01. | https://www.asctimetables.com/ | non lu |
| QB365 | Étude 16. Langues, nombre d'écoles, déploiement et essai non indiqués. Ce n'est pas une section « nous ne faisons pas ». | https://www.timetablesoftware.in/ | 5 déc. 2026, étude 16 |

## 8. Sécurité

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | MOT-15. Conditions d'utilisation, confidentialité, centre de confiance, badges SOC 2 et ISO 27001. Les adresses de ces pages ne sont pas dans MOT-15. | non recopiée | 5 déc. 2026, MOT-15 |
| Hexaly | MOT-15. Confidentialité, sécurité (ISO 27001), cookies. Adresses non recopiées. | non recopiée | 5 déc. 2026, MOT-15 |
| OR-Tools | Non lu. | non lue | non lu |
| nOS | Étude 16. Page franche. Pas de SOC 2, pas d'ISO 27001, pas de test d'intrusion, pas de double authentification, pas de rôles. Hébergé chez Vercel et Neon. Restauration des sauvegardes jamais répétée. | https://www.usenos.org/security | 5 déc. 2026, étude 16 |
| Prime Timetable | Étude 16. Données aux États-Unis, hébergeur certifié ISO 27001. Page de limites non décrite. | https://primetimetable.com/ | 5 déc. 2026, étude 16 |
| aSc Timetables | Non décrit dans l'étude 01. | https://www.asctimetables.com/ | non lu |
| QB365 | Non indiqué dans l'étude 16. | https://www.timetablesoftware.in/ | non lu pour cette section |

## 9. Questions fréquentes

| Qui | Comment | Adresse | Lecture |
|---|---|---|---|
| Timefold | Non lu. | non lue | non lu |
| Hexaly | Non lu. | non lue | non lu |
| OR-Tools | Non lu. | non lue | non lu |
| nOS | L'étude 16 liste la page. Elle n'en reprend pas les réponses. | https://www.usenos.org/faq | page listée le 5 déc. 2026. Réponses non lues. |
| Prime Timetable | L'étude 16 dit l'aide lue en partie. Les questions fréquentes ne sont pas résumées. | https://primetimetable.com/help/ | 5 déc. 2026, étude 16, en partie |
| aSc Timetables | Non décrit dans l'étude 01. | https://www.asctimetables.com/ | non lu |
| QB365 | Non décrit dans l'étude 16. | https://www.timetablesoftware.in/ | non lu |

## Ce que la rubrique doit faire mieux

Les numéros suivent P-96. Chaque point dit qui est dépassé, et quelle preuve la page pourra montrer. Les chiffres du benchmark n'existent pas encore. MOT-16b n'est pas fait.

1. P-100. La méthode vient avant le chiffre, et les défaites restent dans le tableau. Timefold publie un chiffre d'impact sans méthode (MOT-15). Hexaly ne publie pas le nombre de graines, ni la médiane, ni le temps du premier planning faisable. Une de ses pages compare 10 minutes chez lui à 6 heures sur une autre machine (MOT-16). La preuve à montrer est le protocole figé, les fichiers, le validateur officiel, et la limite de temps à côté de chaque chiffre, y compris quand Planner perd.
2. P-101. Le prix se lit sans formulaire et sans JavaScript. Hexaly est sur devis. aSc est sur demande. Prime ne montre pas ses montants sans JavaScript. Timefold publie déjà 329 € par mois et un Enterprise à partir de 6 000 € par an. Planner attend VEN-02 pour ses montants. La preuve à montrer est la grille déjà validée à la question 8 de MOT-15. Elle a trois cases. Un essai limité, une offre mensuelle, une offre sur devis. Aucun montant n'est proposé ici.
3. P-102. Chaque séance non placée a une raison prise dans une liste fixe. nOS en publie douze, en anglais, sur une école fictive. La rubrique les publie en français, sur un exemple de supérieur. Les pages de Timefold, Hexaly et OR-Tools restent non lues sur ce point. La preuve à montrer est un exemple fictif, avec des identifiants opaques, une séance non placée et sa raison (P-90). L'exemple ne porte pas de nom d'école.
4. P-103. La page dit ce qui manque, et elle n'affiche aucun badge que nous n'avons pas. nOS dit n'avoir ni double authentification ni rôles. Planner a déjà les deux. L'étude 16 le dit, et la vitrine le dit depuis VIT-01. Timefold et Hexaly affichent SOC 2 ou ISO 27001. Ces badges ne figurent pas parmi les nôtres dans les documents lus. La preuve à montrer est une page qui liste ce qui est en place et ce qui ne l'est pas. MOT-15 interdit un « 99,99 % » sans mesure.
5. P-104. L'exemple montré est un problème de supérieur. Les documents lus présentent Timefold et Hexaly comme des moteurs. Les trois comparaisons Hexaly lues par MOT-16 portent sur l'atelier, le job-shop et les tournées. La preuve à montrer est l'exemple JSON du contrat, quand MOT-15 le publiera. Il contient des CM, des TD, des TP, des groupes emboîtés, des cours mutualisés, plusieurs campus, et une séance refusée. aSc, Prime et QB365 couvrent déjà le secondaire. Ce point ne les vise pas.

## Ce qu'il ne faut pas reprendre

- Aucun texte et aucune image de nOS. MOT-15 le dit. Les captures restent hors du dépôt.
- Un pourcentage de disponibilité sans mesure. MOT-15 cite « 99,99 % ».
- Un superlatif sans le chiffre, la limite de temps et le jeu. MOT-16 l'écrit pour la page VIT-28.
- Le chiffre d'impact de Timefold, repris sans la méthode.
- La comparaison d'Hexaly qui met 10 minutes d'un côté et 6 heures sur une autre machine de l'autre. MOT-16 la signale.
- « 200 000 écoles », « plus de 120 pays », « 35 ans », « plus d'un million d'emplois du temps ». Ce sont des affirmations des éditeurs. Les études 01 et 16 disent qu'elles ne sont pas vérifiées.
- Les 149 $ et 299 $ de Prime lus chez des comparateurs, présentés comme le tarif de l'éditeur. L'étude 16 demande de les confirmer.
- Un seul prix pour QB365. Le titre et le corps de sa page ne disent pas le même montant (étude 16).
- Les badges SOC 2 et ISO 27001 de Timefold ou d'Hexaly.
- Le nom Timefold pour notre noyau. L'étude 16 rappelle que la marque n'est pas cédée. Le nom validé le 5 décembre est « Planner Solveur » tant qu'aucun autre n'est choisi.

## Questions pour le chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Faut-il une seconde lecture, dans le même fichier, quand les pages pourront être ouvertes ? | Oui. On ne remplit que les cases « non lu ». Pas de plan VIT-28 avant cette lecture. |
| 2 | aSc et QB365 suffisent-ils comme deux solveurs scolaires en plus des cinq demandés ? | Oui pour cette étude. FET et Untis attendent une lecture de leurs pages. |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 comme adversaires ? | Oui, une phrase. MOT-16 publie cette comparaison. Le produit s'appelle Planner Solveur. |
| 4 | Un montant figure-t-il sur la page avant VEN-02 ? | Non. Trois cases, et la mention « montant après VEN-02 ». |

## Pages non lues dans cette session

https://timefold.ai/ · https://timefold.ai/pricing · https://timefold.ai/benchmarks · https://www.hexaly.com/ · https://www.hexaly.com/pricing · https://www.hexaly.com/benchmarks · https://developers.google.com/optimization · https://www.usenos.org/ · https://www.usenos.org/pricing · https://www.usenos.org/product · https://www.usenos.org/security · https://www.usenos.org/compare · https://www.usenos.org/how-it-builds · https://www.usenos.org/faq · https://www.usenos.org/integrations · https://primetimetable.com/ · https://primetimetable.com/pricing · https://primetimetable.com/features-list · https://www.asctimetables.com/ · https://www.asctimetables.com/a/prices · https://www.timetablesoftware.in/ · https://www.timetablesoftware.in/features/ · https://www.timetablesoftware.in/pricing/

Les faits qui les concernent viennent seulement des études 01 et 16, de MOT-15 et de MOT-16, aux dates indiquées dans les tableaux.
