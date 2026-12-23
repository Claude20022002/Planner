## EDT-11 : l'attente de la génération

Plan court : [`docs/conception/emploi-du-temps/edt-11-attente-generation.md`](docs/conception/emploi-du-temps/edt-11-attente-generation.md), visé par le chef le 23 déc. Les corrections faites avant et pendant le code (lignes « Corrigé ») ont été confirmées par le chef le même jour.

Pendant une génération (de 86 à 227 s), l'onglet « Générer » n'affiche plus qu'une zone, organisée en trois groupes :

1. **Où on en est** : la période et les filières, puis les trois étapes du serveur (préparation, calcul de la semaine type, placement sur les semaines). Chaque étape a une pastille (coche, anneau qui tourne ou cercle vide) et son état écrit. Une seule barre suit l'étape en cours.
2. **Ce que le calcul a trouvé** : « 382 séances placées sur 412 », relu toutes les 2 s. Avant la première solution, la zone affiche « Recherche d'une première solution. ». Pendant le placement, elle affiche « Solution retenue : … ».
3. **Le temps et l'action** : « Lancée il y a … » et « Le calcul s'arrête au plus tard dans … ». Le bouton « Arrêter et garder cette solution » (en trait, sans confirmation) n'apparaît que pendant le calcul. Pendant le placement, il est remplacé par « Placement en cours, presque fini. »

Sous `prefers-reduced-motion: reduce`, rien ne bouge. Le lecteur d'écran n'a qu'une région `role="status"` : l'étape, l'arrêt demandé, puis « Génération terminée. ». Les toasts d'arrêt et de fin sont retirés.

**Serveur** : `config.suivi = { placees, a_placer, secondes, duree_max_s }` est écrit dans le même `session.update` qu'aujourd'hui. Il n'y a aucune écriture de plus, aucune route nouvelle et aucune migration. Le chiffre se lit avec le noyau (`nombreNonPlacees`) comme avec **Timefold**, le moteur de la production. Avec Timefold, il se lit dans les leçons placées, et seulement si la solution courante est sans conflit dur.

### Fichiers

- Serveur : `services/generation/timefold/suivi.js` (créé, 24 lignes), `generation.js` (195), `tests/utils/suiviGeneration.test.js`.
- Site : `AttenteGeneration` (79), `EtapesGeneration` (80), `PastilleEtape` (60), `SolutionEnCours` (32), `useChiffreAnime` (39), `attente.js` et son test, `LancementGeneration` (140, visé ≤ 120), `useSuiviGeneration` (103, visé ≤ 95).
- Textes : `i18n/attenteGeneration.{fr,en,ar}.js`. Les anciennes clés `gen.wait`, `gen.stop` et `gen.done` sont retirées de `fr.js` et `en.js`.
- Parcours : `tests/parcours/generation.spec.cjs`.

### Vérifié

- Serveur : `suiviGeneration.test.js`, 6 sur 6 (noyau ; Timefold avec et sans conflit ; sans solution ; bornes).
- Site : `attente.test.js`, 8 sur 8, dont les unités de durée en arabe. ESLint ne signale rien sur les fichiers touchés. `vite build` réussit.
- Parcours `generation.spec.cjs` avec le vrai moteur, sur une base MySQL jetable : 1 sur 1 (3,7 min). Il vérifie la zone sans le formulaire, les trois étapes, « séances placées sur », l'absence de violation axe-core WCAG A/AA, l'absence d'animation sous `reducedMotion: reduce`, et l'annonce « Génération terminée. ».
- Captures sur une session fabriquée (script jetable, non commité, aucune donnée réelle) : thème clair et thème sombre, à 1 440 et 390 px, pendant le calcul et pendant le placement, plus l'arabe en sombre. axe-core ne trouve **aucune violation** sur la zone dans ces neuf cas.
- **Placement long** : une session en placement, servie pendant 20 s. L'écran reste stable et seule la durée écoulée avance.

### Grille du § 9 des règles d'interface

| N° | Question | Réponse |
|---|---|---|
| 1 | Une seule action principale, compréhensible sans aide ? | Oui. La seule action est « Arrêter et garder cette solution », en trait : elle interrompt le chemin attendu (RI-01). La zone dit ce qui se passe, ce qui a été trouvé et ce qu'il reste. |
| 2 | Tout au clavier, focus visible ? | Oui. Le seul élément actif est le bouton. Son focus a été vu sur capture, et la zone ne prend jamais le focus. |
| 3 | axe-core sans violation dans un parcours ? | Oui, dans `generation.spec.cjs` (vrai moteur), et sur les captures en clair, en sombre et en arabe. |
| 4 | Boutons-icônes nommés ; rien que la couleur ? | Il n'y a pas de bouton-icône. L'état de chaque étape est écrit (« terminée », « en cours », « à venir ») et la pastille change aussi de forme. |
| 5 | Cibles de 24 px, 44 px pour l'action principale ? | Oui. Le bouton fait 44 px de haut (`minBlockSize: 44`). |
| 6 | Glisser avec une autre voie ? | Sans objet : rien ne se glisse. |
| 7 | « Annuler » pour une action réversible ; confirmation pour l'irréversible seulement ? | « Arrêter » ne détruit rien : la meilleure solution est gardée puis placée. Il n'y a pas de confirmation (décision A4 du chef). On peut relancer une génération. |
| 8 | Quatre états distincts ? | Le chargement reste le squelette de la page. Un échec de la relève réessaie toutes les 5 s sans effacer l'écran. Un échec de la génération garde le message du serveur. « Recherche d'une première solution. » couvre le cas où le calcul n'a encore rien trouvé. |
| 9 | Messages d'erreur utiles ? | Si l'arrêt échoue, le bouton revient et la zone affiche le texte du serveur (RI-31). |
| 10 | Mots de l'école, traduits, unslop ? | Les textes sont en français, en anglais et en arabe (six pluriels), et passés à unslop. Les unités de durée suivent la langue (« 3 د 55 ث »). La zone ne nomme pas le moteur. |
| 11 | Indicateur au-delà de 1 s ; progression et « Arrêter » au-delà de 10 s ? | Oui : étapes, barre de l'étape, chiffre et « Arrêter ». C'est l'objet de la PR. |
| 12 | Sous 700 px, à 200 %, sans survol ? | Oui. Les étapes passent en colonne sous 700 px. C'est vérifié à 390 px et à 720 px (l'équivalent du zoom à 200 %). Rien ne dépend du survol. |
| 13 | Sans gauche ni droite ; tient en `dir="rtl"` ? | Non, pour une ligne : la barre se remplit depuis `transformOrigin: 'left'`, avec `right` sous `[dir="rtl"]`, parce que `transform-origin` n'a pas de valeur logique. Le reste du diff est logique (`minBlockSize`). En arabe, la barre part bien de la droite. C'est vu sur les captures à 1 440 et 390 px, en clair et en sombre. |
| 14 | Mesures écrites ? | Le morceau `GenerationAutomatique` passe de 6,6 Ko à **8,4 Ko** compressés (+1,8 Ko). La relève toutes les 2 s pèse quelques centaines d'octets. La durée de la page de gestion est inchangée (EP-10). |

### Relevé hors périmètre

- Le reste de la page de génération n'est pas traduit en arabe : onglets, « Toutes les filières », introduction, rapport. L'introduction nomme aussi « Timefold » (RI-24). Le chef a décidé de traiter ces deux points à l'**étape 1 d'EDT-GEN**.
- En arabe, l'icône d'un bouton touche son texte : MUI n'a pas de réglage RTL dans l'application, donc les marges de `startIcon` ne s'inversent pas. Ce défaut touche tous les boutons à icône du site et existait avant EDT-11.

### Retour arrière

`git revert` de la PR suffit. `config.suivi` reste dans les anciennes sessions sans gêner personne.
