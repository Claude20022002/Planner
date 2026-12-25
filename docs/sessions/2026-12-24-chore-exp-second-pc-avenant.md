# Session du 2026-12-24 · EXP, second PC de calcul · `chore/exp-second-pc-avenant`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session dédiée au second PC ; reprise par une nouvelle session de 22 h 33 à 22 h 55 (§ « Reprise du soir »), puis par une autre de 22 h 56 au 25 déc., 1 h 10 (§ « Diagnostic de la lenteur », « Priorité normale » et « Essai iPhone ») |
| Chantier | EXP (bloc A, « Héberger une école seule ») |
| Dossier de travail | `..\travaux-planner\exp-second-pc-avenant` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Préparer le second PC sous Windows du même réseau, pour le solveur (MOT-14, mesures) et les tâches lourdes (parcours, intégration), selon la décision du chef du 24 déc., 18 h 29.

## Plan

- Plan d'origine, visé le 22 déc. : [exp-second-pc-calculs.md](../conception/exploitation/exp-second-pc-calculs.md) (#597).
- **Avenant 1**, visé par le chef le 24 déc., réponse lue à 18 h 47 : [exp-second-pc-avenant-1.md](../conception/exploitation/exp-second-pc-avenant-1.md). Il prévoit Docker Desktop, le solveur en Java joint par un tunnel SSH (port local 18080), un jeton propre au PC, les parcours et l'intégration sur le PC, et des lancements par les seules sessions Claude.

## Fait

**Dépôt** (branche `chore/exp-second-pc-avenant`, depuis `origin/main` `660bb6a5`) :

| Commit | Contenu |
|---|---|
| `b1f873a9` | avenant 1, à viser |
| `d28d8e38` | visa du chef inscrit |
| `9707c546`, `00c938de` | propriétaire du PC : un membre de l'équipe (Whissy) ; son accord, rapporté par le chef |
| `a45613cd` | commande du jeton valable dans PowerShell 5.1 |
| commit de cette fiche | avenant sans nom de compte, et cette fiche |

**Sur le PC** (avec le chef, qui a lancé toutes les commandes d'administrateur) :

- **Réseau et accès** :
  - Tailscale est sur le PC et le portable, avec le compte du chef ;
  - compte Windows standard créé, puis profil ouvert une fois ;
  - OpenSSH Server actif, règle du pare-feu limitée à la plage de Tailscale ;
  - `sshd_config` : clé seule, mot de passe et `keyboard-interactive` refusés, un seul compte admis. La copie d'origine est `sshd_config.avant-planner`.
- **Énergie** : jamais de veille ni d'hibernation sur secteur.
- **Outils** :
  - Git, Python 3.13 et Docker Desktop pour toute la machine. Java 21 (Temurin) y était déjà ;
  - Node 22.24.0 (comme la CI) et Maven 3.10.3 dans le seul compte standard. Le Node 24 de Whissy n'a pas été touché. L'environnement se charge par `env.ps1`, dans le dossier `outils` du compte ;
  - politique d'exécution `RemoteSigned` pour ce compte seul.
- **Dépôt sur le PC** : clone public sans jeton dans `C:\calculs\Planner` (`f6ecfc11`), `npm ci` du backend et du frontend, Chromium de Playwright.
- **Solveur** :
  - construit en 126 s, `hestim-solver.jar` (27,2 Mo), copié dans `C:\calculs\solveur` ;
  - lanceur `lancer.cmd` : priorité processeur basse au départ, **normale depuis le 24 déc., 23 h 35** (§ « Priorité normale »), relance automatique, jeton lu dans le registre du compte ;
  - tâche planifiée `Planner-solveur` : au démarrage, avec mot de passe enregistré (le mode S4U a été refusé), priorité 5, sans limite de durée, sur secteur seulement.
- **Jeton** : `SOLVER_TOKEN` propre au PC, généré par le chef dans la session du compte standard. Il est copié sur le portable dans `SOLVER_TOKEN_PC_CALCUL` sans jamais être affiché ; seule son empreinte a été comparée.
- **Droit Windows** : « Ouvrir une session en tant que tâche » donné au compte standard. Java est exempté du bridage d'énergie (EcoQoS).
- **Docker Desktop** : premier lancement fait par le chef dans la session du compte standard. Ce compte est membre de `docker-users`.

**Sur le portable** (essai iPhone, demandé par le chef) :

- dossier `..\travaux-planner\essai-iphone`, détaché sur `origin/main` `f6ecfc11` ;
- base MySQL jetable `planner_essai_iphone` (127.0.0.1:3390) avec le jeu de démonstration fictif ;
- `backend/.env` local, ignoré par Git ;
- serveur sur le port 5000, branché sur le solveur du PC par le tunnel 18080 ;
- la double authentification des administrateurs est coupée sur cette base jetable seulement (`MFA_ADMINS_OBLIGATOIRE=false`).

## Vérifié

| Contrôle | Résultat |
|---|---|
| Connexion SSH par clé | passe, avec le compte standard |
| Connexion sans clé | refusée ; seule `publickey` est proposée |
| Port 22 depuis le réseau de la maison, hors Tailscale | fermé (le PC répond au ping sur son adresse locale) |
| Port 8080 par Tailscale et par le réseau de la maison | fermé ; le solveur n'écoute que sur `127.0.0.1:8080` |
| Tunnel 18080 | `/health` 200 ; sans jeton 401 ; avec jeton, la demande passe le filtre (404 sur un calcul inexistant) |
| Connexion à l'API locale de l'essai iPhone | 200 (étudiant de démonstration et administrateur) |
| Génération de la démonstration (S1, 120 s) | **échec** : « Service de génération injoignable ». Le client du backend attend 15 s (`DELAI_MS`) ; le solveur, alors bridé, a mis plus longtemps à accepter le problème, puis l'a résolu seul (265 séances, score final −124 dur / −53 souple, phase de construction non finie en 120 s). Pas relancée après la correction de la priorité. |
| Démarrage du solveur | 96 à 104 s avec la tâche à la priorité 7 par défaut (mémoire et disque à priorité basse) ; **17 s** après le passage à la priorité 5 |

Pas lancés :
- la connexion par Tailscale depuis un autre réseau (vérification 1 du plan d'origine) ;
- l'intégration et les parcours sur le PC (vérification 10 de l'avenant) ;
- le banc court d'EDT-03 à 960 étudiants.

## Reprise du soir (22 h 33 à 22 h 55, heure du portable)

**Sessions en double** : deux autres sessions avaient touché au PC ce soir. [eac518] confirme son arrêt définitif : aucun tunnel, aucun processus, aucun commit en attente. [d0413a] n'est plus listée, et son serveur de l'essai (PID 2336) n'existe plus. **Le chef a tranché : cette session continue** (outil de questions, vers 22 h 37).

**Liste validée par le chef** (outil de questions, vers 22 h 37), sans rien changer sur le PC : (a) rouvrir le tunnel 18080 ; (b) lire `/health` par le tunnel ; (c) relancer le serveur de l'essai iPhone ; (d) relancer la génération du S1 de la démonstration. **Ce soir, l'étape 1 seulement.**

| Contrôle | Résultat |
|---|---|
| Tunnel 18080 | rouvert ; `/health` 200, `UP` |
| Tâche `Planner-solveur` (lecture seule) | « En cours », mode « Interactif/Arrière-plan », c'est-à-dire avec mot de passe enregistré, et non S4U |
| Jeton du `.env` de l'essai | identique à `SOLVER_TOKEN_PC_CALCUL` (comparaison sans affichage) |
| Serveur de l'essai | lancé sur le port 5000, base jetable du port 3390 |
| Horloges | le PC et le portable concordent, à l'aller-retour SSH près. Le PC affiche l'heure du Maroc (UTC+1), le portable UTC. |
| Démarrage du solveur | 16,95 s au dernier lancement de la tâche (journal) |
| **Génération du S1** (session 2, 120 s) | **échec, même cause** : « Service de génération injoignable ». Préparation 6 s, puis le client abandonne au bout de ses 15 s (`DELAI_MS`), soit 21,1 s en tout. |
| Ce que le solveur a fait de la demande | il a commencé à la traiter environ **80 s** après son envoi, puis l'a résolue seul, pour rien : 265 séances, 125 s, construction inachevée (57 pas), −18 dur / −13 souple |

**Constat** : le démarrage n'est plus en cause (17 s). C'est l'acceptation du problème par le solveur du PC qui prend environ 80 s, bien plus que les 15 s du client. De plus, la construction avance moins vite que lors du premier essai (57 pas en 125 s contre 134). Comprendre pourquoi demanderait de regarder la charge et l'alimentation du PC, hors de `C:\calculs\`. L'avenant ne le permet pas sans l'accord du chef et de Whissy : rien n'a été regardé au-delà.

Aucun code n'a été changé : le délai du client sort du plan validé.

## Diagnostic de la lenteur (22 h 56 à 23 h 35, heure du portable)

**Lecture du code** : le solveur n'a presque rien à faire avant de répondre à `POST /timetables`. `EmploiDuTempsController` vérifie le problème, le confie à Timefold (`solveBuilder().run()`, calcul en tâche de fond), puis répond 202. Une attente de 80 s ne vient donc pas du calcul : c'est tout le processus Java qui est ralenti.

**Réponses du chef** (outil de questions, vers 23 h 02) :
- question 5 : **diagnostiquer d'abord**, sans code ; le plan court du délai ne s'écrit que si la cause ne se corrige pas sur le PC ;
- question 6 : **Whissy est d'accord** (rapporté par le chef) pour une lecture seule, pendant un essai, de la charge totale du processeur, de l'alimentation et du mode d'énergie, sans lister ses processus ;
- liste validée, sans rien changer sur le PC : tunnel 18080, journal du solveur (sous `C:\calculs\resultats\solveur\`), un lancement chronométré, relance de la génération du S1.

Vers 23 h 22, après l'échec de la première lecture, le chef a validé **une seconde lecture**, pendant un seul nouveau lancement chronométré.

| Essai (heure du portable) | Problème | Résultat |
|---|---|---|
| Lancement chronométré 1, 23 h 05 | collège fictif du dépôt (`solver/src/test/resources/college-fictif.json`, 38 Ko, durée ramenée à 5 s), par le tunnel, puis arrêt | réponse 202 en **75,5 s**. Le compteur `secondes` du solveur montre environ 36 s avant l'entrée dans `admettre`, puis environ 39 s dedans. Le fil de calcul ne démarre qu'à la fin, 1 s avant l'ordre d'arrêt. |
| Génération du S1, session 3, 23 h 09 | démonstration, 265 séances, 120 s | **échec**, même cause : « Service de génération injoignable » au bout des 15 s du client. Le solveur a pris le problème environ 30 s après l'envoi : l'heure exacte de l'envoi n'est pas notée. Il l'a ensuite résolu seul, pour rien : 109 pas de construction en 121 s, −120 dur / −43 souple. |
| Lancement chronométré 2, 23 h 23 | même collège fictif | réponse 202 en **4,05 s** |

**Ce que dit le journal du solveur** :

| Mesure | Valeurs relevées le 24 déc. |
|---|---|
| Vitesse d'évaluation | 232, 84 puis 198 coups par seconde selon l'essai, sur 16 processeurs logiques |
| Démarrage du solveur | de 17 s à 285 s selon le lancement |
| Priorité | `BelowNormal` : `start /belownormal` dans `lancer.cmd`, en plus de la priorité 5 de la tâche |

**Lecture de la charge** :

| Élément | Résultat |
|---|---|
| Alimentation | **sur secteur**, batterie à 98 % |
| Plan d'alimentation | « Utilisation normale » |
| Mode d'énergie sur secteur | `ded574b5-…`, sans doute « Meilleures performances » (à confirmer par Whissy) |
| Charge totale | **pas lue** : WMI refuse l'accès au compte standard joint par SSH (`Accès refusé`, 0x80041003) |
| Première lecture | restée bloquée 11 min sans rien rendre, puis arrêtée ; sans doute pour la même raison |
| Part du solveur pendant le lancement de 4 s | 5 % d'un cœur au plus, sur 5 s |

**Constat** : la lenteur va et vient (75,5 s, environ 30 s, puis 4 s pour le même petit problème). Elle ne vient ni de la batterie ni du mode d'énergie. Le solveur à priorité basse ne reçoit le processeur que quand rien d'autre ne le demande. L'explication la plus probable est donc une autre charge sur le PC à ces moments-là, mais elle n'est pas démontrée, puisque la charge totale n'a pas été lue. Rien n'a été changé sur le PC. Aucun code n'a été écrit.

## Priorité normale (23 h 30 à 23 h 40, heure du portable)

**Accord** : Whissy accepte l'essai à priorité normale (rapporté par le chef, vers 23 h 30). Pour l'essai, le processus Java du solveur en cours a été passé en `Normal`, sans toucher à `lancer.cmd` ni redémarrer, puis remis en `BelowNormal` juste après.

| Essai (heure du portable) | Priorité | Résultat |
|---|---|---|
| Génération du S1, session 4, 23 h 30 | `Normal` (processus en cours) | **réussie** : 1404 séances créées, aucun conflit, 251 non placées (217 enseignements incomplets). Calcul démarré 45 ms après réception, construction finie en 27 s (inachevée en 120 s à priorité basse), arrêt de lui-même à 48 s. **1 643 coups par seconde** (2 383 pendant la construction), contre 84 à 232. Score −173 dur / −184 souple. |

**Décision du chef** (outil de questions, vers 23 h 34) : **priorité normale en permanence**, avec l'accord de Whissy pour la durée (compris dans l'option choisie). Un calcul n'occupe qu'un cœur sur les 16 du PC, deux calculs au plus en même temps.

Fait sur le PC, dans `C:\calculs\solveur\` seulement :
- tâche `Planner-solveur` arrêtée. `schtasks /End` n'arrête pas le Java lancé par la tâche : il a été arrêté à part, par son PID ;
- copie `lancer.cmd.avant-normale`, puis `/belownormal` retiré de `lancer.cmd`, et le commentaire dit « priorite normale » ;
- tâche relancée : solveur démarré en 18,9 s, priorité `Normal`, tâche « En cours ».

| Vérification (heure du portable) | Résultat |
|---|---|
| Génération du S1, session 5, 23 h 36, solveur tout juste démarré | **réussie**, même résultat que la session 4 : 1404 séances, aucun conflit, −173 dur / −184 souple. Le client n'a pas expiré, calcul en 48 s, 1 626 coups par seconde. |

**Conclusion** : la cause était la priorité basse du solveur, qui ne recevait le processeur qu'en reste. Le plan court du délai de lancement n'est plus utile. **Retour arrière** : remettre `lancer.cmd.avant-normale` à la place de `lancer.cmd`, arrêter la tâche puis le Java, et relancer la tâche.

**À voir hors de ce chantier** : −173 en contraintes dures sur la démonstration, alors que la génération ne signale aucun conflit. Le rapport parle de 217 enseignements incomplets : c'est un sujet du moteur (MOT) ou du jeu de démonstration, pas du PC.

## Essai iPhone (24 déc., 23 h 40, au 25 déc., 0 h 59, heure du portable)

Demandé par le chef après le push. Tout se passe sur le portable et dans la base jetable ; le solveur est celui du PC (sessions de génération 4 et 5).

**Préparation** :

| Étape | Ce qui a été fait |
|---|---|
| Séances visibles | Un étudiant ne voit que les mois publiés (« Publier et envoyer », décision du 21 oct.). Publication de **décembre 2026 et janvier 2027** pour la filière IIIA, par `POST /api/agenda/edt-mensuel/publier`, avec l'administrateur fictif. |
| Courriels | Avant de publier, on a vérifié qu'aucune variable de messagerie n'existe (`.env` et environnement Windows). Les courriels aux adresses fictives sont donc seulement écrits dans le journal du serveur, et rien n'est parti. |
| Compte | `hamza.zahir128@hestim.ma`, compte fictif du seed, groupe IIIA-3B : 12 séances la semaine du 21 déc., 40 celle du 4 janv. Le premier compte essayé (`hamza.benali0`) a un groupe sans aucune séance. |
| Dépendances | Le `node_modules` de `essai-iphone\mobile` était incomplet (223 paquets, ni `expo` ni `@expo/cli`), et `npx expo` prenait un vieux `expo-cli` global. Après contrôle, ce n'est pas une jonction et il ne contient aucun lien : `npm ci` dans ce seul dossier (1407 paquets, 9 min). |
| Port de Metro | **8200** : Windows réserve les ports 8011 à 8110 sur le portable (Hyper-V ou WSL), donc 8081 aussi. Lancement par `./node_modules/.bin/expo start --lan --port 8200`, avec l'adresse Wi-Fi forcée par `REACT_NATIVE_PACKAGER_HOSTNAME` (une carte VirtualBox existe aussi). L'adresse d'API passe par `EXPO_PUBLIC_API_URL`, sans aucun fichier. |
| Pare-feu | Le chef, en administrateur : Wi-Fi passé en réseau privé, règle entrante TCP 5000 et 8200, profil privé, sous-réseau local seul. |

**Résultat** :
- l'application s'ouvre dans Expo Go (SDK 58), la connexion de l'étudiant passe, et l'emploi du temps s'affiche ;
- tous les appels de l'étudiant répondent 200 en moins d'une demi-seconde. La seule exception est `GET /api/justificatifs/absences`, en 404, et c'est voulu : VSC-03a est éteint tant que `JUSTIFICATIFS_ACTIFS` n'est pas à `true`, et il n'a pas été allumé.

**Défaut vu par le chef** : sur le calendrier de la semaine, deux séances tombent dans le même bloc, ce qui rend les informations peu lisibles.

**Diagnostic**, en lecture seule :
- `GET /api/emplois-du-temps/moi` renvoie **chaque séance deux fois** : 42 paires sur 84 séances, du 21 déc. au 10 janv. ;
- dans chaque paire, l'une est la séance en vigueur (`planifie`, génération 5, par exemple n° 1645) et l'autre son ancienne version (`annule`, génération 4, n° 241), avec le même cours, le même créneau, la même salle et le même enseignant ;
- la base ne contient aucune séance `planifie` en double sur un même créneau.

Il y a donc deux défauts, à confier hors de ce chantier, sans code dans cette session :
1. **Serveur**, publication du mois (`services/calendrier/envoiEdt.js`, `publierClasse`) : une première publication retient aussi les séances déjà annulées, qui n'ont jamais été publiées. L'étudiant reçoit alors des séances « annulées » qu'il n'a jamais vues. Proposition : à la publication, n'ajouter une séance annulée que si elle figurait dans la version publiée précédente.
2. **Téléphone**, vue semaine : une séance annulée et la séance en vigueur au même créneau partagent un bloc, sans distinction lisible. Proposition : la séance annulée en retrait (barrée, ou repliée sous la séance en vigueur), conforme à la décision du 21 oct. sur l'affichage des changements.

## Écarts avec le plan

- **Propriétaire** : le PC est celui de Whissy, pas du chef. Son accord est rapporté par le chef et noté dans l'avenant.
- **Node 22 et non 24** : la CI de `main` utilise Node 22. Node 22 est installé dans le compte standard seul, parce que le Node 24 de Whissy occupe déjà l'emplacement commun.
- **Docker** : il était déjà installé par Whissy ; il a été mis à jour. Docker Desktop ne tourne en principe que dans une session à la fois. La question de savoir si Whissy s'en sert dans sa propre session reste ouverte.
- **Lancement du solveur** (§ 3 de l'avenant) : la tâche « une fois » de l'avenant ne marche pas.
  - un processus lancé par SSH meurt à la déconnexion ;
  - une tâche interactive créée par le compte standard démarre, mais reste figée ;
  - le mode S4U est refusé, même avec le droit « tâche » ;
  - d'où la tâche au démarrage, avec mot de passe enregistré (prévue par le § 2.4 du plan d'origine). Si le mot de passe du compte change, il faut recréer la tâche.
- **Sur secteur seulement** : la tâche ne démarre pas sur batterie. Le PC de Whissy est un portable : c'est voulu.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Whissy se sert-il de Docker Desktop dans sa propre session ? | S'il ne s'en sert pas ou rarement, garder A1 (Docker dans la session du compte standard) | **tranchée** (chef, vers 22 h 37) : non ou rarement, A1 est gardée |
| 2 | Combien de cœurs donner aux bancs ? Le PC a 16 processeurs logiques. | Jusqu'à 12 fils de calcul pour les bancs, en gardant 4 cœurs pour Whissy ; plusieurs calculs en parallèle plutôt que plus de fils par calcul (P1 est sortie NON FAVORABLE ce soir) | au chef et à l'équipe 3 « Solveur » |
| 3 | Les mesures de MOT-14 passent-elles du serveur de production à ce PC ? | Oui, plus aucun banc long sur la production (proposition 4 du plan d'origine) | au chef |
| 4 | Le commit `a45613cd` contient le nom du compte standard (corrigé dans cette fiche). Faut-il réécrire l'historique avant le push ? | Non : c'est un nom générique, sans adresse ni secret. La branche est d'ailleurs déjà sur GitHub. | au chef |
| 5 | Le solveur du PC met environ 80 s à accepter un problème, alors que le client du backend abandonne au bout de 15 s. Que faire ? | Un plan court à part : un délai propre au lancement d'un calcul (`POST /timetables`), réglable par une variable d'environnement et plus long que 15 s par défaut, avec son test de régression. Les autres appels gardent 15 s. | **tranchée** (chef, vers 23 h 02) : diagnostiquer d'abord, pas de code ; le plan court seulement si la cause ne se corrige pas sur le PC |
| 6 | Peut-on regarder sur le PC, hors de `C:\calculs\`, la charge du processeur et l'alimentation (secteur ou batterie, mode d'énergie) pendant un calcul ? C'est pour comprendre la lenteur : 80 s d'acceptation, construction deux fois plus lente qu'au premier essai. | Oui, en lecture seule, pendant un seul essai et sans lister les processus de Whissy. Il faut l'accord de Whissy, rapporté par le chef. | **tranchée** (chef, vers 23 h 02) : Whissy est d'accord ; une seconde lecture validée vers 23 h 22. Faite : la charge totale n'a pas pu être lue (§ « Diagnostic de la lenteur ») |
| 7 | La lenteur va et vient (75,5 s, environ 30 s, 4 s) et la charge totale ne se lit pas par SSH. Comment trouver la cause ? | Whissy regarde lui-même le Gestionnaire des tâches pendant un essai, et dit ce qui prend le processeur : ainsi aucune session ne voit ses processus. Puis, avec son accord, **un essai à priorité normale** : on retire `/belownormal` de `lancer.cmd` le temps d'un lancement, puis on remet la priorité basse. Si le lancement passe sous 15 s, la cause est trouvée. | **tranchée** : Whissy accepte l'essai (chef, vers 23 h 30) ; essai réussi, puis priorité normale en permanence (chef, vers 23 h 34) |
| 8 | Si la cause ne se corrige pas sur le PC (par exemple, si Whissy se sert de son PC pendant les calculs), écrit-on le plan court du délai de lancement ? | Oui : une variable `SOLVER_DELAI_LANCEMENT_MS` pour le seul `POST /timetables`, **15 s par défaut** (la production ne change pas), 180 s dans le `.env` de l'essai seulement, avec son test de régression ; plan visé avant tout code | **sans objet** : la priorité normale règle la cause |

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : second PC de calcul → **installé** (accès, outils, solveur au démarrage, tunnel et jeton vérifiés, solveur en priorité normale) ; **la génération d'essai du S1 passe** par le solveur du PC (1404 séances, aucun conflit). Restent ensuite l'intégration et les parcours sur le PC, puis le premier banc.
- **Le coordinateur doit inscrire dans `decisions.md`** :
  - le visa de l'avenant 1 (24 déc., 18 h 47) ;
  - l'accord du propriétaire du PC ;
  - le choix « cette session continue » après la session en double (chef, 24 déc.), puis de nouveau vers 22 h 37 pour la session de reprise ;
  - la réponse à la question 1 : Docker Desktop reste dans la session du compte standard (A1) ;
  - les réponses aux questions 5 et 6 (chef, vers 23 h 02) : diagnostiquer d'abord, sans code ; lecture seule de la charge acceptée par Whissy, pour un essai, puis une seconde lecture validée vers 23 h 22 ;
  - la question 7 : Whissy accepte l'essai à priorité normale (chef, vers 23 h 30), puis le chef choisit la priorité normale en permanence, avec l'accord de Whissy pour la durée (vers 23 h 34).
- **Sur le PC** : `lancer.cmd` sans `/belownormal`, sa copie `lancer.cmd.avant-normale` à côté ; le solveur tourne par la tâche, en priorité normale.
- **Base jetable de l'essai** : les sessions de génération 2 et 3 sont en échec, les 4 et 5 réussies. Décembre 2026 et janvier 2027 sont publiés pour la filière IIIA.
- **Le coordinateur doit confier** les deux défauts du § « Essai iPhone » : la publication qui retient des séances annulées jamais publiées (serveur), et la vue semaine du téléphone (application mobile).
- **Sur le portable** :
  - Metro est arrêté ;
  - le serveur de l'essai (port 5000) et le tunnel SSH 18080 s'arrêtent avec cette session ;
  - le conteneur `planner_essai_iphone` reste en marche ;
  - **à faire par le chef**, en administrateur : retirer la règle du pare-feu « Planner essai iPhone (5000, 8200) » et remettre le Wi-Fi en réseau public.

## Reste à faire, dans l'ordre

1. ~~Rouvrir le tunnel, relancer le serveur de l'essai iPhone, puis relancer la génération de la démonstration.~~ Fait à la reprise du soir : la génération échoue toujours, parce que le solveur met environ 80 s à accepter le problème. Diagnostic fait ensuite (questions 5 et 6) : la lenteur va et vient, et la charge totale ne se lit pas par SSH. Puis essai à priorité normale (question 7) : la génération du S1 passe, et la priorité normale est gardée. **Fini.**
2. ~~Essai iPhone du chef.~~ **Fait** le 25 déc. : l'emploi du temps s'affiche. Il reste deux défauts, à confier par le coordinateur (§ « Essai iPhone »).
3. Sur le PC : une suite d'intégration (base MySQL jetable sur `127.0.0.1`), puis les parcours ; comparer au portable sur le même commit (vérifications 9 et 10).
4. Premier banc court (EDT-03 à 960 étudiants), puis répondre aux questions 2 et 3 avec l'équipe 3 « Solveur ».
5. Vérifier la connexion par Tailscale depuis un autre réseau (partage de connexion du téléphone).

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\exp-second-pc-avenant" push origin chore/exp-second-pc-avenant
```

La PR #672 existe déjà ; le push la met à jour.

## Prompt de reprise

```text
Tu reprends la mise en place du second PC de calcul (chantier EXP), sur la branche
chore/exp-second-pc-avenant, dans le dossier ..\travaux-planner\exp-second-pc-avenant.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/exploitation/exp-second-pc-calculs.md, son avenant
docs/conception/exploitation/exp-second-pc-avenant-1.md (visé le 24 déc.) et cette fiche
(docs/sessions/2026-12-24-chore-exp-second-pc-avenant.md).
Le PC appartient à Whissy (accord rapporté par le chef). On le joint depuis le portable
avec l'alias SSH pc-calcul : clé dédiée, via l'agent SSH de Windows. Utilise
C:\Windows\System32\OpenSSH\ssh.exe et non le ssh de Git Bash. Pour les scripts, passe
par powershell -EncodedCommand. Son adresse, ses comptes et son jeton restent hors du
dépôt.
Fait : accès par clé seule sur Tailscale ; outils ; clone ; solveur lancé par la tâche
Planner-solveur au démarrage, sur 127.0.0.1:8080, démarrage en 17 s ; tunnel 18080 et
jeton vérifiés. La génération du S1 de la démonstration passe par le solveur du PC depuis
que le solveur tourne en priorité normale (chef, 24 déc., avec l'accord de Whissy) :
/belownormal retiré de lancer.cmd (copie lancer.cmd.avant-normale), 1 600 coups par
seconde au lieu de 84 à 232, calcul accepté en moins d'une seconde. Le plan court du délai
de lancement est sans objet. schtasks /End n'arrête pas le Java de la tâche : l'arrêter à
part, par son PID.
Docker Desktop reste dans la session du compte standard (A1, chef).
Pièges : un processus lancé par SSH meurt à la déconnexion ; une tâche interactive reste
figée ; le PC ne lance la tâche que sur secteur ; le PC affiche l'heure du Maroc, le
portable UTC ; ne rien lire hors de C:\calculs\ sur le PC (l'accord de Whissy pour la
charge ne valait que pour deux essais du 24 déc.) ; WMI refusé par SSH.
Reste : l'intégration et les parcours sur le PC, le banc
court d'EDT-03 et la vérification depuis un autre réseau. Pour l'essai : tunnel
(ssh -N -L 18080:127.0.0.1:8080 pc-calcul), backend de l'essai
(..\travaux-planner\essai-iphone\backend, node server.js, base jetable sur le port 3390,
admin fictif du seed, en-tête X-Client: mobile, jeton dans access_token), génération du S1
par POST /api/generation-automatique/generer (id_periode 1).
Questions en attente : cœurs donnés aux bancs, mesures MOT-14 sur ce PC plutôt que sur la
production, historique de a45613cd. Essai iPhone fait le 25 déc. (Metro sur le port 8200, Windows
réserve 8011-8110) ; deux défauts à confier : publication qui retient des séances annulées
jamais publiées, et vue semaine du téléphone (§ « Essai iPhone »).
Règles : rien sur le PC sans l'accord du chef ; pas de code hors du plan validé ;
questions avant toute supposition ; fiche de session à jour en fin de session ;
suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
