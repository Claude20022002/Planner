/** Vues ordinaires et reçus : l'étudiant reste pseudonyme, la réponse masquée reste absente. */
import { Op } from "sequelize";
import { QuestionClasse, ReponseQuestionClasse, Users } from "../../../models/index.js";
import { COMPTE_AVEC_TITRE, titreDe } from "../../enseignants/titres.js";
import { classeQuestions } from "./droits.js";
import { chargerFil, chargerReponse, filsDuCouple } from "./fils.js";
import { identifiant, introuvable, invalide, referenceDemande } from "./regles.js";

export const TAILLE_PAGE = 20;
export const encoderCurseur = (date, id) => Buffer.from(JSON.stringify([new Date(date).toISOString(), id])).toString("base64url");
export const lireCurseur = (curseur) => {
    if (curseur === undefined) return null;
    try {
        if (typeof curseur !== "string" || !/^[\w-]{1,100}$/.test(curseur)) throw invalide("curseur");
        const valeurs = JSON.parse(Buffer.from(curseur, "base64url"));
        if (!Array.isArray(valeurs) || valeurs.length !== 2) throw invalide("curseur");
        const date = new Date(valeurs[0]);
        if (date.toISOString() !== valeurs[0]) throw invalide("curseur");
        return { date, id: identifiant(valeurs[1]) };
    } catch {
        throw invalide("curseur");
    }
};

export const avantCurseur = (curseur, date, id) => curseur ? {
    [Op.or]: [{ [date]: { [Op.lt]: curseur.date } }, { [date]: curseur.date, [id]: { [Op.lt]: curseur.id } }],
} : {};

const nomPublic = (auteur) => auteur ? [titreDe(auteur), auteur.prenom, auteur.nom].filter(Boolean).join(" ") : null;

const assemblerFil = (fil, reponse, user, auteurs) => {
    const estAuteur = fil.id_user_auteur === user.id_user;
    const aReponse = reponse?.visible === true;
    return {
        id_question: fil.id_question, titre: fil.titre, texte: fil.texte, cree_le: fil.cree_le,
        auteur: {
            role: fil.role_auteur, est_moi: estAuteur,
            nom: fil.role_auteur === "enseignant" ? nomPublic(auteurs.get(fil.id_user_auteur)) : null,
        },
        etat: aReponse ? (estAuteur ? "votre_question_a_recu_une_reponse" : "avec_reponse") :
            (user.role === "enseignant" ? "a_repondre" : "sans_reponse"),
        reponse: aReponse ? {
            id_reponse: reponse.id_reponse, texte: reponse.texte, cree_le: reponse.cree_le,
            auteur: { role: "enseignant", est_moi: reponse.id_user_auteur === user.id_user, nom: nomPublic(auteurs.get(reponse.id_user_auteur)) },
        } : null,
    };
};

const auteursDesFils = async (fils) => {
    const ids = new Set();
    for (const fil of fils) {
        if (fil.role_auteur === "enseignant") ids.add(fil.id_user_auteur);
        if (fil.reponse?.visible) ids.add(fil.reponse.id_user_auteur);
    }
    if (!ids.size) return new Map();
    const comptes = await Users.findAll({ where: { id_user: [...ids] }, ...COMPTE_AVEC_TITRE });
    return new Map(comptes.map((a) => [a.id_user, a]));
};

export const listerFils = async (user, cible, { filtre, curseur } = {}) => {
    const classe = await classeQuestions(user, cible);
    if (filtre !== undefined && !["sans_reponse", "avec_reponse"].includes(filtre)) throw invalide("filtre");
    const where = { ...filsDuCouple(classe), ...avantCurseur(lireCurseur(curseur), "cree_le", "id_question") };
    if (filtre === "sans_reponse") where["$reponse.id_reponse$"] = null;
    const lignes = await QuestionClasse.findAll({
        where,
        include: [{ model: ReponseQuestionClasse, as: "reponse", where: { visible: true }, required: filtre === "avec_reponse" }],
        order: [["cree_le", "DESC"], ["id_question", "DESC"]],
        limit: TAILLE_PAGE + 1, subQuery: false,
    });
    const page = lignes.slice(0, TAILLE_PAGE);
    const auteurs = await auteursDesFils(page);
    const dernier = page.at(-1);
    return {
        fils: page.map((fil) => assemblerFil(fil, fil.reponse, classe.compte, auteurs)),
        curseur: lignes.length > TAILLE_PAGE ? encoderCurseur(dernier.cree_le, dernier.id_question) : null,
    };
};

export const lireFil = async (user, cible) => {
    const classe = await classeQuestions(user, cible);
    const fil = await chargerFil(classe, cible.idQuestion);
    const reponse = await chargerReponse(fil);
    const auteurs = await auteursDesFils([{ role_auteur: fil.role_auteur, id_user_auteur: fil.id_user_auteur, reponse }]);
    return assemblerFil(fil, reponse, classe.compte, auteurs);
};

export const recuQuestion = (fil) => ({ id_question: fil.id_question });
export const recuReponse = (reponse) => ({ id_question: reponse.id_question, id_reponse: reponse.id_reponse });

export const retrouverDemande = async (user, cible, reference) => {
    const classe = await classeQuestions(user, cible);
    const reference_demande = referenceDemande(reference);
    const auteur = { id_user_auteur: classe.compte.id_user, reference_demande, visible: true };
    if (cible.idQuestion !== undefined) {
        const fil = await chargerFil(classe, cible.idQuestion);
        const reponse = await ReponseQuestionClasse.findOne({ where: { ...auteur, id_question: fil.id_question } });
        if (!reponse) throw introuvable();
        return recuReponse(reponse);
    }
    const fil = await QuestionClasse.findOne({ where: { ...filsDuCouple(classe), ...auteur } });
    if (!fil) throw introuvable();
    return recuQuestion(fil);
};
