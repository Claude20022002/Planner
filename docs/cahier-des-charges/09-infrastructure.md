# Besoins matériels et infrastructure

Cette partie dit ce qu'il faut pour faire tourner Planner, et ce qui a été mesuré : le serveur de référence, la mémoire, le processeur, le stockage et le réseau, puis les mesures du solveur et de l'application, la machine de mesure et le dimensionnement par taille d'école. Aucun chiffre n'y figure sans sa provenance, dans l'une des six catégories suivantes.

| Provenance | Sens |
|---|---|
| mesuré | relevé par un banc ou une recette, avec sa date et sa machine |
| réel agrégé | tiré d'un cas réel, en chiffres agrégés seulement (aucun nom, aucune donnée individuelle) |
| configuré | lu dans un fichier du dépôt (limite posée, valeur par défaut) ; c'est un plafond ou un réglage, pas un usage constaté |
| calculé | déduit de lignes de ce tableau, avec la règle écrite |
| décidé | choix du chef de projet, avec sa date ; c'est une règle ou une cible, pas une mesure |
| à mesurer | aucun chiffre : la mesure n'existe pas encore |

Table: Les six provenances d'un chiffre.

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

Table: Le serveur de référence, relevé le 15 novembre.

## Budget mémoire par conteneur

Les limites ci-dessous sont celles de `deploy/vps/docker-compose.vps.yml`. Ce sont des plafonds : le conteneur est arrêté s'il les dépasse. Ils ne disent pas ce que chaque conteneur consomme.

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

Table: Les plafonds de mémoire par conteneur.

Par le calcul, la somme des limites (4 224 Mio, soit 4,1 Gio) tient dans les 6,5 Gio disponibles le 15 novembre, avec une marge de 2,4 Gio environ pour le système, le cache du disque et les services voisins. Cette marge est un calcul sur des plafonds. La consommation réelle de chaque conteneur en charge n'est pas mesurée (voir « Ce qui reste à mesurer »).

Deux conséquences de conception :

- Sans swap, un dépassement tue un conteneur. Les limites par conteneur font que c'est le conteneur fautif qui meurt, et non la base.
- Le Quiz externe et la Bibliothèque externe pèsent 2,3 Gio de plafond à eux deux (Quiz : 1 216 Mio ; Bibliothèque, MinIO et Meilisearch : 1 120 Mio, par somme de lignes du tableau) ; leur remplacement par des modules natifs de Planner (QUI, BIB voie B) réduira ce poste. Chiffre calculé, à vérifier après chaque remplacement.

## Processeur

| Besoin | Valeur | Provenance |
|---|---|---|
| Solveur | 1,5 cœur, un calcul à la fois | configuré |
| Cœurs de la machine | 4 | mesuré (15 nov.) |
| Cœurs utilisés par les autres conteneurs | non mesurés | à mesurer |

Table: Le besoin en processeur.

## Stockage et sauvegardes

| Besoin | Valeur | Provenance |
|----------------------------|------------------------------------------|------------------------------|
| Disque de la machine | 75 Go, 66 Go libres avant Planner | mesuré (15 nov.) |
| Volumes de données | MySQL, PostgreSQL, MinIO, fichiers du Quiz | configuré, compose |
| Sauvegarde | chaque nuit ; export des bases et des fichiers, chiffrement GPG, envoi hors du serveur par rclone | configuré, `deploy/vps/sauvegarder.sh` |
| Rétention | 14 jours, sur le serveur et à distance | configuré, idem |
| Dernier essai de restauration noté | 29 oct. : 768 comptes sur 768, 163 documents sur 163, 2 min 30 | mesuré, `docs/recette/essais-restauration.md` |
| Taille d'une sauvegarde quotidienne | non relevée dans le dépôt | à mesurer |
| Croissance de la base par école et par année | non mesurée ; la mesure de 200 bases (PLA-06) la donnera | à mesurer |
| Espace des images de conteneurs | non relevé | à mesurer |

Table: Le stockage et les sauvegardes.

## Réseau

| Besoin | Valeur | Provenance |
|---|---|---|
| Ports publics | 80 et 443, tenus par le relais d'entrée du serveur ; le relais de Planner reste sans port public | mesuré (15 nov.) et configuré |
| Flux sortants | notifications, fournisseur d'IA, courriel, sauvegarde distante, sonde de supervision, contrôle des mots de passe divulgués | configuré, `docs/envois-sortants.md` |
| Poids d'une page du site | au plus 200 Ko transférés, hors média (EP-19) | cible ; mesure de l'application web à faire |
| Débit montant du serveur | non relevé | à mesurer |
| Connexion lente à tenir (400 kbit/s, 400 ms) | contexte à tenir (EP-18) | cible ; à mesurer |

Table: Le réseau.

## Mesures du solveur

Le solveur est le composant qui demande le plus de calcul. Six séries existent : MOT-02, le jeu simplifié de 20 000 étudiants et le cas réel ont tourné sur un poste ; E6b, E6c et les pistes de MOT-14 ont tourné sur le serveur de référence.

### Série MOT-02 (21 nov.) : supérieur sur deux campus

Jeux synthétiques, CM, TD, TP et fenêtres de vacataires. Banc sur un poste, conteneur neuf limité à 1,5 cœur et 640 Mio, trois passages par taille et par version. Ce n'est pas une mesure sur le serveur de référence (`docs/conception/moteur-planification/mesures.md`). Le tableau ne garde que la version après #182, la plus récente ; la version d'avant est dans la source.

| Taille (étudiants, séances) | Durée du calcul | Pic de mémoire du conteneur | Résultat | Provenance |
|---|---|---|---|---|
| 480 étudiants, 84 séances | 86,3 à 99,5 s | 159,1 à 163,6 Mio | complet, aucune faute dure | mesuré, poste, 21 nov., version après #182 |
| 960 étudiants, 168 séances | 164,1 à 194,6 s | 169,0 à 172,4 Mio | complet, aucune faute dure ; alerte de qualité souple (journées sans trous, ordre des CM) | mesuré, poste, 21 nov., version après #182 |

Table: Série MOT-02 : le supérieur sur deux campus (21 novembre).

### Jeu simplifié de 20 000 étudiants (15 nov.)

400 groupes indépendants, 4 800 leçons, 400 salles.

| Mesure | Valeur | Provenance |
|---|---|---|
| Passages mesurés | six sur six incomplets à la limite de 600 s | mesuré, poste, 15 nov. |
| Leçons non affectées | 2 419 à 2 870 sur 4 800 | mesuré, idem |
| Pic de mémoire | 195 à 260 Mio, sous la limite de 640 Mio | mesuré, idem |
| Cible visée (MOT-10) : 20 000 étudiants en moins de 30 minutes | non évaluée : l'interface limite aujourd'hui un calcul à 600 s | à mesurer |

Table: Le jeu simplifié de 20 000 étudiants (15 novembre).

### Cas réel du supérieur, chiffres agrégés (19 déc.)

Un semestre réel de 18 semaines, rejoué avec les deux moteurs (Timefold et le noyau autonome), trois répétitions chacun : 108 calculs et 126 comparaisons, tous résolus, aucun résultat non fiable. Médiane des trois répétitions, somme des 18 semaines. Source : `docs/plan/decisions.md`, ligne du 19 déc., 2 h 00. Aucun nom, aucun fichier de l'école n'est dans le dépôt.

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

Table: Le cas réel du supérieur, en chiffres agrégés (19 décembre).

Le planning de l'école, pris comme référence, compte 8 685 minutes de trous, 103 séances sans salle, 70 conflits de classe et 67 dépassements de capacité (à lire avec les réserves du rapport interne). Quinze leçons d'examen épinglées portent des fautes héritées (45 d'enseignant, 7 de salle) que la référence et les deux moteurs conservent. Seul recul : une classe a deux fois plus de trous avec les deux moteurs (840 minutes contre environ 410). Le banc tournait sur un poste, pas sur le serveur de référence.

### E6a et E6b : les deux moteurs sur le serveur de référence

- E6a (fait) : la mesure est préparée sans être lancée ; elle fixe le protocole, la grille et les seuils, gelés par le chef le 5 décembre (`bench/tasks/E6-PROTOCOLE.md`, révision `e2a37cba`, sur la branche d'étude du moteur).
- E6b (fait) : la campagne a tourné sur le serveur de référence le 19 décembre, de 7 h 21 à 20 h 19 (heure du serveur) ; le coordinateur en a rendu le verdict le 20 décembre, contre le protocole gelé et sans changer les seuils (`docs/plan/decisions.md`, ligne du 20 déc., 16 h 26).

La grille compte 120 instances synthétiques de développement : deux scénarios (S3 et S5), deux tensions (facile et serrée), trois graines (201 à 203), deux profils de règles (`core`, `full`) et cinq cas de séances figées d'avance (aucune, saine, collision de salle, indisponibilité, salle hors liste ; les trois derniers portent chacun une faute héritée voulue). Chaque instance est calculée trois fois par chaque moteur, soit 720 calculs et 360 paires.

Les deux moteurs reçoivent la même instance, un seul fil de recherche et le même budget de 60 s. Chaque calcul part d'un conteneur neuf de la même image, plafonné à 2 processeurs et 1 Gio, sur deux cœurs réservés au banc ; l'ordre des moteurs alterne d'une paire à l'autre. Les services voisins n'ont pas été touchés pendant la campagne. Aucune exécution n'est invalide : une seule image, un seul hôte, une seule révision sans modification locale, budget demandé et accepté partout, moteur demandé égal au moteur utilisé, aucun doublon, aucun arrêt externe, aucune erreur.

| Critère gelé | Seuil | Noyau | Timefold | Provenance |
|---|---|---|---|---|
| Complétude (calculs résolus) | au moins 95 % par profil, et au moins le taux de Timefold | 180 sur 180 dans chaque profil (100 %) | 58 à 75 %, selon la strate | mesuré, serveur de référence, 19 déc. |
| Planning utilisable quand Timefold en rend un | aucun témoin vide ou inutilisable | 0 sur 228 paires | sans objet | mesuré, idem |
| Fautes nouvelles | 0 faute dure, 0 référence invalide, 0 séance figée déplacée | 0, 0 et 0 | sans objet | mesuré, idem |
| Fautes héritées | publiées à part | gardées à l'identique (une par cas de collision, d'indisponibilité et de salle hors liste) | gardées à l'identique | mesuré, idem |
| Relais vers Timefold | 0 | 0 | sans objet | mesuré, idem |
| Mémoire | pic sous 1 024 Mio, aucun arrêt pour manque de mémoire | pic au plus 211,5 Mio (maximum relevé de la campagne), 0 arrêt | non détaillé dans le verdict | mesuré, idem |
| Temps : PAR10 médian, rapporté à celui de Timefold | au plus 1,10 | 0,970 (`core`) et 0,994 (`full`) | 1 (référence) | mesuré, idem |
| Temps : P95 du PAR10 | publié | 60,3 s | 600 s | mesuré, idem |
| Temps de la première solution faisable (médiane) | publié | 0,5 à 0,6 s | 9 à 10 s | mesuré, idem |
| Qualité : paires résolues des deux côtés | publiée | 114 par profil | 114 par profil | mesuré, idem |
| Qualité : niveau moyen | au moins 95 % des paires au niveau de Timefold ou mieux | 0 dans toutes les paires (100 %) | 0 | mesuré, idem |
| Qualité : coût médian apparié, `(C noyau + 1) / (C Timefold + 1)` | au plus 1,10 | 0,555 (`core`) et 0,549 (`full`), aucune paire au-dessus de 1 | 1 (référence) | mesuré, idem |

Table: E6b : les critères gelés, le noyau et Timefold sur le serveur de référence (19 décembre).

Le PAR10 compte un calcul résolu à sa durée, et tout autre résultat (échec, résultat partiel ou invalide, expiration, relais) à dix fois la limite, soit 600 s : il pénalise un moteur qui échoue au lieu de l'ignorer. Le P95 du noyau (60,3 s) est voisin du budget demandé de 60 s.

Le noyau tient les sept critères. Les 132 calculs de Timefold classés « invalides » ne sont pas une panne du banc : au bout de 60 s sur un fil, Timefold rend un planning complet mais encore infaisable (de 1 à 29 fautes dures selon son propre score, que le vérificateur recompte exactement) ; sur les cas serrés qu'il résout, sa première solution faisable arrive en 45 s de médiane, et jamais sur le scénario S5 serré. Le protocole les compte 600 s.

E6b porte sur des cas synthétiques de développement. Elle ne dit rien de la taille d'une école réelle et n'entre donc pas dans le tableau de dimensionnement ci-dessous. Le chef a demandé le 20 décembre une contre-mesure sur les instances encore scellées (graines 301 à 303 et jeu public ITC-2007, instances paires), avec les mêmes seuils. Le chef a décidé le passage du noyau en production (Timefold gardé en relais) après le verdict de cette contre-mesure, le 21 décembre (section suivante). Le serveur de référence fait tourner le solveur avec une limite de 640 Mio : le pic relevé pendant E6b, 211,5 Mio au plus, y tient (*calculé* : 211,5 sur 640, soit un tiers de la limite).

### E6c, puis la bascule du noyau (21 déc.)

La contre-mesure demandée le 20 déc. a tourné sur le serveur de référence, avec les mêmes seuils qu'E6b. Elle a fini le 21 déc. à 8 h 34, heure du serveur, et le coordinateur en a rendu le verdict à 9 h 04 (`decisions.md`).

| Critère | Noyau | Timefold | Provenance |
|---|---|---|---|
| Graines scellées 301 à 303 : passages, paires | 720 passages, 360 paires | idem | mesuré, serveur de référence, 21 déc. |
| ITC-2007, instances paires : passages, paires | 120 passages, 60 paires | idem | mesuré, idem |
| Calculs résolus | 100 % (360 sur 360, 60 sur 60) | 61,7 % et 80 % | mesuré, idem |
| Première solution faisable | 0,5 à 0,6 s | 7 à 16 s | mesuré, idem |
| Rapport médian des coûts à niveau égal | 0,56 à 0,59 | 1 (référence) | mesuré, idem |
| Repère UD2 d'ITC-2007 (comp02, comp04), coût | 286 à 353 | 353 à 669 | mesuré, idem |
| Les sept critères d'E6 | tenus, dans chaque profil et chaque variante | — | mesuré, idem |

Table: E6c : la contre-mesure sur les instances scellées (21 décembre).

Le chef a décidé le passage du noyau en production le 21 déc. à 10 h 17, et la bascule a été faite à 16 h 27, après la fin de CX-33. Le noyau calcule depuis (`SOLVER_MOTEUR=noyau`), et Timefold reste en relais.

### Pistes d'optimisation du noyau (MOT-14, du 23 au 24 déc.)

Le seuil de chaque piste est écrit avant sa mesure, et aucun seuil ne change après. Les sorties des mesures restent hors du dépôt ; les comptes rendus sont dans les branches citées.

| Piste | Résultat | Provenance |
|---|---|---|
| P3, recherche par fenêtres (réglage 16 / 5 000) | non retenue : médiane appariée de 0,977 pour 0,95 au plus exigé ; tous les autres critères tenus ; 160 passages de développement, dont 158 résolus et 2 partiels | mesuré, serveur de référence, nuit du 24 déc. ; le chef a décidé de garder la PR #622 en brouillon le 24 déc. |
| P2, index des séances par position | non retenue : débit (coups par seconde, après sur avant) de 0,9416 en médiane appariée sur le profil du supérieur privé de taille 800, pour 1,03 au moins exigé ; 1,056 et 1,173 sur les tailles 300 et 2 000 ; résultats identiques avec et sans P2 | mesuré, serveur de référence, un cœur réservé, 24 déc. de 13 h 21 à 13 h 29 UTC (`etude/mot-14-p2-mesure`) ; le chef a décidé vers 14 h 35 de garder la PR #609 en brouillon |
| M0, référence avant P1 (sans seuil) | 60 instances, 300 passages, tous résolus. Le meilleur de 2 graines rapporte le coût à 0,985 en médiane (q75 0,990), le meilleur de 3 à 0,979. Profil d'exécution : `BitSet.nextSetBit` prend de 34 à 38 % du temps propre sur trois tailles | mesuré, serveur de référence, 24 déc. de 13 h 31 à 16 h 43 UTC ; rapport hors du dépôt. Ce chiffre a servi de prédiction à P1, commitée avant sa mesure |
| P1, portefeuille de graines (deux recherches en parallèle) | non retenue : médiane appariée de 1,000 pour 0,97 au plus exigé ; première solution 1,23 fois plus lente (1,244 s contre 1,015 s) ; sur 60 paires, 28 plus chères, 11 moins chères. Épreuve de charge tenue : deux calculs simultanés, 10 paires, pic de 279,9 Mio au plus pour 640 Mio | mesuré, serveur de référence, 24 déc. de 18 h 53 à 20 h 15 UTC (`etude/mot-14-p1-mesure`, `mot-14-p1-mesure.md`) ; le chef a décidé vers 21 h 25 : `SOLVER_RECHERCHES` reste à 1, la PR #618 reste en brouillon |

Table: MOT-14 : les pistes d'optimisation du noyau (23 et 24 décembre).

### Mesures de l'application (nuit du 24 déc.)

| Mesure | Valeur | Provenance |
|---|---|---|
| Studio, envoi d'un lot de 50 cartes (E3a) : requêtes SQL | 203, pour un budget de 245 | mesuré, banc des lots, poste, 24 déc. ; budget décidé par le coordinateur (mesure plus 20 %) |
| Emploi du temps publié d'un enseignant (E9) : requêtes SQL | 5 | mesuré, #640, 23 déc. |
| Studio, délai du verdict pendant le glisser (E3b) : 95e centile | 3 581 ms au serveur de développement, pour un budget de 400 ms | mesuré, poste, serveur de développement de Vite, 24 déc. ; à mesurer sur le build (étape E4, décision du chef du 24 déc.) |
| Une classe de 40 élèves en quiz derrière une seule adresse : requêtes par minute | 2 444 | mesuré (audit QUA-19, chiffre repris par le relevé des lots 3 et 5 du 24 déc.) |
| Quota de lecture par adresse (QUA-19, lot 3) | 10 000 requêtes par minute, soit environ 4 classes de 40 en quiz en même temps derrière une adresse ; réglable par installation | décidé (chef, 23 déc., gardé le 24 déc.) ; calculé (10 000 / 2 444) |

Table: Les mesures de l'application (nuit du 24 décembre).

## Machine de mesure (banc)

Les règles de cette section sont décidées (chef de projet, 20 décembre, 22 h 54) ; les deux durées sont des estimations du coordinateur. Elle dit sur quelle machine tournent les campagnes de mesure du solveur, et pourquoi.

Chaque calcul a un budget fixe de 60 s. Un processeur plus rapide améliore les solutions trouvées dans ce budget sans raccourcir la campagne ; seul le nombre de calculs menés en même temps la raccourcit.

| Élément | Valeur | Provenance |
|---|---|---|
| Durée d'E6c (840 calculs) sur le serveur de référence, un calcul à la fois | environ 14 h 30 | calculé (estimation du coordinateur, 20 déc. : 840 calculs de 60 s au plus, plus la préparation) |
| Durée du cas réel CX-33 (540 calculs) sur le serveur de référence, un calcul à la fois | environ 9 h 20 | calculé (estimation du coordinateur, 20 déc. : 540 calculs de 60 s au plus, plus la préparation) |
| Calculs menés en même temps, à partir de la prochaine campagne | un calcul par cœur réservé | décidé, chef, 20 déc. |
| Machine dédiée visée : processeur | 8 cœurs physiques dédiés (16 si possible) | décidé, chef, 20 déc. |
| Machine dédiée visée : mémoire | 16 à 32 Go | décidé, chef, 20 déc. |
| Machine dédiée visée : carte graphique | aucune | décidé, chef, 20 déc. |

Table: La machine de mesure : durées estimées et règles décidées le 20 décembre.

Le solveur ne tourne que sur le processeur, d'où l'absence de carte graphique. Une carte graphique ne servirait qu'à un modèle d'IA hébergé par Planner, que QJE-07 écarte pour l'instant.

Une campagne tourne entière sur une même machine, sur des cœurs dédiés et non partagés.

## Dimensionnement par taille d'école

C'est la question que pose un directeur : « quel serveur pour mon école ? ». Les cellules ne contiennent que des mesures ; le reste dit « à mesurer ».

| Taille de référence | Calcul de l'emploi du temps | Mémoire du solveur | Utilisateurs simultanés | Provenance |
|---|---|---|---|---|
| École de 300 élèves (référence de l'exigence EP-1) | à mesurer | à mesurer | à mesurer | à mesurer |
| 480 étudiants, 84 séances (deux campus) | 86,3 à 99,5 s | 159,1 à 163,6 Mio | à mesurer | mesuré, poste, 21 nov., version après #182 |
| Semestre réel du supérieur, 560 séances | premier résultat complet en 0,33 s (noyau) ou 4,4 s (Timefold), somme des 18 semaines | non relevée dans la synthèse | à mesurer | réel agrégé, 19 déc. |
| 960 étudiants, 168 séances | 164,1 à 194,6 s | 169,0 à 172,4 Mio | à mesurer | mesuré, poste, 21 nov., version après #182 |
| Collège de 600 élèves (EP-10) | cible : moins de 10 min | à mesurer | à mesurer | à mesurer |
| 20 000 étudiants, jeu simplifié | non résolu en 600 s | 195 à 260 Mio | à mesurer | mesuré, poste, 15 nov. |

Table: Le dimensionnement par taille d'école : seules les mesures y figurent.

Les mesures d'E6b ne figurent pas dans ce tableau : leurs instances sont synthétiques, et leur taille en élèves n'est pas écrite dans le dépôt principal (voir plus haut).

L'essai de charge (nombre d'utilisateurs simultanés par taille d'école, sur le serveur de référence) est la mesure qui manque pour remplir la colonne « Utilisateurs simultanés ». Il n'a pas encore de plan ; le coordinateur l'ouvrira (EXP ou MOT). Le cahier le cite ici comme mesure attendue et sera mis à jour quand ses chiffres existeront.

## Hypothèse de travail, à confirmer

Hypothèse, non démontrée : une installation d'une école du supérieur tient sur le serveur de référence (4 cœurs, 7,6 Gio), car la somme des plafonds de mémoire (4,1 Gio) y tient et les pics mesurés du solveur (260 Mio au plus sur un poste, 211,5 Mio au plus pendant E6b, sur le serveur de référence) sont très en dessous de sa limite. E6b confirme la part du solveur, sur des cas synthétiques et un calcul à la fois. L'hypothèse reste à confirmer par la mesure de la consommation réelle des conteneurs et par l'essai de charge. Aucun niveau de service ne s'engage sur cette hypothèse.

## Ce qui reste à mesurer

| Mesure | Pourquoi | Qui l'ouvre | État |
|---|---|---|---|
| Contre-mesure d'E6 sur les instances scellées (graines 301 à 303, ITC-2007) | confirmer E6b hors du jeu de développement, avant la bascule du noyau | coordinateur (MOT-14), demande du chef du 20 déc. | fait (E6c, 21 déc., plus haut) |
| Plusieurs calculs du solveur en même temps sur le serveur | E6b en mesure un seul à la fois | à planifier (avec l'essai de charge) | à mesurer |
| Consommation réelle de chaque conteneur, au repos et en charge | passer du plafond à l'usage | à planifier | à mesurer |
| Essai de charge : utilisateurs simultanés par taille d'école | colonne vide du tableau de dimensionnement | coordinateur (plan EXP ou MOT) | sans plan |
| Mesure de D-01 à 200 bases (PLA-06) | taille et coût d'une base par école | fonction PLA-06 | à faire |
| Collège de 600 élèves (EP-10) | cible du collège | suite de MOT-02 | attend le générateur |
| Premier chargement de l'application web (EP-19) | poids vers l'utilisateur | à chaque PR concernée | à faire |
| Délai du verdict du studio pendant le glisser, sur le build | budget de 400 ms au 95e centile | EDT-09, étape E4 | à mesurer |
| Débit de P2, puis M0 et P1 (MOT-14) | choisir les optimisations du noyau | chef (serveur) | fait (24 déc., plus haut) : P1, P2 et P3 non retenues ; la suite de MOT-14 revient au chef |
| Taille d'une sauvegarde et croissance par école | dimensionner le stockage distant | EXP | à mesurer |
| Test d'intrusion (EXP-08) | condition légale avant toute donnée de mineur | EXP | à faire |

Table: Ce qui reste à mesurer, et qui l'ouvre.

## Conclusion

Le serveur de référence a 4 cœurs et 7,6 Gio de mémoire ; la somme des plafonds des conteneurs, 4,1 Gio, y tient. Sur ce serveur, le noyau a tenu les sept critères d'E6, sur les cas de développement (E6b) puis sur les instances scellées (E6c), et calcule en production depuis le 21 décembre. Les trois pistes d'optimisation de MOT-14 ne sont pas retenues. La consommation réelle des conteneurs, plusieurs calculs simultanés et l'essai de charge restent à mesurer : tant qu'ils manquent, l'hypothèse qu'une école du supérieur tient sur ce serveur n'engage aucun niveau de service. La partie 10 décrit comment l'installation est exploitée et surveillée.
