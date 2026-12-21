# Session du 2026-12-21 · ADM-01 · `doc/adm-01-avenant-routes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01-avenant` |
| Base du travail | `ff5afeeb`, fusion locale d’`origin/main` à `d0bbd691` |

## Objectif de la session

Actualiser pour le visa du chef l’avenant des routes absentes de la PR #582 après la fusion du lot c ADM-01 (#580) et de l’éditeur du Studio quiz QJE-14b (#583).

## Plan

La [conception ADM-01](../conception/administration/adm-01-roles-habilitations.md) et son [annexe](../conception/administration/adm-01-routes.md) fixent les rôles et les portées. Les deux consignes du 21 décembre portent sur l’avenant et cette fiche.

## Fait

- `73ba3b3c` a livré le relevé initial à `506e8cd6` avec 174 routes absentes et 65 écarts. Le relevé de `d0bbd691` porte l’[avenant](../conception/administration/adm-01-avenant-routes-absentes.md) à **175 routes, 67 écarts et 16 questions**.
- A175 est le seul nouveau couple méthode-chemin, `GET /api/studio-quiz/capacite`. Il renvoie `{ questionnaires_ouverts }` pour l’école courante. La garde ENS de compatibilité est la même que pour les sections. Q13 propose le rattachement de la capacité à ENS et INT via `quiz.creer`.
- A037 reprend les rôles effectivement admis par le service d’ouverture de support après #580. Q4 soumet au chef l’accès de VIE, que le service admet et que R146 ne cite pas. A059 consigne la perte de la garde de session obligatoire lors de la reprise de notifications. Q16 propose la même garde que pour les autres écritures personnelles de notifications.
- #583 fait évoluer la liste du Studio (R340), le détail (R343), le passage en anonyme (R344), l’insertion d’une question (R350) et le réordonnancement avec affectation aux sections (R351). Ces routes sont déjà recensées dans l’annexe. Le détail retourne désormais le refus des questionnaires fermés après le contrôle de propriété. La liste et les autres lectures de l’interrupteur prennent sa valeur en base à chaque appel.
- Les renvois de l’avenant aux fichiers de routes correspondent à la nouvelle révision.

## Vérifié

- Comparaison statique des montages Express à `506e8cd6`, `20f124a6` et `d0bbd691`, avec vérification du dossier de travail. 620 déclarations, 619 couples distincts, 26 entrées techniques, 593 couples métier, 418 déjà couverts et 175 dans l’avenant. Aucun couple n’a disparu. Les 175 renvois aux déclarations correspondent.
- Les contrôles `node scripts/verifier-sensible.mjs`, `node scripts/verifier-neutre.mjs` et `git diff --check` ont réussi. Le contrôle du sensible a lu 5 137 fichiers suivis avec 8 exceptions justifiées. Le contrôle de neutralité a appliqué 7 exceptions justifiées.

## Questions

Les [questions Q1 à Q16](../conception/administration/adm-01-avenant-routes-absentes.md#questions-pour-le-chef) attendent le visa. Q4 et Q13 sont actualisées. Q16 est nouvelle. Q1 à Q15 conservent leur numéro.

## État laissé

- ADM-01 · avenant mis à jour à `d0bbd691`, à relire avant la mise à jour de la PR #582 et le visa du chef.
- Livraison locale non commitée. Le bac à sable a refusé la création de `index.lock` pour le dossier de travail. Les deux documents sont prêts pour le commit du coordinateur.

## Reste à faire, dans l’ordre

1. Coordinateur. Créer le commit local ci-dessous, relire l’avenant et transmettre les questions au chef.
2. Chef. Mettre à jour la PR #582, trancher les questions et viser les rôles et les portées retenus.
3. Coordinateur. Consigner le visa et organiser l’intégration des lignes dans l’annexe.

## Commandes pour le coordinateur

Depuis le dossier `adm-01-avenant`, avec accès en écriture aux métadonnées Git.

```powershell
git add -- docs/conception/administration/adm-01-avenant-routes-absentes.md docs/sessions/2026-12-21-doc-adm-01-avenant-routes.md
git diff --cached --check
node scripts/verifier-sensible.mjs --indexe
git commit -m "ADM-01 : avenant, routes de QJE-14b et relevé à d0bbd691"
```

## Commande pour le chef de projet

Depuis le dépôt principal, après le commit local, pour mettre à jour la PR #582.

```powershell
git -C "..\travaux-planner\adm-01-avenant" push origin doc/adm-01-avenant-routes
```

## Prompt de reprise

```text
Tu reprends l’avenant ADM-01 de la PR #582, branche doc/adm-01-avenant-routes,
dossier ..\travaux-planner\adm-01-avenant. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et
docs/conception/administration/adm-01-avenant-routes-absentes.md.
Relevé à d0bbd691 : 175 routes, 67 écarts, 16 questions. A175 est la lecture
de capacité du Studio quiz. Crée le commit local si le travail est encore sur disque.
Relis Q4, Q13 et Q16 et transmets au chef pour visa.
Intègre ses réponses dans le périmètre de la prochaine consigne. Fiche de
session à jour. Ni push ni gh par l’agent.
```
