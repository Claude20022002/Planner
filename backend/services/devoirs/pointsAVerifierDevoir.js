/**
 * Points à vérifier d'un devoir fichier (COU-17), côté base : les écrire à la création, les corriger ou en retirer
 * ensuite, et retrouver ceux du dernier devoir de la classe. Les calculs sont dans pointsAVerifier.js.
 */
import { enTransaction } from "../../models/acces.js";
import { Cours, Devoir } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { inscritsDuModule } from "../jeux/jeux.js";
import { peutViserClasse } from "../planning/mesClasses.js";
import { exigerGestion } from "./accesDevoir.js";
import { ajouteUnPoint, entierPositif, lireClasse, lireCorpsPoints, lirePoints } from "./pointsAVerifier.js";
import { exigerPointsAVerifierActifs } from "./pointsAVerifierActifs.js";
import { enTeteDevoir } from "./reglesRetard.js";

/** Points d'un nouveau devoir. Interrupteur éteint : un devoir sans point passe, un point est refusé. */
export const pointsALaCreation = ({ points_a_verifier: recus } = {}) => {
    const points = lirePoints(recus);
    if (points) exigerPointsAVerifierActifs();
    return points;
};

/** Corrige ou retire des points d'un devoir publié. La liste reçue remplace l'ancienne ; null les retire tous. */
export const modifierPoints = async (user, id, corps) => {
    exigerPointsAVerifierActifs();
    const points = lireCorpsPoints(corps);
    const { id_devoir: idDevoir } = await exigerGestion(user, entierPositif(id));
    const devoir = await enTransaction(async (transaction) => {
        // Verrouillé : le compte des points se compare à la dernière liste enregistrée
        const ligne = await Devoir.findByPk(idDevoir, { transaction, lock: transaction.LOCK.UPDATE });
        if (ajouteUnPoint(ligne.points_a_verifier, points)) throw new ErreurMetier("Le devoir est déjà publié : vous pouvez corriger ou retirer un point, pas en ajouter", 400, "POINT_AJOUTE");
        await ligne.update({ points_a_verifier: points }, { transaction });
        return ligne;
    });
    return { devoir: enTeteDevoir(devoir) };
};

/** Vrai si cet enseignant peut donner un devoir à cette classe : les mêmes règles qu'à la création. */
const peutViser = async (user, idCours, idGroupe) => {
    const cours = await Cours.findByPk(idCours);
    if (!cours) return false;
    const { groupes: groupesDuModule } = await inscritsDuModule(cours.id_cours);
    if (idGroupe && !groupesDuModule.includes(idGroupe)) return false;
    return peutViserClasse(user, cours, idGroupe, { groupesDuModule });
};

/** Points du dernier devoir que cet enseignant a donné à la même classe (sans groupe : à tout le module), pour préremplir. */
export const derniersPoints = async (user, parametres) => {
    exigerPointsAVerifierActifs();
    const { idCours, idGroupe } = lireClasse(parametres);
    if (!(await peutViser(user, idCours, idGroupe))) throw new ErreurMetier("Classe introuvable", 404);
    const dernier = await Devoir.findOne({
        where: { type: "fichier", id_user_enseignant: user.id_user, id_cours: idCours, id_groupe: idGroupe },
        order: [["id_devoir", "DESC"]],
    });
    return { points_a_verifier: dernier?.points_a_verifier ?? null };
};
