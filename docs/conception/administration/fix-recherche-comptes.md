# Correctif · la recherche des comptes et des étudiants porte sur toute la liste (plan court)

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · correctif, sans chantier |
| Mission | [fix-recherche-comptes](../../plan/missions/fix-recherche-comptes.md) (branche `doc/mission-fix-recherche-comptes`, non encore fusionnée) |
| Branche | `fix/recherche-comptes`, dossier `..\travaux-planner\recherche-comptes`, depuis `origin/main` (`fa50a4e4`) |
| Rédigé par | Claude Code (Opus 5.5), le 2026-12-24 |
| Taille | M : deux routes de liste, deux écrans, sans migration |
| **Validé** | **par Claude20022002 le 2026-12-24** (outil de questions, « Je valide tel quel ») ; visé par le chef, car la recherche des étudiants passe par le filtre de portée (sécurité) |
| Corrigé en codant | 24 déc., **accepté par le chef** : une recherche sans résultat renvoie une page vide, et la liste afficherait « Aucune personne enregistrée » avec le bouton de création. Les hooks rendent `rechercheActive`, et `ListeComptes.jsx` et `ListeEtudiants.jsx` (une ligne chacun) n'annoncent une liste vide que sans recherche en cours : sinon « Aucun résultat ». Aussi, dans `useEtudiants`, le chargement de la liste complète des comptes (`loadUsers`) passe dans son propre effet, pour ne pas repartir à chaque recherche |

## 1. Le défaut

Sur les pages **Utilisateurs** et **Étudiants**, le site charge une page de la liste (10 lignes par défaut), puis la recherche filtre ces seules lignes en mémoire. Un compte ou un étudiant qui n'est pas sur la page affichée est introuvable. L'écran le dit en petit (« Recherche dans la page actuelle »), mais un administrateur conclura que la personne n'existe pas et risque de créer un doublon. Le tri par colonne de la page Utilisateurs a la même limite.

| Fait | Source |
|---|---|
| Comptes : `userAPI.getAll({ page, limit })`, puis `visibles` filtre la page sur nom, prénom, identifiant, e-mail ; tri local par `useSortableTable` | `frontend/src/components/comptes/useComptes.js:33, 27, 49-52` |
| Colonnes triables : nom, prénom, identifiant, e-mail | `frontend/src/components/comptes/ListeComptes.jsx:13` |
| `GET /api/users` : `page`, `limit`, `role` ; ordre `id_user DESC` | `backend/controllers/userController.js:28-42` |
| Étudiants : `etudiantAPI.getAll({ page, limit })`, puis `filteredEtudiants` filtre la page sur nom, prénom, numéro ; aucune colonne triable | `frontend/src/components/etudiants/useEtudiants.js:50-66, 185-190` |
| `GET /api/etudiants` : `niveau`, `id_groupe`, **portée** (`groupesDansPortee`, R154) ; ordre `numero_etudiant ASC` ; `Etudiant.belongsTo(Users)` et `hasOne(Appartenir)` : pas de sous-requête, `$user.nom$` est utilisable | `backend/controllers/etudiantController.js:19-84` ; `backend/models/definitions.js:120, 269` |
| Le compteur « N résultats » compte la page ; `pageCourante` ajoute l'avertissement | `frontend/src/components/gestion/RechercheGestion.jsx` ; `pages/gestion/{Utilisateurs,Etudiants}.jsx` |
| Le serveur borne `limit` à 100 | `backend/utils/paginationHelper.js` |
| Base MySQL : `LIKE` ignore la casse et les accents avec le classement par défaut | `backend/config/db.js:13` |

## 2. Réponses du chef (24 déc., outil de questions)

| N° | Question | Réponse |
|---|---|---|
| 1 | Le tri | **par le serveur**, sur les quatre colonnes triables de la page Utilisateurs ; la page Étudiants n'a pas de tri |
| 2 | Quand chercher | **dès 1 caractère**, après **300 ms** sans frappe |
| 3 | Recherche et filtres | **elle s'ajoute** aux filtres ; la portée ne peut jamais être élargie |
| 4 | Le compteur | **le total trouvé**, toutes pages confondues, sans la mention « page actuelle » |

## 3. Critère de « terminé »

1. Sur les deux pages, la recherche trouve une personne **où qu'elle soit dans la liste** ; une nouvelle recherche revient en page 1 ; la pagination porte sur les résultats.
2. Le compteur dit le total trouvé ; « Recherche dans la page actuelle » n'apparaît plus sur ces deux pages.
3. Sur Utilisateurs, un tri par nom, prénom, identifiant ou e-mail range **toute la liste**.
4. Requête paramétrée ; `%`, `_` et `\` tapés sont pris littéralement ; un texte de plus de 100 caractères est coupé.
5. **La portée tient** : un responsable pédagogique qui cherche un étudiant hors de ses filières n'obtient rien (test d'intégration).
6. Droits et champs renvoyés inchangés.

## 4. Solution

### 4.1 Serveur

Un module pur, `backend/services/recherche/listes.js` (≈ 40 lignes) :

- `motifRecherche(q)` : `null` si `q` est vide après `trim` ; sinon `%texte%`, texte coupé à 100 caractères, `\`, `%` et `_` échappés (même règle que `services/absences/guichet.js:25`) ;
- `filtreComptes(q)` : `{ [Op.or]: [nom, prenom, identifiant, email] LIKE motif }`, ou `null` ;
- `filtreEtudiants(q)` : `{ [Op.or]: ['$user.nom$', '$user.prenom$', numero_etudiant] LIKE motif }`, ou `null` ;
- `ordreComptes(tri, sens)` : `tri` dans la liste fermée `nom, prenom, identifiant, email`, `sens` `asc` ou `desc` ; toute autre valeur rend l'ordre d'aujourd'hui, `id_user DESC`. Le tri ajoute `id_user` en second critère, pour une pagination stable.

Les contrôleurs n'ajoutent que l'appel (quelques lignes chacun) :

- `getAllUsers` : `where = { ...filtre du rôle, ...filtreComptes(req.query.q) }` (les deux s'ajoutent, réponse 3), `order: ordreComptes(req.query.tri, req.query.sens)` ;
- `getAllEtudiants` : `where = { ...where du niveau, ...filtreEtudiants(req.query.q) }`. **L'inclusion `appartenance` et sa condition de portée ne changent pas** : la recherche ne fait que restreindre le `where` de la table `Etudiants` (critère 5).

`etudiantController.js` fait déjà 494 lignes, au-delà de la limite de 300 : ce correctif ne le découpe pas, il l'allonge de deux ou trois lignes et met la logique dans le module ci-dessus. Le découpage est relevé pour le coordinateur.

### 4.2 Site

- **Recherche différée** : un petit hook, `frontend/src/hooks/useRechercheDifferee.js` (≈ 20 lignes), rend la valeur du champ 300 ms après la dernière frappe. Le texte tapé s'affiche aussitôt ; seule la requête attend.
- `useComptes` : la requête envoie `q`, `tri` et `sens`. Le tri n'utilise plus `useSortableTable` ; `requestSort` et `getSortDir` gardent leur forme, donc les en-têtes de `ListeComptes.jsx` ne changent pas (seul son état vide change, ligne « Corrigé en codant »). `visibles` devient la page renvoyée, sans filtre local. Une recherche ou un tri nouveau ramène en page 1.
- `useEtudiants` : la requête envoie `q` ; `filteredEtudiants` devient la page renvoyée.
- **Réponses dans le désordre** : chaque chargement porte un numéro ; une réponse plus ancienne que la dernière demande est ignorée.
- `Utilisateurs.jsx` et `Etudiants.jsx` : le compteur reçoit `total`, sans `pageCourante`.
- `api.js` : rien ne change, `getAll(params)` passe déjà tous ses paramètres. Les paramètres vides (`q` sans texte, pas de tri) ne sont pas envoyés.

Les composants partagés (`RechercheGestion`, `RecherchePersonnes`, `PaginationPersonnes`, `ListePersonnes`) ne changent pas : onze fichiers les utilisent.

## 5. Fichiers

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `backend/services/recherche/listes.js` | créé | motif, filtres, ordre (§ 4.1) |
| `backend/controllers/userController.js` | modifié | `getAllUsers` : `q`, `tri`, `sens` |
| `backend/controllers/etudiantController.js` | modifié | `getAllEtudiants` : `q` |
| `backend/tests/utils/rechercheListes.test.js` | créé | tests du module |
| `backend/tests/integration/users.test.js` | modifié | recherche, tri, caractères spéciaux, pagination |
| `backend/tests/integration/habilitations/routes.etudiants.test.js` | modifié | recherche dans la portée |
| `frontend/src/hooks/useRechercheDifferee.js` | créé | valeur différée de 300 ms |
| `frontend/src/components/comptes/useComptes.js` | modifié | requête, tri par le serveur, page 1 |
| `frontend/src/components/etudiants/useEtudiants.js` | modifié | requête, page 1 |
| `frontend/src/pages/gestion/Utilisateurs.jsx`, `Etudiants.jsx` | modifiés | compteur du total, sans `pageCourante` |
| `frontend/tests/parcours/rechercheComptes.spec.cjs` | créé | un parcours par page (§ 6) |
| `docs/plan/modules/ADM-administration.md` | modifié | une ligne sur le correctif |

Deux fichiers sortent de la liste de la fiche de mission : `frontend/src/hooks/useRechercheDifferee.js` et `backend/tests/utils/rechercheListes.test.js`. Le visa de ce plan les y ajoute.

## 6. Tests

- **Module** (`rechercheListes.test.js`) : motif vide → `null` ; `50%_a\b` échappé ; texte coupé à 100 ; tri hors de la liste fermée → ordre par défaut ; `sens` inconnu → `asc`.
- **Intégration, comptes** : `?q=` sur un nom, un prénom, un identifiant, un e-mail ; `?q=%` ne rend que les comptes qui contiennent `%` (aucun dans le jeu) ; `?q=…&role=etudiant` combine les deux ; `?tri=nom&sens=asc` rend la liste triée par nom ; `?tri=password_hash` est ignoré ; la recherche paginée rend le bon `total`.
- **Intégration, étudiants (sécurité)** : `pedF1` cherche le nom d'`etudiantF2`, hors de sa portée → `data` vide et `total` 0 ; `sco` le trouve ; `pedF1` trouve `etudiantF1` par son numéro.
- **Parcours** (`rechercheComptes.spec.cjs`) : Utilisateurs à 5 lignes par page, la recherche trouve un compte qui n'est pas sur la première page, et le compteur dit le total ; un tri par nom met en tête le premier nom dans l'ordre alphabétique ; Étudiants : un étudiant hors de la première page se trouve par son numéro.
- **Régression** : le parcours de désactivation et ceux qui utilisent ces pages passent sans changement.

## 7. Sécurité

- Droits inchangés : `comptes.lire`, `etudiants.lire`. Aucune route ajoutée, aucun champ de plus.
- Requête paramétrée par Sequelize ; colonnes du tri dans une liste fermée, jamais lues de la requête telles quelles.
- La portée des étudiants reste une condition de l'inclusion `appartenance` ; la recherche ne s'applique qu'à la table `Etudiants` et à son compte.
- Rien n'est journalisé de la recherche (pas de donnée personnelle dans les journaux).

## 8. Hors périmètre

- Le découpage d'`etudiantController.js` (494 lignes) : relevé pour le coordinateur.
- Le contournement page à page de `desactivation.spec.cjs` (PR #608) : il pourra passer par la recherche après la fusion de #608, dans une PR à part.
- Les autres pages qui ont une recherche locale sur une liste complète (Filières, Modules, …) : elles ne sont pas touchées par le défaut.

## 9. Étapes

1. Ce plan, commité seul ; **visé par le chef**.
2. Serveur : module, contrôleurs, tests.
3. Site : hook, `useComptes`, `useEtudiants`, pages, parcours ; fiche de session.
