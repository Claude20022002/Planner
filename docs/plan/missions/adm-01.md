# Mission · ADM-01 · rôles métier et habilitations à portée

| | |
|---|---|
| État | ouverte le 5 déc. 2026, **élargie le 6 déc.** aux huit rôles du chef ; pas encore commencée ; session Claude neuve, ouverte par le chef |
| Agent | session Claude neuve (VS Code) |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : droits d'accès, migration de `Users`, sécurité |
| Module et chantier | [ADM](../modules/ADM-administration.md) · chantier ouvert le 21 nov. |
| Fonction | ADM-01 : les huit rôles métier, cumulables (RBAC), une application par rôle ; et la portée d'un droit (filière, niveau, cycle, école) · taille **L**, à découper en lots dans le plan |
| Dépend de | VSC-01 (niveaux et cycles : conception #215, plan validé le 18 nov.) pour la portée ; ADM-05 et VSC-02 pour le compte parent |
| Branche | `feat/adm-01-habilitations`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\adm-01-habilitations` |
| Plan de conception | à écrire : `docs/conception/administration/adm-01-roles-habilitations.md` · validé par **le chef** (sécurité, migration, schéma partagé) |

## Décisions du chef (6 déc.)

Elles sont dans `docs/plan/decisions.md`. Planner a **huit rôles**, et **chaque application appartient à un rôle** :

| N° | Rôle | Responsabilités |
|---|---|---|
| 1 | Administrateur système | configuration, utilisateurs, sécurité |
| 2 | Direction | supervision globale, statistiques, validation |
| 3 | Secrétariat et scolarité | inscriptions, dossiers étudiants, certificats |
| 4 | Responsable pédagogique | programmes, classes, matières, planification |
| 5 | Enseignant | cours, notes, absences, évaluations |
| 6 | Responsable des salles | disponibilités, réservations, équipements |
| 7 | Comptabilité | frais de scolarité, paiements, facturation |
| 8 | Étudiant et parent | consultation des informations et des documents par le portail |

Les réponses du chef, dans l'ordre où il les a données :

- **cumul permis** (contrôle d'accès par rôles, RBAC) : un compte porte un ou plusieurs rôles, et il voit la réunion de leurs applications. Cette réponse de fin de matinée **remplace** « un seul rôle par compte », donnée plus tôt.
- **L'administrateur système est technique seul** : configuration, comptes et rôles, sécurité, journal. Il n'a ni les notes, ni la finance, ni les dossiers des élèves, sauf s'il reçoit aussi le rôle métier (moindre privilège).
- Les comptes `admin` existants deviennent **administrateur système seul**. Cette réponse a été donnée avant les deux précédentes. Avec un administrateur technique seul, ces comptes perdraient la planification et le reste le jour du changement. **Question à reposer au chef**, avec la proposition du coordinateur : maintenant que le cumul est permis, leur donner tous les rôles du personnel.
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

- `Users.role` est une énumération à trois valeurs : `admin`, `enseignant`, `etudiant` (`backend/models/Users.js`). Six des huit métiers sont donc fondus dans `admin`, qui voit tout, avec la double authentification obligatoire.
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

1. Chaque compte a au moins un des huit rôles, et il peut en cumuler plusieurs. Ses droits sont la réunion de ceux de ses rôles.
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

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : ADM-01, élargie le 6 déc. : les huit rôles métier du chef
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
| 2026-12-06 | mission élargie aux huit rôles du chef (décisions du 6 déc.) ; aucune session n'avait commencé | — |
