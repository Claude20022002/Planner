// Rôle : COU-20, avenant 1 : prévenir les profs d'une séance que des étudiants sont perdus, sans nom ni nombre, puis effacer l'avis après le cours.
import { Op } from "sequelize";
import { Affectation, Notification } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { magasinBase } from "../../middleware/rateLimiterMiddleware.js";
import { lienAvisPerdus, lireAvisPerdus } from "../../../shared/cours/avisPerdus.js";
import { enseignantsDe } from "../presences/appel.js";
import { groupesDeLaSeance, seancesEnCours } from "./seanceEnCours.js";

/** Un avis par séance et par prof dans ce délai, même si des étudiants retirent puis remettent leur signal. */
export const ATTENTE_AVIS_MS = 10 * 60 * 1000;
// Le délai se compte à part de la notification : le prof peut l'effacer, et deux serveurs le partagent. La clé est une empreinte
const delais = magasinBase("avis-perdus");

const seanceEnCours = async (idCours, idSeance, maintenant, transaction) =>
    (await seancesEnCours(idCours, maintenant, transaction)).find(({ seance }) => seance.id_affectation === idSeance) ?? null;

const pasEncorePrevenus = async (profs, idSeance, maintenant, transaction) => {
    const restants = [];
    for (const prof of profs) {
        const { count } = await delais.compter(`${idSeance}.${prof}`, ATTENTE_AVIS_MS, maintenant.getTime(), transaction);
        if (count === 1) restants.push(prof);
    }
    return restants;
};

/** `assezDePerdus(seance, maintenant, transaction)` : la règle du nombre affiché au prof (signaux.js). Rend le nombre de profs prévenus. */
export const prevenirProfs = async (seance, cours, assezDePerdus, maintenant) => {
    const depart = Date.now();
    if (!(await assezDePerdus(seance, maintenant))) return 0;
    const id = seance.id_affectation;
    return enTransaction(async (transaction) => {
        // Deux appuis au même instant passent l'un après l'autre. Après l'attente, tout se relit : l'heure, la séance, ses profs et le nombre
        if (!(await Affectation.findByPk(id, { attributes: ["id_affectation"], lock: transaction.LOCK.UPDATE, transaction }))) return 0;
        const instant = new Date(maintenant.getTime() + Date.now() - depart);
        const actuelle = (await seanceEnCours(cours.id_cours, id, instant, transaction))?.seance;
        if (!actuelle || !(await assezDePerdus(actuelle, instant, transaction))) return 0;
        const [idGroupe] = groupesDeLaSeance(actuelle);
        if (!idGroupe) return 0;
        const avis = (await pasEncorePrevenus(enseignantsDe(actuelle), id, instant, transaction)).map((id_user) => ({
            id_user, lien: lienAvisPerdus(cours.id_cours, idGroupe, id), lue: false, type_notification: "info", date_envoi: instant,
            titre: "Des étudiants sont perdus", message: `Certains ne suivent plus dans ${cours.nom_cours}.`,
        }));
        if (avis.length) await Notification.bulkCreate(avis, { individualHooks: true, transaction });
        return avis.length;
    });
};

/**
 * Au moment d'envoyer vers les téléphones : parmi ces comptes, ceux qui enseignent encore cette séance, et les secondes
 * qui lui restent. Un téléphone éteint ne doit pas recevoir l'avis après le cours.
 */
export const destinatairesActuels = async (lien, idUsers, maintenant = new Date()) => {
    const avis = lireAvisPerdus(lien);
    const enCours = avis && (await seanceEnCours(avis.idCours, avis.idSeance, maintenant));
    if (!enCours) return { ids: [], reste_s: 0 };
    const profs = new Set(enseignantsDe(enCours.seance));
    return { ids: idUsers.filter((id) => profs.has(id)), reste_s: Math.max(1, Math.floor((enCours.fin - maintenant) / 1000)) };
};

/** Comme les signaux, un avis ne reste pas après sa séance. `idUsers` : seulement les avis de ces comptes, avant de les leur montrer. */
export const purgerAvisPerdus = async (maintenant = new Date(), idUsers = null) => {
    const ou = { lien: { [Op.like]: "/mes-classes/%?perdu=%" }, ...(idUsers ? { id_user: idUsers } : {}) };
    const lignes = await Notification.findAll({ where: ou, attributes: ["lien"], group: ["lien"], raw: true });
    const finis = [];
    for (const { lien } of lignes) {
        const avis = lireAvisPerdus(lien);
        if (avis && !(await seanceEnCours(avis.idCours, avis.idSeance, maintenant))) finis.push(lien);
    }
    return finis.length ? Notification.destroy({ where: { ...ou, lien: finis } }) : 0;
};
