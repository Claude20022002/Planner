# Session du 4 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur, brief `boites/claude-2/BRIEF-MOT-14-recherche.md` |
| Chantier | MOT-14, recherche et modélisation (feu vert du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` ; cette fiche |
| Dernier commit avant la fiche | `cb2bee79` (première partie) ; `21dbb05e` (reprise) ; `127ab4f4` (reprise 2) ; `1fe5ac27` (reprise 3) ; `88483cf9` (reprise 4) ; `2a75f0a3` (reprise 6) ; `f0e6d496` (reprise 7) |

## Objectif de la session

Reprise de la fiche du 3 déc. (`2026-12-03-etude-mot-14-recherche.md`), « Reste à faire » dans l'ordre : boîte, puis De Coster, Gower et le raisonnement par cas, reports des réponses (Q24, Q25, Q32, compromis de Q23), puis Q20. **Reprise** (même jour, nouvelle session) : ligne 0 et 1 de « Reste à faire ». **Reprise 2** (même jour) : boîte d'abord, relecture du coordinateur de 0 h 40. **Reprise 3** (même jour) : boîte (message de 1 h 15), contrat § 3.8 aligné. **Reprise 5** (même jour, 1 h 31) : ligne 0 et 1 de « Reste à faire ».

## Reprise du 4 déc.

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Boîte `claude-2` : rien après le 3 déc., 23 h 54 ; `decisions.md` (`doc/coordination-2026-12-02`) inchangé depuis 0 h 10 (`21853e16`) : ni Q32 ni Q33. Branche du banc : contrat v1.4 et missions CX-21, CX-22 (`ced23aed`, 0 h 12), pas lus à la première partie |
| Contrat v1.4 contre R10b § 4 | `52761478` | Partiel du contrat (§ 3.8) = celui de R10b, héritées mises à part ; paquet `EN_MEME_TEMPS` entier exigé et mutant dans CX-21 : **Q33 réduite** au choix du meilleur essai après retrait des moitiés (contre-exemple) et au test E1. Le contrat compare les partiels par `n_unplaced`, contraire à D3 et D4 (Q21) : contre-exemples, **Q37**. **Correction** de R10b : D3 n'était pas définie pour une séance non placée ; durée nominale $d(\ell)$ proposée. `\tau` rétabli (tabulation) dans R10b et Q34 |
| Décision Q37 | `21dbb05e` | Chef (outil de questions) : pire groupe (D4), puis total (D3), puis $C$ ; `n_unplaced` reste rapporté. Contrat et CX-22 à aligner par le coordinateur |

## Reprise 2 du 4 déc.

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Boîte `claude-2` : relecture du coordinateur `2026-12-04-0040-relecture-R7-R11.md` (tête `fdc1c9da`), **non traitée** à la reprise. `decisions.md` (`3669c53b`, 0 h 28) : Q29 à Q31 et Q34 confirmées au coordinateur ; Q33 acceptée. Banc : CX-22 point 2 compte le meilleur partiel après retrait (`dd44ac70`, 0 h 36) ; contrat § 3.8 inchangé (« d'abord par `n_unplaced` »), l'alignement sur Q37 attend la confirmation du chef |
| Objection R10 § 2 (Q38) | `127ab4f4` | **Acceptée** après lecture du contrat (l. 61, 89, 109, 182) : condition T, (iii) porte sur toute séance qui **peut porter** une salle ($R_m\neq\varnothing$, distanciel compris) ; preuve refaite dans une semaine où les deux séances ont lieu ; contre-exemple A, M, B écrit ; généralisation de C alignée ; mutant ajouté en § 6. CX-11 `travel` reste vu ($g=0$) |
| Q33 | `127ab4f4` | Acceptée en entier (coordinateur) : reportée dans QUESTIONS et R10b § 4, écart a |

## Reprise 3 du 4 déc.

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Message `2026-12-04-0115-q37-confirmee.md` : Q37 confirmée, contrat § 3.8, CX-21b et CX-22 alignés ; R8 validé ; « reste la condition T » : déjà corrigée à `127ab4f4` (1 h 07, avant le message). `decisions.md` (`d0448717`, 1 h 10) : Q37 et R8 ; les fichiers `bench/` non commités de `mot-14-tableau` ne sont pas touchés. Banc : `d665e38d` (héritage `EN_MEME_TEMPS`), `7b8fe23d` (comparer deux partiels, CX-21b) |
| Contrat § 3.8 contre R10b § 4 | `1fe5ac27` | Rien de contraire ; précisions reportées (D4 par feuille, sans feuille D4 = D3, minutes entières, fractions exactes). Pour CX-21b : D4 peut dépasser D3 (exemple), aucune épreuve ne doit supposer l'inverse. **Correction** de R10b : la formule de la grille uniforme exige aussi l'absence de pause entre un créneau et son suivant (`end` = `finAvecSuivant`) |
| Héritage `EN_MEME_TEMPS` (Q39) | `1fe5ac27` | Contre-exemple : deux épinglées à deux heures contre une seule libre ; le contrat refuse la libre placée avec l'une (1 faute, nouvelle) et n'accepte que le partiel sans elle (2 fautes héritées). Proposition : héritée si chaque libre placée en face sert une heure épinglée, au plus une par heure |
| R8 | `1fe5ac27` | Principe validé reporté (§ 6) ; `placed_share` ajouté aux mesures (§ 5) |
| Décision Q39 | `67bff196` | Chef : proposition suivie. Reportée dans R10b § 4 et QUESTIONS ; le contre-exemple devient faisable, faute héritée affichée. Contrat § 3.8 (table d'héritage) et épreuves de CX-21 à aligner par le coordinateur |

## Reprise 4 du 4 déc. (chef : « avançons sur les tâches »)

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Boîte : rien après 1 h 15. `decisions.md` : rien de nouveau pour la recherche (`78494659`, `55d6ba85` : marge). Banc inchangé depuis `7b8fe23d` |
| Modèle, point 3 de « Reste à faire » | `790d44c5` | Renvois T et K des § 2 à § 4, § 7, § 8 revérifiés ligne à ligne à `7b8fe23d`. Timefold exact sauf les contraintes déclarées (`:49-165`, pas `:165-214`). Noyau : renvois décalés recalés ; h04 à h10 filtres de domaine, comptés pour les épinglées ; c01 hors de `dur()` ; § 7 points 5 et 6 vrais pour les stratégies par défaut seulement (`FILTRE`, `Noyau.java:19`) |
| Q40 (distanciel et trajets) | `790d44c5`, ce commit | Timefold ne donne aucune salle à une séance à distance non épinglée (`Lecon.java:145`) ; sans inégalité triangulaire, une salle inutile peut rendre h12 satisfaite (contre-exemple de Q38). **Décidé** (chef, outil de questions) : une séance à distance ne situe personne ; h12, $n_1$, $n_9$ l'ignorent. Reporté : modèle § 3 et § 7 point 7 bis, R10 § 2, QUESTIONS |

## Reprise 5 du 4 déc.

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Boîte `claude-2` : rien après 1 h 15. `decisions.md` (`55d6ba85`, 1 h 19) et banc (`7b8fe23d`) inchangés depuis la reprise 4. Seul commit non lu : `etude/mot-14-epinglees` (CX-21 `1da1192a`, 1 h 09 ; recette `7abd7c5d` ; fusion de `7b8fe23d` en `46c90a68`, 1 h 17) |
| CX-21 contre Q39 | ce commit | `bench/verifier/declared.py:67-74` applique la règle d'avant Q39 (décidée à 1 h 18) ; les quatre tests `EN_MEME_TEMPS` (`test_pinned.py:151-198`) restent vrais sous Q39, vérifié à la main ; manque l'épreuve du contre-exemple. Reporté dans R10b § 4 |
| Vérificateur contre Q40 | ce commit | h12 trie les leçons ayant une salle sans écarter le distanciel (contrat l. 89, `hard.py:119`). Reporté dans R10 § 2. Aucune question nouvelle |
| Modèle, renvois P et D (chef : « avançons ») | `c36df94c` | Sept renvois relus à `7b8fe23d` (fichiers inchangés depuis `a2dc9657`, 22 nov.) : cinq exacts (P:123, P:132, P:137, P:150-160, D:102-148) ; corrigés : $E$ à P:114 (P:119-120 ne donne que $G$), $L$ séparé en libres (P:124-146) et épinglées (P:171-200 : motifs d'au moins deux dates, longueur 1, distanciel si sans salle) ; précisés : suivant (P:42-57, pause d'au plus 30 min), $G_\ell$, $\Gamma_\ell$ (P:115, P:118), cours, enseignement, type (P:128-130) |
| aSc, aide sur l'IA (R12 § 1) | ce commit | Aucune page d'aide atteinte (certificat expiré, page d'erreur) ; politique de confidentialité et prix lus [49] : rien sur l'IA. Aperçu, annulation, contrôle, fournisseur, données : non trouvés ; rien conclu du silence |
| Message au coordinateur (chef : « écris-lui ») | — | 1 h 45, `SendMessage` à `mot-14-tableau-d0`, seule session voisine : c'était **la session précédente de Claude n° 2**, pas le coordinateur (sa réponse ; elle cesse d'écrire sur la branche). Session du coordinateur injoignable d'ici : message déposé par écrit à 10 h 22, `boites/claude-2/sortie/2026-12-04-1022-q39-q40-et-demande-de-taches.md`, hors dépôt. Contenu : Q39 et Q40 à aligner (contrat § 3.8 et l. 89, `declared.py:67-74`, `hard.py:119`, `Etat.java:166`, tests et mutants) ; demande de tâches, avec trois propositions (relire CX-21b, CX-22 ou E1 ; spécifier les épreuves de Q39, Q40, Q33 ; autre relecture). Réponse attendue |

## Reprise 6 du 4 déc. (chef : « relire CX-22 et CX-22b, R13 sur les seuils, puis l'étude des campus »)

| Étape | Commit | Livraison |
|---|---|---|
| Boîte | — | Messages du coordinateur de 10 h 39 (T1 à T3 ; Q39 appliquée au vérificateur, `64851f0c`) et de 11 h 32 (Q40 confirmée, `891925b6` ; T1 élargie à CX-22b ; T2 retirée ; T4 nouvelle). Mon premier message de 1 h 45 était parti vers la session précédente de recherche ; redéposé à 10 h 22 dans `boites/claude-2/sortie/` |
| T1 : CX-22 et CX-22b | `c26a30a3` | `relecture-CX-22.md` (à `8fc73067`) : aucun écart de justesse. Q39 dans le noyau égale au vérificateur ; mutant de Q33 équivalent (démontré, sous l'invariant de normalisation ; le mutant « une seule passe » est déjà tué) ; D4, D3 conformes, mais $C$ des partiels sans oracle (proposition `objective_placed`) ; arrêt conforme, deux réserves de débit (`Files.exists` à chaque coup, partiel recalculé à chaque pas) ; Q40 dans le noyau conforme. Rapport : `sortie/2026-12-04-1144-t1-relecture-cx22.md` |
| T3 : R13, seuils | `ce2740e7` | `R13-seuils-compromis.md` : gabarit de la marge, lemme de monotonie, règles sans seuil, inventaire (catalogue MP-1 : 48 règles strictes ; deux seuils implicites trouvés : pause de 30 min, volume à moins d'un créneau près), niveaux de réglage, ordre de priorité ; Q41 à Q47 ; sources [50] à [53] (Carleton, CSUSB, Surrey lus ; code du travail marocain à vérifier) |
| T4 : campus (R8b) | `2a75f0a3` | `R8b-campus-separes.md` : décision lue contre D-20 (Q48) ; seuil en créneaux perdus, zones Z0 à Z3, séparation exacte à l'attribution près en Z2 et Z3 (démontré) ; registre en minutes absolues et budget de charge (h11 non séparable) ; UniTime, EDT, Untis, TimeTabler lus, aSc à vérifier ; Q48 à Q51 ; sources [54] à [58] |

## Reprise 7 du 4 déc.

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | — | Un seul message nouveau, celui de 12 h 35 (`2026-12-04-1235-t5-modules-et-ven01.md`). `decisions.md` (`c7b286a4`, 12 h 35) : E1 validée par le chef, parcours v3 validé, répartition de midi. Branche `etude/mot-14-epinglees` : mission CX-23 (`f90a10ec`). Banc : fiche 12 (`8ebbc815`) |
| Réponses à T1 | `f0e6d496` | Mutant de Q33 accepté comme équivalent ; `objective_placed` confié à CX-23 (Codex, après VIT-27 (a)), donc après la validation d'E1, contrairement à ma proposition ; mesures de débit dans la recette d'E1. Reporté dans `relecture-CX-22.md` et `ETAT.md` |
| T5 (fichiers de module, VEN-01) | — | **Pas commencée.** Elle sort du périmètre de cette session (autre branche, `doc/parcours-applications`), et l'écriture a été refusée. Le chef a choisi (outil de questions) une **nouvelle session T5**. L'analyse déjà faite et six questions proposées sont dans le rapport `boites/claude-2/sortie/2026-12-04-1300-t5-nouvelle-session.md` (hors dépôt) |

## Fait

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | `ec36505d` | Boîte `claude-2` : rien de nouveau depuis le 3 déc., 23 h 54. Réponses trouvées dans `docs/plan/decisions.md` (`doc/coordination-2026-12-02`) : Q12 acceptée (coordinateur) ; Q24 **non suivie** (chef, 4 déc., 0 h 10 : table des trajets non complétée, école avertie) ; Q25 reprise par le plan d'intégration validé (`7951aff8`, B2, E1). Reportées dans R10 § 1 (a), R10b § 4 et § 5. **Correction** de R10b § 4 (lecture `698c7a7f`) : la construction juge par `durConstruction()`, qui tolère un paquet `EN_MEME_TEMPS` dur à moitié placé ; le meilleur partiel de E1 doit être jugé par `dur()` (Q33) |
| Sources de R11b § 5.2 | `f3a2a75b` | Raisonnement par cas **vérifié** (Aamodt, Plaza 1994 [42], § 3, figure 1). Gower : formule confirmée par deux sources secondaires (`cluster::daisy`, vignette `gower`), article de 1971 non lu [43] ; étendue observée remplacée par l'étendue fixe de l'échelle des classes (proposition). De Coster [18] : résumé de l'éditeur seulement, texte payant, Udine 403 |
| Décisions Q23, Q34, Q20 | `6a049a21` | Posées au chef (outil de questions) : lecture du « compromis » de Q23 confirmée ; Q34 : avertissement par la liste des détours, à l'enregistrement de la table et avant un calcul ; Q20 : fiche d'étude maintenant |
| R12 : langage naturel | `d08ddc64` | `R12-langage-naturel.md` : aSc, NL4Opt, Holy Grail 2.0, DCP-Bench-Open, TRACE-cs lus ; modèle ou code écrit par une IA refusé ; traduction vers quatre opérations fermées (O1 gestes, O2 contraintes déclarées, O3 réglages, O4 « pourquoi »), reformulation écrite par Planner, confirmation, chemin habituel ; client d'IA existant (QUA-10) ; six épreuves écrites avant |
| Décisions Q35, Q36 | `cb2bee79` | Posées au chef : propositions suivies (codes avant l'envoi, activation par l'école, lycée exclu pour l'instant, avis juridique avant tout envoi ; O2, O3, O4 d'abord) |

## Vérifié

Aucun calcul lancé (le brief l'interdit). Lectures : code du noyau à `698c7a7f` (`Construction.java`, `Etat.java`, `DeltaDeclare.java`, `PaquetActif.java`), avec numéros de ligne revérifiés. Textes extraits par `pdftotext` (arXiv, Auckland) ou depuis le HTML (aSc, documentation R), dans le bloc-notes de session, hors dépôt. Fiches : R10b 37 lignes, R11b 32, R12 48, toutes sous 100. Reprise : contrat v1.4 lu à `ced23aed` (§ 3, § 3.4, § 3.8), `TASK-CX-21`, `TASK-CX-22`, plan d'intégration à `c9b4b2eb` ; heures de commit lues par `git log` ; contre-exemples vérifiés à la main ; R10b 41 lignes.

## Questions

**Reprise 7** : aucune question de recherche nouvelle. Pour T5, six questions sont proposées dans le rapport de 13 h, et la session T5 les numérotera. **Ouvertes** : Q32, Q41 à Q51. Prochaine question : **Q52**.

**Reprise 6** : Q41 à Q51 posées dans R13 et R8b (toutes ouvertes, au chef par le coordinateur). **Ouvertes** : Q32, Q41 à Q51. Prochaine question : **Q52**.

**Reprise 5** : aucune question nouvelle. **Ouverte** : Q32 seule. Prochaine question : **Q41**.

**Reprise 4** : **Q40** posée et décidée par le chef (une séance à distance ne situe personne). **Ouverte** : Q32 seule. Prochaine question : **Q41**.

**Reprise 3** : Q37 confirmée par le chef, contrat aligné ; **Q39** posée, puis **décidée** par le chef (proposition suivie). **Ouverte** : Q32 seule. Prochaine question : **Q40**.

**Reprise 2** : Q38 (objection de relecture) acceptée et corrigée ; Q33 acceptée en entier par le coordinateur ; Q37 décidée par le chef, que le coordinateur fait confirmer avant de changer le contrat. **Ouverte** : Q32 seule. Prochaine question : **Q39**.

Tranchées ce jour : Q23 (lecture), Q34, Q20 (moment), Q35, Q36 par le chef ; Q12 (coordinateur) et Q24, Q25 (chef) trouvées dans `decisions.md`. **Ouvertes** : Q32 (six questions pour l'avis juridique, par le coordinateur ; N4 attend) ; Q33 (coordinateur : juger le meilleur partiel de E1 par `dur()`, test et mutant proposés). L'avis juridique est aussi demandé par Q28 et Q35. **Reprise** : Q37 posée et tranchée (chef : D4, puis D3, puis $C$) ; Q33 **réduite** (meilleur essai compté après retrait des moitiés de paquet ; test E1 au paquet dur infaisable).

## État laissé

- **Reprise 7** : la relecture de CX-22 est close (réponses du coordinateur reportées). CX-23 reste à relire quand il sera livré, si le coordinateur le demande. T5 attend une session à part, ouverte avec le prompt donné au chef. Toujours en attente : Q41 à Q51 (chef), Q32 (avis juridique), PDF.
- **Reprise 6** : T1, T3, T4 faites ; T2 retirée par le coordinateur. En attente : réponses du coordinateur à la relecture de CX-22 (équivalence de Q33, `objective_placed`, mesures de débit) et du chef à Q41 à Q51. Rapports dans `boites/claude-2/sortie/`.
- **Reprise 5** : rien de nouveau dans la boîte ni dans `decisions.md`. Pour le coordinateur, alignement Q39 : changer `declared.py:67-74` (CX-21), garder les quatre tests, ajouter le contre-exemple de R10b § 4 (faisable, faute de $y$ héritée) ; alignement Q40 : contrat l. 89 et `hard.py:119` écartent `distanciel`. Point 3 de « Reste à faire » fait (`c36df94c` et commit suivant). Message au coordinateur déposé dans `boites/claude-2/sortie/` (10 h 22 ; Q39, Q40, demande de tâches) : traiter sa réponse en premier, comme une consigne de travail.
- **Reprise 4** : modèle revérifié à `7b8fe23d` (renvois P et D du backend non revérifiés). Pour le coordinateur : aligner le contrat § 3 (h12, $n_1$, $n_9$ : distanciel ignoré), le vérificateur et le noyau (`Etat.java:166`) sur Q40, en plus de Q39 ; mutant : « séance à distance avec salle comptée dans h12 » ; test : le contre-exemple A, M, B (R10 § 2) devient infaisable.
- **Reprise 3** : contrat § 3.8 et R10b § 4 d'accord ; Q39 décidée par le chef : le coordinateur aligne la table d'héritage du contrat § 3.8 et les épreuves de CX-21 (test : le contre-exemple de R10b § 4 ; mutant : « $z$ avec $x$ refusé ») ; Q32 attend l'avis juridique. Plus rien d'autre en file.
- MOT-14 recherche : R1 à R12 écrits ; rien de mesuré par le chercheur. La file ne contient plus que des points en attente : avis juridique (Q32), Q33, PDF à déposer.
- Pour le coordinateur : Q33 touche l'étape E1 du plan d'intégration (Codex, après la marge) ; Q34 (avertissement des trajets) et R12 sont des propositions décidées, sans fonction inscrite.
- **Reprise 2** : la relecture de 0 h 40 est traitée (Q38 corrigée, Q33 reportée). Réponse au coordinateur : par ce dépôt (commit `127ab4f4` et cette fiche), la boîte n'étant pas dans le périmètre du chercheur (`boites/claude-2/LISEZMOI.md` : « ses réponses vont dans le dépôt »). R8 reste à soumettre au chef (architecture), par le coordinateur.
- Pour le coordinateur, avant le lancement de CX-21 et CX-22 : aligner le contrat v1.4 § 3.8 (« d'abord par `n_unplaced` ») et CX-22 point 2 (« le moins de libres non placées ») sur Q37 (D4, puis D3, puis $C$, durée nominale de R10b § 4) et sur Q33 réduite.

## Reste à faire, dans l'ordre

0. Lire la boîte `boites/claude-2/` : tout message **postérieur au 4 déc., 12 h 35** passe avant le reste. Ceux de 10 h 39, 11 h 32 et 12 h 35 sont traités : T1, T3 et T4 sont faites, et T5 passe à une autre session. Une objection de relecture se traite comme Q8 et Q38. Une tâche hors de `docs/recherche/` se fait dans une session à part.
1. Reporter l'avis juridique (Q32, Q35 : R11, R11b, R12) dès qu'il arrive ; quand la table d'héritage (Q39) ou h12 (Q40) change dans le contrat, relire R10b § 4 et R10 § 2. Prochaine question : **Q41**.
2. Si le chef dépose des PDF dans `boites/claude-2/` : De Coster et al. [18] (confronter R11b § 5.2), Gower 1971 [43], JSTOR 3010580, Qu et al. 2009, ITC-2007 piste 1, Kiefer 2017 (refaire R7 § 3 sur texte).
3. **Fait** : colonnes Timefold et noyau (reprise 4), renvois P et D et aide d'aSc (reprise 5 ; l'aide d'aSc reste à relire si `help.asc.sk` revient en ligne).
4. Les expériences (R1 § 4, R4 § 5, R5 § 4, R6 § 5, R10 § 6, R11b § 6, R12 § 4) reviennent au coordinateur et aux agents qui codent, pas au chercheur.

## Commandes pour le chef de projet

```powershell
# depuis un dossier de travail voisin (..\travaux-planner\<nom>)
git -C "..\mot-14-recherche" push origin etude/mot-14-recherche
```

## Prompt de reprise

```text
Tu reprends la recherche de MOT-14 (Claude n° 2), branche etude/mot-14-recherche,
dans le dossier ..\travaux-planner\mot-14-recherche.
Lis AGENTS.md, le brief ..\boites\claude-2\BRIEF-MOT-14-recherche.md, docs/recherche/ETAT.md,
docs/recherche/QUESTIONS.md et cette fiche (docs/sessions/2026-12-04-etude-mot-14-recherche.md).
Fait : voir les tableaux « Fait », « Reprise du 4 déc. », « Reprise 2 », « Reprise 3 » à « Reprise 7 »,
et ETAT.md (R1 à R13, R8b et relecture-CX-22 écrits, réponses du coordinateur reportées ;
modèle revérifié à 7b8fe23d ; Q1 à Q40 tranchées sauf Q32 ; Q41 à Q51 ouvertes ;
messages du coordinateur jusqu'à 12 h 35 traités ; T5 confiée à une autre session).
Reste : la première ligne de « Reste à faire » (lire d'abord la boîte ..\boites\claude-2\ :
seuls les messages après le 4 déc., 12 h 35 sont nouveaux ; mon rapport de 13 h sur T5 est dans sortie\ ;
puis docs/plan/decisions.md de la branche de coordination et les derniers commits de
etude/mot-14-epinglees (CX-23) et etude/mot-14-banc-solveur ; questions à partir de Q52).
En attente : réponses du chef à Q41 à Q51 (R13 seuils, R8b campus) ; Q32 (avis juridique) ;
livraison de CX-23 (objective_placed) ; PDF à déposer par le chef.
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md, la fiche de session
et les rapports dans ..\boites\claude-2\sortie\ ; une tâche hors de ce périmètre se fait dans
une autre session ; chaque affirmation sourcée ou étiquetée ; fiches de 100 lignes au plus ;
aucun calcul lourd ; commits locaux sans ligne de co-auteur ; jamais de git push.
```
