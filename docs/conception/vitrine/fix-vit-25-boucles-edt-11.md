# Correctif · VIT-25 : les boucles Emploi du temps suivent l'attente d'EDT-11 — plan court

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · correctif de [VIT-25](vit-25-videos-site.md), suite de [EDT-11](../emploi-du-temps/edt-11-attente-generation.md) |
| Branche | `fix/vit-25-boucles-edt-11`, depuis `origin/main` (`660bb6a5`) |
| Dossier | `..\travaux-planner\vit-25-boucles-edt-11`, avec ses propres `node_modules` (`frontend/`, `vitrine/`, `docs/presentation/video/`) : **aucune jonction** |
| Rédigé par | session Claude de Cursor (Opus 5.5), à la demande du coordinateur de Cursor, le 24 décembre 2026 |
| Taille | S, sans migration, sans enjeu de sécurité |
| **Validé** | coordinateur de Cursor, 24 déc. 2026, 19 h 18 (plan `09d8e537`, les quatre propositions retenues) |

## 1. Objet et critère de « terminé »

Le test `vitrine/tests/presentation-emploi.test.js`, « les médias Emploi du temps tiennent les poids du lot et suivent les sources », échoue sur main : l'empreinte calculée vaut `754cddf2…` et celle de `empreinte.json` vaut `db62d92f…`. Le workflow de la vitrine ne tourne que si `vitrine/**` change : main ne l'a jamais vu, et la PR #667 (alertes Dependabot) le révèle.

À la fin :

- les captures de la démonstration montrent l'écran d'attente d'EDT-11, en français et en anglais ;
- les quatre boucles, leurs images d'attente et les images du guide sont refaites à partir de ces captures ;
- `empreinte.json` est réécrit par son script, **après** ces rendus ;
- `npm run test:unit` de la vitrine passe, sans échec, sur ce poste et dans la CI ;
- la CI de #667 repasse au vert une fois ce correctif fusionné dans main.

## 2. Ce qui existe

- **Cause** (vérifiée par le coordinateur de Cursor sur `origin/main`) : `vitrine/scripts/empreinte-boucles-emploi.mjs` hache les captures, cinq sources de scripts et six clés de `frontend/src/i18n/fr.js` et `en.js`, dont `gen`. EDT-11 (#636, `2d45007d`) a sorti `gen.stop`, `gen.done` et `gen.wait` vers `attenteGeneration.*.js` et en a réécrit les textes. Si l'on remet `fr.js` et `en.js` d'avant #636, on retrouve exactement `db62d92f`.
- **Ce que la boucle montre** : la scène `calcul` finit sur `calcul-attente.png`, prise par `vitrine/scripts/captures/prendre.mjs` (l. 91) sur `page.getByRole('progressbar')`. Cet écran est celui qu'EDT-11 a refait : étapes, meilleure solution, durées, bouton « Arrêter et garder cette solution ». La capture est donc périmée. Réécrire seulement `empreinte.json` la cacherait.
- **Ce qui gêne** : la session fictive « en cours » de `vitrine/scripts/captures/donnees-emploi-du-temps.mjs` (l. 33) vaut `{ status: 'running', progress: 42, config: { moteur: 'timefold', etape: 'calcul' } }`, sans `config.suivi`. Or `frontend/src/components/generation/attente.js` (l. 29-47) ne calcule l'avancée de l'étape « calcul » et la meilleure solution qu'à partir de `config.suivi` (`secondes`, `duree_max_s`, `placees`, `a_placer`). Sans lui, `avanceeEtape` rend `null` : `EtapesGeneration.jsx` n'affiche plus de `LinearProgress` (l. 64), et `prendre.mjs` attendrait une barre qui n'existe plus. La zone n'afficherait pas non plus la meilleure solution.
- **Le précédent** : `417ed255` (VIT-25, 7 déc., après EDT-04) a fait la même reprise : 32 captures, quatre boucles et leurs images d'attente, quatre images du guide, puis l'empreinte. Les MP4 de la fiche de séance n'avaient pas changé.

## 3. Questions

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Quelles valeurs fictives pour `config.suivi` de la session « en cours » ? | `secondes: 50`, `duree_max_s: 200` (barre à 25 %), `placees: 38`, `a_placer: 52` (« 38 séances placées sur 52 »). `createdAt` de cette session reculé de 50 s par rapport à `dateReference`, pour que « Lancée il y a 50 s » soit cohérent avec l'horloge figée de la capture. Valeurs vraisemblables pour une filière fictive, sans lien avec une école réelle | **Oui**, coordinateur de Cursor, 24 déc. | oui |
| 2 | L'empreinte doit-elle aussi lire `frontend/src/i18n/attenteGeneration.fr.js` et `.en.js` ? | **Oui** : deux lignes de plus dans `sources` de `empreinte-boucles-emploi.mjs`. Sinon, le prochain changement des textes de l'attente ne serait pas vu, et la capture redeviendrait périmée sans alerte. Reste vrai que le rouge n'apparaît que sur une PR qui touche `vitrine/**` : élargir le filtre `paths` de `vitrine.yml` n'est pas dans ce plan (voir § 9) | **Oui**, coordinateur de Cursor, 24 déc. | oui |
| 3 | Refaire toutes les captures, ou seulement celles de la scène `calcul` ? | **Toutes** (32, fr et en), comme `417ed255` : l'empreinte les hache toutes, et le frontend a pu bouger ailleurs depuis le 7 déc. Puis les quatre boucles, leurs images d'attente et les quatre images du guide. Ne garder un fichier refait que s'il diffère à l'œil ou si la scène `calcul` l'exige, pour un diff lisible | **Oui**, coordinateur de Cursor, 24 déc. : ne garder que les fichiers qui diffèrent à l’œil ou que la scène `calcul` exige | non |
| 4 | Faut-il que le chef revoie la nouvelle boucle `calcul` ? | Les textes visés de E-A1 ne changent pas (« laisser visible l'écran d'attente »), mais l'image, si. Proposition : le coordinateur relit les captures `calcul-attente` fr et en et les deux boucles `calcul`. Le chef les voit avant la fusion, sans nouveau visa de texte | **Oui**, coordinateur de Cursor, 24 déc. : il relit les deux captures et les deux boucles `calcul` ; le chef les voit avant la fusion | non |

## 4. Solution

1. **Données fictives** : `donnees-emploi-du-temps.mjs`, ajouter `suivi` à la session `enCours`, avec les valeurs de la question 1.
2. **Empreinte** : si la question 2 dit oui, ajouter les deux fichiers `attenteGeneration` à `sources`.
3. **Captures** : `npm ci` puis `npm run build` dans `frontend/` ; `node vitrine/scripts/captures/prendre.mjs frontend/dist docs/presentation/video/public/captures-site/emploi-du-temps`. Playwright attend le **verrou de tests** (`travaux-planner\verrou-tests.txt`), que tient ADM-01d. Si la cible `progressbar` ne convient plus (plusieurs barres, ou une barre qui ne tient pas dans le cadre), la cible devient la zone d'attente, sans autre changement de `prendre.mjs`.
4. **Rendu** : `npm ci` dans `docs/presentation/video/`, puis `node scripts/rendre-boucles.mjs <captures> <sortie hors dépôt>`. Copier les `*.mp4` et `*.webp` des quatre scènes dans `vitrine/public/videos/boucles/emploi-du-temps/`. Les images du guide : `python scripts/rendre-guide.py <captures> vitrine/public/captures/emploi-du-temps` (Pillow), comme en `417ed255`. Les MP4 de la fiche de séance ne changent pas.
5. **Empreinte** : `node vitrine/scripts/empreinte-boucles-emploi.mjs --ecrire`, en dernier.

**Poids** (contrôlés par `rendre-boucles.mjs` et par le test) : MP4 de 30 à 80 Ko, image d'attente ≤ 11 Ko au rendu (≤ 16 Ko au test), total des boucles d'une langue ≤ 1 Mo. Les images du guide comptent dans les 200 Ko de la page (EP-19) : chacune reste dans l'ordre de grandeur actuel, autour de 7 Ko.

**Contrôles** :

- `npm run test:unit` de la vitrine : aucun échec (le test `presentation-emploi` vert) ;
- `npm run build` de la vitrine ;
- `node --test` de `frontend/src/components/generation/attente.test.js`, inchangé, pour confirmer que les valeurs fictives donnent bien 25 % et « 38 sur 52 » ;
- relecture à l'œil des captures `calcul-attente` fr et en, puis des deux boucles `calcul` (étapes, barre, meilleure solution, bouton Arrêter, aucun texte coupé) ;
- `node scripts/verifier-sensible.mjs` et `node scripts/verifier-neutre.mjs` : aucune donnée réelle, aucun nom d'école.

**Retour arrière** : un seul commit de médias et d'empreinte, plus un commit de scripts. Les annuler remet l'état de main, rouge sur ce test comme aujourd'hui.

## 5. Fichiers créés ou modifiés

| Fichier | Rôle |
|---|---|
| `docs/conception/vitrine/fix-vit-25-boucles-edt-11.md` | ce plan |
| `vitrine/scripts/captures/donnees-emploi-du-temps.mjs` | `config.suivi` fictif de la session en cours (question 1) |
| `vitrine/scripts/empreinte-boucles-emploi.mjs` | deux sources de plus, si la question 2 dit oui |
| `vitrine/scripts/captures/prendre.mjs` | seulement si la cible `progressbar` ne convient plus (§ 4, étape 3) |
| `docs/presentation/video/public/captures-site/emploi-du-temps/{fr,en}/*` | captures et `positions.json` refaits |
| `vitrine/public/videos/boucles/emploi-du-temps/{calcul,rapport,publication,report}-{fr,en}.{mp4,webp}` | boucles et images d'attente refaites |
| `vitrine/public/captures/emploi-du-temps/guide-*-{fr,en}.webp` | images du guide refaites |
| `vitrine/public/videos/boucles/emploi-du-temps/empreinte.json` | réécrit par `--ecrire` |
| `docs/sessions/2026-12-24-fix-vit-25-boucles-edt-11.md` | la fiche |

Aucun fichier du frontend, du backend ou des textes visés. `docs/plan/suivi.md` n'est pas modifié.

## 6. Données et migration

Aucune. Les données de la démonstration sont fictives et restent dans le script de capture.

## 7. Sécurité

Aucun enjeu : pas de dépendance nouvelle, pas de donnée réelle. Les `npm ci` lisent les verrous de main tels quels.

## 8. Tests

Le test de régression existe déjà : `presentation-emploi.test.js`, qui échoue aujourd'hui et doit passer. Si la question 2 dit oui, il couvrira aussi les textes de l'attente.

## 9. Hors périmètre

- Élargir le filtre `paths` de `.github/workflows/vitrine.yml` aux fichiers que l'empreinte lit (`frontend/src/i18n/**`, `docs/presentation/video/**`), pour que main voie ce rouge le jour où il naît. C'est la vraie cause de la surprise. Accepté en principe par le coordinateur de Cursor (24 déc.) : un `chore/` à part, avec son plan court, **après** ce correctif.
- Les autres démonstrations de la vitrine (Présences, autres modules) et les MP4 de la fiche de séance.
- Les textes visés de VIT-25 et de VIT-30.
