# MOT-14 · Matrice d'écarts : modèle × notre solveur, et tickets classés

3 décembre 2026. **O** oui, **P** partiel, **N** non. « Notre solveur » = Timefold en service (**T**) et noyau Java du banc (**K**), deux moteurs distincts ; le choix n'est pas fait. Rien n'est un verdict. Chemins : `solver/src/main/java/ma/hestim/solver/` hors `noyau/` (T) et `solver/src/main/java/ma/hestim/solver/noyau/` (depuis E2 du 5 déc. ; au banc, `bench/kernel/java/` ne garde que `NoyauBanc`, `EssaiFenetre` et `EssaiPartiel` ; lignes citées remises à jour le 5 déc.) (K). Les règles d'un moteur n'entrent dans le produit que par une branche mesurée.

| Id | T | K | Où, ou pourquoi non |
|---|:-:|:-:|---|
| H01 à H03 | O | O | `ContraintesEmploiDuTemps.java:113-123` ; `Etat.java:75`, `:166` |
| H04 | **P** | O | T : capacité stricte (`:125`, domaine `Lecon.java:147`) ; marge sur `etude/mot-14-marge-timefold`, sans fusion ; K : `Donnees.java:87` |
| H05 à H09 | O | O | `:132-165` ; `Donnees.java:68-86` |
| H10 | **P** | O | T : pénalité sans réduire le domaine (m2) ; K : domaine, `Donnees.java:70` |
| H11, H12 | O | O | `:185`, `:201` ; `Etat.java:171`, `:205-206` (départage corrigé, #328) |
| c01 (séance sans créneau) | **N** | O | constat C2 : solution incomplète notée 0 ; K exige la complétude |
| S01 à S07 | O | O | `PreferencesEmploiDuTemps.java:82-143` ; `Etat.java`, `Journee.java` |
| S08 | O | O | marge de 10 places **en dur** (`UsageDesSalles.java:20` ; `Etat.java:110`) |
| S09 | O | O | pause de 30 min en dur |
| S10 | **N** | O | voir H04 |
| M1 déclarées | O | O | T : `ContraintesDeclarees.java` ; K : CX-10 ; **aucun oracle exact** |
| M2, M3 calendrier | N | N | plan validé le 3 déc., contrat v1.3 à écrire |
| M4 à M8 | N | N | M7 partiel : déclaré, pas une règle native |
| M9 à M11 | N | N | F-5, F-2, F-8 |
| Preuve d'infaisabilité | N | N | comptages (`feat/mot-14-comptages*`, à pousser) ; prototype et CP-SAT : oracles |
| Recherche : niveau moyen | — | **P** | blocage **prouvé** sur deux micro-cas (CX-13) ; `OSCILLE` optionnel, fréquence réelle non mesurée |
| Recherche : Kempe close | — | **P** | `KEMPE` optionnel (CX-13) ; mesure `improve` à faire |

## Tickets, par priorité (supérieur privé d'abord)

| Rang | Écart | Correctif | Effort | Risque | Gain attendu | Mesure |
|---|---|---|---|---|---|---|
| 1 | M2, M3 | contrat v1.3, générateur, vérificateur, noyau, prototype (Codex, coordinateur) | L | coût par segment inconnu : point d'arrêt écrit au plan | les heures et les rentrées décalées deviennent calculables | banc à dates, oracle MiniZinc sur micro-cas |
| 2 | S03 (CM avant TD) | le *i*-ième TD après le *i*-ième CM, avec M2 | S | change le sens d'une préférence (accord du chef : question 9) | 22 à 59 % du coût du privé | oracle, borne de CX-14 |
| 3 | H04, S10 (T, produit) | déploiement et saisie (plan validé) | M | sécurité des salles : désactivée par défaut | placer les groupes d'une ou deux places de trop | `improve`, places × 0,95 |
| 4 | C2 | compter et refuser une solution incomplète | S | faible | plus de planning incomplet annoncé parfait | vérificateur, c01 |
| 5 | M1 sans oracle | contraintes déclarées dans le prototype | M | faible | oracle du niveau moyen | énumération |
| 6 | niveau moyen | activer `OSCILLE` si la mesure le justifie | S | dérive, bornée à 4 | écoles à règles « indispensables » | jeu avec déclarées |
| 7 | M4, M5, M6 | après le questionnaire | M | poids inconnus | suivi des enseignants | réponses D1, E1 |
| 8 | M8 stabilité | coût de changement, départ = planning publié | M | change le problème | replanifier sans tout bouger | réponses D5 |
| 9 | S08, S09 réglables | paramètres au lieu de constantes | S | faible | réglage par école | concordance |
