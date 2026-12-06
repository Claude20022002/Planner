# Session du 3 décembre 2026 · MOT-14 · `etude/mot-14-recherche`

| | |
|---|---|
| Fait par | Claude n° 2 (Claude Opus 5.5), chercheur, brief `boites/claude-2/BRIEF-MOT-14-recherche.md` |
| Chantier | MOT-14, recherche et modélisation (feu vert du chef) |
| Dossier de travail | `..\travaux-planner\mot-14-recherche` |
| Périmètre | `docs/recherche/`, `docs/MODELE_MATHEMATIQUE.md` ; cette fiche |

## Objectif de la session

Travaux du brief, dans l'ordre : R3, R2, R4, R6, R1, R5, relecture du modèle. Puis la suite du coordinateur (`boites/claude-2/2026-12-03-suite-recherche.md`) : Q8, décisions à reporter, R6 § 4 en coups par seconde, plan de la LNS. Puis la demande directe du chef (fin de soirée) : littérature (R7), un système par problème et un synchroniseur (R8), interfaces des logiciels existants par un sous-agent (R9). Reprise (même jour) : les 8 questions de R9 posées au chef, puis la boîte : mesure de CX-17 (R6 § 4), missions R10 (existence, impossibilité, planning partiel) et R11 (apprentissage). Reprise suivante (nuit du 3 au 4 déc.) : réponses du chef à Q26 à Q28 (boîte), puis Q29 à Q31 posées au chef. Une étape de 45 minutes au plus, un commit et une ligne d'`ETAT.md` par étape.

## Fait

| Étape | Commit | Livraison |
|---|---|---|
| Décisions Q29 à Q31 | `04626f49` | Posées au chef (outil de questions, 4 déc.), propositions suivies : R11 § 3, poids appris **proposé**, appliqué après accord (Q29) ; R11b § 5.2, caractéristiques en classes, groupe d'au moins 3 écoles, sous réserve de l'avis juridique (Q30) ; profils types hors ligne, livrés avec le catalogue (Q31) ; `QUESTIONS.md`, `ETAT.md` |
| Décisions Q26 à Q28 | `639e634f` | Réponses du chef (boîte, 23 h 54, « 26 oui 27 oui 28 oui ») reportées : R11 § 1.2 (mise en regard confirmée par l'école), § 1.3 ((A) par défaut, (B) réglage à poids nul), § 2 (13 mois puis agrégé ; avis juridique avant toute migration, ce « oui » n'est pas cet avis) ; `QUESTIONS.md`, `ETAT.md` |
| R11 : apprentissage | `6d0ad420`, `f178a84b`, `b7acd975`, `732c6d07`, `0cc613da`, `bdd297d0` | `R11-apprentissage.md` : prémisse du temps de calcul fausse sous sa forme (1,23 s), gains réfutables ; N1 (ce qui change d'une année à l'autre, correspondance par clé, départ réparé ; noyau : départ accepté mais refusé si un identifiant est inconnu, perdu au redémarrage, sans distance) ; signaux G1 à G5 sans auteur, deux niveaux ; N2 (cône des poids, identifiabilité, tri défaut / habitude / contrainte non déclarée, Q7 intouchable) ; N3 (prix encadré par témoin et borne de R4, démontré, règle de silence). `R11b-similarite-epreuves.md` : N4 (10 écoles, $k=3$ : un profil type par type d'école), six questions juridiques ; six épreuves écrites avant. Chan, Mahmood, Zhu [41] lu en entier ; De Coster [18] refusé (403). Q26 à Q32 |
| R10 : existence, impossibilité, partiel | `ed682f40`, `7e3394d0`, `9798b556`, `22b46c39`, `7472420c` | `R10-existence-impossibilite.md` : catalogue des théorèmes (Schrijver 2017 lu en entier), décider « faisable » NP-complet (démontré), valeurs intermédiaires ; conditions C (cliques) et T (trajets) démontrées sans fausse alerte, CX-11 vus ; ajouts monotones sauf deux pièges (suivant remplacé, champ de marge posé), encadrement $[L,U]$ ; épreuves écrites avant. `R10b-partiel-ameliorations.md` : état `partiel`, h12 et `EN_MEME_TEMPS` non héréditaires, borne par déficits, noyau qui perd son meilleur partiel (lignes), leviers et règle d'honnêteté ; Q21 à Q25 |
| Suite 5 : CX-17 mesurée | `0cb50ca4` | R6 § 4 : prédiction 2 réfutée (1 date : 59,8 à 84,1 % des coups/s sans calendrier), modèle non ajusté ; six hypothèses réfutables sur le coût à 1 date, lues dans le code mesuré (`698c7a7f`) |
| Décisions R9 | `f828d290` | 8 questions posées au chef (outil de questions) : Q13 à Q19 suivies, Q20 (langage naturel) « à étudier » ; reportées dans R9 § 3 et § 5, `QUESTIONS.md`, `ETAT.md` |
| R9 : interfaces | `c4ae5b30` | Sous-agent, fiche relue : 9 outils comparés, gestes communs et manques, 10 principes selon la charte (aperçu pendant le glisser, une phrase par refus, épingle, annuler, réparation locale, clic puis clic), protocole de test, 8 questions |
| R8 : systèmes | `952467ad` | Six systèmes S0 à S5 et un synchroniseur (registre d'occupation, ordre, constats en retour, vérification globale) ; mesures du chef mises en regard de `run_record` ; décisions Q9 (examens après les cours), Q10 (enseignants : donnée), Q11 (groupes donnés **ou** proposés) |
| R7 : littérature | `b6acb7a1` | Abdipoor et al. 2023 lu en entier ; TimeTabler ; examens : JSTOR, Springer, Nottingham et ITC-2007 refusés, contenu étiqueté à vérifier |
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

Voir [docs/recherche/QUESTIONS.md](../recherche/QUESTIONS.md). Q1 à Q11 tranchées (chef : Q1, Q2, Q7, Q9, Q10 suivies, Q11 « les deux », Q5 reportée ; coordinateur : Q3, Q4, Q6 ; Q8 corrigée). Q13 à Q20 (interface, R9 § 5) tranchées par le chef le 3 déc. : propositions suivies, sauf Q20 « à étudier » (fiche d'étude à prévoir). Q21 à Q23 tranchées par le chef (3 déc.) : propositions suivies, Q23 avec un signalement des indisponibilités et un compromis. Q26 à Q28 tranchées par le chef (3 déc., 23 h 54) : propositions suivies ; le « oui » à Q28 n'est pas l'avis juridique. Q29 à Q31 tranchées par le chef (4 déc., outil de questions) : propositions suivies. **Ouvertes** : Q12 (coordinateur, `n_unplaced`) ; Q24 (coordinateur puis chef : inégalité triangulaire des trajets) ; Q25 (coordinateur : garder le meilleur partiel) ; Q32 (six questions pour l'avis juridique, à transmettre par le coordinateur ; N4 attend). **Numéros** : la mission R10 réservait « Q13 et suivantes » ; le chef a donné Q13 à Q20 aux questions d'interface, donc R10 commence à **Q21** (à dire au coordinateur).

## État laissé

- MOT-14 recherche : les sept travaux du brief et les quatre points de la suite sont faits. Rien n'a été mesuré par le chercheur : chaque proposition attend son expérience (protocoles dans R1, R4, R5, R6). CX-17 a réfuté la prédiction 2 de R6 § 4 ; hypothèses H-a à H-f à éprouver. R10 fini (propositions et preuves, rien de mesuré) ; R11 fini (propositions et une preuve, rien de mesuré), Q26 à Q31 tranchées ; N4 attend l'avis juridique (Q32). `PLAN-LNS.md` attend sa présentation au chef. R7 à R9 : propositions, rien de validé ; le découpage en systèmes (R8) est un choix d'architecture qui revient au chef.

## Reste à faire, dans l'ordre

0. Lire la boîte `boites/claude-2/` : toute nouvelle suite du coordinateur passe avant le reste. Une objection de relecture se traite comme Q8.
1. Si le chef dépose le PDF de De Coster et al. [18] dans `boites/claude-2/` : le lire et confronter R11b § 5.2 ; vérifier aussi Gower et le raisonnement par cas (cités de mémoire). Prochaine question : **Q33**.
1 bis. Reporter les réponses à Q24, Q25 (R10, R10b) et l'avis juridique de Q32 (R11, R11b) ; Q26 à Q31 faites ; faire confirmer la lecture du « compromis » de Q23 (R10b § 5) dans R10, R10b et `QUESTIONS.md` dès qu'elles arrivent.
1 ter. Q20 « à étudier » : fiche d'étude sur la commande en langage naturel, quand le chef ou le coordinateur la place dans l'ordre.
2. Si le chef dépose les PDF (JSTOR 3010580, Qu et al. 2009, ITC-2007 piste 1, Kiefer 2017) dans `boites/claude-2/` : refaire R7 § 3 sur texte.
3. Si le chef le demande : revérifier ligne à ligne les colonnes Timefold et noyau du modèle (§ 3, § 4).
4. Les expériences (R1 § 4, R4 § 5, R5 § 4, R6 § 5) reviennent au coordinateur et aux agents qui codent, pas au chercheur.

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
Reste : la première ligne de « Reste à faire » (lire d'abord la boîte ..\boites\claude-2\ ;
R10 et R11 sont finis ; questions à partir de Q33).
Règles : n'écrire que docs/recherche/, docs/MODELE_MATHEMATIQUE.md et la fiche de session ;
chaque affirmation sourcée ou étiquetée ; fiches de 100 lignes au plus ; aucun calcul lourd ;
commits locaux sans ligne de co-auteur ; jamais de git push.
```
