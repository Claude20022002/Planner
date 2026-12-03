# R6 · Marge de capacité et calendriers multiples

3 décembre 2026, première version (coordinateur). **Question** : ces deux décisions du chef gardent-elles la structure exploitable (relaxations, décomposition) ?

## Marge

- Coût **convexe par salle choisie** : un coût unitaire par couple (séance, salle). La structure d'affectation ou de flot des salles est **conservée** ; la relaxation n'est pas affaiblie par la marge elle-même (coût linéaire en $z_{\ell r}$, *démontré* : $\phi_r(n_\ell-q_r)$ est une constante par couple).
- Effet attendu sur la recherche : domaines de salles plus grands, plus de salles quasi équivalentes (symétries accrues) : *hypothèse*.
- **Mesuré** (improve) : places × 1,0 : C médian 0,992 (bruit), aucune perte ; places × 0,95 : **22 → 54 résolus sur 54**, 0 évitable, 7 % de dépassement au plus.
- Limite : la post-condition `o01` (dépassement évitable) **n'est pas** un terme de $C$ : elle casse la correspondance avec l'optimum ; l'oracle la rapporte seulement.
- Capacité molle d'ITC-2007 : pénalité par étudiant sans place (Ceschia et al. [14]) ; UniTime : rapport de places attendu [3]. Politiques d'universités publiques : jamais au-dessus de la capacité (`docs/PROCESSUS_ETABLISSEMENTS_PRIVES.md`).

## Calendriers

- Masque fixe : le graphe des conflits **perd des arêtes**, donc la relaxation ne peut que s'affaiblir en coupes de cliques mais le problème devient plus facile à satisfaire. Les règles journalières se comptent par **segment**.
- **Mesuré, CX-16, serveur libre** : à 8 segments, le noyau garde 54,9 % (privé 300) et **47,5 %** (privé 800) de son débit ; sans calendrier, le privé 800 perd 13,7 %. **Point d'arrêt du plan franchi.**
- Cause probable (*lecture du code*) : chaque journée de ressource est dédoublée par segment **global** (`EtatCalendrier.java`, boucles sur les bits du masque), même pour une ressource dont les séances ont toutes les mêmes dates ; les vœux datés créent aussi des segments, sans nécessité pour les journées.
- **Piste de correction** (à valider avant code) : **segmentation par ressource**. Pour une ressource $u$, ne garder que les classes de semaines distinguées par **ses** séances : un groupe à dates uniques n'a qu'un segment ; un enseignant commun à deux groupes décalés en a deux ou trois. Les vœux restent au niveau de la séance.
  Équivalence : les décomptes d'une journée de $u$ ne dépendent que des séances de $u$ présentes ; deux semaines où elles coïncident ont le même décompte, quel que soit le reste (*démonstration courte, à écrire avec l'invariant « poids = nombre de semaines »*). Conflits de salle : déjà par masques, sans segments (`OccupationCalendrier.java`).
- ITC-2019 : semaines comme ensemble dans l'horaire ; pas de segments (Holm et al. [15]).

**Retenu** : marge telle quelle. **À décider (chef)** : segmentation par ressource, ou abandon du calendrier dans le noyau au profit du déploiement seul, ou acceptation de la perte. **À tester** : 8 segments **réels** (dates de groupes) au lieu de 8 segments globaux par vœux, qui est le pire cas.
