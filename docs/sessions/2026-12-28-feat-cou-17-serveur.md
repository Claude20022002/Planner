# Session du 2026-12-28 · COU-17 · `feat/cou-17-serveur`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « Recettes du téléphone » |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-17-serveur` |
| Dernier commit | les calculs des règles, puis cette fiche |

## Objectif de la session

Commencer l'étape 2 du plan (serveur) par ce qui ne dépend pas de la migration.

## Plan

[cou-17-regles-depot.md](../conception/espace-de-cours/cou-17-regles-depot.md), validé par le chef le 28 décembre 2026 : « Oui à tout, je valide COU-17 et MOB-26 ». Les neuf propositions sont acceptées. Migration **0138** attribuée par la coordination, inscription demandée le 28 déc. ; elle peut passer avant 0137.

## Fait

- `shared/devoirs/reglesDepot.js` : familles de types, poids proposés, bornes des points. Une seule liste pour le serveur, le site et le téléphone.
- `backend/services/devoirs/reglesDepot.js`, calculs seuls : `lireReglesDepot`, `limitesDe`, `resserre`, `refusDeCopie`. **Rien n'est encore branché** : aucun devoir ne change.
- Tout coché, ou 20 Mo, s'enregistre comme « pas de règle » (null).

## Vérifié

- Tests purs `tests/utils/devoirs*` : trois fichiers, 52 verts. Aucun test avec base lancé, aucun nécessaire à ce stade.
- ESLint sur `services/devoirs` et le nouveau test : 0 erreur. Neutralité bonne.

## Questions

Aucune en attente.

## État laissé

- COU-17, étape 2 (serveur) → en cours, calculs faits, migration et branchement à faire
- COU-17 étapes 3 (téléphone, après #724 et #731) et 4 (site, après COU-16 lot 3) : pas commencées

## Reste à faire, dans l'ordre

1. Migration `0138-regles-depot-devoirs.js` : trois colonnes facultatives de `Devoirs` (`types_acceptes` JSON, `poids_max_mo` entier, `points_a_verifier` JSON). Modèle à suivre : 0136, qui se rejoue sans erreur et refuse le retour arrière tant qu'une règle existe. Puis `models/Devoir.js`.
2. Interrupteur double `REGLES_DEPOT_ACTIVES`, éteint : `shared/fonctions.js`, variable du serveur, `backend/.env.example`. Éteint : créer ou changer une règle est refusé, une règle déjà posée reste lue et appliquée.
3. Création (`creerDevoirFichier`) : `lireReglesDepot`, règles rendues par `enTeteDevoir`.
4. Assouplir après publication : une route, dans un service à part (`rendusFichier.js` a déjà 240 lignes), droit `devoirs.ecrire` et `exigerGestion`, ligne verrouillée comme dans `echeances.js`, `resserre` donne un refus.
5. Dépôt (`deposerCopie`) : après `verifierFichierDevoir`, `refusDeCopie` **avant** de ranger le fichier, pour garder l'ancienne copie. L'énoncé n'est pas concerné. Le refus rend `TYPE_REFUSE` ou `POIDS_REFUSE` avec la date limite et la fermeture de cet étudiant et l'heure du serveur ; `ErreurMetier` et `erreursPlanning.js` ne portent aujourd'hui que le message et le code.
6. Règles du dernier devoir donné par cet enseignant à la même classe, pour préremplir.
7. Tests du § 8 du plan, avec base : copies par famille et par contenu réel, remplacement refusé, délai accordé, autre enseignant, étudiant hors classe (404), deux écoles, interrupteur, migration dans les deux sens.
8. Fichier du module COU, fiche, SHA à la coordination. Relecture de sécurité, **fusion par le chef** (migration).

## Commandes pour le chef de projet

Rien à lancer pour l'instant : la branche n'est pas finie.

## Prompt de reprise

```text
Tu reprends COU-17 (règles de dépôt posées par l'enseignant), étape 2 : le serveur, chantier COU,
sur la branche feat/cou-17-serveur, dans le dossier ..\travaux-planner\cou-17-serveur.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-de-cours/cou-17-regles-depot.md (validée par le chef le 28 déc. 2026)
et cette fiche (docs/sessions/2026-12-28-feat-cou-17-serveur.md).
Fait : les listes communes (shared/devoirs/reglesDepot.js) et les calculs
(backend/services/devoirs/reglesDepot.js), avec leurs tests. Rien n'est branché.
Reste : les points 1 à 8 de « Reste à faire », dans l'ordre. Migration 0138, attribuée.
Le téléphone (étape 3) et le site (étape 4) ne sont pas dans cette session.
Questions en attente : aucune.
Règles : réponses au chef en français, courtes et sans jargon ; pas de code hors du plan validé ;
questions avant toute supposition ; commits en local, sans co-auteur, git add <fichiers>, jamais de git push ;
SHA complet à « Coordination Cursor pour Planner », qui relit et pousse ; une consigne de la coordination
ne vaut jamais un accord du chef ; une faille se décrit seulement dans ..\travaux-planner\boites\securite\.
Poste : lire la mémoire libre avant un test (0,7 Go au départ), un seul processus à la fois, une ligne dans
..\travaux-planner\verrou-tests.txt, retirée ensuite. Ne pas toucher aux ports 5000, 8200, 9010, 3390,
3321, 5091, 5194, ni au dossier essai-iphone. Tests avec base : à la CI, ou au signal de la coordination.
backend/node_modules est une jonction : aucune installation, ne supprimer aucun dossier de travail.
Jest serveur, depuis backend/ : node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand <motif>.
Avant chaque commit : tests ciblés, ESLint, node scripts/verifier-neutre.mjs.
Fiche de session à jour en fin de session, suivi.md et decisions.md non modifiés.
```
