# Session du 2026-12-08 · MOB-02 · `feat/mob-02-code`

| | |
|---|---|
| Fait par | Claude Code (Qoder), agent |
| Chantier | MOB (bloc D du pilote, ouvert le 8 déc.) |
| Dossier de travail | `.travaux/mob-02-code` |
| Branche | `feat/mob-02-code`, depuis `origin/main` `7a2fece2` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Le chef a fixé l'ordre du bloc D (D1) : MOB-02, puis MOB-08 natif, MOB-01. Le plan de
MOB-02 est la PR **#450** (`doc/mob-02-enseignant`) ; elle **n'est pas encore relue** (le
coordinateur l'a notée « non fait » dans sa fiche du 8 déc.). La consigne est donc de préparer
**le code de la PR A en avance** sur `feat/mob-02-code`, sans ouvrir la PR avant le visa du plan.

## Plan

[`docs/conception/application/mob-02-enseignant.md`](../conception/application/mob-02-enseignant.md),
sur la branche `doc/mob-02-enseignant` : PR A (serveur et accès, § 5), tests du § 8 (points 1 à 8),
décisions D3, D4, D6 et le choix de stockage du § 6 (option A, aucune dépendance).

## Fait — PR A (serveur et accès)

### Le serveur

- **`backend/services/planning/edtEnseignant.js`** (créé) : `seancesDeLEnseignant(user, { du, au,
aujourdhui })` rend la **même forme** que `/emplois-du-temps/moi` (`du`, `au`, `groupes`,
`seances`, `evenements`, `examens`), plus `peut_appeler` par séance.
  - l'état **réel**, sans version publiée : un enseignant n'attend pas la publication d'un mois ;
  - les séances **annulées** restent visibles et marquées, comme pour l'étudiant ;
  - le **co-enseignement** est compris : l'enseignement est retenu si `EnseignementEnseignant` le
    confie au compte avec un statut autre que `refuse` ;
  - les horaires de **ramadan** (EDT-02) sont appliqués par `appliquerRamadan`, comme sur le web ;
  - période : `du`/`au` en `AAAA-MM-JJ`, `au` omis = `du` + 14 jours, 62 jours au plus, 400 sinon.
- **`peut_appeler`** vient de `peutFaireAppel` (`backend/services/presences/appel.js`), désormais
  **exportée** : une seule règle de droits, un seul endroit. Un principal dont la séance est tenue
  par un autre la voit avec `peut_appeler: false`.
- **`backend/routes/emploiDuTempsRoutes.js`** : `GET /api/emplois-du-temps/enseignant/moi?du=&au=`
  avec `requireRole("enseignant")`, **déclarée avant `/enseignant/:id`** pour que « moi » ne soit
  jamais lu comme un identifiant. `/moi` reste réservé aux étudiants : son test ne bouge pas.
- **`backend/services/planning/monEmploiDuTemps.js`** : la partie commune est extraite et exportée
  (`JOURS_MAX`, `dateValide`, `ajouterJours`, `evenementsDesGroupes`, `examensDesGroupes`,
  `seanceApi`) ; le comportement de l'étudiant est inchangé.

### L'accès et les écrans

- **`mobile/src/auth/regles.js`** : liste fermée `ROLES = ['etudiant', 'enseignant']`, nouvelle
  fonction `roleDe(user)` ; `etatApresConnexion` accepte l'enseignant et refuse `admin` et
  `personnel` (question 2 du plan), le mot de passe provisoire restant prioritaire.
- **`mobile/src/app/(onglets)/_layout.jsx`** : onglets selon le rôle — Tableau · Semaine · Compte
  pour un enseignant ; Scanner, Bibliothèque et Activités restent à l'étudiant (`href: null`).
- **`mobile/src/api/donnees.js`** : `versSeance` lit `peut_appeler` en `peutAppeler` (valeur du
  serveur, aucune règle recopiée) ; `chargerSeances` et `chargerTableau` prennent le rôle et
  appellent `/enseignant/moi` pour un enseignant.
- **`mobile/src/app/(onglets)/index.jsx`** et **`semaine.jsx`** : le rôle de la session suit
  jusqu'au chargement, sinon un enseignant recevrait 403 sur `/moi` et verrait l'écran d'erreur.
- **`mobile/src/i18n.js`** : `app.connexion.erreurRole` dit maintenant « étudiants et
  enseignants » (français et anglais), puisque l'application n'est plus réservée aux étudiants.
- **`mobile/src/auth/AuthContext.jsx`** : commentaire de tête mis à jour (aucun changement de code).

### Les tests

- **`backend/tests/integration/edtEnseignant.test.js`** (créé, 8 cas) : forme de `/moi` ; annulée
  présente et marquée, séance d'un autre absente ; co-enseignement compris avec `peut_appeler` vrai ;
  séance tenue par un autre dans un enseignement dont il est principal → `peut_appeler` faux ;
  événement de la période ; étudiant refusé (403) ; `/moi` refusé à un enseignant (403) ; période
  invalide (400) ; « moi » non lu comme identifiant.
- **`mobile/__tests__/regles.test.js`** : `roleDe` pour les deux rôles servis et pour `admin`,
  `personnel`, compte absent ; l'enseignant entre, et change d'abord un mot de passe provisoire.

## Vérifié

- Intégration serveur : **`edtEnseignant` 8 sur 8** (38 s), sur `hestim_mysql_test` (port 3308),
  avec `--runInBand --testTimeout=300000`.
  - Écart de poste, pas de code : `resetDatabase()` (drop + toutes les migrations) dépasse les 30 s
    du fichier de configuration sur ce Docker Windows ; `monEdt` échoue à l'identique sans
    `--testTimeout`. En CI, la base est neuve et le délai tient.
  - Première passe : 7 sur 8, l'assertion sur l'heure attendait `09:00` alors que la colonne `TIME`
    rend `09:00:00` — corrigée (la réponse de l'étudiant porte la même forme).
- Application : **169 sur 170** au premier passage, `regles.test.js` **vert** ; le seul échec
  (`simulations.test.js`, délai d'un worker) **repasse seul** (exit 0) : instabilité de poste.
- ESLint : **0** sur les six fichiers mobiles touchés et sur les cinq fichiers serveur.
  - À savoir : `eslint __tests__/*.test.js` signale `describe`/`expect` non définis dans **tous**
    les fichiers de test du paquet mobile (configuration Expo sans environnement Jest) ; ce n'est
    pas introduit ici, et la configuration n'a pas été touchée.
- `node scripts/verifier-neutre.mjs` : conforme. `node scripts/verifier-ton.mjs` : rien à signaler.

## Audit contre le skill `conception-mobile` (8 déc., après la fusion de #451)

Le coordinateur demande, dans #450, que le plan cite le skill **`conception-mobile`** fusionné après
son écriture (quatre points : mouvement, chargement, style, sortie). Le code de la PR A a donc été
relu contre ce skill, et les défauts qui touchent déjà l'enseignant ont été corrigés ici, pour que
l'étape B n'ait pas à les rattraper.

### Constat

La PR A **n'ajoute aucun écran ni aucune animation** : elle ouvre à l'enseignant les écrans de
l'étudiant (Tableau, Semaine) et masque deux onglets. Les règles du skill portent donc sur l'existant
que l'enseignant emprunte, et deux d'entre elles n'étaient pas tenues :

- **Retour d'appui** (§ 3, RI-22) : une ligne de séance ne s'atténuait qu'en opacité, sans réduction
  et sans la durée de la charte.
- **Chargement** (§ 4, RI-35) : un écran qui attendait plus d'une seconde ne montrait **rien** — ni
  indicateur, ni squelette. C'est le premier écran de l'enseignant.

### Corrections apportées

- **`mobile/src/theme.js`** : `DUREE_RAPIDE` (120 ms), `DUREE` (200 ms) et `COURBE`
  (`courbe-tableau`) sont lus dans la charte (`shared/charte`, famille `mouvement`), comme
  `DECALAGE_VOLET_MS` l'était déjà. Aucune durée en dur, aucune autre valeur que celles de la
  charte.
- **`mobile/src/board/DepartureRow.jsx`** : appui à **97 %** et opacité, sur `DUREE_RAPIDE`, par
  `useAnimatedStyle` ; `useReducedMotion()` rend la ligne immobile quand le mouvement est réduit.
  C'est la ligne que réutilisera la liste d'appel de l'étape B.
- **`mobile/src/board/attente.js`**, **`mobile/src/hooks/useAttente.js`**,
  **`mobile/src/board/Squelette.jsx`** : rien avant 1 s, puis un **squelette** de la forme finale
  (mêmes hauteurs qu'une ligne, rien ne saute à l'arrivée). Branché sur le **Tableau** (3 lignes) et
  sur la **liste de la Semaine** (4 lignes). Purement statique : aucune durée hors charte n'est
  introduite, et le minuteur repart de zéro à chaque nouvelle période.
- **`mobile/__tests__/squelette.test.js`** : les deux seuils (1 s, 10 s) et le prédicat
  `doitMontrerSquelette`.

### Écarts qui restent (chantiers, hors de la PR A)

- **Style** : l'étude #383 et UIX-10h ne sont pas encore arrêtées ; l'écran suit le style actuel.
- **Sortie** : les captures à 320 px et en droite à gauche, et la grille du § 9 de
  `regles-interface.md` cochée, reviennent à la PR de l'étape B (elles n'ont de sens qu'avec l'écran
  d'appel).
- **Plus de 10 s** : la progression et « Arrêter » (§ 4). Aucun écran du mobile ne dépasse
  aujourd'hui ce délai ; à traiter avec l'appel hors ligne (MOB-08).

### Vérifié après les corrections

- Application : **174 sur 174**, 31 suites.
- ESLint : **0** sur les sept fichiers touchés (les deux règles du compilateur React —
  `react-hooks/immutability` et `react-hooks/set-state-in-effect` — ont dicté la forme du code).
- `node scripts/verifier-neutre.mjs` : conforme. `node scripts/verifier-ton.mjs` : rien à signaler.

## Ce qui n'est pas fait

- **PR B (l'appel)** : `appel/statuts.js`, `LigneEtudiant.jsx`, `app/appel/[id].jsx`, les appels
  d'API, le bouton de la fiche, `alertes/liens.js`, les traductions `app.appel.*`, `appel.test.js`.
  Elle suit le visa de la PR A.
- **PR non ouverte** : #450 n'est pas relue, et la consigne est de ne pas ouvrir la PR de code
  avant son visa. Le code est prêt sur la branche.
- **Question 12 du plan** (compte sans double authentification configurée) : hors du tableau des
  fichiers de la PR A ; à trancher avec la PR B ou un lot d'accès.
- **Mesure RI-37** : la réponse a exactement la forme de celle de l'étudiant, dont le poids est
  déjà mesuré ; aucun champ n'est ajouté hors `peut_appeler` par séance.

## Questions restées ouvertes

1. La forme des onglets de l'enseignant est appliquée comme proposée (Tableau · Semaine · Compte) ;
   le plan la disait « à confirmer » (question 3).
2. Le compte `personnel` qui détient le rôle « enseignant » dans la matrice d'ADM-01 reste refusé,
   comme le prévoit la question 2 ; la question revient à ADM-01.
