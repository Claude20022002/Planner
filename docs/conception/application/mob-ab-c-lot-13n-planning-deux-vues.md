# MOB-ab-c · Lot 13n : Planning à deux vues (Semaine, Mois), liste par jour pour le texte agrandi et TalkBack — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | décision du chef du 14 déc. (outil de questions du coordinateur) : Liste et Semaine font doublon (mêmes séances, même semaine) ; consigne du coordinateur du même jour |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance, ni donnée de mineur |
| Rédigé | le 2026-12-14, session Claude, sur `ffbab0ff` (13m commité) |
| **Validé** | par le coordinateur le 2026-12-14 ; les cinq propositions du § 5 retenues, dont le seuil 1,3 |

## 1. Objet et critère de « terminé »

Le sélecteur du Planning ne garde que **Semaine** et **Mois**. La vue Liste n'est plus un choix. Son rendu, la `SectionList` par jour, devient le **repli d'accessibilité de la vue Semaine** : il remplace la grille quand le texte est agrandi au-delà du seuil (question 1) ou quand TalkBack est actif. Une vue « liste » retenue sur l'appareil devient « grille ».

**Terminé quand :**
- le sélecteur montre deux onglets, chacun d'au moins 44 px ;
- à l'échelle normale, sans TalkBack, Semaine montre la grille ;
- au-delà du seuil, ou TalkBack actif, Semaine montre la liste par jour ; allumer ou éteindre TalkBack, écran ouvert, change le rendu sans relancer l'écran ;
- une vue « liste » gardée s'ouvre en Semaine ;
- tests du mobile (`-w 2`) et lint verts, `echelle.test.js` compris ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 14 déc.)

**`semaine/usePlanning.js`**
- `VUES = ['liste', 'grille', 'mois']`, et `VUE_PAR_DEFAUT = 'grille'`.
- La vue choisie est gardée sous `CLE_VUE = 'iplanner.semaine.vue'`.
- `vueRetenue(gardee)` rend la vue gardée si elle est dans `VUES`, sinon la vue par défaut. C'est déjà ainsi que « jour » retombe sur Semaine.
- Liste et grille lisent la même période, la semaine (`parMois` est faux pour les deux).

**`semaine/BarreVues.jsx`**
- Une pilule par entrée de `VUES` (`accessibilityRole="tab"`).
- `NAVIGATION` donne les libellés des flèches : `liste` et `grille` partagent ceux de la semaine.

**`app/(onglets)/semaine.jsx`**
- `vue === 'liste'` donne la `SectionList` par jour (`groupByDay`, `CarteSeance`), `vue === 'grille'` donne `GrilleSemaine`, et `vue === 'mois'` donne `VueMois`.

**`GrilleSemaine` plafonne chaque texte à 1,2** (`maxFontSizeMultiplier`, `TEXTE_MAX`) : au-delà, la grille ne rend plus la taille choisie par l'étudiant.

**Ailleurs dans l'application**
- Plusieurs écrans empilent leur contenu quand `fontScale >= 2` (`etudes/absences.jsx`, `etudes/deposer.jsx`), lu par `useWindowDimensions`.
- Aucun écran n'écoute TalkBack (`AccessibilityInfo`).

**Tests**
- `planning-vues.test.js` : trois vues, `vueRetenue`.
- `cibles-roles.test.js` : 3 onglets de 44 px dans `BarreVues`.
- Les textes `app.semaine.vues.liste` existent en français et en anglais.

## 3. Ce qui change

### 3.1 Deux vues : `semaine/usePlanning.js`, `semaine/BarreVues.jsx`
- `VUES = ['grille', 'mois']`. Le commentaire de rôle et celui de `VUES` disent pourquoi : la Liste faisait doublon avec la Semaine (chef, 14 déc.).
- `vueRetenue('liste')` rend `'grille'`, par la règle qui existe déjà. Au premier choix de vue, la valeur gardée est réécrite (question 3).
- `NAVIGATION` perd sa clé `liste`.

### 3.2 Le repli : `semaine/repli.js` (neuf)
- `semaineEnListe(fontScale, lecteurActif)` est une fonction pure. Elle rend `true` si `lecteurActif`, ou si `fontScale >= SEUIL_LISTE` (question 1).
- `useSemaineEnListe()` est un hook :
  - il lit `fontScale` par `useWindowDimensions`, qui suit le réglage du téléphone ;
  - il lit `AccessibilityInfo.isScreenReaderEnabled()` à l'ouverture, puis `AccessibilityInfo.addEventListener('screenReaderChanged', …)`, et retire l'écouteur au démontage ;
  - si la lecture échoue, TalkBack compte comme éteint.

### 3.3 L'écran : `app/(onglets)/semaine.jsx`
- `const rendu = vue === 'grille' && enListe ? 'liste' : vue`. Les trois blocs se choisissent sur `rendu`, plus sur `vue` ; le rendu de la liste est celui d'aujourd'hui, sans changement.
- Le sélecteur garde « Semaine » actif : l'étudiant a choisi la semaine, c'est sa présentation qui change.
- Le commentaire de rôle et celui du composant sont mis à jour.

### 3.4 Textes
`app.semaine.vues.liste` n'est plus lu. Je le retire en français et en anglais (question 4). Aucun texte neuf.

### 3.5 Tests
**`planning-vues.test.js`** (modifié) :
- deux vues, `['grille', 'mois']` ;
- `vueRetenue('liste')` rend `'grille'`.

**`planning-repli.test.js`** (neuf) :
- `semaineEnListe` : sous le seuil, au seuil et au-dessus, puis TalkBack actif à l'échelle 1 ;
- le hook, monté avec `AccessibilityInfo` doublé : lecture initiale, bascule par l'écouteur, retrait de l'écouteur au démontage ;
- l'écran, avec `usePlanning` et le hook doublés :
  - Semaine en liste quand le repli est actif, en grille sinon ;
  - Mois inchangé dans les deux cas ;
  - deux onglets, « Semaine » sélectionné en repli.

**`cibles-roles.test.js`** (modifié) : 2 onglets de 44 px, avec `vue: 'grille'`.

## 4. Périmètre d'écriture

| Fichier | État |
|---|---|
| `mobile/src/semaine/repli.js` | neuf |
| `mobile/src/semaine/usePlanning.js`, `BarreVues.jsx`, `mobile/src/app/(onglets)/semaine.jsx` | modifiés |
| `mobile/src/i18n.js` | modifié (question 4) |
| `mobile/__tests__/planning-repli.test.js` | neuf |
| `mobile/__tests__/planning-vues.test.js`, `cibles-roles.test.js` | modifiés |
| `docs/plan/modules/MOB-application.md`, fiche de session | à la fin |

**Jamais :** `backend/`, `shared/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## 5. Questions

Toutes tranchées par le coordinateur le 14 déc. : les cinq propositions sont retenues.

| N° | Question | Réponse |
|---|---|---|
| 1 | À partir de quelle échelle du texte la Semaine passe-t-elle en liste ? | **coordinateur** : **1,3** ; c'est le premier cran d'Android au-dessus du plafond de la grille (1,2). À partir de là, la grille ne rend plus la taille choisie, alors que la liste la rend. 200 % (`>= 2`, le seuil des écrans qui s'empilent) laisserait un étudiant à 150 % devant une grille plafonnée. |
| 2 | En repli, faut-il dire pourquoi la grille n'est pas montrée ? | **coordinateur** : **non** ; la liste porte les mêmes séances et la même semaine. Une phrase de plus alourdirait l'écran sans rien apprendre à l'étudiant. |
| 3 | Faut-il réécrire la valeur « liste » gardée sur l'appareil ? | **coordinateur** : **non, pas à l'ouverture** ; `vueRetenue` la lit déjà comme « grille », et le prochain choix de vue écrase la valeur. On évite une écriture de plus au démarrage. Un test vérifie la lecture. |
| 4 | Faut-il retirer le texte `app.semaine.vues.liste` ? | **coordinateur** : **oui**, en français et en anglais : il n'est plus lu. `vues.jour` reste tel quel, car il est hors de ce lot. |
| 5 | En repli, le Mois change-t-il ? | **coordinateur** : **non** ; la consigne ne vise que la Semaine, et le Mois a déjà sa liste du jour choisi sous le calendrier. |

## 6. Ordre et vérification

**Un commit, après une suite verte :**
- la suite tourne à `-w 2`, une suite lourde à la fois ;
- le coordinateur est prévenu avant la suite complète ;
- le lint et `verifier-neutre.mjs` passent aussi.

**Au créneau d'émulateur**, après celui de l'avenant 6 :
- Semaine en grille à l'échelle normale, puis en liste avec le texte au plus grand ;
- TalkBack allumé, puis éteint, écran ouvert ;
- une vue « liste » gardée avant la mise à jour qui s'ouvre en Semaine ;
- captures en clair, sombre et 200 % dans `..\travaux-planner\captures\mob-13-avenant-6\`.

## 7. Écarté

- **Garder Liste comme troisième vue** : elle fait doublon, d'après la décision du chef.
- **Une grille sans plafond de texte** : les blocs d'une heure ne contiennent pas un texte à 200 % (lot 12) ; la liste le contient.
- **Lire TalkBack une seule fois, à l'ouverture** : l'étudiant qui l'allume pendant que l'écran est ouvert garderait la grille.
