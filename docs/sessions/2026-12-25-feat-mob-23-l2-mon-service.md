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

1. Recette sous le verrou, quand le poste a environ 1,5 Go libres : serveur `node server.js` depuis `backend/` (port 5000), Metro `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000 CI=1 npx expo start --port 8195 --go`. Construire le paquet depuis le poste avant d'ouvrir Expo Go, sinon le téléphone abandonne. Compte enseignant de la démo, tuile ouverte depuis Applications, accepter et refuser un service, ajouter puis supprimer une déclaration, absence, hors réseau ; captures à 320 dp et à 200 %, sans donnée réelle.
2. Compléter « Vérifié » et la grille (points 2, 12, 14) dans cette fiche.
3. Message à la coordination avec le SHA final ; elle relit et pousse.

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
Reste : recette à l'émulateur sous le verrou (..\travaux-planner\verrou-tests.txt), captures 320 dp et 200 %,
compléter la fiche, SHA final à « Coordination Cursor pour Planner ».
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; Jest en --runInBand ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
