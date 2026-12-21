/** Droits sur les classes, les supports et leur relevé d'ouvertures. */
import { Affectation, Appartenir, Cours, Filiere, Groupe, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { STATUTS_ACTIFS } from "../planning/affectationRules.js";
import { avecAncetres, avecDescendants } from "../planning/groupes.js";
import { mesClasses, peutViserClasse } from "../planning/mesClasses.js";
import { anneeCourante, filtrerParAnnee, groupesDeLAnnee } from "../annees/annees.js";
import { aDroit, droitSansPortee } from "../habilitations/matrice.js";
import { objetDansPortee } from "../habilitations/portee.js";
import { codesRoles } from "../habilitations/roles.js";

/**
 * Droits sur l'espace de cours d'une classe (module, groupe). Trois questions seulement, testées à
 * part (docs/archives/plans/espace-de-cours.md, § 8) :
 *  - gérer : un enseignant dont c'est la classe (ou un sous-groupe de sa classe, ou la filière dont
 *    il est responsable), ou un responsable pédagogique dans sa portée (ADM-01, annexe R129 à R145) ;
 *  - voir : qui gère, ou un étudiant du groupe ou de l'un de ses sous-groupes (un étudiant de TP
 *    voit les supports du CM de sa promotion), un intervenant dans les classes où il est affecté,
 *    ou le personnel de l'école ; l'observateur ne voit que dans sa portée (OBS*, annexe R128 et
 *    R146) ;
 *  - lire l'assiduité : qui gère, l'intervenant affecté, la direction et la vie scolaire ; le
 *    responsable pédagogique dans sa portée ; jamais l'observateur (des noms d'étudiants, A9), ni
 *    l'étudiant (annexe R135 à R137, A14).
 * Hors de ses classes, la réponse est 404 : on ne révèle pas qu'une classe existe.
 *
 * ADM-01 : les rôles viennent de la base (req.user, chargé par authMiddleware) et non plus de
 * Users.role. Un compte lu hors d'une requête (test, service) n'a pas ses rôles chargés : l'ancien
 * champ de compatibilité décide alors, comme avant l'avenant.
 */

const introuvable = () => new ErreurMetier("Classe introuvable", 404);

/** Rôles et portées ne sont chargés que sur req.user ; hors requête, l'ancien Users.role décide. */
const rolesCharges = (user) => Array.isArray(user?.rolesComptes) && Array.isArray(user?.porteesRoles);

/** Rend { cours, groupe } ; le cours porte le code de sa filière (correspondance avec StudyLib). */
export const chargerClasse = async (idCours, idGroupe) => {
    const [cours, groupe] = await Promise.all([
        Cours.findByPk(Number(idCours) || 0, {
            attributes: ["id_cours", "code_cours", "nom_cours", "id_filiere", "niveau"],
            include: [{ model: Filiere, as: "filiere", attributes: ["code_filiere", "cycle"] }],
        }),
        Groupe.findByPk(Number(idGroupe) || 0, { attributes: ["id_groupe", "nom_groupe", "id_groupe_parent", "id_filiere", "niveau"] }),
    ]);
    if (!cours || !groupe) throw introuvable();
    return { cours, groupe };
};

/** Couple (filière, niveau) qui porte la portée d'une classe (§ 4.3). */
export const coupleDeLaClasse = (cours, groupe) => ({
    id_filiere: cours?.id_filiere ?? groupe?.id_filiere ?? null,
    niveau: groupe?.niveau ?? cours?.niveau ?? null,
    cycle: cours?.filiere?.cycle ?? null,
});

/** Couple d'un module, sans groupe : la portée d'un devoir se lit sur son module. */
export const coupleDuModule = async (idCours) => {
    const cours = await Cours.findByPk(Number(idCours) || 0, { attributes: ["id_cours", "id_filiere", "niveau"], include: [{ model: Filiere, as: "filiere", attributes: ["cycle"] }] });
    return cours ? coupleDeLaClasse(cours, null) : null;
};

/**
 * Le compte agit sur cet objet dans le périmètre d'un de ses rôles à portée : responsable
 * pédagogique de la filière ou du niveau, quel que soit son compte (PED*). Un rôle sans portée
 * (secrétariat, direction, vie scolaire) n'a pas à modérer l'espace de cours : il lit.
 */
export const dansSaPortee = (user, droit, couple) => {
    if (!rolesCharges(user) || !couple || !aDroit(user, droit)) return false;
    return objetDansPortee(user, [couple], droit);
};

/** Rôle 4 à portée sur cette classe : il modère tout ce qui s'y publie (annexe, « PED* »). */
export const modereClasse = (user, cours, groupe) => dansSaPortee(user, "espace_cours.ecrire", coupleDeLaClasse(cours, groupe));

/** Enseignant dont c'est la classe (ou un sous-groupe, ou la filière dont il est responsable). */
const enseignantDeLaClasse = async (user, cours, idGroupe) => {
    const enseignant = rolesCharges(user) ? codesRoles(user).includes("enseignant") : user?.role === "enseignant";
    return enseignant && (await peutViserClasse(user, cours, idGroupe));
};

/**
 * Intervenant affecté à cette classe par l'emploi du temps, ou à l'un de ses sous-groupes (il enseigne
 * la promotion : ses TD et TP comptent). Il lit sans jamais modifier (A6, annexe R128).
 */
const intervenantDeLaClasse = async (user, cours, idGroupe) => {
    if (!rolesCharges(user) || !codesRoles(user).includes("intervenant")) return false;
    if (idGroupe === null || idGroupe === undefined) return false;
    const affectations = await Affectation.findAll({ where: { id_user_enseignant: user.id_user, id_cours: cours.id_cours, statut: STATUTS_ACTIFS }, attributes: ["id_groupe"], raw: true });
    const siens = [...new Set(affectations.map((a) => a.id_groupe).filter(Boolean))];
    return siens.length > 0 && (await avecDescendants(siens)).includes(Number(idGroupe));
};

export const peutGererClasse = async (user, cours, idGroupe) => {
    if (!user) return false;
    if (await enseignantDeLaClasse(user, cours, idGroupe)) return true;
    const groupe = await Groupe.findByPk(Number(idGroupe) || 0, { attributes: ["id_groupe", "id_filiere", "niveau"] });
    return Boolean(groupe) && modereClasse(user, cours, groupe);
};

export const peutVoirClasse = async (user, cours, idGroupe) => {
    if (await peutGererClasse(user, cours, idGroupe)) return true;
    const groupeAvecNiveau = await Groupe.findByPk(Number(idGroupe) || 0, { attributes: ["id_groupe", "id_filiere", "niveau"] });
    if (!groupeAvecNiveau) return false;
    // Hors requête : l'ancien champ de compatibilité, comme avant ADM-01
    if (!rolesCharges(user)) {
        if (user?.role !== "etudiant") return false;
        const groupes = await avecDescendants([groupeAvecNiveau.id_groupe]);
        return (await Appartenir.count({ where: { id_user_etudiant: user.id_user, id_groupe: groupes } })) > 0;
    }
    const roles = codesRoles(user);
    if (roles.includes("etudiant")) {
        const groupes = await avecDescendants([groupeAvecNiveau.id_groupe]);
        return (await Appartenir.count({ where: { id_user_etudiant: user.id_user, id_groupe: groupes } })) > 0;
    }
    // Un enseignant ne voit que ses classes (déjà refusées ci-dessus : 404) ; un intervenant, que
    // celles où l'emploi du temps l'affecte (annexe R128, « INT affectés »)
    if (roles.includes("enseignant")) return false;
    if (roles.includes("intervenant")) return intervenantDeLaClasse(user, cours, groupeAvecNiveau.id_groupe);
    // Personnel de l'école : tout ; observateur : sa portée seulement (OBS*)
    const couple = coupleDeLaClasse(cours, groupeAvecNiveau);
    return droitSansPortee(user, "espace_cours.lire") || dansSaPortee(user, "espace_cours.lire", couple);
};

/**
 * Assiduité d'une classe (annexe R135 à R137, A14) : direction et vie scolaire en lecture, responsable
 * pédagogique dans sa portée, intervenant affecté, enseignant de la classe. L'observateur reste
 * dehors : ces listes portent des noms d'étudiants (A9) ; l'étudiant aussi.
 */
export const peutVoirAssiduite = async (user, cours, idGroupe) => {
    if (!user) return false;
    const groupe = await Groupe.findByPk(Number(idGroupe) || 0, { attributes: ["id_groupe", "id_filiere", "niveau"] });
    if (!groupe) return false;
    if (await peutGererClasse(user, cours, groupe.id_groupe)) return true;
    if (!rolesCharges(user)) return false;
    const roles = codesRoles(user);
    if (roles.includes("direction") || roles.includes("vie_scolaire")) return true;
    if (roles.includes("intervenant") && (await intervenantDeLaClasse(user, cours, groupe.id_groupe))) return true;
    if (roles.includes("observateur") || roles.includes("etudiant")) return false;
    return dansSaPortee(user, "espace_cours.lire", coupleDeLaClasse(cours, groupe));
};

/**
 * Charge la classe et vérifie le droit demandé ; rend { cours, groupe, gere }. `assiduite` remplace
 * la lecture de l'espace par celle de l'assiduité (R135 à R137, qui s'ouvrent à la vie scolaire).
 */
export const classeAutorisee = async (user, idCours, idGroupe, { gerer = false, assiduite = false } = {}) => {
    const { cours, groupe } = await chargerClasse(idCours, idGroupe);
    const gere = await peutGererClasse(user, cours, groupe.id_groupe);
    const voit = gere || (await (assiduite ? peutVoirAssiduite(user, cours, groupe.id_groupe) : peutVoirClasse(user, cours, groupe.id_groupe)));
    if (gerer ? !gere : !voit) throw introuvable();
    return { cours, groupe, gere };
};

/**
 * Groupes dont un étudiant voit les classes : les siens **de l'année en cours** et leurs ancêtres
 * (promotion d'un TD, TD d'un TP). Règle unique : services/annees/annees.js (lot ME-18).
 */
export const groupesVisiblesPar = (user, options = {}) => groupesDeLAnnee(user.id_user, options);

/** Seuls les enseignants réellement affectés à ce cours et à ce groupe ou à un de ses parents. */
export const peutVoirLecteurs = async (user, idCours, idGroupe) => {
    if (user?.role !== "enseignant") return false;
    const affectations = await mesClasses(user);
    const groupes = await avecAncetres([idGroupe]);
    return affectations.some((classe) => classe.id_cours === idCours && groupes.includes(classe.id_groupe));
};

/** Effectif actuel et actif de la classe, ou le seul compte demandé pour l'écriture. */
export const etudiantsDuReleve = async (idGroupe, idEtudiant) => {
    const annee = await anneeCourante();
    if (!annee) return [];
    const descendants = await avecDescendants([idGroupe]);
    const groupes = await filtrerParAnnee(await Groupe.findAll({
        where: { id_groupe: descendants }, attributes: ["id_groupe", "id_annee"], raw: true,
    }), { annee: annee.id_annee });
    if (!groupes.some((groupe) => groupe.id_groupe === idGroupe)) return [];
    const inscriptions = await Appartenir.findAll({
        where: { id_groupe: groupes.map((groupe) => groupe.id_groupe), ...(idEtudiant ? { id_user_etudiant: idEtudiant } : {}) },
        attributes: ["id_user_etudiant"], raw: true,
    });
    const ids = [...new Set(inscriptions.map((ligne) => ligne.id_user_etudiant))];
    if (!ids.length) return [];
    return Users.findAll({
        where: { id_user: ids, actif: true, role: "etudiant" },
        attributes: ["id_user", "nom", "prenom"], order: [["nom", "ASC"], ["prenom", "ASC"], ["id_user", "ASC"]],
        raw: true,
    });
};
