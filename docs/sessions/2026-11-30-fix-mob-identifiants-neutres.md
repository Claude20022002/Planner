# Session du 30 novembre 2026 · Identifiants neutres pour l'application mobile

| | |
|---|---|
| Fait par | Codex |
| Module | MOB |
| Dossier de travail | `..\travaux-planner\mob-identifiants-neutres` |
| Branche | `fix/mob-identifiants-neutres` |
| Base | `origin/main` à `59a688d7` |
| Commit de conception | `cdca39fe` |

## Objectif et résultat

[Plan court](../conception/application/fix-mob-identifiants-neutres.md) préparé pour le visa du chef. Le périmètre de cette étape couvre la conception et le relevé des fichiers.

## Vérifié

Recherche des quatre valeurs historiques dans les sources suivies, lecture du manifeste Expo, des profils EAS, du guide, des tests et du contrôle de neutralité. Vérification de l'absence de dossiers natifs suivis et lecture des règles officielles des magasins. Les tests applicatifs sont prévus après visa.

## État transmis au coordinateur

Plan local prêt pour le visa du chef. Le domaine détenu, le compte Expo, les liens diffusés, les installations et les premiers téléversements restent à confirmer. Les six questions sont dans le plan.

## Commandes réservées au chef

```powershell
git -C "..\travaux-planner\mob-identifiants-neutres" push -u origin fix/mob-identifiants-neutres
gh pr create --base main --head fix/mob-identifiants-neutres --title "Identifiants neutres pour l'application mobile" --fill
```

## Prompt de reprise

```text
Reprends fix/mob-identifiants-neutres dans ..\travaux-planner\mob-identifiants-neutres.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/application/fix-mob-identifiants-neutres.md
et docs/sessions/2026-11-30-fix-mob-identifiants-neutres.md.
Le plan court est commité. Consigne les réponses du chef et commite le visa
avant le code. Applique le périmètre validé et exécute ses vérifications.
Écris la fiche de session et le rapport au coordinateur. Garde les commits en local.
```
