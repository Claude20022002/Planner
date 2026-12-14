// Calcule les moyennes et les crédits d'une révision sans accès à la base.
import {
    afficherCredits, afficherMoyenne, ajouter, comparer, lireDecimal, moyennePonderee, zero,
} from "./decimaux.js";
import { calculerEpreuve } from "./epreuves.js";

function borne(valeur, echelle, champ) {
    const decimal = lireDecimal(valeur);
    if (!decimal || comparer(decimal, echelle) > 0) throw new RangeError(`${champ} hors de l'échelle des notes`);
    return decimal;
}

function lireRegles(regles) {
    const echelle = lireDecimal(regles.echelle);
    if (!echelle || comparer(echelle, zero) <= 0) throw new RangeError("Échelle des notes invalide");
    const seuilModule = borne(regles.seuil_module, echelle, "Seuil de module");
    const configuration = regles.compensation;
    if (configuration == null || configuration.active === false) return { echelle, seuilModule, compensation: null };
    if (configuration.active !== true || !Array.isArray(configuration.exclusions)) {
        throw new RangeError("Configuration de compensation incomplète");
    }
    const compensation = {
        seuil: borne(configuration.seuil, echelle, "Seuil de compensation"),
        plancher: borne(configuration.plancher, echelle, "Plancher de compensation"),
        exclusions: new Set(configuration.exclusions.map(String)),
    };
    return { echelle, seuilModule, compensation };
}

function calculerModule(module, echelle) {
    const id_module = module.id_module;
    const incomplet = (motif) => ({ id_module, motif });
    const coefficient = lireDecimal(module.coefficient);
    if (!coefficient || comparer(coefficient, zero) <= 0) return incomplet("poids_invalide");
    const credits = lireDecimal(module.credits);
    if (!credits) return incomplet("credits_invalides");

    const epreuves = (module.epreuves ?? []).map((epreuve) => calculerEpreuve(epreuve, echelle)).filter(Boolean);
    const echec = epreuves.find((epreuve) => epreuve.motif);
    if (echec) return incomplet(echec.motif);
    const moyenne = moyennePonderee(epreuves, "note");
    if (!moyenne) return incomplet("sans_epreuve_comptee");
    return { id_module, coefficient, credits, moyenne };
}

function memeModule(a, b) {
    if (a.motif || b.motif) return a.motif === b.motif;
    return ["coefficient", "credits", "moyenne"].every((champ) => comparer(a[champ], b[champ]) === 0);
}

function modulesDistincts(modules, echelle) {
    const resultats = new Map();
    for (const module of modules) {
        const cle = String(module.id_module);
        const resultat = calculerModule(module, echelle);
        const precedent = resultats.get(cle);
        if (!precedent) resultats.set(cle, resultat);
        else if (!memeModule(precedent, resultat)) {
            resultats.set(cle, { id_module: precedent.id_module, motif: "module_contradictoire" });
        }
    }
    return [...resultats.values()];
}

function modulesCompensables(modules, compensation) {
    const perimetre = modules.filter((module) => !compensation.exclusions.has(String(module.id_module)));
    if (perimetre.some(({ moyenne }) => comparer(moyenne, compensation.plancher) < 0)) return new Set();
    const moyenne = moyennePonderee(perimetre, "moyenne");
    return new Set(moyenne && comparer(moyenne, compensation.seuil) >= 0 ? perimetre : []);
}

/**
 * Une ligne correspond à un module pour un étudiant. Chaque épreuve porte le barème,
 * le coefficient, la première tentative et, si elle est ouverte, la tentative de rattrapage.
 * Les moyennes retournées sont prêtes à l'affichage. Les seuils s'appliquent aux fractions exactes.
 */
export function calculerSemestre(modules, regles) {
    const { echelle, seuilModule, compensation } = lireRegles(regles);
    const resultats = modulesDistincts(modules, echelle);
    const moyenne = resultats.every((module) => module.moyenne) ? moyennePonderee(resultats, "moyenne") : null;
    const compensables = moyenne && compensation ? modulesCompensables(resultats, compensation) : new Set();
    let totalCredits = zero;
    const lignes = resultats.map((module) => {
        const { id_module, motif, credits } = module;
        if (motif) return { id_module, etat: "incomplet", moyenne: null, credits_acquis: "0", motif };
        const atteintSeuil = comparer(module.moyenne, seuilModule) >= 0;
        const compense = compensables.has(module);
        const valide = atteintSeuil || compense;
        if (valide) totalCredits = ajouter(totalCredits, credits);
        return {
            id_module,
            etat: valide ? "valide" : "non_valide",
            moyenne: afficherMoyenne(module.moyenne),
            credits_acquis: valide ? afficherCredits(credits) : "0",
            motif: atteintSeuil ? "seuil" : compense ? "compensation" : "sous_seuil",
        };
    });
    return {
        etat: moyenne ? "complet" : "incomplet",
        lignes_modules: lignes,
        moyenne_semestre: moyenne ? afficherMoyenne(moyenne) : null,
        credits_acquis: afficherCredits(totalCredits),
    };
}
