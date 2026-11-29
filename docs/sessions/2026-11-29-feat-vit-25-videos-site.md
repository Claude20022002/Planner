# Session du 29 novembre 2026 · VIT-25

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, sur demande du chef |
| Dossier de travail | `..\travaux-planner\vit-25-videos-site` |
| Commit du plan | `abaf508c` |

Le chef a validé les seize propositions du [plan VIT-25](../conception/vitrine/vit-25-videos-site.md) le 29 novembre. L'inscription « Validé » et les seize réponses figurent dans un commit dédié. `git diff --check` est passé pour le plan. Cette étape portait sur la documentation.

Le coordinateur a levé la réserve sur le QR code de Présences après avoir décodé `https://example.test/appel/demo` dans les MP4 FR et EN. Le miroir local d’`origin/main` contient les deux commits de fusion, `72a443e5` pour #295 et `bbff12cc` pour #298. Le prochain lot attend le message de lancement du coordinateur.

## Commandes pour le chef

```powershell
git -C '..\travaux-planner\vit-25-videos-site' push origin feat/vit-25-videos-site
gh pr list --head feat/vit-25-videos-site
```

Si aucune PR de plan n’existe, ouvrir une PR pour cette branche.

## Prompt de reprise

```text
Reprends VIT-25. Lis AGENTS.md, la boîte Codex, la mission VIT-25, le plan validé et cette fiche.
Après le message de confirmation des fusions #295 et #298 du coordinateur, pars d’origin/main sur une branche feat/vit-25-<lot>.
Vise 30 à 80 Ko par boucle, livre le script de capture, le jeu fictif et les sources Remotion, et utilise les icônes vivantes du dépôt.
Corrige le commentaire dans components/presentation/boucle.js pour préciser que le chargement différé concerne le MP4.
Fais viser les captures et les scènes avant leur commit. Dépose les relevés de CI dans la boîte de sortie. Une fiche de session.
```
