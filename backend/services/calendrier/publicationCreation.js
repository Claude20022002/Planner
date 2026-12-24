// Rôle : publier la séance créée sur un mois déjà publié et rendre l'issue au contrôleur.
import { EnvoiEdt } from "../../models/index.js";
import { classesDeLaSeance } from "../planning/seancesDeLEnseignant.js";
import { prevenirCreation } from "./envoiEdt.js";
import { publierSeance } from "./versionPubliee.js";

const classesPublieesPourLaCreation = async (seance) => {
    const groupes = await classesDeLaSeance(seance);
    const mois = String(seance.date_seance).slice(0, 7);
    const where = { id_groupe: groupes, mois };
    const envois = groupes.length ? await EnvoiEdt.findAll({ where, attributes: ["id_groupe"] }) : [];
    if (!envois.length) return [];
    const classes = await publierSeance(seance.id_affectation);
    if (!classes.length) throw new Error("La séance ne figure dans aucune des versions publiées du mois.");
    return classes;
};

/** Indique l'issue de la publication ponctuelle après l'enregistrement de la séance. */
export const publierNouvelleSeance = async (seance, idAffectation) => {
    let classes;
    try {
        classes = await classesPublieesPourLaCreation(seance);
    } catch {
        console.error("Publication de la nouvelle séance impossible", { id_affectation: idAffectation });
        return "echec";
    }
    try {
        await prevenirCreation(seance, classes);
    } catch {
        console.error("Notification de la nouvelle séance impossible", { id_affectation: idAffectation });
    }
    return classes.length ? "faite" : "sans_objet";
};
