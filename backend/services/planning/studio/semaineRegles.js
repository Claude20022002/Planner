/**
 * Lectures du référentiel pour le jeu complet de la semaine (EDT-09 E2, avenant du 23 déc.) :
 * salles, trajets entre campus, paramètres d'heures par jour, événements bloquants, plages
 * déclarées en vigueur et marge de capacité de chaque date, date du jour à l'école. Identifiants,
 * heures et nombres seulement : ni titre d'événement, ni phrase de plage, ni nom de salle.
 */
import { Op } from "sequelize";
import { Evenement, Salle, TrajetCampus } from "../../../models/index.js";
import { contraintesEnVigueur, lireLignesDeContraintes } from "../../moteur/contraintes/enVigueur.js";
import { aujourdhui } from "../affectationRules.js";
import { lireMargeSalle } from "../capaciteSalle.js";
import { lireParametre } from "../referentiel.js";

const PLAGES = ["plage_interdite", "plage_a_eviter"];
const hhmm = (heure) => (heure == null ? null : String(heure).slice(0, 5));

/** Une plage déclarée, réduite à ce que lit le verdict (`plages.js`). */
const plageDuJeu = (k) => ({
    id_contrainte: k.id_contrainte,
    gabarit: k.gabarit,
    cibles: (k.cibles ?? []).map(({ type, id }) => (id === undefined ? { type } : { type, id })),
    parametres: { jours: k.parametres.jours, debut: k.parametres.debut, fin: k.parametres.fin },
});

/**
 * @param {string[]} dates les sept dates de la semaine, du lundi au dimanche
 * @returns {Promise<object>} aujourdhui, salles, trajets, maxHeures, evenements, plages, marges
 */
export const lireReglesDeLaSemaine = async (dates, { transaction } = {}) => {
    const [salles, paires, defaut, maxGroupe, maxEnseignant, evenements, lignesContraintes, marges] = await Promise.all([
        Salle.findAll({
            attributes: ["id_salle", "id_campus", "disponible", "capacite", "capacite_max", "marge_places", "type_salle", "equipements"],
            order: [["id_salle", "ASC"]],
            transaction,
        }),
        TrajetCampus.findAll({ attributes: ["id_campus_a", "id_campus_b", "minutes"], transaction }),
        lireParametre("trajet_inter_campus_defaut_minutes"),
        lireParametre("max_heures_jour_groupe"),
        lireParametre("max_heures_jour_enseignant"),
        Evenement.findAll({
            where: { bloque_affectations: true, date_debut: { [Op.lte]: dates[6] }, date_fin: { [Op.gte]: dates[0] } },
            attributes: ["id_evenement", "date_debut", "date_fin", "heure_debut", "heure_fin", "portee", "id_cible", "niveau"],
            order: [["id_evenement", "ASC"]],
            transaction,
        }),
        lireLignesDeContraintes({ transaction }),
        Promise.all(dates.map((date) => lireMargeSalle({ date, transaction }))),
    ]);
    return {
        aujourdhui: aujourdhui(),
        salles: salles.map((s) => ({
            id_salle: s.id_salle,
            id_campus: s.id_campus,
            disponible: s.disponible,
            capacite: s.capacite,
            capacite_max: s.capacite_max ?? null,
            marge_places: s.marge_places ?? null,
            type_salle: s.type_salle,
            equipements: s.equipements ?? [],
        })),
        trajets: {
            paires: Object.fromEntries(paires.map((t) => [[t.id_campus_a, t.id_campus_b].sort((a, b) => a - b).join("|"), t.minutes])),
            defaut,
        },
        maxHeures: { groupe: maxGroupe, enseignant: maxEnseignant },
        evenements: evenements.map((e) => ({
            id_evenement: e.id_evenement,
            date_debut: e.date_debut,
            date_fin: e.date_fin,
            heure_debut: hhmm(e.heure_debut),
            heure_fin: hhmm(e.heure_fin),
            portee: e.portee,
            id_cible: e.id_cible ?? null,
            niveau: e.niveau ?? null,
        })),
        plages: Object.fromEntries(
            dates.map((date) => [date, contraintesEnVigueur(lignesContraintes, date).filter((k) => PLAGES.includes(k.gabarit)).map(plageDuJeu)]),
        ),
        marges: Object.fromEntries(dates.map((date, i) => [date, marges[i]])),
    };
};
