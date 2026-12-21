/** Garde des questions : activation, année, couple enseigné et droits du compte courant. */
import { AnneeUniversitaire, Appartenir, Cours, Groupe, ResponsableFiliere, Users } from "../../../models/index.js";
import { anneeCourante } from "../../annees/annees.js";
import { questionsClasseActives } from "../../etablissement/fonctionnalites.js";
import { ancetres, descendants } from "../../planning/groupes.js";
import { couplesEnseignes } from "./couples.js";
import { identifiant, introuvable, jourEcole } from "./regles.js";

const groupesConnus = (transaction) => Groupe.findAll({
    attributes: ["id_groupe", "id_groupe_parent", "id_annee", "id_filiere", "questions_classe_eligibles"],
    raw: true, transaction, lock: transaction?.LOCK.SHARE,
});

const compteActif = async (user, transaction) => {
    if (!["etudiant", "enseignant"].includes(user?.role)) throw introuvable();
    const compte = await Users.findByPk(user.id_user, { attributes: ["id_user", "role", "actif"], transaction, lock: transaction?.LOCK.SHARE });
    if (!compte?.actif || compte.role !== user.role) throw introuvable();
    return compte;
};

const portee = (groupe, groupes) => [groupe, ...descendants(groupe, groupes)];
// MySQL renvoie le booléen du groupe sous forme de 0 ou 1 dans les lignes brutes.
const porteeEligible = (groupe, groupes) => Boolean(groupe?.id_annee) &&
    portee(groupe, groupes).every((g) =>
        (g.questions_classe_eligibles === true || g.questions_classe_eligibles === 1) && g.id_annee === groupe.id_annee);
const anneeOuverte = (annee, jour) => annee && annee.date_debut <= jour && jour <= annee.date_fin;

const dirige = (idUser, transaction, idFiliere) => ResponsableFiliere.findAll({
    where: { id_user: idUser, ...(idFiliere && { id_filiere: idFiliere }) }, attributes: ["id_filiere"], raw: true,
    transaction, lock: transaction?.LOCK.SHARE,
});

export const classeQuestions = async (user, cible, { moderation = false, transaction, maintenant = new Date() } = {}) => {
    if (!(await questionsClasseActives(transaction))) throw introuvable();
    const compte = await compteActif(user, transaction);
    const idCours = identifiant(cible.idCours);
    const idGroupe = identifiant(cible.idGroupe);
    const groupes = await groupesConnus(transaction);
    const parId = new Map(groupes.map((g) => [g.id_groupe, g]));
    const groupe = parId.get(idGroupe);
    if (!porteeEligible(groupe, groupes)) throw introuvable();
    const cours = await Cours.findByPk(idCours, { attributes: ["id_cours"], transaction });
    if (!cours) throw introuvable();
    const jour = jourEcole(maintenant);

    if (moderation) {
        if (compte.role !== "enseignant" || !(await dirige(compte.id_user, transaction, groupe.id_filiere)).length) throw introuvable();
        // En instruction après clôture, le fil déjà enregistré prouve le couple d'origine.
        return { id_cours: idCours, id_groupe: idGroupe, id_filiere: groupe.id_filiere, compte, jour };
    }

    const annee = await anneeCourante({ transaction });
    if (!anneeOuverte(annee, jour) || annee.id_annee !== groupe.id_annee) throw introuvable();
    if (transaction) {
        const actuelle = await AnneeUniversitaire.findByPk(annee.id_annee, { transaction, lock: transaction.LOCK.SHARE });
        if (!anneeOuverte(actuelle, jour) || actuelle.date_fin !== annee.date_fin) throw introuvable();
    }
    const ascendance = [groupe, ...ancetres(groupe, parId)].filter((g) => g.id_annee === annee.id_annee).map((g) => g.id_groupe);
    const enseignant = compte.role === "enseignant";
    const couples = await couplesEnseignes(ascendance, annee, { idCours, idEnseignant: enseignant ? compte.id_user : undefined, transaction });
    if (!couples.length) throw introuvable();
    if (!enseignant && !(await Appartenir.findOne({
        where: { id_user_etudiant: compte.id_user, id_groupe: portee(groupe, groupes).map((g) => g.id_groupe) },
        transaction, lock: transaction?.LOCK.SHARE,
    }))) throw introuvable();
    return { id_cours: idCours, id_groupe: idGroupe, id_filiere: groupe.id_filiere, compte, annee, jour };
};

/** Découverte des cours sans section ni support, selon les mêmes règles de portée et d'année. */
export const classesQuestions = async (user, maintenant = new Date()) => {
    if (!(await questionsClasseActives()) || user?.role !== "etudiant") return [];
    const annee = await anneeCourante();
    if (!anneeOuverte(annee, jourEcole(maintenant))) return [];
    const comptes = await Users.findByPk(user.id_user, { attributes: ["actif", "role"] });
    if (!comptes?.actif || comptes.role !== "etudiant") return [];
    const groupes = await groupesConnus();
    const parId = new Map(groupes.map((g) => [g.id_groupe, g]));
    const liens = await Appartenir.findAll({ where: { id_user_etudiant: user.id_user }, attributes: ["id_groupe"], raw: true });
    const groupesVisibles = [...new Set(liens.map((l) => parId.get(l.id_groupe))
        .filter((g) => g?.id_annee === annee.id_annee).flatMap((g) => [g, ...ancetres(g, parId)].map((a) => a.id_groupe)))];
    const eligibles = groupesVisibles.filter((id) => parId.get(id).id_annee === annee.id_annee && porteeEligible(parId.get(id), groupes));
    const enseignements = await couplesEnseignes(groupesVisibles, annee);
    const couples = [];
    for (const id of eligibles) {
        const ligne = [parId.get(id), ...ancetres(parId.get(id), parId)].filter((g) => g.id_annee === annee.id_annee).map((g) => g.id_groupe);
        const cours = new Set(enseignements.filter((e) => ligne.includes(e.id_groupe)).map((e) => e.id_cours));
        for (const idCours of cours) couples.push({ id_cours: idCours, id_groupe: id, questions_actives: true });
    }
    return couples;
};

export const groupesAModerer = async (user) => {
    if (!(await questionsClasseActives())) throw introuvable();
    const compte = await compteActif(user);
    if (compte.role !== "enseignant") throw introuvable();
    const filieres = new Set((await dirige(compte.id_user)).map((r) => r.id_filiere));
    if (!filieres.size) throw introuvable();
    const groupes = await groupesConnus();
    return groupes.filter((g) => filieres.has(g.id_filiere) && porteeEligible(g, groupes)).map(({ id_groupe, id_filiere }) => ({ id_groupe, id_filiere }));
};
