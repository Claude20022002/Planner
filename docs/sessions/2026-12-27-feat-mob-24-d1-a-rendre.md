# Session du 27 déc. 2026 : feat/mob-24-d1-a-rendre

- **Fonction** : MOB-24, lot D1, les devoirs avec fichier dans « Mes cours » de l'étudiant.
- **Demande** : le chef, 27 déc. (accès aux supports du prof, rendre des rapports). Avenant au plan : [mob-24-page-du-cours.md](../conception/application/mob-24-page-du-cours.md), dernière partie, visé par la coordination (S, sans migration ni droit nouveau).
- **Base** : #702 (`54470c295`). À fusionner après elle.

## Fait

- Page du cours : « À rendre » montre les devoirs et leur état, puis les projets. Au toucher : la fiche du devoir.
- Liste : « À rendre le 4 janv. » passe avant les supports nouveaux.
- Retour sur l'écran : relecture silencieuse, un devoir rendu ne se lit plus « À rendre ».
- Serveur : `GET /etudiant/cours` compte aussi les devoirs visibles. Rien n'est lu si `DEVOIRS_FICHIER_ACTIFS` est éteint.

## Vérifié

- Tests unitaires du serveur : 9 verts pour « Mes cours ». Téléphone : 38 verts pour les écrans de cours, 360 pour les règles d'ensemble. ESLint sur `src` : 0 erreur. Neutralité : verte.
- Essai local, vraie base : le cours reste dans la liste avec un devoir seul ; la liste d'une autre classe ne reçoit pas ce cours.

## Non vérifié

- Le test d'intégration ajouté (`devoirsFichier.test.js`) n'a pas tourné sur le poste, faute de mémoire : la CI le joue.
- Aucun écran vu sur un vrai téléphone.

## À savoir pour la mise en service

Sans `SUPPORTS_COURS_STOCKAGE=bibliotheque`, les supports partent vers StudyLib : sans ce service, le dépôt du prof répond 502.

## Prompt de reprise

```text
Tu reprends MOB-24, lot D1, sur feat/mob-24-d1-a-rendre, dossier ..\travaux-planner\mob-24-d1-a-rendre.
Lis AGENTS.md, l'avenant du 27 déc. dans docs/conception/application/mob-24-page-du-cours.md et cette fiche.
Fait : code et tests. Reste : lire la CI, recette sur téléphone, fusion après #702.
Le lot D2 (natures TD et TP) attend le lot B.
```
