// Détermine la filière affichée dans le profil de l'étudiant connecté.
import { Appartenir, Filiere, Groupe } from "../../models/index.js";
import { anneeCourante, filtrerParAnnee } from "./annees.js";

/** Renvoie le code et le nom de la filière unique parmi les groupes admissibles. */
export const filiereDuProfil = async (idEtudiant) => {
    const appartenances = await Appartenir.findAll({
        where: { id_user_etudiant: idEtudiant },
        include: [{
            model: Groupe,
            as: "groupe",
            attributes: ["id_annee"],
            include: [{ model: Filiere, as: "filiere", attributes: ["id_filiere", "code_filiere", "nom_filiere"] }],
        }],
    });
    const groupes = appartenances.map(({ groupe }) => groupe).filter(Boolean);
    if (!groupes.length) return null;

    const courante = await anneeCourante();
    let candidats = groupes;
    if (courante) {
        candidats = await filtrerParAnnee(groupes, { annee: courante.id_annee });
        const groupesCourants = candidats.filter(({ id_annee }) => id_annee === courante.id_annee);
        if (groupesCourants.length) candidats = groupesCourants;
    }

    const filieres = new Map();
    for (const { filiere } of candidats) {
        if (filiere) filieres.set(filiere.id_filiere, filiere);
    }
    if (filieres.size !== 1) return null;

    const [filiere] = filieres.values();
    return { code: filiere.code_filiere, nom: filiere.nom_filiere };
};
