/**
 * Lectures en base des problèmes du studio (EDT-09 P2, plan § 3 q. 3 et 4) : les périodes qui
 * touchent la semaine, leurs enseignements, services et séances, les vacataires et leurs
 * disponibilités, les demandes de report en attente ; et la portée d'ADM-01 du lecteur, par groupe
 * (comme `studio/indicateurs.js`). Mêmes tables et même règle que `suiviModules` et la préparation,
 * sans les modifier. Rien n'est écrit ; jamais le motif d'une demande ni d'une disponibilité.
 */
import { Op } from "sequelize";
import {
    Affectation, Cours, CoursComposante, Creneau, DemandeReport, Disponibilite, Enseignant,
    Enseignement, EnseignementEnseignant, Filiere, Groupe, Periode, VisaSeance,
} from "../../../models/index.js";
import { STATUTS_ACTIFS } from "../../../../shared/planning/verdict/index.js";
import { minutes } from "../../planning/affectationRules.js";
import { horairesSurPlage } from "../../planning/ramadan.js";
import { droitSansPortee } from "../../habilitations/matrice.js";
import { objetDansPortee } from "../../habilitations/portee.js";
import { DROIT_LECTURE } from "../../planning/studio/porteeVue.js";
import { ETATS_EN_ATTENTE } from "./donnees.js";

const jour = (d) => String(d).slice(0, 10);
const duree = (c) => (c ? (minutes(c.heure_fin) - minutes(c.heure_debut)) / 60 : 0);
const couple = (g) => ({ id_filiere: g.id_filiere, niveau: g.niveau, cycle: g.filiere?.cycle ?? null });

/** Groupes que le lecteur voit : une fonction identifiant → booléen. Portée école : tous. */
export const lireGroupesVisibles = async (lecteur) => {
    if (droitSansPortee(lecteur, DROIT_LECTURE)) return () => true;
    const groupes = await Groupe.findAll({
        attributes: ["id_groupe", "id_filiere", "niveau"],
        include: [{ model: Filiere, as: "filiere", attributes: ["cycle"], required: false }],
    });
    const visibles = new Set(groupes.filter((g) => objetDansPortee(lecteur, [couple(g)], DROIT_LECTURE)).map((g) => g.id_groupe));
    return (id) => visibles.has(id);
};

/** Périodes qui touchent la semaine (comme le jeu de la semaine), la plus ancienne d'abord. */
export const lirePeriodes = async (dates) =>
    (await Periode.findAll({
        where: { date_debut: { [Op.lte]: dates[6] }, date_fin: { [Op.gte]: dates[0] } },
        attributes: ["id_periode", "code", "date_debut", "date_fin", "nb_semaines"],
        order: [["date_debut", "ASC"], ["id_periode", "ASC"]],
    })).map((p) => ({ ...p.get({ plain: true }), date_debut: jour(p.date_debut), date_fin: jour(p.date_fin) }));

/** Enseignements des périodes, avec un module (même filtre que `suiviModules`) ; services non refusés pour le principal. */
const lireEnseignements = async (idsPeriodes) =>
    (await Enseignement.findAll({
        where: { id_periode: idsPeriodes },
        attributes: ["id_enseignement", "id_periode", "heures_prevues"],
        include: [
            {
                model: CoursComposante, as: "composante", attributes: ["id_cours"], required: true,
                include: [{ model: Cours, as: "cours", attributes: ["id_cours"], required: true }],
            },
            { model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } },
            { model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role", "statut_service"], required: false },
        ],
        order: [["id_enseignement", "ASC"]],
    })).map((e) => {
        const services = e.services.map((s) => ({ id_user: s.id_user, role: s.role, statut_service: s.statut_service }));
        const principaux = services.filter((s) => s.role === "principal" && s.statut_service !== "refuse");
        const principal = principaux.find((s) => s.statut_service === "accepte") ?? principaux[0];
        return {
            id_enseignement: e.id_enseignement, id_periode: e.id_periode, heures_prevues: Number(e.heures_prevues ?? 0),
            id_cours: e.composante.id_cours, groupes: e.groupes.map((g) => g.id_groupe).sort((a, b) => a - b),
            principal: principal?.id_user ?? null, services,
        };
    });

/** Séances des enseignements, avec leur durée (horaires de Ramadan compris) et le visa « écartée ». */
const lireSeances = async (idsEnseignements) => {
    if (!idsEnseignements.length) return [];
    const lignes = await Affectation.findAll({
        where: { id_enseignement: idsEnseignements, statut: [...STATUTS_ACTIFS, "a_reprogrammer"] },
        attributes: ["id_affectation", "id_enseignement", "id_groupe", "statut", "date_seance", "id_creneau"],
        include: [{ model: VisaSeance, as: "visa", attributes: ["decision"], required: false }],
        raw: true,
    });
    const idsCreneaux = [...new Set(lignes.map((s) => s.id_creneau).filter(Boolean))];
    const creneaux = new Map((idsCreneaux.length ? await Creneau.findAll({ where: { id_creneau: idsCreneaux } }) : []).map((c) => [c.id_creneau, c]));
    const dates = lignes.map((s) => jour(s.date_seance)).sort();
    const horaires = await horairesSurPlage(dates[0] ?? null, dates.at(-1) ?? null);
    return lignes.map((s) => ({
        id_affectation: s.id_affectation, id_enseignement: s.id_enseignement, id_groupe: s.id_groupe, statut: s.statut,
        date_seance: jour(s.date_seance), heures: duree(horaires(creneaux.get(s.id_creneau), jour(s.date_seance))),
        ecartee: s["visa.decision"] === "ecartee",
    }));
};

/** Vacataires engagés (service non refusé) et ceux qui ont déclaré une disponibilité sur les périodes. */
const lireVacataires = async (enseignements, { debut, fin }) => {
    const engages = [...new Set(enseignements.flatMap((e) => e.services.filter((s) => s.statut_service !== "refuse").map((s) => s.id_user)))];
    if (!engages.length) return { vacataires: [], declarants: new Set() };
    const vacataires = (await Enseignant.findAll({ where: { id_user: engages, statut: "vacataire" }, attributes: ["id_user"] })).map((v) => v.id_user);
    const declarations = vacataires.length
        ? await Disponibilite.findAll({
            where: { id_user_enseignant: vacataires, disponible: true, date_debut: { [Op.lte]: fin }, date_fin: { [Op.gte]: debut } },
            attributes: ["id_user_enseignant"],
        })
        : [];
    return { vacataires, declarants: new Set(declarations.map((d) => d.id_user_enseignant)) };
};

/** Demandes de report en attente dont la séance tombe dans les périodes ; sans le motif. */
const lireDemandes = async ({ debut, fin }) =>
    (await DemandeReport.findAll({
        where: { statut_demande: ETATS_EN_ATTENTE },
        attributes: ["id_demande", "statut_demande", "id_affectation", "id_user_enseignant"],
        include: [{
            model: Affectation, as: "affectation", attributes: ["id_groupe", "date_seance"], required: true,
            where: { date_seance: { [Op.between]: [debut, fin] } },
        }],
        order: [["id_demande", "ASC"]],
    })).map((d) => ({
        id_demande: d.id_demande, statut_demande: d.statut_demande, id_affectation: d.id_affectation,
        id_user_enseignant: d.id_user_enseignant, id_groupe: d.affectation.id_groupe, date_seance: jour(d.affectation.date_seance),
    }));

/**
 * Données des périodes de la semaine.
 * @param {object[]} periodes celles de `lirePeriodes`
 * @returns {Promise<object>} enseignements, seances, aReprogrammer, vacataires, declarants, demandes
 */
export const lireDonneesDesPeriodes = async (periodes) => {
    if (!periodes.length) return { enseignements: [], seances: [], aReprogrammer: [], vacataires: [], declarants: new Set(), demandes: [] };
    const etendue = { debut: periodes[0].date_debut, fin: periodes.map((p) => p.date_fin).sort().at(-1) };
    const enseignements = await lireEnseignements(periodes.map((p) => p.id_periode));
    const [toutes, { vacataires, declarants }, demandes] = await Promise.all([
        lireSeances(enseignements.map((e) => e.id_enseignement)),
        lireVacataires(enseignements, etendue),
        lireDemandes(etendue),
    ]);
    return {
        enseignements,
        seances: toutes.filter((s) => s.statut !== "a_reprogrammer"),
        aReprogrammer: toutes.filter((s) => s.statut === "a_reprogrammer"),
        vacataires, declarants, demandes,
    };
};
