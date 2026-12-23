# Session du 2026-12-23 · MOB-21 B1 · `feat/mob-21-b1-coefficients`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB-21, tranche B |
| Dossier de travail | `..\travaux-planner\mob-21-b1` |
| Dernier commit de code relu | `a8423ac7` |

## Objectif de la session

Relire le contrat et le rendu du mobile de la PR [#602](https://github.com/Claude20022002/Planner/pull/602), puis confirmer les deux modes sur l’iPhone du chef avec le compte étudiant de démo.

## Plan

Reprendre la [fiche du correctif](2026-12-23-feat-mob-21-b1-coefficients-3.md) et la [conception de B1](../conception/application/mob-21-retours-demo-hestim.md). Comparer le marqueur livré par le serveur et celui consommé par la carte, puis essayer le même semestre publié dans les deux modes d’affichage.

## Fait

- Relecture de `a8423ac7` et du contrat serveur livré par `bf0122c9`. La liste conserve `mode_affichage_resultats` même sur une page vide. La carte l’applique au texte et à son libellé accessible. Un marqueur absent ou inconnu affiche les crédits. Aucun point bloquant relevé dans le code relu.
- La tête publiée de la PR #602 était `cb22d764`, qui contient `a8423ac7`.

## Vérifié

- Jest ciblé · 2 suites, 19 tests réussis. Les tests couvrent la carte, son libellé accessible, les replis, la page vide et le détail.
- TypeScript · contrôle ciblé des trois fichiers JS et JSX du correctif réussi.
- ESLint mobile · 0 erreur et 3 avertissements déjà présents dans `src/i18n.js`. La première exécution a rencontré un refus de lecture de la jonction des dépendances. La relance avec accès a réussi.
- `git diff --check` sur `a8423ac7` et `node scripts/verifier-neutre.mjs` réussis.
- CI observée sur `cb22d764` · 5 contrôles réussis, dont Test Mobile. Test Backend et Parcours de démonstration étaient en cours au dernier relevé. [Exécution GitHub Actions](https://github.com/Claude20022002/Planner/actions/runs/51303886713)

## État laissé

Code relu. La recette sur l’iPhone reste en attente des observations ou captures du chef. Le Metro trouvé au premier contrôle pointait vers `mob-presentation`. Le dossier `mob-21-b1` ne contient pas de configuration `.env` locale pour le backend de démo.

## Reste à faire

1. Le chef ouvre le bundle `mob-21-b1` dans Expo Go avec le serveur de démo qui contient `bf0122c9` et la migration 0125. Dans « Identité et marque », il sélectionne les deux modes l’un après l’autre. Après chaque enregistrement, actualiser « Mes notes → Par semestre » et ouvrir le même semestre. En coefficients, la carte masque les crédits et le détail affiche les coefficients du module et des matières avec leurs moyennes. En crédits, la carte et le détail affichent les crédits. Les notes d’épreuve restent lisibles dans les deux modes.
2. Consigner les observations sur l’iPhone et le résultat de la CI avant la décision de fusion du chef.

## Commandes pour le chef

```powershell
gh pr checks 602 --watch
git -C "..\travaux-planner\mob-21-b1" push -u origin feat/mob-21-b1-coefficients
```

Le push publie la fiche de relecture et déclenche les contrôles sur la nouvelle tête.

## Prompt de reprise

```text
Reprends la recette sur iPhone de MOB-21 B1 pour la PR #602, dans
..\travaux-planner\mob-21-b1. Lis cette fiche et la fiche -3.
a8423ac7 est relu. Jest ciblé, TypeScript, ESLint et neutralité sont vérifiés.
Confirme les deux modes sur le même semestre publié dans Expo Go avec
le bundle de cette branche et un serveur de démo à jour, puis relève la CI.
Consigne les observations avant la décision de fusion du chef.
```
