# Session du 2026-12-21 · ADM-01 · `doc/adm-01-avenant-routes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01-avenant` |
| Base du travail | `e3a2ce90`, avenant actualisé sur `origin/main` à `d0bbd691` |

## Objectif de la session

Préparer le visa du chef sur l’avenant des routes absentes de la PR #582. Après l’actualisation qui suit les fusions #580 et #583, corriger les dix points de la relecture contradictoire de Cursor.

## Plan

La [conception ADM-01](../conception/administration/adm-01-roles-habilitations.md) et son [annexe](../conception/administration/adm-01-routes.md) fixent les rôles et les portées. La consigne de correction du 21 décembre porte sur l’avenant et cette fiche. Les gardes décrites dans « Aujourd’hui » sont vérifiées dans le code. Les rôles proposés sont soumis au visa du chef.

## Fait

- `73ba3b3c` a livré le relevé initial à `506e8cd6` avec 174 routes absentes et 65 écarts. `e3a2ce90` a porté l’[avenant](../conception/administration/adm-01-avenant-routes-absentes.md) à 175 routes, 67 écarts et 16 questions après actualisation sur `d0bbd691`.
- A175 est le seul nouveau couple méthode-chemin, `GET /api/studio-quiz/capacite`. Il renvoie `{ questionnaires_ouverts }` pour l’école courante. La garde ENS de compatibilité est la même que pour les sections. Q13 propose le rattachement de la capacité à ENS et INT via `quiz.creer`.
- A037 précise que le POST s’appuie sur le service d’ouverture sans la garde de route `espace_cours.lire` du GET R146. Q4 soumet au chef l’accès de VIE, que le service admet et que R146 ne cite pas. A059 et Q16 décrivent les réponses sans session (403 CSRF, 400 sur corps invalide et 500 sur corps valide si le compte manque). La proposition reprend la garde des autres écritures personnelles de notifications.
- A063 et A065 décrivent la lecture actuelle des offres par tout compte connecté non étudiant, y compris les brouillons. Q17 propose de la réserver à SCO dans l’école, à l’ENS responsable dans sa filière et à l’ETU sur les offres publiées. A066 à A068 distinguent l’accès par identifiant de l’auteur du contrôle de la filière lorsque le PUT renseigne `id_filiere`.
- A049 et A050 reprennent le contrôle de lecture actuel dans Q6. A012 reconduit la restriction de dépôt de Q1. A071 et A073 conservent la vue du référent ENS actif désigné. A076 et A077 suivent la proposition DIR de Q10, qui soumet aussi l’option SCO au chef. A145, A146 et A150 conservent l’accès de l’encadrant principal ENS actif selon Q11.
- #583 fait évoluer la liste du Studio (R340), le détail (R343), le passage en anonyme (R344), l’insertion d’une question (R350) et le réordonnancement avec affectation aux sections (R351). Ces routes sont déjà recensées dans l’annexe. Le détail retourne désormais le refus des questionnaires fermés après le contrôle de propriété. La liste et les autres lectures de l’interrupteur prennent sa valeur en base à chaque appel.
- Les renvois de l’avenant aux fichiers de routes correspondent à la nouvelle révision.

## Vérifié

- Le relevé précédent des montages Express et la relecture de Cursor concordent sur 620 déclarations, 619 couples distincts, 26 entrées techniques, 593 couples métier, 418 déjà couverts et 175 dans l’avenant. La correction conserve les 175 couples et leurs 177 liens source. Le tableau corrigé compte **63 écarts** et **17 questions**. A012, A145, A146 et A150 reconduisent désormais l’accès actuel, ce qui retire quatre écarts.
- Les contrôles `node scripts/verifier-sensible.mjs`, `node scripts/verifier-neutre.mjs` et `git diff --check` ont réussi. Le contrôle du sensible a lu 5 137 fichiers suivis avec 8 exceptions justifiées. Le contrôle de neutralité a appliqué 7 exceptions justifiées.
- La recherche d’adresses IP dans les deux documents modifiés n’a trouvé aucune adresse.

## Questions

Les [questions Q1 à Q17](../conception/administration/adm-01-avenant-routes-absentes.md#questions-pour-le-chef) attendent le visa. Cette correction précise Q1, Q6, Q9, Q10 et Q16 et ajoute Q17. Q1 à Q16 conservent leur numéro. La proposition de Q11 figure désormais dans les lignes A145, A146 et A150.

## État laissé

- ADM-01 · avenant corrigé d’après la relecture contradictoire, à relire avant la mise à jour de la PR #582 et le visa du chef.
- Livraison locale non commitée. Le bac à sable a refusé la création de `index.lock`. Le coordinateur peut reprendre les deux documents avec les commandes ci-dessous.

## Reste à faire, dans l’ordre

1. Coordinateur. Commiter les deux documents, relire l’avenant corrigé et transmettre les questions au chef.
2. Chef. Mettre à jour la PR #582, trancher les questions et viser les rôles et les portées retenus.
3. Coordinateur. Consigner le visa et organiser l’intégration des lignes dans l’annexe.

## Commandes pour le coordinateur

Depuis le dossier `adm-01-avenant`, si la correction reste à commiter.

```powershell
git add -- docs/conception/administration/adm-01-avenant-routes-absentes.md docs/sessions/2026-12-21-doc-adm-01-avenant-routes.md
git diff --cached --check
node scripts/verifier-sensible.mjs --indexe
git commit -m "ADM-01 : avenant corrigé d'après la relecture contradictoire"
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
Relevé à d0bbd691 : 175 routes, 63 écarts, 17 questions après la correction
d’après la relecture contradictoire. Crée le commit local si nécessaire.
Relis les corrections et transmets Q1 à Q17 au chef pour visa.
Intègre ses réponses dans le périmètre de la prochaine consigne. Fiche de
session à jour. Ni push ni gh par l’agent.
```
