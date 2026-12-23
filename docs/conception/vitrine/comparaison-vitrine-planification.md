# Vitrine : la page Planification et la rubrique Solveur comparées au modèle demandé par le chef

| | |
|---|---|
| Demande | le chef, 6 déc. 2026 (relayée par la session d'ADM-01) : la vitrine d'usenos.org sert de modèle pour la vitrine du module Planification et du solveur vendu seul. On reprend la clarté et l'ordre (le problème, la démonstration, les vidéos, les preuves), avec nos textes, notre charte et nos règles, sans rien copier |
| Fait par | le coordinateur, 6 déc. après midi |
| Comparé | la copie locale du 5 déc. (accueil, pages Produit et Démonstration, page du calcul, FAQ ; captures à 1 440 px et 390 px), qui reste hors du dépôt ; notre page Emploi du temps construite depuis `feat/vit-29c-captures-pages` (`c9706ac0`) ; le plan de VIT-28 visé le 5 déc. (`feat/vit-28-rubrique-solveur`) |
| État | **liste soumise au chef**. Aucun travail n'est confié avant sa réponse |

Ce document ne reprend aucun texte ni aucune image du modèle. Il décrit seulement l'ordre des sections et le rôle de chacune.

## 1. L'ordre du modèle

1. Une promesse en une phrase, deux boutons (démonstration, prix) et l'écran du produit.
2. **Le problème**, en une phrase, avec un chiffre et sa source.
3. Une section par type d'établissement, avec un onglet par cas et la capture qui va avec.
4. L'assistant.
5. **Corriger sans tout refaire** : un onglet par geste (déplacer, corriger un cas, écrire une règle, demander à l'assistant), et la capture du tableau.
6. **Comment le calcul fonctionne** : quatre phrases courtes, puis un lien vers une page détaillée (vérifications avant le calcul, règles strictes, passes successives, raisons des refus).
7. Six questions fréquentes, puis un lien vers toutes les autres.
8. Ailleurs sur le site : un film d'environ une minute qui enchaîne les gestes, des clips par tâche et des **preuves chiffrées** sur une école de démonstration (part des demandes placées, avec la source).

Ce qui le rend clair : une idée par section, un seul écran par idée, et des titres qui racontent l'histoire quand on les lit seuls.

## 2. Notre page Emploi du temps (VIT-29c)

Les sections, dans l'ordre :
1. l'en-tête (nom du module, accroche, boutons « Demander une démonstration » et « Voir le guide ») ;
2. la fiche de séance ;
3. quatre boucles, de la génération à la publication ;
4. les règles tenues ;
5. les refus expliqués ;
6. six cartes « après le calcul » ;
7. le report ;
8. le guide en six étapes ;
9. les fonctionnalités ;
10. l'équipement ;
11. « Pour qui » ;
12. les autres modules ;
13. trois questions ;
14. l'appel.

Captures : `ordinateur-emploi-du-temps.png` et `telephone-emploi-du-temps.png`, dans le dossier temporaire de la session du coordinateur (non versionné).

## 3. Ce qui manque à la page Planification

| N° | Écart | Proposition | Dépend de |
|---|---|---|---|
| P1 | **Pas de problème posé.** Le titre est le nom du module, et la promesse « Votre semestre, calculé. » n'est pas affichée en titre | une section « le problème » en tête : ce que coûte un emploi du temps fait à la main (conflits, tout refaire au moindre changement), **sans chiffre non mesuré**. Seul chiffre disponible : la durée de calcul mesurée (`mesures.md`) | textes, VIT-18 (textes exacts) |
| P2 | **L'ordre se perd** : 14 sections. Le guide répète les quatre boucles, et les blocs communs (équipement, « Pour qui », autres modules) coupent la page | ordre : problème → démonstration → ce que le calcul tient → refus expliqués → corriger après le calcul → comment ça calcule → preuves → questions → appel ; le guide fusionné avec les boucles ; les blocs communs après les questions | gabarit `PageModule` (toutes les pages de module) |
| P3 | **Aucune preuve chiffrée** sur la page | une section « preuves » sur l'école de démonstration fictive : séances placées sur séances demandées, conflits restants, durée du calcul. Chaque chiffre a sa source rejouable | une mesure publiée (MOT-14 ou MOT-16), données de démonstration |
| P4 | **Pas de « comment le calcul fonctionne »** | quatre phrases (vérifications avant le calcul, règles strictes et souples, campus et groupes emboîtés, raison de chaque refus), puis un lien vers une page détaillée ou vers la section 4 de la rubrique Solveur | MOT-03 et MOT-13 (vérifications), EDT-03 (raisons) |
| P5 | **« Corriger sans tout refaire » est absent.** C'est la section la plus forte du modèle | **ne rien promettre** avant le code : la section attend le studio de planification (EDT-09, plan à reprendre) et les raisons d'EDT-03 | EDT-09, EDT-03 |
| P6 | Les cas de l'établissement ne sont que trois étiquettes « Pour qui », en bas de page | une section à onglets, le supérieur d'abord : CM, TD et TP emboîtés, plusieurs campus, vacataires. Une capture par onglet | captures VIT-29 |
| P7 | **Pas de film du module.** Le film d'une minute et demie est sur l'accueil (VIT-08), et la page n'a que les boucles | un film d'environ une minute qui enchaîne les quatre gestes, **sous-titré et transcrit** (le modèle ne l'est pas) | VIT-25 (boucles), VIT-08 |
| P8 | Trois questions seulement | jusqu'à cinq (plafond de VIT-25) : toutes les séances seront-elles placées ? peut-on modifier après le calcul ? les données sont-elles protégées ? Le prix attend VEN-02 | — |
| P9 | Le nom : le chef dit « module Planification », la vitrine dit « Emploi du temps » | question au chef (ci-dessous) | ADM-01 (application « Planification ») |

## 4. Ce qui manque à la rubrique Solveur (plan de VIT-28, visé)

Le plan suit déjà la règle « une section sans preuve est absente », et le benchmark vient avec MOT-16b. Par rapport au modèle, il manque :

| N° | Écart | Proposition | Dépend de |
|---|---|---|---|
| S1 | **Pas de problème posé** : la rubrique s'ouvre sur une phrase de capacité | une section « le problème » pour l'éditeur (écrire et tenir un moteur de placement coûte cher), avant « Ce qu'il sait faire ». Cela change l'ordre visé (MOT-15, § 6) | visa du chef |
| S2 | **Pas de démonstration** à la première sortie (ni capture, ni extrait avant MOT-15) | un exemple statique de requête et de réponse sur des données fictives, avec une séance non placée et sa raison, dès que le schéma est figé | MOT-15 (schéma) |
| S3 | **Pas de vidéo** | une courte vidéo du calcul sur une instance publique, avec le résultat du validateur officiel, au moment du benchmark | MOT-16b |

## 5. Questions au chef

1. Lesquels de ces écarts confier maintenant ? Proposition : **P1, P2, P4, P6, P8** tout de suite (textes et gabarit, sans dépendance), puis **P3, P7** quand une mesure est publiée, et **P5** avec EDT-09.
2. Le nom de la page : « Emploi du temps » reste, ou devient « Planification » ? Proposition : « Planification » dans le menu et le titre, puisque c'est aussi le nom de l'application dans Planner (ADM-01, § 4.5), avec l'adresse actuelle redirigée.
3. Pour la rubrique Solveur : ajouter S1, une section « le problème » placée avant celles du plan visé ? Proposition : oui.
