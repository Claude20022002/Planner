// Libellés nominatifs strictement limités aux identifiants de la réponse autorisée.
import { Cours, Groupe, Users } from "../../models/index.js";

async function indexer(modele, cle, ids, colonnes, transaction) {
    const liste = [...new Set(ids.filter((id) => id != null))];
    if (!liste.length) return new Map();
    const lignes = await modele.findAll({
        where: { [cle]: liste }, attributes: [cle, ...colonnes], raw: true, transaction, logging: false,
    });
    return new Map(lignes.map(({ [cle]: id, ...champs }) => [id, champs]));
}

export const identitesComptes = (ids, transaction) => indexer(Users, "id_user", ids, ["prenom", "nom"], transaction);
export const nomsGroupes = (ids, transaction) => indexer(Groupe, "id_groupe", ids, ["nom_groupe"], transaction);

export const nomComplet = (compte = {}) => [compte.prenom, compte.nom].filter(Boolean).join(" ");

export async function libellerAnomalies(anomalies, maquette, transaction) {
    const coursParModule = new Map(maquette.modules.map(({ id_module, id_cours }) => [id_module, id_cours]));
    const idsCours = anomalies.flatMap(({ id_cours, id_module }) => [id_cours, coursParModule.get(id_module)]);
    const [groupes, cours, etudiants] = await Promise.all([
        nomsGroupes(anomalies.map(({ id_groupe }) => id_groupe), transaction),
        indexer(Cours, "id_cours", idsCours, ["code_cours"], transaction),
        identitesComptes(anomalies.map(({ id_etudiant }) => id_etudiant), transaction),
    ]);
    return anomalies.map((anomalie) => {
        const { id_groupe, id_cours, id_etudiant, id_module } = anomalie;
        const libelles = Object.fromEntries(Object.entries({
            id_groupe: groupes.get(id_groupe)?.nom_groupe,
            id_cours: cours.get(id_cours)?.code_cours,
            id_module: cours.get(coursParModule.get(id_module))?.code_cours,
            id_etudiant: nomComplet(etudiants.get(id_etudiant)),
        }).filter(([, valeur]) => valeur));
        return { ...anomalie, ...(Object.keys(libelles).length && { libelles }) };
    });
}
