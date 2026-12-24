# EDT-11 · L'attente de la génération — conception (plan court)

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · bloc C (planification), demande du chef du 23 déc. 2026 |
| Identifiant | **EDT-11**, choisi par le chef le 23 déc. (aucune session de coordination ouverte ; aucun document ne réservait ce numéro) |
| Branche | `feat/edt-11-attente-generation`, dossier `..\travaux-planner\edt-11-attente`, depuis `origin/main` (`1bdc83d6`) |
| Rédigé par | Claude Code (Opus 5.5), le 2026-12-23 |
| Taille | M : un écran, un petit ajout côté serveur, sans migration |
| **Validé** | **par Claude20022002 le 2026-12-23** (outil de questions, « Je valide tel quel ») |
| Corrigé | 23 déc., avant le code : textes dans `attenteGeneration.{fr,en,ar}.js` (il n'y a pas de `ar.js`) ; défilement du chiffre sans la bibliothèque `motion`, qu'aucun écran n'importe (§ 4.3, § 4.6, § 5). Le comportement visé est inchangé ; **confirmé par le chef le 23 déc.** |
| Corrigé en codant | 23 déc. : (1) **Timefold**, le moteur de la production, ne rend pas `nombreNonPlacees` pendant le calcul : le chiffre se lit alors dans ses leçons placées, **seulement quand la solution courante est sans conflit dur** (`dur = 0`), moins les leçons déjà fixées ; sinon « Recherche d'une première solution. » (§ 4.1) ; (2) `config.suivi` porte aussi `secondes`, pour une durée restante exacte ; (3) la pastille de l'étape en cours ne se remplit plus : elle tourne (« en cours »), et la seule barre porte l'avancée, sinon les deux disaient la même chose ; (4) le mouvement réduit se vérifie dans le même parcours (`emulateMedia`) et non dans un second, qui aurait lancé une deuxième génération réelle. **Confirmé par le chef le 23 déc.** |
| Corrigé à la relecture | 23 déc., **retenu par le chef** : les unités des durées (« s », « min ») étaient écrites en dur, et l'arabe lisait « بدأ منذ 3 min 55 s ». Elles passent par deux clés de texte par langue, `seconds` et `minutes` (§ 4.6) ; `duree(secondes, t)` reçoit la traduction ; un test de plus (§ 8). **Relecture de la PR #636** (23 déc., demandée par le chef) : la portée de la zone passe par la clé `scope` (§ 4.6), qui manquait ; la période et les filières y sont séparées par un point, comme dans le reste de la zone |

Ce plan ne touche ni au solveur, ni au rapport, ni au lancement. Il refait l'écran affiché **pendant** une génération. Le plan [EDT-GEN](generation-vue-utilisateur.md) (« Prêt à générer ? », résultat lisible, résultat en lot) reste un plan à part, toujours à viser par le chef ; ses étapes suivront sous leur propre numéro.

**Références d'interface.** Planner n'a ni `PRODUCT.md` ni `DESIGN.md`, que le skill impeccable cherche. Ce plan prend à leur place les [règles d'interface](../../plan/regles-interface.md) (RI, grille du § 9) et la [charte UIX-10](../interface/uix-10-charte-commune.md) (jetons de `shared/charte/`, mouvement de 120, 200 et 320 ms, courbe `[0.22, 1, 0.36, 1]`). Le registre est « produit » : l'écran sert la tâche. Les textes suivent unslop (RI-60).

## 1. Objet et critère de « terminé »

**Demande du chef** : une attente qui s'inspire de l'animation de génération de nOS, pour un calcul qui dure de 86 à 227 s. Elle montre des étapes animées, la durée écoulée et la meilleure solution trouvée. « Arrêter » garde cette solution, et l'animation se coupe si le mouvement réduit est demandé. Rien n'est répété, ce qui va ensemble est groupé, et l'écran se prend en main sans aide.

**Terminé quand :**

1. pendant une génération, l'écran montre **une seule zone d'attente**. Le formulaire de lancement, le titre « Génération du … » et la pastille « En cours » n'y sont plus : la zone dit elle-même la période et les filières ;
2. les **trois étapes du serveur** (préparation, calcul de la semaine type, placement sur les semaines) se lisent dans l'ordre. Une étape finie porte sa coche, l'étape en cours s'anime, une étape à venir est vide, et chaque état est aussi écrit (RI-20) ;
3. pendant le calcul, la **meilleure solution trouvée** s'affiche : « 382 séances placées sur 412 », mise à jour toutes les 2 s ; avant la première solution, « Recherche d'une première solution. » ;
4. la **durée** se lit : « Lancée il y a 1 min 12 s » et, pendant le calcul, « Le calcul s'arrête au plus tard dans 2 min 35 s » ;
5. **« Arrêter et garder cette solution »**, sans confirmation, n'apparaît que pendant le calcul. Après le clic, le bouton devient « Arrêt demandé » (inactif) et la zone dit : « Arrêt demandé. La solution trouvée est en cours de placement. » Pendant le placement, le bouton laisse place à « Placement en cours, presque fini. » ;
6. sous `prefers-reduced-motion: reduce`, **rien ne bouge** : ni rotation, ni défilement des chiffres, ni remplissage animé. Les valeurs changent d'un coup ;
7. la grille du § 9 des règles d'interface passe, et axe-core ne trouve aucune violation dans le parcours de génération (RI-14).

## 2. Ce qui existe

| Fait | Source |
|---|---|
| L'attente actuelle empile un `Stepper`, une `LinearProgress` globale, une phrase qui redit l'étape, « Lancée il y a », « Arrêter et garder » et une aide qui annonce « de 30 secondes à 4 minutes » | `frontend/src/components/generation/AttenteGeneration.jsx` (64 lignes) |
| Pendant le calcul, l'écran garde au-dessus l'introduction, les deux listes désactivées, puis « Génération du … » et la pastille « En cours » : la période, les filières et l'état apparaissent deux fois | `LancementGeneration.jsx:33-92` |
| « Arrêter » affiche le message du serveur dans un toast ; l'écran ne change pas | `useSuiviGeneration.js:79-86` |
| La session est relue toutes les 2 s ; elle porte `config.etape`, `progress` et `last_message` | `useSuiviGeneration.js:28-44` ; `backend/services/generation/timefold/generation.js:36-80` |
| Pendant le calcul, `surProgression` reçoit l'état du moteur toutes les 2 s, mais n'en garde que les secondes | `generation.js:62-65` ; `solveurClient.js:68-82` |
| Cet état porte déjà `nombreNonPlacees`, le bilan de la solution courante, calculé par le moteur à chaque lecture | `solver/.../moteur/ControleNoyau.java:54-70` ; `MoteurNoyau.java:117-130` |
| Le nombre de séances à placer (`aPlacer`) et la durée maximale du calcul (`duree`) sont connus du serveur avant l'attente | `generation.js:47, 58-61` |
| Pendant le placement, l'avancement vit en mémoire (`progressionEnMemoire`) et le contrôleur le joint à la session | `generation.js:78-81` ; `generationAutomatiqueController.js:55-57` |
| L'arrêt n'agit que sur le calcul ; pendant le placement il répond « Aucun calcul en cours » | `generation.js:175-179` |
| Le web a `motion` 12 et le mouvement de la charte en jetons (`ds.motion`) ; `index.css` coupe les animations CSS sous le mouvement réduit | `frontend/package.json` ; `design-system/tokens.js:118-121` ; `index.css:36-45` |
| **nOS** : sa page publique ([comment il construit](https://www.usenos.org/how-it-builds), lue le 23 déc.) n'a pas d'animation. Elle montre quatre passes nommées et numérotées, puis une capture du résultat (« 3 478 sur 3 745 demandes, meilleur possible 92,87 % ») | étude 16 ; lecture du 23 déc. |

**Ce qu'on reprend de nOS** : des étapes nommées dans l'ordre, et un seul chiffre « N sur M » qui monte pendant le calcul. **Ce qu'on ne reprend pas** : la mise en scène d'un calcul de quelques secondes ; le « meilleur possible » (plafond de MOT-14), qui relève d'EDT-GEN.

## 3. Questions et réponses

Posées au chef le 23 déc. avec l'outil de questions ; il a retenu chaque proposition.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| A1 | Numéro et périmètre | EDT-11, l'attente seule, en plan court ; EDT-GEN reste à part | **retenue**, 23 déc. | tout |
| A2 | Étapes affichées | les trois du serveur, sans étape inventée ; le pourcentage du placement reste | **retenue**, 23 déc. | § 4.2 |
| A3 | Ce que l'attente montre du calcul | séances placées sur le total, et la durée (écoulée, et maximale du calcul) ; rien d'autre | **retenue**, 23 déc. | § 4.1, 4.3 |
| A4 | « Arrêter » | sans confirmation (RI-07 : rien n'est détruit), visible pendant le calcul seul ; remplacé par « Placement en cours, presque fini. » pendant le placement | **retenue**, 23 déc. | § 4.4 |

Décisions de conception prises dans ce plan, réversibles, à corriger par le chef s'il le souhaite :

- **D1** : plus de barre de progression globale. Chaque étape porte sa propre avancée : indéterminée pour la préparation, temps écoulé sur temps maximal pour le calcul (le calcul s'arrête au plus tard à cette limite), pourcentage du serveur pour le placement. Une barre de plus redirait l'étape.
- **D2** : plus de toast à l'arrêt ni à la fin. L'arrêt se lit dans la zone (§ 4.4). À la fin, le rapport remplace la zone et un message `role="status"` dit « Génération terminée. » : le toast « le résumé est affiché » faisait doublon.
- **D3** : l'introduction du lancement (qui nomme « Timefold », contre RI-24) n'est pas réécrite ici : elle est cachée pendant l'attente, et sa réécriture va à l'étape 1 d'EDT-GEN, qui reprend `LancementGeneration`.

## 4. Solution

### 4.1 Serveur : faire remonter la solution courante (≈ 25 lignes, sans migration)

Une fonction pure, `solutionEnCours(etat, aPlacer)`, dans un fichier nouveau `suivi.js`, rend `{ placees, a_placer }` à partir de `nombreNonPlacees`. Elle rend `null` si l'état n'en porte pas encore : avant la première solution, ou quand le relais Timefold répond sans ce champ. `surProgression` l'écrit dans la session à chaque tour, avec la durée maximale :

```
config.suivi = { placees: 382, a_placer: 412, secondes: 72, duree_max_s: 227 }
```

Le champ est écrit avec `progress`, dans le même `session.update` qu'aujourd'hui. Il n'y a donc **aucune écriture de plus**. Il survit à un rechargement de la page. `GET /sessions/:id` le rend déjà, puisqu'il rend `config`. Le rapport final ne change pas.

```mermaid
sequenceDiagram
    participant E as Écran (toutes les 2 s)
    participant P as Planner (generation.js)
    participant S as Moteur (solver/)
    P->>S: GET /timetables/:id
    S-->>P: statut, secondes, nombreNonPlacees
    P->>P: solutionEnCours → config.suivi { placees, a_placer, duree_max_s }
    E->>P: GET /api/generation-automatique/sessions/:id
    P-->>E: status, progress, config.etape, config.suivi
    E->>E: étapes, « 382 séances placées sur 412 », durées
    E->>P: POST /sessions/:id/arreter (pendant le calcul)
    P->>S: DELETE /timetables/:id (la meilleure solution est gardée)
```

### 4.2 L'écran : une zone, trois groupes

Une seule `section` titrée « Génération en cours », qui remplace l'introduction, le formulaire et l'en-tête pendant le calcul (critère 1). Elle se lit de haut en bas, en trois groupes :

1. **Où on en est** : le titre et, dessous, « S2 2026-2027, toutes les filières » ; puis les trois étapes, en ligne au-dessus de 700 px, en colonne au-dessous (RI-39). C'est une liste ordonnée (`<ol>`). Chaque étape a sa pastille (coche, anneau animé ou cercle vide) et son nom, avec l'état écrit pour le lecteur d'écran (« terminée », « en cours », « à venir »). Sous l'étape en cours, une phrase dit ce qu'elle fait. Une seule barre : celle de l'étape en cours, `role="progressbar"`, nommée « Avancement : calcul de la semaine type ».
2. **Ce que le calcul a trouvé** (pendant le calcul) : « Meilleure solution trouvée », puis le chiffre en chiffres tabulaires, « 382 séances placées sur 412 ». La taille reste celle d'un sous-titre : pas de chiffre géant. Pendant le placement, la ligne devient « Solution retenue : 382 séances sur 412. »
3. **Le temps et l'action** : « Lancée il y a 1 min 12 s », « Le calcul s'arrête au plus tard dans 2 min 35 s », puis le bouton (§ 4.4) ; en pied, « Vous pouvez quitter la page. La génération continue et vous la retrouverez ici. »

Aucun bouton plein dans la zone : « Arrêter » interrompt le chemin attendu, il est donc en trait (RI-01). Les couleurs d'état ne servent pas (RI-03) : l'étape en cours prend la couleur d'action de la charte, et la coche reste neutre.

### 4.3 Le mouvement

Chaque mouvement dit un changement d'état ; aucun n'est décoratif. Les durées et la courbe viennent de `ds.motion` (charte) :

| Élément | Mouvement | Durée | Sous mouvement réduit |
|---|---|---|---|
| Pastille de l'étape en cours | anneau qui tourne lentement (préparation) ou qui se remplit selon l'avancée (calcul, placement), en SVG `stroke-dashoffset` | rotation 1,6 s en boucle ; remplissage 320 ms | anneau fixe, rempli à la valeur |
| Passage à l'étape suivante | la coche se trace, le trait vers l'étape suivante se remplit (`transform: scaleX`, jamais une largeur) | 320 ms | coche et trait posés d'un coup |
| « 382 séances placées » | le nombre défile de l'ancienne valeur à la nouvelle (`requestAnimationFrame`, courbe de la charte) | 320 ms | valeur posée d'un coup |
| Barre de l'étape | `transform: scaleX` | 200 ms | sans transition |

Le mouvement réduit est lu par `useMediaQuery('(prefers-reduced-motion: reduce)')` de MUI pour le chiffre. Les animations CSS ne s'écrivent que sous `@media (prefers-reduced-motion: no-preference)` : sans cette préférence, rien n'est animé. Aucune propriété de mise en page n'est animée. La bibliothèque `motion` n'est pas utilisée : elle figure dans `package.json`, mais aucun écran ne l'importe, et l'importer ajouterait son poids à la page (EP-19).

### 4.4 « Arrêter »

- Visible pendant le **calcul** seul : « Arrêter et garder cette solution », en trait, 44 px de haut (RI-18), sans confirmation.
- Au clic : le bouton devient « Arrêt demandé », inactif ; la phrase de l'étape devient « Arrêt demandé. La solution trouvée est en cours de placement. », annoncée en `role="status"`. Il n'y a pas de toast. En cas d'échec de l'appel, le bouton revient et la phrase dit pourquoi, avec le texte du serveur (RI-31).
- Pendant le **placement** : à la place du bouton, « Placement en cours, presque fini. »

### 4.5 Ce qui est annoncé au lecteur d'écran

Une seule région `role="status"` : l'étape en cours (sa phrase), l'arrêt demandé, puis « Génération terminée. » Le chiffre et les durées, qui changent toutes les secondes, sont **hors** de la région annoncée ; on les lit en y allant.

### 4.6 Textes (français ; anglais et arabe dans la PR, RI-28)

| Clé (`attenteGeneration.*`) | Texte |
|---|---|
| `title` | Génération en cours |
| `scope` | {{periode}} · {{filieres}} |
| `steps.preparation` · `calcul` · `placement` | Préparation · Calcul de la semaine type · Placement sur les semaines |
| `stepState.done` · `current` · `todo` | terminée · en cours · à venir |
| `now.preparation` | Lecture des enseignements, des salles et des disponibilités. |
| `now.calcul` | Chaque séance de la semaine type reçoit un créneau et une salle. |
| `now.placement` | La semaine type est recopiée sur les semaines du semestre. |
| `progress` | Avancement : {{etape}} |
| `best` | Meilleure solution trouvée |
| `placed_one` · `placed_other` | {{count}} séance placée sur {{total}} · {{count}} séances placées sur {{total}} |
| `searching` | Recherche d'une première solution. |
| `kept` | Solution retenue : {{placees}} séances sur {{total}}. |
| `seconds` · `minutes` | {{s}} s · {{m}} min {{s}} s (arabe : {{s}} ث · {{m}} د {{s}} ث) |
| `since` | Lancée il y a {{duree}} |
| `limit` | Le calcul s'arrête au plus tard dans {{duree}}. |
| `stop` | Arrêter et garder cette solution |
| `stopping` | Arrêt demandé |
| `stopped` | Arrêt demandé. La solution trouvée est en cours de placement. |
| `almostDone` | Placement en cours, presque fini. |
| `help` | Vous pouvez quitter la page. La génération continue et vous la retrouverez ici. |
| `done` | Génération terminée. |

Retirés de `fr.js` et `en.js` : `gen.wait` (dont l'aide « de 30 secondes à 4 minutes », remplacée par la limite réelle), `gen.stop` et `gen.done`. L'arabe n'a pas de `ar.js` : il passe par des fichiers propres à chaque écran, déclarés dans `i18n/index.js`. Les textes de l'attente vont donc dans `attenteGeneration.{fr,en,ar}.js`.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/generation/timefold/suivi.js` | créé | `solutionEnCours(etat, aPlacer)`, pure | ≤ 40 |
| `backend/services/generation/timefold/generation.js` | modifié | `surProgression` écrit `config.suivi` | 188 → ≤ 200 |
| `backend/tests/utils/suiviGeneration.test.js` | créé | § 8 | ≤ 80 |
| `frontend/src/components/generation/attente.js` | créé | fonctions pures : étape, état de chaque étape, avancée de l'étape, durées | ≤ 80 |
| `frontend/src/components/generation/attente.test.js` | créé | § 8, `node:test` | ≤ 100 |
| `frontend/src/components/generation/AttenteGeneration.jsx` | réécrit | la zone : trois groupes, région annoncée, action | ≤ 130 |
| `frontend/src/components/generation/EtapesGeneration.jsx` | créé | la liste ordonnée des étapes et la barre de l'étape en cours | ≤ 110 |
| `frontend/src/components/generation/PastilleEtape.jsx` | créé | coche, anneau animé ou cercle vide, en SVG | ≤ 70 |
| `frontend/src/components/generation/SolutionEnCours.jsx` | créé | « N séances placées sur M » qui défile | ≤ 60 |
| `frontend/src/components/generation/LancementGeneration.jsx` | modifié | pendant l'attente, la zone seule (introduction, formulaire et en-tête cachés) ; la région annoncée (§ 4.5), qui reste en place à la fin | 111 → ≤ 120 |
| `frontend/src/components/generation/useSuiviGeneration.js` | modifié | `arreter` sans toast, état `arretDemande` ; fin sans toast | 89 → ≤ 95 |
| `frontend/src/i18n/attenteGeneration.fr.js`, `.en.js`, `.ar.js` | créés | textes du § 4.6 | ≤ 40 chacun |
| `frontend/src/i18n/fr.js`, `en.js`, `index.js` | modifiés | anciennes clés retirées ; espace `attenteGeneration` déclaré | — |
| `frontend/src/components/generation/useChiffreAnime.js` | créé | défilement du chiffre, coupé sous le mouvement réduit | ≤ 40 |
| `frontend/tests/parcours/generation.spec.cjs` | modifié | § 8 | +15 |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ligne EDT-11 | — |

## 6. Données et migration

**Aucune migration.** `config.suivi` vit dans la colonne JSON `GenerationSessions.config`, déjà écrite à chaque tour. Une session d'avant EDT-11 n'a pas de `config.suivi` : l'écran n'affiche alors ni le chiffre ni la limite, et le reste marche comme pour une session neuve.

## 7. Sécurité, isolation et exigences produit

- Droits inchangés : la lecture et l'arrêt passent par les routes et les droits d'aujourd'hui (`planification`). Aucune route n'est ajoutée.
- `config.suivi` ne porte que deux comptes et une durée : aucun nom, aucune donnée de personne.
- Isolation : `travailCourant` vérifie déjà l'école ; rien ne change.
- **EP-2** (sobre, axe-core sans violation) ; **EP-10** (page de gestion en moins de 1 s, inchangée) ; **EP-19** : le poids des composants ajoutés est mesuré et écrit dans la PR.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| § 6.3 (au-delà de 10 s : progression et moyen d'arrêter) | 18, règles d'interface (RI-35) | appliquée | étapes avec avancée, « Arrêter » |
| § 3.13 (mouvement réduit) | 18 (RI-22) | appliquée | § 4.3 |
| § 3.11 (message d'état sans prendre le focus) | 18 (RI-21) | appliquée | § 4.5 |
| Étapes nommées, chiffre « N sur M » | 16, nOS | appliquée | § 4.2 ; leurs quatre passes ne sont pas reprises, nos étapes sont celles du serveur (A2) |
| Plafond « meilleur possible » (P-91) | 16, nOS | écartée ici | relève d'EDT-GEN et de la marge de MOT-14 |
| Ligne « Attente » | avenant nOS d'EDT-09 | appliquée | 86 à 227 s, étapes, durée, « Arrêter », mouvement réduit |
| Registre des études (`14-reprendre-et-depasser.md`) | 14 | sans ligne propre | relu : aucune ligne sur l'attente d'un calcul |

Public : le supérieur d'abord (une génération par semestre et par filière) ; l'écran ne suppose aucun niveau d'enseignement.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans appareil** | sans objet : l'écran sert la seule administration | — |
| **B. Connexion lente ou coupée** | la relève de 2 s pèse quelques centaines d'octets ; coupée, la relève réessaie toutes les 5 s (comportement d'aujourd'hui) et la génération continue sur le serveur ; au retour, l'écran reprend à l'étape réelle | poids mesuré dans la PR |
| **C. Projecteur ou rien** | l'attente se projette telle quelle ; elle ne s'imprime pas (rien à garder) ; le rapport, lui, reste imprimable | — |

## 8. Tests

- **Serveur** (`suiviGeneration.test.js`) : `nombreNonPlacees` à 30 sur 412 à placer donne `{ placees: 382, a_placer: 412 }` ; un état sans ce champ donne `null` ; une valeur hors bornes est ramenée entre 0 et le total.
- **Écran, fonctions pures** (`attente.test.js`) : l'état de chaque étape (terminée, en cours, à venir) pour chaque `config.etape`, et le repli sur `progress` d'une session d'avant R-4 ; l'avancée de l'étape (calcul : temps écoulé sur durée maximale, plafonnée à 100 % ; placement : pourcentage du serveur) ; la durée restante, jamais négative ; le format « 42 s », « 1 min 05 s », et en arabe « 42 ث », « 1 د 05 ث ».
- **Parcours** (`generation.spec.cjs`, vrai moteur) : la zone « Génération en cours » s'affiche sans le formulaire ; les trois étapes se lisent ; « séances placées sur » apparaît pendant le calcul ; « Arrêter et garder cette solution » disparaît au placement ; axe-core sans violation sur la zone pendant le calcul. Un second test, en `reducedMotion: 'reduce'`, vérifie qu'aucune animation ne tourne (`document.getAnimations()` vide sur la zone).
- **Grille du § 9** jouée sur capture : 390 et 1 440 px, 200 %, `dir="rtl"`, clair et sombre, clavier seul.

## 9. Étapes de livraison

1. Ce plan, commité seul ; **visé par le chef**.
2. Serveur : `suivi.js`, `config.suivi`, son test (S).
3. Écran : `attente.js` et ses tests, les composants, les textes en trois langues, `LancementGeneration`, `useSuiviGeneration` (M).
4. Parcours, grille du § 9, mesures (poids), fiche de session ; PR préparée, à pousser par le chef.

## 10. Risques et retour arrière

- **Le relais Timefold ne donne pas `nombreNonPlacees`** : le chiffre ne s'affiche pas et « Recherche d'une première solution. » reste. Rien ne casse ; le test le couvre.
- **Le chiffre recule** (le moteur peut défaire des séances pour en placer d'autres) : on affiche la valeur rendue telle quelle, sans lisser. Le titre « Meilleure solution trouvée » reste vrai, car le noyau rend sa meilleure solution.
- **Le parcours avec le vrai moteur est long** (240 s) : le test du mouvement réduit s'arrête dès la zone affichée, puis arrête la génération.
- **Retour arrière** : `git revert` de la PR ; `config.suivi` reste dans les anciennes sessions sans gêner personne.

## 11. Hors périmètre

- « Prêt à générer ? », le résultat lisible, le résultat en lot, le plafond « meilleur possible » : [EDT-GEN](generation-vue-utilisateur.md).
- La réécriture de l'introduction du lancement (D3) : étape 1 d'EDT-GEN.
- Le rapport (`RapportGeneration`) et l'exploration : inchangés.
- Le solveur et le noyau.
