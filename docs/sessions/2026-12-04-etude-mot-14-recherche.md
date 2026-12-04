# Session du 4 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur, brief `boites/claude-2/BRIEF-MOT-14-recherche.md` |
| Chantier | MOT-14, recherche et modélisation (feu vert du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` ; cette fiche |
| Dernier commit avant la fiche | `cb2bee79` |

## Objectif de la session

Reprise de la fiche du 3 déc. (`2026-12-03-etude-mot-14-recherche.md`), « Reste à faire » dans l'ordre : boîte, puis De Coster, Gower et le raisonnement par cas, reports des réponses (Q24, Q25, Q32, compromis de Q23), puis Q20.

## Fait

| Étape | Commit | Livraison |
|---|---|---|
| Boîte et décisions | `ec36505d` | Boîte `claude-2` : rien de nouveau depuis le 3 déc., 23 h 54. Réponses trouvées dans `docs/plan/decisions.md` (`doc/coordination-2026-12-02`) : Q12 acceptée (coordinateur) ; Q24 **non suivie** (chef, 4 déc., 0 h 10 : table des trajets non complétée, école avertie) ; Q25 reprise par le plan d'intégration validé (`7951aff8`, B2, E1). Reportées dans R10 § 1 (a), R10b § 4 et § 5. **Correction** de R10b § 4 (lecture `698c7a7f`) : la construction juge par `durConstruction()`, qui tolère un paquet `EN_MEME_TEMPS` dur à moitié placé ; le meilleur partiel de E1 doit être jugé par `dur()` (Q33) |
| Sources de R11b § 5.2 | `f3a2a75b` | Raisonnement par cas **vérifié** (Aamodt, Plaza 1994 [42], § 3, figure 1). Gower : formule confirmée par deux sources secondaires (`cluster::daisy`, vignette `gower`), article de 1971 non lu [43] ; étendue observée remplacée par l'étendue fixe de l'échelle des classes (proposition). De Coster [18] : résumé de l'éditeur seulement, texte payant, Udine 403 |
| Décisions Q23, Q34, Q20 | `6a049a21` | Posées au chef (outil de questions) : lecture du « compromis » de Q23 confirmée ; Q34 : avertissement par la liste des détours, à l'enregistrement de la table et avant un calcul ; Q20 : fiche d'étude maintenant |
| R12 : langage naturel | `d08ddc64` | `R12-langage-naturel.md` : aSc, NL4Opt, Holy Grail 2.0, DCP-Bench-Open, TRACE-cs lus ; modèle ou code écrit par une IA refusé ; traduction vers quatre opérations fermées (O1 gestes, O2 contraintes déclarées, O3 réglages, O4 « pourquoi »), reformulation écrite par Planner, confirmation, chemin habituel ; client d'IA existant (QUA-10) ; six épreuves écrites avant |
| Décisions Q35, Q36 | `cb2bee79` | Posées au chef : propositions suivies (codes avant l'envoi, activation par l'école, lycée exclu pour l'instant, avis juridique avant tout envoi ; O2, O3, O4 d'abord) |

## Vérifié

Aucun calcul lancé (le brief l'interdit). Lectures : code du noyau à `698c7a7f` (`Construction.java`, `Etat.java`, `DeltaDeclare.java`, `PaquetActif.java`), avec numéros de ligne revérifiés. Textes extraits par `pdftotext` (arXiv, Auckland) ou depuis le HTML (aSc, documentation R), dans le bloc-notes de session, hors dépôt. Fiches : R10b 37 lignes, R11b 32, R12 48, toutes sous 100.

## Questions

Tranchées ce jour : Q23 (lecture), Q34, Q20 (moment), Q35, Q36 par le chef ; Q12 (coordinateur) et Q24, Q25 (chef) trouvées dans `decisions.md`. **Ouvertes** : Q32 (six questions pour l'avis juridique, par le coordinateur ; N4 attend) ; Q33 (coordinateur : juger le meilleur partiel de E1 par `dur()`, test et mutant proposés). L'avis juridique est aussi demandé par Q28 et Q35.

## État laissé

- MOT-14 recherche : R1 à R12 écrits ; rien de mesuré par le chercheur. La file ne contient plus que des points en attente : avis juridique (Q32), Q33, PDF à déposer.
- Pour le coordinateur : Q33 touche l'étape E1 du plan d'intégration (Codex, après la marge) ; Q34 (avertissement des trajets) et R12 sont des propositions décidées, sans fonction inscrite.

## Reste à faire, dans l'ordre

0. Lire la boîte `boites/claude-2/` : toute nouvelle suite du coordinateur passe avant le reste. Une objection de relecture se traite comme Q8.
1. Reporter la réponse à Q33 (R10b § 4) et l'avis juridique (Q32, Q35 : R11, R11b, R12) dès qu'ils arrivent. Prochaine question : **Q37**.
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
Fait : voir le tableau « Fait » et ETAT.md (R1 à R12 écrits, Q1 à Q36 sauf Q32 et Q33 tranchées).
Reste : la première ligne de « Reste à faire » (lire d'abord la boîte ..\boites\claude-2\ et
docs/plan/decisions.md de la branche de coordination ; questions à partir de Q37).
En attente : Q32 (avis juridique), Q33 (coordinateur), PDF à déposer par le chef.
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md et la fiche de session ;
chaque affirmation sourcée ou étiquetée ; fiches de 100 lignes au plus ; aucun calcul lourd ;
commits locaux sans ligne de co-auteur ; jamais de git push.
```
