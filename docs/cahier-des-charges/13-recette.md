# Critères de recette

Cette partie dit quand une fonction est terminée, quels niveaux de test la vérifient, quelles recettes portent sur l'infrastructure et sur le solveur, et où en est la mesure de chaque exigence produit.

## Définition de « terminé »

Une fonction ne se fusionne que si tout ceci est vrai (`docs/plan/README.md`, § 4) :

1. La CI est verte : site, serveur, mobile, solveur et parcours.
2. Le critère de « terminé » de la fonction, écrit dans le fichier de son module, est atteint et vérifié.
3. Un test de régression fige chaque correctif ; une faille connue non corrigée a son test marqué « doit échouer ».
4. Les exigences produit (EP-1 à EP-19) qui s'appliquent sont tenues.
5. La migration, s'il y en a une, a son numéro réservé au suivi.
6. La documentation suit : fichier du module, fiche de session, conception si elle a changé.
7. Rien de réel dans le dépôt : ni donnée personnelle, ni secret, ni nom d'école en dur (contrôlé par script).

## Niveaux de test

| Niveau | Ce qu'il vérifie | Où |
|---|---|---|
| Unitaires | règles métier, services, composants | serveur, site, mobile ; relevé du 19 déc. : 1 350 réussis (serveur), 375 (site) ; 956 (mobile, 14 déc.). Relevé du 24 déc. : 427 sur 427 (site, branche de MOB-23 lot 7a) ; 172 suites vertes (mobile, branche de MOB-16 1a) ; serveur à relever sur `main` |
| Intégration | routes avec une vraie base MySQL jetable | serveur |
| Parcours | scénarios de bout en bout dans un navigateur, sur base neuve | CI du site |
| Solveur | calcul, scores, complétude, témoins figés | banc `scripts/mesures/` |
| Accessibilité | contrôle automatique des écrans | parcours |
| Sécurité | grille ASVS ; test d'intrusion à faire (EXP-08) | `docs/conformite/` |
| Recette par rôle | parcours complet de chaque rôle sur une base neuve, du premier compte administrateur à l'usage (QUA-13) | `docs/recette/parcours-par-role.md` |

Table: Les niveaux de test.

Un parcours écrit sans être lancé coûte des allers-retours : tout parcours est lancé avant la PR.

Depuis le 24 déc., un test qui dépend de l'heure fige l'heure qu'il lit. Un test lancé sur le poste de développement partagé utilise sa propre base jetable et son propre cache, sous le verrou des tests lourds (risque R18).

## Recettes de l'infrastructure

| Recette | Critère | Dernier relevé |
|---|---|---|
| Restauration d'une sauvegarde | tous les comptes et documents reviennent | 29 oct. : 768 sur 768, 163 sur 163, 2 min 30 |
| Supervision | alerte de panne simulée en moins de 5 minutes | `docs/recette/essais-supervision.md` |
| Mise à jour avec retour arrière | l'ancienne image revient en une commande | `DEPLOIEMENT.md` |
| Solveur sur le serveur de référence | six calculs de recette résolus avant la campagne E6b | 19 déc. : six lignes résolues |
| Moteur du solveur (E6b) | les sept critères gelés le 5 déc., sur 720 calculs | 20 déc. : les sept tenus par le noyau (partie 9) ; contre-mesure sur les instances scellées faite (E6c, 21 déc.), puis bascule du noyau en production le 21 déc. |
| Pistes d'optimisation du noyau (MOT-14) | rapport médian des coûts au plus 0,95 sur la grille (partie 9) | 23 et 24 déc. : P3 non retenue (médiane 0,977) ; P2 non retenue (débit 0,942, pour 1,03 exigé) ; M0 mesurée, sans seuil ; P1 non retenue (médiane 1,000, pour 0,97 exigé) |
| Studio, lots (EDT-09 E3a) | un lot de 50 cartes en au plus 245 requêtes (mesure plus 20 %) ; les droits de lecture par rôle | 24 déc. : 203 requêtes (poste) ; INT et VIE refusés (403), planificateur, direction et observateur admis (base jetable) |

Table: Les recettes de l'infrastructure et du solveur, avec leur dernier relevé.

## Les mesures d'exigences et leur état

| Exigence | Mesure | État | Provenance |
|-----------|--------------------------------------|-------------------------------|--------------------|
| EP-1 | école de 300 élèves en service en moins d'une heure avec un fichier réel | à mesurer sur un vrai fichier | à mesurer |
| EP-4 | tout conflit nomme la règle et le groupe | cible du moteur ; vérification par fonction (MOT-03, MOT-13) | `docs/conception/moteur-planification/` |
| EP-9 | parcours verts avant mise en ligne ; retour arrière | cible ; essai de retour arrière à renouveler | configuré |
| EP-10 | collège de 600 élèves en moins de 10 min | à mesurer | à mesurer |
| EP-12, EP-15 | isolation et routes ouvertes testées sur chaque route | à faire (PLA-04) | à mesurer |
| EP-13 | liste des envois sortants à jour | tenue (`docs/envois-sortants.md`) | lu |
| EP-19 | 200 Ko par page ; premier chargement mesuré | pages concernées vérifiées en CI ; application web à mesurer | à mesurer |

Table: Les mesures des exigences produit et leur état.

## Recette du cahier lui-même

Le cahier est accepté quand : ses liens sont valides, `verifier.mjs` ne signale rien, le PDF se génère de bout en bout, chaque chiffre de la partie 9 a sa provenance, et le coordinateur l'a relu.

## Conclusion

Une fonction se fusionne quand la CI est verte, que son critère de « terminé » est atteint et que rien de réel n'entre dans le dépôt. La restauration, le solveur et les lots du studio ont un relevé daté ; la supervision et le retour arrière renvoient à leur fichier. Dans le tableau des exigences, seule la liste des envois sortants (EP-13) est dite tenue ; la mise en route d'une école, la génération d'un collège, l'isolation route par route et le premier chargement de l'application web restent à mesurer.
