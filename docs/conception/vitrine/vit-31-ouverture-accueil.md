# VIT-31 · La première section de l'accueil — conception

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · chantier rouvert par le chef le 8 déc. 2026, pour cette seule fonction |
| Branche | `feat/vit-31-ouverture-accueil`, depuis `origin/main` (`df0c69d9`) |
| Rédigé par | agent de Cursor, le 2026-12-08 |
| **Validé** | coordinateur, 8 déc. 2026 ; phrases du § 4.2 au chef ; phrases du § 4.2 validées par le chef le 8 déc. |

Plan court. Aucun code avant la ligne « Validé ». Taille S : une section, un prop, pas de migration, pas de sécurité.

## 1. Objet et critère de « terminé »

La première section de l'accueil (`Ouverture.astro`) se lit dans cet ordre, en français et en anglais : titre court (trois lignes au plus à 1 440 px), une seule phrase, deux boutons, grande capture de Planner sur l'école fictive. La ligne « Vous êtes » est dans la section suivante, avec les mêmes liens. On reprend la clarté et l'ordre demandés par le chef le 8 déc. Les textes, la capture et la mise en page sont ceux de Planner et de la charte.

Terminé quand :

1. cet ordre se lit sur `/fr/` et `/en/` ;
2. le garde des superlatifs (`vitrine/tests/contenu.test.js`) passe ;
3. `npm run test:poids` et `node scripts/verifier-neutre.mjs` passent, et l'accueil reste ≤ 204 800 octets ;
4. `node --test tests/axe.parcours.cjs` ne relève aucune violation à 390 et 1 440 px ;
5. les deux captures de la page entière (1 440 px et 390 px) sont jointes au rapport.

## 2. Ce qui existe

| Élément | Où | Ce qu'on en fait |
|---|---|---|
| Ouverture | `Ouverture.astro` | Logo animé, surtitre « Planner », titre long, accroche en deux phrases, bouton plein vers le contact, bouton contour « Voir les applications » (`#applications`), ligne des rôles, capture `semaine-groupe` à côté du texte dès 960 px (`tailles` 26 rem), `chargement="eager"` |
| Mise en page commune | `OuverturePage.astro` | Texte et visuel côte à côte dès 60 rem ; le visuel est borné à 26 rem. `EnTetePage.astro` et `EnTeteModule.astro` s'en servent. Leur rendu reste celui d'aujourd'hui |
| Cadre | `CadreOrdinateur.astro`, appelé par `CaptureEcran.astro` | Deux WebP, 1 440 et 720. EP-19 compte le plus lourd du `srcset`. Le cadre est le nôtre |
| Capture | `vitrine/public/captures/semaine-groupe/{fr,en}-1440.webp` et `-720.webp` | Déjà le candidat compté sur l'accueil. On la réaffiche en grand, on n'en ajoute pas une autre |
| Vidéo | `Video.astro`, `id="presentation"` | Motion design sans capture d'écran (VIT-08). Elle reste dans le fil de la page |
| Boucles | `emploi-du-temps.astro` + `DemonstrationModule` | La page du module montre déjà le produit en mouvement. Sur cette base le segment est `emploi-du-temps` (`modules.js`). La clé `emploiDuTemps` est celle que VIT-30 garde quand l'adresse deviendra `/applications/planification/` |
| Langues | `LANGUES_PUBLIEES = ['fr', 'en']` | L'arabe est construit, non publié. Pas de phrase arabe. Une clé nouvelle existe en `ar/` avec une chaîne vide : `traductions.test.js` exige la même forme |
| Poids | mission du 8 déc. | Accueil à 194 626 octets le 7 déc. Seuil 204 800. Marge d'environ 10 Ko, à remesurer à l'étape 2 |
| Chiffre | `docs/conception/moteur-planification/mesures.md` | Trois passages après #182, 480 étudiants et 84 séances, sur un poste : 99,5 s, 86,3 s, 87,3 s. VIT-30 a déjà refusé de publier cette série : elle ne dit pas ce que verrait un établissement |

Le test `accueil.test.js` fige l'ordre Ouverture, Applications, Vidéo, … Il sera mis à jour quand la ligne des rôles aura sa section.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Phrases, au chef | Celles du § 4.2 | au chef : on code avec le § 4.2, phrases provisoires | oui |
| 2 | Second lien | La page du module (`pageModule('emploiDuTemps')`), pas `#presentation` : les boucles montrent Planner ; la vidéo d'accueil est un film sans écran du produit. Le helper suit le segment, donc l'adresse de VIT-30 le jour où elle est sur `main` | oui, 8 déc. | oui, avec le plan |
| 3 | Chiffre de transition | Aucun. La seule durée publiée est la série du § 2, déjà écartée par VIT-30. Aucun autre chiffre mesuré n'est une phrase publique | oui, aucun chiffre, 8 déc. | oui, avec le plan |
| 4 | Logo à l'horloge dans cette section | Il quitte la section. L'en-tête le garde. Le surtitre « Planner » reste | oui, 8 déc. | non |
| 5 | Où va la ligne des rôles | Section neuve `Roles.astro`, juste après l'ouverture, avant la grille des modules. « Pour qui » des pages de module liste des types d'établissement, pas ces quatre rôles | oui, 8 déc. | non |

## 4. Solution

### 4.1 Ordre

Le modèle, décrit en mots : un titre en trois lignes courtes, une phrase qui dit ce que fait le produit et pour qui, deux appels (un bouton plein, un lien avec flèche), une grande capture, puis une transition. Aucune taille, couleur ni animation du modèle n'est reprise.

Planner y met :

1. surtitre « Planner », titre court, une phrase (D4 dans cette phrase) ;
2. « Demander une démonstration » (bouton plein, `cheminContact`, libellé déjà dans `commun.json`) ;
3. « Voir la démonstration » (`BoutonPrincipal` variante `lien`, chevron déjà là, qui se retourne en `rtl`) vers la page du module ;
4. la capture `semaine-groupe`, dans le cadre d'ordinateur, sous le texte, largeur `min(100 %, 56 rem)` ;
5. la ligne des rôles dans la section d'après. Pas de ligne chiffrée.

```mermaid
flowchart TD
  ouverture["Ouverture empilée"] --> titre["Surtitre, titre, une phrase"]
  titre --> boutons["Demander une démonstration, Voir la démonstration"]
  boutons --> capture["Capture semaine-groupe, cadre, eager"]
  capture --> roles["Section Rôles : quatre liens inchangés"]
  roles --> suite["Applications, puis la vidéo, inchangées"]
```

### 4.2 Phrases proposées

Le passage en relief est un morceau exact du titre. À 4,5 rem dans la colonne de 44 rem, chaque titre tient en deux lignes. Le plafond à 4,5 rem est celui que `OuverturePage` utilise déjà à côté d'un visuel : à 6 rem, le même titre passerait quatre lignes.

| | Français | Anglais |
|---|---|---|
| Surtitre | Planner | Planner |
| Titre | L'emploi du temps, selon vos règles. | The timetable, from your rules. |
| Relief | selon vos règles | from your rules |
| Phrase | Pour le supérieur et la formation professionnelle, Planner place les cours, les TD et les TP selon les règles de l'établissement ; le collège et le lycée arrivent bientôt. | For higher education and vocational training, Planner places lectures, tutorials and labs according to the school's rules; lower and upper secondary schools are coming soon. |
| Second bouton | Voir la démonstration | See the demonstration |
| Alt de la capture | La semaine d'un groupe montre un cours, un TD et un TP. | The week of a group shows a lecture, a tutorial and a lab. |

L'alt est celui d'aujourd'hui : la capture ne change pas. Les libellés des rôles ne changent pas. Aucun de ces textes ne contient un superlatif du garde (`le seul`, `le meilleur`, `the only`, `the best`, et les formes voisines).

### 4.3 Mise en page, sans changer les autres pages

`OuverturePage` gagne un prop booléen `empilee`, faux par défaut. `EnTetePage` et `EnTeteModule` ne le passent pas : côte à côte dès 60 rem, visuel à 26 rem, `Apparition` inchangée.

Quand `empilee` est vrai, ce que l'accueil passe :

- une colonne, texte centré puis visuel, à toutes les largeurs ;
- le titre plafonné à 4,5 rem ; l'accroche reste dans sa colonne (`Accroche`, 38 rem) ;
- le visuel va jusqu'au cadre (56 rem), `sizes="(min-width: 56rem) 56rem, 92vw"` ;
- pas d'`Apparition` sur ce premier écran. L'animation commune dure 0,9 s (`animations.js`), au-delà des durées de la charte (200 ms, 320 ms au plus). La laisser masquerait la capture qui doit être là tout de suite. On ne change pas `animations.js` : les autres pages gardent leur apparition. Les boutons gardent `var(--duree)` et `var(--courbe)`. `base.css` annule déjà transitions et animations sous `prefers-reduced-motion`.

Le cadre reste. C'est le nôtre (`CadreOrdinateur`), aux jetons de la charte. Il dit que l'image est l'écran du produit.

`fetchpriority` n'est pas sur `CadreOrdinateur`, hors périmètre. `loading="eager"` est déjà là. L'étape 2 ne touche pas ce composant.

### 4.4 Poids

La grande capture est le fichier déjà compté. L'agrandir à l'écran n'ajoute pas d'octet. On n'ajoute pas de second `srcset`. Le CSS déplacé de la ligne des rôles et le prop tiennent dans la marge d'environ 10 Ko. L'étape 2 remplace ce raisonnement par le chiffre de `npm run test:poids`. Si l'accueil dépasse 204 800 octets, on s'arrête : pas de capture plus lourde, pas de seconde image.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/vitrine/vit-31-ouverture-accueil.md` | créé | ce plan | — |
| `vitrine/src/components/accueil/Ouverture.astro` | modifié | ordre, prop `empilee`, second lien, plus de ligne de rôles ni de logo | < 80 lignes |
| `vitrine/src/components/accueil/Roles.astro` | créé | la ligne des rôles, liens inchangés | < 50 lignes |
| `vitrine/src/components/socle/OuverturePage.astro` | modifié | prop `empilee`, défaut = rendu actuel | < 120 lignes |
| `vitrine/src/pages/[lang]/index.astro` | modifié | `Roles` entre `Ouverture` et `Applications` | < 40 lignes |
| `vitrine/src/i18n/{fr,en,ar}/accueil.json` | modifié | titre, relief, phrase, alt | — |
| `vitrine/src/i18n/{fr,en,ar}/commun.json` | modifié | `navigation.voirLaDemonstration` ; arabe : chaîne vide | — |
| `vitrine/tests/accueil.test.js` | modifié | ordre des sections, avec `Roles` | — |
| `docs/plan/modules/VIT-site-vitrine.md` | modifié | ligne VIT-31 | — |
| `docs/sessions/2026-12-08-feat-vit-31-ouverture-accueil.md` | créé | fiche | — |

Hors de cette liste : `docs/plan/suivi.md`, `docs/plan/decisions.md`, `animations.js`, `CadreOrdinateur.astro`, `vitrine/scripts/captures/`, `vitrine/public/captures/`.

## 6. Données et migration

Aucune table. Aucune migration. Le site est statique.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation. Aucun compte, aucun envoi. EP-13 : rien ne part vers un tiers. EP-16 : un JSON par langue, clés alignées, arabe vide. EP-19 : § 4.4. Pas de téléchargement, donc pas de poids affiché ni de reprise (N3).

## 7 bis. Ce que disent les études

Public d'abord : l'enseignement supérieur et la formation professionnelle (étape 3, D4). La phrase le dit, et dit que le collège et le lycée arrivent ensuite. Aucun pays, aucune devise, aucun fuseau.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| C2 | [expertise du site](../../etude-marche/12-expertise-site-vitrine.md), § C2 | appliquée | Le titre dit la promesse. La phrase dit pour qui. Les quatre liens restent sur la page ; le chef les place plus bas (8 déc.) |
| D4 | même étude, décision du 21 nov. | appliquée | Une seule phrase, supérieur et formation d'abord, collège et lycée ensuite |
| C3 | même étude | appliquée | La capture réelle de la semaine fictive devient le visuel principal |
| M12, N1 | [registre](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | Même fichier déjà compté ; seuil 204 800 |
| M15, N4 | même registre ; VIT-18b | appliquée | Phrases passées au garde des superlatifs avant d'être proposées |
| M18 | même registre | appliquée | La phrase nomme cours, TD et TP du supérieur |
| § 4 du skill `audit-vitrine` | branche `chore/skills-conception-mobile` | appliquée | Seul chiffre publiable : une durée de `mesures.md`. On n'en publie pas, § 3 question 3 |

## 7 ter. EP-18 : tous les contextes

Page publique, lue par un adulte de l'établissement. Elle ne sert pas un élève et ne reçoit aucune saisie.

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Sans objet : la section ne s'adresse pas à un élève et ne lui demande rien | relecture du composant |
| **B. Connexion lente ou coupée** | La page se lit sans réseau une fois reçue. Rien n'est écrit. Le poids est celui d'EP-19, image WebP déjà là, `eager` | `npm run test:poids` |
| **C. Ordinateur et projecteur, ou salle sans écran** | Sans objet pour cette page : elle ne se projette pas en classe et ne s'imprime pas comme support de séance | relecture |

## 8. Tests

À l'étape 2, dans `vitrine/` :

1. `npm run test:unit` — `accueil.test.js` attend `Roles` entre `Ouverture` et `Applications` ; `Ouverture` garde `semaine-groupe` et `chargement="eager"` ; `contenu.test.js` et `traductions.test.js` passent sur les phrases et la clé arabe vide.
2. Un test de régression lit `OuverturePage.astro` : sans le prop, la classe `empilee` n'est pas posée.
3. `npm run build` puis `npm run test:poids`. Le rapport écrit l'accueil en octets, sous 204 800.
4. `node scripts/verifier-neutre.mjs`.
5. `node --test tests/axe.parcours.cjs` (Playwright et axe-core viennent de `frontend/`, comme aujourd'hui), à 390 et 1 440 px.
6. Deux captures de la page entière, 1 440 px et 390 px, jointes au rapport. La grille du § 9 de `docs/plan/regles-interface.md` va dans la PR, pas dans ce plan.

## 9. Étapes de livraison

1. Ce plan, commité seul. Arrêt. Le coordinateur valide. Il porte les phrases au chef.
2. Après le « validé » : le code du § 5, les tests du § 8, les deux captures, la fiche de session mise à jour. `suivi.md` reste au coordinateur.

## 10. Risques et retour arrière

- Le titre dépasse trois lignes à 1 440 px : on le raccourcit, on ne monte pas le corps au-delà de 4,5 rem.
- L'accueil dépasse 204 800 octets : on retire du CSS, on ne change pas de capture.
- Une page de module change d'aspect : le prop a été passé par erreur. Le test du § 8.2 le voit. Retirer le prop rend le fichier d'avant.
- VIT-30 n'est pas sur cette base (`df0c69d9`). Le lien passe par `pageModule('emploiDuTemps')`, qui mène aujourd'hui à `/applications/emploi-du-temps/`, là où sont les boucles.

Retour arrière : revenir sur le commit de code. Le plan peut rester.

## 11. Hors périmètre

Les autres pages qui utilisent `OuverturePage`. La vidéo, la grille des modules, le renommage Planification (VIT-30). Une capture nouvelle, le script de captures. L'arabe publié. Un chiffre. Un prix (VEN-02). `robots.txt`, `llms.txt`, témoins, mesure d'audience (mise en ligne, VIT-06). Le logo de l'en-tête.
