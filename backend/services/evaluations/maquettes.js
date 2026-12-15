// Versionne la maquette et contrôle le rattachement des cours et épreuves au semestre.
import { Cours, EpreuveEvaluation, MaquetteEvaluation, ModuleEvaluation } from "../../models/index.js";
import { modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { booleen, decimal, identifiant, introuvable, invalide, liste, objet, texte } from "./validation.js";

const TYPES_RATTRAPAGE = ["remplacement", "meilleure_note", "plafond"];

function validerRattrapage(valeur, echelle) {
    if (valeur == null) return null;
    const { type, plafond } = objet(valeur);
    if (!TYPES_RATTRAPAGE.includes(type)) throw invalide("Choisissez une règle de rattrapage reconnue.");
    return type === "plafond" ? { type, plafond: decimal(plafond, { maximum: echelle }) } : { type };
}

function validerEpreuve(valeur, ordre, echelle) {
    const epreuve = objet(valeur);
    return {
        libelle: texte(epreuve.libelle, 255), ordre,
        bareme: decimal(epreuve.bareme, { positif: true }),
        coefficient: decimal(epreuve.coefficient, { positif: true }),
        obligatoire: booleen(epreuve.obligatoire ?? true),
        regle_rattrapage: validerRattrapage(epreuve.regle_rattrapage, echelle),
    };
}

export function validerMaquette(corps) {
    const donnees = objet(corps);
    const echelle = decimal(donnees.echelle, { positif: true });
    const regles = objet(donnees.regles);
    const modules = liste(donnees.modules).map((valeur, ordre) => {
        const module = objet(valeur);
        const epreuves = liste(module.epreuves).map((epreuve, rang) => validerEpreuve(epreuve, rang, echelle));
        if (!epreuves.length) throw invalide("Ajoutez une épreuve à chaque module.");
        return {
            id_cours: identifiant(module.id_cours), ordre, epreuves,
            coefficient: decimal(module.coefficient, { positif: true }), credits: decimal(module.credits),
        };
    });
    const cours = new Set(modules.map(({ id_cours }) => id_cours));
    if (!cours.size || cours.size !== modules.length) throw invalide("Ajoutez des modules avec des cours distincts.");
    const compensation = objet(regles.compensation ?? { active: false });
    const active = booleen(compensation.active);
    const regleCompensation = active ? {
        active,
        seuil: decimal(compensation.seuil, { maximum: echelle }),
        plancher: decimal(compensation.plancher, { maximum: echelle }),
        exclusions: [...new Set(liste(compensation.exclusions).map(identifiant))],
    } : { active };
    if (active && regleCompensation.exclusions.some((id) => !cours.has(id))) {
        throw invalide("Les exclusions doivent désigner des cours de la maquette.");
    }
    return { echelle, regles: { seuil_module: decimal(regles.seuil_module, { maximum: echelle }), compensation: regleCompensation }, modules };
}

export async function lireMaquette(contexte, transaction, { facultative = false } = {}) {
    const maquette = await MaquetteEvaluation.findOne({
        where: { id_contexte: contexte.id_contexte }, order: [["version", "DESC"]], transaction,
    });
    if (!maquette && facultative) return null;
    if (!maquette) throw introuvable();
    const modules = await ModuleEvaluation.findAll({
        where: { id_maquette: maquette.id_maquette }, order: [["ordre", "ASC"]], transaction,
    });
    const epreuves = await EpreuveEvaluation.findAll({
        where: { id_module: modules.map((module) => module.id_module) }, order: [["ordre", "ASC"]], transaction,
    });
    return {
        ...maquette.get(),
        modules: modules.map((module) => ({ ...module.get(), epreuves: epreuves.filter((epreuve) => epreuve.id_module === module.id_module).map((epreuve) => epreuve.get()) })),
    };
}

export function creerMaquette(user, id, corps) {
    const { echelle, regles, modules } = validerMaquette(corps);
    return modifierContexte(user, "notes.maquette.ecrire", id, async (contexte, transaction) => {
        verifierRevision(contexte, corps.revision);
        verifierEtat(contexte, "brouillon");
        const cours = await Cours.findAll({
            where: { id_cours: modules.map((module) => module.id_cours), id_filiere: contexte.id_filiere,
                niveau: contexte.niveau, semestre: contexte.semestre_cursus }, transaction,
        });
        if (cours.length !== modules.length) throw introuvable();
        const precedente = await MaquetteEvaluation.max("version", { where: { id_contexte: id }, transaction });
        const maquette = await MaquetteEvaluation.create({
            id_contexte: id, version: (precedente || 0) + 1, echelle, regles,
            validee_par: user.id_user, validee_le: new Date(),
        }, { transaction });
        for (const { epreuves, ...ligne } of modules) {
            const module = await ModuleEvaluation.create({
                ...ligne, id_contexte: id, id_maquette: maquette.id_maquette,
                libelle: cours.find(({ id_cours }) => id_cours === ligne.id_cours).nom_cours,
            }, { transaction });
            await EpreuveEvaluation.bulkCreate(epreuves.map((epreuve) => ({ ...epreuve, id_module: module.id_module })), { transaction });
        }
        await tracer(contexte, user, "maquette_validee", transaction, { apres: { id_maquette: maquette.id_maquette } });
        return lireMaquette(contexte, transaction);
    });
}
