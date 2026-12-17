# Session du 13 décembre 2026 · VSC-15 · `feat/vsc-15-projets-filiere`

| | |
|---|---|
| Fait par | Codex |
| Fonction | VSC-15 · Projets de filière · lot site |
| Dossier de travail | `..\travaux-planner\vsc-15-projets-filiere` |
| Dernier commit | `b405319e`, lot serveur relu par le coordinateur |

## Objectif et plan

Étape 3 du [plan visé par le chef](../conception/vie-scolaire/vsc-15-projets-filiere.md), selon le [contrat VSC-15](../api/projets-filiere.md). Missions du coordinateur de 20 h 35 et de 20 h 42.

## Fait

- La tuile Projets de filière apparaît dans Applications lorsqu’un compte peut créer un projet ou lorsque la liste privée lui retourne un résultat. La liste est paginée et chaque projet a une adresse directe. La fiche donne le rattachement, l’encadrant, les jalons triés par le serveur et les pièces avec leur poids. Elle s’imprime depuis une fenêtre qui contient uniquement le contenu pédagogique.
- Le formulaire saisit filière et année à la création, cours ou projet annuel, groupes de la filière et de l’année, jalons datés, encadrant et conservation. Il affiche l’échéance du dernier jalon augmentée de 90 jours et conserve les champs après un refus. La fiche du brouillon permet d’ajouter jusqu’à cinq pièces, puis de publier. Le retrait du projet et celui d’une pièce demandent confirmation. Les écritures utilisent le client CSRF commun.
- La liste des enseignants garde le comportement prévu à 20 h 42. Sur `403`, l’encadrant existant est affiché en lecture seule avec « Liste des enseignants indisponible pour votre rôle ». Le champ est omis de l’écriture. Un compte enseignant responsable qui peut lire le référentiel sélectionne normalement l’encadrant. Les dates civiles sont calculées ou formatées en UTC et l’année courante utilise l’horloge de l’école.
- Les textes du module sont en français, anglais et arabe. Les composants suivent la charte et les guides locaux sur la validation après interaction et le dialogue. La démo publie le projet fictif « Capteur de température », ses trois jalons et son PDF généré, avec deux étudiants fictifs. Le projet de démonstration est conservé pour rester accessible entre les lancements. Les étudiants changent leur mot de passe provisoire à leur premier accès.
- Le parcours `projetsFiliere.spec.cjs` joue un responsable enseignant, un refus réel de validation récupérable, le repli d’encadrant sur un `403` simulé, le dépôt PDF, la confirmation de publication, l’impression et le refus pour un étudiant hors filière. Les parcours du lanceur intègrent la sixième tuile pour l’administration.

## Vérifié et écarts

- Quinze tests Node ciblés réussis, dont sept VSC-15 et huit du catalogue. `frontend/package.json` utilise `node --test`. Vitest est absent des dépendances locales. Les assertions du repli vérifient l’état non modifiable, l’encadrant affiché et son omission du corps d’enregistrement. Le parcours Playwright vérifie aussi le champ rendu et le `PATCH`.
- ESLint ciblé · 0 erreur, 2 avertissements de longueur sur `App.jsx` et `services/api.js`, déjà au-dessus de la limite avant le lot. Les nouveaux composants restent sous la limite de la mission. `git diff --check` et le contrôle de neutralité passent.
- La démo, le build et les parcours navigateur attendent leur exécution. Les contrôles de grille d’interface à terminer en navigateur couvrent axe-core, clavier et focus, contraste, tactile, RTL, zoom à 200 %, impression, réseau lent et budget de poids. Le compte planification seule doit être recetté après #445 (R106).
- Le lot est laissé dans le dossier de travail à la demande du coordinateur, qui fera le commit après relecture. Zéro nouveau commit côté Codex.

## État laissé et reprise

VSC-15 → lot site en relecture. Le coordinateur vérifie les changements, rejoue la démonstration et les parcours, complète la grille du § 9 des règles d’interface et reporte l’état dans le suivi. Après fusion, transmettre le [contrat](../api/projets-filiere.md) à la version C. Aucune décision produit nouvelle n’est demandée au chef.

Depuis `frontend/`, quand le poste le permet.

```powershell
node --import ./scripts/import-json-tests.mjs --import ./scripts/horloge-tests.mjs --test src/components/projets-filiere/modeleProjet.test.js src/components/applications/catalogue.test.js
npm run test:parcours -- projetsFiliere.spec.cjs applications.spec.cjs applicationsClavier.spec.cjs --project=chromium
npm run build
npm run demo
```

Le chef peut publier la branche après recette et commit du coordinateur.

```powershell
git push -u origin feat/vsc-15-projets-filiere
gh pr create --base main --head feat/vsc-15-projets-filiere --title "VSC-15 : projets de filière" --fill
```

## Relecture du coordinateur (13 déc., 21 h 20)

Lot du site **accepté**, commité par le coordinateur à la place de Codex.

- Rejoué : les 15 tests Node ciblés (verts) ; `npm run build` (vert) ; `verifier-neutre` (propre) ; les parcours `projetsFiliere`, `applications` et `applicationsClavier` sur Chromium, avec un MySQL 8.4.13 jetable et sans solveur : 13 sur 13 au total, après un correctif.
- Correctif du coordinateur, dans `tests/parcours/projetsFiliere.spec.cjs` : le 403 simulé de `GET /api/enseignants` n'avait qu'une réponse (`times: 1`). En développement, `StrictMode` lance la lecture deux fois et annule la première, qui consommait le 403. La seconde lecture recevait alors la vraie liste. La route reste en place jusqu'au `PATCH`, puis elle est retirée.
- `applications.spec.cjs` a dépassé une fois son délai à la première ouverture de `/connexion` (Vite à froid). Il est passé au second lancement sans changement.
- Cru sur parole : ESLint ciblé. Pas rejoué : `npm run demo`. Reste avant la PR : la grille du § 9 des règles d'interface (axe-core, RTL, 200 %, réseau lent, poids), et la recette d'un compte planification seule après #445 (R106).

## Prompt de reprise

```text
Reprends VSC-15 dans ..\travaux-planner\vsc-15-projets-filiere sur
feat/vsc-15-projets-filiere. Lis AGENTS.md, le plan VSC-15 visé, le contrat
docs/api/projets-filiere.md et cette fiche. Le lot site repose sur b405319e.
Rejoue les commandes de recette, vérifie la grille d’interface, relis et
commite le lot. Après #445, vérifie le choix d’encadrant avec un compte doté
de la seule planification. Le chef publie la branche, puis le coordinateur
transmet le contrat à la version C après fusion.
```
