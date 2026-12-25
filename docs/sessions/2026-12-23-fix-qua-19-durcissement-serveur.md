# Session du 23 décembre 2026 · QUA-19 · Durcissement du serveur

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUA-19, mission hors chantier du 23 décembre |
| Dossier de travail | `..\travaux-planner\qua-19-durcissement-serveur` |
| Branche | `fix/qua-19-durcissement-serveur` |
| Dernier commit | `10babfb2`, visa du chef à 13 h 57. Les commits des lots serveur sont confiés au coordinateur selon V4. |

## Objectif et plan

Livrer les lots 1a, 1b, 2 et 4 dans l'ordre du visa. Préparer les mesures des lots 3 et 5 pour le chef. [Plan visé](../conception/qualite/qua-19-durcissement-serveur.md).

## Fait et vérifié

| Lot | Travail | Avant le correctif | Après le correctif |
|---|---|---|---|
| 1a · B-1 | Libellés des liens dans les journaux Express et Nginx. Le gestionnaire Express consigne une entrée structurée par erreur. | 12 échecs, 3 réussites. | 33 réussites sur 3 suites, dont 15 sur les journaux et les configurations de relais. |
| 1a · R1 | À partir du statut 500, le journal ajoute le nom de l’erreur, son code quand il existe, son message et sa pile. Les 404 gardent les métadonnées HTTP et l’adresse masquée. | 2 échecs, 15 réussites. | 21 réussites sur les 2 suites du journal et du gestionnaire HTTP. ESLint sans erreur ni avertissement sur les 3 fichiers JavaScript touchés. |
| 1b · B-3 | SMTP personnalisé en TLS implicite ou STARTTLS obligatoire, certificat vérifié. Un échec de transport en production alimente la supervision. | 8 échecs, 6 réussites. | 20 réussites sur 3 suites. Les transports sont simulés. |
| 2 · B-4 | Les cinq clients imposent la politique Fetch sur leurs appels, y compris la sonde du solveur. | 17 échecs, 2 réussites. Contrôle répété sur les sources de `10babfb2` dans un dossier temporaire. | 23 réussites sur 2 suites, dont 19 tests de la politique et des résultats des clients. |
| 4 · B-5 | Plafond de 1 000 lignes après les gardes de droits. Le contrôleur vérifie la forme de chaque ligne et poursuit le traitement des autres lignes. | 4 échecs, 4 réussites. | 8 réussites sur 1 suite. Les deux routes et leurs contrôleurs sont réels, les gardes et les modèles sont simulés. |

Les 84 tests ciblés passent sans MySQL. Après correction du passage de la politique HTTP au double du transport StudyLib, la suite backend complète a réussi 1 634 tests sur 124 suites. ESLint indique zéro erreur et deux avertissements de longueur hérités sur les contrôleurs. Les quatre fichiers cités en V5 sont plus courts qu'à `10babfb2`. L'API et le dialogue d'import transmettent le message de refus lors de la lecture du code. La vérification dans le navigateur reste à jouer. Les libellés des deux configurations Nginx ont été comparés statiquement. L'accès au moteur Docker local a été refusé et la recette Nginx reste à jouer.

La suite unitaire complète avec R1 réussit 1 636 tests sur 124 suites. La première exécution a rencontré une dépendance S3 manquante. La relance a utilisé les dépendances de la branche EDT-09 E9, dont le verrou npm est identique. Jest a forcé l’arrêt d’un processus de test après les assertions.

## Méthodes de mesure

- B-2, classe fictive de 40 élèves derrière une seule adresse. Le quiz donne 2 444 requêtes par minute en moyenne et un pic de 2 480 sur 60 secondes. La séance ordinaire donne 6,22 par minute en moyenne et un pic de 160 sur 60 secondes. Les pics d'écritures sont 120 et 40. Le script compte des événements simulés hors ligne.
- B-6, parmi les trois jeux fictifs MOT-02, `superieur-probleme.json` est le plus grand. Il donne 1 371 204 octets après sérialisation JSON compacte. Le coordinateur doit encore mesurer les réponses du solveur local pour Timefold et le noyau.

[Commandes et hypothèses de mesure](../../bench/qua-19/README.md).

## Exploitation

En production, sans SMTP configuré, une tentative d’envoi de courriel devient un échec compté par la supervision, selon la décision 3. Le chef configure le SMTP de chaque installation avant le paquet de mise à jour qui contient le lot 1b.

## Fichiers à commiter dans l'ordre

| Lot | Fichier | Message proposé |
|---|---|---|
| 1a | `backend/middleware/loggerMiddleware.js` | QUA-19 Masquer les liens dans les journaux HTTP |
| 1a | `backend/middleware/errorHandler.js` | QUA-19 Structurer le journal des erreurs HTTP |
| 1a | `backend/middleware/index.js` | QUA-19 Aligner les exports des journaux HTTP |
| 1a | `backend/app.js` | QUA-19 Centraliser le journal des erreurs HTTP |
| 1a | `frontend/nginx.conf` | QUA-19 Aligner les libellés du relais du site |
| 1a | `deploy/vps/nginx-hestim.conf` | QUA-19 Aligner les libellés du relais d'entrée |
| 1a | `backend/tests/utils/loggerDepot.test.js` | QUA-19 Vérifier les libellés des journaux |
| 1b | `backend/utils/configurationCourriel.js` | QUA-19 Exiger TLS pour le SMTP personnalisé |
| 1b | `backend/utils/transportCourriel.js` | QUA-19 Superviser le résultat des envois |
| 1b | `backend/utils/sendEmail.js` | QUA-19 Raccorder le transport de courriel |
| 1b | `backend/tests/utils/configurationCourriel.test.js` | QUA-19 Vérifier les profils SMTP |
| 1b | `backend/tests/utils/sendEmail.test.js` | QUA-19 Vérifier les résultats du transport de courriel |
| 2 | `backend/services/cours/studylib.js` | QUA-19 Appliquer la politique HTTP de StudyLib |
| 2 | `backend/services/quiz/clientClassQuiz.js` | QUA-19 Appliquer la politique HTTP de ClassQuiz |
| 2 | `backend/services/ia/client.js` | QUA-19 Appliquer la politique HTTP du client IA |
| 2 | `backend/services/studio/iaFournisseurs.js` | QUA-19 Appliquer la politique HTTP des médias du Studio |
| 2 | `backend/services/generation/timefold/solveurClient.js` | QUA-19 Appliquer la politique HTTP du solveur |
| 2 | `backend/tests/utils/redirectionsServices.test.js` | QUA-19 Vérifier la politique des clients HTTP |
| 4 | `backend/middleware/plafondImportPersonnes.js` | QUA-19 Définir le plafond des imports de personnes |
| 4 | `backend/utils/formeLigneImportPersonne.js` | QUA-19 Vérifier la forme des lignes d'import |
| 4 | `backend/routes/enseignantRoutes.js` | QUA-19 Appliquer le plafond à l'import des enseignants |
| 4 | `backend/routes/etudiantRoutes.js` | QUA-19 Appliquer le plafond à l'import des étudiants |
| 4 | `backend/controllers/enseignantController.js` | QUA-19 Valider les lignes d'import des enseignants |
| 4 | `backend/controllers/etudiantController.js` | QUA-19 Valider les lignes d'import des étudiants |
| 4 | `backend/tests/utils/importPersonnes.test.js` | QUA-19 Vérifier le traitement des imports de personnes |
| 3 | `bench/qua-19/mesurer-classe.mjs` | QUA-19 Compter les requêtes d'une classe fictive |
| 5 | `bench/qua-19/mesurer-solveur.mjs` | QUA-19 Mesurer les volumes du solveur |
| 3 et 5 | `bench/qua-19/README.md` | QUA-19 Décrire la recette des mesures |
| Bilan | `docs/plan/modules/QUA-qualite-docs.md` | QUA-19 Mettre à jour le module qualité |
| Bilan | `docs/sessions/2026-12-23-fix-qua-19-durcissement-serveur.md` | QUA-19 Consigner les vérifications des lots serveur |

## Questions et suite

| N° | Question | Proposition |
|---|---|---|
| 1 · B-2 | Quel quota de lecture retenir ? | Le soumettre au chef à partir des scénarios de classe et de la recette des usages réels prévue au plan. |
| 2 · B-6 | Quels budgets d'envoi et de réponse retenir ? | Les soumettre au chef après mesure des réponses des deux moteurs sur le même problème. |

1. Le coordinateur relit les quatre lots et commite les fichiers. Il exécute la recette locale des deux relais avec `nginx -t`, vérifie le profil SMTP de recette et lance `backend/tests/integration/habilitations/imports.test.js` et `backend/tests/integration/generation.test.js` avec leurs services de test. Il vérifie aussi le motif du refus dans le dialogue d'import.
2. Le coordinateur lance les mesures et soumet les chiffres au chef. QUA-19 reste en cours. Les seuils des lots 3 et 5 attendent le visa du chef.
3. Le chef publie les lots relus et applique le relais d'entrée par paquet de mise à jour après fusion, conformément à V3. Le lot D fournit son inventaire pour la décision d'exploitation sur les journaux et les liens.

## Commandes pour le chef de projet

À lancer après les commits et la relecture du coordinateur.

```powershell
git -C '..\travaux-planner\qua-19-durcissement-serveur' push -u origin fix/qua-19-durcissement-serveur
gh pr create --base main --head fix/qua-19-durcissement-serveur --title 'QUA-19 Durcissement du serveur' --fill
```

## Prompt de reprise

```text
Tu reprends QUA-19, durcissement du serveur, sur fix/qua-19-durcissement-serveur,
dans ..\travaux-planner\qua-19-durcissement-serveur.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/qualite/qua-19-durcissement-serveur.md et cette fiche.
Les lots 1a, 1b, 2 et 4 ont passé leurs tests unitaires ciblés. Vérifie les
commits et les recettes restantes auprès du coordinateur.
Lance bench/qua-19 selon son README. Le chef vise les seuils des lots 3 et 5
avant leur code. Le coordinateur tient suivi.md. Aucun push ni appel à gh.
```
