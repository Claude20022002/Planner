# Session du 2026-12-23 · MOB-21 B1 · essai Android

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB-21, tranche B |
| Dossier de travail | `..\travaux-planner\mob-21-b1` |
| Dernier commit de code testé | `a8423ac7` |

## Objectif de la session

Vérifier les deux modes de la PR [#602](https://github.com/Claude20022002/Planner/pull/602) sur l’émulateur Android.

## Plan

Reprendre la [fiche de relecture](2026-12-23-feat-mob-21-b1-coefficients-4.md) et contrôler la carte, son libellé accessible et le détail du même semestre, avant et après un changement de mode.

## Fait

Émulateur `hestim_pixel` sous Android 15, Expo Go 58.0.6, bundle Metro lancé depuis `mob-21-b1/mobile`. Android a affiché des alertes de blocage au démarrage. Un redémarrage sans charger d’instantané, puis la fermeture de l’alerte système, ont permis d’ouvrir Planner.

Le backend de démo local de la branche était absent. L’essai utilise un compte et un semestre fictifs servis par une API temporaire sur la boucle locale, selon le contrat de la PR. Le réglage de l’identité renvoyé au lancement est resté sur `credits` pendant les deux essais.

## Vérifié

- **Crédits** · la carte affiche « 30 crédits » et le libellé accessible contient ce texte. Le détail affiche les 30 crédits du semestre, les « 6 crédits sur 6 » du module et la note d’épreuve `13 / 20`.
- **Coefficients** · après bascule de la réponse API et actualisation de la liste par glissement dans la même session Expo Go, la moyenne de la carte reste visible et les crédits disparaissent du texte et du libellé accessible. Le détail montre « Coefficient 4,5 » pour le module et « Coefficient 3 » pour la matière Analyse. Sa moyenne et la note d’épreuve `13 / 20` restent visibles.
- Le bundle Android compile et les deux variantes ont été vérifiées dans l’arbre d’accessibilité de l’application exécutée. Aucune modification du code produit.

## État laissé

Recette Android réussie sur données fictives. La recette sur iPhone avec le serveur de démo et la migration 0125 reste en attente avant la fusion.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\mob-21-b1" push -u origin feat/mob-21-b1-coefficients
gh pr checks 602 --watch
```

## Prompt de reprise

```text
Reprends MOB-21 B1 pour la PR #602 dans ..\travaux-planner\mob-21-b1.
Lis les fiches de session -4 et -5. Les deux modes sont vérifiés sous Android
avec l’API fictive. Confirme la carte et le détail du même semestre dans
Expo Go sur l’iPhone avec le serveur de démo et la migration 0125, puis
relève le résultat de la CI avant la décision de fusion du chef.
```
