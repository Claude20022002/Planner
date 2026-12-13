// Droits de lecture et d'écriture des fichiers, évalués dans l'école de la demande.
import { Op } from "sequelize";
import { Appartenir, EnseignementEnseignant, EnseignementGroupe, Filiere, Groupe } from "../../models/index.js";
import { groupesDeLaCible, groupesParentsInclus, racinesDeLaCible } from "../annonces/cibles.js";
import { aDroit, droitSansPortee } from "../habilitations/matrice.js";
import { couplesDuGroupe, objetDansPortee } from "../habilitations/portee.js";
import { aRole } from "../habilitations/roles.js";

const DROIT = "planning.ecrire";

const couplesDeLEvenement = async (evenement, transaction) => {
    const { portee, id_cible, niveau } = evenement;
    if (portee === "etablissement") return [];
    if (portee === "groupe") return couplesDuGroupe(id_cible, { transaction });
    if (portee === "campus") {
        const groupes = await racinesDeLaCible(evenement, transaction);
        const lignes = await Groupe.findAll({
            where: { id_groupe: groupes }, attributes: ["id_filiere", "niveau"], transaction,
            include: [{ model: Filiere, as: "filiere", attributes: ["cycle"] }],
        });
        return lignes.map((g) => ({ id_filiere: g.id_filiere, niveau: g.niveau, cycle: g.filiere?.cycle }));
    }
    const filiere = await Filiere.findByPk(id_cible, { attributes: ["cycle"], transaction });
    return filiere ? [{ id_filiere: id_cible, niveau, cycle: filiere.cycle }] : [];
};

export const peutGererFichiers = async (user, evenement, transaction) => {
    if (user?.role !== "admin" || !user.actif || !aDroit(user, DROIT)) return false;
    if (droitSansPortee(user, DROIT)) return true;
    return objetDansPortee(user, await couplesDeLEvenement(evenement, transaction), DROIT);
};

export const peutLireFichiers = async (user, evenement, transaction) => {
    if (evenement.portee === "etablissement") return true;
    if (await peutGererFichiers(user, evenement, transaction)) return true;
    const etudiant = aRole(user, "etudiant");
    if (!etudiant && !aRole(user, "enseignant")) return false;
    const groupes = await groupesDeLaCible(evenement, transaction);
    if (!groupes.length) return false;
    if (etudiant) {
        return Boolean(await Appartenir.count({ where: { id_user_etudiant: user.id_user, id_groupe: groupes }, transaction }));
    }
    const { groupes: lignee } = await groupesParentsInclus(groupes, transaction);
    const liens = await EnseignementGroupe.findAll({ where: { id_groupe: lignee }, attributes: ["id_enseignement"], transaction });
    return Boolean(await EnseignementEnseignant.count({
        where: { id_enseignement: liens.map((l) => l.id_enseignement), id_user: user.id_user, statut_service: { [Op.ne]: "refuse" } },
        transaction,
    }));
};
