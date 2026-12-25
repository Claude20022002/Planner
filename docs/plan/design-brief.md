# Planner : design brief

| | |
|---|---|
| Fonction | QUA-16c ([plan validé le 11 déc.](../conception/qualite/qua-16-prd-app-flow.md)) |
| Pour | toute personne ou tout agent qui dessine ou code un écran : site, application, site vitrine, jeux, Studio quiz |
| Ce qu'il est | un résumé de deux pages qui **renvoie aux règles**, sans les remplacer. En cas d'écart, la source citée fait foi |

## 1. Pour qui on dessine

- **D'abord le personnel d'une école du supérieur**, pour le pilote : direction, scolarité, responsables pédagogique et de planification, salles, comptabilité, vie scolaire. Ils gèrent plusieurs applications et travaillent sur un ordinateur ([PRD par rôle](prd-par-role.md) ; décision du 7 déc. dans [decisions.md](decisions.md)).
- **L'enseignant**, sur ordinateur et bientôt sur téléphone (MOB-02), souvent dans une salle avec un seul écran projeté.
- **L'étudiant**, surtout sur un **téléphone Android d'entrée de gamme**, avec peu de réseau (EP-3, MOB-01, MOB-03).
- **Plus tard** : la formation professionnelle, puis le lycée, le collège et les familles ([README](README.md), § 2). Rien ne doit les exclure : on conçoit pour tous, on construit pour le supérieur (21 nov.).
- **Tous les contextes** : un élève sans téléphone, une connexion lente ou coupée, une salle avec un projecteur ou sans rien (EP-18 ; [étude](../conception/qualite/etude-ep18-faible-equipement.md)). Un pays quelconque : aucune devise, aucun fuseau, aucun férié, aucun outil de l'État écrit en dur ([modèle de conception](modeles/conception.md), § 7 ter).

## 2. Le ton

- « Vous », des phrases courtes, sans jargon ; le même mot partout (« Quiz », « Bibliothèque », « Activités ») ; ni « (s) » ni « pts » ([README](README.md), § 5).
- Les mots de l'école, jamais ceux du code (RI-24 [B]). Le vocabulaire suit le profil de l'école (UIX-02).
- Une erreur dit ce qui s'est passé et quoi faire (RI-31 [B]) ; un refus nomme la règle, la ressource et une solution (RI-34 [B], EP-4).
- Trois langues complètes, français, anglais et arabe, l'arabe de droite à gauche (EP-11, EP-16, RI-28 [B], RI-41 [B]).
- Dans les écrans, le quiz s'appelle « Quiz » ; « PlannerQuiz » et « ClassQuiz » ne sont que des noms techniques ([decisions.md](decisions.md), 20 oct.).
- L'interface est **sobre** : menu limité aux modules actifs, trois clics au plus jusqu'à un réglage montré à l'école (EP-2).

## 3. Ce qui est interdit

| Interdit | Règle |
|---|---|
| Une couleur, une police, un rayon ou une ombre hors de la charte ; une paire de couleurs de la liste « Paires interdites » | [`shared/charte/README.md`](../../shared/charte/README.md) ; RI-15 [B] |
| Une couleur d'état (réussite, avertissement, erreur) pour décorer ou classer ; une information portée par la couleur seule | RI-03 [B], RI-20 [B] |
| Une action sans nom accessible ; une icône seule hors rechercher, fermer, imprimer, flèches | RI-05 [B] |
| Une confirmation pour une action réversible (proposer « Annuler » à la place) | RI-07 [B] |
| Une violation axe-core ; un contraste sous 4,5:1 (texte) ou 3:1 (bords, focus) ; un focus caché | RI-14, RI-15, RI-16 [B] |
| Une tâche impossible au clavier ; un glisser-déposer sans autre voie ; une cible de moins de 24 × 24 px (44 × 44 au toucher) | RI-17, RI-18, RI-19 [B] |
| Un texte en dur, non traduit | RI-28 [B], EP-16 |
| Une saisie perdue après une erreur du serveur | RI-32 [B] |
| Un seul état pour « chargement », « échec », « vide » et « filtre sans résultat » | RI-27 [B] |
| Une information ou une action visible au survol seulement | RI-38 [B] |
| Gauche et droite dans la mise en page (propriétés logiques seulement) | RI-41 [B] |
| Un écran qui suppose le téléphone de l'élève, ou le réseau, sans autre chemin | EP-18 |
| Une page de plus de 200 Ko transférés (hors média lancé à la demande) | EP-19 |
| Un nom d'école, une personne ou une donnée réelle dans un écran, une capture ou un exemple | README, § 4, point 7 ; décision du 7 nov. (dépôt public) |
| Pour le Studio de planification : un geste sans verdict immédiat, un refus sans raison, un changement appliqué sans être montré | RI-50 à RI-54 [B] |

La liste complète des règles, bloquantes **[B]** ou non, est dans [regles-interface.md](regles-interface.md) (RI-01 à RI-59, validées le 5 déc.).

## 4. Comment vérifier

1. **Avant d'écrire** : le plan de conception remplit les sections 7, 7 bis et 7 ter du [modèle](modeles/conception.md) (EP concernées, études, EP-18).
2. **Dans la PR** : l'auteur coche la grille de relecture d'un écran ([regles-interface.md](regles-interface.md), § 9) et écrit le poids de l'écran (EP-19).
3. **Outils** :
   - `node shared/charte/generer.mjs --verifier` : contrastes de la charte (RI-15) ;
   - axe-core dans les parcours de la CI (RI-14, UIX-03) ;
   - `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur dans le code ;
   - un essai au clavier seul, en émulation tactile, en arabe, et en Slow 3G (RI-17, RI-38, RI-41, EP-18).
4. **À la relecture** : le coordinateur vérifie la grille ; une règle [B] non tenue arrête la PR.

## 5. Sources

| Source | Ce qu'elle fixe |
|---|---|
| [regles-interface.md](regles-interface.md) | les règles d'interface RI-01 à RI-59 et la grille de relecture |
| [`shared/charte/`](../../shared/charte/) | couleurs, mode sombre, teintes des applications, typographie, espaces, rayons, ombres, mouvement, statuts des séances, contrastes vérifiés, paires interdites |
| [UIX-10, charte commune](../conception/interface/uix-10-charte-commune.md), et ses lots `uix-10a` (source), `uix-10b` (site), `uix-10d` (application) | une seule charte pour toutes les plateformes |
| [README du plan](README.md), § 5 et § 6 | ton des textes ; exigences produit EP-2 à EP-19 |
| [étude 18](../etude-marche/18-regles-interface.md) | les raisons de chaque règle RI |
| [synthèse des études](../etude-marche/14-reprendre-et-depasser.md) | ce qu'on reprend des autres outils, et ce qu'on fait mieux |
