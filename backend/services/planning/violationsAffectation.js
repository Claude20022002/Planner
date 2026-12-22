// Rôle : écrire le message et la preuve de chaque violation rendue par le verdict partagé.
const hhmm = (heure) => String(heure).slice(0, 5);
export const libelleSeance = (a) => `${a.cours?.nom_cours ?? "une séance"} (${hhmm(a.creneau.heure_debut)}-${hhmm(a.creneau.heure_fin)})`;
const nomComplet = (u) => (u ? `${u.prenom ?? ""} ${u.nom ?? ""}`.trim() : "");

const cibleSalle = (salle) => ({ type: "salle", id: salle.id_salle, libelle: salle.nom_salle });
const ciblesGroupe = (ids) => ids.map((id) => ({ type: "groupe", id }));
const INTROUVABLES = {
    creneau: "Créneau introuvable",
    groupe: "Groupe introuvable",
    salle: "Salle introuvable",
    cours: "Module introuvable",
    enseignement: "Enseignement introuvable",
};
const MSG_GROUPE = "Le groupe (ou un groupe qui le contient ou qu'il contient) a déjà cours";

/** Référence attestée par une occupation de séance, même avant insertion de l'affectation. */
export const preuveOccupation = (a) => ({
    source: "seance",
    id: a.id_affectation,
    leconId: a.id_lecon,
    creneauId: a.id_creneau,
    debut: a.creneau.heure_debut,
    fin: a.creneau.heure_fin,
});
const preuveHorsCours = (o) => ({ source: o.source, id: o.id, debut: o.heure_debut, fin: o.heure_fin });

/**
 * Message et preuve de chaque code, à partir de la violation (`faits` compris) et de ce que le
 * serveur a lu (`s` : salle, date, enseignants, plages, disponibilités).
 */
const TEXTES = {
    introuvable: ({ faits }) => [INTROUVABLES[faits.reference.type], { reference: faits.reference }],
    date_passee: ({ faits }) => [`La date ${faits.date} est passée`],
    jour_creneau: ({ faits: f }) => [
        `Le ${f.date} est un ${f.jour}, le créneau choisi est celui du ${f.jourCreneau}`,
        { jour: f.jour, jourCreneau: f.jourCreneau },
    ],
    grille_regime: ({ faits: f }) => [`Ce créneau appartient à la grille « ${f.regimeCreneau} », la filière suit la grille « ${f.regime} »`, f],
    plage_interdite: (v, s) => [s.plages.find((p) => p.id_contrainte === v.id_contrainte).message],
    plage_a_eviter: (v, s) => [s.plages.find((p) => p.id_contrainte === v.id_contrainte).message],
    salle_indisponible: (v, { salle }) => [`La salle ${salle.nom_salle} est hors service`, { cibles: [cibleSalle(salle)] }],
    capacite: ({ faits: f }, { salle }) => [
        `${f.effectif} étudiants pour ${f.limite} places en ${salle.nom_salle}`,
        { cibles: [cibleSalle(salle)], effectif: f.effectif, limite: f.limite },
    ],
    marge_capacite: ({ exces, exces_pct }, { salle }) => [`${salle.nom_salle} : ${exces} place${exces === 1 ? "" : "s"} de trop (${exces_pct} %).`],
    type_salle: ({ faits: f }, { salle }) => [
        `Ce ${f.typeComposante} demande une salle « ${f.typeRequis} », ${salle.nom_salle} est « ${f.typeSalle} »`,
        { cibles: [cibleSalle(salle)], typeRequis: f.typeRequis, typeSalle: f.typeSalle },
    ],
    equipements: ({ faits: f }, { salle }) => [
        `Équipements absents de ${salle.nom_salle} : ${f.equipementsManquants.join(", ")}`,
        { cibles: [cibleSalle(salle)], equipementsManquants: f.equipementsManquants },
    ],
    salle_distanciel: () => ["Cette composante est en distanciel : une salle n'est pas nécessaire"],
    salle_requise: () => ["Une séance en présentiel a besoin d'une salle"],
    conflit_salle: ({ faits: f }, { salle }) =>
        f.seance
            ? [
                  `${salle.nom_salle} est déjà occupée : ${libelleSeance(f.seance.ligne)}`,
                  { cibles: [cibleSalle(salle)], occupation: preuveOccupation(f.seance.ligne) },
              ]
            : [`${salle.nom_salle} est réservée : ${f.occupation.libelle}`, { cibles: [cibleSalle(salle)], occupation: preuveHorsCours(f.occupation) }],
    conflit_enseignant: ({ faits: f, id_user }, s) =>
        f.seance
            ? [`${s.nomEnseignant(id_user)} a déjà cours : ${libelleSeance(f.seance.ligne)}`, { occupation: preuveOccupation(f.seance.ligne) }]
            : [`${s.nomEnseignant(id_user)} est pris : ${f.occupation.libelle}`, { occupation: preuveHorsCours(f.occupation) }],
    conflit_groupe: ({ faits: f }) =>
        f.seance
            ? [`${MSG_GROUPE} : ${libelleSeance(f.seance.ligne)}`, { cibles: ciblesGroupe(f.groupes), occupation: preuveOccupation(f.seance.ligne) }]
            : [`Le groupe est pris : ${f.occupation.libelle}`, { cibles: ciblesGroupe(f.groupes), occupation: preuveHorsCours(f.occupation) }],
    trajet_campus: ({ faits: f }) => [
        `${f.ecart} min pour changer de campus ${f.avant ? "après" : "avant"} ${libelleSeance(f.seance.ligne)} (${f.necessaire} min nécessaires)`,
        { occupation: preuveOccupation(f.seance.ligne), ecart: f.ecart, necessaire: f.necessaire, campus: f.campus, cibles: f.cibles },
    ],
    max_heures_groupe: ({ faits: f }) => [`Le groupe aurait ${(f.minutes / 60).toFixed(1)} h de cours ce jour-là (maximum ${f.limiteMinutes / 60} h)`, f],
    max_heures_enseignant: ({ faits: f, id_user }, s) => [
        `${s.nomEnseignant(id_user)} aurait ${(f.minutes / 60).toFixed(1)} h de cours ce jour-là (maximum ${f.limiteMinutes / 60} h)`,
        f,
    ],
    evenement: ({ faits: { evenement: e } }) => [`${e.titre}${e.date_confirmee === false ? " (date à confirmer)" : ""}`],
    enseignant_indisponible: ({ id_user }, s) => [`${s.nomEnseignant(id_user)} : ${s.dispos.get(id_user).raison}`],
    voeu_eviter: ({ id_user }, s) => [`${s.nomEnseignant(id_user)} préfère éviter ce créneau`],
    max_heures_semaine: ({ faits: f, id_user }, s) => [
        `${s.nomEnseignant(id_user)} dépasserait son plafond de ${f.plafond} h cette semaine (${(f.minutes / 60).toFixed(1)} h)`,
    ],
    hors_equipe: () => ["Cet enseignant n'est pas dans l'équipe pédagogique de l'enseignement"],
};

/**
 * Violation telle que la rend `validerAffectation` : code, bloquant, message en français,
 * références, `nom_salle` pour la marge de capacité, et la preuve si elle est demandée.
 * @param {object} v violation du verdict partagé
 * @param {object} serveur ce que `chargerContexte` a lu
 */
export const habiller = (v, serveur, avecPreuves) => {
    const s = { ...serveur, nomEnseignant: (id) => nomComplet(serveur.parIdEnseignant?.get(id)) };
    const { faits, code, bloquant, ...references } = v;
    const [message, preuve] = TEXTES[code](v, s);
    return {
        code,
        bloquant,
        message,
        ...references,
        ...(code === "marge_capacite" && { nom_salle: s.salle.nom_salle }),
        ...(avecPreuves && preuve && { preuve }),
    };
};
