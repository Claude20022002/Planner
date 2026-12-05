# Session du 2026-12-05 · QUA-13 · `test/qua-13-recette-automatique`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), sous-agent du coordinateur de nuit |
| Chantier | QUA (hors chantier) |
| Dossier de travail | `..\travaux-planner\qua-13-recette-automatique` |
| Dernier commit | `033b118f` (code), puis cette fiche |

## Objectif de la session

Coder le **lot a** de QUA-13 : le profil « administration » de la recette automatique. Il part d'une base neuve et va jusqu'au premier mois publié, sans intervention, et produit un rapport HTML et Markdown avec captures.

## Plan

[Conception QUA-13](../conception/qualite/qua-13-recette-automatique.md), visée par le chef le 30 nov. (§ 4.1, 4.3 à 4.5, 8 et 9). Consigne : « Prompt du lot a » de la [fiche de mission](../plan/missions/qua-13-recette-automatique.md).

## Fait

- `4a855ca6` QUA-13 · lot a : recette automatique du profil administration, de la base neuve au premier mois publié. Cela comprend :
  - le dossier `frontend/tests/recette/` : lanceur, services, moteur, catalogue de 31 étapes, données fictives, collecte, rapport HTML et Markdown, 8 tests du moteur ;
  - le script `test:recette` dans `frontend/package.json`.
- `033b118f` QUA-13 · lot a : préchauffage du site et cache Vite propre ; ligne du module.

Commande, depuis `frontend/` (les valeurs sont celles de l'environnement local de cette nuit) :

```powershell
$env:DB_HOST='127.0.0.1'; $env:DB_PORT='3351'; $env:DB_USER='root'; $env:DB_PASSWORD='<mot de passe local>'
$env:RECETTE_PORT_API='5091'; $env:RECETTE_PORT_SITE='5194'; $env:RECETTE_PORT_SOLVEUR='8093'
$env:RECETTE_SOLVEUR_IMAGE='hestim-solver:qua13'; $env:RECETTE_SORTIE='<dossier hors du dépôt>'
npm run test:recette
```

Les autres variables sont décrites en tête de `frontend/tests/recette/lancer.mjs`. Le rapport par défaut va dans `frontend/test-results/recette/`, ignoré par git.

## Vérifié

- **Preuve 1, de la base neuve au mois publié** : vert, code 0. 26 étapes réussies, 0 en échec, 5 attendues, 0 bloquée, en 3 min 10 s.
  - La génération place 2 séances : les lundis 4 et 18 janvier 2027, à 08:30, salle N-101, avec Moreau. Aucune séance le 11, jour férié.
  - Le mois 2027-01 est publié.
- **Preuve 2, deux bases neuves** : deuxième exécution verte, code 0, en 2 min 59 s. Le rapport indique « Mêmes statuts, étape par étape ».
- **Preuve 3, version fautive** : copie hors dépôt où la lecture du mois perd les séances générées (`edtMensuel.js`).
  - Résultat : rouge, code 1. ADM-A27 à ADM-A30 réussissent ; **ADM-A31 échoue** (motif régression : l'EDT publié n'affiche plus « Algorithmique »).
  - Totaux : 25 réussies, 1 en échec, 5 attendues, en 4 min 0 s, dont 42 s de préchauffage du site dans un dossier neuf.
- **Contrôle après `033b118f`**, avec `npm run test:recette` : vert, code 0, en 3 min 46 s. 26 réussies, 5 attendues. Préchauffage de 42 s (premier remplissage du cache de Vite) ; 25 captures, 2,0 Mio.
- **Preuve 4, rapport** : HTML et Markdown lisibles hors ligne (CSP, aucun lien externe, liens relatifs).
  - Captures masquées : mots de passe et `code` partout ; toutes les saisies et la liste des codes de secours sur les écrans du premier compte.
  - Aucun secret trouvé à la recherche. Le rapport ne figure pas dans `git status`.
- **Preuve 5, règles du dépôt** :
  - `node scripts/verifier-neutre.mjs` passe ;
  - `npx eslint tests/recette` : 0 erreur ; `npm run lint` : aucune erreur nouvelle ;
  - fichiers de 159 lignes au plus, avec un commentaire de rôle en tête ;
  - `node --test tests/recette/verdict.test.mjs` : 8 tests réussis sur 8.
- Bases `_test` supprimées après chaque exécution ; conteneurs du solveur arrêtés.
- Non lancé, comme demandé : la suite complète `frontend/tests/parcours/`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | ADM-A20 (créer un enseignant à l'unité, sans import) n'a pas de fonction au plan. Laquelle la portera ? | Proposition : ouvrir une fonction ADM (fiche enseignant et compte dans le même formulaire). | en attente du chef |
| 2 | L'import d'enseignants exige `departement`, ce que l'écran ne dit pas. Sans cette colonne, il affiche une erreur Sequelize brute (« notNull Violation… »). | Proposition : un correctif (message en français, colonne marquée obligatoire dans le modèle de fichier). La recette remplit la colonne. | en attente du chef |
| 3 | L'enseignant accepte son service (la génération ne place que les services acceptés). Le lot a passe par un mot de passe provisoire donné par la direction (ADM-A24 à A26), car les courriels sont ignorés en NODE_ENV=test et l'invitation ne peut être suivie. | Proposition : garder ce chemin pour le lot a ; un serveur de courriel de test (lot b ou d) jouera l'invitation. | en attente du chef |
| 4 | Faut-il masquer toutes les saisies sur toutes les captures, ou seulement sur les écrans sensibles (choix actuel, plus lisible) ? | Proposition : garder le choix actuel ; les données sont fictives. | en attente |
| 5 | L'image du solveur par défaut est `hestim-solver:parcours`, comme pour les parcours. | Proposition : la garder ; la CI construira la sienne. | en attente |
| 6 | Sur une base neuve, la marque s'affiche en double (« PLANNER \| PLANNER »). | Proposition : défaut mineur, à rattacher à MOT ou UIX. | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-13 → en cours. Le lot a est codé et prouvé ; restent les lots b à d et le flux de CI.
- Écarts au plan :
  - trois étapes ajoutées pour l'enseignant (A24 à A26), parce que la génération exige un service accepté ;
  - la vue publiée est relue côté administration (EDT du mois et API d'état) ; la lecture par l'étudiant viendra au lot c ;
  - la faute de la preuve 3 est placée dans `edtMensuel.js` ;
  - le préchauffage du site est compté à l'infrastructure ;
  - la configuration Vite propre à la recette (`fs.allow`, cache) est imposée par les `node_modules` en jonction.
- Constats sur l'application (étapes « attendues » ou notes) : ADM-A06 (PLA-05), A08 (ADM-04), A11 (ADM-11), A20 (questions 1 et 2), A23 (ADM-03). Le push et le courriel sont inactifs en test.

## Reste à faire, dans l'ordre

1. Le chef répond aux questions 1 à 3.
2. Visa du chef sur `.github/workflows/recette.yml` (flux de CI, non écrit).
3. Lots b, c et d (autres profils, lecture étudiante du mois publié, invitations par courriel).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-13-recette-automatique" push -u origin test/qua-13-recette-automatique
gh pr create --base main --head test/qua-13-recette-automatique --title "QUA-13 : recette automatique, lot a (administration)" --fill
```

## Prompt de reprise

```text
Tu reprends QUA-13 (recette automatique sur base neuve) du module QUA, sur la branche
test/qua-13-recette-automatique, dans le dossier ..\travaux-planner\qua-13-recette-automatique.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/qualite/qua-13-recette-automatique.md, la fiche de mission
docs/plan/missions/qua-13-recette-automatique.md et cette fiche
(docs/sessions/2026-12-05-test-qua-13-recette-automatique.md).
Fait : lot a (profil administration, base neuve -> premier mois publié), npm run test:recette
depuis frontend/, 26 réussies et 5 attendues, vert ; preuve de la version fautive (ADM-A31, code 1).
Reste : lots b à d ; flux de CI recette.yml au visa du chef.
Questions en attente : 1 à 6 de cette fiche (ADM-A20, erreur brute de l'import, mot de passe
provisoire au lieu de l'invitation, masques, image du solveur, marque en double).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ;
jamais npm install ni npm ci dans un dossier de travail dont node_modules est une jonction.
```
