# Session du 2026-12-25 · MOB-16 lots 5a et 5b, MOB-23 lot 4 · `feat/mob-16-5-devoirs-projets` puis `feat/mob-16-5b-copies-projets`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), dans Cursor ; reprise sur la branche neuve le 26 déc. par Claude (Opus 5.6) |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-16-5-devoirs-projets` (et `..\travaux-planner\mob-16-5a-correctif` pour le correctif de #691) |
| Dernier commit | `353d18ab1`, puis le correctif des livrables, qui complète cette fiche |

## Objectif de la session

Devoirs et projets de l'enseignant sur le téléphone. Mission : [mob-16-l5-devoirs-projets.md](../plan/missions/mob-16-l5-devoirs-projets.md) (branche `doc/coordination-cursor-2026-12-24`). Feuille de route : [mob-cap-finir-application.md](../plan/missions/mob-cap-finir-application.md).

- **Lot 5a (MOB-16)** : donner un devoir avec fichier depuis la classe.
- **Lot 5b (MOB-16)** : lire les copies, noter sur 20 avec un commentaire, enregistrer un rendu papier.
- **Lot 4 (MOB-23)** : projets de filière de l'enseignant, avec liste, création en brouillon, publication et livrables par jalon.

## Plan

Avenant court [mob-16-5-devoirs-projets.md](../conception/application/mob-16-5-devoirs-projets.md), commité seul (`5dfee80dd`). La coordination de Cursor l'a visé le 25 déc. à 11 h 35, avec les huit propositions retenues (`103b553c9`). Le passage au lot 5b, puis aux projets, est une réponse du chef relayée par la coordination vers 12 h 35.

Écarts avec l'avenant, tous acceptés par la coordination :

- **Choix de la date.** Le formulaire du devoir reprend `ChampDate` (existant) avec un `Choix` d'heures, sans nouveau sélecteur. Le tableau des fichiers de l'avenant est corrigé (26 déc.).
- **`mobile/src/enseignant/choixDate.js`**, hors des dossiers listés : heures par demi-heure plus 23:59, et `verifierEcheance` (date exigée, pas dans le passé, au plus 365 jours). La coordination l'a accepté.
- **Copie d'un étudiant.** Elle ne s'ouvre jamais dans le navigateur. Elle passe par l'aperçu commun, avec la source `devoir-copie-etudiant`, dans le dossier isolé (correction de relecture du 5b).
- **Livrable d'un projet.** Il passe par la source `projet-rendu` de l'aperçu, accordée par la coordination. Le `.part` et le `.reprise.json` sont effacés à la fin, réussite ou échec : un rendu n'est donc jamais repris après une coupure. Un rendu de type lien ne s'ouvre que pour une adresse `https://`, même en développement.
- **Jalon sans livrable demandé (26 déc.).** L'avenant ne prévoyait pas ce cas. La fiche du projet dit alors « Aucun livrable n'est demandé pour ce jalon. » à la place du bouton. Accord de la coordination du 26 déc., correctif décrit plus bas.

## Fait

| Commit | Contenu |
|---|---|
| `5dfee80dd` | Avenant court. |
| `103b553c9` | Visa de la coordination. |
| `b6d422f4b` | **Lot 5a** : onglet Devoirs de la classe et formulaire du devoir (titre, consignes, échéance, énoncé facultatif avec progression et « Arrêter »). Le devoir est retrouvé après une réponse perdue. Écran `classe-enseignant/devoir/[id]`. Le tout derrière `DEVOIRS_FICHIER_ACTIFS` (éteint). |
| `3263eeac1` | Fusion de `origin/main`, sans conflit. |
| `219b7744d` | **Lot 5b** : liste des copies (reçues, en retard, papier, à rendre), note sur 20 avec virgule et commentaire de 2 000 caractères. L'effet de la note est écrit avant « Publier la note ». |
| `4a5486ff0` | **Correctif de relecture du 5b** : copie lue dans l'aperçu (source `devoir-copie-etudiant`, lien signé en https seulement) ; échéance écrite par `quand.js`. |
| `619276eec` | **Lot 4 MOB-23** : tuile Projets dans les rubriques de l'enseignant ; liste ; « Créer un projet » réservé aux filières dont il est responsable ; création en brouillon ; publication avec son effet écrit avant ; livrables d'un jalon (filtres Rendus, En retard, À rendre, Sans équipe ; page suivante ; refus 403 expliqué). |
| `bc8cf9179` | Source `projet-rendu` de l'aperçu (environ 5 lignes dans `app/apercu.jsx`), avec effacement final et lien https seulement. |
| `5e4596ab9` | Test : les noms effacés sont bien ceux qu'écrit le moteur `documents/fichiers.js` (réserve de la coordination). |

Correctif à part, dans `..\travaux-planner\mob-16-5a-correctif` (branche `fix/mob-16-5a-quand`, `70771a11c`). `PartieDevoirs` écrit l'échéance avec `jourEtHeure` (la suite `quand` échouait sur #691). La coordination l'a poussé en avance rapide sur #691.

### Reprise du 26 décembre

#691 est sur `main` (`a613c75af`). La branche `feat/mob-16-5b-copies-projets` part de ce commit. Six commits y sont repris par cherry-pick :

| Ancien | Nouveau | Conflit |
|---|---|---|
| `219b7744d` | `f626e5988` | aucun |
| `4a5486ff0` | `37a4cf31b` | aucun |
| `619276eec` | `7a56b5833` | `i18n.js`, `rubriquesEnseignant.js`, `rubriques-enseignant.test.js` : les deux côtés gardés |
| `bc8cf9179` | `5b18d10e7` | aucun |
| `5e4596ab9` | `e0696e977` | aucun |
| `0ee8c6af6` | `64d0500c2` | `MOB-application.md` : les deux côtés gardés |

- Ordre des tuiles de « Enseigner » après la reprise : Mes classes, Quiz et jeux, Mes quiz, Formulaires, **Mes projets**. L'ordre entre les tuiles de L5 et « Mes projets » vient de la résolution du conflit.
- Les fichiers propres aux lots sont identiques à ceux que la coordination a relus. Seul `app/classes/[classe].jsx` diffère de l'ancienne branche, par ce que `main` y a ajouté.
- Documentation : tableau des fichiers de l'avenant (`ChampDate` repris, `choixDate.js`, fichiers créés qui manquaient), ligne du module.

### Correctif des livrables, 26 décembre

- **Défaut** (mineur, trouvé en lisant le code pour préparer R2) : un projet créé au téléphone n'a pas de mode de livrable, et l'application ne permet pas de le régler. « Voir les livrables » recevait un 404 et l'écran annonçait une panne.
- **Règle**, lue dans la fiche du projet et jamais d'après le 404, qui veut aussi dire « projet absent » :
  1. `type_livrable` présent : `null` affiche la phrase, une valeur affiche le bouton ;
  2. ni `type_livrable` ni `livrables` : la phrase. C'est ce qu'envoie le serveur pour un projet sans mode de livrable (`projetsFiliere.js:137-138`) ;
  3. `livrables` sans `type_livrable` (hors contrat) : le bouton reste.
- « Vous pouvez en demander sur le site. » ne s'ajoute que si le projet est gérable.
- **Pourquoi les tests ne l'avaient pas vu** : la fiche fictive de `projets-enseignant.test.js` ne suivait pas la vraie réponse. Elle n'avait ni `livrables` ni `type_livrable`, et servait pourtant des rendus. Elle suit maintenant le contrat.
- `projets/lire.js`, partagé avec l'étudiant, n'est pas modifié.

Fichiers écrits hors des dossiers de la mission, tous accordés par la coordination :

| Fichier | Raison |
|---|---|
| `mobile/src/app/classes/[classe].jsx` | Environ 5 lignes : onglet Devoirs, seulement si l'interrupteur est allumé. |
| `mobile/src/i18n.js` | Textes `devoirsEnseignant` et `projetsEnseignant`. |
| `mobile/__tests__/classes-fil.test.js` | Une ligne : `PartieDevoirs` simulé (accord de 12 h 05). |
| `mobile/src/app/apercu.jsx` | Sources `devoir-copie-etudiant` et `projet-rendu`. |
| `mobile/src/navigation/rubriquesEnseignant.js` | Tuile `projets`. |
| `mobile/__tests__/rubriques-enseignant.test.js` | Liste attendue avec `projets`. |
| `mobile/src/enseignant/choixDate.js` | Voir le plan. |

Interrupteurs : `DEVOIRS_FICHIER_ACTIFS` reste éteint dans le dépôt. Il ne s'allume que dans le dossier de travail, pour la recette, et ne se commite jamais.

## Vérifié

Lancés avec `node --require ./jest.esm-fix.js node_modules/jest/bin/jest.js --runInBand --runTestsByPath …`.

- **Lot 5a** : devoirs-enseignant et devoirs-enseignant-eteint passent (14 tests). classes-fil passe (13/13), ainsi qu'annonces-classe-enseignant et classes-supports-ecran.
- **Lot 5b et son correctif** : 14 suites, 90 tests passent. Elles comprennent les suites de règles, apercu, apercu-projet-reseau et qua-19-garde-mobile. devoirs-copie-apercu échoue sans le correctif (vérifié).
- **Projets** : projets-enseignant passe (12/12).
- **Source `projet-rendu`** : 6 tests passent, dont 2 qui échouent sans la source (vérifié en remettant `apercu.jsx` à l'état commité). Ils passent aussi avec les 8 suites de règles, apercu, apercu-projet-reseau et devoirs-copie-apercu : 65/65.
- **Délais dépassés** : sous la charge du poste, quelques premiers montages ont dépassé leur délai (classes-fil, couleurs-etat-ecrans, alertes-ecran, annonce-affiche, projets-enseignant). Ces suites passent quand on les relance seules.
- **Lint** : propre sur tous les fichiers source.
- **Reprise du 26 déc.** (sur `64d0500c2`, `--runInBand`) : 28 suites, 200 tests, tout passe du premier coup, sans délai dépassé. Elles couvrent devoirs, projets, aperçu, rubriques, classes-fil et les sept suites de règles (couleurs-etat, appuiPlacement, quand, echelle, textes-unslop, textes-humains, proprietes-logiques). `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- **Correctif des livrables, 26 déc.** : projets-enseignant, 3 tests échouent avec les textes seuls et les 16 passent avec le correctif ; le cas hors contrat passe dans les deux, comme voulu. Mêmes 28 suites que ci-dessus, en deux groupes (`--runInBand`) : 204 tests, tout passe. Lint propre sur les trois fichiers source, `verifier-neutre.mjs` aussi.
- **Pas encore fait** : la suite complète de Jest (laissée à la CI de la PR), et la recette sur l'émulateur (R2, au signal de la coordination).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Commenter un livrable de projet : aucune route du serveur ne le permet. | Remonte au chef : c'est un choix de produit, avec une route à créer côté serveur. | Ouverte |
| 2 | La reprise du téléchargement est abandonnée pour un livrable (effacement en fin de transfert). | Voulu par la coordination : rien d'un tiers ne reste à moitié sur le téléphone. | Close |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) :
  - MOB-16 lot 5a : fusionné (#691, `a613c75af`).
  - MOB-16 lot 5b : codé, relu, repris sur `feat/mob-16-5b-copies-projets` ; PR à ouvrir, recette à faire.
  - MOB-23 lot 4 : même branche, même état.
- Chantier MOB : la recette des lots 5a, 5b et 4 sur l'émulateur reste à faire.
- Danger : l'ancienne branche locale `feat/mob-16-5-devoirs-projets` est gardée et ne doit jamais être poussée (nom de #691, déjà fusionnée).

## Reste à faire, dans l'ordre

1. La coordination relit le SHA, pousse et ouvre la PR.
2. Recette R2 sur l'émulateur, **sur son signal seulement**, d'après `docs/plan/missions/mob-recettes-emulateur.md` (branche `doc/coordination-cursor-2026-12-24`) :
   - `DEVOIRS_FICHIER_ACTIFS` allumé dans le dossier seulement, jamais commité ;
   - données à créer et à remettre : `..\travaux-planner\hors-depot\recette-r2\donnees-demo.md` ; après la publication du projet, vérifier la phrase « Aucun livrable n'est demandé pour ce jalon. » avant de régler les livrables par l'API ;
   - énoncé et copie : l'application exige un lien https, le MinIO local est en http. Une modification locale de `enseignant/devoirs/fichiers.js` et `apercu/charge.js`, jamais commitée, accepte `http://10.0.2.2:9000/` (accord de la coordination). Ces deux ouvertures se notent « passées avec une modification locale » ; l'ouverture en https reste à voir sur l'installation d'essai ;
   - captures à 320 dp et à 200 % ;
   - retirer ma seule ligne de `..\travaux-planner\verrou-tests.txt` en rendant.
3. Retirer le dossier `mob-16-5a-correctif` : d'abord la jonction `mobile\node_modules`, puis `git worktree remove`.

## Commandes pour le chef de projet

La coordination s'en charge après sa relecture ; sinon :

```powershell
git -C "..\travaux-planner\mob-16-5-devoirs-projets" push -u origin feat/mob-16-5b-copies-projets
gh pr create --base main --head feat/mob-16-5b-copies-projets --title "MOB-16 5b et MOB-23 lot 4 : copies et notes des devoirs, projets de filière de l'enseignant" --fill
```

Ne pas pousser `feat/mob-16-5-devoirs-projets` depuis ce dossier.

## Prompt de reprise

```text
Tu reprends MOB-16 lot 5b et MOB-23 lot 4 (copies et notes des devoirs, projets de filière de l'enseignant) du chantier MOB,
sur la branche feat/mob-16-5b-copies-projets (créée depuis main à a613c75af, après la fusion de #691),
dans le dossier ..\travaux-planner\mob-16-5-devoirs-projets.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la mission docs/plan/missions/mob-16-l5-devoirs-projets.md,
l'avenant docs/conception/application/mob-16-5-devoirs-projets.md et cette fiche (docs/sessions/2026-12-25-feat-mob-16-5b-copies-projets.md).
Fait : 5a (fusionné, #691), 5b, projets, sources d'aperçu devoir-copie-etudiant et projet-rendu ; tout est relu et accepté par la coordination.
Les commits sont repris sur la branche neuve et l'avenant est corrigé.
Reste : PR ouverte par la coordination ; recette R2 sur l'émulateur, à son signal, sous le verrou (interrupteur allumé dans le dossier seulement, jamais commité) ; retrait du dossier mob-16-5a-correctif.
Questions en attente : commenter un livrable (pas de route du serveur, au chef).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur ;
Jest en --runInBand ; ne jamais pousser feat/mob-16-5-devoirs-projets (nom de #691).
```
