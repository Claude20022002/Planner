# Session du 3 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur, brief `boites/claude-2/BRIEF-MOT-14-recherche.md` |
| Chantier | MOT-14, recherche et modélisation (feu vert du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` ; cette fiche |

## Objectif de la session

Travaux du brief, dans l'ordre : R3, R2, R4, R6, R1, R5, relecture du modèle. Puis la suite du coordinateur (`boites/claude-2/2026-12-03-suite-recherche.md`) : Q8, décisions à reporter, R6 § 4 en coups par seconde, plan de la LNS. Une étape de 45 minutes au plus, un commit et une ligne d'`ETAT.md` par étape.

## Fait

| Étape | Commit | Livraison |
|---|---|---|
| Suite 4 : plan LNS | `562bf90c` | `PLAN-LNS.md` sans code : existant du noyau avec lignes, sept interfaces (gelée distincte de `fixe`, partenaires restreints à la fenêtre…), huit étapes avec tests et mutants, ablations, ordre de codage |
| Suite 3 : R6 § 4 | `a0134a50` | Ajustement $a\approx15$, $11$ retiré ($p$ non constant) ; modèle en coups $\tau=t_r+p\,t_e$ ; quatre prédictions écrites **avant** la mesure serveur de CX-17, quatre cas de réfutation |
| Suite 1 et 2 | `607c14f7`, `5a995580` | Borne générale des chassées (grilles qui se chevauchent), coûts refaits (10 ms exact, 35 à 70 ms glouton) ; Q7 au pas 6 de R2, Q5 dite dans R2 |
| Décisions et Q8 | `378ea519`, `d2fd17e5` | Décisions du chef Q1, Q2, Q7 reportées (R3, modèle § 11, schéma du profil) ; Q5 reportée ; objection Q8 du coordinateur acceptée et corrigée (profondeur 1 exacte pour une seule chassée) |
| Modèle | `ef24dca2` | `MODELE_MATHEMATIQUE.md` relu contre le contrat v1.3 : toutes les définitions écrites sans renvoi au code (ensembles, décomptes durs, termes souples, $P$, réunions, volume, multiplicateurs de semaines) ; trois erreurs corrigées (salle en distanciel, $s_{10}$, $o_{01}$) ; filtre de conflit fixe seulement sans jour fermé |
| R5 | `7c34601d`, `3c335b93` | Une LNS retenue : 4 types de fenêtres guidées par le coût, taille adaptative de 8 à 64, reconstruction par le noyau (CP-SAT au banc seulement), 4 critères d'arrêt ; expérience, ablation, critère de décision. Seuils : hypothèses |
| R1 | `0afa430e` | Lach et Lübbecke 2012 et Burke et al. 2010 lus en entier ; Hall par case insuffisant avec les séances doubles (contre-exemple), donc étape 1 = borne ; supernœuds définis pour nos séances ; protocole de mesure |
| R6 | `f67b5224` | Segmentation par ressource démontrée exacte (théorème 5) ; segments globaux = raffinement, d'où un test de non-régression ; $K_u\le 2m_u-1$ ; coût par coup en fonction de $k_u$ ; vœux datés sans segments ; § 5.2 du modèle complété |
| R4 | `59f3ef73` | Borne par feuille démontrée (théorème 1, lemmes 2 et 3, concavité en $\alpha$) ; assemblages A et B avec les blocs actuels ; six fautes qui la rendraient fausse ; expérience et mutants proposés |
| R2 | `0bee495b` | Schéma JSON du profil θ ; θ0 et trois profils types, une étiquette par valeur ; composition en 7 pas ; P1 corrigé (lemme F), P2 démontré sous (H1)-(H4) avec contre-exemples (repli, modules qui relâchent), P3 par construction, P4 réduit au lemme L ; § 10 du modèle aligné |
| R3 | `b1d3a6b4` | Phillips et al. 2017, Müller et al. 2009 et Müller, Rudová 2004 lus en entier. § 1 complété ; élargissement critiqué : sans preuve, sans salles, trop large dans le temps. Profondeur 1 exhaustive ; $\lambda=5$, $\omega^r=1$, $\omega^t=\omega^j=4$ proposés (hypothèses) ; manques du banc de déplacements ; § 11 du modèle aligné |

## Vérifié

R2 : les quatre profils sont valides contre le schéma, et dix profils fautifs sont refusés (dont c01, c02, h01 à h03 en souple) (`jsonschema` 4.26, `bench-venv` ; script de travail hors dépôt). Aucun calcul de solveur lancé (le brief l'interdit). Coûts de profondeur 1 et 2 : calculés à partir du débit mesuré du noyau, non mesurés. Textes lus par extraction `pdftotext` des PDF ouverts ; le symbole $\epsilon$ de Phillips et al. § 6.1 est illisible dans l'extraction.

## Questions

Voir [docs/recherche/QUESTIONS.md](../recherche/QUESTIONS.md). Q1 à Q8 sont toutes tranchées (chef : Q1, Q2, Q7 suivies, Q5 reportée ; coordinateur : Q3, Q4, Q6 acceptées ; Q8 acceptée et corrigée). Aucune question ouverte.

## État laissé

- MOT-14 recherche : les sept travaux du brief et les quatre points de la suite sont faits. Rien n'a été mesuré : chaque proposition attend son expérience (protocoles dans R1, R4, R5, R6 ; prédictions de R6 § 4 à confronter à la mesure serveur de CX-17, sans ajustement après coup). `PLAN-LNS.md` attend sa présentation au chef.

## Reste à faire, dans l'ordre

1. Lire la boîte `boites/claude-2/` : toute nouvelle suite du coordinateur passe avant le reste. Une objection de relecture se traite comme Q8.
2. Si le chef le demande : revérifier ligne à ligne les colonnes Timefold et noyau du modèle (§ 3, § 4).
3. Les expériences (R1 § 4, R4 § 5, R5 § 4, R6 § 5) reviennent au coordinateur et aux agents qui codent, pas au chercheur.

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
docs/recherche/QUESTIONS.md et cette fiche (docs/sessions/2026-12-03-etude-mot-14-recherche.md).
Fait : voir le tableau « Fait » et ETAT.md.
Reste : la première ligne de « Reste à faire ».
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md et la fiche de session ;
chaque affirmation sourcée ou étiquetée ; fiches de 100 lignes au plus ; aucun calcul lourd ;
commits locaux sans ligne de co-auteur ; jamais de git push.
```
