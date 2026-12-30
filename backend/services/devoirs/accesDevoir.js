/**
 * Qui lit et qui gère un devoir (COU-02), sorti de rendusFichier au lot 2.
 * Un devoir se gère par son auteur, un enseignant de la classe visée (remplaçant compris) et le
 * responsable de la filière du module. Tous les autres reçoivent 404, comme pour un devoir absent.
 */
import { Appartenir, Cours, Devoir } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { groupesANotifier } from "../planning/seances.js";
import { peutGererFiliere } from "../planning/droits.js";
import { peutViserClasse } from "../planning/mesClasses.js";
import { groupesDeLEtudiant, inscritsDuModule, modulesDuJoueur } from "../jeux/jeux.js";

/** Étudiants visés : le groupe choisi (et ses sous-groupes), sinon tout le module. */
export const etudiantsVises = async (devoir) => {
    if (devoir.id_groupe) {
        const groupes = await groupesANotifier([devoir.id_groupe]);
        return [...new Set((await Appartenir.findAll({ where: { id_groupe: groupes }, attributes: ["id_user_etudiant"] })).map((a) => a.id_user_etudiant))];
    }
    return (await inscritsDuModule(devoir.id_cours)).etudiants;
};

/** Vrai si l'étudiant est dans la classe visée par le devoir. */
export const estVise = async (devoir, user) => {
    if (user.role !== "etudiant") return false;
    if (devoir.id_groupe) {
        const groupes = await groupesANotifier([devoir.id_groupe]);
        return (await groupesDeLEtudiant(user.id_user)).some((g) => groupes.includes(g));
    }
    return (await modulesDuJoueur(user)).includes(devoir.id_cours);
};

/** Vrai si cet enseignant est responsable de la filière du module. */
export const estResponsableDuModule = async (user, devoir) => {
    if (user.role !== "enseignant") return false;
    const cours = await Cours.findByPk(devoir.id_cours);
    return Boolean(cours) && peutGererFiliere(user, cours.id_filiere);
};

/**
 * Vrai si cet enseignant a la classe visée (service, emploi du temps, ou groupe dont elle dépend),
 * ou s'il est responsable de la filière. Un devoir donné à tout le module ne vise pas de classe :
 * il reste à son auteur et au responsable.
 */
export const enseigneLaClasseVisee = async (user, devoir) => {
    if (!devoir.id_groupe) return estResponsableDuModule(user, devoir);
    if (user.role !== "enseignant") return false;
    const cours = await Cours.findByPk(devoir.id_cours);
    return Boolean(cours) && peutViserClasse(user, cours, devoir.id_groupe);
};

export const peutGerer = async (user, devoir) => devoir.id_user_enseignant === user.id_user || enseigneLaClasseVisee(user, devoir);

export const devoirFichierOuErreur = async (id) => {
    const n = Number(id);
    const devoir = Number.isInteger(n) && n > 0 ? await Devoir.findByPk(n) : null;
    if (!devoir || devoir.type !== "fichier") throw new ErreurMetier("Devoir introuvable", 404);
    return devoir;
};

/** Qui gère le devoir, ou étudiant visé. Tous les autres : 404. */
export const exigerVisible = async (user, devoir) => {
    if (await peutGerer(user, devoir)) return "enseignant";
    if (await estVise(devoir, user)) return "etudiant";
    throw new ErreurMetier("Devoir introuvable", 404);
};

/** Le devoir, si cette personne peut le gérer. */
export const exigerGestion = async (user, id) => {
    const devoir = await devoirFichierOuErreur(id);
    if (await peutGerer(user, devoir)) return devoir;
    throw new ErreurMetier("Devoir introuvable", 404);
};
