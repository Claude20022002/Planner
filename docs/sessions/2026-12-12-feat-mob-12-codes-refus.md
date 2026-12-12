# Session du 12 décembre 2026 · MOB-12 · `feat/mob-12-codes-refus`

| | |
|---|---|
| Fait par | Codex |
| Chantier | D. Application mobile |
| Dossier de travail | `..\travaux-planner\codes-refus` |
| Dernier commit | `62344993`, identique à `origin/main` au départ |

## Objectif de la session

Donner au mobile un code stable pour les 32 entrées du tableau `PHRASES` de la version C.

## Plan

Le coordinateur a autorisé le [plan court](../conception/application/mob-12-codes-refus.md) et sa mise en œuvre par le canal direct du 12 décembre, à 15 h 08. Le plan cite les sources et les statuts existants.

## Fait

Les services d’appel, de changement de téléphone, de jeux, de quiz et de cours passent leur code à `ErreurMetier`. Le changement et la réinitialisation du mot de passe utilisent `repondreErreur`. Les statuts, les phrases, les champs historiques et l’ordre des contrôles sont préservés. Le [contrat d’API](../api/ERREURS.md#refus-utilisés-par-lapplication-mobile) liste les 29 codes distincts.

Le coordinateur a demandé de laisser les fichiers dans le dossier de travail pour ses commits locaux. Ordre proposé.

1. `MOB-12 : relever les refus du serveur et leurs codes`. Fichier de conception seul.
2. `MOB-12 : donner des codes stables aux refus du serveur`. Serveur, tests et contrat d’API.
3. `MOB-12 : consigner la livraison des codes de refus`. Cette fiche.

## Vérifié

- Les six régressions échouent sur `62344993` avec un code générique ou absent. Elles passent après l’ajout des codes. Elles vérifient aussi la réponse identique quand une session de jeu est absente ou inaccessible, et quand un lien est absent ou consommé par une autre requête.
- `npm.cmd test -- --runInBand` depuis `backend` réussit avec 88 suites et 1 194 tests en 91 s. Les lectures de modèles de la nouvelle suite sont simulées.
- Contrôle du tableau de la version C, du plan, des sources et du contrat d’API. Les 32 entrées correspondent à 29 codes. `git diff --check` réussit.
- ESLint ciblé sur dix fichiers JavaScript donne zéro erreur et un avertissement de longueur dans `authController.js`, qui dépasse déjà la limite de 200 lignes sur `main`.
- Suites d’intégration rejouées par le coordinateur le 12 décembre sur une base MySQL jetable (présences, téléphone, jeux, quiz, accès du mobile, connexion, espace de cours) : 12 suites, 124 tests réussis ; 1 suite et 2 tests sautés, faute de stockage MinIO.
- Guide Modern Web Guidance suivi. Aucun, le changement porte sur le serveur. Relecture de `securite-droits` effectuée sur les réponses et les contrôles existants.

## Questions

| Nº | Question | Proposition | État |
|---|---|---|---|
| 1 | Comment la version C obtient-elle les limites chiffrées des trois messages de longueur ? | Garder la lecture du nombre et le repli par phrase pour les anciens serveurs lors du branchement. | Accepté par le coordinateur, transmis à la session de la version C |

## État laissé

MOB-12, bloc D. Travail serveur relu et accepté par le coordinateur, commité en local. Il reste à publier la branche et à brancher les codes dans la version C, en lisant le nombre des trois phrases de longueur dans `message`.

## Reste à faire, dans l’ordre

1. Le chef publie la branche ; le coordinateur ouvre la PR et suit la CI.
2. La session de la version C branche les codes et garde le repli par phrase pour les installations dont le serveur ne les émet pas encore.

## Commandes pour le chef de projet

```powershell
git push origin feat/mob-12-codes-refus
```

## Prompt de reprise

```text
Tu reprends les codes de refus MOB-12 dans le bloc D, branche feat/mob-12-codes-refus,
dossier ..\travaux-planner\codes-refus. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/application/mob-12-codes-refus.md et cette fiche.
Le serveur associe les 32 entrées de PHRASES à 29 codes. La suite unitaire a
réussi avec 1 194 tests. Les suites MySQL concernées
aussi (124 tests). Tout est commité. Le chef publie, le coordinateur ouvre la PR.
Transmets le contrat à la version C pour son branchement. Les nombres des trois
messages de longueur viennent encore de message. La branche serveur part de
62344993 et le périmètre de mission est celui du message Codex de 15 h 08.
```
