# Session du 4 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur, brief `boites/claude-2/BRIEF-MOT-14-recherche.md` |
| Chantier | MOT-14, recherche et modélisation (feu vert du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` ; cette fiche |
| Dernier commit avant la fiche | `cb2bee79` (première partie) ; `21dbb05e` (reprise) ; `127ab4f4` (reprise 2) |

## Objectif de la session

Reprise de la fiche du 3 déc. (`2026-12-03-etude-mot-14-recherche.md`), « Reste à faire » dans l'ordre : boîte, puis De Coster, Gower et le raisonnement par cas, reports des réponses (Q24, Q25, Q32, compromis de Q23), puis Q20. **Reprise** (même jour, nouvelle session) : ligne 0 et 1 de « Reste à faire ». **Reprise 2** (même jour) : boîte d'abord, relecture du coordinateur de 0 h 40.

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

**Reprise 2** : Q38 (objection de relecture) acceptée et corrigée ; Q33 acceptée en entier par le coordinateur ; Q37 décidée par le chef, que le coordinateur fait confirmer avant de changer le contrat. **Ouverte** : Q32 seule. Prochaine question : **Q39**.

Tranchées ce jour : Q23 (lecture), Q34, Q20 (moment), Q35, Q36 par le chef ; Q12 (coordinateur) et Q24, Q25 (chef) trouvées dans `decisions.md`. **Ouvertes** : Q32 (six questions pour l'avis juridique, par le coordinateur ; N4 attend) ; Q33 (coordinateur : juger le meilleur partiel de E1 par `dur()`, test et mutant proposés). L'avis juridique est aussi demandé par Q28 et Q35. **Reprise** : Q37 posée et tranchée (chef : D4, puis D3, puis $C$) ; Q33 **réduite** (meilleur essai compté après retrait des moitiés de paquet ; test E1 au paquet dur infaisable).

## État laissé

- MOT-14 recherche : R1 à R12 écrits ; rien de mesuré par le chercheur. La file ne contient plus que des points en attente : avis juridique (Q32), Q33, PDF à déposer.
- Pour le coordinateur : Q33 touche l'étape E1 du plan d'intégration (Codex, après la marge) ; Q34 (avertissement des trajets) et R12 sont des propositions décidées, sans fonction inscrite.
- **Reprise 2** : la relecture de 0 h 40 est traitée (Q38 corrigée, Q33 reportée). Réponse au coordinateur : par ce dépôt (commit `127ab4f4` et cette fiche), la boîte n'étant pas dans le périmètre du chercheur (`boites/claude-2/LISEZMOI.md` : « ses réponses vont dans le dépôt »). R8 reste à soumettre au chef (architecture), par le coordinateur.
- Pour le coordinateur, avant le lancement de CX-21 et CX-22 : aligner le contrat v1.4 § 3.8 (« d'abord par `n_unplaced` ») et CX-22 point 2 (« le moins de libres non placées ») sur Q37 (D4, puis D3, puis $C$, durée nominale de R10b § 4) et sur Q33 réduite.

## Reste à faire, dans l'ordre

0. Lire la boîte `boites/claude-2/` : tout message **postérieur au 4 déc., 0 h 40** passe avant le reste (celui de 0 h 40 est traité). Une objection de relecture se traite comme Q8 et Q38.
1. Reporter l'avis juridique (Q32, Q35 : R11, R11b, R12) dès qu'il arrive ; si le contrat v1.4 § 3.8 change (Q37 confirmée), le relire contre R10b § 4 (ordre D4, D3, $C$ ; durée nominale $d(\ell)$). Prochaine question : **Q39**.
2. Si le chef dépose des PDF dans `boites/claude-2/` : De Coster et al. [18] (confronter R11b § 5.2), Gower 1971 [43], JSTOR 3010580, Qu et al. 2009, ITC-2007 piste 1, Kiefer 2017 (refaire R7 § 3 sur texte).
3. Si le chef le demande : revérifier ligne à ligne les colonnes Timefold et noyau du modèle (§ 3, § 4) ; lire l'aide en ligne d'aSc sur son panneau IA (R12 § 1).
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
Fait : voir les tableaux « Fait », « Reprise du 4 déc. » et « Reprise 2 », et ETAT.md
(R1 à R12 écrits ; Q1 à Q38 tranchées sauf Q32 ; relecture du coordinateur de 0 h 40 traitée).
Reste : la première ligne de « Reste à faire » (lire d'abord la boîte ..\boites\claude-2\ :
seuls les messages après le 4 déc., 0 h 40 sont nouveaux ; puis docs/plan/decisions.md de la
branche de coordination et les derniers commits de etude/mot-14-banc-solveur, contrat § 3.8 ;
questions à partir de Q39).
En attente : Q32 (avis juridique), confirmation de Q37 par le chef et alignement du contrat,
PDF à déposer par le chef.
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md et la fiche de session ;
chaque affirmation sourcée ou étiquetée ; fiches de 100 lignes au plus ; aucun calcul lourd ;
commits locaux sans ligne de co-auteur ; jamais de git push.
```
