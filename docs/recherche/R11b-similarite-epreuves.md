# R11b · Proposer à une école similaire (N4) ; épreuves de R11

3 décembre 2026, chercheur (Claude n° 2). Suite de [R11](R11-apprentissage.md), travaux 5 et 6 de la mission. Mêmes étiquettes. **Rien de juridique n'est tranché ici** : § 5.4 est une liste de questions pour l'avis demandé par le chef avant N4.

## 5. N4 · Proposer des réglages à une école de structure voisine

**5.1 Ce qui passe** (*décision* du chef, 3 déc.) : des réglages seulement (règles, poids, taille, type d'école) ; jamais un planning, un nom, une donnée d'élève ou d'enseignant ; accord écrit et révocable. Conséquence : une contrainte déclarée qui vise une personne ou une salle nommée (« Mme X jamais le lundi ») ne passe **jamais**, même sans le nom : seule la forme d'une règle (identifiant, niveau, poids, paramètres numériques) passe.

**5.2 Similarité.** Littérature : De Coster et al. [18] décrivent des caractéristiques d'instances CB-CTT, un espace des instances et une sélection d'algorithme apprise (*résumé* : notice et moteur de recherche). **Texte non lu** : le dépôt d'Udine répond 403 et l'éditeur ne sert pas le PDF en accès automatique ; à refaire si le chef dépose le PDF. Proposition propre, à confronter à [18] :
- **Caractéristiques de structure**, calculées dans la base de l'école, aucune sur les personnes : type d'école (base du profil, R2) ; nombres de séances, groupes, enseignants, salles, **par classes** de taille (puissances de 2) ; tension $\rho$ (déjà dans `meta.rho`, `bench/adapters/records.py:42`) ; densité du graphe de conflits, composantes, classes de salles (déjà calculées, `bench/analysis/structure.py:204-212`) ; part de CM, longueur moyenne, nombre de campus, calendrier en dates ou non.
- **Distance** : égalité exigée sur le type d'école (aucun passage du lycée au supérieur) ; sur le reste, distance de Gower (moyenne d’écarts normalisés par l’étendue observée ; citée de mémoire, **à vérifier**) sur les classes, pas sur les valeurs brutes.
- **Raisonnement par cas** (retrouver, réutiliser, réviser, retenir ; schéma classique cité de mémoire, **à vérifier**) : retrouver les écoles proches ; réutiliser la **médiane** de leurs poids, ramenée aux paliers ; réviser par N3 chez la nouvelle école (profil proposé contre θ0 et contre le profil type) ; retenir seulement si l'école accepte (Q29).
- **Profils types relus par une personne**, de préférence au passage direct d'une école à une autre : une personne met à jour les trois profils de R2 à partir des contributions agrégées, avec l'étiquette `decision` ou `hypothese` de chaque valeur (schéma de R2). C'est la seule voie compatible avec « une base par école, sites indépendants » (décision du 24 oct.) sans lien entre sites (Q31).

**5.3 Réidentification avec dix écoles** (*calcul*, horizon de 10 écoles à 3 ans, décision du 17 nov.). Un profil issu d'**une** école la désigne dès que sa structure est rare : « le seul lycée à trois campus ». Règle proposée : aucun réglage ne sort d'un groupe de moins de $k$ écoles de mêmes classes de caractéristiques (*hypothèse* : $k=3$). Avec 10 écoles, il y a au plus $\lfloor 10/3\rfloor=3$ groupes ; s'il y a déjà 3 types d'école, il faut **toutes** les écoles d'un type dans un seul groupe, et les autres caractéristiques ne servent plus à rien. Chiffré : avec 10 écoles, N4 se réduit à « un profil type par type d'école, nourri par au moins 3 écoles » ; la similarité fine attend plus d'écoles. Autres risques énoncés : les poids révèlent des pratiques (secret des affaires entre écoles concurrentes) ; une école qui retire son accord doit pouvoir sortir de l'agrégat, donc chaque contribution se garde à part pour recalculer (*conséquence de conception*).

**5.4 Questions pour l'avis juridique** (rien n'est tranché). (1) Qualité de Planner quand il agrège des réglages de plusieurs écoles (responsable ou sous-traitant) ; (2) des réglages d'école sont-ils des données personnelles quand l'école est petite (un poids sur les trous des enseignants, avec trois enseignants) ? (3) forme de l'accord, effet du retrait sur un profil déjà publié ; (4) information des enseignants sur les signaux détaillés (Q28) ; (5) secret des affaires ; (6) pays des écoles et lieu de l'agrégat.

## 6. Épreuves à prévoir (écrites avant, rien d'exécuté)

Instances : générateur, graines de calibration 1 à 99 seulement (jamais 301 à 303 ni les paires scellées). Toute « école » est simulée.

| Épreuve | Mise en place | Échec (écrit d'avance) |
|---|---|---|
| E-N1 reprise | an $N$ simulé, puis an $N+1$ muté (10 à 30 % de séances changées, une salle retirée, un enseignant remplacé), correspondance vraie connue | correspondance fausse sur une séance de clé égale ; départ A **pire** qu'à froid à 60 s (apparié, médiane) ; réoptimisation au-delà des seuils de H5 |
| E-N2 retrouver | écoles à poids **connus** $w^*$ tirés sur les paliers ; un correcteur simulé fait des gestes qui améliorent $f_{w^*}$, avec une part $p$ de gestes au hasard | un poids montré hors du palier de $w^*$ dans plus de 10 % des cas (*hypothèse*) ; un poids jamais touché qui change ; une règle dure modifiée (une seule = échec) |
| E-N2 trier | le correcteur suit aussi une contrainte cachée (« jamais le lundi » pour un enseignant) ; d'autres gestes réparent un défaut injecté | la contrainte cachée devient un poids au lieu d'une question ; un défaut classé habitude |
| E-N3 encadrer | instances S1 et S2, optimum connu, habitude connue | prix exact hors de l'encadrement de R11 § 4 (une seule fois = faute de code, le résultat est démontré) ; « au moins » annoncé dans le bruit |
| E-N4 jamais vue | une école retirée tour à tour ; profil appris des autres contre θ0 **et** contre le profil type, mêmes graines | pas mieux que **les deux** : rapport médian de $f_{w^*}$ sous 0,95 et p < 0,01 (rangs signés, critère de R5 § 4), sinon N4 est **abandonné** |
| E-vie privée | à partir d'un profil agrégé publié, retrouver l'école d'origine par la caractéristique la plus proche | taux de réussite au-dessus de $1/k$ |

**Note sur 10** (*décision* 5) : la première porte sur le solveur sans apprentissage ; la version apprise est notée ensuite, même barème, à partir de ces épreuves ; le barème ne change pas après lecture des résultats.
