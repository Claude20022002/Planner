/**
 * Textes des motifs d'EDT-03 pour le site (EDT-09 E2, réponse 3 du coordinateur) : pour chaque code du catalogue
 * `CATALOGUE_MOTIFS` (serveur), le libellé, la clé de solution et la solution. Mêmes codes et mêmes clés que le
 * catalogue (explications.test.js). L'étape 3 d'EDT-03 reprend ce fichier.
 */
export default {
  requiert_manquant: {
    libelle: 'Réglage requis absent',
    cle_solution: 'renseigner_reglage',
    solution: 'Renseignez le réglage requis.',
  },
  borne_depassee: {
    libelle: 'Limite de réglage dépassée',
    cle_solution: 'ajuster_reglages',
    solution: 'Ajustez les valeurs à la limite indiquée.',
  },
  exclusion_mutuelle: {
    libelle: 'Réglages incompatibles',
    cle_solution: 'choisir_reglage',
    solution: 'Choisissez lequel des deux réglages utiliser.',
  },
  place_insuffisante: {
    libelle: 'Pas assez de place avec les plages interdites',
    cle_solution: 'ouvrir_creneau_ou_revoir_plage',
    solution: 'Ouvrez un créneau compatible ou revoyez la plage indiquée.',
  },
  sans_enseignant: {
    libelle: 'Enseignant principal manquant',
    cle_solution: 'affecter_enseignant',
    solution: 'Affectez un enseignant principal.',
  },
  sans_groupe: {
    libelle: 'Aucun groupe rattaché',
    cle_solution: 'rattacher_groupe',
    solution: 'Rattachez un groupe.',
  },
  aucune_salle: {
    libelle: 'Aucune salle compatible',
    cle_solution: 'ajouter_salle',
    solution: 'Ajoutez une salle répondant au besoin.',
  },
  aucun_creneau: {
    libelle: 'Aucun créneau compatible',
    cle_solution: 'ouvrir_creneau',
    solution: 'Ouvrez un créneau où l’équipe peut enseigner.',
  },
  salles_insuffisantes: {
    libelle: 'Pas assez d’heures en salle',
    cle_solution: 'ouvrir_salles',
    solution: 'Ajoutez des heures de salle aux créneaux utilisables.',
  },
  enseignant_surcharge: {
    libelle: 'Charge supérieure aux heures disponibles',
    cle_solution: 'reaffecter_cours',
    solution: 'Réaffectez une partie des cours.',
  },
  groupe_surcharge: {
    libelle: 'Pas assez d’heures pour le groupe',
    cle_solution: 'etaler_seances',
    solution: 'Étalez les séances sur les créneaux du groupe.',
  },
  doubles_insuffisantes: {
    libelle: 'Pas assez de créneaux doubles',
    cle_solution: 'ouvrir_creneaux_consecutifs',
    solution: 'Ouvrez des créneaux consécutifs.',
  },
  plafond_hebdomadaire: {
    libelle: 'Charge au-delà du plafond hebdomadaire',
    cle_solution: 'repartir_charge',
    solution: 'Répartissez la charge entre enseignants.',
  },
  disponibilites_insuffisantes: {
    libelle: 'Disponibilités trop courtes',
    cle_solution: 'ouvrir_disponibilites',
    solution: 'Convenez de créneaux supplémentaires.',
  },
  conflit_salle: {
    libelle: 'Salle déjà occupée',
    cle_solution: 'changer_salle_ou_creneau',
    solution: 'Changez de salle ou de créneau.',
  },
  conflit_enseignant: {
    libelle: 'Enseignant déjà pris',
    cle_solution: 'deplacer_seance',
    solution: 'Déplacez l’une des séances.',
  },
  conflit_groupe: {
    libelle: 'Groupe déjà pris',
    cle_solution: 'deplacer_seance_groupe',
    solution: 'Déplacez l’une des séances du groupe concerné.',
  },
  capacite: {
    libelle: 'Capacité de salle insuffisante',
    cle_solution: 'choisir_salle_capacite',
    solution: 'Choisissez une salle assez grande.',
  },
  type_salle: {
    libelle: 'Type de salle inadapté',
    cle_solution: 'choisir_type_salle',
    solution: 'Choisissez le type de salle requis.',
  },
  equipements: {
    libelle: 'Équipement requis absent',
    cle_solution: 'choisir_salle_equipee',
    solution: 'Choisissez une salle équipée.',
  },
  salle_requise: {
    libelle: 'Salle requise en présentiel',
    cle_solution: 'attribuer_salle',
    solution: 'Attribuez une salle à la séance.',
  },
  grille_regime: {
    libelle: 'Créneau hors de la grille',
    cle_solution: 'choisir_creneau_grille',
    solution: 'Choisissez un créneau de la grille du groupe.',
  },
  creneaux_consecutifs: {
    libelle: 'Deux créneaux consécutifs requis',
    cle_solution: 'choisir_creneaux_consecutifs',
    solution: 'Choisissez deux créneaux qui se suivent.',
  },
  enseignant_indisponible: {
    libelle: 'Enseignant indisponible',
    cle_solution: 'choisir_creneau_enseignant',
    solution: 'Choisissez un créneau où cet enseignant est disponible.',
  },
  max_heures_groupe: {
    libelle: 'Plafond quotidien du groupe',
    cle_solution: 'deplacer_autre_jour',
    solution: 'Déplacez une séance sur un autre jour.',
  },
  max_heures_enseignant: {
    libelle: 'Plafond quotidien de l’enseignant',
    cle_solution: 'repartir_cours_prevoir_jours',
    solution: 'Répartissez les cours sur plusieurs jours.',
  },
  trajet_campus: {
    libelle: 'Temps de trajet insuffisant',
    cle_solution: 'espacer_seances',
    solution: 'Espacez les séances ou regroupez-les sur le même campus.',
  },
  plage_interdite: {
    libelle: 'Plage interdite par l’école',
    cle_solution: 'choisir_hors_plage',
    solution: 'Choisissez un créneau hors de la plage interdite.',
  },
  plafond_par_jour: {
    libelle: 'Plafond quotidien fixé par l’école',
    cle_solution: 'deplacer_autre_jour',
    solution: 'Déplacez une séance sur un autre jour.',
  },
  repartition: {
    libelle: 'Répartition fixée par l’école',
    cle_solution: 'repartir_seances',
    solution: 'Répartissez les séances selon la règle affichée.',
  },
  ensemble_ou_separe: {
    libelle: 'Séances à réunir ou à séparer',
    cle_solution: 'ajuster_relation',
    solution: 'Ajustez les créneaux selon la relation affichée.',
  },
  evenement: {
    libelle: 'Créneau bloqué par le calendrier',
    cle_solution: 'deplacer_hors_evenement',
    solution: 'Déplacez la séance en dehors de l’événement.',
  },
  date_passee: {
    libelle: 'Date de séance passée',
    cle_solution: 'choisir_date_a_venir',
    solution: 'Choisissez une date à venir.',
  },
  jour_creneau: {
    libelle: 'Le jour du créneau diffère de la date',
    cle_solution: 'choisir_creneau_du_jour',
    solution: 'Choisissez un créneau du jour de la séance.',
  },
  salle_indisponible: {
    libelle: 'Salle hors service',
    cle_solution: 'choisir_salle_en_service',
    solution: 'Choisissez une salle en service.',
  },
  introuvable: {
    libelle: 'Référence de séance introuvable',
    cle_solution: 'rouvrir_seance',
    solution: 'Rouvrez la séance et choisissez une référence disponible.',
  },
  placement_a_verifier: {
    libelle: 'Un placement est à vérifier',
    cle_solution: 'verifier_creneau',
    solution: 'Vérifiez ce créneau dans le planning.',
  },
  motif_non_etabli: {
    libelle: 'Cause du placement non établie',
    cle_solution: 'verifier_creneaux_et_salles',
    solution: 'Vérifiez les créneaux et les salles compatibles, puis relancez.',
  },
};
