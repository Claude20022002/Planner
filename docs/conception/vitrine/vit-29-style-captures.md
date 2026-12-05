# VIT-29 · Vraies captures, phrase qui se colore, deux colonnes, FAQ dépliantes — conception

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · le chantier qui le portera reste à fixer (question 8) |
| Branche | `feat/vit-29-style-captures` (à créer depuis `main` quand la fonction sera attribuée) |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 5 décembre 2026 |
| **Validé** | par Claude20022002 le 2026-12-05 (outil de questions) : réponses au § 3 bis ; questions 3, 5, 6 et 7 selon les propositions (« selon tes recommandations ») |

## 1. Objet et critère de « terminé »

Demande du chef, 5 décembre 2026, après les captures du site de nOS (P-94) : « Nous aussi on doit le faire » :
1. de **vraies captures de l'application dans un ordinateur portable**, plutôt que des illustrations dessinées ;
2. **une phrase qui se colore au fil du défilement** ;
3. des **sections en deux colonnes** (titre à gauche, contenu à droite) ;
4. des **questions fréquentes qui se déplient**.

**Terminé** quand, sur l'accueil, les pages des applications et la future rubrique « Solveur » (VIT-28) :
- chaque visuel du produit est une capture de Planner tournant sur les **données de démonstration fictives**, dans un cadre d'ordinateur dessiné par nous, en français, en anglais et en arabe ;
- l'accueil a sa phrase qui se colore, lisible en entier sans animation (`prefers-reduced-motion`, sans JavaScript) ;
- les sections de contenu sont en deux colonnes au-dessus de 900 px, en une colonne en dessous, et dans l'ordre inverse en arabe (droite à gauche) ;
- toutes les FAQ utilisent un seul composant dépliant, lisible sans JavaScript, avec son JSON-LD ;
- chaque page reste **sous 200 Ko transférés** (EP-19, vérifié en CI) ;
- aucune image, aucun texte, aucun code du site de nOS n'est repris.

## 2. Ce qui existe

- **Cadre d'ordinateur** : `vitrine/src/components/accueil/IllustrationSemaine.astro` dessine en HTML une semaine dans un cadre d'ordinateur ; `IllustrationAppel.astro` et `IllustrationQuiz.astro` font de même. Ce sont ces illustrations dessinées que la demande remplace.
- **Vraies captures** : `vitrine/public/captures/emploi-du-temps/` (guide de la page Emploi du temps, `src/pages/[lang]/applications/emploi-du-temps.astro:38`) ; boucles vidéo de VIT-25, capturées sur le frontend avec une API de démonstration fictive.
- **FAQ dépliantes** : `vitrine/src/components/fonctions/FaqRole.astro` (accordéon sans JavaScript et JSON-LD, VIT-10b) ; FAQ du catalogue (VIT-11). Il y a donc **deux** composants à réunir.
- **Illustrations validées par le chef** : les personnages modelés dans Blender (VIT-26, trois placements), les dix-sept illustrations des modules (VIT-09c), la vidéo en motion design sans captures (VIT-08). La demande ne dit pas s'ils restent : question 1.
- **Captures de référence** de nOS, hors du dépôt : `..\travaux-planner\captures\usenos-2026-12-05\`.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Les personnages Blender (VIT-26), les illustrations des modules (VIT-09c) et la vidéo en motion design (VIT-08), validés avant cette demande : on les retire ou on les garde ? | les captures **remplacent** les trois illustrations dessinées de l'accueil (`Illustration*.astro`) ; les personnages restent en accent, un au plus par page ; les illustrations des modules restent sur les tuiles du catalogue ; la vidéo VIT-08 reste | | oui |
| 2 | D'où viennent les captures ? | un script Playwright qui lance Planner sur les données de démonstration fictives, en trois langues, et refait toutes les captures à chaque version ; jamais une capture prise à la main sur une vraie école | | oui |
| 3 | Le cadre d'ordinateur ? | dessiné par nous en SVG et CSS, neutre (sans marque ni logo), aux couleurs de la charte ; pas de photo d'appareil achetée ni copiée | | non |
| 4 | Quelle phrase se colore, et où ? | une seule sur l'accueil, sous l'ouverture, écrite à partir d'un fait vérifiable de Planner (règle des textes) ; texte proposé au chef avant intégration | | oui |
| 5 | Comment la coloration est-elle faite ? | animation CSS liée au défilement, avec repli : sans prise en charge, sans JavaScript ou avec `prefers-reduced-motion`, la phrase s'affiche directement en couleur pleine ; aucun script lourd | | non |
| 6 | Les deux colonnes partout ? | sur les sections de contenu de l'accueil, des pages d'applications et de VIT-28 ; pas sur les en-têtes, le catalogue ni les formulaires | | non |
| 7 | Les captures pèsent lourd : comment rester sous 200 Ko ? | WebP à deux tailles (`srcset`), chargement différé sous la ligne de flottaison, une seule capture au-dessus de la ligne ; mesure de chaque page en CI avant et après | | non |
| 8 | Quand, et dans quel chantier ? | après les PR VIT en cours, dans le même chantier que VIT-28 ; attribuée par le coordinateur à un agent (Codex ou l'agent de Cursor) avec une fiche de mission | | oui |

## 3 bis. Réponses du chef (5 décembre 2026) et découpage

1. **Illustrations** : les captures remplacent les illustrations dessinées. Les **personnages 3D de VIT-26 sont ratés** : ils sont **archivés** (copie sur le disque externe G:, `G:\usenos\archives-planner\`) et **retirés du site** ; ils seront refaits plus tard. À leur place, **sur quelques pages seulement**, des illustrations **dessinées pour nous en SVG**, dans un style proche de celles de Microsoft Teams (aplats, formes arrondies, personnages simples), aux couleurs de la charte, **sans copier aucune image de Microsoft**. Les illustrations des modules (VIT-09c) restent sur les tuiles du catalogue ; la vidéo VIT-08 reste.
2. **Captures** : un script sur les données de démonstration fictives, en trois langues, refait à chaque version.
3. **Phrases** : selon la proposition, mais en **phrases claires et entières**, jamais des titres de deux mots. **Le supérieur d'abord** : l'accueil parle d'abord aux établissements du supérieur. Phrase de l'accueil proposée : « Planner calcule l'emploi du temps de votre établissement. Pour chaque séance qu'il ne peut pas placer, il dit pourquoi. » (texte final relu par le chef avec la PR).
4. **Qui** : la conception du site va à **Codex** et à **l'agent de Cursor** ; tout texte écrit passe par le skill **unslop** (`~/.agents/skills/unslop`), pour éviter le style générique.

**Découpage en deux lots, un propriétaire par fichier** :

| Lot | Agent | Contenu | Fichiers à lui seul |
|---|---|---|---|
| VIT-29a | Codex | étape 1 : `CadreOrdinateur`, `PhraseDefilement`, `SectionDeuxColonnes`, `Faq` (remplace `FaqRole` et la FAQ de `faq.astro`) ; étape 2 : illustrations SVG dessinées pour nous | `vitrine/src/components/socle/` (fichiers neufs), `vitrine/src/components/fonctions/FaqRole.astro`, `PageRole.astro`, `vitrine/src/pages/[lang]/faq.astro`, `vitrine/src/components/illustrations/` (neuf), leurs textes dans un JSON à part |
| VIT-29b | agent de Cursor | étape 1 : script de captures sur les données fictives ; étape 2, **après l'étape 1 de 29a** : accueil (supérieur d'abord, phrase, captures dans le cadre), retrait des personnages et des `Illustration*.astro`, placement des illustrations de 29a | `vitrine/scripts/captures/` (neuf), `vitrine/public/captures/`, `vitrine/public/personnages/`, `vitrine/src/components/accueil/`, `comparer/`, `personnages/`, `vitrine/src/pages/[lang]/applications/emploi-du-temps.astro`, les textes de l'accueil |

## 4. Solution

1. **Un composant `CadreOrdinateur.astro`** (socle) : cadre SVG et CSS, contient une image `<picture>` (WebP, deux tailles, texte de remplacement décrivant ce que l'écran montre).
2. **Un composant `PhraseDefilement.astro`** (socle) : une phrase, coloration par `animation-timeline: view()` en CSS, couleur pleine par défaut ; aucune dépendance.
3. **Un composant `SectionDeuxColonnes.astro`** (socle) : titre à gauche, contenu à droite ; grille CSS ; ordre inversé par `dir="rtl"`.
4. **Un composant `Faq.astro`** (socle) qui remplace `FaqRole.astro` et la FAQ du catalogue : `<details>` natif, JSON-LD généré depuis les mêmes textes.
5. **Un script de captures** (hors de la construction du site) : lance le frontend avec l'API de démonstration de VIT-25, ouvre chaque écran, prend la capture dans les trois langues, écrit les WebP dans `vitrine/public/captures/<écran>/`.
6. Les textes restent dans les JSON de langue ; aucun texte dans les composants.

## 5. Fichiers créés ou modifiés (prévision)

- Créés : `vitrine/src/components/socle/CadreOrdinateur.astro`, `PhraseDefilement.astro`, `SectionDeuxColonnes.astro`, `Faq.astro` ; le script de captures et ses captures WebP.
- Modifiés : `accueil/EmploiDuTemps.astro`, `Appel.astro` et les pages qui utilisent les `Illustration*.astro` ; `fonctions/FaqRole.astro` et la FAQ du catalogue (remplacés) ; les JSON de langue (phrase de l'accueil).
- Retirés si la question 1 est acceptée : `accueil/IllustrationSemaine.astro`, `IllustrationAppel.astro`, `IllustrationQuiz.astro`.

## 6. Données et migration

Aucune donnée, aucune migration. Les captures ne montrent que les données de démonstration fictives (dépôt public).

## 7. Sécurité et exigences produit

- Rien de réel à l'écran : ni nom d'école, ni personne, ni adresse IP ; relecture de chaque capture avant commit.
- EP-19 : 200 Ko par page au plus, mesuré en CI.
- Accessibilité : texte de remplacement pour chaque capture, phrase lisible sans animation, FAQ au clavier.
- Arabe : captures en arabe, mise en page de droite à gauche.

## 8. Tests

- Construction du site et contrôle EP-19 sur chaque page modifiée.
- Parcours : la FAQ s'ouvre au clavier ; la phrase est entièrement lisible avec `prefers-reduced-motion` ; les deux colonnes passent en une sous 900 px ; ordre inversé en arabe.
- Le script de captures échoue s'il ne trouve pas un écran attendu (pas de capture vide publiée).
