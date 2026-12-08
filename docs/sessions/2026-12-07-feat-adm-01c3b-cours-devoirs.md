# Session du 2026-12-07 · ADM-01 · `feat/adm-01c3b-cours-devoirs`

| | |
|---|---|
| Fait par | agent Qoder |
| Chantier | ADM-01 (avenant des douze rôles), lot P7 — cours et travail à faire |
| Dossier de travail | `.travaux\adm-01c3b-cours-devoirs` |
| Dernier commit de code | `8279d2b8` |
| PR | #440, base `feat/adm-01b-roles-comptes` |

## Objectif de la session

Poser les droits nommés de l'annexe `docs/conception/administration/adm-01-routes.md` sur les
routeurs `espaceCoursRoutes` et `devoirRoutes` (lots annexe R85 à R91 et R128 à R147), sans toucher
aux services d'habilitation ni au schéma (périmètre des lots P1 à P12, brief P7 du
`.travaux/DISPATCH-ADM-01-RESTE.md`).

## Plan

Source de vérité : l'annexe, lignes R85–R91 (devoirs) et R128–R147 (espace de cours), et
`adm-01-roles-habilitations.md` § 4, § 5, § 8.2, § 9. Quatre droits utilisés, aucun créé :

- `espace_cours.lire` = lire(ENS, PED, DIR, INT, VIE, OBS, ETU) — lecture de l'espace, de la
  Bibliothèque, des appels, des élèves, du CSV, des supports, des cours de l'étudiant ;
- `espace_cours.ecrire` = ecrire(ENS, PED) — sections, fichiers, liens, épinglages, supports ;
- `devoirs.lire` = lire(ENS, PED) — liste, sujet, résultats, suppression ;
- `devoirs.rendre` = ecrire(ETU) — liste de ses devoirs, sujet, rendu.

Deux niveaux : le routeur garde par droit (403 `DROIT_REQUIS` en cas de refus), le service tranche
ensuite le rôle fin et l'objet — un objet hors de sa classe ou de sa portée répond 404 (convention
ADM-01 § 4.10 : « introuvable », et non 403 qui révélerait son existence).

## Fait

- `203aca52` — ADM-01 : lot P7, droits nommés sur les devoirs et l'espace de cours.
  Gardes `exigerDroit` sur les 20 routes de `espaceCoursRoutes`, `devoirs.lire`/`devoirs.rendre` et
  helper local `unDesDroits` sur les 7 routes de `devoirRoutes` ; `services/cours/droits.js` gagne
  `intervenantDeLaClasse` (affectations actives + descendants de groupes), `peutVoirAssiduite`
  (direction et vie scolaire admises, observateur et étudiant refusés — données nominatives, A9/A14)
  et l'option `assiduite` de `classeAutorisee` ; `presences/historique.js` passe en assiduité ;
  `cours/supports.js` ouvre la recherche Bibliothèque en lecture (R133) ; `quiz/devoirs.js` rend 404
  au lieu de 403 pour un devoir d'autrui sur les résultats et la suppression.
- `ca1b5c78` — ADM-01 : lot P7, tests d'intégration des lignes R85 à R147.
  `backend/tests/integration/habilitations/routes.cours.test.js` (245 lignes) : `test.each` sur les
  lignes de l'annexe, trois assertions par ligne (rôle admis → statut attendu, rôle hors matrice →
  403 `DROIT_REQUIS`, objet hors classe ou hors portée → 404), plus quatre cas de bord (observateur
  refusé sur l'assiduité, intervenant en lecture seule, responsable pédagogique hors filière,
  étudiant qui ne crée pas de section). Deux tests anciens contredits par les nouvelles règles sont
  mis à jour : résultats d'un devoir d'autrui (403 → 404) et lecture de la Bibliothèque par
  l'étudiant de la classe (404 → 200, R133).

- `e58c7794` — ADM-01 : lot P7, fusion du lot b corrigé (matrice et migration rejouable).
  L'amont avait bougé pendant le lot : `feat/adm-01b-roles-comptes` est passé de `9243da5f` à
  `1c17095b` (correctif du lot a). La fusion est propre — aucun fichier commun. Vérifié après
  fusion : la définition des quatre droits utilisés (`espace_cours.lire`, `espace_cours.ecrire`,
  `devoirs.lire`, `devoirs.rendre`) est identique dans la nouvelle matrice ; seules une entrée
  ajoutée (`disponibilites.lire`) et la résolution des portées changent, sans effet sur ce lot.

Écarts assumés, à trancher par le chef :

1. La matrice admet VIE sur `espace_cours.lire` (donc sur R128, R133 et R146) alors que l'annexe ne
   cite que DIR. La matrice appartient au lot P11 : elle n'est pas modifiée ici, et le test suit la
   matrice (VIE admise). Si l'annexe doit primer, c'est une ligne de matrice à changer en P11.
2. R87 (créer un devoir) n'a pas de droit d'écriture dédié : `espace_cours.ecrire` porte les
   créations de l'espace de cours, et un devoir se crée sous `devoirs.lire` (ENS, PED) — le service
   vérifie ensuite que le quiz est bien celui du demandeur.
3. `devoirFichierRoutes` n'a aucune ligne d'annexe : laissé inchangé (les services décident, la
   route passe en `express.raw`, jamais de multer).
4. `services/presences/historique.js` et `services/cours/supports.js` ne sont importés que par
   `espaceCoursRoutes.js` : traités comme fichiers du lot, sans conflit avec P2/P3. En revanche
   `services/planning/mesClasses.js`, partagé avec P4/P5/P8, n'est pas modifié : la reconnaissance
   de l'intervenant affecté est locale à `services/cours/droits.js`.

## Vérifié

- `npx eslint .` : 0 erreur, 16 avertissements, tous préexistants (dont `max-lines` sur
  `services/quiz/devoirs.js`, 323 lignes à HEAD 308 — seuil local de 300 dépassé avant le lot).
- `npm test` (unitaires backend) : 899 tests, 72 suites, vert — deux passes (avant et après les
  corrections de tests d'intégration) ; 900 tests après fusion de l'amont (le lot a ajouté ses cas).
- Intégration, famille du lot : `espaceCours`, `devoirs`, `devoirsFichier`, `ouvertureCours`,
  `appelClasse`, `presences`, `mesClasses`, `jeux`, `accessControl`, `bibliothequeApi` → 133/135 au
  premier passage, les deux échecs étant des attentes anciennes corrigées ; 24/24 aux deux suites
  relancées après correction.
- `backend/tests/integration/habilitations/routes.cours.test.js` : 31/31 (121 s).
- Après fusion de l'amont, les trois suites qui portent le lot (`routes.cours`, `espaceCours`,
  `devoirs`) relancées ensemble : 55/55.
- Dossier `habilitations/` (attribution, controle, socle, migration) : 31/31.
- `node scripts/verifier-neutre.mjs` : vert.
- Base de test dédiée : `adm01p7_test` sur `127.0.0.1:3309` (conteneur `hestim_mysql_test2`).
- CI : aucune, la PR a pour base `feat/adm-01b-roles-comptes` (verrou CI connu, dispatch § « Verrou
  CI sur les PR empilées »).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | VIE doit-elle rester sur R128/R133/R146 alors que l'annexe ne cite que DIR ? | matrice = P11 ; non tranché | ouvert |
| 2 | Faut-il un droit `devoirs.ecrire` distinct pour R87 ? | pas de droit dans la matrice actuelle | ouvert |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : ADM-01 → lot P7 livré, en
  attente de relecture et de fusion sur `feat/adm-01b-roles-comptes`.
- Chantier ADM-01 : reste les lots P2 (vie scolaire et statistiques), P4, P8, P10, P11 et P12 du
  dispatch ; P1, P3, P5, P6, P9 sont pris par d'autres agents.

## Reste à faire, dans l'ordre

1. Relire et fusionner la PR P7 dans `feat/adm-01b-roles-comptes` (chef).
2. Trancher les deux questions ci-dessus ; si l'annexe prime, changer la ligne de matrice en P11.
3. Après fusion du lot b sur `main`, rebaser les lots suivants sur `main` (le verrou CI s'ouvre alors).

## Commandes pour le chef de projet

La branche est poussée et la PR ouverte (dispatch, règle commune 4 : « l'agent pousse et s'arrête »).
Reste la relecture et la fusion, réservées au chef :

```powershell
gh pr view 440 --web
gh pr merge 440 --merge --delete-branch=false
```

## Prompt de reprise

```text
Tu reprends le lot P7 (cours et travail à faire) du chantier ADM-01, sur la branche
feat/adm-01c3b-cours-devoirs, dans le dossier .travaux\adm-01c3b-cours-devoirs.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/administration/adm-01-routes.md (R85 à R91, R128 à R147) et cette fiche
(docs/sessions/2026-12-07-feat-adm-01c3b-cours-devoirs.md).
Fait : droits nommés posés sur espaceCoursRoutes et devoirRoutes, services ajustés
(intervenant affecté, assiduité, 404 hors portée), tests d'intégration des lignes R*.
Reste : relecture et fusion de la PR, puis deux questions ouvertes (VIE sur R128/R133/R146,
droit d'écriture de R87).
Règles : pas de code hors du plan ; questions avant toute supposition ; fiche de session à jour ;
suivi.md et decisions.md non modifiés ; jamais main.
```

## Correctif du 8 décembre (relecture du coordinateur, point 2 de #435)

Le coordinateur signale que #440 garde la création et la suppression d'un devoir par `devoirs.lire`,
un droit de **lecture** que le rôle 4 possède : le responsable pédagogique pouvait donc donner et
supprimer un devoir, alors que l'annexe (R87, R91) réserve ces deux gestes à l'enseignant. Le
contrôle interne des services s'appuyait en outre sur `Users.role`, simple image de compatibilité, et
non sur les rôles du compte.

- `services/habilitations/matrice.js` : nouveau droit `devoirs.ecrire` = `ecrire(ENS)` ; `devoirs.lire`
  (ENS, PED) reste la lecture, `devoirs.rendre` (ETU) le rendu.
- `routes/devoirRoutes.js` : `POST /` (R87) et `DELETE /:id` (R91) passent à
  `exigerDroit("devoirs.ecrire")` ; l'en-tête dit désormais les trois droits.
- `routes/devoirFichierRoutes.js` : la création d'un devoir fichier (même route, `type: "fichier"`)
  est gardée par le même droit.
- `services/quiz/devoirs.js` (`creerDevoir`) et `services/devoirs/rendusFichier.js`
  (`creerDevoirFichier`) : le contrôle passe de `user.role !== "enseignant"` à `aDroit(user,
  "devoirs.ecrire")`, avec le code `droit_requis`.
- Tests : `tests/habilitations/matrice.test.js` (ENS écrit, PED lit sans écrire, ETU rend sans écrire ;
  INT sans aucun des trois), `tests/integration/devoirs.test.js` (le rôle 4 lit, ne donne ni ne
  supprime) et `tests/integration/devoirsFichier.test.js` (le rôle 4 ne crée pas un devoir fichier).

Vérifié : unitaires backend **901/901** ; ESLint 0 erreur (l'avertissement `max-lines` de
`services/quiz/devoirs.js` existait avant) ; `verifier-ton.mjs` et `verifier-neutre.mjs` verts. Les
deux cas d'intégration ajoutés seront joués par la CI : Docker est arrêté sur le poste, donc pas de
MySQL jetable dans cette session.
