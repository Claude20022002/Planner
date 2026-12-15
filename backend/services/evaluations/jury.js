// Désigne le jury du semestre et contrôle la capacité donnée pour chaque acte.
import { Op, UniqueConstraintError } from "sequelize";
import { Filiere, MembreJuryEvaluation, Users } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { inclureHabilitations } from "../habilitations/roles.js";
import { couvreContexte, lireContexte, modifierContexte, tracer, verifierRevision } from "./contextes.js";
import { booleen, conflit, identifiant, introuvable, invalide, objet, pagination, refuse } from "./validation.js";
import { identitesComptes } from "./identites.js";

export async function exigerMembre(contexte, user, capacite, transaction) {
    const maintenant = new Date();
    const membre = await MembreJuryEvaluation.findOne({
        where: {
            id_contexte: contexte.id_contexte, id_user: user.id_user, [capacite]: true,
            commence_le: { [Op.lte]: maintenant },
            [Op.or]: [{ termine_le: null }, { termine_le: { [Op.gt]: maintenant } }],
        },
        transaction,
    });
    if (!membre) throw refuse();
    return membre;
}

export function designerMembre(user, id, corps) {
    const donnees = objet(corps);
    const id_user = identifiant(donnees.id_user);
    const peut_deliberer = booleen(donnees.peut_deliberer);
    const peut_publier = booleen(donnees.peut_publier);
    if (!peut_deliberer && !peut_publier) throw invalide("Choisissez au moins une capacité du jury.");
    return modifierContexte(user, "notes.jury.designer", id, async (contexte, transaction) => {
        verifierRevision(contexte, donnees.revision);
        const compte = await Users.findByPk(id_user, { include: inclureHabilitations(), transaction });
        const filiere = await Filiere.findByPk(contexte.id_filiere, { attributes: ["cycle"], transaction });
        const cible = { ...contexte.get(), cycle: filiere?.cycle };
        const droit = peut_deliberer ? "notes.jury.deliberer" : "notes.jury.publier";
        if (!compte?.actif || !aDroit(compte, droit) || !couvreContexte(compte, droit, cible)) {
            throw invalide("Ce compte ne peut pas siéger pour ce semestre.");
        }
        const dejaDesigne = await MembreJuryEvaluation.findOne({
            where: { id_contexte: id, id_user, termine_le: null }, transaction,
        });
        if (dejaDesigne) throw conflit("Ce compte siège déjà pour ce semestre.");
        let membre;
        try {
            membre = await MembreJuryEvaluation.create({
                id_contexte: id, id_user, peut_deliberer, peut_publier, designe_par: user.id_user, commence_le: new Date(),
            }, { transaction });
        } catch (erreur) {
            if (erreur instanceof UniqueConstraintError) throw conflit("Ce membre vient d'être modifié. Réessayez.");
            throw erreur;
        }
        await tracer(contexte, user, "jury_membre_designe", transaction, {
            apres: { id_membre: membre.id_membre, id_user, peut_deliberer, peut_publier },
        });
        return { ...membre.get({ plain: true }), prenom: compte.prenom, nom: compte.nom };
    });
}

export function retirerMembre(user, id, idMembre, corps) {
    return modifierContexte(user, "notes.jury.designer", id, async (contexte, transaction) => {
        verifierRevision(contexte, objet(corps).revision);
        const membre = await MembreJuryEvaluation.findOne({ where: { id_contexte: id, id_membre: idMembre }, transaction });
        if (!membre) throw introuvable();
        if (!membre.termine_le) {
            await membre.update({ termine_le: new Date(), termine_par: user.id_user }, { transaction });
            await tracer(contexte, user, "jury_membre_retire", transaction, { apres: { id_membre: idMembre } });
        }
        const comptes = await identitesComptes([membre.id_user], transaction);
        return { ...membre.get({ plain: true }), ...comptes.get(membre.id_user) };
    });
}

export async function listerJury(user, id, query) {
    await lireContexte(user, "notes.lire.gestion", id);
    const { page, limite, offset } = pagination(query);
    const { rows, count } = await MembreJuryEvaluation.findAndCountAll({
        where: { id_contexte: id }, order: [["id_membre", "ASC"]], limit: limite, offset,
    });
    const comptes = await identitesComptes(rows.map(({ id_user }) => id_user));
    const membres = rows.map((membre) => ({ ...membre.get({ plain: true }), ...comptes.get(membre.id_user) }));
    return { membres, total: count, page, limite };
}
