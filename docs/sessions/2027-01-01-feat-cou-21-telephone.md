# Session du 1er janvier 2027 · COU-21 · `feat/cou-21-telephone`

| | |
|---|---|
| Agent | Codex |
| Chantier | COU |
| Dossier | `..\travaux-planner\cou-21-telephone` |
| Dernier commit | `2d16d912b` (lot Serveur, départ de la mission) |

## Objectif et plan

Permettre à un enseignant de déposer plusieurs supports dans une classe depuis le téléphone. Le chef a validé le [plan COU-21](../conception/espace-de-cours/cou-21-depot-support-simple.md) dans `b40dad8ce`. Le contrat du serveur fixe les routes, la visibilité et les refus. [Contrat de l’espace de cours](../api/espace-cours.md)

## Fait

- « Choisir des fichiers » ouvre le sélecteur multiple dès le premier appui. Le second appui, après validation du sélecteur, publie ou garde les fichiers en brouillon. Le formulaire montre la destination présélectionnée, son état d’ouverture, les fichiers et leur retrait individuel. Les liens et les sections gardent des commandes secondaires.
- Le lot envoie un fichier à la fois. La route de classe reçoit le premier fichier d’une classe vide. Le premier support confirmé fixe la section des suivants. Les réponses 400, 413 et 415 laissent continuer le lot. Les réponses 408, 429 et 503 gardent le fichier en attente et donnent le message du serveur. Après une coupure, un 500, 502 ou 504, ou un arrêt en cours d’envoi, le bilan marque le fichier « À vérifier » et la classe se relit. Un titre identique ne confirme aucune arrivée. « Reprendre » renvoie les fichiers en attente.
- Le fichier brouillon part avec `?visible=false` et le lien avec `visible: false`. L’ancien serveur peut répondre que le support est visible. Le téléphone le masque alors par son identifiant. Si le masquage échoue, l’enseignant peut le relancer sans déposer le fichier une seconde fois. Le lot attend ce masquage avant de reprendre.
- Une copie confirmée, refusée ou retirée est effacée. Fermer l’écran ou se déconnecter libère les autres copies et arrête le lot. Si une lecture est en cours, sa copie reste jusqu’à la fin de cette lecture.
- Le bac à sable d’exécution interdit la création de `index.lock` dans le répertoire Git du dépôt principal. `git add` a répondu `Permission denied`. Les fichiers et la fiche sont sur disque pour le commit local du coordinateur.

## Skills appliqués

- `unslop` donne des commandes avec leur objet, des phrases d’erreur courtes et le même nom pour chaque état.
- `conception-mobile` fixe une action pleine par étape, le résultat près de chaque fichier et l’arrêt disponible après dix secondes.
- `impeccable` (registre produit) garde les boutons et les espacements du kit de Planner et présente la destination dans le formulaire.
- `expo-data-fetching` guide l’attente, l’arrêt, la reprise et la relecture après un résultat incertain. La documentation du sélecteur confirme le choix multiple et la copie en cache. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/document-picker/)
- `expo-design-system` guide le réemploi des composants d’appui, d’envoi, de formulaire et de progression.
- `react-native-best-practices` limite les lectures de fichiers à un envoi à la fois et libère chaque copie dès que possible.
- `securite-droits` maintient l’origine de Planner et les routes contrôlées par `espace_cours.ecrire`. Le lot n’ouvre aucun accès serveur supplémentaire.
- `protection-donnees` guide la purge des copies au retrait, à la fermeture et à la déconnexion, avec des fichiers fictifs pour les tests.
- `juridique` sert à vérifier le périmètre des supports. Le lot ajoute un parcours de dépôt et réutilise les formats déjà permis par le contrat.
- `equipe` borne les fichiers modifiés. Le coordinateur tient la ligne COU-21 du module et le suivi.
- `relecture-branche` guide la comparaison au départ `2d16d912b` et au contrat validé. `fin-de-session` fixe les contrôles, les écarts et la reprise dans cette fiche.

## Vérifié

- 69 tests réussis dans 7 suites ciblées, en 25,4 s. La suite entière du mobile revient au coordinateur.
- Deux modifications temporaires ont éprouvé les tests. En ignorant `id_section`, le test de destination échoue. En renvoyant les fichiers « À vérifier », les 5 cas de reprise incertaine échouent. Après rétablissement, les 17 tests du lot et les 69 tests ciblés passent.
- ESLint sur les 13 fichiers source touchés a donné 0 erreur et 0 avertissement. Le contrôle de casse du chemin a été désactivé sur la commande locale, car le bac à sable refuse la lecture du dossier parent. Le préréglage Expo seul ne connaît pas les variables globales de Jest ni les composants simulés anonymes des tests. `tsc --noEmit` affiche son aide faute de `tsconfig.json` dans le mobile.
- Les contrôles de neutralité, de charte et de diff passent. Le contrôle des données sensibles couvre les 6 441 fichiers suivis. Les mêmes règles ont été lues sur les 20 fichiers du lot, fiche comprise, sans signalement. Les skills attendus pour le lot sont présents dans la fiche.
- L’écran natif, le profil de réseau lent et les temps d’ouverture restent à vérifier sur le poste de recette.

```powershell
Set-Location mobile
node --require ./jest.esm-fix.js node_modules/jest/bin/jest.js --runInBand --runTestsByPath __tests__/lot-supports.test.js __tests__/classes-depot.test.js __tests__/classes-supports-ecran.test.js __tests__/supports-enseignant.test.js __tests__/copies-temporaires.test.js __tests__/copies-envoi-ecran.test.js __tests__/classes-annonce.test.js
```

## Grille d’interface (§ 9)

| N° | Contrôle | Résultat |
|---|---|---|
| 1 | Action principale | Oui dans les tests de rendu. Choix, publication et reprise apparaissent aux étapes utiles. |
| 2 | Clavier et focus | À vérifier sur appareil avec clavier. Les actions ont des rôles et des noms accessibles. |
| 3 | axe-core | Non exécuté. Les tests de rendu React Native ne produisent pas de DOM à auditer. |
| 4 | Noms et information sans couleur | Oui dans le diff et les tests. Les noms de fichier, les actions et les états sont écrits. |
| 5 | Cibles | Les boutons emploient les cibles du kit et la classe `min-h-12`. Mesure sur appareil à faire. |
| 6 | Autre voie que le glisser | Sans objet. La sélection et les commandes passent par des boutons. |
| 7 | Annulation et confirmation | Le formulaire a « Annuler » et les fichiers ont « Retirer ». Le retrait efface la copie et le fichier d’origine reste disponible au sélecteur. Publier demande un appui après l’affichage de la destination. |
| 8 | États de lecture | La page classe distinctement lecture, vide et échec. Une relecture en échec garde le bilan dans le test de rendu. Le dépôt n’a pas de filtre. |
| 9 | Refus et reprise | Testés. Les messages du serveur donnent leurs raisons. Les cas incertains disent de vérifier la section. Le détail de l’action suivante dépend aussi du libellé renvoyé par le serveur. |
| 10 | Textes et traductions | Libellés français et anglais demandés dans la mission. Les messages de refus viennent du serveur quand il les fournit. L’arabe exige son intégration dans le mobile. |
| 11 | Attente | Le suivi s’affiche à une seconde. Le test d’écran déclenche « Arrêter » à dix secondes avec un corps déjà parti. Temps observés sur appareil à vérifier. |
| 12 | 320 px et texte à 200 % | Mise en page en colonne. Rendu agrandi et capture à faire sur appareil. |
| 13 | Droite à gauche | Aucune propriété de position gauche ou droite ajoutée. Rendu à vérifier sur appareil. |
| 14 | Temps et poids | Les temps Jest sont indiqués ci-dessus. Aucune mesure de démarrage ou de poids d’un export mobile. |

## Écarts et questions

- Relecture de la coordination, 1er janvier : diff lu en entier, conforme au plan. Elle a retiré `choisirFichierSupport` et onze textes que plus aucun écran ne cite, puis commité les fichiers.
- Suite entière du téléphone, lancée par la coordination : 4 échecs sur 2 139 tests. Quatre phrases disaient « serveur », mot refusé à l’écran ; elles sont corrigées. Trois tests décrivaient l’ancien bouton « Ajouter » ; ils suivent le plan et protègent la même chose : un seul formulaire à la fois, rien de vide, la saisie gardée après une relecture manquée.
- Aucun écart de comportement identifié lors des tests ciblés. Sur un ancien serveur, un brouillon peut devenir visible jusqu’au masquage prévu par le contrat.
- Le coordinateur doit commiter les fichiers avec un accès en écriture à Git, relire la grille et lancer la suite mobile entière. Il tient le fichier du module et `suivi.md`.
- Aucune question de produit ouverte pour ce lot.

## Commandes pour le coordinateur

Depuis le dossier du lot, préparer le commit local avec la commande suivante.

```powershell
git add -- 'mobile/src/classes/PartieSupportsEnseignant.jsx' 'mobile/src/classes/choix.js' 'mobile/src/classes/depot.js' 'mobile/src/classes/textes.js' `
  'mobile/src/enseignant/supports/ActionSupport.jsx' 'mobile/src/enseignant/supports/DestinationSupport.jsx' 'mobile/src/enseignant/supports/FormulaireSupport.jsx' 'mobile/src/enseignant/supports/LotSupports.jsx' `
  'mobile/src/enseignant/supports/lotDepot.js' 'mobile/src/enseignant/supports/recu.js' 'mobile/src/enseignant/supports/textesDepot.js' 'mobile/src/enseignant/supports/useLotSupports.js' 'mobile/src/fichiers/copies.js' `
  'mobile/__tests__/classes-depot.test.js' 'mobile/__tests__/classes-supports-ecran.test.js' 'mobile/__tests__/copies-envoi-ecran.test.js' `
  'mobile/__tests__/copies-temporaires.test.js' 'mobile/__tests__/lot-supports.test.js' 'mobile/__tests__/supports-enseignant.test.js'
git diff --cached --check
node scripts/verifier-sensible.mjs --indexe
git commit -m "COU-21, téléphone : déposer plusieurs supports de cours"
git add -- docs/sessions/2027-01-01-feat-cou-21-telephone.md
git commit -m "COU-21, téléphone : fiche de session"
node scripts/verifier-skills.mjs 2d16d912b HEAD
```

## Commandes pour le chef de projet

Depuis le dépôt principal, après relecture et intégration du serveur.

```powershell
git -C "..\travaux-planner\cou-21-telephone" push -u origin feat/cou-21-telephone
gh pr create --draft --base main --head feat/cou-21-telephone --title "COU-21 : déposer plusieurs supports sur téléphone" --fill
```

## Prompt de reprise

```text
Reprends COU-21, lot Téléphone, dans ..\travaux-planner\cou-21-telephone sur feat/cou-21-telephone.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et docs/conception/espace-de-cours/cou-21-depot-support-simple.md.
Lis le contrat docs/api/espace-cours.md, la mission d’équipe et docs/sessions/2027-01-01-feat-cou-21-telephone.md.
Le lot Téléphone est écrit sur disque au départ 2d16d912b. Les 69 tests ciblés passent. Le coordinateur
commite, relit la grille, lance la suite mobile et organise la recette native. Le chef publie et fusionne.
N’écris que dans le périmètre du lot et reporte l’état du module et du suivi sur la branche de coordination.
```
