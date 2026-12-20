// Droits de lecture et d'écriture des fichiers, évalués dans l'école de la demande.
import { Op } from "sequelize";
import { Appartenir, EnseignementEnseignant, EnseignementGroupe, EvenementFichier, Filiere, Groupe, Users } from "../../models/index.js";
import { groupesDeLaCible, groupesParentsInclus, racinesDeLaCible } from "../annonces/cibles.js";
import { aDroit, droitSansPortee } from "../habilitations/matrice.js";
import { couplesDuGroupe, objetDansPortee } from "../habilitations/portee.js";
import { aRole, inclureHabilitations } from "../habilitations/roles.js";
import { ErreurMetier } from "../planning/enseignements.js";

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

// L'événement est verrouillé par l'appelant, comme lors d'un dépôt ou d'un retrait.
export const verifierChangementCible = async (user, evenement, cible, transaction) => {
    if (evenement.portee === cible.portee && Number(evenement.id_cible) === Number(cible.id_cible) &&
        evenement.niveau === cible.niveau) return;
    const fichier = await EvenementFichier.findOne({
        where: { id_evenement: evenement.id_evenement }, attributes: ["rang"], transaction,
    });
    if (!fichier) return;
    const actuel = await Users.findByPk(user.id_user, { include: inclureHabilitations(), transaction });
    if (!(await peutGererFichiers(actuel, evenement, transaction)) || !(await peutGererFichiers(actuel, cible, transaction))) {
        throw new ErreurMetier("Le droit de modifier la planification est requis sur l’ancienne et la nouvelle cible de cet événement.", 403);
    }
};

export const peutLireFichiers = async (user, evenement, transaction) => {
    if (evenement.portee === "etablissement") return true;
    if (await peutGererFichiers(user, evenement, transaction)) return true;
    const etudiant = aRole(user, "etudiant");
    const enseignant = aRole(user, "enseignant");
    if (!etudiant && !enseignant) return false;
    const groupes = await groupesDeLaCible(evenement, transaction);
    if (!groupes.length) return false;
    if (etudiant && await Appartenir.count({ where: { id_user_etudiant: user.id_user, id_groupe: groupes }, transaction })) return true;
    if (!enseignant) return false;
    const { groupes: lignee } = await groupesParentsInclus(groupes, transaction);
    const liens = await EnseignementGroupe.findAll({ where: { id_groupe: lignee }, attributes: ["id_enseignement"], transaction });
    return Boolean(await EnseignementEnseignant.count({
        where: { id_enseignement: liens.map((l) => l.id_enseignement), id_user: user.id_user, statut_service: { [Op.ne]: "refuse" } },
        transaction,
    }));
};
