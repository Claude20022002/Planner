# Correctif · le parcours de désactivation repart propre au second essai — plan court

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) (tests de parcours) |
| Branche | `fix/parcours-desactivation-nettoyage` |
| Rédigé par | session Claude (mission des conflits mobiles), le 2026-12-24, relevé sur `origin/main` à `9a646b43` |
| Demandé par | coordinateur, consigne du 23 déc. à 23 h 54 (décision du chef vers 23 h 55) |
| **Validé** | **oui, par le coordinateur, le 24 déc. à 0 h 55**, tel qu'écrit (identifiant unique par essai et `finally` gardé) |

## 1. Défaut et critère de « terminé »

**Défaut.** Le premier test de `frontend/tests/parcours/desactivation.spec.cjs` (lignes 17 à 31) crée par le formulaire un administrateur d'identifiant fixe, `depart.essai`, et ne le retire jamais. La base des parcours est partagée par tout le passage (`workers: 1`) et la CI rejoue un test en échec une fois (`retries: process.env.CI ? 1 : 0`, `frontend/playwright.parcours.config.cjs:34`). Le second essai bute donc toujours sur la création : l'identifiant existe, le formulaire reste ouvert, et l'attente de la ligne 26 expire. Le rapport montre cette expiration au lieu de la cause du premier échec.

**Terminé quand :**
- deux essais de suite du même test, sur la même base et sans redémarrage, passent tous les deux ;
- sur le code d'avant, le même enchaînement échoue au second essai, sur la création (preuve que le test mord) ;
- les trois autres tests du fichier et les autres parcours ne changent pas.

## 2. Ce qui existe

- **Le motif est déjà dans le même fichier** : le troisième test (lignes 132 à 134) nomme son groupe et ses étudiants à chaque essai (`const essai = Date.now().toString(36)`, « un essai rejoué ne bute pas sur le précédent »). Il fait son ménage dans un `finally` sans échec (lignes 162 à 166).
- **La suppression est possible** : `DELETE /api/users/:id` (`backend/controllers/userController.js:216`) refuse un compte qui a un historique (`aUnHistorique`, `backend/services/desactivation/regles.js:80` : sessions, affectations, présences, quiz, reports, supports, annonces). Le compte de l'essai ne se connecte jamais et n'a rien de tout cela, donc la suppression passe. Une désactivation programmée encore attachée au compte est à vérifier à l'essai (§ 4).
- **Le compte est le plus récent** : la liste est triée par `id_user` décroissant (`getAllUsers`). Le compte créé est donc sur la première page.
- **Contournement de la pagination** : la boucle « page suivante » qui cherche l'enseignante au-delà de 50 comptes (`f303b838`) **n'est pas sur `main`**. Elle est sur la PR ouverte #608 (`feat/edt-09-e2-lecture`), autour des lignes 87 à 91. Ce correctif n'y touche pas. Il ne modifie que les lignes 17 à 31 et ajoute un `finally` : ce ne sont pas les mêmes lignes, donc pas de conflit de texte attendu avec #608.

## 3. Le choix

| Voie | Pour | Contre |
|---|---|---|
| **A. Identifiant unique par essai** (`depart.<essai>` et son adresse) | Ne dépend d'aucun ménage : même si l'essai précédent a planté avant son nettoyage, ou si la suppression est refusée, le suivant crée son compte. C'est le motif du troisième test | Laisse un compte par essai dans la base des parcours, si rien ne le retire |
| B. Nettoyage seul (`afterEach`, ou au début du test) | La base ne garde rien | Un ménage qui échoue (suppression refusée, test coupé avant le `finally`) remet le défaut. Au début du test, il faut d'abord retrouver le compte : la recherche de la page Comptes ne filtre que la page chargée (correctif `fix/adm-comptes-recherche`) |

**Proposition : A, plus un ménage sans échec dans un `finally`**, comme le troisième test. A corrige le défaut à lui seul. Le ménage retire le compte de l'essai (lecture de `GET /api/users?limit=100`, page 1, compte d'identifiant `depart.<essai>`, puis `DELETE /api/users/:id`) et ne fait jamais échouer le test. La base ne garde donc rien dans le cas courant. Si tu préfères A seul, le `finally` saute.

- Le nom et le prénom restent « Essai » et « Départ » : les boutons (« Désactiver Départ Essai ») et les messages du test ne changent pas. La ligne est trouvée par l'adresse, unique (`depart.<essai>@exemple.hestim.test`), et les boutons sont cherchés dans cette ligne. Un reste d'un essai précédent ne gêne donc pas.

## 4. Fichiers

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `frontend/tests/parcours/desactivation.spec.cjs` | modifié | lignes 17 à 31 : `essai`, identifiant et adresse uniques, ligne trouvée par l'adresse ; `try` / `finally` autour du reste du premier test, avec le ménage sans échec. Environ +12 lignes (167 → ~180) |

Aucun code du site ni du serveur. Aucune migration. Pas de donnée réelle : adresses en `exemple.hestim.test`, comme aujourd'hui.

## 5. Vérification (preuve qu'un second essai repart propre)

Les parcours demandent la base MySQL des parcours : je ne les lance pas. Le coordinateur les lance sur sa base jetable, avec ces deux commandes, depuis `frontend` :

```powershell
# Code d'avant (main) : le second essai doit échouer sur la création (formulaire resté ouvert)
npx playwright test --config=playwright.parcours.config.cjs desactivation.spec.cjs -g "motif, réactivation" --repeat-each=2 --retries=0
# Branche du correctif : les deux essais passent
npx playwright test --config=playwright.parcours.config.cjs desactivation.spec.cjs -g "motif, réactivation" --repeat-each=2 --retries=0
```

`--repeat-each=2` rejoue le test deux fois de suite dans le même passage, sur la même base : c'est exactement la situation de la CI après un échec. Je joins à la fiche les deux résultats qu'il m'envoie. En local, je vérifie seulement la syntaxe (`node --check`) et que la liste des tests est inchangée (`npx playwright test --list` sur ce fichier).

Le ménage se vérifie dans la même passe : après les deux essais, `GET /api/users?limit=100` ne contient aucun `depart.` (à lire dans la trace, ou par une dernière assertion du test, au choix du coordinateur).

## 6. Après le correctif de la recherche des comptes

**Oui, le contournement de `f303b838` sera à retirer** quand `fix/adm-comptes-recherche` et #608 seront sur `main`. La boucle « page suivante » deviendra : taper l'adresse de l'enseignante dans la recherche, attendre la réponse de `GET /api/users?…recherche=…`, puis trouver sa ligne. Ce sera un petit correctif de test à part, après les deux fusions. Je ne le fais pas ici.

## 7. Écart de forme à l'écriture du code

Entourer « le reste du premier test » d'un `try` réindenterait les lignes de l'enseignante (87 à 91), celles que #608 change : il y aurait conflit, contrairement au § 2. Le corps du `try` n'est donc **pas réindenté**, et un commentaire le dit. La réindentation viendra avec le petit correctif du § 6, après la fusion de #608. Le comportement reste celui du plan. Vérifié : `git merge-tree` avec `origin/feat/edt-09-e2-lecture` ne donne aucun conflit.
