# Banc du studio de planification : mesures

Plan : [EDT-09](../../docs/conception/emploi-du-temps/edt-09-studio-planification.md), étape 1 (RI-51 : verdict en moins de 400 ms au 95ᵉ centile). Banc : `node bench/studio/verdict.mjs` (écoles fictives de `jeu-fictif.mjs`, graine fixe ; aucune base).

## Série du 21 décembre 2026 · étape 1 (conflits seulement)

Poste de développement sous Windows, Node v22.23.4, un seul passage : 5 000 verdicts d'un créneau et 300 grilles complètes par taille, temps en millisecondes. Le jeu de données vient de `construireJeu` (`backend/services/planning/studio/semaine.js`), le verdict de `shared/planning/verdict` (conflits de salle, d'enseignant et de groupe).

| Promotions · étudiants · séances | Jeu (Kio, gzip) | Construire | Ouvrir p50 / p95 | Un créneau p50 / p95 / max | Grille complète p50 / p95 | Poses impossibles |
|---|---|---|---|---|---|---|
| 4 · 480 · 84 | 26.5 (2.0) | 1.9 | 0.150 / 0.170 | 0.021 / 0.039 / 2.3 | 0.611 / 0.936 (30 créneaux) | 60 % |
| 8 · 960 · 168 | 50.0 (3.4) | 0.722 | 0.262 / 0.325 | 0.038 / 0.060 / 0.712 | 1.2 / 1.6 (30 créneaux) | 62 % |
| 40 · 4800 · 840 | 239.1 (14.6) | 2.1 | 1.1 / 1.5 | 0.200 / 0.337 / 6.7 | 6.0 / 7.0 (30 créneaux) | 60 % |
| 100 · 12000 · 2100 | 596.6 (37.0) | 4.9 | 2.7 / 4.2 | 0.489 / 0.761 / 2.3 | 15.1 / 17.7 (30 créneaux) | 61 % |

Les colonnes :

- **Jeu** : la semaine entière de l'école, en JSON, puis compressée (Caddy compresse les réponses en zstd ou gzip : la seconde valeur est celle qui passe sur le réseau).
- **Construire** : l'assemblage du jeu à partir des lignes lues (`construireJeu`), sans les lectures en base.
- **Ouvrir** : lecture du JSON et indexation (`indexerJeu`), une fois par semaine ouverte.
- **Un créneau** : un verdict, une séance posée sur un créneau et une salle tirés au hasard. Le maximum isolé (2 à 7 ms) vient du ramasse-miettes.
- **Grille complète** : la séance saisie, évaluée sur les 30 créneaux de la semaine d'un coup.
- **Poses impossibles** : part des poses tirées au hasard qui tombent sur un conflit (le banc place les séances au hasard, sans solveur) ; elle montre que le banc mesure aussi le cas où les violations se construisent.

## Lecture

- **Le seuil de 400 ms tient avec une marge de trois ordres de grandeur** : 0,76 ms au 95ᵉ centile pour un créneau à 12 000 étudiants, 17,7 ms pour la grille entière. Un processeur six fois plus lent (le ralentissement le plus fort des outils de Chrome) donnerait environ 5 ms et 110 ms.
- **Règle des 50 ms (guide `break-up-long-tasks` de Modern Web Guidance 1.0.4)** : une tâche de plus de 50 ms sur le fil principal retarde la réponse au geste (INP). Un créneau seul reste loin en dessous. La grille complète aussi jusqu'à 4 800 étudiants (7 ms, environ 42 ms au profil lent estimé) ; à 12 000, elle passerait au-dessus (environ 110 ms). **À l'étape 2**, la page évalue d'abord le créneau survolé, puis le reste de la grille par morceaux de 50 ms au plus, en rendant la main avec `scheduler.yield()` et, sans lui (Safari), `setTimeout`.
- **Le temps croît avec le nombre de séances du jour** (le verdict les parcourt) : il double à peu près quand l'école double. Aucune optimisation n'est utile à cette étape.
- **Ce que la série ne mesure pas encore** : les autres codes de `validerAffectation` (ils viennent avec la suite de l'étape 1, et la série se refait alors) ; la lecture en base de `jeuDeLaSemaine` (à mesurer sur la base de test MySQL) ; le profil lent d'EP-18 dans un vrai navigateur, qui se mesure à l'étape 2, quand la page existe ; l'application d'un lot (étape 3).

## Série du 22 décembre 2026 · lot D1 (refonte, grille par tranches)

Même poste, même Node (v22.23.4), **poste chargé** : les temps d'un créneau et de la grille sont environ trois fois ceux du 21 décembre, d'une série à l'autre aussi (deux passages ci-dessous). Le verdict mesuré reste celui des conflits (`evaluer`) : la refonte n'a rien changé à ce chemin, et les autres règles demandent des données que le jeu de la semaine ne porte pas encore (plages, disponibilités, événements, capacité : à E2, avec le jeu). Nouvelle colonne : la grille calculée par `evaluerGrille` avec un budget de **50 ms ÷ 6 = 8,3 ms** par tranche, pour représenter ici les 50 ms du profil lent (processeur six fois plus lent).

| Promotions · étudiants · séances | Jeu (Kio, gzip) | Un créneau p50 / p95 / max | Grille complète p50 / p95 | Par tranches de 8,3 ms : tranches au plus, plus longue p95 / max |
|---|---|---|---|---|
| 4 · 480 · 84 | 26.5 (2.0) | 0.065 / 0.123 / 1.8 | 2.0 / 2.8 | 1 · 2.5 / 3.4 |
| 8 · 960 · 168 | 50.0 (3.4) | 0.109 / 0.188 / 1.2 | 3.6 / 4.3 | 2 · 4.4 / 5.2 |
| 40 · 4800 · 840 | 239.1 (14.6) | 0.600 / 0.902 / 3.3 | 17.8 / 20.5 | 7 · 7.6 / 9.4 |
| 100 · 12000 · 2100 | 596.6 (37.0) | 1.5 / 2.2 / 6.7 | 43.8 / 49.0 | 18 · 8.5 / 32.8 |
| 100 (second passage) | 596.6 (37.0) | 1.5 / 2.3 / 7.7 | 44.7 / 50.4 | 13 · 7.1 / 15.8 |

Lecture :

- **La plus longue tranche tient le budget au 95ᵉ centile** (7,1 à 8,5 ms pour 8,3 ms). Une tranche n'ajoute une pose que s'il reste deux fois la plus longue pose déjà faite : sans cette marge, le 95ᵉ centile passait à 10 ms (1,2 fois le budget).
- **Les maxima isolés (15 à 33 ms) viennent d'une seule pose** que le ramasse-miettes interrompt : une pose ne se coupe pas. Au profil lent, ce cas rare dépasserait 50 ms ; la page le verra à la mesure dans Chrome (E2, réponse 12 du coordinateur), où le ramasse-miettes n'est pas celui de Node.
- **Poids du jeu inchangé sur l'école fictive** : elle n'a que les enseignements de ses séances. Sur une vraie école, le jeu porte désormais aussi les enseignements des périodes de la semaine (point 1 de #589) ; leur poids se mesure avec la lecture en base de `jeuDeLaSemaine`, sur la base de test MySQL, à E2.

## Série du 23 décembre 2026 · E2, au navigateur (pas 7)

Mesure : `STUDIO_MESURES=1` (avec `STUDIO_CPU` pour le ralentissement), test « mesures au profil lent » de `frontend/tests/parcours/studio-e2.spec.cjs`, outil `studio-e2-mesures.cjs`. Il n'y a pas de seuil dans la CI (décision du chef du 23 déc.). Chrome de Playwright, **build de production** servi par `vite preview`, sur le poste de développement sous Windows, **chargé** (un émulateur Android et quatre bases MySQL tournaient). Les données sont celles du parcours (`donneesStudio.mjs`) : un groupe, 2 séances et 6 créneaux. Chaque série compte 30 tours, temps en millisecondes. Une séance est choisie par Entrée, puis on mesure le temps jusqu'au verdict de la case atteinte et jusqu'à celui de toutes les cases. Le déplacement est mesuré une fois la grille calculée : une flèche, puis l'annonce dans la barre d'état.

| Rendu | CPU | Case atteinte p50 / p95 | Grille complète p50 / p95 | Déplacement p50 / p95 | Plus longue tâche |
|---|---|---|---|---|---|
| serveur de développement de Vite | ×6 | 7 301 / 13 457 | 7 308 / 13 457 | 5 136 / 6 182 | 10 409 |
| build, page qui porte l'état au-dessus de `DashboardLayout` | ×6 | 1 805 / 2 685 | 1 806 / 2 685 | 497 / 1 235 | 2 951 |
| build, état dans `ContenuStudio` (`cd319e7f`) | ×6 | 931 / 1 145 | 932 / 1 146 | 244 / **345** | 834 |
| build, état dans `ContenuStudio` | ×1 | 50 / 78 | 50 / 78 | 18 / 24 | 61 |

Le jeu de la semaine (vue d'un groupe) pèse 13,8 Kio brut, soit 1,7 Kio en gzip. Sa lecture en Slow 3G par `fetch` prend 2 340 ms, presque toute de latence.

Le premier chargement de la page du studio, sur le build, compte 10 fichiers JS et CSS : 1 624,7 Kio brut, soit **497,5 Kio en gzip**. Le socle de l'application en fait l'essentiel : `index` 218,2, `mui-core` 127,7, `react-core` 72,7, `navigation` 39,8, `mui-icons` 12,8. Le morceau du studio pèse **12,7 Kio**.

Lecture :

- **Le verdict de la case atteinte tient RI-51** au profil lent : 345 ms au 95ᵉ centile pour un déplacement. Il a fallu sortir l'état de la page de `DashboardLayout`, qui se rendait à chaque geste.
- **Le choix d'une séance ne tient pas encore** les 400 ms ni les tâches de 50 ms au profil lent : 1 145 ms au 95ᵉ centile, avec une tâche de 834 ms. Le calcul du verdict n'y est pour rien, il reste découpé en tranches (séries ci-dessus). C'est le **rendu React** du passage aux cases : toutes les cases se rendent, chacune avec sa bulle MUI, et le focus est repris. Au poste sans ralentissement, il prend 61 ms. Sur une vraie semaine (30 cases, plusieurs séances par case), il grandira. Pistes : `memo` sur `CaseGrille` avec des propriétés stables, et une seule bulle pour toute la grille. **Traité en partie avant la PR d'E2** (critère 3 du § 1 du plan de travail) : voir la sous-partie suivante.
- **Rapport ×1 / ×6 de 15, et non de 6** : le ralentissement de CDP s'ajoute à la charge du poste. Il faut refaire la mesure sur un poste au repos avant de conclure.
- **EP-19 (200 Ko au premier chargement)** n'est tenu par aucune page de l'application : le socle commun pèse déjà environ 470 Kio en gzip. Le studio y ajoute 12,7 Kio. C'est un sujet de l'application, pas d'E2, à signaler au coordinateur.
- **Le poids du jeu reste loin du seuil** de 100 Kio. Les séries de Node (37 Kio à 12 000 étudiants) restent la référence pour une grande école.

### Optimisation du choix d'une séance (23 décembre, soir)

Un profil CPU par CDP, pris sur un build sans minification (5 choix à ×6), a montré où passait le temps :

- `formaterDate` venait en tête avec 819 ms de temps propre. Chaque appel construisait un `Intl.DateTimeFormat`, à chaque rendu, dans les en-têtes de la grille, dans le bandeau et dans la barre d'état.
- Le bandeau (`BandeauStudio`, avec son `Autocomplete`) se rendait à chaque geste.
- Toutes les cases se rendaient à chaque déplacement : leurs propriétés changeaient d'identité à chaque rendu.

Ce qui a été corrigé :

- un formateur gardé par langue et par jeu d'options (`formats.js`, avec un test) ;
- `memo` sur `CaseGrille` : chaque case ne reçoit que l'élément actif qui la concerne (`cleActiveDans`) ;
- des rappels stables (`refDe`, `choisir`, `onDetail`, `onChoisir`, `onAnnonce`), et `useRaisons` qui rend toujours le même objet ;
- `memo` sur le bandeau.

La bulle unique pour toute la grille n'est pas faite. Elle toucherait RI-38 (la raison au focus et au survol), pour un gain estimé à environ 300 ms sur les 5 choix du profil.

Le poste était chargé, et les séries varient du simple au double d'une fois à l'autre. Les deux builds ont donc été mesurés en alternance (avant = `fd84621f`, après = cette optimisation), dans les mêmes conditions :

| Build | CPU | Case atteinte p50 / p95 | Déplacement p50 / p95 | Tâches longues · plus longue |
|---|---|---|---|---|
| avant, 1ʳᵉ série | ×6 | 656 / 1 379 | 207 / 628 | 119 · 1 438 |
| après, 1ʳᵉ série | ×6 | 737 / **1 067** | 272 / 484 | 114 · **839** |
| avant, 2ᵉ série | ×6 | 1 574 / 1 978 | 554 / 810 | 118 · 1 404 |
| après, 2ᵉ série | ×6 | 661 / **1 134** | 53 / 401 | 94 · **870** |
| avant | ×1 | 91 / 145 | 27 / 33 | 30 · 362 |
| après | ×1 | **48 / 77** | 19 / 60 | **5 · 89** |

Ce que montrent ces séries :

- **Au poste sans ralentissement**, il reste 5 tâches de plus de 50 ms au lieu de 30, et la plus longue passe de 362 à 89 ms.
- **Au profil lent**, le 95ᵉ centile du choix baisse d'un quart à près de la moitié, et la plus longue tâche passe d'environ 1,4 s à environ 0,85 s.
- **Le choix d'une séance ne tient toujours pas les 400 ms à ×6**. Ce qui reste est le rendu des composants MUI, réparti entre toutes les cases :
  - les styles d'emotion (`serializeStyles`, `sx`), environ 2,8 s sur les 5 choix ;
  - les traductions, environ 0,9 s ;
  - la bulle de chaque case, environ 0,3 s.

  Aucun poste n'est dominant. Aller plus loin demanderait :
  - des cases sans `sx` (styles statiques) ;
  - une seule bulle pour toute la grille ;
  - ou une mesure sur un poste au repos, avant de décider.

  **Décision du chef (23 déc.)** : la PR d'E2 reste telle quelle ; ces pistes sont reprises à l'étape 3.

## Seuils proposés (à valider au rendez-vous R-B1)

| Mesure | Seuil proposé | Pourquoi |
|---|---|---|
| Verdict d'un créneau | 400 ms au 95ᵉ centile, profil lent d'EP-18 | RI-51, inchangé |
| Grille complète (tous les créneaux de la semaine) | 400 ms au 95ᵉ centile, profil lent, **en tâches de 50 ms au plus** | la grille montre l'état de chaque créneau dès la saisie, sans bloquer le geste (guide `break-up-long-tasks`) |
| Ouverture d'une semaine (lecture et indexation) | 50 ms au 95ᵉ centile sur le poste, 300 ms au profil lent | l'ouverture ne doit pas se voir après le chargement |
| Poids du jeu transféré (compressé) | 100 Kio ; au-delà, chargement par vue (question 19) | environ 2 s sur Slow 3G ; 37 Kio mesurés à 12 000 étudiants |
| Poids du jeu sans compression | 1 Mio | garde-fou si la compression manque (poste local, autre proxy) |

## EDT-09 E4a · protocole du navigateur sur le build

Le projet `frontend/playwright.mesures.config.cjs` lance le serveur de parcours sur sa base jetable et sert le build avec `vite preview`. Le proxy de l'aperçu vise ce même serveur. Les mesures se lancent sous le verrou de tests du poste, depuis `frontend`.

```powershell
$env:STUDIO_MESURES = '1'
$env:STUDIO_PROFIL = '1'
npx playwright test -c playwright.mesures.config.cjs
```

| Série, 20 gestes par ligne | Données | Départ et fin | p50 / p95 / max |
|---|---|---|---|
| Glisser | Semaine fictive du parcours, 2 séances et 6 créneaux | Premier déplacement du pointeur après la saisie, puis verdict du créneau visé dans la grille | À mesurer |
| Clavier | Même semaine | Flèche, puis annonce du nouveau verdict dans la barre d'état | À mesurer |
| « Déplacer vers… » | Une filière de `jeu-fictif.mjs`, 2 promotions, 42 séances, 30 créneaux | Activation clavier de la commande, puis affichage de la liste triée | À mesurer |

Le processeur de Chromium est ralenti par six dans les trois séries. Les gestes utilisent aussi une latence de 2 s et un débit de 50 Ko/s. Le 95ᵉ centile du verdict est à comparer aux 400 ms de RI-51. Pour l'ouverture de la liste, les 400 ms servent de repère, selon l'accord du coordinateur du 25 décembre. Avec `STUDIO_PROFIL=1`, Playwright écrit les profils CPU des gestes dans les résultats locaux.

Il reste à relever les poids gzip du morceau `StudioPlanification` et du morceau `index` sur le build du point de départ et celui d'E4a. Le fichier de verrou était réservé pendant cette session. Les temps du build, les profils CPU et les poids sont donc en attente.
