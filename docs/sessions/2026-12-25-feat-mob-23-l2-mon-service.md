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
- **Recette à l'émulateur et captures : à faire** (ligne d'attente au verrou depuis 12 h 06, après L2 et MOB-20).

## Grille de relecture (regles-interface.md, § 9)

1. Oui : par onglet, une action principale (Accepter ; Déclarer ; aucune pour Reports, lu seul).
2. Sans objet sur le téléphone ; ordre de lecture suivi par TalkBack à vérifier à la recette.
3. Sans objet (pas de web) ; rôles posés : `tablist`, `tab`, `radiogroup`, `radio`, `button`, `header`.
4. Oui : la corbeille se nomme « Supprimer la déclaration du lundi 08:00–10:00 » ; « Indisponible » et les vœux sont écrits, pas seulement colorés.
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

- État de la fonction, pour `suivi.md` (la coordination le reporte) : MOB-23 lot 2 → codé et testé, recette à l'émulateur attendue, non poussé.
- Chantier MOB (feuille de route du 25 déc.) : L1 codé ; restent L2 à L5 chez les autres sessions, L6 en relecture.
- `mobile/node_modules` de ce dossier est une jonction vers `..\mob-ab-c\mobile\node_modules` (celui du dépôt principal n'a pas `nativewind`) : la retirer avant `git worktree remove`.

## Reste à faire, dans l'ordre

1. Recette sous le verrou : compte enseignant de la démo, tuile ouverte depuis Applications, accepter et refuser un service, ajouter puis supprimer une déclaration, absence, hors réseau ; captures à 320 dp et à 200 %, sans donnée réelle.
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
Fait : plan visé (7662aa6b), code (da25e3cc), tests (3bec657a) ; Jest ciblé vert.
Reste : recette à l'émulateur sous le verrou (..\travaux-planner\verrou-tests.txt), captures 320 dp et 200 %,
compléter la fiche, SHA final à « Coordination Cursor pour Planner ».
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; Jest en --runInBand ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
