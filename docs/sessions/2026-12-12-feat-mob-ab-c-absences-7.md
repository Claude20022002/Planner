# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Dernier commit | `d3d3b0b5` |

## Objectif et état

Le signal de 13 h 24 demande de fusionner `origin/feat/mob-ab-c` à `2ac7990a`, puis de livrer G6-9 et la couleur de la roue de rafraîchissement en deux commits. La fusion a échoué lors de la création de `ORIG_HEAD.lock` dans les métadonnées Git protégées. La demande d'élévation a été rejetée par l'outil d'approbation. La branche reste à `d3d3b0b5`. Aucun code ni test lancé. Guide Modern Web Guidance : aucun (application React Native).

## Commande de reprise avec accès Git en écriture

```powershell
git merge --no-edit origin/feat/mob-ab-c
```

Une fois les commits de produit relus, la session de la version C intègre le lot localement selon la consigne pour #500.

## Prompt de reprise

```text
Reprends MOB-15, lot 10, dans ..\travaux-planner\mob-ab-c-absences sur
feat/mob-ab-c-absences. Lis AGENTS.md, la mission lot 10 et le signal du
coordinateur du 12 déc. à 13 h 24. La version C distante est à 2ac7990a.
Vérifie que sa fusion dans le lot 10 est faite. Puis livre G6-9 suivant
l'audit : indicateur dans le bouton, progression après 1 s, « Arrêter »
après 10 s et un test qui prouve l'arrêt de la requête. Fais à part la roue
d'absences via couleursRoue(couleurs) et le retrait de son exception dans
couleurs-etat.test.js. Mets à jour la fiche et rapporte les tests. Après ce lot,
reprends le correctif BIB-07a document refusé selon le signal de 13 h 24.
```
