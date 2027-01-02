# EDT-09 · Lot P4 · Règles et ajouts — plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · bloc C · mission d'équipe du studio |
| Plans qu'il exécute | [avenant 1](edt-09-avenant-nos.md) (§ 4.5.5, § 4.6), visé par le chef le 21 déc. ; [avenant 2](edt-09-avenant-videos.md) (§ 8.5, § 12), visé par le chef le 25 déc. 2026 à 11 h 51 ; [MOT-13c](../moteur-planification/mot-13c-contraintes-ecran.md) (six modèles) |
| Branche | `feat/edt-09-p4-regles`, depuis `origin/main` (`9af441bb`) ; dossier `..\travaux-planner\edt-09-p4-regles` |
| Rédigé par | agent de Cursor, le 25 déc. 2026 |
| Taille | M, en deux PR |
| **Validé** | en attente du visa du coordinateur de VS Code (taille M, sans migration). Les questions de produit du § 7 restent au chef |

Ce document ne change pas les plans visés. Il dit ce que P4 livre, dans quel ordre, quels fichiers il écrit, et ce qu'il reste à trancher. Si ce document et les plans visés se contredisent, les plans visés l'emportent, puis `regles-interface.md`.

L'avenant 2 est visé sur `etude/edt-09-avenant-videos` (`1a40bc31`). Il n'est pas encore sur `origin/main` : ce plan le cite par cette branche.

## 1. Ce que livre P4, et quand il est fini

**P4 d'après l'avenant 2 (§ 8.5 et § 12)** : lecture locale des phrases, exemples par catégorie, carte de confirmation, fenêtre « L'emploi du temps suit vos règles », trois ajouts. Dossiers : `shared/planning/lecture-regles/` et `frontend/src/components/studio-planification/regles/`. Dépend de MOT-13c c1 et c2, et d'E7.

**Fini quand** (chaque point a son test, § 8) :

1. une phrase des six modèles, ou l'un des trois ajouts, est lue **sans IA**, pendant la frappe ; la ligne « Planner lit : … » dit ce qui a été compris **avant** tout enregistrement ;
2. un nom ambigu (deux enseignants « Diallo ») donne une question, jamais un choix silencieux ; une phrase non reconnue dit de construire avec un modèle ou d'envoyer à l'assistant ;
3. les exemples des six catégories sont écrits avec les noms de l'école ; un clic recopie l'exemple dans le champ ;
4. « Ajouter la règle » ouvre la carte de confirmation (Obligatoire ou Préférence, Revoir, Annuler, Confirmer) ;
5. après Confirmer, la fenêtre dit combien de séances sont touchées, montre la phrase-indicateur avant et après, liste les séances déplacées, et nomme une séance sans place ; Annuler ou Garder ; le résultat entre dans les changements, en groupe, « à vérifier » ;
6. la liste des règles existantes se lit en phrases, avec Modifier, Retirer, Retirées et À venir ;
7. les trois ajouts suivent l'avenant 1 (§ 4.6) : droits, cartes, « Demander au responsable pédagogique » si le compte n'a que le rôle 9 ;
8. aucun fichier commun de la piste S n'est écrit par P4 ; S2 branche l'onglet.

## 2. Ce qui existe (lu sur `origin/main`, `9af441bb`)

| Fait | Preuve |
|---|---|
| Six modèles : `plage_interdite`, `plage_a_eviter`, `moment_de_la_journee`, `plafond_par_jour`, `repartition`, `ensemble_ou_separe` | `backend/services/moteur/contraintes/gabarits.js` |
| `plage_interdite` et `plage_a_eviter` n'acceptent **pas** la cible `enseignant` | `gabarits.js` lignes 37 et 46 |
| Seul `plafond_par_jour` accepte `enseignant` parmi les modèles de plage ou de charge | `gabarits.js` ligne 68 |
| Les phrases des contraintes sont composées à la lecture, jamais stockées | `backend/services/moteur/contraintes/phrases.js` ; `frontend/src/components/configuration/phrases.js` |
| L'onglet « Règles de génération » crée et retire par brouillon, aperçu, puis application d'une version | `OngletRegles.jsx`, `configurationApi.js` (`POST /moteur/versions`) |
| MOT-13c c1 (modifier, à venir) et c2 (effet chiffré) ne sont **pas** dans le code : pas de `depuisLeServeur`, pas de route `a-venir`, pas d'`effetSurLePlanning` | recherche dans `backend/` et `frontend/src/components/configuration/` |
| Le reste de MOT-13c (plan du 7 déc.) est encore « à valider » | `docs/plan/modules/MOT-moteur.md` |
| Le lot du studio n'accepte que `objet: seance` et les types `deplacer`, `changer_salle`, `changer_enseignant` ; le reste reçoit 422 | `backend/services/planning/studio/lots.js` lignes 24 et 55-56 |
| E7 (`local.js`, groupe, marque « à vérifier ») n'est pas codé | le fichier prévu par EDT-09 § 9 n'existe pas |
| L'évaluateur partagé vit déjà dans `shared/planning/verdict/` ; le site l'importe en relatif | `frontend/src/components/studio-planification/lotStudio.js` ligne 6 |
| Les textes du studio sont dans `frontend/src/i18n/studioPlanification.{fr,en,ar}.js`, inscrits dans `i18n/index.js` | fichiers présents |
| `moteur.appliquer` est au directeur ; `planning.ecrire` au planificateur | `backend/services/habilitations/matrice.js` lignes 64 et 106 |
| Droits des ajouts : `planning.ecrire` pour une séance de plus ; rôle 4 **et** rôle 9 pour dédoubler et pour choisir l'enseignant | avenant 1, § 4.6 |

**Ce qui gêne**

1. L'exemple visé « M. Diallo n'enseigne pas le mardi matin » ne rentre dans aucun des six modèles tels qu'ils sont codés.
2. L'avenant 2 dit « une règle s'enregistre aussitôt » ; MOT-13c et ADM-02c passent par un brouillon et « Appliquer les règles ».
3. La phrase lue de l'avenant 2 porte des dates (« du 12 janv. au 30 juin ») ; une contrainte n'a que la date d'effet de sa version.
4. P4 dépend de c1, c2 et E7, absents de `main`.
5. Les cartes `groupe` et `enseignement` demandent d'étendre `lots.js` et `lotStudio.js`, hors des dossiers de P4.

## 3. Périmètre des fichiers

**P4 écrit seulement** :

| Dossier ou fichier | PR |
|---|---|
| `shared/planning/lecture-regles/` (fonctions pures et tests) | (a) |
| `frontend/src/components/studio-planification/regles/` | (b) |
| `frontend/src/i18n/studio-planification/regles.{fr,en,ar}.js` (dictionnaires du lot) | (b) |
| `frontend/tests/parcours/studio-planification-regles.spec.cjs` | (b) |
| ce plan, puis la fiche de session | étape 1 |

**P4 n'écrit pas** (piste S, intégrateur, ou autre lot) : `ZonesStudio.jsx`, `BandeauStudio.jsx`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `lotStudio.js`, `StudioPlanification.jsx`, `frontend/src/services/api.js`, `frontend/src/i18n/index.js`, `backend/services/planning/studio/lots.js`, `docs/plan/suivi.md`, le fichier du module. Un besoin dans l'un d'eux se **demande**.

Les composants de `frontend/src/components/configuration/` sont **importés**, pas modifiés.

## 4. Les deux PR

### PR (a) — lecture locale, sans IA

Fonctions pures, sans React, sans réseau. Entrée : la phrase tapée, le référentiel de l'école (noms et identifiants), la langue. Sortie : un des quatre états.

| État | Sortie |
|---|---|
| `reconnu` | `{ nature: 'regle', gabarit, cibles, parametres, natureContrainte }` ou `{ nature: 'ajout', ajout, cibles }` plus la phrase relue |
| `doute` | les candidats (même nom, ou même début de nom) et la question « lequel ? » |
| `incomplet` | pendant la frappe, tant qu'aucun modèle n'est sûr |
| `non_reconnu` | la phrase d'aide de l'avenant 2 |

Découpage visé (chaque fichier sous 150 lignes) : `index.js` (point d'entrée), `normaliser.js` (casse, accents, heures), `noms.js` (résolution et doute), un fichier par modèle, `ajouts.js`, `phrases-lues.js` (la ligne « Planner lit »).

Les codes des six modèles restent ceux de `gabarits.js`. P4 ne déplace pas ce fichier (il appartient au moteur).

Tests `node --test`, **un fichier par modèle**, plus un fichier pour les doutes de nom, plus un fichier pour les trois ajouts, plus un fichier pour « non reconnu ». Données fictives.

### PR (b) — onglet, exemples, confirmation, fenêtre, ajouts

L'onglet vit dans `regles/`. S2 le branche plus tard. En attendant, les tests montent l'onglet seul.

| Fichier visé | Rôle |
|---|---|
| `OngletReglesAjouts.jsx` | assemble le champ, la lecture, les boutons, les exemples, la liste |
| `ChampRegle.jsx` | le grand champ et la ligne « Planner lit » (`role="status"`) |
| `ExemplesRegles.jsx` | pastilles de catégories, recherche, liste |
| `CarteConfirmation.jsx` | Obligatoire / Préférence, Revoir, Annuler, Confirmer |
| `FenetreSuitRegles.jsx` | phrase-indicateur avant/après, Déplacées (n), Annuler, Garder |
| `ListeReglesStudio.jsx` | règles en phrases, Modifier, Retirer, Retirées, À venir |
| `AjoutsStudio.jsx` | les trois ajouts |
| `exemples.js` | fabrique les exemples avec les noms du référentiel |
| `lectureApi.js` | appels déjà présents (`lireContraintes`, `lireGabarits`, `verifierContraintes`, `appliquerBrouillon`) via `configurationApi.js`, sans toucher `api.js` |

« Construire avec un modèle » ouvre `AssistantContrainte` prérempli. « Saisie manuelle » ouvre le formulaire complet. « Envoyer à l'assistant » n'apparaît que si l'IA est active.

Textes en français, anglais et arabe. Une colonne sous 700 px. Pas la couleur seule : « Obligatoire » et « Préférence » sont des mots.

## 5. Données et migration

**Aucune migration.** Les règles restent des `ContrainteDeclaree`. Les ajouts restent des cartes du lot, une fois le contrat étendu par la piste S. T6 (campagne) est hors de P4 : migration 0133, visa du chef.

## 6. Sécurité, isolation, exigences

- Le serveur refait les contrôles à l'enregistrement (`POST /moteur/contraintes/verifier`, puis la version). La lecture locale n'écrit rien.
- Isolation : le référentiel lu est celui de l'école de la session.
- EP-4 : un refus garde sa raison. EP-11 : trois langues. EP-16 : aucun texte en dur. EP-18 : outil de la direction, sans téléphone d'élève. EP-19 : pas de bibliothèque nouvelle ; le poids ajouté sera mesuré dans la PR (b).
- Les motifs d'une campagne (T6) ne concernent pas P4.

## 7. Questions (chacune avec sa proposition)

Les questions 1 à 6 et 10 touchent le produit : elles vont au chef, par le coordinateur. Les autres, réversibles dans le lot, peuvent être tranchées par le coordinateur.

1. **Phrase d'un enseignant.** « M. Diallo n'enseigne pas le mardi matin » ne rentre dans aucun des six modèles (`plage_interdite` n'accepte pas `enseignant`). **Proposition** : la lecture locale la reconnaît comme une **disponibilité** (donnée déjà là), pas comme une contrainte MOT-13c ; l'enregistrement passe par le service des disponibilités, relu par l'équipe 6 si une route nouvelle est nécessaire. Les six modèles restent inchangés. Sinon, le chef dit quel modèle étendre (ce serait MOT, hors P4).

2. **« Une règle s'enregistre aussitôt ».** **Proposition** : Confirmer envoie une version (vérification à blanc, puis `POST /moteur/versions` avec `appliquer: true`), comme aujourd'hui, sans passer par l'écran de brouillon de la configuration. Un refus du serveur s'affiche, rien n'est écrit. Les séances déplacées attendent « Appliquer les changements ».

3. **Dates dans la phrase lue.** **Proposition** : la date d'effet est celle de la période du studio (début de période, ou aujourd'hui si la période a commencé). Une fin dite dans la phrase s'affiche comme la période, sans colonne nouvelle. Pas de date de fin en base (MOT-13c, question 3).

4. **Qui enregistre une règle depuis le studio.** **Proposition** : lecture pour `moteur.lire` ; enregistrement pour `moteur.appliquer` (directeur). Un planificateur sans ce droit voit la lecture et « Demander à la direction ». Les ajouts gardent les droits de l'avenant 1 § 4.6.

5. **Dépendances absentes (c1, c2, E7).** **Proposition** : la PR (a) commence dès le visa de ce plan. La PR (b) livre le champ, la lecture, les exemples et la carte dès que (a) est là ; Modifier, À venir, l'effet chiffré et le réajustement réel s'allument quand c1, c2 et E7 existent. D'ici là, la fenêtre dit que le réajustement attend E7, sans inventer de déplacements. Si le coordinateur préfère attendre c1, c2 et E7 avant toute PR (b), P4 s'arrête après (a).

6. **Cartes des trois ajouts.** `lots.js` refuse aujourd'hui `groupe` et `enseignement`. **Proposition** : P4 prépare les cartes dans `regles/` ; l'extension de `lots.js` et de `lotStudio.js` est demandée à la piste S (ou à E5 pour `placer`). P4 n'écrit pas ces fichiers. Sans cette extension, les ajouts restent visibles et disent que l'application du lot viendra avec la piste S.

7. **Même composant que la configuration** (avenant 1 § 4.5.5) **ou dossier `regles/`** (avenant 2 § 12). **Proposition** : dossier `regles/`, qui **importe** `AssistantContrainte`, les listes et `composerPhrase`. Aucune modification de `components/configuration/`.

8. **Dictionnaires.** **Proposition** : `frontend/src/i18n/studio-planification/regles.{fr,en,ar}.js`. L'inscription dans `i18n/index.js` est demandée à S2. Les tests importent les dictionnaires directement.

9. **Langues de la lecture locale.** **Proposition** : motifs en français, anglais et arabe dès la PR (a), pour ne pas relire deux fois. Les tests de doute de nom sont indépendants de la langue.

10. **Bouton « Envoyer à l'assistant ».** **Proposition** : absent tant que l'IA n'est pas active (pas de bouton éteint), comme l'avenant 1 pour le champ pendant l'essai.

11. **Phrase incomplète pendant la frappe.** **Proposition** : état `incomplet` sans message d'échec ; « ne reconnaît pas » seulement après Entrée, ou quand la phrase ne peut plus devenir un modèle connu.

12. **Deux PR, deux branches ?** **Proposition** : une seule branche `feat/edt-09-p4-regles` ; la PR (a) d'abord (lecture et tests) ; la PR (b) ensuite, au-dessus de (a). Le chef pousse chaque PR.

## 8. Tests

| Point | Test |
|---|---|
| PR (a), chaque modèle | phrases types reconnues ; paramètres et cibles exacts ; nature obligatoire ou préférence |
| PR (a), doute | deux homonymes → `doute` et la liste ; un seul nom → `reconnu` ; nom inconnu → `non_reconnu` ou `doute` selon le § 7 |
| PR (a), ajouts | les trois phrases d'ajout ; une phrase de règle n'est pas lue comme un ajout |
| PR (a), non reconnu | phrase hors modèles |
| PR (b) | unitaires des exemples (noms fictifs de l'école) ; carte ; fenêtre ; liste ; droits (bouton d'enregistrement absent sans `moteur.appliquer`) |
| PR (b), parcours | écrire une phrase, voir « Planner lit », confirmer ; doute de nom ; non reconnu ; un exemple recopié ; axe-core 1 280 px et 390 px ; `dir="rtl"` |

Lancement : `node --test` pour `shared/` ; Jest du site avec `--maxWorkers=2`, après avoir pris le verrou `..\travaux-planner\verrou-tests.txt`.

## 9. Étapes

1. Ce plan, déposé pour le visa. **Aucun code avant le visa.**
2. PR (a) : lecture locale et tests.
3. PR (b) : onglet et gestes, selon la réponse à la question 5.
4. Demande à S2 pour le branchement de l'onglet, des dictionnaires, et des cartes d'ajout.
5. Ensuite seulement : T6 puis T7 (campagne). T6 a une migration (0133) : visa du chef. L'équipe 6 relit d'abord les routes des disponibilités (`backend/routes/disponibiliteRoutes.js`).

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| La lecture lit mal une phrase | toujours afficher « Planner lit » avant d'enregistrer ; doute → question ; non reconnu → modèle ou assistant |
| Homonyme choisi en silence | interdit ; test dédié |
| Conflit avec la piste S | P4 n'écrit que ses dossiers |
| c1, c2 ou E7 en retard | question 5 |
| Retour arrière | retirer les dossiers de P4 ; aucune migration |

## 11. Hors périmètre

- Piste S (cadre, branchement des onglets, lot, E7).
- MOT-13c c1, c2, c3 (autres modèles).
- MOT-13d et le panneau de l'assistant (P6).
- T6, T7, T8 (campagne) : après P4 ; T6 au chef.
- Étendre `plage_interdite` à l'enseignant, sauf réponse contraire à la question 1.
