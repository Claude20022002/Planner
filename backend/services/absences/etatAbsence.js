import { Op } from "sequelize";
import { Affectation, AppelSeance, Cours, CoursComposante, Creneau, Enseignement, EnseignementGroupe, JustificatifAbsence, JustificatifSeance, Presence } from "../../models/index.js";
import { TYPES_COMPOSANTE } from "../../config/referentiel.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { groupesDeLAnnee } from "../annees/annees.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { DELAI_REDEPOT_JOURS, jourDe, limiteDepot, plusJours } from "./regles.js";

/**
 * Règle unique de l'absence et de son état (VSC-03a, plan § 4). Une absence n'a pas de ligne de
 * présence : c'est une séance de l'étudiant, non annulée, passée, dont l'appel est fermé, où il n'a
 * aucune ligne de présence. « Justifiée » n'est pas un statut de l'appel : c'est un rattachement accepté,
 * lu ici, et appelé par tous les lecteurs (bilan, export, feuille d'appel, liste de l'étudiant).
 */

const NON_ABSENCES = ["annule", "a_reprogrammer"];
const FORME_DATE = /^\d{4}-\d{2}-\d{2}$/;
const FENETRE_PAR_DEFAUT_JOURS = 90;
const FENETRE_MAX_JOURS = 366;
const TYPES_SEANCE = new Set(TYPES_COMPOSANTE);

/** CM, TD, TP ou Projet, et rien d'autre : un texte libre ne devient jamais un type. */
const typeReconnu = (valeur) => (TYPES_SEANCE.has(valeur) ? valeur : null);

/**
 * Type de la séance : la composante de son enseignement, sinon le type du cours
 * s'il est l'un des quatre, sinon null.
 */
export const typeSeanceDe = (seance) => typeReconnu(seance.enseignement?.composante?.type) ?? typeReconnu(seance.cours?.type_cours);

/**
 * État d'une absence pour l'étudiant. `ligne` : son rattachement (ou rien), `decideLe` : jour de l'école
 * de la décision du dépôt. Rend { etat, peut_deposer, peut_deposer_jusqu_au }.
 */
export const etatAbsence = ({ date, ligne = null, decideLe = null }, jour) => {
    if (ligne?.accepte === true) return { etat: "justifiee", peut_deposer: false, peut_deposer_jusqu_au: null };
    if (ligne && ligne.accepte == null) return { etat: "en_attente", peut_deposer: false, peut_deposer_jusqu_au: null };
    const normale = limiteDepot(date);
    if (ligne?.accepte === false) {
        // Après un refus : sept jours de plus, ou le délai normal s'il court encore
        const limite = decideLe && plusJours(decideLe, DELAI_REDEPOT_JOURS) > normale ? plusJours(decideLe, DELAI_REDEPOT_JOURS) : normale;
        return { etat: "refusee", peut_deposer: jour <= limite, peut_deposer_jusqu_au: limite };
    }
    return jour <= normale ? { etat: "a_justifier", peut_deposer: true, peut_deposer_jusqu_au: normale } : { etat: "delai_depasse", peut_deposer: false, peut_deposer_jusqu_au: normale };
};

/** Séances auxquelles l'étudiant est attendu (même règle que l'appel : le groupe ou un groupe parent de la séance), filtrées par `where`. */
const seancesAttendues = async (idUser, where, optionsGroupes) => {
    const groupes = await groupesDeLAnnee(idUser, optionsGroupes);
    if (!groupes.length) return [];
    const mutualises = await EnseignementGroupe.findAll({ where: { id_groupe: groupes }, attributes: ["id_enseignement"], raw: true });
    const enseignements = [...new Set(mutualises.map((e) => e.id_enseignement))];
    const racines = [{ id_groupe: groupes }, ...(enseignements.length ? [{ id_enseignement: enseignements }] : [])];
    return Affectation.findAll({
        where: { ...where, [Op.or]: racines },
        attributes: ["id_affectation", "date_seance", "statut"],
        include: [
            { model: Cours, as: "cours", attributes: ["nom_cours", "type_cours"] },
            { model: Creneau, as: "creneau", attributes: ["heure_debut", "heure_fin"] },
            // Une inclusion de plus, dans la même requête : le type de la composante, pas une lecture par séance
            {
                model: Enseignement,
                as: "enseignement",
                attributes: ["id_enseignement", "id_composante"],
                required: false,
                include: [{ model: CoursComposante, as: "composante", attributes: ["type"], required: false }],
            },
        ],
        order: [["date_seance", "DESC"], ["id_affectation", "DESC"]],
    });
};

/** Parmi ces séances, celles qui sont des absences de l'étudiant (appel fermé, aucune présence). */
const absentesParmi = async (idUser, seances, jour) => {
    const candidates = seances.filter((s) => !NON_ABSENCES.includes(s.statut) && String(s.date_seance).slice(0, 10) <= jour);
    if (!candidates.length) return [];
    const ids = candidates.map((s) => s.id_affectation);
    const [fermes, presences] = await Promise.all([
        AppelSeance.findAll({ where: { id_affectation: ids, ferme_le: { [Op.ne]: null } }, attributes: ["id_affectation"], raw: true }),
        Presence.findAll({ where: { id_user: idUser, id_affectation: ids }, attributes: ["id_affectation"], raw: true }),
    ]);
    const fermees = new Set(fermes.map((a) => a.id_affectation));
    const presentes = new Set(presences.map((p) => p.id_affectation));
    return candidates.filter((s) => fermees.has(s.id_affectation) && !presentes.has(s.id_affectation));
};

/** Séances demandées (attendues par l'étudiant) et, parmi elles, ses absences. Sert au dépôt : 404 hors des premières, 400 hors des secondes. */
export const seancesDeLEtudiant = async (idUser, ids, jour = aujourdhui()) => {
    const attendues = ids.length ? await seancesAttendues(idUser, { id_affectation: ids }, {}) : [];
    return { attendues, absentes: await absentesParmi(idUser, attendues, jour) };
};

/** Une date vraie, en une seule chaîne : ni 30 février, ni paramètre répété. */
const dateVraie = (valeur) => {
    if (typeof valeur !== "string" || !FORME_DATE.test(valeur)) return false;
    const date = new Date(`${valeur}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur;
};

const dateOuErreur = (valeur, defaut) => {
    if (valeur === undefined || valeur === "") return defaut;
    if (!dateVraie(valeur)) throw new ErreurMetier("Les dates se donnent au format AAAA-MM-JJ", 400, "DATE_INVALIDE");
    return valeur;
};

/** Les absences de l'étudiant sur une période (90 jours par défaut, 366 au plus), avec leur état. */
export const absencesDe = async (idUser, { du, au } = {}, jour = aujourdhui()) => {
    const fin = dateOuErreur(au, jour);
    const debut = dateOuErreur(du, plusJours(fin, -FENETRE_PAR_DEFAUT_JOURS));
    if (debut > fin || Date.parse(`${fin}T12:00:00Z`) - Date.parse(`${debut}T12:00:00Z`) > FENETRE_MAX_JOURS * 24 * 3600 * 1000) {
        throw new ErreurMetier(`La période va de la date de début à celle de fin, ${FENETRE_MAX_JOURS} jours au plus`, 400, "PERIODE_INVALIDE");
    }
    const seances = await seancesAttendues(idUser, { date_seance: { [Op.between]: [debut, fin] } }, { du: debut, au: fin });
    const absentes = await absentesParmi(idUser, seances, jour);
    if (!absentes.length) return [];
    const lignes = await JustificatifSeance.findAll({
        where: { id_user: idUser, id_affectation: absentes.map((s) => s.id_affectation) },
        include: [{ model: JustificatifAbsence, as: "depot", attributes: ["id_justificatif", "decide_le", "motif_refus"] }],
    });
    const parSeance = new Map(lignes.map((l) => [l.id_affectation, l]));
    return absentes.map((s) => {
        const date = String(s.date_seance).slice(0, 10);
        const ligne = parSeance.get(s.id_affectation) ?? null;
        const decideLe = ligne?.depot?.decide_le ? jourDe(ligne.depot.decide_le, FUSEAU_ECOLE) : null;
        return {
            id_affectation: s.id_affectation,
            date,
            heure_debut: String(s.creneau?.heure_debut ?? "").slice(0, 5),
            heure_fin: String(s.creneau?.heure_fin ?? "").slice(0, 5),
            cours: s.cours?.nom_cours ?? "Séance",
            type_seance: typeSeanceDe(s),
            ...etatAbsence({ date, ligne, decideLe }, jour),
            id_justificatif: ligne?.id_justificatif ?? null,
            // Le motif ne se lit que sur une absence refusée, et seulement par l'étudiant (cette liste est la sienne)
            motif_refus: ligne?.accepte === false ? ligne.depot?.motif_refus ?? null : null,
        };
    });
};

/**
 * Absences justifiées parmi ces séances, pour les lecteurs (bilan, export, feuille d'appel) : l'ensemble
 * des clés « séance:étudiant ». Une seule lecture, quel que soit le nombre de séances.
 */
export const justifieesParmi = async (idsAffectation, { idUser } = {}) => {
    if (!idsAffectation.length) return new Set();
    const lignes = await JustificatifSeance.findAll({
        where: { id_affectation: idsAffectation, accepte: true, ...(idUser ? { id_user: idUser } : {}) },
        attributes: ["id_affectation", "id_user"],
        raw: true,
    });
    return new Set(lignes.map((l) => `${l.id_affectation}:${l.id_user}`));
};
