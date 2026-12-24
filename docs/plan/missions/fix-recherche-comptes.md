# Mission · correctif · la recherche des comptes et des étudiants ne porte que sur la page affichée

| | |
|---|---|
| État | ouverte le 2026-12-23 |
| Agent | Claude Code (Opus 5.5), la session d'EDT-11, à la demande du chef (24 déc.) ; d'abord prévue pour Codex, occupé sur EDT-09 E3a |
| Modèle recommandé | Opus 5.5 : le travail touche le serveur, le site et un filtre de portée, il demande de la rigueur |
| Attribuée le | 2026-12-23, à la demande du chef, qui a choisi le périmètre (les deux pages) et la forme (correctif sans numéro) |
| Module et chantier | [ADM](../modules/ADM-administration.md) · correctif, sans chantier, comme [fix-sondage-minuit](fix-sondage-minuit.md) : un défaut de l'existant, pas une fonction nouvelle |
| Fonction | la recherche des pages Utilisateurs et Étudiants interroge le serveur sur toute la liste, au lieu de filtrer la seule page chargée · taille M |
| Branche | `fix/recherche-comptes`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\recherche-comptes` |
| Plan de conception | plan court à écrire (`docs/conception/administration/fix-recherche-comptes.md`) · validé par **le chef** : la recherche des étudiants passe par le filtre de portée, qui est un enjeu de sécurité |

## Ce qu'on sait

Relevé le 23 déc. en regardant l'échec du parcours de désactivation sur la PR #608 (EDT-09 E2). Vérifié dans le code de `main` ; pas encore reproduit dans l'application.

- **Utilisateurs** : le site charge une page de comptes, 10 par défaut (`frontend/src/components/comptes/useComptes.js`, `userAPI.getAll({ page, limit })`). La recherche filtre ensuite ces comptes en mémoire, sur le nom, le prénom, l'identifiant et l'e-mail (même fichier, `visibles`). `GET /api/users` ne connaît que `page`, `limit` et `role` (`backend/controllers/userController.js`, `getAllUsers`), triés du plus récent au plus ancien.
- **Étudiants** : même schéma. `useEtudiants.js` filtre la page chargée (`filteredEtudiants`, sur le nom, le prénom et le numéro d'étudiant). `GET /api/etudiants` (`etudiantController.js`, `getAllEtudiants`) ne filtre que par `niveau` et `id_groupe`, **et applique la portée** : un responsable pédagogique ne voit que les étudiants de ses filières et niveaux (`groupesDansPortee`).
- **Le tri par colonne** (`useSortableTable`) a la même limite : il ne range que la page affichée.
- L'écran prévient, en petit sous le champ : « Recherche dans la page actuelle » (`RechercheGestion`, propriété `pageCourante`). Dans une école de 500 comptes, un administrateur qui cherche un nom ne trouve rien si le compte n'est pas sur la page affichée, et risque d'en créer un en double.
- **Contournement en cours dans un parcours** : sur la PR #608 (`f303b838`), `desactivation.spec.cjs` avance de page en page pour trouver une enseignante. Ce fichier appartient à EDT-09 E2 tant que #608 n'est pas fusionnée.

## Critère de « terminé »

- Sur les deux pages, la recherche trouve un compte ou un étudiant **où qu'il soit dans la liste**. Le nombre de résultats et la pagination portent sur la recherche, et une nouvelle recherche revient en page 1.
- Le serveur reçoit la recherche (un paramètre, `q` par exemple) et cherche sur les mêmes champs qu'aujourd'hui : nom, prénom, identifiant et e-mail pour les comptes ; nom, prénom et numéro d'étudiant pour les étudiants. La requête est paramétrée (opérateurs de Sequelize, jamais de texte collé dans du SQL), et les caractères `%` et `_` tapés par l'utilisateur sont pris littéralement.
- **La portée tient** : la recherche s'ajoute au filtre de portée des étudiants, elle ne le remplace jamais. Un test d'intégration le prouve : un responsable pédagogique qui cherche le nom d'un étudiant hors de ses filières n'obtient rien.
- Les droits ne changent pas : `comptes.lire` pour les comptes, `etudiants.lire` pour les étudiants. Aucun champ de plus n'est renvoyé.
- Le site attend une courte pause de frappe avant d'interroger le serveur, et ignore une réponse arrivée après une recherche plus récente. L'avertissement « Recherche dans la page actuelle » disparaît des deux pages.
- Le tri : soit le serveur le fait, soit l'écran dit qu'il porte sur la page affichée. Le plan choisit, et le chef valide.
- Tests : intégration du serveur (recherche, portée, caractères spéciaux, pagination de la recherche) ; un parcours par page qui trouve un compte ou un étudiant au-delà de la première page.

## Périmètre d'écriture

L'agent peut modifier :

- `backend/controllers/userController.js` (`getAllUsers` seule) et `backend/controllers/etudiantController.js` (`getAllEtudiants` seule) ; un petit module de recherche partagé sous `backend/services/` si le plan le prévoit ;
- `backend/tests/integration/users.test.js`, `backend/tests/integration/habilitations/routes.etudiants.test.js`, et un nouveau test d'intégration si le plan le prévoit ;
- `frontend/src/components/comptes/useComptes.js`, `frontend/src/components/etudiants/useEtudiants.js`, `frontend/src/pages/gestion/Utilisateurs.jsx`, `frontend/src/pages/gestion/Etudiants.jsx`, et `frontend/src/services/api.js` pour le seul paramètre de recherche de ces deux appels ;
- les textes de ces deux pages dans les fichiers de langue (`fr.js`, `en.js`, `personnes.*.js`) ;
- un parcours par page sous `frontend/tests/parcours/` (nouveau fichier, ou ajout dans un parcours existant de la page) ;
- le plan court, le fichier du module ADM et sa fiche de session (pas `docs/plan/suivi.md` : le coordinateur le tient).

L'agent ne touche pas :

- à `RechercheGestion.jsx` et `RecherchePersonnes.jsx` au-delà de ce que ces deux pages leur passent : d'autres pages les utilisent ;
- à `frontend/tests/parcours/desactivation.spec.cjs`, `donnees.mjs` et `donneesStudio.mjs`, modifiés par EDT-09 E2 (#608) : après la fusion de #608, le contournement page à page pourra être remplacé par la recherche, **dans une PR à part, avec l'accord du coordinateur** ;
- à la portée (`groupesDansPortee`) ni aux droits : s'il faut y toucher, il s'arrête et le demande au chef ;
- à tout le reste : s'il doit en sortir, il s'arrête et le demande.

## Ce qui est déjà décidé

- Correctif sans numéro, sur les deux pages, confié d'abord à Codex (chef, 23 déc.), puis à la session Claude d'EDT-11 (chef, 24 déc.).
- Les parcours tournent dans la CI de la PR : l'agent ne lance pas de serveur pour eux.
- Aucune migration n'est attendue. Si un index paraît nécessaire pour la recherche, c'est une migration : elle remonte au chef, et son numéro se demande au coordinateur.

## Questions en attente

À poser au chef dans le plan, chacune avec sa proposition :

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Le tri par colonne passe-t-il au serveur dans ce correctif ? | Oui pour les colonnes affichées, sinon l'écran dit que le tri porte sur la page ; à trancher dans le plan | chef |
| 2 | Recherche à partir de combien de caractères, et après quelle pause de frappe ? | 2 caractères, 300 ms | chef (comportement visible) |
| 3 | La recherche garde-t-elle les filtres déjà choisis (rôle, niveau, groupe, année) ? | Oui : elle s'ajoute aux filtres, elle ne les remet pas à zéro | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : le correctif fix-recherche-comptes (la recherche des pages
Utilisateurs et Étudiants ne porte que sur la page affichée), module ADM, sans chantier.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/fix-recherche-comptes.md.
git worktree add "..\travaux-planner\recherche-comptes" -b fix/recherche-comptes origin/main
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : vérifie d'abord le défaut dans le code, pose les trois questions de la fiche avec tes
propositions, écris le plan court (docs/conception/administration/fix-recherche-comptes.md), commite-le
seul et fais-le valider par le chef : la recherche des étudiants passe par le filtre de portée.
Règles : pas de code avant le plan validé ; questions avant toute supposition ; requête paramétrée ;
la portée tient, prouvée par un test d'intégration ; un test de régression ; aucune donnée réelle ;
git add fichier par fichier ; fiche de session à jour en fin de session, suivi.md non modifié ;
tout est commité ; jamais de git push.
Quand tu as fini, dis-le : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-23 23 h 56 | fiche écrite à la demande du chef, après la vérification du défaut dans le code | — |
| 2026-12-24 | le chef confie le code à la session Claude d'EDT-11 ; rien n'est déposé chez Codex | — |
