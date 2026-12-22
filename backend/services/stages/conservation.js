// Dates civiles, clôture, états et purge des remises et du fil de Mon stage.
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { enTransaction } from "../../models/acces.js";
import { ConventionStage, FichierRemiseStage, MessageStage, RemiseStage } from "../../models/index.js";

export const TYPES_REMISE = ["rapport", "presentation"];
export const JOURS_CLOTURE = 30;
export const JOURS_PURGE = 90;
export const TAILLE_TEXTE_MESSAGE = 2000;

export const jourEcole = (instant = new Date()) => instant.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE });

export const decalerJour = (jour, jours) => {
    const date = new Date(`${jour}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + jours);
    return date.toISOString().slice(0, 10);
};

export const dateCivile = (valeur) => {
    if (!valeur) return null;
    if (valeur instanceof Date) return valeur.toISOString().slice(0, 10);
    return String(valeur).slice(0, 10);
};

export const dateValide = (valeur) => typeof valeur === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valeur)
    && new Date(`${valeur}T00:00:00Z`).toISOString().slice(0, 10) === valeur;

export const echeanceEffective = (remise, dateFin) => dateCivile(remise?.echeance_le) ?? dateCivile(dateFin);

export const dateClotureRemises = (echeances) => {
    const dates = echeances.filter(Boolean).sort();
    return dates.length ? decalerJour(dates.at(-1), JOURS_CLOTURE) : null;
};

export const datePurgeRemises = (cloture) => cloture ? decalerJour(cloture, JOURS_PURGE) : null;

export const depotsOuverts = (cloture, jour = jourEcole()) => Boolean(cloture && jour <= cloture);

export const contenusConserves = (purge, jour = jourEcole()) => Boolean(purge && jour <= purge);

export const etatRemise = ({ confirme_le, remis_le, canal, echeance, jour = jourEcole() }) => {
    if (!confirme_le) return jour > echeance ? "en_retard" : "a_rendre";
    const effectif = canal === "papier" ? dateCivile(remis_le) : jourEcole(new Date(confirme_le));
    return effectif > echeance ? "en_retard" : "rendu";
};

const recuPresent = (remise) => Boolean(remise?.confirme_le || remise?.canal || remise?.nom_fichier);

export const purgerRemisesStage = async (instant = new Date()) => {
    const jour = jourEcole(instant);
    const conventions = await ConventionStage.findAll({
        where: { statut: "signee" }, attributes: ["id_convention", "date_fin"],
    });
    let nombre = 0;
    for (const convention of conventions) {
        nombre += await enTransaction(async (transaction) => {
            const lignes = await RemiseStage.findAll({
                where: { id_convention: convention.id_convention }, transaction, lock: transaction.LOCK.UPDATE,
            });
            const echeances = TYPES_REMISE.map((type) => echeanceEffective(lignes.find((l) => l.type === type), convention.date_fin));
            const purge = datePurgeRemises(dateClotureRemises(echeances));
            if (!purge || jour <= purge) return 0;
            const messages = await MessageStage.destroy({ where: { id_convention: convention.id_convention }, transaction });
            let recus = 0;
            for (const ligne of lignes) {
                if (!recuPresent(ligne) && !(await FichierRemiseStage.findByPk(ligne.id_remise, { transaction }))) continue;
                await FichierRemiseStage.destroy({ where: { id_remise: ligne.id_remise }, transaction });
                await ligne.update({
                    canal: null, version: 0, confirme_le: null, remis_le: null, id_deposant: null, id_attestant: null,
                    nom_fichier: null, type_mime: null, taille_octets: null, empreinte_sha256: null,
                }, { transaction });
                recus += 1;
            }
            return recus || messages ? 1 : 0;
        });
    }
    return nombre;
};
