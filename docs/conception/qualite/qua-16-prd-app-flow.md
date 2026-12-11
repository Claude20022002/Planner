# QUA-16 · PRD par rôle, app flow, design brief et feuille de route — conception

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | [qua-16-17-prd-conformite.md](../../plan/missions/qua-16-17-prd-conformite.md) (branche `doc/coordination-2026-12-11`, pas encore sur `main` le 11 déc.) |
| Branche | `doc/qua-16-prd-app-flow`, depuis `origin/main` à `b0bf708a` (11 déc., 0 h 30 UTC) |
| Rédigé par | Claude Code (Opus 5.5 : Fable 5.2 n'était pas disponible dans cette session), le 2026-12-11 |
| **Validé** | **par Claude20022002 le 2026-12-11** (outil de questions) : questions 1 à 14 telles que proposées |

## 1. Objet et critère de « terminé »

Quatre documents, sans code. Ils décrivent le produit **tel qu'il est sur `main`**, rôle par rôle, et ce qui reste pour le pilote. Ils n'inventent ni fonction ni choix de produit : ce qui manque devient une question numérotée, avec sa proposition.

| Lot | Document | Terminé quand |
|---|---|---|
| QUA-16a | `docs/plan/prd-par-role.md` | chacun des **douze rôles** d'ADM-01 (§ 4.1, avenant du 6 déc.) a son chapitre : chaque fonction qu'il touche, avec son identifiant, son droit nommé, sa plateforme, son état réel et sa source ; puis les fonctions sans rôle et les rôles sans fonction |
| QUA-16b | `docs/plan/app-flow.md` | les écrans et leurs enchaînements du site et de l'application, en diagrammes mermaid : entrée, navigation par rôle, liens des alertes, états vides, d'erreur et hors ligne ; l'application telle qu'elle est sur `main`, la version C (#457) signalée à part |
| QUA-16c | `docs/plan/design-brief.md` | deux pages au plus : pour qui, le ton, ce qui est interdit, comment vérifier ; chaque point renvoie à sa source sans la recopier |
| QUA-16c | `docs/plan/feuille-de-route.md` | réécrite : blocs A à E (7 déc.), ordre D puis B (10 déc.), C en pause, A plus tard ; ce qui reste pour le pilote, bloc par bloc |

Chaque affirmation renvoie à sa source : fichier et ligne sur `main`, numéro de PR, ou décision datée. On vérifie à la relecture en tirant au hasard dix affirmations par document et en ouvrant leur source.

## 2. Ce qui existe

Lu sur `origin/main` à `b0bf708a`.

**Les rôles et les droits.**
- Les douze rôles, leurs portées, leurs cumuls et leurs applications : [adm-01-roles-habilitations.md](../administration/adm-01-roles-habilitations.md), § 3 bis (avenant), § 4.1, § 4.2 (droits par domaine), § 4.5 (application → rôle). Le parent est un rôle 8 bis, **non attribuable avant ADM-05** (§ 4.1).
- Les **droits nommés** sont dans `backend/services/habilitations/matrice.js` : 75 entrées. Son commentaire de tête le dit : « ce fichier dit le droit, il ne branche rien ».
- **Aucune route de `backend/routes/` n'appelle encore `exigerDroit` ni `exigerPortee`** (`backend/middleware/habilitationMiddleware.js:15` et `:30`). Les routes gardent leurs contrôles d'avant (`requireRole`, `requireAdmin`… : 173 appels dans `backend/routes/*.js`). Les droits seront branchés par les lots b et c d'ADM-01, en PR ouvertes : #437 (b), #441 (c1a), #444 (c2a), #445 (c2c), #438 (c3a), #440 (c3b), #439 (c3d).
- La table des 399 routes, ce qu'elles vérifient aujourd'hui et ce qu'elles admettront : [adm-01-routes.md](../administration/adm-01-routes.md).

**Le site.**
- `frontend/src/App.jsx` (531 lignes, 69 routes déclarées) et `frontend/src/routes/` (applications, jeux, mot de passe, projection).
- Le menu, `frontend/src/components/layouts/navigation.jsx`, choisit encore selon `user.role` : `admin` (ligne 54), `enseignant` (ligne 114), le reste étudiant ; le responsable de filière passe par `estResponsable` (ligne 43). Le menu par application (UIX-14, « façon Odoo », décision du 9 déc.) a un plan **en attente de validation** (`suivi.md`, ligne UIX-14).

**L'application.**
- `mobile/src/app/` : 31 écrans d'expo-router (onglets `index`, `semaine`, `scan`, `bibliotheque`, `compte` ; puis `connexion`, `installation`, `alertes`, `cours/[classe]`, `devoir/[id]`, `document/[id]`, `quiz`, `jeux`, `stage/…`…).
- Elle **refuse tout rôle autre qu'étudiant** (`mobile/src/auth/AuthContext.jsx:49`, `MOB-application.md`, « Ce qui existe »).
- Le plan validé le 9 déc. ([mob-finir-application.md](../application/mob-finir-application.md)) prévoit trois versions : A (Whissy, #471), B (Alexis, plan MOB-02 #450), C (le chef, #457).

**Le reste.**
- Parcours d'un établissement et modules : [parcours-et-applications.md](../../plan/parcours-et-applications.md) (validé le 4 déc.) ; étude des parcours par rôle de Codex : [etude-parcours-par-role.md](etude-parcours-par-role.md) (28 nov., six parcours, avant les douze rôles).
- Interface : [regles-interface.md](../../plan/regles-interface.md) (RI, validées le 5 déc.), `shared/charte/` (jetons, contraste, logos), conceptions UIX-10 (`docs/conception/interface/uix-10-*.md`), EP-2 à EP-19 ([README du plan](../../plan/README.md), § 6).
- Ordre du travail : `suivi.md`, « Chantiers » (blocs A, B, D ouverts ; C en pause ; PLA en pause) ; `decisions.md` (7, 9 et 10 déc.). `feuille-de-route.md` date du 18 nov. : elle parle encore d'étapes VIT et des règles de pause du coordinateur.
- 30 PR ouvertes le 11 déc. (`gh pr list`), dont les sept lots d'ADM-01 ci-dessus.

**Ce qui gêne.** Le produit vit à trois vitesses : les droits sont écrits (matrice) mais pas branchés ; le menu du site connaît trois rôles ; l'application n'en connaît qu'un. Un PRD qui ne montrerait que les douze rôles décrirait un produit qui n'existe pas encore ; un PRD qui ne montrerait que `main` cacherait ADM-01. D'où les questions 2 et 5.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelles fonctions entrent dans le PRD ? | Toutes les fonctions des modules **du produit** (colonne « Dans l'offre » du README, § 1 : tout sauf PLA, EXP, QUA, UIX, VIT, MKT, qui sont « technique » ou « hors produit »). Chaque rôle a un tableau détaillé pour les fonctions des étapes 1 à 3 et du pilote ; les fonctions des étapes 4 à 7 tiennent en une ligne par module, « à venir », avec leur identifiant | proposition retenue (11 déc.) | 16a |
| 2 | Quel « droit qui garde » la fonction ? Sur `main`, aucune route n'utilise encore les droits nommés | **Deux colonnes** : « garde sur `main` » (le contrôle d'aujourd'hui, fichier et ligne) et « droit d'ADM-01 » (le droit nommé de `matrice.js`, avec la PR du lot qui le branche). Quand les lots c sont fusionnés, la première colonne disparaît | proposition retenue (11 déc.) | 16a |
| 3 | Quels états ? | Sept, avec leur preuve : **fait** (code sur `main`, fichier cité) ; **en partie** (des lots sur `main`, d'autres en PR) ; **masqué** (fait, éteint par un interrupteur de `shared/fonctions.js` ou de l'école) ; **PR ouverte** (numéro) ; **branche sans PR** (nom) ; **à faire** ; **reporté** (décision datée ou étape 7) | proposition retenue (11 déc.) | 16a |
| 4 | Le parent compte-t-il parmi les douze ? | Non : douze chapitres pour les rôles 1 à 12, et une ligne pour le parent, « non attribuable avant ADM-05 » (ADM-01, § 4.1), avec ce que prévoient VSC et MOB-05 | proposition retenue (11 déc.) | 16a |
| 5 | L'app flow du site « rôle par rôle », alors que le menu de `main` ne connaît que admin, enseignant (et responsable de filière) et étudiant ? | Diagrammes **pour les quatre parcours qui existent sur `main`** ; puis un tableau qui dit, pour chacun des douze rôles, quel parcours d'aujourd'hui il recevra après le lot d d'ADM-01 (§ 4.5), marqué « prévu ». Pas de diagramme pour un écran qui n'existe pas. UIX-14 est cité comme « plan en attente », sans en reprendre les tuiles | proposition retenue (11 déc.) | 16b |
| 6 | Les versions A (#471) et B (#450, plan) de l'application ? | Comme la version C : un paragraphe chacune, avec sa PR et ce qu'elle change, sans diagramme. Le diagramme reste celui de `main` | proposition retenue (11 déc.) | 16b |
| 7 | Un seul fichier pour l'app flow, même long ? La fiche n'ouvre pas d'annexe pour QUA-16 | Un seul fichier, découpé en sections (entrée, site, application, états). S'il dépasse environ 600 lignes, je demande l'ouverture de `docs/plan/app-flow/` avant d'écrire plus | proposition retenue (11 déc.) | 16b |
| 8 | Pour qui est le design brief ? | Pour **qui fabrique une interface** (agent, développeur, graphiste) : il dit pour quels utilisateurs on dessine (personnel d'une école du supérieur, enseignant, étudiant sur un téléphone d'entrée de gamme, avec peu de réseau, EP-18), le ton (README, § 5), les interdits (règles [B] des RI, EP-2, EP-11, EP-16, EP-19, « aucun pays supposé ») et la grille de vérification (RI, § 9). Il ne fixe aucune règle nouvelle | proposition retenue (11 déc.) | 16c |
| 9 | Que devient le contenu actuel de `feuille-de-route.md` (règles de pause du 18 nov., étapes VIT, conditions de mise en ligne VIT-06, files des agents) ? | Réécriture complète. Les règles de pause sont dans `organisation.md` et `AGENTS.md` ; les files des agents sont dans `suivi.md`, « Missions en cours ». **Les douze conditions de VIT-06** gardent une section courte : « VIT, en pause (7 déc.) », avec un renvoi à l'ancienne version par son commit. Rien n'est perdu : l'historique git garde tout | proposition retenue (11 déc.) | 16c |
| 10 | « Ce qui reste pour le pilote » : avec ou sans le bloc E (devoirs et supports), qui n'est pas ouvert ? | Avec : la feuille de route donne les cinq blocs dans l'ordre décidé (D, B, puis C, E, A), avec, pour chacun, l'état d'après `suivi.md` et les modules, et ce qui reste. Les blocs non ouverts sont marqués comme tels | proposition retenue (11 déc.) | 16c |
| 11 | Quand l'état change pendant l'écriture (fusions de la journée) ? | Les documents sont écrits contre un SHA de `main` fixé et écrit en tête. Avant la relecture, je les remets à jour une fois sur le `main` du moment, et j'écris le nouveau SHA | proposition retenue (11 déc.) | tous |
| 12 | Que faire d'un écart entre le code, le fichier du module et `suivi.md` ? | Le code sur `main` fait foi pour l'état. L'écart va dans une section « Écarts relevés » de chaque document, pour le coordinateur ; je ne corrige ni `suivi.md` ni les fichiers des autres modules | proposition retenue (11 déc.) | tous |
| 13 | Une livraison, ou une par document ? | Un commit par document, et je vous préviens à chaque document fini. Une seule PR pour QUA-16, relue par le coordinateur avant que vous la poussiez | proposition retenue (11 déc.) | — |
| 14 | Captures d'écran ? | Aucune : les diagrammes et les renvois aux fichiers suffisent, et une capture risque de montrer une donnée réelle (dépôt public) | proposition retenue (11 déc.) | 16b |

## 4. Solution

**Méthode pour l'état réel d'une fonction** (question 3), dans cet ordre :

1. Le fichier du module (`docs/plan/modules/<CODE>-*.md`) donne la liste des fonctions, leur étape et l'état écrit.
2. Le code sur `main` le confirme ou le dément : route (`backend/routes/`), écran du site (`App.jsx`, `pages/`), écran de l'application (`mobile/src/app/`), interrupteur (`shared/fonctions.js`). La preuve est un fichier et une ligne.
3. `gh pr list --state open` et `git branch -r` donnent les PR et les branches qui portent l'identifiant.
4. `suivi.md` et `decisions.md` donnent les reports et les décisions datées.

**Méthode pour les droits** (question 2) : `matrice.js` pour le droit nommé ; l'annexe `adm-01-routes.md` pour la route ; `backend/routes/<fichier>.js` pour la garde de `main`.

**Méthode pour l'app flow** : on suit les routes de `App.jsx` et le menu de `navigation.jsx` pour le site ; les fichiers de `mobile/src/app/`, les `router.push` et les liens des notifications (`mobile/src/` : `alertes`, gestion des notifications) pour l'application. Les états vides, d'erreur et hors ligne sont relevés dans les composants de chaque écran, et cités.

```mermaid
flowchart LR
    subgraph Sources
        M[Fichiers des modules]
        C[Code sur main<br/>routes, écrans, matrice.js]
        P[PR et branches ouvertes]
        D[decisions.md, suivi.md<br/>ADM-01, RI, charte]
    end
    M --> E{État réel<br/>question 3}
    C --> E
    P --> E
    D --> E
    E --> PRD[prd-par-role.md]
    C --> AF[app-flow.md]
    D --> DB[design-brief.md]
    D --> FR[feuille-de-route.md]
    PRD --> FR
    E --> EC[Écarts relevés<br/>pour le coordinateur]
    EC --> Q[Questions au chef]
```

**Structure des documents.**

`prd-par-role.md`
1. En-tête : SHA de `main`, date, sources, légende des états et des plateformes.
2. Les douze rôles en un tableau court (code, portée, application propriétaire), avec un renvoi à ADM-01, § 4.1 et § 4.5.
3. Un chapitre par rôle, de 1 à 12 : son objet en une phrase ; un tableau « Ce qu'il fait » : fonction (un verbe), identifiant, garde sur `main`, droit d'ADM-01, plateforme (site, mobile, les deux), état, source ; puis « à venir » (étapes 4 à 7, une ligne par module).
4. Le parent : une ligne.
5. Fonctions sans rôle ; rôles sans fonction (ou presque, sur `main`).
6. Écarts relevés ; questions nouvelles, numérotées, chacune avec sa proposition.

`app-flow.md`
1. L'entrée : site (connexion, double authentification, premier mot de passe, mot de passe oublié) ; application (adresse de l'école, `installation.jsx`, connexion, changement du mot de passe, refus d'un rôle autre qu'étudiant).
2. Le site, un diagramme par parcours de `main` (administration, responsable de filière, enseignant, étudiant) ; puis le tableau « douze rôles → parcours prévu » (question 5).
3. L'application de `main` : onglets, écrans de détail, liens des alertes.
4. Les états vides, d'erreur et hors ligne : un tableau par famille d'écrans.
5. Les versions A, B et C de l'application, à part (question 6).
6. Écarts relevés ; questions.

`design-brief.md` (deux pages au plus) : pour qui ; le ton ; ce qui est interdit ; comment vérifier ; sources.

`feuille-de-route.md` : l'ordre (blocs, décisions du 7 et du 10 déc.) ; bloc par bloc (fonctions, état, ce qui reste pour le pilote) ; après le pilote (renvoi aux étapes du README, § 2) ; VIT en pause (question 9).

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/qualite/qua-16-prd-app-flow.md` | créé | ce plan | — |
| `docs/plan/prd-par-role.md` | créé | QUA-16a | environ 400 à 600 lignes (tableaux) |
| `docs/plan/app-flow.md` | créé | QUA-16b | 600 lignes au plus (question 7) |
| `docs/plan/design-brief.md` | créé | QUA-16c | deux pages, environ 100 lignes |
| `docs/plan/feuille-de-route.md` | réécrit | QUA-16c | environ 150 lignes |
| `docs/plan/README.md` | modifié : **le seul tableau des documents** | un lien par document neuf | + 3 lignes |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié : ligne QUA-16 | état | + 1 ligne |
| `docs/sessions/2026-12-11-doc-qua-16-prd-app-flow.md` | créé | fiche de session | — |

Aucun fichier hors de ce tableau. `suivi.md`, `decisions.md`, ADM-01, `regles-interface.md`, `docs/envois-sortants.md` et `SECURITY.md` sont cités, jamais modifiés : une correction devient une question.

## 6. Données et migration

Sans objet : aucun code, aucune table, aucune migration.

## 7. Sécurité, isolation et exigences produit

- **Dépôt public** : aucun nom d'école cliente, aucune personne, aucune adresse, aucun secret. Les exemples des diagrammes sont fictifs (« École exemple »). Le pilote est nommé « l'école pilote ». Odoo est cité comme logiciel, jamais avec l'école qui l'utilise.
- Le PRD **dit les droits, il ne les décide pas** : un droit qui manque ou qui paraît trop large devient une question au chef, renvoyée à ADM-01.
- EP concernées : le design brief renvoie à EP-2, EP-3, EP-11, EP-16, EP-18, EP-19 ; le PRD signale, par rôle, les fonctions concernées par EP-17 (parité chronométrée) quand leur fichier de module le dit.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Règles RI-01 et suivantes | [18-regles-interface.md](../../etude-marche/18-regles-interface.md), par les RI validées | appliquée | le design brief y renvoie ; il n'en recopie aucune |
| Registre des études | [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md) | appliquée en renvoi | le PRD cite une ligne d'étude (Mx, Rx, Nx) seulement quand le fichier du module ou le plan de la fonction la cite ; aucune ligne nouvelle n'est tirée ici |
| Parcours par rôle | [etude-parcours-par-role.md](etude-parcours-par-role.md) | reprise comme source | six parcours d'avant les douze rôles : ses constats sur `main` sont revérifiés, pas recopiés |

Public : **le supérieur d'abord** (pilote du 7 déc.). Le PRD reste neutre : il parle de « classe », « groupe » et « filière » comme le code, et signale ce qui changera pour le scolaire (VSC-01, gelé).

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans téléphone | sans objet pour ces documents ; le PRD dit, pour chaque fonction de l'étudiant, s'il existe un chemin sans téléphone (site, papier, saisie par l'enseignant) quand le code ou le plan le montre | renvoi au fichier |
| B. Connexion lente ou coupée | l'app flow a une section « hors ligne » pour l'application (cache, MOB-06) et l'appel (MOB-08) | renvoi au code |
| C. Projecteur ou rien | l'app flow relève les écrans de projection (`routes/projection.jsx`, `/appel/:id/projection`) et d'impression | renvoi au code |

## 8. Tests

Pas de test de code. Vérifications :
- `scripts/verifier-neutre.mjs` ne lit pas `docs/` : avant chaque commit, je cherche à la main (grep) le nom de l'école pilote, les adresses IP et les domaines dans les fichiers de la branche ;
- chaque diagramme mermaid s'affiche sur GitHub (aperçu de la PR) ;
- dix affirmations tirées au hasard par document, leur source ouverte (§ 1) ;
- tous les liens relatifs ouvrent un fichier existant.

## 9. Étapes de livraison

1. Ce plan, commité seul ; validation du chef.
2. QUA-16a, `prd-par-role.md` : commit, puis message au chef.
3. QUA-16b, `app-flow.md` : commit, puis message au chef.
4. QUA-16c, `design-brief.md` et `feuille-de-route.md` : un commit chacun, puis message au chef.
5. Remise à jour sur le `main` du moment (question 11), lien dans le tableau du README, ligne QUA-16 du module, fiche de session. Le coordinateur relit la branche ; le chef pousse et ouvre la PR.

## 10. Risques et retour arrière

- **Le produit bouge pendant l'écriture** (sept PR d'ADM-01, bloc D) : SHA écrit en tête, une remise à jour avant la relecture (question 11).
- **Documents trop longs pour être lus** : tableaux par rôle plutôt que prose ; le design brief tient en deux pages.
- **Contradiction avec un plan validé** : je ne tranche pas, j'écris l'écart et la question.
- Retour arrière : des fichiers de documentation seuls ; il suffit de ne pas fusionner, ou de revenir sur le commit.

## 11. Hors périmètre

- Le plan de conformité (QUA-17), qui a son propre plan sur `doc/qua-17-conformite`.
- Toute décision sur les droits, les rôles, les écrans ou l'ordre des blocs.
- Les écrans prévus mais non codés (UIX-14, lot d d'ADM-01) : cités, pas dessinés.
- La mise à jour de `suivi.md`, `decisions.md`, `parcours-et-applications.md` et des fichiers des autres modules.
