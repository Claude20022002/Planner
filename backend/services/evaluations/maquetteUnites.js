// Valide les unités et associe les types figés aux épreuves d'une nouvelle version.
import { TypeEpreuveEvaluation, UniteEvaluation } from "../../models/index.js";
import { decimal, identifiant, invalide, liste, objet, texte } from "./validation.js";

function dateCivile(valeur) {
    if (typeof valeur !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(valeur)) throw invalide("Date civile invalide.");
    const date = new Date(`${valeur}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== valeur) throw invalide("Date civile invalide.");
    return valeur;
}

export function validerDatesEtType(epreuve, regle) {
    const date_epreuve = dateCivile(epreuve.date_epreuve);
    const date_rattrapage = epreuve.date_rattrapage == null ? null : dateCivile(epreuve.date_rattrapage);
    if (date_rattrapage && (!regle || date_rattrapage < date_epreuve)) throw invalide("Date de rattrapage incohérente.");
    return {
        date_epreuve, date_rattrapage, id_type_epreuve: identifiant(epreuve.id_type_epreuve),
        ...(epreuve.id_epreuve != null && { id_epreuve_precedente: identifiant(epreuve.id_epreuve) }),
    };
}

export function validerUnites(valeurs, modules) {
    const unites = liste(valeurs).map((valeur, ordre) => {
        const unite = objet(valeur);
        return {
            ref_unite: identifiant(unite.ref_unite), ordre, libelle: texte(unite.libelle, 255),
            coefficient: decimal(unite.coefficient, { positif: true }), credits: decimal(unite.credits),
        };
    });
    const references = new Set(unites.map(({ ref_unite }) => ref_unite));
    const utilisees = new Set(modules.map(({ ref_unite }) => ref_unite));
    if (!unites.length || references.size !== unites.length || utilisees.size !== references.size
        || [...utilisees].some((reference) => !references.has(reference))) {
        throw invalide("Rattachez chaque matière à une unité distinctement référencée et utilisez toutes les unités.");
    }
    return unites;
}

export async function figerTypes(modules, precedente, transaction) {
    const ids = [...new Set(modules.flatMap(({ epreuves }) => epreuves.map(({ id_type_epreuve }) => id_type_epreuve)))];
    const lignes = await TypeEpreuveEvaluation.findAll({
        where: { id_type_epreuve: ids }, order: [["id_type_epreuve", "ASC"]], lock: transaction.LOCK.SHARE, transaction,
    });
    const types = new Map(lignes.map((ligne) => [ligne.id_type_epreuve, ligne]));
    const anciensCours = new Map(precedente?.modules.map((module) => [module.id_cours, module.epreuves]));
    const reutilisees = new Set();
    return modules.map(({ epreuves, ...module }) => ({
        ...module, epreuves: epreuves.map(({ id_epreuve_precedente, ...epreuve }) => {
            const type = types.get(epreuve.id_type_epreuve);
            const ancienne = anciensCours.get(module.id_cours)?.find(({ id_epreuve }) => id_epreuve === id_epreuve_precedente);
            if (id_epreuve_precedente != null && (!ancienne || reutilisees.has(id_epreuve_precedente))) {
                throw invalide("Épreuve à réutiliser introuvable ou répétée dans la maquette.");
            }
            reutilisees.add(id_epreuve_precedente);
            const libelleHistorique = ancienne?.id_type_epreuve === epreuve.id_type_epreuve ? ancienne.libelle_type : null;
            if (!type || (!type.actif && !libelleHistorique)) throw invalide("Choisissez un type d'épreuve actif.");
            return { ...epreuve, libelle_type: type.actif ? type.libelle : libelleHistorique };
        }),
    }));
}

export async function enregistrerUnites(unites, maquette, transaction) {
    const references = new Map();
    for (const { ref_unite, ...ligne } of unites) {
        const unite = await UniteEvaluation.create({
            ...ligne, id_contexte: maquette.id_contexte, id_maquette: maquette.id_maquette,
        }, { transaction });
        references.set(ref_unite, unite.id_unite);
    }
    return references;
}
