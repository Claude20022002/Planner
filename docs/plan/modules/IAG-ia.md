# IAG · IA

**Objet** : l'intelligence artificielle au service de tous les modules :
- le client d'IA, son fournisseur et ses quotas ;
- l'interrupteur par école ;
- l'assistant de l'enseignant ;
- le tuteur de l'élève.

**L'IA ne se vend pas à part** : elle est incluse (décision du 11 oct.). L'offre d'IA payante, VEN-08, est gelée. **Précisé le 4 déc.** ([parcours et applications](../parcours-et-applications.md), réponses 5 et 17) : la génération d'un quiz par l'IA est gratuite dans un quota par établissement, fixé après mesure, puis passe par l'option IA (aucun prix : la vente reste gelée) ; l'enseignant peut aussi se servir de sa propre clé d'API (IAG-01).

Module né le 27 nov. de la séparation des quiz et des jeux (QJE-17, réponse 3 du chef, [conception](../../conception/jeux/qje-17-separer-quiz-jeux.md)). **Les fonctions QJE-xx gardent leur numéro** ; une fonction nouvelle prend le code `IAG-` (table de correspondance : [README](../README.md), § 1).

**Hors module** : la préparation des quiz par l'IA, qui est un écran du quiz ([QUI](QUI-quiz.md)). Elle se sert du client d'IA de ce module.

**Tables et fichiers possédés** : le client générique `services/ia/*` (réglé par les variables `IA_*`) et son quota.

## Ce qui existe

- **Client d'IA** : `services/ia/*`, client générique réglé par `IA_*`, avec un quota.
- **Fournisseur** : il **n'est pas choisi en production** (loi 09-08). Q-16 et Q-24 visaient Haiku 5.5, sous enveloppe.
- **Interrupteur** : aujourd'hui, la clé du serveur allume l'IA pour toutes les écoles. Aucun réglage par école n'existe (décision D2 du 18 nov.).

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : option.
- **Scolarité, administration** : quota de l'école.
- **Enseignant** : générer un quiz ou un résumé depuis un support, au-delà du quota gratuit (question 5).
- **Étudiant** : réviser avec un tuteur.
- **Parent** : —

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| QJE-07 | Fournisseur d'IA en production : choix conforme à la loi 09-08, clé par école ou coûts séparés (canal I-15), quotas | IA-7, I-15 | 3 | M | — | à faire |
| QJE-12 | Assistant IA de l'enseignant : séquence de cours, grille d'évaluation, commentaires de copie à relire ; aucune donnée d'élève envoyée | — | libre | M | QJE-07 | à faire |
| QJE-13 | Tuteur IA pour l'élève, sur le contenu de ses cours | — | — | L | QJE-07, avis CNDP | conditionnel (règle « aucune donnée d'élève ») |
| IAG-01 | Clé d'API de l'enseignant : l'enseignant prépare ses quiz avec son propre agent et sa clé ; la clé est à lui, chiffrée, jamais lue par l'école ni par Planner ; ses appels ne comptent pas dans le quota gratuit. Enjeu de sécurité : le plan revient au chef | nouvelle (réponse 17 du chef, 4 déc.) | — | — | — | à concevoir |
| IAG-02 | Assistant de planification en langage naturel : l'administrateur écrit une demande (indisponibilité d'un enseignant, effectif d'un groupe, « et si »), l'assistant propose des cartes et un rapport d'impact, **réajuste lui-même dans le lot non publié du studio** (signalé, à garder, ajuster ou annuler), lit tous les emplois du temps par un **cache**, et travaille comme un membre de la planification (report, disponibilités, conseil) ; rien n'est écrit dans les données avant « Appliquer » (P-93 révisée le 9 déc.) ; aucun nom d'étudiant ne part | nOS (étude 16) | 3 | L | QJE-07, QJE-16 ; EDT-09 (jeu de données et module de verdict, puis lot) pour le « et si » et les séances | à concevoir : [plan à valider](../../conception/ia/iag-02-assistant-planification.md) (`etude/iag-02-reajustement-cache`, repris le 12 déc. : réajustement, cache, consignes du studio, dix étapes ; accordé au studio le 7 déc., voir la [vision](../../conception/emploi-du-temps/studio-planification.md)) ; enjeu de sécurité et de données : le chef seul valide. **Étape 2** ([avenant](../../conception/ia/iag-02-etape-2-propositions-lot.md), visé le 24 déc.) : routes `/api/assistant-planification/apercu` et `/message`, client simulé, propositions au format du lot du studio, éteintes par `ASSISTANT_PLANIFICATION_ACTIF=non` (`feat/iag-02-i2-propositions-lot`, #666, fusionnée le 24 déc.). **Étape 3** ([avenant](../../conception/ia/iag-02-etape-3-cache.md), visé le 24 déc.) : cache du jeu de la semaine en mémoire du serveur, par école et par semaine (12 au plus, 10 minutes), qui ne relit que ce qui a changé ; `tour.js` lit par lui (`feat/iag-02-i3-cache`, #668 et #673, fusionnées le 24 déc.). **Étape 4** ([avenant](../../conception/ia/iag-02-etape-4-report-panneau.md), visé le 25 déc.) : 4a, serveur : `reporter_seance` compare les options de la demande de report en attente (5 au plus, raison de la recommandée, dates proches de J−7 à J+21), proposées à l'enseignant par la route du report existante ; sans demande, des déplacements du lot ; jamais de dérangement ; `GET /api/assistant-planification/etat` répond même éteint (`feat/iag-02-i4a-report`) ; 4b, panneau du studio, après EDT-09 E4a ; 4c, banc des fournisseurs |
| QJE-16 | Interrupteur de l'IA par école (aujourd'hui, la clé du serveur l'allume pour toutes) | — | 3 | à estimer | — | à faire, sans date : décision D2 du chef (18 nov.) ; une migration est probable, donc au chef |

### Pistes sans numéro (chef, 24 déc., réponse 8 de l'étude des modèles ouverts)

Elles seront numérotées après le banc de l'étude 21. Chacune bloque tout texte qui nomme un élève ou porte son identifiant, comme U1 (§ 8.1 de [l'étude des modèles ouverts](../../etude-marche/modeles-ia-ouverts-2026-12.md)).

- **U6, aide aux annonces** : un brouillon d'annonce de l'école, court, au ton neutre, en français et en arabe, sans date inventée.
- **U7, traduction** : un texte de l'école traduit entre le français, l'anglais et l'arabe standard.

## Critères de « terminé »

- **QJE-07** : aucune donnée d'élève n'est envoyée au fournisseur ; la sortie de l'IA est relue par l'enseignant avant publication.
- **QJE-12** : un test prouve qu'aucun nom, identifiant ou réponse d'élève ne part vers le fournisseur d'IA.

## Références

- Archives : [quiz par l'IA](../../archives/plans/quiz-ia.md)
- Étude 14, ligne R16 : l'IA activée école par école ([14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md))
