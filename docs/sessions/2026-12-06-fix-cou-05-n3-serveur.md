# Session du 2026-12-06 · COU-05 N3 serveur · `fix/cou-05-n3-serveur`

| | |
|---|---|
| Fait par | Codex |
| Chantier | COU |
| Dossier de mission | `..\travaux-planner\cou-05-n3-serveur` |
| Base | `a73c12c9` |
| Dernier commit de travail | `e31bae93` (plan seul). Cette fiche fait l'objet du commit suivant. |

## Objectif et plan

La consigne du coordinateur limite cette étape au [§ 4 ter de la conception N3](../conception/espace-de-cours/cou-05-n3-reprise.md#4-ter-serveur). Le plan propose de renseigner le poids à la création, de rattraper le cas ancien à la première ouverture autorisée et de garder la lecture de l'espace sans appel réseau. Les mesures du poids se partagent une seconde de délai réseau. Le plan décrit aussi la preuve sur les liens neufs, expirés et renouvelés, pour un dépôt et un épinglage.

## Fait

- `e31bae93` ajoute les cinq propositions du § 4 ter au seul plan. La fiche, le rapport et le bundle documentent la livraison de l'étape 1.
- L'index du dossier de mission est en lecture seule et la demande d'autorisation a échoué. Les commits ont été créés dans une copie locale issue de `a73c12c9` et sont livrés par bundle.

## Vérifié

- `git diff --cached --check` passe pour le plan. Le commit du plan contient un fichier et 67 lignes ajoutées.
- Relecture des trois services, des routes existantes et de la configuration de l'origine des fichiers. Le plan et la fiche sont les deux seuls fichiers de la livraison.
- **0 test applicatif exécuté.** Les unitaires, l'intégration MySQL, les contre-épreuves et la preuve des plages ont été spécifiés pour l'étape suivante. Aucun essai sur le serveur.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Le poids d'un support ancien peut-il apparaître après sa première ouverture ? | Rattrapage à l'ouverture puis affichage à la prochaine lecture de l'espace. Zéro appel réseau à la liste et 1 000 ms pour la mesure. | Visa attendu |
| 2 | Que faire si la signature `GET` refuse `HEAD` ou si la longueur manque ? | Un seul `GET` de plage pour lire les en-têtes, avec contrôle d'origine et sans redirection. Présenter au chef le volet serveur et sécurité pour validation. | Visa attendu |
| 3 | Quel état persister ? | Compléter seulement `taille` si elle est encore nulle, dans l'établissement de la requête. | Visa attendu |
| 4 | Quelle recette le chef lancera-t-il ? | Le script proposé vérifie les trois états du lien et lit deux octets au plus par support. Le vrai `206` sur téléphone reste requis pour l'activation. | À viser puis à exécuter après implémentation |
| 5 | Comment prouver la régression ? | Faux StudyLib et faux stockage en unitaire, intégration sur MySQL jetable et contre-épreuves ciblées par le coordinateur. | À viser puis à écrire |

## État laissé

- COU-05 → volet serveur N3, étape 1 livrée au coordinateur pour visa. Le côté mobile est tenu par l'agent de Cursor.
- La consigne confirme la relecture de l'étape 3 (#390). Les fiches indiquent le chantier COU ouvert. La ligne COU-05 du suivi récupéré est encore « à faire ».

## Reste à faire, dans l'ordre

1. Le coordinateur relit et fait viser les points serveur, sécurité et produit par le chef.
2. Après validation et nouvelle consigne, implémenter le § 4 ter et écrire les tests.
3. Le coordinateur exécute la recette MySQL et les contre-épreuves. Le chef lance la preuve serveur et obtient la preuve de reprise sur téléphone avant l'activation.

## Commandes de reprise

Le coordinateur importe le bundle depuis un dépôt contenant `a73c12c9`.

```powershell
$paquet = '..\boites\codex\sortie\2026-12-06-cou-05-n3-serveur-plan.bundle'
git bundle verify $paquet
git fetch $paquet refs/codex/cou-05-n3-serveur:refs/codex/cou-05-n3-serveur
git merge --ff-only refs/codex/cou-05-n3-serveur
```

Dans le dossier de mission, si le chef décide de publier après le visa :

```powershell
git push -u origin fix/cou-05-n3-serveur
gh pr create --base feat/cou-05-vu --head fix/cou-05-n3-serveur --title 'COU-05 N3 serveur · poids et plages des supports' --fill
```

La base proposée suppose que `feat/cou-05-vu` est encore la branche d'intégration. Si le lot parent est fusionné, choisir la base de la fusion.

## Prompt de reprise

```text
Tu reprends COU-05 N3 serveur sur fix/cou-05-n3-serveur dans
..\travaux-planner\cou-05-n3-serveur. Lis AGENTS.md, le plan, le suivi,
la boîte et docs/sessions/2026-12-06-fix-cou-05-n3-serveur.md.
Importe si besoin le bundle du plan sur refs/codex/cou-05-n3-serveur.
Le § 4 ter de docs/conception/espace-de-cours/cou-05-n3-reprise.md
est rédigé. Attends le visa et la consigne d'étape 2 avant de coder.
Après visa, écris les tests et le rattrapage dans le périmètre de mission.
Le coordinateur lance MySQL et les contre-épreuves. Le chef seul lance
la recette serveur. L'activation attend un vrai 206 sur téléphone.
Ne touche ni au lot mobile de Cursor ni à COU-04. Pas de push ni de gh.
```
