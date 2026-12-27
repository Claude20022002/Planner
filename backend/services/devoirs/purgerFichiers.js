/**
 * Purge et effacement des fichiers de devoirs (COU-02, lot c).
 * La tâche quotidienne retire énoncé, copies et délais accordés deux ans après la date limite.
 * L'anonymisation retire les copies et les délais d'une personne, pas l'énoncé.
 * Le devoir et les notes ne partent pas à la purge : la note n'a pas d'autre copie.
 */
import { DelaiDevoir, Devoir, DevoirRendu, FichierDevoir } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { supprimerObjet } from "../bibliotheque/stockage.js";
import { conservationEchue, effacerUneLigne, purgerLignes } from "./conservation.js";

const actions = {
    supprimerObjet,
    effacerLigne: (ligne) => ligne.destroy(),
};

/** Lignes retirées parmi les devoirs fichier dont les deux ans sont atteints. */
export const purgerFichiersDevoirs = async (maintenant = new Date()) => {
    const devoirs = await Devoir.findAll({ where: { type: "fichier" }, attributes: ["id_devoir", "date_limite"] });
    const echus = devoirs.filter((d) => conservationEchue(d.date_limite, maintenant)).map((d) => d.id_devoir);
    if (!echus.length) return 0;
    await DelaiDevoir.destroy({ where: { id_devoir: echus } });
    const lignes = await FichierDevoir.findAll({ where: { id_devoir: echus } });
    return purgerLignes(lignes, actions);
};

/**
 * Copies d'une personne : objet, puis ligne, puis ses rendus de devoirs fichier.
 * L'énoncé (id_user nul) et les rendus de quiz ne sont pas visés.
 * Une panne MinIO laisse la ligne en échec et empêche la suite.
 */
export const effacerCopiesDe = async (idUser) => {
    const lignes = await FichierDevoir.findAll({ where: { id_user: idUser } });
    try {
        for (const ligne of lignes) await effacerUneLigne(ligne, actions);
    } catch {
        throw new ErreurMetier("Les copies n'ont pas pu être retirées. Réessayez.", 503, "COPIES_NON_RETIREES");
    }
    await DelaiDevoir.destroy({ where: { id_user: idUser } });
    const rendus = await DevoirRendu.findAll({
        where: { id_user: idUser },
        include: [{ model: Devoir, as: "devoir", attributes: [], where: { type: "fichier" }, required: true }],
    });
    if (rendus.length) await DevoirRendu.destroy({ where: { id_devoir_rendu: rendus.map((r) => r.id_devoir_rendu) } });
    return lignes.length;
};
