# Session du 2026-12-01 · ADM-11

| | |
|---|---|
| Fait par | Codex |
| Chantier | ADM |
| Branche | `feat/adm-11-feries-pays` |
| Dossier | `..\travaux-planner\adm-11-feries-pays` |
| Commit de conception | `05fe4051` |

## Fait

Le chef a validé le choix d'ADM-11. Le [plan de conception](../conception/administration/adm-11-feries-pays.md) relève le générateur marocain, le parcours web et l'absence de champ de pays. Il soumet six arbitrages au chef, dont les pays du premier lot, le réglage, la migration et le traitement du Ramadan.

## Vérifié et état

Dépendance ADM-02 close sur la base `59a688d7`. Routes, tests existants et module ADM inspectés. Les tests applicatifs sont prévus après le visa. ADM-11 attend le visa du plan et la réservation de migration. Le coordinateur tient le suivi. La liste des PR n'a pas pu être interrogée via gh sur ce poste.

## Commandes du chef

```powershell
git -C "..\travaux-planner\adm-11-feries-pays" push -u origin feat/adm-11-feries-pays
gh pr create --base main --head feat/adm-11-feries-pays --title "ADM-11 : jours fériés selon le pays de l'école" --fill
```

## Prompt de reprise

```text
Reprends ADM-11 sur feat/adm-11-feries-pays dans ..\travaux-planner\adm-11-feries-pays.
Lis AGENTS.md, la boîte Codex, le suivi, le module ADM et
docs/conception/administration/adm-11-feries-pays.md.
Recueille et commite le visa du chef sur les six questions. Demande le numéro
de migration au coordinateur avant d'écrire le code. Termine avec les
vérifications, la fiche de session et les commits locaux.
```
