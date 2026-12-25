## EDT-09 E3b : glisser une séance, lot, « Appliquer » et indicateurs (écrans du studio)

Plan de travail : [`docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md`](docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md), visé par le chef le 23 déc. 2026 (§ 1 et § 4, E3b). Il s'appuie sur les routes d'E3a (§ 4 bis).

**À fusionner après #599 (D1), #608 (E2) puis la PR d'E3a** : la branche part d'E3a. Le diff propre à E3b se lit depuis `feat/edt-09-e3a-lots`.

Dans le studio, une séance se saisit et se pose ailleurs, à la souris ou par choix puis clic. Chaque changement entre dans un **lot** local, gardé dans l'onglet. Rien n'est écrit avant « Appliquer », qui ne publie rien et ne prévient personne.

- **Glisser** : Pointer Events, seuil de 4 px, en import dynamique (`glisser.js`). Pendant le geste, chaque case garde son verdict (icône et mot), calculé sur le jeu de la semaine plus le lot.
- **Au dépôt** : sur une case possible, une carte entre au lot. Sur une case impossible, la séance revient et la raison s'annonce. Si le seul bloquant est forçable et que le compte a `planning.forcer`, « Poser quand même » demande une justification.
- **Lot** : Annuler, Refaire (Ctrl+Z, Ctrl+Maj+Z), « Tout vider », volet **Lot** (avant, après, verdict, retirer une carte). Le lot est retiré du `sessionStorage` à la déconnexion.
- **Barre de suivi** : le nombre de changements et « Appliquer *n* changements ». Après la réponse d'E3a : succès (« 4 séances déplacées », ce qui touche l'enseignant), refus 422, 403, 404, 409 (séances changées et par qui) ou 413. Après un refus, le lot est gardé.
- **Rangée des quatre indicateurs**, recalculée à chaque pas et annoncée par la barre d'état.
- **Revue d'accessibilité de l'équipe 7**, un commit par point :
  - A1 : contraste des verdicts en thème sombre ;
  - A2 : l'annonce passe par la barre d'état ;
  - A3 : les indicateurs ne prennent plus le focus ;
  - A4 : le coin de la grille est nommé ;
  - A5 : le focus va sur la justification.
- **Trois défauts trouvés cette nuit** (deux par les parcours réels, un à la relecture de la grille du § 9), corrigés chacun avec un test qui échoue sans le correctif :
  - le clic que le navigateur envoie au lâcher rechoisissait la séance et reprenait le focus (`clicApresGeste.js`) ;
  - après un glisser, le clavier ne répondait plus, ni Échap ni les flèches : le choix passe maintenant par la navigation de la grille ;
  - un double clic sur « Appliquer » envoyait le lot deux fois (`envoiUnique.js`). Le bouton se désactive et dit « Application… » pendant l'envoi.

### Fichiers

- Créés, dans `frontend/src/components/studio-planification/` :
  - `glisser.js`, `useGlisser.js` (147 lignes) ;
  - `lotStudio.js` (193), `oubliLot.js` ;
  - `messagesAppliquer.js` ;
  - `indicateurs.js`, `resumeIndicateurs.js`, `RangeeIndicateurs.jsx` ;
  - `BarreSuivi.jsx`, `VoletLot.jsx`, `ForcageStudio.jsx` ;
  - `couleursVerdict.js`, `clicApresGeste.js`, `envoiUnique.js`.

  Chacun a son test unitaire.
- Modifiés :
  - `VueSemaine.jsx` (97), `CaseGrille.jsx`, `CarteSeance.jsx`, `CreneauVerdict.jsx`, `DetailCreneau.jsx`, `GrilleSemaine.jsx`, `BandeauStudio.jsx`, `useVerdictsGrille.js` ;
  - `pages/emploi-du-temps/StudioPlanification.jsx`, `services/api.js` ;
  - les textes `i18n/studioPlanification.{fr,en,ar}.js`.
- **Hors du § 5 du plan** : `contexts/AuthContext.jsx`, 8 lignes. Il écoute `auth:logout` pour oublier le lot à la déconnexion. Écart accepté par le coordinateur le 24 déc.
- Parcours :
  - `frontend/tests/parcours/studio-e3.spec.cjs` : 11 cas simulés ;
  - `studio-e3-reel.spec.cjs` : 8 cas contre le serveur d'E3a ;
  - `outilsStudio.cjs` ;
  - `donneesStudio.mjs`, qui gagne un planificateur de filière fictif.

### Vérifié

Nuit du 24 déc. 2026, poste de développement, base jetable locale (MySQL 8.4, port 3313), base `planner_e3_parcours_test` :

- tests unitaires du site (`npm run test:unit`) : **511 sur 511** ; lint propre sur les fichiers touchés ;
- `studio-e3.spec.cjs` : **11 sur 11** (simulés : 409, 422, 403, 413, Annuler, direction, 390 px, arabe et réduction des animations). Lancés après `776c7198`, mais **pas après le correctif du double envoi** (`cc08dea8`), qui touche le bouton « Appliquer » ;
- `studio-e3-reel.spec.cjs` contre le serveur d'E3a, après tous les correctifs : **8 sur 8**, la mesure étant sautée sans `STUDIO_MESURES`. Les cas :
  - glisser à la souris puis Appliquer, et la séance reste à sa place après rechargement ;
  - un double clic sur Appliquer n'envoie qu'un POST ;
  - la liste à 1 280 px, avec un vrai clic juste après un glisser ;
  - le forçage (A5) ;
  - un 409 réel ;
  - la structure (A3, A4, lot oublié) ;
  - le thème sombre (A1) ;
  - Échap après un glisser.
- chaque test de correctif échoue sans son correctif :
  - le clic avalé (test unitaire) ;
  - Échap après un glisser (test réel) ;
  - le double clic (test réel : le second envoi prend un 409, dont le message remplace le succès) ;
- axe-core sans violation : 1 280 px, 390 px, `dir="rtl"`, thème sombre et compte de direction.

Commande (Windows réserve les ports 8011 à 8110 : solveur sur 18090) :

```
DB_HOST=127.0.0.1 DB_PORT=3313 DB_USER=root DB_PASSWORD=… PARCOURS_DB=planner_e3_parcours_test PARCOURS_PORT_SOLVEUR=18090 \
  npx playwright test --config=playwright.parcours.config.cjs tests/parcours/studio-e3.spec.cjs tests/parcours/studio-e3-reel.spec.cjs --project=chromium
```

### Mesures (§ 1, point 9)

| Mesure | Chiffre | Budget |
|---|---|---|
| Page du studio, premier chargement (gzip) | 13,29 → **19,37** Ko | — |
| Code du glisser, chargé au premier geste | 0,46 Ko | import dynamique (EP-19) |
| Morceau principal (gzip) | 224,92 → **227,94** Ko (+3,02) | voir les limites |
| Verdict pendant le geste, profil lent, **serveur de développement de Vite** | médiane 2 861 ms, 95ᵉ centile **3 581 ms**, maximum 4 260 ms (20 gestes) | 400 ms au 95ᵉ centile : **non mesuré sur le build**, voir les limites |
| Lot de 50 cartes (`POST /lots`, banc d'E3a) | 1,6 à 4,5 s, 203 requêtes SQL | 245 requêtes |
| `GET /indicateurs` | 73 ms, 5 requêtes | 5 requêtes |

Méthode du verdict pendant le geste : test « mesures » de `studio-e3-reel.spec.cjs`, lancé avec `STUDIO_MESURES=1`. Profil lent par CDP : processeur ÷ 6, latence de 2 s, 50 Ko/s. Fenêtre de 1 440 px. Le temps court du premier `pointermove` du geste jusqu'au verdict posé sur la case visée (lundi, 10 h 45), sur 20 gestes. Le calcul du verdict est local, découpé en tranches de 50 ms, sans requête. Ce qui coûte, c'est le rendu React du choix d'une séance, déjà relevé pour E2 (`bench/studio/mesures.md`).

Pour repère, E2 a mesuré le choix d'une séance au clavier (Entrée), au même profil lent : 13 457 ms au 95ᵉ centile au serveur de développement, 1 145 ms sur le build.

### Grille de relecture d'un écran (§ 9 de `docs/plan/regles-interface.md`)

1. **Oui.** Une action principale : « Appliquer *n* changements ». L'aide de la grille dit le geste.
2. **Oui**, à une limite près. Choix par Entrée, flèches, dépôt par Entrée, Échap. Après un glisser à la souris, le clavier garde la main (corrigé cette nuit). « Déplacer vers… » au clavier seul arrive en E4.
3. **Oui.** Aucune violation, aux largeurs et dans les modes cités plus haut.
4. **Oui.** Chaque verdict a son icône et son mot ; le contraste en thème sombre est testé (A1).
5. **Oui.** Les trois commandes de la barre de suivi (Annuler, Tout vider, Appliquer) font 44 px de haut au moins.
6. **Oui.** Sans glisser : choisir une séance, puis cliquer ou valider une case.
7. **Oui.** Annuler, Refaire et « Tout vider » ; rien d'irréversible avant « Appliquer », qui n'écrit que le lot ; pas de `window.confirm`.
8. **Oui.** Chargement, échec, semaine vide et lot vide sont distincts (hérités d'E2 pour la grille).
9. **Oui, sauf pour le 403** (voir « Limites connues »). Après un refus, le lot est gardé et le message nomme la séance en cause. Il dit quoi faire pour un 413 (appliquer en plusieurs fois) et pour un 409 (recharger la semaine). Pour un 403, il dit que le droit manque et que les changements sont gardés, sans proposer de démarche.
10. **Oui.** Textes en français, anglais et arabe, dans les mots de l'école.
11. **Oui.** Le verdict montre « Vérification… » au-delà de 400 ms. Pendant l'envoi, « Appliquer » se désactive et dit « Application… ». Un lot de 50 cartes a pris 1,6 à 4,5 s sur le poste, loin des 10 s.
12. **Oui.** Sous 700 px de zone, la liste remplace la grille, et le glisser y marche. Aucune information ne dépend du survol.
13. **Oui.** Pas de propriété gauche ou droite ; le parcours arabe passe en `dir="rtl"`.
14. **Oui.** Voir « Mesures ».

Guides du web moderne : guides lus (`drag`, `drag-and-drop`, `forms`, `accessible-error-announcement`, `position-aware-tooltips`, `break-up-long-tasks`). Appliqués : Pointer Events, seuil de 4 px, `touch-action` sur la carte, capture du pointeur et clic avalé au lâcher, champ avec libellé, pas de `window.confirm`, verdict par tranches de 50 ms. Écarts : le guide `drag-and-drop` vise une liste, alors que le studio dépose sur une grille ; l'explication des indicateurs reste sous le chiffre (RI-38).

### Limites connues

- **Clic sur une case occupée** (point ouvert pour E4, inscrit au plan). Une fois une séance choisie, cliquer sur une case qui contient déjà une séance choisit celle-ci au lieu d'y déposer la première. Au glisser, le dépôt se fait bien sur toute la case.
- **À 1 280 px, avec le menu et le volet du lot, la page montre la liste** : la zone fait moins de 700 px. La grille demande une fenêtre plus large, 1 440 px dans les parcours. À revoir avec la mise en page d'E4.
- **+3,02 Ko au morceau principal** : les textes du studio (1,1 à 1,25 Ko par langue) sont chargés au démarrage avec les autres textes. Le code du glisser, lui, est bien en import dynamique.
- **Le refus 403 ne propose pas de démarche** : il dit que le droit manque et que les changements sont gardés, sans dire à qui s'adresser. À traiter en E4.
- **Verdict pendant le geste : pas de chiffre sur le build.** Le build servi par `vite preview` ne laisse pas le parcours se connecter (`TOKEN_MISSING`).
  - Deux pistes essayées cette nuit, sans succès :
    - `NODE_ENV=production` pour le serveur des parcours : abandonnée, car ce mode exige des secrets (clé des jetons, secret CSRF, clés OIDC) ;
    - un build avec le nom du cookie CSRF du serveur de développement (`api.js:9` changé en local, remis aussitôt, rien de commité) : la connexion échoue encore. La cause n'est donc pas, ou pas seulement, ce nom.
  - E2 avait mesuré sur un build, avec un serveur et une config Playwright lancés à la main. Sa fiche ne dit pas comment elle a obtenu la connexion.
  - Mesure sur le build reportée à E4 : d'abord trouver comment le parcours se connecte à un build, puis mesurer.

### Retour arrière

La PR ne touche que le site. `git revert` rend le studio d'E2, en lecture seule. Les routes d'E3a restent, mais plus rien ne les appelle.
