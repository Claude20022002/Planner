# Correctif · Mot de passe depuis le Compte, déconnexion sans attente — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branche | `fix/mob-mot-de-passe-deconnexion` |
| Rédigé par | le coordinateur (session Claude), le 22 déc. 2026, après l'essai du chef sur son iPhone |
| **Validé** | en attente du chef (le correctif touche à la session) |

## 1. Les deux défauts

**D1 · « Mot de passe » du Compte ne fait rien.**
- La ligne de l'onglet Compte ouvre `/changer-mot-de-passe` (`mobile/src/app/(onglets)/compte.jsx:173`).
- Cet écran est celui du premier accès (MOB-11). Pour un compte déjà connecté, il renvoie aussitôt à l'accueil (`mobile/src/app/changer-mot-de-passe.jsx:24`).
- L'étudiant touche la ligne et revient sur Aujourd'hui, sans message.

**D2 · La déconnexion bloque.**
- `deconnexion` (`mobile/src/auth/AuthContext.jsx`) attend trois étapes, l'une après l'autre :
  - la désinscription des notifications (appel au serveur) ;
  - la remise à zéro du nombre sur l'icône (iOS) ;
  - la fermeture de la session sur le serveur (`POST /auth/logout`).
- Chaque appel peut attendre jusqu'à 15 s (`DELAI_MS`, `mobile/src/api/client.js:22`), et l'écran reste figé pendant ce temps. Sur un réseau lent, ou si le serveur ne répond pas, cela fait jusqu'à 30 s.
- Le 22 déc., le journal du serveur de démo n'a reçu aucune demande de déconnexion pendant l'essai.

## 2. La correction

**D1.** Un écran pour un compte connecté, `mobile/src/app/compte/mot-de-passe.jsx` :
- trois champs : mot de passe actuel, nouveau, confirmation ;
- les règles s'affichent sous le nouveau mot de passe, et la confirmation est vérifiée dès la sortie du champ, comme au premier accès ;
- l'envoi passe par `POST /auth/change-password`. Le serveur ferme les autres sessions et garde celle du téléphone (`backend/controllers/authController.js:346`) ;
- après le succès, retour au Compte avec un message : « Votre mot de passe est changé. Vos autres appareils sont déconnectés. » ;
- un refus du serveur s'affiche tel quel (mot de passe actuel faux, règle non tenue), et la saisie reste dans les champs ;
- la ligne du Compte ouvre cet écran ;
- l'écran du premier accès ne change pas.

**D2.** La déconnexion rend la main tout de suite :
1. Elle lit les jetons en mémoire.
2. Elle efface la session du téléphone (jetons, copies, rôle) et affiche l'écran de connexion.
3. Ensuite seulement, sans bloquer l'écran, elle envoie la désinscription des notifications et `POST /auth/logout`, avec les jetons lus à l'étape 1 et un délai de 5 s chacun.
4. La remise à zéro du nombre sur l'icône n'est plus attendue.

Un échec de ces envois ne change rien pour l'utilisateur. La session côté serveur expire alors d'elle-même, comme aujourd'hui quand l'appel échoue.

## 3. Sécurité

- **Les jetons** restent en mémoire le temps des deux envois, au plus 10 s. Ils ne sont écrits nulle part et ne vont dans aucun journal.
- **Le stockage sûr** (trousseau) est vidé avant les envois. Si l'application est tuée pendant ce temps, le téléphone n'a déjà plus de session ; le serveur garde la sienne jusqu'à son expiration, comme quand l'appel échoue aujourd'hui.
- **Le changement de mot de passe** suit les règles du serveur (longueur, mot de passe divulgué). Le téléphone ne décide rien.

## 4. Tests

Un test par défaut, qui échoue sans le correctif :

- **D1** : depuis le Compte, connecté, l'écran du mot de passe s'affiche au lieu de renvoyer à l'accueil. On teste aussi le succès avec son message et le refus avec la saisie gardée.
- **D2** : la déconnexion passe à l'état « déconnecté » avant la réponse du serveur. On le vérifie avec un serveur simulé qui ne répond jamais, et on vérifie que `POST /auth/logout` part bien avec le jeton de renouvellement lu avant l'effacement.

Ensuite :

- la suite Jest du mobile, `npx eslint src` et `verifier-neutre` ;
- un essai sur l'iPhone du chef, en Wi-Fi et en mode avion.

## 5. Fichiers

| Fichier | Rôle |
|---|---|
| `mobile/src/app/compte/mot-de-passe.jsx` (créé) | changement du mot de passe, compte connecté |
| `mobile/src/app/(onglets)/compte.jsx` | la ligne ouvre le nouvel écran |
| `mobile/src/auth/AuthContext.jsx` | déconnexion immédiate, envois après |
| `mobile/src/push.js` | délai de la désinscription, nombre de l'icône non attendu |
| `mobile/src/i18n.js`, `mobile/__tests__/` | textes et tests |

Agent : l'agent de Cursor, après A5 ; taille S ; sans migration.
