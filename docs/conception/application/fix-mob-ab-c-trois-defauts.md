# Plan court : trois défauts de la version C relevés le 16 déc.

| | |
|---|---|
| Demande | Chef, 16 déc. 2026 (« corrige les trois défauts relevés le 16 déc. avec Cursor ») |
| Branche | `fix/mob-ab-c-trois-defauts`, depuis `feat/mob-ab-c` (`44f0f793`) |
| Taille | S ; ni serveur, ni migration, ni dépendance |
| Visa | Coordinateur, 16 déc. 2026 (correctif S de l'application) |
| Agent | agent de Cursor |

Règle commune : **reproduire d'abord** chaque défaut par un test qui échoue, puis corriger. Un test de régression par défaut (AGENTS.md, point 8). Si la cause trouvée n'est pas celle supposée ici, le dire dans le rapport avant de corriger autre chose que ce qui est nommé.

## 1. « En cours » reste affiché après la fin d'une séance

- Constaté le 16 déc. : une séance finie garde sa pastille « En cours ».
- Ce que montre le code : `estEnCours(s, maintenant)` (`src/semaine/lieu.js`) est juste ; c'est **l'heure de référence** qui vieillit.
  - Planning : `CarteSeance.jsx` lit `maintenantEcole()` au rendu, sans minuterie. Seule la grille (`GrilleSemaine.jsx`) a la sienne, d'une minute. La vue en liste ne se redessine pas à la fin de la séance.
  - Aujourd'hui : `useAccueil` ne change `maintenant` qu'au rechargement (`useRafraichissement`, 60 s, arrêté en arrière-plan) ; à vérifier si la carte vedette suit.
- Correction proposée : un seul crochet partagé, par exemple `useMaintenant()` dans `src/hooks/`, qui rend l'heure de l'école et se met à jour **à la prochaine borne** (début ou fin de la séance la plus proche, au plus tard chaque minute) et au retour au premier plan (`AppState`). Aujourd'hui et Planning (liste et grille) le lisent. Pas de minuterie par carte.
- Tests : avec une horloge simulée, la pastille disparaît à l'heure de fin sans rechargement des données ; retour au premier plan après la fin, pastille partie.

## 2. La pastille 2 du Planning revient

- Constaté le 16 déc. : la pastille de l'onglet Planning revient à 2 après avoir été vidée.
- Règle visée (chef, 16 déc.) : ouvrir un module marque ses notifications lues ; Planning se marque sur l'onglet.
- Pistes, dans l'ordre : (a) une lecture des non-lues lancée **avant** l'envoi de « marquer lu » et reçue **après** écrase le zéro (course) ; (b) les deux notifications ont un type que le serveur range dans `planning` mais que l'application ne marque pas, ou l'inverse (`src/alertes/pastilles.js`, `RACINES` et `PAR_ONGLET`, face au rangement du serveur `PATCH /api/notifications/lire`) ; (c) le marquage n'envoie que le premier lot (`TAILLE_LOT`).
- Correction : selon la cause. Pour (a), ignorer toute réponse de non-lues partie avant le dernier marquage (numéro de série, comme `suivreChoix` dans `periodesFiltre.js`). Ne pas toucher au serveur : si la cause est côté serveur, s'arrêter et l'écrire dans le rapport.
- Tests : le scénario qui reproduit la cause, puis la pastille reste à zéro après une relecture.

## 3. Cycle d'imports `aVenir.js` ↔ `calendrierAnnee.js`

- `src/accueil/aVenir.js` importe `normaliserEvenement` de `src/etudes/calendrierAnnee.js`, qui importe `evenementsDeLEtudiant` de `aVenir.js`.
- Correction : déplacer ces deux fonctions pures (et seulement elles) dans un module sans dépendance d'écran, par exemple `src/etudes/evenementsEtudiant.js`, que les deux fichiers importent. Aucun changement de comportement.
- Test : un test qui charge chacun des deux modules seul ; s'il existe un outil de détection de cycle déjà installé, l'utiliser, sinon pas de nouvelle dépendance.

## Fin

Suite mobile complète verte (`npx jest` dans `mobile`) ; constat à l'émulateur par le coordinateur.
