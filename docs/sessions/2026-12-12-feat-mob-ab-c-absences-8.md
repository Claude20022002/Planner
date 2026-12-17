# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Dernier commit | `fc408309`, fusion de la version C par le coordinateur |

## Objectif et plan

Terminer G6-9 après la fusion de C, puis appliquer les couleurs communes au rafraîchissement dans Absences. Voir [l’audit MOB-15](../conception/application/mob-15-audit-ecrans.md) et [la mission du lot 10](../plan/missions/mob-15-lot-10-absences.md), complétée par les messages des 10 h 46, 13 h 24 et 14 h 35. Guide Modern Web Guidance utilisé : aucun.

## Fait

- `deposer.jsx` affiche dans le bouton la préparation de la photo et l’envoi. La barre apparaît à 1 s et suit les octets déclarés transmis. « Arrêter » apparaît à 10 s, interrompt le POST natif et garde le fichier sélectionné. Quitter l’écran interrompt aussi le POST et efface la copie locale.
- `justificatifs/api.js` utilise `XMLHttpRequest` pour l’écran qui demande la progression. Le flux de lecture du fichier, le délai d’envoi de 60 s et le renouvellement de session restent communs. `justificatifs/textes.js` ajoute les libellés de progression et d’arrêt en français et en anglais. [Réseau dans React Native 0.88](https://reactnative.dev/docs/0.88/network), [suivi d’envoi](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/upload), [interruption de la requête](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/abort).
- `deposer-envoi-reel.test.js` vérifie le corps brut et sa taille, les seuils, les pourcentages, l’appel à `abort()` et le nouvel essai. `deposer-version-c.test.js` vérifie aussi le signal quand l’écran est quitté.
- `absences.jsx` utilise `couleursRoue(couleurs)`. `couleurs-etat.test.js` exige les couleurs communes pour chaque `RefreshControl`.

## Vérifié

- Quatre suites ciblées, 37 tests réussis. Contrôle de neutralité et `git diff --check` réussis.
- Suite intégrale rejouée, 105 suites et 751 tests réussis, code de sortie 0. Le premier passage avait affiché le même bilan avec un code 1 après l’exécution d’un minuteur de `bibliotheque.jsx` provenant de `retraits-confirmes.test.js`, après la fermeture de l’environnement Jest.
- Le lint par défaut s’arrête sur un `scandir` hors du dossier autorisé (`EPERM`). En désactivant seulement la vérification de la casse des imports pour la commande, le lint de `src` sort à 0 avec 6 avertissements dans `alertes.jsx` et `i18n.js`. TypeScript signale l’absence de `mobile/tsconfig.json` (`TS5058`).
- La recette du profil lent sur appareil reste à faire. Le test de l’écran observe l’appel au transport simulé et la reprise après arrêt.

## État et reprise

Le coordinateur relit et crée les commits locaux selon la consigne de 14 h 35. Deux commits de produit proposés, « MOB-15 : suivre et arrêter l’envoi d’un justificatif » et « MOB-15 : utiliser les couleurs communes pour rafraîchir les absences », puis cette fiche. Le correctif BIB-07a du document refusé est livré sur son dossier de travail dédié et détaillé dans le rapport de boîte. Le plan du délai de lecture est à `f2fea662`, au visa du chef.

Une fois le lot intégré localement à la version C, commande pour le chef :

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Reprends MOB-15 lot 10 dans ..\travaux-planner\mob-ab-c-absences, branche feat/mob-ab-c-absences.
Lis AGENTS.md, docs/plan/missions/mob-15-lot-10-absences.md et cette fiche.
Relis les deux groupes du diff (G6-9, couleurs du rafraîchissement), puis commite et intègre
les changements en local dans feat/mob-ab-c selon la consigne du coordinateur.
Vérifie sur le profil lent le pourcentage, Arrêter à 10 s et la conservation du fichier.
Rejoue les tests ciblés et reporte les vérifications d’interface dans la PR de la version C.
Le chef publie la branche. Pour BIB-07a, suis le rapport Codex déposé le 12 décembre.
```
