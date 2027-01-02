// Rôle : COU-20 : la séance d'un module qui a lieu en ce moment, à l'heure de l'école, dans la version que voient les classes.
import { Op } from "sequelize";
import { FUSEAU_ECOLE as FUSEAU } from "../../config/fuseau.js";
import { Affectation, Creneau, Enseignement, EnseignementEnseignant, Groupe } from "../../models/index.js";
import { STATUTS_ACTIFS, minutes } from "../planning/affectationRules.js";
import { versionsPourEnseignant } from "../planning/seancesDeLEnseignant.js";

// Une séance déplacée garde sa date publiée : on la cherche aussi autour du jour
const JOURS_AUTOUR = 45;

const INCLUDE = [
    { model: Creneau, as: "creneau" },
    {
        model: Enseignement,
        as: "enseignement",
        attributes: ["id_enseignement"],
        include: [
            { model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role", "statut_service"], required: false },
            { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
        ],
    },
];

const decaler = (jour, n) => {
    const date = new Date(`${jour}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + n);
    return date.toISOString().slice(0, 10);
};

/** Séances du module en cours à cet instant : { seance, fin } ; `fin` est l'instant réel de la fin. */
export const seancesEnCours = async (idCours, maintenant = new Date(), transaction = undefined) => {
    const jour = maintenant.toLocaleDateString("en-CA", { timeZone: FUSEAU });
    const heure = minutes(maintenant.toLocaleTimeString("en-GB", { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit" }));
    const proches = await Affectation.findAll({
        where: { id_cours: idCours, date_seance: { [Op.between]: [decaler(jour, -JOURS_AUTOUR), decaler(jour, JOURS_AUTOUR)] } },
        include: INCLUDE,
        transaction,
    });
    const debutMinute = Math.floor(maintenant.getTime() / 60000) * 60000;
    return (await versionsPourEnseignant(proches, { transaction }))
        .filter((s) => String(s.date_seance).slice(0, 10) === jour && STATUTS_ACTIFS.includes(s.statut) && s.creneau)
        .map((seance) => ({ seance, debut: minutes(seance.creneau.heure_debut), reste: minutes(seance.creneau.heure_fin) - heure }))
        .filter(({ debut, reste }) => debut <= heure && reste > 0)
        .map(({ seance, reste }) => ({ seance, fin: new Date(debutMinute + reste * 60000) }));
};

/** Groupes invités à la séance, sans leurs sous-groupes. */
export const groupesDeLaSeance = (seance) =>
    [...new Set([seance.id_groupe, ...(seance.enseignement?.groupes ?? []).map((g) => g.id_groupe)].filter(Boolean))];
