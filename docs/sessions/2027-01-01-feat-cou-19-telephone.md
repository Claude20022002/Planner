# Session du 2027-01-01 · COU-19 · `feat/cou-19-telephone`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination, dans VS Code |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-19-telephone` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Étape 2 du plan : le téléphone, côté enseignant et côté étudiant.

## Plan

[cou-19-nature-du-travail.md](../conception/espace-de-cours/cou-19-nature-du-travail.md), validé par le chef le 31 décembre. Cette branche part de `feat/cou-19-serveur` (#772).

## Fait

- Nouveau devoir : l'enseignant choisit la nature du travail. « Autre travail » est déjà coché. Les formats acceptés s'écrivent sous le choix.
- Fiche d'un devoir publié : la nature, ses formats, et « Accepter tous les formats », après confirmation. Un devoir sans nature ne montre rien de plus.
- Étudiant : la phrase « À rendre en … » se lit avant le bouton. Pour un rapport ou une présentation, « Rendre ma copie » ouvre tout de suite les fichiers, sans proposer la photo.
- Un fichier d'un autre format est refusé avant l'envoi, même si le téléphone l'a proposé. La phrase dit les formats attendus et la copie locale est effacée.
- Sans nature, avec un serveur plus ancien ou une nature inconnue : l'écran d'avant.
- `shared/devoirs/natures.js` : `natureLue`, que le site pourra lire aussi.

## Skills appliqués

- `conception-mobile` : une seule action pleine par écran, donc « Accepter tous les formats » est un bouton bordé ; l'attente se voit pendant la préparation du fichier.
- `impeccable` : les formats se lisent avant l'action, pas après un refus.
- `react-native-best-practices` : aucun état en double, la nature se lit dans la réponse du serveur ; aucun paquet ajouté.
- `unslop` : phrases courtes, un seul nom par chose, en français et en anglais.

## Vérifié

- Tests du téléphone, suite entière en deux moitiés : 2 163 tests. Un seul échec, `devoirs-heure-limite`, qui lisait les cinq premiers choix de l'écran ; son repérage est corrigé, l'attente est la même, et le fichier relancé est vert (12 tests).
- 47 tests neufs, dans deux fichiers. Cinq contrôles retirés un par un : les tests échouent à chaque fois.
- ESLint sur `mobile/src` : aucune erreur. `verifier-neutre`, `verifier-ton`, `verifier-sensible` : rien à signaler.
- Pas vu sur un vrai téléphone ni sur un émulateur.
- Les dépendances installées dans ce dossier diffèrent du verrou par un seul paquet, `node-forge`, que l'application n'importe pas. La CI installe les bonnes.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` : COU-19 → serveur en PR (#772), téléphone écrit (`feat/cou-19-telephone`), site à faire.

## Reste à faire, dans l'ordre

1. Fusion de #772 par le chef (migration 0140).
2. Envoi de cette branche, CI, relecture, essai sur un téléphone, puis fusion.
3. Site : `feat/cou-19-site`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\cou-19-telephone" push -u origin feat/cou-19-telephone
gh pr create --draft --base feat/cou-19-serveur --head feat/cou-19-telephone --title "COU-19 : nature du travail et formats d'une copie, téléphone" --fill
```

## Prompt de reprise

```text
Tu reprends COU-19 (formats d'une copie selon la nature du travail) du chantier COU.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/conception/espace-de-cours/cou-19-nature-du-travail.md
et cette fiche (docs/sessions/2027-01-01-feat-cou-19-telephone.md).
Fait : le serveur (#772, migration 0140) et le téléphone (feat/cou-19-telephone).
Reste : feat/cou-19-site, qui lit shared/devoirs/natures.js (natureLue, typesDeNature).
Règles : pas de code hors du plan validé ; fiche à jour en fin de session ; suivi.md non modifié ; jamais de git push.
```
