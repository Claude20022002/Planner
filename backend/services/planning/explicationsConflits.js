// Rôle : expliquer un conflit enregistré avec les faits attestés par ses liens.
import { col, fn } from "sequelize";
import { Conflit, Groupe, Salle, Users } from "../../models/index.js";
import { ligneExplication } from "../generation/timefold/preuvesGeneration.js";
import { chargerPourConflit, ciblesDuConflit } from "./seances.js";
import { appliquerRamadan } from "./ramadan.js";

const CODES = { salle: "conflit_salle", groupe: "conflit_groupe", enseignant: "conflit_enseignant" };

/** Compte les conflits visibles par type, sur le même filtre que la page. */
export const compterConflits = async (where) => {
    const lignes = await Conflit.findAll({
        where, attributes: ["type_conflit", [fn("COUNT", col("id_conflit")), "total"]],
        group: ["type_conflit"], raw: true,
    });
    return { salle: 0, groupe: 0, enseignant: 0, ...Object.fromEntries(lignes.map((l) => [l.type_conflit, Number(l.total)])) };
};

const etiquettes = async (type, ids) => {
    if (!ids.length) return [];
    if (type === "salle") {
        const salles = await Salle.findAll({ where: { id_salle: ids }, attributes: ["id_salle", "nom_salle"] });
        return salles.map((s) => ({ type, id: s.id_salle, libelle: s.nom_salle }));
    }
    if (type === "groupe") {
        const groupes = await Groupe.findAll({ where: { id_groupe: ids }, attributes: ["id_groupe", "nom_groupe"] });
        return groupes.map((g) => ({ type, id: g.id_groupe, libelle: g.nom_groupe }));
    }
    const enseignants = await Users.findAll({ where: { id_user: ids }, attributes: ["id_user", "prenom", "nom"] });
    return enseignants.map((u) => ({ type, id: u.id_user, libelle: [u.prenom, u.nom].filter(Boolean).join(" ") }));
};

/** Un conflit résolu conserve sa règle et les séances encore liées. */
export const expliquerConflit = async ({ type_conflit: type, resolu, affectations = [] }) => {
    const liens = affectations.slice().sort((a, b) => a.id_affectation - b.id_affectation);
    let cibles = [];
    if (!resolu && liens.length === 2 && Object.hasOwn(CODES, type)) {
        const paire = await Promise.all(liens.map((a) => chargerPourConflit(a.id_affectation)));
        await appliquerRamadan(paire.filter((a) => a?.creneau));
        cibles = await etiquettes(type, await ciblesDuConflit(type, ...paire));
    }
    return ligneExplication(CODES[type] ?? "motif_non_etabli", {
        source: "conflit",
        seances: liens.map((a) => ({ id: a.id_affectation, date: a.date_seance, creneauId: a.id_creneau })),
        cibles,
        faits: { type, resolu },
        partielle: cibles.length === 0,
    });
};
