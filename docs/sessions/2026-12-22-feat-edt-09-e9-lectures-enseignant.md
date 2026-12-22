# Session du 22 décembre 2026 · EDT-09 étape 9 · Lot E

| | |
|---|---|
| Fait par | Codex |
| Chantier | EDT, studio de planification |
| Branche | `feat/edt-09-e9-lectures-enseignant` |
| Dossier de travail | `..\travaux-planner\edt-09-e9` |
| Dernier commit | `91b2acc4` (départ et tête du relevé) |

## Objectif et plan

R-E1, relevé préalable au code pour les lectures de l'enseignant et les notifications de publication. [Conception EDT-09](../conception/emploi-du-temps/edt-09-studio-planification.md), décisions A et B, questions 25 à 30, § 4, 5 et 9. Lire aussi [MOB-02, § 4.1](../conception/application/mob-02-enseignant.md) pour la bascule commune web/mobile. La fiche d'équipe, § 9 lot E, est consultable sur `origin/doc/coordination-2026-12-14-soir`.

## Fait et vérifié

Les dix points de lecture du § 4 ont été relevés et comparés aux usages actuels. Le relevé inclut les entrées web et mobile, les autres lectures et les appels de publication. La boîte de sortie Codex contient le rapport R-E1 détaillé avec les chemins et les propositions.

33 tests unitaires existants réussis sur 33, dans deux suites (`tests/utils/lienVisio.test.js`, `tests/studio-planification/caracterisation-valider-affectation.test.js`). Aucun code produit ni test modifié. Les recettes MySQL de publication et de lecture restent à exécuter après le raccordement.

## Questions

| N° | Sujet | Suite proposée |
|---|---|---|
| 1 | L'écran web passe par `getAffectationsByEnseignant`, alors que la mission limite le contrôleur à la création. MOB-02 prévoit aussi la bascule mobile via `edtEnseignant.js`. | Faire confirmer les fichiers des deux lectures et le maintien de l'adaptateur mobile pour conserver la route. |
| 2 | Les deux lectures directes et l'onglet Appel de classe lisent aussi le travail. | Faire confirmer leur périmètre en conservant les lectures d'administration sur le travail. |
| 3 | Les lignes publiées ont des champs manquants pour déduire certaines habilitations et des lignes anciennes n'ont pas tous les identifiants. | Fixer le contrat de la ligne, la compatibilité et la règle de co-enseignement avant d'en tirer l'accès. Garder le lien visio immédiatement visible selon V-5. |
| 4 | `envoyerClasse` peut passer une classe ou un changement utile au seul enseignant. | Distinguer l'écriture du snapshot des alertes étudiants, comparer les identifiants et agréger par enseignant. Faire trancher la première publication sans étudiant actif et préciser les déplacements intermois avec E6. |
| 5 | La notification ponctuelle déclenche déjà `publierSeance` et continue même si la publication échoue. | Confirmer la publication unique, les groupes destinataires et la conduite à tenir si l'enregistrement réussit et que la publication échoue. |
| 6 | La question 30 laisse ouvert le traitement du geste hors studio sur une séance ayant un changement non publié. | Soumettre au chef la proposition du plan, qui refuse le geste et oriente vers le studio. |

## État et reprise

EDT-09, lot E, relevé R-E1 remis au coordinateur. Le coordinateur relit et commite la fiche selon la consigne de mission. La suite dépend de ses réponses et des arbitrages du chef. Aucune branche à pousser à ce rendez-vous.

```text
Tu reprends EDT-09 étape 9, lot E, sur feat/edt-09-e9-lectures-enseignant,
dans ..\travaux-planner\edt-09-e9. Lis AGENTS.md, la boîte Codex, la fiche
d'équipe (origin/doc/coordination-2026-12-14-soir, § 9) et le plan EDT-09
(décisions A/B, questions 25 à 30, § 4, 5 et 9). Lis cette fiche et le dernier
rapport R-E1 dans la sortie Codex. Base 91b2acc4, relevé terminé, 33 tests
existants réussis. Récupère les arbitrages sur les entrées web/mobile,
les lectures supplémentaires, le snapshot et la publication. Reprends ensuite
les seuls fichiers autorisés, avec un test par lecture et les tests de publication.
Le coordinateur relit et commite. Pas de push, ni gh, ni changement de suivi.md.
```

