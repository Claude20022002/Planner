# Session du 2026-12-06 · VIT-30 · `feat/vit-30-page-planification`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5) |
| Chantier | VIT (ouvert le 5 déc.) |
| Dossier de travail | `..\travaux-planner\vit-30-page-planification`, branche partie de `origin/feat/vit-29c-captures-pages` (`c9706ac0`) |
| Dernier commit | `6051cc90` (étape 4b), puis cette fiche |

## Objectif de la session

Commencer VIT-30 (issue #396) : la page du module Planification, sur l'ordre du modèle choisi par le chef (le problème, la démonstration, les preuves). Avant tout code, écrire le plan court et poser les questions dans l'issue.

Juste avant, dans la même session : les deux finitions demandées par #396.
- #389 : étude renumérotée 19, chemin du poste retiré, réponses au § 7, prototype versé.
- #393 : réponse redirigée vers une autre origine refusée, avec un test.

Elles ont leurs propres fiches, sur leurs branches.

**Reprise du même jour, après COU-05 N3 mobile (#397)** : les étapes 2 à 4 du § 9 du plan. L'étape 5 (livraison) attend la réponse du coordinateur sur « Report » (voir Questions).

## Plan

[docs/conception/vitrine/vit-30-page-planification.md](../conception/vitrine/vit-30-page-planification.md), validé par le coordinateur le 6 déc. (#396).

## Fait

- Lu : la fiche de mission `docs/plan/missions/vit-30.md` et la comparaison `comparaison-vitrine-planification.md` (branche `doc/etude-planificateurs`), la page, le gabarit `PageModule`, les textes FR, le calcul du poids EP-19, le script de captures de VIT-29b, `mesures.md` et le code qui prouve les phrases de P4.
- `ee6b4cda` : le plan court. Il fixe l'ordre de la page, le nouveau nom et les renvois, les preuves de P4, des onglets P6 qui tiennent le seuil, le poids prévu et 12 questions.
- Branche poussée. Les questions sont posées dans #396 ([commentaire](https://github.com/Claude20022002/Planner/issues/396#issuecomment-7457854823)).

### Reprise : étapes 2 à 4

- `fa538463`, **étape 2 : nom et adresse.**
  - Le segment devient `planification` (`modules.js`). La clé `emploiDuTemps` reste, parce que les dossiers des vidéos et les textes la lisent.
  - Les deux anciennes adresses renvoient, sans script, vers `/<langue>/applications/planification/` (`astro.config.mjs`).
  - Le nom est « Planification » / « Scheduling » dans les textes du nom (§ 5).
  - Les tests sont mis à jour pour la nouvelle adresse.
  - Nouveau `tests/planification.rendu.cjs`, avec le test des liens internes de tout le site (`href`, `src`, `srcset`, `data-src`, `data-srcset`, `data-fichier`, `poster`).
- `42864e2c`, **étape 3 : l'ordre de la page.**
  - `PageModule` : la promesse devient le `h1`, avec le nom en surtitre. La `faq` passe avant les blocs communs, et l'emplacement `guide` n'existe plus.
  - P1 : trois cartes sans chiffre, chacune avec son ancre (`calcul`, `actions-emploi`, `refus`).
  - P2 : les six étapes visées du guide sont sous leurs boucles (`SectionActions`, champ `etapes`), et le bouton « Voir le guide » mène à `#actions-emploi`. Les images `guide-grille` et `guide-mois` sont supprimées (question 9 ; le test des liens le confirme).
  - P4 : quatre cartes « Comment le calcul fonctionne », sans chiffre.
  - P8 : quatre questions. La quatrième mène à la page Sécurité, grâce au champ `lien` facultatif de `Faq.astro` (choix de Whissy, hors du § 5, signalé dans #396).
- `ea73353e`, **étape 4a : deux captures** (question 7, périmètre `vitrine/scripts/captures/`).
  - Deux écrans de plus : `campus-trajets` (trois campus fictifs, trois trajets) et `disponibilites-vacataire` (Camille Arden, vacataire fictive).
  - Chacun en FR et en EN, à 1 440 et à 720 px.
  - Les sept captures déjà publiées sont restées identiques : le script les réencodait, et elles ont été remises par `git checkout`.
- `6051cc90`, **étape 4b : les onglets P6** (`OngletsCas.astro`, 131 lignes), placés juste après la démonstration.
  - Le modèle est `ComparatifInteractif` : flèches, Début et Fin ; onglets de 44 px soulignés ; fondu de Motion coupé si le mouvement réduit est demandé ; le script est un fichier servi par le site.
  - Les captures 2 et 3 ne sont pas dans le HTML. Leurs adresses sont dans `data-src` et `data-srcset` du panneau. Le script les insère à la première ouverture, dans une copie du cadre de la première capture (rien en `data:`).
  - Sans JavaScript et à l'impression, les trois cas se suivent.
  - Deux phrases par onglet, avec leurs preuves :
    - `Lecon.java`, lignes 20 à 23 et 115 à 120 ;
    - `trajetEntreCampus` (règle stricte) ;
    - `UN_SEUL_CAMPUS` (préférence) ;
    - `enseignantIndisponible` (règle stricte) ;
    - `VOEU_PREFERE` et `VOEU_EVITER` (préférences).

Écarts au plan, à redire dans la PR :
- le test s'appelle `planification.rendu.cjs` et non `planification.test.js`, parce que la CI lance les tests unitaires avant le build ;
- P1 et P4 reprennent `GrilleCartes` ;
- les six cartes « Après le calcul » restent telles quelles (déjà courtes) ;
- les scripts qui ont produit les images du guide (`prendre.mjs`, `rendre-guide.py`) ne sont pas modifiés, parce que l'empreinte des boucles les lit ;
- `Faq.astro` reçoit le champ `lien` facultatif.

## Vérifié

- `astro build` sur `c9706ac0` : 43 pages construites. `node scripts/verifier-poids-ep19.mjs` : la page la plus lourde est `fr/applications/emploi-du-temps/` avec **201 210 octets** (sous le seuil de 204 800). Le détail par ressource est au § 2 du plan.
- Le calcul du poids compte toute image du HTML, même cachée, mais pas une image insérée par un script. Cela fonde la question 6.
- Les preuves de P4 sont lues dans le code :
  - `generation.js`, lignes 40 à 43 ;
  - `validation.js` ;
  - `ContraintesEmploiDuTemps.java` (`ONE_HARD`, ligne 201 `trajetEntreCampus`) ;
  - `PreferencesEmploiDuTemps.java` (`ofSoft`, `UN_SEUL_CAMPUS`) ;
  - `Lecon.java`, lignes 20 à 23 et 115 à 120 ;
  - `rapport.js`, lignes 20 à 27 et 96 à 100.
- Aucun test lancé : seuls le plan et cette fiche sont commités.

### Reprise, après `6051cc90`

- `npm run build` : 43 pages construites.
- `npm run test:unit` : 179 tests, 178 verts et 1 ignoré (StudyLib, clone externe facultatif).
- `node --test tests/*.rendu.cjs` : **124 tests verts**, dont le test des liens de tout le site.
- `npm run test:poids` : la page la plus lourde est `fr/index.html`, avec 194 622 octets (sous le seuil).
- **Page Planification au premier chargement** (`mesurerPage`), « Report » encore présent :
  - FR : **189 955 octets** ;
  - EN : **186 501 octets**.
- **Les deux captures chargées à l'ouverture**, selon la largeur :
  - FR : 13 848 + 10 636 octets à 720 px, 32 798 + 26 618 à 1 440 px ;
  - EN : 12 942 + 10 106 à 720 px, 30 522 + 24 956 à 1 440 px.
- `node scripts/verifier-neutre.mjs` (racine) : aucun nom d'école écrit en dur.
- **`tests/axe.parcours.cjs`** : 77 tests verts, aucune violation, à 390 et 1 440 px, avec l'onglet « Plusieurs campus » ouvert sur la page Planification.
  - Sur ce poste, le navigateur de Playwright manque : le parcours est lancé avec Chrome par un préchargement local, `node -r chrome.cjs --test …`, qui n'est pas dans le dépôt.
- **Essai dans Chrome, sous la CSP construite** (`nginx/generer-csp.py dist`, en-tête servi avec chaque page), en FR et en EN :
  - avant l'ouverture, aucune demande des captures 2 et 3 ; à l'ouverture, une seule demande (`-720.webp` à 1 440 px de large, l'image fait 640 px) ;
  - aucune erreur dans la console ;
  - flèche droite, Fin, Début et flèche gauche déplacent le focus et l'onglet choisi ;
  - onglets de 44,5 px de haut ; opacité revenue à 1 après le fondu ;
  - sans JavaScript, à 390 px : la liste d'onglets est cachée, les trois panneaux se suivent, seul le premier a son image, et aucune capture différée n'est demandée.
- **Contre-épreuves :**
  - les trois captures rendues dans le HTML : le test des onglets tombe (« campus-trajets : pas de srcset »), en FR et en EN ;
  - le test des liens a été éprouvé à l'étape 2.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 12 | Les douze questions du § 3 du plan. Les plus importantes : le nom anglais (« Scheduling »), le chiffre de P1 (aucun), les captures des onglets chargées à l'ouverture (EP-19), les deux captures nouvelles hors du périmètre (`vitrine/scripts/captures/`) | coordinateur, 6 déc. (#396) : selon les propositions, sauf la 5 (aucun chiffre, nulle part) ; la 6 demande le poids des deux captures et le contrôle de la CSP ; la 7 étend le périmètre à `vitrine/scripts/captures/` pour les deux écrans ; la 9 supprime les images du guide | réglées |
| 13 | « Report » : la réponse 8 la retire de la page en la disant « sur l'accueil », mais elle n'est plus sur l'accueil. Proposition : la retirer quand même, puis supprimer `Report.astro`, `accueil.json` · `report` et la capture `report-valide` s'ils ne servent plus | posée dans #396 ([commentaire](https://github.com/Claude20022002/Planner/issues/396#issuecomment-7458433233)) | **en attente** : « Report » reste sur la page |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-30 → en cours, étapes 2 à 4 faites (`fa538463` à `6051cc90`) ; étape 5 (livraison) en attente de la réponse sur « Report » (#396).
- La branche dépend de #368, #370 et #374 (VIT-29), pas encore fusionnées. Elle passera sur `main` après la fusion de #374.
- `vitrine/dist/` a été construit en local pour la mesure. Il n'est pas versionné.
- Outils du poste, hors du dépôt :
  - la jonction `frontend\node_modules` mène à `C:\Users\Z_THINKBOOK\planner\frontend\node_modules` (mêmes `package-lock`), pour Playwright et axe-core. Elle est ignorée par git. La retirer à la fin de l'étape 5 : `cmd /c rmdir "frontend\node_modules"` ;
  - Pillow 13 est installé pour l'utilisateur (encodeur WebP du script de captures) ;
  - lancer le script de captures avec `NO_COLOR=1 FORCE_COLOR=0`, sinon il attend Vite sans fin.

## Reste à faire, dans l'ordre

1. Faits : le plan validé, puis les étapes 2, 3, 4a et 4b.
2. **Lire la réponse du coordinateur sur « Report » dans #396**, et l'appliquer.
   - Si elle est retirée : enlever `<Report>` de `planification.astro`, puis supprimer `Report.astro`, `accueil.json` · `report` (fr, en, ar) et `public/captures/report-valide/` s'ils ne servent plus. Retirer `'report'` de `ORDRE` (`tests/planification.rendu.cjs`). Le test des liens le vérifie.
   - Si elle reste : rien à changer.
3. Étape 5, la livraison :
   - reconstruire, puis lancer `npm run test:unit`, `node --test tests/*.rendu.cjs`, `npm run test:poids`, `node scripts/verifier-neutre.mjs` (racine) et `tests/axe.parcours.cjs` ;
   - mesurer de nouveau le poids de la page au premier chargement ;
   - prendre les captures de la page entière à 1 440 et à 390 px ;
   - écrire la ligne VIT-30 dans `docs/plan/modules/VIT-site-vitrine.md` ;
   - mettre à jour cette fiche, pousser, puis ouvrir la PR vers `feat/vit-29c-captures-pages` (#374 encore ouverte) ou vers `main` si #374 est fusionnée ;
   - la PR donne les poids (premier chargement, et les deux captures chargées à l'ouverture), les captures, les chiffres des tests, le contrôle de la CSP, l'écart `Faq.astro` et l'état de « Report ».
4. Retirer la jonction `frontend\node_modules`.

## Commandes

Whissy pousse ses propres branches. Pour les étapes 2 à 4 et cette fiche :

```powershell
git -C "..\travaux-planner\vit-30-page-planification" push origin feat/vit-30-page-planification
```

La PR s'ouvre à l'étape 5, vers `feat/vit-29c-captures-pages` tant que #374 n'est pas fusionnée, puis vers `main`.

## Prompt de reprise

```text
Tu reprends VIT-30 (page du module Planification) du chantier VIT, sur la branche
feat/vit-30-page-planification, dans le dossier ..\travaux-planner\vit-30-page-planification.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la fiche de mission docs/plan/missions/vit-30.md (branche doc/etude-planificateurs),
la conception docs/conception/vitrine/vit-30-page-planification.md
et cette fiche (docs/sessions/2026-12-06-feat-vit-30-page-planification.md).
Fait : plan validé le 6 déc. (#396) ; étapes 2 (nom et adresse), 3 (ordre, P1, P2, P4, P8),
4a (deux captures) et 4b (onglets P6), commits fa538463 à 6051cc90 ; mesures et essais dans la fiche.
Reste : appliquer la réponse du coordinateur sur « Report » (#396, question 13 de la fiche),
puis l'étape 5 du § 9 (tests, poids, captures de la page entière, ligne VIT-30 du module,
fiche, push, PR vers feat/vit-29c-captures-pages ou main), puis retirer la jonction frontend\node_modules.
Questions en attente : « Report » (#396).
Règles : suivre le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md et decisions.md non modifiés ;
Whissy pousse ses propres branches, jamais main.
```
