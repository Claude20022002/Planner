// Fige les tentatives de la révision sans les données internes de saisie.
import { EpreuvePublieeEvaluation, ResultatEvaluation } from "../../models/index.js";
import { afficherArrondi, comparer, diviser, lireDecimal, multiplier } from "./decimaux.js";
import { tentativesEpreuve } from "./dossiers.js";
import { calculerEpreuve } from "./epreuves.js";

function notePlafonnee(epreuve, echelle) {
    if (epreuve.regle_rattrapage?.type !== "plafond" || epreuve.rattrapage?.etat !== "note") return null;
    const resultat = calculerEpreuve(epreuve, echelle);
    if (!resultat?.note) return null;
    const retenue = diviser(multiplier(resultat.note, lireDecimal(epreuve.bareme)), echelle);
    return comparer(retenue, lireDecimal(epreuve.rattrapage.valeur)) < 0 ? afficherArrondi(retenue, 6) : null;
}

export function figerEpreuve(epreuve, module, unite, tentatives, echelle) {
    const { premiere, rattrapage } = tentatives;
    const valeurs = [[1, premiere, epreuve.date_epreuve], [2, rattrapage, epreuve.date_rattrapage]];
    return valeurs.filter(([, note]) => ["note", "absent"].includes(note?.etat)).map(([tentative, note, date]) => ({
        id_epreuve: epreuve.id_epreuve, id_unite: unite.id_unite, id_module: module.id_module,
        libelle: epreuve.libelle, libelle_unite: unite.libelle, libelle_matiere: module.libelle, type: epreuve.libelle_type,
        date: date ?? null, tentative, etat: note.etat, note: note.etat === "note" ? note.valeur : null, bareme: epreuve.bareme,
        note_retenue: tentative === 2 ? notePlafonnee({ ...epreuve, ...tentatives }, echelle) : null,
    }));
}

export async function enregistrerEpreuvesPubliees(idPublication, dossiers, transaction) {
    const { maquette, inscriptions, tentatives } = dossiers;
    const resultats = await ResultatEvaluation.findAll({
        where: { id_publication: idPublication }, attributes: ["id_resultat", "id_inscription"], raw: true, transaction,
    });
    const idParInscription = new Map(resultats.map(({ id_inscription, id_resultat }) => [id_inscription, id_resultat]));
    const modules = new Map(maquette.modules.map((module) => [module.id_module, module]));
    const unites = new Map(maquette.unites.map((unite) => [unite.id_unite, unite]));
    const echelle = lireDecimal(maquette.echelle);
    const lignes = [];
    for (const inscription of inscriptions) {
        const module = modules.get(inscription.id_module);
        const unite = unites.get(module.id_unite);
        const id_resultat = idParInscription.get(inscription.id_inscription);
        for (const epreuve of module.epreuves) {
            const notes = tentativesEpreuve(inscription, epreuve, tentatives);
            for (const ligne of figerEpreuve(epreuve, module, unite, notes, echelle)) {
                lignes.push({ ...ligne, id_resultat });
            }
        }
    }
    for (let debut = 0; debut < lignes.length; debut += 500) {
        await EpreuvePublieeEvaluation.bulkCreate(lignes.slice(debut, debut + 500), { transaction, logging: false });
    }
}
