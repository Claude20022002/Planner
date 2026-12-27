# Objectifs

Cette partie fixe l'objectif général de Planner, l'ordre des étapes qui y mènent, et les dix-neuf exigences produit qui servent à dire qu'une fonction est terminée.

## Objectif général

Livrer un ERP scolaire modulaire que chaque école peut mettre en service seule, qui calcule et publie ses emplois du temps en expliquant chaque refus, qui marche avec peu de réseau et sans téléphone d'élève, et qui garde les données de l'école chez l'école.

## Objectifs par étape

La feuille de route est une suite d'étapes sans date : aucune date n'est promise tant que l'effectif n'est pas connu (décision Q-01 du plan). Les tailles sont des estimations avant conception. L'ordre est celui du 21 novembre : le supérieur jusqu'au bout, puis on descend.

| Étape | Jalon (extrait de `docs/plan/README.md`, § 2) |
|----------------------|------------------------------------------------------------------------------|
| 0 | Tout ce qui était commencé est fusionné ; le plan par modules est sur la branche principale |
| 1. Fondations | La branche principale tourne sur le nouveau serveur, sauvegardé et surveillé ; le solveur est mesuré sur un jeu du supérieur ; le modèle du scolaire est conçu, sans code |
| 2. Plusieurs écoles | Deux écoles du supérieur tournent sur la même installation, chacune avec sa bibliothèque ; rien ne passe de l'une à l'autre |
| 3. Le supérieur jusqu'au bout | Une deuxième école du supérieur se configure seule et tourne un semestre complet : emploi du temps, appel, examens, évaluations, espace de cours, quiz, bibliothèque, stages, inscriptions, documents vérifiables, frais, tableau de bord |
| 4. La formation professionnelle | Un centre de formation tourne de bout en bout : sessions, émargement, financeurs, preuves qualité |
| 5. Le lycée, puis le collège | Une personne extérieure configure une école et génère un vrai collège avec groupes de langue (600 élèves en moins de 10 minutes) |
| 6. Pack « École privée » | Une école de la maternelle au lycée tourne de bout en bout : familles, absences, notes et bulletins, espace parents bilingue |
| 7. Durée de vie | Passage d'année sans aide ; export complet d'une école ; grande échelle |

Table: Les étapes de la feuille de route et leur jalon.

Le pilote (décision du 7 décembre, `docs/plan/feuille-de-route.md`) est une seule école du supérieur, sur sa propre installation. Les blocs courts retenus sont l'application mobile, la configuration autonome de l'école, la planification et son studio, puis les devoirs et supports de cours ; l'hébergement d'une école seule attend.

## Les exigences produit (EP-1 à EP-19)

Les exigences viennent des reproches faits aux autres outils et s'appliquent à toute fonction concernée. Une fonction n'est « terminée » que si ses exigences sont tenues.

| N° | Exigence | Mesure (résumée) |
|--------|----------------------------|----------------------------------------------------------------|
| EP-1 | Mise en route sans consultant | une école de 300 élèves en service en moins d'une heure, avec un fichier réel, par une personne extérieure |
| EP-2 | Interface sobre | menu limité aux modules actifs ; aucune violation d'accessibilité automatique ; trois clics au plus jusqu'à un réglage |
| EP-3 | Application rapide et fiable | ouverture en moins de 2 s sur le téléphone de référence ; emploi du temps lisible hors ligne |
| EP-4 | Chaque refus s'explique | tout conflit nomme la règle et le groupe, et propose au moins une solution |
| EP-5 | Saisie unique | aucune donnée saisie deux fois ; exports au format accepté par la plateforme nationale et par le comptable |
| EP-6 | L'enseignant saisit moins | appel en un geste ; temps de saisie mesuré avant et après |
| EP-7 | Notifications maîtrisées | plages horaires, résumés ; un résumé par jour au plus hors alerte |
| EP-8 | Passage d'année inclus | moins d'une demi-journée, sans perte |
| EP-9 | Les mises à jour ne cassent rien | parcours verts avant chaque mise en ligne ; retour arrière en une commande |
| EP-10 | Rapide à grande échelle | un collège de 600 élèves généré en moins de 10 min ; pages de gestion en moins de 1 s |
| EP-11 | Accessible et trilingue | contraste AA ; français, anglais, arabe (droite à gauche) |
| EP-12 | Les données restent à l'école | isolation testée sur chaque route ; export complet à tout moment |
| EP-13 | Aucun envoi caché | liste publique des envois sortants, à jour |
| EP-14 | Contrôles toujours actifs | aucune règle de conflit ou de sécurité ne s'éteint par un réglage |
| EP-15 | Aucune route ouverte par erreur | un test échoue si une route nouvelle n'exige pas de connexion sans figurer dans la liste |
| EP-16 | Trois langues, aucun texte en dur | tout texte montré passe par la traduction, vérifié en CI |
| EP-17 | Mieux qu'OpenEduCat, mesuré | un parcours chronométré comparé à l'outil libre |
| EP-18 | S'adapter à tous les contextes | sans téléphone d'élève, avec peu ou pas de connexion, avec ce qu'a l'école |
| EP-19 | Sobre et mesuré | une page pèse au plus 200 Ko transférés ; premier chargement mesuré à chaque PR qui le change |

Table: Les exigences produit EP-1 à EP-19 et leur mesure.

L'état de chaque mesure (tenue, à mesurer) est dit dans la partie 13.

## Conclusion

L'objectif est un ERP que l'école met en service seule, qui explique ses refus, marche avec peu de réseau et garde les données chez l'école. Les étapes n'ont pas de date tant que l'effectif n'est pas connu ; le pilote, en décembre, en est la première application. Les dix-neuf exigences donnent la mesure de chaque fonction, et la partie 13 dit lesquelles sont tenues. La partie 4 trace la limite de ce que le produit couvre.
