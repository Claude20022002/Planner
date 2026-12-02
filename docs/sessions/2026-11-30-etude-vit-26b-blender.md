# Session du 30 novembre 2026 · VIT-26b · Figurines Blender

| | |
|---|---|
| Fait par | Codex |
| Module | VIT, essai demandé par le chef |
| Dossier de travail | `..\travaux-planner\vit-26b-blender` |
| Branche et base | `etude/vit-26b-blender`, sur `a93d8bd5` |
| Commit de l’essai | `c20aca53` |

## Fait

- [Plan court](../conception/vitrine/vit-26b-blender.md) et [script Blender](../../vitrine/outils/personnages/rendre.py) dans le même commit. Le script partage les volumes, l’éclairage et le cadrage entre l’enseignant et l’élève.
- Planche `planche-vit-26b.png`, rendus et mesures hors du dépôt dans `..\boites\ressources\vit-26\blender\`, avec le bundle incrémental `vit-26b-blender.bundle`.
- La consigne de 10 h 45 sur les images générées a été archivée à l’intention de la session de l’éditeur. Elle reste à reprendre sur `feat/vit-26-personnages`, avec Icons8 en attente de la réponse écrite.

## Vérifié

Blender 5.2.3 LTS, Cycles CPU, 8 fils, 32 échantillons. Quatre PNG RGBA 512 × 512 px examinés sur fond clair, silhouettes entières. Un second lancement a reproduit les quatre images au pixel près après décodage. Pillow 12.1.1, qualité WebP 82, méthode 6, a conservé le canal alpha à l’identique sur les quatre fichiers.

| Rendu | Temps | PNG (octets) | WebP (octets) |
|---|---:|---:|---:|
| Enseignant, face | 7,17 s | 148 423 | 8 634 |
| Enseignant, trois quarts | 3,87 s | 147 241 | 8 194 |
| Élève, face | 5,26 s | 147 558 | 8 232 |
| Élève, trois quarts | 3,65 s | 145 527 | 7 578 |

`git diff --check` et contrôle de neutralité réussis. La CI du site, les parcours FR/EN et le budget EP-19 par page seront pertinents lors d’une éventuelle intégration.

## État et décision

VIT-26b → essai local prêt pour comparaison. Le chef choisit la piste après avoir vu les figurines Blender, les images générées de VIT-26 et la proposition de son collaborateur. La planche reste extérieure au site.

## Commandes pour le chef de projet

L’index du worktree partagé est en lecture seule dans le bac à sable. Les commits sont dans le bundle, à reprendre en avance rapide depuis la base si la branche est encore à sa tête de départ. Depuis `travaux-planner` :

```powershell
$dossier = (Resolve-Path -LiteralPath '.\vit-26b-blender').Path
$bundle = (Resolve-Path -LiteralPath '.\boites\ressources\vit-26\blender\vit-26b-blender.bundle').Path
git -C $dossier fetch $bundle refs/heads/etude/vit-26b-blender
if ($LASTEXITCODE -eq 0) {
    git -C $dossier merge-base --is-ancestor HEAD FETCH_HEAD
    if ($LASTEXITCODE -eq 0) { git -C $dossier reset --mixed FETCH_HEAD }
}
git -C $dossier status --short --branch
```

Si le chef veut publier l’essai après comparaison :

```powershell
git -C $dossier push -u origin etude/vit-26b-blender
gh pr create --base main --head etude/vit-26b-blender --title "VIT-26b - Essai de figurines Blender" --fill
```

## Prompt de reprise

```text
Reprends VIT-26b dans ..\travaux-planner\vit-26b-blender sur etude/vit-26b-blender.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan VIT-26b et cette fiche.
L’enseignant et l’élève existent en PNG et WebP, face et trois quarts.
Les mesures, la planche et le bundle sont dans ..\boites\ressources\vit-26\blender\.
Le chef compare les trois pistes VIT-26 et vise l’usage des figurines. Si la piste
Blender est choisie, fais cadrer l’intégration et le contrôle EP-19 page par page.
Garde les rendus hors du dépôt jusqu’au visa. Seul le chef publie et fusionne.
```
