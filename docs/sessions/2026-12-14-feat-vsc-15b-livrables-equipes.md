# Session du 14 décembre 2026 · VSC-15b · `feat/vsc-15b-livrables-equipes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, pilote du supérieur |
| Dossier de travail | `..\travaux-planner\vsc-15b-code` |
| Dernier commit | `e253d236` |

## Objectif et plan

Préparer l’étape 2 du [plan VSC-15b visé le 14 décembre](../conception/vie-scolaire/vsc-15b-livrables-equipes.md), avec la migration 0118, les services et routes de livrables, la purge, le contrat et le registre T-22.

## Fait et vérifié

La branche et le visa du chef ont été contrôlés. La migration 0118 et la clôture des dépôts au 30e jour figurent dans la consigne du coordinateur et le plan validé. La session s’est arrêtée au contrôle de mémoire. `Get-CimInstance Win32_OperatingSystem` a renvoyé « Accès refusé » et la demande d’exécution hors bac à sable a été rejetée. Le relevé de remplacement avec `node:os.freemem()` à 01 h 41 a donné **905 756 Kio libres (0,86 Gio)**, sous le seuil de 1,5 Go de la mission.

Code produit modifié : 0 fichier. Tests logiciels : 0. Conteneurs lancés : 0. Commits : 0, selon la consigne de la mission.

## Première tentative · 1 h 37

VSC-15b, étape 2 à démarrer sur `6441e899`. La réservation 0118 figure dans la consigne et le plan visé. Le suivi local indique encore 0118 libre, à reporter par le coordinateur. Aucun arbitrage supplémentaire demandé au chef et aucune livraison à publier pour cette session.

## Reprise · consigne de 6 h 51

L’étape 2 se trouve dans le dossier de travail sur `e253d236`, après la fusion de VSC-15 dans `main` (#520). La migration 0118 ajoute quatre tables sans réécrire les projets V1. Les jalons actifs conservent leurs identifiants. Le serveur couvre la configuration, les équipes, les rendus numériques et papier, les plages privées, les droits et la purge. Le [contrat](../api/projets-filiere.md#livrables-et-équipes-vsc-15b), le [registre T-22](../conformite/registre-traitements.md#t-22--projets-de-filière-équipes-et-livrables) et le [module VSC](../plan/modules/VSC-vie-scolaire.md) sont à jour.

Les décisions d’implémentation à relire sont une version aléatoire pour la précondition du rendu, le nom de fichier encodé dans un en-tête, trois motifs de correction fermés et un seul dépôt brut simultané par processus. La limite de simultanéité et le trajet de 20 Mio restent à mesurer avant l’ouverture des dépôts.

## Vérifié après la reprise

- `node --check` sur les 20 fichiers JavaScript backend modifiés ou créés. Aucune erreur.
- ESLint ciblé sur les mêmes fichiers. Aucune erreur et un avertissement de longueur sur `models/definitions.js`, un fichier déjà au-delà de la limite.
- Chargement de l’application et présence des quatre modèles. `git diff --check` conforme.
- Six cas d’intégration ajoutés dans deux fichiers. Aucune suite MySQL lancée et aucun conteneur démarré. Le relevé de mémoire était de 2 892 521 472 octets libres (2,69 Gio). Le contrôle des lignes de commande via `Win32_Process` a échoué avec « Accès refusé », puis la demande d’autorisation a été rejetée. Plusieurs processus Node étaient présents.
- Zéro commit selon la consigne de cette étape.

## Retour des tests MySQL · consigne de 7 h 28

Le coordinateur a joué les trois suites sur MySQL 8.4.13 avec le `sql_mode` par défaut. Huit cas sur treize passent, dont la migration 0118 et les sept cas VSC-15. Les cinq échecs venaient d’un `INSERT` d’équipe sans `id_responsable` ou d’une jointure de fichier sur `fichier.id_projet`. Les deux corrections préparées par le coordinateur sont présentes, le dédoublonnage des jalons sans `GROUP BY` et le libellé d’année limité à 20 caractères.

`livrablesProjetsFiliere.js` fournit désormais une définition indépendante par attribut et par clé. Sequelize renseignait le nom de colonne sur des objets partagés, avant que le résolveur et la fabrique de la deuxième école reprennent ces métadonnées. Un contrôle sur deux contextes, sans connexion à MySQL, vérifie les quatre modèles de chaque école et six requêtes générées. L’insertion contient `id_responsable` avec la valeur attendue. La jointure et la recherche du fichier emploient `id_rendu`. La liste des rendus omet les octets.

Deux nouveaux cas portent le total ciblé à quinze. Ils couvrent les clés et colonnes des quatre modèles dans les deux écoles et la purge à minuit local d’un rendu d’équipe, avec contrôle des membres, des octets et d’un projet gardé. Le cas de transfert vérifie aussi une coupure au premier dépôt. La relance après DDL interrompu reste couverte par le cas 0118 existant.

`node --check` et ESLint ciblé ont contrôlé 20 fichiers JavaScript, avec zéro erreur et l’avertissement de longueur existant dans `models/definitions.js`. `git diff --check` est conforme. Le coordinateur rejoue les quinze cas sur MySQL. La session a produit zéro commit et a gardé les journaux locaux pour le coordinateur.

## Deux échecs restants · consigne de 7 h 38

La recette du coordinateur sur MySQL 8.4.13 a donné 13 succès sur 15. Le journal confirme que le serveur a envoyé 413. Sous Windows, Supertest a reçu `ECONNRESET` pendant l’envoi. Le test annonce désormais 20 Mio + 1 octet et exige le statut 413 dès les en-têtes, avant d’envoyer le corps. Le dépôt de 20 Mio reste testé jusqu’à son stockage et à la lecture des plages.

Cet échec a laissé le projet 4 en base, dont le dernier jalon était à J−30. Au passage du test suivant, à J+94 moins une milliseconde, ce projet était déjà admissible à la purge. Le projet 7, créé pour le test de minuit, avait son dernier jalon à J+4 et devenait admissible à J+94. `HAVING MAX(j.date_jalon) <= :limite` applique cette borne civile. Le test vérifie la lecture du fichier du projet 7 avant minuit, la suppression du projet et de ses dépendances à minuit, puis la conservation du projet marqué « garder ».

Les deux fichiers JavaScript passent `node --check` et ESLint ciblé sans erreur ni avertissement. Un serveur HTTP simulé a confirmé le 413 pour 20 971 521 octets annoncés et zéro octet transmis. Huit assertions de calendrier passent, quatre en UTC et quatre dans `Africa/Casablanca`. Le coordinateur rejoue les quinze cas MySQL. Zéro commit et zéro suite lancée par Codex à cette étape.

## Relecture et essais du coordinateur (14 déc., 7 h 50)

Rejoué sur MySQL 8.4.13 jetable (`sql_mode` par défaut) : `npm run test:integration -- livrablesProjets projetsFiliere.test.js`, **15 sur 15** ; tests unitaires du serveur, **91 suites, 1219 tests** ; ESLint, 0 erreur (avertissements de longueur sur des fichiers déjà au-delà du plafond) ; `verifier-neutre` propre. Corrigés par le coordinateur en cours de route : le `GROUP BY` de `rendusDesJalons`, refusé par `only_full_group_by` (il aurait cassé en production), et un libellé d'année de test au-delà de 20 caractères. Commité par le coordinateur, Codex n'écrivant pas dans Git.

## État et suites

Étape 2 à relire et à vérifier sur MySQL 8.4.13. Le coordinateur lance les deux suites `livrablesProjetsFiliere.test.js` et `livrablesProjetsDeuxEcoles.test.js`, ainsi que la suite V1 `projetsFiliere.test.js`, laquelle exerce directement la descente 0117. Depuis `backend` et une base jetable `*_test` avec un port dédié, utiliser `npm run test:integration -- --runInBand livrablesProjets projetsFiliere.test.js`.

Question pour le coordinateur. Les clés vers les profils protègent les équipes et les rendus en cas de suppression physique. Le chemin historique de suppression directe du profil étudiant appelle `destroy()` et peut remonter un refus de clé étrangère. Proposition de reprise, faire passer ce refus par le 409 « historique » déjà utilisé pour les comptes, dans le périmètre de suppression de profils.

Le coordinateur tient le suivi, relit et commite le lot. Le chef retrouve les commandes de publication ci-dessous lorsque le lot et le site sont prêts. L’étape 3 porte sur le site et la recette. Le contrat passe à la version C après fusion.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\vsc-15b-code" push -u origin feat/vsc-15b-livrables-equipes
gh pr create --base main --head feat/vsc-15b-livrables-equipes --title "VSC-15b · Livrables et équipes des projets de filière" --fill
```

## Prompt de reprise

```text
Relis VSC-15b, étape 2, dans ..\travaux-planner\vsc-15b-code sur
feat/vsc-15b-livrables-equipes à e253d236, avec le lot non commité. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/vie-scolaire/vsc-15b-livrables-equipes.md
et cette fiche. Retrouve les consignes du 14 décembre à 01 h 37, 06 h 51,
07 h 28 et 07 h 38 dans la boîte Codex. Le chef a visé la clôture au 30e jour et
le coordinateur a réservé 0118. Relis les choix de protocole et les
droits, puis rejoue les quinze cas des suites ciblées sur MySQL 8.4.13.
Vérifie le 413 avant l’envoi du corps et le fichier du rendu d’équipe
encore accessible une milliseconde avant minuit, puis purgé à minuit.
Vérifie d’abord qu’au moins 1,5 Go sont libres et qu’aucun Jest ou Mocha
concurrent ne tourne.
Utilise une base MySQL 8.4.13 jetable, arrête-la à la fin. Laisse Metro
et l’émulateur en cours. Renseigne les résultats et traite la question
sur la suppression de profil avec le coordinateur. Après relecture,
le coordinateur commite et reporte l’état. Le chef publie.
```
