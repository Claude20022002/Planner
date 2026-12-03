# MOT-14 · État des tâches déléguées

Tenu par l'agent principal. Un « fait » n'est écrit qu'après que l'agent principal a relancé lui-même les tests d'acceptation.

| Id | Agent | État | Branche | Bloquants |
|---|---|---|---|---|
| CX-01, CX-01b | Codex | **faite** (`9f081809`) : tests relancés, 60 confrontations sans écart | `etude/mot-14-generateur` | — |
| CX-02 | Codex | **faite** (`0dcb0a49`) : 12 tests relancés, 0 écart sur 100 confrontations au solveur corrigé | `etude/mot-14-verificateur` | — |
| CX-03, CX-03b | Codex | **faite** (`57950f58`) : tests relancés (43, avec `--basetemp`) ; HiGHS et CBC trop lents au-delà de S1 | `etude/mot-14-adaptateurs` | — |
| CU-01 | agent de Cursor | intégrée, corrigée (`04a9478b`), 21 tests relancés | `etude/mot-14-tableau` | — |
| CU-02 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | CU-01, `docs/PROTOCOL.md` figé |
| CX-06, CX-06b | Codex | **reçues** : 48 JSON, 100 sources, 0 maquette complète du supérieur privé ; hors du dépôt | — | — |
| CX-07 | Codex | **faite** (`67fe551e`) : 56 tests relancés ; 94 % des paramètres du supérieur privé sont **supposés** | `etude/mot-14-generateur` | — |
| CX-08 | Codex | **faite** (`6be3630d`) : 22 tests relancés ; bornes valides mais faibles ; aucun témoin universitaire | `etude/mot-14-adaptateurs` | — |
| CX-09 | Codex | **faite** (`776e500d`) : 21 tests relancés (Windows et Linux), mutants du delta tués, 0 écart au vérificateur sur 17 solutions d'instances non vues | `etude/mot-14-noyau` | — |
| CX-10 | Codex | **faite** (`c767902e`) : 36 tests relancés, quatre mutants du coordinateur tués, 40 cas avec contraintes déclarées sans écart | `etude/mot-14-noyau` | — |
| CX-12 | Codex | **faite** (`dcb28e5a`) : 231 tests relancés, 11 mutants du coordinateur sur 11 tués, trois écritures confrontées sans écart | `etude/mot-14-marge` | — |
| CX-11 | Codex | **faite** (`3dd2e3ac`) : 124 tests relancés ; les comptages du produit n'en signalent aucun (0 sur 60, rejoué par le coordinateur) | `etude/mot-14-generateur` | — |
| CX-13 | Codex | **faite** (`91ab433d`) : 117 tests relancés, 6 mutants du coordinateur sur 9 tués ; survivants : filtre étendu aux autres stratégies (test ajouté, quatre cas, mordants), séance fixe dans Kempe (équivalent : domaine réduit à son créneau), reprise du meilleur d'`OSCILLE` (**non couverte**, CX-13b). Blocage **prouvé** sur deux micro-cas depuis un départ imposé ; fréquence réelle non mesurée | `etude/mot-14-noyau-moyen` | — |
| CX-13b, CX-14 | Codex | **faites** (`04f1cc18`) : 65 tests relancés ; 5 mutants du coordinateur sur 9 tués dans les fichiers livrés, la reprise d'`OSCILLE` tuée ; trois survivants rendaient la borne fausse (groupes ignorés, séances sans enseignant, borne primale au temps écoulé) : **trois tests ajoutés, mordants** ; un équivalent. CX-14 corrige deux faiblesses de la borne du coordinateur (pause d'une séance double, séances sans enseignant) | `etude/mot-14-borne-cm` | — |
| CX-15 | Codex | **faite** (`f39f786b`) : tests relancés, 12 mutants du coordinateur sur 12 tués ; `cmParRang` ramené à un décompte par couple (contrat ambigu, précisé), relation (b) corrigée sur le contre-exemple de Codex | `etude/mot-14-calendrier-banc` | — |
| CX-16 | Codex | **reçue, non fusionnée** (`33c5703a`, plus `32d94bcb` du coordinateur) : 196 tests relancés, 9 mutants du coordinateur sur 11 tués ; survivants : masques de feuille (test ajouté, mordant), expulsion de salle sans regarder les semaines (qualité, pas justesse). **Point d'arrêt du plan franchi sur le poste chargé** : 61,5 % de débit perdu à 8 segments sur `private-800-medium`, 37,3 % sur `private-300-tight` ; mesure du serveur à faire après `improve`, puis décision du chef | `etude/mot-14-noyau-calendrier` | mesure serveur |
| CX-17, CX-18, CU-03 | Codex, Cursor | **préparées, non lancées** (feu vert du chef) : segmentation par ressource ; banc de déplacements ; maquette d'interaction | — | décision du chef |
| Claude n° 2 | Claude (second abonnement) | **brief prêt, non lancé** : `boites\claude-2\BRIEF-MOT-14-recherche.md` (hors dépôt) ; première version de R1 à R6 déjà écrite par le coordinateur | `etude/mot-14-recherche` | feu vert du chef |
