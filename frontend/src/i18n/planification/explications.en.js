/** EDT-03 reason texts for the site (EDT-09 E2). Same codes and keys as the server's `CATALOGUE_MOTIFS`. */
export default {
  requiert_manquant: {
    libelle: 'Required setting missing',
    cle_solution: 'renseigner_reglage',
    solution: 'Set the required value.',
  },
  borne_depassee: {
    libelle: 'Setting limit exceeded',
    cle_solution: 'ajuster_reglages',
    solution: 'Adjust the values to the stated limit.',
  },
  exclusion_mutuelle: {
    libelle: 'Incompatible settings',
    cle_solution: 'choisir_reglage',
    solution: 'Choose which of the two settings to use.',
  },
  place_insuffisante: {
    libelle: 'Too little time left after blocked periods',
    cle_solution: 'ouvrir_creneau_ou_revoir_plage',
    solution: 'Open a suitable time slot or review the stated blocked period.',
  },
  sans_enseignant: {
    libelle: 'No lead teacher assigned',
    cle_solution: 'affecter_enseignant',
    solution: 'Assign a lead teacher.',
  },
  sans_groupe: {
    libelle: 'No group assigned',
    cle_solution: 'rattacher_groupe',
    solution: 'Assign a group.',
  },
  aucune_salle: {
    libelle: 'No suitable room',
    cle_solution: 'ajouter_salle',
    solution: 'Add a room that meets the requirements.',
  },
  aucun_creneau: {
    libelle: 'No suitable time slot',
    cle_solution: 'ouvrir_creneau',
    solution: 'Open a time slot when the teaching team is available.',
  },
  salles_insuffisantes: {
    libelle: 'Too few room hours',
    cle_solution: 'ouvrir_salles',
    solution: 'Make more room hours available at usable times.',
  },
  enseignant_surcharge: {
    libelle: 'Teaching load exceeds available hours',
    cle_solution: 'reaffecter_cours',
    solution: 'Reassign some of the classes.',
  },
  groupe_surcharge: {
    libelle: 'Too few hours for the group',
    cle_solution: 'etaler_seances',
    solution: 'Spread classes across the group’s available slots.',
  },
  doubles_insuffisantes: {
    libelle: 'Too few back-to-back slots',
    cle_solution: 'ouvrir_creneaux_consecutifs',
    solution: 'Open back-to-back time slots.',
  },
  plafond_hebdomadaire: {
    libelle: 'Teaching load exceeds the weekly limit',
    cle_solution: 'repartir_charge',
    solution: 'Share the teaching load among teachers.',
  },
  disponibilites_insuffisantes: {
    libelle: 'Too little teacher availability',
    cle_solution: 'ouvrir_disponibilites',
    solution: 'Agree on additional time slots.',
  },
  conflit_salle: {
    libelle: 'Room already in use',
    cle_solution: 'changer_salle_ou_creneau',
    solution: 'Change the room or time slot.',
  },
  conflit_enseignant: {
    libelle: 'Teacher already booked',
    cle_solution: 'deplacer_seance',
    solution: 'Move one of the lessons.',
  },
  conflit_groupe: {
    libelle: 'Group already booked',
    cle_solution: 'deplacer_seance_groupe',
    solution: 'Move one of the affected group’s lessons.',
  },
  capacite: {
    libelle: 'Room capacity too low',
    cle_solution: 'choisir_salle_capacite',
    solution: 'Choose a room large enough for the group.',
  },
  type_salle: {
    libelle: 'Wrong room type',
    cle_solution: 'choisir_type_salle',
    solution: 'Choose the required room type.',
  },
  equipements: {
    libelle: 'Required equipment missing',
    cle_solution: 'choisir_salle_equipee',
    solution: 'Choose a room with the required equipment.',
  },
  salle_requise: {
    libelle: 'In-person lesson needs a room',
    cle_solution: 'attribuer_salle',
    solution: 'Assign a room to the lesson.',
  },
  grille_regime: {
    libelle: 'Time slot outside the timetable grid',
    cle_solution: 'choisir_creneau_grille',
    solution: 'Choose a slot in the group’s timetable grid.',
  },
  creneaux_consecutifs: {
    libelle: 'Two consecutive slots required',
    cle_solution: 'choisir_creneaux_consecutifs',
    solution: 'Choose two consecutive slots.',
  },
  enseignant_indisponible: {
    libelle: 'Teacher unavailable',
    cle_solution: 'choisir_creneau_enseignant',
    solution: 'Choose a time when this teacher is available.',
  },
  max_heures_groupe: {
    libelle: 'Group’s daily limit exceeded',
    cle_solution: 'deplacer_autre_jour',
    solution: 'Move a lesson to another day.',
  },
  max_heures_enseignant: {
    libelle: 'Teacher’s daily limit exceeded',
    cle_solution: 'repartir_cours_prevoir_jours',
    solution: 'Spread the classes across several days.',
  },
  trajet_campus: {
    libelle: 'Too little time to travel between campuses',
    cle_solution: 'espacer_seances',
    solution: 'Leave more time between lessons or move them to the same campus.',
  },
  plage_interdite: {
    libelle: 'Time blocked by the school',
    cle_solution: 'choisir_hors_plage',
    solution: 'Choose a slot outside the blocked period.',
  },
  plafond_par_jour: {
    libelle: 'School’s daily limit exceeded',
    cle_solution: 'deplacer_autre_jour',
    solution: 'Move a lesson to another day.',
  },
  repartition: {
    libelle: 'School’s scheduling pattern unmet',
    cle_solution: 'repartir_seances',
    solution: 'Spread the lessons as shown in the rule.',
  },
  ensemble_ou_separe: {
    libelle: 'Lessons must run together or apart',
    cle_solution: 'ajuster_relation',
    solution: 'Adjust the slots to meet the stated rule.',
  },
  evenement: {
    libelle: 'Slot blocked by a calendar event',
    cle_solution: 'deplacer_hors_evenement',
    solution: 'Move the lesson outside the event.',
  },
  date_passee: {
    libelle: 'Lesson date has passed',
    cle_solution: 'choisir_date_a_venir',
    solution: 'Choose an upcoming date.',
  },
  jour_creneau: {
    libelle: 'Slot falls on a different day',
    cle_solution: 'choisir_creneau_du_jour',
    solution: 'Choose a slot on the lesson date.',
  },
  salle_indisponible: {
    libelle: 'Room out of service',
    cle_solution: 'choisir_salle_en_service',
    solution: 'Choose a room that is in service.',
  },
  introuvable: {
    libelle: 'Lesson reference missing',
    cle_solution: 'rouvrir_seance',
    solution: 'Reopen the lesson and choose an available option.',
  },
  placement_a_verifier: {
    libelle: 'A possible placement needs checking',
    cle_solution: 'verifier_creneau',
    solution: 'Check this slot in the timetable.',
  },
  motif_non_etabli: {
    libelle: 'Reason for non-placement undetermined',
    cle_solution: 'verifier_creneaux_et_salles',
    solution: 'Review suitable slots and rooms, then run scheduling again.',
  },
};
