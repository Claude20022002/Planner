# Session du 2026-12-11 · MOB-13 (à confirmer) · `etude/mob-renouveau-ui`

| | |
|---|---|
| Fait par | Qoder (agent) |
| Chantier | MOB — étude d'interface mobile (piste D, à côté des pistes A et C) |
| Dossier de travail | `.travaux\mob-renouveau-ui` (worktree du dépôt principal) |
| Dernier commit | `edb0ce15` (tests du scan) ; la présente fiche est commitée juste après |

## Objectif de la session

Écrire l'étape 6 du plan : le scan, avec tout l'aiguillage de l'existant (appel, quiz du Studio, partie ClassQuiz, session de jeu) et ses états.

## Plan

[docs/conception/application/mob-renouveau-ui.md](../conception/application/mob-renouveau-ui.md) — étape 6 du § 13, § 6.4, écarts consignés au § 22.

## Fait

| Commit | Contenu |
|---|---|
| `cdb96c0d` | § 21 du plan : l'état vide du tableau de bord mène à la semaine (question 16, commit seul) — fait le 10 au soir, après la fiche du 10 (3) |
| `9daefc2b` | question 16 : `Journee` reçoit l'action, l'écran ouvre `/renouveau/semaine` |
| `923f5525` | § 6.4 et § 22 du plan : le scan lit l'appel, les quiz et les jeux (commit seul, avant le code) |
| `46db9c25` | § 22 du plan : les couleurs de la barre du navigateur intégré (commit seul) |
| `faa8b4b6` | § 22 du plan : le texte de la permission annonce l'appel, le quiz ou le jeu (commit seul) |
| `3aeb50b9` | § 22 du plan : la caméra est posée avec `StyleSheet.absoluteFill` (commit seul) |
| `7e99f8bc` | § 22 du plan : le résultat n'est pas posé sur une fiche ; vérifications de l'étape (commit seul) |
| `638a6f8d` | `ThemeImpose` dans `Theme.jsx` ; `Viseur.jsx`, `DemandePermission.jsx`, `ResultatScan.jsx` |
| `f0798903` | `useScan.js`, `Scan.jsx`, `ApercuScan.jsx` |
| `b85e6dc7` | route `scan.jsx`, lien du hub, section « Scan » de la galerie, textes fr/en/ar |
| `edb0ce15` | `renouveau-scan.test.js` (23 tests) et `renouveau-routes.test.js` |

Trois choix tranchés avec le chef avant d'écrire : **tout l'aiguillage de l'existant**, en réutilisant ses fonctions sans les réécrire ; un **message distinct hors ligne** (icône et mot) pour un échec réseau ; la **galerie montre le viseur et les états** en données fictives, sans la caméra réelle.

- **Aiguillage** `mobile/src/renouveau/useScan.js` : session de jeu → quiz du Studio en direct → quiz du Studio sur le site → pin d'une partie de mes séances → code d'appel (`/presences/scanner`), comme `mobile/src/app/scanner.jsx`. Dix modules de l'existant sont appelés, aucun n'est modifié. Le verrou est tenu **en référence** (`enCours`, `resultat`, `partieOuverte`) : l'état du rendu peut être en retard d'un rendu quand la caméra relit un code.
- **Hors ligne** : `estHorsLigne` (`code === 'RESEAU'` et `statut === 0`) donne l'icône « sans réseau » et le texte `scan.horsLigne`, jamais le message d'un refus.
- **Thème imposé** : `ThemeImpose` dans `Theme.jsx` impose le thème sombre, quel que soit le mode de l'appareil. Ce n'est pas un goût : sur le fond sombre de la charte, le thème clair échoue (2,94:1 pour le bouton principal, 2,57:1 pour l'état annulé), le thème sombre passe partout.
- **Contenu** : `Scan.jsx` (présentatif, partagé par l'écran et la galerie), `Viseur.jsx` (le cadre), `DemandePermission.jsx` et `ResultatScan.jsx` (les deux fiches d'état), `ApercuScan.jsx` (les huit panneaux de la galerie).
- **Route** `mobile/src/app/renouveau/scan.jsx` : c'est elle qui porte `expo-camera` et la permission ; `useScan` ne lit pas la caméra, ce qui le rend testable sans appareil. La caméra n'est plus montée une fois un résultat affiché.
- **Textes** : les treize clés `scan.*` existaient déjà ; `scan.consigne`, `scan.permission` et le résumé de l'entrée du hub sont reformulés pour annoncer l'appel, le quiz ou le jeu. Trois clés de cas rares viennent de l'existant (`app.jeux.quizFerme`, `app.sessionJeu.erreur`, `app.appel.changeTelephone`), en fr/en seulement.
- **Barre du navigateur intégré** : `ouvrirSurLeWeb` et `ouvrirPartie` attendent `couleurs.cadre` et `couleurs.surCadre`, que la charte n'a pas ; le scan les tire de ses jetons (fond sombre et blanc, 17,46:1).

## Vérifié

- `npm test` (mobile) : **76 suites, 562 tests, tout vert**, dont les 23 du scan.
- `npx expo lint` (mobile) : **0 erreur**, 3 avertissements déjà présents dans `src/i18n.js`, aucun dans `src/renouveau/` ni dans `src/app/renouveau/`.
- `node scripts/verifier-neutre.mjs` (racine) : vert.
- Non fait, et pourquoi : le scan n'a pas été vu à l'écran, la caméra n'a jamais été rendue — pas d'`adb` ni d'émulateur sur ce poste. La galerie montre le viseur et les états sur fond sombre ; la caméra réelle reste à essayer sur un téléphone avec Expo Go 58.0.6.
- Deux points de méthode à retenir :
  - **`StyleSheet.absoluteFillObject` n'existe plus** en React Native 0.88 (`StyleSheetExports.js` n'exporte que `absoluteFill`), et le test existant `introPlanner.test.js` l'interdit dans tout `mobile/src`. Posé sans taille, la caméra aurait été invisible : le plan a été amendé avant le code.
  - **Les éléments JSX d'un tableau doivent porter leur `key`** : le lint (`react/jsx-key`) refuse une clé portée par le `View` englobant. Chaque état de la galerie est donc une fonction, rendue à l'intérieur du `View` qui porte la clé.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 11 | Identifiant de fonction | MOB-13 proposé | **à demander au coordinateur** |
| 12 | L'application ne propose pas l'arabe (`i18n.js` ne connaît que fr et en) alors que le namespace `renouveau` fournit les trois langues | l'arabe est fourni mais inerte ; aucun fichier existant n'est modifié | **décision de produit, à trancher par le chef** |
| 14 | L'écran de connexion de la proposition propose « Se déconnecter » quand une session est déjà ouverte | oui : sans cela, l'écran ne peut pas être essayé sans repasser par l'application existante | **à confirmer par le chef** |
| 15 | La galerie doit-elle montrer les quatre états de chaque écran, ou seulement son état chargé ? | l'état chargé dans la galerie, les quatre états dans les tests ; trois sections de plus à l'étape 8 si le chef le veut | **à trancher à l'étape 8** |
| 16 | `tableau.voirSemaine` restait inutilisé alors que `/renouveau/semaine` existait | relier l'état vide du tableau de bord à la semaine | **tranchée par le chef le 10 décembre : fait (`9daefc2b`)** |
| 17 | Les effets « Arrivée » et « Période » du § 4.6 ne sont pas écrits | les écrire à l'étape 8, ou les retirer du plan | **à trancher à l'étape 8** |
| 18 | Le résultat du scan est posé à même le fond sombre de l'écran, pas sur une fiche comme le § 5 l'annonçait | le garder : les couleurs d'état sont vérifiées sur ce fond (8,32:1 et 5,72:1) ; si le chef veut une carte, mesurer d'abord les lampes sur la surface sombre | **à trancher par le chef** |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : étude d'interface mobile, piste D → **socle et étapes 3 à 6 écrits et vérifiés ; étapes 7 et 8 à faire**.
- Chantier MOB : il reste l'étape 7 (alertes et barre d'onglets) et l'étape 8 (vérification complète, résumé écran par écran, poids du paquet).
- Arbre de travail propre : six routes visitables sous `mobile/src/app/renouveau/` (`index`, `connexion`, `tableau`, `semaine`, `scan`, `apercu`), il manque `alertes.jsx`.

## Reste à faire, dans l'ordre

1. Étape 7 : `mobile/src/app/renouveau/alertes.jsx` (§ 6.5 : les annonces de l'école en tête, puis les alertes de planning ; non lues marquées par une pastille **et** un mot ; états aucune alerte, chargement, échec, alerte non ouvrable), puis la barre d'onglets ; la cloche du tableau de bord basculera alors de `/alertes` vers `/renouveau/alertes`.
2. Étape 8 : `npx expo export --platform android` et poids avant/après, `docs/conception/application/mob-renouveau-ui-ecrans.md`, commandes au chef.
3. Demander l'identifiant MOB-13 au coordinateur ; faire trancher les questions 12, 14, 15, 17 et 18 par le chef.
4. Sur un téléphone avec Expo Go 58.0.6 : voir la caméra du scan et les cinq écrans.

## Commandes pour le chef de projet

```powershell
git -C ".travaux\mob-renouveau-ui" push -u origin etude/mob-renouveau-ui
gh pr create --base feat/mob-ab-c --head etude/mob-renouveau-ui --title "MOB-13 : renouveau de l'interface mobile, socle, galerie, connexion, tableau de bord, semaine et scan" --fill
```

La branche part de `feat/mob-ab-c` (PR en brouillon) : la PR de cette étude a donc pour base `feat/mob-ab-c`, pas `main`.

## Prompt de reprise

```text
Tu reprends l'étude d'interface mobile, piste D (identifiant MOB-13 à confirmer), sur la branche
etude/mob-renouveau-ui, dans le dossier .travaux\mob-renouveau-ui.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-renouveau-ui.md (visa du chef ; § 18 : écarts de l'étape 2 ;
§ 19 : écarts de l'étape 3 ; § 20 : écarts de l'étape 4 ; § 21 : écarts de l'étape 5 ; § 22 : écarts de
l'étape 6) et cette fiche (docs/sessions/2026-12-11-etude-mob-renouveau-ui.md).
Fait : plan validé ; socle écrit et vérifié ; étapes 3 (galerie et connexion), 4 (tableau de bord),
5 (semaine) et 6 (scan) écrites et vérifiées (6 routes visitables dans mobile/src/app/renouveau/,
npm test 76 suites et 562 tests verts, lint sans erreur, verifier-neutre vert).
Reste : étape 7 (alertes et barre d'onglets), étape 8 (vérification complète, résumé écran par écran,
poids du paquet). À chaque étape, remplacer dans mobile/src/app/renouveau/index.jsx l'entrée
« à venir » de l'écran par sa route.
Questions en attente : identifiant MOB-13 à demander au coordinateur ; l'arabe n'est pas proposé par
l'application (i18n.js ne connaît que fr et en) ; « Se déconnecter » sur l'écran de connexion quand une
session est ouverte (question 14) ; la galerie doit-elle montrer les quatre états de chaque écran
(question 15) ; écrire ou retirer les effets « Arrivée » et « Période » (question 17) ; le résultat du
scan est posé sur le fond sombre et non sur une fiche (question 18).
Règles : pas de code hors du plan validé ; questions avant toute supposition ; aucun fichier existant
modifié ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Outils : les skills ui-ux-pro-max et frontend-design sont disponibles pour les écrans ; pas d'adb ni
d'émulateur sur ce poste. Dans les tests, ne pas compter les zones touchables avec
findAllByType(Pressable) : cela renvoie zéro, compter le composant Appui du renouveau. Ne jamais
écrire StyleSheet.absoluteFillObject : il n'existe plus en React Native 0.88 et un test l'interdit
dans tout mobile/src. Une fabrique jest.mock n'accepte qu'une variable préfixée « mock ».
```
