# MOB-ab-c · Lot 13u : session perdue et nom de filière — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | constat du second créneau (fiche `95266a2c`, deux écarts). Décision du chef du 14 déc., 20 h 15, mission du coordinateur 20 h 34. `git status` : aucun fichier suivi modifié. |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance |
| Rédigé | le 2026-12-14, agent de Cursor |
| **Validé** | coordinateur, 15 déc., 0 h 55. Précisions : l'état « déconnecté » n'est posé qu'après la fin de `purgerTelephone` ; chaque étape de la purge est protégée, et le rappel de session perdue l'appelle sans await, avec un catch ; `ligneParcours` n'écrit que du texte (un objet sans nom ni code, ou un autre type qu'une chaîne ou un objet, ne donne rien). |

## 1. Objet et critère de « terminé »

Deux écarts, rien d'autre.

1. Au démarrage, des jetons absents ou illisibles vident le téléphone comme la déconnexion : clés `planner.cache.*` (dont le fil d'Alertes, lot 13q), `cache/apercu`, `cache/bibliotheque`. Un seul chemin de purge, appelé par la déconnexion, par la session perdue en cours d'usage, et par ce démarrage. Un démarrage hors réseau avec des jetons encore là ne purge pas.
2. Le Compte affiche le nom de la filière, le code s'il n'y a pas de nom, rien si `filiere` est `null`. Puis l'année, comme aujourd'hui (`niveau`). Plus de « [object Object] ».

## 2. Cause, lue dans le code

`AuthContext.jsx`, au démarrage : `chargerJetons` qui rend null fait `setEtat('deconnecte')` et s'arrête (vers la ligne 81). `oublier` (déconnexion) et le rappel `definirSurSessionPerdue` appellent déjà `definirTitulaire(null)`, `viderApercu`, `viderCopiesDocuments` et `viderCache`, mais ce sont deux copies, et le rappel n'attend pas `viderCache`.

`compte/PhotoProfil.jsx` joint `utilisateur.filiere` et `utilisateur.niveau`. Depuis #517, `GET /api/auth/me` rend `user.filiere = { code, nom }` ou `null` (`docs/api/README.md` sur `main`). Un objet devient « [object Object] ». `centre-ecrans.test.js` fige cette jointure.

## 3. Ce qui change

`AuthContext.jsx` : une fonction `purgerTelephone` (titulaire, aperçu, bibliothèque, `viderCache` attendu). Chaque étape est dans son propre essai : une erreur n'empêche pas la suivante. `oublier` et le démarrage sans jetons l'attendent, puis seulement posent « déconnecté ». Le rappel de session perdue l'appelle sans await, avec un catch. Le démarrage hors réseau (`RESEAU`) reste sur `restaurerTitulaire`.

`compte/parcours.js` (neuf) : `ligneParcours(filiere, niveau)`. Objet : le nom s'il est un texte, sinon le code. Chaîne : écrite telle quelle. `null`, objet sans nom ni code, ou autre type : rien de ce côté. L'année seulement si c'est un texte. `PhotoProfil` affiche ce texte. `centre-ecrans.test.js` vise l'appel au lieu de la jointure brute.

Hors lot, non touchés : la pastille de la cloche à 200 %, les illustrations grises hors réseau.

## 4. Vérification

Un test de régression par écart, sans émulateur :

- `apercu-dossier.test.js` : `chargerJetons` rend null → `viderApercu`, `viderCopiesDocuments` et `viderCache` sont appelés, comme à la déconnexion, et « déconnecté » n'arrive qu'après la fin de la purge, même si une étape échoue. Le test « démarrage hors réseau » reste : pas de purge.
- `parcours.test.js` (neuf) : `{ nom, code }` → le nom ; `{ code }` → le code ; `null` → l'année seule s'il y en a une ; objet vide → pas de « [object Object] ».

Puis ces tests seuls. La suite mobile (`npx jest -w 2`) seulement s'il reste au moins 1,5 Go de mémoire libre, après le visa.
