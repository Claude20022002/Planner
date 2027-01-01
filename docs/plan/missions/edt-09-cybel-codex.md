# Mission · EDT-09 · Cybel : le relais, puis les outils du planning

| | |
|---|---|
| État | close le 31 décembre : lots R et P relus, corrigés et assemblés |
| Agent | Codex |
| Modèle recommandé | le plus fort, effort élevé : le relais garde une clé |
| Attribuée le | 2026-12-31, par le coordinateur ; accord du chef : oui, le 2026-12-31 (« travaille avec codex ») |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) · studio seul |
| Fonction | EDT-09 : Cybel avec une vraie IA, lots R et P · taille M |
| Branche | `feat/edt-09-cybel-relais`, depuis `feat/edt-09-accueil-apercus` (`8a6a6bef4`), locale |
| Dossier de travail | `..\travaux-planner\edt-09-cybel-relais` |
| Plan de conception | `docs/conception/emploi-du-temps/edt-09-studio-cybel-ia.md`, sur la branche · validé par le chef le 2026-12-31 |

## Périmètre d'écriture

- Lot R : `frontend/studio-seul/relais/`, `frontend/vite.studio-seul.config.js`, `frontend/studio-seul/configuration.test.js`.
- Lot P : `frontend/studio-seul/cybel/agent/outils/{planning,simulation,distribution}.js`, leurs tests à côté, et `frontend/studio-seul/distribution/`.
- Votre fiche de session.

Tout le reste de `cybel/`, `entete/`, `parametres/` et `aide/` est tenu par Claude, en ce moment même. S'il faut en sortir, arrêtez-vous et demandez dans `sortie\`.

## Lot R : le relais

Le contrat est au § 4 bis du plan : suivez-le à la lettre, Claude code l'autre côté sans vous attendre. Un module Vite (`configureServer` et `configurePreviewServer`), sans dépendance. Exportez une fonction de création qui reçoit le lecteur du fichier, `fetch` et l'horloge, pour que les tests s'en servent sans réseau ni vraie clé.

**La clé**

- Lue côté Node seulement, à chaque demande : le chef change son fichier sans relancer le studio. Fichier absent ou illisible : `disponible: false`, sans plantage.
- L'erreur de `JSON.parse` cite le contenu : ne jamais la journaliser ni la renvoyer. Même règle pour les erreurs et les réponses du fournisseur.
- Un fichier situé dans le dépôt est refusé, liens résolus.
- Ne cherchez, n'ouvrez et n'affichez jamais le vrai fichier du chef. Les tests utilisent une fausse clé dans un dossier temporaire.

**Les demandes acceptées**

- `Host` et `Origin` du studio seulement (`localhost`, port servi), `Content-Type: application/json`, 1 Mo au plus. Une page d'un autre site ne doit pouvoir ni lire l'état, ni dépenser.
- Seul le modèle choisi par son rang est utilisable ; l'adresse du fournisseur ne vient jamais du navigateur. HTTPS obligatoire, sauf `localhost`. `redirect: 'error'`.
- 60 secondes au plus. Si le navigateur coupe, l'appel au fournisseur est coupé aussi.
- Plafond : jetons du jour gardés à côté du fichier de clé (date et nombre, rien d'autre), un million par défaut. Deux demandes en même temps ne doivent pas perdre un compte.

**Famille `anthropic`** : `POST {url}/messages`, `https://api.anthropic.com/v1` par défaut, en-têtes `x-api-key` et `anthropic-version: 2026-10-21`.

- Corps : `model`, `max_tokens` (8 000), `system`, `messages`, `tools: [{ name, description, input_schema }]`, `cache_control: { type: 'ephemeral' }` en tête de corps.
- N'envoyez ni `temperature`, ni `top_p`, ni `top_k`, ni `thinking`, ni `tool_choice` : les modèles récents répondent 400.
- Réponse : `content` est une liste de blocs `text`, `tool_use` (`id`, `name`, `input`) et parfois `thinking`. `stop_reason` : `tool_use` donne `outils`, `end_turn` `fini`, `max_tokens` `tronque`, `refusal` `refus`. N'exécutez des appels que pour `tool_use`.
- `brut.message` est `content` entier, renvoyé sans rien retirer. Les résultats partent tous dans **un seul** message `user`, en blocs `tool_result` (`tool_use_id`, `content` en texte, `is_error`).
- Jetons d'entrée : `input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`.

**Famille `openai-compatible`** : `POST {url}/chat/completions`, `Authorization: Bearer`.

- `tools: [{ type: 'function', function: { name, description, parameters } }]`, consigne en message `system`. `finish_reason` : `tool_calls`, `stop`, `length`, `content_filter`.
- `tool_calls[].function.arguments` est un texte JSON : le lire, ou rendre `null`. Résultats : un message `tool` par appel, avec `tool_call_id`.
- `brut.message` est le message `assistant` entier : certains modèles exigent leur champ `reasoning_content` au tour suivant.

`options` d'un modèle s'ajoute au corps sans pouvoir remplacer le modèle, les messages, la consigne ni les outils. Il sert aux réglages propres à un fournisseur (par exemple `max_completion_tokens`, qui remplace alors `max_tokens`).

**Tests** : les deux familles (texte, un appel, deux appels, JSON illisible, refus, réponse tronquée), changement de modèle en cours de conversation, chaque erreur du contrat, origine et hôte étrangers, plafond, coupure, et la fausse clé cherchée dans les réponses, les journaux et la compilation.

**Rendez-vous** : commitez le lot R seul, déposez un court rapport dans `sortie\`, puis continuez sans attendre par le lot P.

## Lot P : planning, simulation, distribution

| Outil | Ce qu'il fait |
|---|---|
| `places_possibles` | les places libres d'une séance, avec `reports/reporter.js` ; ne change rien |
| `deplacer_seances` | une ou plusieurs séances vers un jour, une heure et une salle précis ; refuse un conflit bloquant en le nommant |
| `reporter` | cherche une place pour des séances (motif : enseignant absent, salle indisponible, jour fermé, autre) |
| `appliquer_changements` | met `appliquer` à vrai |
| `simuler` | la simulation du studio, par tranches, coupée par `signal` ; appelle `recevoirProposition` et rend les chiffres |
| `adopter`, `ecarter` | posent `proposition` dans le brouillon ; refusent s'il n'y a rien ou si c'est périmé |
| `preparer_distribution` | ouvre la page Distribuer avec les destinataires et le message demandés ; n'envoie rien |

- Mêmes fonctions que la souris : `reports/cartes.js`, `simulation/placer.js`, `simulation/propositions.js`. Rien n'est réécrit.
- Les déplacements s'ajoutent à `brouillon.cartes`, et se jugent avec ceux qui y sont déjà et ceux en attente.
- Pas de simulation tant que le brouillon porte un changement : l'outil demande de confirmer d'abord.
- Les séances se visent par leur numéro ; un numéro inconnu rend une erreur. Les résultats portent les noms, pour que le modèle réponde sans chercher. Bornez-les : vingt lignes au plus, et le nombre total.
- Les descriptions des outils disent quand s'en servir, en français simple.

**Tests** : rien n'est écrit dans le navigateur avant Confirmer ; le même résultat que le geste à la main ; conflit refusé ; arrêt de la simulation ; page Distribuer préremplie sans envoi.

## Règles

- Fichiers de 200 lignes au plus, commentaire de rôle en tête, noms et commentaires en français, un test par correctif, `git add <fichiers>`. Aucun co-auteur dans les commits. Aucun nom réel.
- Tests : `node --import ./scripts/import-json-tests.mjs --test "studio-seul/**/*.test.js"` depuis `frontend`. ESLint sur `studio-seul`. Compilation dans un dossier temporaire à vous.
- Ne touchez ni au port 5195 (le chef s'en sert), ni aux conteneurs. `frontend/node_modules` est une jonction partagée : n'installez rien, ne supprimez rien.
- Une question de sécurité ouverte se dépose dans `boites\securite\`, pas dans le dépôt.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-31 | mission remise par le canal direct | |
