# EDT-09 · Parcours de publication après E9 · plan court

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · correctif de test, suite de l'étape 9 |
| Branche | `fix/edt-09-parcours-publication`, depuis `origin/main` (`1bdc83d6`) |
| Rédigé par | agent de Cursor (Grok 4.7), le 23 décembre 2026 |
| Taille | S |
| **Validé** | par le coordinateur le 23 décembre 2026 à 14 h 44 (correctif de test S, sans code de l'application) : réponses 1 à 4 selon les propositions, avec les précisions V1 à V3 du § 12 |

Aucun code de l'application. Le parcours `frontend/tests/parcours/publication.spec.cjs` décrit encore la règle du 21 octobre. L'étape 9 (#626) applique la décision B du 7 décembre : une création sur un mois publié est publiée aussitôt. Le test échoue, le code fait ce qui est décidé.

## 1. Objet et critère de « terminé »

Le parcours « Parcours de démonstration » redevient vert sur `publication.spec.cjs`. Il vérifie deux règles distinctes :

1. Une séance créée par `POST /api/affectations` dans un mois déjà publié est vue aussitôt par l'étudiante. Sa suppression aussi.
2. Un changement en masse reste invisible jusqu'à « Publier les changements ». L'alerte « Changements non publiés », le bouton de la classe, le dialogue et le message « Les étudiants voient la version à jour. » restent couverts.

La preuve est la CI des parcours, lancée par le coordinateur. Cette session ne lance pas Playwright.

## 2. Ce qui existe

Le test actuel (`publication.spec.cjs`, lignes 31 à 64) :

- commente une copie en masse, puis crée une séance le 25 janvier 2027 par `POST /api/affectations` (lignes 38 à 48) ;
- exige que l'étudiante ne voie pas encore cette séance (ligne 49) : c'est l'échec sur `main` ;
- ouvre l'EDT du mois, clique « Publier les changements », confirme, lit « Les étudiants voient la version à jour. » (lignes 52 à 57) ;
- supprime la séance et vérifie qu'elle disparaît aussitôt (lignes 60 à 64).

Côté serveur :

- `createAffectation` appelle `publierNouvelleSeance` (`affectationController.js`, lignes 101 à 123 ; `publicationCreation.js`) ;
- `deleteAffectation` publie déjà la suppression (`affectationController.js`, lignes 162 à 177 ; `seances.js`, ligne 202) ;
- un changement en masse (génération, import, préparation) n'appelle pas `publierSeance` (`versionPubliee.js`, lignes 8 à 14 ; `deploiement.js`, ligne 173) ;
- l'écran « EDT du mois » montre l'alerte, la puce de classe et le bouton (`PublicationMois.jsx`, lignes 41 à 57).

La préparation publie janvier 2027 de la classe des parcours, avec la séance fixe du 4 janvier (`donnees.mjs`, lignes 88 à 93). Les parcours passent un par un sur la même base (`playwright.parcours.config.cjs`, lignes 30 à 32). `report.spec.cjs` déplace ensuite la séance fixe vers le 11, puis le 18 janvier.

Ce que le code offre pour un changement en masse :

| Moyen | Dans le code | Simple pour ce parcours |
|---|---|---|
| Copie d'une semaine ou d'une séance | aucune route dans `affectationRoutes.js`, aucun écran | non |
| Import d'emploi du temps | aucun import de séances ; les imports existants portent sur les personnes, les salles et les quiz | non |
| Génération | `generation.spec.cjs` lance déjà le solveur (240 s) sur la filière GEN ; les mois GEN ne sont pas publiés dans `donneesGeneration.mjs` ; après génération, l'écran proposerait « Publier et envoyer », pas « Publier les changements » | non |

Le moyen simple est celui des tests d'intégration (`monEdt.test.js`, lignes 79 à 87 ; `agenda.test.js`, lignes 142 à 147) : écrire une séance en base après la publication du mois, sans mettre à jour `EnvoiEdt`.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Préparer le changement en masse dans `donnees.mjs`, plutôt que par copie, import ou génération ? | **oui** : après la publication de janvier, créer une séance le 25 janvier 2027, même cours, même classe, même enseignante, même salle, même créneau du lundi 9 h, sans toucher `EnvoiEdt`. Exporter son identifiant sous `seanceNonPubliee`. | | oui |
| 2 | Couper le fichier en deux tests, dans cet ordre : d'abord le changement en masse, ensuite la création et la suppression ponctuelles ? | **oui**, en mode série. La séance préparée occupe le 25 janvier. Le premier test la publie, puis la supprime, pour libérer ce lundi. Le second test crée alors sa séance le 25 janvier, comme aujourd'hui. | | oui |
| 3 | Après la création ponctuelle, vérifier aussi que l'alerte « Changements non publiés » est absente ? | **oui**. Cela fige la décision B sur l'écran, en plus de la lecture de l'étudiante. | | non |
| 4 | Toucher un fichier de l'application, ou `docs/plan/suivi.md` ? | **non**. Le test, et si besoin `donnees.mjs`. La fiche de session à la livraison du code. | | oui |

## 4. Solution

Deux tests dans `publication.spec.cjs`. Aucun changement dans `frontend/src/` ni `backend/`.

**Test 1. Un changement en masse attend « Publier les changements ».**

1. L'étudiante ne voit pas `seanceNonPubliee` dans l'EDT de janvier.
2. L'administration ouvre `/emploi-du-temps/mensuel?groupe=<id>&mois=2027-01`.
3. L'alerte « Changements non publiés » est visible, avec la puce `<classe> · 1 changement`.
4. Clic sur « Publier les changements », puis confirmation dans le dialogue.
5. Le message « Les étudiants voient la version à jour. » s'affiche.
6. L'étudiante voit alors `seanceNonPubliee`.
7. L'administration supprime cette séance par `DELETE /api/affectations/:id`, pour libérer le 25 janvier avant le test suivant et avant `report.spec.cjs`.

**Test 2. Une création et une suppression ponctuelles se voient aussitôt.**

1. L'administration crée une séance le 25 janvier 2027 par `POST /api/affectations`, en recopiant cours, classe, enseignante, salle et créneau de la séance fixe du 4 janvier.
2. L'étudiante voit cette séance tout de suite.
3. L'administration ouvre l'EDT du mois : l'alerte « Changements non publiés » est absente, et « Les étudiants voient la version à jour. » est visible.
4. L'administration supprime la séance. L'étudiante ne la voit plus.
5. Après rechargement, « Les étudiants voient la version à jour. » reste visible.

Les aides actuelles restent : `envoyer`, `seancesVues`, deux contextes de navigateur, lecture de la séance fixe. Le commentaire d'en-tête du fichier décrit les deux règles.

```mermaid
sequenceDiagram
    participant D as donnees.mjs
    participant A as Administration
    participant E as Étudiante
    D->>D: publie janvier, puis écrit une séance sans EnvoiEdt
    E->>E: ne voit pas cette séance
    A->>A: Publier les changements
    E->>E: voit la séance
    A->>A: supprime la séance préparée
    A->>A: POST d'une séance le 25 janvier
    E->>E: voit la séance aussitôt
    A->>A: DELETE de cette séance
    E->>E: ne la voit plus
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/emploi-du-temps/edt-09-parcours-publication.md` | créé | ce plan | plan court |
| `frontend/tests/parcours/publication.spec.cjs` | modifié | les deux tests | moins de 120 lignes |
| `frontend/tests/parcours/donnees.mjs` | modifié | séance du 25 janvier écrite après publication ; champ `seanceNonPubliee` | le fichier a 129 lignes, rester sous 150 |
| `docs/sessions/2026-12-23-fix-edt-09-parcours-publication.md` | créé | fiche, après le code | modèle |

Rien dans `frontend/src/`, `backend/`, `shared/` ni `docs/plan/suivi.md`. Les autres parcours ne lisent pas `seanceNonPubliee`.

## 6. Données et migration

Aucune table nouvelle, aucune migration. La séance préparée vit seulement dans la base jetable des parcours.

## 7. Sécurité, isolation et exigences produit

Aucun droit nouveau. Les lectures de l'étudiante restent celles de son groupe. EP-9 : les parcours doivent rester verts avant une mise en ligne. EP-16 : aucun texte d'écran n'est ajouté.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M8 | [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | le parcours de publication redevient une preuve avant mise en ligne |
| EP-9 | [README.md](../../plan/README.md), § 6 | appliquée | même raison |

Public visé d'abord : le supérieur, bloc C. Le parcours reste neutre pour les autres profils.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : correctif de test, aucun écran nouveau | aucun |
| **B. Connexion lente ou coupée** | sans objet : aucun poids d'écran ajouté | aucun |
| **C. Ce qu'a l'école** | sans objet : le test lit l'écran d'administration déjà en place | parcours, en CI |

## 8. Tests

- `publication.spec.cjs` : les deux tests du § 4. Le coordinateur les lance. Cette session ne lance pas Playwright.
- ESLint sur les deux fichiers de test, après le code.
- `node scripts/verifier-sensible.mjs` avant chaque commit.

## 9. Étapes de livraison

1. Ce plan, commité seul. Arrêt jusqu'au « validé » du coordinateur.
2. `donnees.mjs`, puis `publication.spec.cjs`, un commit par fichier.
3. ESLint. Fiche de session. Rapport dans la boîte.

## 10. Risques et retour arrière

Si le premier test s'arrête avant la suppression, le second trouve le 25 janvier occupé. Le mode série évite d'enchaîner. `report.spec.cjs` a besoin du 25 janvier libre : la suppression en fin de test 1 et de test 2 le rend.

Retour arrière : restaurer les deux fichiers de test depuis `main`.

## 11. Hors périmètre

Le studio, la génération, l'import, la copie, les textes de `PublicationMois.jsx`, le code de publication d'E9.

## 12. Précisions du visa (coordinateur, 23 décembre 2026)

- **V1. Les autres parcours.** La séance préparée est en base dès le départ, donc pour tous les parcours qui passent avant `publication.spec.cjs`. Avant de coder, relire ceux qui lisent janvier 2027 ou l'EDT du mois (`affectations`, `annees`, `iiia`, `report`, `reservations`, et tout autre que la recherche fera apparaître) : un comptage de séances, une alerte « Changements non publiés » attendue absente, une salle, un enseignant ou un créneau du lundi 25 janvier pris. Dire dans la fiche, pour chacun, s'il est touché. Si l'un l'est, choisir une autre date ou un autre créneau libres pour la séance préparée (dans le test 2, la création ponctuelle garde le 25 janvier), et le noter.
- **V2. Nettoyage.** La suppression de fin du test 1 et du test 2 a lieu même quand une vérification échoue (`try`/`finally`), pour que `report.spec.cjs` trouve le 25 janvier libre.
- **V3. Réponse 3.** L'absence de l'alerte après la création ponctuelle se vérifie quand la page est chargée, par exemple une fois « Les étudiants voient la version à jour. » affiché, et non dès l'ouverture.
