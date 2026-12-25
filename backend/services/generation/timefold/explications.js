// Rôle : catalogue fermé des motifs EDT-03 et des actions proposées en français et en anglais.
const motif = (fr, en, cle, solutionFr, solutionEn) => Object.freeze({
    libelle: Object.freeze({ fr, en }),
    solution: Object.freeze({ cle, fr: solutionFr, en: solutionEn }),
});

/** Codes de préparation, de calcul, de placement et de conflits du plan EDT-03. */
export const CATALOGUE_MOTIFS = Object.freeze({
    requiert_manquant: motif(
        "Réglage requis absent", "Required setting missing",
        "renseigner_reglage",
        "Renseignez le réglage requis.", "Set the required value.",
    ),
    borne_depassee: motif(
        "Limite de réglage dépassée", "Setting limit exceeded",
        "ajuster_reglages",
        "Ajustez les valeurs à la limite indiquée.", "Adjust the values to the stated limit.",
    ),
    exclusion_mutuelle: motif(
        "Réglages incompatibles", "Incompatible settings",
        "choisir_reglage",
        "Choisissez lequel des deux réglages utiliser.", "Choose which of the two settings to use.",
    ),
    place_insuffisante: motif(
        "Pas assez de place avec les plages interdites", "Too little time left after blocked periods",
        "ouvrir_creneau_ou_revoir_plage",
        "Ouvrez un créneau compatible ou revoyez la plage indiquée.", "Open a suitable time slot or review the stated blocked period.",
    ),
    sans_enseignant: motif(
        "Enseignant principal manquant", "No lead teacher assigned",
        "affecter_enseignant",
        "Affectez un enseignant principal.", "Assign a lead teacher.",
    ),
    sans_groupe: motif(
        "Aucun groupe rattaché", "No group assigned",
        "rattacher_groupe",
        "Rattachez un groupe.", "Assign a group.",
    ),
    aucune_salle: motif(
        "Aucune salle compatible", "No suitable room",
        "ajouter_salle",
        "Ajoutez une salle répondant au besoin.", "Add a room that meets the requirements.",
    ),
    aucun_creneau: motif(
        "Aucun créneau compatible", "No suitable time slot",
        "ouvrir_creneau",
        "Ouvrez un créneau où l'équipe peut enseigner.", "Open a time slot when the teaching team is available.",
    ),
    salles_insuffisantes: motif(
        "Pas assez d'heures en salle", "Too few room hours",
        "ouvrir_salles",
        "Ajoutez des heures de salle aux créneaux utilisables.", "Make more room hours available at usable times.",
    ),
    enseignant_surcharge: motif(
        "Charge supérieure aux heures disponibles", "Teaching load exceeds available hours",
        "reaffecter_cours",
        "Réaffectez une partie des cours.", "Reassign some of the classes.",
    ),
    groupe_surcharge: motif(
        "Pas assez d'heures pour le groupe", "Too few hours for the group",
        "etaler_seances",
        "Étalez les séances sur les créneaux du groupe.", "Spread classes across the group's available slots.",
    ),
    doubles_insuffisantes: motif(
        "Pas assez de créneaux doubles", "Too few back-to-back slots",
        "ouvrir_creneaux_consecutifs",
        "Ouvrez des créneaux consécutifs.", "Open back-to-back time slots.",
    ),
    plafond_hebdomadaire: motif(
        "Charge au-delà du plafond hebdomadaire", "Teaching load exceeds the weekly limit",
        "repartir_charge",
        "Répartissez la charge entre enseignants.", "Share the teaching load among teachers.",
    ),
    disponibilites_insuffisantes: motif(
        "Disponibilités trop courtes", "Too little teacher availability",
        "ouvrir_disponibilites",
        "Convenez de créneaux supplémentaires.", "Agree on additional time slots.",
    ),
    conflit_salle: motif(
        "Salle déjà occupée", "Room already in use",
        "changer_salle_ou_creneau",
        "Changez de salle ou de créneau.", "Change the room or time slot.",
    ),
    conflit_enseignant: motif(
        "Enseignant déjà pris", "Teacher already booked",
        "deplacer_seance",
        "Déplacez l'une des séances.", "Move one of the lessons.",
    ),
    conflit_groupe: motif(
        "Groupe déjà pris", "Group already booked",
        "deplacer_seance_groupe",
        "Déplacez l'une des séances du groupe concerné.", "Move one of the affected group's lessons.",
    ),
    capacite: motif(
        "Capacité de salle insuffisante", "Room capacity too low",
        "choisir_salle_capacite",
        "Choisissez une salle assez grande.", "Choose a room large enough for the group.",
    ),
    type_salle: motif(
        "Type de salle inadapté", "Wrong room type",
        "choisir_type_salle",
        "Choisissez le type de salle requis.", "Choose the required room type.",
    ),
    equipements: motif(
        "Équipement requis absent", "Required equipment missing",
        "choisir_salle_equipee",
        "Choisissez une salle équipée.", "Choose a room with the required equipment.",
    ),
    salle_requise: motif(
        "Salle requise en présentiel", "In-person lesson needs a room",
        "attribuer_salle",
        "Attribuez une salle à la séance.", "Assign a room to the lesson.",
    ),
    grille_regime: motif(
        "Créneau hors de la grille", "Time slot outside the timetable grid",
        "choisir_creneau_grille",
        "Choisissez un créneau de la grille du groupe.", "Choose a slot in the group's timetable grid.",
    ),
    creneaux_consecutifs: motif(
        "Deux créneaux consécutifs requis", "Two consecutive slots required",
        "choisir_creneaux_consecutifs",
        "Choisissez deux créneaux qui se suivent.", "Choose two consecutive slots.",
    ),
    enseignant_indisponible: motif(
        "Enseignant indisponible", "Teacher unavailable",
        "choisir_creneau_enseignant",
        "Choisissez un créneau où cet enseignant est disponible.", "Choose a time when this teacher is available.",
    ),
    max_heures_groupe: motif(
        "Plafond quotidien du groupe", "Group's daily limit exceeded",
        "deplacer_autre_jour",
        "Déplacez une séance sur un autre jour.", "Move a lesson to another day.",
    ),
    max_heures_enseignant: motif(
        "Plafond quotidien de l'enseignant", "Teacher's daily limit exceeded",
        "repartir_cours_prevoir_jours",
        "Répartissez les cours sur plusieurs jours.", "Spread the classes across several days.",
    ),
    trajet_campus: motif(
        "Temps de trajet insuffisant", "Too little time to travel between campuses",
        "espacer_seances",
        "Espacez les séances ou regroupez-les sur le même campus.", "Leave more time between lessons or move them to the same campus.",
    ),
    plage_interdite: motif(
        "Plage interdite par l'école", "Time blocked by the school",
        "choisir_hors_plage",
        "Choisissez un créneau hors de la plage interdite.", "Choose a slot outside the blocked period.",
    ),
    plafond_par_jour: motif(
        "Plafond quotidien fixé par l'école", "School's daily limit exceeded",
        "deplacer_autre_jour",
        "Déplacez une séance sur un autre jour.", "Move a lesson to another day.",
    ),
    repartition: motif(
        "Répartition fixée par l'école", "School's scheduling pattern unmet",
        "repartir_seances",
        "Répartissez les séances selon la règle affichée.", "Spread the lessons as shown in the rule.",
    ),
    ensemble_ou_separe: motif(
        "Séances à réunir ou à séparer", "Lessons must run together or apart",
        "ajuster_relation",
        "Ajustez les créneaux selon la relation affichée.", "Adjust the slots to meet the stated rule.",
    ),
    evenement: motif(
        "Créneau bloqué par le calendrier", "Slot blocked by a calendar event",
        "deplacer_hors_evenement",
        "Déplacez la séance en dehors de l'événement.", "Move the lesson outside the event.",
    ),
    date_passee: motif(
        "Date de séance passée", "Lesson date has passed",
        "choisir_date_a_venir",
        "Choisissez une date à venir.", "Choose an upcoming date.",
    ),
    jour_creneau: motif(
        "Le jour du créneau diffère de la date", "Slot falls on a different day",
        "choisir_creneau_du_jour",
        "Choisissez un créneau du jour de la séance.", "Choose a slot on the lesson date.",
    ),
    salle_indisponible: motif(
        "Salle hors service", "Room out of service",
        "choisir_salle_en_service",
        "Choisissez une salle en service.", "Choose a room that is in service.",
    ),
    introuvable: motif(
        "Référence de séance introuvable", "Lesson reference missing",
        "rouvrir_seance",
        "Rouvrez la séance et choisissez une référence disponible.", "Reopen the lesson and choose an available option.",
    ),
    placement_a_verifier: motif(
        "Un placement est à vérifier", "A possible placement needs checking",
        "verifier_creneau",
        "Vérifiez ce créneau dans le planning.", "Check this slot in the timetable.",
    ),
    motif_non_etabli: motif(
        "Cause du placement non établie", "Reason for non-placement undetermined",
        "verifier_creneaux_et_salles",
        "Vérifiez les créneaux et les salles compatibles, puis relancez.", "Review suitable slots and rooms, then run scheduling again.",
    ),
});
