# Mission d'équipe · Studio de planification (EDT-09, avenant nOS, EDT-03, IAG-02)

| | |
|---|---|
| État | **ouverte** le 2026-12-21. Vague 1 : E1 (#589) et I1 (#590) fusionnées, EDT-03 en relecture (#592). **Vague 2 préparée le 22 déc.** (§ 9), elle part à la fusion d'EDT-03 |
| Demande du chef | 21 déc. 2026, vers 19 h 25 : « construisons le studio avec tout ce qu'il faut ; je branche DeepSeek pour tester la gestion, avant de mettre le modèle prévu » |
| Accord du chef | 21 déc., outil de questions : visas de la vision, d'EDT-09 et d'IAG-02 « tels quels » ; équipe Codex, Claude et Cursor ; assistant **en parallèle** du studio ; DeepSeek sur **données fictives seules** ([decisions.md](../decisions.md), 21 déc.) |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) et [IAG](../modules/IAG-ia.md) · bloc C, « la planification et son studio », rouvert par la demande du chef du 21 déc. |
| Plans | [vision](../../conception/emploi-du-temps/studio-planification.md) · [EDT-09](../../conception/emploi-du-temps/edt-09-studio-planification.md) · [avenant nOS](../../conception/emploi-du-temps/edt-09-avenant-nos.md) · [IAG-02](../../conception/ia/iag-02-assistant-planification.md) · EDT-03 (`docs/conception/emploi-du-temps/edt-03-explication-conflits.md`, sur sa branche) · MOT-13c (**pas encore visé**) |
| Taille | XL au total ; chaque étape est une PR de taille M au plus |

Règles de l'équipe : [equipe.md](../equipe.md). **Écart voulu avec son § 4** : le plan livre le studio **étape par étape, une PR par étape** (EDT-09, § 9). Il n'y a donc pas de branche d'intégration unique : chaque étape part de `origin/main` (ou de l'étape dont elle dépend), et le coordinateur la relit puis la fusionne à CI verte. Le tableau des propriétaires ci-dessous garantit que deux étapes en cours n'écrivent jamais le même fichier.

## 1. L'équipe

| Agent | Rôle | Modèle | Pourquoi |
|---|---|---|---|
| **Codex** (sans éditeur, `envoyer.ps1`) | membre, **voie serveur** : EDT-03, puis les étapes de serveur d'EDT-09 et d'IAG-02 | son modèle le plus fort, raisonnement élevé | solveur, transactions, droits : le plus lourd |
| **Session Claude « studio »** (à ouvrir par le chef, VS Code) | **intégratrice** des fichiers communs, **voie écrans** et premières étapes sans dépendance | Claude Opus 5.5 (ou Fable 5.2) | fichiers communs, module partagé, écrans d'après les maquettes |
| **Agent de Cursor** (sans éditeur) | **relecteur croisé** de chaque PR, puis recette des parcours | son modèle le plus fort | regard indépendant avant la relecture du coordinateur |
| **Coordinateur** | découpe, envoie, relit, fusionne à CI verte | — | — |

**EDT-03** quitte la mission de l'ami du chef (`edt-02a-edt-03-ami-du-chef.md`, lot 2, jamais lancé) : réattribution décidée par le chef le 21 déc. Rien n'avait été codé (la branche ne porte que le plan et `9adc1022`, point de départ).

## 2. Ordre des étapes

Ordre visé (avenant, § 9), préalables compris :

**EDT-03** → 1, 2, 9, 3, 4, **N-a**, 7, 5, 6, **N-b**, MOT-13c c1 et c2, **N-c**, G1, G2, G3, **N-d**, **N-e**, report avec groupe (IAG-02), **N-f** ; puis l'essai ; E8 quand MOT-14 E4 est fusionnée.

**IAG-02 en parallèle** (décision du chef) : I1 (contrat des données, sans dépendance), I2 **après E1 et E2** (plan d'IAG-02, § 9 ; la fiche disait « après E1 », corrigé le 22 déc.), I3 après I2 (premier panneau : **c'est là que DeepSeek se teste**), I4 après E3 et E4, I5 après E3 et E7, puis I6 à I10.

**Décision du coordinateur (structure, réversible)** : l'étape **E1 d'EDT-09** commence **avant** la fusion d'EDT-03. Elle ne crée que des tests de caractérisation et un module pur (`shared/planning/verdict/`), sans modifier aucun fichier existant ni utiliser les raisons d'EDT-03. **E2**, qui affiche les raisons, attend EDT-03.

## 3. Vague 1 : les lots et leurs fichiers

| Lot | Agent | Branche (depuis) | Dossier | Fichiers à lui |
|---|---|---|---|---|
| **A. EDT-03, étapes 1 et 2** (catalogue des motifs, preuves, contrat de lecture, serveur et solveur) | Codex | `feat/edt-03-explication-conflits` (depuis `9adc1022`, puis fusion de `origin/main`) | `edt-03-codex` | ceux du § 5 du plan d'EDT-03 pour ses étapes 1 et 2 : `solver/` (rest, moteur, tests), `backend/services/generation/timefold/`, `backend/services/moteur/{valeurs/validation,contraintes/avantGeneration}.js`, `backend/services/planning/{affectationRules,seances,explicationsConflits,violationsAffectation}.js`, `backend/routes/{conflitRoutes,generationAutomatiqueRoutes}.js`, `backend/controllers/generationAutomatiqueController.js`, `solver/.../ContraintesEmploiDuTemps.java` (justification du trajet seulement, 21 déc.) et leurs tests ; **aucun fichier de `frontend/`** (les écrans, étape 3, viennent en vague 2) |
| **B. EDT-09, étape 1** (caractérisation, module partagé, `semaine.js`, banc) | session Claude | `feat/edt-09-e1-verdict` (depuis `origin/main`) | `edt-09-e1` | `shared/planning/verdict/`, `backend/tests/studio-planification/`, `backend/services/planning/studio/semaine.js`, `bench/studio/` ; **fichiers nouveaux seulement** : la refonte de `validerAffectation` (`affectationRules.js`) attend la fusion d'EDT-03, qui modifie ce fichier |
| **C. IAG-02, étape 1** (contrat des données, pseudonymisation, envois déclarés, client simulé) | session Claude, **après B** | `feat/iag-02-i1-contrat-donnees` (depuis `origin/main`) | `iag-02-i1` | `backend/services/assistantPlanification/` (nouveau, dossier du plan ; corrigé le 21 déc.), `backend/tests/assistantPlanification/`, sa section dans `docs/envois-sortants.md` (liste d'EP-13), sa ligne dans `docs/conformite/registre-traitements.md`, `backend/services/journalSecurite.js` pour les trois événements du plan seulement |

**Personne ne touche dans la vague 1** : `backend/services/ia/client.js` (DeepSeek passe par ses réglages, sans code) ; `frontend/src/services/api.js`, l'index des traductions, l'enregistrement des routes (`backend/app.js` ou équivalent), les fichiers des modules EDT et IAG, `suivi.md`. Un besoin sur un de ces fichiers passe par le coordinateur.

**Recouvrement réglé** : EDT-03 modifie `affectationRules.js` et `seances.js` ; ces fichiers sont **au lot A** jusqu'à sa fusion. Les tests de caractérisation du lot B lisent `validerAffectation` sans la modifier ; si EDT-03 change son comportement, le lot B refait ses tests sur `main` après la fusion.

## 4. Les rendez-vous

| Rendez-vous | Qui | Quoi |
|---|---|---|
| **R-A1** | Codex | EDT-03 étape 1 : écarts entre les champs du solveur et ceux du plan. **Tout écart est une question avant le code** |
| **R-A2** | Codex | EDT-03 étape 2 commitée, tests verts, coût du diagnostic mesuré ; **budget de calcul : question au chef** |
| **R-B1** | session Claude | E1 : tests de caractérisation (verts sur le code actuel) et parité du module ; mesure du verdict (seuil 400 ms au 95ᵉ centile) |
| **R-C1** | session Claude | I1 : test « aucun nom d'étudiant ne part », documents piégés, phrase du contrat pour le chef |
| **Relecture** | Cursor, puis coordinateur | à chaque rendez-vous de fin d'étape : relecture croisée de Cursor, puis `relecture-branche`, puis fusion à CI verte |

Après la vague 1 : **vague 2** (§ 9) = suite d'E1 et E2 (écrans en lecture, session Claude), E9 (lectures de l'enseignant, Codex), puis I2 (**session Claude**, chef, 22 déc. ; la fiche disait Codex). La fiche est mise à jour avant chaque vague.

## 5. DeepSeek pour les essais de l'assistant

- Réglages seulement, sur le poste ou sur une installation de **données fictives** : `IA_FOURNISSEUR=openai-compatible`, `IA_URL` (adresse de l'API de DeepSeek), `IA_MODELE` (nom du modèle de DeepSeek), `IA_CLE` (clé du chef, **jamais dans le dépôt ni dans une boîte**).
- **Jamais** sur l'installation d'essai du studio (N-f), qui copie le référentiel de l'école, ni en production. Le modèle prévu par QJE-07 le remplace avant tout essai avec les planificateurs.
- Utile à partir de **I3** (premier panneau). Avant, I1 et I2 n'appellent qu'un client simulé.

## 6. Ce qui reste au chef

- Le **visa de MOT-13c** et sa **question 12** (modèles de contraintes), avant les étapes c1 et c2.
- Le **budget de calcul** du diagnostic d'EDT-03 (au rendez-vous R-A2).
- Les **trois migrations** de l'avenant (verrou, notes et signets, report avec groupe) sont acceptées ; leurs numéros se réservent auprès du coordinateur à l'étape qui les écrit (E5, N-d, I-report).

## 7. Prompts

### Codex (boîte, lot A)

```text
Mission d'équipe : studio de planification, lot A (EDT-03, étapes 1 et 2).
Lis AGENTS.md, docs/plan/equipe.md, puis docs/plan/missions/studio-planification-equipe.md (branche
doc/coordination-2026-12-14-soir) et le plan docs/conception/emploi-du-temps/edt-03-explication-conflits.md
(branche feat/edt-03-explication-conflits, visé par le chef le 5 déc.).
Dossier edt-03-codex, branche feat/edt-03-explication-conflits depuis 9adc1022 ; fusionne origin/main sans rebase.
Étape 1 : compare les champs que le solveur livre vraiment à ceux du plan ; tout écart est une question, avant le code.
Étape 2 seulement s'il n'y a pas d'écart : catalogue des motifs, preuves, contrat de lecture, tests du solveur et du serveur ;
mesure le coût du diagnostic et arrête-toi là pour la relecture.
Tes fichiers : § 3 de la fiche, lot A. Aucun fichier de frontend/, ni de shared/, ni suivi.md. Pas de push.
Rapport dans sortie/ au format de equipe.md, § 7. Aucun co-auteur dans les commits.
```

### Session Claude « studio » (prompt à coller par le chef)

```text
Tu travailles sur Planner, mission d'équipe « studio de planification » : tu es l'intégratrice des fichiers communs
et tu tiens la voie des écrans. Lis AGENTS.md (RI-60 au point 8), docs/plan/README.md, docs/plan/equipe.md, puis
docs/plan/missions/studio-planification-equipe.md (branche doc/coordination-2026-12-14-soir), le plan d'EDT-09
(docs/conception/emploi-du-temps/edt-09-studio-planification.md, § 5 et § 9) et son avenant (edt-09-avenant-nos.md).
Les trois plans sont visés par le chef le 21 déc.
Ton premier lot est le lot B : EDT-09, étape 1. Branche feat/edt-09-e1-verdict depuis origin/main, dossier
..\travaux-planner\edt-09-e1. Commence par le « plus petit premier pas » du § 9 (tests de caractérisation de
validerAffectation, puis shared/planning/verdict), fichiers nouveaux seulement : affectationRules.js est au lot A (EDT-03)
jusqu'à sa fusion. Si un test échoue sur le code actuel, arrête-toi : le plan se corrige.
Ensuite le lot C (IAG-02, étape 1), sur sa branche, après le rapport de R-B1.
Tes fichiers : § 3 de la fiche. Rends compte au coordinateur à chaque rendez-vous (equipe.md, § 7).
Pas de push, aucun co-auteur, fiche de session à la fin de chaque étape.
```

### Agent de Cursor

Rien dans la vague 1 avant la première fin d'étape : il reçoit alors la relecture croisée de la branche, par sa boîte.

## 8. Code d'écran : les guides du web moderne (chef, 21 déc.)

Règle pour **tout agent** (session Claude, Codex, agent de Cursor) dès qu'une étape écrit dans `frontend/` (HTML, CSS, JavaScript du navigateur) :

1. **Avant d'écrire le code d'un écran**, l'agent lit les guides du web moderne qui s'appliquent : le guide de la discipline (accessibilité, CSS, HTML, JavaScript, formulaires, performance, sécurité), puis celui du cas (glisser, dialogue, popover, focus, tableau, mouvement réduit, annonce d'un état…).
   - **Session Claude** : skill `modern-web-guidance` (recherche, puis `retrieve`).
   - **Codex et agent de Cursor** : copie locale, hors du dépôt, `travaux-planner\references-design\modern-web-guidance\` : `INDEX.md` (un guide par ligne), puis les fichiers de `guides\`. Le bac à sable de Codex n'a pas de réseau : il ne lance pas `npx`.
2. **Ordre de priorité** : le plan visé, puis `docs/plan/regles-interface.md` (RI-01 à RI-60), puis `DESIGN.md`, puis les guides. Un guide qui contredit une règle de Planner ne s'applique pas ; **un désaccord est une question au coordinateur**, jamais un choix seul. Pas de nouvelle dépendance (polyfill compris) sans l'accord du chef.
3. **Rapport de fin d'étape** : une ligne « Guides du web moderne : <guides lus> ; appliqués ; écarts et leur raison ».
4. **Relecture** : Cursor (relecture croisée) et le coordinateur vérifient cette ligne et l'application des guides cités, en plus de la grille du § 9 de `regles-interface.md`.

Le code du serveur, les scripts et les tests n'en relèvent pas.

## 9. Vague 2 (préparée le 22 déc.)

**Départ : à la fusion d'EDT-03 (#592).** **Lancée le 22 déc. à 13 h 35** : EDT-03 fusionné (`fc1cd1cb`), `main` à `91b2acc4` ; E9 remis à Codex (dossier `edt-09-e9`) ; D1 remis à la session « studio » par le chef. Chaque lot part d'`origin/main` après cette fusion. `affectationRules.js`, `seances.js` et `violationsAffectation.js` quittent alors le lot A.

| Lot | Agent | Branche (depuis `origin/main`) | Fichiers à lui |
|---|---|---|---|
| **D1. Suite d'E1** : tous les codes de `validerAffectation` dans le module partagé, refonte de `validerAffectation` qui l'appelle, **découpage d'`affectationRules.js` sous 300 lignes** (380 après EDT-03), puis les trois points de #589 sur `semaine.js` (enseignements de toute l'école ou de la pose, `semaine.js:126-128` ; co-enseignants et groupes dans le numéro de version, `:31-36` ; grille calculée par tâches de 50 ms au plus, en E2) | session Claude « studio » | `feat/edt-09-e1b-refonte-validation` | `shared/planning/verdict/`, `backend/services/planning/{affectationRules,violationsAffectation}.js` et les fichiers qu'en sort le découpage, `backend/services/planning/studio/semaine.js`, `backend/tests/studio-planification/`, `bench/studio/` |
| **D2. E2, écrans en lecture**, d'après le plan de travail #593 (réponses ci-dessous) | session Claude « studio », **après D1** | `feat/edt-09-e2-lecture` | ceux du § 5 de #593 : route de lecture (`studioPlanificationController.js`, `studioPlanificationRoutes.js`, `studio/libelles.js`), `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx`, `frontend/src/components/studio-planification/`, `frontend/src/i18n/studioPlanification.{fr,en,ar}.js`, **`frontend/src/i18n/planification/explications.{fr,en,ar}.js`** (créés par E2, repris par l'étape 3 d'EDT-03), le parcours ; **fichiers communs rouverts pour ce lot seul** : `App.jsx`, le menu, `i18n/index.js`, `services/api.js`, l'enregistrement des routes du serveur |
| **E. E9, lectures de l'enseignant et notification à la publication** | Codex (boîte), après le raccordement du budget d'EDT-03 | `feat/edt-09-e9-lectures-enseignant` | `backend/services/planning/seancesDeLEnseignant.js` (créé) ; les lectures du § 4 du plan d'EDT-09 (`ics.js`, `mesClasses.js`, `appel.js`, `horsLigne.js`, `rappelAppel.js`, `lancement.js`, `sessions.js`, `parties.js`, `lienVisio.js` et la lecture de l'écran de l'enseignant) ; `backend/controllers/affectationController.js` (**`createAffectation` seul**, décision B) ; `backend/services/calendrier/envoiEdt.js` (un message par enseignant sur `publierEdtDuMois`) ; leurs tests, dont `backend/tests/studio-planification/lecturesEnseignant*.test.js`. **Aucun** fichier de D1 ou D2, ni `seances.js`, ni `frontend/`, ni l'enregistrement des routes : un besoin est une question |
| **F. IAG-02 I2, cache et lecture d'un périmètre** (nom corrigé le 23 déc. d'après le plan d'IAG-02, § 9 ; l'indisponibilité est l'étape 6) | session Claude « studio », **après la fusion d'E2** (plan d'IAG-02, § 9) | `feat/iag-02-i2-cache` | `backend/services/assistantPlanification/{cache,perimetre}.js`, `backend/tests/assistantPlanification/` ; fiche complétée avant son départ |

**Codex, dans l'ordre** : (1) raccordement du budget d'EDT-03 sur #592 ; (2) E9 ; (3) `fix/mot-noyau-td-distance` (plan court, puis test de régression avec `problemeDiagnostic(100, 15, true)`). **Cursor** : relecture croisée de chaque PR. **Étape 3 d'EDT-03** (brancher les écrans existants) : pas encore attribuée.

**E9 avant E3** (plan d'EDT-09, § 9) : aucun code d'« Appliquer » tant qu'E9 n'est pas fusionnée.

### Réponses du coordinateur au plan de travail d'E2 (#593, 22 déc.)

1. Emplacement accepté (`doc/edt-09-e2-plan-travail`) ; le plan est relu, il fusionne avec la vague 2.
2. **Oui** : la suite d'E1 (lot D1) passe avant le code d'E2, en PR à part.
3. Le navigateur lit les **clés** (`code`, clé de solution) dans la réponse ; les **textes** vont dans `frontend/src/i18n/planification/explications.{fr,en,ar}.js`, créés par E2 (lot D2), avec un test qui vérifie les mêmes codes et les mêmes clés que `CATALOGUE_MOTIFS`. L'arabe est ajouté par E2. Le catalogue du serveur ne change pas en vague 2.
3 bis. Accepté : texte du catalogue et ressource nommée ; la proposition calculée vient avec N-b.
4. Accepté : bloc `libelles` à part, noms seulement.
5. Accepté : E2 écrit la route de lecture.
6. Accepté : bandeau, grille et barre d'état, sans commande éteinte.
7. Accepté : E2 livre la navigation, E4 le déplacement.
8. Accepté : si l'essai du pas 0 échoue, rapport au coordinateur avant tout écran (la question 20 remonte au chef).
9. Accepté : le plan l'emporte, trois régions au plus.
10. Accepté : `aria-busy`, puis une annonce du résultat ; la ligne du plan d'EDT-09 se corrige dans la PR d'E2.
11. Accepté : aucun polyfill, aucune dépendance nouvelle.
12. Accepté : Chrome, processeur ralenti six fois, réseau « Slow 3G », par Playwright, pour toutes les étapes du studio.
13. **Chef, 22 déc. vers 10 h 57** : l'entrée de menu est pour le planificateur, la direction et l'observateur ; la route reste sous `planning.lire`.
14. Accepté : chemin du plan.
15. Oui, pour le lot D2 seul (tableau ci-dessus).

## 10. Vague 3 (23 déc., après le visa de #604)

**#604 visée par le chef** (23 déc., 1 h 33) avec toutes ses propositions. **D1 (#599) relue : prête** (caractérisation qui mord, 268 tests du studio relancés, CI verte du 22 déc.) ; à fusionner par le chef, après le correctif d'audit du site.

| Lot | Agent | Branche | Fichiers à lui |
|---|---|---|---|
| **P. Report de #604 dans les plans** (conception seule) | session Claude à ouvrir par le chef | `doc/edt-09-avenant-604`, depuis `origin/main` | `docs/conception/emploi-du-temps/edt-09-avenant-nos.md` (§ 4.7 : nature `ignore` ; § 9 : N-g et les ajouts M1 à M6 dans leurs étapes ; routes du § 5.8 de l'étude), `docs/plan/modules/EDT-emploi-du-temps.md` (D1 livrée), sa fiche de session. **Pas** `edt-09-studio-planification.md` : il est à E2 (ligne 10) ; l'ordre du § 6 de l'étude s'y reporte dans la PR d'E2 |
| **D2. E2, écrans en lecture** | **session d'E2** (chef, 23 déc. : elle prend D2 à la place de la session « studio ») | `feat/edt-09-e2-lecture`, **au-dessus de D1** (`a2bffb97`), PR après la fusion de D1 | ceux du § 9, plus l'avenant § 11 du plan de travail (jeu complet) ; fichiers hors du lot acceptés le 23 déc. : `capaciteSalle.js` et `moteur/contraintes/place.js` (réexports), `plagesDeLaSeance.js` (appelle le module partagé), `tests/utils/explicationsPlanification.test.js` (EDT-03, « plages » ajouté) ; `edt-09-studio-planification.md` (ligne 10 et ordre du § 6 de l'étude de #604) |
| **E. E9** | Codex, **après MOB-22** (avenant CV, T-25, photo) | `feat/edt-09-e9-lectures-enseignant` | inchangé (§ 9) |

Réponses du coordinateur aux questions de D1 : (1) `2763f803` gardé ; (2) proposition retenue, à E2 ; (3) accepté ; (4) jugé sur la mesure Chrome d'E2 ; (5) le lot P reporte la ligne du module.
