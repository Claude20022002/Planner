/**
 * Règles de dépôt d'un devoir fichier (COU-17), côté base : les poser à la création, les assouplir ensuite,
 * et retrouver celles du dernier devoir de la classe. Les calculs sont dans reglesDepot.js.
 */
import { enTransaction } from "../../models/acces.js";
import { Devoir } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { exigerGestion } from "./accesDevoir.js";
import { aUneRegle, lireReglesDepot, resserre, vueReglesDepot } from "./reglesDepot.js";
import { exigerReglesDepotActives } from "./reglesDepotActives.js";
import { enTeteDevoir } from "./reglesRetard.js";

/** Règles d'un nouveau devoir. Interrupteur éteint : un devoir sans règle passe, une règle est refusée. */
export const reglesALaCreation = (donnees) => {
    const regles = lireReglesDepot(donnees);
    if (aUneRegle(regles)) exigerReglesDepotActives();
    return regles;
};

/** Assouplit les règles d'un devoir publié. Un champ absent garde sa valeur ; null retire la règle. */
export const assouplirReglesDepot = async (user, id, donnees = {}) => {
    const { id_devoir: idDevoir } = await exigerGestion(user, id);
    exigerReglesDepotActives();
    const devoir = await enTransaction(async (transaction) => {
        // Verrouillé : deux enseignants qui assouplissent ensemble ne reprennent pas ce que l'autre vient d'accorder
        const ligne = await Devoir.findByPk(idDevoir, { transaction, lock: transaction.LOCK.UPDATE });
        const avant = vueReglesDepot(ligne);
        const demandees = Object.fromEntries(Object.entries(avant).map(([champ, valeur]) => [champ, donnees[champ] === undefined ? valeur : donnees[champ]]));
        const apres = lireReglesDepot(demandees);
        if (resserre(avant, apres)) throw new ErreurMetier("Le devoir est déjà publié : vous pouvez seulement assouplir ses règles", 400, "REGLES_RESSERREES");
        await ligne.update(apres, { transaction });
        return ligne;
    });
    return { devoir: enTeteDevoir(devoir) };
};

const entierPositif = (valeur) => (/^[1-9]\d{0,9}$/.test(String(valeur ?? "")) ? Number(valeur) : null);

/** Règles du dernier devoir que cet enseignant a donné à la même classe (sans groupe : à tout le module), pour préremplir. */
export const dernieresReglesDepot = async (user, { id_cours: idCours, id_groupe: idGroupe } = {}) => {
    exigerReglesDepotActives();
    const cours = entierPositif(idCours);
    const groupe = entierPositif(idGroupe);
    if (!cours || (idGroupe && !groupe)) throw new ErreurMetier("Classe inconnue", 400);
    const dernier = await Devoir.findOne({
        where: { type: "fichier", id_user_enseignant: user.id_user, id_cours: cours, id_groupe: groupe },
        order: [["id_devoir", "DESC"]],
    });
    return { regles: vueReglesDepot(dernier ?? {}) };
};
