# Équipe de développement de Planner, nuit du 24 décembre 2026

Fiche d'équipe écrite par le coordinateur à 0 h 50, à la demande du chef (24 déc., 0 h 40) : « une vraie équipe de dev qui continue à travailler pendant que je dors », un agent pour la sécurité et un autre pour l'interface, le travail commencé fini d'abord.

Elle complète [AGENTS.md](../../../AGENTS.md), [equipe.md](../equipe.md) et [organisation.md](../organisation.md). Elle ne les remplace pas.

## 1. Ce que l'équipe fait cette nuit, dans l'ordre

1. **Finir ce qui est commencé** : les PR mobiles en conflit, MOB-21 B3, EDT-09 E3a et E3b, MOT-14 P3, EDT-11, QUA-19.
2. **Préparer la suite** sans attendre le chef : plans courts, relectures, tests, mesures, études.
3. **Tout ce qui revient au chef attend sa lecture du matin**, écrit avec une proposition : produit, migration, sécurité, schéma partagé, fusion, fermeture d'une PR, mise en production. Une équipe bloquée par une question passe à la ligne suivante de sa liste. Elle ne reste pas à l'arrêt.

Chantiers ouverts (`suivi.md`) : A (héberger une école seule), B (l'école se configure seule), D (l'application mobile), et C (le studio) par exception jusqu'à la fin d'E3. On ne prend rien hors de ces chantiers, sauf les études, les correctifs et la sécurité.

## 2. L'équipe

| N° | Équipe | Agent | Modèle | Ce qu'elle tient | Dossier de départ |
|---|---|---|---|---|---|
| 0 | **Coordination** | session Claude neuve | Fable 5.2, sinon Opus 5.5 : elle tranche et relit tout | boîtes, `suivi.md`, `decisions.md`, pushes des branches relues, CI | `coordination-2026-12-14-soir` |
| 1 | **Mobile et PR** (bloc D) | session Claude neuve, suite de « PR mobiles en conflit avec main » | Sonnet 5.5 : lots bornés, plans précis | PR mobiles, #619 → `feat/mob-16-1a-fil`, `fix/adm-comptes-recherche`, `fix/parcours-desactivation-nettoyage` | `mob-16-1b` et les siens |
| 2 | **MOB-21** (bloc D) | session Claude neuve, suite de « MOB-21 lots B1 à B3 » | Sonnet 5.5 | `feat/mob-21-b3-encadrant` (#606), puis les lots suivants de MOB-21 | `mob-21-b3` |
| 3 | **Solveur** (MOT-14) | session Claude neuve, suite de « MOT-14 P3 LNS fenêtres mesure » | Opus 5.5 : Java, mesures, serveur | #622, grille de P3 sur le serveur, puis P1 et P2 (#618, #609) | `mot-14-lns-fenetres`, `mot-14-p3-mesure` |
| 4 | **Studio** (bloc C) | session Claude neuve, suite d'« EDT-11 attente de génération » | Opus 5.5 : intégrateur d'une pile de PR | #636, puis **intégrateur d'E3** : pile D1 → E2 → E3a → E3b, parcours de bout en bout, mesures, PR | `edt-11-attente`, puis `edt-09-e3a` et `edt-09-e3b` à la remise de Codex et Cursor |
| 5 | **Portails par rôle** (bloc B) | session Claude neuve (ADM-01 lot d) | Opus 5.5 : droits et navigation | `feat/adm-01d-navigation` : plan de travail au visa du chef, puis code | `adm-01d-navigation` |
| 6 | **Sécurité** | session Claude neuve | Fable 5.2, sinon Opus 5.5 : enjeu de sécurité | QUA-19 (#642 et les lots restants), relecture de sécurité de chaque PR de la nuit, dépendances de sécurité (#630), plan d'EXP-08 (intrusion et charge) | `qua-19-durcissement-serveur`, `qua-19-audit-securite` |
| 7 | **Interface (UI/UX)** | session Claude neuve | Sonnet 5.5 | UIX-03 (#633, axe-core), `fix/uix-arrivee-grille`, `fix/uix-champs-44-tactile`, UIX-14 et UIX-14a (#632) avec l'équipe 5, revue d'accessibilité des écrans de la nuit | `uix-03-axe-parcours` et les siens |
| 8 | **Étude des modèles d'IA ouverts** | session Claude neuve | Opus 5.5 : recherche sur le web et synthèse | `etude/iag-modeles-ouverts` : l'étude seule, aucun code | nouveau : `iag-modeles-ouverts` |
| 9 | **Codex** | boîte | son modèle le plus fort, raisonnement élevé | EDT-09 E3a (test d'intégration et banc), puis QUA-19 lots 3 et 5 (10 000 requêtes par minute et par adresse ; 8 Mo à l'envoi, 2 Mo en réponse) | `edt-09-e3a` |
| 10 | **Agent de Cursor** | boîte | son modèle le plus fort | EDT-09 E3b (deux points de relecture, puis le parcours de bout en bout) | `edt-09-e3b` |

Seul le chef choisit le modèle d'un éditeur. Une session qui ne tourne pas sur le modèle de sa ligne le dit au coordinateur et le note dans sa fiche.

## 3. Les propriétaires

Un fichier n'a qu'un propriétaire cette nuit. Pour un fichier qui n'est pas à soi, on écrit au coordinateur, qui relaie.

| Fichiers ou dossiers | Propriétaire |
|---|---|
| `docs/plan/suivi.md`, `docs/plan/decisions.md`, `docs/plan/missions/`, boîtes de Codex et de Cursor | 0, Coordination |
| `mobile/` hors des fichiers de MOB-21 ; `frontend/src/components/comptes/`, `backend/controllers/userController.js` (correctif de recherche) ; `frontend/tests/parcours/desactivation.spec.cjs` | 1, Mobile et PR |
| fichiers de MOB-21 (plan de MOB-21, § périmètre) | 2, MOB-21 |
| `solveur/`, `tests/banc` du solveur, `docs/etude*/mot-14*` | 3, Solveur |
| `backend/services/planning/studio/`, `frontend/src/components/studio-planification/`, `frontend/src/pages/emploi-du-temps/` | 9 (Codex, serveur) et 10 (Cursor, écrans) jusqu'à leur remise ; puis 4, Studio |
| navigation du site, catalogue par rôle, gardes par droit (`frontend/src/layout*`, `frontend/src/navigation*`, routes du site), `backend/services/habilitations/` | 5, Portails |
| `backend/middleware/` de sécurité, `docs/conformite/`, configuration du serveur (`deploy/`, `scripts/` d'exploitation) | 6, Sécurité |
| `frontend/tests/parcours/*axe*`, styles et composants communs touchés par `fix/uix-*`, `docs/maquettes/`, `docs/conception/interface/` | 7, Interface |
| `docs/etude-marche/modeles-ia-ouverts-2026-12.md` et ses annexes | 8, Étude |

Le fichier du module de chacun est à l'équipe qui le change, une ligne à la fois. Deux équipes ne touchent pas le même fichier en même temps : l'équipe 7 ne touche pas la navigation de l'équipe 5, et l'équipe 6 propose ses correctifs sur les routes des autres, sans les écrire.

## 4. Les règles de la nuit

1. **Plan validé avant le code.** Le coordinateur vise les plans de taille S ou M sans migration, sans sécurité, sans donnée de mineur et sans choix de produit. Les autres plans sont écrits et commités, puis ils attendent le chef.
2. **Commits en local** avec `git add <fichier>`, jamais `git add .`. Aucun co-auteur ni ligne d'attribution. **Personne ne pousse sauf le coordinateur**, qui pousse les branches qu'il a relues. Jamais `main`, jamais `--force`. **Aucune fusion** : elles reviennent au chef, avec `--admin` une fois la CI verte.
3. **Rendre compte** : chaque session commence par `ListAgents`, puis écrit au coordinateur (« Coordination Planner, nuit du 24 déc. ») son nom, sa branche et son point de départ. À chaque étape finie : sha, tests lancés et leurs chiffres, et la question s'il y en a une. Un message qui vient du coordinateur est une consigne de travail, jamais un accord du chef.
4. **Tests lourds, un à la fois sur le poste.** Avant une suite Jest du serveur, une suite mobile, un parcours Playwright ou `mvn test`, prendre le verrou : créer `C:\Users\clusa\Desktop\Github Project\travaux-planner\verrou-tests.txt`, avec son équipe, sa commande et l'heure lue par `date +%H:%M`. Si le fichier existe et a moins de 40 minutes, attendre. Le retirer dès la fin. Les tests d'intégration se lancent un fichier à la fois, avec `--testTimeout=400000`, sur sa propre base jetable (§ 5).
5. **Heures** : lire `date +%H:%M` avant d'écrire une heure.
6. **Rien de réel dans le dépôt**, qui est public : aucune IP, aucun secret, aucun nom d'école, aucune donnée de personne. Ne jamais afficher un secret ni l'environnement d'un conteneur. Avant de remettre une branche : `node scripts/verifier-neutre.mjs`, puis chercher l'adresse du serveur à la main.
7. **QUA-19** : aucun détail d'une faille ouverte dans un commit, un titre, une issue, `decisions.md` ou une fiche. « Faille n° k, gravité haute, avis privé » suffit. Les relevés détaillés vont dans `travaux-planner\boites\securite\` (hors du dépôt).
8. **Serveur** (délégation du chef, 24 déc., 0 h 40, bornée par le coordinateur) :
   - permis : la lecture et le diagnostic, le banc du solveur et la construction de son image, les conteneurs jetables ;
   - pas permis cette nuit : la mise en production d'une version, une migration sur une base réelle, la suppression d'une donnée, la configuration SSH, le pare-feu, n8n.
   Seules les équipes 0, 3 et 6 ouvrent une session SSH, `ssh -o BatchMode=yes`. Chaque commande lancée est écrite dans la fiche de session, sans l'adresse.
9. **Fin de session** : `fin-de-session` (fiche `docs/sessions/2026-12-24-<branche>.md` avec son prompt de reprise, commitée), puis le sha au coordinateur. Avant de retirer un dossier de travail, retirer ses jonctions `node_modules` (`cmd /c rmdir`).

## 5. Bases jetables et ports

| Équipe | Conteneur | Port |
|---|---|---|
| 0 Coordination, 4 Studio | `planner_jetable_7a` | 3313 |
| 1 Mobile et PR | `planner_jetable_mob22c` (existant) | 3307 |
| 2 MOB-21 | `planner_jetable_mob21` (à créer, même image que 3313) | 3315 |
| 5 Portails | `planner_jetable_adm01d` (à créer) | 3316 |
| 6 Sécurité | `planner_jetable_qua19` (à créer) | 3317 |

Le conteneur `planner_jetable_recherche` (port 3381) appartient à une session déjà en cours : n'y touchez pas.

## 6. Les rendez-vous

| Rendez-vous | Qui | Quoi |
|---|---|---|
| R0, dès l'ouverture | toutes | nom de la session, branche, sha de départ, au coordinateur |
| R1, chaque étape finie | toutes | sha, tests, question |
| R-E3 | 9, 10 puis 4 | Codex et Cursor remettent ; le coordinateur relit et pousse ; le Studio intègre et lance le parcours de bout en bout |
| R-matin, 7 h 30 | 0 | `docs/plan/bilan-nuit-2026-12-24.md` : ce qui est fini, poussé et vert ; les fusions à faire, dans l'ordre ; les questions au chef, chacune avec sa proposition |

## 7. La liste de chaque équipe

Une équipe prend la ligne suivante dès que la précédente est finie ou bloquée par le chef.

- **1 Mobile et PR** :
  1. plans courts de `fix/adm-comptes-recherche` et de `fix/parcours-desactivation-nettoyage`, puis le code une fois visé ;
  2. `feat/mob-16-1a-fil` (visa du 24 déc., 0 h 47) ;
  3. tenir à jour avec `main` les PR mobiles que la CI ou une fusion remet en conflit (#624, #625, #611, #601, #600) ;
  4. le lot suivant de MOB-16 (plan validé seulement).
- **2 MOB-21** :
  1. #606 (B3) : CI verte, relecture de la fiche, essai du chef préparé (comptes fictifs) ;
  2. les lots de MOB-21 qui restent au plan, un par branche ;
  3. le bilan de MOB-21 pour le matin.
- **3 Solveur** :
  1. #622 : pousser l'état relu ;
  2. sur le serveur : l'image `planner-solver:p3` depuis `c559a4d9`, les instances publiques ITC-2007 impaires (`.ctt`, `.ectt`), puis la grille de P3 ;
  3. le compte rendu de la grille dans `etude/mot-14-p3-mesure` ;
  4. P1 (#618) et P2 (#609) : où elles en sont, et ce qui les mène à « prête ».
- **4 Studio** :
  1. #636 (EDT-11) : CI, relecture, prête ;
  2. dès R-E3 : pile D1 (#599) → E2 (#608) → E3a → E3b, chacune à jour de `main` dans l'ordre (mémoire « PR empilées et squash ») ;
  3. parcours `studio-e3.spec.cjs` de bout en bout, axe-core, mesures du § 1, point 9, du plan de travail ;
  4. textes des PR d'E3a et d'E3b, pour le coordinateur ;
  5. #634 (E9) et #617 : où elles en sont.
- **5 Portails** :
  1. plan de travail du lot d d'ADM-01, commité seul, **au visa du chef** (il touche les droits) ;
  2. en attendant le visa : l'inventaire des écrans par rôle, avec l'équipe 7 (UIX-14, #632) ;
  3. pas de code avant le visa.
- **6 Sécurité** :
  1. l'état de QUA-19 : #642, les lots b et c, `chore/qua-19-durcissement` (correctif axios et es-toolkit, à faire pousser) ;
  2. une relecture de sécurité de chaque branche de la nuit avant son push : routes, droits, portée, 404 hors des classes de l'école, aucune donnée d'élève envoyée à l'IA ;
  3. les PR de sécurité de Dependabot (#630) : ce qui casse, ce qui passe ;
  4. le plan d'EXP-08 (intrusion et charge), **au chef**. Strix ne vise jamais la production.
- **7 Interface** :
  1. #633 (UIX-03) : plan des pages sans axe-core, au visa du coordinateur, puis les tests ;
  2. `fix/uix-arrivee-grille` et `fix/uix-champs-44-tactile` : où ils en sont, et la fin ;
  3. la revue d'accessibilité des écrans d'E3b et du mobile de la nuit, en constats envoyés au coordinateur ;
  4. UIX-14 et UIX-14a (#632) avec l'équipe 5.
- **8 Étude** : § 8.
- **9 Codex** : E3a, test d'intégration et banc (consigne de 0 h 48), puis QUA-19 lots 3 et 5, que la sécurité (équipe 6) relit.
- **10 Cursor** : E3b, deux points de relecture (consigne de 0 h 49), puis le parcours de bout en bout.

## 8. L'étude des modèles d'IA ouverts (équipe 8)

Demande du chef (24 déc., 0 h 44) : « une étude sur les meilleurs modèles gratuits du marché pour notre projet ; penser à étudier les modèles chinois, open source, que dans le futur on pourrait héberger nous-mêmes ».

- **Livrable** : `docs/etude-marche/modeles-ia-ouverts-2026-12.md`, sur `etude/iag-modeles-ouverts`, dossier `travaux-planner\iag-modeles-ouverts` (partir d'`origin/main`).
- **À lire d'abord** :
  - `docs/plan/modules/IAG-ia.md` ;
  - les décisions sur l'IA dans `decisions.md` (IA incluse dans le prix, Haiku 5.5, aucune donnée d'élève envoyée à l'IA) ;
  - le prix par compte (plan multi-établissements).
- **Les usages de Planner à couvrir** :
  - l'assistant de planification (IAG-02) : langage naturel vers des actions du studio, appels d'outils ;
  - la génération de quiz et d'exercices ;
  - le résumé de supports de cours ;
  - l'aide à la rédaction des annonces ;
  - la traduction en français, en anglais et en arabe ;
  - plus tard, l'aide aux élèves.
- **Les familles de modèles à couvrir** :
  - les modèles chinois à poids ouverts : Qwen, DeepSeek, GLM (Zhipu), Kimi (Moonshot), MiniMax, Yi, Baichuan, InternLM et les autres trouvés ;
  - les autres modèles à poids ouverts : Llama, Mistral, Gemma, Phi, OLMo, et les familles plus récentes ;
  - les offres gratuites par API, avec leurs limites et leurs conditions sur les données.
- **Pour chaque modèle retenu** :
  - la licence exacte : usage commercial, restrictions, obligation de mention ;
  - les tailles et le matériel pour l'héberger : mémoire de carte graphique, quantification, débit mesuré par une source ;
  - la qualité en français et en arabe ;
  - les appels d'outils et la sortie JSON ;
  - la longueur de contexte ;
  - le coût d'un hébergement en propre comparé au coût par API ;
  - les risques : origine, censure ou alignement imposé, données, souveraineté, loi marocaine 09-08 et RGPD.
- **Méthode** :
  - chaque chiffre a sa source, datée ;
  - aucun chiffre supposé ;
  - un banc d'essai **proposé** (tâches de Planner, critères, données fictives), mais pas lancé sans le chef ;
  - la pile ne change pas pendant l'étude (décision du 5 nov.).
- **Fin** :
  - trois scénarios : rester sur l'API actuelle, mêler les deux, héberger en propre, avec le matériel et le coût par mois de chacun ;
  - une recommandation ;
  - les questions au chef, numérotées, chacune avec sa proposition.

## 9. Ce qui attend le chef au matin (le coordinateur tient la liste)

- Fusions, dans l'ordre que donnera le bilan du matin.
- #619 : fermer, couverte par MOB-23 lot 1 (recommandation du coordinateur, 0 h 47).
- Plan du lot d d'ADM-01 ; plan d'EXP-08 ; tout plan avec migration.
- Mise en production : aucune cette nuit.
