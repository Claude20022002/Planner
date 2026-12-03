/**
 * Textes des vues du tableau de bord (CU-02) : aucun chiffre de campagne.
 */
export const TEXTES_VUES = [
  {
    id: 'temps',
    titre: 'Temps vs taille',
    voit: 'Chaque point est une exécution : abscisse = taille n, ordonnée = t_total (échelles log). Les courbes sont les ajustements t = a·n^b du résumé.',
    lire: 'Comparer les pentes entre solveurs. Un exposant b proche de 1 reste linéaire ; au-delà de 2, la croissance est suspecte (hypothèse H1).',
    pas: 'Un point bas ne prouve pas qu’une version est meilleure : filtrez scénario, tension et profil. Un t_total proche de la limite de temps peut être un plancher imposé, pas le vrai coût.',
  },
  {
    id: 'anytime',
    titre: 'Qualité vs temps',
    voit: 'Pour une cellule, la trajectoire du gap (et du taux faisable) aux temps 1, 2, 5, 10, 30, 60 s.',
    lire: 'La descente du gap montre la qualité obtenue tôt. Comparez à budget de temps égal.',
    pas: 'Un gap nul sans borne informative ne prouve pas l’optimalité. Une courbe basée sur des données synthétiques n’est qu’une maquette.',
  },
  {
    id: 'gap',
    titre: 'Évolution du gap',
    voit: 'Distribution ou agrégats du gap unifié (médiane, P95) selon les filtres.',
    lire: 'Le gap se lit avec la mention « borne faible » du protocole : hors H3 et hors note qualité.',
    pas: 'Ne jamais conclure qu’un gap absent (—) vaut zéro. Ne pas moyenner des gaps de statuts différents.',
  },
  {
    id: 'memoire',
    titre: 'Mémoire',
    voit: 'Pic RSS (Mo) par exécution, face à la taille ou au solveur.',
    lire: 'Repérer les profiles qui explosent en mémoire avant le temps.',
    pas: 'La mémoire du conteneur Planner (profil vps) n’est pas comparable telle quelle à un oracle hors conteneur.',
  },
  {
    id: 'comparaison',
    titre: 'Comparaison',
    voit: 'Profils de performance (Dolan–Moré) : part des instances résolues dans un facteur τ du meilleur temps.',
    lire: 'Plus la courbe monte tôt, plus le solveur est souvent proche du meilleur.',
    pas: 'Le profil ignore la qualité de la solution : un solveur rapide mais mauvais en gap peut paraître excellent.',
  },
  {
    id: 'reussite',
    titre: 'Taux de réussite',
    voit: 'Part d’exécutions aboutissant à une solution vérifiée faisable (avec IC).',
    lire: 'Croiser avec les statuts invalid et la porte NON FIABLE.',
    pas: 'Un taux élevé avec des runs INVALIDE annule la confiance : la porte prime sur la note.',
  },
];
