# MOB · Finir l'application mobile : test A/B/C, puis pilote avec les données de l'école — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D du pilote, et ce qui le suit · demande du chef du 9 déc. 2026 (« l'objectif avant de poursuivre est de finir totalement l'app mobile ») |
| Branche | `doc/mob-finir-application` ; identifiant à donner par le coordinateur |
| Rédigé par | Claude (session Claude Code du chef), le 2026-12-09 |
| **Validé** | **validé par le chef le 9 déc. 2026** (questions 1 à 20 répondues le même soir) ; **avenant 1** (synchronisation continue avec Odoo, § 12) décidé le même soir |

Ce plan est une **feuille de route** : il fixe ce que veut dire « l'application est finie », l'ordre des lots, qui fait quoi et ce qui reste à trancher. Chaque lot qui écrit du code garde son propre plan, ou un avenant, à faire valider avant le code (AGENTS.md, point 6).

Réponses du chef du 9 déc. (soir), qui fondent ce plan :

1. **Trois versions, puis deux, puis une.** La version C est l'application actuelle, faite par le chef. **Alexis et Whissy font chacun une version.** Lettres gardées du plan C validé (question 1) : **A = Whissy, B = Alexis**, C = le chef. Le test va de A/B/C à A/B, et A ou B devient l'application. Les utilisateurs décident.
2. **« Fini »** : l'étudiant **et** l'enseignant, complets.
3. **Une interface par rôle**, mais tous les rôles n'ont pas besoin d'un écran d'accueil. Précisé (question 16) : l'accueil façon Odoo est pour le **site**, pour qui gère plusieurs applications ; sur le téléphone, l'accueil conçu le 9 déc. après-midi est gardé, avec des ajustements.
4. **Le plan MOB-02 d'Alexis (#450)** : le relire correctement ; s'il ne code pas, on le code.
5. **Premier usage réel.** Dans une première phase, l'application mobile est **la seule pièce de Planner insérée dans le fonctionnement de l'école pilote**. Les données viennent d'Odoo, les étudiants utilisent l'application, et le but est de **trouver les bugs**.

## 1. Objet et critère de « terminé »

**Objet.** Amener l'application mobile au point où les étudiants et les enseignants de l'école pilote s'en servent chaque jour, avec les données de l'école, et où la version retenue par les utilisateurs est la seule sur `main`.

**Terminé** quand :

1. **Étudiant complet**, vérifié sur un vrai téléphone (MOB-01) : entrer (MOB-07, MOB-11), lire sa journée et sa semaine, même sans réseau (MOB-06), en moins de 2 s à l'ouverture (MOB-03, EP-3), scanner l'appel, recevoir une notification, lire ses annonces, ses cours et ses documents sans envoi vers un tiers (MOB-09), passer ses quiz, voir ses absences et **déposer un justificatif**, que la scolarité accepte ou refuse (questions 7 et 20).
2. **Enseignant complet**, vérifié de même : entrer (avec la double authentification si elle est activée, question 19), lire sa journée et sa semaine, faire l'appel en ligne (MOB-02), puis sans réseau (MOB-08 natif). Le périmètre exact suit la question 6.
3. **Test A/B/C mené** : les trois versions sont mesurées par le même protocole ; le chef garde deux versions, puis une ; la version retenue est fusionnée sur `main` ; les deux autres restent sur leurs branches, et leur suppression revient au chef.
4. **Étude courte des rôles livrée** : quels rôles métier d'ADM-01 ont l'application mobile, et pour quoi (§ 4.4). Seuls l'étudiant et l'enseignant sont construits ici.
5. **Pilote mené** : les données de l'école, tirées d'Odoo, sont chargées sur l'installation de l'école. Les étudiants s'en servent pendant la durée fixée (question 15). Chaque bug trouvé est noté, corrigé avec son test de régression, et l'application est redistribuée. Le pilote se termine selon le critère de la question 15.

## 2. Ce qui existe

Lu sur `origin/main` `cdbc7b3c` (9 déc.), et sur les branches nommées.

**Sur `main`**

- **Un seul rôle.** L'application refuse tout compte qui n'est pas étudiant : `etatApresConnexion` rend `'role'` (`mobile/src/auth/regles.js:12`).
- **Fait** : MOB-07 (adresse de l'école) et MOB-11 (premier accès, mot de passe oublié, double authentification), fusionnées le 7 déc. ; le serveur et le pilote web de MOB-08 (#308, migration 0089), avec la route `/presences/seances/:id/hors-ligne` (`backend/routes/presenceRoutes.js:50`).
- **Prête, pas fusionnée** : MOB-09 (#384, pdf.js servi par l'application).
- **À faire** : MOB-01 (vrai téléphone), MOB-02 (enseignant), MOB-03 (téléphone de référence, ouverture), MOB-06 (hors ligne).

**Version C** : `feat/mob-ab-c` (#457, brouillon, 248 fichiers)

- Son plan, `mob-ab-c-version-c.md`, a été validé le 9 déc. Il réunit MOB-06 et MOB-03, et y ajoute la connexion, l'ouverture animée et l'accès en « carte sobre ».
- Deux plans compagnons :
  - `mob-ab-c-ecrans-manquants.md`, validé le 9 déc. ;
  - `mob-ab-c-demandes-9-dec.md`, quatre lots, **validé par le chef le 9 déc. à 20 h 55** (Offres et Frise déjà codées dans C). *Corrigé le 9 déc. au soir : la première version de ce plan le disait à tort non validé.*
- Les PR de Whissy **#460, #462, #463, #465 et #466 y sont fusionnées** : son style est déjà dans C.
- **Lettres** : ce plan nomme **A = Whissy** et **B = Alexis** ; elles sont gardées (question 1).

**Alexis** : branches sans PR, base `7a2fece2`, le 8 déc.

| Branche | Commits | Contenu |
|---|---|---|
| `feat/mob-02-code` | 2 | route `GET /emplois-du-temps/enseignant/moi`, `edtEnseignant.js`, `peutFaireAppel` exportée, rôle enseignant accepté, onglets par rôle, squelette |
| `feat/mob-02-appel` | 4 | le lot précédent, plus l'écran d'appel `app/appel/[id].jsx`, `appel/statuts.js`, `LigneEtudiant.jsx`, `Appui.jsx` |
| `feat/mob-08-socle` | 3 | coffre chiffré, horloge et lot de l'appel hors ligne, **avec `expo-sqlite` ajoutée et `useSQLCipher`** (`mobile/package.json`, `mobile/app.json`) |
| `feat/mob-08-ecrans` | 4 | écrans de l'appel hors ligne |
| `feat/mob-01-essai-telephone` | 1 | feuille d'essai : quatre parcours sur un vrai téléphone |

Le plan de MOB-02 (#450) n'est pas visé ; le code existe donc **avant le visa**. Sa relecture est au § 4.6.

**Whissy**

- #383 (étude du style), brouillon en conflit ;
- l'issue #459 ;
- ses branches `feat/mob-ab-c-*` et `fix/mob-ab-c-bouton-acces`, fusionnées dans C.

**Données de l'école**

- L'import de Planner couvre les étudiants, les enseignants et les salles. **Il n'existe aucun import de filières, de groupes, de cours ni de séances** (ADM-03, bloc B, « à faire »).
- L'étude `etude/mob-odoo-hestim` (`docs/conception/application/mob-odoo-hestim.md`, non validée) fournit :
  - un contrat de données ;
  - des schémas JSON ;
  - un serveur de démonstration qui sert des JSON (question 9 de cette étude).
- Ce serveur montre l'application avec des données au format d'Odoo. Ce n'est pas un chargement dans une installation réelle.
- L'étudiant ne voit que la **version publiée** du mois (`monEmploiDuTemps.js:15-17, 117`). Des séances chargées sans publication n'apparaissent donc pas.

**Rôles**

- Côté compte, `Users.role` vaut `admin`, `enseignant`, `etudiant` ou `personnel`.
- ADM-01 définit des **rôles métier** : huit le 6 déc., douze avec l'avenant du 7 déc. Chaque application appartient à un rôle, « une application par rôle ».
- La branche `feat/uix-14-modules-applications` range l'interface par applications.
- L'étude des parcours par rôle (`docs/recette/parcours-par-role.md`, Codex, 28 nov.) couvre six parcours : administration, responsable de filière, enseignant permanent, vacataire, étudiant web, étudiant mobile.

**Disponibilité** : Codex n'est pas disponible pour le moment. L'IA (IAG-02) vient après le mobile.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Lettres des versions** : A = Alexis, B = Whissy, C = chef (9 déc. au soir), soit l'inverse de `mob-ab-c-version-c.md` | renommer partout : un avenant de deux lignes au plan C, et le protocole `docs/recette/comparaison-abc.md` | **garder les lettres du plan C** : A = Whissy, B = Alexis, C = chef ; aucun avenant (9 déc.) | lot 0 |
| 2 | **Le travail de Whissy déjà fusionné dans C** (#460 à #466) | il reste dans C : ce sont ses choix pour C (avenant 2). A est **sa** version, sur sa branche `feat/mob-version-a`, qui part du socle commun (question 3) ; il y reprend ce qu'il veut de son propre travail | selon la proposition (9 déc.) | lot 4 |
| 3 | **Ce qui est commun aux trois versions** | un **socle commun sur `main`** : le serveur (routes), les règles pures et l'accès aux données (`auth/regles.js`, `api/donnees.js`, `cache.js`, le préchargement de MOB-06, `appel/statuts.js`, le coffre de MOB-08) et les clés de traduction. Ce qui diffère d'une version à l'autre : les écrans, le style, la navigation, l'ouverture. Ainsi la version retenue remplace les écrans des autres sans refaire la logique, et les mesures comparent des interfaces, pas des fonctions | oui, socle commun (9 déc.) | lot 1 |
| 4 | **Périmètre de chaque version** | le même pour les trois : étudiant et enseignant, sur le socle commun. Le protocole ajoute deux tâches d'enseignant à T1 à T3 : T4 (ouvrir l'appel, marquer, fermer) et T5 (l'appel en mode avion, puis l'envoi) | même périmètre, T1 à T5 (9 déc.) | lot 4 |
| 5 | **Qui juge, sur quelles données, quand** | tour A/B/C : l'équipe et cinq personnes, données fictives, même téléphone. Tour A/B : des étudiants et deux enseignants volontaires de l'école pilote, toujours sur données fictives. Le pilote réel ne tourne qu'avec la version retenue, pour ne jamais exposer des données réelles à deux versions. Dates à fixer par le chef | selon la proposition ; dates fixées par le chef (9 déc.) | lot 4 |
| 6 | **« Enseignant complet »** | D3 (entrer, journée et semaine, appel en ligne) + MOB-08 natif (appel sans réseau, avec D5, D6, D7). « Classes », annonces à la classe et devoirs (bloc E) viennent **pendant** le pilote, quand leurs routes existent | D3 + appel hors ligne (9 déc.) | lots 2 et 3 |
| 7 | **« Étudiant complet »** | ce que fait déjà l'application, plus MOB-06, MOB-03 et MOB-09, plus les écrans P1 de `mob-ab-c-ecrans-manquants.md` (validé). Les quatre lots de `mob-ab-c-demandes-9-dec.md` (offres, frise du calendrier, absences en diagrammes, Bibliothèque en archives) : au chef, un par un ; proposition : après le pilote, sauf ce que les étudiants réclament pendant | selon la proposition, **plus** les absences : l'étudiant dépose un justificatif, envoyé à l'école, vérifié ; accepté, l'absence est annulée (justifiée) (9 déc.) ; voir la question 20 et le lot 1b. **Corrigée le même soir** (avenant 3 du plan C, question 25) : la réponse partait d'un constat faux de ce plan ; la validation du 9 déc. à 20 h 55 tient pour les quatre lots (Offres et Frise faites, Absences en diagrammes avec les justificatifs, archives après leur migration) | lot 1 |
| 8 | **Ce que lit l'enseignant** : #450 et son code lisent l'**état réel**, alors que la question 25 d'EDT-09 (décidée le 7 déc.) dit « mois publié : version publiée, appel compris », avec un seul module, `seancesDeLEnseignant.js` | MOB-02 lit l'état réel, **comme le site aujourd'hui** (décision A : hors studio, rien ne change). Sa fonction est renommée (`edtEnseignantMobile`) pour laisser le nom `seancesDeLEnseignant` à l'étape 9 d'EDT-09, qui basculera le site **et** l'application ensemble | état réel, bascule plus tard (9 déc.) | lot 2 |
| 9 | **`expo-sqlite` avec SQLCipher**, déjà ajoutée sur `feat/mob-08-socle` sans visa (D5 : « dépendance au chef ») | le chef tranche sur un avenant de MOB-08 natif écrit par Alexis, avec la taille de l'APK avant et après et la preuve du chiffrement sur l'appareil (`PRAGMA cipher_version`). Rien n'est fusionné avant | avenant de MOB-08 puis visa (9 déc.) | lot 3 |
| 10 | **Comment les données d'Odoo arrivent** | un **export JSON** de l'école, validé contre les schémas de `etude/mob-odoo-hestim`, puis chargé par l'**import d'ADM-03** sur l'installation de l'école, et **publié** pour que les étudiants le voient. Rechargé chaque semaine, et à chaque changement de l'école. La synchronisation par l'API d'Odoo vient après le pilote | export JSON + ADM-03 (9 déc.) ; **remplacée le même soir par l'avenant 1** : pendant le pilote, les données, l'affichage et les notifications suivent Odoo en continu, jamais statiques (§ 12) | lot 6 |
| 11 | **Condition avant toute donnée réelle** (données personnelles d'étudiants, cadre légal du pays de l'école) | aucune donnée réelle avant l'accord écrit du chef, et avant la convention avec l'école sur les données. Jusque-là, données fictives. Ce plan ne donne aucun avis juridique | accord écrit du chef + convention avec l'école (9 déc.) | lot 6 |
| 12 | **Où tourne l'installation de l'école** | une installation à elle (D-01), déployée par le chef. Le chef dit sur quel serveur avant toute commande | installation dédiée, sur le serveur Debian (9 déc.) | lot 6 |
| 13 | **Distribution aux étudiants** | Android d'abord : test interne de Google Play, ou un APK signé distribué par l'école. La clé de signature reste hors du dépôt. iOS : à trancher (compte Apple, TestFlight). Les fiches « confidentialité » sont relues avant tout envoi (décision du 15 nov.) | test interne de Google Play, Android d'abord (9 déc.) | lot 7 |
| 14 | **Comment les bugs remontent** | un formulaire hors du dépôt public, puis un tri par l'équipe. Chaque bug devient une issue anonymisée (aucun nom, aucune donnée réelle) et un correctif avec son test de régression. Le bouton « Signaler un problème » dans l'application : plus tard, s'il manque | formulaire hors du dépôt (9 déc.) | lot 7 |
| 15 | **Durée du pilote et critère de fin** | quatre semaines de cours. Le pilote se termine quand aucun bug bloquant n'est ouvert depuis sept jours ; la liste des bugs non bloquants va au chef | quatre semaines, sept jours sans bloquant (9 déc.) | lot 7 |
| 16 | **L'étude des rôles** (quels rôles ont un écran d'accueil sur le téléphone) | un document `docs/conception/application/etude-roles-mobile.md`, sans code : pour chaque rôle, tâches, fréquence, accueil, application façon Odoo, IA | **l'accueil façon Odoo est pour le site**, pour qui gère plusieurs applications ou modules ; sur le téléphone, l'accueil conçu le 9 déc. après-midi est gardé, avec des ajustements (9 déc.) ; l'étude se réduit (§ 4.4) | lot 5 |
| 17 | **MOB-02 : Alexis a codé avant le visa** | son code est gardé. Alexis corrige le plan selon le § 4.6, le chef le vise, puis Alexis rebase sur `main` et ouvre deux PR (A, puis B). On ne recode pas à sa place. Si Alexis ne reprend pas d'ici la date que fixe le chef, la session du chef reprend ses branches, sans les réécrire | garder, corriger, rebaser (9 déc.) | lot 2 |
| 18 | **Qui fait quoi, Codex étant absent** | Alexis : version B, socle enseignant (MOB-02, MOB-08). Whissy : version A, MOB-09, MOB-01 (téléphone, D8). Session du chef : version C, socle étudiant (MOB-06, MOB-03), étude des rôles. ADM-03 et l'export d'Odoo : à attribuer par le coordinateur (bloc B) | selon la proposition, lettres gardées (9 déc.) | lot 0 |
| 20 | **Justificatifs d'absence : qui vérifie ?** (réponse à la question 7) | la **scolarité** (rôle d'ADM-01) accepte ou refuse avec un motif ; l'étudiant et l'enseignant sont prévenus | la scolarité (9 déc.) | lot 1b |
| 19 | **Double authentification des enseignants du pilote** : elle est seulement possible pour l'enseignant (`mfa.js:22`), obligatoire pour le personnel (`mfa.js:34`) | l'activer pour les enseignants du pilote, qui verront des listes d'étudiants : par consigne de l'école d'abord, puis une option de l'installation si le chef le veut (à concevoir à part, enjeu de sécurité) | consigne de l'école, option de l'installation plus tard (9 déc.) | lot 7 |

## 4. Solution

### 4.1 Trois couches

```mermaid
flowchart TB
    subgraph S["Socle commun, sur main"]
        SV["Serveur : /moi, /enseignant/moi, appel, hors ligne"]
        RG["Règles pures : rôle, appel, cache, préchargement, coffre"]
        TR["Clés de traduction"]
    end
    subgraph V["Versions, une branche chacune"]
        A["A · Whissy"]
        B["B · Alexis"]
        C["C · chef"]
    end
    subgraph P["Pilote, école pilote"]
        O["Export d'Odoo"] --> I["Import ADM-03 et publication"]
        I --> APP["Version retenue, sur les téléphones"]
        APP --> BUG["Bugs : tri, correctif, test, redistribution"]
    end
    S --> A
    S --> B
    S --> C
    A --> AB{"Tour A/B/C, puis tour A/B"}
    B --> AB
    C --> AB
    AB --> APP
```

### 4.2 Les lots et leur ordre

| Lot | Contenu | Qui | Dépend de | Plan |
|---|---|---|---|---|
| **0** | ce plan ; correction du plan MOB-02 (#450) ; protocole commun étendu à T4 et T5 | session du chef, Alexis | — | ce document, #450, `comparaison-abc.md` |
| **1** | socle étudiant : préchargement de MOB-06 extrait de C vers `main` ; mesure de MOB-03 ; fusion de MOB-09 (#384) | session du chef, Whissy | lot 0 | plan C (validé), #384 |
| **1b** | justificatifs d'absence : l'étudiant voit ses absences et dépose un justificatif ; la scolarité accepte ou refuse avec un motif ; accepté, l'absence devient justifiée (VSC-03 avancée, sans la part des parents) | à attribuer par le coordinateur | lot 0 ; question 20 | plan à part, **au chef** (fichiers personnels, parfois médicaux ; migration probable) |
| **2** | socle enseignant : MOB-02 PR A (route et rôle), PR B (logique et écran d'appel de référence) | Alexis | lot 0, question 8 | #450 corrigé |
| **3** | appel sans réseau sur le téléphone (MOB-08 natif) | Alexis | lot 2, question 9 | avenant de MOB-08 |
| **4** | versions A, B et C sur le socle ; tour A/B/C, puis tour A/B ; fusion de la version retenue | Whissy (A), Alexis (B), session du chef (C) | lots 1 et 2 (le lot 3 entre dans le tour A/B) | un plan court par version (écrans et style seulement) |
| **5** | étude des rôles | session du chef | — (en parallèle) | `etude-roles-mobile.md` |
| **6** | données de l'école : **synchronisation continue depuis Odoo** (moins d'une minute), Odoo seule source, publication et notification aussitôt, sur l'installation de l'école (avenant 1, § 12) | à attribuer (question 18) | questions 11 et 12 ; questions A1 à A6 du § 12 | plan du lot 6, **au chef** (accès entrant, clé d'API, migration probable) ; s'appuie sur ADM-03 et `mob-odoo-hestim` |
| **7** | pilote : distribution, usage, bugs, correctifs | équipe ; le chef distribue | lots 4 et 6 | fiche de pilote dans `docs/recette/` |

Les lots 1, 1b, 2, 5 et 6 avancent ensemble. Le lot 4 attend le socle ; le lot 7 attend la version retenue et les données.

### 4.3 Le test A/B/C

- **Même socle, mêmes données, même téléphone** : le protocole de `comparaison-abc.md` (plan C, § 8) s'étend aux tâches T4 et T5. Cinq essais par tâche, médiane notée ; ouverture à froid, trois mesures ; poids de l'APK ; avis sans nom.
- **Tour 1 (A/B/C)** : le chef garde deux versions. Une version écartée donne ses bonnes idées par écrit, dans la fiche du tour, pour que les deux restantes puissent les reprendre.
- **Tour 2 (A/B)** : avec des utilisateurs de l'école pilote, sur données fictives (question 5). La version retenue est rebasée sur `main` et fusionnée ; les écrans des autres ne sont pas fusionnés.
- Les versions ne touchent **que** leurs écrans, leur style et leur navigation. Une règle ou une route qui manque passe par le socle, dans une PR à part, pour les trois versions.

### 4.4 L'étude des rôles (courte)

Précision du chef (question 16, 9 déc.) : **l'accueil façon Odoo est pour le site**, pour les utilisateurs qui gèrent plusieurs applications ou modules ; il relève d'UIX-14, pas de ce plan. Sur le téléphone, l'écran d'accueil conçu l'après-midi du 9 déc. est gardé ; il ne reçoit que des ajustements, dans chaque version.

L'étude se réduit donc à un tableau, un rôle métier d'ADM-01 par ligne (les huit du 6 déc., plus les quatre de l'avenant du 7 déc.) :

| Colonne | Contenu |
|---|---|
| Application mobile | **oui** (tâches faites hors d'un bureau), **non** (le site suffit) |
| Tâches sur téléphone | avec la preuve : parcours par rôle, matrice d'ADM-01 |
| Fréquence | chaque jour, chaque semaine, rarement |
| IA utile | oui ou non, et pour quoi : entrée pour IAG plus tard, rien de construit ici |

Sources : `docs/recette/parcours-par-role.md` et la matrice d'ADM-01. Seuls l'étudiant et l'enseignant sont construits ; un autre rôle retenu devient une fonction du module, inscrite par le coordinateur.

### 4.5 Le pilote

1. Le chef donne l'accord de la question 11, puis déploie l'installation de l'école (question 12).
2. La synchronisation avec Odoo est branchée (avenant 1, § 12) : première lecture complète, vérifiée contre les schémas, puis suivie en continu. Contrôle par sondage avant l'ouverture aux étudiants : trois étudiants et deux enseignants, dont la semaine est la même dans Odoo, sur le site et dans l'application.
3. Les comptes sont créés par l'école. Le mot de passe provisoire est changé dans l'application (MOB-11) ; la double authentification des enseignants suit la question 19.
4. Distribution (question 13). Chaque semaine : relevé des bugs, tri en bloquant ou non bloquant, correctifs avec leur test, nouvelle version distribuée, note dans la fiche de pilote.
5. Fin selon la question 15, puis bilan au chef. Ensuite, les autres pièces de Planner entrent à leur tour.

### 4.6 Relecture du plan MOB-02 (#450) et de son code

Le plan est solide sur le fond : les droits viennent du serveur (`peut_appeler` calculé par `peutFaireAppel`) ; l'application et le site partagent la même forme de réponse ; l'appel se fait en ligne ; aucun nom d'étudiant n'entre dans le cache ; un 403 ou un 409 dit quoi faire ; il y a deux PR. Les faits vérifiés sur `main` tiennent :

- `regles.js:12` ;
- `requireRole("etudiant")` sur `/moi` ;
- la route `/enseignant/:id` déclarée en premier ;
- `appel.js:109-110` (séance annulée, et appel le jour même seulement) ;
- les routes `presenceRoutes.js:70-88` ;
- `liens.js`, qui renvoie `/appel/:id` vers les alertes.

Il manque pourtant trois choses avant le visa.

1. **Contradiction avec EDT-09.** La question 25 d'EDT-09 a été décidée le 7 déc. : un enseignant lit la version publiée d'un mois publié, l'appel compris, par un seul module, `seancesDeLEnseignant.js`. Le plan (§ 10, ligne « diverge du site ») et le code (`edtEnseignant.js`) lisent au contraire l'état réel, **et exportent une fonction du même nom**. À corriger selon la question 8 : renommer la fonction, citer la question 25 d'EDT-09 et écrire la bascule commune avec l'étape 9.
2. **Dépendance ajoutée sans visa.** `feat/mob-08-socle` ajoute `expo-sqlite` et `useSQLCipher`, alors que le plan (§ 6.1) dit « aucune dépendance » et que D5 réserve ce choix au chef. Il faut un avenant de MOB-08 natif (question 9).
3. **Code et plan ne disent pas la même chose.** Le code touche des fichiers absents du tableau du § 5 :
   - `monEmploiDuTemps.js` (74 lignes changées) ;
   - `DepartureRow.jsx`, `theme.js`, `Squelette.jsx`, `attente.js`, `useAttente.js` ;
   - `mobile/src/i18n.js`, alors que le plan prévoit `shared/i18n/fr.js` et `en.js`.

   Le tableau du § 5 doit refléter le code, ou le code revenir au plan. De plus, la branche part de `7a2fece2` et non de `main`. Le § 2 cite `df0c69d9`.

Points mineurs :

- le § 2.4 ignore la route `/presences/seances/:id/hors-ligne`, déjà sur `main` (#308) ;
- la question 3 (onglets) dépend de l'étude des rôles et du test A/B/C : les onglets de l'enseignant sont **à la version**, le socle ne fixe que le rôle ;
- la double authentification n'est **pas obligatoire** pour un enseignant : `mfaObligatoire` ne vise que les rôles du personnel (`mfa.js:34`), elle n'est que possible pour l'enseignant (`mfa.js:22`). Le critère 1 du plan (« tous deux à double authentification ») tient pour la recette, mais la question 12 (`mfa_a_configurer`) ne touchera jamais un enseignant seul ; le § 7 doit le dire ;
- le skill `conception-mobile` est bien cité (§ 4.3).

**Verdict** : à corriger (trois points), puis visa du chef. Alexis a codé : on ne recode pas (question 17).

## 5. Fichiers créés ou modifiés

Par ce plan : ce document seul. Par les lots, chacun selon son plan :

| Lot | Fichiers principaux |
|---|---|
| 0 | `docs/conception/application/mob-02-enseignant.md` (#450) ; `docs/recette/comparaison-abc.md` |
| 1b | selon son plan : service et routes des justificatifs, écran de l'étudiant, file de la scolarité |
| 1 | `mobile/src/cache.js`, module de préchargement de MOB-06 ; `mobile/src/documents/Lecteur.jsx` (#384) |
| 2 | `backend/services/planning/edtEnseignant.js`, `backend/routes/emploiDuTempsRoutes.js`, `mobile/src/auth/regles.js`, `mobile/src/api/donnees.js`, `mobile/src/appel/*` |
| 3 | `mobile/src/appel/horsLigne/*` ; `mobile/package.json` et `app.json` si le chef accepte la dépendance |
| 4 | les écrans de `mobile/src/app/` et le style, sur la branche de chaque version |
| 5 | `docs/conception/application/etude-roles-mobile.md` |
| 6 | selon ADM-03 ; `docs/schemas/`, `scripts/validate-json.mjs` (étude Odoo) |
| 7 | `docs/recette/pilote-mobile.md` (sans donnée réelle) |

## 6. Données et migration

Aucune migration par ce plan. Un import ADM-03 qui en demanderait une la réserve auprès du coordinateur, avec le visa du chef. **Aucune donnée réelle dans le dépôt**, qui est public : exemples fictifs seulement, et aucun nom d'école dans le code (`scripts/verifier-neutre.mjs`).

## 7. Sécurité, isolation et exigences produit

- **Données réelles** (pilote) : seulement après la question 11. Elles vivent sur l'installation de l'école, jamais dans le dépôt, dans une issue ou dans une capture. Les rapports de bugs sont anonymisés.
- **Justificatifs d'absence** (lot 1b) : fichiers personnels, parfois médicaux. Ils restent sur l'installation de l'école ; seuls l'étudiant et la scolarité les lisent ; la durée de conservation est fixée par le chef dans le plan du lot.
- **Mineurs** : le pilote est au supérieur. Si un étudiant mineur y est inscrit, la question remonte au chef avant le chargement.
- **Rôles** : liste fermée `etudiant`, `enseignant`. `admin` et `personnel` restent refusés, avec un test.
- **Double authentification** : obligatoire pour les rôles du personnel (`mfa.js:34`), seulement **possible** pour l'enseignant (`mfa.js:22`) ; question 19. Aucun secret n'est écrit sur le téléphone.
- **Noms d'étudiants sur le téléphone** : jamais en clair. Ils n'existent qu'en mémoire d'écran (MOB-02), ou dans le coffre chiffré de MOB-08 natif, avec le verrouillage d'écran (D6).
- **Clés de signature** de l'application : hors du dépôt, gardées par le chef.
- **Accès à Odoo** (avenant 1) : un compte Odoo en lecture seule, dédié à Planner ; sa clé vit dans l'environnement du serveur, jamais dans le dépôt. L'appel d'Odoo vers Planner passe en HTTPS et porte une signature vérifiée (secret partagé) ; tout appel non signé est refusé et tracé.
- **EP-3** (ouverture en moins de 2 s), **EP-13** (aucun envoi vers un tiers, d'où MOB-09), **EP-18** et **EP-19** (poids) : mesurés à chaque tour.

## 7 bis. Ce que disent les études

Registre : `docs/etude-marche/14-reprendre-et-depasser.md`.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **M11** (l. 80) | application lente ou qui plante (EduPage, Fedena) | appliquée | ouverture à froid mesurée à chaque tour ; cible de moins de 2 s sur le téléphone de référence |
| **M12** (l. 81) | produit lourd malgré la promesse | appliquée | taille de l'APK et octets du premier chargement notés pour chaque version |
| **R9, N2** (l. 53, 109) | l'appel à la main sans réseau, avec l'heure de saisie ; le QR reste en ligne | appliquée | lot 3 (MOB-08 natif) ; le QR reste sur l'écran projeté (D4) |
| **R2** (l. 41) | le produit montré sur ordinateur et sur téléphone | appliquée | au pilote, la semaine de l'application est comparée à celle du site (§ 4.5, point 2) |
| EP-18 | aucun contexte d'équipement supposé | appliquée | § 7 ter |

Public servi d'abord : le **supérieur**, une seule école (D-01). Rien n'est écrit en dur, ni pays, ni fuseau, ni monnaie : l'heure vient du fuseau de l'école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un étudiant sans téléphone** | il garde le site, et l'appel se fait à la main ou après coup sur le web ; personne n'est obligé d'installer l'application pendant le pilote | fiche de pilote : nombre d'étudiants sans l'application, et chemin suivi |
| **B. Connexion lente ou coupée** | la semaine en cours et la suivante se lisent hors ligne (MOB-06) ; l'appel de l'enseignant se fait sans réseau (MOB-08 natif) | tâches T3 et T5 du protocole, en mode avion |
| **C. Ce qu'a l'école** | projecteur : le QR se projette depuis le site ; sans rien dans la salle : l'enseignant fait l'appel à la main sur son téléphone | recette avec et sans projecteur (MOB-01) |

## 8. Tests

- **Par lot** : les tests de son plan. Un correctif du pilote = un test de régression. Avant chaque redistribution : `npm test` dans `mobile/`, `npm run test:integration` côté serveur, `verifier-neutre` et `verifier-ton`.
- **Socle** :
  - `regles.test.js` : étudiant et enseignant entrent ; `admin` et `personnel` sont refusés ;
  - préchargement : une semaine jamais ouverte se lit en mode avion ;
  - `/moi` est toujours refusé à un enseignant ;
  - ce que lit l'enseignant reste le même qu'avant l'étape 9 d'EDT-09 (question 8).
- **Versions** : le protocole commun, T1 à T5, sur le même téléphone et avec les mêmes données.
- **Pilote** : contrôle par sondage après chaque import (§ 4.5, point 2) ; relevé hebdomadaire des bugs.

## 9. Étapes de livraison

1. **Ce plan**, commité seul ; questions 1 à 20 répondues le 9 déc. ; visa du chef.
2. **Lot 0** : #450 corrigé et visé ; protocole étendu.
3. **Lots 1, 1b, 2, 5 et 6 en parallèle.** Chaque PR est relue par le coordinateur et fusionnée par le chef.
4. **Lot 3**, après le visa de la dépendance.
5. **Lot 4** : les trois versions ; tour 1, choix du chef ; tour 2, choix des utilisateurs ; fusion de la version retenue.
6. **Lot 7** : le pilote, puis le bilan au chef.
7. Une **fiche de session** à chaque étape ; `suivi.md` tenu par le coordinateur.

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Trois versions qui divergent sur la logique, et un choix final qui oblige à tout refaire | socle commun sur `main` (question 3) : les versions ne portent que des écrans |
| Le travail de Whissy fusionné dans C brouille la comparaison A/C | question 2 : sa version A a sa branche ; la fiche du tour dit ce qui vient de qui |
| Le code d'Alexis est écrit avant le visa, et sa règle de lecture contredit EDT-09 | relecture du § 4.6 ; renommage ; bascule commune avec l'étape 9 |
| L'import ADM-03 n'est pas prêt à temps (bloc B, Codex absent) | question 18 : attribution par le coordinateur ; en attendant, le tour A/B se fait sur données fictives |
| Odoo ou le réseau de l'école ne répond plus, ou un avis de changement se perd | relecture complète régulière en filet (A3) ; l'application garde son cache et dit « mis à jour à HH:MM » ; une alerte prévient l'équipe si la synchronisation est arrêtée depuis plus de 15 min |
| Une rafale de changements dans Odoo envoie une avalanche de notifications | notifications groupées par personne sur une courte fenêtre (A5) |
| Des données réelles fuient dans le dépôt public (capture, issue, exemple) | aucune donnée réelle avant la question 11 ; formulaire de bugs hors du dépôt ; `verifier-neutre` |
| Un bug bloquant en cours de pilote | redistribution rapide ; le site reste la voie de secours de chaque geste (EP-18, contexte A) |
| Le lot 4 s'étire | dates de tours fixées par le chef (question 5) ; une version non prête à la date est mesurée en l'état |

**Retour arrière** : chaque lot se retire seul. Le pilote s'arrête sans perte : les données restent dans Planner et dans Odoo, et l'école revient à ses outils.

## 11. Hors périmètre

- **L'assistant de planification** (IAG-02) et l'IA par rôle : après le mobile. Codex concevra d'abord.
- **Le studio de planification refait sur le modèle de nOS** : plus tard. Les médias de nOS appartiennent à leurs ayants droit, ce ne sont que des sources d'inspiration.
- Les **autres rôles** sur le téléphone (parents MOB-05, scolarité MOB-10, …) : après l'étude des rôles, une fonction chacun.
- **MOB-04** (trouver son école), la publication dans les magasins publics, l'écriture de Planner vers Odoo (sens inverse de la synchronisation).
- Les **autres pièces de Planner** dans le fonctionnement de l'école : après le pilote du mobile.

## 12. Avenant 1 : synchronisation continue avec Odoo (chef, 9 déc. au soir)

**Décision du chef** : « pour la phase pilote, les données affichées, les notifications, etc. de l'application devront toujours être à jour vis-à-vis des données d'Odoo, et pas statiques ». Elle remplace la réponse à la question 10 (export ponctuel, puis hebdomadaire). Trois choix faits le même soir, à l'outil de questions :

| Choix | Réponse du chef |
|---|---|
| Délai entre un changement dans Odoo et l'application | **quasi immédiat, moins d'une minute** |
| Source de vérité pendant le pilote | **Odoo seul** : les données venues d'Odoo ne se modifient pas dans Planner. L'appel et les justificatifs restent à Planner, sans conflit possible |
| Un changement de séance venu d'Odoo | **publié et notifié aussitôt**, à chaque étudiant et à l'enseignant concernés (une notification par personne) |

**Ce que cela change**

- **Odoo prévient Planner** à chaque changement : une action automatisée côté Odoo appelle une adresse de Planner, si la version d'Odoo de l'école le permet. Planner relit alors **seulement ce qui a changé** (date de modification d'Odoo). Une **relecture régulière** sert de filet si un avis se perd.
- **Publication automatique.** Une séance venue d'Odoo, nouvelle ou changée, est publiée aussitôt, sans le geste « Publier et envoyer » : l'étudiant ne voit que la version publiée (`monEmploiDuTemps.js:15-17`). C'est la même logique que la décision B du studio.
- **Notifications** : par le service existant (`services/push.js`) ; une par personne, groupées si plusieurs changements arrivent ensemble.
- **Lecture seule dans Planner** : chaque donnée venue d'Odoo garde son identifiant d'Odoo et son origine. Les écrans de Planner refusent de la modifier pendant le pilote, avec un message qui renvoie à Odoo. Cela demande probablement une **migration** (identifiant externe, origine), à réserver auprès du coordinateur, avec le visa du chef.
- L'étude `mob-odoo-hestim` (serveur de démonstration servant des JSON) et l'export ponctuel ne servent plus que de point de départ : schémas, correspondance des champs, première lecture complète.

**Questions pour le plan du lot 6** (à l'équipe informatique de l'école, ou au chef)

| N° | Question | Proposition |
|---|---|---|
| A1 | Version d'Odoo de l'école, et modules qui portent l'emploi du temps (module standard, OpenEduCat, module maison) | à demander à l'école ; elle décide de la faisabilité du point suivant |
| A2 | Odoo peut-il appeler Planner à chaque changement (action automatisée, webhook), et le serveur de Planner est-il joignable depuis Odoo ? | oui si la version le permet ; sinon, interrogation de Planner vers Odoo toutes les 30 s, en ne lisant que ce qui a changé |
| A3 | Fréquence de la relecture de filet | toutes les 15 min pour ce qui a changé, une relecture complète la nuit |
| A4 | Compte d'accès | un compte Odoo dédié, en lecture seule, limité aux modèles utiles ; clé créée par l'école, remise au chef hors du dépôt |
| A5 | Fenêtre de regroupement des notifications | 2 min : plusieurs changements de la même séance ou de la même personne donnent une seule notification |
| A6 | Qu'est-ce qui suit Odoo ? | séances, groupes, cours, salles, étudiants et enseignants (inscriptions comprises) ; les comptes de Planner sont créés à la première apparition dans Odoo, avec un mot de passe provisoire (MOB-11) |

**Tests attendus du lot 6**

- un changement d'Odoo apparaît dans l'application en moins d'une minute, mesuré sur l'installation de l'école ;
- un avis non signé est refusé ;
- un avis perdu est rattrapé par la relecture ;
- une donnée venue d'Odoo ne se modifie pas dans Planner ;
- une rafale de changements ne donne qu'une notification par personne.
