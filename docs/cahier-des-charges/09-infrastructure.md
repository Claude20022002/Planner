# Besoins matériels et infrastructure

Cette partie dit ce qu'il faut pour faire tourner Planner, et **ce qui a été mesuré**. Elle suit une règle : aucun chiffre sans **provenance**.

| Provenance | Sens |
|---|---|
| mesuré | relevé par un banc ou une recette, avec sa date et sa machine |
| réel agrégé | tiré d'un cas réel, en chiffres agrégés seulement (aucun nom, aucune donnée individuelle) |
| configuré | lu dans un fichier du dépôt (limite posée, valeur par défaut) ; c'est un plafond ou un réglage, pas un usage constaté |
| calculé | déduit de lignes de ce tableau, avec la règle écrite |
| à mesurer | aucun chiffre : la mesure n'existe pas encore |

## Le serveur de référence

C'est la machine sur laquelle la démonstration est installée. Elle sert de base de dimensionnement tant qu'aucune autre n'est mesurée.

| Ressource | Valeur | Provenance |
|---|---|---|
| Système | Debian 12, noyau 6.1, architecture amd64 | mesuré, recette du 15 nov. (`docs/recette/serveur-2026-11.md`) |
| Processeurs | 4 cœurs virtuels, un fil par cœur | mesuré, idem |
| Mémoire vive | 7,6 Gio | mesuré, idem |
| Échange (swap) | aucun : un pic de mémoire tue des processus | mesuré, idem |
| Disque | 75 Go, 5,5 Go utilisés et 66 Go libres le 15 nov., avant l'installation de Planner | mesuré, idem |
| Moteur de conteneurs | Docker Engine 29, Compose 5 | mesuré, idem |
| Voisins | quatre services étrangers à Planner tournent sur la même machine ; ils tiennent les ports 80 et 443 | mesuré, idem |
| Mémoire disponible après retrait d'un service voisin lourd | 6,5 Gio | mesuré, idem |

## Budget mémoire par conteneur

Les limites ci-dessous sont celles de `deploy/vps/docker-compose.vps.yml`. **Ce sont des plafonds** : le conteneur est arrêté s'il les dépasse. Ils ne disent pas ce que chaque conteneur consomme.

<!-- somme-limites-mio: 4224 -->

| Conteneur | Limite en Mio | Rôle | Provenance |
|---|---:|---|---|
| MySQL | 512 | base de Planner et de la Bibliothèque | configuré |
| API Planner | 384 | serveur Node.js | configuré |
| Solveur | 640 (et 1,5 cœur) | calcul des emplois du temps | configuré |
| Site | 64 | fichiers statiques (nginx) | configuré |
| Relais Caddy | 128 | HTTPS et aiguillage | configuré |
| Site vitrine | 64 | pages publiques | configuré |
| Bibliothèque : application | 256 | Laravel | configuré |
| Bibliothèque : file de tâches | 160 | files | configuré |
| Bibliothèque : planificateur | 128 | tâches planifiées | configuré |
| Redis | 96 | sessions, cache, files | configuré |
| MinIO | 256 | fichiers de la Bibliothèque | configuré |
| MinIO : initialisation | 64 | tâche ponctuelle au premier démarrage | configuré |
| Meilisearch (Bibliothèque) | 256 | recherche | configuré |
| Quiz : API | 320 | FastAPI | configuré |
| Quiz : tâches | 256 | arq | configuré |
| Quiz : site | 256 | SvelteKit | configuré |
| Quiz : PostgreSQL | 192 | base du Quiz | configuré |
| Quiz : Meilisearch | 192 | recherche des quiz | configuré |
| **Somme des limites** | **4 224** | dix-huit conteneurs, dont une tâche ponctuelle | calculé : somme de la colonne ; `verifier.mjs` la refait à partir du compose |

Lecture, **calculée** : la somme des limites (4 224 Mio, soit 4,1 Gio) tient dans les 6,5 Gio disponibles le 15 novembre, avec une marge de 2,4 Gio environ pour le système, le cache du disque et les services voisins. Cette marge est un calcul sur des plafonds. **La consommation réelle de chaque conteneur en charge n'est pas mesurée** (voir « Ce qui reste à mesurer »).

Deux conséquences de conception :

- **Pas d'échange** : sans swap, un dépassement tue un conteneur. Les limites par conteneur servent à ce que ce soit le conteneur fautif qui meure, pas la base.
- **Le Quiz externe et la Bibliothèque externe pèsent 2,3 Gio de plafond à eux deux** (Quiz : 1 216 Mio ; Bibliothèque, MinIO et Meilisearch : 1 120 Mio, par somme de lignes du tableau) ; leur remplacement par des modules natifs de Planner (QUI, BIB voie B) réduira ce poste. Chiffre calculé, à vérifier après chaque remplacement.

## Processeur

| Besoin | Valeur | Provenance |
|---|---|---|
| Solveur | 1,5 cœur, un calcul à la fois | configuré |
| Cœurs de la machine | 4 | mesuré (15 nov.) |
| Cœurs utilisés par les autres conteneurs | non mesurés | à mesurer |

## Stockage et sauvegardes

| Besoin | Valeur | Provenance |
|---|---|---|
| Disque de la machine | 75 Go, 66 Go libres avant Planner | mesuré (15 nov.) |
| Volumes de données | MySQL, PostgreSQL, MinIO, fichiers du Quiz | configuré, compose |
| Sauvegarde | chaque nuit ; export des bases et des fichiers, chiffrement GPG, envoi hors du serveur par rclone | configuré, `deploy/vps/sauvegarder.sh` |
| Rétention | 14 jours, sur le serveur et à distance | configuré, idem |
| Dernier essai de restauration noté | 29 oct. : 768 comptes sur 768, 163 documents sur 163, 2 min 30 | mesuré, `docs/recette/essais-restauration.md` |
| Taille d'une sauvegarde quotidienne | non relevée dans le dépôt | à mesurer |
| Croissance de la base par école et par année | non mesurée ; la mesure de 200 bases (PLA-06) la donnera | à mesurer |
| Espace des images de conteneurs | non relevé | à mesurer |

## Réseau

| Besoin | Valeur | Provenance |
|---|---|---|
| Ports publics | 80 et 443, tenus par le relais d'entrée du serveur ; le relais de Planner reste sans port public | mesuré (15 nov.) et configuré |
| Flux sortants | notifications, fournisseur d'IA, courriel, sauvegarde distante, sonde de supervision, contrôle des mots de passe divulgués | configuré, `docs/envois-sortants.md` |
| Poids d'une page du site | au plus 200 Ko transférés, hors média (EP-19) | cible ; mesure de l'application web à faire |
| Débit montant du serveur | non relevé | à mesurer |
| Connexion lente à tenir (400 kbit/s, 400 ms) | contexte à tenir (EP-18) | cible ; à mesurer |

## Mesures du solveur

Le solveur est le composant qui demande le plus de calcul. Quatre séries existent.

### Série MOT-02 (21 nov.) : supérieur sur deux campus

Jeux synthétiques, CM, TD, TP et fenêtres de vacataires. Banc sur un poste, conteneur neuf limité à 1,5 cœur et 640 Mio, trois passages par taille et par version. Ce n'est **pas** une mesure sur le serveur de référence (`docs/conception/moteur-planification/mesures.md`).

| Taille (étudiants, séances) | Durée du calcul | Pic de mémoire du conteneur | Résultat | Provenance |
|---|---|---|---|---|
| 480 étudiants, 84 séances | 81 à 100 s | 156 à 164 Mio | complet, aucune faute dure | mesuré, poste, 21 nov. |
| 960 étudiants, 168 séances | 156 à 227 s | 166 à 172 Mio | complet, aucune faute dure ; alerte de qualité souple sur la règle des journées sans trous | mesuré, poste, 21 nov. |

### Jeu simplifié de 20 000 étudiants (15 nov.)

400 groupes indépendants, 4 800 leçons, 400 salles.

| Mesure | Valeur | Provenance |
|---|---|---|
| Passages mesurés | six sur six incomplets à la limite de 600 s | mesuré, poste, 15 nov. |
| Leçons non affectées | 2 419 à 2 870 sur 4 800 | mesuré, idem |
| Pic de mémoire | 195 à 260 Mio, sous la limite de 640 Mio | mesuré, idem |
| Cible visée (MOT-10) : 20 000 étudiants en moins de 30 minutes | **non évaluée** : l'interface limite aujourd'hui un calcul à 600 s | à mesurer |

### Cas réel du supérieur, chiffres agrégés (19 déc.)

Un semestre réel de 18 semaines, rejoué avec les deux moteurs (Timefold et le noyau autonome), trois répétitions chacun : 108 calculs et 126 comparaisons, **tous résolus**, aucun résultat non fiable. Médiane des trois répétitions, somme des 18 semaines. Source : `docs/plan/decisions.md`, ligne du 19 déc., 2 h 00. Aucun nom, aucun fichier de l'école n'est dans le dépôt.

| Mesure | Noyau | Timefold | Provenance |
|---|---:|---:|---|
| Séances placées | 560 sur 560 | 560 sur 560 | réel agrégé, 19 déc. |
| Séances avec une salle | toutes | toutes | réel agrégé, idem |
| Volume horaire dû atteint | 46 modules sur 46 | 46 modules sur 46 | réel agrégé, idem |
| Conflits de classe, dépassements de capacité | 0 et 0 | 0 et 0 | réel agrégé, idem |
| Premier résultat complet (somme des 18 semaines) | 0,33 s | 4,4 s | réel agrégé, idem |
| Meilleur résultat (somme des 18 semaines) | 9,6 s | 39 s | réel agrégé, idem |
| Minutes de trous dans les emplois du temps | 5 790 | 6 300 | réel agrégé, idem |
| Changements de campus | 0 | 13 | réel agrégé, idem |

Le planning de l'école, pris comme référence, compte 8 685 minutes de trous, 103 séances sans salle, 70 conflits de classe et 67 dépassements de capacité (à lire avec les réserves du rapport interne). Quinze leçons d'examen épinglées portent des fautes héritées (45 d'enseignant, 7 de salle) que la référence et les deux moteurs conservent. **Seul recul** : une classe a deux fois plus de trous avec les deux moteurs (840 minutes contre environ 410). Le banc tournait sur un poste, pas sur le serveur de référence.

### E6a et E6b

- **E6a (fait)** : la mesure est préparée sans être lancée ; elle fixe le protocole, la grille et les seuils, gelés par le chef le 5 décembre.
- **E6b (en cours le 19 déc.)** : 720 calculs sur le serveur de référence, jeu vérifié (120 témoins sur 120) ; la recette préalable de six calculs sur le serveur a donné six lignes résolues. Tout changement des services voisins pendant la campagne invalide la mesure. **Résultats : à mesurer** tant que le coordinateur ne les a pas lus ; ils entreront à la version 1.1.

## Dimensionnement par taille d'école

C'est la question que pose un directeur : « quel serveur pour mon école ? ». Les cellules ne contiennent que des mesures ; le reste dit « à mesurer ».

| Taille de référence | Calcul de l'emploi du temps | Mémoire du solveur | Utilisateurs simultanés | Provenance |
|---|---|---|---|---|
| École de 300 élèves (référence de l'exigence EP-1) | à mesurer | à mesurer | à mesurer | à mesurer |
| 480 étudiants, 84 séances (deux campus) | 81 à 100 s | 156 à 164 Mio | à mesurer | mesuré, poste, 21 nov. |
| Semestre réel du supérieur, 560 séances | premier résultat complet en 0,33 s (noyau) ou 4,4 s (Timefold), somme des 18 semaines | non relevée dans la synthèse | à mesurer | réel agrégé, 19 déc. |
| 960 étudiants, 168 séances | 156 à 227 s | 166 à 172 Mio | à mesurer | mesuré, poste, 21 nov. |
| Collège de 600 élèves (EP-10) | cible : moins de 10 min | à mesurer | à mesurer | à mesurer |
| 20 000 étudiants, jeu simplifié | non résolu en 600 s | 195 à 260 Mio | à mesurer | mesuré, poste, 15 nov. |

**L'essai de charge** (nombre d'utilisateurs simultanés par taille d'école, sur le serveur de référence) est la mesure qui manque pour remplir la colonne « Utilisateurs simultanés ». Il n'a pas encore de plan ; le coordinateur l'ouvrira (EXP ou MOT). Le cahier le cite ici comme mesure attendue et sera mis à jour quand ses chiffres existeront.

## Hypothèse de travail, à confirmer

**Hypothèse, non démontrée** : une installation d'une école du supérieur tient sur le serveur de référence (4 cœurs, 7,6 Gio), car la somme des plafonds de mémoire (4,1 Gio) y tient et les pics mesurés du solveur (260 Mio au plus) sont très en dessous de sa limite. Elle reste à confirmer par E6b, par la mesure de la consommation réelle des conteneurs et par l'essai de charge. **Aucun niveau de service ne s'engage sur cette hypothèse.**

## Ce qui reste à mesurer

| Mesure | Pourquoi | Qui l'ouvre | État |
|---|---|---|---|
| Résultats d'E6b sur le serveur | confirmer le choix du moteur et les seuils sur la machine de référence | coordinateur | en cours le 19 déc. |
| Consommation réelle de chaque conteneur, au repos et en charge | passer du plafond à l'usage | à planifier | à mesurer |
| Essai de charge : utilisateurs simultanés par taille d'école | colonne vide du tableau de dimensionnement | coordinateur (plan EXP ou MOT) | sans plan |
| Mesure de D-01 à 200 bases (PLA-06) | taille et coût d'une base par école | fonction PLA-06 | à faire |
| Collège de 600 élèves (EP-10) | cible du collège | suite de MOT-02 | attend le générateur |
| Premier chargement de l'application web (EP-19) | poids vers l'utilisateur | à chaque PR concernée | à faire |
| Taille d'une sauvegarde et croissance par école | dimensionner le stockage distant | EXP | à mesurer |
| Test d'intrusion (EXP-08) | condition légale avant toute donnée de mineur | EXP | à faire |
