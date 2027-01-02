/**
 * Séances choisies dans le studio (IAG-02, étape 2, questions 1 et 9 de l'avenant) : lecture, portée
 * et gardes, **avant** tout envoi au fournisseur et hors de toute transaction. Une séance hors de la
 * portée du compte pour `planning.ecrire` rend la demande entière introuvable (404, comme le lot du
 * studio) ; une séance que l'assistant ne doit pas toucher garde son repère, avec la raison de la garde.
 * Chaque séance porte aussi sa demande de report en cours (étape 4, q. 16 de l'avenant) : le report de
 * l'assistant la lit, les trois intentions de l'étape 2 gardent la garde « report en cours ».
 */
import { Affectation, AppelSeance, DemandeReport, Enseignement, Filiere, Groupe } from "../../models/index.js";
import { objetDansPortee } from "../habilitations/portee.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { DROIT_ECRITURE } from "../planning/studio/lots.js";

export const MAX_SEANCES = 5;
// Les statuts « en cours » d'une demande de report, comme `STATUTS_EN_COURS` de demandeReportController.js
const REPORT_EN_COURS = ["en_attente", "a_confirmer", "a_reprogrammer"];
const STATUTS_EXCLUS = ["realise", "annule", "a_reprogrammer"];

const introuvable = () => new ErreurMetier("Ressource introuvable", 404, "hors_portee");
const plat = (x) => (typeof x?.get === "function" ? x.get({ plain: true }) : x);

/** Couples (filière, niveau, cycle) de chaque séance : son groupe et ceux de son enseignement. */
const couplesDesSeances = async (seances) => {
    const idsEnseignements = [...new Set(seances.map((s) => s.id_enseignement).filter(Boolean))];
    const enseignements = idsEnseignements.length
        ? await Enseignement.findAll({ where: { id_enseignement: idsEnseignements }, attributes: ["id_enseignement"],
            include: [{ model: Groupe, as: "groupes", attributes: ["id_groupe"], through: { attributes: [] } }] })
        : [];
    const groupesDe = new Map(enseignements.map(plat).map((e) => [e.id_enseignement, e.groupes.map((g) => g.id_groupe)]));
    const idsGroupes = seances.map((s) => [...new Set([s.id_groupe, ...(groupesDe.get(s.id_enseignement) ?? [])])]);
    const groupes = await Groupe.findAll({ where: { id_groupe: [...new Set(idsGroupes.flat())] }, attributes: ["id_groupe", "id_filiere", "niveau"],
        include: [{ model: Filiere, as: "filiere", attributes: ["cycle"] }] });
    const couple = new Map(groupes.map(plat).map((g) => [g.id_groupe, { id_filiere: g.id_filiere, niveau: g.niveau, cycle: g.filiere?.cycle ?? null }]));
    return idsGroupes.map((ids) => ids.map((id) => couple.get(id)).filter(Boolean));
};

/** La garde d'une séance, ou null si l'assistant peut la proposer. */
const gardeDe = (s, { aujourdhui, appels, reports }) => {
    if (STATUTS_EXCLUS.includes(s.statut)) return "statut";
    if (s.date_seance <= aujourdhui) return "passee_ou_du_jour";
    if (appels.has(s.id_affectation)) return "appel_commence";
    if (reports.has(s.id_affectation)) return "report_en_cours";
    return null;
};

/**
 * @param {number[]} ids identifiants des séances choisies, déjà contrôlés (entiers, uniques, 5 au plus)
 * @param {object} user le compte connecté
 * @param {{ aujourdhui: string }} jour date du jour de l'école
 * @returns {Promise<{ id_affectation: number, date_seance: string, garde: string|null,
 *   demande: { id: number, statut: string, nouvelle_date: string }|null }[]>} dans l'ordre reçu
 */
export const lireSeancesChoisies = async (ids, user, { aujourdhui }) => {
    if (!ids.length) return [];
    const lues = (await Affectation.findAll({ where: { id_affectation: ids },
        attributes: ["id_affectation", "date_seance", "statut", "id_groupe", "id_enseignement"] })).map(plat);
    const parId = new Map(lues.map((s) => [s.id_affectation, s]));
    const seances = ids.map((id) => parId.get(id));
    if (seances.some((s) => !s)) throw introuvable();
    const couples = await couplesDesSeances(seances);
    if (couples.some((c) => !objetDansPortee(user, c, DROIT_ECRITURE))) throw introuvable();
    const [appels, reports] = await Promise.all([
        AppelSeance.findAll({ where: { id_affectation: ids }, attributes: ["id_affectation"] }),
        DemandeReport.findAll({ where: { id_affectation: ids, statut_demande: REPORT_EN_COURS },
            attributes: ["id_affectation", "id_demande", "statut_demande", "nouvelle_date"] }),
    ]);
    // Une seule demande en cours par séance : la création en refuse une seconde (demandeReportController.js)
    const demandes = new Map(reports.map(plat).map((r) => [r.id_affectation, { id: r.id_demande, statut: r.statut_demande, nouvelle_date: r.nouvelle_date }]));
    const etat = { aujourdhui, appels: new Set(appels.map((a) => a.id_affectation)), reports: demandes };
    return seances.map((s) => ({ id_affectation: s.id_affectation, date_seance: s.date_seance, garde: gardeDe(s, etat),
        demande: demandes.get(s.id_affectation) ?? null }));
};
