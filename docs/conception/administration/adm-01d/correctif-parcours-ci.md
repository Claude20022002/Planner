# ADM-01 lot d : correctif des deux parcours rouges de #671 (plan court)

Fonction ADM-01 lot d, branche `feat/adm-01d-navigation`, 25 déc. 2026. Plan soumis au visa du coordinateur de Cursor (correctif de test, sans migration ni garde touchée).

## Constat

La CI de #671 échoue sur les mêmes deux parcours aux runs 51700156107 (`0424fea2`) et 51761976075 (`6f7b39a0`). Main est verte à `f7d75801`.

1. `projetsFiliere.spec.cjs:9` dépasse 90 s aux deux essais.
2. `referentiel-filieres.spec.cjs:69`, enseignant, étape « Accès refusé depuis groupes » : le titre du refus est introuvable aux deux essais.

## Cause (une seule, dans le test)

**Échec 2, la cause première.** La trace du run 51761976075 (rapport `rapport-parcours`) s'arrête sur `projetsFiliere.spec.cjs:39`, `getByRole('link', { name: 'Projets de filière' }).click()` sur `/applications`. L'action reste ouverte jusqu'au délai.

Le lot d a changé la grille (plan, § 4.2 ; rubrique placée par `rubriques.js:51`). « Projets de filière » n'est plus une tuile de la grille : c'est une rubrique de l'application **Pédagogie**. Hors recherche, la grille ne montre que les tuiles d'application. Les liens des rubriques n'y paraissent qu'en recherche (`GrilleApplications.jsx:62-64`, composant `Raccourcis`). Le lien que le test attend n'existe donc plus. Le code suit le plan visé ; seul le test est resté sur l'ancienne grille.

**Échec 1, une conséquence.** Le parcours `projetsFiliere` nomme l'enseignante du seed responsable de la filière GEN (ligne 36), puis la retire dans son `finally` (ligne 123). Au délai, cette requête est coupée (`RequestContext.delete: Test timeout`, journal du run). L'enseignante reste alors responsable de GEN. Or un responsable de filière ouvre `/gestion/groupes`, par `enseignants.fiche` à portée filière : c'est voulu, et vérifié par le parcours de la ligne 87. Il reste hors de `/gestion/filieres` (Q-F4). C'est exactement ce que montre la CI : l'étape « filieres » passe, l'étape « groupes » échoue, et l'étudiant passe. Ni la garde ni `droitsPages.js:53` ne sont en cause : ce parcours passe dès que l'enseignante n'est plus responsable.

## Correction (test seul)

Fichier : `frontend/tests/parcours/projetsFiliere.spec.cjs`.

- **Ligne 39** : le responsable atteint la rubrique par la recherche de la grille, comme `applicationsClavier.spec.cjs:9-18`. Il remplit le champ « Rechercher une application ou une rubrique » avec « Projets de filière », puis clique le lien exact « Projets de filière » de la navigation « Applications disponibles ».
- **Ligne 115** (l'étudiant hors filière) : la même recherche, puis l'absence du lien. Sans recherche, l'assertion serait vraie quoi qu'il arrive, puisque la grille ne montre jamais ce lien. Avec la recherche, elle vérifie encore que la rubrique ne lui est pas offerte.

Aucun changement dans `referentiel-filieres.spec.cjs`, ni dans `droitsPages.js`, ni dans aucune garde ou page. **La relecture de sécurité de l'équipe 6 n'est donc pas à refaire.**

Hors de ce correctif, et à décider par le coordinateur : le `finally` de `projetsFiliere` laisse l'enseignante responsable quand le parcours dépasse son délai, ce qui fait échouer le parcours suivant sans lien apparent. On pourrait le rendre plus robuste, par exemple avec un `test.afterAll` ou une remise à zéro au début de `referentiel-filieres`. Je propose de ne pas le faire dans #671.

## Vérification

1. `npm ci` dans le dossier, puis la base jetable `planner_jetable_adm01d` (port 3316), sous le verrou du poste, un parcours à la fois.
2. `projetsFiliere.spec.cjs` seul, puis `referentiel-filieres.spec.cjs` seul : tous deux verts.
3. `applications.spec.cjs` et `applicationsClavier.spec.cjs`, qui lisent la même grille : verts.
4. Un commit pour le test, et un retour au coordinateur avec le SHA. Aucun push.
