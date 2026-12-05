# Session du 5 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur |
| Chantier | MOT-14, recherche et modélisation |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` (non touché) ; cette fiche ; rapport dans `..\boites\claude-2\sortie\` |
| Dernier commit avant la fiche | `2d584f98` (R14) ; reprise : voir ci-dessous |

## Objectif de la session

Mission R14 (recherche, aucun code) : message du coordinateur `boites/claude-2/2026-12-05-0015-r14-construction-paquets-durs.md` (accord du chef du 4 déc. au soir) sur la réserve 2 d'E1, construction avec paquets `EN_MEME_TEMPS` durs. Code du banc en lecture seule (`..\mot-14-banc-solveur`, `723961c7`), mesures dans `..\hors-depot\mesure-e1-2026-12-04\`.

## Plan

Lire le code (construction, vérification d'un paquet, expulsion), relancer le cas à 40 paquets en local deux fois au plus, puis écrire `R14-construction-paquets.md` (100 lignes au plus) : diagnostic avec lignes et étiquettes, contre-exemple, options, épreuves, recommandation, questions à partir de Q52.

## Fait

| Étape | Commit | Livraison |
|---|---|---|
| Lecture | — | `Construction`, `Etat`, `DeltaDeclare`, `PaquetActif`, `Conflits`, `Donnees`, `Recuit`, `Voisinages` (dossier `bench/kernel/java/` identique entre `723961c7` et la tête `e01c801d`) ; contrat l. 126, 212, 218 ; `mesure_e1.py` |
| Mesure locale | — | Copie du noyau instrumentée (compteurs seulement) **dans le dossier temporaire de la session, hors dépôt** ; coups identiques à ceux du serveur (399, 1 315, 9 456). Deux relances à 40 paquets (graines 201 et 7, 120 s chacune), plus les petits cas (quelques secondes) |
| R14 | `2d584f98` | Causes C1 à C8 ; phase 1 de l'expulsion qui vise l'instant du partenaire 6,7 % du temps, phase 2 qui expulse toujours le partenaire (`Conflits.java:76`), 0,96 expulsion par coup à 40 paquets ; les 5 répétitions du serveur sont une seule trajectoire ; aucun contre-exemple strict ; options O1 à O6 (O4 n'est pas le supernœud de R1) ; épreuves ; recommandation O2 + O1 + O3 ; Q52 à Q56 ; ligne dans `ETAT.md` |

## Reprise du 5 déc. (chef : « vérifie ce qu'il reste et choisis une tâche »)

| Étape | Commit | Livraison |
|---|---|---|
| Tour d'état | — | Boîte : rien après mon rapport de 0 h 36 ; message du 4 déc., 23 h 40 lu (T5 prête, R13 et R8b sans écart, rien à faire). Banc : fiche 15 (`ee3dd25f`), le coordinateur doit relire R14 ; CX-25 (E2, le noyau passe dans `solver/`) chez Codex : les lignes citées par R14 restent valables à `723961c7`. `decisions.md` (`doc/coordination-2026-12-05`, l. 933-934) : R14 et CX-25 inscrites |
| C8 choisie | voir le commit de la reprise | Seule hypothèse de R14 portée au chef (Q55). Lecture de `Voisinages.java` : seule une chaîne de Kempe change l'heure d'une paire. Mesure courte avec le noyau tel quel (20 paquets, graine 201, construction seule contre 3 M coups de recuit) : 6 membres sur 40 changent de créneau (3 paires), contre 270 leçons sur 341. R14 (C8), Q55 et `ETAT.md` mis à jour |

## Vérifié

- Les compteurs ne changent pas la trajectoire : coups égaux à ceux du journal du serveur pour 0, 5 et 20 paquets (graine 201).
- `lire_resultat` lit toute ligne de code inconnu comme un placement (`bench/kernel/__init__.py:75-76`) : écrit dans Q56.
- Le dossier du banc est resté propre (`git status` vide après l'export des instances, fait avec `PYTHONDONTWRITEBYTECODE=1`, sorties dans le dossier temporaire).
- **Non vérifié** : le passage de [1] sur les contraintes de groupe (PDF relu le 5 déc., texte de l'algorithme non extrait) ; C8 n'est mesurée que sur une graine.

## Questions

Q52 à Q56 (`QUESTIONS.md`), toutes ouvertes : lot de correction, plafonds des épreuves, 5 graines du solveur, recuit et paires dures, compteurs sous `--stats`.

## État laissé

R14 écrit et commité ; message du coordinateur rangé dans `boites/claude-2/traites/` (dossier créé, sur le modèle `entree\traites\` des autres boîtes) ; rapport `boites/claude-2/sortie/2026-12-05-0115-r14-rapport.md`. Rien de poussé.

## Reste à faire, dans l'ordre

0. Lire la boîte `boites/claude-2/` : tout message après le 5 déc., 0 h 15 passe avant le reste (relecture de R14 par le coordinateur, visa du chef).
1. Reporter les réponses à Q52 à Q56 dans R14 et `QUESTIONS.md` ; prochaine question : **Q57**.
2. Toujours en attente : Q41 à Q51 (R13, R8b), Q32 (avis juridique), CX-23, PDF à déposer par le chef (voir la fiche du 4 déc.).
3. Le code de la correction revient à l'agent que le coordinateur désigne, après le visa du chef ; pas au chercheur.

## Commandes pour le chef de projet

```powershell
# depuis un dossier de travail voisin (..\travaux-planner\<nom>)
git -C "..\mot-14-recherche" push origin etude/mot-14-recherche
```

## Prompt de reprise

```text
Tu reprends la recherche de MOT-14 (Claude n° 2), branche etude/mot-14-recherche,
dans le dossier ..\travaux-planner\mot-14-recherche.
Lis AGENTS.md, docs/plan/README.md, docs/recherche/ETAT.md, docs/recherche/QUESTIONS.md,
cette fiche (docs/sessions/2026-12-05-etude-mot-14-recherche.md) et, au besoin, celle du 4 déc.
Fait : R14 (réserve 2 d'E1, construction avec paquets durs) écrit à 2d584f98, recommandation
O2 + O1 + O3, Q52 à Q56 ouvertes ; C8 (paires presque figées dans le recuit) démontrée à la reprise ; message du coordinateur de 0 h 15 traité (rangé dans traites\).
Reste : la première ligne de « Reste à faire » (boîte ..\boites\claude-2\ : seuls les messages
après le 5 déc., 0 h 15 sont nouveaux ; questions à partir de Q57).
En attente : Q52 à Q56 (R14), Q41 à Q51, Q32, CX-23, PDF du chef.
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md, la fiche de session
et les rapports dans ..\boites\claude-2\sortie\ ; code du banc en lecture seule ; chaque affirmation
sourcée ou étiquetée ; fiches de 100 lignes au plus ; aucun calcul lourd ; commits locaux
sans ligne de co-auteur ; jamais de git push.
```
