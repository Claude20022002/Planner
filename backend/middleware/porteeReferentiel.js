// Rôle : résoudre les portées du référentiel et contrôler la lecture d'une appartenance.
import { Cours, CoursComposante, Enseignement, Filiere, Groupe } from "../models/index.js";
import { droitSansPortee, porteesDuDroit } from "../services/habilitations/matrice.js";
import { conditionPortee, couplesDansPortee, couplesDuGroupe } from "../services/habilitations/portee.js";
import { codesRoles } from "../services/habilitations/roles.js";

/**
 * Résolveurs de portée du référentiel (ADM-01, lot c2a, annexe adm-01-routes.md R44 à R200).
 * `exigerPortee` attend des couples { id_filiere, niveau, cycle }. Le cycle se lit en base.
 */

/** Couples d'une filière, ou null si elle n'existe pas (l'objet introuvable donne un 404). */
export const couplesDeLaFiliere = async (idFiliere, niveau = null) => {
    const id = Number(idFiliere);
    if (!Number.isInteger(id) || id <= 0) return null;
    const filiere = await Filiere.findByPk(id, { attributes: ["id_filiere", "cycle"] });
    return filiere ? [{ id_filiere: filiere.id_filiere, niveau: niveau ?? null, cycle: filiere.cycle }] : null;
};

/** Filière demandée dans le corps (création d'un cours ou d'un groupe), avec son niveau. */
export const couplesDuCorps = (req) => couplesDeLaFiliere(req.body?.id_filiere, req.body?.niveau ?? null);

/** Une modification doit couvrir l'objet actuel et sa destination si sa portée change. */
export const couplesApresModification = (resoudre) => async (req) => {
    const actuels = await resoudre(req.params.id);
    if (!actuels) return null;
    const [actuel] = actuels;
    const idFiliere = Number(req.body?.id_filiere ?? actuel.id_filiere);
    const niveau = req.body?.niveau ?? actuel.niveau;
    if (idFiliere === Number(actuel.id_filiere) && niveau === actuel.niveau) return actuels;
    const destination = await couplesDeLaFiliere(idFiliere, niveau);
    return destination ? [...actuels, ...destination] : null;
};

const champsDePortee = ["id_filiere", "niveau"];
const inclureFiliere = () => ({ model: Filiere, as: "filiere", attributes: ["cycle"] });
const porteeDuCours = { model: Cours, as: "cours", attributes: champsDePortee, include: [inclureFiliere()] };
const composante = { model: CoursComposante, as: "composante", include: [porteeDuCours] };
const couple = ({ id_filiere, niveau, filiere }) => ({ id_filiere, niveau, cycle: filiere?.cycle ?? null });

export const couplesDeLaComposante = async (req) => {
    const objet = await CoursComposante.findByPk(Number(req.params.id) || 0, { include: [porteeDuCours] });
    return objet?.cours ? [couple(objet.cours)] : null;
};

const couplesDesEnseignements = async (ids) => {
    const uniques = [...new Set(ids.map(Number))];
    if (!uniques.length || uniques.some((id) => !Number.isInteger(id) || id <= 0)) return null;
    const enseignements = await Enseignement.findAll({
        where: { id_enseignement: uniques },
        include: [composante, { model: Groupe, as: "groupes", attributes: champsDePortee, through: { attributes: [] }, include: [inclureFiliere()] }],
    });
    if (enseignements.length !== uniques.length || enseignements.some((e) => !e.composante?.cours)) return null;
    return enseignements.flatMap((e) => [couple(e.composante.cours), ...e.groupes.map(couple)]);
};

export const couplesDeLEnseignement = (req) => couplesDesEnseignements([req.params.id]);
export const couplesDeLaFusion = (req) => couplesDesEnseignements(req.body.ids);

export const couplesApresModificationEnseignement = async (req) => {
    const actuels = await couplesDeLEnseignement(req);
    if (!actuels || !Array.isArray(req.body.groupes) || !req.body.groupes.length) return actuels;
    const groupes = await Promise.all([...new Set(req.body.groupes.map(Number))].map((id) => couplesDuGroupe(id)));
    return groupes.some((groupe) => !groupe) ? null : [...actuels, ...groupes.flat()];
};

/** R118 : le cours et tous les groupes de chaque enseignement doivent être couverts. */
export const filtrerEnseignementsDansPortee = async (user, enseignements) => {
    const droit = "enseignements.lire";
    if (droitSansPortee(user, droit)) return enseignements;
    const avecCours = enseignements.filter((objet) => objet.composante?.cours);
    const objets = (e) => [e.composante.cours, ...e.groupes];
    const ids = [...new Set(avecCours.flatMap((e) => objets(e).map((objet) => objet.id_filiere)).filter((id) => id != null))];
    const filieres = await Filiere.findAll({ where: { id_filiere: ids }, attributes: ["id_filiere", "cycle"] });
    const cycles = new Map(filieres.map((f) => [f.id_filiere, f.cycle]));
    const portees = porteesDuDroit(user, droit);
    return avecCours.filter((e) => couplesDansPortee(portees, objets(e).map(({ id_filiere, niveau }) => ({
        id_filiere, niveau, cycle: cycles.get(id_filiere) ?? null,
    }))));
};

/**
 * R30 (annexe) : « soi, personnel, ENS, INT », le personnel étant DIR, SCO, PED*, PLN, SAL, VIE.
 * Aucun droit nommé ne dit cette ligne et `etudiants.lire` exclurait les enseignants et les
 * intervenants que l'annexe admet : la garde lit donc les rôles, jamais `Users.role` (qui vaut
 * « personnel » pour la scolarité et fermerait la route à ceux qui la tiennent). Si seul le rôle 4
 * autorise la lecture, le filtre de portée est appliqué à l'appartenance renvoyée.
 */
const SUIT_LES_ELEVES_SANS_PORTEE = ["direction", "scolarite", "resp_planification", "resp_salles", "vie_scolaire", "enseignant", "intervenant"];

const nonConnecte = (res) => res.status(401).json({ message: "Authentification requise", error: "Vous devez être connecté pour accéder à cette ressource" });

const refus = (res) => res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });

export const exigerSuiviEleve = async (req, res, next) => {
    try {
        if (!req.user) return nonConnecte(res);
        if (Number(req.params.id_etudiant) === req.user.id_user) return next();
        const roles = codesRoles(req.user);
        if (roles.some((code) => SUIT_LES_ELEVES_SANS_PORTEE.includes(code))) return next();
        if (!roles.includes("resp_pedagogique")) return refus(res);
        // Les autres rôles donnant etudiants.lire ont déjà passé la garde sans filtre.
        req.filtreGroupeSuivi = await conditionPortee(req.user, { droit: "etudiants.lire" });
        return next();
    } catch (erreur) {
        return next(erreur);
    }
};
