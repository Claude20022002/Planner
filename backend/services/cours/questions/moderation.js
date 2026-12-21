/** File privée des responsables de filière, décisions et annulations concurrentes. */
import { randomUUID } from "node:crypto";
import { Op } from "sequelize";
import { QuestionClasse, SignalementQuestionClasse, Users } from "../../../models/index.js";
import { classeQuestions, groupesAModerer } from "./droits.js";
import { chargerFil, chargerReponse, modifierFil } from "./fils.js";
import { avantCurseur, encoderCurseur, lireCurseur, TAILLE_PAGE } from "./lecture.js";
import { conflit, delaiSignalements, identifiant, introuvable, invalide, jourEcole } from "./regles.js";

const encoreConserve = (maintenant) => ({
    [Op.or]: [{ resolu_le: null }, { resolu_le: { [Op.gt]: new Date(maintenant.getTime() - delaiSignalements) } }],
});

const apercu = (signalement) => ({
    id_signalement: signalement.id_signalement,
    id_question: signalement.id_question,
    id_cours: signalement.fil.id_cours,
    id_groupe: signalement.fil.id_groupe,
    cible: signalement.cible,
    motif: signalement.motif,
    cree_le: signalement.cree_le,
    resolu_le: signalement.resolu_le,
    decision: signalement.decision,
});

export const listerSignalements = async (user, { etat = "ouverts", curseur } = {}, maintenant = new Date()) => {
    const groupes = await groupesAModerer(user);
    if (!["ouverts", "traites"].includes(etat)) throw invalide("état");
    const pagination = avantCurseur(lireCurseur(curseur), "cree_le", "id_signalement");
    const classe = { model: QuestionClasse, as: "fil", where: { [Op.or]: groupes, expire_le: { [Op.gt]: jourEcole(maintenant) } },
        attributes: ["id_question", "id_cours", "id_groupe"] };
    const aTraiter = { resolu_le: null };
    const where = etat === "ouverts" ? aTraiter : { resolu_le: { [Op.gt]: new Date(maintenant.getTime() - delaiSignalements) } };
    const [lignes, ouverts] = await Promise.all([
        SignalementQuestionClasse.findAll({
            where: { ...where, ...pagination }, include: [classe], limit: TAILLE_PAGE + 1,
            order: [["cree_le", "DESC"], ["id_signalement", "DESC"]],
        }),
        SignalementQuestionClasse.count({ where: aTraiter, include: [classe] }),
    ]);
    const page = lignes.slice(0, TAILLE_PAGE);
    const dernier = page.at(-1);
    return {
        signalements: page.map(apercu), ouverts,
        curseur: lignes.length > TAILLE_PAGE ? encoderCurseur(dernier.cree_le, dernier.id_signalement) : null,
    };
};

const chargerSignalement = async (fil, cible, maintenant, transaction) => {
    const signalement = await SignalementQuestionClasse.findOne({
        where: { id_question: fil.id_question, id_signalement: identifiant(cible.idSignalement), ...encoreConserve(maintenant) },
        transaction, lock: transaction?.LOCK.UPDATE,
    });
    if (!signalement) throw introuvable();
    return signalement;
};

const contenuVise = (signalement, fil, reponse) => {
    if (signalement.cible === "question") return fil;
    if (!reponse || reponse.id_reponse !== signalement.id_reponse) throw introuvable();
    return reponse;
};

export const lireSignalement = async (user, cible, maintenant = new Date()) => {
    const classe = await classeQuestions(user, cible, { moderation: true, maintenant });
    const fil = await chargerFil(classe, cible.idQuestion, { moderation: true });
    const signalement = await chargerSignalement(fil, cible, maintenant);
    const contenu = contenuVise(signalement, fil, await chargerReponse(fil));
    const auteur = await Users.findByPk(contenu.id_user_auteur, { attributes: ["id_user", "nom", "prenom"] });
    return {
        id_signalement: signalement.id_signalement, id_question: fil.id_question, cible: signalement.cible,
        motif: signalement.motif, resolu_le: signalement.resolu_le, decision: signalement.decision,
        titre: signalement.cible === "question" ? fil.titre : undefined,
        texte: contenu.texte, auteur, visible: contenu.visible, fil_visible: fil.visible,
        version: fil.version_moderation,
        peut_annuler: signalement.annulation?.version === fil.version_moderation && signalement.id_user_responsable === user.id_user,
    };
};

const etatChange = () => conflit("Le signalement a changé. Actualisez son état.", "MODERATION_ETAT_CHANGE");
const decisions = { ecarter: "ecarte", masquer: "masque", retablir: "retabli" };

export const moderer = (user, cible, donnees, maintenant = new Date()) =>
    modifierFil(user, cible, async ({ fil, reponse, transaction }) => {
        const signalement = await chargerSignalement(fil, cible, maintenant, transaction);
        const contenu = contenuVise(signalement, fil, reponse);
        const action = donnees?.action;
        if (typeof action !== "string" || (!Object.hasOwn(decisions, action) && action !== "annuler")) throw invalide("action");
        if (donnees?.version !== fil.version_moderation) throw etatChange();
        const version = randomUUID();
        if (action === "annuler") {
            const precedente = signalement.annulation;
            if (precedente?.version !== fil.version_moderation || signalement.id_user_responsable !== user.id_user) throw etatChange();
            await contenu.update({ visible: precedente.visible }, { transaction });
            await signalement.update({
                decision: precedente.decision, resolu_le: precedente.resolu_le,
                id_user_responsable: precedente.resolu_le ? user.id_user : null, annulation: null,
            }, { transaction });
        } else {
            if (action === "ecarter" && signalement.resolu_le) throw etatChange();
            if ((action === "masquer" && !contenu.visible) || (action === "retablir" && contenu.visible)) throw etatChange();
            const annulation = { version, visible: contenu.visible, decision: signalement.decision, resolu_le: signalement.resolu_le };
            if (action !== "ecarter") await contenu.update({ visible: action === "retablir" }, { transaction });
            await signalement.update({ decision: decisions[action], resolu_le: maintenant, id_user_responsable: user.id_user, annulation }, { transaction });
        }
        await fil.update({ version_moderation: version }, { transaction });
        return { version, visible: contenu.visible, decision: signalement.decision, resolu_le: signalement.resolu_le };
    }, { moderation: true, maintenant });
