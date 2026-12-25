# QUA-19 · Limite de taille des corps JSON du serveur — plan court

<!-- Rôle : plan court de la limite de taille des corps JSON et formulaires lus par le serveur (QUA-19, défense en profondeur). -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · durcissement de QUA-19 (sécurité, hors chantier) |
| Branche | `fix/qua-19-limite-corps-json`, replacée sur `main` après la fusion de #642 (`aeb497e1`, 24 déc. 23 h 26) |
| Rédigé par | Claude Code (Opus 5.5), équipe 6 Sécurité, le 2026-12-24, sur consigne du coordinateur (22 h 47) |
| **Validé** | **oui, par le chef**, 24 déc. 2026, 23 h 28, dans la session de l'équipe 6 : propositions 1 à 6 acceptées, la limite de la question 1 soumise à la mesure du § 5 ; **avenant A1 à A4 du § 9 visé à 23 h 52** |

## 1. Objet et critère de « terminé »

Le lecteur général du serveur accepte des corps JSON et des formulaires de **10 Mo**, une valeur choisie à l'origine pour des images en base64. Or tous les fichiers passent aujourd'hui en corps brut, par leurs propres routes : aucun appel du site ni du mobile n'envoie plus de quelques centaines de kilo-octets en JSON (§ 2). Une limite proche des besoins réels borne ce qu'une seule requête peut demander au serveur. C'est une défense en profondeur, décidée par le chef le 24 déc. (22 h 33).

**Terminé** quand :

1. la mesure du § 5 a donné la taille du plus gros corps légitime de chaque famille, et le chef a visé les limites du § 3 d'après elle ;
2. le lecteur général applique la limite visée au JSON et aux formulaires, et un corps plus grand reçoit un **413** au format commun, avec un message en français ;
3. le corps de la plus grande requête légitime de chaque famille mesurée passe toujours ;
4. les lecteurs propres aux routes gardent leurs limites, sauf celui des projets de filière, aligné si le chef l'accepte (question 3) ;
5. les tests de régression mordent (rouges avant, verts après), la suite unitaire et la CI sont vertes ;
6. `app.js` ne grossit pas (310 lignes, précision V5 du plan du durcissement) : les limites vivent dans un module court à part.

## 2. Ce qui existe (lu sur `fix/qua-19-durcissement-serveur`, `897d37ef`, repères à jour sur `main`, `aeb497e1`)

- **Lecteur général** : `app.js:155-164`, `express.json({ limit: "10mb" })` et `express.urlencoded({ extended: true, limit: "10mb" })`, après le quota de lecture du lot 3. Il est sauté pour les évaluations, les projets de filière, les fichiers d'un événement (`PUT`) et les fichiers d'une remise de stage (`PUT`).
- **Lecteurs propres aux routes**, avant ou à la place du général : webhook du quiz, 32 Ko brut ; livrables des projets et remises de stage, 256 Ko JSON ; justificatifs, corps brut à la taille du justificatif ; **projets de filière, 10 Mo JSON** (`projetsFiliereRoutes.js:19`), sans champ qui justifie cette taille ; OIDC lit lui-même son corps.
- **Fichiers** : envoyés en corps brut (`PUT` ou `POST` avec leur type) par le site et le mobile, pour les supports, médias du studio, logo, pièces jointes, devoirs, justificatifs, stages, PDF. Aucun ne passe par le lecteur JSON.
- **Plus gros JSON légitimes repérés** : avatar en base64 (image ramenée à 300 × 300 px, JPEG à 0,8, `Parametres.jsx:189-216`) ; imports d'enseignants, d'étudiants et de salles (1 000 lignes au plus, lot 4), import de comptes (`/users/import`) ; import d'un quiz (200 questions au plus, médias par identifiant) ; lot du studio de planification (refusé au-delà de 256 Kio par son contrôleur, **après** la lecture) ; annonce (10 000 caractères).
- **Formulaires** (`urlencoded`) : aucun appel du site ni du mobile n'en envoie ; seul OIDC en reçoit, et il lit son corps lui-même.
- **Validateur de l'avatar** : `validationMiddleware.js:117` accepte une chaîne de 10 000 000 caractères, plus que ce que le lecteur laissera passer.
- **Refus** : le lecteur lève une erreur de statut 413 (`entity.too.large`) ; `errorHandler.js` la rend au format commun, mais avec le message anglais de la bibliothèque.
- **Relais** : `client_max_body_size 25m` dans les deux configurations Nginx, pour les fichiers ; inchangé ici.
- **Test existant qui dépend de la valeur** : `tests/utils/quotaLecture.test.js` reconnaît le lecteur général à son option `limit: "10mb"`. Il sera adapté pour lire la constante nouvelle.

## 3. Questions au chef

| N° | Question | Proposition | Bloque |
|---|---|---|---|
| 1 | Limite du JSON général | **1 Mo**, si la mesure du § 5 montre que le plus gros corps légitime reste sous la moitié (500 Ko) ; sinon, la mesure revient au chef avec une valeur proposée | le code |
| 2 | Limite des formulaires (`urlencoded`) | **100 Ko** (la valeur par défaut d'Express) : aucun client de Planner n'en envoie | le code |
| 3 | Lecteur des projets de filière (10 Mo) | L'aligner sur la limite générale : aucun champ d'un projet ne demande plus, et ses fichiers passent par des routes brutes | le code de ce lecteur |
| 4 | Validateur de l'avatar (10 000 000 caractères) | Le ramener à la limite générale : un avatar ne peut plus dépasser la taille du corps | non |
| 5 | Message du 413 | « Le contenu envoyé dépasse la taille permise. », avec le code `CORPS_TROP_GRAND`, au format commun | non |
| 6 | Réglable par une variable d'environnement ? | Non : une constante dans le code, changée par une PR. Cela laisse une seule valeur, vue en relecture | non |

## 4. Solution

- Nouveau module court `backend/middleware/lecteursCorps.js` (commentaire de rôle, moins de 40 lignes) : les constantes `LIMITE_JSON` et `LIMITE_FORMULAIRE`, et le routeur du lecteur général. `app.js` l'importe à la place des lignes 154 à 158, sans ajouter de lignes.
- `projetsFiliereRoutes.js:19` : `LIMITE_JSON` au lieu de `"10mb"` (si la question 3 est acceptée).
- `validationMiddleware.js:117` : la borne de l'avatar suit `LIMITE_JSON` (si la question 4 est acceptée).
- `errorHandler.js`, `erreurConnue` : un cas pour `err.type === "entity.too.large"`, qui rend 413, le message et le code de la question 5.
- Ordre inchangé : le quota de lecture du lot 3 vient toujours avant le lecteur.

## 5. Mesure avant le code

Comme pour les lots 3 et 5 (précision V2), les chiffres viennent avant le code. Un script `bench/qua-19/mesurer-corps.mjs`, avec des données fictives seulement, construit le plus gros corps légitime de chaque famille du § 2 et écrit sa taille en octets :

- avatar : une image de bruit de 300 × 300 px en JPEG à 0,8, encodée en base64 ;
- imports : 1 000 enseignants, 1 000 étudiants, 1 000 salles et 1 000 comptes, chaque champ à sa longueur maximale permise par les validateurs ;
- quiz : 200 questions, chaque texte et chaque choix à sa longueur maximale ;
- lot du studio : 256 Kio ;
- annonce : 10 000 caractères accentués ;
- projet de filière : chaque champ à sa longueur maximale.

Le coordinateur lance le script. Le tableau des tailles va au chef avec la question 1.

## 6. Tests de régression (sans MySQL)

- `tests/middleware/lecteursCorps.test.js`, avec supertest sur une petite application : un corps JSON d'un octet sous la limite passe ; un corps d'un octet au-dessus reçoit 413, le message et le code de la question 5, et le gestionnaire de la route n'est pas appelé ; même chose pour un formulaire à sa limite.
- Un test sur `app` : un JSON de 2 Mo envoyé à une route ordinaire reçoit 413. Il est rouge avant le correctif, où la limite est de 10 Mo.
- `tests/utils/quotaLecture.test.js` : il reconnaît le lecteur par la constante, et l'ordre « quota puis lecteur » reste vérifié.
- Les plus gros corps de la mesure du § 5 passent le lecteur.
- Parcours de la CI : imports, studio, quiz et paramètres du compte, inchangés.

## 7. Compatibilité et retour arrière

Aucune migration. Un client qui enverrait plus que la limite reçoit un 413 lisible au lieu d'un succès : la mesure du § 5 sert à ce qu'aucun usage réel ne soit dans ce cas. Pour revenir en arrière, on remet la constante à sa valeur précédente par une PR. Aucun réglage du serveur n'est touché : le paquet de mise à jour suit la fusion, comme d'habitude.

## 8. Hors périmètre

Les limites des relais Nginx (25 Mo, pour les fichiers), les lecteurs bruts des fichiers, le quota de lecture du lot 3 et le contrat du solveur du lot 5.

## 9. Résultat de la mesure (24 déc. 2026, 23 h 38) et avenant, visé

Script `bench/qua-19/mesurer-corps.mjs`, lancé hors ligne sur le poste (aucune base, aucun réseau). Chaque champ est rempli à la borne de sa colonne ou de son validateur, en lettres accentuées (deux octets). Hypothèses visées par le chef pour les champs sans borne (réponses 1 et 2 de la fiche du 24 déc. soir).

| Famille | Taille | Part de 1 Mo |
|---|---|---|
| Avatar (borne : 300 × 300 px non compressés) | 352,9 Kio | 34 % |
| Import d'enseignants, 1 000 lignes | 4 512,7 Kio | 441 % |
| Import d'étudiants, 1 000 lignes | 3 472,7 Kio | 339 % |
| Import de salles, 1 000 lignes, 20 équipements | 10 689,5 Kio | 1 044 % |
| Import de comptes, 1 000 lignes (**aucun plafond de lignes**) | 2 414,1 Kio | 236 % |
| Import d'un quiz, 200 questions | 7 109,9 Kio | 694 % |
| Lot du studio de planification | 256,0 Kio | 25 % |
| Annonce | 20,0 Kio | 2 % |
| Projet de filière, 50 groupes, 20 jalons | 1 356,7 Kio | 132 % |

**Lecture.** Aux bornes des colonnes, la proposition 1 (1 Mo pour tout) ne tient pas pour les imports, le quiz et les projets. L'import de salles dépasse même les 10 Mo d'aujourd'hui : ces bornes sont des maxima théoriques, pas des fichiers réels. Les autres routes restent loin sous 1 Mo.

**Avenant visé par le chef le 24 déc. 2026 à 23 h 52** (remplace les propositions 1 et 3 ; les propositions 2, 4, 5 et 6 restent) :

- A1. Le lecteur général passe à **1 Mo**, comme visé.
- A2. Les cinq routes d'import (enseignants, étudiants, salles, comptes, quiz) reçoivent un lecteur propre, monté avant le lecteur général, **à 10 Mo** : la limite d'aujourd'hui, qui ne change rien pour elles.
- A3. Le lecteur des projets de filière passe de 10 Mo à **2 Mo** au lieu de 1 Mo : il garde le plus gros projet mesuré (1,36 Mio).
- A4. L'import de comptes reçoit le même plafond de 1 000 lignes que les imports du lot 4, par le même module (`plafondImportPersonnes.js`), avec son test.
