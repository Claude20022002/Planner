// Échéance civile et purge des projets dont le dernier jalon est passé depuis 90 jours.
import { QueryTypes } from "sequelize";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { enTransaction, requete } from "../../models/acces.js";
import { JalonProjetFiliere, ProjetFiliere, RenduProjetFiliere } from "../../models/index.js";

const JOURS = 90;
export const jourEcole = (instant = new Date()) => instant.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE });
const decaler = (jour, jours) => {
    const date = new Date(`${jour}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + jours);
    return date.toISOString().slice(0, 10);
};

export const datePurgeProjet = (garder, fin) => !garder && fin ? decaler(fin, JOURS) : null;
export const dateClotureLivrables = (fin) => fin ? decaler(fin, 30) : null;

export const effacerProjet = async (projet, transaction) => {
    // Retirer d'abord les rendus : leur FK vers l'équipe garantit l'exclusivité du propriétaire.
    // La base cascade les octets, puis les équipes, les membres et les dépendances V1.
    await RenduProjetFiliere.destroy({ where: { id_projet: projet.id_projet }, transaction });
    await projet.destroy({ transaction });
};

export const purgerProjetsFiliere = async (instant = new Date()) => {
    const limite = decaler(jourEcole(instant), -JOURS);
    const candidats = await requete(`
        SELECT p.id_projet
        FROM ProjetsFiliere p JOIN JalonsProjetFiliere j ON j.id_projet = p.id_projet
        WHERE p.garder = 0
        GROUP BY p.id_projet HAVING MAX(j.date_jalon) <= :limite`,
    { replacements: { limite }, type: QueryTypes.SELECT });
    let nombre = 0;
    for (const { id_projet } of candidats) {
        nombre += await enTransaction(async (transaction) => {
            const projet = await ProjetFiliere.findByPk(id_projet, { transaction, lock: transaction.LOCK.UPDATE });
            if (!projet || projet.garder) return 0;
            const dernier = await JalonProjetFiliere.findOne({
                where: { id_projet }, attributes: ["date_jalon"], order: [["date_jalon", "DESC"]], transaction,
            });
            if (!dernier || dernier.date_jalon > limite) return 0;
            await effacerProjet(projet, transaction);
            return 1;
        });
    }
    return nombre;
};
