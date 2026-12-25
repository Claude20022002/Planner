// Rôle : lire les heures prévues et les plafonds de charge dans la portée de la vue du studio.
import { Op } from "sequelize";
import { Affectation, Enseignant, Enseignement, EnseignementEnseignant, Filiere, Groupe, Periode, Salle } from "../../../models/index.js";
import { STATUTS_ACTIFS } from "../../../../shared/planning/verdict/index.js";
import { droitSansPortee } from "../../habilitations/matrice.js";
import { objetDansPortee } from "../../habilitations/portee.js";
import { lireParametre } from "../referentiel.js";
import { DROIT_LECTURE } from "./porteeVue.js";

const JOUR_MS = 86_400_000;
const joursInclus = (debut, fin) => (Date.parse(fin) - Date.parse(debut)) / JOUR_MS + 1;

/** Plus longue période lue d'un coup (bornes comprises) : au-delà, la route répond 400. */
export const JOURS_MAX_INDICATEURS = 400;
export const periodeTropLongue = ({ debut, fin }) => joursInclus(debut, fin) > JOURS_MAX_INDICATEURS;

export const prorataHeuresPrevues = (heures, periode, { debut, fin }) => {
    const du = debut > periode.date_debut ? debut : periode.date_debut;
    const au = fin < periode.date_fin ? fin : periode.date_fin;
    return du > au ? 0 : (heures ?? 0) * joursInclus(du, au) / joursInclus(periode.date_debut, periode.date_fin);
};

const avecFiliere = { model: Filiere, as: "filiere", attributes: ["cycle"], required: false };
const attributsGroupe = ["id_groupe", "id_filiere", "niveau"];
const couple = (g) => ({ id_filiere: g.id_filiere, niveau: g.niveau, cycle: g.filiere?.cycle ?? null });
const dansPortee = (user, g) => g && (droitSansPortee(user, DROIT_LECTURE) || objetDansPortee(user, [couple(g)], DROIT_LECTURE));
const avecPeriode = ({ debut, fin }) => ({
    model: Periode, as: "periode", attributes: ["date_debut", "date_fin"], required: true,
    where: { date_debut: { [Op.lte]: fin }, date_fin: { [Op.gte]: debut } },
});
const avecService = (conditions, required) => ({
    model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role"], required,
    where: { statut_service: { [Op.ne]: "refuse" }, ...conditions },
});
const avecGroupe = { model: Groupe, as: "groupe", attributes: attributsGroupe, include: [avecFiliere] };
const avecCoEnseignants = {
    model: Enseignement, as: "enseignement", attributes: ["id_enseignement"], required: false,
    include: [avecService({ role: "co_enseignant" }, false)],
};

const lireGroupe = (id, periode) => Groupe.findByPk(id, {
    attributes: attributsGroupe,
    include: [
        avecFiliere,
        {
            model: Enseignement, as: "enseignements", attributes: ["id_enseignement", "heures_prevues"], through: { attributes: [] }, required: false,
            include: [avecPeriode(periode), avecService({}, false)],
        },
    ],
});

const lireServices = (id, periode) => Enseignement.findAll({
    attributes: ["id_enseignement", "heures_prevues"],
    include: [
        avecPeriode(periode),
        avecService({ id_user: id, role: ["principal", "co_enseignant"] }, true),
        { model: Groupe, as: "groupes", attributes: attributsGroupe, through: { attributes: [] }, include: [avecFiliere] },
    ],
});

const lireSeances = (periode, filtre) => Affectation.findAll({
    where: { ...filtre, statut: STATUTS_ACTIFS, date_seance: { [Op.between]: [periode.debut, periode.fin] } },
    attributes: ["id_affectation", "id_user_enseignant"],
    include: [avecGroupe, avecCoEnseignants],
});
const enseignantsDesSeances = (seances) => seances.flatMap((s) => [
    s.id_user_enseignant, ...(s.enseignement?.services ?? []).map((p) => p.id_user),
]);

export const lireIndicateursStudio = async (user, vue, periode) => {
    let enseignements = [];
    let idsEnseignants = [];
    if (vue.type === "groupe") {
        const groupe = await lireGroupe(vue.id, periode);
        if (!dansPortee(user, groupe)) return null;
        enseignements = groupe.enseignements;
        const seances = await lireSeances(periode, { id_groupe: vue.id });
        idsEnseignants = [...enseignantsDesSeances(seances), ...enseignements.flatMap((e) => e.services.map((s) => s.id_user))];
    } else if (vue.type === "enseignant") {
        const services = await lireServices(vue.id, periode);
        enseignements = services.filter((e) => e.groupes.some((g) => dansPortee(user, g)));
        if (!droitSansPortee(user, DROIT_LECTURE) && !enseignements.length) {
            const seances = await lireSeances(periode, {
                [Op.or]: [{ id_user_enseignant: vue.id }, { "$enseignement.services.id_user$": vue.id }],
            });
            if (!seances.some((s) => dansPortee(user, s.groupe))) return null;
        }
        idsEnseignants = [vue.id];
    } else {
        if (!(await Salle.findByPk(vue.id, { attributes: ["id_salle"] }))) return null;
        const seances = await lireSeances(periode, { id_salle: vue.id });
        idsEnseignants = enseignantsDesSeances(seances.filter((s) => dansPortee(user, s.groupe)));
    }
    const ids = [...new Set(idsEnseignants)];
    const [enseignants, heures_jour] = await Promise.all([
        ids.length ? Enseignant.findAll({ where: { id_user: ids }, attributes: ["id_user", "max_heures_semaine"], order: [["id_user", "ASC"]] }) : [],
        lireParametre("max_heures_jour_enseignant"),
    ]);
    if (vue.type === "enseignant" && !enseignants.length) return null;
    return {
        periode,
        heures_prevues: vue.type === "salle" ? null : enseignements.reduce((total, e) => total + prorataHeuresPrevues(e.heures_prevues, e.periode, periode), 0),
        plafonds: enseignants.map((e) => ({ id_user_enseignant: e.id_user, heures_semaine: e.max_heures_semaine ?? null, heures_jour })),
    };
};
