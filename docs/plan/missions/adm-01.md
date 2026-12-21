# Mission · ADM-01 · rôles métier et habilitations à portée

| | |
|---|---|
| État | **plan validé par le chef le 6 déc.** (V1 à V8, `832c8e72`, #395) ; migration **0106** réservée pour le lot a ; lots répartis (ci-dessous) ; lot a remis le 6 déc. |
| Agent | session Claude neuve (VS Code) |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : droits d'accès, migration de `Users`, sécurité |
| Module et chantier | [ADM](../modules/ADM-administration.md) · chantier ouvert le 21 nov. |
| Fonction | ADM-01 : les douze rôles métier, cumulables (RBAC), une application par rôle ; et la portée d'un droit (filière, niveau, cycle, école) · taille **L**, à découper en lots dans le plan |
| Dépend de | VSC-01 (niveaux et cycles : conception #215, plan validé le 18 nov.) pour la portée ; ADM-05 et VSC-02 pour le compte parent |
| Branche | `feat/adm-01-habilitations`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\adm-01-habilitations` |
| Plan de conception | `docs/conception/administration/adm-01-roles-habilitations.md` et son annexe `adm-01-routes.md` · **validé par le chef le 6 déc.** |

## Décisions du chef (6 déc.)

Elles sont dans `docs/plan/decisions.md`. Planner a **douze rôles**, et **chaque application appartient à un rôle**. Les huit premiers sont la liste du chef ; les quatre derniers ont été ajoutés le même jour, après la lecture des recommandations de ChatGPT et de Moodle :

| N° | Rôle | Responsabilités |
|---|---|---|
| 1 | Administrateur système | configuration, utilisateurs, sécurité |
| 2 | Direction | supervision globale, statistiques, validation |
| 3 | Secrétariat et scolarité | inscriptions, dossiers étudiants, certificats |
| 4 | Responsable pédagogique | programmes, classes, matières, volumes et affectations (la planification passe au rôle 9) |
| 5 | Enseignant | cours, notes, absences, évaluations |
| 6 | Responsable des salles | disponibilités, réservations, équipements |
| 7 | Comptabilité | frais de scolarité, paiements, facturation |
| 8 | Étudiant et parent | consultation des informations et des documents par le portail |
| 9 | Responsable de planification | recueil des contraintes, génération et modification de l'emploi du temps |
| 10 | Intervenant | « enseignant non éditeur » de Moodle (vacataire, co-enseignant, correcteur) : voit le cours, fait l'appel, saisit les notes, sans modifier le cours |
| 11 | Observateur | « invité » de Moodle : lecture seule, limitée et datée (inspecteur, jury externe, audit d'accréditation) |
| 12 | Vie scolaire | discipline, incidents, absences prévenues (CPE, surveillant général ; module VSC) |

Le tuteur de stage (STA) et le formateur (FOR) viendront plus tard, avec leurs modules. L'équipe Planner (PLA), qui gère toutes les écoles, n'est pas un rôle d'école.

**Circuit de validation à concevoir** : aujourd'hui, la publication d'un mois (`POST /api/agenda/edt-mensuel/publier`) se fait en une étape, sans validation préalable. Le plan propose au chef le niveau 3 « validation » des matrices : le responsable de planification propose, la direction valide, puis l'emploi du temps est publié.

Les réponses du chef, dans l'ordre où il les a données :

- **cumul permis** (contrôle d'accès par rôles, RBAC) : un compte porte un ou plusieurs rôles, et il voit la réunion de leurs applications. Cette réponse de fin de matinée **remplace** « un seul rôle par compte », donnée plus tôt.
- **L'administrateur système est technique seul** : configuration, comptes et rôles, sécurité, journal. Il n'a ni les notes, ni la finance, ni les dossiers des élèves, sauf s'il reçoit aussi le rôle métier (moindre privilège).
- Les comptes `admin` existants deviennent **administrateur système seul**. Cette réponse a été donnée avant les deux précédentes. Avec un administrateur technique seul, ces comptes perdraient la planification et le reste le jour du changement. **Reposée et tranchée** (6 déc., après midi, session d'ADM-01) : les comptes `admin` reçoivent **les six rôles du personnel**, et l'étudiant ne se cumule pas (ligne « Rôles de Planner, reprise des comptes `admin` » de `decisions.md`).
- Étudiant et parent : **deux sortes de comptes, un même portail**.
- **Les matrices du document de référence sont la base du plan** : droits CRUD par rôle et par domaine, et quatre niveaux (consultation, opérationnel, validation, administration). Le plan les adapte aux applications de Planner et soumet chaque écart au chef. L'architecture « Odoo plus Moodle » de ce document ne s'applique pas : Planner reste une seule plateforme, à pile inchangée.
- La conception s'écrit maintenant, et le chef la vise avant tout code.

Le document de référence, collé par le chef le 6 déc., est dans [adm-01-reference-roles.md](adm-01-reference-roles.md).

**En référence aussi**, le chef a joint les sept rôles standards de Moodle :

1. administrateur ;
2. manager ;
3. créateur de cours ;
4. enseignant ;
5. enseignant non éditeur (suivi et notation sans modifier le cours) ;
6. étudiant ;
7. invité (consultation limitée).

## Ce qui existe (constat du coordinateur, 6 déc., sur `main` à #344)

- `Users.role` est une énumération à trois valeurs : `admin`, `enseignant`, `etudiant` (`backend/models/Users.js`). Six des huit métiers de la liste du chef sont donc fondus dans `admin`, qui voit tout, avec la double authentification obligatoire.
- Un « responsable » est un enseignant inscrit dans `ResponsableFiliere`, avec des droits sur ses filières.
- La grille des applications (`frontend/src/components/applications/catalogue.js`) range les rubriques du menu **par thème**, sans rôle :
  - « Personnes » mêle les comptes et le journal de sécurité avec les fiches des étudiants et des enseignants ;
  - « Établissement » mêle l'identité et la configuration avec les salles, les campus, le calendrier et les créneaux.
- Le § 5 de `docs/plan/parcours-et-applications.md` (validé le 4 déc.) n'a qu'une colonne « Scolarité, administration ». Elle est à scinder.
- Plusieurs systèmes lisent le rôle :
  - l'application mobile refuse tout rôle autre qu'étudiant ;
  - Planner donne l'identité à ClassQuiz (OIDC) et à StudyLib (JWKS) ;
  - les parcours de test se connectent en `admin`.

## Critère de « terminé »

1. Chaque compte a au moins un des douze rôles, et il peut en cumuler plusieurs. Ses droits sont la réunion de ceux de ses rôles.
2. Chaque route du serveur dit quel rôle elle admet. Un compte d'un autre rôle reçoit **403 ou 404**, comme le plan le fixe. Le serveur ne croit pas le client. Il faut un test par route touchée.
3. La grille montre à chaque rôle **ses** applications, et chaque application a un seul rôle propriétaire.
4. La portée : un responsable pédagogique de niveau ne voit ni ne modifie rien hors de son niveau.
5. Les comptes `admin` d'une base existante deviennent administrateur système, sans perte de connexion.

## Ce que le plan doit contenir

- **La table « application ou rubrique → rôle »**, pour chaque rubrique du menu d'aujourd'hui et chaque module du § 5. Les cas ambigus vont au chef avec une proposition : enseignants, annonces, configuration du moteur, calendrier, publication de l'emploi du temps, statistiques.
- **La table « route → rôles admis »**, tirée du relevé des intergiciels d'accès.
- **Ce que voit la direction** : la supervision veut-elle dire une lecture de tout ? Quelles validations lui reviennent ? Questions au chef.
- **Le modèle de données et la migration** :
  - l'énumération étendue, ou une table des rôles ;
  - la reprise `admin` → administrateur système ;
  - le parent ;
  - le sort de `ResponsableFiliere` à côté du responsable pédagogique.

  Le numéro de migration se réserve auprès du coordinateur après le visa.

- **La double authentification** : pour quels rôles ?
- **Qui crée les comptes de chaque rôle**, et comment l'administrateur système change le rôle d'un compte. Le passage d'un compte d'un autre rôle au rôle enseignant est déjà une question posée au chef.
- **Les effets sur les autres systèmes** :
  - le mobile ;
  - les jetons donnés à ClassQuiz et StudyLib ;
  - les parcours ;
  - le seed ;
  - la commande `premier-admin` ;
  - les plans en cours qui disent « l'administration » ou « le responsable de filière » (COU-04, COU-05, EDT-02).
- **Moodle** : pour chacun de ses sept rôles, l'équivalent dans Planner ou son absence. « Enseignant non éditeur » et « invité » vont au chef avec une proposition, sans les supposer.
- **Le découpage en lots**, dans l'ordre de livraison. La reprise des comptes ne doit jamais laisser une école sans administrateur système.

## Périmètre d'écriture

D'abord, **le plan seul**, et la fiche de session. Ensuite, après le visa du chef, ce que le plan liste :

- les intergiciels et services d'habilitation ;
- les routes protégées ;
- le catalogue des applications ;
- les tests ;
- la migration réservée ;
- le fichier du module ADM.

Jamais `docs/plan/suivi.md` ni `decisions.md`.

## Répartition des lots (coordinateur, 6 déc., après le visa)

Un seul propriétaire par fichier, comme le propose la fiche de session de la branche. `services/habilitations/matrice.js` est écrit en entier par le lot a ; les lots c s'en servent sans le modifier. Chaque lot est une PR. Le modèle de chaque lot : le plus capable disponible (droits d'accès, sécurité).

| Lot | Contenu | Agent | Branche | Commence | Fichiers à lui |
|---|---|---|---|---|---|
| a | socle serveur, migration **0106** (`RolesComptes`, `PorteesRoles`, reprise des comptes, valeur `personnel` de `Users.role`, notifications V1), double authentification, valeur de compatibilité, adaptateurs | session Claude d'ADM-01 | `feat/adm-01-habilitations` | **maintenant** | `models/RoleCompte.js`, `models/PorteeRole.js`, `migrations/0106-*.js`, `services/habilitations/*`, `middleware/habilitationMiddleware.js`, `authMiddleware.js`, `mfa.js`, `authController.js`, `jetons.js`, `oidc/provider.js` |
| b | comptes et rôles : API, panneau « Rôles », journal | session Claude d'ADM-01 | `feat/adm-01b-roles-comptes`, depuis le lot a | après a | `userRoutes.js`, `userController.js`, `filiereController.js` (responsables), `pages/gestion/utilisateurs/RolesCompte.jsx`, `i18n/ressources/roles.*` |
| c1 | comptes, identité, configuration, statistiques | Codex | `feat/adm-01c1-routes-systeme`, depuis le lot a | après a, et après l'étape 2 d'EDT-03 | routeurs `users` (hors rôles), `etablissement`, `moteur*`, `parametres-planning`, `statistiques`, `journal-securite` et leurs tests |
| c2 | référentiel, préparation, enseignants, étudiants, planification, portée en 404 | session Claude d'ADM-01 | `feat/adm-01c2-routes-planification` | après b, **après la fusion de #391 et de #392, et du code d'EDT-03** (EDT-03 fusionne avant c2, et c2 reprend ses routes) | routeurs du § 9 (lot c2) et `services/planning/*` |
| c3 | changements, salles, présences, annonces, espace de cours, avis par sujet, surveillants | Codex, ou l'agent de Cursor s'il est libre le premier | `feat/adm-01c3-routes-vie-scolaire` | après a, **après la fusion de #380, #390, #392 et #394** | routeurs du § 9 (lot c3), `services/{presences,annonces,cours}/*`, `notificationHelper.js` |
| d | site : navigation par application, catalogue par rôle, garde par droit | agent de Cursor | `feat/adm-01d-site` | après b | `components/layouts/navigation/`, `catalogue.js`, `PrivateRoute.jsx`, `utils/droits.js` |
| e | revendication `roles`, seed, démo, `premier-admin` (V8), parcours par rôle | Codex | `feat/adm-01e-autres-systemes` | après c3 | `seed.js`, `demo/`, `premierAdmin.js`, aide de connexion des parcours |
| f | contraction | plus tard | migration à part, numéro à demander | après une mise en production stable | — |

Collisions connues avec des PR ouvertes :
- le lot a modifie `authController.js`, que modifient aussi #366 (MOB-11) et #393 (MOB-07). Les deux sont prêtes : le lot a part de `origin/main`, puis se remet sur `main` après leur fusion, avant d'ouvrir sa PR ;
- le lot d modifie `catalogue.js`, comme #269 (VSC-02). Le coordinateur fixera l'ordre au début du lot d.

Rendez-vous d'intégration à la fin de c3 : le test `routes.declarees` devient bloquant. Suivent EDT-10 (validation par la direction, après c2) et UIX-14 (écrans de chaque rôle : conception après le visa, code après le lot d).

Le prompt de chaque lot est remis à son agent au moment où le lot commence. Il cite cette table, le plan validé et le § 9.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : ADM-01, élargie le 6 déc. : les douze rôles métier décidés par le chef
(cumulables, une application par rôle, administrateur système technique seul) et les habilitations à portée (filière, niveau, cycle).
Chantier ADM. Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/regles-interface.md,
puis sur origin/doc/etude-planificateurs ta fiche docs/plan/missions/adm-01.md (décisions du chef, constat, document de référence adm-01-reference-roles.md,
contenu attendu du plan) et la fin de docs/plan/decisions.md ; puis le module docs/plan/modules/ADM-administration.md,
docs/plan/parcours-et-applications.md (§ 5), la conception de VSC-01 (origin/etude/vsc-01-modele-scolaire),
backend/models/Users.js, ResponsableFiliere, les intergiciels d'accès du serveur et
frontend/src/components/applications/catalogue.js.
Branche : feat/adm-01-habilitations, dossier ..\travaux-planner\adm-01-habilitations (à origin/main).
Aucun code. Relève chaque route qui vérifie un rôle ou un droit de responsable, et chaque rubrique du menu.
Pose tes questions au chef par l'outil de questions, chacune avec ta proposition, sans rien supposer.
Écris le plan dans docs/conception/administration/adm-01-roles-habilitations.md
(modèle docs/plan/modeles/conception.md), avec les tables application → rôle et route → rôles,
la migration (numéro à demander au coordinateur après le visa), les lots, le critère de « terminé » de la fiche
et un test par route touchée. Fais-le viser par le chef (sécurité, migration). Commite le plan seul avant le code.
Règles : 403 ou 404 hors de son rôle ou de sa portée, le serveur ne croit pas le client ; fichiers sous 300 lignes
(200 pour un contrôleur) ; fiche de session à jour ; suivi.md jamais ; jamais de git push.
Quand le plan est commité, dis-le : le coordinateur le relit avant le visa du chef.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 18 h | fiche écrite par le coordinateur ; session neuve à ouvrir par le chef | — |
| 2026-12-06 | mission élargie aux huit rôles du chef, puis à douze (planification, intervenant, observateur, vie scolaire) ; aucune session n'avait commencé | — |
| 2026-12-06 après midi | plan relu (au chef, #395), corrigé (`dc9f236e`), **visé par le chef** (`832c8e72`) ; 0106 réservée ; lots répartis ; lot a remis à la session d'ADM-01 | validé |
