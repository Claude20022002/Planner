// Rôle : sélectionner les annonces reçues des enseignants du cours pour les groupes de l'étudiant.
import { Op } from "sequelize";
import { identifiantCours } from "../enseignants/fiche.js";
import { servicesDesCours } from "../enseignants/servicesDuCours.js";
import { donneesCoursEtudiant, nomsEnseignants } from "../cours/supports.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { annoncesRecues } from "./lecture.js";

export const annoncesDuCours = async (user, valeur, { groupe, limite } = {}) => {
    const idCours = identifiantCours(valeur);
    const idGroupe = groupe === undefined ? null : identifiantCours(groupe);
    const { groupes, annee, seances } = await donneesCoursEtudiant(user, { idCours, espaces: false });
    if (idGroupe && !groupes.includes(idGroupe)) throw new ErreurMetier("Ce cours n'est pas accessible.", 403, "COURS_INTERDIT");
    const cibles = idGroupe ? [idGroupe] : groupes;
    const services = await servicesDesCours([idCours], cibles, annee);
    const couples = [
        ...services,
        ...seances.map((s) => ({ id_groupe: s.id_groupe, id_user: s.ligne.id_user_enseignant })),
    ].filter((c) => cibles.includes(c.id_groupe));
    if (!couples.length) return { non_lues: 0, annonces: [] };
    const actifs = new Set((await nomsEnseignants(couples.map((c) => c.id_user))).map((enseignant) => enseignant.id_user));
    const parGroupe = new Map();
    for (const { id_groupe, id_user } of couples) {
        if (!actifs.has(id_user)) continue;
        if (!parGroupe.has(id_groupe)) parGroupe.set(id_groupe, new Set());
        parGroupe.get(id_groupe).add(id_user);
    }
    if (!parGroupe.size) return { non_lues: 0, annonces: [] };
    return annoncesRecues(user, { limite, filtreAnnonce: {
        portee: "groupe",
        public: ["etudiants", "tous"],
        [Op.or]: [...parGroupe].map(([idGroupeCible, ids]) => ({ id_cible: idGroupeCible, id_user_auteur: [...ids] })),
    } });
};
