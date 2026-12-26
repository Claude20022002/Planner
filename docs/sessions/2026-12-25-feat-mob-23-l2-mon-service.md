# Session du 2026-12-25 · MOB-23 lot 2 · `feat/mob-23-l2-mon-service`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session de Cursor |
| Chantier | MOB · bloc D · feuille de route `mob-cap-finir-application.md`, lot L1 |
| Dossier de travail | `..\travaux-planner\mob-23-l2-mon-service` |
| Dernier commit | voir `git log` : cette fiche est le dernier commit de la session |

## Objectif de la session

Donner à l'enseignant « Mon service » sur le téléphone : les services qu'on lui propose (accepter, refuser), ses disponibilités et ses vœux, avec les mêmes règles et les mêmes refus que le site.

## Plan

[mob-23-l2-mon-service.md](../conception/application/mob-23-l2-mon-service.md), visé par la coordination de Cursor le 25 déc. vers 11 h 27 : Q1 à Q8 retenues, Q9 autorisée (une ligne dans `navigation/textes.js`, `navigation/logosModules.js` et `__tests__/rubriques-enseignant.test.js`), Q10 reformulée.

Les deux commits du plan ont été réunis en un seul (`git reset --soft 9af441bb`, accord du chef du 25 déc. vers 11 h 30, donné aussi dans cette session) : le premier décrivait en clair deux écarts du serveur, transmis depuis à la coordination.

## Fait

- `7662aa6b8` : plan court, visé.
- `da25e3cc7` : code. Tuile « Mon service » dans Mon travail ; `app/service/index.jsx` (onglets Services, Disponibilités, Reports), `app/service/disponibilite.jsx` (nouvelle déclaration), `app/service/absence.jsx` (absence sur une période) ; `enseignant/service/` : `api.js`, `regles.js`, `textes.js`, `CarteService.jsx`, `FeuilleRefus.jsx`, `PartieServices.jsx`, `PartieDisponibilites.jsx`, `PartieReports.jsx`. Fichiers de 30 à 171 lignes.
- `3bec657a6` : tests `service-regles`, `service-ecrans`, `disponibilites-ecrans` ; tuile ajoutée à `rubriques-enseignant.test.js` ; ligne du lot dans `MOB-application.md`.
- `24d921865` : heures et dates par `quand.js` (`deA`, `duAu`, `jour`), sans point médian ni capitales (leçon de la CI de #692).
- `73346e927` : fusion de main (MOB-23 lot 5 et MOB-16 lot 6 arrivés). Conflits sur `i18n.js`, `logosModules.js`, `rubriquesEnseignant.js` et `rubriques-enseignant.test.js` : les deux côtés gardés. Ordre des tuiles : classes, direct, quiz, formulaires, service, documents, bibliotheque.
- `40a86b3aa` (26 déc., session de la recette R1) : fusion de main à `a613c75a` (lots 3, 4 et 5a de MOB-16), sans conflit. Aucun test relancé après cette fusion.
- Aucun changement du serveur, aucune migration.

Écarts au plan, tous dans le périmètre :

- Les textes de l'écran sont dans `enseignant/service/textes.js` (comme `enseignant/seance/textes.js`) ; `i18n.js` ne reçoit que le titre et l'aide de la tuile (`app.rubriques.service`).
- Le client du téléphone ne garde que le `message` du serveur (« Erreur de validation »), pas son `error`, plus précis : l'écran dit le refus par son statut (400, 403, 404, 429), avec une phrase qui dit quoi faire.

## Vérifié

- Jest ciblé, `--runInBand`, hors verrou (accord de la coordination) :
  - `service-regles` et `rubriques-enseignant` : 20 sur 20 ;
  - `service-ecrans` : 8 sur 8 (accepter part une fois, refus exige le motif avant tout appel, 400 affiché et motif gardé, hors ligne rien ne part, ouverture hors ligne, anglais) ;
  - `disponibilites-ecrans` : 6 sur 6 (liste, suppression confirmée, 403, Reports, nouvelle déclaration et son corps, absence et son reçu) ;
  - les suites qui parcourent `src/` (échelle, unslop, appuis, couleurs, imports, onglets, feuille Applications, etc.) avec les miennes : 24 suites, 284 tests, verts après deux corrections (`py-0.5` hors de l'échelle ; le mot « serveur » dans un texte).
- Échec sans le code, montré une fois : `src/enseignant/service` écarté, `service-regles` tombe sur `Cannot find module '../src/enseignant/service/regles'`.
- ESLint : sources sans erreur. Les tests ont des `no-undef` sur `test` et `expect`, comme `rubriques-enseignant.test.js` déjà sur main (14) : configuration du linter, hors lot.
- La suite Jest complète et la CI restent à passer (la suite complète se prend sous le verrou).
- Après la fusion de main : 13 suites ciblées et de règles, 95 tests sur 95.
- **Recette à l'émulateur : pas faite.** J'ai tenu le verrou de 13 h 14 à environ 15 h 30 et fait trois essais. Metro est mort par manque de mémoire (« Fatal process out of memory »), avec 97 à 600 Mo libres. Le verrou est rendu ; une ligne d'attente est en fin de file. Il faut environ 1,5 Go libres pour Metro.
- Ce qui a tourné pendant l'essai : le serveur de main sur `planner_mobabc` (127.0.0.1:3341, MinIO 9000), lancé depuis ce dossier. La montée de schéma a été acceptée par la coordination ; 4 migrations ont été appliquées : 0125-mode-affichage-resultats, 0126-signatures-annonces, 0128-fiche-enseignant, 0129-demandes-documents-enseignants. Rien d'autre n'a changé dans la base : aucun service accepté ou refusé, aucune déclaration, aucun mot de passe.
- Pièges du poste : le port 8095 est réservé par Windows (plage 8011 à 8110 depuis le redémarrage de Docker), donc Metro tourne sur 8195 (`adb reverse tcp:8195 tcp:8195`, `exp://127.0.0.1:8195`). `node_modules` de mob-ab-c n'a pas `qrcode` (lot 1), et celui de mob-23-l1 est tronqué.

## Grille de relecture (regles-interface.md, § 9)

1. Oui : par onglet, une action principale (Accepter ; Déclarer ; aucune pour Reports, lu seul).
2. Sans objet sur le téléphone ; ordre de lecture suivi par TalkBack à vérifier à la recette.
3. Sans objet (pas de web) ; rôles posés : `tablist`, `tab`, `radiogroup`, `radio`, `button`, `header`.
4. Oui : la corbeille se nomme « Supprimer la déclaration du Lundi de 8 h à 10 h » (par `deA` de quand.js) ; « Indisponible » et les vœux sont écrits, pas seulement colorés.
5. Oui : 48 dp (`min-h-12`) pour chaque bouton.
6. Oui : aucune action par glissement ; la feuille se ferme aussi par son bouton.
7. Supprimer est confirmé, avec les verbes « Supprimer » et « Annuler ». Accepter part sans confirmation, comme le site.
8. Oui : chargement, hors connexion avec « Réessayer », échec, vide (texte selon le statut pour les déclarations).
9. Oui : chaque refus dit quoi faire ; motif et saisie gardés si l'envoi échoue.
10. Oui : textes du site, français et anglais ; tests unslop verts.
11. Indicateur dans le bouton pendant l'envoi ; pas d'envoi long (pas de fichier).
12. À vérifier à la recette : boutons empilés sous 360 dp ou texte à 150 % et plus.
13. Oui : aucune propriété gauche ou droite dans le diff (vérifié par recherche).
14. Pas de mesure : à écrire à la recette.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q1 à Q10 | voir le plan, § 3 | coordination, 25 déc. vers 11 h 27 | tranchées |

## État laissé

- État de la fonction, pour `suivi.md` (la coordination le reporte) : MOB-23 lot 2 → codé et testé, main fusionnée, PR #694 en brouillon ; recette à l'émulateur attendue (mémoire du poste).
- Chantier MOB (feuille de route du 25 déc.) : L1 codé ; restent L2 à L5 chez les autres sessions, L6 en relecture.
- Deux jonctions à retirer avant `git worktree remove` : `mobile/node_modules` vers `..\mob-03-image-lancement-court\mobile\node_modules` (complet, avec `qrcode`), et `backend/node_modules` vers `..\mob-ab-c\backend\node_modules`. `backend/.env` est copié de mob-ab-c et ignoré par git.

## Reste à faire, dans l'ordre

1. Recette sous le verrou, quand le poste a environ 1,5 Go libres : serveur depuis `backend/` (port 5000) avec la commande de « Avant le premier écran », point 4, jamais `node server.js` seul, Metro `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000 CI=1 npx expo start --port 8195 --go`. Construire le paquet depuis le poste avant d'ouvrir Expo Go, sinon le téléphone abandonne. Compte enseignant de la démo, tuile ouverte depuis Applications, accepter et refuser un service, ajouter puis supprimer une déclaration, absence, hors réseau ; captures à 320 dp et à 200 %, sans donnée réelle.
2. Compléter « Vérifié » et la grille (points 2, 12, 14) dans cette fiche.
3. Message à la coordination avec le SHA final ; elle relit et pousse.

## Préparation de la recette R1 (26 déc.)

Une seule séance d'émulateur pour L1, L2 et L5, depuis ce dossier. Ordre fixé par la coordination : N1, R3, **R1**, R2. Rien n'est lancé avant son signal. Tout ce qui suit vient de la lecture du code : la base n'a pas été ouverte, les points « à lire » restent à constater.

### Essai du 26 déc., 15 h 17 à 15 h 25 : arrêté avant Metro

Aucune des 18 étapes n'est passée. Ni le serveur ni Metro n'ont été lancés.

| Moment | Mémoire libre |
|---|---|
| 15 h 16, avant Docker | 2,26 Go |
| Docker et les deux conteneurs, juste après la copie de la base | 0,20 Go (la machine de Docker occupe 3,4 Go, dont 2,6 Go de cache disque) |
| Cache de cette machine vidé | 1,95 Go |
| Émulateur démarré (`-memory 1536 -no-window -no-audio -no-snapshot`) | 0,27 Go |
| Cache vidé de nouveau, cinq mesures en une minute | 0,79 à 0,91 Go, sous le seuil de 1,5 Go |
| 15 h 24, tout arrêté | 4,47 Go |

L'émulateur occupe environ 2,8 Go sur le poste, même réglé à 1,5 Go. La base n'a pas changé : deux `mysqldump`, au début et à la fin, identiques à l'octet près, puis supprimés. L'émulateur est resté à ses valeurs d'origine (1080 × 2400, densité 420, `font_scale` 1.0, animations 1.0, 1.0 et non réglée, TalkBack éteint, thème clair, mode avion éteint).

À savoir pour la reprise :

- vider le cache de la machine de Docker après la copie de la base : `wsl.exe -d docker-desktop -- sh -c 'sync; echo 3 > /proc/sys/vm/drop_caches'` ;
- les données de MinIO sont dans son conteneur sous `C:/Program Files/Git/data`, et ce conteneur n'a ni `find` ni `grep` : lister le seau avec `ls -R`.

### Avant le premier écran

1. Prendre le verrou, puis relever la mémoire libre avant Docker, après Docker, après l'émulateur. Moins de 1,5 Go juste avant Metro : ne pas le lancer.
2. Relever les valeurs de l'émulateur : taille, densité, `font_scale`, trois échelles d'animation, TalkBack, thème, mode avion.
3. Copier la base **avant de démarrer le serveur** (il peut migrer et journaliser) : `mysqldump` de `planner_mobabc` dans `..\travaux-planner\hors-depot\recette-r1\`, jamais dans le dépôt. Lister aussi les objets du seau MinIO `planner`.
4. Lancer le serveur **sans envoi sortant**, depuis `backend/`, sans toucher au `.env` :

   ```bash
   PUSH_DISABLED=true S3_ADRESSE_PUBLIQUE=http://10.0.2.2:9000 node server.js
   ```

   `PUSH_DISABLED` n'est pas dans le `.env`. Sans lui, chaque notification créée part chez Expo vers les jetons de la base, donc peut-être vers de vrais téléphones (`services/push.js`). Une variable déjà posée n'est pas remplacée par `dotenv`.
5. **Avant toute écriture**, lire le bloc « Envois sortants » du démarrage. Il doit dire « push : désactivé » et « courriel : désactivé » (attendu ici : « désactivé (écrit dans le journal) », car aucun compte de courriel n'est réglé). Sinon : arrêter ce serveur et prévenir la coordination. À refaire à chaque relance du serveur.
6. Lire et noter les réglages dont la recette dépend, puis les lignes à changer (tableau « Données »).

### Fichiers : aucun écran de R1 n'en ouvre un

L'aperçu exige un lien en `https` (`mobile/src/apercu/charge.js:49`), et le MinIO local signe en `http` : un fichier ne s'y ouvrira pas. Lu dans le code, étape par étape :

- étape 9 : le dépôt va du téléphone au serveur, puis du serveur à MinIO ; il ne passe pas par un lien signé. La liste des supports de l'enseignant (`ListeSupports.jsx`) n'a rien à toucher : elle montre le titre, l'état et les lecteurs ;
- étape 16 : l'envoi d'un support à l'IA lit un lien signé, sans ce contrôle, mais il n'est pas passé, faute de clé ;
- les autres étapes n'ont pas de fichier.

Le seul chemin voisin est l'onglet Fil de la classe (`PartieFil.jsx`), qui ouvre un support dans l'aperçu. Il est hors de R1 : dans la barre des cinq parties, il se regarde sans ouvrir de fichier. **Aucune modification locale n'est donc faite** à `charge.js`. L'ouverture d'un support dans l'aperçu s'écrit « non passée ». Si la coordination la veut, elle a donné son accord pour le préfixe exact `http://10.0.2.2:9000/` à la ligne 49 : dans ce dossier seulement, build de développement, jamais commité, `git restore` à la fin, `git status` vide montré, et le résultat noté « passée avec une modification locale ».

### Ordre des écrans

Compte : enseignant 765, sauf mention contraire. À chaque écran : la vue normale en français, puis 320 dp (densité 540), puis 200 % (`font_scale` 2.0, densité 420) ; en anglais pour les écrans neufs.

| N° | Lot | Écran | Gestes et résultat attendu |
|---|---|---|---|
| 1 | L1 | Applications, tuile « Mon service » | la tuile est dans Mon travail et ouvre l'onglet Services |
| 2 | L1 | Services | charge et sections ; accepter le service A : « accepté », il change de section |
| 3 | L1 | Refus du service B | sans motif, rien ne part ; avec un motif, il passe dans Refusés avec ce motif |
| 4 | L1 | Disponibilités, Déclarer | contrôle des champs vides ; une déclaration ajoutée se voit dans la liste |
| 5 | L1 | Suppression | Annuler garde la ligne ; Supprimer l'enlève |
| 6 | L1 | Déclarer une absence | motif exigé ; reçu avec le nombre de séances |
| 7 | L1 | Reports | liste lue seule, ou son texte vide |
| 8 | L1 | Hors réseau | mode avion : les trois onglets, un envoi essayé ; l'écran le dit et la base ne change pas |
| 9 | L2 | Mes classes, cours 23 et groupe 10, Supports | un lien, puis un petit PDF fictif dans « TP » : reçu « Support publié dans « TP ». » |
| 10 | L2 | Barre des cinq parties | capture à 320 dp et à 200 % : « Questions » s'atteint en faisant défiler |
| 11 | L2 | Questions, côté étudiant | l'étudiant pose une question, puis on revient au compte enseignant |
| 12 | L2 | Répondre | champ vide refusé ; mode avion pendant l'envoi : texte gardé, rien n'est créé ; réseau rétabli : « Réponse publiée. », une seule réponse en base |
| 13 | L5 | Mes quiz, Nouveau QCM | un quiz et deux questions écrites à la main |
| 14 | L5 | Ouvrir une passation | fermeture dans 1 h, groupe 10 ; le code s'affiche |
| 15 | L5 | Formulaires | un formulaire de deux choix au groupe 10 ; statistiques cachées sous trois réponses ; clôture |
| 16 | L5 | Générer avec l'IA | `IA_CLE` est vide dans `backend/.env` : lire ce que dit l'écran, noter la génération « non passée », ne pas demander de clé |
| 17 | L2, L5 | Compte étudiant | il lit la réponse de l'enseignant (12) et rend une copie du quiz (14) |
| 18 | L5 | Synthèse, retour au compte enseignant | une copie comptée, moyenne, analyse par question, aucun nom ; puis fermer la passation |

Les changements de compte sont groupés : enseignant (1 à 10), étudiant (11), enseignant (12 à 16), étudiant (17), enseignant (18).

### Données et remise en état

Chaque création porte le préfixe « Recette R1 ». Les identifiants créés sont notés au fur et à mesure ; la remise en état ne vise que ces identifiants.

| Donnée | À faire avant | Remise en état |
|---|---|---|
| `Users` 765 | noter le hash, poser un mot de passe temporaire (accord donné, fiche de L2) | remettre le hash noté |
| Compte étudiant du groupe 10 | à lire : le 763 en fait-il partie (`Appartenir`) ? Son mot de passe ne m'est pas connu : **question R1-1** | remettre le hash noté, s'il a été changé |
| `Groupes.questions_classe_eligibles` | le groupe 10 **et tous ses sous-groupes** à 1 : `droits.js` exige toute la descendance | remettre la valeur notée, groupe par groupe |
| `questions_classe_actives`, `sondages_actifs` (`ConfigurationEtablissement`) | à lire ; s'ils sont éteints : **question R1-2** | remettre la valeur notée |
| `EnseignementEnseignants` de 765 | à lire : il faut deux services « proposé » (A et B). S'il en manque : **question R1-3** | remettre `statut_service` et `motif_refus` notés, et `updatedAt` |
| `Disponibilites` : une déclaration | rien | supprimée à l'étape 5 ; vérifier |
| `Disponibilites` : l'absence | choisir une journée. Le serveur écrit **une ligne par créneau de l'école**, pas une seule | supprimer les lignes de 765 dont la raison est « Absence : Recette R1 » |
| `Notifications` | le refus prévient les responsables de la filière, ou les administrateurs s'il n'y en a pas ; l'absence prévient les administrateurs si une séance est touchée ; le formulaire prévient les étudiants de la classe | supprimer celles créées pendant la recette, par identifiant |
| `SupportsCours` et l'objet MinIO | rien | retirer les deux supports par `DELETE /api/supports-cours/:id`, qui s'occupe aussi du fichier ; vérifier le seau |
| `QuestionsClasse`, `ReponsesQuestionClasse` | rien | supprimer la réponse, puis la question |
| `Questionnaires`, `QuestionsQuestionnaire`, `SessionsQuiz`, `TentativesQuiz` | rien | par SQL, de la copie vers le quiz : l'API refuse (409) de supprimer une passation qui a une copie |
| `Sondages`, `SondagesChoix` | rien | supprimer le formulaire ; ses choix suivent |
| `AuthSessions`, `JournalSecurite`, `CompteursDebit`, `PushTokens`, `LecturesSupportsCours` | rien | supprimer les lignes nées pendant la recette |

Contrôle final : arrêter le serveur, refaire un `mysqldump`, le comparer au premier. Seuls les compteurs `AUTO_INCREMENT` peuvent différer ; tout autre écart est corrigé ou écrit ici. Les deux copies contiennent des hash : elles restent hors du dépôt et de tout dossier synchronisé, et ne sont supprimées que si la comparaison est sans écart. S'il reste un écart, elles sont gardées et la coordination est prévenue. Puis émulateur remis et relu, Metro, serveur, émulateur et conteneurs lancés pour R1 arrêtés, verrou rendu.

### Questions, tranchées par la coordination le 26 déc.

Pour la base de démo locale `planner_mobabc` seulement.

| N° | Question | Réponse | État |
|---|---|---|---|
| R1-1 | L'accord sur le mot de passe temporaire ne nomme que l'enseignant 765. Vaut-il pour l'étudiant fictif du groupe 10 ? | Oui, si la base montre que le compte est fictif (nom et adresse inventés). Un doute : prendre un autre compte ou s'arrêter. Les deux hash d'origine sont remis et relus | tranchée |
| R1-2 | Si les questions de classe ou les formulaires sont éteints pour l'école de démo, puis-je les allumer ? | Oui, valeur d'origine notée avant et remise après | tranchée |
| R1-3 | Si 765 a moins de deux services « proposé », puis-je en repasser deux à « proposé » par SQL ? | Oui, identifiants et statuts d'origine notés avant, puis remis | tranchée |

## Commandes pour le chef de projet

La coordination relit et pousse (droit délégué). À défaut :

```powershell
git -C "..\travaux-planner\mob-23-l2-mon-service" push -u origin feat/mob-23-l2-mon-service
gh pr create --base main --head feat/mob-23-l2-mon-service --title "MOB-23 lot 2 : Mon service de l'enseignant sur le téléphone" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-23 lot 2 (Mon service de l'enseignant sur le téléphone) du chantier MOB, sur la branche
feat/mob-23-l2-mon-service, dans le dossier ..\travaux-planner\mob-23-l2-mon-service.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-23-l2-mon-service.md et cette fiche
(docs/sessions/2026-12-25-feat-mob-23-l2-mon-service.md).
Fait : plan visé (7662aa6b), code (da25e3cc), tests (3bec657a), quand.js (24d92186), fusion de main (73346e92) ;
Jest ciblé vert (95 tests). La recette a échoué faute de mémoire : voir « Vérifié » (port 8195, jonctions).
Serveur : jamais sans PUSH_DISABLED=true (« Préparation de la recette R1 », points 4 et 5).
Reste : recette à l'émulateur sous le verrou (..\travaux-planner\verrou-tests.txt), captures 320 dp et 200 %,
compléter la fiche, SHA final à « Coordination Cursor pour Planner ».
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; Jest en --runInBand ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
