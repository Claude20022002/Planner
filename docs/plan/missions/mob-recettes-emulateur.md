# Mission · Recettes du mobile sur l'émulateur (R1, R2, R3)

| | |
|---|---|
| État | ouverte ; une recette à la fois, dans l'ordre R1, R3, R2 (26 déc., 15 h 15) |
| Agent | une session Claude de Cursor par recette |
| Modèle recommandé | Opus |
| Attribuée le | 2026-12-26, par la coordination de Cursor ; cap du chef du 25 déc. 10 h 25 |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md) |

## Les trois recettes

| N° | Contenu | Dossier de l'application lancée | Où s'écrit le résultat |
|---|---|---|---|
| **R1** | L1 (Mon service), L2 (supports et questions), L5 (quiz et formulaires), dans une seule séance d'émulateur | `mob-23-l2-mon-service` | la fiche de session de chaque lot, dans son dossier : `mob-23-l2-mon-service`, `mob-16-3-4-supports-questions` (`doc/mob-16-3-4-fiche`), `mob-16-6-quiz` (`doc/mob-16-6-recette`) |
| **R2** | L4 (devoirs, copies et projets), par la session de L4 | `mob-16-5-devoirs-projets` | la fiche de L4 |
| **R3** | MOB-20 (accessibilité, C1 à C4 d'abord) et la preuve du chiffrement de #579 | aucune : l'APK de `..\travaux-planner\apk\` | la grille `docs/recette/mob-20-accessibilite.md` et la fiche de MOB-20, dans `mob-20-accessibilite` |

R1 réunit trois lots parce que Metro, le serveur et l'émulateur sont ce qui coûte le plus de mémoire : on ne les lance qu'une fois. La branche de L1 fusionne `main` sans conflit (simulé le 26 déc. sur `a613c75a`) et contient alors les trois lots.

## Avant de lancer quoi que ce soit

1. **Verrou** : `..\travaux-planner\verrou-tests.txt`. Ajouter sa ligne, attendre son tour, supprimer sa seule ligne en rendant.
2. **Mémoire** : le poste a redémarré le 26 déc. à 11 h 13 ; Docker, l'émulateur et Metro sont arrêtés. Démarrer dans cet ordre et relever la mémoire physique libre après chaque étape : Docker (R1 et R2), l'émulateur `hestim_pixel`, puis Metro. **Moins de 1,5 Go libre juste avant Metro : ne pas le lancer**, le dire au chef et à la coordination. N'arrêter que ce qu'on a lancé.
3. **Base de démo** (R1 et R2) : `planner_mobabc_mysql` et son MinIO, dans Docker, seulement ceux-là. MySQL répond sur `127.0.0.1:3341`, MinIO sur 9000 ; le serveur se lance par `node server.js` depuis `backend/` du dossier, sur le port 5000.
4. **Metro** : port 8195 (Windows réserve 8011 à 8110), `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000 CI=1 npx expo start --port 8195 --go`, `adb reverse tcp:8195 tcp:8195`. Construire le paquet depuis le poste avant d'ouvrir Expo Go.

## Règles communes

- Relever les valeurs d'origine de l'émulateur au début, les remettre et les relire à la fin : taille, densité 420, `font_scale` 1.0, animations, TalkBack éteint, thème clair.
- 320 dp : densité 540. 200 % : `font_scale` 2.0. Captures en français, et en anglais pour les écrans neufs.
- Captures sans personne réelle, sans nom, logo ni adresse d'école ; chaque PNG est regardé avant le commit.
- Tout ce qu'on crée ou change dans la base de démo est noté, puis remis.
- **Aucun correctif pendant la recette.** Un défaut se note avec sa gravité (bloquant, majeur, mineur), le fichier en cause et une correction proposée. La coordination décide de la suite.
- Écrire ce qui n'a pas été passé, et pourquoi.

## R1 · Ce qui se vérifie

- **L1** : tuile « Mon service » depuis Applications ; accepter un service, en refuser un avec motif ; ajouter puis supprimer une déclaration ; absence sur une période ; Reports ; hors réseau, l'écran le dit et n'envoie rien. Compléter les points 2, 12 et 14 de la grille de relecture de la fiche.
- **L2** : dépôt d'un lien et d'un fichier dans « TP », avec le reçu ; une question d'étudiant, la réponse de l'enseignant, puis la réponse vue par l'étudiant ; mode avion pendant l'envoi ; la barre des cinq parties à 320 dp et à 200 %. Données prévues et remise : fiche de L2, « État laissé » (mot de passe de démo et `questions_classe_eligibles` remis à la fin). Relire les deux textes de la question 8.
- **L5** : Mes quiz, un QCM à la main, l'ouverture d'une passation, sa synthèse, un formulaire à un groupe. Génération par l'IA sur un sujet, puis sur un support de démo : seulement si le serveur local a déjà une clé. Sinon, écrire « non passée » et ne pas en demander.

## R2 · Ce qui se vérifie

`DEVOIRS_FICHIER_ACTIFS` allumé **dans le dossier seulement**, jamais commité : remis à l'état d'origine et vérifié par `git status` avant de rendre. Créer un devoir, joindre l'énoncé, le publier ; ouvrir une copie dans l'aperçu ; noter sur 20 avec un commentaire ; noter un rendu papier ; créer un projet en brouillon dans sa portée, le publier, voir les livrables d'un jalon.

## R3 · Ce qui se vérifie

- **Avant** : relire l'empreinte de l'APK (`LISEZMOI.txt`). L'APK contient `main` 73aa3286 et #579 à `261ce08c`. Elle ne contient pas le correctif N1 : la ligne N1 attend une autre APK.
- **MOB-20** : reprendre à T0 selon la fiche ; TalkBack par la méthode de la fiche (événements bruts, annonces dans `logcat`). C1 à C4 d'abord, puis 200 % et 320 dp. Le chef tape lui-même l'adresse et les mots de passe.
- **#579**, avec le compte enseignant fictif : préparer un appel hors ligne, couper le réseau, saisir, constater l'absence de « coffre absent » (le coffre refuse de s'ouvrir si `PRAGMA cipher_version` ne répond pas, `coffre.js:34-35`), rétablir le réseau, constater l'envoi avec l'heure de la saisie.
- **#579, le fichier lui-même** : `adb root` sur l'émulateur, trouver `iplanner-appels.db` dans les données de `fr.iplanner.app`, lire ses **16 premiers octets** seulement. Une base en clair commence par `SQLite format 3` ; une base chiffrée, non. Ne pas copier la base hors de l'émulateur. Puis `adb unroot`.
- Le numéro de version de SQLCipher demandé au § 12.4 du plan de MOB-08 n'est pas lisible sans une APK de diagnostic : écrire qu'il manque. Le chef, qui fusionne #579, dit si la preuve lui suffit.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-26 | mission ouverte | — |
| 2026-12-26 | ordre changé : **R3, R1, R2** (R3 n'a besoin ni de Docker ni de Metro). La preuve de l'envoi de #579 demande deux séances du jour pour l'enseignant fictif, publiées, à l'appel jamais ouvert. Préparation de R1 acceptée (`78e317e0`) | en attente du verrou, de la mémoire et des séances |
| 2026-12-26 | préparations de R1 (`170868ba`) et de R2 acceptées. Serveur de démo lancé avec `PUSH_DISABLED=true`, bloc « Envois sortants » lu avant toute écriture. R2 : l'énoncé et la copie s'ouvrent par une modification locale jamais commitée (lien `http` de l'émulateur), notés « passés avec une modification locale » ; l'ouverture en `https` reste à voir sur l'installation d'essai | en attente du verrou, de la mémoire et des séances |
| 2026-12-26 | verrou de tests vidé avec l'accord du chef. Ordre changé : **R1, R3, R2**, car R3 attend les séances du jour. Signal donné à R1 à 15 h 15 | R1 en cours |
