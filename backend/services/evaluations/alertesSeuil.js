// Calcule les alertes du jury en comparant les fractions avant arrondi.
import { ajouter, comparer, diviser, lireDecimal, multiplier } from "./decimaux.js";

// Q1 de VSC-08 : marge inclusive de 0,25 point sur 20, proportionnelle à l'échelle.
const MARGE_PROCHE_SEUIL_SUR_20 = 0.25;

function alerte(moyenne, seuil, marge, portee, id_module) {
    const limite = lireDecimal(seuil);
    const comparaison = comparer(moyenne, limite);
    const proche = comparaison < 0
        ? comparer(ajouter(moyenne, marge), limite) >= 0
        : comparer(moyenne, ajouter(limite, marge)) <= 0;
    if (!proche) return [];
    return [{ portee, ...(id_module != null && { id_module }), seuil, cote: comparaison < 0 ? "dessous" : "dessus" }];
}

export function alertesSeuil(resultats, regles, calculCompensation) {
    if (!resultats.length || resultats.some(({ moyenne }) => !moyenne)) return [];
    const marge = multiplier(lireDecimal(MARGE_PROCHE_SEUIL_SUR_20), diviser(lireDecimal(regles.echelle), lireDecimal(20)));
    const alertes = resultats.flatMap(({ moyenne, id_module }) => alerte(moyenne, regles.seuil_module, marge, "module", id_module));
    if (!calculCompensation?.moyenne) return alertes;
    const { compensation } = regles;
    const { perimetre, moyenne } = calculCompensation;

    alertes.push(...alerte(moyenne, compensation.seuil, marge, "compensation"));
    const seuilModule = lireDecimal(regles.seuil_module);
    for (const module of perimetre) {
        if (comparer(module.moyenne, seuilModule) < 0) {
            alertes.push(...alerte(module.moyenne, compensation.plancher, marge, "plancher", module.id_module));
        }
    }
    return alertes;
}
