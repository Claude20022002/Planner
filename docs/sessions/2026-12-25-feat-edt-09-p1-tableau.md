# Session du 2026-12-25 · EDT-09 P1 · `feat/edt-09-p1-tableau`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session « tableau » du studio |
| Chantier | EDT |
| Dossier de travail | `C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-p1-tableau` |
| Dernier commit de code | `0a3f006d0` (réserves de l'équipe 6 sur P1-0), le 26 déc. |

## Objectif de la session

Lot P1 du studio (avenant 2, § 8.3 et § 12) : le tableau du jour, ressources × créneaux. Écrire le plan, le faire viser, puis enchaîner les pas du § 9, P1-0 compris (consigne du coordinateur : seul un écart au plan remonte).

## Plan

[edt-09-p1-plan-travail.md](../conception/emploi-du-temps/edt-09-p1-plan-travail.md), visé par le chef le 25 déc. vers 12 h 13. Réponses du coordinateur (12 h 54) inscrites avant le § 4 ; décision du chef sur P1-0 en tête du plan ; écarts des pas 4 et 5 inscrits en italique (« Au code »).

## Fait

| Commit | Contenu |
|---|---|
| `3aaa201a8`, `64efd131b` | le plan, puis le visa du chef |
| `6aeb1fe70` | pas 1 : le modèle, les cinq regroupements, les textes en trois langues |
| `8c243e233` | réponses du coordinateur (questions 1, 4, 6, 8) |
| `7cb104d0f` | pas 2 : la grille en lecture (états chargement, erreur, jour vide) |
| `2693e18d6` | décision du chef sur P1-0, en tête du plan |
| `4657a2db6` | pas 3 : verdict de toute la vue par rangées (`useVerdictsTableau`, `verdictsTableau.js`), bulle, pastille, banc `bench/studio/tableau.mjs` |
| `372840ab4` | P1-0 : `GET /api/studio-planification/semaine?vue=ecole` (`libellesDeLEcole`, contrôleur, routes, tests) |
| `076db0e3d`, `c5bfcc50f` | fusion d'`origin/main`, puis raison affinée de la ligne existante de `soi-1.js` (sans ligne nouvelle) |
| `fd2505420` | point de sécurité P1-0 dans cette fiche |
| `7c1ee0970`, `f45db5212` | pas 4 : gestes (clavier, glisser au pointeur, clic puis clic, Échap, jours), puis les écarts au plan |
| `f09dafb88`, `5bb4651fb` | pas 5 : la barre (recherche locale, regrouper par, campus, zoom, plein écran), le regroupement et le zoom retenus par personne ; puis les écarts au plan |
| `8fa08136a` | fiche à jour (25 déc.) |
| `1251f2ca2`, `bc510fa14` | pas 6 (26 déc.) : panneau après dépose, aide de la première utilisation, jour vide et jour suivant, liste d'une ressource sous 700 px, place gardée pour l'épingle d'E5 ; puis la règle de P1-0 confirmée par le chef et les écarts au plan |
| `38f142421`, `576167c18`, `72c31b177`, `0a3f006d0` | relecture de P1-0 par l'équipe 6 : réserve 3, les deux défauts antérieurs de la lecture de la semaine (chacun avec son test), puis réserve 2 (cas à deux écoles, pour la CI) |

Écarts mineurs, tous inscrits dans le plan :

- **Pas 4** : le focus est sur la case, pas sur la carte. La dépose rapide reçoit un verdict immédiat. Au toucher, c'est « toucher, puis toucher ». `usePointeurTableau.js` est séparé, et `clicApresGeste.js` est importé en lecture.
- **Pas 6** : `EtatsTableau.jsx` et `phrasesPanneau.js` séparés pour la taille ; phrase de réserve quand la case n'était pas libre ; l'aide de première utilisation est retenue avec les préférences ; le panneau se place au-dessus de `--studio-barre-changements` (posée par la piste S).
- **Pas 5** : nouvelle prop `idPersonne`, la clé des préférences. `regroupement`, `campus` et `zoom` ne donnent plus que le départ. `rechercheTableau.js` est ajouté. Le nombre de séances trouvées est annoncé par un `role="status"` propre à la barre.

## Vérifié

- **Tests unitaires** : 60 sur 60 (`tableau/*.test.js`, `i18n/studioPlanification/tableau.test.js`).
- **Tests du serveur** : `routes.declarees`, `libelles-ecole` et `semaine-controleur` passent, 18 sur 18. Chaque test nouveau de `semaine-controleur` a d'abord échoué sur le code d'avant sa correction. Le test de `libelles-ecole` mord : sans le filtre de portée, 3 tests échouent.
- **eslint** : propre sur `tableau/`, `i18n/studioPlanification/` et les fichiers de P1-0.
- **verifier-neutre** : propre à chaque commit.
- **verifier-sensible** : propre (crochet de pré-commit).
- **Rendu serveur du pas 6**, hors du dépôt : l'aide de première fois, le panneau et son annonce (`role="status"` vide sans dépôt), les boutons donnés seulement, le jour vide et son bouton du jour suivant, le squelette, la liste d'une ressource.
- **Rendu serveur**, hors du dépôt : les cinq regroupements, en sombre, en arabe et dans les trois états. On voit les verdicts du vrai évaluateur. La barre est présente. Le campus n'apparaît qu'en Salles. Le plein écran n'apparaît que si la piste S le gère.
- **Banc, essai minuscule** (5 salles, pas une mesure) : 10,3 ms au 95e centile, environ 62 ms en ×6.
- **Pas encore lancé** (consigne du coordinateur du 26 déc. : pas de banc, de Chromium ni d'intégration sur le poste tant que la mémoire est pleine ; l'intégration passera sur la CI, en PR brouillon) :
  1. le banc à 40, 80 et 160 salles, avec sa section ajoutée à `bench/studio/mesures.md` ;
  2. l'essai Chromium des gestes et de la barre, préparé hors du dépôt : `C:\Users\clusa\AppData\Local\Temp\claude\s\265431873056\scratchpad\navigateur-tdj\essai.mjs`, lancé par `node essai.mjs <dossier>`, page dans le même dossier ;
  3. les intégrations `studioSemaineEcole` et `studioSemaine`, avec `--maxWorkers=2`.

## Point de sécurité à juger par l'équipe 6 (P1-0)

`GET /api/studio-planification/semaine?vue=ecole&semaine=` (commits `372840ab4` et `c5bfcc50f`), lue par le coordinateur selon ADM-01, § 8.2 (message de 15 h 12) :

- **La vue de l'école est une liste** : jamais de 404, et rien hors de la portée dans les libellés. On y trouve toutes les salles, même vides. Les groupes (avec leurs ancêtres), les enseignants (avec leur département) et les cours suivent la portée du lecteur (`conditionPortee`, droit `planning.lire`, rôles de `exigerLectureStudio`).
- **Le 404 des vues groupe et enseignant ne change pas.**
- **Le jeu en identifiants est celui de toute l'école, comme les autres vues.**
- **Verdict de l'équipe 6 (26 déc.)** : prêt avec réserves. Réserves 2 et 3 et deux défauts antérieurs levés dans les commits ci-dessus ; la réserve 1 (intégration jamais lancée) se lève sur la CI. Le chef a confirmé la règle le 26 déc. vers 18 h 03 : elle est inscrite en tête du plan.

## État laissé

- **État de la fonction**, pour `suivi.md` (le coordinateur le reporte) : EDT-09 P1 en cours, pas 1 à 6 faits sur 7, P1-0 relu par l'équipe 6 et ses réserves levées (sauf l'intégration, sur la CI).
- **À faire par la piste S** : inscrire `studioPlanificationTableau` dans `i18n/index.js` (S1), puis brancher `TableauDuJour` (S2). En S2, elle passe aussi `idPersonne`, `pleinEcran`, `onPleinEcran`, `dernierDepot`, `onFermerPanneau`, `onAnnulerDepot` (et, si elle les a, `onOuvrirSeance`, `onDemanderAssistant`), pose la classe du plein écran et `--studio-barre-changements` sur son conteneur.
- **Jonctions** hors de git, à retirer par `rmdir` avant de retirer le dossier :
  - `frontend\node_modules` pointe vers le dépôt principal ;
  - `backend\node_modules` pointe vers `C:\Users\clusa\Desktop\Github Project\travaux-planner\adm-01d-navigation\backend\node_modules`. Il y manquait `@aws-sdk/client-s3`.

## Demande de S2 (26 déc., visée par le coordinateur)

Avant S2b, ajouter à `TableauDuJour` deux propriétés **facultatives** ; sans elles, le tableau se comporte comme aujourd'hui. Détail : `edt-09-s2-plan-court.md`, § 3, question 8, dans le dossier `C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-s2`.

- `demande: { type: 'montrer' | 'saisir', id_affectation, n }`, sur le modèle de `commandes.demande` de la grille de la semaine : montrer une séance (action `ouvrir_tableau`) ou la saisir (`voir_creneaux`) ; `n` change à chaque demande.
- `onVoirSemaine(type, id)`, depuis le nom d'une ligne (« Voir la semaine de… », avenant 1, § 4.5.2).
- Un test unitaire pour chacune. C'est un ajout à l'interface du § 4.2 : l'inscrire dans le plan, en commit à part.

## Reste à faire, dans l'ordre

1. **Demande de S2** ci-dessus (`demande`, `onVoirSemaine`), avant S2b.
2. Ouvrir la PR en brouillon (chef), pour que l'intégration tourne sur la CI ; corriger s'il le faut.
3. Quand la mémoire le permet, sous le verrou : le banc, puis l'essai Chromium.
4. **Pas 7** (il attend S2b) : le parcours `studio-p1-tableau.spec.cjs` (vert dès S2), axe-core, les mesures, la fiche et le rapport.
5. La PR sort du brouillon avec S2 ou après.

## Commandes pour le chef de projet

Pousser la branche (la PR vient avec S2 ou après) :

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-p1-tableau" push -u origin feat/edt-09-p1-tableau
```

## Prompt de reprise

```text
Tu reprends EDT-09 P1 (tableau du jour du studio) du chantier EDT, sur la branche feat/edt-09-p1-tableau,
dans le dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-p1-tableau.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/equipe.md, docs/plan/suivi.md,
la conception docs/conception/emploi-du-temps/edt-09-p1-plan-travail.md (écarts « Au code » des pas 4 et 5)
et cette fiche (docs/sessions/2026-12-25-feat-edt-09-p1-tableau.md).
Fait : pas 1 à 6 et P1-0 (vue=ecole), relu par l'équipe 6, réserves levées (dernier commit 0a3f006d0) ; 60 tests unitaires verts.
Consigne du coordinateur : enchaîner les pas du § 9 sans feu vert à chaque pas ; seul un écart au plan remonte.
Intégration : sur la CI de la PR brouillon, pas sur le poste. Plus tard, sous le verrou (travaux-planner\verrou-tests.txt) et
quand la mémoire le permet : le banc (node bench/studio/tableau.mjs, section à ajouter dans bench/studio/mesures.md),
puis l'essai Chromium du scratchpad (navigateur-tdj\essai.mjs, à reconstruire s'il a disparu).
D'abord, demande de S2 visée par le coordinateur (section « Demande de S2 » de la fiche) : ajouter à TableauDuJour
deux propriétés facultatives, demande: { type: 'montrer' | 'saisir', id_affectation, n } (modèle : commandes.demande
de la grille de la semaine) et onVoirSemaine(type, id) depuis le nom d'une ligne ; sans elles, rien ne change ;
un test unitaire pour chacune ; l'ajout inscrit au § 4.2 du plan. Lire edt-09-s2-plan-court.md, § 3, q. 8, dans le
dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-s2. Envoyer la tête au coordinateur.
Ensuite : pas 7 (parcours studio-p1-tableau.spec.cjs, axe-core), qui attend S2b.
Périmètre : tableau/ et ses tests, i18n/studioPlanification/tableau.*, et pour P1-0 libelles.js, le contrôleur et les
routes du studio, api.js et leurs tests. Ne touche ni ZonesStudio.jsx, ni BandeauStudio.jsx, ni BarreSuivi.jsx,
ni VoletLot.jsx, ni RangeeIndicateurs.jsx, ni lotStudio.js (piste S).
Jonctions frontend\node_modules et backend\node_modules (vers adm-01d-navigation) : rmdir avant de retirer le dossier.
Règles : pas de co-auteur ; fichiers de 300 lignes au plus ; verifier-neutre avant chaque commit ; tests lourds sous
le verrou ; suivi.md non modifié ; jamais de git push.
```
