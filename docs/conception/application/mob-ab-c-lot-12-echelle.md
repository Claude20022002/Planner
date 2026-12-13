# MOB-ab-c · Lot 12 : échelle de texte et d'espaces du téléphone — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | audit MOB-15, § 9 et lot 12 du § 13 ([mob-15-audit-ecrans.md](mob-15-audit-ecrans.md)) ; charte du téléphone ([mob-15b](mob-15b-charte-telephone.md)) ; [avenant 5](mob-ab-c-avenant-5.md), § 3.6 et § 5, « Lot 12, réponses du chef » |
| Taille | M ; ni migration, ni sécurité, ni donnée de mineur, ni serveur |
| Rédigé | le 2026-12-13, session Claude, sur `ba72fe36` |
| **Validé** | par Claude20022002 le 2026-12-13 (outil de questions, réponses du § 7) |

## 1. Objet et critère de « terminé »

Aujourd'hui, sur le téléphone, **1 rem = 14 px** : `withNativeWind` met `inlineRem = 14` par défaut (`nativewind/dist/metro/index.js`, ligne 14), et `metro.config.js` ne le change pas. Toutes les classes en rem (tailles, pas, largeurs et hauteurs) rendent donc 7/8 de leur valeur : `min-h-12` fait 42 px au lieu de 48. Les rayons ne sont pas touchés (`tailwind.config.js` les écrit en px).

**Terminé quand :**

1. 1 rem = 16 px sur le téléphone (commit à part, captures avant et après à 360, 390 et 412 px) ;
2. `tailwind.config.js` tire les tailles de texte de la famille `typographie` de la charte (table du § 3), et n'en connaît pas d'autres ;
3. les classes de taille et de pas de `mobile/src` sont dans l'échelle (§ 3 et § 4) ;
4. un test refuse une classe de taille ou de pas hors de l'échelle, et il a été vu rouge une fois ;
5. tous les écrans revus sur l'émulateur, en clair et en sombre, à 100 % et 200 %, à 360 et 412 px ; tests du mobile (`-w 2`) et lint verts ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 13 déc., tête `ba72fe36`)

| Sujet | Constat |
|---|---|
| Rem | 14 px (défaut de NativeWind 4.2.7). La voie `:root { font-size: 16px }` de `global.css` ne joue pas : elle n'est lue que si `inlineRem` n'est pas un nombre |
| Tailles de texte | 571 classes dans 110 fichiers : `text-base` 273, `text-sm` 210, `text-lg` 25, `text-xl` 22, `text-2xl` 17, `text-xs` 15, `text-3xl` 6, `text-5xl` 3 ; plus `text-[12px]` (`semaine/GrilleSemaine.jsx:78`) et `text-[11px] leading-[14px]` (`semaine/VueMois.jsx:85`) |
| Pas (p, m, gap) | 998 classes. Dans l'échelle : 1 (92), 2 (162), 3 (242), 4 (316), 6 (22), 10 (1). Hors échelle : 0.5 (46), 1.5 (33), 2.5 (22), 3.5 (11), 5 (37), 8 (6), soit **155 classes dans 80 fichiers** ; `px` (1 px) : 2 (`m-px`, `mt-px`) |
| Positions | 14 classes (`top-2`, `end-0.5`, `end-1.5`, `bottom-0.5`, `bottom-12`, `start-4`…), pour placer une pastille ou une bulle |
| Largeurs et hauteurs | `w-`, `h-`, `min-h-`, `max-h-` en unités de Tailwind (dont `min-h-12` 111 fois, la cible tactile), et 30 valeurs en px (`min-h-[44px]`…), que le rem ne change pas |
| Tailles en style | 28 `fontSize` écrits en nombres (px) : `app/absences/` (13), terminal et jeux (`MONO`, 7), barre et grille calculées (3), intro (3), initiales du Compte (11 px dans un rond de 24), nuage de mots (1) |
| Barre d'onglets | hauteur, marges et pastille en px dans `navigation/barre.js` : le rem ne la change pas |
| Tests qui citent des classes | `centre-ecrans.test.js` (`p-5`, `mt-1`, `text-xs`, `text-sm`, `text-base`), `couleurs-etat-ecrans.test.js` (`mt-2`), `proprietes-logiques.test.js` (`ms-3`, `pe-1`) |
| Charte | `texte-mini` (0.75rem) : confié à Codex par le coordinateur (`7bfb5bbf`), en cours le 13 déc. à 18 h 28, dans ce dossier ; pas encore commité. Rien d'autre ne manque : `texte-petit`, `texte`, `titre-gestion-*`, `titre-moyen`, `interligne-texte`, `espace-0-5` à `espace-5` existent |

## 3. Table des tailles de texte (réponses du chef du 13 déc.)

| Classe | Rendu actuel (rem 14) | Après | Jeton de la charte | Interligne (question 2) |
|---|---|---|---|---|
| `text-xs` | 10,5 px | **12 px** | `texte-mini` (0.75rem) | 18 px (× 1,5, `interligne-texte`) |
| `text-sm` | 12,25 px | **14 px** | `texte-petit` (0.875rem) | 21 px (× 1,5) |
| `text-base` | 14 px | **17 px** | `texte` (1.0625rem) | 26 px (× 1,5 = 25,5, arrondi) |
| `text-lg` | 15,75 px | **18 px** | `titre-gestion-petit` (1.125rem) | 27 px (× 1,5) |
| `text-xl` | 17,5 px | **18 px** | `titre-gestion-petit` | remplacée par `text-lg` (question 3) |
| `text-2xl` | 21 px | **22 px** | `titre-gestion-moyen` (1.375rem) | 29 px (× 1,3) |
| `text-3xl` | 26,25 px | **28 px** | `titre-gestion-grand` (1.75rem) | 36 px (× 1,3) |
| `text-5xl` | 42 px | **40 px** | `titre-moyen`, sa borne haute (2.5rem) | 42 px (× 1,05, `interligne-titre`) |
| `text-[12px]` | 12 px | 12 px | → `text-xs` | 18 px |
| `text-[11px] leading-[14px]` | 11 px | 12 px | → `text-xs` | 18 px (la case du mois : vue à 360 px et à 200 %) |

`theme.fontSize` est **remplacé** (et non étendu) : `text-4xl`, `text-6xl`… n'existent plus. NativeWind ignore sans bruit une classe inconnue, d'où le test du § 5.

## 4. Table des pas (réponses du chef du 13 déc.)

Après la correction du rem, une unité de Tailwind vaut 4 px, et les pas de l'échelle tombent juste : 1 = `espace-0-5` (4 px), 2 = `espace-1` (8), 3 = `espace-1-5` (12), 4 = `espace-2` (16), 6 = `espace-3` (24), 10 = `espace-4` (40), 16 = `espace-5` (64).

| Pas | Rendu actuel (rem 14) | Après la correction du rem | Ramené à | Rendu final | Classes |
|---|---|---|---|---|---|
| 0.5 | 1,75 px | 2 px | **1** | 4 px | 46 |
| 1.5 | 5,25 px | 6 px | **1** | 4 px | 33 |
| 2.5 | 8,75 px | 10 px | **2** | 8 px | 22 |
| 3.5 | 12,25 px | 14 px | **3** | 12 px | 11 |
| 5 | 17,5 px | 20 px | **4** | 16 px | 37 |
| 8 | 28 px | 32 px | **6** | 24 px | 6 |
| 12 | 42 px | 48 px | **10** | 40 px | 0 en pas (1 en position, question 4) |
| 1, 2, 3, 4, 6, 10, 16 | ×7/8 | 4, 8, 12, 16, 24, 40, 64 px | gardés | | 835 |

Les classes couvertes : `p`, `px`, `py`, `pt`, `pb`, `ps`, `pe`, `m`, `mx`, `my`, `mt`, `mb`, `ms`, `me`, `gap`, `gap-x`, `gap-y`, `space-x`, `space-y`, négatives comprises. Permis en plus : `0` et `px` (filet de 1 px, question 4). Les pas permis sont **calculés depuis la famille `espaces`** (jetons en rem sans `clamp`, hors `largeur-*` et `hauteur-*`), pas écrits à la main.

## 5. Ce qui change

| Fichier | Créé / modifié | Rôle | Commit |
|---|---|---|---|
| `mobile/metro.config.js` | modifié | `withNativeWind(config, { input: './global.css', inlineRem: 16 })`, avec la raison en commentaire | **1** (seul) |
| `mobile/echelle.js` | créé (environ 50 lignes) | lit la charte : `TAILLES_TEXTE` (classe → px et interligne, table du § 3) et `PAS_PERMIS` (§ 4) ; une fonction `horsEchelle(texte)` qui rend les classes refusées | 2 |
| `mobile/tailwind.config.js` | modifié | `theme.fontSize` tiré de `echelle.js` | 2 |
| `mobile/__tests__/echelle.test.js` | créé | voir ci-dessous | 2 |
| écrans de `mobile/src` (environ 110 fichiers) | modifiés | `text-xl` → `text-lg` ; `text-[12px]`, `text-[11px] leading-[14px]` → `text-xs` ; les pas du § 4. Remplacement mécanique, classe par classe, puis relecture du diff | 2 |
| `centre-ecrans.test.js` | modifié | `p-5` → `p-4` | 2 |

Hors du périmètre : `mobile/src/justificatifs/**`, `shared/charte/**` (lecture seule), `docs/plan/suivi.md`, `docs/plan/decisions.md`.

**Le test** (`echelle.test.js`) :

1. `metro.config.js` passe `inlineRem: 16` ;
2. `tailwind.config.js` donne à chaque classe de taille la valeur de son jeton (`text-xs` = `texte-mini`, `text-base` = `texte`…) et n'en a pas d'autre ;
3. il parcourt `mobile/src/**/*.{js,jsx}` : aucune classe de taille hors de `xs`, `sm`, `base`, `lg`, `2xl`, `3xl`, `5xl`, aucune taille en crochets (`text-[12px]`), aucun pas hors du § 4, aucun pas en crochets (`p-[10px]`) ;
4. **morsure** : `horsEchelle` refuse `p-2.5`, `-mt-5`, `gap-x-8`, `text-xl`, `text-[11px]` et accepte `p-4`, `mt-px`, `min-h-12`, `text-base` ; puis, une fois, une classe hors échelle laissée dans un écran fait échouer le test (vu rouge, puis retiré).

## 6. Ordre et vérification

1. **Commit 1, le rem** : captures **avant** à 360, 390 et 412 px (Aujourd'hui, Planning, feuille Applications, Compte, une carte de cours), en clair ; `metro.config.js` ; relance de Metro avec `--clear` (question 1) ; mêmes captures **après**. Tests verts, puis commit.
2. **Commit 2, l'échelle** (configuration, test et écrans ensemble, question 6), après le commit du jeton `texte-mini` par le coordinateur : remplacement, relecture du diff fichier par fichier, morsure du test, captures de tous les écrans de la barre et de la feuille Applications à 360 et 412 px, clair et sombre, puis à 200 % (un seul changement de taille du texte de l'émulateur, puis retour à 100 %).

Après chaque `wm size`, recharger le paquet par le menu de développement, puis `wm size reset`. Captures dans `..\travaux-planner\captures\mob-12-avenant-5\lot12-*`.

## 7. Questions

| N° | Question | Proposition | Réponse du chef (13 déc., outil de questions) |
|---|---|---|---|
| 1 | La correction du rem change `metro.config.js` : Metro ne relit sa configuration qu'au démarrage, et NativeWind garde un cache. Metro tourne, lancé par le coordinateur, avec la consigne de ne pas le relancer. Qui le relance, et quand ? | La session le relance **une fois** (`npx expo start --clear`, port 8081), juste après les captures « avant », avec l'accord du chef ; l'émulateur et le serveur de démo ne sont pas touchés | **oui** : la session relance Metro une fois |
| 2 | Interlignes : la charte n'a que 1,5 (texte) et 1,05 (titres du site). Les titres de 22 et 28 px n'en ont pas | 1,5 jusqu'à 18 px ; **1,3** pour 22 et 28 px (29 et 36 px, proches des 28 et 31,5 px d'aujourd'hui) ; 1,05 pour 40 px | **oui** : 1,3 pour 22 et 28 px |
| 3 | `text-lg` et `text-xl` ont la même taille (18 px) | un seul nom : les 22 `text-xl` deviennent `text-lg`, et `text-xl` n'existe plus | **oui** |
| 4 | Ce qui n'est pas un pas : positions (`top-2`, `end-0.5`, `bottom-12`…, 14 classes), filet `px` (1 px), largeurs et hauteurs en unités de Tailwind (`min-h-12`, `w-10`…), qui grandissent de 14 % avec le rem | hors du test et gardés tels quels : les positions placent une pastille, les largeurs et hauteurs ne sont pas des pas, et la cible de 48 px est le but de la correction ; ce qui casse se voit aux captures et se corrige dans le commit 2 | **oui** : on les laisse grandir |
| 5 | Les 28 `fontSize` écrits en style (px, que le rem ne change pas) | hors du lot 12 : ceux de `app/absences/` reviennent au lot 10 (absences, après #488), ceux du terminal et de la barre sont calculés exprès ; listés dans la fiche de session | **oui** |
| 6 | Le test ne passe qu'une fois les écrans ramenés | configuration, test et écrans dans **un seul commit** « échelle », après le commit du rem ; la morsure est décrite dans le message | **oui** |
| 7 | Le jeton `texte-mini` n'est pas encore commité | le commit 1 (rem) part sans l'attendre ; la suite attend le commit du coordinateur | **oui** |

## 8. Écarté

- **Renommer les classes d'après les jetons** (`text-texte`, `p-espace-2`) : 1 569 classes à réécrire pour la même valeur ; les noms de Tailwind restent, leurs valeurs viennent de la charte.
- **Remplacer `theme.spacing`** par les seuls pas de l'échelle : `w-14`, `h-40`, `min-h-16` disparaîtraient avec. Le test borne les pas, pas les tailles.
- **Garder 1 rem = 14 px et corriger les valeurs une à une** : décision du 12 déc., les cibles restent à 42 px.

## 9. Ajout après le commit de l'échelle (chef, 13 déc., outil de questions)

Vus aux captures de `6e769e43`, hors des deux commits du plan :

| Constat | Décision du chef | Ce qui change |
|---|---|---|
| Barre à 320 dp, et à 360 dp avec le texte à 200 % : les cinq libellés de 12 px demandent 294 px pour 296 de place ; ils se touchent, et « Compte » est coupé à 320 dp (déjà avant le lot) | **le libellé de l'onglet actif seul** quand les cinq ne tiennent pas en entier ; les autres onglets montrent leur icône ; TalkBack lit toujours le nom complet ; au-dessus, rien ne change | `navigation/barre.js` : `TAILLE_LIBELLE` tirée de `texte-mini` (par `echelle.js`) ; `libellesEntiers()` : les cinq tiennent s'il reste au moins 4 px d'air par colonne (l'estimation des chasses est trop juste à 320 dp) ; sinon `colonnesOnglets()` ne réserve la largeur d'un libellé qu'à l'onglet actif, et 48 px aux autres. `navigation/BarreOnglets.jsx` : le libellé d'un onglet inactif n'est pas rendu dans ce cas. Les colonnes égales dès 412 dp (décision du 13 déc.) ne changent pas |
| Aujourd'hui à 320 dp et 200 % : la salle en 40 px (52 px avec l'agrandissement plafonné à 1,3) se coupe dans le mot (« Po / lyvalente ») | **réduire pour tenir**, jamais sous 28 px | `board/tailleSalle.js` (neuf) : taille voulue = `text-5xl` × agrandissement (plafonné à 1,3), réduite pour que le mot le plus long tienne dans la largeur de la carte (mesurée par `onLayout`), avec les chasses d'Inter de `barre.js` ; jamais sous 28 px. `board/Spotlight.jsx` applique cette taille et son interligne (× 1,05) |

Tests : `barre.test.js` (libellés entiers ou non à 320, 360 et 412 dp ; colonnes en mode « actif seul » ; colonnes égales gardées à 412 dp) ; `taille-salle.test.js` (40 px quand le mot tient ; réduite à 320 dp ; plancher de 28 px ; agrandissement plafonné). Vérifié sur l'émulateur à 320 et 360 dp, à 100 % et 200 %.
