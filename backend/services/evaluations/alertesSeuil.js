// Calcule les alertes du jury en comparant les fractions avant arrondi.
import { ajouter, comparer, diviser, lireDecimal, multiplier } from "./decimaux.js";

// Q1 de VSC-08 : marge inclusive de 0,25 point sur 20, proportionnelle à l'échelle.
const MARGE_PROCHE_SEUIL_SUR_20 = 0.25;

export function alerteSeuil(moyenne, seuil, marge, portee, identifiants = {}) {
    const limite = lireDecimal(seuil);
    const comparaison = comparer(moyenne, limite);
    const proche = comparaison < 0
        ? comparer(ajouter(moyenne, marge), limite) >= 0
        : comparer(moyenne, ajouter(limite, marge)) <= 0;
    if (!proche) return [];
    return [{ portee, ...identifiants, seuil, cote: comparaison < 0 ? "dessous" : "dessus" }];
}

export function margeSeuil(echelle) {
    return multiplier(lireDecimal(MARGE_PROCHE_SEUIL_SUR_20), diviser(lireDecimal(echelle), lireDecimal(20)));
}

export function alertesSeuil(resultats, regles, calculCompensation) {
    if (!resultats.length || resultats.some(({ moyenne }) => !moyenne)) return [];
    const marge = margeSeuil(regles.echelle);
    const alertes = resultats.flatMap(({ moyenne, id_module }) => alerteSeuil(moyenne, regles.seuil_module, marge, "module", { id_module }));
    if (!calculCompensation?.moyenne) return alertes;
    const { compensation } = regles;
    const { perimetre, moyenne } = calculCompensation;

    alertes.push(...alerteSeuil(moyenne, compensation.seuil, marge, "compensation"));
    const seuilModule = lireDecimal(regles.seuil_module);
    for (const module of perimetre) {
        if (comparer(module.moyenne, seuilModule) < 0) {
            alertes.push(...alerteSeuil(module.moyenne, compensation.plancher, marge, "plancher", { id_module: module.id_module }));
        }
    }
    return alertes;
}
