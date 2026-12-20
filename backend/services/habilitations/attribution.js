import { Op } from "sequelize";
import { Filiere, PorteeRole, ResponsableFiliere, RoleCompte, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { journaliser } from "../journalSecurite.js";
import { avecRoles, codesRoles, valeurCompatibilite, verifierRoles } from "./roles.js";
import { ROLE_A_DATE_FIN } from "./codes.js";
import { normaliserPortee } from "./portee.js";

/**
 * Donner et retirer des rôles (ADM-01, § 4.1 et § 4.6 du plan). Seul un administrateur système
 * attribue, jamais sur son propre compte ; l'école garde au moins un administrateur système actif.
 * La liste complète des rôles et des portées d'un compte est remplacée d'un bloc, en transaction :
 * chaque ligne écrite porte attribue_par (la descente de la migration 0108 le lit), la valeur de
 * compatibilité Users.role et ResponsablesFilieres sont tenues à jour (lot f : retirées).
 * L'API et l'écran viennent avec le lot b ; ce service est leur seul chemin d'écriture.
 */

/** Refuse de laisser l'école sans administrateur système actif (409 dernier_admin_systeme). */
export const verifierDernierAdminSysteme = async (idUser, { transaction } = {}) => {
    const autres = await RoleCompte.findAll({
        where: { role: "admin_systeme", id_user: { [Op.ne]: idUser } },
        include: [{ model: Users, as: "user", where: { actif: true }, attributes: [] }],
        attributes: ["id_user"],
        // Verrou de lecture : deux retraits simultanés ne peuvent pas se croire chacun « pas le dernier »
        ...(transaction ? { lock: transaction.LOCK.UPDATE } : {}),
        transaction,
    });
    if (autres.length === 0) throw new ErreurMetier("L'école doit garder au moins un administrateur système actif", 409, "dernier_admin_systeme");
};

const cle = (p) => [p.role, p.type, p.id_filiere ?? "", p.niveau ?? "", p.cycle ?? ""].join("|");

/** Une liste saisie est un tableau ; sinon 400, jamais un TypeError pris pour une panne (500). */
const exigerTableau = (valeur, champ, code) => {
    if (!Array.isArray(valeur)) throw new ErreurMetier(`Le champ « ${champ} » doit être une liste`, 400, code);
};

/** Une portée est un objet : un élément nul ou scalaire est refusé en 400, jamais déstructuré à vide. */
const porteeSaisie = (portee) => {
    if (!portee || typeof portee !== "object" || Array.isArray(portee)) throw new ErreurMetier("Une portée doit être un objet", 400, "portee_invalide");
    return normaliserPortee(portee);
};

/** Date de fin de l'observateur, dans les bornes d'une colonne DATE (MySQL : 1000 à 9999). */
const lireDateFin = (valeur) => {
    const fin = new Date(valeur);
    const annee = fin.getUTCFullYear();
    if (Number.isNaN(fin.getTime()) || annee < 2000 || annee > 9999) throw new ErreurMetier("Date de fin invalide", 400, "date_fin_invalide");
    return fin;
};

/** Remplace d'un bloc les rôles et les portées d'un compte ; renvoie ses nouveaux rôles. */
export const remplacerRoles = async (acteur, idCible, { roles = [], portees = [], fin_le = null } = {}, { contexte = null } = {}) => {
    await avecRoles(acteur);
    if (!codesRoles(acteur).includes("admin_systeme")) throw new ErreurMetier("Réservé à l'administrateur système", 403, "droit_requis");
    if (Number(idCible) === acteur.id_user) throw new ErreurMetier("Vous ne pouvez pas changer vos propres rôles", 403, "soi_meme");
    exigerTableau(roles, "roles", "roles_invalides");
    exigerTableau(portees, "portees", "portees_invalides");
    const nouvellesPortees = [...new Map(portees.map(porteeSaisie).map((p) => [cle(p), p])).values()];
    // La date de fin se lit avant les règles : une date illisible ou hors bornes est 400 date_fin_invalide
    const fin = roles.includes(ROLE_A_DATE_FIN) && fin_le ? lireDateFin(fin_le) : null;
    const nouveauxRoles = verifierRoles(roles, nouvellesPortees, { finLe: fin });

    return enTransaction(async (transaction) => {
        const cible = await Users.findByPk(Number(idCible) || 0, { transaction, lock: transaction.LOCK.UPDATE });
        if (!cible) throw new ErreurMetier("Utilisateur non trouvé", 404);
        const idsFilieres = [...new Set(nouvellesPortees.map((p) => p.id_filiere).filter(Boolean))];
        if (idsFilieres.length && (await Filiere.count({ where: { id_filiere: idsFilieres }, transaction })) !== idsFilieres.length) {
            throw new ErreurMetier("Portée : filière introuvable", 400, "portee_invalide");
        }
        await avecRoles(cible, { transaction });
        const anciensRoles = codesRoles(cible);
        const anciennesPortees = cible.porteesRoles.map((p) => cle(p));
        if (anciensRoles.includes("admin_systeme") && !nouveauxRoles.includes("admin_systeme") && cible.actif) {
            await verifierDernierAdminSysteme(cible.id_user, { transaction });
        }

        const geree = { transaction, habilitationsGerees: true };
        await PorteeRole.destroy({ where: { id_user: cible.id_user }, ...geree });
        await RoleCompte.destroy({ where: { id_user: cible.id_user }, ...geree });
        const maintenant = new Date();
        // A11 : la date de fin ne se pose que sur l'observateur ; les autres rôles n'en portent pas
        await RoleCompte.bulkCreate(
            nouveauxRoles.map((role) => ({ id_user: cible.id_user, role, attribue_par: acteur.id_user, attribue_le: maintenant, fin_le: role === ROLE_A_DATE_FIN ? fin : null })),
            geree
        );
        if (nouvellesPortees.length) await PorteeRole.bulkCreate(nouvellesPortees.map((p) => ({ id_user: cible.id_user, ...p })), geree);

        // Compatibilité : Users.role, et les responsables de filière pour la seule portée « filière »
        // du rôle 4 (le rôle 9 ne se nomme pas responsable ; ses portées vivent dans PorteeRole)
        await cible.update({ role: valeurCompatibilite(nouveauxRoles) }, geree);
        const filieres = nouvellesPortees.filter((p) => p.role === "resp_pedagogique" && p.type === "filiere").map((p) => p.id_filiere);
        await ResponsableFiliere.destroy({ where: { id_user: cible.id_user, ...(filieres.length ? { id_filiere: { [Op.notIn]: filieres } } : {}) }, ...geree });
        for (const id_filiere of filieres) await ResponsableFiliere.findOrCreate({ where: { id_user: cible.id_user, id_filiere }, ...geree });

        // Journal : un événement par rôle donné ou retiré, un pour un changement de portée
        for (const role of nouveauxRoles.filter((r) => !anciensRoles.includes(r))) {
            const details = role === ROLE_A_DATE_FIN ? { role, fin_le: fin } : { role };
            await journaliser(contexte, { evenement: "role_attribue", user: cible, acteur, details }, { transaction });
        }
        for (const role of anciensRoles.filter((r) => !nouveauxRoles.includes(r))) {
            await journaliser(contexte, { evenement: "role_retire", user: cible, acteur, details: { role } }, { transaction });
        }
        const nouvellesCles = nouvellesPortees.map(cle);
        if (nouvellesCles.length !== anciennesPortees.length || nouvellesCles.some((c) => !anciennesPortees.includes(c))) {
            await journaliser(contexte, { evenement: "portee_modifiee", user: cible, acteur, details: { portees: nouvellesPortees } }, { transaction });
        }
        return { roles: nouveauxRoles, portees: nouvellesPortees, role: valeurCompatibilite(nouveauxRoles) };
    });
};
