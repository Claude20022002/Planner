# MOB-ab-c · Lot 13q : le fil d'Alertes gardé sur le téléphone, lisible hors réseau — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | constat à l'émulateur du 14 déc. (écart 1 : hors réseau, l'écran Alertes est vide) ; décision du chef, relayée par le coordinateur le même jour |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance ; contenu des alertes et des annonces de l'étudiant, gardé comme le tableau et les projets |
| Rédigé | le 2026-12-14, session Claude, sur `e90567ca` |
| **Validé** | coordinateur, 14 déc. ; les sept propositions du § 5 retenues, avec une retouche au point 1 : si la copie ne date pas d'aujourd'hui, la ligne donne aussi le jour |

## 1. Objet et critère de « terminé »

L'écran Alertes garde le dernier fil reçu. Hors réseau, il l'affiche avec « Mis à jour à … » au lieu d'un écran vide. La copie est effacée à la déconnexion, comme le reste du cache.

**Terminé quand :**
- un chargement réussi garde le fil (alertes et annonces) sur le téléphone ;
- hors réseau, avec une copie : le fil s'affiche, une ligne dit l'heure de la copie (et son jour si ce n'est pas aujourd'hui), « Réessayer » relance la lecture ;
- hors réseau, sans copie : l'écran d'aujourd'hui, inchangé ;
- sur la copie, une ligne touchée ouvre son écran mais ne part pas en lue (la demande échouerait), et « Tout marquer comme lu » n'est pas proposé ;
- à la déconnexion et au changement d'école, la copie est effacée ;
- tests des suites touchées (`-w 2`) et lint verts ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 14 déc.)

**`app/alertes.jsx`** : à chaque prise de focus, `chargerAnnonces(30)` (échec : `null`) et `chargerAlertes(id, { nonLues: false })`. Succès : `setCharge({ alertes, annonces, le })`. Échec : `alertes: []` et `cause` = `horsLigne` ou `echec` : l'écran vide dit « Hors connexion : les alertes s'afficheront quand le réseau reviendra » avec « Réessayer ».

**`cache.js`** : `lireCache(cle)`, `ecrireCache(cle, donnees)` (`{ donnees, le }` sous `planner.cache.<cle>`), `viderCache()`. `viderCache` est appelé à la déconnexion (`AuthContext`, deux endroits) et au changement d'école (`installation.js`) : toute clé `planner.cache.*` est donc déjà effacée.

**Modèle** : `projets/api.js` (13m) : écrire après un succès, relire seulement hors réseau (`RESEAU` ou statut 0), rendre `garde` (la date de la copie). L'accueil fait de même avec `tableau`.

**`alertes/fil.js`** lit des alertes (`id_notification`, `titre`, `message`, `lien`, `lue`, `type_notification`, `date_envoi` ou `createdAt` ou `date_creation`) et des annonces (`id`, `titre`, `corps` coupé à 280 signes, `date`, `lu_le`).

**Textes** : `alertes/liste.js` (`textesAlertes`, fr et en) ; `quand.js` : `heure(valeur, langue)`.

## 3. Ce qui change

### 3.1 `alertes/garde.js` (neuf, une quarantaine de lignes)
- `cleFil(idUser)` : `alertes-<id>` ; une clé par compte.
- `garderFil(idUser, { alertes, annonces })` : écrit une copie réduite, sans attendre ni échouer :
  - alertes : les 100 plus récentes, avec les seuls champs que lit `fil.js` ;
  - annonces : les champs lus par `fil.js`, `corps` coupé à 280 signes (la taille d'un aperçu, pas le texte entier : la ligne du fil n'en montre pas plus).
- `lireFilGarde(idUser)` : `{ alertes, annonces: { annonces }, le }` ou `null` (rien, ou copie illisible).

### 3.2 `app/alertes.jsx`
- Après un chargement réussi : `garderFil(...)`.
- Après un échec, si la cause est `horsLigne` et qu'une copie existe : `charge` reçoit la copie, `garde` vaut la date de la copie, `cause` reste nul. Sinon, comportement d'aujourd'hui (une erreur de serveur n'utilise pas la copie : question 2).
- `maintenant` reste l'heure du téléphone : les sections et les dates relatives (« hier », « 12 déc. ») sont celles d'aujourd'hui (question 3).
- Avec `garde` : une ligne en tête du fil (§ 3.3), et « Réessayer » ; « Tout marquer comme lu » est masqué ; `toucher` ouvre l'écran mais n'envoie rien et ne change pas l'état local (question 4).
- Le fichier a 144 lignes : la logique de copie va dans `garde.js` pour qu'il reste court (200 lignes au plus pour un écran).

### 3.3 Textes
`alertes/liste.js`, français et anglais : `copie`, en trois formes selon l'écart de jours entre la copie et aujourd'hui (`ecartJours`) :
- aujourd'hui : « Hors connexion. Mis à jour à 18 h 40. » / « Offline. Updated at 18:40. » ;
- hier : « Hors connexion. Mis à jour hier à 18 h 40. » / « Offline. Updated yesterday at 18:40. » ;
- avant : « Hors connexion. Mis à jour le 12 décembre à 9 h 05. » / « Offline. Updated on 12 December at 09:05. ».

Le jour et l'heure viennent de `quand.js` (`jour`, `heure`). « Réessayer » : `app.tableau.reessayer`, qui existe.

### 3.4 Tests
**`alertes-garde.test.js`** (neuf) : phrase de la copie du jour, de la veille (« hier à … ») et d'un jour plus ancien (« le 12 décembre à … »), en français et en anglais ; écriture sous `planner.cache.alertes-<id>` ; coupe à 100 alertes et à 280 signes ; relecture ; deux comptes, deux clés ; copie illisible ou vide : `null` ; échec d'écriture sans erreur.
**`alertes-ecran.test.js`** (ajouts) : succès : le fil est gardé ; hors réseau avec copie : lignes, ligne de l'heure, pas de « Tout marquer comme lu », un toucher n'envoie rien et ouvre l'écran ; hors réseau sans copie : l'écran d'aujourd'hui ; erreur de serveur avec copie : l'écran d'erreur.
**Purge** : un test que la clé commence par `PREFIXE` et que `viderCache` l'efface (la déconnexion et le changement d'école l'appellent déjà, tests existants).

## 4. Hors périmètre
Serveur ; la pastille de la cloche d'Aujourd'hui (elle lit ses alertes par `useAccueil`, déjà gardées dans `tableau`) ; l'écran d'une annonce hors réseau (il a son propre état) ; l'arabe (lot 11).

## 5. Questions, avec ma proposition

| N° | Question | Proposition |
|---|---|---|
| 1 | Texte de la ligne de copie. | « Hors connexion. Mis à jour à {{heure}}. », avec le jour si la copie n'est pas d'aujourd'hui (retouche du coordinateur : une heure seule tromperait sur une copie de la veille). |
| 2 | La copie sert-elle aussi quand le serveur répond par une erreur ? | Non, seulement hors réseau, comme les projets et le tableau : une erreur de serveur est dite telle. |
| 3 | Sections et dates relatives de la copie : celles de la copie ou d'aujourd'hui ? | D'aujourd'hui : « Hier » reste vrai quand on relit la copie le lendemain. |
| 4 | Toucher une alerte sur la copie. | Ouvre l'écran, sans lecture envoyée ni état local changé : elle resterait non lue au prochain chargement, donc on ne la montre pas lue. |
| 5 | Taille de la copie (AsyncStorage). | 100 alertes et 30 annonces au plus, annonces à 280 signes. |
| 6 | Clé de la copie. | Une par compte (`alertes-<id>`), en plus de la purge de la déconnexion. |
| 7 | « Réessayer » dans la ligne de copie. | Oui, comme sur l'écran vide d'aujourd'hui. |
