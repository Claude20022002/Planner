# ADM-01 · Test `routes.declarees` — plan court

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · bloc B · conception [ADM-01](adm-01-roles-habilitations.md), § 8.2 et § 10 |
| Branche | `test/adm-01-routes-declarees`, depuis `origin/main` à `32700bd0` |
| Rédigé par | équipe 6, sécurité (Claude), le 2026-12-25, sur la mission du coordinateur du 24 déc. à 23 h 48 |
| **Validé** | par Claude20022002 le 2026-12-25 (« visé, suis tes huit propositions ») : les huit propositions du § 3 |

## 1. Objet et critère de « terminé »

Le tableau des risques d'ADM-01 (§ 10) dit : « Une route oubliée garde l'ancien contrôle » ; parade : « le test `routes.declarees` ». Ce test n'existe pas encore. Il parcourt l'application Express telle qu'elle est montée et **échoue si une route n'a ni droit nommé de `matrice.js`, ni entrée justifiée d'une liste blanche** (§ 8.2, EP-15).

Terminé quand :

- le test passe sur `main`, sans qu'aucune route ni aucun fichier du serveur hors de `tests/` soit modifié ;
- il échoue, avec un message qui nomme la route, sur chacun des cas du § 8 ;
- la suite unitaire du serveur reste verte ; `verifier-sensible` et `verifier-neutre` passent.

## 2. Ce qui existe

Mesure faite le 25 déc. sur `32700bd0`, avec un script hors du dépôt qui charge `app.js` sans base de données et lit la pile du routeur (Express 4.22) :

| Nature du contrôle | Déclarations |
|---|---|
| Droit nommé (`exigerDroit`, `exigerDroitParmi`, `exigerDroitOuSoi`, `exigerPortee`, `exigerPersonnel`) | 269 |
| Ancien contrôle (`requireAdmin`, `requireRole`, `requireOwnResourceOrAdmin`, `requireGroupAccess`, `requireSelfOrStaff`) | 117, dans **15 fichiers** |
| Session seule : le contrôle de l'objet, s'il existe, est dans le contrôleur ou le service | environ 231, dans une cinquantaine de fichiers |
| Aucune garde de route (connexion, liens publics, service signé, santé) | 23 |
| **Total** | **640 déclarations, 638 couples méthode-chemin** |

À côté, 5 montages techniques (une fonction montée sur un chemin, sans pile de routes : OIDC, webhook du quiz, deux intergiciels des questions de classe, `evaluationsPrivees`).

**Écart avec la mission** : l'ancien contrôle n'est pas dans six fichiers mais dans quinze. Les six nommés comptent 27 déclarations (`affectationRoutes` 8, `ancienRoutes` 2, `demandeDocumentRoutes` 2, `emploiDuTempsRoutes` 7, `evenementFichiersRoutes` 2, `generationAutomatiqueRoutes` 6). Neuf autres en comptent 90 : `calendrierRoutes` 7, `disponibiliteRoutes` 7, `evenementRoutes` 4, `examenRoutes` 3, `quizIaRoutes` 7, `serviceRoutes` 2, `statistiquesRoutes` 11, `studioQuizRoutes` 44, `suiviRoutes` 5. Voir la question 1.

Le détail route par route est dans la boîte de l'équipe 6, hors du dépôt.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Les neuf fichiers d'ancien contrôle que la mission ne nomme pas (90 déclarations) | ils entrent eux aussi dans la liste blanche, raison « adaptateur jusqu'au lot f », dans un **groupe à part** (« relevé du 25 déc. ») pour qu'on les voie ; leur reprise reste une décision à prendre (le Studio quiz dépend de la question Q13 de l'avenant). Sans cela le test est rouge et aucune route ne doit changer | proposition retenue | E2 |
| 2 | Les ~231 routes en session seule | une entrée **par route**, jamais par fichier, pour qu'une route nouvelle d'un fichier connu échoue ; catégorie « soi » élargie à « soi, ou objet contrôlé dans le contrôleur ou le service » (ses séances, ses classes, ses devoirs), avec une raison par groupe de routes | proposition retenue | E2 |
| 3 | Route qu'on ne sait pas justifier en écrivant la liste | arrêt ; le détail va dans `boites\securite\`, jamais dans le dépôt ; la route se corrige d'abord sur une branche `fix/` ; le test attend. Aucune entrée avec une raison inexacte | proposition retenue | E2 |
| 4 | La liste blanche dépasse 300 lignes (environ 380 entrées) | une aide de parcours et des **fichiers de données par catégorie** dans `tests/habilitations/routesDeclarees/` (§ 5), chacun sous 300 lignes. Cela fait plus d'« une aide de test » : à accepter | proposition retenue | E1 |
| 5 | Lire le droit exigé par chaque route sans toucher au serveur | dans le test, `jest.unstable_mockModule` enveloppe les fabriques de `habilitationMiddleware.js` et **marque** chaque garde qu'elles rendent avec ses droits ; aucun fichier du serveur ne change. Repli, si Jest ne l'applique pas : reconnaître la garde à sa signature et lire les noms de droits écrits en clair dans `routes/` ; si aucun des deux n'est exact, je reviens vers vous (un marquage dans le serveur sortirait du périmètre) | proposition retenue | E1 |
| 6 | Sévérité envers la liste | le test échoue aussi sur une entrée dont la route n'existe plus, et sur une entrée dont la route porte désormais un droit nommé : la liste ne fait que diminuer, chaque PR du lot c ou f retire ses entrées | proposition retenue | E1 |
| 7 | Bloquant tout de suite ? | oui : il est dans la suite unitaire (contrôle « Test Backend » de la CI). La conception le rendait bloquant à la fin du lot c3, déjà fusionné (#580) | proposition retenue | — |
| 8 | Comparer le droit de chaque route à celui de l'annexe | hors de ce test ; à proposer plus tard, à part | proposition retenue | — |

## 4. Solution

### 4.1. Ce que le test énumère

Chaque **déclaration de route** montée sur l'app de `backend/app.js` (importée telle quelle, sans démarrer le serveur ni la base) :

- parcours de `app._router.stack`, puis de la pile de chaque sous-routeur, récursivement ;
- **chemin complet** = préfixe de montage reconstruit (expression du montage et ses paramètres) + chemin de la route ; paramètres gardés sous la forme `:nom`, barre finale retirée ; un chemin donné par une expression régulière s'écrit avec sa source ;
- une ligne par méthode : la clé est `MÉTHODE chemin` (par exemple `GET /api/anciens/moi`) ;
- les **gardes** d'une route : celles de sa propre pile, plus celles montées par `use` avant elle dans les piles parentes. Une garde montée sur un préfixe ne compte que pour les routes sous ce préfixe ;
- les gardes globales (CSRF, double authentification, quotas, `optionalAuth`) ne comptent jamais comme un droit ;
- les **montages techniques** (fonction montée sur un chemin, sans pile) sont énumérés à part, par chemin et nom de fonction.

### 4.2. Ce qu'il exige

Pour chaque déclaration, **l'une** des deux :

1. **Un droit nommé** : une garde marquée de `exigerDroit`, `exigerDroitParmi`, `exigerDroitOuSoi` ou `exigerPortee`, dont **chaque** nom est une clé de `DROITS` (`matrice.js`, y compris `droitsDocuments.js` et `droitsEvaluations.js`). Aujourd'hui un nom inconnu n'échoue qu'à la requête : le test le prend dès le montage. `exigerPersonnel` compte aussi (annexe, R167 : une désignation reçue, pas un droit). `exigerSoi` seul ne suffit pas.
2. **Une entrée de la liste blanche**, avec une catégorie et une raison non vide :

| Catégorie | Condition vérifiée par le test | Exemple |
|---|---|---|
| `publique` | la route n'a pas `authenticateToken` | connexion, liens publics de vérification, santé |
| `soi` | la route a `authenticateToken` | « mes » ressources, objet contrôlé dans le contrôleur ou le service |
| `adaptateur` | la route porte une garde de l'ancien contrôle **et** vient d'un des fichiers autorisés (identité du routeur importé) ; raison « adaptateur jusqu'au lot f » | les six fichiers de la mission, plus les neuf de la question 1 |
| `technique` | garde préalable sans traitement final, ou montage technique | `app.post(…/solution, authenticateToken)`, OIDC, webhook signé |

### 4.3. Comment il échoue

Il rassemble toutes les fautes avant d'échouer, et chacune nomme la clé et le fichier de routes :

- **route nouvelle sans déclaration** : « `POST /api/x/:id` (xRoutes.js) : ni droit nommé de matrice.js, ni entrée de la liste blanche. Ajouter exigerDroit("…") ou une entrée justifiée » ;
- droit inconnu de `matrice.js` ;
- montage technique nouveau, absent de la liste ;
- entrée dont la route n'existe plus, ou dont la route porte maintenant un droit (« retirer l'entrée ») ;
- entrée `adaptateur` hors des fichiers autorisés ou sans ancien contrôle ; entrée `publique` avec session ; entrée `soi` sans session ;
- catégorie inconnue ou raison vide.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/tests/habilitations/routes.declarees.test.js` | créé | le test : marquage des gardes, import de l'app, exigences du § 4.2, cas du § 8 sur des apps d'essai | < 200 |
| `backend/tests/habilitations/aides/parcoursRoutes.js` | créé | aide : parcours de la pile, chemins complets, gardes cumulées, montages techniques | < 150 |
| `backend/tests/habilitations/routesDeclarees/publiques.js`, `techniques.js`, `adaptateurs.js`, `soi-1.js`, `soi-2.js` | créés | données de la liste blanche, une entrée par ligne, raison par groupe (question 4) | < 300 chacun |
| `docs/conception/administration/adm-01-routes-declarees.md` | créé | ce plan | — |
| `docs/sessions/2026-12-25-test-adm-01-routes-declarees.md` | créé | fiche de session | — |

Rien dans `frontend/`, ni `suivi.md`, ni un fichier du serveur hors de `tests/`. Le fichier du module ne change pas avant la fin du code.

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

- Le test ne change aucun accès : il rend visible ce qui n'est pas déclaré et empêche d'en ajouter.
- Le dépôt est public : la liste blanche ne contient que des entrées justifiées. Toute route dont l'ouverture paraît fautive est décrite d'abord dans `boites\securite\`, jamais dans un commit, une PR ni ce plan (question 3).
- 7 bis et 7 ter : sans objet (test du serveur, aucun écran).

## 8. Tests

- **Le test réel** sur l'app : vert à la fin.
- **Preuve qu'il mord**, dans le même fichier, sur de petites apps Express d'essai construites par le test (aucune route de Planner touchée) : route sans garde → faute ; `exigerDroit("inexistant")` → faute ; entrée sans route → faute ; route couverte par un droit mais encore listée → faute ; garde montée sur `/a` ne couvre pas `/b` ; entrée `adaptateur` hors des fichiers autorisés → faute ; montage technique nouveau → faute.
- **Mutation dans mon dossier**, non commitée : retirer un `exigerDroit` d'une route réelle → rouge ; ajouter une route nue à un des six fichiers → rouge ; remettre → vert. Consignée dans la fiche.
- Lancement : test unitaire, sans base (`app.js` se charge sans connexion, mesuré). Suite unitaire complète avant de rendre, sous `verrou-tests.txt`, cache de Jest dans un dossier à moi. Aucun test d'intégration n'est nécessaire ; s'il en fallait un, ce serait sur `DB_PORT=3313`, un fichier à la fois.

## 9. Étapes de livraison

1. Ce plan, commité seul, puis visa du chef.
2. **E1** : aide de parcours, marquage des gardes (question 5) et cas d'essai du § 8. Un commit.
3. **E2** : liste blanche construite depuis l'inventaire, chaque entrée relue dans le code ; test réel vert. Un commit. Une route non justifiable arrête l'étape (question 3).
4. **E3** : suite unitaire, mutations, vérificateurs, fiche de session. Un commit.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Lecture des internes d'Express 4 (`_router`, `regexp`, `keys`) : une montée vers Express 5 les change | l'aide est isolée dans un fichier ; le test échoue bruyamment si la pile est illisible (zéro route trouvée = faute) |
| Les PR en cours qui ajoutent des routes deviennent rouges | c'est le but ; le message dit quoi ajouter. Le coordinateur prévient les équipes au moment de la fusion |
| `unstable_mockModule` n'est pas appliqué en ESM | repli de la question 5, signalé au coordinateur avant d'aller plus loin |
| Liste longue, lue en diagonale | une entrée par route, raison par groupe, et l'échec sur entrée obsolète ou déjà couverte |
| Retour arrière | retirer le fichier de test : rien d'autre ne change |

## 11. Hors périmètre

- Modifier une route, reprendre un adaptateur, corriger un accès.
- Comparer le droit de chaque route à l'annexe (question 8).
- Les écrans, l'application mobile, les autres services (StudyLib, ClassQuiz).

## 12. Avenant du 25 déc. (étape E2) : confirmé par le chef le 25 déc. (« avenant confirmé »)

Deux précisions apparues en écrivant la liste blanche. Elles rendent le test plus strict et ne changent aucune route.

1. **Ancien contrôle** : il compte aussi `requireAdminOuResponsable` et `autoriserFiliere` de `services/planning/droits.js`, que la conception d'ADM-01 range parmi les adaptateurs du lot a (§ 5). Le relevé passe à **16 fichiers et 120 routes** : `preparationRoutes.js` (2 routes) rejoint le groupe « relevé du 25 déc. » de la question 1, et `GET /api/suivi/modules` passe de « session seule » à « adaptateur ».
2. **Montages techniques** : dans un sous-routeur, une fonction montée sans chemin répond sous le préfixe du routeur (le fournisseur OIDC en est un) ; elle compte comme montage technique, à déclarer. Les doublons de même chemin et de même nom sont numérotés. Les intergiciels montés sans chemin sur l'app elle-même restent ignorés.

Une garde de droit enveloppée dans une autre fonction (journal des refus, lecture du studio) n'est pas vue par le marquage : sa route est en catégorie « soi », avec le droit exigé écrit dans la raison.
