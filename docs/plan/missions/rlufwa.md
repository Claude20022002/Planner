# Mission · RLufwa · deux conceptions tirées de nOS : le studio de planification et l'assistant en langage naturel

| | |
|---|---|
| État | ouverte |
| Agent | RLufwa (Ronny Lufwa) et sa session Claude Code |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : deux conceptions larges, qui touchent le moteur, l'interface et l'IA |
| Attribuée le | 2026-12-05, par le coordinateur ; accord du chef : oui, le 2026-12-05 (« un prompt pour un proche collaborateur, qui rassemble toutes ses tâches ») |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) et [IAG](../modules/IAG-ia.md) · **conception seule, hors chantier** (même règle que les conceptions de l'étape 3 du 30 nov.) |
| Fonctions | EDT-09 (proposé) : studio de planification · IAG-02 (proposé) : assistant de planification en langage naturel · taille L chacune |
| Branches | `etude/edt-09-studio-planification`, puis `etude/iag-02-assistant-planification`, depuis `origin/main` |
| Plans de conception | à écrire, chacun **validé par le chef** avant toute ligne de code |

## Pourquoi ces deux tâches, et pourquoi lui

Le chef a vu sur le site de nOS ([étude 16](../../etude-marche/16-planificateurs-nos-prime-qb365.md)) deux idées qu'il veut pour Planner : **déplacer les séances sur un calendrier visuel** et **gérer le planning par un chat avec l'IA, en langage naturel**. Ce sont deux conceptions longues, qu'une session puissante peut mener seule entre deux rendez-vous : le prompt ci-dessous contient tout. Elles n'écrivent dans aucun fichier tenu par une autre mission (le solveur est chez le coordinateur, le site chez Codex et l'agent de Cursor).

## Critère de « terminé »

Pour chacune : un plan au [modèle](../modeles/conception.md), dans `docs/conception/<module>/`, qui dit ce qui existe (lu dans le code, avec fichiers et lignes), pose toutes les questions numérotées avec une proposition, découpe en étapes de taille M au plus, et passe le contrôle de la fin de session ; commité, poussé sur sa branche, PR en brouillon ouverte vers `main`. **Aucun code.**

## Ce qui est déjà décidé

- Planner réunit en un seul outil ce que les établissements utilisent dans des outils dispersés (vision du chef, 5 déc.) ; **le supérieur d'abord**.
- P-90 : chaque séance non placée ou chaque refus reçoit une raison d'une liste courte, en français courant. P-91 : l'écart au meilleur possible est montré. P-93 : **tout changement proposé par une IA passe par une carte à confirmer**, jamais appliqué seul ([03-propositions.md](../../etude-marche/03-propositions.md)).
- Le moteur : le noyau de `solver/src/main/java/ma/hestim/solver/noyau/` remplace Timefold par étapes ; objectif du chef : **réoptimisation au glisser-déposer**, mesurée depuis le planning publié (MOT-14).
- IAG-01 : l'enseignant utilise sa propre clé d'API ; IA de Planner : Haiku 5.5 (plan multi-établissements). Le coût de l'IA est une question du plan.

## Ajout du 5 déc., soir (décision du chef)

EDT-09 reste à RLufwa. **Avant d'écrire le plan du studio**, lire `docs/etude-marche/18-regles-interface.md` et `docs/plan/regles-interface.md` (sur `origin/doc/etude-planificateurs` ; **règles validées par le chef le 5 déc. au soir**, règles du studio RI-50 à RI-59). Les **cinq choix du studio** déjà tranchés par le chef sont dans `decisions.md` (5 déc., « Studio de planification, entrées du plan d'EDT-09 ») : verdict calculé dans le navigateur, brouillon publié d'un coup, 5 commandes visibles au plus, glisser sur tablette et ordinateur et « toucher puis toucher » sur téléphone, cibles de 44 et 24 px. Ne les repose pas. Le chef veut un studio inspiré des outils étudiés (études 16 et 17), **meilleur en style et en fonctions, sans accumuler les fonctions** : le plan dit, pour chaque fonction retenue, pourquoi elle est là (fréquence et importance) et ce qui est écarté ou caché par défaut. Le plan applique la grille de relecture d'un écran de `regles-interface.md`, et le dit écran par écran.

## Prompt à donner à la session Claude Code de RLufwa

```text
Tu travailles sur Planner (dépôt GitHub Claude20022002/Planner, public : rien de réel dedans).
Tu es la session de RLufwa, collaborateur du chef de projet (compte Claude20022002).
Ta mission tient en deux conceptions, l'une après l'autre. Aucune ligne de code.

AU DÉBUT
1. Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, docs/plan/suivi.md,
   puis ta fiche docs/plan/missions/rlufwa.md et l'étude docs/etude-marche/16-planificateurs-nos-prime-qb365.md.
2. Regarde tes tâches : gh issue list --repo Claude20022002/Planner --label pour:rlufwa
   puis attribue-les-toi : gh issue edit <numéro> --repo Claude20022002/Planner --add-assignee @me.

CONCEPTION 1 : EDT-09, le studio de planification (branche etude/edt-09-studio-planification, depuis origin/main)
Ce que le chef veut : déplacer une séance sur un calendrier visuel de la semaine, à la souris ou au doigt ;
voir tout de suite si elle tient (conflit d'enseignant, de salle, de groupe, capacité, règle déclarée) ;
si elle ne tient pas, lire la raison (P-90) ; et demander au moteur de réarranger seulement autour du déplacement
(réoptimisation locale), sans tout refaire. Le supérieur d'abord : CM, TD, TP, groupes emboîtés, plusieurs campus.
À lire dans le code : l'écran d'emploi du temps (frontend/src, cherche les pages et composants du planning),
les services de planning du serveur (backend/services/planning, backend/services/moteur),
le solveur (solver/, surtout noyau/ et rest/), docs/conception/moteur-planification/ (README, MOT-13, MOT-14).
Le plan dit : ce qui existe ; les écrans (esquisse en texte) ; le contrat avec le moteur pour la vérification
en direct et la réoptimisation locale ; le temps de réponse visé et comment le mesurer ; l'accessibilité
(déplacer sans souris) ; l'arabe ; les tests ; les étapes.

CONCEPTION 2 : IAG-02, l'assistant de planification en langage naturel (branche etude/iag-02-assistant-planification)
Ce que le chef veut : un chat où l'on écrit « M. X ne peut plus enseigner le mardi matin à partir du 12 janvier »
ou « que se passe-t-il si le groupe TD2 passe à 40 étudiants ? », et Planner propose les changements.
Règle déjà décidée (P-93) : chaque changement proposé est une carte qui attend « Confirmer » ; rien ne bouge seul ;
un essai « et si » se fait sur une copie. Lire aussi un courriel, un PDF ou un tableur joint et en tirer des cartes.
À lire : docs/plan/modules/IAG-ia.md, la conception d'IAG-01, le journal des changements et la publication
de l'emploi du temps, les contrôles de droits. Le plan dit : ce que l'assistant peut et ne peut pas faire ;
le format des cartes ; les droits (qui peut confirmer quoi) ; les données envoyées au modèle d'IA et ce qui
n'en sort jamais (loi 09-08, données de mineurs pour le scolaire) ; le coût par école ; les tests ; les étapes.

RÈGLES
- Pose le maximum de questions : numérotées, chacune avec ta proposition. Ne suppose aucun chiffre ni aucun choix de produit.
- Chaque plan au modèle docs/plan/modeles/conception.md. Le chef valide ; personne d'autre.
- Une branche par conception ; git add <fichiers> (jamais git add .) ; noms en français ; rien de réel.
- Ne modifie pas docs/plan/suivi.md (le coordinateur le tient) ni les fichiers d'une autre mission
  (vitrine/, solver/, sauf lecture).
- Fin de chaque conception : fiche de session docs/sessions/AAAA-MM-JJ-<branche>.md avec prompt de reprise,
  commit, push de TA branche, PR en brouillon vers main. Le chef fusionne.
- Si tu dois t'arrêter, écris la fiche de session d'abord : la prochaine session repart d'elle.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 | fiche écrite ; prompt remis au chef pour RLufwa | — |
