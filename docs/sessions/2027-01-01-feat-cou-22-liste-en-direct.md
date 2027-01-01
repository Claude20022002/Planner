# Session du 2027-01-01 · COU-22, lots 0 et 1 · `feat/cou-22-liste-en-direct`

| | |
|---|---|
| Fait par | Session de coordination de Cursor |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-22-liste-en-direct` |
| Dernier commit | `67fba6ce8` (code) |

## Objectif de la session

Pendant l'appel, la liste du téléphone du prof se met à jour quand les étudiants scannent, et le prof peut montrer le QR code en grand sur son téléphone.

## Plan

[cou-22-projection.md](../conception/espace-de-cours/cou-22-projection.md), § 10, avenant 1, lots 0 et 1, validés par le chef le 1er janvier 2027.

## Fait

- `67fba6ce8` : la liste se relit tant que l'appel est ouvert et l'écran visible ; une marque du prof n'est pas écrasée ; une coupure se dit. Aucun changement du serveur ni du site, aucune migration.
- `327636c25` : lot 1. Appel ouvert, « Afficher le QR code » ouvre le code en grand avec le nombre de présents, sans aucun nom. Il se renouvelle toutes les 30 secondes, et se retire si le réseau coupe ou si l'appel est fermé ailleurs. L'écran reste allumé.
- Rythme de la liste : 4 secondes, puis 15 secondes quand rien n'a changé depuis 2 minutes. La raison est dans le plan.

## Skills appliqués

- `unslop` : phrases, commentaires et fiche courts.
- `conception-mobile`, `impeccable` : pas lancés. Le lot reprend les formes en place : la feuille commune, le bouton à bord fin et le bandeau de l'appel. Taille vérifiée par calcul sur un petit téléphone, couché, et sur une tablette.

## Vérifié

- `appel-suivi.test.js`, six tests : sans le suivi, les six échouent ; sans la protection des marques, ou sans le rythme lent, le test concerné échoue.
- `appel-qr.test.js`, huit tests : renouvellement, coupure, arrière-plan, appel fermé ailleurs, taille.
- Suite entière du téléphone après le lot 1 : 2 134 tests verts. ESLint sans remarque sur les fichiers touchés.
- Pas d'essai sur un téléphone ni sur un émulateur, ni avec un vrai scan.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` : COU-22, lots 0 et 1 codés, PR #780.

## Reste à faire, dans l'ordre

1. Essai : un prof ouvre l'appel, un étudiant scanne, son nom passe à « présent ».
2. Essai du QR code en grand : un étudiant le scanne sur le téléphone du prof, en thème clair et sombre.
3. Lot 2, côté serveur : une limite à part pour l'appel.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\cou-22-liste-en-direct" push -u origin feat/cou-22-liste-en-direct
```

## Prompt de reprise

```text
Tu reprends COU-22 (projection et appel) du chantier COU, sur la branche feat/cou-22-liste-en-direct,
dans le dossier ..\travaux-planner\cou-22-liste-en-direct.
Lis AGENTS.md, docs/conception/espace-de-cours/cou-22-projection.md (§ 10) et cette fiche.
Fait : lots 0 et 1 (#780). Reste : essai sur un téléphone, puis lot 2 sur sa branche.
Règles : pas de code hors du plan validé ; suivi.md non modifié ; jamais de git push sans accord du chef.
```
