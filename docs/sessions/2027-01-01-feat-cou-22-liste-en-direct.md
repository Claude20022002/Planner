# Session du 2027-01-01 · COU-22, lot 0 · `feat/cou-22-liste-en-direct`

| | |
|---|---|
| Fait par | Session de coordination de Cursor |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-22-liste-en-direct` |
| Dernier commit | `67fba6ce8` (code) |

## Objectif de la session

Pendant l'appel, la liste du téléphone du prof se met à jour quand les étudiants scannent.

## Plan

[cou-22-projection.md](../conception/espace-de-cours/cou-22-projection.md), § 10, avenant 1, lot 0, validé par le chef le 1er janvier 2027.

## Fait

- `67fba6ce8` : la liste se relit tant que l'appel est ouvert et l'écran visible ; une marque du prof n'est pas écrasée ; une coupure se dit. Aucun changement du serveur ni du site, aucune migration.
- Rythme : 4 secondes, puis 15 secondes quand rien n'a changé depuis 2 minutes. La raison est dans le plan.

## Skills appliqués

- `unslop` : phrases, commentaires et fiche courts.
- `conception-mobile` : pas servi ; l'écran garde sa forme, seule une phrase de coupure s'ajoute, dans le bandeau existant.
- `impeccable` : pas servi, même raison.

## Vérifié

- `appel-suivi.test.js`, six tests : sans le suivi, les six échouent ; sans la protection des marques, ou sans le rythme lent, le test concerné échoue.
- Suite entière du téléphone : 2 126 tests verts. ESLint sans remarque sur les fichiers touchés.
- Pas d'essai sur un téléphone ni sur un émulateur, ni avec un vrai scan.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` : COU-22, lot 0 codé, à envoyer.

## Reste à faire, dans l'ordre

1. Essai : un prof ouvre l'appel, un étudiant scanne, son nom passe à « présent ».
2. Lot 1 : le QR code en grand sur le téléphone du prof.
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
Fait : lot 0. Reste : essai sur un téléphone, puis lot 1 sur sa branche.
Règles : pas de code hors du plan validé ; suivi.md non modifié ; jamais de git push sans accord du chef.
```
