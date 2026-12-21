# Correctif : lecture des offres de stage et garde de `PATCH /api/notifications/lire`

| | |
|---|---|
| Modules | [STA](../../plan/modules/STA-stages-alternance.md) (offres, STA-01) et [ADM](../../plan/modules/ADM-administration.md) (droits nommés, ADM-01) |
| Branche | `fix/adm-01-offres-notifications` (depuis `origin/main`, `d0bbd691`) |
| Rédigé par | coordinateur (session Claude Code), le 21 déc. 2026 |
| Taille | S : deux routes, un droit nommé, des tests ; aucune migration |
| Décision | **chef, 21 déc. 2026, 14 h 51** (outil de questions) : corriger tout de suite les deux défauts trouvés par la relecture de l'avenant #582, sans attendre le lot de code qui alignera les 175 routes ([decisions.md](../../plan/decisions.md)) ; avenant visé le même jour (Q16, Q17) |
| **Validé** | **visé par le chef le 21 déc. 2026** (outil de questions, réponse lue à 14 h 58), avec les propositions des deux questions du § 5 |

## 1. Les deux défauts

**A063, A065 : la lecture des offres de stage est trop large.** `GET /api/offres-stage` et `GET /api/offres-stage/:id` n'ont que la session (`offreStageRoutes.js`, `router.use(authenticateToken)`). Le service (`services/stages/offres.js`, `offresVisibles` et `detailOffre`) ne restreint que l'étudiant (offres publiées). Tout autre compte connecté lit **toutes les offres, brouillons compris, toutes filières** : un compte DIR, PED, PLN, INT, OBS, VIE, SAL ou CPT seul (valeur de compatibilité `personnel`) et tout enseignant, responsable de filière ou non. Le site ne montre le menu qu'au compte `admin`, au responsable de filière et à l'étudiant (`navigation.jsx`) : la fuite passe par l'API.

**A059 : `PATCH /api/notifications/lire` n'a aucune garde de route** (`notificationRoutes.js:33`), alors que ses voisines ont `authenticateToken` et `exigerDroit("notifications.soi")`. Sans session, la requête est rattrapée par `optionalAuth` : un navigateur reçoit 403 `CSRF_INVALID`, un appel sans cookie avec un corps valide atteint le contrôleur et lit `req.user.id_user` sur `undefined` : **500**. Aucune donnée ne fuit (le filtre par compte reste), mais la route répond par une erreur du serveur.

## 2. Ce qui change

**Notifications.** La ligne devient `router.patch("/lire", ...modifier, marquerListeCommeLue)`, comme R237 et R239 (proposition de Q16, visée). Sans session : 401, comme les autres routes de notifications. Le contrôleur ne change pas.

**Offres, lecture** (proposition de Q17, visée : SCO dans l'école, l'ENS responsable dans sa filière, l'ETU sur les seules offres publiées) :

1. Droit nommé **`stages.offres.lire`** dans `services/habilitations/matrice.js` (nom marqué † dans l'avenant, retenu par Q15) : `lire(SYS, SCO, ENS, ETU)`. SYS y reste jusqu'au lot de l'avenant : voir la question 1.
2. Les deux routes de lecture l'exigent : `router.get("/", exigerDroit("stages.offres.lire"), …)` et de même pour `/:id`. Un compte sans ce droit (DIR, PED, PLN, INT, OBS, VIE, SAL, CPT seuls) reçoit **403 `DROIT_REQUIS`** : c'est une capacité, pas l'existence d'une offre (règle du 404 du service, inchangée).
3. Dans le service, la portée, par rôle, du plus large au plus étroit :
   - **SYS** (compatibilité `admin`) et **SCO** : toutes les offres de l'école, brouillons compris (aujourd'hui pour SYS ; nouveau pour SCO, qui n'a pas encore d'écran : il viendra avec le lot de l'avenant) ;
   - **ENS** : les offres des filières dont il est responsable (`filieresDuResponsable`), tous statuts, celles qu'il a écrites (`id_user_auteur`, comme `offreModifiable`), et les offres **sans filière publiées** (pas leurs brouillons ; question 2). Un ENS qui n'est responsable d'aucune filière et n'a écrit aucune offre reçoit une liste vide, et 404 sur un détail hors de sa portée ;
   - **ETU** : inchangé (publiées seulement, 404 sur un brouillon ou une offre close).
   Un compte qui cumule des rôles prend la portée la plus large.
4. Les écritures (création, modification, publication, suppression) ne changent pas : elles relèvent de Q9 et du lot de l'avenant.

## 3. Fichiers

| Fichier | Change |
|---|---|
| `backend/services/habilitations/matrice.js` | une ligne : `stages.offres.lire` |
| `backend/routes/offreStageRoutes.js` | `exigerDroit` sur les deux lectures ; commentaire de tête mis à jour |
| `backend/services/stages/offres.js` (229 lignes) | portée de `offresVisibles` et `detailOffre` ; reste sous 300 lignes |
| `backend/routes/notificationRoutes.js` | la garde de `PATCH /lire` |
| `backend/tests/integration/offresStageLecture.test.js` (nouveau ; `offresStage.test.js` a déjà 242 lignes) | les tests du § 4 |
| `backend/tests/integration/notifications.test.js` | test de régression de A059 |
| `backend/tests/habilitations/matrice.test.js` | `stages.offres.lire` dans la liste des noms à trois segments admis (contrôle de nommage) |

Aucune migration, aucun changement du site ni de l'application mobile.

## 4. Tests (régression d'abord : chaque test échoue sur `d0bbd691`)

1. `PATCH /api/notifications/lire` sans session, corps valide, par une requête qui franchit le contrôle CSRF global (`app.js`, monté avant les routes : il reste en place et garde son 403 pour un navigateur sans jeton) : **401**, plus jamais 500 ; avec session : inchangé (marque les siennes, ignore celles d'un autre compte).
2. Liste et détail des offres pour un compte **DIR seul**, **PLN seul**, **VIE seul** : 403 `DROIT_REQUIS`.
3. **SCO** : la liste contient brouillons et offres de toutes les filières ; le détail d'un brouillon répond 200. Ce test est un **contrôle de compatibilité** : il passe déjà sur `d0bbd691` et doit rester vert ; c'est la seule exception à « chaque test échoue sur `d0bbd691` » (précision du coordinateur, 21 déc., 15 h 04, sur la remarque de Codex).
4. **ENS responsable** de la filière A : la liste contient les offres de A (brouillons compris), ses propres offres et les offres sans filière publiées ; jamais un brouillon de la filière B ni un brouillon sans filière ; détail de ces brouillons : 404.
5. **ENS non responsable**, sans offre écrite : liste vide ; détail : 404.
6. **ETU** et **SYS** : inchangés (les tests existants de `offresStage.test.js` passent sans retouche).
7. Le budget de requêtes du banc, s'il couvre `/api/offres-stage`, est relu ; tout relèvement est justifié dans la PR.

Suite du serveur complète, `verifier-neutre`, `verifier-sensible`, recherche manuelle d'adresses IP.

## 5. Questions au chef (tranchées le 21 déc. : les deux propositions)

1. **SYS garde-t-il la lecture des offres pendant ce correctif ?** L'avenant visé (A063, A065) ne l'admet plus, mais le compte `admin` est aujourd'hui le seul personnel à avoir l'écran des offres, et Q9 confie ses actes à SCO dans le lot de l'avenant. *Proposition : oui, SYS garde la lecture jusqu'au lot de l'avenant, qui la retire en même temps qu'il donne l'écran à SCO.*
2. **L'ENS responsable lit-il les offres sans filière** (offres de toute l'école, que seul `admin` peut créer) ? *Proposition : oui pour les offres publiées, comme un étudiant ; non pour leurs brouillons.*

## 6. Qui code

Après le visa : Codex, par sa boîte, dossier `fix-offres-notifications` ; relecture du coordinateur (skill `relecture-branche`), puis PR et fusion à CI verte.
