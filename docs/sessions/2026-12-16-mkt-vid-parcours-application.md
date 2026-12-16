# Session du 16 décembre 2026 · Vidéo du parcours étudiant

| | |
|---|---|
| Fait par | Codex |
| Mission | `video-parcours-application`, demande directe du chef du 16 décembre |
| Branche | `mkt/vid-parcours-application` |
| Dossier de travail | `..\travaux-planner\vid-parcours-application` |
| Dernier commit | `76a0fc0f`, découpage visé par le coordinateur |

## Objectif et plan

Montrer le parcours étudiant sur l’application avec les données de démonstration. Le [découpage visé](../presentation/video/PARCOURS.md) prévoit 12 prises, deux cartons, deux formats et une durée de 88 secondes. La bannière de notification est ajoutée au montage sur la prise d’accueil. La prise doit montrer la vraie pastille de la cloche.

## Fait

- Les compositions `ParcoursApplication` et `ParcoursApplicationVertical` partagent le manifeste et le gabarit. Les prises absentes sont signalées à l’écran.
- Le manifeste contient les douze noms de prises, les coupes, les légendes et la bannière. Les réglages de zoom et de toucher attendent les prises.
- Le script `npm run render:parcours` produit les deux MP4. Les prises, les rendus et le WAV restent dans des dossiers ignorés.
- La piste de 90 secondes a été générée dans `public/audio/parcours-application.wav` avec le compositeur existant. Elle s’atténue pendant la dernière seconde du montage.
- Le coordinateur a demandé de laisser l’index Git intact. Les fichiers sont prêts pour son commit local.

## Vérifié

- TypeScript après rétablissement de `lucide-react` 1.67.0. Aucune erreur avec `node node_modules/typescript/bin/tsc --noEmit`.
- 12 prises continues et 2 cartons, soit 2 640 images à 30 i/s. La limite accepte 2 700 images, rejette 2 701 images et rejette une prise sans durée.
- WAV stéréo, 44 100 Hz, 90 secondes.
- Le CLI Remotion échoue en chargeant `remotion.config.ts` à cause d’un accès refusé à un dossier parent. L’exécution avec autorisation élargie a été rejetée (`approval request failed`). Un bundle de contrôle a été construit avec l’API Remotion. Les téléchargements des polices Google sont bloqués dans ce bac à sable.
- 28 arrêts sur image produits et relus avec l’API Remotion dans `docs/presentation/video/out/controle-parcours/`, soit les 12 écrans de remplacement et les 2 cartons dans chaque format. Le bundle de contrôle emploie Segoe UI localement. La bannière apparaît sur le plan de notification dans les deux formats. Le rendu avec Inter et les prises reste à vérifier sur le poste du coordinateur.

## État laissé et reprise

1. Déposer les prises fictives dans `docs/presentation/video/public/parcours/`. Vérifier leur durée, les légendes et la concordance entre la bannière dessinée et la pastille filmée. Renseigner les zooms et touchers à partir des prises.
2. Depuis `docs/presentation/video`, rendre les deux MP4 avec `npm run render:parcours` sur le poste du coordinateur et vérifier leur durée et leur lisibilité.
3. Le coordinateur relit et commite les fichiers de la mission. Le chef reçoit les deux vidéos pour visionnage et décide de leur éventuelle diffusion.

## Pour le chef de projet

Si la branche doit être publiée après relecture et commit local du coordinateur, lancer depuis le dépôt principal.

```powershell
git -C '..\travaux-planner\vid-parcours-application' push -u origin mkt/vid-parcours-application
```

Sur GitHub, la PR prend `main` comme base et `mkt/vid-parcours-application` comme branche source.

## Prompt de reprise

```text
Tu reprends video-parcours-application sur mkt/vid-parcours-application dans
..\travaux-planner\vid-parcours-application. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche et docs/presentation/video/PARCOURS.md.
Le plan a été visé dans 76a0fc0f. Les deux compositions de 88 s, le manifeste,
le script et la piste locale sont prêts. TypeScript et le plafond de 90 s
ont été vérifiés. Les sources restent dans le dossier de travail pour le
commit du coordinateur. Dépose les 12 prises fictives, cale les zooms, les
touchers et la bannière, puis vérifie et rends les deux formats sur ton poste.
Transmets les vidéos au chef et laisse-lui la décision de diffusion.
```
