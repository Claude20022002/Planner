// Autorisations des livrables et sélection des inscrits dans la filière et l'année du projet.
import { QueryTypes } from "sequelize";
import { requete } from "../../models/acces.js";
import { CibleProjetFiliere, Enseignant, Groupe, ResponsableFiliere, Users } from "../../models/index.js";
import { aRole, inclureHabilitations } from "../habilitations/roles.js";
import { descendants } from "../planning/groupes.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { filieresGerees, gereFiliere, projetsCibles } from "./droitsProjetsFiliere.js";
import { projetAbsent } from "./reglesProjetsFiliere.js";

export const conflitLivrable = (message) => new ErreurMetier(message, 409);
const interdit = () => new ErreurMetier("Cette action n’est pas permise pour votre rôle sur ce projet.", 403);
export const compteActif = (user) => Boolean(user?.actif && !user.anonymise_le);

export const encadreProjet = async (user, projet, transaction) => compteActif(user)
    && user.id_user === projet.id_encadrant_principal && aRole(user, "enseignant")
    && Boolean(await Enseignant.findByPk(user.id_user, { attributes: ["id_user"], transaction }));

export const encadrantGroupeActif = async (projet, transaction) => {
    if (!projet.id_encadrant_principal) return false;
    const encadrant = await Users.findByPk(projet.id_encadrant_principal, {
        attributes: ["id_user", "actif", "anonymise_le"], include: inclureHabilitations(), transaction,
    });
    return encadreProjet(encadrant, projet, transaction);
};

const responsableFiliere = async (user, projet, transaction) => aRole(user, "enseignant") && Boolean(
    await ResponsableFiliere.findOne({
        where: { id_user: user.id_user, id_filiere: projet.id_filiere }, attributes: ["id_user"], transaction,
    }),
);

export const groupesEligibles = async ({ id_projet, id_filiere, id_annee }, transaction) => {
    const [groupes, cibles] = await Promise.all([
        Groupe.findAll({ where: { id_filiere, id_annee }, attributes: ["id_groupe", "id_groupe_parent"], transaction }),
        CibleProjetFiliere.findAll({ where: { id_projet }, attributes: ["id_groupe"], transaction }),
    ]);
    const ids = new Set(cibles.map((c) => c.id_groupe));
    return [...new Set(groupes.filter((g) => ids.has(g.id_groupe))
        .flatMap((g) => [g, ...descendants(g, groupes)]).map((g) => g.id_groupe))];
};

// EXISTS évite de compter deux fois une personne inscrite dans plusieurs groupes.
export const lireEligibles = async (groupes, transaction, options = {}) => {
    const { ids, recherche, page = 1, limite = 20, idProjet, sansEquipe, idEquipe, sansRendu } = options;
    if (!groupes.length || ids?.length === 0) return { total: 0, etudiants: [] };
    const condition = `
        FROM Users u JOIN Etudiants e ON e.id_user = u.id_user
        WHERE u.actif = 1 AND u.anonymise_le IS NULL
        AND EXISTS (SELECT 1 FROM RolesComptes r WHERE r.id_user = u.id_user AND r.role = 'etudiant'
            AND (r.fin_le IS NULL OR r.fin_le > :instant))
        AND EXISTS (SELECT 1 FROM Appartenir a WHERE a.id_user_etudiant = u.id_user AND a.id_groupe IN (:groupes))
        ${ids ? "AND u.id_user IN (:ids)" : ""}
        ${recherche ? "AND (LOCATE(:recherche, CONCAT_WS(' ', u.nom, u.prenom)) > 0 OR LOCATE(:recherche, CONCAT_WS(' ', u.prenom, u.nom)) > 0)" : ""}
        ${sansEquipe ? `AND NOT EXISTS (SELECT 1 FROM MembresEquipeProjetFiliere m
            WHERE m.id_projet = :idProjet AND m.id_etudiant = u.id_user ${idEquipe ? "AND m.id_equipe <> :idEquipe" : ""})` : ""}
        ${sansRendu ? `AND NOT EXISTS (SELECT 1 FROM RendusProjetFiliere r
            WHERE r.id_jalon = :sansRendu AND r.id_etudiant = u.id_user)` : ""}`;
    const lecture = { replacements: { groupes, ids, recherche, idProjet, idEquipe, sansRendu, instant: new Date() }, type: QueryTypes.SELECT, transaction };
    const etudiants = await requete(`SELECT u.id_user AS id_etudiant, u.nom, u.prenom ${condition}
        ORDER BY u.nom, u.prenom, u.id_user ${ids ? "" : "LIMIT :limite OFFSET :offset"}`,
    { ...lecture, replacements: { ...lecture.replacements, limite, offset: (page - 1) * limite } });
    if (ids) return { total: etudiants.length, etudiants };
    const [{ total }] = await requete(`SELECT COUNT(*) AS total ${condition}`, lecture);
    return { total: Number(total), etudiants };
};

export const droitsLivrables = async (user, projet, transaction, gerable) => {
    if (!compteActif(user)) throw projetAbsent();
    const encadrant = await encadreProjet(user, projet, transaction);
    const gere = gerable ?? gereFiliere(await filieresGerees(user, transaction), projet.id_filiere);
    const suiviPrive = encadrant || await responsableFiliere(user, projet, transaction);
    const publie = projet.etat === "publie";
    const groupes = await groupesEligibles(projet, transaction);
    const etudiant = publie && aRole(user, "etudiant")
        && (await lireEligibles(groupes, transaction, { ids: [user.id_user] })).total === 1;
    return { encadrant, gere, suiviPrive, etudiant, groupes, publie, idActeur: user.id_user };
};

export const exigerLivrable = async (accord, droits, user, projet, transaction) => {
    if (accord) return;
    if (droits.gere || droits.suiviPrive || droits.etudiant || (droits.publie && (await projetsCibles(user, transaction, projet.id_projet)).length)) {
        throw interdit();
    }
    throw projetAbsent();
};
